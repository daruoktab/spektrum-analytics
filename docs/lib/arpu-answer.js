const vocabulary = new Set(
  ("arpu telkomsel tlkm mobile seluler segmen bagaimana berapa tampilkan " +
    "tunjukkan tren trend perkembangan perubahan nilai data riwayat per kuartal " +
    "triwulan kuartalan pada di dari ke sampai hingga dan tahun periode untuk 2025 2026")
    .split(" "),
);

export function parseArpuRequest(question) {
  if (!/\barpu\b/i.test(question)) return null;
  const requestsDocument = /\b(paparan|dokumen|kutipan|halaman|sumber)\b/i.test(question);
  if (requestsDocument && !/\b(tren|trend|perkembangan)\b/i.test(question)) return null;
  const words = question.toLowerCase().split(/[\s?,.!–—-]+/u).filter(Boolean);
  const telkomsel = words.includes("telkomsel") ||
    (words.includes("tlkm") && (words.includes("mobile") || words.includes("seluler")));
  const years = [...new Set(words.filter((w) => w === "2025" || w === "2026"))];
  return { supported: telkomsel && words.every((w) => vocabulary.has(w)), years };
}

export function qualifyArpuFollowup(question, previous) {
  const match = /^kalau\s+(?:tahun\s+)?(202[56])\s*\??$/i.exec(question.trim());
  return match && parseArpuRequest(previous)?.supported
    ? "Bagaimana tren ARPU Telkomsel tahun " + match[1] + "?"
    : question;
}

const amount = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export async function previewArpu(request, loadSeries) {
  if (!request.supported) {
    return {
      text: "Seri yang tersedia adalah ARPU segmen mobile Telkomsel per kuartal, dari Q2 2025 sampai Q2 2026. Contoh pertanyaan: “Bagaimana tren ARPU Telkomsel tahun 2025?”",
      citations: [],
    };
  }
  const { observations, source, unit } = await loadSeries();
  const points = observations.filter(({date}) =>
    !request.years.length || request.years.includes(date.slice(0, 4)),
  );
  if (!points.length) {
    return { text: "Periode yang dipilih belum memiliki observasi ARPU Telkomsel.", citations: [] };
  }
  const quarter = (date) => "Q" + Math.ceil(Number(date.slice(5, 7)) / 3) + " " + date.slice(0, 4);
  const first = points[0], last = points.at(-1);
  const delta = last.value - first.value;
  const change = delta === 0 ? "tetap" :
    (delta > 0 ? "naik " : "turun ") + amount.format(Math.abs(delta)) + " " + unit;
  const sourceUrl = new URL(source.url);
  if (/\.pdf$/i.test(sourceUrl.pathname)) sourceUrl.hash = "page=" + source.page;
  return {
    text: points.length > 1
      ? "ARPU segmen mobile Telkomsel " + change + " dari " + quarter(first.date) + " ke " + quarter(last.date) + "."
      : "ARPU segmen mobile Telkomsel pada " + quarter(first.date) + ".",
    items: points.map(({date, value}) => [quarter(date), amount.format(value) + " " + unit]),
    citations: [{
      title: "[1] " + source.title + " · hlm. " + source.page,
      body: "Grafik ARPU segmen mobile, " + unit + ".",
      file: source.file, page: source.page, url: sourceUrl.href,
    }],
  };
}
