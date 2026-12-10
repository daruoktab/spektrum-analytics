# Pemrosesan Excel dan agregasi tabel

Spektrum membaca **struktur dan isi berkas yang diunggah**. Dalam indeks, identitas dokumen tetap membedakan dua workbook yang kebetulan memiliki nama lembar dan alamat sel yang sama.

## Tabel unggahan

- **XLSX.** Parser membuka workbook dalam mode baca-saja dan membaca lembar yang terlihat. Rentang Excel Table bernama diambil dari metadata workbook; untuk sel lain, header, sel terisi dan pemisah antarwilayah membantu mendeteksi tabel. Satu lembar bisa berisi beberapa tabel dan teks pendamping. Grid menyimpan header, baris, tipe dan posisi fisik sel. [Parser](ingest.py) · [Pengenalan wilayah](excel_regions.py)
- **CSV/TSV.** Header diambil dari baris terisi pertama; parser memperhitungkan field yang dikutip dan rekaman logis. TSV memakai tab; CSV memilih antara koma dan titik koma berdasarkan konsistensi. Aplikasi memberi peringatan jika penafsiran tidak pasti. [Decoder dan pembaca dialek](ingest.py)
- **Gambar dan grafik Excel.** Relasi dalam workbook menghubungkan objek ke lokasi lembar. Jika tersedia, parser membaca judul/seri, rujukan sel serta nilai cache dalam definisi grafik dan dapat mengekstrak gambar tertanam. Transkripsi visual membantu pencarian narasi; itu bukan pengganti sel asli untuk agregasi. [Drawing dan grafik](excel_drawings.py)
- **Batas.** Header bertingkat, penanda yang hanya bergantung pada warna, atau subtotal tanpa label/rumus bisa tidak dikenali. Formula memakai nilai terakhir yang disimpan, bukan hasil kalkulasi ulang oleh aplikasi. Jika cache kosong atau kedaluwarsa, hitung dan simpan kembali di aplikasi spreadsheet, lalu unggah ulang. Periksa catatan pembacaan bila sebagian isi tak terindeks.

## Hitungan dan tren

Gemini Decision menautkan pertanyaan ke operasi dan kolom yang tersedia; Python membaca **seluruh jendela kolom dalam tabel yang dipilih**, bukan sekadar kutipan teratas pencarian. `Decimal` dipakai untuk total, rata-rata, minimum dan maksimum. Sel kosong dan baris ringkasan yang dikenali (termasuk subtotal berlabel atau rumus ringkasan) dilewati. Format angka yang ambigu, unit bercampur, atau formula tanpa cache dapat menghentikan perhitungan; periksa sel yang ditunjuk. [Agregator](upload_tables.py) · [Pemilihan operasi](upload_decisions.py)

Untuk tren tahunan, aplikasi memerlukan sumbu tahun yang dapat dikenali dan nilai yang terikat ke periode yang diminta. Nilai laporan berasal dari tabel; perubahan tidak membuktikan sebabnya. Untuk penjelasan, pilih juga dokumen yang memuat bukti naratif. Jika header, unit atau cakupan periode tidak cukup jelas, sebutkan tabel, kolom, periode dan satuan alih-alih menganggap hasil otomatis benar.

## Periode fiskal dan tabel lebar

Untuk workbook dengan periode sebagai kolom, parser mencari **metadata yang ditulis di sel** (periode, mata uang, skala/satuan dan, bila ada, identitas entitas), memeriksa label serta header tahun, lalu menghubungkannya dengan nilai numerik, alamat header dan alamat nilai. Metadata lembar diutamakan; informasi umum yang ambigu bukan dasar memilih periode. Pasangan nilai yang memenuhi syarat dapat dibandingkan dari sel aslinya: perubahan nominal dan, bila basis positif, persentase. Jika label, satuan atau pasangan periode tidak dapat dipastikan, gunakan tabel biasa atau perjelas pertanyaan. [Pengenalan metadata](xlsx_profile.py) · [Validasi pasangan sel](upload_fiscal.py)

Untuk bentuk tabel lebar yang didukung, header serta kunci baris mengikat subjek, periode dan ukuran. Ekstrem/selisih atau perbandingan antarmode memerlukan baris dan kolom yang cocok. Kosong bukan angka nol; rasio tanpa penyebut aktual bukan jumlah absolut. Pemeriksaan rekonsiliasi hanya berlaku jika operand yang diperlukan unik dan berasal dari periode, unit serta sel yang sesuai. [Periode](period_metrics.py) · [Rekonsiliasi](upload_reconciliation.py)

## Grafik dan tindak lanjut

Gemini Flash Lite dapat mengusulkan `plot_table` dari katalog tabel: sumbu kategori, kolom numerik, garis/batang, dan paling banyak satu filter kategori persis. Eksekusinya tetap pada backend. Backend memeriksa argumen, unit, label dan nilai dari baris sumber; grafik bukan deret angka buatan model. Kueri PDF yang didukung memakai bukti halaman, bukan sel workbook. Jika tidak ada seri yang dapat diverifikasi, jangan menarik kesimpulan dari grafik yang tidak tersedia. [Grafik tabel](upload_charts.py) · [Pembaca PDF](document_plot.py)

Dari rincian grafik atau jawaban, buka sumber untuk memeriksa baris, sel atau halaman. Pertanyaan lanjutan memakai konteks untuk memilih bukti, bukan menggunakan angka jawaban lama sebagai input baru. Pastikan sumbernya masih dipilih pada percakapan yang sama. [Alur jawaban](uploads.py) · [Panduan pengguna](../docs/PANDUAN.md)
