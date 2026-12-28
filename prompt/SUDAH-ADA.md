# Yang SUDAH ADA — baca sebelum mengerjakan apa pun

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
| Kosakata A1 ar & pt | sumber `tools/pt_src/terjemahan/` (memuat KEDUA bahasa) → `a1_bangun.py` → `baru_build.py` | jangan edit `A1_kosakata.txt` hasil; bila kata Arab diubah, samakan juga di `ar_src/{nomina,adjektiva,verba}.txt` |
| Bentuk pt & ar (nomina, adjektiva, verba) | `tools/ptar_bentuk.py`, `tools/ar_src/{nomina,adjektiva,verba}.txt`, `kjPt`/`kjAr` | isi baris, jalankan `baru_build.py` |
| Tabel konjugasi verba (de nl ru tl tr ja ko pt ar), imperatif es | `docs/js/konjug.js` | otomatis; hanya tambah pengecualian tak teratur |
| Lencana (287 jenis, 28 rahasia; trivia hadiah: `tools/trivia_lencana.txt` + `trivia_pasang.py`, hanya fakta mapan dan hanya bila relevan; rincian = jendela `buka()` di `level.js`, bukan lipatan: permintaan pemilik) | daftar dan hitungan kata: `docs/js/lencana.js` (`U2` umum, `X2` lintas, `B2` per bahasa dengan pola kata, `U3` `X3` `TM` tema kata, `T2` `T3` tanggal, `HB` hari yang wajib kartu bahasanya, `Z` rahasia + petunjuk); hitungan harian: `tambahan()` di `docs/js/level.js` | tambah baris di daftar; id dan ambang lama jangan diubah; lencana baru masukkan ke himpunan baru seperti `BARU` dan naikkan `S.xp.v` supaya tidak dirayakan beramai-ramai; cek `tools/cek_lencana.py` |
| Bentuk pokok de/nl/en, jamak | `tools/data_src/data.js` (DX, DXN, DXE) | isi baris kata baru |
| Bentuk es, fr | `tools/es_src` + `es_build.py`, `tools/fr_src` + `fr_build.py` | isi sumbernya, jalankan build |
| Bentuk ru | `tools/ru_src/bentuk_*.txt` + `ru_cek_bentuk.py` | isi baris, jalankan pemeriksa |
| Aspek verba tl | `tools/tl_bentuk.py` | tambah ke daftar di skrip |
| Urutan kata baru untuk pemula | `UD_KATA` di `docs/js/pemula.js` (bahasa baru; opsi `udh` di Pengaturan flashcard) | tambah/pindah kunci konsep di daftar itu; data dan ID kartu tidak disentuh |
| Pelajaran A0: huruf + menulis (ja zh ko ru ar) (9.2.0) | isi `HRF` (`pemula.js` ko ru ar; `a0-isi.js` ja zh), layar `a0.js`, `test_a0` | bahasa berhuruf lain: tambah entri HRF + goresannya. Kelompok baru HANYA di akhir (progres memakai nomor kelompok) |
| Papan tulis: periksa letak, arah, urutan goresan (9.2.0) | `tlPasang`, `tlNilai`, `tlGor` di `docs/js/tulis.js`; tombol «Tulis» di kartu `tlTombol` | hangul disusun dari jamo; teks tanpa data goresan (kata Arab) otomatis jadi «jiplak» |
| Data urutan goresan (9.2.0) | `docs/js/goresan.js` dibuat `tools/goresan_buat.py` (kanji N5 + hanzi HSK 1 + huruf); goresan buatan sendiri di `tools/goresan_src/tangan.json` | level lebih tinggi: tambah level di skrip, unduh `pip download kanjivg` dan `npm pack hanzi-writer-data`. Lisensi: `docs/lisensi/` dan Cara pakai |
| Bahasa yang dipelajari tampil dulu | `aktifLg()`, `lgDulu()` di `docs/js/pemula.js` | pakai untuk setiap daftar bahasa baru |
| Daftar, uji otomatis, dan cetak pilihan jawaban game | `tools/cek_game.py` (`--status`, `<id>`, `--pilihan <id>`) | jangan menulis skrip Playwright baru |
| Menu game yang bisa dibuat + aturan soal | `prompt/game-baru.md` | satu-satunya daftar rencana game |
| Game khas bahasa & tambahan bahasa lama (9.14.0): `pl_ko` `ku_ru` `ra_tr` `fk_tl` `kl_ar` `ea_fr` `se_es` `gk_pt`; `tk_ kk_` (en de nl eo ja zh), `kj_` (en de nl eo ja), `nd_zh` `bc_ja` `kr_eo` | `docs/js/games6.js`; data `tools/khas/*.txt` → `tools/khas_buat.py` (butuh `pip install pymorphy3`) → `gamedata-khas.js`; tes `test_game6.js` | tambah baris di `tools/khas/`, jalankan ulang; kalimat Rusia berubah → jalankan ulang |
| Game tambahan (9.13.0): Kata dalam kalimat `kk`, Pahami kalimat `pk`, Bentuk kata kerja `kj`, Tebak gender `gd`, Bentuk jamak `jm`, Susun kalimat diperluas `sk` | `docs/js/games5.js`, tes `test_game5.js` | semua soal otomatis dari kosakata, contoh, dan tabel bentuk; kata baru langsung ikut |
| Game bahasa baru: tebak kata, lengkapi, susun, angka | `docs/js/games4.js` (soal dari kosakata + kalimat GSB; aturan pengecoh `G4ATUR`) | bahasa baru: kode di `G4L`, fungsi angka di `G4ANG`; kalimat level baru otomatis jadi soal; cek `tools/cek_angka.py` |
| Bentuk kata untuk Pustaka (ko ru tr tl pt ar) | `docs/js/bentuk.js` | ukur dengan `tools/cek_bentuk.py` (kata yang luput = calon kata baru) |
| Prompt Kelas AI per bahasa | `AIP`, `AIFORM` di `docs/js/ai-class.js` | satu entri per bahasa |
| Logo | `docs/icons/*` (V putih + bintang hijau, latar biru tua) | KEPUTUSAN PEMILIK: pakai logo ini, jangan diganti; salinannya di `.pmv` index.html |
| Kartu bahasa di animasi pembuka | `tools/pembuka_buat.py` | bahasa baru: satu baris huruf + warna, jalankan (tes menolak bila ada bahasa yang tertinggal) |
| Rencana hari ini, kilas balik, halaman masuk Grammar/Daftar, petunjuk tombol nilai | `docs/js/beranda.js` | langkah baru: tambah di `hiLangkah`; berkas ini tidak boleh menulis `S.srs`/`S.p` |
| Sambutan pengguna baru: pilih beberapa bahasa, lalu beberapa level per bahasa (+ tes level, target, huruf); juga dibuka tombol Ubah di Beranda | SATU-SATUNYA alur: `sambut.js` (dimuat sebelum data; sebelum `siap` dilarang memakai D/S; bahasa baru: tambah di `DAFTAR`, dijaga test_sambut; `vrobBuka('lg'/'ubah')`, `st`, `pil`, `lvp`, `terap()`); `onbCheck` di app.js hanya memanggilnya, diuji `tools/uji_asap.py` | bahasa baru muncul otomatis dari `D.L`; tambahkan nama aslinya ke `ASLI` |
| Ketuk kata di kartu: kartu kamus + sorotan arti Indonesia (9.0.0) | `docs/js/ketuk.js` (`kkSeg` pemenggal, `kkPadan` pencocok arti, `kkHtml` pemasang; dipanggil `fcView`), diuji `test_ketuk` | kalimat kartu baru otomatis ikut selama memakai kelas `.gzc`+`.gzm`, `.gex .g1/.g2`, `.gmr .eo/.idn`, `.exf/.exi` |
| Tabel padanan kata asing → Indonesia | `python3 tools/padan_buat.py` → `docs/js/padan.js` (hitung statistik, ±1 menit; TIDAK ikut rakit) | jalankan ulang setelah menambah banyak kalimat |
| Furigana dan pemenggal kata Jepang | `python3 tools/furi_buat.py` → `docs/js/furi.js` (perlu sudachipy; bacaan salah → tambah di `GANTI`) | jalankan ulang setelah menambah kalimat Jepang, lalu `padan_buat.py` |
| Mode belajar layar penuh, panel «Aa» (ukuran, furigana, garis level) | `sesiBar`, `sesiAa`, `sesiKelas` di `docs/js/sesi.js` | menu bawah hanya hilang selama ada kartu aktif |
| Ikon garis pengganti emoji | `ikon('🔔')` di `docs/js/sesi.js` | tambah satu baris di `IKS` |
| Kenyamanan: ukuran, kontras, huruf, warna, gerak, tombol, tanpa suara, bacakan (9.1.0) | `docs/js/nyaman.js` + `docs/css/nyaman.css`, atribut `data-ny-*` di `<html>`, `test_nyaman` | bawaan TIDAK memasang atribut apa pun; gaya khusus wajib di bawah atributnya. `nyDiam()` = tanpa suara; `nyRapi/nyFokus` = pembaca layar dan fokus sesudah `render()` |
| Bantuan «Saya ingin…» untuk pengguna gaptek (9.1.0) | `BTU` di `docs/js/bantu.js`, tombol di Beranda | fitur baru yang mungkin membingungkan: tambah satu baris |
| Sesi singkat 5/10 kartu (9.1.0) | `sesS`, `sesCukup`, `sesiHabis` di `docs/js/sesi.js` | berhenti setelah n jawaban, tidak mengubah jadwal |
| Adaptasi: aturan khas dan contoh per bahasa (9.1.0) | `AD_RAG`, `AD_MINI`, `adLema` di `docs/js/adapt.js` | bahasa baru: satu entri di masing-masing; bentuk kata tak beraturan di `BT*_O` (`bentuk.js`), kata fungsi di `VTFWS` (`teks.js`) |
| Tampilan versi 9 (warna logo, bidang datar) | `docs/css/v9.css`, dimuat paling akhir | ubah tampilan di sini, bukan di app.css/ui.css |
| Navigasi 5 menu, submenu, Beranda, ubin Alat | `MNU`, `SNV`, `beranda()`, `HIF` di `docs/js/beranda.js`; pindah layar dari kode: `vrTab('gr')`, buka fitur: `hiKe(layar, tombol, lipatan)` | layar baru: tambah kodenya ke `MNU` dan `T` di `render` |
| HTML tunggal = ZIP | `tools/cek_html.py` (isi + perilaku), otomatis di `rakit.py`; HTML dibuat dari `docs/index.html` oleh `build_single.py` | jangan menulis kepala/daftar skrip HTML dengan tangan |
| Uji progres lama | `tools/cek_progres.py <folder docs versi lama>` | jalankan bila menyentuh penyimpanan, `S`, atau migrasi |
| Animasi pembuka | `docs/js/pembuka.js` + `#pmb` di index.html dan ui.css | hanya transform/opacity; durasi `lama` |
| Kata satuan zh ja ko | `docs/js/satuan.js` | tambah nama nomina yang lazim dihitung; jangan dipaksakan |
| Level kosakata fr es ko ru tr tl pt ar | `tools/level_baru.txt` (hanya yang BUKAN level terendah), dibaca `tools/level_baru.py` | pindah level = ubah satu baris, jalankan build bahasanya; satu kata = satu level per bahasa |
| Kata dasar tambahan ko ru tr tl pt ar | `tools/<kode>_src/A1_tambahan.txt` (fr/es langsung di `A1_kosakata.txt`) | tambah baris; konsep yang tak ada di bahasa lama didaftarkan di `tools/konsep_baru.tsv` |
| Kalimat grammar dua warna bahasa baru | `tools/<kode>_src/kalimat_<LEVEL>.txt` bertanda {terang} [gelap] → `gsb_tanda.py` | alur lengkap: `bahasa-sekali-jalan.md` §3 |
| Level mana yang belum punya kalimat | `cek_kalimat_baru.py --status` | jalankan, jangan menghitung sendiri |
| Rangka kalimat satu level | `kalimat_rangka.py <kode> "<LEVEL>"` | isi draf, ganti nama |
| Cek jumlah, pasangan warna, kata Arab utuh | `cek_kalimat_baru.py` (di dalam rakit) | otomatis |
| Lihat dan cek kartu di browser, depan + belakang, gelap + terang | `lihat_kartu.py <html> [kode:level:nomor ...]` (cek otomatis di dalam rakit) | jangan menulis skrip Playwright baru |
| Warna contoh di badan kartu | ko dll: baris `*` di kalimat_*.txt; fr/es: `sorot_contoh.txt` + `sorot_fres.py` | otomatis masuk `GHL` |
| Kartu grammar ko ru tr tl pt ar | `tools/<kode>_src/grammar.txt` + `tools/gram_baru.py` (dipanggil baru_build.py) | tambah kartu di AKHIR levelnya; romanisasi contoh otomatis |
| Romanisasi Arab | `tools/latin_ar.py` | impor `latin` |
| Aturan memakai referensi | `prompt/hak-cipta.md`, dijaga `test_hak_cipta` | baca sebelum mencari sumber; daftar kata sumber tidak disimpan di proyek |
| Kosakata ko ru tr tl pt ar | `tools/<kode>_src` + `baru_build.py` | tambah baris, jalankan build |
| Kosakata level kedua (A2 / TOPIK 2) 8 bahasa baru, 8.12.164 | `tools/<kode>_src/A2_kosakata.txt` (ko: `TOPIK2_kosakata.txt`); bentuk: fr/es `A2_{nomina,sifat,kerja}.txt`, tl `verba_A2.txt`, pt `{nomina,sifat,verba}_A2.txt`, ru/ar di berkas bentuk biasa | tambah baris + baris level di `level_baru.txt`; jangan menulis ulang yang ada |
| Sumber resmi level semua bahasa baru, keadaan, dan alur mengisi kosakata | `prompt/kosakata-level.md` | satu-satunya tempat; perbarui di sana |
| Memasang satu batch kosakata + bentuk kata | `tools/pasang_kosakata.py <folder> <kode …> [--pasang]` | tulis berkasnya, jangan membuat skrip pemasang baru |
| Benarkah kata ini A2? | `tools/cek_level_kata.py` (Kelly ru/ar, daftar resmi TOPIK I, CEFR-J + level bahasa lama + frekuensi; cara mengunduh acuan ada di kepala berkas) | uji SEBELUM menulis kalimat; jangan menebak level |
| Clue kata mirip | `tools/vclue_*.json`, `vclue_tambah.py` | tambah entri |
| Clue 8 bahasa baru | `tools/clue_tangan.txt`, `tools/clue_baru.py`, tes `test_clue_baru.js` | tambah baris, jalankan `--pasang` |
| Pecah kartu grammar bermakna ganda (satu kartu = satu makna) | `tools/gram_pecah.py` + `tools/pecah/<kode>.txt`; ID lama dijaga baris `! kunci=` di grammar.txt | aturan + sisa: `pecah-makna-grammar.md`; berkas yang sudah dipasang jangan dipasang ulang |
| Pecah kartu grammar bahasa lama en zh ja(N2, N1) de nl | `tools/split_umum.py` + `tools/split_umum/*.txt`, dijaga `test_split_umum` | sisa: `pecah-makna-grammar.md` bagian «BAHASA LAMA» |
| Jadwal per 24 jam dan durasi di tombol nilai (9.17.0) | `fcHasil`, `fcJam`, `fcSaat`, `fcKapan` di `docs/js/app.js`; `S.srs[k].at` = saat tepat (ms), `d` tetap nomor hari; `test_jam24` | setiap kode yang mengubah jadwal kartu ulas WAJIB memanggil `fcJam(n,now)` atau menghapus `at`. Game masih per hari |
| Kalimat Pustaka sesuai level yang aktif (9.17.0) | `klSaring`, `klBeban`, `klLevel` di `docs/js/gram.js` (penilai: `vtAnn`, `adGram`); `test_kalimat_level` | bahasa baru otomatis; kalimat bawaan grammar tidak disaring |
| Cara baca di atas huruf: furigana/romaji, pinyin, romanisasi Korea, IPA en/fr, Latin Rusia, harakat Arab (9.27.0) | `kkCara`, `kkAtur`, `kkBacaKalimat`, `kkKepala` di `docs/js/ketuk.js`; aturan dan ambang hafal 21 hari di `docs/js/baca.js`; `S.o.kfj/kfz/kfk/kff/kfe/kfr/kfa/kfw`; tabel `docs/js/bacaan.js` dari `tools/bacaan_buat.py`; tes `test_baca` | hanya di kartu. Kalimat/kata en, fr, ru bertambah: jalankan `bacaan_buat.py`; bacaan salah: tambah di `TETAP_EN`/`TETAP_FR`/`GANDA_*`. Baris IPA kalimat (contoh, Pustaka fr) dipakai lebih dulu |
| Lock-in | `lkKartu` di Pengaturan (layar Kartu hanya menampilkan sisa waktu) | KEPUTUSAN PEMILIK: tidak ada «Alat belajar» dan «Lanjutkan» di layar Kartu |
| Catatan kartu Jepang tanpa arti Inggris | `tools/tulis_ulang/catatan_ja.json` (608 catatan, 9.15.0) | tulis catatan pemakaian sendiri; jangan menyalin definisi situs lain |
| Kalimat latihan grammar | `tools/gsb_src` + `gsb_release.py` | tambah kalimat, jalankan rilis |
| Romaji kalimat ja | `tools/gsb_rom.py` | jalankan, jangan ketik manual |
| Highlight dua warna | `tools/cek_2warna.py`, `audit_sorot.py` | jalankan pemeriksa |
| Pisah data, sinkron sw, versi, CHANGELOG, tes, ZIP dan HTML | `python3 tools/rakit.py "ringkasan"` (juga membangun data fr es ko ru tr tl pt ar dari sumbernya) | jangan dikerjakan manual |

## Status bahasa baru (satu-satunya tempat ringkasan; perbarui bila berubah)
863 konsep awal + 75 konsep dasar tambahan (`tools/a1_konsep.tsv`) + kata level kedua yang memakai konsep `D.C` lain. Semuanya draf AI, belum ditinjau penutur. Jumlah kata, dasar level, dan sisa pekerjaan: `prompt/kosakata-level.md` §1–2. B1 / TOPIK 3 ke atas masih sisa kata, belum disusun.

| Kode | Kosakata + TTS | Tabel verba | Nomina / adjektiva | Grammar, Pustaka, game | Sumber isi |
|---|---|---|---|---|---|
| ko | ada | ada | kata satuan | kartu grammar 81; kalimat GSB dua warna TOPIK 1 lengkap (36 × 15); TOPIK 2, game (tk lk sk ak), Pustaka, Kelas AI ada (8.12.154); soal GCL belum | `tools/ko_src` |
| ru | ada | ada | ada (DXR) | kartu grammar 37; kalimat GSB dua warna A1 lengkap (15 per kartu); game (tk lk sk ak), Pustaka, Kelas AI ada (8.12.154); soal GCL belum | `tools/ru_src` |
| tr | ada | ada | belum (hanya yang tak teratur) | kartu grammar 34; kalimat GSB dua warna A1 lengkap (15 per kartu); game (tk lk sk ak), Pustaka, Kelas AI ada (8.12.154); soal GCL belum | `tools/tr_src` |
| tl | ada | ada | tidak perlu | kartu grammar 33; kalimat GSB dua warna A1 lengkap (15 per kartu); game (tk lk sk ak), Pustaka, Kelas AI ada (8.12.154); soal GCL belum | `tools/tl_src` |
| pt | ada | ada (`kjPt`) | ada (DXP) | kartu grammar 34; kalimat GSB dua warna A1 lengkap (15 per kartu); game (tk lk sk ak), Pustaka, Kelas AI ada (8.12.154); soal GCL belum | `tools/pt_src` |
| ar | ada | ada, 13 kata ganti (`kjAr`) | gender, dua, jamak (DXA) | kartu grammar 32; kalimat GSB dua warna A1 lengkap (15 per kartu); game (tk lk sk ak), Pustaka, Kelas AI ada (8.12.154); soal GCL belum | `tools/ar_src` |

## Menambah bahasa BARU (hanya kosakata): urutan sekali jalan
1. `tools/<kode>_src/A1_kosakata.txt` (`kunci|kata|contoh|arti|clue`), 863 konsep.
2. Satu baris `build(...)` di `tools/baru_build.py`; bentuk kata lewat modul seperti `ptar_bentuk.py`.
3. `<script>` data di `docs/index.html`, `tests/load.js`, level di `ORD` (tests/semua_tes.txt, test_dedup_lv).
4. Suara: `TL` di app.js dan `SRL` di speech.js.
5. Tabel verba di `konjug.js` + cabang di `kjTbl`; syarat tampil di `fmx`/`fmxPA`.
6. `python3 tools/rakit.py` (sw.js disinkronkan sendiri). Lihat kartu di lebar 360.

## Cakupan saat ini
- Kata satuan: Mandarin HSK 1 – 7-9, Jepang N5 – N2, Korea TOPIK 1.
- Verba: Konj. II hanya sein/haben/werden/modal. Bentuk tambahan Jepang (ou, potensial, pasif, kausatif), imperatif nl/fr, dan aorist tr TIDAK dibuat kecuali diminta pemilik.
- Grammar Prancis (46) dan Spanyol (41): 7 + 8 kartu terakhir dan semua kartu lama punya kalimat GSB dua warna. Kartu es «estar + gerundio» dan «más … que» kini level A2 dengan ID lama (memuat |A1|).

## Grammar A2 bahasa baru (9.3.0)
- Jumlah sesudah pemecahan 9.15.0: fr 36, es 35 (+2 kartu lama), ko TOPIK 2 60, ru 31, tr 31, tl 28, pt 26, ar 36 kartu A2 (A1: ko TOPIK 1 44, ru 41, tr 38, tl 38, pt 41, ar 35); masing-masing 3 contoh + 15 kalimat, dua warna di kalimat asing dan artinya. Daftar + sumber: `DAFTAR-GRAMMAR-A2.md`.
- Alat `tools/gram_blok.py`: satu berkas blok (kepala kartu + kalimat) -> diperiksa -> dipasang. fr/es juga memakainya mulai A2 (`tools/<kode>_src/A2_grammar.txt`, `kalimat_A2.txt`; fr berkolom ketiga IPA). 2 kartu es lama ada di `es_src/gsb_lama_A2.txt`.
- Game «Lengkapi kalimat»: aturan pengecoh kartu A2 ada di `G4ATUR` (docs/js/games4.js): `setara`, `lewat`, `aman`, `ekstra`.
