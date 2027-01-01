# ar2 — Arab MSA: kosakata (kekhasan bahasa)

> **Lokasi isi (9.30.0):** semua isi ada di `docs/database`; arti tiap kolom dan cara mengedit di `docs/database/BACA-SAYA.md`. Sumber lama di `tools/` (`data_src`, `gsb_src`, `gcl_src`, `*_kosakata.txt`, `grammar.txt`, `kalimat_*.txt`, `vclue_<kode>.json`) dan alat yang membacanya (`gsb_release.py`, `split_ja.py`, `split_pv.py`, `vclue_build.js`, `kalimat_rangka.py`, `a1_bangun.py`, `dedup_*.py`, dan sejenisnya) SUDAH DIHAPUS. Bila masih disebut di bawah, itu catatan riwayat: jangan dicari atau dibuat ulang. Alat sekarang: `pasang_kosakata.py`, `gram_blok.py`, `gram_pecah.py`, `split_umum.py`, `gsb_next.py` + `gsb_build.py`, `gcl_build.py`, `vclue_cari.js` + `vclue_tambah.py`, rilis lewat `rakit.py`.

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

> **Alur, sumber level, dan sisa pekerjaan ada di `kosakata-level.md`.** Berkas ini hanya kekhasan bahasanya.

> Baca dulu `bahasa-peta-infrastruktur.md`, `bahasa-sekali-jalan.md`, dan `bahasa-baru-dasar.md`. Jika belum tuntas, PERBARUI bagian Progres di file ini (jangan buat file prompt baru). Jika tuntas, hapus file ini.

**Prasyarat:** tidak ada (kosakata A1 sudah terpasang).

## Pekerjaan
Kosakata A1, bentuk kata, dan tabel verba SUDAH jadi. Jangan menerjemahkan, menulis ulang bentuk, atau membuat tampilan baru.

1. Tinjauan penutur asli; perbaiki HANYA yang salah.
2. Ubah teks di `docs/database/kosakata/ar.json` dan bentuk kata di `docs/database/bentuk/ar.json`; lalu `node tools/db.js --cek`.
3. Kata level kedua: `A2_kosakata.txt`, lihat `kosakata-level.md`.

## Kasus wajib diperiksa
- Jamak taksir, verba lemah/hamzah, dan harakat (paling rawan salah).
- Belum ada dan hanya dibuat bila diminta: maṣdar, wazan, akar.

## Progres
- SUDAH (draf): 863 konsep + bentuk. BELUM: tinjauan penutur.
- 8.12.164: A2 540 kata; `kjAr` untuk verba ـَّى dan frasa ber-ال, bentuk dual ـٍ (رَاضِيَانِ), dan romanisasi akhir kata dibetulkan.
- Kelly Arab tanpa harakat: awas homonim.
