# Spektrum di VM

Paket siap dipindahkan adalah `dist/spektrum-vm.zip`. Isinya backend Python, UI, SQLite hasil ingest, dokumen panduan, dan lock dependensi. Kunci Gemini, venv Windows, workbook dan PDF asli tidak dibundel. Mesin pencari membaca potongan PDF hasil ekstraksi asli yang tersimpan dalam SQLite. Arsip ini memuat teks dokumen untuk penggunaan backend; jangan taruh ZIP di folder Pages.

## Menyalakan backend

Pada VM Linux dengan uv dan Python 3.12, ekstrak ZIP ke satu direktori. Dari direktori tersebut:

```sh
uv venv --python 3.12 .venv
uv pip sync --python .venv/bin/python backend/requirements.txt
cp .env.example .env
chmod 600 .env
```

Pemilik VM mengisi `GEMINI_API_KEY` miliknya pada server, `MODEL_ID` untuk router, dan `INTERVIEW_CODE` acak untuk pengunjung. Secara default model yang sama menyusun jawaban PDF. Opsional, `SYNTHESIS_MODEL_ID` memilih model sintesis lain. Aplikasi tidak membuat key, memindahkan kuota, atau membaca kredensial teman dari perangkat lain.

```sh
.venv/bin/python -m unittest backend.test_engine
.venv/bin/python -m backend.serve --vm --port 8080
```

Proses mendengarkan di loopback. Pasang reverse proxy HTTPS pada domain VM menuju 127.0.0.1:8080 dan jalankan proses di bawah service manager VM. UI tersedia di root. Untuk GitHub Pages yang terpisah, isi `PAGES_ORIGIN=https://NAMA.github.io` di environment server dan `endpoint=https://DOMAIN-VM/api/ask` dalam objek JSON pada `docs/live-config.json` di repo Pages. Kode interview dikirim melalui header Authorization. Rotasi kode sesudah presentasi, gunakan kuota provider dan pembatasan request di reverse proxy untuk akses publik. Satu proses worker cukup untuk demo kecil.

Di Windows gunakan `.venv/Scripts/python.exe`. Jalankan `-m backend.serve` untuk presentasi loopback. File sumber asli dapat diletakkan di `data/raw/idx/` agar panel bukti bisa membuka workbook dan halaman PDF lokal. Tanpa sumber fisik, UI menautkan sumber publik pada manifest.

## Keputusan agen

1. SDK `google-genai` menerima pertanyaan, pertanyaan sebelumnya, serta konteks. Gemini mengembalikan JSON berskema; Pydantic memvalidasi operasi, ticker, tahun, metrik dan pasangan emiten. Ini adalah **pemakaian Gemini sebagai router keputusan**, bukan nama produk model khusus.
2. Operasi numerik memilih kueri SQL berparameter. Alat perbandingan, peringkat dan dua emiten berbagi indeks yang sama. Angka dihitung oleh Python dari nilai yang sudah dinormalisasi; setiap nilai memiliki alamat sheet dan sel.
3. Pertanyaan dokumen dapat memilih katalog, membuka halaman eksplisit, atau mencari melalui FTS5/BM25 dengan ekspansi istilah. Katalog memperlihatkan metrik dan periode yang tersedia. Halaman kosong menghasilkan jawaban bukti tidak cukup. Pembukaan halaman mengambil hingga empat potongan pertama; pencarian mengambil hingga empat halaman unik dari dua belas potongan teratas.
4. Investigasi menjalankan alat numerik dan PDF. Bukti PDF historis sebelum tahun analisis tidak dipakai untuk mendukung penyebab pada tahun berikutnya. Tahun terbit hanya menyaring dokumen yang jelas terlalu lama; isi halaman tetap harus diperiksa.
5. Jika ada kutipan, model sintesis menerima potongan terpilih dan harus mengembalikan ID pendukung. Hasil numerik Excel tetap terpisah. Kegagalan sintesis masih mengembalikan kutipan. ID valid membuktikan keberadaan sumber, bukan bahwa klaim merupakan konsekuensi logis dari sumber.
6. Jalur katalog, pertanyaan di luar cakupan dan operasi numerik memakai satu panggilan Gemini; tanya dokumen atau investigasi dengan hasil retrieval memakai maksimum dua. Tidak ada loop agen otonom. Trace dan transaksi memiliki batas yang mudah dijelaskan.

## Apa yang diadaptasi dari JDS

Query gate dan evidence planning menjadi router berskema. Operasi identitas dokumen, schema, SQL, dan bukti halaman menjadi katalog sumber, alat angka, serta FTS/lookup halaman. Survey spreadsheet disempitkan menjadi profil IDX yang dapat diuji; halaman pindai memiliki jalur OCR offline. Orkestrasi job besar, kontrol revisi/publikasi dokumen, model vision lokal, akses tulis ke database dan transport MCP tidak diperlukan pada demo satu pengguna dengan korpus tetap. Menambah LangGraph masuk akal jika ada kebutuhan nyata untuk checkpoint percakapan panjang, pekerjaan paralel, atau persetujuan di tengah eksekusi. Saat ini transisi keputusan bisa dibaca di `agent.py`.

## Riset dan alasan desain Excel

[TableRAG (NeurIPS 2024)](https://arxiv.org/abs/2410.04739) mencari schema dan sel yang relevan sebelum konteks diberikan ke model. Pada lima workbook BEI, kamus tujuh label dan pemilihan sheet neraca/laba rugi memberikan cara terukur untuk membatasi sel kandidat. Ini adaptasi prinsip seleksi konteks, bukan reproduksi benchmark TableRAG.

[FinQA (EMNLP 2021)](https://aclanthology.org/2021.emnlp-main.300/) menyertakan program penalaran acuan untuk pertanyaan keuangan berbasis angka dan teks. Di Spektrum, pemeriksaan dipisahkan menjadi identitas sel, normalisasi satuan, operasi aritmetika, dan kutipan dokumen. Model yang mengutip halaman benar masih bisa menjawab dengan definisi pendapatan yang salah.

[SpreadsheetLLM](https://arxiv.org/abs/2407.09025) membahas representasi spreadsheet beserta struktur dan kompresinya. Workbook dengan banyak region dan merged headers memerlukan interpretasi layout; pengenalan tabel yang benar pada format bebas belum diuji di sini. Profil BEI membaca label, tanggal dan satuan, memeriksa hash sumber, serta menolak pos ambigu. Rumus menggunakan cached value dari workbook. Revisi sumber perlu diperiksa dan diperbarui pada manifest sebelum impor. [SDK Python Google](https://googleapis.github.io/python-genai/) menghubungkan layanan model tanpa model weights lokal.

## Rebuild dan batas deployment

Dari checkout dengan dokumen asli, jalankan `python -m backend.pdf_index --ocr`, `python -m backend.build`, dan `python -m backend.bundle` memakai interpreter venv. Poppler diperlukan hanya saat ekstraksi PDF. Untuk OCR halaman minim teks, Windows menggunakan Windows OCR dan Linux menggunakan Tesseract (pilih bahasa dengan OCR_LANG). Proses serving terhadap database bawaan tidak memerlukan keduanya. openpyxl membaca lima workbook, mata uang IDR, satuan juta/miliar, label di kolom D, serta nilai tahun berjalan/pembanding di B/C. Hasil referensi berisi 70 fakta, 54 halaman dan 68 potongan untuk snapshot ini.
