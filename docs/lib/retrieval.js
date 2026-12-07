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
