# tl1 — Tagalog: infrastruktur (tanpa isi massal)

> **Lokasi isi (9.30.0):** semua isi ada di `docs/database`; arti tiap kolom dan cara mengedit di `docs/database/BACA-SAYA.md`. Sumber lama di `tools/` (`data_src`, `gsb_src`, `gcl_src`, `*_kosakata.txt`, `grammar.txt`, `kalimat_*.txt`, `vclue_<kode>.json`) dan alat yang membacanya (`gsb_release.py`, `split_ja.py`, `split_pv.py`, `vclue_build.js`, `kalimat_rangka.py`, `a1_bangun.py`, `dedup_*.py`, dan sejenisnya) SUDAH DIHAPUS. Bila masih disebut di bawah, itu catatan riwayat: jangan dicari atau dibuat ulang. Alat sekarang: `pasang_kosakata.py`, `gram_blok.py`, `gram_pecah.py`, `split_umum.py`, `gsb_next.py` + `gsb_build.py`, `gcl_build.py`, `vclue_cari.js` + `vclue_tambah.py`, rilis lewat `rakit.py`.

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

> Baca dulu `bahasa-peta-infrastruktur.md`, `bahasa-sekali-jalan.md`, dan `bahasa-baru-dasar.md`. Jika belum tuntas, PERBARUI bagian Progres di file ini (jangan buat file prompt baru). Jika tuntas, hapus file ini.

**Prasyarat:** tidak ada.

## Keputusan dasar
Kode `tl`, nama «Tagalog», ragam Filipino baku, suara dan pengenalan `fil-PH` (cadangan tl-PH). Level A1–C2. Bacaan: ejaan teratur, jadi hanya penanda tekanan/glotal (mis. báta vs batà) di kolom 2; teks utama tanpa diakritik.

## Pekerjaan (satu butir per batch)
1. Rangka data SUDAH ADA (`tools/tl_src/`, `tools/baru_build.py` → `data-tl.js`); tidak perlu tl_build.py atau 10 kata percobaan. Sisa butir ini: 1 kartu grammar percobaan.
2. Daftarkan `tl` di semua tempat pada tabel peta §2.
3. Deteksi Pustaka (RAWAN): Tagalog dan Indonesia berbagi huruf dan beberapa kata (di, kami, sa, anak). Daftar LIBSW.tl memakai ang, ng, mga, ay, hindi, siya, ito, po, naman. libIsIndo harus membandingkan skor id vs tl, bukan hanya ambang id. Tes dengan minimal 30 kalimat tiap bahasa, termasuk kalimat pendek.
4. Highlight: `libTlSets` dari tabel bentuk kartu (infiks -um- -in-, reduplikasi: bumili, bumibili, bibili, binili). Imbuhan jangan ditebak aturan bebas. Linker: «magandang», «batang» harus mengenali maganda, bata. Kata bertanda hubung (mag-aral) harus satu kesatuan walau libTok memecahnya.
   Bentuk verba diambil dari fungsi `kjTl` di `docs/js/konjug.js` (pakai ulang, jangan menulis konjugator kedua); data aspek sudah ada di DXL, tinggal linker dan bentuk tambahan.
5. TTS/SR `fil-PH`; pesan jelas bila perangkat tak punya suaranya.
6. Kelas AI: AIP.tl, AIFORM.tl (aspek selesai · berlangsung · akan), minta AI tidak mencampur Taglish kecuali diminta.
7. Tes `test_tagalog.js`: terdaftar di semua daftar, highlight bentuk berimbuhan dan linker, deteksi tidak tertukar dengan Indonesia.

## Juga WAJIB di tahap ini (pada fr/es semua ini menyusul belakangan dan jadi kerja ulang)
- Putuskan butir `bahasa-sekali-jalan.md` §4; uji highlight dua tingkat di kartu percobaan.
- Pustaka, garis bawah kosakata (VTLG, vtTokens, VTFWS.tl), Kosakata Baru (XC_FW, XC_LN), AD_FW di Adaptasi.
- Editor kartu + ekspor/impor (termasuk romanisasi contoh bila ada), tombol sembunyi bacaan, onboarding pilih bahasa.
- Peringatan salah partikel/akhiran (bila relevan), pencocokan jawaban.
- vclue_build.js membaca data-tl.js; gcl_dump/gsb_next mengenal `tl`; ambang cakupan GCL (GCMIN) di tes.

## Selesai bila
- Kata yang sudah ada dan 1 kartu percobaan tampil benar di Kartu, Pustaka (tersorot), dan rumpang.
- Teks Indonesia tidak terdeteksi sebagai Tagalog dan sebaliknya; semua tes lulus.

## Progres
- SUDAH: kosakata A1, TTS, data aspek DXL, tabel verba (konjug.js); data dimuat di index.html dan tests/load.js.
- BELUM: tanda tekanan, grammar, Pustaka/highlight, pengenalan suara selain kode bahasa, Kelas AI, tes khusus.
