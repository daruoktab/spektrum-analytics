# Sumber data Spektrum

Repositori Spektrum menyertakan data korpus referensi berupa fakta keuangan, kutipan pendek, dan ekstrak dengan rujukan ke sumber penerbit. Berkas ini dipakai untuk membangun dan menguji indeks referensi. Koleksi pada ruang chat diisi dari berkas yang diunggah ke percakapan. Berkas lokal untuk membangun ulang indeks disimpan di `data/raw/` dan diabaikan Git.

| Data publik | Isi |
| --- | --- |
| [Manifest workbook](../docs/data/sources.json) | Ticker, nama berkas, tautan unduh BEI, dan SHA-256 untuk lima workbook tahunan FY2025. |
| [Fakta keuangan](../docs/data/financials.json) | Angka FY2024 dan FY2025 dalam miliar rupiah beserta nilai asli, satuan, sheet, dan sel. |
| [Manifest paparan](../docs/data/passages.json) dan [kutipan publik](../docs/data/public-excerpts.json) | Berkas PDF, halaman fisik, tahun publikasi, tahun yang dibahas, dan kutipan yang dipakai pada situs publik. |
| [Seri ARPU](../docs/data/arpu-telkomsel.json) | Lima nilai kuartalan dari halaman 10 Public Expose Live TLKM 2026. |
| [Katalog Arsip Telkom](../docs/data/telkom-library.json) | Dokumen penerbit, ekstrak sumber publik, dan dokumen olahan Spektrum. |

Untuk membangun ulang fakta publik, simpan lima workbook di `data/raw/idx/` dengan nama `filename` dari manifest workbook. Jalankan `./scripts/import-idx.ps1` dengan PowerShell 7 dari direktori proyek.

Untuk membangun indeks teks PDF dari salinan lengkap, letakkan lima PDF dari manifest paparan di `data/raw/idx/`. Simpan salinan dokumen penerbit tambahan dari Arsip Telkom di `data/raw/telkom/` sesuai properti `file` pada katalog. Gunakan nama pada manifest agar tautan `/evidence/` dapat membuka berkas sumber. [Pembangunan ulang indeks](../backend/VM.md#membangun-ulang-paket-dan-indeks)
