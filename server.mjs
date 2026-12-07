import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { resolve, extname, sep, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { modelConfigured, modelPlan } from "./server/model.mjs";
import { catalog } from "./docs/lib/catalog.js";
const root = fileURLToPath(new URL("./docs/", import.meta.url));
const db = catalog(
  ...(await Promise.all(
    ["financials", "sources", "passages"].map(async (name) =>
      JSON.parse(
        await readFile(resolve(root, "data/" + name + ".json"), "utf8"),
      ),
    ),
  )),
);
const evidenceFiles = new Set(
  [...db.sources, ...db.passages].map((s) => s.filename).filter(Boolean),
);
const types = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
};
const server = createServer(async (req, res) => {
  const send = (s, v, type = "application/json") => {
    res.writeHead(s, {
      "Content-Type": type + "; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    });
    res.end(v);
  };
  try {
    const url = new URL(req.url, "http://localhost");
    if (req.method === "GET" && url.pathname.startsWith("/evidence/")) {
      const name = decodeURIComponent(url.pathname.slice("/evidence/".length));
      if (name !== basename(name) || !evidenceFiles.has(name))
        return send(404, "{}");
      try {
        const data = await readFile(resolve(root, "../data/raw/idx", name));
        res.writeHead(200, {
          "Content-Type": name.endsWith(".pdf")
            ? "application/pdf"
            : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "Content-Disposition": 'inline; filename="' + name + '"',
          "X-Content-Type-Options": "nosniff",
        });
        return res.end(data);
      } catch {
        return send(404, '{"error":"Source file missing locally"}');
      }
    }
    if (req.method === "GET" && url.pathname === "/api/status")
      return send(
        200,
        JSON.stringify({
          model: modelConfigured(process.env),
          files: [...evidenceFiles].filter((f) =>
            existsSync(resolve(root, "../data/raw/idx", f)),
          ),
        }),
      );
    if (req.method === "POST" && url.pathname === "/api/plan") {
      if (
        req.headers.origin &&
        req.headers.origin !== "http://" + req.headers.host
      )
        return send(403, "{}");
      if (!req.headers["content-type"]?.startsWith("application/json"))
        return send(415, "{}");
      if (!modelConfigured(process.env)) return send(503, "{}");
      let body = "";
      for await (const chunk of req) {
        body += chunk;
        if (Buffer.byteLength(body) > 6000) return send(413, "{}");
      }
      let payload;
      try {
        payload = JSON.parse(body);
      } catch {
        return send(400, "{}");
      }
      const plan = await modelPlan(
        payload.question,
        payload.context,
        db,
        process.env,
      );
      return send(200, JSON.stringify(plan));
    }
    if (req.method !== "GET") return send(405, "{}");
    const path = resolve(
      root,
      "." +
        decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname),
    );
    if (!path.startsWith(resolve(root) + sep) || !types[extname(path)])
      return send(404, "{}");
    let file;
    try {
      file = await readFile(path);
    } catch {
      return send(404, "{}");
    }
    send(200, file, types[extname(path)]);
  } catch {
    send(502, '{"error":"Cannot process plan"}');
  }
});
server.listen(Number(process.env.PORT || 4173), "127.0.0.1", () =>
  console.log("Spektrum: http://127.0.0.1:" + server.address().port),
);
