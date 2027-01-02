# kosakata — mengisi dan memeriksa kosakata per level (8 bahasa baru)

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

**Pemicu dari pemilik:** «buatkan kosakata level X di bahasa Y», «periksa level kosakata», «cocokkan dengan ujian», «lanjutkan kosakata». Kerjakan langsung, tanpa meminta rincian. Tidak menyebut bahasa = semua bahasa baru; tidak menyebut level = pekerjaan teratas di §2.

## 1. Keadaan sekarang
Jumlah kata per level: `STATUS.md`. Tabel ini hanya dasar bukti level A2.

| Kode | Dasar level A2 |
|---|---|
| fr | 497 di leksikon DELF/daftar A2, 110 lewat bahasa lain, 106 belum ada bukti |
| es | 327 di silabus Cervantes, 270 lewat bahasa lain, 128 belum |
| pt | 546 lewat bahasa lain, 125 belum (bagian A2 Camões belum terbaca) |
| tr | 159 di tesis Ünal, 300 lewat bahasa lain, 100 belum |
| tl | tidak ada daftar resmi; 312 di frekuensi McFarland, 324 lewat bahasa lain, 57 belum |
| ko | daftar resmi TOPIK 초급 (tidak memisahkan tingkat 1 dan 2; pembagiannya penilaian) |
| ru, ar | daftar Kelly A2, atau konsepnya A2 di bahasa lama |

«Lewat bahasa lain» = artinya tercantum di silabus bahasa lain; bukti lebih lemah. «Belum» bukan berarti salah: silabus tidak memuat semua kata. Semua isi buatan AI dan BELUM diperiksa penutur asli: katakan itu di setiap laporan.

## 1b. Riwayat singkat (angka: `STATUS.md`)
| Pekerjaan | Keadaan |
|---|---|
| A1 dan A2 / TOPIK 1–2, 8 bahasa | selesai, sudah dicocokkan ke silabus yang terbuka |
| ko TOPIK 1–4 | TUNTAS 9.25.0, jangan disisir ulang. Berikutnya TOPIK 5–6 |
| B2 batch 1, 8 bahasa | 9.23.0 |
| +1.000 per bahasa | ar 9.44.0 · ru 9.46.0 · fr 9.50.0 · tl es tr 9.54.0 · pt ar ru 9.58.0 |
| Kata khas, 50 per bahasa baru (makanan, adat, sapaan, rasa yang tidak ada padanannya) | 9.57.0; level perkiraan. Pemilik minta lagi = cari tema yang belum ada, pemasang menolak yang sudah ada |

Rincian tiap batch lama (kata yang dibuang, tabel verba yang pernah salah, potongan sumber yang belum terbaca): `arsip-prompt-lama.md`, bagian «Riwayat kosakata». Cari di sana hanya bila perlu.

## 1c. Resep «tambah 1.000 kata di bahasa baru yang paling sedikit» (pemilik sering meminta ini)
1. Bahasa paling sedikit: tabel jumlah kata di `STATUS.md`. Hanya 8 bahasa baru; ko biasanya sudah banyak.
2. `python3 tools/pembuat/calon.py hitung <kode…>`, lalu cetak calonnya per 300. Semua memakai konsep yang sudah ada, jadi tidak ada konsep baru.
3. **Tulis 1.250–1.300 baris per bahasa untuk mendapat 1.000.** 20–28% gugur karena katanya sudah dipakai kartu lain. Dilewati sejak awal: politik, militer, agama, alkohol, istilah usang, dan gabungan kata yang terlalu panjang.
4. Kalimat 3–8 kata, satu kalimat untuk satu kartu. Setiap bahasa punya kalimat sendiri; kalimat Indonesia boleh sama bila terjemahannya memang tepat.
5. Jalankan pembuatnya (`tools/pembuat/BACA-SAYA.md`), baca semua peringatan, lalu `tools/pasang_kosakata.py <folder> <kode>` tanpa dan dengan `--pasang`.
6. **Sebelum `--pasang`, salin `docs` dan `tools/<kode>_src` ke /tmp.** Pemasang yang berhenti di tengah meninggalkan data setengah jadi: pulihkan salinan dulu, jangan langsung diulang.
7. Level = (2 × median level konsep di bahasa lain + level Kelly) ÷ 3; tanpa Kelly = median. Jumlah per level tidak dipaksakan.
8. `node tools/pembuat/clue_cek.js` sampai kosong, `node tools/db.js --cek`, lalu baca tabel verba baru.
9. Rilis dengan `tools/pembuat/rilis.sh`.

Kata khas: nama konsep memakai bahasa Indonesia yang menjelaskan bendanya («sup bit merah»), bukan kata asingnya. Buat berkas konsep saat `docs` masih asli; kalau sebagian sudah terpasang, id konsep mendapat tambahan yang salah. Rusia: gender jamak ditulis `p`, ungkapan kerja tanpa tabel bentuk jangan ditulis di berkas bentuk.

## 1d. Aturan yang berlaku
**ATURAN CLUE & DUPLIKASI (sejak 9.12.0, dijaga tes `test_clue_baru.js`):** (1) satu kata di dua kartu → kedua kartu ber-clue; (2) dua kartu dengan arti Indonesia sama → keduanya ber-clue yang menjelaskan bedanya; (3) satu kalimat contoh hanya untuk satu kartu; (4) clue tidak boleh hanya mengulang arti; (5) kata kerja yang butuh preposisi/kasus tertentu, jenis kata yang tidak biasa (la mano, o problema), dan kata yang menipu → beri clue. Cara: tulis di `tools/clue_tangan.txt`, lalu `python3 tools/clue_baru.py --pasang` (hanya mengisi clue kosong). Periksa duplikasi: `node tools/audit_ganda.js`. Kartu tanpa clue = artinya sudah jelas; jangan diisi asal.

## 2. Yang belum, urut kepentingan
1. ~~Kata tata bahasa paling dasar~~ SELESAI 8.12.168 (176 kartu A1/TOPIK 1: penyangkal, kata tunjuk, orang ketiga perempuan, sapaan, menanyakan umur/jam/nama, nama bahasa dan mata uang).
   Sengaja TIDAK dibuat: ru сделать/пойти (sudah tampil sebagai pasangan делать/идти), себя; ko 수 (ada di 수 있다), 두/한 sendirian (diajarkan lewat 한 명, 두 명, 한 번); partikel yang sudah jadi kartu grammar (는/가, ng, sa, ال); homonim yang katanya sudah dipakai (ko 저, 안, 개, 만; tr o).
   Konsep yang tidak ada di bahasa lama didaftarkan di `konsep.txt` pada folder batch (`id|arti`, lihat kepala `tools/pasang_kosakata.py`), dan bila perlu muncul awal ditambahkan ke tabel `kata_awal` (`docs/database/pemula.json`) di `docs/js/pemula.js`.
2. **pt:** baca bagian A2 Referencial Camões, lalu ulangi pencocokan.
3. **fr:** cocokkan ke FLELex Beacco (level per kata, paling kuat untuk Prancis).
4. ~~**ko:** kata 초급~~ SELESAI 9.25.0. **ru/ar:** Kelly A1 ±406/±426 dan A2 ±628/±826 belum; pilih yang berguna, lewati istilah berita, politik, agama, nama orang.
5. **tr:** 50 kata sasaran A1 tersisa (hitung ulang dari sumbernya di /tmp, jangan disimpan di proyek); sebagian memang sengaja dilewati.
6. Kata A2 «belum ada bukti» ditinjau ulang setelah butir 2 dan 3.
7. **Kata berikutnya**: pakai resep §1c; bahasa yang paling sedikit didahulukan.
8. Setelah batch: `node` cetak tabel verba ko/pt/tr/ar baru dan BACA; 9.8.0 menemukan 실용적이다, impedir, produzir salah tabel. Arab ditulis tanpa alif kecil (هَذِهِ), kalau tidak, latinnya rusak.

## 3. Aturan level
- Urutan bukti: silabus/daftar resmi bahasa itu → penelitian kata sasaran → silabus bahasa serumpun untuk arti yang sama → level arti itu di bahasa lama → frekuensi. Jangan menebak.
- Kata yang menurut sumber resmi A1 masuk A1 walau sedang mengerjakan A2. Kata B1 jangan dipaksakan ke A2.
- **Uji level SEBELUM menulis kalimat**: `tools/cek_level_kata.py` (cara menyiapkan acuan ada di kepala berkas).
- Pindah level = ubah kolom level di `docs/database/kosakata/<kode>.json`. Kata yang sama harus satu level di satu bahasa.
- Es = Meksiko, pt = Brasil, padahal sumbernya ragam Spanyol/Portugal: pakai padanan setempat (jitomate, computadora, celular; celular, cardápio, endereço) dan tulis bedanya di clue.

## 4. Sumber dan cara membukanya
Daftarnya hanya untuk MENCOCOKKAN kata dan level (`hak-cipta.md`), TIDAK disimpan di ZIP. Jangan mengambil contoh kalimat atau penjelasannya. Simpan hasil ambil di /tmp. Situs dibuka dengan WebFetch; shell hanya bisa GitHub, pip, npm.
| Bahasa | Sumber | Cara |
|---|---|---|
| es | Plan Curricular Instituto Cervantes (acuan DELE), «Nociones específicas. Inventario A1-A2», kolom A1 dan A2 terpisah | buka dulu `cvc.cervantes.es/ENSENANZA/biblioteca_ele/plan_curricular/niveles/09_nociones_especificas_introduccion.htm`, lalu `…/09_nociones_especificas_inventario_a1-a2.htm` (B1: `…_b1-b2.htm`) |
| es | leksikon A2 (termasuk nociones generales) | `www.ucm.es/data/cont/media/www/pag-41464/a2_lexico.pdf` |
| fr | leksikon buku DELF A2 Hachette | `delf.hachettefle.fr/ressources/DELFSJ_A2NF_PDF/DELF%20A2%20SJ%20NF_Lexique.pdf` |
| fr | FLELex Beacco: kolom terakhir = level tiap kata | halaman `cental.uclouvain.be/cefrlex/flelex/download/` → `FleLex_TT_Beacco.tsv`; ±714.000 huruf, urut abjad, 8 potong (`offset` kelipatan 100000) |
| fr | daftar A2 tidak resmi, hanya pelengkap | `minddory.com/french-vocabulary-list/delf-a2` |
| pt | Referencial Camões PLE (acuan resmi Portugal) | `www.instituto-camoes.pt/activity/centro-virtual/referencial-camoes-ple`, ±910.000 huruf; A1 di offset 0 (sudah), kata A2 belum ditemukan sampai 300000. Cadangan: `ermy.io/portugues/pdf/vocabulary-a1-a2/` (850 kata A1–A2 dari sumber yang sama) |
| tr | tesis İlyas Ünal, Marmara 2019: Tablo 5 (A1), Tablo 60 dst. (A2) | `katalog.marmara.edu.tr/veriler/yordambt/cokluortam/2F/5d72434045df1.pdf`, tabelnya di offset 100000 |
| tl | McFarland 1989, 2000 kata tersering (frekuensi, bukan level) | en.wiktionary.org «Frequency lists/Tagalog/Top 2,000 …». Penelitian UP Diliman tentang buku ajar CEFR gagal dibuka |
| ko | daftar resmi TOPIK (초급/중급) + NIKL | GitHub `julienshim/combined_korean_vocabulary_list` |
| ru ar | Kelly | GitHub `ssharoff/ssharoff.github.io` folder kelly; label levelnya campur huruf Kiril dan huruf kecil: samakan dulu |
| arti (semua) | CEFR-J | GitHub `openlanguageprofiles/olp-en-cefrj` |

Cara memakai halaman sumber: jangan meminta seluruh isinya; kirim daftar kata KITA, minta dikelompokkan «A2 / A1 / tidak ada». Hasil ambil tidak tersimpan otomatis; tulis ke berkas di /tmp saat itu juga.

## 5. Alur kerja (sekali jalan)
1. Hitung keadaan (§1), pilih pekerjaan (§2), ambil sumbernya (§4).
2. Bandingkan dua arah: kata kita yang levelnya tidak cocok, dan kata sumber yang belum kita punya. Pemilik selalu mau keduanya: betulkan sekaligus tambal.
3. Cari kunci konsep: `python3 tools/cek_level_kata.py cari <kata Indonesia/Inggris>`. Kunci harus sudah ada, belum terisi bahasa itu, dan artinya cocok persis. Pilih kunci paling sederhana (`N:tenggorokan`, bukan `N:rongga tenggorokan`).
4. Tulis per bahasa `<kode>.txt`: `kunci|kata|kalimat|arti|clue|level|sumber` + berkas bentuk kata (format di kepala `tools/pasang_kosakata.py`).
   Kalimat 3–8 kata, alami, tata bahasa level itu, beragam. Arti = terjemahan tepat kalimat ITU. Clue hanya bila berguna. fr wajib IPA kata dan kalimat; ru tekanan U+0301; ar harakat lengkap; ko dan ru romanisasi otomatis.
   Lewati politik, militer, agama, alkohol, seks, dan istilah usang. Konsep khas satu bahasa (눈치, saudade, bayanihan, ofrenda …) BOLEH dan diminta pemilik: daftarkan di `konsep.txt` pada folder batch, level sesuai saat biasanya diajarkan.
5. Baca ulang SEMUA baris sebagai penutur asli yang teliti.
6. `python3 tools/pasang_kosakata.py <folder> <kode> …` (periksa), lalu tambah `--pasang`.
   Arab: tulis format padat satu berkas lalu `python3 tools/ar_susun.py <folder>`; tabel verba lemah diturunkan otomatis.
7. Verba baru: lihat tabelnya; yang salah ditambah ke pengecualian `docs/js/konjug.js` + contoh di `test_konjug_arab.js`.
8. `python3 tools/rakit.py "ringkasan"`, `python3 tools/cek_progres.py <docs versi lama>`, kirim ZIP + HTML.
9. Perbarui §1b dan §2 di berkas ini (satu baris saja).

**Banyak bahasa sekaligus:** pemilik pernah minta «jalankan beberapa agen sekaligus biar cepet». Bila ia meminta agen, pakai satu agen per bahasa: beri bahan + pemeriksa yang sama, tulis hanya ke folder sementara, dilarang mengubah proyek dan membuat agen lain; pemasangan dilakukan satu orang di akhir. Dua putaran 8 dan 5 agen selesai ±5–10 menit per putaran.

## 6. Temuan yang jangan terulang
- `O:miliknya` berjudul «(perempuan)», tetapi pt dan ar dulu berisi bentuk laki-laki (dele, ـهُ). Dibetulkan 8.12.168; bentuk laki-laki di `O:miliknya laki-laki`.
- Kata yang tampak belum ada bisa jadi ada di level lebih tinggi (ko 그런데, 싫다; fr le français): `pasang_kosakata.py` menyebutkannya; pindahkan levelnya, jangan buat kartu kedua.
- Latin Arab: kata tugas yang selalu berharakat akhir ditulis lengkap (huwa, anta, ayna, maʿa), kata benda berhenti tanpa harakat akhir.
- **Arti konsep bisa bercampur.** `N:punggung` berjudul «Punggung / Menghafal», sehingga 6 bahasa terisi kata «menghafal». `V:bekerja` berjudul «Bekerja (paruh waktu)», sehingga 4 bahasa hanya berisi kerja paruh waktu. Sudah dibetulkan. Baca judul konsep DAN kata di de/nl/en/ja sebelum mengisi.
- Masih longgar dan belum diubah: `N:kumis` di ru, tl, pt, ar berisi kata «janggut»; `A:sakit` di ru, tr, tl, ar dan `A:menikah` di beberapa bahasa berisi kata kerja; `A:keras` = berisik (pt, tl); ko `N:jam dinding` = 시계 lebih sempit dari artinya.
- Kata baru di konsep lama yang diganti isinya tetap memakai jadwal hafalan lama. Beri tahu pemilik.
- Homonim menipu daftar frekuensi dan Kelly Arab (tanpa harakat): bandingkan kata berharakat, bukan rangkanya.
- Frekuensi infinitif Turki dan verba Tagalog selalu tampak rendah: jangan dipakai menggugurkan kata.
- Kata gabungan (торговый центр, güneş gözlüğü) tidak ada di daftar mana pun: nilai lewat konsepnya.
- `node tests/jalankan.js --ekstrak` menimpa suntingan tes yang belum di-`--pak`.
- Kata, level, dan konsep diedit di `docs/database`. `tools/<kode>_src/` tinggal tabel bentuk kata untuk `pasang_kosakata.py`.
