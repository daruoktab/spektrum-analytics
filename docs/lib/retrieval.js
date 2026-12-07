const ignore = new Set(
  "apa yang dengan untuk mengapa kenapa menurut pada dalam bagaimana dari dokumen paparan publik jelaskan tentang faktor periode emiten tahun perubahan berapa penjelasan kalau".split(
    " ",
  ),
);
function words(text) {
  return (text.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter(
    (w) => w.length > 2 && !ignore.has(w),
  );
}
export function retrieve(db, p, question) {
  if (db.excerpts) return searchExcerpts(db.excerpts,p,question);
  const requestedYears = [...question.matchAll(/\b(20\d{2})\b/g)].map((m) =>
    Number(m[1]),
  );
  const pool = db.passages.filter(
    (x) =>
      x.ticker === p.ticker &&
      (p.intent !== "investigate" || x.year === p.year) &&
      (!requestedYears.length ||
        requestedYears.includes(x.year) ||
        requestedYears.includes(x.publicationYear)),
  );
  const query = words(question).filter(
    (w) => !db.tickers.includes(w.toUpperCase()) && !/^\d+$/.test(w),
  );
  const generic = query.every((w) =>
    [
      "konteks",
      "manajemen",
      "laporan",
      "bisnis",
      "strategi",
      "perusahaan",
      "sumber",
      "bukti",
    ].includes(w),
  );
  const metricTerms = {
    revenue: "pendapatan",
    profit: "laba",
    assets: "aset",
    liabilities: "liabilitas",
    profit_before_tax: "laba",
    equity: "ekuitas",
    comprehensive_income: "komprehensif",
  };
  const target = new Set(query);
  if (p.intent === "investigate") target.add(metricTerms[p.metric]);
  const scored = pool
    .map((d) => {
      const tokens = new Set(words([d.text, ...d.tags].join(" ")));
      const hits = [...target].filter((w) => tokens.has(w)).length;
      return { d, hits };
    })
    .filter((x) => x.hits > 0 || (generic && p.intent === "document"));
  return scored
    .sort((a, b) => b.hits - a.hits)
    .slice(0, 2)
    .map((x) => x.d);
}

function searchExcerpts(excerpts, plan, question) {
  const terms=new Set(words(question).filter(w=>w!==plan.ticker.toLowerCase()));
  const aliases={pendapatan:"revenue",laba:"profit",jaringan:"network",energi:"energy",menara:"tower"};
  for(const w of [...terms]) if(aliases[w])terms.add(aliases[w]);
  const years=[...question.matchAll(/\b(20\d{2})\b/g)].map(m=>Number(m[1]));
  const candidates=excerpts.filter(e=>e.ticker===plan.ticker && (plan.intent!=="investigate"||e.publicationYear>=plan.year));
  const ranked=candidates.map(e=>{
    const vocabulary=new Set(words(e.excerpt));
    const hits=[...terms].filter(t=>vocabulary.has(t)).length;
    const consistent=!years.length||years.some(y=>e.publicationYear===y||vocabulary.has(String(y)));
    return {e,score:consistent?hits:0};
  }).filter(r=>r.score>0).sort((a,b)=>b.score-a.score);
  const out=[];
  for(const {e} of ranked){
    if(out.some(d=>d.filename===e.filename&&d.page===e.page))continue;
    out.push({...e,text:"“"+e.excerpt+"…”",title:e.title+(e.extraction==="ocr"?" (OCR)":"")});
    if(out.length===2)break;
  }
  return out;
}
