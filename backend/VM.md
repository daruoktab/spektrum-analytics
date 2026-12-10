# Menjalankan layanan Spektrum di VM

Paket `dist/spektrum-vm.zip` memuat kode aplikasi FastAPI, antarmuka web, daftar dependensi Python terkunci, dan bundle grafik untuk browser. Paket tidak berisi sumber untuk chat; SurrealDB embedded diisi dari unggahan. Panduan pembangunan paket tersedia di bagian akhir halaman ini.

## Menyiapkan layanan

Pada VM Linux dengan uv dan Python 3.12, ekstrak ZIP dan jalankan perintah berikut dari direktori hasil ekstraksi.

```sh
uv venv --python 3.12 .venv
uv pip sync --python .venv/bin/python backend/requirements.txt
test -f .env || cp .env.example .env
chmod 600 .env
```

Tetapkan `SPEKTRUM_ACCESS_CODE` pada `.env` untuk mengakses operasi analisis dan lampiran. `--vm` mewajibkan kode meski FastAPI mendengarkan pada loopback. Pada mode `code` (default), beranda dan `GET /api/status` terbuka tanpa kode. Ruang chat memerlukan `GEMINI_API_KEY` di `.env` untuk unggahan, akses berkas, dan tanya-jawab. ID model diatur di [configure.py](configure.py), bukan di `.env`. `DECISION_MODEL` memilih operasi dan tingkat model. `FAST_MODEL` menangani tugas ringan, `HYDROGEN_MODEL` menangani penalaran mendalam dan OCR, dan `EMBEDDING_MODEL` menghasilkan vektor pencarian. Setelah mengganti ID, mulai ulang backend. Jika mengganti model embedding, unggah ulang dokumen untuk memperbarui vektornya; pencarian kata tetap tersedia pada indeks lama yang masih didukung. [Contoh konfigurasi](../.env.example)

```sh
.venv/bin/python -m backend.serve --vm --port 8080
```

Tes dijalankan dari checkout sumber, bukan ZIP aplikasi yang tidak memuat suite tes. [CI backend](../.github/workflows/backend.yml) menjalankan tes dengan Python 3.12 dan dependensi terkunci. Jalankan layanan dengan satu worker per direktori SurrealKV. Arahkan reverse proxy HTTPS ke `127.0.0.1:8080` dan kelola proses melalui manajer layanan VM. Beranda tersedia di root domain dan ruang chat tersedia di `/chat.html`. Rute `/api/status` melaporkan mesin penyimpanan, kesiapan indeks lampiran, konfigurasi model Google, dan status wajib kode akses. Berkas yang tersedia pada suatu percakapan ditampilkan di **Berkas percakapan**.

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
- `SPEKTRUM_ACCESS_CODE`: kode acak panjang dan unik dari pengelola kata sandi. Bagikan hanya kepada pengguna yang berwenang. Ini autentikasi bersama, bukan akun per pengguna. CORS sendiri bukan autentikasi.
- `GEMINI_API_KEY`: kunci untuk mengakses Gemini dari server. Ruang chat interaktif memerlukan layanan ini. Unggah hanya berkas yang boleh diproses oleh layanan tersebut.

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

Salin **origin HTTPS publik** dari `Forwarding`, misalnya `https://contoh.ngrok-free.app`. `--inspect=false` menonaktifkan rekaman request pada inspektur lokal. Tunnel mengekspos layanan termasuk status, antarmuka dan beranda statis, bukan hanya `/api/`; dokumen unggahan tidak berada di `docs/`. Mesin, API, dan tunnel harus tetap menyala. Tutup tunnel dengan `Ctrl+C` saat layanan tidak lagi diperlukan. Ngrok menangani lalu lintas tunnel. Ruang chat menggunakan Gemini; isi berkas, pertanyaan, dan kutipan sumber dapat dikirim ke Google.

### 3. Atur Pages dan publikasikan sebagai pemilik repo

1. Pastikan perubahan frontend, helper, dan workflow sudah ada di branch yang akan diterbitkan. Di **Settings → Pages → Build and deployment → Source**, pilih **GitHub Actions**.
2. Di **Settings → Secrets and variables → Actions → Variables**, buat **repository variable** `SPEKTRUM_API_ENDPOINT` berisi origin HTTPS publik atau `https://contoh.ngrok-free.app/api/`. Ini alamat publik, **bukan secret**. Path selain `/api/`, userinfo, query, dan fragment ditolak. Jangan memasukkan kode akses, kunci Google, atau authtoken ngrok. Untuk VPS, tambahkan variable opsional `SPEKTRUM_VPS_ENDPOINT` dengan origin HTTPS berbeda. Bisa memasang salah satu atau keduanya. Alternatif: isi `endpoint` (laptop) dan/atau `vpsEndpoint` di [docs/live-config.json](../docs/live-config.json). Variable mengalahkan nilai file. Kosongkan seluruh alamat untuk edisi statis.
3. Push ke `main` memulai publikasi. Untuk menerbitkan ulang tanpa perubahan kode, gunakan **Actions → Publish Spektrum → Run workflow** pada `main`. Workflow mengetes Node, menyiapkan hanya berkas Git dari `docs/` yang tercantum dalam [daftar aset web](../public-assets.txt), dan menulis konfigurasi publik ke artefak. Bila alamat tunnel berubah, ubah variable dan jalankan ulang workflow; perubahan variable saja tidak mengubah situs yang telah terbit.
4. Buka `https://NAMA.github.io/REPO/chat.html`. Untuk laptop/ngrok, masukkan **Kode akses** dan pilih **Periksa kembali**. Pada VPS dengan gateway terproteksi, tidak ada kode Spektrum yang perlu diketik. Kode hanya dipakai sebagai header `Authorization: Bearer …`, bukan URL atau konfigurasi statis. Untuk menguji alur lengkap, unggah TXT sintetis, buka pratinjau, lalu ajukan pertanyaan yang jawabannya ada di berkas itu.

### VPS tanpa kode Spektrum di browser

Saat membuka ruang, frontend memeriksa laptop lebih dulu. Jika keduanya aktif, laptop tetap dipilih dan meminta kode. Untuk mendemokan VPS, matikan tunnel laptop atau terbitkan konfigurasi VPS saja. Pemilihan terjadi saat menyambung, bukan dengan mengirim ulang pertanyaan atau unggahan ke dua mesin. Penyimpanan kedua backend terpisah; berpindah backend bukan memindahkan riwayat atau berkas.

**Contoh deployment: VPN privat atau daftar IP presentasi**

1. Pengelola VPS menyediakan nama HTTPS dengan sertifikat tepercaya dan membatasi reverse proxy ke perangkat/pengguna yang diizinkan melalui VPN privat. Alternatif saat presentasi di tempat dengan IP publik tetap: izinkan hanya IP keluar jaringan presentasi pada firewall/proxy, dan tolak semua IP lain. Opsi ini memberi akses kepada seluruh pengguna pada IP tersebut, jadi gunakan hanya jika jaringan itu memang dipercaya. Jangan mempercayai `X-Forwarded-For` kiriman klien. Uji dari jaringan lain: API tidak boleh bisa dipakai. Jangan sekadar menambahkan header rahasia pada proxy yang dapat diakses semua orang. Jika akses harus sepenuhnya publik tanpa identitas/jaringan tepercaya, jangan aktifkan mode ini.
2. Di `.env` **VPS saja**, set `SPEKTRUM_ACCESS_MODE=gateway`, `SPEKTRUM_ACCESS_CODE` ke rahasia acak khusus proxy (berbeda dari kode laptop), `GEMINI_API_KEY`, dan `PAGES_ORIGIN` ke origin Pages persis. Jalankan `backend.serve --vm --host 127.0.0.1 --port 8080`. Jangan memublikasikan port FastAPI.
3. Setelah memeriksa akses, reverse proxy **mengganti**, bukan meneruskan, header `Authorization` dari klien menjadi `Bearer <rahasia-internal>` untuk semua `/api/`, termasuk `/api/status`. Simpan nilainya hanya di konfigurasi privat server, jangan mencatatnya di log. Tetapkan `Host` upstream ke hostname publik yang telah divalidasi proxy; teruskan `Origin` asli tanpa menulis ulang. Izinkan preflight `OPTIONS` dari origin Pages; tolak origin browser yang tidak diizinkan sebelum meneruskan operasi. Jangan mengandalkan CORS sebagai kontrol akses jaringan. Frontend tidak mengirim cookie ke API: gateway yang hanya bekerja dengan cookie lintas situs atau redirect login tidak cocok untuk konfigurasi Pages ini.
4. Dari perangkat berizin, `GET /api/status` melalui gateway harus menghasilkan `accessMode: "gateway"` dan `requiresCode: false`; dari luar jaringan yang diizinkan, uji bahwa `POST /api/ready` **ditolak**. Dari VPS, akses langsung ke loopback tanpa header internal juga harus ditolak. Baru daftarkan `SPEKTRUM_VPS_ENDPOINT` dan terbitkan ulang Pages. Bila browser memblokir akses Pages ke alamat jaringan privat, periksa izin jaringan lokal browser, TLS dan DNS, atau sajikan UI pada origin HTTPS VPS melalui gateway yang sama.

**Contoh blok Nginx untuk jaringan presentasi.** Letakkan di dalam `server` HTTPS yang hanya melayani hostname VPS tersebut. Aktifkan aturan `allow` untuk IP keluar yang benar sebelum `deny all`; tanpa `allow`, contoh ini sengaja menolak semua koneksi. Jika ada CDN/load balancer di depan Nginx, terapkan pembatasan di tepi jaringan yang mengetahui IP klien sebenarnya, bukan mengizinkan seluruh rentang IP CDN.

```nginx
location /api/ {
    # allow <IP-keluar-yang-diizinkan>/32;
    deny all;
    proxy_set_header Host $host;
    proxy_set_header Origin $http_origin;
    include /etc/nginx/private/spektrum-auth.conf;
    proxy_pass http://127.0.0.1:8080;
    client_max_body_size 8m;
}
```

File include privat berisi satu direktif `proxy_set_header Authorization "Bearer <rahasia-internal>";` dengan rahasia acak VPS sebenarnya. Batasi hak baca, jangan masukkan file itu ke Git, lalu validasi konfigurasi (`nginx -t`) sebelum reload. Untuk operasi analisis yang panjang, sesuaikan `proxy_read_timeout` dengan waktu pemrosesan server.

### Verifikasi dan diagnosis

Dari root repo, sebelum publikasi, jalankan `node --test test/pages.test.mjs` dan `.\.venv\Scripts\python.exe -m unittest backend.test_pages` (Linux/macOS: `.venv/bin/python`). Uji ini tidak membuka tunnel. Untuk smoke test *setelah* tunnel dinyalakan, jalankan dari PowerShell, ganti dua origin contoh, tanpa menyertakan kredensial:

```powershell
$api = 'https://contoh.ngrok-free.app/api'
$origin = 'https://nama.github.io'
curl.exe -i "$api/status" -H "Origin: $origin" -H 'ngrok-skip-browser-warning: 1'
curl.exe -i -X OPTIONS "$api/ready" -H "Origin: $origin" -H 'Access-Control-Request-Method: POST' -H 'Access-Control-Request-Headers: authorization,ngrok-skip-browser-warning'
curl.exe -i -X POST "$api/ready" -H "Origin: $origin" -H 'ngrok-skip-browser-warning: 1'
```

Dengan autentikasi diaktifkan, harapkan JSON status dengan `model: true`, `uploads: true`, `indexed: true`, dan `requiresCode: true`, preflight `200` dengan `Access-Control-Allow-Origin` persis origin frontend beserta header yang diminta, lalu POST tanpa kode `401`. Linux/macOS menggunakan `curl` sebagai pengganti `curl.exe`. Untuk pengujian POST yang berhasil, gunakan UI dan periksa status HTTP pada Network di DevTools tanpa membagikan header atau tangkapan layar berisi kode.

- HTML peringatan alih-alih JSON: pastikan URL HTTPS tepat dan frontend terbaru. `GET /api/status` dan POST melalui domain ngrok bebas memakai `ngrok-skip-browser-warning: 1`; server mengizinkan header ini pada preflight. Tidak perlu mengandalkan cookie ‘Visit Site’. [Peringatan browser ngrok](https://ngrok.com/docs/pricing-limits/free-plan-limits/#removing-the-interstitial-page)
- Jika ruang chat melaporkan Gemini tidak tersedia, periksa konfigurasi kunci, akses model, dan kuota di server. Setelah masalah ditangani, pilih **Periksa kembali** pada layar **Ruang analisis belum aktif**. Setelah ruang terbuka, periksa daftar berkas sebelum mengunggah ulang, atau kirim kembali pertanyaan yang masih memerlukan jawaban.
- Preflight ditolak: cocokkan `PAGES_ORIGIN` dengan **origin Pages**, bukan alamat ngrok. Restart backend setelah mengubah `.env`. Jangan mengatasi CORS dengan `*` atau menonaktifkan keamanan browser.
- `401` pada `/api/ready`: kode akses belum diberikan atau tidak cocok. Masukkan kode yang benar pada layar **Ruang analisis belum aktif**, lalu pilih **Periksa kembali**. Jika status tersedia namun UI meminta sambungkan ulang, pastikan `requiresCode` aktif; pada jalur laptop frontend menolak API lintas-origin tanpa kode. Pada jalur VPS tanpa kode, periksa izin gateway dan kesesuaian `accessMode`. `502` atau tunnel offline: periksa FastAPI pada `127.0.0.1:8080`, port tunnel, koneksi komputer dan kuota. Untuk mencabut akses, hentikan tunnel, ganti kode dan restart backend.

## Penyimpanan lampiran

SurrealDB embedded menyimpan byte asli, metadata dan potongan hasil ekstraksi (teks, lokasi, tabel, aset visual serta embedding yang tersedia). Identitas percakapan membatasi pembacaan; saat menjawab, server juga membatasi pencarian ke berkas terpilih. Menaruh dokumen dalam direktori server tidak mengunggahnya.

Gunakan satu worker per penyimpanan SurrealKV. `SPEKTRUM_DB` adalah **path dasar**. Backend menambahkan akhiran `-uploads` pada nama terakhir; tanpa konfigurasi, direktori aktifnya `data/index/spektrum.surrealkv-uploads`. Ini mempertahankan lokasi simpan unggahan lama tanpa membuka database lain. Gunakan direktori riil yang dapat ditulis akun layanan, bukan symlink. Hentikan proses pertama sebelum membuka direktori yang sama. Jangan letakkan berkas pengguna atau database di direktori web `docs/`. Simpan kunci API hanya di server. [Konfigurasi lingkungan](../.env.example) · [Penyimpanan dan pengambilan bukti](uploads.py)

| Batas | Pengaturan |
| --- | --- |
| Ukuran berkas | 8 MiB per unggahan |
| Koleksi percakapan | Maksimal delapan lampiran |
| Kapasitas instance | `SPEKTRUM_MAX_UPLOADS`, default 64 lampiran aktif |
| Masa simpan | `SPEKTRUM_UPLOAD_TTL_HOURS`, default 168 jam |

Masa simpan diperiksa di aplikasi. Pembersihan dijalankan saat startup dan saat mengunggah; tindakan hapus di chat membersihkan rekaman percakapan terkait. Pada PDF dan XLSX, pratinjau lama serta salinan asli yang tersedia tetap bisa dibaca, tetapi versi ekstraksi lama ditolak untuk pertanyaan baru (HTTP 409). Untuk memperbaruinya, **unggah ulang byte asli di percakapan yang sama**. Server mengekstrak ulang dengan parser saat ini. Periksa hasil dan kutipan baru; rujukan lama yang tak dapat dicocokkan tidak boleh dianggap bukti baru. Jangan memigrasikan isi dengan menyalin potongan ekstraksi lama. [Panduan lampiran](../docs/PANDUAN.md#menganalisis-lampiran)

## Membangun paket aplikasi

Dari root repo, jalankan `.venv/bin/python -m backend.bundle` (Windows: `.venv/Scripts/python.exe -m backend.bundle`). ZIP berisi kode, dokumentasi dan aset web. Instal dependensi Python sesuai langkah di atas. LibreOffice bersifat opsional dan hanya diperlukan untuk konversi DOC/PPT lama; sediakan `soffice` pada PATH akun layanan.

[Daftar berkas paket](bundle.py) · [Format dan batas parser](TABULAR.md) · [Fitur teknis](../docs/fitur-teknis.md)
