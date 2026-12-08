# Spektrum

Spektrum adalah agen dokumen untuk menganalisis spreadsheet, laporan, dan presentasi dalam satu percakapan. Anda dapat mencari informasi, merangkum dokumen, membandingkan temuan, serta menghitung dan memvisualisasikan data tabel. Anda memilih berkas yang digunakan dan dapat menelusuri jawaban ke kutipan, halaman, slide, atau rentang baris sumbernya. [Panduan penggunaan](docs/PANDUAN.md)

## Menggunakan ruang chat

1. Buka **Ruang chat** dan klik **Unggah dokumen**. Setiap percakapan memiliki koleksi berkas sendiri.
2. Pilih berkas di panel **Sumber**. Anda dapat menanyakan isi dokumen, meminta ringkasan atau perbandingan, atau menghitung total, rata-rata, nilai minimum, dan nilai maksimum sebuah kolom.
3. Buka bukti dari jawaban untuk melihat bagian sumber yang dipakai. Untuk melanjutkan pembahasan dengan berkas lain, ubah pilihan di panel **Sumber**. [Panduan lampiran](docs/PANDUAN.md#menganalisis-lampiran)

Percakapan dengan agen dokumen memerlukan Google AI. Saat ditanya mengapa angka berubah, Spektrum dapat menghitung perubahan dari tabel, mencari keterangan dalam laporan, lalu menjelaskan temuan dan batas buktinya. Saat agen tidak tersedia, Anda tetap dapat mengelola koleksi dan membaca hasil ekstraksi lokal selama layanan berkas terhubung. Coba kembali setelah agen tersedia. [Cara kerja agen dokumen](docs/PANDUAN.md#agen-dokumen-dan-google-ai)

## Menjalankan Spektrum

Siapkan Python 3.12 dan uv. Dari direktori proyek, buat lingkungan `.venv`, pasang dependensi terkunci, lalu jalankan aplikasi.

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

Buka beranda Spektrum untuk melihat cara kerja aplikasi dan masuk ke ruang chat. Koleksi dimulai dalam keadaan kosong. Saat Anda mengunggah berkas, FastAPI menyimpan salinan asli dan indeks lampiran di SurrealDB. Untuk mengaktifkan agen dokumen, salin `.env.example` ke `.env`, isi `GEMINI_API_KEY`, dan sesuaikan ID model bila diperlukan. [Beranda lokal](http://127.0.0.1:8080) · [Ruang chat lokal](http://127.0.0.1:8080/chat.html) · [Konfigurasi layanan dan deployment](backend/VM.md)

Jika Node.js 22 atau lebih baru tersedia, `npm start` menjalankan aplikasi Python yang sama di [port 4173](http://127.0.0.1:4173).

## Koleksi dan grafik

**Berkas percakapan** mengelompokkan lampiran menurut format. Buka satu berkas untuk membaca hasil ekstraksi, memeriksa lokasi bukti, atau mengunduh berkas aslinya. Tombol hapus di riwayat menghapus percakapan beserta lampiran terkait. [Berkas percakapan](docs/chat.html#berkas)

PDF digital dibaca sebagai Markdown per halaman. Pembaca dapat menampilkan halaman sumber, mengunduh halaman yang sedang terbuka, atau mengekspor seluruh dokumen. Jika Decision memilih grafik atau ilustrasi yang bermakna, Spektrum menyertakan potongannya dalam paket ZIP bersama Markdown. Posisi gambar pada Markdown mengikuti teks acuan jika ditemukan, dengan halaman dan koordinat potongan tercatat di indeks.

Grafik garis atau batang memakai data dari tabel terpilih, menyebut kolom yang dipakai, dan menampilkan nomor baris sumber setiap titik. Grafik garis dapat digunakan untuk seri waktu. Grafik batang dapat digunakan untuk perbandingan kategori. Spektrum merender keduanya di peramban dengan Flint dan Chart.js. [Alat grafik](backend/upload_charts.py) · [Flint Chart](https://github.com/microsoft/flint-chart)

## Cara kerja analisis

| Komponen | Tugas |
| --- | --- |
| Gemini Decision 1 | Memilih tindakan awal, menentukan apakah pertanyaan memakai Gemini 3.5 Flash-Lite atau Gemini 4 Hydrogen dalam satu panggilan yang sama, menilai visual saat PDF diunggah, dan dapat menilai usulan penelusuran tambahan. [Pemilihan tindakan](backend/upload_decisions.py) · [Pemilihan visual](backend/pdf_markdown.py) |
| Gemini Embedding 2 | Mengubah potongan teks dan pertanyaan menjadi vektor agar Spektrum dapat menemukan isi yang maknanya dekat. Pencarian kata juga memeriksa metadata seperti halaman, judul bagian, dan keterangan gambar. Jalur ini tetap dapat menemukan bukti saat embedding tidak tersedia. [Indeks dan pencarian lampiran](backend/uploads.py) |
| Gemini 3.5 Flash-Lite | Menangani tugas ringan berlatensi rendah saat dipilih Decision: ekstraksi parameter rencana, klarifikasi singkat, olah kutipan tanpa penelusuran ulang, ringkasan sederhana, serta pemetaan kolom grafik `plot_table`. [Konfigurasi model](backend/configure.py) · [Panggilan fungsi](backend/upload_charts.py) |
| Gemini 4 Hydrogen | Model generatif utama saat dipilih Decision untuk sintesis analitis lintas dokumen, penyelidikan kausal, pemanggilan alat baca terstruktur, serta transkripsi visual OCR pada halaman pindai atau gambar. [Sintesis dan transkripsi](backend/uploads.py) |
| Python | Menghitung agregat kolom dan perubahan tren tahunan secara deterministik dengan `Decimal` dari nilai tabel yang tersimpan, lalu menyertakan lokasi sumber. [Perhitungan tabel](backend/TABULAR.md) |

## Implementasi

| Lokasi | Fungsi |
| --- | --- |
| [backend/](backend/) | FastAPI, SurrealDB embedded, pemilihan operasi, dan pengolahan lampiran. |
| [docs/index.html](docs/index.html) | Beranda Spektrum. |
| [docs/chat.html](docs/chat.html) | Percakapan, koleksi berkas pribadi, dan grafik dari data unggahan. |
| [scripts/import-idx.ps1](scripts/import-idx.ps1) | Membangun ulang fakta untuk korpus referensi dari workbook BEI. |
| [server.mjs](server.mjs) dan [worker/](worker/) | Implementasi referensi untuk pengujian dengan SQLite atau Cloudflare D1. |

API korpus referensi menyediakan indeks terpisah untuk pengujian kueri terstruktur, relasi sumber, dan seri waktu. Koleksi agen dokumen dibangun dari berkas yang diunggah ke percakapan. [Struktur dan sumber data](data/README.md) · [Konfigurasi](backend/VM.md)

Ketika bukti awal belum cukup, Hydrogen dapat mengirim hingga dua permintaan baca terstruktur. Backend menjalankan permintaan pada lampiran terpilih dalam percakapan yang sama. Alat dapat mendaftar bagian, mencari teks, membuka bagian beserta konteks di sekitarnya, membaca rentang baris tabel asli, atau memeriksa gambar. Hasilnya kembali ke model beserta lokasi sumber. [Alat dokumen](backend/document_tools.py)

## Reproduksi dan pengujian

Jalankan pengujian Python dengan interpreter `.venv`. Satu pengujian unggahan BEI dilewati jika workbook TLKM asli belum tersedia.

```powershell
.venv/Scripts/python.exe -m unittest discover -s backend -t .
```

Di Linux dan macOS, gunakan `.venv/bin/python` sebagai interpreter.

Jalankan `node --test` dengan Node.js 22 atau lebih baru untuk menguji aturan peramban serta implementasi Node.js dan Worker. Jalankan `node scripts/evaluate-evidence.mjs` untuk evaluasi indeks SQLite.

Untuk membangun ulang fakta dari sumber BEI, simpan kelima workbook di `data/raw/idx/` dengan nama dari manifest lalu jalankan `./scripts/import-idx.ps1` dengan PowerShell 7 dari direktori proyek. Jalankan `python -m backend.build --public` dengan interpreter `.venv` untuk memperbarui snapshot backend dari data publik. [Struktur dan sumber data](data/README.md)

## GitHub Pages

Pilih **Settings → Pages → Source → GitHub Actions**, lalu jalankan workflow **Publish Spektrum**. Workflow menjalankan pengujian Node.js dan menerbitkan direktori `docs/`.

Publikasi statis menyediakan beranda dan antarmuka ruang dokumen. Untuk mengaktifkan lampiran, hubungkan layanan FastAPI melalui HTTPS. [Konfigurasi GitHub Pages](backend/VM.md#menghubungkan-github-pages)

Renderer grafik sudah dibundel di direktori web dan dimuat saat jawaban menyertakan grafik. Untuk membangunnya ulang, jalankan `bun install --frozen-lockfile` dan `bun run build:charts`.
