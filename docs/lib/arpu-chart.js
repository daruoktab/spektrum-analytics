import { citationLocation } from "./archive-links.js";

const intervals = {
  all: { start: "2025-06-30", end: "2026-06-30" },
  2025: { start: "2025-06-30", end: "2025-12-31" },
  2026: { start: "2026-01-01", end: "2026-06-30" },
};
const valueLabel = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 1 });

export async function readPublicArpu() {
  const response = await fetch(new URL("../data/arpu-telkomsel.json", import.meta.url));
  if (!response.ok) throw Error("Snapshot ARPU belum tersedia.");
  return response.json();
}

function observationRow({ date, value }, ceiling) {
  const row = document.createElement("li");
  const period = document.createElement("time");
  const quarter = Math.ceil(Number(date.slice(5, 7)) / 3);
  period.dateTime = date;
  period.title = "Periode berakhir " + date;
  period.textContent = "Q" + quarter + " " + date.slice(0, 4);
  const track = document.createElement("span");
  track.className = "arpu-track";
  track.setAttribute("aria-hidden", "true");
  const bar = document.createElement("span");
  bar.className = "arpu-fill";
  bar.style.width = (100 * value / ceiling) + "%";
  track.append(bar);
  const number = document.createElement("strong");
  number.textContent = valueLabel.format(value);
  row.append(period, track, number);
  return row;
}

export function initArpuChart({ canQueryLive, queryLive, localFiles, apiBase }) {
  const select = document.getElementById("arpu-period");
  const chart = document.getElementById("arpu-chart");
  const status = document.getElementById("arpu-status");
  const source = document.getElementById("arpu-source");
  const retry = document.getElementById("arpu-retry");
  let version = 0;

  async function update() {
    const request = ++version;
    const range = intervals[select.value];
    status.textContent = "Memuat seri kuartalan…";
    chart.replaceChildren();
    retry.hidden = true;
    source.hidden = true;
    try {
      let data, liveError;
      if (canQueryLive()) {
        try {
          data = await queryLive(range);
        } catch (error) {
          liveError = error.message;
        }
      }
      const live = Boolean(data);
      data ??= await readPublicArpu();
      if (request !== version) return;
      const points = data.observations
        .filter(({ date }) => date >= range.start && date <= range.end)
        .sort((a, b) => a.date.localeCompare(b.date));
      // Use a common zero baseline and scale for each range of this series.
      const ceiling = Math.max(50, ...points.map(({ value }) => Math.ceil(value / 10) * 10));
      chart.replaceChildren(...points.map(point => observationRow(point, ceiling)));
      status.textContent = points.length
        ? points.length + " kuartal · " + (live ? "Kueri SurrealDB" : "Snapshot publik")
        : "Tidak ada pengamatan dalam periode ini.";
      if (liveError) {
        status.textContent += " · Kueri langsung gagal. " + liveError;
        retry.hidden = false;
      }
      const link = data.source;
      const href = citationLocation(link, localFiles, apiBase);
      if (href) {
        const url = new URL(href);
        if (url.pathname.toLowerCase().endsWith(".pdf")) {
          source.textContent = "Buka paparan Telkom, hlm. " + link.page + " ↗";
        } else {
          source.textContent = "Paparan Telkom, hlm. " + link.page + " · informasi penerbit ↗";
        }
        source.href = url.href;
        source.hidden = false;
      }
    } catch (error) {
      if (request !== version) return;
      status.textContent = "Gagal memuat seri. " + error.message;
      retry.hidden = false;
    }
  }
  select.addEventListener("change", update);
  retry.addEventListener("click", update);
  update();
  return update;
}
