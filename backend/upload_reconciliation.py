"""Source-cell accounting checks for recognized IDX statements and exact item conflicts.

The rules identify taxonomy labels, never issuer names, coordinates, years or values.
Missing, repeated or non-numeric operands cannot establish an identity.
"""

import re
from collections import defaultdict
from decimal import Decimal

from . import prompts

_LABELS = {
    'Total assets': 'assets', 'Total liabilities': 'liabilities', 'Total equity': 'equity',
    'Total profit (loss)': 'profit', 'Profit (loss) attributable to parent entity': 'parent',
    'Profit (loss) attributable to non-controlling interests': 'nci',
    'Cash and cash equivalents': 'position',
    'Total net increase (decrease) in cash and cash equivalents': 'net',
    'Cash and cash equivalents cash flows, beginning of the period': 'open',
    'Effect of exchange rate changes on cash and cash equivalents': 'fx',
    'Cash and cash equivalent of deconsolidated subsidiaries': 'decon',
    'Other increase (decrease) in cash and cash equivalents': 'other',
    'Cash and cash equivalents cash flows, end of the period': 'close',
}
_ROLES = {
    'balance': ('liabilities', 'equity', 'assets'),
    'attribution': ('parent', 'nci', 'profit'),
    'cash': ('open', 'net', 'fx', 'decon', 'other', 'close', 'position'),
}
_TITLES = {
    'balance': ('Uji keseimbangan neraca', 'Balance sheet check'),
    'attribution': ('Rekonsiliasi laba grup', 'Group profit attribution'),
    'cash': ('Rekonsiliasi saldo kas dan neraca', 'Cash bridge and balance sheet check'),
}
_HEADERS = {'CurrentYearDuration': 'current', 'CurrentYearInstant': 'current',
            'PriorYearDuration': 'prior', 'PriorEndYearInstant': 'prior', 'PriorYearInstant': 'prior'}


def statement_operands(sheet, rows, years):
    """Read typed cells and period labels together, including explicit blank adjustment cells."""
    headers = rows.get(4, {})
    periods = [_HEADERS.get(headers.get(c, {}).get('value')) for c in (2, 3)]
    if set(periods) != {'prior', 'current'} or set(years) != set(periods):
        return
    for rn, cells in rows.items():
        en = cells.get(4, {}).get('value')
        role = _LABELS.get(en)
        if role is None:
            continue
        for col, period in zip((2, 3), periods, strict=True):
            cell = cells.get(col, {})
            raw = cell.get('value')
            # True empty is distinct from a formula without a cached result, text and errors.
            valid = cell.get('data_type') == 'n' and type(raw) in (int, float) and Decimal(str(raw)).is_finite()
            blank = raw is None and not cell.get('has_formula')
            yield years[period], role, {
                'sheet': sheet, 'ref': f"{'BC'[col - 2]}{rn}", 'row': rn,
                'header': headers[col]['value'], 'label_en': en,
                'label_id': str(cells.get(1, {}).get('value') or en),
                'value': str(raw) if valid else None, 'blank': blank,
            }


def accounting_checks(operands, unit):
    """Only unique, source-typed operands from the same financial statement may be combined."""
    if unit not in {'IDR million', 'IDR billion'}:
        return
    by_year = defaultdict(lambda: defaultdict(list))
    for year, role, cell in operands:
        by_year[year][role].append(cell)
    for year, roles in by_year.items():
        for kind, needed in _ROLES.items():
            if any(len(roles[role]) != 1 for role in needed):
                continue
            cells = {role: roles[role][0] for role in needed}
            if any(c['value'] is None and not (kind == 'cash' and role == 'decon' and c['blank'])
                   for role, c in cells.items()):
                continue
            primary = [c for role, c in cells.items() if role != 'position']
            if len({(c['sheet'], c['header']) for c in primary}) != 1:
                continue
            if kind == 'cash':
                # A different cash-flow layout could contain additional adjustments. Never omit them.
                cash_rows = sorted(c['row'] for c in primary)
                if cash_rows != list(range(cash_rows[0], cash_rows[0] + len(primary))):
                    continue
                if cells['position']['sheet'] == cells['open']['sheet']:
                    continue
            yield {'kind': kind, 'year': year, 'unit': unit, 'cells': cells}


def render_check(check, lang):
    english = prompts.normalize_language(lang) == 'en'
    kind, unit, cells = check['kind'], check['unit'], check['cells']
    def fmt(value):
        return prompts.format_annual_number(value, lang)

    n = {k: Decimal(c['value']) for k, c in cells.items() if c['value'] is not None}
    unit = unit if english else ('Rp juta' if unit == 'IDR million' else 'Rp miliar')
    lines = [f"{_TITLES[kind][english]} · FY{check['year']} ({unit})"]
    for role in _ROLES[kind]:
        c = cells[role]
        value = fmt(n[role]) if role in n else ('blank, no amount reported' if english else 'kosong; tidak ada angka dilaporkan')
        lines.append(f"{c['label_en' if english else 'label_id']}: {value} (`{c['sheet']}!{c['ref']}`, {c['header']}).")
    last = {'balance': 'assets', 'attribution': 'profit', 'cash': 'close'}[kind]
    parts = [n[k] for k in _ROLES[kind] if k not in (last, 'position') and k in n]
    total = sum(parts)
    terms = fmt(parts[0]) + ''.join((' − ' if x < 0 else ' + ') + fmt(abs(x)) for x in parts[1:])
    delta = n[last] - total
    lines.append(f"{terms} = {fmt(total)}; " + ('reported minus calculated' if english else 'selisih angka laporan dikurangi hasil hitung') + f": {fmt(delta)}.")
    if kind == 'cash':
        lines.append(('Closing minus opening balance' if english else 'Saldo akhir dikurangi saldo awal') + f": {fmt(n['close'] - n['open'])}; " + ('closing cash minus balance sheet cash' if english else 'selisih kas akhir dengan neraca') + f": {fmt(n['close'] - n['position'])}.")
    elif kind == 'balance':
        lines.append((('Balanced.' if english else 'Neraca seimbang.') if not delta else ('Not balanced.' if english else 'Neraca tidak seimbang.')))
    return '\n'.join(lines)


# Match the named item and its *own* literal parenthesis, without crossing another line item.
_ENTRY = re.compile(r'(?<![\d.])(?P<item>\d+(?:\.\d+)+)\.?[\s|]*(?P<label>(?:[12]H|H[12]|Q[1-4])\s+(?P<a>(?:19|20)\d{2}))\s*\(\s*(?P<detail>(?:First|Second|Third|Fourth)\s+(?:Half|Quarter)\s+(?:of\s+)?(?P<b>(?:19|20)\d{2})(?:\s+Results?)?)\s*\)', re.I)


def conflict_items(text):
    """Exact quoted source items; normalize whitespace only after matching."""
    for match in _ENTRY.finditer(text):
        if match['a'] != match['b']:
            yield match['item'], ' '.join(match.group().split())


def _response(row, names, text):
    evidence = {k: row[k] for k in ('doc', 'location', 'body', 'method', 'ordinal')}
    return {'text': text + ' [1]', 'used': [1], 'evidence': [evidence | {'id': 1, 'name': names[row['doc']]}]}


def verified_source_answer(question, rows, names, *, lang):
    """Scoped fast path. Do not guess a period, choose between documents or satisfy broader requests partially."""
    if len(names) != 1:
        return None
    rows = [r for r in rows if r.get('doc') in names]
    q = question.casefold()
    if re.search(r'\b(?:grafik|chart|plot|forecast|prediksi|ramalan|trend|tren)\b', q):
        return None
    ids = set(re.findall(r'(?<![\d.])\d+(?:\.\d+)+(?![\d.])', q))
    if len(ids) == 1 and re.search(r'\b(?:consistent|konsisten|conflict|bertentangan|contradict\w*)\b', q):
        matches = {}
        for row in rows:
            for m in _ENTRY.finditer(row['body']):
                if m['item'] in ids:
                    detail = ' '.join(m['detail'].split())
                    page = (row.get('metadata') or {}).get('page') or row['location'].split(' · ', 1)[0]
                    matches[(page, m['label'], detail)] = (row, m)
        if len(matches) == 1:
            (_, label, detail), (row, m) = next(iter(matches.items()))
            if m['a'] != m['b']:
                text = (f"Item {m['item']}: “{label}” and “{detail}” are inconsistent. This entry does not establish the correct year; check the original presentation." if lang == 'en' else f"Item {m['item']}: label “{label}” dan keterangan “{detail}” tidak konsisten. Tahun yang benar tidak dapat ditentukan dari entri ini; periksa materi presentasi aslinya.")
                return _response(row, names, text)
    years = set(re.findall(r'(?<!\d)(?:19|20)\d{2}(?!\d)', q))
    if len(years) != 1 or re.search(r'\b(?:semester|kuartal|quarter|interim|1h|2h|q[1-4])\b', q):
        return None
    intents = []
    if re.search(r'\b(?:neraca|balance sheet)\b', q) and re.search(r'\b(?:seimbang|balanced|balances?)\b', q) and re.search(r'\b(?:aset|assets?)\b', q):
        intents.append('balance')
    if re.search(r'\b(?:kas|cash)\b', q) and re.search(r'\b(?:rekonsiliasi|reconcile\w*|bridge|reconciliation)\b', q) and re.search(r'\b(?:neraca|balance sheet)\b', q):
        intents.append('cash')
    if re.search(r'\b(?:laba|profit)\b', q) and re.search(r'\b(?:induk|parent)\b', q) and re.search(r'\b(?:non[- ]?(?:pengendali|controlling)|minority)\b', q):
        if not re.search(r'(?:comprehensive|komprehensif)', q) or re.search(r'(?:not|bukan)\s+(?:laba\s+|the\s+)?(?:comprehensive|komprehensif)', q):
            intents.append('attribution')
    if len(intents) != 1:
        return None
    matched = [(row, check) for row in rows if (check := (row.get('metadata') or {}).get('accounting_check')) and check['kind'] == intents[0] and str(check['year']) in years]
    if len(matched) == 1:
        row, check = matched[0]
        return _response(row, names, render_check(check, lang))
    return None
