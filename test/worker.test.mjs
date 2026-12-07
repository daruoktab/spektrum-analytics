import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker/index.mjs";
const origin = "https://portfolio.example";
const env = {
  PAGES_ORIGIN: origin,
  INTERVIEW_CODE: "fixture-only",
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
test("public Worker rejects wrong origin and missing demo code before calling Gemini", async () => {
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
  const facts = JSON.parse(
    await (
      await import("node:fs/promises")
    ).readFile(
      new URL("../docs/data/financials.json", import.meta.url),
      "utf8",
    ),
  );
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
  const res = await worker.fetch(request("fixture-only"), { ...env, DB: db });
  assert.equal(res.status, 200);
  const body = await res.text();
  assert.ok(!body.includes(env.GEMINI_API_KEY));
  const out = JSON.parse(body);
  assert.equal(out.result.citations.length, 2);
  assert.match(out.result.text, /3\.225/);
});
