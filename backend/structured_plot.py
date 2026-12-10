"""Bounded native chart projections for fiscal pairs and wide period tables.

Only project cells when both the measure and the requested slice resolve. Do
not degrade an incomplete period range into an unfiltered two-column chart.
"""

import math
import re
from collections import defaultdict

from openpyxl.utils import get_column_letter

from .passage_identity import MAX_PACKED_PASSAGES as MAX_SOURCES
from .upload_fiscal import fiscal_choices, read_fiscal_cells
from .upload_tables import _cell_value

MAX_POINTS = 200
YEAR_SPAN = re.compile(r"\b((?:19|20)\d{2})\s*[-–—/]\s*(\d{4}|\d{2})\b")
PERIOD_SLICE = re.compile(
    r"\b(?:periods?|periode)\s*0*(\d{1,3})(?:\s*(?:to|through|hingga|sampai|[-–—])\s*0*(\d{1,3}))?\b", re.I
)
ROW_KEY = re.compile(
    r"(?:[A-Za-z]+\s+)?(\d{4})\s+(?:to|[-–])\s+(?:[A-Za-z]+\s+)?(\d{4})\s*\(Period\s+(\d+)\)", re.I
)
WIDE_HEADER = re.compile(r"(.+?)\s+(Periodic|Moving Annual Average)\s+(.+)", re.I)


def _words(text):
    # Unit denominators can contain thousands separators in the question but
    # not in native headers. Do not change the source numeric cell contents.
    text = re.sub(r'(?<=\d),(?=\d{3}\b)', '', text.casefold())
    return ' '.join(re.findall(r'[^\W_]+', text))


def _phrase(phrase, words):
    return f' {phrase} ' in f' {words} '


def _chart(doc, file, table, kind, x, y, unit, points, scope):
    ordinals = list(dict.fromkeys(p['ordinal'] for p in points))
    if not 2 <= len(points) <= MAX_POINTS or len(ordinals) > MAX_SOURCES:
        return None
    return dict(doc=doc, file=file, table=table, kind=kind, x=x, y=y, unit=unit,
                points=points, filter=scope, ordinal=ordinals[0], ordinals=ordinals)


def _fiscal_plot(store, params, names, choices, question, kind, en):
    words = _words(question)
    matches = []
    for choice in choices.values():
        # Native profile records: ticker · canonical metric (source label) · unit.
        title = choice.get('title') or ''
        match = re.fullmatch(r'[^·]+ · (.+?) \((.+)\) · [^·]+', title)
        if match and any(_phrase(_words(x), words) for x in match.groups()):
            matches.append((choice, match[2 if en else 1]))
    if len(matches) != 1:
        return None
    choice, label = matches[0]
    verified = read_fiscal_cells(store, params, names, choice)
    if not verified:
        return None
    source, by_year = verified
    grid = source['grid']
    scales = {'IDR million': (6, 'Rp juta'), 'IDR billion': (9, 'Rp miliar')}
    src = grid['source_unit']
    units = [unit for unit, aliases in [('IDR million', ('juta', 'million', 'millions')),
                                        ('IDR billion', ('miliar', 'billion', 'billions'))]
             if any(_phrase(a, words) for a in aliases)]
    if len(units) > 1 or re.search(r'\b(?:usd|eur|dolar|dollar|triliun|trillion|ribu|thousand|percent|persen)\b|[%$€]', question, re.I):
        return None
    dst = units[0] if units else src
    unit = dst if en else scales[dst][1]
    desc = bool(re.search(r'\b(?:newest|latest first|descending|terbaru|menurun)\b', question, re.I))
    points = []
    for year in sorted(by_year, reverse=desc):
        value, cell = by_year[year]
        value = value.scaleb(scales[src][0] - scales[dst][0])
        if not math.isfinite(float(value)):
            return None
        points.append(dict(label=f'FY{year}', value=format(value, 'f'), row=grid['first'],
                           column=ord(cell[0]) - ord('A') + 1, cell=f"{grid['sheet']}!{cell}",
                           ordinal=source['ordinal']))
    doc = choice['doc']
    return _chart(doc, names[doc], choice['name'], kind, 'Fiscal year' if en else 'Tahun fiskal',
                  label, unit, points, ', '.join(p['label'] for p in points))


def _periods(question, span, span_end):
    year, end = int(span[1]), int(span[2])
    if len(span[2]) == 2:
        end = (year // 100) * 100 + end
        if end < year:
            end += 100
    if end != year + 1:
        return None
    first, last = int(span_end[1]), int(span_end[2] or span_end[1])
    if not 1 <= first <= last <= MAX_POINTS:
        return None
    periods = list(range(first, last + 1))
    explicit = [int(k) for k in re.findall(r'\bP(\d{1,3})\b', question, re.I)]
    if explicit:
        if sorted(explicit) != periods:
            return None
        periods = explicit
    return year, end, periods


def _wide_plan(schema, words, question, periods):
    headers = schema['columns']
    axes = [i for i, h in enumerate(headers) if _words(h) in {'time period', 'period', 'periode'}]
    if len(axes) != 1 or len(headers) > 100 or len({_words(h) for h in headers}) != len(headers):
        return None
    groups = defaultdict(dict)
    for i, h in enumerate(headers):
        match = WIDE_HEADER.fullmatch(h)
        if not match:
            continue
        category, mode, metric = match.groups()
        mode_words, metric_words = _words(mode), _words(metric)
        if not _phrase(mode_words, words) or not _phrase(metric_words, words):
            continue
        groups[(mode, metric)][category] = i
    if len(groups) != 1:
        return None
    (mode, metric), categories = next(iter(groups.items()))
    if len(periods) == 1 and ':' in question:
        # The last clause is an explicit comma-separated category list. Match
        # whole labels ("Central" must not match inside "North West And Central").
        requested = [x.strip().strip('.!?') for x in question.rsplit(':', 1)[1].split(',')]
        lookup = {_words(k): k for k in categories}
        if any(_words(x) not in lookup for x in requested):
            return None
        labels = [lookup[_words(x)] for x in requested]
        if len(set(labels)) != len(labels) or (re.search(r'\b(all|semua)\b', words) and set(labels) != set(categories)):
            return None
    else:
        labels = [k for k in categories if _phrase(_words(k), words)]
        if not labels and len(periods) == 1 and re.search(r'\b(all|semua)\b', words):
            labels = list(categories)
    if (len(periods) > 1 and len(labels) != 1) or not 2 <= len(periods) * len(labels) <= MAX_POINTS:
        return None
    return axes[0], [(k, categories[k]) for k in labels], mode, metric


def _wide_plot(store, params, names, schema, plan, selection, kind, en, question):
    year, end, periods = selection
    axis, columns, mode, metric = plan
    doc, table = schema['doc'], schema['name']
    blocks = store.query(
        'SELECT ordinal,grid FROM passage WHERE scope=$scope AND doc=$doc AND grid.table=$table ORDER BY ordinal',
        {'scope': params['scope'], 'doc': doc, 'table': table},
    )
    percent = _words(metric) in {'percentage', 'percent'}
    points = {}
    for block in blocks:
        grid = block['grid']
        if grid['header'] != schema['columns']:
            return None
        for offset, row in enumerate(grid['rows']):
            if axis >= len(row) or offset in grid.get('summary_rows', []):
                continue
            key = ROW_KEY.fullmatch(str(row[axis]).strip())
            if not key or (int(key[1]), int(key[2])) != (year, end) or int(key[3]) not in periods:
                continue
            period, rn = int(key[3]), grid['first'] + offset
            for category, idx in columns:
                if idx >= len(row) or (period, idx) in points:
                    return None
                parsed = _cell_value(str(row[idx]).strip(), grid.get('cell_types', {}).get(f'{offset}:{idx}'))
                if not parsed or parsed[1] not in ({'number', 'percent'} if percent else {'number'}) or not math.isfinite(float(parsed[0])):
                    return None
                col = grid.get('first_column', 1) + idx
                cell = f'{get_column_letter(col)}{rn}'
                if grid.get('sheet'):
                    cell = f"{grid['sheet']}!{cell}"
                points[period, idx] = dict(label=f'P{period:02}' if len(periods) > 1 else category,
                                           value=str(parsed[0]), row=rn, column=col, cell=cell, ordinal=block['ordinal'])
    if len(points) != len(columns) * len(periods):
        return None
    ordered = [points[p, idx] for p in periods for _, idx in columns]
    x = 'Period' if en else 'Periode'
    y = schema['columns'][columns[0][1]]
    if len(periods) == 1:
        x = ('Region' if en else 'Wilayah') if re.search(r'\b(regions?|wilayah)\b', question, re.I) else ('Category' if en else 'Kategori')
        y = f'{mode} {metric}'
    scope = f'{year}–{end}, ' + ', '.join(f'P{p:02}' for p in periods)
    return _chart(doc, names[doc], table, kind, x, y, 'percent' if percent else metric, ordered, scope)


def structured_chart(store, params, names, schemas, question, lang):
    """Return (handled, chart). Other intents continue to the generic planner."""
    kinds = [k for k, pattern in [('line', r'\b(line|garis)\b'), ('bar', r'\b(bar|batang)\b')]
             if re.search(pattern, question, re.I)]
    if not kinds:
        return False, None
    if len(kinds) != 1:
        return True, None
    kind, en = kinds[0], lang == 'en'
    spans = list(YEAR_SPAN.finditer(question))
    slices = list(PERIOD_SLICE.finditer(question))
    wide = [s for s in schemas if s['doc'] in names and s['doc'] in params['docs']
            and any(WIDE_HEADER.fullmatch(h) for h in s['columns'])]
    if spans and slices and wide:
        selection = _periods(question, spans[0], slices[0])
        if len(spans) != 1 or len(slices) != 1 or not selection:
            return True, None
        plans = [(s, plan) for s in wide if (plan := _wide_plan(s, _words(question), question, selection[2]))]
        if len(plans) != 1:
            return True, None
        return True, _wide_plot(store, params, names, *plans[0], selection, kind, en, question)
    if re.search(r'\bFY\s*\d{4}\b|\bfiscal years?\b|\btahun fiskal\b', question, re.I):
        choices = fiscal_choices(store, params, question)
        if choices:
            return True, _fiscal_plot(store, params, names, choices, question, kind, en)
    return False, None
