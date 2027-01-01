# tr2 — Turki: kosakata (kekhasan bahasa)

> **Lokasi isi (9.30.0):** semua isi ada di `docs/database`; arti tiap kolom dan cara mengedit di `docs/database/BACA-SAYA.md`. Sumber lama di `tools/` (`data_src`, `gsb_src`, `gcl_src`, `*_kosakata.txt`, `grammar.txt`, `kalimat_*.txt`, `vclue_<kode>.json`) dan alat yang membacanya (`gsb_release.py`, `split_ja.py`, `split_pv.py`, `vclue_build.js`, `kalimat_rangka.py`, `a1_bangun.py`, `dedup_*.py`, dan sejenisnya) SUDAH DIHAPUS. Bila masih disebut di bawah, itu catatan riwayat: jangan dicari atau dibuat ulang. Alat sekarang: `pasang_kosakata.py`, `gram_blok.py`, `gram_pecah.py`, `split_umum.py`, `gsb_next.py` + `gsb_build.py`, `gcl_build.py`, `vclue_cari.js` + `vclue_tambah.py`, rilis lewat `rakit.py`.

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

> **Alur, sumber level, dan sisa pekerjaan ada di `kosakata-level.md`.** Berkas ini hanya kekhasan bahasanya.

> Baca dulu `bahasa-peta-infrastruktur.md`, `bahasa-sekali-jalan.md`, dan `bahasa-baru-dasar.md`. Jika belum tuntas, PERBARUI bagian Progres di file ini (jangan buat file prompt baru). Jika tuntas, hapus file ini.

**Prasyarat:** tidak ada (kosakata sudah terpasang).

## Pekerjaan
Kosakata A1 SUDAH ditulis dan dipasang. Jangan mengulang batch percobaan.

1. Tabel verba SUDAH ada di `docs/js/konjug.js` (dibangkitkan saat tampil). Jangan buat skrip atau tabel bentuk verba baru; kata kerja tak teratur yang belum dikenali cukup ditambahkan ke daftar pengecualian di berkas itu. Aorist belum ada.
2. Nomina: tampilkan bentuk HANYA bila tak teratur (pelunakan, vokal hilang, harmoni menyimpang). Tidak perlu kolom jamak atau kasus untuk yang teratur.
3. Tidak ada penyambungan kode yang perlu dikerjakan untuk verba.

## Kasus wajib diperiksa
Pelunakan konsonan; vokal hilang (burun → burnu); pengecualian harmoni (saat → saati); aorist tak teratur; serapan Arab yang mirip Indonesia tetapi artinya bergeser (verifikasi dulu).

## Selesai bila
- Bentuk kata yang perlu sudah tampil di kartu, pengecualian punya tes, semua tes lulus.

## Progres
- SUDAH: `tools/tr_src/A1_kosakata.txt` (863 konsep) terpasang.
- SUDAH: tabel verba (konjug.js). BELUM: tinjauan penutur.
- 8.12.164–165: A1 833, A2 559 kata, dicocokkan ke tesis Ünal; `kaydetmek` dan benda milik (saçını taramak → saçımı) dibetulkan di `konjug.js`. Aorist belum.
- Tabel verba sengaja kosong untuk ait olmak, aynı fikirde olmak, kar yağmak.
