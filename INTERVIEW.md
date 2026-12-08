# Spektrum saat interview

## Masalah yang diselesaikan

Seorang analis Telkom ingin mencocokkan pendapatan konsolidasian FY2025 pada workbook audit dengan angka pada rilis RUPST. Workbook menunjukkan Rp146.742 miliar. Rilis membulatkannya menjadi Rp146,74 triliun. Pilih tiga dokumen bawaan di **Arsip Telkom**, lalu klik **Mulai chat dengan pilihan**. Uji “Maksimum kolom Pendapatan miliar Rp” pada ikhtisar delapan tahun. Lanjutkan dengan “Berapa dividen yang disetujui RUPST dan kapan batas pembayarannya?” untuk beralih dari bukti tabel ke bukti naratif.

Untuk menguji penelusuran silang, pilih CSV operasional dan slide ARPU. Pada Q2 2025, halaman 11 presentasi FY2025 melaporkan 41,2 ribu rupiah, sedangkan halaman 43 dan halaman 10 Public Expose 2026 menampilkan 41,3 ribu rupiah. Minta aplikasi menunjukkan nilai pada masing-masing dokumen berikut lokasinya. Sumber yang diperiksa belum menjelaskan penyebab selisih. [Ekstrak 12 kuartal](docs/data/telkom-publik/telkomsel-operasional.csv) · [Presentasi penerbit, hlm. 11](https://www.telkom.co.id/minio/show/data/lampiran/1780929942193_original_TLKM-FY25-Corporate-Presentation.pdf#page=11)

Pengalaman JDS memberi tiga titik pembahasan yang bisa kamu demonstrasikan. Proyek JDS mempunyai jalur bukti Excel, pencarian dokumen, serta pengujian untuk pemilihan sheet dan header bertingkat. Di Spektrum, profil input sengaja dibatasi pada lima workbook BEI. Tunjukkan sheet 3312000 pada TLKM dan 3311000 pada MTEL. Sebutkan pengalaman dan tanggung jawab pribadimu sendiri ketika menjelaskan JDS; artefak pengujian tidak membuktikan siapa yang mengimplementasikan setiap bagian.

## Arsitektur yang dipresentasikan

Buka **Arsitektur** di beranda. Telusuri percabangan investigasi TLKM sampai kedua jalur bertemu di kartu jawaban. Garis hijau membawa angka dari dua sel audit. Garis biru membawa konteks dari halaman paparan. Untuk melihat nilai mentahnya, pilih TLKM di **Analitik**, klik **Bahas di chat**, lalu buka sitasinya. [Poster PDF](docs/arsitektur.pdf) · [Poster SVG](docs/arsitektur.svg) · [Metode tabular dan contoh hitungan](backend/TABULAR.md)

```mermaid
flowchart LR
  X[Workbook BEI] --> F[Fakta dan sel]
  P[Paparan PDF dan OCR] --> C[Potongan per halaman]
  F --> DB[(SurrealDB embedded)]
  C --> DB
  U[Pertanyaan dan konteks] --> D[Gemini Decision 1]
  D --> H[Hydrogen dan validasi Pydantic]
  H --> Q[SurrealQL berparameter]
  Q --> DB
  DB --> A[Angka dan sumber Excel]
  DB --> R[Graf dokumen dan retrieval BM25 + vektor]
  R --> G[Hydrogen merangkum kutipan]
  G --> UI[Jawaban dan jejak kueri]
  A --> UI
```

GitHub Pages menyajikan pratinjau publik. Untuk demo live, FastAPI menerima pertanyaan melalui HTTPS pada VPS atau langsung pada laptop. Satu proses membuka SurrealKV persisten. Backend memegang kunci Gemini. Sumber angka, tanggal, unit, dan identitas dokumen dapat diperiksa lewat panel operasi dan sitasi. [Kode agen](backend/agent.py) · [Skema dan relasi](backend/store.py) · [Kueri dan retrieval](backend/tools.py)

| Bagian technical test | Pertanyaan demo | Bukti yang dapat dibuka |
| --- | --- | --- |
| Eksplorasi | Berapa total aset MTEL FY2025? | Sheet dan sel neraca |
| Tren dan perbandingan | Urutkan emiten menurut kenaikan nominal pendapatan dari FY2024 ke FY2025. | Relasi periode, sepuluh sel audit, peringkat perubahan |
| Investigasi | Hitung perubahan pendapatan EXCL dan cari konteks dari paparan manajemen. | Sel konsolidasian, tahun terbit paparan dan kutipan |
| Pertanyaan dokumen | Menurut paparan MTEL, bagaimana PaaS membantu biaya energi? | Kutipan OCR dari halaman 3 |
| Follow-up | Buka sumber [1]. Lalu kembali ke Excel tadi. | File dan halaman terakhir, serta perhitungan Excel yang dijalankan ulang |

## Skenario live

Di **Analitik → ARPU seluler Telkomsel**, pilih **2026** dan klik **Bahas tren di chat**. Q1 dan Q2 menampilkan 45,1 dan 46,0 ribu rupiah per pelanggan per bulan. Di jejak kueri, tunjukkan bagaimana SurrealQL memfilter tanggal akhir kuartal pada indeks gabungan seri dan tanggal. Gunakan **Seluruh periode** untuk kelima titik Q2 2025–Q2 2026. Nilai ditranskripsikan dari grafik halaman 10 paparan TLKM. Setiap titik adalah ARPU bulanan yang dilaporkan per kuartal. Selisih dihitung dari nilai tampilan yang dibulatkan. [Seri publik](docs/data/arpu-telkomsel.json) · [Kueri time-series](backend/timeseries.py) · [Infomemo Telkom, halaman 45](https://www.telkom.co.id/minio/show/data/lampiran/1794908431378_original_9M26-Corpres-Infomemo-261117.pdf#page=45)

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
| Bagaimana menghadapi biaya? | Jalankan engine lokal dan gunakan panggilan model berurutan hanya saat perlu. Batasi live demo dengan kode sementara, rotasi setelah interview. Jika kuota habis, tampilkan kesalahan dan pertahankan pratinjau statis. |

## Menyiapkan Worker untuk GitHub Pages

Gunakan akun Workers Free dan database D1 khusus Spektrum. Dari root, jalankan importer Excel bila sumber berubah, lalu `node scripts/index-documents.mjs --windows-ocr` dan `node scripts/export-d1.mjs`. File SQL mengganti tabel facts dan pages; hanya jalankan terhadap database demo khusus ini.

Di direktori worker, gunakan Wrangler untuk login, lalu `wrangler d1 create spektrum`. Salin database ID ke wrangler.toml. Isi PAGES_ORIGIN dengan origin github.io tanpa path repo. Isi MODEL_ID dengan model yang tersedia pada free tier proyek Gemini milikmu. Jalankan `wrangler d1 execute spektrum --remote --file ../data/index/demo.sql`. Set secret dengan `wrangler secret put GEMINI_API_KEY` dan `wrangler secret put INTERVIEW_CODE`. Gunakan kode interview acak yang berbeda dari API key. Jalankan `wrangler deploy` lalu salin URL HTTPS Worker ke endpoint dalam docs/live-config.json. Workflow Pages hanya menerbitkan docs. Jangan mengisi file konfigurasi publik itu dengan kredensial.

Workers dan Gemini memiliki kuota terpisah. Konfigurasi ini tidak memerlukan Cloud Run, VM, atau laptop yang selalu hidup. Kode demo bisa diketahui penerimanya dan origin bukan autentikasi. Untuk demo anonim di internet, tambahkan kontrol penyalahgunaan sebelum membuka akses.

[Harga Workers dan D1](https://developers.cloudflare.com/workers/platform/pricing/) · [Secret Worker](https://developers.cloudflare.com/workers/configuration/secrets/) · [Gemini billing](https://ai.google.dev/gemini-api/docs/billing) · [Endpoint Gemini](https://aistudio.google.com/docs/openai)

## Demo unggahan dan RAG

Brief menyebut SQL, Excel/CSV, serta PDF/DOCX/TXT sebagai contoh sumber. Percakapan, investigasi, dan bukti merupakan inti penugasan. Unggahan PowerPoint dan antarmuka percakapan ditambahkan untuk skenario kerja analis.

1. Di beranda buat percakapan. Lampirkan workbook atau CSV dan satu SOP DOCX/PDF. Pilih **Dokumen percakapan**. Tanyakan “Berapa total kolom Volume?” dengan nama kolom persis seperti pada sumber. Buka rentang baris yang mendukung perhitungan.
2. Tanyakan bagaimana SOP menjelaskan angka tadi. Mode lokal menampilkan kutipan yang dapat diperiksa. Untuk sintesis, buka **Sumber**, aktifkan **Gunakan Google AI untuk dokumen**, dan ajukan pertanyaan. Untuk mengindeks gambar serta membuat embedding Google pada sumber yang sudah diproses lokal, lampirkan kembali filenya dengan opsi Google aktif.
3. Lampirkan PPTX, pilih dokumen yang ingin dibandingkan, lalu tanyakan topik pada slide tertentu. “Buka sumber [1]” membaca lagi potongan yang telah dirujuk. Panel sumber menampilkan slide, judul bagian, nomor halaman atau rentang baris sesuai format.
4. Untuk mencocokkan lampiran dengan data emiten, hitung perubahan pendapatan EXCL di **Laporan emiten**, pilih **Laporan + dokumen** lalu tanyakan “Bagaimana penjelasan dokumen untuk angka tadi?”. Kartu jawaban menyertakan angka, kedua sel audit, dan kutipan lampiran. Relevansi narasi tetap perlu diperiksa oleh analis.

### Dari file ke bukti

| Pola pada JDS | Implementasi pada Spektrum |
| --- | --- |
| Jalur native dan visual per halaman, serta konversi Office melalui LibreOffice | PDF dibaca per halaman fisik. Halaman minim teks bisa dikirim ke Hydrogen untuk transkripsi visual. DOCX/PPTX dibaca lewat struktur native; gambar yang ditemukan dapat ditranskripsi. DOC/PPT lama dikonversi ke format Office modern. |
| Normalisasi tabel ke Markdown dan metadata lokasi | Setiap jendela tabel native membawa salinan header, nilai baris, dan lokasi. Potongan Markdown dipakai untuk pencarian. Total, rata-rata, minimum dan maksimum satu kolom memakai seluruh baris asli yang didukung. Sel hasil OCR tetap menjadi kutipan dan perlu dicek. |
| Potongan pencarian membawa identitas induk | Potongan prosa dibatasi 1.800 karakter dengan overlap 120; parent berupa judul bagian, halaman atau slide. DOCX tidak diberi nomor halaman tebakan. Gambar dalam tabel Word, bentuk visual kompleks dan ordering multikolom PDF belum memiliki cakupan yang setara dengan pipeline layout JDS. |
| Embedding, retrieval, dan sumber yang bisa diperiksa | Untuk lampiran yang diproses dengan Google, satu embedding 768 dimensi dibuat per chunk menggunakan Gemini Embedding 2. Pertanyaan memperoleh embedding dalam ruang yang sama. HNSW di SurrealDB dan urutan kecocokan kata digabungkan dengan reciprocal rank; percakapan dan pilihan lampiran menyaring kandidat. |
| Bukti percakapan | Browser menyimpan riwayat dan token percakapan dalam session storage. Server menyimpan hasil ekstraksi dan embedding per percakapan dalam SurrealKV, terpisah dari indeks emiten. Hapus percakapan untuk menghapus lampiran server. Menutup tab saja tidak menghapus indeks. |

**Uji live terbatas.** Transkripsi visual halaman 3 PDF publik MTEL menghasilkan 3.780 karakter dan memuat “PaaS” serta “energi”. Kemiripan kosinus untuk pertanyaan efisiensi energi mencapai 0,7602 terhadap kutipan relevan dan 0,4730 terhadap teks pembanding tentang dividen. Pada uji API terpisah dengan satu SOP sintetis, hasil generasi menjawab bahwa operator memeriksa status settlement sebelum eskalasi dan menyertakan sumber [1]. Ukuran sampel ini belum mendukung klaim akurasi umum.

[Dokumentasi Google Embeddings](https://aistudio.google.com/docs/embeddings) · [Google Document Understanding](https://aistudio.google.com/docs/document-processing)
