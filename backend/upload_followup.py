"""Evidence-bound upload followups and explicit chart requests."""

import re

def reference_markers(refs):
    """Resolve explicit or legacy 1-based markers, excluding all collisions."""
    targets = {}
    for i, ref in enumerate(refs, 1):
        explicit = getattr(ref, 'evidence_id', None)
        marker = i if explicit is None else explicit
        targets[marker] = None if marker in targets else ref
    return {marker: ref for marker, ref in targets.items() if ref is not None}


_REOPEN = re.compile(r'(?:buka|lihat|tampilkan|open|show|view)\s+(?:(?:the|previous)\s+)?(?:sumber|kutipan|source|citation)\s*(?:\[(\d{1,4})\]|(\d{1,4}))(?: tadi)?[.!?]?', re.I)


def requested_marker(question):
    match = _REOPEN.fullmatch(question.strip())
    return int(match[1] or match[2]) if match else None


# Upload chat history supplies context, not facts or trusted passage IDs.
_CHART = re.compile(r"\b(?:grafik|diagram|chart|graph|plot|visuali[sz]\w*)\b", re.I)
_DRAW = re.compile(r"\b(?:buat(?:kan|lah)?|gambar(?:kan)?|tampilkan|sajikan|bikin|plotkan|visuali[sz]\w*|draw|show|make|create|build|generate|produce|render)\b", re.I)
_CALCULATE = re.compile(r"\b(?:berapa|hitung\w*|selisih|kenaikan|penurunan|banding\w*|perbandingan|tingkat|persentase|terbesar|terkecil|tertinggi|terendah|calculate|compute|how (?:much|many)|spread|gap[s]?|difference|change|increase|decrease|largest|smallest|highest|lowest|furthest|ranking|compare|count)\b", re.I)
_FOLLOW = re.compile(r"\b(?:tadi|tersebut|sebelumnya|that (?:chart|graph|peak|period)|those (?:rows|figures|values)|same (?:period|method)|keep the period)\b", re.I)
_REWRITE = re.compile(r"\b(?:rewrite|rephrase|translate|paraphrase|terjemahkan|parafras\w*|tulis ulang)\b", re.I)


def chart_request(question):
    if re.match(r'\s*(?:(?:please|tolong)\s+)?(?:plot|chart|graph|gambarkan|visuali[sz]\w*)\b', question, re.I):
        return True
    # A request to read/compare an existing chart is not a visualization request.
    draw, chart = _DRAW.search(question), _CHART.search(question)
    return bool(chart and draw and 0 < chart.start() - draw.start() < 55)


def analytical_followup(q, decision):
    return bool((q.previous or q.previous_answer) and (decision.followup or _FOLLOW.search(q.question))
                and _CALCULATE.search(q.question) and not _REWRITE.search(q.question))


# A rewrite may repeat an identifier or quantity, but never invent one. Preserve
# punctuation in identifiers: ID-007 and ID-7 do not designate the same record.
_IDENTIFIER = re.compile(r'(?<!\w)(?=[\w.-]*\d)(?=[\w.-]*[A-Za-z])[\w]+(?:[.\-][\w]+)*(?!\w)')
_QUANTITY = re.compile(r'(?<!\w)[+−-]?\d+(?:[.,]\d+)*(?:\s*%)?(?!\w)')
_MARKERS = re.compile(r'\[\d+(?:\s*,\s*\d+)*\]')


def unsupported_rewrite_literals(answer, supplied):
    def literals(text):
        text = re.sub(r'(?m)^\s*\d+[.)]\s+', '', _MARKERS.sub('', text))
        ids = {m.group().casefold() for m in _IDENTIFIER.finditer(text)}
        numbers = {re.sub(r'\s+', '', m.group()).replace('−', '-')
                   for m in _QUANTITY.finditer(_IDENTIFIER.sub(' ', text))}
        return ids | numbers
    return literals(answer) - literals(supplied)


_UNIT_CHANGE = re.compile(
    r"\b(?:convert\w*|conversion|konversi\w*|ubah(?:lah|kan)?|ganti(?:lah)?|rescal\w*|"
    r"express(?:ed)?|nyatakan|dinyatakan|in units? of|dalam satuan|"
    r"(?:different|other|new|another|requested) units?|base currency|"
    r"satuan (?:lain|berbeda|baru|yang diminta))\b", re.I
)
# This reader only computes the raw series delta. Even a request using a
# recognized currency/scale is not evidence that its unit equals the series.
_DENOMINATION = re.compile(
    r"(?:[$€£]|\b(?:usd|idr|eur|gbp|rp|rupiah|dollars?|dolar|euros?|pounds?|"
    r"thousands?|millions?|billions?|trillions?|ribu|juta|mil(?:i|yi)ar|triliun)\b)", re.I
)
_EXPLICIT_OUTPUT = re.compile(
    r"\b(?:in|into|as|dalam|menjadi)\s+(?!(?:the|that|this|our|same|its|their|"
    r"those|these|chart|graph|period|time|English|Indonesian|bahasa|grafik|periode|"
    r"waktu|langkah|kuartal|antara|data|tabel|urutan)\b)[^.!?]+[.!?]?\s*$", re.I
)


def endpoint_comparison(question, plot, lang):
    """Only the unambiguous first-to-last and/or first-vs-last step operation.

    Never parse the previous answer into points: plot must be rebuilt from sources.
    """
    from decimal import Decimal, InvalidOperation
    # Keep arithmetic exact and independent of the model/provider.

    if not (re.search(r"\b(first|pertama|awal)\b", question, re.I)
            and re.search(r"\b(last|latest|terakhir|akhir)\b", question, re.I)
            and re.search(r"\b(change|increase|difference|delta|kenaikan|selisih|perubahan|penurunan)\b", question, re.I)):
        return None
    if re.search(r"%|\b(percent(?:age)?|persen(?:tase)?|why|mengapa|kenapa|average|rata-rata)\b", question, re.I):
        return None
    if _UNIT_CHANGE.search(question) or _DENOMINATION.search(question) or _EXPLICIT_OUTPUT.search(question):
        return None
    chart = plot['chart']
    if chart['kind'] != 'line' or not plot.get('used'):
        return None
    pts = chart['points']
    if len(pts) < 2:
        return None
    try:
        nums = [Decimal(str(p['value'])) for p in pts]
    except (InvalidOperation, KeyError):
        return None
    if not all(x.is_finite() for x in nums):
        return None
    unit = chart.get('unit') or ''
    suffix = (' percentage points' if lang == 'en' else ' poin persentase') if unit in {'%', 'percent'} else ('' if unit in {'number', ''} else ' ' + unit)
    def interval(a, b):
        value = format(nums[b] - nums[a], 'f')
        if '.' in value:
            value = value.rstrip('0').rstrip('.')
        if lang == 'id':
            value = value.replace('.', ',')
        return f"{pts[a]['label']} → {pts[b]['label']}: {value}{suffix}"
    lines = [chart['y'] + ': ' + interval(0, -1)]
    if re.search(r"\b(step[s]?|langkah|quarterly|kuartalan|interval[s]?)\b", question, re.I):
        if len(pts) < 3:
            return None
        first, last = nums[1] - nums[0], nums[-1] - nums[-2]
        winner = ('first' if first > last else 'last' if last > first else 'equal') if lang == 'en' else ('pertama' if first > last else 'terakhir' if last > first else 'sama')
        lines += [interval(0, 1), interval(-2, -1), ('Larger change: ' if lang == 'en' else 'Kenaikan lebih besar: ') + winner]
    refs = ' '.join(f'[{i}]' for i in plot['used'])
    return {'text': '\n'.join(line + ' ' + refs for line in lines), 'evidence': plot['evidence'], 'used': plot['used']}
