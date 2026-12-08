# Panduan Spektrum

Buka **Ruang chat** dari beranda. Mulai percakapan untuk menyiapkan koleksi berkas yang ingin Anda bahas. [Beranda](index.html) · [Buka ruang chat](chat.html)

## Menganalisis lampiran

1. Klik **Unggah dokumen** dan pilih hingga delapan berkas per percakapan, masing-masing maksimal 8 MiB. Tunggu hingga pembacaan selesai.
2. Buka **Berkas percakapan** untuk melihat koleksi menurut format. Klik **Buka** untuk membaca Markdown dengan judul dan tabelnya atau memilih lembar kerja Excel. Tabel menampilkan koordinat sel asli dan bisa digeser ke samping pada layar kecil. Anda juga bisa mengunduh berkas asli. [Buka koleksi](chat.html#berkas)
3. Pilih percakapan di bilah samping untuk kembali ke chat. Di panel **Sumber**, centang berkas yang ingin disertakan. Minta agen mencari informasi dalam satu dokumen atau membandingkan beberapa sumber.
4. Tekan nomor kutipan pada jawaban untuk membuka bagian yang dirujuk. Dari rincian grafik, pilih nomor baris untuk mencocokkan titik pada grafik dengan nilai di tabel. Anda juga bisa mengetik “Buka sumber [1]” dalam pertanyaan lanjutan.

Spektrum menerima tabel XLSX, CSV, dan TSV, dokumen PDF, DOCX, Markdown, dan TXT, serta presentasi PPTX. Format DOC dan PPT lama dapat dibaca jika server menyediakan LibreOffice. Pembacaan teks pada JPG, JPEG, PNG, serta materi visual dalam dokumen yang didukung menggunakan Google AI.

Pada PDF digital, Spektrum mengubah teks asli menjadi Markdown per halaman melalui ekstraksi lokal. Dengan Google AI, Hydrogen dapat menyalin teks dari halaman yang hanya berisi hasil pindai saat berkas diunggah. Bila bukti awal belum cukup saat menjawab, Hydrogen juga dapat memeriksa satu gambar tertanam yang sudah tersimpan dalam berkas terpilih. Angka dari gambar dapat dikutip sebagai hasil transkripsi. Perhitungan kolom memakai baris tabel terstruktur.

Satu lembar kerja dapat memuat beberapa tabel serta gambar tertanam. Pada workbook tahunan BEI yang dikenali, pembaca menampilkan tujuh grid dengan nilai dua tahun fiskal dan alamat sel asli. Isi tambahan dari lembar yang terlihat dapat dicari sebagai teks dalam batas indeks. Buka **Catatan pembacaan berkas** untuk melihat bagian yang dilewati atau cakupan yang dibatasi.

Untuk menyimpan hasil pembacaan PDF baru, buka berkas dan klik **Unduh Markdown**. Judul halaman memisahkan teks dan bagian visual. Pada berkas lama, unggah ulang di percakapan yang sama jika membutuhkan versi Markdown atau komponen yang belum diindeks.

## Menghitung angka dan membaca tren

Untuk menghitung satu kolom, gunakan nama kolom pada tabel, misalnya “Berapa total kolom Jumlah Pesanan?” atau “Berapa rata-rata kolom Waktu Proses?”. Spektrum juga dapat mencari nilai minimum dan maksimum. Perhitungan memakai baris detail tabel dan melewati baris ringkasan yang dikenali.

Untuk tabel dengan kolom tahun dan satu nilai per tahun, coba “Jelaskan tren Jumlah Pesanan menurut tahun”. Spektrum mengurutkan tahun dan menampilkan perubahan terakhir beserta grafik dan baris sumber. Anda juga dapat meminta grafik garis dari seri waktu atau grafik batang untuk membandingkan kategori jika kolom yang diperlukan tersedia.

## Agen dokumen dan Google AI

Google AI diperlukan untuk mengirim pertanyaan ke agen dokumen. Gemini Decision membaca permintaan dan memilih tindakan. Hydrogen dapat menyusun ringkasan, perbandingan, atau penjelasan berdasarkan berkas terpilih atau kutipan dokumen yang Anda tempel. Untuk menjelaskan tren dan kemungkinan penyebabnya, Spektrum dapat mengambil angka dari tabel serta keterangan dari laporan. Jika dokumen hanya menunjukkan perubahan angka, jawaban akan menjelaskan bahwa penyebabnya masih belum diketahui.

Google dapat menerima isi berkas untuk indeks semantik atau OCR, serta pertanyaan, konteks percakapan, kutipan, dan gambar yang diperiksa saat menjawab. Jika agen tidak tersedia, Anda tetap dapat membuka koleksi dan mengelola berkas selama layanan berkas terhubung. Pilih **Periksa koneksi** jika layanan belum terhubung, atau **Coba kirim lagi** jika pengiriman pertanyaan gagal. Untuk percakapan lama yang menyimpan pilihan untuk menonaktifkan Gemini, pilih **Aktifkan Gemini** agar dapat mengirim pertanyaan.

## Menyimpan dan menghapus

Riwayat dan identitas percakapan tersimpan dalam sesi tab. Server menyimpan berkas asli dan hasil pembacaan selama tujuh hari secara default. Jika unggahan lama belum memiliki salinan asli yang dapat diunduh atau perlu indeks baru, unggah kembali berkas tersebut di percakapan yang sama.

Untuk menghapus percakapan, klik ikon tempat sampah di samping judulnya, periksa nama dan nomor urutan pada konfirmasi, lalu setujui. Aplikasi juga menghapus lampiran percakapan tersebut.
