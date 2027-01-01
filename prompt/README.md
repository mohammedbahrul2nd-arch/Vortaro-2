# Folder prompt: cara pakai

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> Keputusan pemilik dan perintah rilis: `CLAUDE.md` di folder utama.

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

Di chat baru, lampirkan ZIP proyek terbaru lalu tulis: **«buka folder prompt, lalu kerjakan ko1»** (ganti ko1 dengan kode di bawah).

Untuk Claude: kode = awalan nama file di folder ini. Baca file itu dan file rujukan yang disebutnya, kerjakan satu batch, perbarui Progres.
Sebelum mengerjakan apa pun soal bentuk kata, baca `bahasa-sekali-jalan.md` §5–6: tabel verba sudah ada di `docs/js/konjug.js`.

| Kode | Isi |
|---|---|
| ko1 → ko4 | Bahasa Korea: infrastruktur, kosakata, grammar, pelengkap |
| tl1 → tl4 | Bahasa Tagalog: infrastruktur, kosakata, grammar, pelengkap |
| ru1 → ru4 | Bahasa Rusia |
| tr1 → tr4 | Bahasa Turki |
| pt1 → pt4 | Bahasa Portugis (Brasil) |
| ar1 → ar4 | Bahasa Arab (MSA) |
| **database-supabase** | memindahkan semua isi ke `docs/database`, lalu Supabase; tahap 1–5 selesai; tulis «siapkan Supabase» bila mau launching |
| **kosakata-level** | kosakata per level semua bahasa baru: keadaan, sumber resmi, alur, temuan. Cukup tulis «buatkan kosakata level X di bahasa Y» |
| **game-baru** | «kembangkan game X di bahasa Y»: cukup tulis kalimat itu, tidak perlu kode |
| **hak-cipta** | aturan memakai referensi, wajib untuk semua tugas isi |
| playstore-01 → 07 | Menuju Play Store (tutorial manual: playstore-00) |

## Status dan urutan berikutnya (9.38.0)
SELESAI di 8 bahasa baru: kosakata A1 dan A2 / TOPIK 1 dan 2 (levelnya sudah dicocokkan ke sumber, isinya belum ditinjau penutur), grammar A1 DAN A2 / TOPIK 1 DAN 2 dengan 15 kalimat dua warna per kartu, 4 game, Pustaka, Kelas AI. Korea juga TOPIK 3 dan 4; Spanyol juga B1 (20 kartu).
Contoh dan penjelasan zh ja de eo sudah ditulis ulang semua (9.38.0). Kerjakan lebih dulu: asal isi en dan nl (`playstore-05-privasi-lisensi.md` butir 3), karena menahan penjualan.
Sesudah itu:
1. **kosakata-level** §2 butir 1: kata tata bahasa paling dasar yang belum punya kartu (ru не она это, ko 것 나 아니다, tr daha lütfen, tl ang mga).
2. Tinjauan penutur asli untuk kartu A2 (daftar kartu dan sumbernya: `DAFTAR-GRAMMAR-A2.md`).
3. Level berikutnya (B1 untuk fr ru tr tl pt ar, B2 untuk es, TOPIK 5 untuk ko): catat dulu nama pola dan levelnya dari sumber ujian (hanya nama, `hak-cipta.md`), baru tulis penjelasan dan kalimat sendiri. Alat: `tools/gram_blok.py`.
4. Soal GCL level terendah.
Cek terbaru: `python3 tools/cek_kalimat_baru.py --status`; angka kosakata: `kosakata-level.md` §1.

`bahasa-sekali-jalan` dan `bahasa-peta-infrastruktur` = rujukan wajib semua bahasa baru.

File lain (`bahasa-*`, `audit-grammar`, dll.) adalah tugas lama atau rujukan.
