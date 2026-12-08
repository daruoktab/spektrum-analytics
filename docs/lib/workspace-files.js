export function fileCategory(name) {
  const ext = name.split(".").pop().toLowerCase();
  if (["csv", "tsv", "xlsx"].includes(ext)) return "Tabel";
  if (["ppt", "pptx"].includes(ext)) return "Presentasi";
  if (["png", "jpg", "jpeg"].includes(ext)) return "Gambar";
  return "Dokumen";
}

const componentLabels = [
  ["sheets", "lembar"], ["pages", "halaman"], ["slides", "slide"],
  ["tables", "tabel"], ["charts", "grafik"], ["images", "gambar"],
];
const componentList = new Intl.ListFormat("id");

export function describeComponents(...inventories) {
  const parts = [];
  for (const [key, label] of componentLabels) {
    let count = 0;
    for (const inventory of inventories) {
      const amount = inventory?.[key];
      if (Number.isInteger(amount) && amount > 0) count += amount;
    }
    if (count) parts.push(count + " " + label);
  }
  return componentList.format(parts);
}

export function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
