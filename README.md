# Spektrum

**Demo utama memakai FastAPI dan SurrealDB embedded.** Decisions API memilih operasi, Hydrogen mengisi parameter dan menyusun penjelasan dari kutipan. Agen mengambil angka dan jejak sel lewat SurrealQL serta mencari halaman dengan graph, BM25 dan indeks vektor. Untuk menjalankan dari checkout publik, pasang dependensi di venv dan jalankan `python -m backend.build --public` lalu `python -m backend.serve`. Paket VM memuat snapshot lengkap. [Panduan instalasi dan presentasi](backend/VM.md)

## Menjalankan demo

Sesudah membuat `.venv` dan memasang lockfile dengan uv, jalankan `npm start` untuk membuka FastAPI di `http://127.0.0.1:4173`. Jika snapshot belum tersedia, launcher menyusunnya dari fakta dan kutipan publik di repo. Jalankan `python -m backend.serve` untuk port 8080. Tambahkan kunci model ke `.env` untuk mode AI. Tanpa kunci, UI mengirim rencana berbasis aturan dan FastAPI tetap menjalankan kueri pada SurrealDB.

Demo berpusat pada Telkom Indonesia. Dari **Arsip Telkom**, pilih dokumen untuk memulai satu percakapan, lalu cocokkan angka audit, paparan manajemen, dan keputusan RUPST. Empat emiten lain tersedia di Analitik sebagai pembanding. GitHub Pages menyajikan pratinjau dan unduhan. Untuk percakapan dengan lampiran, hubungkan FastAPI melalui HTTPS. [Paket uji lintas format](docs/data/telkom-kit.zip) · [Katalog sumber](docs/data/telkom-library.json) · [Panduan VM](backend/VM.md) · [Skenario presentasi](INTERVIEW.md)

Implementasi Node/SQLite dan Worker/D1 tersedia sebagai jalur alternatif. Jalankan `node server.mjs` untuk server Node dan `node scripts/evaluate-evidence.mjs` untuk pengujian indeks SQLite pembanding.

## Alur presentasi

Bagian **Analitik** menampilkan seri ARPU segmen mobile Telkomsel untuk lima kuartal, Q2 2025 hingga Q2 2026. Di backend, SurrealDB menyimpan tanggal akhir kuartal bertipe `datetime`, lalu memfilter observasi dengan indeks unik seri dan tanggal. Pratinjau Pages memakai snapshot angka yang sama. [Data dan sumber](docs/data/arpu-telkomsel.json) · [Panduan demo](INTERVIEW.md#skenario-live)

| Pertanyaan | Yang bisa ditunjukkan |
| --- | --- |
| Bagaimana perubahan pendapatan TLKM? | FY2024 Rp149.967 miliar ke FY2025 Rp146.742 miliar, turun Rp3.225 miliar. Klik sumber untuk melihat sheet 3312000, sel C6 dan B6. |
| Kalau MTEL? | Konteks perbandingan bertahan. Pendapatan MTEL naik Rp226,297 miliar. Excel MTEL memakai satuan juta rupiah dan sheet 3311000. |
| Urutkan emiten berdasarkan total aset | Lima angka berasal dari lima workbook. Normalisasi satuan dilakukan saat impor. |
| Mengapa pendapatan EXCL berubah? | Bandingkan angka laporan konsolidasian dengan penjelasan pada paparan XLSMART halaman 10. Label dan basis pengukuran pada paparan dipertahankan. |
| Menurut dokumen, apa strategi energi MTEL? | Laporan paparan publik 2026 halaman 3 membahas layanan daya dan tenaga surya. |
| Berapa pendapatan bulanan TLKM? | Cakupan angka adalah tahun fiskal 2024 dan 2025. Pertanyaan bulanan membutuhkan sumber tambahan. |

## Data dan batas interpretasi

- **Excel** — lima laporan tahunan FY2025 dari BEI berisi kolom tahun berjalan dan pembanding FY2024. Tujuh pos untuk tiap emiten dan tahun menghasilkan 70 fakta. Laba tahun berjalan mencakup bagian kepentingan nonpengendali. Aset dan liabilitas adalah posisi pada akhir periode. Nilai negatif tetap dipertahankan.
- **Satuan** — TLKM menyajikan nilai dalam miliar rupiah. ISAT, EXCL, MTEL, dan TBIG menyajikan dalam juta rupiah. Angka jawaban memakai miliar rupiah. Bukti menyimpan nilai dan satuan asli.
- **PDF** — 68 potongan dari 54 halaman fisik pada lima paparan, dengan kutipan pendek untuk Pages. Pencarian memilih bagian relevan menurut emiten, kata kunci, dan tahun. Pertanyaan investigasi hanya memakai konteks PDF yang menyangkut tahun analisis. Misalnya, paparan ISAT tahun 2023 membahas hasil 2022. Angka tahunan saja tidak menunjukkan besarnya kontribusi merger atau kebijakan tertentu.
- **Lingkup** — importer BEI membaca metadata dan pos konsolidasian untuk lima workbook. Dua tahun fiskal mendukung perbandingan tahunan. Untuk file unggahan, agen membaca sheet dan header saat percakapan berlangsung. Pertanyaan agregasi memakai baris tabel, sedangkan pencarian teks memakai potongan dengan salinan header. [Algoritma Excel, contoh, dan batas format](backend/TABULAR.md)
- **Perbandingan** — peringkat memakai metrik yang sama untuk tiap emiten. Kelompok usaha dapat berkaitan dan emiten menara memiliki model bisnis berbeda dari operator seluler. Aplikasi tidak menjumlahkan nilai kelimanya sebagai total industri.

## Komponen

| Lokasi | Fungsi |
| --- | --- |
| `scripts/import-idx.ps1` | Membaca metadata mata uang, pembulatan, tahun dan sheet; mencari label pos dan koordinat sel. |
| `docs/data/` | Fakta Excel, ringkasan halaman PDF, serta manifest sumber BEI dengan nama berkas, URL dan SHA-256. |
| `docs/lib/planner.js` dan `server/model.mjs` | Dua cara memetakan pertanyaan ke operasi, metrik, emiten, dan tahun. |
| `docs/lib/analysis.js` | Perhitungan, peringkat, perbandingan dua emiten, dan pengumpulan bukti. |
| `docs/lib/retrieval.js` | Pemilihan bukti dokumen dan pembatasan periode. |
| `docs/index.html` dan `docs/chat.js` | Beranda presentasi, analitik interaktif, percakapan, lampiran dan sitasi. |
| `server.mjs` | Server lokal, koneksi model serta akses berkas sumber berdasarkan daftar yang diperbolehkan. |

Pendekatan ini membawa pola pemisahan analisis tabel, bukti dokumen, dan percakapan ke implementasi mandiri. Indeks 70 fakta cukup kecil untuk dimuat di browser. Pratinjau browser mencari kutipan pendek. Pada FastAPI, SurrealDB menelusuri graf dan menggabungkan hasil pencarian teks dan vektor. Pertanyaan bebas di luar cakupan bisa memerlukan klarifikasi atau model yang lebih baik.

## Reproduksi dan pengujian

Simpan kelima workbook dengan nama dari `docs/data/sources.json` ke `data/raw/idx/`. Direktori sudah terisi di workspace lokal. Jalankan dari PowerShell 7:

```powershell
./scripts/import-idx.ps1
node --test
```

Snapshot dan sitasi disertakan di repo. Salinan dokumen lengkap berada di direktori lokal yang diabaikan Git. Sumber Excel dapat diakses melalui [laporan keuangan BEI](https://www.idx.co.id/id/perusahaan-tercatat/laporan-keuangan-dan-tahunan). Tautan penerbit untuk PDF berada pada setiap entri `passages.json`; apabila tautan hanya menuju berita atau indeks terkait, panel sumber memberi keterangan tersebut. Saat presentasi lokal, berkas yang tersedia bisa dibuka langsung hingga halaman PDF.

## GitHub Pages

Pilih **Settings → Pages → Source → GitHub Actions**, lalu jalankan workflow manual **Publish Spektrum**. Workflow menguji kode dan mengunggah `docs/`. Seluruh URL aset memakai path relatif agar demo berjalan di bawah nama repo. Mode model API membutuhkan server lokal atau backend terpisah.

Beranda chat menerima lampiran melalui FastAPI. Unggah PDF, presentasi, Word, spreadsheet atau teks, lalu pilih sumber yang disertakan. Mode Google menggunakan transkripsi visual dan Gemini Embedding 2. [Panduan unggahan dan contoh pertanyaan](INTERVIEW.md#demo-unggahan-dan-rag)
