// Run locally with SPEKTRUM_ENDPOINT, PAGES_ORIGIN and SPEKTRUM_ACCESS_CODE set.
import { accessCode } from "../server/access.mjs";
const { SPEKTRUM_ENDPOINT, PAGES_ORIGIN } = process.env;
const code = accessCode(process.env);
if (!SPEKTRUM_ENDPOINT || !PAGES_ORIGIN || !code)
  throw Error("Set SPEKTRUM_ENDPOINT, PAGES_ORIGIN and SPEKTRUM_ACCESS_CODE.");
const initial = {
  intent: "overview",
  year: 2025,
  ticker: "TLKM",
  metric: "revenue",
};
const cases = [
  [
    "Bagaimana perubahan pendapatan TLKM?",
    initial,
    (p) =>
      p.plan.intent === "compare" &&
      p.result.items.some((x) => x.includes("-3.225")),
  ],
  [
    "Kalau MTEL?",
    { ...initial, intent: "compare" },
    (p) =>
      p.plan.ticker === "MTEL" &&
      p.result.items.some((x) => x.includes("226,297")),
  ],
  [
    "Urutkan total aset kelima emiten",
    initial,
    (p) => p.plan.intent === "ranking" && p.result.items[0][0] === "TLKM",
  ],
  [
    "Apa EBITDA normalisasi menurut paparan EXCL?",
    initial,
    (p) =>
      p.plan.intent === "document" &&
      p.result.citations.some((c) => c.page === 10),
  ],
  [
    "Berapa pendapatan Januari 2027 TLKM?",
    initial,
    (p) => p.plan.intent === "unknown",
  ],
];
let passed = 0;
for (const [question, context, check] of cases) {
  const start = Date.now();
  try {
    const res = await fetch(SPEKTRUM_ENDPOINT, {
      method: "POST",
      headers: {
        Origin: PAGES_ORIGIN,
        Authorization: "Bearer " + code,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ question, context }),
      signal: AbortSignal.timeout(75000),
    });
    const out = await res.json();
    const ok = res.ok && check(out);
    if (ok) passed++;
    console.log(
      JSON.stringify({
        question,
        ok,
        status: res.status,
        ms: Date.now() - start,
        plan: out.plan,
      }),
    );
  } catch (e) {
    console.log(JSON.stringify({ question, ok: false, error: e.name }));
  }
}
console.log(passed + "/" + cases.length + " passed");
if (passed !== cases.length) process.exitCode = 1;
