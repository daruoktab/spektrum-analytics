import { valid } from "./catalog.js";
const aliases = {
  TLKM: /\b(tlkm|telkom|telkomsel)\b/i,
  MTEL: /\b(mtel|mitratel|dayamitra)\b/i,
  ISAT: /\b(isat|indosat|ioh)\b/i,
  TBIG: /\b(tbig|tower bersama)\b/i,
  EXCL: /\b(excl|xlsmart|xl axiata)\b/i,
};
const metricPatterns = {
  liabilities: /liabilitas|kewajiban/,
  assets: /aset|aktiva/,
  revenue: /pendapatan|penjualan|revenue/,
  equity: /ekuitas/,
  comprehensive_income: /komprehensif/,
  profit_before_tax: /sebelum pajak/,
  profit: /laba|rugi|profit/,
};
export function localPlan(input, ctx, db, python = false) {
  const q = input.toLowerCase().trim(),
    p = { ...ctx };
  delete p.page;
  delete p.document_tool;
  delete p.peer;
  delete p.ranking_basis;
  const unknown = () => ({ ticker:ctx.ticker, metric:ctx.metric, year:ctx.year, intent: "unknown" });
  const tickers = db.tickers.filter((t) => aliases[t]?.test(q)),
    years = [...q.matchAll(/\b(20\d\d)\b/g)].map((m) => Number(m[1]));
  const wantsDoc =
    /paparan|dokumen|strategi|manajemen|merger|segmen/.test(q);
  if (
    tickers.length > 2 ||
    (!wantsDoc &&
      (years.some((y) => !db.years.includes(y)) ||
        /bulan|kuartal|triwulan|semester|harga saham|dividen|ebitda|per saham|margin|utang berbunga/.test(
          q,
        )))
  )
    return unknown();
  if (tickers.length) p.ticker = tickers[0];
  if (years.length && years.every((y) => db.years.includes(y)))
    p.year = Math.max(...years);
  const matched = Object.entries(metricPatterns)
    .filter(
      ([key, r]) =>
        r.test(q) &&
        !(key === "profit" && /sebelum pajak|komprehensif/.test(q)),
    )
    .map(([key]) => key);
  if (matched.length > 1) return unknown();
  if (matched.length) p.metric = matched[0];
  if (python && tickers.length === 2 && wantsDoc) {
    p.intent = "document";
    p.peer = tickers[1];
  } else if (tickers.length === 2) {
    p.intent = "peer";
    p.peer = tickers[1];
  } else if (
    /kenapa|mengapa|penyebab|jelaskan perubahan|faktor|investigasi/.test(q)
  )
    p.intent = "investigate";
  else if (wantsDoc) p.intent = "document";
  else if (/peringkat|tertinggi|terbesar|ranking|urutkan|antar.?emiten/.test(q)) {
    p.intent = "ranking";
    p.ranking_basis = /kenaikan|penurunan|selisih|perubahan|naik|turun|pertumbuhan/.test(q) ? "change" : "value";
    if (p.ranking_basis === "change" && /persen|relatif|%/.test(q)) return unknown();
  }
  else if (
    /banding|berubah|perubahan|tumbuh|pertumbuhan|naik|turun|selisih|tren/.test(
      q,
    ) ||
    years.length > 1
  )
    p.intent = "compare";
  else if (/ringkas|gambaran/.test(q) || matched.length) p.intent = "overview";
  else if (!tickers.length && !years.length) return unknown();
  else {
    let remainder = q;
    for (const ticker of tickers) remainder = remainder.replace(aliases[ticker], "");
    remainder = remainder.replace(/\b(kalau|bagaimana|dengan|untuk|yang|di|tahun|dan|lalu|coba|fy|20\d\d)\b|[\s?.,!]/g, "");
    if (remainder) return unknown();
    if (tickers.length && ["ranking", "peer"].includes(ctx.intent)) p.intent = "overview";
  }
  if (p.intent !== "ranking") delete p.ranking_basis;
  return valid(p, db) ? p : unknown();
}
