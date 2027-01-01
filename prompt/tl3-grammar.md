# tl3 — Tagalog: grammar A1 + kalimat + soal rumpang

> **Lokasi isi (9.30.0):** semua isi ada di `docs/database`; arti tiap kolom dan cara mengedit di `docs/database/BACA-SAYA.md`. Sumber lama di `tools/` (`data_src`, `gsb_src`, `gcl_src`, `*_kosakata.txt`, `grammar.txt`, `kalimat_*.txt`, `vclue_<kode>.json`) dan alat yang membacanya (`gsb_release.py`, `split_ja.py`, `split_pv.py`, `vclue_build.js`, `kalimat_rangka.py`, `a1_bangun.py`, `dedup_*.py`, dan sejenisnya) SUDAH DIHAPUS. Bila masih disebut di bawah, itu catatan riwayat: jangan dicari atau dibuat ulang. Alat sekarang: `pasang_kosakata.py`, `gram_blok.py`, `gram_pecah.py`, `split_umum.py`, `gsb_next.py` + `gsb_build.py`, `gcl_build.py`, `vclue_cari.js` + `vclue_tambah.py`, rilis lewat `rakit.py`.

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> **Satu kartu = satu makna dan satu konteks, 3 contoh + 15 kalimat.** Aturan, alat, dan sisa: `pecah-makna-grammar.md`.

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

> Baca dulu `bahasa-peta-infrastruktur.md`, `bahasa-sekali-jalan.md`, dan `bahasa-baru-dasar.md`. Jika belum tuntas, PERBARUI bagian Progres di file ini (jangan buat file prompt baru). Jika tuntas, hapus file ini.

**Prasyarat:** tl1 selesai; tl2 minimal 300 kata.

Tiap kartu selesai menurut `bahasa-sekali-jalan.md` §2–§3 (highlight dua tingkat + TX).

## Pekerjaan
Ikuti alur `bahasa-sekali-jalan.md` §2–§3. Level berikutnya: tulis berkas blok lalu pasang dengan `tools/gram_blok.py`.

## Cakupan awal
ang/ng/sa; si/ni/kay; pronomina tiga kasus; ay; linker -ng/na; may/mayroon/wala; hindi; ba; enklitik (na, pa, po, din/rin); mag-, -um-, -in; aspek; angka, waktu, harga.

## Selesai bila
- Semua kartu lolos build dan cek_2warna; sorotan dicek di browser.

## Progres
- SELESAI di 9.3.0, jangan ditulis ulang: A2: 25 kartu; tiap kartu 3 contoh + 15 kalimat dua warna. Daftar dan sumber: `DAFTAR-GRAMMAR-A2.md`.
- Tabel konjugasi per kata sudah ada di kartu (`kjTl`, konjug.js): kartu grammar cukup menjelaskan pola, tidak perlu membuat daftar konjugasi per verba.
- SELESAI, jangan ditulis ulang: A1, 33 kartu, 15 kalimat per kartu, contoh kartu, semuanya dua warna (`tools/tl_src/grammar.txt`, `kalimat_A1.txt`).

## Sisa
- Soal GCL, pasangan rawan tertukar (ang vs ng, fokus pelaku (-um-, mag-) vs objek (-in, i-, -an), may vs mayroon, hindi vs wala), tinjauan penutur asli.
