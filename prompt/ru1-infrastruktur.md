# ru1 — Rusia: infrastruktur (tanpa isi massal)

> **Lokasi isi (9.30.0):** semua isi ada di `docs/database`; arti tiap kolom dan cara mengedit di `docs/database/BACA-SAYA.md`. Sumber lama di `tools/` (`data_src`, `gsb_src`, `gcl_src`, `*_kosakata.txt`, `grammar.txt`, `kalimat_*.txt`, `vclue_<kode>.json`) dan alat yang membacanya (`gsb_release.py`, `split_ja.py`, `split_pv.py`, `vclue_build.js`, `kalimat_rangka.py`, `a1_bangun.py`, `dedup_*.py`, dan sejenisnya) SUDAH DIHAPUS. Bila masih disebut di bawah, itu catatan riwayat: jangan dicari atau dibuat ulang. Alat sekarang: `pasang_kosakata.py`, `gram_blok.py`, `gram_pecah.py`, `split_umum.py`, `gsb_next.py` + `gsb_build.py`, `gcl_build.py`, `vclue_cari.js` + `vclue_tambah.py`, rilis lewat `rakit.py`.

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

> Baca dulu `bahasa-peta-infrastruktur.md`, `bahasa-sekali-jalan.md`, dan `bahasa-baru-dasar.md`. Jika belum tuntas, PERBARUI bagian Progres di file ini (jangan buat file prompt baru). Jika tuntas, hapus file ini.

**Prasyarat:** tidak ada (lebih ringan bila ko1 sudah membuktikan pola).

## Keputusan dasar
Kode `ru`, nama «Rusia», suara ru-RU, warna belum dipakai. Level A1–C2 (setara TORFL). Kolom 2 = kata bertanda tekanan (молоко́) + transliterasi Latin satu sistem (tetapkan di percobaan); teks utama dan kalimat TANPA tanda tekanan. Bacaan bisa disembunyikan.

## Pekerjaan (satu butir per batch)
1. Rangka data SUDAH ADA (`tools/ru_src/`, `tools/baru_build.py` → `data-ru.js`); tidak perlu ru_build.py atau 10 kata percobaan. Sisa butir ini: 1 kartu grammar percobaan.
2. Daftarkan `ru` di semua tempat pada tabel peta §2.
3. Audit regex: `\b` dan `\w` di JavaScript TIDAK mengenal Sirilik; `[a-z]` juga. Pakai `\p{L}`/`\p{Script=Cyrillic}` dengan flag u di jalur yang dilalui ru.
4. Audit `normalize('NFD')`: memecah й dan ё, dan penghapus diakritik akan merusaknya. Hanya buang tanda tekanan U+0301. Samakan ё/е saat mencocokkan (teks asli sering menulis е).
5. Pustaka: deteksi Sirilik, judul RUSIA/РУССКИЙ, baris transliterasi.
6. Highlight: `libRuSets` dari tabel bentuk kartu (6 kasus × tunggal/jamak; sifat menurut gender; kata kerja presens, lampau, imperatif, dan pasangan aspek). Jangan menebak akhiran bebas: ada perubahan vokal (отец → отца).
   Bentuk verba diambil dari fungsi `kjRu` di `docs/js/konjug.js` (pakai ulang, jangan menulis konjugator kedua); DXR hanya memuat я/ты/они, sedangkan он/мы/вы diturunkan oleh fungsi itu.
7. TTS/SR ru-RU; input jawaban menerima ё=е dan tanpa tanda tekanan. Pesan bila keyboard Sirilik belum ada.
8. Kelas AI: AIP.ru, AIROM.ru, AIFORM.ru.
9. Tes `test_rusia.js`: daftar, highlight bentuk berkasus, ё/е, й tetap utuh, tidak ada false positive.

## Juga WAJIB di tahap ini (pada fr/es semua ini menyusul belakangan dan jadi kerja ulang)
- Putuskan butir `bahasa-sekali-jalan.md` §4; uji highlight dua tingkat di kartu percobaan.
- Pustaka, garis bawah kosakata (VTLG, vtTokens, VTFWS.ru), Kosakata Baru (XC_FW, XC_LN), AD_FW di Adaptasi.
- Editor kartu + ekspor/impor (termasuk romanisasi contoh bila ada), tombol sembunyi bacaan, onboarding pilih bahasa.
- Peringatan salah partikel/akhiran (bila relevan), pencocokan jawaban.
- vclue_build.js membaca data-ru.js; gcl_dump/gsb_next mengenal `ru`; ambang cakupan GCL (GCMIN) di tes.


## Selesai bila
- Kata yang sudah ada dan 1 kartu percobaan tampil benar di Kartu, Pustaka (tersorot), rumpang; semua tes lulus.

## Progres
- SUDAH: kosakata A1, TTS, data bentuk DXR, tabel verba (konjug.js); data dimuat di index.html dan tests/load.js.
- BELUM: grammar, Pustaka/highlight, pengenalan suara selain kode bahasa, Kelas AI, tes khusus.
