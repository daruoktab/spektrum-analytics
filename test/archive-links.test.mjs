import { existsSync } from "node:fs";
import { test as run } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { archiveLocations, citationLocation } from "../docs/lib/archive-links.js";

const hasReference = existsSync(new URL("../data/reference/telkom-library.json", import.meta.url));
const test = hasReference ? run : run.skip;
const entries = hasReference ? JSON.parse(readFileSync(new URL("../data/reference/telkom-library.json", import.meta.url))) : [];
const originals = entries.filter(e => e.original).map(e => e.file);

test("archive source links use server originals and preserve physical PDF pages", () => {
  const entry = entries.find(e => e.file === "telkomsel-operasional.csv");
  const links = archiveLocations(entry, entries, originals, "https://api.example.org/api/");
  assert.equal(links.local, "./data/telkom-publik/telkomsel-operasional.csv");
  assert.equal(links.source, "https://api.example.org/evidence/TLKM-FY25-Corporate-Presentation.pdf#page=11");
});

test("derived financial files refer to the audited workbook on the backend host", () => {
  const entry = entries.find(e => e.file === "telkom-brief.docx");
  const links = archiveLocations(entry, entries, originals, "https://api.example.org/spektrum/api/");
  assert.equal(links.source, "https://api.example.org/spektrum/evidence/FinancialStatement-2025-Tahunan-TLKM.xlsx");
  assert.equal(links.publisher, entry.url);
});

test("ARPU archive files link to the underlying PDF page when a backend has the original", () => {
  const entry = entries.find(e => e.file === "telkomsel-arpu.pptx");
  const links = archiveLocations(entry, entries, originals, "https://api.example.org/api/");
  assert.equal(links.source, "https://api.example.org/evidence/aireport_20260904_tlkm_public_expose_32145229_lamp1.pdf#page=10");
  assert.equal(links.publisher, entry.url);
});

test("page citations use the API prefix or the published URL appropriate to the source type", () => {
  const html = { file: "Public Expose.pdf", page: 10, url: "https://publisher.example/public-expose" };
  assert.equal(citationLocation(html, [html.file], "https://api.example.org/spektrum/api/"),
    "https://api.example.org/spektrum/evidence/Public%20Expose.pdf#page=10");
  assert.equal(citationLocation(html), html.url);
  assert.equal(citationLocation({ ...html, url: "https://publisher.example/Report.PDF?download=1" }),
    "https://publisher.example/Report.PDF?download=1#page=10");
});

test("local archive kit contains all 15 entries referenced by its catalog", () => {
  const paths = entries.map(e => archiveLocations(e, entries).local).filter(Boolean);
  assert.equal(paths.length, 15);
  for (const path of paths) {
    assert.ok(readFileSync(new URL("../data/reference/" + path.replace(/^\.\/data\//, ""), import.meta.url)).length > 0);
  }
  assert.equal(archiveLocations(entries[0], entries).source, "");
  assert.equal(archiveLocations(entries[0], entries).local, "");
});
