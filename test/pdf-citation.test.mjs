import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { hasInlineImage, locatePassage, markdownDocument } from "../docs/lib/document-reader.js";

// Exercise the actual preview function without booting chat.js or a live server.
const chat = readFileSync(new URL("../docs/chat.js", import.meta.url), "utf8");
const previewSource = chat.slice(chat.indexOf("function buildPreview("), chat.indexOf("\nfunction mountReader("));
const PRECEDING = 2;

class Element extends EventTarget {
  children = [];
  style = {};
  scrolls = 0;
  focus() { this.focused = true; }

  constructor(tag, text, className = "") {
    super();
    this.tagName = tag.toUpperCase();
    this.className = className;
    if (text != null) this.append(text);
  }

  set className(value) {
    this.classList = new Set(value.split(/\s+/));
    this.classList.contains = name => this.classList.has(name);
  }
  get textContent() { return this.children.map(child => child.textContent ?? child).join(""); }
  append(...children) {
    for (const child of children) if (child instanceof Element) child.parent = this;
    this.children.push(...children);
  }
  replaceChildren(...children) {
    for (const child of this.children) if (child instanceof Element) child.parent = undefined;
    this.children = [];
    this.append(...children);
  }
  get nextElementSibling() {
    return this.parent?.children.slice(this.parent.children.indexOf(this) + 1).find(child => child instanceof Element);
  }
  all() { return [this, ...this.children.flatMap(child => child instanceof Element ? child.all() : [])]; }
  contains(child) { return this.all().includes(child); }
  compareDocumentPosition(child) {
    let root = this;
    while (root.parent) root = root.parent;
    const contents = root.all();
    return contents.indexOf(child) < contents.indexOf(this) ? PRECEDING : 0;
  }
  querySelectorAll() { return this.all().filter(node => /^H[3-6]$/.test(node.tagName)); }
  setAttribute() {}
  appendElement(tag) {
    const child = new Element(tag);
    child.style = {};
    this.append(child);
    return child;
  }
  createTHead() { return this.appendElement("thead"); }
  createTBody() { return this.appendElement("tbody"); }
  insertRow() { return this.appendElement("tr"); }
  insertCell() { return this.appendElement("td"); }
  scrollIntoView() { this.scrolls++; }
}

const node = (tag, text, className) => new Element(tag, text, className);

function show(t, data, target) {
  const originalDocument = globalThis.document;
  globalThis.document = { createElement: node };
  t.after(() => { globalThis.document = originalDocument; });
  const controls = new Map();
  const $ = id => {
    if (!controls.has(id)) controls.set(id, node("div"));
    return controls.get(id);
  };
  const frames = new Map();
  let frameId = 0;
  const visualDisposals = [];
  const build = runInNewContext(`(${previewSource})`, {
    $, node, hasInlineImage, locatePassage, markdownDocument,
    isMarkdown: name => name.endsWith(".md"), locationName: value => value,
    AbortController, Node: { DOCUMENT_POSITION_PRECEDING: PRECEDING },
    requestAnimationFrame: callback => (frames.set(++frameId, callback), frameId),
    cancelAnimationFrame: id => frames.delete(id),
    previewPicture({ label }) {
      const figure = node("figure", label, "reader-picture");
      figure.append(node("img"));
      return { figure, dispose: () => visualDisposals.push(label) };
    },
  });
  const body = $("preview-body");
  const reader = build(data, target);
  t.after(() => reader.dispose());
  return {
    reader, body, $,
    matching: name => body.all().filter(element => element.classList.has(name)),
    fire(type, target) {
      const event = new Event(type);
      if (target) Object.defineProperty(event, "target", { value: target });
      body.dispatchEvent(event);
    },
    flush() {
      const pending = [...frames.values()];
      frames.clear();
      for (const callback of pending) callback();
    },
    visualDisposals,
  };
}

function graphic(ordinal) {
  const asset = `assets/halaman-2-${ordinal}.png`;
  const label = `Grafik ${ordinal}`;
  return { ordinal, source_key: asset, metadata: { asset, page: 2 }, location: `Halaman 2 · ${label}`,
    visual: { mime: "image/png", label }, body: `![${label}](${asset})` };
}

const [first, cited, last, omitted] = [1, 2, 3, 4].map(graphic);
const plain = { source_key: "plain", location: "Halaman 2", body: "Grafik 2", metadata: { page: 2 } };
const table = { source_key: "table", location: "Halaman 2 · tabel 2", metadata: { page: 2 } };
const data = {
  name: "report.pdf", passages: [first, cited, last, omitted, plain, table],
  pages: [{ page: 1, body: "Cover" }, { page: 2, body: [first.body, cited.body, last.body, plain.body,
    "### Tabel 1\n\n| Name |\n| --- |\n| First |",
    "### Tabel 2\n\n| Name |\n| --- |\n| Second |"].join("\n\n") }],
};

test("highlights only the exact inline PDF asset and follows relevant image layout changes", t => {
  const fixture = show(t, data, { source_key: cited.source_key });
  const figures = fixture.matching("reader-picture");
  assert.deepEqual(fixture.matching("cited-pdf-figure"), [figures[1]]);
  assert.deepEqual(figures.map(figure => figure.scrolls), [0, 1, 0]);
  fixture.fire("load", figures[2].children[1]);
  fixture.flush();
  assert.equal(figures[1].scrolls, 1);
  fixture.fire("load", figures[0].children[1]);
  fixture.fire("load", figures[1].children[1]);
  fixture.flush();
  assert.equal(figures[1].scrolls, 2);
  fixture.fire("load", figures[1].children[1]);
  fixture.fire("wheel");
  fixture.flush();
  assert.equal(figures[1].scrolls, 2);
});

test("targets a figure rendered through the Markdown callback and drops pending scrolling after navigation", t => {
  const pages = [{ page: 1, body: "Cover" }, { page: 2, body: `Caption: ${cited.body}` }];
  const fixture = show(t, { ...data, pages }, { source_key: cited.source_key });
  const [figure] = fixture.matching("cited-pdf-figure");
  assert.equal(figure.textContent, "Grafik 2");
  fixture.fire("load", figure.children[1]);
  fixture.$("preview-prev").onclick();
  fixture.flush();
  assert.equal(figure.scrolls, 1);
  assert.equal(fixture.matching("cited-pdf-figure").length, 0);
  assert.deepEqual(fixture.visualDisposals, ["Grafik 2"]);
});

test("keeps page-only fallback for plaintext and missing assets, and exact numbered table highlighting", async t => {
  for (const source of [plain, omitted, { source_key: "missing" }]) {
    await t.test(source.source_key, subtest => {
      const fixture = show(subtest, data, { source_key: source.source_key });
      assert.equal(fixture.reader.foundSource, source.source_key !== "missing");
      assert.equal(fixture.$("preview-part").value, source.source_key === "missing" ? 0 : 1);
      assert.equal(fixture.body.scrollTop, 0);
      assert.equal(fixture.matching("cited-pdf-figure").length, 0);
      assert.ok(fixture.body.all().every(element => element.scrolls === 0));
    });
  }
  await t.test("numbered table", subtest => {
    const fixture = show(subtest, data, { source_key: table.source_key });
    const tables = fixture.matching("table-wrap");
    assert.deepEqual(fixture.matching("cited-pdf-table"), [tables[1]]);
    assert.deepEqual(tables.map(element => element.scrolls), [0, 1]);
  });
});
