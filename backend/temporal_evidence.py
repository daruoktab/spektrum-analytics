"""Strict calendar parsing and small, explicitly keyed native-table calculations."""
import re
from datetime import date
from decimal import Decimal, InvalidOperation

from .upload_tables import _cell_value, grid_coordinates

_MONTHS = ('jan januari january', 'feb februari february', 'mar maret march', 'apr april',
           'mei may', 'jun juni june', 'jul juli july', 'agu agustus aug august',
           'sep sept september', 'okt oktober oct october', 'nov november', 'des desember dec december')
_MONTH = {word: i for i, names in enumerate(_MONTHS, 1) for word in names.split()}
_MONTH_PATTERN = '|'.join(sorted(_MONTH, key=len, reverse=True))


def calendar_key(value):
    """Only comparable canonical periods. Never guess a locale for 03/04."""
    s = str(value).strip()
    try:
        if re.fullmatch(r'\d{4}-\d\d-\d\d', s):
            return 'day', date.fromisoformat(s).toordinal()
        if m := re.fullmatch(r'(\d{4})-(\d\d)', s):
            return 'month', date(int(m[1]), int(m[2]), 1).toordinal()
        if m := re.fullmatch(r'(?:FY\s*)?([12]\d{3})', s, re.I):
            return 'year', int(m[1])
        if m := re.fullmatch(r'([1-4])Q(\d{2}|\d{4})', s, re.I):
            year = int(m[2]) + (2000 if len(m[2]) == 2 else 0)
            return 'quarter', year * 4 + int(m[1])
        if m := re.fullmatch(r'(\d{4})[ -]?Q([1-4])', s, re.I):
            return 'quarter', int(m[1])*4 + int(m[2])
    except ValueError:
        pass
    return None


def order_chart(chart, question, *, sort_calendar=True):
    if not chart: return chart
    keep = re.search(r'\b(?:in (?:the )?(?:csv|file|source|original) (?:row )?order|sesuai urutan (?:berkas|asli|csv))\b', question, re.I)
    if keep: return chart
    # An explicit metric sort takes precedence over chronological defaults.
    metric = str(chart.get('y','')).strip()
    value_axis = r'(?:value|nilai'+ ('|'+re.escape(metric) if metric else '') +r')'
    by_value = re.search(r'\b(?:sort(?:ed)?|order(?:ed)?|urutkan|urut)\s+(?:by|berdasarkan|menurut)\s+'+value_axis+r'\b',question,re.I)
    if by_value:
        low = bool(re.search(r'ascending|lowest first|smallest first|terkecil dulu|menaik',question,re.I))
        high = bool(re.search(r'descending|highest first|largest first|terbesar dulu|menurun',question,re.I))
        if high == low: return None
        try:
            keyed = [(Decimal(str(p['value'])),p) for p in chart['points']]
            if not all(v.is_finite() for v,_ in keyed): return None
        except (KeyError, InvalidOperation): return None
        return _display_points(chart,[p for _,p in sorted(keyed,key=lambda pair:pair[0],reverse=high)])
    if not sort_calendar:
        return chart
    temporal_axis=bool(re.search(r'\b(?:date|tanggal|waktu|periode|period|month|bulan|quarter|kuartal|triwulan|year|tahun|day|hari|time)\b',str(chart.get('x','')).replace('_',' '),re.I))
    explicit=bool(re.search(r'chronolog|kronolog|oldest|newest|terlama|terbaru',question,re.I))
    if not (temporal_axis or explicit):return chart
    points = chart['points']; keys = [calendar_key(p['label']) for p in points]
    if keys and all(keys) and len({k[0] for k in keys}) == 1 and len(set(keys)) == len(keys):
        desc = bool(re.search(r'reverse chronolog|most recent first|(?:newest|latest) (?:first|to (?:oldest|earliest))|terbaru (?:dulu|ke terlama)|descending',question,re.I))
        displayed=[p for _,p in sorted(zip(keys,points),key=lambda pair:pair[0],reverse=desc)]
        chart = _display_points(chart,displayed)
    elif explicit:
        return None
    return chart


def _display_points(chart, points):
    updated = chart | {'points': points}
    if points and all('ordinal' in p for p in points):
        ordinals = list(dict.fromkeys(p['ordinal'] for p in points))
        updated.update(ordinal=ordinals[0],ordinals=ordinals)
    return updated


def _months(text):
    matches=[]
    for m in re.finditer(r'\b('+_MONTH_PATTERN+r')\s+(\d{4})\b|(?<![-\d])(\d{4})-(\d\d)(?![-\d])',text,re.I):
        val=f'{m[2]}-{_MONTH[m[1].lower()]:02d}' if m[1] else f'{m[3]}-{m[4]}'
        if calendar_key(val):matches.append(val)
    return list(dict.fromkeys(matches))


def _bound_words(text, bindings, vocabulary):
    """Remove exact bound values. Unconsumed filters, units and operations must defer."""
    for name in sorted({str(v).casefold() for v in bindings if v}, key=len, reverse=True):
        text = re.sub(r'(?<!\w)' + re.escape(name) + r'(?!\w)', ' ', text, flags=re.I)
    return not re.sub(r'[\s.,?!;:]+', '', re.sub(r'\b(?:' + '|'.join(vocabulary.split()) + r')\b', ' ', text, flags=re.I))


def native_month_answer(question, previous, blocks, names, lang):
    """A point lookup or signed change on a *unique*, exact month/category key.

    Require the metric's header and all dimensions to be resolved. Refuse rates,
    qualifiers, aggregation across duplicate rows, or inferred dates/dimensions.
    """
    if len(names)!=1 or not blocks or len(blocks)>100: return None
    q=question.casefold(); combined=q
    if re.search(r'%|\b(?:why|cause|mengapa|penyebab|kecuali|except|forecast|prediksi|rasio|rate|percent\w*|persen\w*|average|rata|total|median|rank\w*|tertinggi|terendah|highest|lowest|hanya jika|if|at least|setidaknya|lebih dari|less than|instead|bukan|not|excluding)\b',q): return None
    now=_months(q); prior=_months(previous); change=bool(re.search(r'\b(?:kenaikan|perubahan|selisih|penurunan|delta|change|increase|difference|decrease)\b',q))
    if len(now)!=1 or not(re.search(r'\b(?:berapa|how many|how much|what was|what is)\b',q)):return None
    if change and not(len(prior)==1 and prior!=now and re.search(r'\b(?:sama|tadi|same|that)\b',q) and now[0]<prior[0]):return None
    if change: combined += ' ' + previous.casefold()
    months=([*prior,*now] if change else now);g=blocks[0]['grid']; h=g['header']; axis=[i for i,s in enumerate(h) if str(s).casefold() in {'bulan','month','periode','period','date','tanggal'}];
    if len(axis)!=1 or len(set(h))!=len(h):return None
    ax=axis[0]; metrics=[i for i,s in enumerate(h) if i!=ax and re.search(r'(?<!\w)'+re.escape(str(s).casefold())+r'(?!\w)',combined)];
    # A dimension header often occurs in the question too. Keep only numeric columns.
    rows=[(b,j,row) for b in blocks for j,row in enumerate(b['grid']['rows']) if j not in b['grid'].get('summary_rows',())];
    if not rows or any(b['grid'].get('header')!=h or b['grid'].get('table')!=g.get('table') or b['grid'].get('sheet')!=g.get('sheet') for b in blocks) or any(len(r)!=len(h) for _,_,r in rows):return None
    def number(b,j,row,i):return _cell_value(str(row[i]),b['grid'].get('cell_types',{}).get(f'{j}:{i}'))
    metrics=[i for i in metrics if all(number(b,j,r,i) for b,j,r in rows if str(r[i]).strip())];
    if len(metrics)!=1:return None
    col=metrics[0]; selected={}
    for i in set(range(len(h)))-{ax,col}:
        vals={str(row[i]).strip().casefold() for _,_,row in rows}; exact=[v for v in vals if v and re.search(r'(?<!\w)'+re.escape(v)+r'(?!\w)',combined)]
        if len(exact)!=1:return None
        selected[i]=exact[0]
    bindings = [h[col], h[ax], *[h[i] for i in selected], *selected.values()]
    known = 'how many much what was were is the in for of on at berapa pada di untuk yang jumlah'
    def supported(text, words):
        cleaned = re.sub(r'\b(?:'+_MONTH_PATTERN+r')\s+\d{4}\b|(?<![-\d])\d{4}-\d\d(?![-\d])', ' ', text, flags=re.I)
        return _bound_words(cleaned, bindings, words)
    if change:
        if not supported(previous, known) or not supported(q, known+' same that tadi sama dan dibandingkan dengan compared to change increase difference decrease delta perubahan kenaikan selisih penurunan nyatakan'):
            return None
    elif not supported(q, known):
        return None
    chosen=[]
    for m in months:
        cells=[(b,j,r) for b,j,r in rows if str(r[ax]).strip()==m and all(str(r[i]).strip().casefold()==v for i,v in selected.items())];
        if len(cells)!=1:return None
        b,j,row=cells[0]; v=number(b,j,row,col); coord=grid_coordinates(b['grid'],j,col)
        if not v or not v[0].is_finite() or not coord:return None
        chosen.append((m,b,v,coord[2]))
    if len({v[1] for _,_,v,_ in chosen})!=1:return None
    ev=[]; parts=[]
    for m,b,(v,unit),cell in chosen:
        if not any(e['ordinal']==b['ordinal'] for e in ev):ev.append({k:b[k] for k in ('doc','ordinal','body','method','location')}|{'id':len(ev)+1,'name':names[b['doc']]})
        idx=next(e['id'] for e in ev if e['ordinal']==b['ordinal']); display = '%' if unit=='percent' else (' '+unit if unit not in {'','number'} else '')
        parts.append(f'{m}: {v}{display} ({cell}) [{idx}]')
    text=f'{h[col]}'+(' · '+', '.join(selected.values()) if selected else '')+'; '+'; '.join(parts)
    if change:
        a,b=sorted(chosen,key=lambda x:x[0]);delta=b[2][0]-a[2][0];text+=f'. {a[0]} → {b[0]}: {delta:+f}'+(' pp' if a[2][1]=='percent' else '')+' '+' '.join(f'[{e["id"]}]' for e in ev)
    return {'text':text,'evidence':ev,'used':[e['id'] for e in ev]}


def keyed_change(question, blocks, names, lang):
    """Two explicitly named endpoints from one source series, without imputation."""
    q=question.casefold()
    if not re.search(r'\b(?:change|difference|selisih|perubahan|kenaikan|penurunan)\b',q) or not re.search(r'\b(?:from|dari)\b',q):return None
    if re.search(r'\b(?:why|mengapa|adjusted|annualized|weighted|average|total|exclude|except|kecuali|if|jika|convert|konversi|round to)\b',q):return None
    matches=[];groups={}
    for b in blocks:
        g=b['grid'];groups.setdefault((b['doc'],g['table'],g.get('sheet'),tuple(g['header'])),[]).append(b)
    for (doc,table,sheet,h),parts in groups.items():
        if doc not in names or len(set(h))!=len(h):continue
        metrics=[i for i,v in enumerate(h) if re.search(r'(?<!\w)'+re.escape(str(v).casefold())+r'(?!\w)',q)]
        if len(metrics)!=1:continue
        y=metrics[0]
        for x in range(len(h)):
            if x==y:continue
            candidates={}
            for b in parts:
                g=b['grid']
                for i,row in enumerate(g['rows']):
                    if len(row)!=len(h) or i in g.get('summary_rows',()):continue
                    label=str(row[x]).strip().casefold()
                    if label and re.search(r'(?<!\w)'+re.escape(label)+r'(?!\w)',q):candidates.setdefault(label,[]).append((b,i,row))
            if len(candidates)!=2 or any(len(v)!=1 for v in candidates.values()):continue
            ends=sorted(candidates,key=lambda s:q.find(s));a,z=map(re.escape,ends)
            if not re.search(r'\b(?:from|dari)\s+'+a+r'\s+(?:to|ke|hingga)\s+'+z+r'(?!\w)',q):continue
            # Both endpoints must describe the same series. Never compare two
            # rows whose unrequested country/channel/measure changed as well.
            r1, r2 = (candidates[k][0][2] for k in ends)
            if any(r1[j] != r2[j] for j in range(len(h)) if j not in {x,y}):continue
            scope_names = [v for v in (sheet,table) if v]
            if sheet: scope_names.append('sheet '+sheet)
            if not _bound_words(q, [h[y], *ends, *scope_names], 'what how much is the in of from to change difference absolute percentage percent points point berapa selisih perubahan kenaikan penurunan dari ke hingga pada di persentase persen poin mutlak absolut'):
                continue
            values=[];ev=[]
            for key in ends:
                b,i,row=candidates[key][0];g=b['grid'];parsed=_cell_value(str(row[y]),g.get('cell_types',{}).get(f'{i}:{y}'));coord=grid_coordinates(g,i,y)
                if not parsed or not parsed[0].is_finite() or not coord:break
                if not any(e['ordinal']==b['ordinal'] for e in ev):ev.append({k:b[k] for k in ('doc','ordinal','location','method','body')}|{'id':len(ev)+1,'name':names[doc]})
                sid=next(e['id'] for e in ev if e['ordinal']==b['ordinal']);values.append((parsed,coord[2],sid))
            if len(values)!=2 or values[0][0][1]!=values[1][0][1]:continue
            (start,unit),c1,i1=values[0];(end,_),c2,i2=values[1];delta=end-start
            pct=bool(re.search(r'\b(?:percent(?:age)?|persen(?:tase)?)\b|%',q));points=bool(re.search(r'percentage points?|poin persentase',q));suffix=''
            if points and unit!='percent':continue
            if pct and not points:
                if not start:continue
                delta=(delta/start)*100;suffix='%'
            elif unit=='percent':suffix=' pp'
            if re.search(r'\b(?:absolute|absolut|mutlak)\b',q):delta=abs(delta)
            display = '%' if unit=='percent' else (' '+unit if unit not in {'','number'} else '')
            if not suffix: suffix=display
            # Preserve small differences; don't round a nonzero value down to zero.
            amount = format(delta,'f')
            if '.' in amount: amount = amount.rstrip('0').rstrip('.')
            txt=f"{h[y]}: {ends[0]} {start}{display} ({c1}) [{i1}] → {ends[1]} {end}{display} ({c2}) [{i2}]; Δ {amount}{suffix} [{i1}]"+(f' [{i2}]' if i2!=i1 else '')
            matches.append({'text':txt,'used':[e['id'] for e in ev],'evidence':ev})
    return matches[0] if len(matches)==1 else None
