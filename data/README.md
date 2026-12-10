# Penyimpanan data lokal Spektrum

GitHub menyimpan kode, antarmuka, dan dokumentasi. Ruang chat dimulai dengan koleksi kosong dan membaca berkas yang diunggah ke percakapan.

| Folder lokal | Isi |
| --- | --- |
| `data/reference/` | Korpus contoh opsional. Berisi manifest, ekstrak Telkom dan BEI, seri ARPU, serta paket contoh. Dipakai oleh API referensi dan pengujian yang memerlukan korpus. |
| `data/raw/` | Salinan asli workbook dan laporan yang dikumpulkan untuk membangun indeks referensi. |
| `data/index/` | Penyimpanan SurrealDB, termasuk data lampiran, serta snapshot dan indeks yang dihasilkan saat aplikasi dijalankan. |

Instalasi baru dapat langsung memakai ruang chat dengan unggahan sendiri. Jika memiliki salinan korpus lama dari `docs/data/`, tempatkan isinya di `data/reference/`. Untuk membangun ulang indeks referensi, simpan workbook dan laporan sesuai manifest di `data/raw/idx/` dan jalankan langkah pada panduan backend. [Pembangunan ulang indeks](../backend/VM.md#membangun-ulang-paket-dan-indeks)
