import { execFileSync } from "node:child_process";
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  renameSync,
  existsSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";
import { join } from "node:path";
const metadata = JSON.parse(readFileSync("data/reference/passages.json", "utf8"));
const binary =
  process.env.PDFTOTEXT ||
  (existsSync("C:/Program Files/Git/ucrt64/bin/pdftotext.exe")
    ? "C:/Program Files/Git/ucrt64/bin/pdftotext.exe"
    : "pdftotext");
const chunks = [],
  coverage = [];
for (const d of new Map(metadata.map((d) => [d.filename, d])).values()) {
  const raw = execFileSync(
    binary,
    ["-layout", "-enc", "UTF-8", join("data/raw/idx", d.filename), "-"],
    { encoding: "utf8", maxBuffer: 16000000 },
  );
  const pages = raw.split("\f");
  if (!pages.at(-1).trim()) pages.pop();
  const empty = [],
    ocrPages = [];
  pages.forEach((page, i) => {
    let words = page.trim().split(/\s+/);
    let extraction = "text";
    if (words.length < 5 && process.argv.includes("--windows-ocr")) {
      const prefix = join(tmpdir(), "spektrum-" + randomUUID()),
        img = prefix + ".png";
      try {
        execFileSync("pdftoppm", [
          "-f",
          String(i + 1),
          "-l",
          String(i + 1),
          "-r",
          "160",
          "-png",
          "-singlefile",
          join("data/raw/idx", d.filename),
          prefix,
        ]);
        const text = execFileSync(
          "powershell.exe",
          [
            "-NoProfile",
            "-ExecutionPolicy",
            "Bypass",
            "-File",
            "scripts/ocr-page.ps1",
            img,
          ],
          { encoding: "utf8" },
        );
        words = text.trim().split(/\s+/);
        extraction = "ocr";
        if (words.length >= 5) ocrPages.push(i + 1);
      } finally {
        rmSync(img, { force: true });
      }
    }
    if (words.length < 5) {
      empty.push(i + 1);
      return;
    }
    for (let start = 0; start < words.length; start += 140) {
      chunks.push({
        ticker: d.ticker,
        file: d.filename,
        page: i + 1,
        extraction,
        body: words.slice(start, start + 165).join(" "),
      });
      if (start + 165 >= words.length) break;
    }
  });
  coverage.push({
    file: d.filename,
    pages: pages.length,
    withoutText: empty,
    ocrPages,
  });
}
mkdirSync("data/index", { recursive: true });
writeFileSync("data/index/pages.tmp", JSON.stringify({ chunks, coverage }));
renameSync("data/index/pages.tmp", "data/index/pages.json");
console.log(JSON.stringify({ chunks: chunks.length, coverage }, null, 2));
