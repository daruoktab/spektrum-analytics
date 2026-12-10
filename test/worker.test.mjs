import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker/index.mjs";
const origin = "https://portfolio.example";
const env = {
  PAGES_ORIGIN: origin,
  SPEKTRUM_ACCESS_CODE: "fixture-only",
  GEMINI_API_KEY: "test-secret",
  MODEL_ID: "test-model",
};
const request = (code, site = origin) =>
  new Request("https://worker.example/", {
    method: "POST",
    headers: {
      Origin: site,
      Authorization: "Bearer " + code,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      question: "Bandingkan pendapatan TLKM",
      context: {
        ticker: "TLKM",
        year: 2025,
        metric: "revenue",
        intent: "overview",
      },
    }),
  });
test("Worker rejects unauthorized requests before calling Gemini", async () => {
  assert.equal((await worker.fetch(request("", origin), env)).status, 401);
  assert.equal(
    (
      await worker.fetch(
        request("fixture-only", "https://elsewhere.example"),
        env,
      )
    ).status,
    403,
  );
});
test("Worker returns a request error for malformed JSON before calling Gemini", async (t) => {
  const provider = t.mock.method(globalThis, "fetch", async () => assert.fail("Unexpected provider call"));
  const valid = request("fixture-only");
  const invalid = new Request(valid.url, { method: "POST", headers: valid.headers, body: "{" });
  assert.equal((await worker.fetch(invalid, env)).status, 400);
  assert.equal(provider.mock.callCount(), 0);
});
test("Worker accepts the previous code setting until the new setting is present", async () => {
  const settings = {
    PAGES_ORIGIN: origin,
    INTERVIEW_CODE: "previous",
  };
  const migrated = { ...settings, SPEKTRUM_ACCESS_CODE: "current" };
  assert.equal((await worker.fetch(request("previous"), settings)).status, 503);
  assert.equal((await worker.fetch(request("previous"), migrated)).status, 401);
  assert.equal((await worker.fetch(request("current"), migrated)).status, 503);
  const disabled = { ...settings, SPEKTRUM_ACCESS_CODE: "" };
  assert.equal((await worker.fetch(request("previous"), disabled)).status, 401);
});
test("Worker passes validated model scope as SQL parameters and returns evidence without provider credentials", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({
      choices: [
        {
          message: {
            content: JSON.stringify({
              ticker: "TLKM",
              year: 2025,
              metric: "revenue",
              intent: "compare",
            }),
          },
        },
      ],
    }),
  );
  const source = { ticker: "TLKM", filename: "fixture.xlsx", url: "https://portfolio.example/fixture.xlsx" };
  const facts = [2025, 2024].map((year, index) => ({
    ticker: source.ticker, year, metric: "revenue", value: index ? 149967 : 146742,
    sheet: "Laporan", cell: index ? "C6" : "B6",
  }));
  const db = {
    prepare: (sql) => ({
      bind: (...params) => ({
        all: async () => {
          assert.match(sql, /WHERE ticker=\?/);
          assert.deepEqual(params, ["TLKM", 2025, 2024, "revenue"]);
          return {
            results: facts.filter(
              (f) => f.ticker === "TLKM" && f.metric === "revenue",
            ),
          };
        },
      }),
    }),
  };
  const res = await worker.fetch(request("fixture-only"), { ...env, DB: db, REFERENCE_CATALOG: { sources: [source], metadata: [] } });
  assert.equal(res.status, 200);
  const body = await res.text();
  assert.ok(!body.includes(env.GEMINI_API_KEY));
  const out = JSON.parse(body);
  assert.equal(out.result.citations.length, 2);
  assert.match(out.result.text, /3\.225/);
});
