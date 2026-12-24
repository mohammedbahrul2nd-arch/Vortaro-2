# Dasar bahasa baru (dipakai Prancis & Spanyol Meksiko)

> **ATURAN PROMPT:** jika pekerjaan belum selesai, PERBARUI file prompt ini (progres + sisa). JANGAN membuat file prompt baru. Jika tuntas, hapus file ini.

## Aturan kerja
Lampirkan zip terbaru, `node tests/jalankan.js` harus SEMUA LULUS. Free plan: satu tahap per giliran, tanpa subagen, balasan singkat; tiap tahap naikkan versi (`tools/rakit.py`), kirim zip + perbarui prompt. Data lama, progres SRS, dan cadangan tidak boleh rusak. Jangan baca utuh data.js (±8 MB); pakai skrip.

## Struktur yang ada (hasil pelajaran v8.11.7)
- `docs/js/data.js`: `D.L` = [kode,nama,warna,0,[level]]; `D.GL` sama untuk grammar.
- Kosakata `D.C`: [kunci "N:hobi", jenis, arti Indonesia, {kode:[[kata, bacaan, contoh "kalimat (arti)", level, clue]]}]. Bacaan terisi di zh (pinyin), ja (romaji), en (IPA "/…/"). Kunci kartu SRS = `<konsep>@<kode>[~indeks]`.
- Grammar `D.G`: [id "g|kode|level|judul", kode, level, bagian, judul, fungsi, pola, contoh[], catatan[], peringatan[], tabel[[a,b]], judulKolom1, judulKolom2]. Contoh zh = "kalimat\npinyin\narti"; en = "kalimat\narti".
- Bentuk kata: `DX`/`DXN`/`DXE` (n = jamak, v = konjugasi, a = komparatif), per bahasa de/nl/en.
- Kalimat grammar (GSB): `tools/gsb_src/<kode>_<level>.txt`; blok `#indeks`, baris 6 kolom `kalimat | arti | kunci | terang // gelap | romanisasi | terang // gelap (asing)`; maks 15 per kartu; `tools/gsb_build.py` → gsb-all.js [kalimat,romanisasi,arti,kunci,sorotan].
- Soal rumpang (GCL): `tools/gcl_src/`; `kalimat ___ | jawaban~alternatif | arti | petunjuk | romanisasi | pengecoh a~b`; `tools/gcl_build.py`.
- Indeks kartu GSB/GCL = urutan kartu di D.G per bahasa+level: kartu baru HANYA ditambah di akhir.
- Clue kosakata: `tools/vclue_<kode>.json`, kunci "Arti Indonesia|kata" → "nuansa: contoh" (20–200 huruf); `tools/vclue_build.js` → vclue.js, mengisi kolom ke-5 bila kosong.
- Clue grammar: `TX` di data.js: T=tag fungsi, G=[id "nl-a1-001","tag … pri.core"], N=kartu tetangga, R=pasangan [a,b,jenis,penjelasan], K=kelompok rawan tertukar [nama,[[id,catatan]]], P=prasyarat. Khusus ja: `tools/jb_clue.json` → ja-beda.

## Tahap 0 — infrastruktur (kerjakan sekali, sebelum isi)
1. Kode `fr` (fr-FR) dan `es` (nama "Spanyol (Meksiko)", suara es-MX); level A1–C2; warna beda dari yang ada.
2. Data di file terpisah `data-fr.js`, `data-es.js` yang menambah ke D, TX, dan bentuk kata; dimuat setelah data.js. Daftarkan di index.html, sw.js, build_single.py, tests/load.js, dan semua alat yang membaca data.js.
3. Cari semua daftar kode bahasa dengan grep; yang sudah diketahui: app.js (GZ, gzFront/gzBack, TXLG/TXLV, txNm, TL, gmNounK), gram.js (gmBuild, gmWordMap, gmVerbView, gmPick), pustaka.js (LIBL, libNm, LIBHN, LIBHW, LIBLN, LIBIDX, deteksi bahasa), speech.js (SRL, angka/hari, tombol tes), teks.js (VTLG), kosabaru.js (XC_FW, XC_LN), adapt.js (AD_FW, AD_GP), ai-class.js (AIFORM), ai-gameq.js (AQNUM), games2.js (GXLG), games3.js (VGIC), js/prompt/*, tools (gcl_build OUT/LVSORT).
4. Abaikan artikel saat mencocokkan kata (le la les l’ un une / el la los las un una).
5. Tes baru `tests/test_bahasa_baru.js`: kode terdaftar di semua daftar, tanpa duplikat, kunci lama tidak berubah.

## Urutan isi (per bahasa)
A. Kosakata A1 percobaan 100 kata → MINTA persetujuanku → sisanya per batch 150.
B. Grammar A1 (10–20 kartu per giliran) + bentuk kata.
C. GSB 15 kalimat per kartu. D. GCL 2 soal per kartu. E. Clue kosakata + TX. F. Game, prompt AI, Adaptasi Level. Lalu A2 dst.
Isi kosakata ke konsep D.C yang SUDAH ADA (arti cocok); buat konsep baru hanya bila tak ada. Jangan mengarang; ragu → tandai untuk kutinjau.

## Kasus unik
Daftar di file tiap bahasa wajib diperiksa per batch kosakata dan grammar. Jamak/konjugasi tak teratur diisi manual (jangan dibuat dengan aturan otomatis) dan diberi tes contoh. Temuan kasus baru ditambahkan ke file bahasa itu.

## Sorotan (highlight) WAJIB benar
- Contoh di kartu (D.G), 15 kalimat GSB, soal rumpang, dan clue dikerjakan SEKALI JALAN per kartu; kartu belum selesai sebelum semuanya ada dan lolos.
- Sorotan hanya kata di arti yang benar-benar menerjemahkan pola/kunci. Bila tak ada padanan, isi `-` (jangan menebak). Contoh salah: `soy` → «seorang», `son las tres` → «pukul», `está fría` → «sudah».
- Kata utuh, disalin persis dari arti, muncul tepat sekali (atau `kata#n` pada kemunculan yang benar).
- Kunci harus cocok huruf besar/kecilnya dengan kalimat dan tidak muncul sebagai potongan kata lain.
- Setiap batch: baca ulang SEMUA pasangan kunci–sorotan satu per satu, lalu lihat tampilan sorotan kartu di browser sebelum dikirim.

## Sorotan dua tingkat (terang & gelap) — WAJIB sejak kalimat pertama
KODE SUDAH MENDUKUNG. Setiap kalimat GSB baru ditulis 6 kolom: `kalimat | arti | kunci | terang // gelap (arti) | IPA/bacaan | terang // gelap (asing)`, judul blok diberi `[2warna]`. Aturan lengkap dan pola baku: `_template-kalimat-grammar.md` bagian «SOROTAN DUA TINGKAT». `python3 tools/cek_2warna.py` harus lulus.

## Integrasi fr/es di aplikasi (v8.12.79) — periksa saat mengubah prompt atau menambah bahasa
- Prompt Kelas AI: AIP/AIFORM di ai-class.js; IPA fr lewat `aiIpa` (prompt/ai-kelas-format.js & -guru.js), dibaca `libIpaSplit` di pustaka.js. Pembuat prompt Pustaka baru harus dibungkus `aiIpa`.
- Adaptasi & Kosakata Baru SENGAJA tidak meminta IPA (parsernya belum mengenal baris IPA).
- Soal rumpang AI (ai-cloze.js, ACZ) belum mencakup fr/es: menunggu alur GCL (tools/gcl_src).
