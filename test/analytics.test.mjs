import { existsSync } from "node:fs";
import { test as run } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { catalog, valid, metrics } from "../docs/lib/catalog.js";
import { localPlan } from "../docs/lib/planner.js";
import { answer, answerFromTrail } from "../docs/lib/analysis.js";
import { modelPlan } from "../server/model.mjs";
const hasReference = existsSync(new URL("../data/reference/financials.json", import.meta.url));
const test = hasReference ? run : run.skip;
const load = (k) =>
  JSON.parse(
    readFileSync(new URL("../data/reference/" + k + ".json", import.meta.url)),
  );
const facts = hasReference ? load("financials") : [];
const db = hasReference ? catalog(facts, load("sources"), load("passages")) : null;
const ctx = {
  ticker: "TLKM",
  year: 2025,
  metric: "revenue",
  intent: "compare",
};
test("five issuers, two fiscal years, seven normalized metrics with traceable workbook values", () => {
  assert.equal(facts.length, 70);
  for (const t of db.tickers)
    for (const y of db.years) {
      for (const m of Object.keys(metrics)) {
        const f = db.fact(t, y, m);
        assert.ok(f && f.raw != null);
        assert.match(f.cell, /^[BC]\d+$/);
        assert.ok(
          Math.abs(
            f.raw / (f.sourceUnit === "IDR million" ? 1000 : 1) - f.value,
          ) < 0.00001,
        );
      }
      const get = (m) => db.fact(t, y, m).value;
      assert.ok(
        Math.abs(get("assets") - get("liabilities") - get("equity")) < 0.01,
      );
    }
});
test("TLKM decline and EXCL loss agree with workbook cells", () => {
  const a = answer(ctx, db);
  assert.deepEqual(a.items.slice(0, 3), [
    ["FY2024", "149.967"],
    ["FY2025", "146.742"],
    ["Selisih (Rp miliar)", "-3.225"],
  ]);
  assert.match(a.citations[0].title, /3312000!B6/);
  const f = db.fact("EXCL", 2025, "profit");
  assert.equal(f.raw, -4414102);
  assert.equal(f.value, -4414.102);
});
test("nominal change ranking uses both fiscal years and ten cells", () => {
  const plan = localPlan("Urutkan emiten menurut kenaikan nominal pendapatan",ctx,db);
  assert.equal(plan.ranking_basis,"change");
  const result = answer(plan,db);
  assert.deepEqual(result.items[0],["EXCL","8.054,363"]);
  assert.deepEqual(result.items.at(-1),["TLKM","-3.225"]);
  assert.equal(result.citations.length,10);
});
test("follow-up retains metric and year and switches issuer", () => {
  const p = localPlan("Bagaimana perubahan pendapatan TLKM?", ctx, db);
  const next = localPlan("Kalau MTEL?", p, db);
  assert.deepEqual(next, { ...p, ticker: "MTEL" });
  assert.equal(answer(next, db).items[2][1], "226,297");
});
test("offline replay uses the selected PDF page or previous workbook query", () => {
  const preview = { ...db, excerpts: load("public-excerpts") };
  const question = "Menurut paparan TLKM bagaimana tahap InfraNexia?";
  const document = answer(localPlan(question, ctx, preview), preview, question);
  const [first] = document.citations;
  assert.match(first.title, /^\[1\]/);
  const trail = { excel: ctx, pages: [{ file: first.file, page: first.page }] };
  const replay = answerFromTrail("Buka sumber [1]", trail, preview);
  assert.equal(replay.citations[0].file, first.file);
  assert.equal(replay.citations[0].page, first.page);
  assert.equal(replay.citations[0].url, first.url);
  assert.deepEqual(answerFromTrail("Buka sumber [2]", trail, preview).citations, []);
  assert.deepEqual(answerFromTrail("Kembali ke Excel tadi", trail, preview).items, answer(ctx, preview).items);
});
test("issuer comparison, ranked assets, distinct tax line and missing baseline", () => {
  const p = localPlan("Bandingkan pendapatan TLKM dan ISAT", ctx, db);
  assert.equal(p.intent, "peer");
  assert.equal(answer(p, db).items.length, 2);
  const ranked = answer(
    localPlan("Urutkan emiten berdasarkan total aset", ctx, db),
    db,
  );
  assert.equal(ranked.items.length, 5);
  assert.equal(ranked.items[0][0], "TLKM");
  assert.equal(
    localPlan("Berapa laba sebelum pajak?", ctx, db).metric,
    "profit_before_tax",
  );
  assert.match(answer({ ...ctx, year: 2024 }, db).text, /belum tersedia/);
});
test("combine Excel and PDF evidence; exclude historical presentation from FY2025 causes", () => {
  const q = "Mengapa pendapatan EXCL berubah?",
    p = localPlan(q, ctx, db);
  const a = answer(p, db, q);
  assert.ok(a.citations.some((c) => c.page === 10));
  assert.ok(a.citations.some((c) => c.file.endsWith(".xlsx")));
  assert.ok(
    !answer(
      { ...p, ticker: "ISAT" },
      db,
      "Mengapa pendapatan berubah?",
    ).citations.some((c) => c.page),
  );
  const doc = answer(
    { ...p, ticker: "MTEL", intent: "document" },
    db,
    "Menurut dokumen apa strategi energi MTEL?",
  );
  assert.equal(doc.citations[0].page, 3);
});
test("unsupported date, metric, and operations return unknown", () => {
  for (const q of [
    "Berapa pendapatan Januari 2027?",
    "Berapa EBITDA TLKM?",
    "Siapa masinisnya?",
  ])
    assert.equal(localPlan(q, ctx, db).intent, "unknown");
});
test("provider output validated and limited to the tool contract", async () => {
  const provider = (p) => async () =>
    new Response(
      JSON.stringify({
        choices: [{ message: { content: JSON.stringify(p) } }],
      }),
    );
  const env = { GEMINI_API_KEY: "test-secret", MODEL_ID: "fixture" };
  assert.ok(
    valid(await modelPlan("Bandingkan", ctx, db, env, provider(ctx)), db),
  );
  await assert.rejects(
    modelPlan("Bandingkan", ctx, db, env, provider({ ...ctx, ticker: "XYZ" })),
    /Invalid model plan/,
  );
});
