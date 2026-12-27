# ar2 — Arab MSA: kosakata (kekhasan bahasa)

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

> **Alur, sumber level, dan sisa pekerjaan ada di `kosakata-level.md`.** Berkas ini hanya kekhasan bahasanya.

> Baca dulu `bahasa-peta-infrastruktur.md`, `bahasa-sekali-jalan.md`, dan `bahasa-baru-dasar.md`. Jika belum tuntas, PERBARUI bagian Progres di file ini (jangan buat file prompt baru). Jika tuntas, hapus file ini.

**Prasyarat:** tidak ada (kosakata A1 sudah terpasang).

## Pekerjaan
Kosakata A1, bentuk kata, dan tabel verba SUDAH jadi. Jangan menerjemahkan, menulis ulang bentuk, atau membuat tampilan baru.

1. Tinjauan penutur asli; perbaiki HANYA yang salah.
2. Ubah teks di `tools/pt_src/terjemahan/` (berisi pt dan ar), bentuk di `tools/ar_src/{nomina,adjektiva,verba}.txt`; lalu `python3 tools/a1_bangun.py && python3 tools/baru_build.py`.
3. Kata level kedua: `A2_kosakata.txt`, lihat `kosakata-level.md`.

## Kasus wajib diperiksa
- Jamak taksir, verba lemah/hamzah, dan harakat (paling rawan salah).
- Belum ada dan hanya dibuat bila diminta: maṣdar, wazan, akar.

## Progres
- SUDAH (draf): 863 konsep + bentuk. BELUM: tinjauan penutur.
- 8.12.164: A2 540 kata; `kjAr` untuk verba ـَّى dan frasa ber-ال, bentuk dual ـٍ (رَاضِيَانِ), dan romanisasi akhir kata dibetulkan.
- Kelly Arab tanpa harakat: awas homonim.
