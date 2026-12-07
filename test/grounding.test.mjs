import test from "node:test";
import assert from "node:assert/strict";
import { documentNote } from "../server/grounding.mjs";
test("a gross-revenue delta on a cited slide cannot replace the consolidated Excel delta", () => {
  const reply = documentNote("Selisih pendapatan bruto Rp 8.083 miliar [1].", [{}], "investigate");
  assert.doesNotMatch(reply, /8.083/);
  assert.match(reply, /konsolidasian/);
  assert.match(documentNote("Manajemen menyebut integrasi [1].", [{}], "investigate"), /integrasi/);
  assert.match(documentNote("Manajemen menyebut integrasi [9].", [{}], "investigate"), /tidak memiliki referensi valid/);
});
