# Pemrosesan Excel dan agregasi tabel

Spektrum menyimpan isi dan lokasi tabel agar hasil perhitungan dapat diperiksa. Spreadsheet percakapan diproses menurut struktur tabelnya. Workbook tahunan BEI juga memiliki pengenal berdasarkan checksum untuk mengindeks fakta dengan posisi sel yang diketahui.

## Workbook BEI

1. Parser memeriksa SHA-256 setiap workbook terhadap manifest. Sheet `1000000` menyediakan mata uang IDR, satuan juta atau miliar, serta akhir periode FY2025 dan FY2024. [Parser workbook](build.py) · Manifest lokal `data/reference/sources.json`
2. Parser memeriksa sheet konsolidasian `3210000`, `3311000`, dan `3312000` yang tersedia. Header fiskal di B4:C4 menentukan tahun setiap kolom, termasuk jika urutannya bertukar. Neraca menggunakan posisi akhir periode (*instant*), sedangkan laba rugi menggunakan periode pelaporan (*duration*).
3. Mulai baris lima, parser mencocokkan label kolom D dengan kamus tujuh pos, lalu membaca nilai dari B:C. Nilai dalam juta dibagi 1.000. Parser menyimpan nilai dalam miliar rupiah bersama nilai dan satuan asli, label, berkas, sheet, dan sel. Kombinasi tahun dan pos yang berulang ditolak. Setiap workbook harus menghasilkan 14 fakta unik.
4. Snapshot publik mengambil fakta yang sudah diekstrak dari `financials.json`. Snapshot lengkap memeriksa workbook asli. Saat workbook unggahan cocok dengan checksum pada manifest, aplikasi menyimpan tujuh grid asli, masing-masing berisi dua nilai tahun fiskal pada satu baris fisik B:C. Grid mempertahankan header periode, satuan sumber, dan koordinat sel. Kutipan juga menampilkan nilai yang dinormalisasi ke miliar rupiah. Sel dari lembar yang terlihat diindeks sebagai teks tambahan dengan kuota per lembar dalam batas 120 potongan per berkas. Peringatan menyebut cakupan yang dipotong. Fakta lokal `data/reference/financials.json` · [Parser unggahan](ingest.py)
5. SurrealDB memberi fakta indeks unik menurut emiten, tahun, dan metrik, serta menyimpan relasi ke periode sebelumnya dan workbook sumber. Rencana tervalidasi menjalankan SurrealQL berparameter. Peringkat perubahan memakai selisih nominal. Perbandingan antar tahun menampilkan perubahan persentase jika nilai periode awal positif. [Skema indeks](store.py) · [Operasi laporan](tools.py)

Alamat seperti `3312000!B6` dapat muncul pada beberapa workbook. Bukti menyertakan identitas berkas bersama alamat sel, nilai asli, dan satuannya. Fakta lokal `data/reference/financials.json`

## Tabel unggahan

Pada XLSX, Spektrum membaca lembar yang terlihat. Untuk Excel Table bernama, batas tabel berasal dari rentang yang disimpan Excel. Pada sel di luar tabel tersebut, parser menggunakan susunan sel terisi, header, dan pemisah antarkelompok untuk mengenali area data. Satu lembar dapat menghasilkan beberapa tabel. Setiap tabel menyimpan identitas, header, nilai, dan koordinatnya. Catatan di sekitar tabel tetap dapat ditelusuri. CSV dan TSV memakai baris terisi pertama sebagai header. [Pengenalan area tabel](excel_regions.py) · [Parser unggahan](ingest.py)

Setiap potongan tabel untuk pencarian mengulang header. Aplikasi menyimpan nilai bertipe, baris, dan lokasinya untuk perhitungan. Gemini Decision menautkan maksud pertanyaan ke operasi dan kolom yang tersedia, atau meminta pengguna memperjelas pilihan yang ambigu. Python mengumpulkan nilai dari seluruh bagian tabel yang dipilih dan menghitung total, rata-rata, minimum, atau maksimum dengan `Decimal`. Untuk workbook BEI yang dikenali, dua periode dari metrik yang sama bisa berada pada kolom berbeda dalam satu baris. Jika kedua tahun disebutkan, backend dapat menghitung perubahan dalam satuan asli dan mengutip kedua sel. Persentase tidak ditampilkan jika nilai awal nol atau negatif. [Agregator](upload_tables.py) · [Perbandingan fiskal](upload_fiscal.py) · [Pemilihan operasi](upload_decisions.py)

| Isi tabel | Perlakuan |
| --- | --- |
| Dua baris detail bernilai `Rp 1.250,50` dan `Rp 249,50`, diikuti baris `Total` | Totalnya Rp1.500. Bukti menghitung dua nilai detail dan mencatat satu baris ringkasan yang dilewati. |
| Baris berlabel `Subtotal Jawa`, `Grand Total`, atau `Jumlah` | Dilewati jika label ada pada kolom lain dalam baris. Baris dengan formula ringkasan `SUBTOTAL` atau `AGGREGATE` yang dikenali juga dilewati. |
| Teks `1,250.50` dan `12,5%` | Masing-masing dapat dibaca selama formatnya memiliki satu interpretasi. Nilai persen mempertahankan satuannya. |
| Teks `1.234` tanpa konteks tipe | Perhitungan berhenti pada baris tersebut karena pemisah dapat bermakna desimal atau ribuan. Sel Excel numerik memakai nilai dan tipe dari workbook. |
| Satuan bercampur, isi nonnumerik, atau formula tanpa hasil tersimpan | Perhitungan berhenti dan jawaban menyebutkan lokasi baris yang perlu diperiksa. |

Nama dan rentang Excel Table membantu membedakan beberapa tabel yang berdampingan dalam satu lembar. Header bertingkat, pemisahan tabel yang hanya mengandalkan warna, serta subtotal tanpa label atau formula perlu diperiksa pada berkas asli. Formula memakai nilai terakhir yang tersimpan di workbook. Simpan ulang setelah menghitung formula jika cache kosong atau kedaluwarsa. Agregator mencakup satu kolom penuh dari setiap tabel yang cocok.

Gambar pada lembar menyimpan rujukan sel tempatnya ditempel dan dapat dibuka dari pembaca. Untuk grafik Excel, parser mengambil seri, rujukan sel, dan nilai yang tersimpan dalam definisi grafik jika tersedia. Data tabel aslinya tetap menjadi sumber untuk hitungan baru. [Ekstraksi gambar dan grafik](excel_drawings.py)

Untuk tren tahunan, Python mengurutkan data berdasarkan tahun dan menghitung perubahan dari baris sumber. Dalam analisis grafik lain, Gemini 4 Hydrogen dapat mengusulkan panggilan `plot_table`. Backend memvalidasi tabel, kolom, jenis grafik, dan paling banyak satu filter kesetaraan kategori sebelum membaca baris. Pencarian naratif dapat mengutip tabel hasil transkripsi gambar. Perhitungan dan grafik memakai data terstruktur dari tabel asli. [Alur grafik](upload_charts.py) · [Pencarian lampiran](uploads.py)

## Rujukan desain

- Pemilihan label dan sheet sebelum membaca nilai mengikuti prinsip penyempitan konteks pada TableRAG. Evaluasi Spektrum memeriksa pos, lokasi sel, dan aritmetika, sejalan dengan pemisahan penalaran numerik dan dokumen pada FinQA. [TableRAG](https://arxiv.org/abs/2410.04739) · [FinQA](https://aclanthology.org/2021.emnlp-main.300/)
- Untuk memperluas dukungan layout, struktur workbook, header, dan format angka dapat menjadi petunjuk tentang rentang tabel, bersama dengan metadata Excel Table bila tersedia. Data bertipe dan identitas tabel membantu membatasi kueri pada kolom dan baris yang sesuai. [SpreadsheetLLM](https://arxiv.org/abs/2407.09025) · [Excel Table di openpyxl](https://openpyxl.readthedocs.io/en/stable/worksheet_tables.html) · [BIRD](https://arxiv.org/abs/2305.03111)
