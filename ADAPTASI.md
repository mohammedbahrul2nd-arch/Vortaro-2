# Adaptasi Level (v7.144) — Language Level Adaptation Engine

Mengubah teks autentik (Jepang, Mandarin, Inggris, Jerman, Belanda, Esperanto) menjadi teks sesuai level pembelajar
(N5…N2, HSK 1…7-9, A1…C2) dengan database Vortaro sebagai batas kemampuan. Buka: **Pustaka → ✨ Adaptasi** (atau `adpOpen()`).

## Penyesuaian konsep ke infrastruktur
Vortaro adalah PWA statis (GitHub Pages): tanpa server, tanpa NLP berat, tanpa API AI. Jadi:

| Tahap konsep | Implementasi | Di mana |
|---|---|---|
| Input (teks, level, terjemahan opsional) | layar ✨ Adaptasi; bahasa bisa dideteksi otomatis | `adapt-ui.js` |
| Translation + Indonesian Simplification | **dikerjakan AI eksternal lewat prompt** (ChatGPT/Claude/Gemini): tahap A–C ada di prompt; terjemahan yang kamu tempel jadi jangkar makna | `buildPrompt` |
| Text Analysis (tokenisasi) | **ja/zh**: segmentasi DP kamus-terpanjang + deinflection Jepang + angka kanji & penghitung (六時, 三年). **en/de/nl/eo**: token kata + lemma + kata tak beraturan + klitik + frasa 1–3 kata + **derivasi** (majemuk de/nl, afiks en/eo, partisip eo) | `segCJK`, `segWords`, `adapt-lang.js` |
| Database + Bilingual Matching | indeks kosakata (`D.C`) per bahasa; pengganti level-aman dari entri/gloss yang sama | `buildIndex`, `subsFor` |
| Level Classification | kosakata (peringkat terendah) + **grammar di semua bahasa** (pola DB + aturan kurasi) + **panjang kalimat** + **perkiraan level teks asli** | `analyze` |
| Laporan sebelum konversi | cakupan DB, % sesuai target, perkiraan level asli & selisih, kosakata/grammar di atas level, panjang kalimat, per kalimat, teks tersorot | `reportHtml` |
| Prompt Generation | selisih level & strategi, batas panjang kalimat, struktur lazim/hindari per level, gaya per bahasa, temuan program, daftar boleh | `buildPrompt` |
| Text Adaptation | AI eksternal (salin–tempel) | — |
| Evaluasi kualitas | jawaban AI ditempel balik → analisis ulang → lulus/hampir/revisi (kosakata, grammar, **panjang kalimat**), angka & nama hilang, rasio panjang, «terlalu disederhanakan», prompt revisi, simpan ke Pustaka · Reading | `verify`, `revisePrompt` |

## Optimalisasi per bahasa (7.144.0) — `docs/js/adapt-lang.js`
Satu profil per bahasa; `adapt.js` tetap mesin murni dan tetap jalan bila profil tak dimuat.

| Bahasa | Morfologi / derivasi | Aturan grammar (selaras level DB) | Anggaran kalimat (rata-rata / maks, A1 → atas) |
|---|---|---|---|
| ja | deinflection ±84.000 bentuk, ejaan hiragana dari romaji, angka kanji + penghitung, kata bantu setelah て bukan kosakata | pola DB + 8 aturan (なければならない, ように, わけ, にもかかわらず…) | 14/24 N5 · 20/34 N4 · 28/46 N3 · 38/62 N2 (karakter) |
| zh | segmentasi DP, angka + penghitung, 儿 | pola DB **diperbaiki** (559 pola metalinguistik dibuang) + 24 aturan HSK (把 被 比 一边 越来越 除了…以外 连…都 可能补语 …) | 8/13 HSK1 … 30/52 HSK6 (karakter) |
| en | klitik (couldn't, 's), ±150 tak beraturan, ejaan Inggris/Amerika, afiks (un- re- -ness -ment -ic …) | 35 aturan: present perfect A2 · passive/past perfect/reported/second conditional B1 · third conditional/modal perfect/future perfect/non-defining B2 · inversion/cleft/subjunctive C1 | 7/11 A1 · 10/16 A2 · 15/23 B1 · 20/31 B2 (kata) |
| de | Konjunktiv & modal tak beraturan, umlaut-jamak, partisip terpisah (angekündigt), **kata majemuk** (level = bagian tertinggi), -in/-innen, kata fungsi vs homograf (das) | 41 aturan: Perfekt A2 · weil/dass/wenn A2 · Plusquamperfekt/Passiv/Konjunktiv II/Relativsatz/zu+Inf B1 · Konjunktiv I/Passiv modal B2 · Futur II C1 | 7/11 A1 · 10/16 A2 · 14/22 B1 (kata) |
| nl | batang→infinitif (verteld→vertellen, maak→maken, leef→leven), partisip terpisah, diminutif, kata majemuk | 33 aturan: perfectum/imperfectum A2 · passief/zou/relatif B1 · om…te/dubbele infinitief B2 | sama dengan de |
| eo | partisip (-ant -int -ont -at -it -ot), afiks (mal- -ig- -iĝ- -ebl- -ind- …) dengan level lantai, majemuk akar+akar, tabelvortoj & posesif sebagai kata fungsi | 17 aturan: relatif kiu B1 · participio B1/B2 · kala majemuk · -us C1 · ju…des B2 | 6/10 A1 · 9/15 A2 · 13/21 B1 (kata) |

Hasil pada teks uji (kode 7.143 → 7.144): cakupan DB en 95,4→100%, de 90→100%, nl 90,5→98,4%, eo 90,6→96,8%, ja 95,8→97,8%; grammar terdeteksi en/de/nl/eo 0→10/12/7/6, zh 7→16.

## Keterbatasan (jujur)
- Aturan grammar en/de/nl/eo berbasis pola permukaan (regex) + pengecekan DB, bukan parser. Bisa meleset pada kalimat ganjil (mis. partisip yang sama dengan adjektiva); nilainya sebagai penanda, bukan vonis.
- Level pola ditetapkan mengikuti kurikulum DB/CEFR umum; DB tidak punya semua pola, jadi pola yang tak ada di DB dan tak di aturan tidak terdeteksi.
- Tokenisasi berbasis kamus: kata di luar DB terhitung «tak ada di DB» (bisa nama/istilah). Tidak ada kosakata N1 di database. Nama orang Mandarin tidak dideteksi.
- Kata turunan (majemuk/afiks) diberi level tertinggi bagian-bagiannya — perkiraan, bukan entri resmi.
- Perkiraan level teks asli = kosakata (95% token dikenal tercakup) + grammar tertinggi yang terdeteksi; satu salah deteksi bisa menaikkannya.
- Cakupan terjemahan «terjangkau» hanya perkiraan (kecocokan gloss). Pemeriksaan makna sebenarnya tetap perlu mata manusia.

## Berkas
`docs/js/adapt-lang.js` (profil per bahasa) · `docs/js/adapt.js` (mesin murni, bisa diuji di Node) · `docs/js/adapt-ui.js` (layar) · CSS `.ad*` di `ui.css` ·
tes `test_adapt.js` + `test_adapt_lang.js` (di `semua_tes.txt`) dan `tests/browser_adapt.js` (Playwright).
Menambah aturan: tambahkan `R('<bahasa>','<level>','<id>','<judul>','<arti>',regex,ok?,flag?)` di `adapt-lang.js` + 1–2 kasus di `test_adapt_lang.js`.
