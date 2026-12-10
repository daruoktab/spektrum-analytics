# Panduan Spektrum

Buka **Ruang chat** dari beranda. Mengunggah, membuka, dan membahas berkas memerlukan koneksi ke FastAPI dan Gemini. Jika diminta, masukkan **Kode akses** pada layar **Ruang analisis belum aktif**, lalu pilih **Periksa kembali**. Pada GitHub Pages tanpa API, beranda dan diagram dapat dibaca, tetapi ruang chat tidak terbuka. [Beranda](index.html) · [Buka ruang chat](chat.html)

**Sedang memakai backend mana?** Lihat **Layanan aktif** di ruang chat. Jika kedua layanan didaftarkan, Spektrum mencoba laptop lebih dulu. Jika laptop tidak tersedia, Spektrum mencoba VPS. Di jaringan yang diizinkan pengelola VPS, tidak perlu mengetik kode Spektrum. Berkas, riwayat, dan draf tetap terpisah per server. Jika sambungan putus di tengah proses, unggahan atau pertanyaan tidak dikirim ulang ke server lain; periksa layanan aktif dan koleksi sebelum mencoba lagi.

## Menganalisis lampiran

Setiap percakapan dimulai kosong. Hanya berkas yang sudah diunggah, masih berlaku, dan dicentang di percakapan ini yang dapat menjadi sumber jawaban tentang berkas.

1. Klik **Unggah dokumen** dan pilih hingga delapan berkas per percakapan, masing-masing maksimal 8 MiB. Tunggu hingga pembacaan selesai.
2. Buka **Berkas percakapan** untuk melihat koleksi menurut format. Klik **Buka** untuk membaca Markdown dengan judul dan tabelnya atau memilih lembar kerja Excel. Tabel menampilkan koordinat sel asli dan bisa digeser ke samping pada layar kecil. Anda juga bisa mengunduh berkas asli. [Buka koleksi](chat.html#berkas)
3. Pilih percakapan di bilah samping untuk kembali ke chat. Di panel **Sumber**, centang berkas yang ingin disertakan. Minta agen mencari informasi dalam satu dokumen atau membandingkan beberapa sumber.
4. Setelah pertanyaan dikirim, status di bawah pesan menunjukkan apa yang sedang dikerjakan, misalnya mencari kutipan atau menghitung dari tabel. Tekan nomor kutipan pada jawaban untuk membuka bagian yang dirujuk. Dari rincian grafik, pilih nomor baris untuk mencocokkan titik pada grafik dengan nilai di tabel. Anda juga bisa mengetik “Buka sumber [1]” dalam pertanyaan lanjutan.

Spektrum menerima tabel XLSX, CSV, dan TSV, dokumen PDF, DOCX, Markdown, dan TXT, serta presentasi PPTX. Format DOC dan PPT lama dapat dibaca jika server menyediakan LibreOffice. Pembacaan teks pada JPG, JPEG, PNG, serta materi visual dalam dokumen yang didukung menggunakan Google AI.

Spektrum membaca teks PDF digital dan menyusunnya sebagai Markdown per halaman. Hydrogen menata judul, paragraf, dan daftar hingga tiga halaman digital yang memenuhi batas ukuran per unggahan, tanpa menulis ulang teks sumber. Tabel dan gambar yang dikenali tetap terpisah dengan lokasi asalnya. Jika penataan tidak bisa dipakai, pembaca tetap menampilkan hasil ekstraksi asli. Pada halaman pindai atau gambar, Hydrogen menyalin dan menata teks pada panggilan OCR yang sama. Untuk hitungan kolom, Spektrum memakai baris dari tabel terstruktur.

Satu lembar kerja dapat memuat beberapa tabel serta gambar tertanam. Pembaca memakai batas tabel, header, tipe dan koordinat sel pada berkas yang diunggah. Buka **Catatan pembacaan berkas** untuk melihat bagian yang dilewati atau cakupan yang dibatasi.

Untuk menyimpan hasil pembacaan PDF, buka berkas dan pilih **Unduh halaman** atau **Unduh Markdown**. Jika hasil pembacaan memuat visual, tombol **Markdown + gambar** mengunduh paket ZIP dengan gambar terpilih. Unggah ulang PDF lama di percakapan yang sama agar bisa dibaca dengan versi terbaru.

## Menghitung angka dan membaca tren

Untuk menghitung satu kolom, gunakan nama kolom pada tabel, misalnya “Berapa total kolom Jumlah Pesanan?” atau “Berapa rata-rata kolom Waktu Proses?”. Spektrum juga dapat mencari nilai minimum dan maksimum. Perhitungan memakai baris detail tabel dan melewati baris ringkasan yang dikenali.

Untuk tabel dengan kolom tahun dan satu nilai per tahun, coba “Jelaskan tren Jumlah Pesanan menurut tahun”. Spektrum mengurutkan tahun dan menampilkan perubahan terakhir beserta grafik dan baris sumber. Anda juga dapat meminta grafik garis dari seri waktu atau grafik batang untuk membandingkan kategori jika kolom yang diperlukan tersedia.

Untuk pertanyaan lanjutan, pertahankan pilihan berkas yang memuat buktinya. Riwayat membantu agen memahami rujukan seperti “periode sebelumnya”; angka jawaban lama bukan pengganti sel atau kutipan yang masih dapat diperiksa. Untuk memeriksa identitas, satuan atau periode yang pernah disebut, minta agen memeriksa kembali **label dan nilai pada dokumen**, lalu buka kutipannya. Jika sumber telah dihapus, kedaluwarsa, atau tidak lagi dipilih, pilih kembali sumber yang sesuai atau unggah ulang.

## Agen dokumen dan Google AI

Gemini Decision memilih tindakan berdasarkan pertanyaan dan sumber yang Anda pilih. Jika perlu menyusun jawaban, Decision juga memilih Flash-Lite untuk tugas singkat atau Hydrogen untuk analisis yang lebih mendalam. Saat menjelaskan tren, Spektrum dapat menghitung perubahan dari tabel dan mencari keterangan di laporan. Jika bukti awal dari PDF belum cukup, Decision dapat menilai usulan pemeriksaan tambahan sebelum agen menjawab.

Google dapat menerima isi berkas untuk indeks semantik, OCR, atau penataan Markdown, serta pertanyaan, konteks percakapan, kutipan, dan gambar yang diperiksa saat menjawab.

Selama pertanyaan atau unggahan sedang diproses, tunggu hasilnya. Jika waktu tunggu habis atau koneksi terputus, server mungkin masih memproses permintaan tersebut. Draf pertanyaan tetap tersimpan dan tidak ada pengiriman ulang otomatis.

Jika ruang chat tertutup karena koneksi terputus atau Gemini tidak tersedia, pilih **Periksa kembali** pada layar **Ruang analisis belum aktif**. Pemeriksaan ini tidak mengirim ulang berkas atau pertanyaan. Buka **Berkas percakapan** untuk memeriksa hasil unggahan sebelum mengirim ulang berkas yang belum ada. Jika pertanyaan masih memerlukan jawaban, periksa drafnya lalu pilih **Kirim pertanyaan**.

## Menyimpan dan menghapus

Riwayat dan identitas percakapan tersimpan dalam sesi tab. Server menyimpan berkas asli dan hasil pembacaan selama tujuh hari secara default. PDF/XLSX dari versi lama dapat tetap terlihat di koleksi. Jika pertanyaan ditolak karena perlu indeks baru, unduh salinan asli bila tersedia, lalu unggah kembali berkas itu di percakapan yang sama. Periksa kutipan dan lokasi baru sebelum memakai jawaban berikutnya.

Untuk menghapus percakapan, klik ikon tempat sampah di samping judulnya, periksa nama dan nomor urutan pada konfirmasi, lalu setujui. Aplikasi juga menghapus lampiran percakapan tersebut.
