# Benchmark Spektrum

Jalankan benchmark retrieval sintetis dari root repo dengan lingkungan Python aplikasi. Benchmark mengukur apakah cuplikan yang sudah ditandai sebagai bukti masuk ke paket awal, termasuk perbandingan batas lima dan sepuluh cuplikan. Ia memakai vektor leksikal sebagai pembanding offline dan tidak memanggil Gemini.

```powershell
.venv/Scripts/python.exe -m benchmark.retrieval --details
```

Di Linux/macOS gunakan `.venv/bin/python`. Untuk memeriksa perilaku API dan antarmuka dengan tes regresi, ikuti [langkah pengujian di README](../README.md#pengujian-dan-paket).

## Ruang kerja lokal

- `benchmark/demo/` dapat memuat runner dan skenario demo yang mengandalkan korpus lokal. `benchmark/live/` dapat memuat skrip percobaan melalui Gemini.
- Simpan dokumen sumber, bank soal dan kunci pribadi, serta hasil jawaban dan log di `catatan-lokal/`. Hasil live dapat memuat cuplikan dokumen asli.
- `.gitignore` hanya membuka README ini dan runner sintetis untuk Git. Paket VM dan GitHub Pages memakai daftar tersendiri untuk kode aplikasi dan aset web.
