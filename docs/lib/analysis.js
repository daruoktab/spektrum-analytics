import { metrics, fmt } from "./catalog.js";
import { retrieve } from "./retrieval.js";

export function answerFromTrail(question, trail, db) {
  const query = question.trim().toLowerCase().replace(/[?.!]+$/, "");
  if (["kembali ke excel tadi", "tampilkan angka tadi", "lihat angka excel tadi"].includes(query)) {
    return trail.excel ? answer(trail.excel, db) : {
      text: "Angka Excel belum tersedia di percakapan ini.", items: [], notes: [], citations: [],
    };
  }
  const match = /^(?:buka|lihat|tampilkan)\s+(?:sumber|kutipan)\s*(?:\[(\d{1,3})\]|(\d{1,3}))(?: tadi)?$/.exec(query);
  if (!match) return null;
  const index = Number(match[1] ?? match[2]) - 1;
  const ref = trail.pages?.[index];
  const excerpt = ref && db.excerpts?.find((e) => e.filename === ref.file && e.page === ref.page);
  if (!excerpt) return {
    text: "Kutipan bernomor itu belum tersedia dari bukti percakapan ini.", items: [], notes: [], citations: [],
  };
  return {
    text: excerpt.title + " · hlm. " + excerpt.page,
    items: [], notes: [], citations: [{
      title: "[" + (index + 1) + "] " + excerpt.title + " · hlm. " + excerpt.page,
      file: excerpt.filename, page: excerpt.page, url: excerpt.url,
      body: [excerpt.excerpt, excerpt.source_note].filter(Boolean).join("\n\n"),
    }],
  };
}

export function answer(p, db, question = "") {
  const items = [],
    citations = [],
    notes = [];
  const out = (text) => ({ text, items, citations, notes });
  const value = (ticker, year, metric) => {
    const f = db.fact(ticker, year, metric);
    if (!f || f.value == null) return null;
    const src = db.source(ticker);
    citations.push({
      title: ticker + " · FY" + year + " · " + f.sheet + "!" + f.cell,
      url: src.url,
      file: src.filename,
      body: f.label + " · " + fmt(f.raw) + " " + f.sourceUnit,
    });
    return f.value;
  };
  if (p.intent === "unknown")
    return out(
      "Pertanyaan ini belum bisa dijawab dari sumber dan metrik yang tersedia. Pilih satu emiten, tahun fiskal, dan metrik, atau tanyakan isi paparan publik.",
    );
  const metric = metrics[p.metric],
    name = p.ticker + " FY" + p.year;
  if (p.intent === "peer") {
    for (const t of [p.ticker, p.peer])
      items.push([t, fmt(value(t, p.year, p.metric))]);
    return out(metric + " FY" + p.year + " dalam Rp miliar.");
  }
  if (p.intent === "ranking") {
    if (p.ranking_basis === "change") {
      const changes = [];
      for (const ticker of db.tickers) {
        if (!db.fact(ticker,p.year-1,p.metric) || !db.fact(ticker,p.year,p.metric)) continue;
        changes.push([ticker,value(ticker,p.year,p.metric)-value(ticker,p.year-1,p.metric)]);
      }
      changes.sort((a,b) => b[1]-a[1] || a[0].localeCompare(b[0]));
      items.push(...changes.map(([ticker,delta]) => [ticker,fmt(delta)]));
      return out(changes.length ? `Perubahan nominal ${metric.toLowerCase()} FY${p.year-1}–FY${p.year} (Rp miliar).` : "Data periode pembanding belum tersedia.");
    }
    const rows = db.tickers
      .map((t) => [t, value(t, p.year, p.metric)])
      .filter(([, n]) => n != null)
      .sort((a, b) => b[1] - a[1]);
    items.push(...rows.map(([t, n]) => [t, fmt(n)]));
    return out(
      "Peringkat " +
        metric.toLowerCase() +
        " FY" +
        p.year +
        " di antara emiten dengan angka tersedia (Rp miliar).",
    );
  }
  if (p.intent === "overview") {
    const n = value(p.ticker, p.year, p.metric);
    return out(
      n == null
        ? metric + " untuk " + name + " tidak tersedia."
        : metric + " " + name + " sebesar Rp " + fmt(n) + " miliar.",
    );
  }
  function addDocs() {
    const passages = retrieve(db, p, question);
    for (const [index, d] of passages.entries()) {
      notes.push(d.text);
      citations.push({
        title: "[" + (index + 1) + "] " + d.ticker + " · " + d.title + " · hlm. " + d.page,
        url: d.url,
        file: d.filename,
        page: d.page,
        body: d.source_note ?? "Ringkasan halaman PDF penerbit.",
      });
    }
    return passages.length;
  }
  if (p.intent === "document")
    return out(
      addDocs()
        ? "Paparan publik " + p.ticker + " memuat konteks berikut."
        : "Belum ada bagian PDF terindeks yang cocok untuk pertanyaan tentang " +
            p.ticker +
            " ini.",
    );
  const current = value(p.ticker, p.year, p.metric),
    prior = value(p.ticker, p.year - 1, p.metric);
  if (current == null || prior == null)
    return out(
      "Perbandingan ini memerlukan angka " +
        metric.toLowerCase() +
        " untuk FY" +
        (p.year - 1) +
        " dan FY" +
        p.year +
        ". Salah satunya belum tersedia.",
    );
  const d = current - prior;
  items.push(
    ["FY" + (p.year - 1), fmt(prior)],
    ["FY" + p.year, fmt(current)],
    ["Selisih (Rp miliar)", fmt(d)],
  );
  if (prior > 0)
    items.push(["Perubahan relatif", fmt((d / prior) * 100) + "%"]);
  if (p.intent === "investigate") {
    if (addDocs())
      notes.push(
        "Paparan memberi konteks dari manajemen. Besarnya kontribusi setiap faktor belum dapat dihitung dari dua angka tahunan ini.",
      );
    else
      notes.push(
        "Belum ada kutipan PDF relevan untuk menjelaskan perubahan. Penyebabnya belum dapat ditentukan.",
      );
  }
  return out(
    metric +
      " " +
      p.ticker +
      " " +
      (d > 0 ? "naik" : d < 0 ? "turun" : "tetap") +
      (d ? " sebesar Rp " + fmt(Math.abs(d)) + " miliar" : "") +
      " dari FY" +
      (p.year - 1) +
      " ke FY" +
      p.year +
      ".",
  );
}
