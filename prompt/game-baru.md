# GAME: buat atau kembangkan satu game di satu bahasa

> **Lokasi isi (9.30.0):** semua isi ada di `docs/database`; arti tiap kolom dan cara mengedit di `docs/database/BACA-SAYA.md`. Sumber lama di `tools/` (`data_src`, `gsb_src`, `gcl_src`, `*_kosakata.txt`, `grammar.txt`, `kalimat_*.txt`, `vclue_<kode>.json`) dan alat yang membacanya (`gsb_release.py`, `split_ja.py`, `split_pv.py`, `vclue_build.js`, `kalimat_rangka.py`, `a1_bangun.py`, `dedup_*.py`, dan sejenisnya) SUDAH DIHAPUS. Bila masih disebut di bawah, itu catatan riwayat: jangan dicari atau dibuat ulang. Alat sekarang: `pasang_kosakata.py`, `gram_blok.py`, `gram_pecah.py`, `split_umum.py`, `gsb_next.py` + `gsb_build.py`, `gcl_build.py`, `vclue_cari.js` + `vclue_tambah.py`, rilis lewat `rakit.py`.

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> **Sebelum mulai:** `CLAUDE.md`, lalu `prompt/SUDAH-ADA.md`.

Perintah pemilik: **«kembangkan game X di bahasa Y»**. Bentuk lain yang sama artinya: «buat game X untuk Y», «game X di semua bahasa baru», «game apa yang cocok untuk Y?».
Kalimat itu sudah cukup. Jangan minta rincian; ambil keputusan dengan aturan di bawah dan sebutkan keputusannya di laporan.

## 1. Pahami perintahnya
1. Jalankan `python3 tools/cek_game.py --status`. Itu daftar game yang benar-benar ada.
2. Cocokkan X dengan nama game atau dengan Menu (§2). Nama boleh longgar: «gender» = Tebak gender, «kasus» = Kasus. Y boleh satu bahasa, beberapa, atau «semua» (= 8 bahasa baru).
3. Pilih jalurnya:

| Keadaan | Yang dikerjakan |
|---|---|
| X sudah ada di Y | **Kembangkan**: perbaiki soal lemah, tambah jenis soal, lalu level berikutnya. Jangan membuat game kembar |
| X ada di bahasa lain saja | **Pindahkan**: pakai mesin yang sama, isi datanya untuk Y. Bila mesinnya khusus satu bahasa, jadikan umum tanpa mengubah hasilnya di bahasa asal |
| X belum ada, tetapi ada di Menu | **Buat** menurut Menu |
| X tidak ada di mana pun | **Rancang** (§3), tulis barisnya di Menu, lalu buat |
| X tidak cocok untuk Y (mis. gender untuk Korea) | Jangan dipaksakan. Jelaskan satu kalimat dan kerjakan padanan terdekat di Menu |

4. Y bahasa lama (en nl de eo ja zh): game baru boleh dibuat karena diminta, tetapi datanya di berkas game sendiri. Kosakata, kartu, dan kalimat bahasa lama tetap TIDAK diubah.

Hanya tanya pemilik bila X bisa berarti dua game yang sangat berbeda.

## 2. Menu game
Sumber «otomatis» berarti soal dibuat dari data yang sudah ada, tanpa menulis bank soal baru. Utamakan yang ini.

### Untuk banyak bahasa
| Game | Inti latihan | Cocok untuk | Sumber |
|---|---|---|---|
| Tebak kata `tk`, Lengkapi `lk`, Susun `sk`, Angka `ak` | sudah ada | 8 bahasa baru | `games4.js` |
| Bentuk kata kerja `kj` | sudah ada | 8 bahasa baru | `games5.js` |
| Kata dalam kalimat `kk` | sudah ada | 8 bahasa baru | `games5.js` |
| Pahami kalimat `pk` | sudah ada | 14 bahasa | `games5.js` |
| Tebak gender `gd` | sudah ada | fr es pt ru ar | `games5.js`; kata dua gender di `G5DUA` |
| Bentuk jamak `jm` | sudah ada | fr es pt ru ar | `games5.js`; kata berjamak ganda dilewati (`G5JGN`) |
| Pasangan mirip `pm` | dua kata yang sering tertukar dalam kalimat | semua | clue di aplikasi = kolom ke-5 tiap kata (`e[4]`; banyak di de ja nl ko ru tr, sedikit di tl pt ar) + kalimat baru |
| Dikte `dk` | dengar → ketik; tanda baca dan harakat dimaafkan | semua | otomatis: kalimat GSB |
| Jam & tanggal `dt`, Harga `px`, Menyebutkan nomor `num` | dengar / lihat → jawab | dipindahkan ke 8 bahasa baru | mesin VG `games3.js`; angka dari `G4ANG` |
| Shadowing `shd` | tirukan kalimat | dipindahkan ke 8 bahasa baru | mesin yang ada + GSB |
| Percakapan `pc` | pilih balasan yang wajar menurut situasi | semua | bank baru, 60 situasi per level |

### Khas satu bahasa (kesulitan utamanya di ujian)
| Bahasa | Game yang paling berguna, berurutan |
|---|---|
| ko | Partikel (은/는 이/가 을/를 에 에서) · Tingkat kesopanan (해요체 / 합니다체 / 반말) · Kata satuan (`satuan.js`) · Angka asli atau Sino |
| ru | Kasus (6 kasus) · Aspek (делать / сделать) · Verba gerak (идти / ходить / ехать / ездить) |
| tr | Rangkai akhiran (ev + ler + im + de) · Harmoni vokal |
| tl | Fokus verba (-um- mag- -in i- -an) · Aspek · ang / ng / sa |
| ar | Akar kata (ك ت ب) · Kesesuaian gender dan jumlah · Baca harakat |
| fr | être atau avoir di passé composé · le / du / de · Pelafalan huruf bisu |
| es | ser atau estar · por atau para · pretérito atau imperfecto |
| pt | ser / estar / ficar · Gabungan preposisi (no, na, do, pelo) · perfeito atau imperfeito |
| ja | Partikel · Bentuk て · は atau が |
| zh | Nada · 了 / 过 / 着 · Pelengkap (得, 完, 到) |
| de | Jamak · Letak verba |
| nl | er · Letak verba |
| en | a / the / tanpa artikel · Pilihan kala |
| eo | Akuzativo -n · Tabel korelativo · Awalan dan akhiran |

Diminta menyarankan game: tawarkan paling banyak 3 dari tabel, urut manfaat, satu kalimat alasan masing-masing.

## 3. Rancangan (tentukan sebelum menulis kode)
- Satu game melatih **satu** hal. Tulis tujuannya dalam satu kalimat: «Sesudah 5 menit, pelajar bisa …».
- Jenis soal 2–4 (`modes`), dari mengenali ke menghasilkan: pilih → dengar → susun / ketik.
- **Level mengikuti ujian bahasa itu. Mulai dari level terendah sampai lengkap**, baru naik. Kata di soal tidak melebihi level soal.
- Banyak soal per level: buatan otomatis minimal 100; bank tulisan tangan minimal 60.
- Soal baru dibuka bertahap menurut urutan materi (`g4Buka`), kata umum lebih dulu (`udRank`).

## 4. Aturan soal
1. **Tepat satu jawaban benar**, kecuali soal memang `multi` dan mengatakannya.
2. Pengecoh harus salah tetapi masuk akal: bentuk lain dari kata yang sama lebih baik daripada kata acak.
3. Sebelum menawarkan dua pilihan bersama, periksa: ragam formal / santai, sinonim, ejaan ganda, pelaku yang gendernya tidak terlihat (я, je, eu, أنا), dan arti Indonesia yang tidak membedakan waktu. Yang sama-sama bisa dipakai masuk `setara` di `G4ATUR`.
4. Arti Indonesia selalu tampil, kecuali arti itu jawabannya.
5. Sesudah menjawab: kalimat utuh + suara, romanisasi (ko ru ar ja zh), arti, dan **alasan satu kalimat** kenapa itu benar.
6. Urutan kata bebas (ko ru tr tl): urutan lain dinilai ◐, bukan ✗.
7. Kalimat buatan sendiri harus natural dan sederhana. Ragu = buang. Spanyol = Meksiko, Portugis = Brasil, Arab = MSA berharakat.
8. Aturan yang bisa dihitung (angka, konjugasi, jamak) dibuat fungsi dan dicek dengan sumber kedua (pustaka Python atau tabel di aplikasi), bukan diketik satu per satu.

## 5. Tempat dan bentuk kode
- Game pilihan / susun untuk bahasa baru: `docs/js/games4.js`. Bank soal di atas ±30 KB: berkas sendiri `docs/js/gamedata-<kode>.js`, daftarkan `<script>`-nya di `docs/index.html` sebelum `games4.js`. `sw.js` disinkronkan sendiri.
- Game suara / ketik angka: mesin `VG` di `docs/js/games3.js`.
- Daftarkan `GXL.push({id,ic,t,d,tag,lg})` dan `GXX[id]={pre,modes,def:{n,r,modes,lvs:[]},cells(o),make(c),lvl atau lvd,empty}`.
  - `cells` → `[{k,lv,…}]`. `k` = kunci jadwal, tidak boleh berubah sesudah rilis: pakai isi soal atau `g4Hash(kalimat)`, bukan nomor urut.
  - `make` → `{g,k,L,cell,parts,blanks:[{lab,opts,ok,asing,lbl}],tr,fullTxt,expl,asing}`; tambahan: `putar` + `atas` (soal dengar), `papan` + `act` + `skor` (tampilan sendiri, contoh `skMake`).
- `id` = `<kode>_<bahasa>`, `pre` = `<kode>|<bahasa>|`. Kode yang sudah terpakai: pl ku ra fk kl ea se nd bc kr gk gd jm kj kk pk ak aq dn dr dt dv gc jc jt ks lk nu ph pv px sc sh sk tk zc zv.
- Buat satu mesin untuk semua bahasa yang cocok, walaupun baru satu bahasa yang diisi.
- Nama game untuk pemilik dalam bahasa Indonesia biasa. Uraian satu kalimat, tanpa istilah teknis.

## 6. Pemeriksaan
1. `python3 tools/cek_game.py --pilihan <id> 100` → **baca semuanya**. Cari soal berjawaban ganda, kalimat janggal, dan arti yang keliru. Ulangi sampai satu putaran bersih.
2. `python3 tools/cek_game.py <id>` → 40 soal dimainkan otomatis, gambar gelap + terang di `/tmp/game`. Lihat gambarnya: tidak terpotong, Arab dari kanan ke kiri, tombol muat.
3. Tambah cek ke `test_game4.js` (`node tests/jalankan.js --ekstrak`, ubah, lalu `--pak`): jumlah soal per level, kunci unik, jawaban ada di pilihan, tidak ada pasangan `setara`.
4. `python3 tools/rakit.py "ringkasan"`.

## 7. Selesai bila
- [ ] Level terendah lengkap dan semua butir §6 lolos
- [ ] Game muncul di tab Games di bawah bahasanya
- [ ] Satu kalimat di `GM_NEWS` (`docs/js/gram.js`)
- [ ] Menu §2, Progres §8, dan `SUDAH-ADA.md` diperbarui
- [ ] ZIP dan HTML dikirim

Laporan ke pemilik, singkat: game apa, melatih apa, berapa soal dan level mana, apa yang belum, dan bahwa isinya belum diperiksa penutur asli.

## 8. Progres
| Game | Bahasa | Level selesai | Berikutnya |
|---|---|---|---|
| Tebak kata `tk` | fr es ko ru tr tl pt ar | semua kata yang ada | otomatis ikut kosakata baru |
| Lengkapi `lk`, Susun `sk` | fr es ko ru tr tl pt ar | terendah | otomatis ikut kalimat grammar baru; tambah `hanya` (pengecoh tetap, paling aman), `aman`, `setara`, atau `lewat` di `G4ATUR` untuk kartu baru; soal harus ≥55% kalimat |
| Angka `ak` | fr es ko ru tr tl pt ar | 0–9999 (Tagalog: di atas 99 hanya ratusan dan ribuan bulat) | uang dan nomor telepon |
| Kata dalam kalimat `kk`, Bentuk kata kerja `kj` | 8 bahasa baru | semua level yang ada | otomatis ikut kosakata baru |
| Pahami kalimat `pk` | 14 bahasa | semua level yang ada | – |
| Tebak gender `gd`, Bentuk jamak `jm` | fr es pt ru ar | semua level yang ada | – |
| Susun kalimat `sk` | juga en de nl eo | semua level yang ada | – |
| Khas: partikel `pl_ko`, kasus `ku_ru`, akhiran `ra_tr`, fokus `fk_tl`, akar `kl_ar`, être/avoir `ea_fr`, ser/estar `se_es`, gabungan `gk_pt` | satu bahasa | selesai 9.14.0 | usulan berikut yang belum dibuat: kata satuan & tingkat sopan ko, aspek & verba gerak ru, harmoni vokal tr, kesesuaian sifat & al- ar, partitif & huruf bisu fr, por/para & Meksiko–Spanyol es, ser/estar/ficar pt |
| Bahasa lama: `tk kk kj nd bc kr` | en de nl eo ja zh | selesai 9.14.0 | – |
| Grammar Cloze `gcl` | zh ja de nl en eo | lihat `--status` | eo A1 selesai (105 soal), lanjut A2 |
