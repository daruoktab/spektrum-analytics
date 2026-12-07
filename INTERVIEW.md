# Spektrum saat interview

## Masalah yang diselesaikan

Seorang analis melihat pendapatan EXCL naik. Ia ingin memeriksa sel pada laporan audit, membandingkannya dengan angka di paparan manajemen, lalu bertanya apakah kedua sumber memakai definisi yang sama. Jawaban yang hanya menyebut persentase menyembunyikan pekerjaan terpenting: memilih laporan konsolidasian, membaca tahun pembanding, dan menyamakan satuan.

Pengalaman JDS memberi tiga titik pembahasan yang bisa kamu demonstrasikan. Proyek JDS mempunyai jalur bukti Excel, pencarian dokumen, serta pengujian untuk pemilihan sheet dan header bertingkat. Di Spektrum, profil input sengaja dibatasi pada lima workbook BEI. Tunjukkan sheet 3312000 pada TLKM dan 3311000 pada MTEL. Sebutkan pengalaman dan tanggung jawab pribadimu sendiri ketika menjelaskan JDS; artefak pengujian tidak membuktikan siapa yang mengimplementasikan setiap bagian.

## Arsitektur publik

```mermaid
flowchart LR
  X[Workbook BEI] --> I[Metadata satuan dan tahun]
  I --> F[(Tabel facts)]
  P[Paparan PDF] --> E[Teks native atau OCR]
  E --> C[(Indeks halaman FTS5)]
  U[Pertanyaan dan konteks] --> M[Gemini memilih rencana]
  M --> V[Validasi metrik, emiten, tahun dan operasi]
  V --> S[SQL dengan parameter]
  V --> R[Pencarian BM25]
  S --> F
  R --> C
  F --> A[Hitung nilai dan selisih]
  C --> G[Gemini menyusun konteks dari halaman]
  A --> H[Jawaban, bukti dan jejak SQL]
  G --> H
```

Untuk membaca implementasinya secara berurutan, mulai di [perencana model](server/model.mjs), lanjut ke [eksekusi kueri dan pencarian PDF](server/live-query.mjs), lalu [perhitungan dan rujukan sel](docs/lib/analysis.js) serta [pemeriksaan sintesis](server/grounding.mjs). Jalur Pages tanpa Worker memuat kutipan pendek yang berasal dari dokumen fisik; hasilnya dilabeli sebagai pratinjau. Ketiadaan API key tidak mengubah kutipan menjadi hasil generasi.

GitHub Pages memuat HTML, JavaScript, angka turunan dan rujukan publik. Tanpa kode interview, pengunjung menggunakan pratinjau lokal. Setelah presenter memasukkan kode, browser mengirim pertanyaan, konteks dan kode ke Worker HTTPS. Secret Gemini berada di binding Worker. Kode interview memberi akses demo dan bisa dicabut setelah presentasi. Ia tidak memberikan akses langsung ke Gemini.

1. **Ingest Excel.** Importer membaca mata uang, pembulatan, sheet dan label, menormalisasi nilai menjadi Rp miliar, dan mempertahankan nilai mentah serta sel asal. Dua tahun dan tujuh metrik per emiten menghasilkan 70 fakta.
2. **Ingest PDF.** Poppler mengekstrak teks per halaman fisik. Setiap bagian memuat maksimal 165 kata, dengan tumpang tindih hingga 25 kata. Indeks mencatat halaman yang tidak menghasilkan cukup teks. Insight yang ditulis tangan untuk pratinjau tidak menjadi konteks generasi live.
3. **Rencana.** Gemini menerima pertanyaan dan lingkup aktif, lalu memilih operasi, emiten, tahun dan metrik dari katalog. Server memeriksa hasilnya. Ini alur alat yang dibatasi, bukan agen yang bebas membangun dan menjalankan program.
4. **SQL.** Server memilih pola SELECT dan mengikat parameter. Peringkat membaca semua emiten untuk satu tahun dan metrik; perbandingan membaca satu emiten untuk dua tahun. Perhitungan selisih, normalisasi tampilan dan rujukan sel dijalankan program. Panel jejak menampilkan SQL aktual, parameter, serta keputusan model.
5. **Retrieval dan generasi.** Pertanyaan dokumen atau investigasi memicu SQLite FTS5/BM25 pada D1. Filter emiten diterapkan sebelum hasil dikirim ke Gemini. Model menerima potongan PDF beserta halaman dan menyusun jawaban dengan nomor sumber. Nomor sitasi diperiksa terhadap daftar hasil. Tautan penerbit untuk beberapa dokumen menuju berita terkait, sehingga nama berkas dan halaman tetap disertakan untuk audit.
6. **Riwayat.** Browser menyimpan konteks dalam memori tab. Pergantian emiten dapat mempertahankan metrik atau jenis analisis. Tidak ada memori lintas sesi.

## Skenario live

Tanyakan “Bagaimana perubahan pendapatan EXCL?” Tunjukkan dua sel Excel, nilai mentah jutaan rupiah dan hasil konversinya. FY2025 sebesar 42.445,960 miliar dan FY2024 sebesar 34.391,597 miliar menghasilkan kenaikan 8.054,363 miliar. Buka jejak SQL.

Lanjutkan “Menurut paparan EXCL, berapa pendapatan bruto dan EBITDA yang dinormalisasi?” Periksa apakah halaman 10 muncul. Paparan menyebut pendapatan bruto 42.485 miliar. Perbedaan dengan angka laporan konsolidasian adalah alasan untuk memeriksa definisi. Hindari menyatakan penyebab selisih tanpa catatan rekonsiliasi. Jika model memilih operasi yang salah, tunjukkan kesalahan di panel rencana.

Untuk menguji PDF pindai, tanyakan strategi energi MTEL. Ekstraksi teks biasa kehilangan empat halaman dokumen itu. Profil Windows merender halaman yang minim teks pada 160 DPI dan menjalankan Windows OCR. Halaman 3 memuat PaaS dan solar panel. Buka bukti berlabel OCR dan bandingkan kutipan dengan PDF asli. OCR dapat salah membaca aksara dan urutan kolom; angka keuangan tetap diambil dari sel Excel.

## Pertanyaan teknis yang perlu dikuasai

**Catatan satu uji Gemini aktual.** Pada 7 Desember 2026, satu pertanyaan investigasi EXCL dijalankan menggunakan `gemini-4-hydrogen`. Dua panggilan berurutan (perencanaan dan sintesis) beserta SQL dan retrieval lokal selesai dalam 19,47 detik. Model memilih investigasi, EXCL, FY2025, dan pendapatan. SQL menemukan kenaikan Rp8.054,363 miliar (+23,42%). Hasil retrieval mencakup halaman 10, 2, 11, dan 7. Sintesis juga menghitung selisih pendapatan bruto Rp8.083 miliar dari slide; angka bruto tidak langsung sebanding dengan baris konsolidasian. Setelah pengamatan itu, aplikasi membatasi sintesis investigasi ke konteks kualitatif dan menahan narasi numerik yang berpotensi mencampur dua basis. Pemeriksaan pascaperubahan diuji dengan kasus regresi lokal. Satu run ini tidak mengukur akurasi umum, tarif aktual, atau latensi p95. Tidak ada pengulangan berbayar untuk mengoptimalkan angka benchmark.

| Pertanyaan interviewer | Jawaban yang bisa dipertahankan |
| --- | --- |
| Apakah model murah bisa menulis SQL dengan benar? | Sistem ini tidak mengandalkan kemampuan menulis SQL bebas. Yang perlu diukur pada model aktual adalah pemilihan operasi, emiten, tahun dan metrik. Validasi schema menolak ticker fiktif tetapi tidak mendeteksi ticker yang sah namun salah. |
| Mengapa lexical retrieval? | Nama produk, kode emiten dan label metrik merupakan jangkar yang baik untuk korpus kecil. Sinonim Indonesia–Inggris membantu beberapa pertanyaan. Uji paraphrase dan Recall@k per halaman akan menunjukkan apakah embeddings atau reranker memperbaiki hasil. |
| Apakah kutipan membuktikan jawaban? | Pemeriksaan ID hanya membuktikan bahwa halaman diambil. Nilai, periode, negasi dan hubungan sebab-akibat masih harus diperiksa pada teks. Paparan tahun 2023 tidak otomatis menjelaskan perubahan FY2025. |
| Apa bedanya kalkulasi dan interpretasi? | Program menghitung perubahan dua angka; PDF memberikan konteks manajemen. Mengatribusikan besarnya dampak merger memerlukan data rekonsiliasi tambahan. |
| Apa yang diuji? | Pisahkan akurasi ekstraksi dan satuan, rencana model, relevansi halaman, keterdukungan klaim, dan hasil end-to-end. Bandingkan model pada set pertanyaan yang sama, catat latensi, kegagalan, dan model ID. Jangan sebut angka akurasi API dari tes dengan provider simulasi. |
| Bagaimana menghadapi biaya? | Gunakan Workers Free, D1 Free, dan proyek Gemini Free Tier dengan model yang tersedia. Batasi live demo dengan kode sementara, rotasi setelah interview. Jika kuota habis, tampilkan kesalahan dan pertahankan pratinjau statis. |

## Menyiapkan Worker untuk GitHub Pages

Gunakan akun Workers Free dan database D1 khusus Spektrum. Dari root, jalankan importer Excel bila sumber berubah, lalu `node scripts/index-documents.mjs --windows-ocr` dan `node scripts/export-d1.mjs`. File SQL mengganti tabel facts dan pages; hanya jalankan terhadap database demo khusus ini.

Di direktori worker, gunakan Wrangler untuk login, lalu `wrangler d1 create spektrum`. Salin database ID ke wrangler.toml. Isi PAGES_ORIGIN dengan origin github.io tanpa path repo. Isi MODEL_ID dengan model yang tersedia pada free tier proyek Gemini milikmu. Jalankan `wrangler d1 execute spektrum --remote --file ../data/index/demo.sql`. Set secret dengan `wrangler secret put GEMINI_API_KEY` dan `wrangler secret put INTERVIEW_CODE`. Gunakan kode interview acak yang berbeda dari API key. Jalankan `wrangler deploy` lalu salin URL HTTPS Worker ke endpoint dalam docs/live-config.json. Workflow Pages hanya menerbitkan docs. Jangan mengisi file konfigurasi publik itu dengan kredensial.

Workers dan Gemini memiliki kuota terpisah. Konfigurasi ini tidak memerlukan Cloud Run, VM, atau laptop yang selalu hidup. Kode demo bisa diketahui penerimanya dan origin bukan autentikasi. Untuk demo anonim di internet, tambahkan kontrol penyalahgunaan sebelum membuka akses.

[Harga Workers dan D1](https://developers.cloudflare.com/workers/platform/pricing/) · [Secret Worker](https://developers.cloudflare.com/workers/configuration/secrets/) · [Gemini billing](https://ai.google.dev/gemini-api/docs/billing) · [Endpoint Gemini](https://aistudio.google.com/docs/openai)
