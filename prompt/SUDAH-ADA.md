# Yang SUDAH ADA: baca sebelum mengerjakan apa pun

Tujuan: tidak ada kerja dua kali. Keputusan pemilik: `CLAUDE.md`. Angka isi: `STATUS.md`. Kolom database: `docs/database/BACA-SAYA.md`. Hak cipta: `hak-cipta.md`.

## Cara kerja
1. Cari dulu di tabel ini, di `STATUS.md`, dan di kode dengan grep.
2. Sudah ada: PAKAI ULANG atau PERLUAS berkasnya. Jangan membuat tabel, skrip, atau tampilan tandingan.
3. Selesai: fitur, skrip, atau modul baru WAJIB mendapat satu baris di tabel ini (ganti baris lama bila berubah, jangan menambah catatan versi di bawah). Keputusan pemilik yang baru masuk ke `CLAUDE.md`. Sisa pekerjaan masuk ke prompt tugasnya atau `temuan-kekurangan.md`.
4. Sebut kartu dengan KODE (`nl-a1-042`), bukan nomor urut: nomor bergeser.

Alat isi yang berlaku: `tools/pasang_kosakata.py`, `tools/gram_blok.py`, `tools/gram_pecah.py`, `tools/split_umum.py`, `tools/gsb_next.py` + `tools/gsb_build.py`, `tools/gcl_build.py`, `tools/pov_pasang.py`, `tools/vclue_cari.js` + `tools/vclue_tambah.py`, `tools/clue_baru.py`, `tools/rakit.py`, dan semua di `tools/pembuat/` (daftar: `tools/pembuat/BACA-SAYA.md`). Alat lain yang disebut CHANGELOG atau arsip lama sudah dihapus; jangan dibuat ulang.

## Menambah isi: yang harus ikut dikerjakan
| Yang ditambah | Sekalian |
|---|---|
| Kata | contoh + arti, level yang diuji, bentuk kata, clue bila rawan tertukar; verba: baca tabel konjugasinya |
| Kartu grammar | 3 contoh, 15 kalimat dua warna, catatan sudut pandang Indonesia, kartu mirip, `G4ATUR` bila pengecohnya sama-sama benar |
| Kartu A0 | contoh, catatan sudut pandang Indonesia (tanpa 15 kalimat) |
| Kalimat ja | `tools/furi_buat.py`, lalu `tools/padan_buat.py` |
| Kalimat en fr ru | `tools/bacaan_buat.py`; semua bahasa bila banyak: `tools/padan_buat.py` |
| Tabel database baru | `tools/db.js` (daftar + cek), `docs/database/schema.sql`, `tools/db_csv.py`, `docs/database/BACA-SAYA.md`; bila dimuat belakangan: `docs/js/gsb-load.js`, `build_single.py` |
| Berkas js baru | satu baris `<script>` di `docs/index.html`, satu baris di tabel di bawah |
| Pengaturan baru | nama `S.o.*` yang belum dipakai (daftar terlarang di `CLAUDE.md`) |

## Fitur dan modul
| Kebutuhan | Sudah ditangani | Untuk produk baru cukup |
|---|---|---|
| Huruf Arab dan arah kanan-ke-kiri di kartu | `docs/css/app.css` (font VArab, `unicode-bidi:plaintext`) | pakai kelas yang ada (.w .r .ex .fxi) |
| Uji konjugator ar pt ko tr | `test_konjug_arab.js` di `tests/semua_tes.txt` | tambah contoh bila ada pola baru |
| Kosakata dan bentuk kata SEMUA bahasa | `docs/database/{konsep,kosakata/<kode>,bentuk/<kode>}.json`, pembaca `tools/db.js`, pemuat `docs/js/db-muat.js` + `data-rakit.js`, dijaga `test_pecah` | edit barisnya, `node tools/db.js --cek`; aturan di `docs/database/BACA-SAYA.md` |
| CSV dan skema untuk Supabase | `tools/db_csv.py <folder>`, `docs/database/schema.sql` | jalankan ulang setelah isi berubah |
| Bentuk pt & ar (nomina, adjektiva, verba) | `tools/ptar_bentuk.py`, `tools/ar_src/{nomina,adjektiva,verba}.txt`, `kjPt`/`kjAr` | isi baris, lalu `pasang_kosakata.py` |
| Kosakata Arab format padat → empat berkas masukan, verba lemah otomatis (9.44.0) | `tools/ar_susun.py <folder>` | lalu `pasang_kosakata.py <folder> ar` |
| Tabel konjugasi verba (de nl ru tl tr ja ko pt ar), imperatif es | `docs/js/konjug.js` | otomatis; hanya tambah pengecualian tak teratur |
| Lencana (287 jenis, 28 rahasia; trivia hadiah: tabel `trivia`, hanya fakta mapan dan hanya bila relevan; rincian = jendela `buka()` di `level.js`, bukan lipatan: permintaan pemilik) | daftar: `docs/database/lencana.json`; hitungan kata: `docs/js/lencana.js` (`U2` umum, `X2` lintas, `B2` per bahasa dengan pola kata, `U3` `X3` `TM` tema kata, `T2` `T3` tanggal, `HB` hari yang wajib kartu bahasanya, `Z` rahasia + petunjuk); hitungan harian: `tambahan()` di `docs/js/level.js` | tambah baris di daftar; id dan ambang lama jangan diubah; lencana baru masukkan ke himpunan baru seperti `BARU` dan naikkan `S.xp.v` supaya tidak dirayakan beramai-ramai; cek `tools/cek_lencana.py` |
| Bentuk pokok de/nl/en, jamak | `docs/database/bentuk/{de,nl,en}.json` | tambah baris |
| Bentuk es, fr | `docs/database/bentuk/{es,fr}.json` | lewat `pasang_kosakata.py` |
| Bentuk ru | `tools/ru_src/bentuk_*.txt` + `ru_cek_bentuk.py` | isi baris, jalankan pemeriksa |
| Aspek verba tl | `tools/tl_bentuk.py` | tambah ke daftar di skrip |
| Urutan kata baru untuk pemula | tabel `kata_awal` di `docs/database/pemula.json` (bahasa baru; opsi `udh` di Pengaturan flashcard) | tambah/pindah barisnya; data dan ID kartu tidak disentuh |
| Pelajaran A0 semua bahasa (9.42.0); menulis hanya untuk ja zh ko ru ar | isi `docs/database/pemula.json` (tabel `huruf_pelajaran`, `huruf_butir`), layar `a0.js` (`a0Latin` = tanpa latihan menulis), `test_a0`, `test_tata_a0` | lihat «Level A0» di bawah. Kelompok baru HANYA di akhir (progres memakai nomor kelompok) |
| Papan tulis: periksa letak, arah, urutan goresan (9.2.0) | `tlPasang`, `tlNilai`, `tlGor` di `docs/js/tulis.js`; tombol «Tulis» di kartu `tlTombol` | hangul disusun dari jamo; teks tanpa data goresan (kata Arab) otomatis jadi «jiplak» |
| Data urutan goresan (9.2.0) | `docs/database/pemula.json` tabel `huruf_goresan` dibuat `tools/goresan_buat.py` (kanji N5 + hanzi HSK 1 + huruf); goresan buatan sendiri di `tools/goresan_src/tangan.json` | level lebih tinggi: tambah level di skrip, unduh `pip download kanjivg` dan `npm pack hanzi-writer-data`. Lisensi: `docs/lisensi/` dan Cara pakai |
| Bahasa yang dipelajari tampil dulu | `aktifLg()`, `lgDulu()` di `docs/js/pemula.js` | pakai untuk setiap daftar bahasa baru |
| Daftar, uji otomatis, dan cetak pilihan jawaban game | `tools/cek_game.py` (`--status`, `<id>`, `--pilihan <id>`) | jangan menulis skrip Playwright baru |
| Angka keadaan isi semua bahasa (9.43.1) | `node tools/status.js` → `prompt/STATUS.md`, otomatis di rakit | jangan menyalin angkanya ke prompt lain |
| Prompt tidak menyebut alat atau berkas yang sudah dihapus (9.43.1) | `test_prompt` | sebut berkas dengan nama lengkapnya di antara tanda petik miring |
| Pembuat isi massal: calon kata, pt ar ru, kata khas, IPA Prancis, cek clue, polyglot, rilis (9.59.0) | `tools/pembuat/` | baca `tools/pembuat/BACA-SAYA.md` sebelum menulis skrip apa pun untuk isi |
| «Useful for polyglot» (9.55.0, level 3 di 9.59.0 dan 9.60.0, A1–A2 diperdalam di 9.61.0, semua level atas di 9.62.0): kata serumpun, kawan palsu, pola grammar antarbahasa | data `docs/database/poliglot.json`, pembuat `tools/poliglot_buat.py`, tampil lewat `pgKata` dan `pgGram` di `docs/js/poliglot.js`, `test_poliglot` | panduan: `prompt/poliglot.md`; jalankan ulang pembuatnya sesudah kosakata berubah |
| Kata dan contoh asing di «Useful for polyglot» bisa dipencet (9.66.0) | `pgW`, `pgPasang`, `pgKetuk` di `docs/js/poliglot.js`; penangkap ketukan di `docs/js/ketuk.js` | dipasang saat dipencet, bukan saat kartu digambar; `KKPL=1` = tanpa cara baca dan garis level |
| Useful for polyglot diperluas per rumpun (9.67.0): Jermanik, Asia Timur, Roman; petunjuk kata kerja | `tools/poliglot_rumpun.py`, `tools/poliglot/jermanik.txt`, `sehuruf.txt`, `lepas.txt`; `kerja()` di `tools/poliglot_buat.py` | pengelompokan rumpun hanya cara kerja, tidak tampil di aplikasi (permintaan pemilik). Kata yang akarnya ternyata lain masuk `lepas.txt`, jangan dipasang lagi |
| Useful for polyglot untuk kata benda, sifat, dan jenis lain (9.68.0): akhiran sepadan, jamak, bentuk feminin, bentuk «lebih» | `tambahan()`, `SEP`, `HANA` di `tools/poliglot_buat.py`; `tools/poliglot/pisah.txt`; `hanja_ko.txt` | paling banyak tiga petunjuk per kelompok. Baris yang memuat dua akar berbeda dipecah di `pisah.txt` |
| Suara (9.62.0): pemilihan suara per bahasa, tanda kamus tidak dibacakan, Esperanto lewat suara Italia, «Cek suara semua bahasa» | `ttsNilai`, `ttsVoice`, `ttsTanda`, `ttsUcap`, `ttsEoIt`, `ttsCekIsi` di `docs/js/pustaka.js`, `test_suara` | setiap tempat yang membacakan teks memakai `ttsVoice`, `ttsUcap`, lalu `svU()` + `SV.speak()`; bahasa baru: tambah `TL` (app.js), `TTSW`, `TTSA`, `TTSC` |
| Mesin suara di dalam aplikasi (9.65.0): membaca teks apa pun di 14 bahasa, termasuk Pustaka; data dipasang pengguna sekali | `docs/js/suara.js` (`SV`, `svU`, `svGabung`, `svBuat`, `svPasang`, `svTawar`), `docs/suara/ort.bin`, `tools/suara_berkas.py`, `tools/suara_src/`, `docs/lisensi/suara.txt`, `test_suara_dalam` | **Jangan** membuat rekaman satu per satu: pemilik menolaknya (9.64.0, dibuang di 9.65.0). **Jangan** memanggil `speechSynthesis.speak` langsung. Data suara (145 MB + 61 MB) tidak ikut ZIP: diambil dari npm lewat jsDelivr atau unpkg dan diperiksa sidiknya |
| Penjelasan sudut pandang orang Indonesia (9.43.0) | isi `docs/database/grammar_pov/<kode>.json`, pemasang `tools/pov_pasang.py`, tampil lewat `gpovHtml` (klu.js) di kotak kartu dan Materi, `test_pov` | WAJIB satu per kartu grammar |
| Sisi belakang flashcard (9.42.0, diringkas 9.63.0) | `gkTata` (grammar) dan `vkTata` + `kluKartu` (kosakata) di `docs/js/klu.js` | Langsung terlihat: soal, rumus, kapan dipakai, satu keterangan (paling banyak 2 kalimat per bagian); kosakata: kata, nuansa, kalimat contoh. Selebihnya satu daftar lipatan `.flg`: Contoh lain (semua contoh, 5 dulu, yang kembar dibuang), Bentuk kata, Catatan, Jangan tertukar, Useful for polyglot (judulnya memberi cuplikan). Pemilik meminta tampilan sederhana: **bagian baru masuk ke lipatan, jangan ditambahkan di luar**, dan jangan menampilkan istilah seperti «terverifikasi» atau «bertag AI» di kartu. Satu-satunya tempat mengatur urutan |
| Urutan belajar grammar A1 / HSK 1 / N5 / TOPIK 1 (9.63.0) | `tools/urut_a1.txt` → `python3 tools/urut_a1.py` → kolom `urut_saran`; `gUrut`, `fcGA1` di `docs/js/app.js` | Kartu A1 baru **wajib** disisipkan di tempat yang wajar di `urut_a1.txt`, bukan di ujung; `test_klu` gagal bila terlewat. A2 ke atas belum disusun ulang |
| Jawab kartu dengan mengetik atau bicara (9.41.0) | `docs/js/jawab.js`, `test_jawab`; `S.o.jwT/jwS` persen kartu, `jwK/jwKs` kemiripan minimal, `jwB jwL jwO`; bawaan mati, selalu ada tombol lewati | `jwSoal(k)` mengambil jawaban kartu yang tampil; `jwNilai` hanya MENYARANKAN tombol, jadwal tetap lewat `fcAns` |
| «Ingat, tapi ada yang kurang» (9.40.0) | `docs/js/srsx.js` (`sxBuka`), satu baris di bawah 4 tombol | kondisi 5 tidak ditawarkan lagi, data lamanya tetap dihitung |
| Tindakan kartu (hapus, edit, tandai) (9.40.0) | lipatan «Lainnya untuk kartu ini» (`.fcm`); Urungkan hanya di bilah atas | tombol baru masuk ke sini, bukan ke kartu |
| Ketukan ganda tidak sengaja (9.40.0) | `fcKt` di app.js: ketukan kedua dalam 350 ms diabaikan | pakai untuk tombol jawaban baru |
| Layar gagal digambar, menu salah tujuan (9.39.1) | `layarAman` (kartu «Coba lagi»), `tabSah` (kode layar yang sah) | popup memakai `data-ke` untuk posisi; jangan memakai atribut menu |
| Simpan Kelas AI dan Pustaka tidak membeku (9.39.1) | `gmVerCount`, `gmVerRows`, `gmPromptCards`, `gmIdOk` diingat; persen «kata dikenal» dihitung bertahap | hitungan baru atas seluruh Pustaka harus diingat juga |
| Menu game yang bisa dibuat + aturan soal | `prompt/game-baru.md` | satu-satunya daftar rencana game |
| Game khas bahasa & tambahan bahasa lama (9.14.0): `pl_ko` `ku_ru` `ra_tr` `fk_tl` `kl_ar` `ea_fr` `se_es` `gk_pt`; `tk_ kk_` (en de nl eo ja zh), `kj_` (en de nl eo ja), `nd_zh` `bc_ja` `kr_eo` | `docs/js/games6.js`; data `docs/database/game/khas.json`; `kasus_rusia` dibangun `tools/khas_buat.py` (butuh `pip install pymorphy3`); tes `test_game6.js` | tambah baris di `khas.json`; kalimat Rusia berubah → jalankan ulang |
| Game tambahan (9.13.0): Kata dalam kalimat `kk`, Pahami kalimat `pk`, Bentuk kata kerja `kj`, Tebak gender `gd`, Bentuk jamak `jm`, Susun kalimat diperluas `sk` | `docs/js/games5.js`, tes `test_game5.js` | semua soal otomatis dari kosakata, contoh, dan tabel bentuk; kata baru langsung ikut |
| Game bahasa baru: tebak kata, lengkapi, susun, angka | `docs/js/games4.js` (soal dari kosakata + kalimat GSB; aturan pengecoh `G4ATUR`) | bahasa baru: kode di `G4L`, fungsi angka di `G4ANG`; kalimat level baru otomatis jadi soal; cek `tools/cek_angka.py` |
| Bentuk kata untuk Pustaka (ko ru tr tl pt ar) | `docs/js/bentuk.js` | ukur dengan `tools/cek_bentuk.py` (kata yang luput = calon kata baru) |
| Prompt Kelas AI per bahasa | `AIP`, `AIFORM`, `AIROM`, `AITAG` (contoh tag jadi, 14 bahasa), `AD_RAG` di `docs/database/prompt_ai.json` | satu entri per bahasa |
| Arti kata tanpa kartu di popup (9.36.0) | `docs/database/kata_bantu.json`, `vtLuar`/`vtAkar` di `docs/js/teks.js`, gabungan dari tag AI `kkLengkap` di `docs/js/ketuk.js`; diuji `test_popup` | tambah arti: satu baris di JSON; `!` = menang atas kartu yang tidak cocok |
| Rapikan Pustaka: pindah bahasa keliru, tautkan tag (9.36.0) | `docs/js/rapi.js` (`rpHitung` menghitung, `rpKerja` setelah disetujui, `rpTolak` saat menempel) | tidak pernah mengubah tanpa persetujuan; cadangan dibuat dulu |
| Aturan isi semua prompt (9.36.0) | `AINAT` + `aiTagSpec` (Kelas AI), `ACZNAT` (soal game); contoh tag dibaca balik oleh pembacanya sendiri di `test_popup` | mengubah format tag: ubah `AITAG`, jalankan `test_popup`; prompt tidak boleh memanjang |
| Potongan tanpa partikel (ko tr ar) diterima (9.36.0) | `gmSurfLekat` di `docs/js/gram.js` | diperluas ke kata utuh; ragu = ditolak |
| Logo | `docs/icons/*` (V putih + bintang hijau, latar biru tua) | KEPUTUSAN PEMILIK: pakai logo ini, jangan diganti; salinannya di `.pmv` index.html |
| Kartu bahasa di animasi pembuka | `tools/pembuka_buat.py` | bahasa baru: satu baris huruf + warna, jalankan (tes menolak bila ada bahasa yang tertinggal) |
| Rencana hari ini, kilas balik, halaman masuk Grammar/Daftar, petunjuk tombol nilai | `docs/js/beranda.js` | langkah baru: tambah di `hiLangkah`; berkas ini tidak boleh menulis `S.srs`/`S.p` |
| Sambutan pengguna baru: pilih beberapa bahasa, lalu beberapa level per bahasa (+ tes level, target, huruf); juga dibuka tombol Ubah di Beranda | SATU-SATUNYA alur: `sambut.js` (dimuat sebelum data; sebelum `siap` dilarang memakai D/S; bahasa baru: tambah di `DAFTAR`, dijaga test_sambut; `vrobBuka('lg'/'ubah')`, `st`, `pil`, `lvp`, `terap()`); `onbCheck` di app.js hanya memanggilnya, diuji `tools/uji_asap.py` | bahasa baru muncul otomatis dari `D.L`; tambahkan nama aslinya ke `ASLI` |
| Arti yang cocok dengan terjemahan kalimat tampil pertama (9.33.0) | `docs/js/teks.js` (`vtUrut`, `vtAnnT`), rumpang hanya pada kata utuh: `gzvUtuh` di `gram.js`; nama Mandarin `VTZN`; diuji `test_ss33` | berlaku di kartu dan Pustaka |
| Memeriksa isi yang sama dengan berkas sumber (9.35.0) | `tools/cek_mirip.py <excel>` (persis + mirip bigram ≥ 0,75) | tugasnya: `hak-cipta.md` |
| Pengenal pola grammar Jepang/Inggris di teks | `adGIdx`, `adGScore`, gerbang `AD_GFPG` di `docs/js/adapt.js`; belajar dari contoh kartu | ukur ulang bila contoh kartu banyak berubah |
| Jarak ulang grammar tanpa kunci 20 hari (9.33.0) | `gCap` di `docs/js/app.js` (aktif lagi hanya bila `S.o.cp=1`) | sama dengan kosakata |
| Ketuk kata di kartu: kartu kamus + sorotan arti Indonesia (9.0.0) | `docs/js/ketuk.js` (`kkSeg` pemenggal, `kkPadan` pencocok arti, `kkHtml` pemasang; dipanggil `fcView`), diuji `test_ketuk` | kalimat kartu baru otomatis ikut selama memakai kelas `.gzc`+`.gzm`, `.gex .g1/.g2`, `.gmr .eo/.idn`, `.exf/.exi` |
| Tabel padanan kata asing → Indonesia | `python3 tools/padan_buat.py` → `docs/database/padanan.json` (hitung statistik, ±1 menit; TIDAK ikut rakit) | jalankan ulang setelah menambah banyak kalimat |
| Furigana dan pemenggal kata Jepang | `python3 tools/furi_buat.py` → `docs/database/furigana.json` (perlu sudachipy; bacaan salah → tambah di `GANTI`) | jalankan ulang setelah menambah kalimat Jepang, lalu `padan_buat.py` |
| Mode belajar layar penuh, panel «Aa» (ukuran, furigana, garis level) | `sesiBar`, `sesiAa`, `sesiKelas` di `docs/js/sesi.js` | menu bawah hanya hilang selama ada kartu aktif |
| Ikon garis pengganti emoji | menu: `ikon('🔔')` di `docs/js/sesi.js`. Semua tempat lain otomatis: huruf `docs/font/ikon.woff2` menggambar emoji di teks sebagai ikon garis (9.38.0) | emoji baru: tambah pasangannya di `tools/ikon.json`, jalankan `tools/buat_ikon.py`, perbarui `unicode-range` di `app.css`; `test_ikon` menagih yang terlewat. Jangan pakai penanda U+FE0F |
| Petunjuk (clue) di flashcard (9.39.0) | `docs/js/klu.js`: `kluUrai` mengurai teks clue bebas; `kluDepan`, `kluBelakang` (kosakata), `kluGDepan`, `kluGBelakang` (grammar). Tes `test_klu` | clue baru tetap ditulis sebagai teks; formatnya di `clue-kosakata.md` |
| Langkah bernomor 1-2-3 (9.38.0) | `lgkHtml` di `ai-class.js`, gaya `.aisteps`, `.aild`, `.aitpl` di `nyaman.css`; dipakai Kelas AI dan Adaptasi | pakai ini untuk alur «atur, kirim ke AI, tempel» lain |
| Mengganti contoh grammar Jepang | pengenal pola `adapt.js` belajar dari contoh kartu | bila `test_adapt_gram` gagal di «LOO ja», ukur ulang gerbang `AD_GFPG.ja`, jangan longgarkan tes |
| Kenyamanan: ukuran, kontras, huruf, warna, gerak, tombol, tanpa suara, bacakan (9.1.0) | `docs/js/nyaman.js` + `docs/css/nyaman.css`, atribut `data-ny-*` di `<html>`, `test_nyaman` | bawaan TIDAK memasang atribut apa pun; gaya khusus wajib di bawah atributnya. `nyDiam()` = tanpa suara; `nyRapi/nyFokus` = pembaca layar dan fokus sesudah `render()` |
| Bantuan «Saya ingin…» untuk pengguna gaptek (9.1.0) | `BTU` di `docs/js/bantu.js`, tombol di Beranda | fitur baru yang mungkin membingungkan: tambah satu baris |
| Sesi singkat 5/10 kartu (9.1.0) | `sesS`, `sesCukup`, `sesiHabis` di `docs/js/sesi.js` | berhenti setelah n jawaban, tidak mengubah jadwal |
| Adaptasi: aturan khas dan contoh per bahasa (9.1.0) | `AD_RAG`, `AD_MINI` di `docs/database/prompt_ai.json`; `adLema` di `docs/js/adapt.js` | bahasa baru: satu entri di masing-masing; bentuk kata tak beraturan di `BT*_O` (`bentuk.js`), kata fungsi di `VTFWS` (`teks.js`) |
| Tampilan versi 9 (warna logo, bidang datar) | `docs/css/v9.css`, dimuat paling akhir | ubah tampilan di sini, bukan di app.css/ui.css |
| Navigasi 5 menu, submenu, Beranda, ubin Alat | `MNU`, `SNV`, `beranda()`, `HIF` di `docs/js/beranda.js`; pindah layar dari kode: `vrTab('gr')`, buka fitur: `hiKe(layar, tombol, lipatan)` | layar baru: tambah kodenya ke `MNU` dan `T` di `render` |
| Satu poin satu baris di semua keterangan kartu (9.50.0) | `kluPoin`, `kluBaris`, `kluPecahEl` di `docs/js/klu.js`; diuji `test_klu` | tulis keterangan sebagai kalimat biasa dengan titik atau «;»: pemecahannya otomatis, jangan menyisipkan baris baru |
| Games per bahasa, ubin satu warna; Beranda: rencana hari ini tepat di bawah tombol utama; status di Materi bisa diurungkan (9.50.0) | `gxB` + `.gxsek` di `docs/js/games2.js`, urutan di `beranda()`, `vtNote` di `docs/js/materi.js`; skala huruf dan jarak di akhir `v9.css` | huruf terkecil 12px, bidang sentuh 44px |
| Materi, halaman belajar satu topik dan Kosakata (9.49.0): kegunaan → rumus → sudut pandang Indonesia → contoh → perlu diingat → latihan («Baca»/«Uji diri») → seberapa paham; Kosakata satu baris per kata, dibuka di tempat, arti bisa disembunyikan | `mtBadan`, `mtLatih`, `mtKosa`, `mtKataIsi` di `docs/js/materi.js`; dipanggil `daftar.js` | catatan sumber ditulis diawali «Level:» atau «Sumber:» supaya otomatis masuk lipatan; catatan belajar jangan memakai awalan itu |
| Layar menjawab game penuh (`body.main`), ringkasan akhir sesi singkat, saringan Pustaka dilipat, «Alat lain» di Beranda, Statistik kosong yang menjelaskan, satu skala huruf (9.52.0) | `gxLayar` di `docs/js/games2.js`; `sesRingkas` di `docs/js/sesi.js`; `libSar` di `docs/js/pustaka.js`; `hiAlat` di `docs/js/beranda.js`; token `--f12` sampai `--f32` di awal `docs/css/app.css` | ukuran huruf baru WAJIB memakai token, jangan menulis rem. Semua game memakai tata letak ini |
| Konfirmasi milik aplikasi, hapus lalu bisa diurungkan, keterangan di tiap bagian Pengaturan, gerak jawaban benar/salah (9.53.0) | `window.confirm` diganti di akhir `docs/js/nyaman.js`; `libHapus` di `docs/js/pustaka.js`; `ket()` di `docs/js/ui.js`; `body.gxbaru` di `v9.css` | tetap tulis `if(confirm('Hapus …? (akibatnya)'))`: kata pertama jadi nama tombol, kode sebelum `confirm` dijalankan dua kali jadi jangan mengubah data di sana |
| Materi: daftar topik Grammar (cari, kelompok, status), halaman satu topik dengan tombol bawah, tautan popup kata → Grammar/Pustaka, pil «Kembali ke kartu» (9.48.0) | `docs/js/materi.js` (`mtDaftar`, `mtCari`, `mtKartu`, `mtPola`/`mtTautan`, `mtPindah`/`mtBalik`), gaya di akhir `v9.css`; diuji `test_materi` | bahasa baru otomatis: pola dicari dari nama topik sebelum «:», jadi tulis kata aslinya di sana; nama dengan «+» tidak ditautkan, hanya bisa dicari. Nama pola kartu yang sedang diuji tidak tampil sebelum jawaban dibuka |
| HTML tunggal = ZIP | `tools/cek_html.py` (isi + perilaku), otomatis di `rakit.py`; HTML dibuat dari `docs/index.html` oleh `build_single.py` | jangan menulis kepala/daftar skrip HTML dengan tangan |
| Uji progres lama | `tools/cek_progres.py <folder docs versi lama>` | jalankan bila menyentuh penyimpanan, `S`, atau migrasi |
| Animasi pembuka | `docs/js/pembuka.js` + `#pmb` di index.html dan ui.css | hanya transform/opacity; durasi `lama` |
| Kata satuan zh ja ko | `docs/js/satuan.js` | tambah nama nomina yang lazim dihitung; jangan dipaksakan |
| Level kosakata | kolom level di `docs/database/kosakata/<kode>.json` | ubah di barisnya; satu kata = satu level per bahasa |
| Kartu grammar + kalimat dua warna bahasa baru | `tools/gram_blok.py` (kalimat bertanda {terang} [gelap]) | alur: `bahasa-sekali-jalan.md` §3 |
| Level mana yang belum punya kalimat | `cek_kalimat_baru.py --status` | jalankan, jangan menghitung sendiri |
| Cek jumlah, pasangan warna, kata Arab utuh | `cek_kalimat_baru.py` (di dalam rakit) | otomatis |
| Lihat dan cek kartu di browser, depan + belakang, gelap + terang | `lihat_kartu.py <html> [kode:level:nomor ...]` (cek otomatis di dalam rakit) | jangan menulis skrip Playwright baru |
| Warna contoh di badan kartu | kolom `sorot_contoh` | otomatis lewat `gram_blok.py` |
| Romanisasi Arab | `tools/latin_ar.py` | impor `latin` |
| Aturan memakai referensi | `prompt/hak-cipta.md`, dijaga `test_hak_cipta` | baca sebelum mencari sumber; daftar kata sumber tidak disimpan di proyek |
| Sumber resmi level semua bahasa baru, keadaan, dan alur mengisi kosakata | `prompt/kosakata-level.md` | satu-satunya tempat; perbarui di sana |
| Memasang satu batch kosakata + bentuk kata | `tools/pasang_kosakata.py <folder> <kode …> [--pasang]` (masuk ke `docs/database`) | tulis berkasnya, jangan membuat skrip pemasang baru |
| Benarkah kata ini A2? | `tools/cek_level_kata.py` (Kelly ru/ar, daftar resmi TOPIK I, CEFR-J + level bahasa lama + frekuensi; cara mengunduh acuan ada di kepala berkas) | uji SEBELUM menulis kalimat; jangan menebak level |
| Clue kata mirip | `docs/database/clue_kosakata.json`; `vclue_cari.js`, `vclue_tambah.py` | tambah entri |
| Soal game dan soal isian grammar | `docs/database/game/*.json`; `gcl_build.py` untuk isian grammar | tambah baris di akhir |
| Clue 8 bahasa baru | `tools/clue_tangan.txt`, `tools/clue_baru.py`, tes `test_clue_baru.js` | tambah baris, jalankan `--pasang` |
| Pecah kartu grammar bermakna ganda (satu kartu = satu makna) | `tools/gram_pecah.py` + `tools/pecah/<kode>.txt`; ID lama tetap otomatis | cara + sisa: `pecah-makna-grammar.md`; berkas yang sudah dipasang jangan dipasang ulang |
| Pecah kartu grammar bahasa lama en zh ja(N2, N1) de nl | `tools/split_umum.py` + `tools/split_umum/*.txt`, dijaga `test_split_umum` | sisa: `pecah-makna-grammar.md` |
| Jadwal per 24 jam dan durasi di tombol nilai (9.17.0) | `fcHasil`, `fcJam`, `fcSaat`, `fcKapan` di `docs/js/app.js`; `S.srs[k].at` = saat tepat (ms), `d` tetap nomor hari; `test_jam24` | setiap kode yang mengubah jadwal kartu ulas WAJIB memanggil `fcJam(n,now)` atau menghapus `at`. Game masih per hari |
| Kartu ulas muncul tepat di harinya (9.66.0) | `fcJam`, `fcSaat`, `fcAwal` di `docs/js/app.js`; `test_jam24`; `python3 tools/simulasi_jadwal.py` (simulasi 420 hari, 6 pola belajar) | `at` = 85% jarak, paling cepat awal hari jadwalnya (04.00); 7 hari ke atas kapan saja pada harinya. Jangan kembalikan ke tepat 24 jam: setengah kartu jadi telat sehari |
| Kalimat Pustaka sesuai level yang aktif (9.17.0) | `klSaring`, `klBeban`, `klLevel` di `docs/js/gram.js` (penilai: `vtAnn`, `adGram`); `test_kalimat_level` | bahasa baru otomatis; kalimat bawaan grammar tidak disaring |
| Porsi dan giliran bahasa (9.31.0) | tampilan `docs/js/porsi.js` (kartu Pengaturan + lembar `bpBuka`), logika `fcPick`, `fcLgN`, `fcPorsiAcak` di `app.js`, `udPorsi` di `pemula.js`; `S.o.lgm/lgn/lgu/pb`; tes `test_urutan_bahasa`, `test_porsi` | satu tempat saja: pintu lain memanggil `bpBuka()`. `lgn` = rata-rata kartu per giliran, porsi memanjangkan atau memendekkannya |
| Animasi tunggu (9.32.0) | `docs/js/muat.js`: `muJalan(teks, fungsi)`; otomatis untuk tombol Kelas AI | pekerjaan berat lain cukup dibungkus `muJalan`; hanya transform/opacity |
| Beban berat saat ketukan (9.32.0) | cadangan lewat `cdJadwal` + `cdBlob` (sepotong-sepotong), `commit` di vr-store tidak membaca salinan lama, hitungan Pustaka sekali jalan `gmVerHitung` | JANGAN menaruh pekerjaan berat di penangkap klik; jangan memakai `gmDelCaches` bila isi Pustaka tidak berubah |
| Pengamanan cadangan (9.31.0) | `docs/js/cadang.js`: sidik `cek` di ujung berkas (`cdTeks`, `cdUtuh`), berkas dari perangkat lain digabung dulu (`dev`), salinan minggu lalu di folder (`cdMingguan`) dan di perangkat (`state_week`), layar penolong `cdHilang`, pratinjau `cdPeriksa`, keadaan `cdStatus` | semua keluaran berkas WAJIB lewat `cdTeks`; bagian data baru didaftarkan di `CD_BAGIAN` |
| Cara baca di atas huruf: furigana/romaji, pinyin, romanisasi Korea, IPA en/fr, Latin Rusia, harakat Arab (9.27.0) | `kkCara`, `kkAtur`, `kkBacaKalimat`, `kkKepala` di `docs/js/ketuk.js`; aturan dan ambang hafal 21 hari di `docs/js/baca.js`; `S.o.kfj/kfz/kfk/kff/kfe/kfr/kfa/kfw`; tabel `docs/database/bacaan/` dari `tools/bacaan_buat.py`, diambil `bcAmbil` hanya bila dipakai; tes `test_baca` | hanya di kartu. Kalimat/kata en, fr, ru bertambah: jalankan `bacaan_buat.py`; bacaan salah: tambah di `TETAP_EN`/`TETAP_FR`/`GANDA_*`. Baris IPA kalimat (contoh, Pustaka fr) dipakai lebih dulu |
| Lock-in | `lkKartu` di Pengaturan (layar Kartu hanya menampilkan sisa waktu) | KEPUTUSAN PEMILIK: tidak ada «Alat belajar» dan «Lanjutkan» di layar Kartu |
| Catatan kartu Jepang tanpa arti Inggris | `tools/tulis_ulang/catatan_ja.json` (608 catatan, 9.15.0) | tulis catatan pemakaian sendiri; jangan menyalin definisi situs lain |
| Kartu grammar, clue grammar, kalimat SEMUA bahasa | `docs/database/{grammar,kalimat}/<kode>.json`, `tag_grammar`, `grammar_*`; pembaca/penulis Python `tools/gramdb.py`, dijaga `test_pecah` dan `test_gsb` | lewat alat pemasang, jangan edit warna dengan tangan |
| Kalimat untuk kartu grammar yang belum punya | `tools/gsb_next.py` + `tools/gsb_build.py` | tulis berkas batch, periksa, `--pasang` |
| Romaji kalimat ja | `tools/gsb_rom.py` | jalankan, jangan ketik manual |
| Highlight dua warna | `tools/cek_2warna.py`, `audit_sorot.py` | jalankan pemeriksa |
| Pisah data, sinkron sw, versi, CHANGELOG, tes, ZIP dan HTML | `python3 tools/rakit.py "ringkasan"` (memeriksa `docs/database` lebih dulu) | jangan dikerjakan manual |

## Level A0 (9.42.0)
- `level_grammar` semua bahasa diawali `A0`. Kartu baru ber-id `g|<bahasa>|A0|…`, kode `<bahasa>-a0-NNN`. Kartu bunyi lama nl (22), eo (6), ar (3) pindah ke A0 tetapi id dan kodenya tetap `A1`.
- A0 TIDAK ikut level kata dan teks (`xcLevels`, `vtLevels`), prompt AI, soal rumpang, atau rekomendasi grammar. Saringan lama pengguna dipindah sekali oleh `a0Saring`, juga saat memulihkan cadangan.
- Kartu: `a0Kartu`, ringkasan pelajaran: `a0Ringkas` (`docs/js/a0.js`). Kelompok pelajaran baru hanya di akhir: progres memakai nomor kelompok.

## Sengaja tidak dibuat (kecuali pemilik meminta)
- Verba: bentuk tambahan Jepang (ou, potensial, pasif, kausatif), imperatif nl dan fr, aorist Turki; Konj. II hanya sein, haben, werden, modal. Arab: maṣdar, wazan.
- Kata satuan yang kosong memang tidak lazim dihitung. Tes dan pengecoh jangan dilonggarkan supaya lolos.
- Data dipecah per bahasa untuk mempercepat unduhan (alasan: `temuan-kekurangan.md`).
