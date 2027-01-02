# Folder prompt: cara pakai

Di chat baru, lampirkan ZIP proyek terbaru lalu tulis saja keinginanmu dengan kalimat biasa, atau **«buka folder prompt, lalu kerjakan …»** dengan kode di bawah.

Untuk Claude: baca `CLAUDE.md` (keputusan pemilik), `SUDAH-ADA.md` (yang sudah ada), `STATUS.md` (angka terbaru), lalu berkas tugasnya. Skrip siap pakai: `tools/pembuat/BACA-SAYA.md`. Kerjakan, lalu perbarui «Sisa» di berkas itu. Jangan membuat berkas prompt baru bila tugasnya sudah punya tempat.

| Permintaan pemilik | Berkas |
|---|---|
| «buatkan kosakata level X», «cocokkan dengan ujian» | `kosakata-level.md` |
| «+1.000 kosakata di bahasa paling sedikit», «kosakata khas» | `kosakata-level.md` §1c |
| «+50 grammar di bahasa paling sedikit» | `bahasa-sekali-jalan.md` §3 butir d5 |
| «tambah grammar level X di bahasa Y» | `bahasa-sekali-jalan.md` §2–§3, lalu `bahasa-<Y>.md` |
| «lanjutkan kalimat grammar» bahasa lama (en nl de eo ja zh) | `kalimat-grammar.md` |
| «perbaiki warna sorotan» | `audit-grammar.md` |
| «pecah kartu grammar» | `pecah-makna-grammar.md` |
| «tambah clue», «jangan tertukar» | `clue-kosakata.md` |
| «lanjutkan polyglot», «tambah kawan palsu» | `poliglot.md` |
| «kembangkan game X di bahasa Y» | `game-baru.md` |
| «siapkan Supabase» | `database-supabase.md` |
| «apa yang masih kurang?» | `temuan-kekurangan.md`, `STATUS.md` |
| Play Store | `playstore-00-tutorial-manual.md` (bagian pemilik), `playstore-01` … `07` |
| Bahasa baru ke-15, atau kode per bahasa | `bahasa-peta-infrastruktur.md` |
| Memakai sumber luar apa pun | `hak-cipta.md` (wajib) |

Per bahasa: `bahasa-korea.md`, `bahasa-rusia.md`, `bahasa-turki.md`, `bahasa-tagalog.md`, `bahasa-portugis.md`, `bahasa-arab.md`, `bahasa-prancis.md`, `bahasa-spanyol-meksiko.md`. Kode lama ko1–ko4, ru1–ru4, dan seterusnya sudah digabung ke sini; tahap 1 sampai 3 semuanya selesai.

## Urutan berikutnya
1. Asal isi en dan nl (`playstore-05-privasi-lisensi.md` butir 3): menahan penjualan. Perlu keterangan pemilik.
2. «Jangan tertukar» untuk grammar 8 bahasa baru (sudah ditawarkan ke pemilik).
3. Grammar level berikutnya: B2 untuk fr es ru tr pt ar (tl batch kedua), TOPIK 5 untuk ko. B1 sudah ada di semuanya. «Useful for polyglot» berikutnya: level 4.
4. Bahasa lama: kalimat ja N1, kalimat yang kurang dari 15, warna sorotan, lalu en A2–C2.
5. Soal Grammar Cloze 8 bahasa baru. 6. Tinjauan penutur asli.

`arsip-prompt-lama.md` hanya riwayat; tidak perlu dibaca. Prompt yang digabung di 9.43.1 masih ada utuh di ZIP 9.43.0.
