# kosakata — mengisi dan memeriksa kosakata per level (8 bahasa baru)

> **Lokasi isi (9.30.0):** semua isi ada di `docs/database`; arti tiap kolom dan cara mengedit di `docs/database/BACA-SAYA.md`. Sumber lama di `tools/` (`data_src`, `gsb_src`, `gcl_src`, `*_kosakata.txt`, `grammar.txt`, `kalimat_*.txt`, `vclue_<kode>.json`) dan alat yang membacanya (`gsb_release.py`, `split_ja.py`, `split_pv.py`, `vclue_build.js`, `kalimat_rangka.py`, `a1_bangun.py`, `dedup_*.py`, dan sejenisnya) SUDAH DIHAPUS. Bila masih disebut di bawah, itu catatan riwayat: jangan dicari atau dibuat ulang. Alat sekarang: `pasang_kosakata.py`, `gram_blok.py`, `gram_pecah.py`, `split_umum.py`, `gsb_next.py` + `gsb_build.py`, `gcl_build.py`, `vclue_cari.js` + `vclue_tambah.py`, rilis lewat `rakit.py`.

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> **Sebelum mulai:** baca `CLAUDE.md` dan `prompt/SUDAH-ADA.md`. Ini SATU-SATUNYA prompt untuk kosakata fr es ko ru tr tl pt ar; `<kode>2-kosakata.md` hanya memuat kekhasan bahasanya.

**Pemicu dari pemilik:** «buatkan kosakata level X di bahasa Y», «periksa level kosakata», «cocokkan dengan ujian», «lanjutkan kosakata». Kerjakan langsung, tanpa meminta rincian. Tidak menyebut bahasa = semua bahasa baru; tidak menyebut level = pekerjaan teratas di §2.

## 1. Keadaan sekarang (tabel 8.12.168; hitung ulang dengan perintah di bawah)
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

**B1 / TOPIK 3 (sejak 9.12.0):** fr 560 · es 687 · pt 855 · tr 816 · tl 777 · ko 726 · ru 709 · ar 573 (total 5.703). Batch 1 (9.8.0) 497 · batch 2 (9.9.0) 1.084 · batch 3 (9.10.0) 1.411 · batch 4 (9.11.0) 1.537 · batch 5 (9.12.0) 652 dari 112 konsep.
**Batch 5:** cakupan CEFR-J B1 naik 611 → 728 dari 2.147 (34%); 749 kata B1 konsepnya sudah ada di aplikasi tetapi belum di bahasa baru = daftar kerja batch 6; 670 belum punya konsep. Kata fr/es yang B2+ ATAU tidak ditemukan di FLELex/ELELex TIDAK dimasukkan (fr 58, es 21 calon). Kata es yang belum terbaca karena di luar potongan: sordo, simplificar, suministrar, árbitro, honestidad, veterinario, fluido (cek ulang).
Tabel salah yang ditemukan batch 5 (sudah diperbaiki): pt competir (compito), investir (invisto), consumir (consome); ko 디지털이다 (디지털이에요).
**B2 / TOPIK 4 (batch 1, 9.23.0, 27 Des 2026):** 798 kartu baru (sekitar 100 per bahasa, ko 63), termasuk 95 kartu konsep khas. Permintaan pemilik: **prioritas pertama = kata yang benar-benar dipakai di ujian**, sisanya bebas; **konsep khas satu bahasa juga dimasukkan** dengan level yang sesuai (menggantikan larangan lama «istilah khas satu negara»; agama hanya ungkapan sehari-hari seperti insyaallah).
Bukti: fr = leksikon buku DELF B2 Hachette (`DELFTP_B2NF_PDF/DELFB2TP_lexique.pdf`, `DELFSJ_B2NF_PDF/DELF-B2_Lexique.pdf` di delf.hachettefle.fr); es = Cervantes B1-B2 kolom B2; ru = minimum leksikal TRKI-2 (`plus.ac.at/wp-content/uploads/2021/06/Leksicheskii_minimum_po_russkomu_iazyku_kak_inostrannomu_2_uroven.pdf`, abjad di offset 0–300000) atau Kelly ≤ B2; ko = HANYA kata di daftar TOPIK/NIKL; ar = Kelly; pt (Celpe-Bras), tr (TYS), tl tidak punya daftar per kata: konsepnya dikuatkan bahasa lain.
Ada di daftar ujian tetapi belum dibuat (batch berikutnya): DELF: télétravail, embauche, bourse d'études, parité, surconsommation, recyclage, réchauffement, dépendant, éolienne, abonné, concurrence, patrimoine… · Cervantes B2: convivencia, marginación, explotación, censura, inundación, efecto invernadero, desarrollo sostenible, energía eólica, avance científico, base de datos, jornada laboral, periodo de prueba, beca… · ko 중급: 해결, 성과, 의논, 홍보, 편견, 균형, 교류, 주장.
**KOREA TOPIK 1–4 TUNTAS (9.25.0, 27 Des 2026):** 2.480 kartu baru (TOPIK 1 89, TOPIK 2 353, TOPIK 3 504, TOPIK 4 1.534), sehingga 902 / 773 / 1.356 / 2.072. Jangan disisir ulang. SENGAJA dilewati: nama kota/daerah, bilangan, imbuhan, ejaan kembar, turunan atau gabungan yang jelas dari kata yang sudah ada, kata alkohol/agama/militer/politik, singkatan percakapan. Kata seperti 갖다, 푸르다, 푸다, 꼽다, 뵙다, 머물다 punya bentuk khusus di `konjug.js` (`KX`). Kata yang artinya sama wajib punya clue di SEMUA anggotanya. Berikutnya untuk ko: TOPIK 5–6.

**KOREA TOPIK 4 (9.24.0, 27 Des 2026):** pemilik meminta satu bahasa dikerjakan dulu, Korea dipilih karena buktinya per kata (github julienshim/combined_korean_vocabulary_list, results.tsv, kolom topik_level 중급 dan nikl_level). 571 kartu baru; TOPIK 3 ± 850, TOPIK 4 ± 540. Aturan level: 중급 dengan NIKL A/B → TOPIK 3, C atau tanpa NIKL → TOPIK 4. Masih ± 2.500 entri 중급 belum berkartu; banyak di antaranya turunan, kata majemuk mudah, atau imbuhan. Lanjutkan dari daftar itu; kata tanpa bukti di daftar jangan dipakai.
**ATURAN CLUE & DUPLIKASI (sejak 9.12.0, dijaga tes `test_clue_baru.js`):** (1) satu kata di dua kartu → kedua kartu ber-clue; (2) dua kartu dengan arti Indonesia sama → keduanya ber-clue yang menjelaskan bedanya; (3) satu kalimat contoh hanya untuk satu kartu; (4) clue tidak boleh hanya mengulang arti; (5) kata kerja yang butuh preposisi/kasus tertentu, jenis kata yang tidak biasa (la mano, o problema), dan kata yang menipu → beri clue. Cara: tulis di `tools/clue_tangan.txt`, lalu `python3 tools/clue_baru.py --pasang` (hanya mengisi clue kosong), lalu fr_build, es_build, baru_build. Periksa duplikasi: `node tools/audit_ganda.js`. Kartu tanpa clue = artinya sudah jelas; jangan diisi asal.
**PATOKAN SEJAK 9.11.0 (permintaan pemilik): B1 BAHASA INGGRIS, dan untuk Korea level setara di Jepang (N3) dan Mandarin (HSK 3-4).** Ukur dengan CEFR-J (`cefrj-vocabulary-profile-1.5.csv`, 2.147 kata isi B1). Cakupan (maknanya ada di ≥ 3 dari 8 bahasa baru): sebelum batch 4 = 484 (23%), sesudah = 611 (28%). Masih 866 kata B1 yang konsepnya SUDAH ada di aplikasi tetapi belum ada di bahasa baru → inilah daftar kerja batch 5; 670 lagi belum punya konsep sama sekali.
Aturan batch 4: semua = kata Inggrisnya ≤ B1 di CEFR-J, ATAU konsep B1 di aplikasi yang juga ada di ≥ 2 dari HSK ≤ 4 / JLPT ≥ N3 / de-nl-eo ≤ B1. Lalu saringan per kata: fr ditolak bila FLELex Beacco B2+; es ditolak bila ELELex B2+; ru dan ar diterima sampai Kelly B2 (Kelly = frekuensi web, bukan silabus) bila Inggrisnya B1; ko = TOPIK/NIKL, atau setara HSK/JLPT. pt, tr, tl tidak punya daftar per kata.
JLPT N3 = CEFR B1 bila nilainya ≥ 104 (jlpt.jp), HSK 3-4 dipakai sebagai penguat saja.
Kata fr/es yang belum terbaca di potongan tabel: fr garantir, genre, geste, graine, graphique, grotte, guérir, carrière, marchandise, mentionner, échec, égalité, élever, élection, épuisé, œuvre; es arma, arrastrar, solución–sugerir, dan kata sesudah «verruga».
Tabel salah yang ditemukan batch 4 (sudah diperbaiki): pt engolir, inserir, prever, substituir, distribuir. tr frasa berakhiran milik (gözünü dikmek) jangan dipakai sebagai kata kerja. Arab بِالاِ… harus dibaca «bil-i…», periksa kolom latin.
Aturan batch 3 (lebih ketat): fr = FLELex Beacco per kata; es = ELELex per kata (level pertama yang nilainya > 0); ko = TOPIK/NIKL; ru = Kelly ≤ B1 atau minimum B1 SPbU; ar = Kelly ≤ B1; pt, tr, tl = konsep dikuatkan ≥ 3 dari 6 daftar (CEFR-J, fr, es, ko, ru, ar). Kata fr/es yang jatuh di luar potongan yang terbaca hanya dipakai bila ≥ 3 daftar lain mendukung (fr 27 calon: description, difficulté, loi, membre, économie …; es ±40 calon: aparecer, solución, víctima, riesgo …) → cocokkan lagi bila sempat.
Terbukti B2 ke atas dan DIBUANG di batch 3: fr analyse, annuler, chimie, expert, résoudre, traitement, urgent, vocabulaire; es tribunal, grosero, química, regañar, trasfondo, vacilar; ru ±100 calon (риск, анализ, религия, кризис …).
Temuan untuk batch lama: es profundidad (N:kedalaman) dan rasgar (V:merobek) = B2 di ELELex, sudah terlanjur rilis di 9.9.0; levelnya belum dipindah.
Calon berikutnya: ±230 konsep dari `python3` daftar kunci yang didukung ≥ 2 bahasa lama tetapi belum ada di 8 bahasa.
Tabel salah yang ditemukan batch 3 (sudah diperbaiki): pt manter, conter, possuir, fluir, concluir, destruir, satisfazer, proibir, reunir, distinguir, sugerir. Setiap verba pt berakhiran -ter, -uir, -erir, -fazer HARUS dibaca tabelnya.
Aturan batch 2: fr = FLELex Beacco ≤ B1 per kata; ru = Kelly ≤ B1 ATAU ada di minimum B1 SPbU; ar = Kelly ≤ B1; ko = TOPIK/NIKL; es, pt, tr, tl = konsep dikuatkan ≥ 3 dari 5 daftar (CEFR-J, FLELex, TOPIK/NIKL, Kelly ru, Kelly ar). es juga dicocokkan ke ELELex: 76 kata ≤ B1, 3 kata B2 dibuang, sisanya belum sempat dicek (potongan offset 100000, 400000, 700000, 900000, 1100000, 1300000).
Sumber baru: ELELex `cental.uclouvain.be/cefrlex/static/resources/es/ELELex.tsv` (1,44 juta huruf, 15 potong; ambil level pertama yang nilainya > 0; potongan: 200000 cada–comodísimo, 300000 compa–deformación, 500000 embargo–felicidad, 600000 –honorífico, 800000 la–ministerio, 1000000 papel–primero, 1200000 revista–sésamo) · minimum B1 Rusia SPbU `dspace.spbu.ru/bitstream/11701/40189/2/vkr_Davydovic.pdf` offset 100000 (2.361 satuan, untuk anak dwibahasa) · Camões `instituto-camoes.pt/images/REFERENCIAL_ebook.pdf` (cuplikan; inventaris B1 hlm. 86–87).
Ditolak karena B2 ke atas di sumber kata: fr ±130 calon (mis. muscle, nerf, vinaigre), es cima/escasez/estanque, ru banyak nomina ilmiah (процесс, эффект, структура).
Tabel yang salah di batch 2 (sudah diperbaiki): pt obter, incluir, opor, propor, cobrir, perseguir, servir, transferir; ar لَفَّ butuh akar lampau لَفَفْ; tr `başını sallamak` diganti `baş sallamak` (akhiran kepunyaan ikut pelaku).
Dasar pemilihan batch itu: ko = TOPIK 중급/초급 atau NIKL A/B (kata atau nominanya); ru, ar = Kelly ≤ B1 (B2 ke atas DIBUANG walau konsepnya B1); fr = FLELex Beacco ≤ B1; es = Cervantes B1 atau konsep dikuatkan ≥ 3 sumber; pt, tr, tl = konsep dikuatkan ≥ 3 dari 5 sumber (CEFR-J, FLELex, TOPIK/NIKL, Kelly ru, Kelly ar), karena daftar resmi B1-nya tidak terbuka.

Riwayat: 8.12.142 audit pertama · 8.12.164 A2/TOPIK 2 untuk 8 bahasa (+2.447 kata, +82 kata dasar ko/ru) · 8.12.165 cocok silabus fr es pt tr tl (+1.110 kata A1/A2, 155 pindah level, kartu salah arti dibetulkan). · 8.12.168 kata paling dasar (+176, 41 konsep baru, 4 kata turun ke level terendah).

## 2. Yang belum, urut kepentingan
1. ~~Kata tata bahasa paling dasar~~ SELESAI 8.12.168 (176 kartu A1/TOPIK 1: penyangkal, kata tunjuk, orang ketiga perempuan, sapaan, menanyakan umur/jam/nama, nama bahasa dan mata uang).
   Sengaja TIDAK dibuat: ru сделать/пойти (sudah tampil sebagai pasangan делать/идти), себя; ko 수 (ada di 수 있다), 두/한 sendirian (diajarkan lewat 한 명, 두 명, 한 번); partikel yang sudah jadi kartu grammar (는/가, ng, sa, ال); homonim yang katanya sudah dipakai (ko 저, 안, 개, 만; tr o).
   Konsep yang tidak ada di bahasa lama didaftarkan di `konsep.txt` pada folder batch (`id|arti`, lihat kepala `tools/pasang_kosakata.py`), dan bila perlu muncul awal ditambahkan ke tabel `kata_awal` (`docs/database/pemula.json`) di `docs/js/pemula.js`.
2. **pt:** baca bagian A2 Referencial Camões, lalu ulangi pencocokan.
3. **fr:** cocokkan ke FLELex Beacco (level per kata, paling kuat untuk Prancis).
4. ~~**ko:** kata 초급~~ SELESAI 9.25.0. **ru/ar:** Kelly A1 ±406/±426 dan A2 ±628/±826 belum; pilih yang berguna, lewati istilah berita, politik, agama, nama orang.
5. **tr:** 50 kata sasaran A1 tersisa (hitung ulang dari sumbernya di /tmp, jangan disimpan di proyek); sebagian memang sengaja dilewati.
6. Kata A2 «belum ada bukti» ditinjau ulang setelah butir 2 dan 3.
7. **B1 / TOPIK 3 batch berikutnya** (pemilik sudah meminta): konsep level B1 di bahasa lama yang belum ada di 8 bahasa. Sisa calon ±390: menteri, pengadilan, kualifikasi, situasi kerja, perawatan, pilihan kata sifat (rapi, ceroboh, keras kepala), verba (mengatur, merancang, menghibur, menghentikan). Buang yang tak lolos uji sumber seperti batch 9.8.0.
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
- Kata, level, dan konsep diedit di `docs/database`. `tools/<kode>_src/` tinggal tabel bentuk kata untuk `pasang_kosakata.py`.
