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
docs/                 aplikasi (HTML + CSS + JS biasa, tanpa build; berkas JS di docs/js)
  index.html · sw.js · manifest.webmanifest · css/ · icons/
  js/app.js pustaka.js gram.js ai-class.js ...  inti, Pustaka, grammar, Kelas AI
  js/gamedata-a.js gamedata-b.js                data game (edit langsung)
  js/gamedata-gcl.js gsb-all.js                 DIBANGUN otomatis dari tools/gcl_src & tools/gsb_src
tests/                semua_tes.txt (semua tes) + jalankan.js (penjalan) + load.js
tools/                rakit.py (satu perintah penutup), gsb_*, gcl_*, gsk_apply.py
prompt/               prompt lanjutan, satu file per tugas (hapus bila tugas tuntas)
PANDUAN_UPDATE.md     cara menambah game, kartu, soal, fitur
.github/workflows/    reminder-ntfy.yml (opsional)
```

## Data kosakata
Sumber yang diedit: `tools/data_src/data.js`. Berkas `docs/js/data-{inti,tx,zh,ja,de,eo,nl,en,cek}.js` dibuat oleh `node tools/data_pecah.js` (otomatis lewat `tools/rakit.py`).
