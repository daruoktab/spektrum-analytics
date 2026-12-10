"""A conservative reader for complete, single-passage dated count ledgers.

Only non-overlapping ISO-date records of the form 'date: 3 red, 4 blue boxes
received.' are supported. This is not general mathematical reasoning over prose.
"""
import re
from datetime import date

from .temporal_evidence import _MONTH


_STATUS = {'delivered':'delivered', 'dikirim':'delivered', 'terkirim':'delivered',
           'received':'received', 'diterima':'received', 'completed':'completed', 'selesai':'completed'}
_UNITS = {'paket':'packets', 'kotak':'boxes', 'sampel':'samples', 'botol':'bottles'}
_WORD = r'[^\W\d_]+'


def dated_count_answer(question, previous, rows, names):
    """Use only the current scope and explicit prior count filters, never its answer."""
    if len(names) != 1 or len(rows) != 1:
        return None
    row = rows[0]
    if row['doc'] not in names or not names[row['doc']].lower().endswith('.txt') or row.get('tabular'):
        return None
    sub = re.fullmatch(r'how many of (?:those|these) (?:were|are) ('+_WORD+r') ('+_WORD+r')\s*\?', question.strip(), re.I)
    if not sub:
        return None
    category, unit = (s.casefold() for s in sub.groups())
    body = row['body']; prior = previous.strip().casefold()
    scope = re.match(r'(?:sekarang fokus ke|now focus on) ([\w -]+)\.\s*', prior)
    if scope:
        if not re.search(r'(?<!\w)'+re.escape(scope[1])+r'(?!\w)', body, re.I): return None
        prior = prior[scope.end():]
    req = re.fullmatch(r'(?:berapa (?:total|jumlah) ('+_WORD+r') yang (?:benar-benar )?('+_WORD+r') pada|how many ('+_WORD+r') were (?:actually )?('+_WORD+r') in) ('+_WORD+r')(?: (\d{4}))?\?', prior)
    if not req: return None
    prior_unit, status = (req[1] or req[3]), _STATUS.get(req[2] or req[4]); month = _MONTH.get(req[5]); year = req[6]
    if not month or not status or _UNITS.get(prior_unit, prior_unit) != unit: return None
    seen_dates = set(); values = []; started = False; years = set()
    for line in (line.strip() for line in body.splitlines() if line.strip()):
        record = re.fullmatch(r'(\d{4}-\d\d-\d\d):\s*(.+?)\.?', line)
        if not record:
            if started or re.search(r'\d', line): return None
            continue
        started = True
        try: day = date.fromisoformat(record[1])
        except ValueError: return None
        if day in seen_dates: return None
        seen_dates.add(day)
        if day.month != month or (year and day.year != int(year)): continue
        years.add(day.year)
        fields = re.fullmatch(r'(.+?)\s+('+_WORD+r')\s+('+_WORD+r')(?:;\s*not ('+_WORD+r'))?', record[2].casefold())
        if not fields or fields[2] != unit: return None
        state = fields[3]; negated = fields[4]
        if state in {'reserved','planned','canceled','cancelled','direncanakan','dibatalkan'} and (not negated or _STATUS.get(negated) == status): continue
        if _STATUS.get(state) != status or negated: return None
        counts = {}
        for part in fields[1].split(','):
            pair = re.fullmatch(r'(0|[1-9]\d{0,8})\s+('+_WORD+r')', part.strip())
            if not pair or pair[2] in counts: return None
            counts[pair[2]] = int(pair[1])
        if category not in counts: return None  # An omitted category need not mean zero.
        values.append(counts[category])
    if not values or len(years) != 1: return None
    text = f'{category} {unit} ({status}, {years.pop():04d}-{month:02d}): ' + ' + '.join(map(str, values)) + f' = {sum(values)} [1].'
    return {'text': text, 'evidence': [row | {'id':1, 'name':names[row['doc']]}], 'used':[1]}
