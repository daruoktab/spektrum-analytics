# Spektrum

**Backend Python untuk presentasi dan VM:** gunakan [panduan VM](backend/VM.md). Paket siap pindah dapat dibuat dengan `python -m backend.bundle` setelah membangun database. UI yang sama bisa disajikan langsung oleh FastAPI atau dipisah ke GitHub Pages. Jalur Python memakai Google Gen AI SDK untuk routing serta sintesis; satu operasi numerik menghabiskan satu panggilan model. Backend Node dan Worker di bawah tetap tersedia sebagai jalur alternatif.

Pratinjau publik menelusuri 68 kutipan pendek hasil ekstraksi/OCR dari lima PDF. Kutipan dibangun dengan `node scripts/export-preview.mjs` setelah membangun indeks lokal. Jalur SQLite dan Worker menggunakan teks potongan yang lebih panjang. Pratinjau tidak menjalankan model generatif.

Untuk demo lokal dengan sumber asli, jalankan `node scripts/index-documents.mjs --windows-ocr`, `node scripts/export-d1.mjs`, lalu `node server.mjs` (Node 22.13+). Mode tanpa key mengeksekusi SQLite dan mengembalikan kutipan PDF. Jalankan `node scripts/evaluate-evidence.mjs` untuk memeriksa tujuh kasus pada indeks tersebut. Selama indeks belum tersedia, UI menggunakan snapshot untuk pratinjau.

Untuk mengaktifkan Gemini lokal, isi `GEMINI_API_KEY` di `.env`. Daftar nama model dengan `node --env-file=.env scripts/list-gemini-models.mjs`, pilih model teks yang tersedia untuk tier proyek, isi `MODEL_ID`, lalu jalankan `node --env-file=.env server.mjs`. Key tetap di server; nama model aman ditampilkan saat presentasi.

[Panduan interview dan arsitektur live](INTERVIEW.md) membahas deployment GitHub Pages + Cloudflare Workers Free + D1, pemisahan kunci Gemini, pengindeksan PDF asli dan pembuktian jawaban. Pada arsitektur live, jalur numerik mengeksekusi SQL dan jalur dokumen memanggil Gemini dengan potongan halaman hasil retrieval. Setelah konfigurasi akun selesai, jalankan `node scripts/evaluate-live.mjs` untuk mengukur lima kasus pada model yang benar-benar dipakai. Snapshot di Pages bisa dibuka tanpa koneksi ke Worker.

Chatbot analitik untuk membaca laporan keuangan dan paparan publik lima emiten telekomunikasi Indonesia. Angka pendapatan, laba, aset, liabilitas, serta ekuitas dapat dilacak ke workbook, sheet, dan sel. Penjelasan manajemen memiliki rujukan ke halaman PDF dan tahun publikasinya.

## Menjalankan demo

Jalankan `node server.mjs` dari root proyek dengan Node.js 22 atau lebih baru, kemudian buka **http://127.0.0.1:4173**. Demo publik menggunakan aturan bahasa Indonesia dan snapshot data sehingga dapat berjalan di GitHub Pages tanpa instalasi atau kredensial. Server lokal juga menyajikan berkas Excel dan PDF asli bila tersedia di `data/raw/idx/`.

Model menerima pertanyaan, lingkup percakapan, dan katalog operasi. Server memvalidasi rencana sebelum mencari bukti. Kunci hanya dibaca di sisi server.

## Alur presentasi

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
- **PDF** — delapan ringkasan halaman terkurasi dari lima paparan. Pencarian memilih bagian relevan menurut emiten, kata kunci, dan tahun. Pertanyaan investigasi hanya memakai konteks PDF yang menyangkut tahun analisis. Misalnya, paparan ISAT tahun 2023 membahas hasil 2022. Angka tahunan saja tidak menunjukkan besarnya kontribusi merger atau kebijakan tertentu.
- **Lingkup** — program menangani profil Excel BEI yang digunakan kelima laporan ini. Pembaca mengambil metadata dan pos konsolidasian pada sheet yang sesuai. Penambahan format spreadsheet lain atau pengindeksan PDF baru memerlukan perluasan profil atau korpus. Dua observasi tahunan mendukung perbandingan antarperiode, bukan analisis musiman.
- **Perbandingan** — peringkat memakai metrik yang sama untuk tiap emiten. Kelompok usaha dapat berkaitan dan emiten menara memiliki model bisnis berbeda dari operator seluler. Aplikasi tidak menjumlahkan nilai kelimanya sebagai total industri.

## Komponen

| Lokasi | Fungsi |
| --- | --- |
| `scripts/import-idx.ps1` | Membaca metadata mata uang, pembulatan, tahun dan sheet; mencari label pos dan koordinat sel. |
| `docs/data/` | Fakta Excel, ringkasan halaman PDF, serta manifest sumber BEI dengan nama berkas, URL dan SHA-256. |
| `docs/lib/planner.js` dan `server/model.mjs` | Dua cara memetakan pertanyaan ke operasi, metrik, emiten, dan tahun. |
| `docs/lib/analysis.js` | Perhitungan, peringkat, perbandingan dua emiten, dan pengumpulan bukti. |
| `docs/lib/retrieval.js` | Pemilihan bukti dokumen dan pembatasan periode. |
| `docs/app.js` | Antarmuka, konteks pertanyaan lanjutan dan tautan bukti. |
| `server.mjs` | Server lokal, koneksi model serta akses berkas sumber berdasarkan daftar yang diperbolehkan. |

Pendekatan ini membawa pola pemisahan analisis tabel, bukti dokumen, dan percakapan ke implementasi mandiri. Indeks 70 fakta cukup kecil untuk dimuat di browser. Pencarian dokumen bersifat leksikal dan beroperasi pada ringkasan terkurasi. Pertanyaan bebas di luar cakupan bisa memerlukan klarifikasi atau model yang lebih baik.

## Reproduksi dan pengujian

Simpan kelima workbook dengan nama dari `docs/data/sources.json` ke `data/raw/idx/`. Direktori sudah terisi di workspace lokal. Jalankan dari PowerShell 7:

```powershell
./scripts/import-idx.ps1
node --test
```

Snapshot dan sitasi disertakan di repo. Salinan dokumen lengkap berada di direktori lokal yang diabaikan Git. Sumber Excel dapat diakses melalui [laporan keuangan BEI](https://www.idx.co.id/id/perusahaan-tercatat/laporan-keuangan-dan-tahunan). Tautan penerbit untuk PDF berada pada setiap entri `passages.json`; apabila tautan hanya menuju berita atau indeks terkait, panel sumber memberi keterangan tersebut. Saat presentasi lokal, berkas yang tersedia bisa dibuka langsung hingga halaman PDF.

## GitHub Pages

Pilih **Settings → Pages → Source → GitHub Actions**, lalu jalankan workflow manual **Publish Spektrum**. Workflow menguji kode dan mengunggah `docs/`. Seluruh URL aset memakai path relatif agar demo berjalan di bawah nama repo. Mode model API membutuhkan server lokal atau backend terpisah.
