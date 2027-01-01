# Yang SUDAH ADA — baca sebelum mengerjakan apa pun

> **Lokasi isi (9.30.0):** semua isi ada di `docs/database`; arti tiap kolom dan cara mengedit di `docs/database/BACA-SAYA.md`. Sumber lama di `tools/` (`data_src`, `gsb_src`, `gcl_src`, `*_kosakata.txt`, `grammar.txt`, `kalimat_*.txt`, `vclue_<kode>.json`) dan alat yang membacanya (`gsb_release.py`, `split_ja.py`, `split_pv.py`, `vclue_build.js`, `kalimat_rangka.py`, `a1_bangun.py`, `dedup_*.py`, dan sejenisnya) SUDAH DIHAPUS. Bila masih disebut di bawah, itu catatan riwayat: jangan dicari atau dibuat ulang. Alat sekarang: `pasang_kosakata.py`, `gram_blok.py`, `gram_pecah.py`, `split_umum.py`, `gsb_next.py` + `gsb_build.py`, `gcl_build.py`, `vclue_cari.js` + `vclue_tambah.py`, rilis lewat `rakit.py`.

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> Keputusan pemilik dan cara menutup kerja: `CLAUDE.md` di folder utama.

Tujuan: tidak ada kerja dua kali, untuk kata, level, bahasa, atau fitur baru.

## Cara kerja
1. Cek tabel di bawah dan bagian Progres prompt yang dikerjakan. Cari juga di kode dengan grep sebelum membuat sesuatu yang baru.
2. Sudah ada: PAKAI ULANG atau PERLUAS berkasnya. Jangan membuat tabel, skrip, atau tampilan tandingan.
3. Selesai: perbarui Progres (ganti baris lama). Bila membuat fitur, skrip, atau modul baru, TAMBAHKAN barisnya di sini.

## Fitur dan modul
| Kebutuhan | Sudah ditangani | Untuk produk baru cukup |
|---|---|---|
| Huruf Arab dan arah kanan-ke-kiri di kartu | `docs/css/app.css` (font VArab, `unicode-bidi:plaintext`) | pakai kelas yang ada (.w .r .ex .fxi) |
| Uji konjugator ar pt ko tr | `test_konjug_arab.js` di `tests/semua_tes.txt` | tambah contoh bila ada pola baru |
| Kosakata dan bentuk kata SEMUA bahasa | `docs/database/{konsep,kosakata/<kode>,bentuk/<kode>}.json`, pembaca `tools/db.js`, pemuat `docs/js/db-muat.js` + `data-rakit.js`, dijaga `test_pecah` | edit barisnya, `node tools/db.js --cek`; aturan di `docs/database/BACA-SAYA.md` |
| CSV dan skema untuk Supabase | `tools/db_csv.py <folder>`, `docs/database/schema.sql` | jalankan ulang setelah isi berubah |
| Bentuk pt & ar (nomina, adjektiva, verba) | `tools/ptar_bentuk.py`, `tools/ar_src/{nomina,adjektiva,verba}.txt`, `kjPt`/`kjAr` | isi baris, lalu `pasang_kosakata.py` |
| Tabel konjugasi verba (de nl ru tl tr ja ko pt ar), imperatif es | `docs/js/konjug.js` | otomatis; hanya tambah pengecualian tak teratur |
| Lencana (287 jenis, 28 rahasia; trivia hadiah: tabel `trivia`, hanya fakta mapan dan hanya bila relevan; rincian = jendela `buka()` di `level.js`, bukan lipatan: permintaan pemilik) | daftar: `docs/database/lencana.json`; hitungan kata: `docs/js/lencana.js` (`U2` umum, `X2` lintas, `B2` per bahasa dengan pola kata, `U3` `X3` `TM` tema kata, `T2` `T3` tanggal, `HB` hari yang wajib kartu bahasanya, `Z` rahasia + petunjuk); hitungan harian: `tambahan()` di `docs/js/level.js` | tambah baris di daftar; id dan ambang lama jangan diubah; lencana baru masukkan ke himpunan baru seperti `BARU` dan naikkan `S.xp.v` supaya tidak dirayakan beramai-ramai; cek `tools/cek_lencana.py` |
| Bentuk pokok de/nl/en, jamak | `docs/database/bentuk/{de,nl,en}.json` | tambah baris |
| Bentuk es, fr | `docs/database/bentuk/{es,fr}.json` | lewat `pasang_kosakata.py` |
| Bentuk ru | `tools/ru_src/bentuk_*.txt` + `ru_cek_bentuk.py` | isi baris, jalankan pemeriksa |
| Aspek verba tl | `tools/tl_bentuk.py` | tambah ke daftar di skrip |
| Urutan kata baru untuk pemula | tabel `kata_awal` di `docs/database/pemula.json` (bahasa baru; opsi `udh` di Pengaturan flashcard) | tambah/pindah barisnya; data dan ID kartu tidak disentuh |
| Pelajaran A0: huruf + menulis (ja zh ko ru ar) (9.2.0) | isi `docs/database/pemula.json` (tabel `huruf_pelajaran`, `huruf_butir`), layar `a0.js`, `test_a0` | bahasa berhuruf lain: tambah barisnya + goresannya. Kelompok baru HANYA di akhir (progres memakai nomor kelompok) |
| Papan tulis: periksa letak, arah, urutan goresan (9.2.0) | `tlPasang`, `tlNilai`, `tlGor` di `docs/js/tulis.js`; tombol «Tulis» di kartu `tlTombol` | hangul disusun dari jamo; teks tanpa data goresan (kata Arab) otomatis jadi «jiplak» |
| Data urutan goresan (9.2.0) | `docs/database/pemula.json` tabel `huruf_goresan` dibuat `tools/goresan_buat.py` (kanji N5 + hanzi HSK 1 + huruf); goresan buatan sendiri di `tools/goresan_src/tangan.json` | level lebih tinggi: tambah level di skrip, unduh `pip download kanjivg` dan `npm pack hanzi-writer-data`. Lisensi: `docs/lisensi/` dan Cara pakai |
| Bahasa yang dipelajari tampil dulu | `aktifLg()`, `lgDulu()` di `docs/js/pemula.js` | pakai untuk setiap daftar bahasa baru |
| Daftar, uji otomatis, dan cetak pilihan jawaban game | `tools/cek_game.py` (`--status`, `<id>`, `--pilihan <id>`) | jangan menulis skrip Playwright baru |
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
| Pecah kartu grammar bermakna ganda (satu kartu = satu makna) | `tools/gram_pecah.py` + `tools/pecah/<kode>.txt`; ID lama tetap otomatis | aturan + sisa: `pecah-makna-grammar.md`; berkas yang sudah dipasang jangan dipasang ulang |
| Pecah kartu grammar bahasa lama en zh ja(N2, N1) de nl | `tools/split_umum.py` + `tools/split_umum/*.txt`, dijaga `test_split_umum` | sisa: `pecah-makna-grammar.md` bagian «BAHASA LAMA» |
| Jadwal per 24 jam dan durasi di tombol nilai (9.17.0) | `fcHasil`, `fcJam`, `fcSaat`, `fcKapan` di `docs/js/app.js`; `S.srs[k].at` = saat tepat (ms), `d` tetap nomor hari; `test_jam24` | setiap kode yang mengubah jadwal kartu ulas WAJIB memanggil `fcJam(n,now)` atau menghapus `at`. Game masih per hari |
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

## Status bahasa baru (satu-satunya tempat ringkasan; perbarui bila berubah)
863 konsep awal + 75 konsep dasar tambahan + kata level kedua yang memakai konsep lain di `konsep.json`. Semuanya draf AI, belum ditinjau penutur. Jumlah kata, dasar level, dan sisa pekerjaan: `prompt/kosakata-level.md` §1–2. B1 / TOPIK 3 ke atas masih sisa kata, belum disusun.

| Kode | Kosakata + TTS | Tabel verba | Nomina / adjektiva | Grammar, Pustaka, game | Sumber isi |
|---|---|---|---|---|---|
| ko | ada | ada | kata satuan | kartu grammar 81; kalimat GSB dua warna TOPIK 1 lengkap (36 × 15); TOPIK 2, game (tk lk sk ak), Pustaka, Kelas AI ada (8.12.154); soal GCL belum | `docs/database/*/ko.json` |
| ru | ada | ada | ada (DXR) | kartu grammar 37; kalimat GSB dua warna A1 lengkap (15 per kartu); game (tk lk sk ak), Pustaka, Kelas AI ada (8.12.154); soal GCL belum | `docs/database/*/ru.json` |
| tr | ada | ada | belum (hanya yang tak teratur) | kartu grammar 34; kalimat GSB dua warna A1 lengkap (15 per kartu); game (tk lk sk ak), Pustaka, Kelas AI ada (8.12.154); soal GCL belum | `docs/database/*/tr.json` |
| tl | ada | ada | tidak perlu | kartu grammar 33; kalimat GSB dua warna A1 lengkap (15 per kartu); game (tk lk sk ak), Pustaka, Kelas AI ada (8.12.154); soal GCL belum | `docs/database/*/tl.json` |
| pt | ada | ada (`kjPt`) | ada (DXP) | kartu grammar 34; kalimat GSB dua warna A1 lengkap (15 per kartu); game (tk lk sk ak), Pustaka, Kelas AI ada (8.12.154); soal GCL belum | `docs/database/*/pt.json` |
| ar | ada | ada, 13 kata ganti (`kjAr`) | gender, dua, jamak (DXA) | kartu grammar 32; kalimat GSB dua warna A1 lengkap (15 per kartu); game (tk lk sk ak), Pustaka, Kelas AI ada (8.12.154); soal GCL belum | `docs/database/*/ar.json` |

## Menambah bahasa BARU (hanya kosakata): urutan sekali jalan
1. Satu baris di `docs/database/bahasa.json`, lalu berkas `kosakata/<kode>.json` (dan `bentuk/`, `grammar/`, `kalimat/`) berkolom sama seperti bahasa lain, boleh tanpa baris.
2. Isi katanya lewat `tools/pasang_kosakata.py`; romanisasi dan bentuk kata: cabang di `tools/baru_build.py`.
3. `node tools/db.js --cek`; level di `ORD` (tests/semua_tes.txt, test_dedup_lv).
4. Suara: `TL` di app.js dan `SRL` di speech.js.
5. Tabel verba di `konjug.js` + cabang di `kjTbl`; syarat tampil di `fmx`/`fmxPA`.
6. `python3 tools/rakit.py` (sw.js disinkronkan sendiri). Lihat kartu di lebar 360.

## Cakupan saat ini
- Kata satuan: Mandarin HSK 1 – 7-9, Jepang N5 – N2, Korea TOPIK 1.
- Verba: Konj. II hanya sein/haben/werden/modal. Bentuk tambahan Jepang (ou, potensial, pasif, kausatif), imperatif nl/fr, dan aorist tr TIDAK dibuat kecuali diminta pemilik.
- Jumlah kartu sekarang: Prancis 82 (A1 46, A2 36), Spanyol 96 (A1 39, A2 37, B1 20). Catatan lama, Prancis (46) dan Spanyol (41): 7 + 8 kartu terakhir dan semua kartu lama punya kalimat GSB dua warna. Kartu es «estar + gerundio» dan «más … que» kini level A2 dengan ID lama (memuat |A1|).

## Grammar A2 bahasa baru (9.3.0)
- Jumlah sesudah pemecahan 9.15.0: fr 36, es 35 (+2 kartu lama), ko TOPIK 2 60, ru 31, tr 31, tl 28, pt 26, ar 36 kartu A2 (A1: ko TOPIK 1 44, ru 41, tr 38, tl 38, pt 41, ar 35); masing-masing 3 contoh + 15 kalimat, dua warna di kalimat asing dan artinya. Daftar + sumber: `DAFTAR-GRAMMAR-A2.md`.
- Alat `tools/gram_blok.py`: satu berkas blok (kepala kartu + kalimat) -> diperiksa -> dipasang. fr/es juga memakainya mulai A2 (fr berkolom ketiga IPA).
- Game «Lengkapi kalimat»: aturan pengecoh kartu A2 ada di `G4ATUR` (docs/js/games4.js): `setara`, `lewat`, `aman`, `ekstra`.
