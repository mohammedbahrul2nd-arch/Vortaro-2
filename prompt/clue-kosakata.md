# Clue kosakata mirip

Hak cipta: `hak-cipta.md`.

## Format penulisan (9.39.0, semua bahasa)
Clue diurai `docs/js/klu.js` menjadi nuansa, contoh, dan kata yang rawan tertukar. Tulis dengan salah satu bentuk ini, dipisah titik atau titik koma:
- `Toko alat kecantikan (obat bebas terbatas)` = nuansa. Jangan hanya mengulang arti kartu.
- `nuansa: contoh asing` = nuansa + contoh. `«arti lain»: kata asing` atau `kata asing = arti` = kata yang rawan tertukar.
- `Lawan: …`, `Kata sifatnya: …`, `Jamak: …`, `Mirip …` = info tambahan, hanya tampil di belakang.
Jangan menaruh jawaban di bagian nuansa: bagian yang membocorkan jawaban otomatis tidak ditampilkan di depan. Kartu tanpa clue memakai kata lain yang artinya sama («Bukan …»).
Belum ada: kelompok «Jangan tertukar» untuk kartu grammar 8 bahasa baru. Calonnya ada di «Sisa» tiap `bahasa-*.md`; bentuk datanya `grammar_tertukar.json` (kelompok, nama, kode kartu, catatan).

## Alur bahasa lama (en nl de eo ja zh)
1. `node tools/vclue_cari.js nl B1` mencetak calon: satu konsep lebih dari satu kata, arti sama, lalu arti mirip. `*` = sudah ber-clue.
2. Tulis batch JSON di /tmp: `{"Arti Indonesia|kata": "nuansa: contoh"}`. Kunci disalin PERSIS dari hasil pencari (huruf besar kecil ikut). 20–200 huruf.
3. `python3 tools/vclue_tambah.py nl batch.json`, lalu rakit.
Bahasa baru: `tools/clue_tangan.txt` lalu `python3 tools/clue_baru.py --pasang`. Kata Jepang yang sama artinya: `node tools/jb_cari.js` untuk kartu grammar.

Isi: bedakan kasus, ragam, tingkat sopan, transitif atau intransitif, gender, preposisi, ejaan ganda. Ragu = lewati. Kata tunggal yang jelas tidak perlu clue.

## Progres (jumlah terbaru: `STATUS.md`)
- SELESAI, jangan disisir lagi: nl A1–A2, de A1–B1, ja N5–N4, kelompok arti-sama ja N3, semua kata kembar di 8 bahasa baru.
- BERIKUTNYA: nl B1, de B2, sisa arti mirip ja N3, lalu N2. en, zh, eo lewat kolom catatan kosakata.
