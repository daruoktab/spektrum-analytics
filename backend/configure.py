"""Pilihan model Gemini. Ubah ID sesuai peran, lalu mulai ulang backend.

Decision memerlukan dukungan Decisions API; embedding memerlukan dukungan
Embed Content. Kunci API disimpan di `.env`, bukan di berkas ini.
"""

# Pemilihan operasi, pemeriksaan visual PDF, dan penilaian bukti (Decisions API).
DECISION_MODEL = "gemini-decision-1"

# Tugas singkat, klarifikasi, olah teks, dan pemilihan kolom grafik.
FAST_MODEL = "gemini-3.5-flash-lite"

# Penalaran lintas sumber, penyusunan jawaban, serta OCR halaman dan gambar.
HYDROGEN_MODEL = "gemini-4-hydrogen"

# Vektor untuk pencarian semantik pada teks unggahan dan pertanyaan.
EMBEDDING_MODEL = "gemini-embedding-2"
# Ukuran vektor indeks tersimpan. Mengubah dimensi memerlukan migrasi indeks.
EMBEDDING_DIM = 768

MODEL_TIERS = {
    "fast": FAST_MODEL,
    "hydrogen": HYDROGEN_MODEL,
}
