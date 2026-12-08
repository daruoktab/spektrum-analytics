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

Tetapkan `SPEKTRUM_ACCESS_CODE` pada `.env` untuk mengakses operasi analisis dan lampiran. `--vm` mewajibkan kode meski FastAPI mendengarkan pada loopback. Antarmuka, status layanan, dan salinan sumber penerbit pada rute `/evidence/` dapat dibuka tanpa kode. Pada `.env`, cukup isi `GEMINI_API_KEY` untuk menyalakan agen dokumen; daftar ID model dikonfigurasi terpusat di [configure.py](configure.py), dan `DECISION_MODEL` (`gemini-decision-1`) secara dinamis memilih dalam satu panggilan apakah permintaan memakai `FAST_MODEL` (`gemini-3.5-flash-lite`) untuk tugas ringan atau `HYDROGEN_MODEL` (`gemini-4-hydrogen`) untuk penalaran/sintesis mendalam (sementara OCR visual memakai `HYDROGEN_MODEL` dan embedding memakai `EMBEDDING_MODEL` = `gemini-embedding-2`). [Contoh konfigurasi](../.env.example)

```sh
.venv/bin/python -m unittest discover -s backend -t .
.venv/bin/python -m backend.serve --vm --port 8080
```

Jalankan layanan dengan satu worker per direktori SurrealKV. Arahkan reverse proxy HTTPS ke `127.0.0.1:8080` dan kelola proses melalui manajer layanan VM. Beranda tersedia di root domain dan ruang chat tersedia di `/chat.html`. Rute `/api/status` melaporkan mesin penyimpanan, kesiapan indeks lampiran, konfigurasi model Google, dan status wajib kode akses. Berkas yang tersedia pada suatu percakapan ditampilkan di **Berkas percakapan**.

## Menghubungkan GitHub Pages

Atur `PAGES_ORIGIN` ke origin situs Pages, misalnya `https://NAMA.github.io`, tanpa path repositori atau garis miring penutup. Di konfigurasi situs, isi `endpoint` dengan `https://DOMAIN-VM/api/`, termasuk garis miring penutup. Terbitkan ulang direktori `docs/`. Peramban menggunakan alamat itu untuk status, lampiran, dan permintaan ke agen dokumen, lalu mengirim kode dari panel **Sumber** melalui header `Authorization`. [Konfigurasi situs](../docs/live-config.json)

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

Ekstraksi lokal tersedia untuk PDF berteks, DOCX, PPTX, XLSX, CSV, TSV, Markdown, dan TXT. Pasang LibreOffice dan sediakan `soffice` pada PATH akun layanan untuk mengonversi DOC dan PPT lama. Pengguna dapat mengelola koleksi dan membuka hasil ekstraksi selama layanan berkas terhubung. Dengan Google AI, server juga dapat membaca gambar dan halaman pindai serta membuat indeks semantik dengan Gemini Embedding 2. [Panduan lampiran](../docs/PANDUAN.md#menganalisis-lampiran)

## Membangun ulang paket dan indeks

Jalankan `python -m backend.bundle` dengan interpreter `.venv` untuk membangun ZIP. Perintah ini menyusun snapshot paket dari data publik di `docs/data/`.

Untuk mengaktifkan snapshot dengan ekstraksi PDF lengkap pada instance sendiri, sediakan lima workbook dan lima PDF sesuai manifest di `data/raw/idx/` pada direktori aplikasi, lalu jalankan perintah berikut dan mulai ulang layanan.

```sh
.venv/bin/python -m backend.pdf_index --ocr
.venv/bin/python -m backend.build
```

Ekstraksi arsip PDF membutuhkan Poppler. Opsi `--ocr` menggunakan Windows OCR pada Windows atau Tesseract pada Linux. Di Linux, `OCR_LANG` memilih paket bahasa yang terpasang. Aplikasi dapat melayani indeks yang sudah dibangun tanpa alat ekstraksi tersebut. Kedua edisi snapshot memuat 70 fakta keuangan. [Manifest workbook](../docs/data/sources.json) · [Manifest paparan](../docs/data/passages.json)

Paket VM menyertakan ekstrak sumber publik dan dokumen olahan dari `docs/`. Untuk menyediakan salinan dokumen penerbit melalui rute `/evidence/`, simpan workbook dan paparan sesuai manifest di `data/raw/idx/` dan dokumen arsip tambahan di `data/raw/telkom/`. Pertahankan nama berkas dari katalog. [Katalog Arsip Telkom](../docs/data/telkom-library.json)
