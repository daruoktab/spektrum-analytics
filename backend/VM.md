# Spektrum di VM

Paket siap dipindahkan adalah `dist/spektrum-vm.zip`. Isinya backend Python, UI, snapshot data untuk SurrealDB embedded, dokumen panduan, dan lock dependensi. Kunci Gemini, venv Windows, workbook dan PDF asli tidak dibundel. Mesin pencari membaca potongan PDF hasil ekstraksi asli yang diindeks dalam SurrealKV. Arsip ini memuat teks dokumen untuk penggunaan backend; jangan taruh ZIP di folder Pages.

## Menyalakan backend

Pada VM Linux dengan uv dan Python 3.12, ekstrak ZIP ke satu direktori. Dari direktori tersebut:

```sh
uv venv --python 3.12 .venv
uv pip sync --python .venv/bin/python backend/requirements.txt
cp .env.example .env
chmod 600 .env
```

Pemilik VM mengisi satu `GEMINI_API_KEY` untuk kedua model dan `INTERVIEW_CODE` untuk pengunjung. Contoh konfigurasi memilih `DECISION_MODEL_ID=gemini-decision-1` dan `MODEL_ID=gemini-4-hydrogen`. Hydrogen juga menyusun jawaban PDF kecuali `SYNTHESIS_MODEL_ID` diisi.

```sh
.venv/bin/python -m unittest discover -s backend -t .
.venv/bin/python -m backend.serve --vm --port 8080
```

Proses mendengarkan di loopback. Pasang reverse proxy HTTPS pada domain VM menuju 127.0.0.1:8080 dan jalankan proses di bawah service manager VM. UI tersedia di root. Untuk GitHub Pages yang terpisah, isi `PAGES_ORIGIN=https://NAMA.github.io` di environment server dan `endpoint=https://DOMAIN-VM/api/ask` dalam objek JSON pada `docs/live-config.json` di repo Pages. Kode interview dikirim melalui header Authorization. Rotasi kode sesudah presentasi, gunakan kuota provider dan pembatasan request di reverse proxy untuk akses publik. Gunakan satu worker FastAPI untuk satu direktori SurrealKV. Semua permintaan berbagi satu engine.

Di Windows gunakan `.venv/Scripts/python.exe`. Jalankan `-m backend.serve` untuk presentasi loopback. File sumber asli dapat diletakkan di `data/raw/idx/` agar panel bukti bisa membuka workbook dan halaman PDF lokal. Tanpa sumber fisik, UI menautkan sumber publik pada manifest.

## Keputusan agen

1. Decisions API memilih satu operasi dari tujuh pilihan dan menghasilkan confidence yang terlihat di panel operasi. Hydrogen menerima pilihan itu lalu mengisi parameter rencana. Pydantic memeriksa skema. Jika kedua model berbeda pendapat tentang operasi, backend meminta klarifikasi. [Decisions API](https://aistudio.google.com/docs/decisions-api) · [Panduan pemilihan model](https://aistudio.google.com/docs/choosing-a-model)
2. Operasi numerik memilih kueri SurrealQL berparameter. Alat perbandingan, peringkat dan dua emiten berbagi indeks yang sama. Angka dihitung oleh Python dari nilai yang sudah dinormalisasi; setiap nilai memiliki alamat sheet dan sel.
3. Pertanyaan dokumen dapat memilih katalog, membuka halaman eksplisit, atau mencari melalui BM25 dan indeks vektor HNSW dengan ekspansi istilah. Katalog memperlihatkan metrik dan periode yang tersedia. Halaman kosong menghasilkan jawaban bukti tidak cukup. Pembukaan halaman mengambil hingga empat potongan pertama; pencarian mengambil hingga empat halaman unik dari dua belas potongan teratas.
4. Investigasi menjalankan alat numerik dan PDF. Bukti PDF historis sebelum tahun analisis tidak dipakai untuk mendukung penyebab pada tahun berikutnya. Tahun terbit hanya menyaring dokumen yang jelas terlalu lama; isi halaman tetap harus diperiksa.
5. Jika ada kutipan, model sintesis menerima potongan terpilih dan harus mengembalikan ID pendukung. Hasil numerik Excel tetap terpisah. Kegagalan sintesis masih mengembalikan kutipan. ID valid membuktikan keberadaan sumber, bukan bahwa klaim merupakan konsekuensi logis dari sumber.
6. Pertanyaan angka umumnya memakai dua panggilan berurutan. Sintesis PDF menambah satu jika ditemukan kutipan. Keputusan awal di luar cakupan berhenti setelah satu panggilan. Perintah persis seperti “Buka sumber [1]” dan “Kembali ke Excel tadi” langsung membaca ulang SurrealDB, dengan nol panggilan model.

## Apa yang diadaptasi dari JDS

Query gate dan evidence planning menjadi router berskema. Operasi identitas dokumen, schema, SQL, dan bukti halaman menjadi katalog sumber, alat angka, serta FTS/lookup halaman. Survey spreadsheet disempitkan menjadi profil IDX yang dapat diuji; halaman pindai memiliki jalur OCR offline. Orkestrasi job besar, kontrol revisi/publikasi dokumen, model vision lokal, akses tulis ke database dan transport MCP tidak diperlukan pada demo satu pengguna dengan korpus tetap. Menambah LangGraph masuk akal jika ada kebutuhan nyata untuk checkpoint percakapan panjang, pekerjaan paralel, atau persetujuan di tengah eksekusi. Saat ini transisi keputusan bisa dibaca di `agent.py`.

| Alur di JDS | Perilaku yang dapat ditunjukkan di Spektrum |
| --- | --- |
| Survey sheet dan identifikasi periode | Importir IDX memeriksa header periode, satuan, tanggal dan label. Bukti menunjuk sheet dan sel fisik, termasuk ketika kolom pembanding bertukar posisi. |
| Registry sitasi dokumen dan halaman | Browser mengirim identitas emiten, file dan halaman dari jawaban terakhir. “Buka sumber [1]” membuka kembali halaman PDF dalam file yang dirujuk. |
| Konteks percakapan dan pemilihan dokumen | Dari hasil Excel, tanyakan “Apa kata paparan soal angka tadi?”. Untuk satu emiten, fakta dibaca ulang dan dikirim ke Hydrogen bersama kutipan. Setelah peringkat, “paparan emiten tertinggi tadi” memakai hasil SQL untuk memilih emiten. |
| Pencarian lintas dokumen | Satu jawaban investigasi dapat memakai workbook dan PDF. Pertanyaan perbandingan dua emiten mengambil maksimal dua halaman per emiten. Sintesis perbandingan memerlukan ID bukti dari keduanya. |

Jejak percakapan hidup di tab dan dihapus jika pilihan emiten atau tahun diganti secara manual. Angka dan kutipan selalu dibaca dari indeks server. SurrealDB embedded membuka database persisten dalam proses Python. [Dokumentasi embedded SurrealDB](https://surrealdb.com/docs/reference/python/concepts/embedded-databases)

## Menyimpan dan memulihkan indeks

Paket VM membawa `data/index/evidence.json`. Saat pertama dinyalakan, FastAPI mengimpor snapshot itu ke `data/index/spektrum.surrealkv` dalam satu transaksi. Tetapkan `SPEKTRUM_DB` ke direktori data persisten yang dapat ditulis user service, misalnya `/var/lib/spektrum/index`. Koneksi embedded tidak membuka port database. Setelah restart dengan snapshot yang sama, backend menggunakan kembali indeks. Revisi isi atau skema memperoleh database logis sendiri di dalam direktori tersebut. Startup yang gagal menghentikan aplikasi dan snapshot sebelumnya tetap bisa dibuka. Untuk memulihkan indeks di mesin baru, salin snapshot dan jalankan paket dengan direktori data baru.

Checkout GitHub juga dapat dijalankan tanpa PDF atau workbook fisik. Bangun snapshot kutipan publik dengan `python -m backend.build --public`. Edisi ini memakai kutipan pendek dari Pages. Paket presentasi lokal memakai potongan lengkap. Fitur numerik membaca 70 fakta pada kedua edisi.

## Menjelaskan SurrealDB saat presentasi

- Tabel bertipe menyimpan fakta konsolidasian, dokumen, emiten dan potongan halaman. Indeks unik mengikat emiten, tahun dan metrik. Relasi `sourced_from` menunjuk workbook, `published` menghubungkan emiten ke dokumen, dan `contains_chunk` menghubungkan PDF ke teks. Tahun terbit tetap terpisah dari tahun fiskal.
- Relasi `previous_period` menghubungkan metrik yang sama untuk emiten yang sama pada dua tahun berturut-turut. Tanyakan “Urutkan emiten menurut kenaikan nominal pendapatan FY2025 dibanding FY2024”. SurrealQL mengambil kedua sel, menghitung selisih dan mengurutkan kelima emiten. EXCL naik Rp8.054,363 miliar dan TLKM turun Rp3.225 miliar.
- Untuk pencarian, graf membatasi dokumen kandidat. Dua kueri memeringkat potongan melalui BM25 dan kemiripan kosinus pada indeks HNSW. Vektor 192 dimensi memakai feature hashing kata dan padanan Indonesia–Inggris di CPU. Hasil khusus vektor harus memiliki kata atau padanan dalam teks. Kedua urutan digabungkan dengan reciprocal rank. Pada snapshot lengkap, pencarian “surya” menemukan kata “solar” di halaman 3 MTEL meski BM25 mengembalikan nol potongan. Tiga halaman acuan diuji dalam `backend/test_store.py`. Kemampuan parafrasa bebas dan peningkatan akurasi terhadap embedding terlatih belum diukur. [Pencarian teks dan vektor SurrealDB](https://surrealdb.com/docs/reference/query-language/functions/database-functions/search)
- Buka panel operasi pada jawaban untuk melihat parameter dan kueri sebenarnya. Peringkat menampilkan sel dari dua tahun. PDF pindai menampilkan nomor halaman, metode ekstraksi, dan tahun terbit.


## Riset dan alasan desain Excel

[TableRAG (NeurIPS 2024)](https://arxiv.org/abs/2410.04739) mencari schema dan sel yang relevan sebelum konteks diberikan ke model. Pada lima workbook BEI, kamus tujuh label dan pemilihan sheet neraca/laba rugi memberikan cara terukur untuk membatasi sel kandidat. Ini adaptasi prinsip seleksi konteks, bukan reproduksi benchmark TableRAG.

[FinQA (EMNLP 2021)](https://aclanthology.org/2021.emnlp-main.300/) menyertakan program penalaran acuan untuk pertanyaan keuangan berbasis angka dan teks. Di Spektrum, pemeriksaan dipisahkan menjadi identitas sel, normalisasi satuan, operasi aritmetika, dan kutipan dokumen. Model yang mengutip halaman benar masih bisa menjawab dengan definisi pendapatan yang salah.

[SpreadsheetLLM](https://arxiv.org/abs/2407.09025) membahas representasi spreadsheet beserta struktur dan kompresinya. Workbook dengan banyak region dan merged headers memerlukan interpretasi layout; pengenalan tabel yang benar pada format bebas belum diuji di sini. Profil BEI membaca label, tanggal dan satuan, memeriksa hash sumber, serta menolak pos ambigu. Rumus menggunakan cached value dari workbook. Revisi sumber perlu diperiksa dan diperbarui pada manifest sebelum impor. [SDK Python Google](https://googleapis.github.io/python-genai/) menghubungkan layanan model tanpa model weights lokal.

## Rebuild dan batas deployment

Dari checkout dengan dokumen asli, jalankan `python -m backend.pdf_index --ocr`, `python -m backend.build`, dan `python -m backend.bundle` memakai interpreter venv. Poppler diperlukan hanya saat ekstraksi PDF. Untuk OCR halaman minim teks, Windows menggunakan Windows OCR dan Linux menggunakan Tesseract (pilih bahasa dengan OCR_LANG). Proses serving terhadap database bawaan tidak memerlukan keduanya. openpyxl membaca lima workbook, mata uang IDR, satuan juta/miliar, label di kolom D, serta nilai tahun berjalan/pembanding di B/C. Hasil referensi berisi 70 fakta, 54 halaman dan 68 potongan untuk snapshot ini.

## Unggahan dari chat

Beranda menyatukan percakapan, analitik emiten (`/#analitik`), studi kasus dan poster arsitektur (`/#arsitektur`). Peramban mengirim file ke FastAPI. Teks hasil ekstraksi dan embedding disimpan dalam direktori SurrealKV saudara dengan akhiran `-uploads`. Berikan izin tulis pada induk direktori tersebut. GitHub Pages perlu endpoint FastAPI HTTPS untuk unggahan. Tanpa endpoint, pengunjung tetap bisa mencoba pertanyaan tentang laporan publik, memilih angka di analitik, dan membaca poster.

Parser modern terpasang dari lockfile uv. Untuk unggahan Word/PowerPoint biner lama (`.doc`, `.ppt`), sediakan executable LibreOffice `soffice` pada PATH user service. PDF, DOCX, PPTX, XLSX, CSV/TSV, Markdown dan TXT dapat memanfaatkan jalur native. Batas demo adalah 8 MiB per file, delapan file per percakapan, 80 halaman PDF/slide, 120 potongan per file, dan maksimal enam transkripsi visual per unggahan. File yang sudah diproses dapat digunakan kembali. UI menampilkan lokasi visual yang dilewati. Angka spreadsheet berasal dari nilai tersimpan pada workbook, termasuk cached value untuk formula yang telah dihitung oleh Excel.

Aktifkan opsi Google pada panel Sumber sebelum mengunggah PDF pindai atau gambar. Satu kunci server melayani Hydrogen dan Gemini Embedding 2. Vektor dibuat per potongan dengan batch berurutan. Pada mode lokal, aplikasi membaca teks, mencari kutipan dan menghitung kolom numerik. Format agregasi yang didukung misalnya “Berapa total kolom Volume?” dan “Rata-rata kolom Nilai”. Format angka dengan simbol atau pemisah ambigu perlu dinormalisasi dahulu.

Penghapusan melalui panel Sumber membersihkan rekaman server dan riwayat tab. Token percakapan adalah kredensial berbasis kepemilikan. Untuk penggunaan multi-tenant perusahaan dengan identitas karyawan, tambahkan SSO dan kebijakan retensi sesuai kebutuhan organisasi.

### Membawa arsip Telkom ke VPS

Paket VM dan GitHub Pages sudah memuat 15 berkas yang dapat dibagikan untuk latihan. Di localhost, enam entri tambahan berasal dari empat dokumen penerbit dan dua petikan presentasi. Untuk memakai entri tersebut di VM, ekstrak arsip lokal `dist/telkom-sumber-lokal.zip` di root proyek. Arsip mempertahankan struktur `data/raw/idx/` dan `data/raw/telkom/`. Backend mengenali nama yang tercantum dalam katalog. Berkas yang tersedia akan muncul sebagai unduhan lokal di beranda yang disajikan FastAPI. Simpan arsip sumber lokal terpisah dari rilis GitHub. [Katalog, URL penerbit dan SHA-256](../docs/data/telkom-library.json)
