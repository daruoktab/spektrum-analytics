import assert from "node:assert/strict";
import test from "node:test";
import { hasInlineImage, locatePassage, markdownDocument } from "../docs/lib/document-reader.js";

class TestElement {
  constructor(tag) {
    this.tag = tag;
    this.children = [];
  }

  set textContent(text) {
    this.children = [String(text)];
  }

  get textContent() {
    return this.children.map(child => typeof child === "string" ? child : child.textContent).join("");
  }

  get nodeType() { return 1; }

  get nodeName() { return this.tag.toUpperCase(); }

  get childNodes() {
    return this.children.map(child => typeof child === "string" ? { nodeType: 3, textContent: child } : child);
  }

  append(child) {
    if (child?.nodeType === 3) child = child.textContent;
    if (typeof child === "string" && typeof this.children.at(-1) === "string") this.children[this.children.length - 1] += child;
    else this.children.push(child);
  }
}

function renderInline(markdown, options) {
  const original = globalThis.document;
  globalThis.document = { createElement: tag => new TestElement(tag) };
  try {
    const { children: [paragraph] } = markdownDocument(markdown, options);
    assert.equal(paragraph.tag, "p");
    return paragraph.children;
  } finally {
    if (original === undefined) delete globalThis.document;
    else globalThis.document = original;
  }
}

function structure(children) {
  return children.map(child => typeof child === "string" ? child : [child.tag, ...structure(child.children)]);
}

function citationRecorder() {
  const calls = [];
  return {
    calls,
    citation(number, raw) {
      calls.push([number, raw]);
      const button = document.createElement("button");
      button.textContent = raw;
      return button;
    },
  };
}

test("renders nested and triple emphasis with adjacent citations", () => {
  const citations = citationRecorder();
  assert.deepEqual(structure(renderInline("**Net *recurring* revenue** [1]; ***Revenue*** [2]", citations)), [
    ["strong", "Net ", ["em", "recurring"], " revenue"], " ", ["button", "[1]"],
    "; ", ["em", ["strong", "Revenue"]], " ", ["button", "[2]"],
  ]);
  assert.deepEqual(citations.calls, [["1", "[1]"], ["2", "[2]"]]);
});

test("balances shared delimiter runs and underscores without formatting intraword underscores", () => {
  assert.deepEqual(structure(renderInline("**Net *revenue***; ***net** revenue*; __Net _revenue___; net_revenue and net__revenue__")), [
    ["strong", "Net ", ["em", "revenue"]], "; ",
    ["em", ["strong", "net"], " revenue"], "; ",
    ["strong", "Net ", ["em", "revenue"]], "; net_revenue and net__revenue__",
  ]);
});

test("keeps code spans opaque inside emphasis and still renders citations outside code", () => {
  const citations = citationRecorder();
  const source = "**Net `` `* [1] ** <b>`` [2]** [3]";
  assert.deepEqual(structure(renderInline(source, citations)), [
    ["strong", "Net ", ["code", " `* [1] ** <b>"], " ", ["button", "[2]"]], " ", ["button", "[3]"],
  ]);
  assert.deepEqual(citations.calls, [["2", "[2]"], ["3", "[3]"]]);
  assert.deepEqual(structure(renderInline("*[4]*")), [["em", "[4]"]]);
});

test("keeps link labels atomic, enforces URL safety, and treats raw HTML as text", () => {
  const citations = citationRecorder();
  const children = renderInline("**[Report [1]](https://example.com/a_b) [bad](javascript:alert(1)) [local](/local) <img src=x onerror=alert(1)>** [2]", citations);
  assert.deepEqual(structure(children), [
    ["strong", ["a", "Report [1]"], " bad local <img src=x onerror=alert(1)>"], " ", ["button", "[2]"],
  ]);
  const link = children[0].children[0];
  assert.equal(link.href, "https://example.com/a_b");
  assert.equal(link.target, "_blank");
  assert.equal(link.rel, "noopener noreferrer");
  assert.deepEqual(citations.calls, [["2", "[2]"]]);
});

test("leaves escaped, unmatched, and unsupported emphasis marks literal", () => {
  const citations = citationRecorder();
  assert.deepEqual(structure(renderInline(String.raw`\*literal\* \[1] / ****wide**** / **unclosed [2]`, citations)), [
    "*literal* [1] / ****wide**** / **unclosed ", ["button", "[2]"],
  ]);
  assert.deepEqual(citations.calls, [["2", "[2]"]]);
  assert.deepEqual(structure(renderInline("*line\nnext*", { preserveLines: true })), ["*line", ["br"], "next*"]);
});

test("splits a long legacy answer into paragraphs without altering text or recreating citations", () => {
  const original = globalThis.document;
  globalThis.document = { createElement: tag => new TestElement(tag) };
  const buttons = [];
  const sentence = "Laporan menyajikan perubahan pendapatan dan memberikan konteks sektor infrastruktur. ";
  const source = `${sentence.repeat(4)}Nilainya Rp2,15 miliar [1]. ${sentence.repeat(6)}`.trimEnd();
  try {
    const content = markdownDocument(source, {
      proseLanguage: "id",
      citation(number, raw) {
        const button = document.createElement("button");
        button.textContent = raw;
        buttons.push(button);
        return button;
      },
    });
    assert.ok(content.children.length > 2);
    assert.ok(content.children.every(part => part.tag === "p"));
    assert.equal(content.textContent, source);
    assert.equal(buttons.length, 1);
    assert.ok(content.children.some(part => part.children.includes(buttons[0])));
    const manual = markdownDocument(`${sentence.repeat(6)}\n${sentence.repeat(6)}`, {
      proseLanguage: "id", preserveLines: true,
    });
    assert.equal(manual.children.length, 1);
  } finally {
    if (original === undefined) delete globalThis.document;
    else globalThis.document = original;
  }
});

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

test("detects inline Markdown images for matching or general asset paths", () => {
  const sample = "![Grafik 3](assets/halaman-4-9.png)\n\n# Laporan Layanan Informasi Publik";
  assert.equal(hasInlineImage(sample, "assets/halaman-4-9.png"), true);
  assert.equal(hasInlineImage(sample), true);
  assert.equal(hasInlineImage(sample, "assets/halaman-2-1.png"), false);
  assert.equal(hasInlineImage("Grafik 3 tanpa gambar", "assets/halaman-4-9.png"), false);
  assert.equal(hasInlineImage("![Eksternal](https://example.com/a.png)"), false);
  assert.equal(hasInlineImage(null), false);
});
