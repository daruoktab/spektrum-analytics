// Evaluate the deployed query implementation against the local SQL export, without an LLM.
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { findEvidenceSql } from "../server/evidence-sql.mjs";
import { liveQuery, referenceSchema } from "../server/live-query.mjs";
import { localPlan } from "../docs/lib/planner.js";
const readReference = name => JSON.parse(readFileSync(new URL("../data/reference/" + name + ".json", import.meta.url), "utf8"));
const reference = { sources: readReference("sources"), metadata: readReference("passages") };
const schema = referenceSchema(reference.sources);
const sql = new DatabaseSync(":memory:");
const indexPath = findEvidenceSql();
if (!indexPath)
  throw Error("Run node scripts/export-d1.mjs to build the evidence SQL export.");
sql.exec(readFileSync(indexPath, "utf8"));
sql.exec("PRAGMA query_only=ON");
const database = {
  prepare: (s) => ({
    bind: (...params) => ({
      all: () => ({ results: sql.prepare(s).all(...params) }),
    }),
  }),
};
const base = {
  intent: "compare",
  year: 2025,
  ticker: "EXCL",
  metric: "revenue",
};
const cases = [
  [
    "Selisih XL",
    "Bandingkan pendapatan EXCL",
    (a) =>
      a.result.items.some(([, v]) => v === "8.054,363") &&
      a.result.citations.length === 2,
  ],
  [
    "Follow-up lintas satuan",
    "Kalau TLKM?",
    (a) =>
      a.result.items.some(([, v]) => v === "-3.225") &&
      a.plan.ticker === "TLKM",
  ],
  [
    "Halaman keuangan XLSMART",
    "Menurut dokumen EXCL berapa EBITDA normalisasi?",
    (a) =>
      a.result.citations.some(
        (c) => c.page === 10 && c.body.includes("20.138"),
      ),
  ],
  [
    "PDF pindai Mitratel",
    "Menurut dokumen MTEL apa strategi energi PaaS?",
    (a) =>
      a.result.citations.some(
        (c) =>
          c.page === 3 &&
          c.title.includes("OCR") &&
          c.body.toLowerCase().includes("energi"),
      ),
  ],
  [
    "InfraNexia",
    "Menurut paparan TLKM bagaimana tahap InfraNexia?",
    (a) =>
      a.result.citations.some((c) => c.page === 9 && c.body.includes("2025")),
  ],
  [
    "Dokumen historis",
    "Mengapa pendapatan ISAT berubah?",
    (a) =>
      a.result.citations.length === 2 &&
      a.result.notes.some((s) => s.includes("Tidak ditemukan")),
  ],
  [
    "Metrik di luar cakupan",
    "Berapa harga saham TLKM?",
    (a) => a.plan.intent === "unknown" && !a.trace.length,
  ],
];
let failures = 0;
for (const [name, q, check] of cases) {
  const p = localPlan(q, base, schema);
  const a = await liveQuery(database, p, q, "Bandingkan pendapatan EXCL", null, reference);
  const ok = check(a);
  if (!ok) failures++;
  console.log(
    (ok ? "PASS" : "FAIL") +
      " " +
      name +
      " | " +
      p.intent +
      " | " +
      a.result.citations.map((c) => c.title).join(", "),
  );
}
sql.close();
console.log(
  cases.length -
    failures +
    "/" +
    cases.length +
    " cases passed (rules + SQLite, no model).",
);
process.exitCode = failures ? 1 : 0;
