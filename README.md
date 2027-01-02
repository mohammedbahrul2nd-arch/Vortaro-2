# Vortaro

Aplikasi flashcard kosakata (Mandarin, Jepang, Jerman, Belanda, Inggris, Esperanto, Prancis, Spanyol, Korea, Rusia, Turki, Tagalog, Portugis, Arab) dengan jadwal ulasan SRS,
latihan kalimat, grammar, **pengingat hafalan**, dan bisa dipasang seperti aplikasi biasa (PWA) — gratis lewat GitHub Pages.

- Semua kode ada di folder [`docs/`](docs) (HTML + CSS + JS biasa, tanpa build).
- **Panduan lengkap dari nol: [TUTORIAL.md](TUTORIAL.md)** · Riwayat perubahan: [CHANGELOG.md](CHANGELOG.md)
- Versi terbaru dan riwayatnya: [CHANGELOG.md](CHANGELOG.md)

## Coba di komputer sendiri

```bash
cd docs
python3 -m http.server 8000
# buka http://localhost:8000
```

## Struktur

```
docs/database/        ISI: kosakata, grammar, kalimat, soal game, clue (JSON, dibaca aplikasi; nanti ke Supabase)
docs/                 aplikasi (HTML + CSS + JS biasa, tanpa build; berkas JS di docs/js)
  index.html · sw.js · manifest.webmanifest · css/ · icons/
  js/app.js pustaka.js gram.js ai-class.js ...  inti, Pustaka, grammar, Kelas AI
  js/gamedata-a.js gamedata-b.js                kode mesin game (soalnya di docs/database/game)
tests/                semua_tes.txt (semua tes) + jalankan.js (penjalan) + load.js
tools/                rakit.py (satu perintah penutup), pemasang isi (pasang_kosakata, gram_blok, gsb_build)
prompt/               panduan tugas: README (daftar), SUDAH-ADA (yang sudah ada), STATUS (angka otomatis)
PANDUAN_UPDATE.md     cara menambah game, kartu, soal, fitur
.github/workflows/    reminder-ntfy.yml (opsional)
```

## Data kosakata, grammar, dan kalimat
Satu-satunya sumber: `docs/database/` (cara mengedit: `docs/database/BACA-SAYA.md`).
