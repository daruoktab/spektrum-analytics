import { modelPlan } from "../server/model.mjs";
import { valid } from "../docs/lib/catalog.js";
import { schema, liveQuery } from "../server/live-query.mjs";
export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    if (origin !== env.PAGES_ORIGIN) return new Response(null, { status: 403 });
    const headers = {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Headers": "Authorization, Content-Type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      Vary: "Origin",
      "Cache-Control": "no-store",
    };
    const send = (v, status = 200) => Response.json(v, { status, headers });
    if (request.method === "OPTIONS")
      return new Response(null, { status: 204, headers });
    if (request.method !== "POST") return send({}, 405);
    if (
      !env.INTERVIEW_CODE ||
      request.headers.get("Authorization") !== "Bearer " + env.INTERVIEW_CODE
    )
      return send({ error: "Kode interview tidak cocok." }, 401);
    if (!env.GEMINI_API_KEY || !env.MODEL_ID)
      return send({ error: "Model belum dikonfigurasi." }, 503);
    try {
      const body = await request.text();
      if (body.length > 4000) return send({}, 413);
      const { question, context, previousQuestion = "" } = JSON.parse(body);
      if (
        typeof question !== "string" ||
        !question.trim() ||
        question.length > 800 ||
        typeof previousQuestion !== "string" ||
        previousQuestion.length > 800 ||
        !valid(context, schema)
      )
        return send({}, 400);
      const plan = await modelPlan(question, context, schema, env);
      return send(await liveQuery(env.DB, plan, question, previousQuestion, env));
    } catch {
      return send(
        {
          error:
            "Permintaan gagal. Periksa kuota Gemini, konfigurasi model, dan indeks D1.",
        },
        502,
      );
    }
  },
};
