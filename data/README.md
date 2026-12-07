# Sumber data Spektrum

Folder `raw/idx/` berisi salinan lokal lima workbook laporan keuangan tahunan 2025 dan lima PDF paparan publik emiten Indonesia. Salinan lengkap diabaikan Git. Demo yang diterbitkan memakai fakta angka dan ringkasan halaman dengan atribusi sumber.

- [Manifest workbook](../docs/data/sources.json) memuat nama emiten, tautan BEI, nama file dan checksum untuk memeriksa salinan yang sama.
- [Fakta keuangan](../docs/data/financials.json) menyimpan tahun, nilai, satuan asli, nilai dalam Rp miliar, nama sheet, dan alamat sel.
- [Bukti PDF](../docs/data/passages.json) menyimpan ringkasan, nama file, halaman fisik, tahun publikasi, tahun yang dibahas, dan tautan penerbit.

Untuk membuat ulang angka dari lima workbook, jalankan `./scripts/import-idx.ps1` dari root proyek dengan PowerShell 7. Untuk membuka PDF lokal dari panel sumber, nama berkas di `raw/idx/` harus sesuai entri `filename`. Petunjuk menjalankan dan mempresentasikan demo ada di [README proyek](../README.md).
