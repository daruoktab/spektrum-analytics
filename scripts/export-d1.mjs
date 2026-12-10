import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { evidenceSql } from "../server/evidence-sql.mjs";
const load = (p) => JSON.parse(readFileSync(p, "utf8"));
const literal = (v) =>
  v == null
    ? "NULL"
    : typeof v === "number"
      ? String(v)
      : "'" + String(v).replaceAll("'", "''") + "'";
const facts = load("data/reference/financials.json"),
  { chunks } = load("data/index/pages.json");
const fields = [
  "ticker",
  "year",
  "metric",
  "value",
  "raw",
  "sheet",
  "cell",
  "label",
  "sourceUnit",
];
const statements = [
  "DROP TABLE IF EXISTS facts",
  "DROP TABLE IF EXISTS pages",
  "CREATE TABLE facts(ticker TEXT,year INTEGER,metric TEXT,value REAL,raw REAL,sheet TEXT,cell TEXT,label TEXT,sourceUnit TEXT,PRIMARY KEY(ticker,year,metric))",
  "CREATE VIRTUAL TABLE pages USING fts5(body,ticker UNINDEXED,file UNINDEXED,page UNINDEXED,extraction UNINDEXED)",
];
for (const f of facts)
  statements.push(
    "INSERT INTO facts VALUES(" +
      fields.map((k) => literal(f[k])).join(",") +
      ")",
  );
for (const d of chunks)
  statements.push(
    "INSERT INTO pages VALUES(" +
      [d.body, d.ticker, d.file, d.page, d.extraction ?? "text"]
        .map(literal)
        .join(",") +
      ")",
  );
mkdirSync(new URL(".", evidenceSql), { recursive: true });
writeFileSync(evidenceSql, statements.join(";\n") + ";\n");
