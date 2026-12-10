# Penyimpanan lokal Spektrum

Ruang chat tidak membaca isi folder ini sebagai sumber. Percakapan baru dimulai kosong. Untuk membahas dokumen, pilih **Unggah dokumen** dalam percakapan yang dituju, lalu centang lampirannya pada panel **Sumber**.

- **Data aplikasi.** Secara default `data/index/` menampung penyimpanan persisten SurrealDB untuk unggahan. Backend mengisi folder ini saat menerima unggahan, lalu mengelompokkan berkas asli dan hasil ekstraksi berdasarkan identitas percakapan. Pilihan lampiran di panel **Sumber** menentukan apa yang dibaca untuk menjawab.
- **Arsip lokal lama.** Jika ada, `data/raw/` dan `data/reference/` menyimpan salinan bahan uji dan hasil ekstraksi dari alur demo sebelumnya. Bahan presentasi dan hasil benchmark baru disimpan di `catatan-lokal/`. Git mengabaikan isi folder database, arsip, dan catatan lokal tersebut.
- **Pembaruan.** Pertahankan salinan asli Anda. Jika PDF/XLSX lama dapat dibuka tetapi ditolak saat ditanya, unduh aslinya bila diperlukan lalu unggah ulang berkas asli pada percakapan yang sama untuk membuat indeks dari isinya. Jangan menyalin potongan, vektor, atau jawaban lama ke indeks baru.

[Konfigurasi penyimpanan dan retensi](../backend/VM.md#penyimpanan-lampiran) · [Mengelola berkas percakapan](../docs/PANDUAN.md#menyimpan-dan-menghapus)
