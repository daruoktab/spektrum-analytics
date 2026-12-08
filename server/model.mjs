export const GEMINI_CHAT_URL="https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
import { intents, metrics, valid } from "../docs/lib/catalog.js";
export function modelConfigured(env) {
  return Boolean(env.GEMINI_API_KEY && env.MODEL_ID);
}
export async function modelPlan(question, context, db, env, transport = fetch) {
  if (
    typeof question !== "string" ||
    !question.trim() ||
    question.length > 800 ||
    !valid(context, db)
  )
    throw Error("Invalid question or scope");
  const rules = { intents, metrics, tickers: db.tickers, years: db.years };
  const prompt =
    "Plan a query about Indonesian telecom audited annual financial statements and public investor presentations. Return one JSON object with intent,metric,year (number),ticker and only for peer comparisons a second ticker named peer. Keep prior scope unless asked. overview reads one KPI, compare is year-on-year, peer compares two named issuers, ranking compares all five issuers, investigate combines year-on-year change with relevant investor presentation passages, document retrieves relevant presentation excerpts about the issuer. For unsupported metrics, intrayear numeric queries, forecasts, trading advice, individual incidents or requests that cannot be expressed, use unknown. No SQL or prose. Catalog: " +
    JSON.stringify(rules);
  const headers = { "Content-Type": "application/json" };
  if (env.GEMINI_API_KEY) headers.Authorization = "Bearer " + env.GEMINI_API_KEY;
  const response = await transport(
    GEMINI_CHAT_URL,
    {
      method: "POST",
      headers,
      signal: AbortSignal.timeout(30000),
      body: JSON.stringify({
        model: env.MODEL_ID,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: prompt },
          { role: "user", content: JSON.stringify({ context, question }) },
        ],
      }),
    },
  );
  if (!response.ok) throw Error("Provider unavailable");
  const result = await response.json(),
    content = result.choices?.[0]?.message?.content ?? "";
  const plan = JSON.parse(
    content.trim().replace(/^\x60\x60\x60(?:json)?\s*|\s*\x60\x60\x60$/g, ""),
  );
  if (!valid(plan, db)) throw Error("Invalid model plan");
  return Object.fromEntries(
    (plan.intent === "peer"
      ? ["intent", "metric", "year", "ticker", "peer"]
      : ["intent", "metric", "year", "ticker"]
    ).map((k) => [k, plan[k]]),
  );
}
