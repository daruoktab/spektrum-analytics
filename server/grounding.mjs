// Quantitative conclusions in mixed answers come exclusively from the workbook.
export function documentNote(text, hits, intent) {
  const ids = [...(text ?? "").matchAll(/\[(\d+)\]/g)].map(m => Number(m[1]));
  if (!ids.length || ids.some(n => n < 1 || n > hits.length))
    return "Ringkasan tidak memiliki referensi valid. Periksa kutipan PDF.";
  if (intent !== "investigate") return text;
  const commentary = text.replace(/\[\d+\]/g, "").replace(/\b(?:20\d{2}|[45]G)\b/g, "");
  if (/\d/.test(commentary))
    return "Perubahan pada tabel dihitung dari laporan konsolidasian. Paparan menggunakan label dan basis pengukuran tersendiri. Periksa kutipan " +
      [...new Set(ids)].map(id => "["+id+"]").join(", ") +
      " untuk konteks manajemen. Besarnya kontribusi setiap faktor belum terukur.";
  return "Konteks dari paparan manajemen: " + text;
}
