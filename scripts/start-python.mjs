import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const interpreter = process.platform === "win32" ? ".venv/Scripts/python.exe" : ".venv/bin/python";
const child = spawnSync(
  fileURLToPath(new URL(interpreter, root)),
  ["-m", "backend.serve", "--port", "4173", ...process.argv.slice(2)],
  { cwd: fileURLToPath(root), stdio: "inherit" },
);
if (child.error) console.error("Gagal menjalankan Python proyek. Ikuti instalasi .venv di backend/VM.md.", child.error.message);
process.exitCode = child.status ?? 1;
