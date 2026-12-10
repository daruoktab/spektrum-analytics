"""Verified single-table operations on bounded, keyed native wide-table rows.

A previous *question* may specify a scope, never answer values. We require a
single selected document/table, exact keys and stable headers across windows.
The caller supplies all its owner-scoped native windows, not retrieval hits.
"""
import re
from dataclasses import dataclass
from decimal import DecimalException, localcontext

from openpyxl.utils import get_column_letter

from .passage_identity import MAX_PACKED_PASSAGES
from .structured_plot import (
    PERIOD_LABELS, PERIOD_SLICE, ROW_KEY, WIDE_HEADER, YEAR_SPAN, _periods, _phrase,
    _wide_plan, _words,
)
from .upload_followup import chart_request
from .upload_tables import _cell_value, grid_coordinates

_PERIODIC, _ANNUAL = 'periodic', 'moving annual average'
_RATE = re.compile(r'(.+?) per ([1-9]\d*) (.+)')
_PCT = {'percentage', 'percent'}


class Unsupported(ValueError):
    """No single verifiable reading; defer to the normal retrieval flow."""


def need(condition):
    if not condition:
        raise Unsupported


def _modes(q):
    return {mode for mode, pattern in [(_PERIODIC, r'\bperiodic\b'),
            (_ANNUAL, r'\bmoving annual\b|\bmaa\b')] if re.search(pattern, q)}


def _extremes(q):
    return bool((re.search(r'\bhighest\b|\bmaximum\b', q) and re.search(r'\blowest\b|\bminimum\b', q))
                or re.search(r'\bextremes\b|\bextrema\b', q))


_COUNTS = ('zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten')


def _count_matches(text, size):
    for m in re.finditer(r'\ball (\d+|' + '|'.join(_COUNTS) + r')\b', text, re.I):
        n = m[1].casefold()
        need((int(n) if n.isdigit() else _COUNTS.index(n)) == size)


def _scope(text, count, *, series=False):
    spans, slices = list(YEAR_SPAN.finditer(text)), list(PERIOD_SLICE.finditer(text))
    need(len(spans) == count and len(slices) == 1)
    rest = YEAR_SPAN.sub('', PERIOD_SLICE.sub('', text))
    if series:
        rest = PERIOD_LABELS.sub('', rest)
    need(not re.search(r'\b(?:19|20)\d{2}\b|\bP\d+\b|\b(?:periods?|periode)\s+\d', rest, re.I))
    keys = []
    for span in spans:
        sel = _periods(text, span, slices[0])
        need(sel and (2 <= len(sel[2]) <= 24 if series else len(sel[2]) == 1))
        keys.extend((sel[0], sel[1], period) for period in sel[2])
    need(len(set(keys)) == len(keys))
    return sorted(keys)


@dataclass
class PeriodRow:
    block: dict
    offset: int
    source_id: int

    @property
    def grid(self):
        return self.block['grid']

    def refs(self, *indices, header=False):
        grid = self.grid
        sheet = grid.get('sheet')
        if header and sheet is not None:
            grid = grid | {'first': grid.get('header_row')}
        coordinates = [grid_coordinates(grid, 0 if header else self.offset, i) for i in indices]
        need(coordinates and all(coordinates))
        rn = coordinates[0][0]
        cols = sorted({point[1] for point in coordinates})
        ranges = []
        for c in cols:
            if ranges and ranges[-1][1] == c - 1:
                ranges[-1][1] = c
            else:
                ranges.append([c, c])
        if sheet is not None:
            def cell(c):
                return f'{get_column_letter(c)}{rn}'
            loc = ', '.join(f'{sheet}!{cell(a)}' + (f':{cell(b)}' if a != b else '') for a, b in ranges)
        else:
            line = 'header' if header else f'row {rn}'
            loc = line + ', field(s) ' + ', '.join(str(a) + (f'–{b}' if a != b else '') for a, b in ranges)
        return f'`{loc}` [{self.source_id}]'

    def value(self, col, metric):
        raw = str(self.grid['rows'][self.offset][col]).strip()
        if raw.casefold() == '[z]' or raw == '':
            return None, raw or '(blank)'
        kind = self.grid.get('cell_types', {}).get(f'{self.offset}:{col}')
        parsed = _cell_value(raw, kind)
        need(parsed and parsed[1] in ({'number', 'percent'} if metric in _PCT else {'number'}))
        n = parsed[0]
        need(n.is_finite() and abs(n.adjusted()) <= 30 and abs(n.as_tuple().exponent) <= 30)
        return n, format(n, 'f') + ('%' if metric in _PCT else '')


def _read(blocks, keys, names):
    g = blocks[0]['grid']
    headers = g['header']
    norm = [_words(h) for h in headers]
    need(1 < len(headers) <= 100 and len(set(norm)) == len(headers))
    axes = [i for i, h in enumerate(norm) if h in {'time period', 'period', 'periode'}]
    need(len(axes) == 1)
    axis = axes[0]
    columns = {}
    labels = {}
    for i, h in enumerate(headers):
        if i == axis:
            continue
        # Do not assert a missing exposure if there are unaccounted-for columns.
        m = WIDE_HEADER.fullmatch(h)
        need(m)
        label, mode, metric = m.groups()
        cat = _words(label)
        need(cat)
        key = (cat, _words(mode), _words(metric))
        need(key not in columns)
        labels[cat] = label
        columns[key] = i
    wanted = set(keys)
    found = {}
    evidence = []
    total = 0
    seen = set()
    for b in blocks:
        grid = b['grid']
        total += len(grid['rows'])
        need(total <= 3000 and b['ordinal'] not in seen)
        seen.add(b['ordinal'])
        need(all(grid.get(k) == g.get(k) for k in ('table', 'sheet', 'first_column', 'header_row', 'header')))
        sid = len(evidence) + 1
        for offset, row in enumerate(grid['rows']):
            if offset in grid.get('summary_rows', ()) or len(row) <= axis:
                continue
            m = ROW_KEY.fullmatch(str(row[axis]).strip())
            if m and (k := tuple(map(int, m.groups()))) in wanted:
                need(len(row) == len(headers) and k not in found)
                found[k] = PeriodRow(b, offset, sid)
        if any(v.source_id == sid for v in found.values()):
            ev = {k: b[k] for k in ('doc', 'ordinal', 'method', 'location', 'body')}
            evidence.append(dict(ev, id=sid, name=names[b['doc']]))
    need(set(found) == wanted)
    return axis, columns, labels, found, evidence


def _intent(question, previous):
    q, p = question.casefold(), previous.casefold()
    # Only positive, unfiltered operations: no guessed constraints, exposure
    # assumptions, derived charts, forecasts or second independent analyses.
    need(not re.search(r'\b(?:not (?:in )?percentage points|relative (?:change|spread)|percentage change|percent change)\b|[$€£]', q))
    need(not re.search(r'\b(?:except|excluding|exclude|without|only those|among|between the|median|forecast|predict\w*|weighted|quartile|assum\w*|hypothetical|threshold|at least|at most|less than|greater than|more than|under|over|instead of|also|draw|plot|make a chart|top \d+|bottom \d+)\b', q))
    if _extremes(q) and re.search(r'\bspread\b|\brange\b', q):
        if not YEAR_SPAN.search(q):
            need(re.search(r'\b(?:keep|same|switch)\b', q) and YEAR_SPAN.search(p))
            need(_intent(previous, '')[0] == 'rank' and len(_modes(p)) == 1 and _modes(p) != _modes(q))
            need(not PERIOD_SLICE.search(q) and not re.search(r'\bP\d+\b|\b(?:19|20)\d{2}\b', q, re.I))
            return 'rank', previous, question
        return 'rank', question, question
    if re.search(r'\b(?:furthest|farthest|most) above\b', q) and re.search(r'\bgaps?\b', q):
        if (re.search(r'\bsame\b', q) and re.search(r'\b(?:periods|period)\b', q)
                and re.search(r'\bsubtract\b[^.!?]{0,65}\bmoving annual average\b[^.!?]{0,25}\bfrom\b', q)
                and re.search(r'\b(?:narrow|shrink|decrease)\w*\b', q) and re.search(r'\blast period\b', q)):
            need(_modes(q) == {_ANNUAL} and _modes(p) == {_PERIODIC} and chart_request(previous))
            need(not YEAR_SPAN.search(q) and not PERIOD_SLICE.search(q) and not PERIOD_LABELS.search(q))
            return 'series_gaps', previous, question
        need(re.search(r'\b(?:that|the|previous) chart\b', q) and _modes(q) == {_ANNUAL})
        need(re.search(r'\bbar\b', p) and _modes(p) == {_PERIODIC} and not YEAR_SPAN.search(q)
             and not PERIOD_SLICE.search(q) and not re.search(r'\bP\d+\b|\b(?:19|20)\d{2}\b', q, re.I))
        return 'gaps', previous, question
    if re.search(r'\b(?:zero|0\s*%)', q) and _modes(q) == {_PERIODIC, _ANNUAL}:
        return 'zero', question, question
    if re.search(r'\byear[- ]on[- ]year\b|\byoy\b', q) and 'change' in q:
        return 'change', question, question
    if re.search(r'\btotal\b', q) and re.search(r'\b(?:how many|calculate|compute|determine)\b', q):
        return 'exposure', question, question
    raise Unsupported


def _answer(question, previous, blocks, names, lang):
    op, scope, current = _intent(question, previous)
    keys = _scope(scope, 2 if op == 'change' else 1, series=op == 'series_gaps')
    axis, cols, labels, found, evidence = _read(blocks, keys, names)
    need(len(evidence) <= MAX_PACKED_PASSAGES)
    words = _words(scope)
    qwords = _words(current)
    modes = _modes(current.casefold())
    need(op in {'zero', 'gaps', 'exposure'} or len(modes) == 1)
    modes = {_PERIODIC, _ANNUAL} if op in {'zero', 'gaps', 'series_gaps'} else modes
    if op == 'exposure':
        need(not modes or modes == {_PERIODIC})
        modes = {_PERIODIC}
    metrics = {metric for _, mode, metric in cols if mode in modes}
    # Bind units through the header, not a file name or nominal topic.
    if op == 'exposure':
        metrics = {m for m in metrics if (r := _RATE.fullmatch(m)) and _phrase(r[1], words)}
        need(len({metric for _, _, metric in cols}) == 1)
    else:
        pct = bool(re.search(r'\bpercent(?:age)?s?\b|%', scope, re.I))
        metrics = {m for m in metrics if (m in _PCT and pct) or (m not in _PCT and _phrase(m, words))}
    need(len(metrics) == 1)
    metric = metrics.pop()
    if metric not in _PCT:
        need(not re.search(r'\bpercent(?:ages?|s)?\b|%', re.sub(r'\bnot (?:in )?percent\b', '', current, flags=re.I), re.I))
    elif re.search(r'\bper\b', scope, re.I):
        raise Unsupported
    elif op == 'change':
        need(re.search(r'\bpercentage[- ]points?\b', current, re.I))
    available = {cat for cat, _, m in cols if m == metric}
    cats = [c for c in labels if c in available and _phrase(c, words)]
    # Reject extra numerical bounds or inputs rather than silently dropping
    # an unparsed period/list or applying the operation to the full row.
    for text in {scope, current}:
        rest = YEAR_SPAN.sub('', PERIOD_SLICE.sub('', text))
        if op == 'series_gaps':
            rest = PERIOD_LABELS.sub('', rest)
        rest = re.sub(r'\ball \d+\b', '', rest, flags=re.I)
        if op == 'zero':
            rest = re.sub(r'\b0(?:\.0+)?\s*%', '', rest)
        for phrase in (metric, *labels):
            rest = re.sub(rf'(?<!\w){re.escape(phrase)}(?!\w)', '', _words(rest))
        need(not re.search(r'\b\d+\b', rest))
        _count_matches(text, len(available))
    row = found[keys[0]]
    headers = row.grid['header']
    en = lang == 'en'
    unit = ('percentage points' if en else 'poin persentase') if metric in _PCT else metric
    fmt = lambda x: format(x, 'f')
    lines = []
    for y, end, period in keys:
        lines.append(f'{y}–{end} P{period:02}: {found[y, end, period].refs(axis)}')
    def column(c, mode):
        i = cols.get((c, mode, metric))
        need(i is not None)
        return i
    if op == 'rank':
        need(not cats and not any(_phrase(c, qwords) for c in labels))
        mode = next(iter(modes))
        values = {}
        missing = []
        scanned = []
        for cat, label in labels.items():
            if cat not in available:
                continue
            i = column(cat, mode)
            scanned.append(i)
            n, display = row.value(i, metric)
            if n is None:
                missing.append(f'{label}: {display}')
                continue
            values[cat] = (n, f'{label}: {display} ({row.refs(i)})')
        need(len(values) >= 2)
        hi, lo = max(v[0] for v in values.values()), min(v[0] for v in values.values())
        for edge, label in [(hi, 'Highest' if en else 'Tertinggi'), (lo, 'Lowest' if en else 'Terendah')]:
            lines.append(label + ' (' + mode + '): ' + '; '.join(s for n, s in values.values() if n == edge) + '.')
        lines.append(('Spread' if en else 'Selisih') + f': {fmt(hi - lo)} {unit}. ' + row.refs(*scanned))
        if missing:
            lines.append(('Not numeric: ' if en else 'Bukan angka: ') + '; '.join(missing) + '.')
    elif op == 'gaps':
        plan = _wide_plan({'columns': headers}, words, scope, [keys[0][2]])
        need(plan and _words(plan[3]) == metric and _words(plan[2]) == _PERIODIC)
        selection = [_words(label) for label, _ in plan[1]]
        need(set(selection) == available and not any(_phrase(c, qwords) for c in labels))
        gaps = {}
        lines.append(f'{_PERIODIC} − {_ANNUAL} ({unit}):')
        for c in selection:
            i, j = column(c, _PERIODIC), column(c, _ANNUAL)
            a, ad = row.value(i, metric)
            b, bd = row.value(j, metric)
            need(a is not None and b is not None)
            gaps[c] = a - b
            absolute = f'; |gap| = {fmt(abs(gaps[c]))}' if gaps[c] < 0 and 'absolute' in qwords else ''
            lines.append(f'{labels[c]}: {ad} − {bd} = {fmt(gaps[c])}{absolute} ({row.refs(i, j)}).')
        top = max(gaps.values())
        if top > 0:
            lines.append(('Furthest above' if en else 'Selisih positif terbesar') + ': ' + ', '.join(labels[c] for c in selection if gaps[c] == top) + f' ({fmt(top)} {unit}).')
        else:
            lines.append('None was above its own average.' if en else 'Tidak ada yang melampaui rata-ratanya.')
    elif op == 'series_gaps':
        plan = _wide_plan({'columns': headers}, words, scope, [key[2] for key in keys])
        need(plan and _words(plan[3]) == metric and _words(plan[2]) == _PERIODIC)
        need(not any(_phrase(category, qwords) for category in labels))
        label = plan[1][0][0]
        cat = _words(label)
        periodic, annual = column(cat, _PERIODIC), column(cat, _ANNUAL)
        gaps = {}
        lines = [f'{label}, {_PERIODIC} − {_ANNUAL} ({unit})']
        for key in keys:
            source = found[key]
            rate, rate_text = source.value(periodic, metric)
            average, average_text = source.value(annual, metric)
            need(rate is not None and average is not None)
            p = key[2]
            gaps[p] = rate - average
            lines.append(f'P{p:02}: {rate_text} − {average_text} = {gaps[p]:+f} ({source.refs(periodic, annual)}).')
        peak = max(gaps.values())
        last = keys[-1][2]
        tied = ', '.join(f'P{p:02}' for p, gap in gaps.items() if gap == peak)
        largest = ('Furthest above' if en else 'Selisih positif terbesar') if peak > 0 else (
            'Largest signed gap (no period above its average)' if en else
            'Selisih bertanda terbesar (tidak ada periode di atas rata-rata)'
        )
        narrowed = 'Gap narrowed' if en else 'Selisih menyempit'
        refs = ' '.join(f"[{row['id']}]" for row in evidence)
        lines.append(f'{largest}: {tied} ({fmt(peak)} {unit}). {refs}')
        decline = fmt(peak - gaps[last])
        lines.append(f'{narrowed} by {decline} {unit} by P{last:02}. {refs}' if en
                     else f'{narrowed} {decline} {unit} sampai P{last:02}. {refs}')
    else:
        need(len(cats) == 1)
        cat = cats[0]
        label = labels[cat]
        if op == 'zero':
            reported = []
            for mode in (_PERIODIC, _ANNUAL):
                i = column(cat, mode)
                n, d = row.value(i, metric)
                lines.append(f'{label}, {mode}: {d} ({row.refs(i)}).')
                if n == 0:
                    reported.append(mode)
            lines.append((('Reported zero: ' if en else 'Nol dilaporkan: ') + ', '.join(reported)) if reported else
                         ('Neither cell reports numeric zero.' if en else 'Kedua sel tidak melaporkan angka nol.'))
        elif op == 'change':
            need(keys[1][0] == keys[0][0] + 1)
            i = column(cat, next(iter(modes)))
            values = []
            for k in keys:
                r = found[k]
                n, d = r.value(i, metric)
                need(n is not None)
                values.append(n)
                lines.append(f'{label}, {k[0]}–{k[1]}: {d} ({r.refs(i)}).')
            delta = values[1] - values[0]
            movement = ('increase', 'decrease', 'unchanged') if en else ('kenaikan', 'penurunan', 'tetap')
            tags = ' '.join(f'[{sid}]' for sid in dict.fromkeys(found[k].source_id for k in keys))
            lines.append(f'{movement[0 if delta > 0 else 1 if delta < 0 else 2].capitalize()}: {fmt(abs(delta))} {unit}. {tags}')
        else:
            numerator, base, denominator = _RATE.fullmatch(metric).groups()
            need(len(base) <= 10)
            # Only make an absence claim for a fully accounted-for, rates-only table.
            need(not re.search(r'\d', PERIOD_SLICE.sub('', YEAR_SPAN.sub('', scope))))
            i = column(cat, _PERIODIC)
            n, d = row.value(i, metric)
            need(n is not None)
            lines.append(f'{label}: {d} {metric} ({row.refs(i)}).')
            hdr = row.refs(*range(len(headers)), header=True)
            if en:
                lines.append(f'Total {numerator} cannot be determined. The table reports rates, not actual {denominator} for this period ({hdr}). Total = {d} × actual {denominator} / {int(base):,}, subject to rounding.')
            else:
                lines.append(f'Total {numerator} tidak dapat ditentukan. Tabel berisi rasio, bukan jumlah aktual {denominator} pada periode ini ({hdr}). Total = {d} × {denominator} aktual / {int(base):,}, dengan pembulatan.')
    return {'text': '\n'.join(lines), 'evidence': evidence, 'used': [e['id'] for e in evidence]}


def verified_period_answer(question, previous, rows, names, *, lang='en') -> dict | None:
    if len(names) != 1 or not question:
        return None
    blocks = [r for r in rows if r.get('doc') in names and r.get('grid')]
    if not blocks or len(blocks) > 120:
        return None
    if any(not all(k in r for k in ('location', 'body', 'method', 'ordinal'))
           or not all(k in r['grid'] for k in ('header', 'rows', 'table', 'first')) for r in blocks):
        return None
    try:
        with localcontext() as ctx:
            ctx.prec = 80
            return _answer(question, previous or '', blocks, names, lang)
    except (Unsupported, DecimalException):
        return None
