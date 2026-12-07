export const tableURL =
  "https://www.idx.co.id/id/perusahaan-tercatat/laporan-keuangan-dan-tahunan";
export const metrics = {
  revenue: "Pendapatan",
  profit: "Laba tahun berjalan",
  assets: "Total aset",
  liabilities: "Total liabilitas",
  equity: "Total ekuitas",
  profit_before_tax: "Laba sebelum pajak",
  comprehensive_income: "Total laba rugi komprehensif",
};
export const intents = [
  "overview",
  "compare",
  "peer",
  "ranking",
  "investigate",
  "document",
  "unknown",
];
export const fmt = (n) =>
  n == null
    ? "Tidak tersedia"
    : new Intl.NumberFormat("id-ID", { maximumFractionDigits: 3 }).format(n);
export function catalog(facts, sources, passages) {
  const map = new Map();
  for (const f of facts) {
    const k = [f.ticker, f.year, f.metric].join("|");
    if (map.has(k)) throw Error("Fakta ganda: " + k);
    if (f.value !== null && !Number.isFinite(f.value))
      throw Error("Nilai tidak numerik: " + k);
    map.set(k, f);
  }
  return {
    sources,
    passages,
    tickers: sources.map((x) => x.ticker),
    years: [...new Set(facts.map((f) => Number(f.year)))].sort(),
    fact: (t, y, m) => map.get([t, y, m].join("|")),
    source: (t) => sources.find((s) => s.ticker === t),
  };
}
export function valid(p, db) {
  return (
    p &&
    intents.includes(p.intent) &&
    Object.hasOwn(metrics, p.metric) &&
    db.tickers.includes(p.ticker) &&
    db.years.includes(p.year) &&
    (p.intent !== "peer" ||
      (db.tickers.includes(p.peer) && p.peer !== p.ticker))
  );
}
