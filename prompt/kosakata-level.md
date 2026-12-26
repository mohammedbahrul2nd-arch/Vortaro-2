# kosakata — mengisi dan memeriksa kosakata per level (8 bahasa baru)

> **Sebelum mulai:** baca `CLAUDE.md` dan `prompt/SUDAH-ADA.md`. Ini SATU-SATUNYA prompt untuk kosakata fr es ko ru tr tl pt ar; `<kode>2-kosakata.md` hanya memuat kekhasan bahasanya.

**Pemicu dari pemilik:** «buatkan kosakata level X di bahasa Y», «periksa level kosakata», «cocokkan dengan ujian», «lanjutkan kosakata». Kerjakan langsung, tanpa meminta rincian. Tidak menyebut bahasa = semua bahasa baru; tidak menyebut level = pekerjaan teratas di §2.

## 1. Keadaan sekarang (8.12.168)
| Kode | A1 / TOPIK 1 | A2 / TOPIK 2 | Di atasnya | Dasar level A2 |
|---|---|---|---|---|
| fr | 676 | 712 | 46 | 497 di leksikon DELF/daftar A2, 110 lewat bahasa lain, 106 belum ada bukti |
| es | 765 | 725 | 55 | 327 di silabus Cervantes, 270 lewat bahasa lain, 128 belum |
| pt | 717 | 671 | 69 | 546 lewat bahasa lain, 125 belum (bagian A2 Camões belum terbaca) |
| tr | 853 | 559 | 74 | 159 di tesis Ünal, 300 lewat bahasa lain, 100 belum |
| tl | 677 | 693 | 60 | tidak ada daftar resmi; 312 di frekuensi McFarland, 324 lewat bahasa lain, 57 belum |
| ko | 813 | 412 | 144 | kata baru = daftar resmi TOPIK 초급 (tidak memisahkan tingkat 1 dan 2; pembagiannya penilaian) |
| ru | 735 | 448 | 86 | daftar Kelly A2, atau konsepnya A2 di bahasa lama |
| ar | 638 | 540 | 68 | sama dengan ru |

Hitung ulang, jangan percaya tabel ini bila versinya sudah lebih baru:
`node -e 'const V=require("./tests/load.js");for(const l of "fr es ko ru tr tl pt ar".split(" ")){const c={};for(const k of V.D.C)for(const e of k[3][l]||[])c[e[3]]=(c[e[3]]|0)+1;console.log(l,c)}'`

«Lewat bahasa lain» = artinya tercantum di silabus bahasa lain; bukti lebih lemah. «Belum» bukan berarti salah: silabus tidak memuat semua kata. Semua isi buatan AI dan BELUM diperiksa penutur asli: katakan itu di setiap laporan.

Riwayat: 8.12.142 audit pertama · 8.12.164 A2/TOPIK 2 untuk 8 bahasa (+2.447 kata, +82 kata dasar ko/ru) · 8.12.165 cocok silabus fr es pt tr tl (+1.110 kata A1/A2, 155 pindah level, kartu salah arti dibetulkan). · 8.12.168 kata paling dasar (+176, 41 konsep baru, 4 kata turun ke level terendah).

## 2. Yang belum, urut kepentingan
1. ~~Kata tata bahasa paling dasar~~ SELESAI 8.12.168 (176 kartu A1/TOPIK 1: penyangkal, kata tunjuk, orang ketiga perempuan, sapaan, menanyakan umur/jam/nama, nama bahasa dan mata uang).
   Sengaja TIDAK dibuat: ru сделать/пойти (sudah tampil sebagai pasangan делать/идти), себя; ko 수 (ada di 수 있다), 두/한 sendirian (diajarkan lewat 한 명, 두 명, 한 번); partikel yang sudah jadi kartu grammar (는/가, ng, sa, ال); homonim yang katanya sudah dipakai (ko 저, 안, 개, 만; tr o).
   Konsep yang tidak ada di bahasa lama ditulis di `tools/konsep_baru.tsv` (BUKAN di data_src/data.js), dan bila perlu muncul awal ditambahkan ke `UD_KATA` di `docs/js/pemula.js`.
2. **pt:** baca bagian A2 Referencial Camões, lalu ulangi pencocokan.
3. **fr:** cocokkan ke FLELex Beacco (level per kata, paling kuat untuk Prancis).
4. **ko:** ±786 kata 초급 belum punya kartu (`tools/rujukan/sisa_ko_TOPIK_I.txt`). **ru/ar:** Kelly A1 ±406/±426 dan A2 ±628/±826 belum; pilih yang berguna, lewati istilah berita, politik, agama, nama orang.
5. **tr:** 50 kata sasaran A1 tersisa (`tools/rujukan/sisa_tr_A1.txt`); sebagian memang sengaja dilewati.
6. Kata A2 «belum ada bukti» ditinjau ulang setelah butir 2 dan 3.
7. B1 / TOPIK 3 hanya bila diminta: sekarang cuma sisa kata, bukan daftar yang disusun.

## 3. Aturan level
- Urutan bukti: silabus/daftar resmi bahasa itu → penelitian kata sasaran → silabus bahasa serumpun untuk arti yang sama → level arti itu di bahasa lama → frekuensi. Jangan menebak.
- Kata yang menurut sumber resmi A1 masuk A1 walau sedang mengerjakan A2. Kata B1 jangan dipaksakan ke A2.
- **Uji level SEBELUM menulis kalimat**: `tools/cek_level_kata.py` (cara menyiapkan acuan ada di kepala berkas).
- Pindah level = ubah satu baris di `tools/level_baru.txt` (yang tak tercantum = level terendah). Kata yang sama harus satu level di satu bahasa.
- Es = Meksiko, pt = Brasil, padahal sumbernya ragam Spanyol/Portugal: pakai padanan setempat (jitomate, computadora, celular; celular, cardápio, endereço) dan tulis bedanya di clue.

## 4. Sumber dan cara membukanya
Daftarnya TIDAK disimpan di ZIP (hak lembaga / non-komersial). Simpan hasil ambil di /tmp. Situs dibuka dengan WebFetch; shell hanya bisa GitHub, pip, npm.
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

Pelajaran saat mengambil: halaman yang tidak mau disalin utuh tetap mau MENCOCOKKAN: kirim daftar kata kita, minta dikelompokkan «A2 / A1 / tidak ada». Hasil ambil tidak tersimpan otomatis; tulis ke berkas saat itu juga.

## 5. Alur kerja (sekali jalan)
1. Hitung keadaan (§1), pilih pekerjaan (§2), ambil sumbernya (§4).
2. Bandingkan dua arah: kata kita yang levelnya tidak cocok, dan kata sumber yang belum kita punya. Pemilik selalu mau keduanya: betulkan sekaligus tambal.
3. Cari kunci konsep: `python3 tools/cek_level_kata.py cari <kata Indonesia/Inggris>`. Kunci harus sudah ada, belum terisi bahasa itu, dan artinya cocok persis. Pilih kunci paling sederhana (`N:tenggorokan`, bukan `N:rongga tenggorokan`).
4. Tulis per bahasa `<kode>.txt`: `kunci|kata|kalimat|arti|clue|level|sumber` + berkas bentuk kata (format di kepala `tools/pasang_kosakata.py`).
   Kalimat 3–8 kata, alami, tata bahasa level itu, beragam. Arti = terjemahan tepat kalimat ITU. Clue hanya bila berguna. fr wajib IPA kata dan kalimat; ru tekanan U+0301; ar harakat lengkap; ko dan ru romanisasi otomatis.
   Lewati politik, militer, agama, alkohol, seks, istilah usang, dan istilah khas satu negara.
5. Baca ulang SEMUA baris sebagai penutur asli yang teliti.
6. `python3 tools/pasang_kosakata.py <folder> <kode> …` (periksa), lalu tambah `--pasang`.
7. Verba baru: lihat tabelnya; yang salah ditambah ke pengecualian `docs/js/konjug.js` + contoh di `test_konjug_arab.js`.
8. `python3 tools/rakit.py "ringkasan"`, `python3 tools/cek_progres.py <docs versi lama>`, kirim ZIP + HTML.
9. Perbarui §1, §2, dan riwayat di berkas ini.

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
- `tools/pt_src/terjemahan/` memuat pt DAN ar untuk 863 konsep awal: suntingan di `A1_kosakata.txt` hasil akan tertimpa.
