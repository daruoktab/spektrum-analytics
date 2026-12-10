# Spektrum

**Chatbot analitik untuk berkas yang Anda pilih.** Unggah tabel atau dokumen, tanyakan isinya, lalu buka kutipan untuk memeriksa sel, baris, halaman, atau bagian yang mendukung jawaban. Setiap percakapan memiliki koleksi dokumennya sendiri.

[Beranda](https://daruoktab.github.io/spektrum-analytics/) · [Diagram arsitektur](https://daruoktab.github.io/spektrum-analytics/flowchart.html) · [Panduan penggunaan](docs/PANDUAN.md)

Beranda dan diagram dapat dilihat tanpa instalasi. Untuk mencoba chat dengan dokumen sendiri, jalankan backend lokal mengikuti langkah di bawah. Saat menggunakan Gemini, pertanyaan dan isi dokumen yang diperlukan untuk analisis dapat dikirim ke Google.

## Menggunakan ruang chat

1. Buka **Ruang chat**, klik **Unggah dokumen**, lalu pilih lampiran yang akan dibahas di panel **Sumber**. Berkas yang hanya tersimpan di komputer atau di percakapan lain tidak ikut dicari.
2. Minta ringkasan atau bandingkan sumber, hitung total/rata-rata/minimum/maksimum suatu kolom, atau minta grafik dari nilai yang dapat dilacak. Untuk pertanyaan tentang sebab, sertakan dokumen yang bisa menjelaskan perubahan. Selisih angka saja bukan bukti penyebab.
3. Klik nomor kutipan untuk membuka sumber asli hitungan atau penjelasan. Pada pertanyaan lanjutan, agen memakai riwayat untuk memahami maksud, lalu memeriksa kembali lampiran yang masih dipilih.

## Menjalankan Spektrum

**Diperlukan untuk chat:** Python 3.12, dependensi Python pada [lockfile](backend/requirements.txt), dan akses jaringan ke Gemini dengan kunci/akses model yang sesuai. FastAPI adalah aplikasi API; Uvicorn adalah servernya. SDK Google memanggil model; Pydantic memvalidasi input/hasil dan python-dotenv membaca konfigurasi. SurrealDB berjalan *embedded* di proses Python: tidak perlu memasang server database terpisah.

**Untuk membaca dokumen:** paket Python sudah mencakup openpyxl (XLSX), python-docx/python-pptx (Office modern), pypdf/pypdfium2 (PDF), serta Pillow dan utilitas XML untuk raster/objek tertanam. CSV, TSV dan teks dibaca di Python. **LibreOffice hanya wajib jika ingin mengunggah DOC atau PPT biner lama.** Untuk kedua format itu, pasang LibreOffice pada mesin **backend**, sediakan `soffice` pada PATH akun layanan (Windows juga mencoba lokasi instalasi standar), atau konversi sendiri ke DOCX/PPTX sebelum unggah. Tidak diperlukan untuk XLSX, DOCX, PPTX, PDF, atau untuk memulai server.

Jika belum memiliki salinan proyek, jalankan:

```sh
git clone https://github.com/daruoktab/spektrum-analytics.git
cd spektrum-analytics
```

Jalankan perintah berikut dari folder tersebut, tempat `backend/` dan `package.json` berada. Pilih cara instalasi sesuai sistem operasi Anda.

**Windows (PowerShell), dengan uv:**

```powershell
uv venv --python 3.12 .venv
uv pip sync --python .\.venv\Scripts\python.exe backend/requirements.txt
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Tanpa uv: jalankan `py -3.12 -m venv .venv` lalu `.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt`; salin `.env.example` ke `.env` seperti di atas.

**Linux/macOS, dengan uv:**

```sh
uv venv --python 3.12 .venv
uv pip sync --python .venv/bin/python backend/requirements.txt
test -f .env || cp .env.example .env
chmod 600 .env
```

Tanpa uv: jalankan `python3.12 -m venv .venv` lalu `.venv/bin/python -m pip install -r backend/requirements.txt`; siapkan `.env` seperti di atas.

Isi `GEMINI_API_KEY` pada `.env` di server. ID model ada di satu tempat: [`backend/configure.py`](backend/configure.py). Pilih model per peran (`DECISION_MODEL`, `FAST_MODEL`, `HYDROGEN_MODEL`, `EMBEDDING_MODEL`) lalu mulai ulang backend. Jika model embedding berubah, unggah ulang dokumen lama agar indeks vektornya memakai model baru. Untuk mode VM/akses jaringan, tetapkan juga `SPEKTRUM_ACCESS_CODE`. Jangan menaruh kunci atau kode akses di URL, repositori, atau konfigurasi frontend. Jalankan **satu** perintah berikut, sesuai OS:

- Windows: `.\.venv\Scripts\python.exe -m backend.serve`
- Linux/macOS: `.venv/bin/python -m backend.serve`

Buka [ruang chat lokal](http://127.0.0.1:8080/chat.html). **Node.js 22+ tidak diperlukan** untuk jalur Python ini. Bila Anda memilih `npm start`, Node menjalankan interpreter `.venv` yang sama melalui [peluncur](scripts/start-python.mjs), di [port 4173](http://127.0.0.1:4173/chat.html). Node juga menjalankan tes JavaScript. Jangan menjalankan kedua peluncur bersamaan dengan indeks yang sama: SurrealKV mengunci direktori. Hentikan layanan sebelumnya dengan Ctrl+C; mengubah port saja tidak membebaskan indeks. Bila sengaja menjalankan instance uji kedua, beri proses itu port **dan** lokasi `SPEKTRUM_DB` tersendiri. [Opsi VM dan penyimpanan](backend/VM.md)

## Cara kerja analisis

- **Sumber.** Parser membaca konten dan struktur setiap unggahan. Hasilnya mencakup teks, tabel, koordinat asal dan, bila didukung, gambar. Tabel dengan header atau angka ambigu tidak dapat diperlakukan sebagai seri terverifikasi. [Cara membaca tabel](backend/TABULAR.md)
- **Indeks.** SurrealDB embedded menyimpan salinan asli dan potongan hasil ekstraksi menurut percakapan. Pencarian menggabungkan kecocokan kata dengan kedekatan embedding jika tersedia; bukti untuk jawaban dibatasi lagi menurut pilihan berkas. [Penyimpanan lokal](data/README.md)
- **Model dan hitungan.** Gemini Decision memilih operasi, bahasa dan tingkat model. Flash Lite atau Hydrogen dapat menyusun jawaban dari bukti; Hydrogen juga menangani OCR. Python menghitung nilai dari tabel. Saat diperlukan, model dapat mengusulkan kolom dan filter untuk grafik, tetapi bukan memasok angka titiknya. Pembaca menampilkan gambar dan tabel nilai beserta lokasi bukti. [Rincian implementasi dan batasannya](docs/fitur-teknis.md)
- **Antarmuka.** FastAPI menyajikan [beranda](docs/index.html), [diagram teknis](docs/flowchart.html) dan [ruang chat](docs/chat.html). GitHub Pages menyajikan frontend statis; unggahan dan pertanyaan memerlukan backend yang aktif dan Gemini pada server.

## Struktur folder

| Folder | Isi |
| --- | --- |
| [`data/`](data/README.md) | Penyimpanan aplikasi di `data/index/`. Salinan lama di `data/raw/` dan `data/reference/` adalah arsip lokal. |
| [`benchmark/`](benchmark/README.md) | Benchmark sintetis yang bisa dijalankan dari clone. Subfolder uji live dan demo diabaikan Git. |
| `catatan-lokal/` | Bahan presentasi, dokumen uji, bank soal pribadi, dan hasil uji live di komputer penguji. |
| [`docs/`](docs/index.html) | Frontend, panduan penggunaan, dan diagram. Aset yang terbit di Pages tercantum di [`public-assets.txt`](public-assets.txt). |

Untuk berlatih dengan dokumen sendiri, simpan sumber dan kunci jawaban di ruang kerja lokal, lalu unggah sumber melalui chat. Git hanya memuat benchmark sintetis, kode aplikasi, dan dokumentasi yang bisa dibagikan.

## Pengujian dan paket

Dari root repo, jalankan tes Python dengan interpreter lingkungan aplikasi dan tes JavaScript dengan Node.js 22 atau lebih baru:

```powershell
.venv/Scripts/python.exe -m unittest discover -s backend -t .
node --test
```

Di Linux/macOS gunakan `.venv/bin/python`. Tes backend memeriksa pembacaan dokumen, perhitungan, sitasi, dan isolasi percakapan tanpa memanggil Gemini. Tes Node memeriksa antarmuka dan konfigurasi Pages.

[GitHub Actions](.github/workflows/backend.yml) menjalankan tes backend dengan Python 3.12.

Untuk membuat paket aplikasi, jalankan `python -m backend.bundle` dengan interpreter lingkungan tersebut. ZIP berisi kode aplikasi, daftar dependensi, dan aset web. [Deployment dan retensi](backend/VM.md)

## GitHub Pages

Pilih **Settings → Pages → Source → GitHub Actions**. Setiap push ke `main` menjalankan **Publish Spektrum**: workflow menguji aplikasi dengan Node.js lalu menerbitkan hanya [aset web yang diizinkan](public-assets.txt) dari `docs/`. Workflow juga bisa dijalankan manual setelah konfigurasi endpoint berubah.

Publikasi statis menyediakan beranda dan diagram, bukan layanan analisis. Untuk memakai chat dari Pages, daftarkan backend HTTPS dan konfigurasikan Gemini di server. `SPEKTRUM_API_ENDPOINT` menunjuk ke laptop/ngrok (pakai kode akses); `SPEKTRUM_VPS_ENDPOINT` opsional menunjuk ke VPS dengan gateway terproteksi (tanpa mengetik kode Spektrum). Jika keduanya didaftarkan, frontend mengutamakan laptop saat menyambung. Berkas dan percakapan tidak disalin antarserver. [Konfigurasi GitHub Pages](backend/VM.md#menghubungkan-github-pages)

Renderer grafik Flint + Chart.js sudah dibundel; Bun tidak diperlukan untuk menggunakan chat. Hanya jika mengubah renderer dan ingin membangun ulang bundle browser, jalankan `bun install --frozen-lockfile` dan `bun run build:charts`.
