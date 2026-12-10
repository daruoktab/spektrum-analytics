# Menjalankan layanan Spektrum di VM

Paket `dist/spektrum-vm.zip` memuat FastAPI, antarmuka web, dependensi terkunci, dan snapshot JSON dari sumber publik untuk SurrealDB embedded. Panduan pembangunan paket tersedia di bagian akhir halaman ini.

## Menyiapkan layanan

Pada VM Linux dengan uv dan Python 3.12, ekstrak ZIP dan jalankan perintah berikut dari direktori hasil ekstraksi.

```sh
uv venv --python 3.12 .venv
uv pip sync --python .venv/bin/python backend/requirements.txt
cp .env.example .env
chmod 600 .env
```

Tetapkan `SPEKTRUM_ACCESS_CODE` pada `.env` untuk mengakses operasi analisis dan lampiran. `--vm` mewajibkan kode meski FastAPI mendengarkan pada loopback. Beranda dan `GET /api/status` terbuka tanpa kode. Salinan sumber penerbit di `/evidence/{name}` juga tidak meminta kode, tetapi rute itu mensyaratkan kunci Gemini terkonfigurasi di server; membaca salinan tidak memanggil model. Ruang chat memerlukan `GEMINI_API_KEY` di `.env` untuk unggahan, akses berkas, dan tanya-jawab. Daftar ID model dikonfigurasi terpusat di [configure.py](configure.py), dan `DECISION_MODEL` (`gemini-decision-1`) secara dinamis memilih dalam satu panggilan apakah permintaan memakai `FAST_MODEL` (`gemini-3.5-flash-lite`) untuk tugas ringan atau `HYDROGEN_MODEL` (`gemini-4-hydrogen`) untuk penalaran/sintesis mendalam (sementara OCR visual memakai `HYDROGEN_MODEL` dan embedding memakai `EMBEDDING_MODEL` = `gemini-embedding-2`). [Contoh konfigurasi](../.env.example)

```sh
.venv/bin/python -m unittest discover -s backend -t .
.venv/bin/python -m backend.serve --vm --port 8080
```

Jalankan layanan dengan satu worker per direktori SurrealKV. Arahkan reverse proxy HTTPS ke `127.0.0.1:8080` dan kelola proses melalui manajer layanan VM. Beranda tersedia di root domain dan ruang chat tersedia di `/chat.html`. Rute `/api/status` melaporkan mesin penyimpanan, kesiapan indeks lampiran, konfigurasi model Google, dan status wajib kode akses. Berkas yang tersedia pada suatu percakapan ditampilkan di **Berkas percakapan**.

## Menghubungkan GitHub Pages

**Pages hanya menyajikan berkas statis.** Tanpa API, beranda dan diagram tetap dapat dibuka di `https://NAMA.github.io/REPO/`, tetapi `/chat.html` hanya menampilkan layar **Ruang analisis belum aktif**; unggahan, pustaka server, dan tanya-jawab tidak tersedia. Browser menghubungi API secara langsung, bukan melalui GitHub. Jangan gunakan `localhost` sebagai endpoint Pages: itu menunjuk ke komputer pengunjung.

### 1. Siapkan FastAPI lokal

Dari root repo di Windows (PowerShell), siapkan lingkungan sekali. Perintah terakhir hanya menyalin contoh jika `.env` belum ada.

```powershell
uv venv --python 3.12 .venv
uv pip sync --python .venv/Scripts/python.exe backend/requirements.txt
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Dengan editor lokal, isi `.env` (tidak di-commit):

- `PAGES_ORIGIN`: origin frontend persis, misalnya `https://nama.github.io`. **Tanpa** `/REPO/`, `/` penutup, atau wildcard. Untuk domain kustom gunakan origin HTTPS domain tersebut. Origin berlaku untuk seluruh situs pada host itu, bukan hanya satu repo.
- `SPEKTRUM_ACCESS_CODE`: kode acak panjang dan unik dari pengelola kata sandi. Berikan secara privat hanya kepada peserta demo. Ini autentikasi bersama, bukan akun per pengguna. CORS sendiri bukan autentikasi.
- `GEMINI_API_KEY`: kunci untuk mengakses Gemini dari server. Ruang chat interaktif memerlukan layanan ini. Gunakan berkas sintetis untuk demo publik, bukan data rahasia.

Jalankan dari root repo:

```powershell
.\.venv\Scripts\python.exe -m backend.serve --vm --host 127.0.0.1 --port 8080
```

Di Linux/macOS gunakan `.venv/bin/python` sebagai pengganti `.\.venv\Scripts\python.exe`. Jangan ganti `--vm` dengan server pengembangan tanpa kode. Saat ruang chat dibuka, `GET /api/status` hanya melaporkan konfigurasi dan keadaan indeks server; `model: true` berarti kunci disetel, bukan berarti Gemini telah diuji. Berikutnya, `POST /api/ready` memeriksa akses, konfigurasi kunci, indeks lampiran, dan koneksi ke penyedia. Dalam mode VM, permintaan ini serta operasi lampiran dan pertanyaan memerlukan kode akses.

Server menyimpan sementara hasil pemeriksaan koneksi ke Gemini. Saat ruang dibuka atau operasi yang memerlukan Gemini dijalankan, server dapat meminta metadata model bila belum ada hasil pemeriksaan yang masih berlaku. Setelah gangguan penyedia terdeteksi, **Periksa kembali** memanggil `POST /api/ready?probe=true` untuk meminta pemeriksaan baru. Pemeriksaan metadata tidak menjalankan inferensi, mengirim data pengguna ke Gemini, atau memastikan kuota untuk analisis berikutnya. Ini bukan pemantauan berkala.

### 2. Buka tunnel hanya saat siap berbagi

Pasang ngrok dan hubungkan akun di komputer sendiri menurut [panduan resmi](https://ngrok.com/docs/getting-started/). Simpan authtoken ngrok pada konfigurasi lokal agen; jangan letakkan token atau kode Spektrum di URL, commit, Pages, atau GitHub Actions. Di terminal kedua:

```sh
ngrok http http://127.0.0.1:8080 --inspect=false
```

Salin **origin HTTPS publik** dari `Forwarding`, misalnya `https://contoh.ngrok-free.app`. `--inspect=false` menonaktifkan rekaman request pada inspektur lokal. Tunnel mengekspos layanan termasuk status, antarmuka dan sumber publik, bukan hanya `/api/`; dokumen unggahan tidak berada di `docs/`. Mesin, API, dan tunnel harus tetap menyala. Tutup tunnel dengan `Ctrl+C` setelah demo. Ngrok menangani lalu lintas tunnel. Ruang chat menggunakan Gemini; isi berkas, pertanyaan, dan kutipan sumber dapat dikirim ke Google.

### 3. Atur Pages dan publikasikan sebagai pemilik repo

1. Pastikan perubahan frontend, helper, dan workflow sudah ada di branch yang akan diterbitkan. Di **Settings → Pages → Build and deployment → Source**, pilih **GitHub Actions**.
2. Di **Settings → Secrets and variables → Actions → Variables**, buat **repository variable** `SPEKTRUM_API_ENDPOINT` berisi origin HTTPS publik atau `https://contoh.ngrok-free.app/api/`. Ini alamat publik, **bukan secret**. Path selain `/api/`, userinfo, query, dan fragment ditolak. Jangan memasukkan kode akses, kunci Google, atau authtoken ngrok. Alternatif tanpa variable: isi hanya `endpoint` di [docs/live-config.json](../docs/live-config.json). Variable mengalahkan nilai file. Kosongkan keduanya untuk edisi statis.
3. Push ke `main` memulai publikasi. Untuk menerbitkan ulang tanpa perubahan kode, gunakan **Actions → Publish Spektrum → Run workflow** pada `main`. Workflow mengetes Node, menyiapkan hanya berkas Git di `docs/`, dan menulis konfigurasi publik ke artefak. Bila alamat tunnel berubah, ubah variable dan jalankan ulang workflow; perubahan variable saja tidak mengubah situs yang telah terbit.
4. Buka `https://NAMA.github.io/REPO/chat.html`. Pada layar **Ruang analisis belum aktif**, masukkan **Kode akses** dan pilih **Periksa kembali**. Kode hanya dipakai sebagai header `Authorization: Bearer …`, bukan URL atau konfigurasi statis. Untuk menguji alur lengkap, unggah TXT sintetis, buka pratinjau, lalu ajukan pertanyaan yang jawabannya ada di berkas itu.

### Verifikasi dan diagnosis

Dari root repo, sebelum publikasi, jalankan `node --test test/pages.test.mjs` dan `.\.venv\Scripts\python.exe -m unittest backend.test_pages` (Linux/macOS: `.venv/bin/python`). Uji ini tidak membuka tunnel. Untuk smoke test *setelah* tunnel dinyalakan, jalankan dari PowerShell, ganti dua origin contoh, tanpa menyertakan kredensial:

```powershell
$api = 'https://contoh.ngrok-free.app/api'
$origin = 'https://nama.github.io'
curl.exe -i "$api/status" -H "Origin: $origin" -H 'ngrok-skip-browser-warning: 1'
curl.exe -i -X OPTIONS "$api/ready" -H "Origin: $origin" -H 'Access-Control-Request-Method: POST' -H 'Access-Control-Request-Headers: authorization,ngrok-skip-browser-warning'
curl.exe -i -X POST "$api/ready" -H "Origin: $origin" -H 'ngrok-skip-browser-warning: 1'
```

Untuk konfigurasi demo, harapkan JSON status dengan `model: true`, `uploads: true`, `indexed: true`, dan `requiresCode: true`, preflight `200` dengan `Access-Control-Allow-Origin` persis origin frontend beserta header yang diminta, lalu POST tanpa kode `401`. Linux/macOS menggunakan `curl` sebagai pengganti `curl.exe`. Untuk pengujian POST yang berhasil, gunakan UI dan periksa status HTTP pada Network di DevTools tanpa membagikan header atau tangkapan layar berisi kode.

- HTML peringatan alih-alih JSON: pastikan URL HTTPS tepat dan frontend terbaru. `GET /api/status` dan POST melalui domain ngrok bebas memakai `ngrok-skip-browser-warning: 1`; server mengizinkan header ini pada preflight. Tidak perlu mengandalkan cookie ‘Visit Site’. [Peringatan browser ngrok](https://ngrok.com/docs/pricing-limits/free-plan-limits/#removing-the-interstitial-page)
- Jika ruang chat melaporkan Gemini tidak tersedia, periksa konfigurasi kunci, akses model, dan kuota di server. Setelah masalah ditangani, pilih **Periksa kembali** pada layar **Ruang analisis belum aktif**. Setelah ruang terbuka, periksa daftar berkas sebelum mengunggah ulang, atau kirim kembali pertanyaan yang masih memerlukan jawaban.
- Preflight ditolak: cocokkan `PAGES_ORIGIN` dengan **origin Pages**, bukan alamat ngrok. Restart backend setelah mengubah `.env`. Jangan mengatasi CORS dengan `*` atau menonaktifkan keamanan browser.
- `401` pada `/api/ready`: kode akses belum diberikan atau tidak cocok. Masukkan kode yang benar pada layar **Ruang analisis belum aktif**, lalu pilih **Periksa kembali**. Jika status tersedia namun UI meminta sambungkan ulang, pastikan `requiresCode` aktif; frontend menolak API lintas-origin tanpa kode. `502` atau tunnel offline: periksa FastAPI pada `127.0.0.1:8080`, port tunnel, koneksi komputer dan kuota. Untuk mencabut akses, hentikan tunnel, ganti kode dan restart backend.

## Analisis lampiran dan korpus referensi

Ruang chat memerlukan Google AI untuk setiap permintaan ke agen dokumen. Gemini Decision memilih alur yang tersedia dari pertanyaan, pertanyaan sebelumnya, dan metadata berkas terpilih. Python menghitung agregat dan tren dari baris tabel dengan `Decimal`. Gemini Hydrogen menulis narasi berdasarkan bukti dan dapat mengusulkan panggilan fungsi grafik. Gemini Embedding 2 menambahkan pemeringkatan semantik bila vektor lampiran tersedia. Saat model yang dibutuhkan tidak tersedia, pengguna menerima status kegagalan dan dapat mencoba kembali. [Pemilihan operasi](upload_decisions.py) · [Pencarian dan jawaban lampiran](uploads.py) · [Perhitungan tabel](TABULAR.md#tabel-unggahan)

API korpus referensi menggunakan indeks dan rute terpisah untuk pengujian mesin pencarian dan kueri terstruktur.

1. Pertanyaan seri waktu yang didukung memakai filter tanggal dan sumber tersendiri. Untuk pertanyaan laporan yang dirutekan ke Google, Gemini Decision memilih satu dari tujuh kategori. Model generatif mengisi parameter kategori tersebut dan Pydantic memeriksa skema. Jika kategori dan rencana akhir berbeda, jawaban meminta pengguna memperjelas pertanyaan. Pengujian deterministik korpus dapat mengirim rencana tervalidasi langsung. [Decisions API](https://aistudio.google.com/docs/decisions-api) · [Router model](gemini.py) · [Agen referensi](agent.py)
2. Backend menjalankan SurrealQL berparameter untuk membaca fakta, membandingkan periode dan emiten, atau membuat peringkat. Peringkat perubahan nominal memakai relasi `previous_period`. Setiap angka menyertakan alamat sheet dan sel. [Metode Excel](TABULAR.md)
3. Agen dapat membuka katalog, mengambil sampai empat potongan dari halaman tertentu, atau mencari kutipan. Pencarian menyaring dokumen menurut emiten lalu menggabungkan peringkat BM25 dan HNSW. Perbandingan paparan dua emiten mengambil hingga dua halaman per emiten. Penyaringan tahun investigasi memakai tahun publikasi minimum. Periksa isi halaman untuk memastikan tahun yang dibahas.
4. Sintesis menerima kutipan terpilih dan harus menyertakan ID yang mendukung jawaban. Backend memeriksa ID serta beberapa batas isi dan tetap mengembalikan kutipan saat sintesis gagal. Baca kutipan untuk menilai dukungan terhadap penjelasan. Perintah “Buka sumber [1]” dan “Kembali ke Excel tadi” membaca ulang bukti tanpa memanggil model saat rujukannya tersedia.

## Penyimpanan dan pencarian bukti

SurrealDB embedded menyimpan fakta, dokumen, emiten, potongan halaman, dan seri ARPU. Relasi `sourced_from`, `published`, dan `contains_chunk` mengikat hasil dengan sumber. Tahun fiskal dan tahun terbit tersimpan terpisah. [Skema indeks](store.py)

Pencarian korpus PDF memakai vektor 192 dimensi dari hashing kata serta padanan kata Indonesia–Inggris. Kandidat HNSW tetap memerlukan kecocokan kata atau padanan pada teks. Hasil BM25 dan vektor digabungkan melalui *reciprocal rank*. Pada snapshot lengkap, pencarian “surya” dapat menemukan “solar” di halaman 3 MTEL. Kemampuan menangani parafrasa bebas belum diukur. [Pengujian indeks](test_store.py)

Dari `data/index/evidence.json` dan seri ARPU publik, aplikasi mengisi indeks `data/index/spektrum.surrealkv` saat API korpus referensi pertama kali diminta. Jalur unggahan bekerja secara mandiri. Tetapkan `SPEKTRUM_DB` ke direktori indeks persisten yang dapat ditulis akun layanan, misalnya `/var/lib/spektrum/spektrum.surrealkv`. Perubahan snapshot atau skema memakai database logis tersendiri. Aplikasi memakai kembali indeks yang cocok setelah restart dan, setelah aktivasi berhasil, mempertahankan versi aktif serta versi yang terakhir diaktifkan sebelumnya jika tersedia. Jika impor referensi gagal, permintaan korpus tersebut gagal. Untuk memulihkan indeks, jalankan paket dengan snapshot yang diinginkan dan direktori indeks baru.

## Lampiran

FastAPI menyimpan berkas asli, hasil ekstraksi, dan embedding lampiran dalam direktori SurrealKV di sebelah direktori indeks, dengan akhiran `-uploads`. Akun layanan harus dapat menulis keduanya. Percakapan menyertakan token saat meminta data lampiran. Menghapus percakapan dari bilah samping menghapus rekaman lampiran terkait dan riwayat di tab.

| Pengaturan | Nilai |
| --- | --- |
| Ukuran berkas | Maksimal 8 MiB |
| Cakupan ekstraksi | Maksimal 120 potongan per dokumen, 80 halaman PDF atau 80 slide, dan enam panggilan pemrosesan visual |
| Lampiran per percakapan | Maksimal delapan dokumen |
| Lampiran aktif per instance | 64 secara default, diatur dengan `SPEKTRUM_MAX_UPLOADS` |
| Masa simpan | 168 jam secara default, diatur dengan `SPEKTRUM_UPLOAD_TTL_HOURS` |

Aplikasi memeriksa masa simpan saat membaca dokumen dan membersihkan rekaman kedaluwarsa pada startup atau unggahan. Untuk memperbarui indeks spreadsheet lama ketika antarmuka meminta, unggah kembali berkas di percakapan semula.

Sebagai bagian dari alur unggahan, server mengekstrak teks dan tabel dari PDF berteks, DOCX, PPTX, XLSX, CSV, TSV, Markdown, dan TXT. Pasang LibreOffice dan sediakan `soffice` pada PATH akun layanan untuk mengonversi DOC dan PPT lama. Server menggunakan Gemini untuk membaca gambar dan halaman pindai serta membuat indeks semantik dengan Gemini Embedding 2. [Panduan lampiran](../docs/PANDUAN.md#menganalisis-lampiran)

## Membangun ulang paket dan indeks

Jalankan `python -m backend.bundle` dengan interpreter `.venv` untuk membangun ZIP. Paket bawaan berisi aplikasi. Untuk membuat paket terpisah yang menyertakan korpus dan snapshot lokal, jalankan `python -m backend.bundle --with-reference` setelah menyiapkan `data/reference/`.

Untuk mengaktifkan snapshot dengan ekstraksi PDF lengkap pada instance sendiri, sediakan lima workbook dan lima PDF sesuai manifest di `data/raw/idx/` pada direktori aplikasi, lalu jalankan perintah berikut dan mulai ulang layanan.

```sh
.venv/bin/python -m backend.pdf_index --ocr
.venv/bin/python -m backend.build
```

Ekstraksi arsip PDF membutuhkan Poppler. Opsi `--ocr` menggunakan Windows OCR pada Windows atau Tesseract pada Linux. Di Linux, `OCR_LANG` memilih paket bahasa yang terpasang. Aplikasi dapat melayani indeks yang sudah dibangun tanpa alat ekstraksi tersebut. Kedua edisi snapshot memuat 70 fakta keuangan. Manifest lokal ada di `data/reference/sources.json` dan `data/reference/passages.json`.

Paket referensi opsional menyertakan ekstrak dan dokumen olahan dari `data/reference/`. Untuk menyediakan salinan dokumen penerbit melalui rute `/evidence/`, simpan workbook dan paparan sesuai manifest di `data/raw/idx/` dan dokumen arsip tambahan di `data/raw/telkom/`. Pertahankan nama berkas dari katalog. Katalog lokal ada di `data/reference/telkom-library.json`.
