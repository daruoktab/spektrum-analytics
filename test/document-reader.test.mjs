import assert from "node:assert/strict";
import test from "node:test";
import { locatePassage } from "../docs/lib/document-reader.js";

const paragraphs = [
  { ordinal: 0, location: "Halaman 1", body: "Judul", source_key: "title" },
  { ordinal: 1, location: "Halaman 2", body: "Bagian berbeda", source_key: "different" },
  { ordinal: 2, location: "Halaman 2", body: "Bukti lama", source_key: "source" },
];

test("reopens an indexed source that moved and rejects a vanished or ambiguous source", () => {
  const target = { ordinal: 1, location: "Halaman 2", body: "Bukti lama", source_key: "source" };
  assert.equal(locatePassage(paragraphs, target), 2);
  assert.equal(locatePassage(paragraphs.slice(0, 2), target), -1);
  assert.equal(locatePassage([...paragraphs, { ...paragraphs[2], ordinal: 3 }], target), -1);
});

test("opens a legacy citation only at its original section and text", () => {
  const target = { ordinal: 1, title: "[1] Berkas · Halaman 2 · Markdown", body: "Bukti lama" };
  assert.equal(locatePassage(paragraphs, target), 2);
  assert.equal(locatePassage(paragraphs, { ...target, body: "Bukti hilang" }), -1);
});

test("keeps a chart or legacy aggregate on its original table and row", () => {
  const tables = [
    { ordinal: 0, grid: { table: "Sheet A · Tabel lain", first: 9, rows: [["A"]] } },
    { ordinal: 1, grid: { table: "Sheet A · Tabel 1", first: 9, rows: [["B"]] } },
  ];
  const chart = { ordinal: 0, table: "Sheet A · Tabel 1", row: 9 };
  assert.equal(locatePassage(tables, chart), 1);
  assert.equal(locatePassage(tables, { ...chart, row: 10 }), -1);
  assert.equal(locatePassage(tables, {
    ordinal: 0,
    method: "agregasi tabel",
    location: "Sheet A · Tabel 1 · baris 9–10",
    body: "Dua nilai dihitung",
  }), 1);
});
