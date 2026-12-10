import { existsSync } from "node:fs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test as run } from "node:test";
import {
  parseArpuRequest,
  previewArpu,
  qualifyArpuFollowup,
} from "../docs/lib/arpu-answer.js";

const hasReference = existsSync(new URL("../data/reference/arpu-telkomsel.json", import.meta.url));
const test = hasReference ? run : run.skip;
const snapshot = hasReference ? JSON.parse(await readFile(
  new URL("../data/reference/arpu-telkomsel.json", import.meta.url), "utf8",
)) : null;
const ask = (question, load = async () => snapshot) =>
  previewArpu(parseArpuRequest(question), load);

test("ARPU preview accepts conversational fillers and respects the period", async () => {
  const result = await ask(
    "Boleh minta tolong jelasin dong, gimana tren ARPU Telkomsel per kuartal untuk tahun 2026 ya?",
  );
  assert.match(result.text, /naik 0,9/);
  assert.deepEqual(result.items.map(([quarter]) => quarter), ["Q1 2026", "Q2 2026"]);
  assert.equal(result.citations[0].page, 10);
});

test("ARPU preview restricts a supported specific quarter", async () => {
  const result = await ask("Tolong kasih tahu ARPU Telkomsel pada triwulan II 2026.");
  assert.deepEqual(result.items, [["Q2 2026", "46,0 ribu rupiah per pelanggan per bulan"]]);
});

test("ARPU preview names source availability for an unavailable or incomplete quarter", async () => {
  for (const question of [
    "Berapa ARPU Telkomsel Q3 2026?",
    "Berapa ARPU Telkomsel kuartal ketiga 2026?",
    "Berapa ARPU Telkomsel Q1 2025?",
    "Berapa ARPU Telkomsel Q2?",
    "Bagaimana tren ARPU Telkomsel Q5 2026?",
  ]) {
    const result = await ask(question);
    assert.deepEqual(result.items, [], question);
    assert.match(result.text, /belum/, question);
    assert.match(result.text, /Halaman 10/, question);
  }
});

test("ARPU preview avoids series load for unsupported issuers, years and grain", async () => {
  for (const question of [
    "Tolong tampilkan tren ARPU ISAT tahun 2026.",
    "Bagaimana tren ARPU Telkomsel dan XL Axiata tahun 2025?",
    "Mengapa ARPU Telkomsel naik tahun 2024?",
    "Berapa ARPU Telkomsel per tahun?",
    "Berapa % ARPU Telkomsel naik tahun 2026?",
  ]) {
    const result = await ask(question, () => assert.fail("Unexpected series load"));
    assert.deepEqual(result.items, [], question);
    assert.deepEqual(result.citations, [], question);
  }
});

test("ARPU cause questions and follow-ups cite the chart without claiming causation", async () => {
  const cause = "Kenapa kok ARPU Telkomsel naik menurut paparan publik halaman 10?";
  for (const question of [
    cause,
    qualifyArpuFollowup("Kalo tahun 2025 ya?", cause),
    "Apa alasan ARPU naik menurut Public Expose Live TLKM 2026?",
  ]) {
    const result = await ask(question);
    assert.match(result.text, /diperlukan penjelasan manajemen/);
    assert.match(result.text, /Halaman 10/);
    assert.deepEqual(result.items, []);
    assert.equal(result.citations[0].page, 10);
  }
  assert.equal(parseArpuRequest("Buka dokumen ARPU Telkomsel halaman 10"), null);
});
