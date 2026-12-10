# Spektrum

**Chatbot analitik untuk data operasional dan dokumen.** Dengan Spektrum, tim bisnis dan operasional bisa bertanya dalam bahasa sehari-hari, membandingkan kinerja antarperiode, lalu memeriksa bukti di balik angka. Setiap percakapan memakai berkas yang Anda pilih, misalnya tabel CSV atau Excel dan laporan PDF. [Panduan penggunaan](docs/PANDUAN.md)

Contohnya, dari tabel kinerja kereta, tanyakan “Wilayah mana yang paling jauh di atas rata-rata keterlambatannya?” Lanjutkan dengan “Apakah laporan menjelaskan penyebabnya?” Pertanyaan pertama membutuhkan hitungan dari tabel; pertanyaan kedua membutuhkan bukti dari dokumen. Jika dokumen tidak menjelaskan penyebabnya, perubahan angka saja tidak cukup untuk menyimpulkan sebab.

**Cakupan demo:** sesuai brief *AI-Powered Data Analytics Chatbot*, fokusnya adalah eksplorasi data, tren dan perbandingan, investigasi masalah, pencarian dalam dokumen, dan pertanyaan lanjutan. Data perkeretaapian ORR dan laporan Telkom adalah dua contoh penggunaan, bukan batas industri produk.

## Menggunakan ruang chat

Ruang chat interaktif memerlukan FastAPI dan Gemini, baik untuk mengunggah dan membuka berkas maupun untuk bertanya. Di GitHub Pages tanpa API, beranda dan diagram tetap dapat dibaca, tetapi ruang chat tidak terbuka.

1. Buka **Ruang chat** dan klik **Unggah dokumen**. Setiap percakapan memiliki koleksi berkas sendiri.
2. Pilih berkas di panel **Sumber**. Anda dapat menanyakan isi dokumen, meminta ringkasan atau perbandingan, atau menghitung total, rata-rata, nilai minimum, dan nilai maksimum sebuah kolom.
3. Buka bukti dari jawaban untuk melihat bagian sumber yang dipakai. Untuk melanjutkan pembahasan dengan berkas lain, ubah pilihan di panel **Sumber**. [Panduan lampiran](docs/PANDUAN.md#menganalisis-lampiran)

Saat ditanya mengapa angka berubah, Spektrum dapat menghitung perubahan dari tabel, mencari keterangan dalam laporan, lalu menjelaskan temuan dan batas buktinya. Jika muncul layar **Ruang analisis belum aktif**, masukkan kode akses bila diminta, lalu pilih **Periksa kembali**. Pemeriksaan tidak mengulang permintaan. Setelah ruang chat terbuka, kirim kembali pertanyaan bila masih diperlukan. [Cara kerja agen dokumen](docs/PANDUAN.md#agen-dokumen-dan-google-ai)

## Menjalankan Spektrum

Siapkan Python 3.12 dan uv. Dari direktori proyek, salin `.env.example` ke `.env` jika belum ada, lalu isi `GEMINI_API_KEY` agar ruang chat dapat digunakan. Buat lingkungan `.venv`, pasang dependensi terkunci, lalu jalankan aplikasi.

Windows (PowerShell)

```powershell
uv venv --python 3.12 .venv
uv pip sync --python .venv/Scripts/python.exe backend/requirements.txt
.venv/Scripts/python.exe -m backend.serve
```

Linux dan macOS

```sh
uv venv --python 3.12 .venv
uv pip sync --python .venv/bin/python backend/requirements.txt
.venv/bin/python -m backend.serve
```

Buka beranda Spektrum untuk melihat cara kerja aplikasi dan masuk ke ruang chat. Koleksi dimulai dalam keadaan kosong. Saat Anda mengunggah berkas, FastAPI menyimpan salinan asli dan indeks lampiran di SurrealDB. [Beranda lokal](http://127.0.0.1:8080) · [Ruang chat lokal](http://127.0.0.1:8080/chat.html) · [Konfigurasi layanan dan deployment](backend/VM.md)

Jika Node.js 22 atau lebih baru tersedia, `npm start` menjalankan aplikasi Python yang sama di [port 4173](http://127.0.0.1:4173).

## Koleksi dan grafik

**Berkas percakapan** mengelompokkan lampiran menurut format. Buka satu berkas untuk membaca hasil ekstraksi, memeriksa lokasi bukti, atau mengunduh berkas aslinya. Tombol hapus di riwayat menghapus percakapan beserta lampiran terkait. [Berkas percakapan](docs/chat.html#berkas)

PDF digital dibaca sebagai Markdown per halaman. Hydrogen membantu menata halaman yang memenuhi batas pemrosesan, dari judul dan paragraf hingga daftar. Teks, tabel, dan lokasi bukti tetap berasal dari ekstraksi sumber. Jika penataan tidak dapat divalidasi, pembaca memakai versi asli. Untuk halaman pindai, OCR menyalin dan menata teks dalam satu langkah. Pembaca dapat menampilkan halaman sumber, mengunduh halaman yang sedang terbuka, atau mengekspor seluruh dokumen. Jika Decision memilih grafik atau ilustrasi yang bermakna, Spektrum menyertakan potongannya dalam paket ZIP bersama Markdown. Posisi gambar pada Markdown mengikuti teks acuan jika ditemukan, dengan halaman dan koordinat potongan tercatat di indeks.

Saat pertanyaan memerlukan grafik, backend mencari seri yang bisa diverifikasi dari tabel atau PDF pilihan. Untuk tabel yang tidak cocok dengan pola terstruktur, Gemini dapat mengusulkan kolom, filter, dan jenis grafik lewat fungsi `plot_table`. Ini **function calling Gemini**, bukan MCP. Model tidak mengisi angka titik: backend membacanya dari sumber dan mempertahankan rujukan sel, baris, atau halaman. Di peramban, **Flint** menyusun konfigurasi dan **Chart.js** menggambar garis atau batang. Seri yang ambigu tidak ditampilkan sebagai grafik. [Alat tabel](backend/upload_charts.py) · [Grafik PDF](backend/document_plot.py) · [Renderer Flint dan Chart.js](scripts/upload-chart-renderer.js)

## Cara kerja analisis

| Komponen | Tugas |
| --- | --- |
| Gemini Decision 1 | Memilih tindakan awal, menentukan apakah pertanyaan memakai Gemini 3.5 Flash-Lite atau Gemini 4 Hydrogen dalam satu panggilan yang sama, menilai visual saat PDF diunggah, dan dapat menilai usulan penelusuran tambahan. [Pemilihan tindakan](backend/upload_decisions.py) · [Pemilihan visual](backend/pdf_markdown.py) |
| Gemini Embedding 2 | Mengubah potongan teks dan pertanyaan menjadi vektor agar Spektrum dapat menemukan isi yang maknanya dekat. Pencarian kata juga memeriksa metadata seperti halaman, judul bagian, dan keterangan gambar. Jalur ini tetap dapat menemukan bukti saat embedding tidak tersedia. [Indeks dan pencarian lampiran](backend/uploads.py) |
| Gemini 3.5 Flash-Lite | Menangani tugas ringan berlatensi rendah saat dipilih Decision: ekstraksi parameter rencana, klarifikasi singkat, olah kutipan tanpa penelusuran ulang, ringkasan sederhana, serta pemetaan kolom grafik `plot_table`. [Konfigurasi model](backend/configure.py) · [Panggilan fungsi](backend/upload_charts.py) |
| Gemini 4 Hydrogen | Model generatif utama saat dipilih Decision untuk sintesis analitis lintas dokumen, penyelidikan kausal, pemanggilan alat baca terstruktur, serta transkripsi visual OCR pada halaman pindai atau gambar. [Sintesis dan transkripsi](backend/uploads.py) |
| Python | Menghitung agregat kolom, tren tahunan, dan perbandingan dua tahun pada workbook BEI yang dikenali dengan `Decimal` dari nilai tabel, lalu menyertakan lokasi sumber. [Perhitungan tabel](backend/TABULAR.md) |

## Implementasi

Aplikasi dan demo memakai **FastAPI + SurrealDB embedded**. Lampiran dan indeks pencarian dikelola oleh [EvidenceStore](backend/store.py). Baik `python -m backend.serve` maupun `npm start` menjalankan backend ini; GitHub Pages hanya menyajikan frontend.

| Lokasi | Fungsi |
| --- | --- |
| [backend/](backend/) | FastAPI, SurrealDB embedded, pemilihan operasi, dan pengolahan lampiran. |
| [docs/index.html](docs/index.html) | Beranda dan [poster ringkas](docs/arsitektur.svg). Tombol **Flowchart teknis 4K** membuka [diagram vektor lengkap](docs/arsitektur-teknis.svg) dengan kontrol zoom di halaman terpisah. Lihat [rincian fitur model, pustaka, dan SurrealDB](docs/fitur-teknis.md) untuk tanggung jawab serta batas tiap komponen. |
| [docs/chat.html](docs/chat.html) | Percakapan, koleksi berkas pribadi, dan grafik dari data unggahan. |
| [scripts/import-idx.ps1](scripts/import-idx.ps1) | Membangun ulang fakta untuk korpus referensi dari workbook BEI. |

Koleksi agen dokumen dibangun dari berkas yang diunggah ke percakapan. Korpus contoh untuk API referensi, relasi sumber, dan seri waktu disimpan secara lokal di `data/reference/`. Di GitHub, folder `data/` hanya berisi penjelasan struktur penyimpanan. [Struktur dan sumber data](data/README.md) · [Konfigurasi](backend/VM.md)

Ketika bukti awal belum cukup, Hydrogen dapat mengirim hingga dua permintaan baca terstruktur. Backend menjalankan permintaan pada lampiran terpilih dalam percakapan yang sama. Alat dapat mendaftar bagian, mencari teks, membuka bagian beserta konteks di sekitarnya, membaca rentang baris tabel asli, atau memeriksa gambar. Hasilnya kembali ke model beserta lokasi sumber. [Alat dokumen](backend/document_tools.py)

## Reproduksi dan pengujian

Jalankan pengujian Python dengan interpreter `.venv`. Satu pengujian unggahan BEI dilewati jika workbook TLKM asli belum tersedia.

```powershell
.venv/Scripts/python.exe -m unittest discover -s backend -t .
```

Di Linux dan macOS, gunakan `.venv/bin/python` sebagai interpreter.

Jalankan `node --test` dengan Node.js 22 atau lebih baru untuk tes JavaScript. Suite ini juga mencakup regresi prototipe Node/Worker lama. Hanya prototipe dan alat evaluasi lamanya yang memakai SQLite atau D1; keduanya bukan database, dependensi instalasi, maupun fallback untuk chatbot Spektrum.

Untuk membangun ulang fakta dari sumber BEI, simpan kelima workbook di `data/raw/idx/` dengan nama dari manifest lalu jalankan `./scripts/import-idx.ps1` dengan PowerShell 7 dari direktori proyek. Jalankan `python -m backend.build --public` dengan interpreter `.venv` untuk memperbarui snapshot backend dari data publik. [Struktur dan sumber data](data/README.md)

## Benchmark demo bilingual

Evaluasi internal menggunakan 67 skenario ORR dan Telkom. Brief, paket penilaian, hasil mentah, dan transkrip jawaban tidak disertakan di repo publik. Pemeriksaan otomatis dibedakan dari penilaian substantif terhadap sumber.

Dari terminal Windows, `./scripts/verify-demo.ps1` menjalankan tes offline. Dengan paket evaluasi privat terpasang, `./scripts/verify-demo.ps1 -Live -Full` juga dapat menguji backend baru dengan indeks terpisah. Eksperimen penulis jawaban DSPy bersifat opsional dan tidak dipakai aplikasi.

## GitHub Pages

Pilih **Settings → Pages → Source → GitHub Actions**. Setiap push ke `main` menjalankan **Publish Spektrum**: workflow menguji aplikasi dengan Node.js lalu menerbitkan hanya berkas Git di `docs/`. Workflow juga bisa dijalankan manual setelah konfigurasi endpoint berubah.

Publikasi statis menyediakan beranda dan diagram, bukan layanan analisis. Untuk menggunakan berkas dan bertanya dari Pages, hubungkan FastAPI melalui HTTPS, konfigurasikan Gemini di server, lalu masukkan kode akses pada layar **Ruang analisis belum aktif**. [Konfigurasi GitHub Pages](backend/VM.md#menghubungkan-github-pages)

Renderer grafik sudah dibundel di direktori web dan dimuat saat jawaban menyertakan grafik. Untuk membangunnya ulang, jalankan `bun install --frozen-lockfile` dan `bun run build:charts`.
