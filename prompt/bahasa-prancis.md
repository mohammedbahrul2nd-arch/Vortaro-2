# Bahasa Prancis (fr)

> **Lokasi isi (9.30.0):** semua isi ada di `docs/database`; arti tiap kolom dan cara mengedit di `docs/database/BACA-SAYA.md`. Sumber lama di `tools/` (`data_src`, `gsb_src`, `gcl_src`, `*_kosakata.txt`, `grammar.txt`, `kalimat_*.txt`, `vclue_<kode>.json`) dan alat yang membacanya (`gsb_release.py`, `split_ja.py`, `split_pv.py`, `vclue_build.js`, `kalimat_rangka.py`, `a1_bangun.py`, `dedup_*.py`, dan sejenisnya) SUDAH DIHAPUS. Bila masih disebut di bawah, itu catatan riwayat: jangan dicari atau dibuat ulang. Alat sekarang: `pasang_kosakata.py`, `gram_blok.py`, `gram_pecah.py`, `split_umum.py`, `gsb_next.py` + `gsb_build.py`, `gcl_build.py`, `vclue_cari.js` + `vclue_tambah.py`, rilis lewat `rakit.py`.

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

> **ATURAN PROMPT:** jika pekerjaan belum selesai, PERBARUI file prompt ini (progres + sisa). JANGAN membuat file prompt baru. Jika tuntas, hapus file ini.
Baca dulu `bahasa-baru-dasar.md`. Varian: Prancis standar (fr-FR).

## IPA (WAJIB, seperti romaji/pinyin)
- Setiap kata DAN setiap kalimat contoh wajib ber-IPA, format "/…/". Tanpa IPA = tes gagal.
- Kalimat ditranskripsi utuh sebagai ujaran (bukan gabungan kata): liaison wajib ditulis dengan ‿ (les amis /le.z‿a.mi/), elisi dan e-caduc sesuai tuturan baku, huruf akhir bisu tidak ditulis, tanpa karakter "|".
- Konvensi satu untuk semua: titik pemisah suku kata, r = ʁ, nasal ɑ̃ ɛ̃ ɔ̃ (œ̃ digabung ke ɛ̃).
- Draf boleh dari alat (mis. espeak-ng) tetapi liaison dan h aspiré harus diperiksa manual.

## Tempat IPA
- Kosakata: kolom bacaan (ke-2). Contoh: ["la maison","/la mɛ.zɔ̃/","La maison est grande. (Rumah itu besar.)","A1","","/la mɛ.zɔ̃ ɛ ɡʁɑ̃d/"] — IPA kalimat di kolom BARU ke-6; tampilkan di kartu, editor, ekspor/impor.
- Contoh grammar: "kalimat\n/IPA/\narti". Penampil contoh sekarang hanya memisah romanisasi untuk zh: tambahkan fr.
- GSB dan GCL: kolom romanisasi (ke-5) diisi IPA; build harus gagal bila kosong.
- Pustaka, Kelas AI, Adaptasi, Kosakata Baru: terima baris "IPA:" setara "Romaji:"; semua prompt AI fr meminta IPA.
- Tombol sembunyi/tampil bacaan (seperti Romaji/Pinyin) berlaku juga untuk IPA.

## Kartu & grammar
- Nomina dengan artikel; bila l’/les, simpan gender (m./f.) di tabel bentuk. Tombol «Salah artikel» berlaku.
- Bentuk: jamak, feminin adjektiva, konjugasi (présent · passé composé + auxiliaire · futur).
- Grammar A1: être/avoir, artikel & partitif, gender/jamak, présent -er/-ir/-re, ne…pas, pertanyaan (est-ce que), adjektiva & posisinya, preposisi tempat, aller + infinitif.
- Clue/kelompok rawan tertukar: tu/vous, c’est/il est, savoir/connaître, an/année, à/en/au, passé composé/imparfait, depuis/pendant/pour, amener/apporter.

## Jamak & kasus unik (wajib ditangani)
- Semua nomina punya entri jamak (+IPA), termasuk yang teratur. Tak teratur: -al→-aux (cheval/chevaux), -ail→-aux sebagian (travail/travaux), -eau/-eu +x, -ou +x (bijou/bijoux); œil/yeux, monsieur/messieurs; tetap (-s -x -z); hanya jamak (les vacances, les gens); nomina majemuk.
- IPA jamak sering sama dengan tunggal; perubahan bunyi (œuf /œf/ → œufs /ø/, os) dan liaison wajib benar.
- Gender beda arti → kartu terpisah: le/la tour, le/la livre, le/la poste. Pasangan profesi (acteur/actrice).
- h aspiré tanpa elisi/liaison (le héros, les héros); h bisu dengan elisi (l’homme).
- Adjektiva: feminin & jamak tak teratur; beau→bel, nouveau→nouvel, vieux→vieil; posisi mengubah arti (ancien, grand, propre).
- Kontraksi au/aux/du/des; partitif → de setelah negasi.
- Kata kerja: tak teratur, ejaan berubah (manger, commencer, acheter), auxiliaire être + kesesuaian participe, refleksif.

## Kosakata terbaru (8.12.165) — menggantikan angka lama di Progres
A1 658, A2 713, B1 46. Sumber: `A1_*.txt` + `A2_*.txt` di `tools/fr_src` (keduanya dibaca `fr_build.py`). Acuan level dan sisa pekerjaan (FLELex): `kosakata-level.md`. Kartu grammar A2 belum ada.

## Progres (per 23-12-2026)
- Tampilan tabel verba sudah jadi; isi tabel mengikuti DXF, jangan buat tampilan baru. Imperatif tidak perlu kolom.
- Tahap A percobaan: 200 kata A1 sudah dibuat di `tools/fr_src/A1_*.txt` (Excel tinjauan: `python3 tools/fr_xlsx.py hasil.xlsx`). MENUNGGU persetujuan pemilik.
- Belum: Tahap 0 (infrastruktur), impor ke `data-fr.js`, sisa kosakata per batch 150. IPA ditulis manual, belum diverifikasi alat.
- v8.12.0: Tahap 0 DASAR selesai: D.L `fr`, `docs/js/data-fr.js` (buat ulang: `python3 tools/fr_build.py`), IPA kalimat di kartu, bentuk kata, TTS fr-FR, tes `test_bahasa_baru.js`.
- SISA Tahap 0: kode `es`; fr di grammar/teks/kosabaru/adapt/AI/game; abaikan artikel saat mencocokkan; «Salah artikel»; IPA kalimat di editor & ekspor/impor; tombol sembunyi IPA.
- v8.12.1: batch 2 (+150) selesai, total 350 kosakata A1 (draf, menunggu tinjauan). Lanjut batch 150 berikutnya atau sisa Tahap 0.
- v8.12.2: batch 3 (+150), total 500 kosakata A1 (draf); artikel midi/minuit dihapus. Berikutnya: grammar A1 (tahap B) atau sisa Tahap 0.
- v8.12.3: +celah inti A1, total 598 kosakata (draf). Berikutnya: grammar A1 (tahap B) atau sisa Tahap 0.
- v8.12.4: IPA A1 ditinjau manual (œ̃→ɛ̃ sesuai konvensi, liaison/e-caduc dibetulkan, jamak tennis/printemps), +48 kata, total 646. SISA: ±786 konsep A1 di data.js belum punya padanan Prancis (cek: konsep dengan entri A1 tanpa c[3].fr setelah data-fr.js dimuat); isi per batch dengan kunci konsep yang sudah ada. File hasil selalu dikirim (zip + prompt ini) agar bisa dilanjutkan di sesi lain.
- v8.12.5: tinjauan IPA kedua (kata + kalimat A1): pindaian liaison, pemisah suku kata, konsistensi; dibetulkan nous aimons, dix-huit, il n’y a. Konvensi œ̃→ɛ̃ dipertahankan. Belum diverifikasi alat fonetik/penutur.
- v8.12.6: grammar A1 tahap B: 27 kartu (sumber tools/fr_src/A1_grammar.txt, dibangun fr_build.py ke data-fr.js; format "kalimat~IPA~arti"), taksonomi fr-a1-*, contoh ber-IPA. SISA: uji tampilan di browser, kalimat bawaan (GSB) dan soal Cloze grammar fr, belum ada passé composé/imperatif (cek level), kosakata A1 lanjutan.
- v8.12.8: +2 kartu (savoir/connaître, an/année) = 29 kartu; clue pola mirip 18 pasangan di tools/fr_src/A1_clue.txt (masuk TX.R, tampil di panel taksonomi kartu). SISA: soal Cloze grammar fr, passé composé/depuis-pendant-pour (A2), uji tampilan di browser, kosakata A1 lanjutan.
- v8.12.19: soal rumpang grammar fr aktif (GZ.fr, gzfFront/gzfBack di app.js; kalimat min. 3 kata), dicek di browser. SISA: kartu A2 (passé composé, depuis/pendant/pour) + 15 kalimat GSB per kartu, kosakata A1 lanjutan, sisa Tahap 0.
- v8.12.33: audit A1. +65 kata dasar (total 752), +7 kartu (#29 -re, #30 pronominal, #31 prendre/venir/mettre, #32 imperatif, #33 moi/toi, #34 quel, #35 kata sambung) = 36 kartu / 540 kalimat. Belum: très vs beaucoup, venir de; passé composé di A2. IPA tambahan ditulis manual, belum diverifikasi.
- v8.12.34: audit ulang A1 (daftar inti per tema): total 815 kata, 39 kartu (+très/beaucoup, on, venir de), 585 kalimat. Catatan tes: test_tagstress punya galat parser lama («Das erste Mal war ich …», juga gagal di 8.12.32); sampelnya distabilkan, parser BELUM diperbaiki.

- **Utang:** kalimat GSB fr A1 yang sudah ada masih satu tingkat → diaudit lewat `audit-grammar.md`. Kartu fr BARU langsung dua tingkat.

## Contoh kalimat grammar (WAJIB setiap membuat/menambah kartu grammar fr)
Kartu grammar belum selesai sebelum punya contoh di kartu (2–3, di tools/fr_src/A1_grammar.txt) DAN 15 kalimat bawaan (GSB), sama seperti bahasa lain.
- Berkas: `tools/gsb_src/fr_<level>.txt`. Blok `#<indeks kartu, mulai 0> judul` lalu baris 6 kolom `kalimat | arti | kunci | terang // gelap | /IPA/ | terang // gelap (Prancis)`. Contoh: `J’ai mangé. | Saya sudah makan. | ai mangé | sudah // makan | /IPA/ | ai … é // mang`.
- Indeks = urutan kartu fr di level itu (`node tests/gcl_report.js --list fr "A1"`). Kartu BARU hanya boleh ditambah di AKHIR daftar; menyisipkan di tengah menggeser indeks.
- Kalimat natural, berdiri sendiri, pendek → panjang, bervariasi, kosakata tidak melebihi level kartu; kurang dari 15 lebih baik daripada janggal.
- Kunci = bentuk persis di kalimat, bagian terpendek, tepat sekali; pola terpisah `A … B`; elisi ditulis bersama katanya (`n’est … pas`, bukan `n’`).
- Sorotan = kata utuh yang disalin dari arti, hanya yang menerjemahkan pola, tepat sekali (atau `kata#2`); `-` bila tak ada padanan (jangan menebak).
- IPA kalimat utuh dengan liaison ‿.
- Cek: `python3 tools/gsb_build.py` (0 galat), baca ulang tiap pasangan kunci–sorotan, lalu `python3 tools/rakit.py "..."`.
- Progres GSB fr A1: SELESAI: 29 kartu penuh (435 kalimat). Soal rumpang: selesai (v8.12.19).
- Kunci juga tidak boleh muncul sebagai potongan kata lain di kalimat (tes memakai substring): `a` gagal bila ada «ans», `ai` gagal bila ada «faim».
- v8.12.25: +41 kata (39 konsep ≥3 bahasa lain, mengobrol, apartemen), total 687; bentuk midi/minuit; konjugasi je→j’ sebelum vokal dibetulkan di fr_build.py. SISA: cek topik grammar A1 (29 kartu; de 102, en 121).

## Sorotan (highlight) WAJIB benar
- Sorotan hanya kata di arti yang benar-benar menerjemahkan pola/kunci. Bila tak ada padanan, isi `-` (jangan menebak). Contoh salah: `soy` → «seorang», `son las tres` → «pukul», `está fría` → «sudah».
- Kata utuh, disalin persis dari arti, muncul tepat sekali (atau `kata#n` pada kemunculan yang benar).
- Kunci harus cocok huruf besar/kecilnya dengan kalimat dan tidak muncul sebagai potongan kata lain.
- Setiap batch: baca ulang SEMUA pasangan kunci–sorotan satu per satu, lalu lihat tampilan sorotan kartu di browser sebelum dikirim.
- v8.12.28: 435 sorotan grammar fr A1 ditinjau ulang, 15 dibetulkan.

## Sorotan dua tingkat (terang & gelap) — WAJIB sejak kalimat pertama
KODE SUDAH MENDUKUNG. Setiap kalimat GSB baru ditulis 6 kolom: `kalimat | arti | kunci | terang // gelap (arti) | IPA/bacaan | terang // gelap (asing)`, judul blok diberi `[2warna]`. Aturan lengkap dan pola baku: `_template-kalimat-grammar.md` bagian «SOROTAN DUA TINGKAT». `python3 tools/cek_2warna.py` harus lulus.
- v8.12.74: infrastruktur fr/es di Pustaka (deteksi, bentuk kata, abaikan artikel), garis bawah kosakata, Kelas AI (AIP, AIFORM), peta grammar, Kosakata Baru. SISA: baris IPA (fr) di Pustaka/Kelas AI (AIROM + parser), IPA kalimat di editor/ekspor, tombol sembunyi IPA, «Salah artikel», Adaptasi Level, game.

## LANJUTAN infrastruktur (mulai v8.12.74) — bila terputus, kerjakan yang belum [x]
Aturan: tanpa game; `node tests/jalankan.js` harus SEMUA LULUS; tutup dengan `python3 tools/rakit.py "..."`.
- [x] 1. IPA fr di Pustaka (baris «IPA:» / «/…/» tersimpan & tampil) + prompt Kelas AI meminta IPA
- [x] 2. Sembunyi/tampil IPA · IPA kalimat (kolom ke-6) di editor & ekspor/impor
- [x] 3. «Salah artikel» fr/es
- [x] 4. Adaptasi Level fr/es
Selesai di v8.12.75. Sisa: uji tampilan manual di HP, game fr/es (di luar lingkup ini), dan isi konten (kosakata/grammar lanjutan).

## LANJUTAN infrastruktur 2 (mulai v8.12.75)
- [x] a–d selesai di v8.12.76.
- [x] e. selesai di v8.12.77 (dari tabel DXF/DXS; imparfait/subjuntivo belum ada di tabel). Sisa: uji tampilan di HP.
