"""Narrow, fail-closed PDF plot reader: labeled quarterly panels and annual KPI cards.

The original PDF's positioned glyphs, never text-stream order or generated OCR,
join a period to its value. No interpolation, bar-height estimates or unit conversion.
"""

import re
from collections import defaultdict
from contextlib import closing
from dataclasses import dataclass
from decimal import Decimal
from statistics import median

import pypdfium2 as pdfium
from pypdfium2 import raw

from .pdf_runtime import PDFIUM_LOCK
from .passage_identity import passage_source_key


QUARTER = re.compile(r"\b([1-4])Q(\d{2}|\d{4})\b", re.I)
YEAR = re.compile(r"\b(?:19|20)\d{2}\b")
NUMBER = re.compile(r"-?\d+(?:[.,]\d+)*")
HEADER = re.compile(r"^(.+?)\s*\(\s*(?:(?:dalam|in)\s+)?([^()]+)\)$", re.I)
SCALES = {
    'thousand': ('ribu', 'thousand', '000'), 'million': ('juta', 'million'),
    'billion': ('miliar', 'milyar', 'billion'), 'trillion': ('triliun', 'trillion'),
}
CURRENCY = {'rp', 'idr', 'rupiah'}
_OTHER_UNITS = {'usd', 'eur', 'gbp', 'dolar', 'dollar', 'dollars', 'percent',
                'persen', 'points', 'poin', 'count', 'jumlah', 'permohonan',
                'units', 'unit', 'kg', 'km', 'ton', 'tonnes', 'kilograms',
                'petabyte', 'terabyte', 'gigabyte'}
ALIASES = {'revenue': 'pendapatan', 'requests': 'permohonan', 'rejected': 'ditolak',
           'accepted': 'diterima', 'segment': 'segmen'}


def _tokens(s):
    return {ALIASES.get(w, w) for w in re.findall(r'\w+', s.casefold())} - {'yang', 'of', 'the'}


def _scale(tokens):
    return {k for k, v in SCALES.items() if tokens.intersection(v)}


def _unit(source, query, lang):
    words, wanted = _tokens(source), _tokens(query)
    scale, requested = _scale(words), _scale(wanted)
    scale_words = {word for aliases in SCALES.values() for word in aliases}
    # A parenthetical qualifier such as (estimated) or (consolidated) is
    # not evidence of a unit. Only use explicit recognizable unit text.
    if source.strip() != '%' and (not words or words - (CURRENCY | _OTHER_UNITS | scale_words) or len(scale) > 1):
        return None
    if requested and requested != scale:
        return None
    if wanted & CURRENCY and (not words & CURRENCY or scale and not requested):
        return None
    if (wanted & {'petabyte', 'terabyte', 'gigabyte', 'ton', 'tonnes', 'kilograms'}) - words:
        return None
    other_currency = wanted & {'usd', 'eur', 'gbp', 'dolar', 'dollar', 'dollars'}
    if other_currency and not other_currency <= words:
        return None
    if re.search(r'\b(?:percent|persen)\b|%', query, re.I) and not (words & {'percent', 'persen'} or source.strip() == '%'):
        return None
    if words & CURRENCY and len(scale) == 1:
        key = next(iter(scale))
        return key + ' rupiah' if lang == 'en' else SCALES[key][0] + ' rupiah'
    return source.strip()


@dataclass(frozen=True)
class Box:
    text: str
    l: float
    t: float
    r: float
    b: float

    @property
    def x(self):
        return (self.l + self.r) / 2

    @property
    def y(self):
        return (self.t + self.b) / 2

    @property
    def h(self):
        return self.b - self.t


def _join(parts, sep):
    return Box(sep.join(w.text for w in parts), min(w.l for w in parts),
               min(w.t for w in parts), max(w.r for w in parts), max(w.b for w in parts))


def _words(page):
    """Use page-space char boxes (including transforms of nested form objects)."""
    height = page.get_height()
    words, token = [], []
    with closing(page.get_textpage()) as tp:
        if tp.count_chars() > 14000 or page.get_rotation() != 0:
            return []
        for i in range(tp.count_chars()):
            code = raw.FPDFText_GetUnicode(tp, i)
            ch = chr(code) if 31 < code <= 0x10FFFF else ' '
            if not ch.isspace():
                obj = raw.FPDFText_GetTextObject(tp, i)
                if not obj or raw.FPDFTextObj_GetTextRenderMode(obj) not in (0, 1, 2, 4, 5, 6):
                    ch = ' '
            if ch.isspace():
                if token:
                    words.append(_join(token, ''))
                    token = []
                continue
            l, b, r, t = tp.get_charbox(i)
            glyph = Box(ch, l, height-t, r, height-b)
            if token and (l < token[-1].l - 1 or l - token[-1].r > max(2, glyph.h * .65)):
                words.append(_join(token, ''))
                token = []
            token.append(glyph)
        if token:
            words.append(_join(token, ''))
    return [w for w in words if w.h > 0 and w.r > w.l]


def _phrases(words):
    # Rejoin split words/font runs on one visual baseline, without crossing panels.
    rows = []
    for w in sorted(words, key=lambda v: (v.b, v.l)):
        candidates = [row for row in rows[-8:] if abs(row[0].b-w.b) <= .41 * max(w.h, row[0].h)]
        if candidates:
            min(candidates, key=lambda row: abs(row[0].b-w.b)).append(w)
        else:
            rows.append([w])
    phrases = []
    for row in rows:
        group = []
        for w in sorted(row, key=lambda v: v.l):
            if group and (w.l-group[-1].r > max(group[-1].h, w.h) * 1.25 or w.l < group[-1].r-1.5):
                phrases.append(_join(group, ' '))
                group = []
            group.append(w)
        phrases.append(_join(group, ' '))
    return phrases


def _qid(text):
    m = QUARTER.fullmatch(text)
    if not m:
        return None
    year = int(m[2]) + (2000 if len(m[2]) == 2 else 0)
    return year * 4 + int(m[1]) - 1


def _request(question):
    # Negative constraints remove periods; never infer a period from a filename.
    positive = re.split(r'\b(?:jangan|kecuali|exclude|excluding|do not|without)\b', question, maxsplit=1, flags=re.I)[0]
    if re.search(r'\b(?:dan|and|versus|vs)\s+(?!(?:satuan|unit|units|label|labels|[1-4]Q\d{2,4}|(?:19|20)\d{2})\b)\D', positive, re.I):
        return None
    quarters = [_qid(m[0]) for m in QUARTER.finditer(positive)]
    years = [int(m[0]) for m in YEAR.finditer(QUARTER.sub('', positive))]
    if bool(quarters) == bool(years):
        return None
    ids = quarters or years
    if len(ids) < 2 or ids != sorted(set(ids)) or max(ids)-min(ids) > 19:
        return None
    if len(ids) == 2 and re.search(r'\b(?:sampai|hingga|ke|to|through)\b|[–-]', positive, re.I):
        ids = list(range(ids[0], ids[-1]+1))
    excluded = question[len(positive):]
    negatives = ([_qid(m[0]) for m in QUARTER.finditer(excluded)] if quarters
                 else [int(m[0]) for m in YEAR.finditer(excluded)])
    if set(ids).intersection(negatives):
        return None
    return positive, ids, bool(quarters)


def _numbers(labels, words):
    # A lone separator before three digits is ambiguous. Require another visible
    # decimal label (often a growth %) that establishes the page convention.
    marks = {m[1] for w in words if (m := re.fullmatch(r'[+−-]?\d+([.,])\d{1,2}%?', w.text))}
    if len(marks) > 1:
        return None
    dec = next(iter(marks), None)
    out = []
    for label in labels:
        s = label.text
        if not NUMBER.fullmatch(s):
            return None
        if '.' in s or ',' in s:
            if dec is None:
                return None
            group = ',' if dec == '.' else '.'
            pat = rf'-?(?:\d+|\d{{1,3}}(?:{re.escape(group)}\d{{3}})+)(?:{re.escape(dec)}\d+)?'
            if not re.fullmatch(pat, s):
                return None
            s = s.replace(group, '').replace(dec, '.')
        out.append(str(Decimal(s)))
    return out


def _quarters(words, phrases, query, ids, lang):
    ticks = [w for w in words if _qid(w.text) is not None]
    for first in ticks:
        if _qid(first.text) != ids[0]:
            continue
        row = sorted([w for w in ticks if w.x >= first.x and abs(w.y-first.y) < first.h*.6], key=lambda w: w.x)
        row = row[:ids[-1]-ids[0]+1]
        if [_qid(w.text) for w in row] != list(range(ids[0], ids[-1]+1)):
            continue
        gaps = [b.x-a.x for a,b in zip(row,row[1:])]
        step = median(gaps)
        if min(gaps) < .8*step or max(gaps) > 1.2*step:
            continue
        # Heading must be at the leading edge of the panel, above this axis,
        # not above another axis in the same horizontal lane.
        floor = max((w.b for w in ticks if abs(w.x-first.x)<step*.4 and w.b < first.t), default=0)
        heads = [(h, m) for h in phrases if floor < h.b < first.t and first.x-1.05*step <= h.l < first.x+.25*step and (m := HEADER.fullmatch(h.text))]
        if len(heads) != 1:
            continue
        head, match = heads[0]
        title = match[1].strip()
        unit = _unit(match[2], query, lang)
        if not unit or not _tokens(title) <= _tokens(query):
            continue
        lane = [w for w in words if head.b < w.y < first.t and row[0].x-step*.49 < w.x < row[-1].x+step*.49 and NUMBER.fullmatch(w.text)]
        aligned = [[w for w in lane if abs(w.x-t.x) < step*.28] for t in row]
        if len(lane) != len(row) or not all(len(v)==1 for v in aligned):
            continue
        values = _numbers([v[0] for v in aligned], words)
        if values:
            yield title, unit, [(t.text,v) for t,v in zip(row,values) if _qid(t.text) in ids]


def _annual(words, phrases, query, ids, lang, height):
    periods = [p for p in phrases if p.t < height*.3 and YEAR.search(p.text)]
    if len(periods) != 1 or not YEAR.fullmatch(periods[0].text) or int(periods[0].text) not in ids:
        return
    for head in phrases:
        tokens = _tokens(head.text)
        if not (2 <= len(tokens) <= 8 and tokens <= _tokens(query) and head.t > periods[0].b):
            continue
        # Prominent integer inside the same local card, above the next heading.
        bound = min((p.t for p in phrases if abs(p.l-head.l) < head.h and p.t > head.b and p.h >= .8*head.h and re.search('[a-zA-Z]', p.text)), default=head.b+height*.20)
        vals = [w for w in words if w.text.isdecimal() and w.h > head.h*1.25 and head.b < w.y < min(bound,head.b+height*.20) and head.l-head.h < w.x < head.r+head.h]
        if len(vals) == 1:
            if _scale(_tokens(query)) or _tokens(query) & (CURRENCY | {'persen', 'percent', 'usd'}):
                continue
            # A bare KPI card gives a metric and value, not a unit. The
            # first title word cannot be repurposed into a denominator.
            yield head.text, '', [(periods[0].text, vals[0].text)]


def _source(row, name, idx):
    key = passage_source_key(row)
    return {k: row[k] for k in ('doc','ordinal','location','body','method','metadata') if k in row} | {'source_key': key, 'name':name, 'id':idx}


def document_plot_for_question(store, params, names, question, rows, *, lang='id'):
    """Return a complete chart answer or None. rows must be selected passage rows.

    Read only active originals in `params['scope']` and `params['docs']`. All
    point references resolve to unchanged native passages, not OCR or synthetic rows.
    """
    req = _request(question)
    if not req:
        return None
    query, ids, quarterly = req
    pages = defaultdict(lambda: defaultdict(list))
    for row in rows:
        doc = row['doc']
        m = re.match(r'^Halaman (\d+)\b', row['location'])
        if (doc in params['docs'] and names.get(doc,'').lower().endswith('.pdf') and m
                and row.get('method') in {'Markdown', 'teks', 'tabel'}):
            pages[doc][int(m[1])].append(row)
    answers = []
    for doc, parts in pages.items():
        eligible = {pn: rs for pn, rs in parts.items() if (QUARTER.search if quarterly else YEAR.search)(' '.join(r['body'] for r in rs))}
        if not eligible:
            continue
        records = store.query('SELECT original FROM attachment WHERE scope=$scope AND doc=$doc AND expires_at > time::now()', {'scope':params['scope'], 'doc':doc})
        if not records or not isinstance(data := records[0].get('original'), bytes):
            continue
        series = defaultdict(list)
        try:
            with PDFIUM_LOCK, closing(pdfium.PdfDocument(data)) as pdf:
                for pn, rs in eligible.items():
                    if not 1 <= pn <= len(pdf):
                        continue
                    with closing(pdf[pn-1]) as page:
                        words = _words(page)
                        phrases = _phrases(words)
                        candidates = (_quarters(words, phrases, query, ids, lang) if quarterly else _annual(words, phrases, query, ids, lang, page.get_height()))
                        for title, unit, points in candidates:
                            # Link the passage containing the heading, not an unrelated asset on the page.
                            src = next((r for r in rs if _tokens(title) <= _tokens(r['body'])), None)
                            if src:
                                series[(title,unit)].extend((label,value,src) for label,value in points)
        except (pdfium.PdfiumError, ValueError, IndexError, OverflowError):
            continue
        for (title,unit), points in series.items():
            points.sort(key=lambda p: _qid(p[0]) if quarterly else int(p[0]))
            if [(_qid(l) if quarterly else int(l)) for l,_,_ in points] == ids:
                answers.append((doc,title,unit,points))
    if len(answers) != 1:
        return None
    doc,title,unit,points = answers[0]
    evidence, refs, plotted, caption = [], {}, [], []
    for label,value,row in points:
        ordinal = row['ordinal']
        if ordinal not in refs:
            src = refs[ordinal] = _source(row, names[doc], len(evidence)+1)
            evidence.append(src)
        src = refs[ordinal]
        plotted.append({'label':label,'value':value,'ordinal':ordinal,'location':src['location'],'source_key':src['source_key'],'evidence_id':src['id']})
        caption.append(f"{label}: {value} [{src['id']}]")
    chart = {'language':'en' if lang == 'en' else 'id', 'kind':'bar' if re.search(r'\b(?:bar|batang)\b', query,re.I) else 'line', 'doc':doc,'file':names[doc],'table':title,'ordinal':points[0][2]['ordinal'], 'x':('Quarter' if lang=='en' else 'Kuartal') if quarterly else ('Year' if lang=='en' else 'Tahun'), 'y':title,'unit':unit,'points':plotted,'filter':''}
    caption_title = f'{title} ({unit})' if unit else title
    text = f'{caption_title}: ' + '; '.join(caption) + '.'
    if not quarterly:
        maximum = max(Decimal(p['value']) for p in plotted)
        peaks = [p for p in plotted if Decimal(p['value']) == maximum]
        if len(peaks) == 1:
            p = peaks[0]
            value = f"{p['value']} {unit}" if unit else p['value']
            text += (' Highest' if lang == 'en' else ' Tertinggi') + f": {p['label']} ({value}) [{p['evidence_id']}]."
    return {'text':text, 'chart':chart, 'evidence':evidence, 'used':[s['id'] for s in evidence]}
