# pt2 — Portugis: kosakata (kekhasan bahasa)

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

> **Alur, sumber level, dan sisa pekerjaan ada di `kosakata-level.md`.** Berkas ini hanya kekhasan bahasanya.

> Baca dulu `bahasa-peta-infrastruktur.md`, `bahasa-sekali-jalan.md`, dan `bahasa-baru-dasar.md`. Jika belum tuntas, PERBARUI bagian Progres di file ini (jangan buat file prompt baru). Jika tuntas, hapus file ini.

**Prasyarat:** tidak ada (kosakata A1 sudah terpasang).

## Pekerjaan
Kosakata A1, bentuk kata, dan tabel verba SUDAH jadi. Jangan menerjemahkan, menulis ulang bentuk, atau membuat tampilan baru.

1. Tinjauan penutur asli; perbaiki HANYA yang salah.
2. Ubah teks di `tools/pt_src/terjemahan/` (berisi pt dan ar), aturan bentuk di `tools/ptar_bentuk.py`; lalu `python3 tools/a1_bangun.py && python3 tools/baru_build.py`.
3. Kata level kedua: `A2_kosakata.txt`, lihat `kosakata-level.md`.

## Kasus wajib diperiksa
- Ragam Brasil, pilihan kata, jamak nomina majemuk.

## Progres
- SUDAH (draf): 863 konsep + bentuk. BELUM: tinjauan penutur.
- 8.12.164–165: A1 698, A2 671 kata. Bentuk kata A2 di `tools/pt_src/{nomina,sifat,verba}_A2.txt` (mengalahkan aturan); verba tak beraturan baru di `KJ_PT`/`KJ_PT1`.
- Bagian A2 Referencial Camões belum terbaca.
