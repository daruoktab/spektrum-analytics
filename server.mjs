import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { resolve, extname, sep, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { modelConfigured, modelPlan } from "./server/model.mjs";
import { catalog, valid } from "./docs/lib/catalog.js";
import { findEvidenceSql } from "./server/evidence-sql.mjs";
import { liveQuery } from "./server/live-query.mjs";
import { DatabaseSync } from "node:sqlite";
const root = fileURLToPath(new URL("./docs/", import.meta.url));
const reference = resolve(root, "../data/reference");
async function readReference(name) {
  try {
    return JSON.parse(await readFile(resolve(reference, name + ".json"), "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}
const [facts, sources, metadata, archive] = await Promise.all(
  ["financials", "sources", "passages", "telkom-library"].map(readReference),
);
const db = catalog(facts, sources, metadata);
const raw = resolve(root, "../data/raw");
const evidenceFiles = new Map();
for (const { filename } of [...db.sources, ...db.passages]) {
  if (filename) evidenceFiles.set(filename, resolve(raw, "idx", filename));
}
for (const entry of archive) {
  if (entry.original && !evidenceFiles.has(entry.file)) {
    evidenceFiles.set(entry.file, resolve(raw, "telkom", entry.file));
  }
}
const types = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".csv": "text/csv",
  ".tsv": "text/tab-separated-values",
  ".txt": "text/plain",
  ".md": "text/markdown",
  ".pdf": "application/pdf",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".zip": "application/zip",
  ".doc": "application/msword",
  ".ppt": "application/vnd.ms-powerpoint",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};
export function createReferenceServer({ model, sqlite }) {
  const database = sqlite && {
    prepare(statement) {
      return {
        bind(...params) {
          return { all: () => ({ results: sqlite.prepare(statement).all(...params) }) };
        },
      };
    },
  };
  return createServer((req, res) => handleRequest(req, res, model, database));
}

async function handleRequest(req, res, model, database) {
  const indexed = Boolean(database);
  const send = (s, v, type = "application/json") => {
    res.writeHead(s, {
      "Content-Type": type.startsWith("text/") || type === "application/json" ? type + "; charset=utf-8" : type,
      "X-Content-Type-Options": "nosniff",
    });
    res.end(v);
  };
  try {
    const url = new URL(req.url, "http://localhost");
    if (req.method === "GET" && url.pathname.startsWith("/evidence/")) {
      const name = decodeURIComponent(url.pathname.slice("/evidence/".length));
      const file = evidenceFiles.get(name);
      if (name !== basename(name) || !file) return send(404, "{}");
      try {
        const data = await readFile(file);
        return send(200, data, types[extname(name).toLowerCase()] ?? "application/octet-stream");
      } catch {
        return send(404, '{"error":"Source file missing locally"}');
      }
    }
    if (req.method === "GET" && url.pathname === "/api/status")
      return send(
        200,
        JSON.stringify({
          model: modelConfigured(model),
          indexed,
          engine: "SQLite",
          uploads: false,
          timeseries: false,
          files: [...evidenceFiles].filter(([, file]) => existsSync(file)).map(([name]) => name).sort(),
        }),
      );
    if (
      req.method === "POST" &&
      ["/api/plan", "/api/ask"].includes(url.pathname)
    ) {
      if (
        req.headers.origin &&
        req.headers.origin !== "http://" + req.headers.host
      )
        return send(403, "{}");
      if (!req.headers["content-type"]?.startsWith("application/json"))
        return send(415, "{}");
      if (!modelConfigured(model))
        return send(503, '{"error":"Model belum dikonfigurasi."}');
      if (!sources.length)
        return send(503, '{"error":"Korpus referensi lokal belum tersedia."}');
      if (url.pathname === "/api/ask" && !indexed)
        return send(503, '{"error":"Indeks bukti tidak tersedia."}');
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
      if (
        !payload ||
        typeof payload.question !== "string" ||
        !payload.question.trim() ||
        payload.question.length > 800 ||
        !valid(payload.context, db) ||
        (payload.previousQuestion != null &&
          (typeof payload.previousQuestion !== "string" ||
            payload.previousQuestion.length > 800))
      )
        return send(400, "{}");
      const plan = await modelPlan(payload.question, payload.context, db, model);
      if (url.pathname === "/api/ask")
        return send(
          200,
          JSON.stringify(
            await liveQuery(
              database,
              plan,
              payload.question,
              payload.previousQuestion ?? "",
              model,
              { sources, metadata },
            ),
          ),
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
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const indexPath = findEvidenceSql();
  const sqlite = indexPath ? new DatabaseSync(":memory:") : null;
  if (sqlite) {
    sqlite.exec(await readFile(indexPath, "utf8"));
    sqlite.exec("PRAGMA query_only=ON");
  }
  const server = createReferenceServer({ model: process.env, sqlite });
  server.listen(Number(process.env.PORT || 4173), "127.0.0.1", () =>
    console.log("Spektrum: http://127.0.0.1:" + server.address().port),
  );
}
