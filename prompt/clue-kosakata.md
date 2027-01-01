# Clue kosakata mirip (nl, de, ja)

> **Lokasi isi (9.30.0):** semua isi ada di `docs/database`; arti tiap kolom dan cara mengedit di `docs/database/BACA-SAYA.md`. Sumber lama di `tools/` (`data_src`, `gsb_src`, `gcl_src`, `*_kosakata.txt`, `grammar.txt`, `kalimat_*.txt`, `vclue_<kode>.json`) dan alat yang membacanya (`gsb_release.py`, `split_ja.py`, `split_pv.py`, `vclue_build.js`, `kalimat_rangka.py`, `a1_bangun.py`, `dedup_*.py`, dan sejenisnya) SUDAH DIHAPUS. Bila masih disebut di bawah, itu catatan riwayat: jangan dicari atau dibuat ulang. Alat sekarang: `pasang_kosakata.py`, `gram_blok.py`, `gram_pecah.py`, `split_umum.py`, `gsb_next.py` + `gsb_build.py`, `gcl_build.py`, `vclue_cari.js` + `vclue_tambah.py`, rilis lewat `rakit.py`.

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

> **ATURAN PROMPT:** jika pekerjaan belum selesai, PERBARUI file prompt ini (progres + sisa). JANGAN membuat file prompt baru. Jika tuntas, hapus file ini.

## Format penulisan (9.39.0, semua bahasa)
Clue diurai `docs/js/klu.js` menjadi nuansa, contoh, dan kata yang rawan tertukar. Tulis dengan salah satu bentuk ini, dipisah titik atau titik koma:
- `Toko alat kecantikan (obat bebas terbatas)` = nuansa. Jangan hanya mengulang arti kartu.
- `nuansa: contoh asing` = nuansa + contoh. `«arti lain»: kata asing` atau `kata asing = arti` = kata yang rawan tertukar.
- `Lawan: …`, `Kata sifatnya: …`, `Jamak: …`, `Mirip …` = info tambahan, hanya tampil di belakang.
Jangan menaruh jawaban di bagian nuansa: bagian yang membocorkan jawaban otomatis tidak ditampilkan di depan. Kartu tanpa clue memakai kata lain yang artinya sama («Bukan …»).
Belum ada: kelompok «jangan tertukar» untuk grammar fr es ko ru tr tl pt ar (kode di `tag_grammar.json` dan `grammar_tertukar.json`).

Lampirkan zip Vortaro terbaru, ekstrak, `node tests/jalankan.js` (harus SEMUA LULUS). Pemilik memakai Claude berbayar: batch boleh besar; subagen hanya bila perlu; tetap tutup tiap batch dengan file yang bisa diunduh. Nomor versi di bawah adalah catatan riwayat.

Berikutnya: de B2, nl B1, ja N3 (arti mirip) lalu N2.

## TUGAS AKTIF 8.6.40 — CLUE KOSAKATA MIRIP / RAWAN TERTUKAR: BAHASA BELANDA (nl) A1–A2

Pemilik memakai Claude berbayar: batch boleh besar; subagen hanya bila perlu; tetap tutup tiap batch dengan file yang bisa diunduh. 
Alat & pola sama seperti tugas de di bawah, tetapi bahasa `nl`: `node tools/vclue_cari.js nl A1|A2`; tulis dict «Arti|kata»→clue di python lalu `python3 tools/vclue_tambah.py nl batch.json`, `node tests/jalankan.js`. Kunci persis seperti hasil pencari; lewati yang bertanda `*` (sudah ber-clue).
### Progres clue nl
- A1 bagian 1–3 pencari TUNTAS (254 clue); sisa A1: sisiran kata A1 tanpa clue (kata tunggal jelas boleh dilewati). A2: bagian 1–2 pencari sudah dikerjakan (+187, daftar yang dilihat dipotong ±90 baris: jalankan ulang `node tools/vclue_cari.js nl A2 | grep -v '\*$'` dan kerjakan sisa bagian 2 yang belum berclue) lalu bagian 3 + sisiran A2.
- (lama) A1 bagian 1–2: 154 clue (8.6.33). Berikutnya (8.6.34): `node tools/vclue_cari.js nl A1` bagian 3 (glosa berbagi kata kunci) + sisiran kata A1 tanpa clue; lalu A2 (bagian 1–3 + sisiran); setelah itu B1+ dan kembali ke de B2.
- 8.6.39: sisiran tambahan A1–A2 (+33), total nl 837. A1–A2 sudah disisir tiga putaran; JANGAN diulang lagi — lanjut nl B1. Catatan: kunci glosa bisa huruf kecil (mis. «sewa|de huur»), salin persis dari skrip.
- (lama) 8.6.38: penyisiran ekor A2 (+30). A1–A2 nl TUNTAS (sisa = kata tunggal/majemuk jelas). Total nl 804. Berikutnya: nl B1 (`node tools/vclue_cari.js nl B1`), lalu de B2.
- (lama) 8.6.37: sisiran A2 lanjutan (+65, baris ±330–700 daftar `node /tmp/sis.js A2` sudah disisir; sisa A2 = nama benda/makanan/hewan jelas, bagian awal & akhir daftar boleh dicek sekilas). Total nl 774. Setelah itu nl B1.
- (lama) 8.6.36: sisiran A1 (+79, selesai; sisa hanya kata tunggal jelas/angka/hari) dan A2 (+101 dari ±995 kata tanpa clue; sisa A2 kebanyakan nama benda/makanan/hewan yang jelas, boleh lanjut menyisir bagian akhir daftar: `node /tmp/sis.js A2` = skrip kecil mencetak kata level X tanpa clue dari docs/database, tulis ulang bila hilang). Catatan data: «de boek», «de haar», «de adres», «de bed» seharusnya «het» (periksa/perbaiki di data bila pengguna setuju). Total clue nl 709.
- (lama) 8.6.35: A2 bagian 1–3 pencari TUNTAS (bagian 3 hanya dipilih yang rawan tertukar; sisanya kata majemuk/noise). Total clue nl: 528. Berikutnya: sisiran kata A1–A2 tanpa clue (kata tunggal jelas boleh dilewati), lalu nl B1 (`node tools/vclue_cari.js nl B1`), kemudian de B2.

## TUGAS AKTIF 8.6.32 — CLUE KOSAKATA MIRIP / RAWAN TERTUKAR: BAHASA JERMAN (de)

Pemilik memakai Claude berbayar: batch boleh besar; subagen hanya bila perlu; tetap tutup tiap batch dengan file yang bisa diunduh. 

Alat (SUDAH ADA di 8.6.22, jangan dibuat ulang):
- `node tools/vclue_cari.js de <level>` → daftar kandidat (3 bagian: satu konsep >1 kata; glosa identik; glosa berbagi kata kunci); `*` = sudah punya clue.
- Kunci clue = «Arti Indonesia|kata» PERSIS (salin dari hasil pencari/`node /tmp`-skrip pencarian; huruf besar/kecil arti ikut). Tulis batch ke berkas JSON sementara lalu `python3 tools/vclue_tambah.py de batch.json` (memvalidasi kunci & panjang 20–200).
- `vclue_tambah.py` langsung menulis ke `docs/database/clue_kosakata.json`; lalu `node tests/jalankan.js` → SEMUA LULUS.
- Rilis: `python3 tools/rakit.py "ringkasan"`.
Pedoman isi: gaya «nuansa: contoh», 20–200 karakter, Indonesia + contoh Jerman pendek; bedakan pasangan (kasus/pemakaian, kata benda vs sifat vs kata kerja, gender, ragam, trennbar, preposisi, ejaan ganda). JANGAN mengarang; ragu → lewati. Kata tunggal yang jelas tak perlu clue. Urutan: A1 → A2 → B1 → B2 → C1; dalam level: arti identik dulu, lalu arti mirip. Kata level lain dalam kelompok yang sama boleh ikut diberi clue.

### Progres clue de
- A1–A2 dan B1 TUNTAS (8.6.32, diperiksa ulang); jangan disisir lagi. Total clue de: 1316.
- Berikutnya (8.6.33): B2 (`node tools/vclue_cari.js de B2`, bagian 1–3, lalu sisiran kata B2 tanpa clue). Pola kerja: cetak «kata=arti» level X tanpa clue (skrip memakai docs/database), tulis dict kata→clue di python, petakan ke kunci «arti|kata» otomatis dari data.js (kata berglosa banyak: pasang ke semua kunci), lalu `python3 tools/vclue_tambah.py de batch.json`, `node tests/jalankan.js`.

### Jangan dikerjakan ulang
Clue ja (N5–N4 selesai, N3 sebagian besar, 1.060 clue); GSB dan tugas lain di bawah tetap berjalan terpisah.

## TUGAS AKTIF 8.6.21 — CLUE KOSAKATA JEPANG: LANJUT N3 MIRIP (lalu N2)

Status: 8.6.21 total 1.060 clue (970 tulis tangan + 90 otomatis). Kelompok arti-identik N5–N3 selesai; kata N3 berarti MIRIP baru dikerjakan sebagian (±465: set kandidat urutan 1–340 dari tools/vclue_cari_n3.js sudah dilihat; lanjut dari set ke-340 daftar bersuku pendek ≤7 karakter, ±633 set). Lanjutan: jalankan `node tools/vclue_cari_n3.js` (menulis /tmp/vclue_sets.txt: kelompok glosa berbagi kata kunci, N3 tanpa clue; ±946 set, banyak noise), pilih yang benar-benar rawan tertukar (sinonim, tingkat kesopanan, transitif/intransitif, penulisan ganda), tulis clue «nuansa: contoh» 20–200 karakter ke tools/vclue_ja.json (kunci «Arti Indonesia|kata» persis), `node tools/vclue_build.js ja`, `node tests/jalankan.js` (harus SEMUA LULUS). Setelah N3 tuntas lanjut N2. Tugas utama (GSB grammar) tetap di bawah.
