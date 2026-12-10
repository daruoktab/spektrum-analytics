# Panduan Spektrum

Buka **Ruang chat** dari beranda. Mengunggah, membuka, dan membahas berkas memerlukan koneksi ke FastAPI dan Gemini. Jika diminta, masukkan **Kode akses** pada layar **Ruang analisis belum aktif**, lalu pilih **Periksa kembali**. Pada GitHub Pages tanpa API, beranda dan diagram dapat dibaca, tetapi ruang chat tidak terbuka. [Beranda](index.html) · [Buka ruang chat](chat.html)

## Menganalisis lampiran

1. Klik **Unggah dokumen** dan pilih hingga delapan berkas per percakapan, masing-masing maksimal 8 MiB. Tunggu hingga pembacaan selesai.
2. Buka **Berkas percakapan** untuk melihat koleksi menurut format. Klik **Buka** untuk membaca Markdown dengan judul dan tabelnya atau memilih lembar kerja Excel. Tabel menampilkan koordinat sel asli dan bisa digeser ke samping pada layar kecil. Anda juga bisa mengunduh berkas asli. [Buka koleksi](chat.html#berkas)
3. Pilih percakapan di bilah samping untuk kembali ke chat. Di panel **Sumber**, centang berkas yang ingin disertakan. Minta agen mencari informasi dalam satu dokumen atau membandingkan beberapa sumber.
4. Tekan nomor kutipan pada jawaban untuk membuka bagian yang dirujuk. Dari rincian grafik, pilih nomor baris untuk mencocokkan titik pada grafik dengan nilai di tabel. Anda juga bisa mengetik “Buka sumber [1]” dalam pertanyaan lanjutan.

Spektrum menerima tabel XLSX, CSV, dan TSV, dokumen PDF, DOCX, Markdown, dan TXT, serta presentasi PPTX. Format DOC dan PPT lama dapat dibaca jika server menyediakan LibreOffice. Pembacaan teks pada JPG, JPEG, PNG, serta materi visual dalam dokumen yang didukung menggunakan Google AI.

Spektrum membaca teks PDF digital dan menyusunnya sebagai Markdown per halaman. Hydrogen menata judul, paragraf, dan daftar hingga tiga halaman digital yang memenuhi batas ukuran per unggahan, tanpa menulis ulang teks sumber. Tabel dan gambar yang dikenali tetap terpisah dengan lokasi asalnya. Jika penataan tidak bisa dipakai, pembaca tetap menampilkan hasil ekstraksi asli. Pada halaman pindai atau gambar, Hydrogen menyalin dan menata teks pada panggilan OCR yang sama. Untuk hitungan kolom, Spektrum memakai baris dari tabel terstruktur. Pada workbook BEI yang dikenali, Anda juga dapat meminta nilai, sel, dan perubahan untuk satu metrik di dua tahun fiskal yang disebutkan.

Satu lembar kerja dapat memuat beberapa tabel serta gambar tertanam. Pada workbook tahunan BEI yang dikenali, pembaca menampilkan tujuh grid dengan nilai dua tahun fiskal dan alamat sel asli. Isi tambahan dari lembar yang terlihat dapat dicari sebagai teks dalam batas indeks. Buka **Catatan pembacaan berkas** untuk melihat bagian yang dilewati atau cakupan yang dibatasi.

Untuk menyimpan hasil pembacaan PDF, buka berkas dan pilih **Unduh halaman** atau **Unduh Markdown**. Jika hasil pembacaan memuat visual, tombol **Markdown + gambar** mengunduh paket ZIP dengan gambar terpilih. Unggah ulang PDF lama di percakapan yang sama agar bisa dibaca dengan versi terbaru.

## Menghitung angka dan membaca tren

Untuk menghitung satu kolom, gunakan nama kolom pada tabel, misalnya “Berapa total kolom Jumlah Pesanan?” atau “Berapa rata-rata kolom Waktu Proses?”. Spektrum juga dapat mencari nilai minimum dan maksimum. Perhitungan memakai baris detail tabel dan melewati baris ringkasan yang dikenali.

Untuk tabel dengan kolom tahun dan satu nilai per tahun, coba “Jelaskan tren Jumlah Pesanan menurut tahun”. Spektrum mengurutkan tahun dan menampilkan perubahan terakhir beserta grafik dan baris sumber. Anda juga dapat meminta grafik garis dari seri waktu atau grafik batang untuk membandingkan kategori jika kolom yang diperlukan tersedia.

## Agen dokumen dan Google AI

Gemini Decision memilih tindakan berdasarkan pertanyaan dan sumber yang Anda pilih. Jika perlu menyusun jawaban, Decision juga memilih Flash-Lite untuk tugas singkat atau Hydrogen untuk analisis yang lebih mendalam. Saat menjelaskan tren, Spektrum dapat menghitung perubahan dari tabel dan mencari keterangan di laporan. Jika bukti awal dari PDF belum cukup, Decision dapat menilai usulan pemeriksaan tambahan sebelum agen menjawab.

Google dapat menerima isi berkas untuk indeks semantik, OCR, atau penataan Markdown, serta pertanyaan, konteks percakapan, kutipan, dan gambar yang diperiksa saat menjawab.

Jika ruang chat tertutup karena koneksi terputus atau Gemini tidak tersedia, pilih **Periksa kembali** pada layar **Ruang analisis belum aktif**. Pemeriksaan ini tidak mengirim ulang berkas atau pertanyaan. Setelah ruang terbuka, cek **Berkas percakapan** sebelum mengunggah ulang agar berkas tidak terkirim dua kali. Jika pertanyaan masih memerlukan jawaban, periksa drafnya lalu pilih **Kirim pertanyaan**. **Berhenti menunggu** mempertahankan draf pertanyaan; permintaan yang sudah sampai ke server mungkin masih diproses.

## Menyimpan dan menghapus

Riwayat dan identitas percakapan tersimpan dalam sesi tab. Server menyimpan berkas asli dan hasil pembacaan selama tujuh hari secara default. Jika unggahan lama belum memiliki salinan asli yang dapat diunduh atau perlu indeks baru, unggah kembali berkas tersebut di percakapan yang sama.

Untuk menghapus percakapan, klik ikon tempat sampah di samping judulnya, periksa nama dan nomor urutan pada konfirmasi, lalu setujui. Aplikasi juga menghapus lampiran percakapan tersebut.
