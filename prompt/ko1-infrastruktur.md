# ko1 — Korea: infrastruktur (tanpa isi massal)

> **Lokasi isi (9.30.0):** semua isi ada di `docs/database`; arti tiap kolom dan cara mengedit di `docs/database/BACA-SAYA.md`. Sumber lama di `tools/` (`data_src`, `gsb_src`, `gcl_src`, `*_kosakata.txt`, `grammar.txt`, `kalimat_*.txt`, `vclue_<kode>.json`) dan alat yang membacanya (`gsb_release.py`, `split_ja.py`, `split_pv.py`, `vclue_build.js`, `kalimat_rangka.py`, `a1_bangun.py`, `dedup_*.py`, dan sejenisnya) SUDAH DIHAPUS. Bila masih disebut di bawah, itu catatan riwayat: jangan dicari atau dibuat ulang. Alat sekarang: `pasang_kosakata.py`, `gram_blok.py`, `gram_pecah.py`, `split_umum.py`, `gsb_next.py` + `gsb_build.py`, `gcl_build.py`, `vclue_cari.js` + `vclue_tambah.py`, rilis lewat `rakit.py`.

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

> Baca dulu `bahasa-peta-infrastruktur.md`, `bahasa-sekali-jalan.md`, dan `bahasa-baru-dasar.md`. Jika belum tuntas, PERBARUI bagian Progres di file ini (jangan buat file prompt baru). Jika tuntas, hapus file ini.

**Prasyarat:** tidak ada.

## Keputusan dasar
Kode `ko`, nama «Korea», suara ko-KR, warna belum dipakai. Level `TOPIK 1`–`TOPIK 6` (MAP di campur.js: A1–C2). Bacaan = romanisasi resmi (Revised Romanization) per kata dan per kalimat, mengikuti ejaan lafal; bisa disembunyikan seperti Romaji/Pinyin. Tanyakan pemilik bila ingin lain.

## Pekerjaan (satu butir per batch)
1. Rangka data SUDAH ADA (`tools/ko_src/`, `tools/baru_build.py` → `data-ko.js`); tidak perlu ko_build.py atau 10 kata percobaan. Sisa butir ini: 1 kartu grammar percobaan.
2. Daftarkan `ko` di semua tempat pada tabel peta §2.
3. Pustaka: deteksi Hangul `[\uAC00-\uD7A3]` (libCJK/libDetectL), judul KOREA/KOREAN, baris «Romaja:»/«Romanisasi:», arti Indonesia terpisah benar.
4. Highlight (bagian tersulit): partikel menempel pada kata (학교에서, 저는). Buat `libKoSets`: nomina + partikel (은/는 이/가 을/를 에 에서 (으)로 와/과 하고 도 만 의 부터 까지 한테/에게, termasuk gabungan 에서는, 까지도) dengan pilihan menurut batchim; kata kerja/sifat dari tabel konjugasi kartu + akhiran umum. Jangan mencocokkan substring bebas (학 tidak boleh menyorot 학교). Cek nomina satu suku (이, 그, 수) agar tidak salah sorot.
   Bentuk verba diambil dari fungsi `kjKo` di `docs/js/konjug.js` (pakai ulang, jangan menulis konjugator kedua); partikel dan akhiran lain yang belum ada ditambahkan di sana.
5. Grammar/build: di gsb_build, gcl_build, gcl_dump perlakukan kunci `ko` sebagai potongan yang boleh menempel pada kata (partikel/akhiran). Lihat §4 «mode lekat». Kunci tetap harus muncul tepat sekali; tambahkan tes untuk 은/는 dan -았/었-.
6. Audit semua `normalize('NFD')` (speech.js srAsc, pustaka.js, kosabaru.js): NFD memecah Hangul menjadi jamo. Kembalikan ke NFC untuk ko dan tes.
7. TTS dan pengenalan suara ko-KR; bacakan Hangul, bukan romanisasi. Pesan bila suara belum terpasang.
8. Kelas AI: AIP.ko, AIROM.ko, AIFORM.ko, teks prompt menyebut tingkat tutur 해요체 sebagai utama.
9. Tes `test_korea.js`: terdaftar di semua daftar, highlight dengan partikel, deteksi Pustaka, tidak ada false positive, kunci lama tidak berubah.

## Juga WAJIB di tahap ini (pada fr/es semua ini menyusul belakangan dan jadi kerja ulang)
- Putuskan butir `bahasa-sekali-jalan.md` §4; uji highlight dua tingkat di kartu percobaan.
- Pustaka, garis bawah kosakata (VTLG, vtTokens, VTFWS.ko), Kosakata Baru (XC_FW, XC_LN), AD_FW di Adaptasi.
- Editor kartu + ekspor/impor (termasuk romanisasi contoh bila ada), tombol sembunyi bacaan, onboarding pilih bahasa.
- Peringatan salah partikel/akhiran (bila relevan), pencocokan jawaban.
- vclue_build.js membaca data-ko.js; gcl_dump/gsb_next mengenal `ko`; ambang cakupan GCL (GCMIN) di tes.


## Selesai bila
- Kata yang sudah ada dan 1 kartu percobaan tampil benar di Kartu, Pustaka (tersorot), dan rumpang; dicek di browser lebar 360.
- Semua tes lulus.

## Progres
- SUDAH: kosakata TOPIK 1 + romanisasi, TTS; data dimuat di index.html dan tests/load.js.
- SUDAH: tabel verba (konjug.js). BELUM: grammar, Pustaka/highlight, pengenalan suara selain kode bahasa, Kelas AI, tes khusus.
