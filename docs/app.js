import { catalog, fmt, valid } from "./lib/catalog.js";
import { localPlan } from "./lib/planner.js";
import { answer } from "./lib/analysis.js";
const el = (id) => document.getElementById(id);
const element = (tag, value) => {
  const node = document.createElement(tag);
  node.textContent = value;
  return node;
};
const form = document.querySelector("form");
async function boot() {
  const files = await Promise.all(
    ["financials", "sources", "passages"].map(async (file) => {
      const res = await fetch("./data/" + file + ".json");
      if (!res.ok) throw Error(file);
      return res.json();
    }),
  );
  const db = catalog(...files);
  const excerpts = await fetch("./data/public-excerpts.json");
  if (!excerpts.ok) throw Error("Indeks kutipan publik gagal dimuat.");
  db.excerpts = await excerpts.json();
  const config = await (await fetch("./live-config.json")).json();
  const endpoint = config.endpoint && new URL(config.endpoint);
  if (endpoint && endpoint.protocol !== "https:")
    throw Error("Endpoint harus HTTPS");
  el("live-access").hidden = !endpoint;
  let context,
    remote = false,
    indexed = false,
    engine = "",
    busy = false,
    originals = new Set();
  function sync() {
    el("ticker").value = context.ticker;
    el("year").value = context.year;
    const now = db.fact(context.ticker, context.year, "revenue")?.value;
    el("revenue").textContent = fmt(now);
    const rows = db.years.map((y) => [
      y,
      db.fact(context.ticker, y, "revenue")?.value,
    ]);
    const peak = Math.max(1, ...rows.map(([, n]) => n ?? 0));
    el("comparison").replaceChildren(
      ...rows.map(([y, n]) => {
        const item = element("div", "");
        item.className = "sparkrow";
        const line = element("i", "");
        line.style.width = (n == null ? 0 : (n / peak) * 100) + "%";
        item.append(element("small", "FY" + y + " · " + fmt(n)), line);
        return item;
      }),
    );
  }
  let previousQuestion = "";
  let trail = {};
  function reset() {
    previousQuestion = "";
    trail = {};
    context = {
      ticker: "TLKM",
      year: db.years.at(-1),
      metric: "revenue",
      intent: "compare",
    };
    el("history").replaceChildren();
    el("question").value = "";
    sync();
  }
  for (const t of db.tickers)
    el("ticker").add(new Option(t + " · " + db.source(t).company, t));
  for (const y of [...db.years].reverse())
    el("year").add(new Option("FY" + y, y));
  reset();
  el("clear").onclick = reset;
  el("ticker").onchange = () => {
    previousQuestion = "";
    trail = {};
    context = {intent: "overview", year: context.year, metric: context.metric};
    context.ticker = el("ticker").value;
    sync();
  };
  el("year").onchange = () => {
    previousQuestion = "";
    trail = {};
    context = {intent: "overview", ticker: context.ticker, metric: context.metric};
    context.year = Number(el("year").value);
    sync();
  };
  const controls = [...document.querySelectorAll("button,input,select")];
  async function ask(q) {
    if (!q || busy) return;
    busy = true;
    controls.forEach((c) => (c.disabled = true));
    const question = element("p", q);
    question.className = "question";
    el("history").append(question);
    const box = element("article", "");
    box.className = "reply";
    el("history").append(box);
    try {
      let plan, liveResult;
      const code = el("interview-code").value;
      if ((endpoint && code) || indexed) {
        const hosted = Boolean(endpoint && code);
        const res = await fetch(hosted ? endpoint : "./api/ask", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(code ? { Authorization: "Bearer " + code } : {}),
          },
          body: JSON.stringify({
            question: q,
            context,
            ...(engine && !remote && !hosted ? {preview_plan:localPlan(q,context,db,true)} : {}),
            previousQuestion: previousQuestion.slice(-800),
            ...(trail.excel || trail.pages ? {trail} : {}),
          }),
        });
        const payload = await res.json();
        if (!res.ok) throw Error(payload.error || (typeof payload.detail==="string" && payload.detail) || "Live demo tidak tersedia.");
        plan = payload.plan;
        liveResult = payload.result;
        trail = payload.trail ?? {};
        const details = element("details", "");
        details.append(
          element("summary", "Operasi, sumber data, dan kueri yang dijalankan"),
          element(
            "pre",
            JSON.stringify({ routing: payload.routing, plan, trace: payload.trace }, null, 2),
          ),
        );
        box.append(details);
      } else if (remote) {
        const response = await fetch("./api/plan", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ question: q, context }),
        });
        if (!response.ok)
          throw Error(
            "API model tidak merespons. Periksa konfigurasi server lalu ulangi pertanyaan.",
          );
        plan = await response.json();
      } else plan = localPlan(q, context, db);
      if (!valid(plan, db)) throw Error("Rencana analisis tidak valid.");
      const follow =
        /^(kalau|bagaimana dengan|untuk)\b/i.test(q) &&
        plan.intent === context.intent;
      const resolved = follow ? previousQuestion + " " + q : q;
      const a = liveResult ?? answer(plan, db, resolved);
      box.append(element("p", a.text));
      if (a.items.length) {
        const dl = element("dl", "");
        for (const [name, n] of a.items)
          dl.append(element("dt", name), element("dd", n));
        box.append(dl);
      }
      for (const note of a.notes) box.append(element("p", note));
      if (a.citations.length) {
        const d = element("details", "");
        d.append(
          element("summary", "Lihat sumber (" + a.citations.length + ")"),
        );
        for (const c of a.citations) {
          const link = element("a", c.title);
          link.href = originals.has(c.file)
            ? "./evidence/" +
              encodeURIComponent(c.file) +
              (c.page ? "#page=" + c.page : "")
            : c.url +
              (c.page && /\.pdf$/i.test(c.url) ? "#page=" + c.page : "");
          link.target = "_blank";
          link.rel = "noreferrer";
          d.append(
            link,
            element(
              "small",
              originals.has(c.file)
                ? "Berkas asli lokal. " +
                    (c.page ? "Halaman " + c.page + ". " + c.body : c.body)
                : c.body,
            ),
          );
          if (c.retrieval) {
            const ranks = [];
            if (c.retrieval.bm25) ranks.push("BM25 #" + c.retrieval.bm25);
            if (c.retrieval.vector) ranks.push("vektor #" + c.retrieval.vector);
            if (c.retrieval.matched.length) ranks.push("istilah cocok: " + c.retrieval.matched.join(", "));
            d.append(element("small", ranks.join(" · ")));
          }
        }
        box.append(d);
      }
      if (plan.intent !== "unknown") {
        context = plan;
        previousQuestion = resolved;
        sync();
      }
    } catch (e) {
      box.append(element("p", e.message));
    } finally {
      busy = false;
      controls.forEach((c) => (c.disabled = false));
      el("history").scrollTop = el("history").scrollHeight;
      el("question").focus();
    }
  }
  if (!endpoint && !location.hostname.endsWith(".github.io")) {
    try {
      const status = await (await fetch("./api/status")).json();
      remote = status.model === true;
      if (status.requiresCode) el("live-access").hidden=false;
      engine = status.engine ?? "";
      indexed = status.indexed === true;
      originals = new Set(status.files ?? []);
    } catch {}
  }
  el("mode").textContent = remote
    ? "Mode AI · API server lokal"
    : "Mode demo · analisis lokal tanpa API key";
  if (endpoint)
    el("mode").textContent =
      "Pratinjau statis · isi kode untuk mengaktifkan Gemini dan pencarian PDF";
  else if (indexed)
    el("mode").textContent = remote
      ? (engine || "SQL") + " dan pencarian PDF · model API aktif"
      : (engine || "SQL") + " dan pencarian PDF · interpretasi berbasis aturan";
  for (const b of document.querySelectorAll(".prompts button"))
    b.onclick = () => ask(b.textContent);
  form.onsubmit = (e) => {
    e.preventDefault();
    const q = el("question").value.trim();
    el("question").value = "";
    ask(q);
  };
}
boot().catch(() => {
  el("mode").textContent = "Gagal memuat laporan. Muat ulang halaman.";
  form.querySelector("button").disabled = true;
});
