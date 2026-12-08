import { existsSync } from "node:fs";

export const evidenceSql = new URL("../data/index/evidence.sql", import.meta.url);
const previousExport = new URL("../data/index/demo.sql", import.meta.url);

export function findEvidenceSql() {
  if (existsSync(evidenceSql)) return evidenceSql;
  return existsSync(previousExport) ? previousExport : null;
}
