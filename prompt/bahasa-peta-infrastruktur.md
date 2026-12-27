# Peta infrastruktur bahasa (dipelajari dari v8.12.109)

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

Rujukan bersama untuk tugas semua bahasa baru (`ko* tl* ru* tr* pt* ar*`). Bukan tugas tersendiri. Nomor baris bisa bergeser: cari nama simbolnya.
Baca juga `bahasa-baru-dasar.md` (format data dan aturan sorotan) dan contoh nyata: `tools/fr_src/`, `tools/fr_build.py`, `tools/es_build.py`.

## Aturan kerja (menggantikan aturan «Free plan» di file lama)
- Pemilik memakai Claude Pro. Tetap kerjakan per batch, subagen hanya bila benar-benar perlu.
- Sebelum dan sesudah bekerja: `node tests/jalankan.js` SEMUA LULUS. Tutup batch: `python3 tools/rakit.py "ringkasan"`, kirim ZIP, perbarui bagian Progres di file tugas. Tuntas = hapus file tugas.
- Jangan ubah ID kartu, awalan SRS, kunci S.o.*, atau indeks entri lama. Kartu grammar baru hanya ditambah di AKHIR (GSB/GCL memakai urutan).
- Jangan mengarang isi. Yang ragu dicatat di file tugas untuk ditinjau pemilik atau penutur asli.

## 1. Database
- `tools/data_src/data.js` sumber zh ja de en nl eo; dipecah `tools/data_pecah.js` (menolak kode tak dikenal). Bahasa baru TIDAK dimasukkan ke sini.
- Bahasa baru memakai pola fr/es: `tools/<kode>_src/*.txt` → `tools/<kode>_build.py` → `docs/js/data-<kode>.js` (menambah D.L, D.GL, D.G, D.C[..][3].<kode>, TX, tabel bentuk).
- Kosakata: konsep `D.C` yang sudah ada `[kunci, jenis, arti, {kode:[[kata, bacaan, "contoh (arti)", level, clue, ipaContoh?]]}]`. Kunci SRS = `konsep@kode[~indeks]`.
- Nama variabel terpakai: fr `DXF`/`DXT`, es `DXS`/`DXST`, de `DX`, nl `DXN`, en `DXE`.
- `docs/js/konjug.js`: tabel verba de/nl/ru/tl/tr/ja/ko (`kjTbl`) dan imperatif es (`kjEs`). Fungsi `kjDe/kjNl/kjRu/kjTl/kjTr/kjJa/kjKo` juga dipakai ulang untuk highlight; jangan menulis konjugator baru.

- Tugas `ar*` (kanan-ke-kiri, harakat) dan `pt*` (pola es) juga memakai peta ini.

## 2. Tempat kode bahasa harus didaftarkan
| File | Simbol |
|---|---|
| index.html, sw.js (otomatis oleh rakit), tests/load.js | pemuatan `data-<kode>.js` (build_single.py ikut index.html) |
| app.js | wd (artikel), fmx (bentuk), gzFront/gzBack/GZ, TXLG/TXLV/TXLN, peta suara TTS (~1443), editor & simpan edit (~1636–1671), contoh grammar tiga baris (~91) |
| gram.js | gmBuild, gmWordMap, gmVerbK/gmVerbView, gmPick, gmNounK (regex bahasa) |
| pustaka.js | LIBL, libNm, LIBHN, LIBSW/libScore, libDetectL, peta nama bahasa (~220), libTok, libForms (`mk`), libRomR/libRomT, pemisah baris romanisasi |
| teks.js | VTLG, vtTokens, VTFWS (arti kata fungsi), tabel «Bentuk» (~250) |
| speech.js | SRL, angka/jam/tanggal, tombol tes (~328), srAsc |
| kosabaru.js | XC_FW, XC_LN |
| adapt.js | AD_FW, AD_GP (pola grammar), pemangkasan akhiran, cjk |
| ai-class.js | AIP, AIFORM, AIROM |
| ai-gameq.js / ai-cloze.js | AQNUM dan contoh / ACZ (fr/es belum ada di sini) |
| js/prompt/*.js | cabang per bahasa: ai-kelas-format, adapt-konversi, kosakata-baru |
| games2.js / games3.js | GXLG / VGIC |
| campur.js | MAP (level → CEFR) |
| gsb-load.js | DIBUAT `tools/gsb_build.py`; jangan edit manual |
| tools | gsb_build (`langs=list(G.OUT)+['fr','es']`), gcl_build (OUT, LVSORT), gcl_dump.js, gsb_next, vclue_build.js (hanya membaca data.js) |

Sebelum menyatakan selesai, jalankan grep sendiri: cari `'eo'`, `eo:`, `'fr'`, `es:` di docs/js dan tools. Tabel ini bisa belum lengkap.

Sudah terdaftar untuk ko ru tr tl pt ar (jangan diulang): data di index.html/tests/load.js, suara (app.js TL, speech.js SRL), bentuk di `fmx`. BELUM untuk keenamnya: semua baris Pustaka, grammar, AI, dan game di tabel di atas. Pola umum yang dibuat untuk bahasa pertama (mode «lekat», daftar di Pustaka) dipakai ulang oleh bahasa berikutnya.

## 3. Fitur dan cara kerjanya
- **Flashcard kosakata:** depan arti, belakang per bahasa: kata, bacaan (kolom 2), bentuk (fmx), contoh, clue. Level mengikuti D.L.
- **Flashcard grammar (rumpang):** fr/es memakai gzfFront/gzfBack yang generik, mengambil kunci dari kolom 3 kalimat GSB.
- **Kolom:** GSB 6 kolom `kalimat | arti | kunci | terang // gelap (arti) | romanisasi | terang // gelap (asing)`, maks 15 per kartu, blok `#indeks [2warna]`. GCL `kalimat ___ | jawaban~alternatif | arti | petunjuk | romanisasi | pengecoh a~b`. Kartu grammar D.G: lihat `bahasa-baru-dasar.md`.
- **Highlight kosakata:** pustaka.js libForms membuat himpunan bentuk per kata (mk per bahasa) → vtAnn menandai token di teks → vtHtml garis bawah + popup. Token dipecah `\p{L}+` (ja/zh: Intl.Segmenter). Bentuk yang tidak ada di himpunan tidak tersorot.
- **Highlight grammar:** kunci GSB + gram.js (tag AI dari Pustaka). `gsb_build.py` menuntut kunci muncul tepat sekali; bahasa berspasi dicek batas kata, CJ dicek substring.
- **Pustaka:** tempel teks → deteksi bahasa (libScore/libDetectL) → pisah baris asing, romanisasi, arti Indonesia (libIsIndo), tag.
- **Kelas AI:** prompt disalin ke AI luar (AIP per bahasa; AIROM untuk romanisasi), hasil ditempel dan diparse.
- **Bacaan:** tombol sembunyi/tampil (Romaji/Pinyin/IPA) harus berlaku juga untuk bahasa baru yang punya bacaan.

## 4. Tes
Semua di `tests/semua_tes.txt` (`node tests/jalankan.js --ekstrak` / `--pak`). Contoh: `test_bahasa_baru.js`. Uji asap browser: `tools/uji_asap.py`.
