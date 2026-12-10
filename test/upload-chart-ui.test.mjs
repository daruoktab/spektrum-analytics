import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import * as bundle from "../docs/vendor/upload-chart.js";

// GitHub Pages deploys the checked-in bundle and runs tests without an install.
// Also exercise the editable renderer whenever its build dependencies are installed.
let entry;
try {
  import.meta.resolve("flint-chart/chartjs");
  import.meta.resolve("chart.js");
  entry = await import("../scripts/upload-chart-renderer.js");
} catch (error) {
  if (error.code !== "ERR_MODULE_NOT_FOUND" || !/Cannot find package '(?:flint-chart|chart\.js)'/.test(error.message)) throw error;
}

const chat = readFileSync(new URL("../docs/chat.js", import.meta.url), "utf8");
const figureCode = chat.slice(chat.indexOf("function chartFigure("), chat.indexOf("\nconst actionNames"))
  .replace('import("./vendor/upload-chart.js")', 'loadRenderer()');
class Element {
  children = [];
  attrs = {};
  isConnected = true;
  constructor(tag, text = "") { this.tag = tag; this.textContent = text; }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = children; }
  setAttribute(k, v) { this.attrs[k] = v; }
  add(tag) { const el = new Element(tag); this.append(el); return el; }
  createTHead() { return this.add("thead"); }
  createTBody() { return this.add("tbody"); }
  insertRow() { return this.add("tr"); }
  insertCell() { return this.add("td"); }
  all(tag) { return [...(this.tag === tag ? [this] : []), ...this.children.flatMap(el => el.all(tag))]; }
}
const plot = { kind: "line", doc: "abc", file: "Finance.xlsx", table: "Sheet Audit", ordinal: 0,
  x: "FY", y: "Revenue", unit: "IDR billion", points: [
    { label: "2025", value: "12345.65", cell: "C37", row: 37, table: "Sheet Ledger", ordinal: 4, source_key: "hash-4", location: "Sheet Ledger · sel B37:C37" },
    { label: "2024", value: "9007199254740993.25", cell: "B37", table: "Sheet Ledger", ordinal: 4, source_key: "hash-4" },
  ] };
async function show(chart, lang, fail = false) {
  const node = (tag, text, cls) => Object.assign(new Element(tag, text), { className: cls });
  const rendered = [], links = [];
  const figure = runInNewContext(`(${figureCode})`, {
    Intl, node, details: label => { const el = node("details"); el.append(node("summary", label)); return el; },
    locationName: (loc, lang) => lang === "en" ? loc.replace("Halaman ", "Page ") : loc.replace(/^Sheet /, "Lembar "),
    mountedCharts: new Set(),
    documentButton(file, label, cls, target) { const b = node("button", label, cls); links.push({ label, target: { ...target } }); return b; },
    loadRenderer: async () => ({ renderChart(_canvas, plot, view) {
      if (fail) throw new Error("no canvas");
      rendered.push({ plot, view }); return { destroy() {} };
    } }),
  })(chart, lang);
  await new Promise(setImmediate);
  return { figure, links, rendered };
}

test("keeps fiscal source cells attached to each point, with a named accessible table and exact localized decimals", async () => {
  const { figure, links, rendered: [{ view }] } = await show(plot, "id");
  assert.equal(figure.lang, "id");
  assert.deepEqual(links.map(link => link.label), ["Lembar Ledger · C37", "Lembar Ledger · B37"]);
  assert.deepEqual(links[0].target, { ordinal: 4, row: 37, cell: "C37", table: "Sheet Ledger", source_key: "hash-4", location: plot.points[0].location });
  assert.equal(links[1].target.row, 37);
  assert.equal(figure.all("caption")[0].textContent, "Revenue (Rp miliar) menurut FY");
  assert.deepEqual(figure.all("th").map(h => h.scope), ["col", "col", "col", "row", "row"]);
  assert.ok(figure.all("button")[0].attrs["aria-label"].includes("2025"));
  assert.deepEqual([...view.formattedValues], ["12.345,65", "9.007.199.254.740.993,25"]);
  assert.ok(figure.all("td").some(el => el.textContent === view.formattedValues[1]));
});

test("PDF point links preserve exact page passages and never invent spreadsheet rows", async () => {
  const points = [{ label: "B", value: "12.5", ordinal: 5, location: "Halaman 7 · tabel 2", source_key: "p7t2" },
    { label: "A", value: "0.000000000000000000001", ordinal: 2, location: "Halaman 3", source_key: "p3" }];
  const { links, rendered: [{ view }] } = await show({ ...plot, language: "en", points, file: "Report.PDF", unit: "percent" });
  assert.deepEqual(links.map(link => link.label), ["Page 7 · Table 2", "Page 3"]);
  assert.deepEqual(links[0].target, { ordinal: 5, location: points[0].location, source_key: "p7t2" });
  assert.equal(view.valueAxis, "Revenue (%)");
  assert.deepEqual([...view.formattedValues], ["12.5", "0.000000000000000000001"]);
});

test("legacy grid rows still link, while ordinal-only points do not borrow the first location", async () => {
  const { figure, links } = await show({ ...plot, points: [{ label: "A", value: "0", row: 44 }, { label: "B", value: 1, ordinal: 1 }] }, "en");
  assert.deepEqual(links, [{ label: "Sheet Audit · Row 44", target: { row: 44, table: "Sheet Audit" } }]);
  assert.ok(figure.all("td").some(el => el.textContent === "Source unavailable"));
});

test("invalid or incomplete series produce no figure, canvas, or renderer call", async () => {
  for (const value of [null, false, "", " ", "1,234", "NaN", "Infinity", "0x10", "1e-9000"]) {
    const { figure, rendered } = await show({ ...plot, points: [plot.points[0], { label: "x", value }] }, "en");
    assert.equal(figure.tag, "p"); assert.equal(rendered.length, 0);
  }
  for (const chart of [{ ...plot, points: [] }, { ...plot, points: [plot.points[0], plot.points[0]] }, { ...plot, kind: "pie" }]) {
    assert.equal((await show(chart)).figure.all("canvas").length, 0);
  }
});

test("renderer failure opens the real data table and removes the empty canvas", async () => {
  const { figure } = await show(plot, "en", true);
  assert.equal(figure.all("canvas").length, 0);
  assert.equal(figure.all("details")[0].open, true);
  assert.equal(figure.all("table").length, 1);
  assert.match(figure.all("p")[0].textContent, /Chart unavailable/);
});

for (const [name, renderer] of [["source", entry], ["shipped bundle", bundle]]) {
  test(`${name}: preserves order against compiler sorting and aligns axes, tooltip and source`, { skip: !renderer && "Build dependencies not installed" }, async () => {
    const { rendered: [{ view }] } = await show(plot, "en");
    for (const kind of ["bar", "line"]) {
      const cfg = renderer.chartConfig({ ...plot, kind }, view);
      assert.deepEqual(cfg.data.labels, ["2025", "2024"]);
      assert.deepEqual(cfg.data.datasets[0].data, plot.points.map(p => Number(p.value)));
      assert.equal(cfg.options.locale, "en-US");
      assert.equal(cfg.options.scales.y.title.text, "Revenue (IDR billion)");
      const tip = cfg.options.plugins.tooltip.callbacks;
      assert.equal(tip.label({ dataIndex: 1 }), "Revenue (IDR billion): 9,007,199,254,740,993.25");
      assert.equal(tip.afterLabel({ dataIndex: 0 }), "Sheet Ledger · C37");
    }
    assert.throws(() => renderer.renderChart({ getContext: () => null }, plot, view), /Canvas unavailable/);
  });
}
