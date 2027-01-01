# ko3 — Korea: grammar TOPIK 1 + kalimat + soal rumpang

> **Lokasi isi (9.30.0):** semua isi ada di `docs/database`; arti tiap kolom dan cara mengedit di `docs/database/BACA-SAYA.md`. Sumber lama di `tools/` (`data_src`, `gsb_src`, `gcl_src`, `*_kosakata.txt`, `grammar.txt`, `kalimat_*.txt`, `vclue_<kode>.json`) dan alat yang membacanya (`gsb_release.py`, `split_ja.py`, `split_pv.py`, `vclue_build.js`, `kalimat_rangka.py`, `a1_bangun.py`, `dedup_*.py`, dan sejenisnya) SUDAH DIHAPUS. Bila masih disebut di bawah, itu catatan riwayat: jangan dicari atau dibuat ulang. Alat sekarang: `pasang_kosakata.py`, `gram_blok.py`, `gram_pecah.py`, `split_umum.py`, `gsb_next.py` + `gsb_build.py`, `gcl_build.py`, `vclue_cari.js` + `vclue_tambah.py`, rilis lewat `rakit.py`.

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> **Satu kartu = satu makna dan satu konteks, 3 contoh + 15 kalimat.** Aturan, alat, dan sisa: `pecah-makna-grammar.md`.

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

> Baca dulu `bahasa-peta-infrastruktur.md`, `bahasa-sekali-jalan.md`, dan `bahasa-baru-dasar.md`. Jika belum tuntas, PERBARUI bagian Progres di file ini (jangan buat file prompt baru). Jika tuntas, hapus file ini.

**Prasyarat:** ko1 selesai; ko2 minimal 300 kata.

Tiap kartu selesai menurut `bahasa-sekali-jalan.md` §2–§3 (highlight dua tingkat + TX).

## Pekerjaan
Ikuti alur `bahasa-sekali-jalan.md` §2–§3. Level berikutnya: tulis berkas blok lalu pasang dengan `tools/gram_blok.py`.

## Cakupan awal
이에요/예요; 은/는, 이/가, 을/를; 있다/없다; 에, 에서; -아요/어요; -았/었-; 안, 못; -고 싶다; -(으)세요; -(으)ㄹ 거예요; -고; -아서/어서; bilangan dan kata bantu.

## Selesai bila
- Semua kartu lolos gsb_build, gcl_build, cek_2warna; sorotan dibaca ulang satu per satu dan dicek di browser.

## Progres
- SELESAI di 9.25.0, jangan ditulis ulang: TOPIK 2 +5 kartu (65), TOPIK 3 62 kartu, TOPIK 4 44 kartu; 3 contoh + 15 kalimat dua warna. Nama pola dicocokkan ke daftar pola TOPIK II di topikguide.com (hanya namanya); penjelasan dan kalimat ditulis sendiri. Batas TOPIK 3 / 4 perkiraan.
  Belum: -는 사이에, -는 이상, -(으)나 마나, 에 달려 있다, -아/어야겠다, -기 일쑤이다, 에 관해, -(으)ㄴ/는데도; lalu TOPIK 5–6.
- SELESAI di 9.3.0, jangan ditulis ulang: TOPIK 2: 54 kartu (12 baru); TOPIK 3: 3 kartu pindahan dengan ID lama; tiap kartu 3 contoh + 15 kalimat dua warna. Daftar dan sumber: `DAFTAR-GRAMMAR-A2.md`.
- Tabel konjugasi per kata sudah ada di kartu (`kjKo`, konjug.js): kartu grammar cukup menjelaskan pola, tidak perlu membuat daftar konjugasi per verba.
- SELESAI, jangan ditulis ulang: TOPIK 1, 36 kartu, 15 kalimat per kartu, contoh kartu, semuanya dua warna (`tools/ko_src/grammar.txt`, `kalimat_TOPIK1.txt`).

## Sisa
- Soal GCL, pasangan rawan tertukar (은/는 vs 이/가, 에 vs 에서, 안 vs 못, -고 vs -아서/어서), tinjauan penutur asli.
