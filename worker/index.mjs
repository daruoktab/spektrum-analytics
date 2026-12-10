import { modelPlan } from "../server/model.mjs";
import { accessCode } from "../server/access.mjs";
import { valid } from "../docs/lib/catalog.js";
import { referenceSchema, liveQuery } from "../server/live-query.mjs";
export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    if (!origin || origin !== env.PAGES_ORIGIN) return new Response(null, { status: 403 });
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
    const code = accessCode(env);
    if (!code || request.headers.get("Authorization") !== "Bearer " + code)
      return send({ error: "Kode akses tidak valid." }, 401);
    if (!env.GEMINI_API_KEY || !env.MODEL_ID)
      return send({ error: "Model belum dikonfigurasi." }, 503);
    if (!request.headers.get("Content-Type")?.startsWith("application/json"))
      return send({ error: "Permintaan harus memakai format JSON." }, 415);
    const body = await request.text();
    if (body.length > 4000) return send({ error: "Permintaan terlalu panjang." }, 413);
    let payload;
    try {
      payload = JSON.parse(body);
    } catch {
      return send({ error: "Permintaan JSON tidak valid." }, 400);
    }
    const { question, context, previousQuestion = "" } = payload ?? {};
    const reference = env.REFERENCE_CATALOG;
    if (!Array.isArray(reference?.sources) || !reference.sources.length || !Array.isArray(reference.metadata))
      return send({ error: "Katalog referensi belum dikonfigurasi." }, 503);
    const schema = referenceSchema(reference.sources);
    if (
      typeof question !== "string" ||
      !question.trim() ||
      question.length > 800 ||
      typeof previousQuestion !== "string" ||
      previousQuestion.length > 800 ||
      !valid(context, schema)
    )
      return send({ error: "Pertanyaan atau konteks tidak valid." }, 400);
    try {
      const plan = await modelPlan(question, context, schema, env);
      return send(await liveQuery(env.DB, plan, question, previousQuestion, env, reference));
    } catch {
      return send(
        {
          error: "Layanan analisis sementara tidak tersedia.",
        },
        502,
      );
    }
  },
};
