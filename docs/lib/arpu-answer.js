const questionWords = `
  arpu telkomsel telkom tlkm mobile seluler segmen bagaimana gimana berapa apa
  apakah tampilkan tunjukkan perlihatkan lihat cek nilai data angka riwayat naik
  kenaikan turun penurunan meningkat menurun tumbuh pertumbuhan per kuartal triwulan kuartalan pada
  di dari ke sampai hingga dan tahun periode untuk selama sepanjang antara yang
  dengan tentang mengenai menurut berdasarkan sesuai publik resmi asli aslinya kok karena jelaskan
  jelasin ringkas boleh bolehkah bisa minta tolong mohon bantu coba kasih tahu
  ingin mau saya aku penasaran dong sih ya yah nih deh aja saja dulu halo hai terima makasih
`;
const documentTerms = new Set([
  "paparan", "presentasi", "dokumen", "kutipan", "halaman", "hlm", "sumber", "sumbernya",
]);
const trendTerms = new Set(["tren", "trend", "trennya", "perkembangan", "perubahan", "berubah"]);
const causeTerms = new Set([
  "kenapa", "mengapa", "penyebab", "alasan", "faktor", "menyebabkan", "mendorong",
]);
const vocabulary = new Set([
  ...questionWords.trim().split(/\s+/), ...documentTerms, ...trendTerms, ...causeTerms,
]);
const yearPattern = /\b(?:19|20)\d{2}\b/g;
const quarterPattern = /\bq[ -]?(\d+)(?!\d)|\b(?:kuartal|triwulan)\s+(?:ke[ -]?)?(\d+|iv|iii|ii|i|pertama|kedua|ketiga|keempat)\b/g;
const quarterNumbers = {
  i: 1, ii: 2, iii: 3, iv: 4, pertama: 1, kedua: 2, ketiga: 3, keempat: 4,
};
const availability = "Halaman 10 Public Expose Live TLKM 2026 menampilkan ARPU segmen mobile Telkomsel dari Q2 2025 sampai Q2 2026.";
const causeAnswer = "Halaman 10 Public Expose Live TLKM 2026 menampilkan grafik ARPU segmen mobile Telkomsel. Untuk menjawab penyebab perubahannya, diperlukan penjelasan manajemen atau bukti pendukung.";

export function parseArpuRequest(question) {
  if (!/\barpu\b/i.test(question)) return null;
  const normalized = question.toLowerCase()
    .replace(/\bpublic expose(?: live)? tlkm 2026\b/g, "paparan telkomsel")
    .replace(/\b(?:halaman|hlm)\.?\s*10\b/g, "halaman");
  const words = normalized.match(/[a-z0-9]+/g);
  const causal = words.some((word) => causeTerms.has(word));
  if (words.some((word) => documentTerms.has(word))
      && !causal && !words.some((word) => trendTerms.has(word))) return null;
  const telkomsel = words.includes("telkomsel") ||
    ((words.includes("tlkm") || words.includes("telkom"))
      && (words.includes("mobile") || words.includes("seluler")));
  const years = [...new Set(normalized.match(yearPattern) ?? [])].sort();
  const withoutYears = normalized.replace(yearPattern, " ");
  const quarters = [...withoutYears.matchAll(quarterPattern)].map(([, q, ordinal]) => q || ordinal);
  const quarter = quarters.length === 1 ? quarterNumbers[quarters[0]] ?? Number(quarters[0]) : null;
  const remaining = withoutYears.replace(quarterPattern, " ").match(/[a-z0-9]+/g);
  let error = "";
  if (!telkomsel || remaining.some((word) => !vocabulary.has(word)) || normalized.includes("%")) {
    error = "scope";
  } else if (years.some((year) => year !== "2025" && year !== "2026")
      || (quarters.length && (years.length !== 1 || ![1, 2, 3, 4].includes(quarter)))
      || /\bper\s+tahun\b/.test(normalized)) {
    error = "period";
  }
  return { supported: !error, years, quarter, causal, error };
}

export function qualifyArpuFollowup(question, previous) {
  const match = /^(?:kalau|kalo)\s+(?:tahun\s+)?((?:19|20)\d{2})(?:\s+(?:ya|dong))?\s*[?.!]?$/i.exec(question.trim());
  const prior = match && parseArpuRequest(previous);
  if (!prior?.supported) return question;
  const intent = prior.causal ? "Kenapa" : "Bagaimana tren";
  return intent + " ARPU Telkomsel tahun " + match[1] + "?";
}

const amount = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export async function previewArpu(request, loadSeries) {
  if (!request.supported) {
    return {
      text: request.error === "period"
        ? "Periode yang diminta belum tersedia atau belum lengkap. " + availability
        : availability + " Coba “Bagaimana tren ARPU Telkomsel tahun 2025?”",
      items: [],
      citations: [],
    };
  }
  const { observations, source, unit } = await loadSeries();
  const quarterNumber = (date) => Math.ceil(Number(date.slice(5, 7)) / 3);
  const points = observations.filter(({ date }) =>
    (!request.years.length || request.years.includes(date.slice(0, 4)))
    && (!request.quarter || request.quarter === quarterNumber(date)),
  );
  const sourceUrl = new URL(source.url);
  if (/\.pdf$/i.test(sourceUrl.pathname)) sourceUrl.hash = "page=" + source.page;
  const citations = [{
    title: "[1] " + source.title + " · hlm. " + source.page,
    body: "Grafik ARPU segmen mobile, " + unit + ".",
    file: source.file, page: source.page, url: sourceUrl.href,
  }];
  if (!points.length) {
    return {
      text: "Kuartal yang diminta belum memiliki observasi. " + availability,
      items: [], citations,
    };
  }
  if (request.causal) return { text: causeAnswer, items: [], citations };
  const quarter = (date) => "Q" + quarterNumber(date) + " " + date.slice(0, 4);
  const first = points[0], last = points.at(-1);
  const delta = Math.round(10 * (last.value - first.value)) / 10;
  const change = delta === 0 ? "tetap" :
    (delta > 0 ? "naik " : "turun ") + amount.format(Math.abs(delta)) + " " + unit;
  return {
    text: points.length > 1
      ? "ARPU segmen mobile Telkomsel " + change + " dari " + quarter(first.date) + " ke " + quarter(last.date) + "."
      : "ARPU segmen mobile Telkomsel pada " + quarter(first.date) + ".",
    items: points.map(({date, value}) => [quarter(date), amount.format(value) + " " + unit]),
    citations,
  };
}
