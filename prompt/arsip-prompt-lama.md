# ARSIP PROMPT LANJUTAN (gabungan)

> **Lokasi isi (9.30.0):** semua isi ada di `docs/database`; arti tiap kolom dan cara mengedit di `docs/database/BACA-SAYA.md`. Sumber lama di `tools/` (`data_src`, `gsb_src`, `gcl_src`, `*_kosakata.txt`, `grammar.txt`, `kalimat_*.txt`, `vclue_<kode>.json`) dan alat yang membacanya (`gsb_release.py`, `split_ja.py`, `split_pv.py`, `vclue_build.js`, `kalimat_rangka.py`, `a1_bangun.py`, `dedup_*.py`, dan sejenisnya) SUDAH DIHAPUS. Bila masih disebut di bawah, itu catatan riwayat: jangan dicari atau dibuat ulang. Alat sekarang: `pasang_kosakata.py`, `gram_blok.py`, `gram_pecah.py`, `split_umum.py`, `gsb_next.py` + `gsb_build.py`, `gcl_build.py`, `vclue_cari.js` + `vclue_tambah.py`, rilis lewat `rakit.py`.

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

Semua prompt lanjutan lama, isi UTUH tanpa diubah; dipisah penanda «<!-- ##### berkas asal: … -->». Jangan diedit/diperbarui; tidak perlu dibaca untuk tugas aktif.

<!-- ##### berkas asal: arsip/PROMPT_LANJUTAN_7.105.2_ARSIP.md -->
## Fitur 7.105.2 (SELESAI)
- Desktop: blok @media(min-width:960px) di akhir ui.css memperbaiki bar menu atas (sebelumnya melebar setinggi layar). Sorotan Indonesia (tg[].id) kini tampil di sisi depan & belakang soal kartu grammar Pustaka (gzpTr di gram.js). Tombol kuning Pustaka/Games di layar Kartu dihapus (ui.js).

Konteks: proyek PWA Vortaro (folder vortaro/, game di docs/js, tes di tests/). Lampirkan vortaro-pwa-7.105.1.zip (atau versi terbaru); ekstrak, lalu jalankan semua tests/test_*.js (semua harus lulus, tidak ada kata GAGAL). Aku memakai Claude free plan: kerjakan per tahap kecil, dan SETIAP SELESAI satu tahap kirim zip + prompt lanjutan sebelum token habis (jangan menunggu semuanya selesai).

## Status (7.105.1 — bank soal terakhir: nl A1 selesai; fitur 7.101.0–7.105.0 di bawah)
Game cloze grammar `gcl_zh/ja/de/nl/en/eo` sudah ada (docs/js/gamedata14.js, mesin GXX, mode pilih + ketik, 🚩 laporan). Bank soal GCX dibuat oleh `python3 tools/gcl_build.py [lang]` dari `tools/gcl_src/<lang>_<level>.txt` ke `docs/js/gamedata15.js` (zh), 16 (ja), 17 (de), 18 (en), 19 (nl), 20 (eo).
Cakupan terakhir (kartu bertanya / total): **nl A1 98/98 (100%, 196 soal), en A2 153/153 (306 soal), en A1 65/65 (130 soal), de A1 102/102 (204 soal), de A2 93/93 (186 soal)**; **zh HSK 1 138/138 (100%, 276 soal), zh HSK 2 211/211 (100%, 422 soal), zh HSK 3 140/140 (100%, 280 soal), ja N5 84/84 (100%, 168 soal), ja N4 132/132 (100%, 264 soal)**; semua level lain 0%: HSK4 0/111, HSK5 0/102; ja N3 0/182, N2 0/197, N1 0/253; B1 0/134, B2 0/30, C1 0/27; B1 0/203, B2 0/117, C1 0/65, C2 0/20; A2 0/123, B1 0/88, B2 0/100, C1 0/112, C2 0/105; eo A1 0/48, A2 0/71, B1 0/69, B2 0/48, C1 0/33, C2 0/42. Total 1216/3496 (34,8%). Tes: nq>=2432, made>=4864.


## Fitur 7.105.0 (SELESAI, jangan dikerjakan ulang)
- **Sorotan Indonesia di tag grammar**: `Gn: asing >> Indonesia` (aturan di `aiTagSpec`; parser `gmIdSplit/gmIdTrOk` di `gmResolveTags`; tersimpan `tg[].id`; tampil lewat `gmTagId` + `gmHLS(i,ids,'id')` di `gmExBlock` dan `libSnips`). Tes: tests/test_idhl.js. Sisa/opsional: pakai `tg[].id` untuk soal Grammar Cloze arah «kosongkan kata Indonesia» (gzvIdSpan/gzTrH) dan cek visual `<mark>` di baris .idn.

## Fitur 7.104.0 (SELESAI, jangan dikerjakan ulang)
- **Prompt Kelas AI mengutamakan kalimat NATURAL**: konstanta `AINAT` (ai-class.js) dipasang di `aiBodyParts` (Pustaka Reading/Listening/Dialog/Kalimat + prompt kartu), `aiRules` (Penjelasan), `aczBuild` (ai-cloze.js) dan `aqBuild` (ai-gameq.js); `aqSentBuild` mewarisinya. Jumlah = MAKSIMUM, kartu boleh tidak terpakai/dilewati. Jangan menambah aturan «wajib N» / «setiap kalimat harus memuat kartu» tanpa menyebut bahwa kalimat natural lebih penting.
- **Tab «🎯 Akurat»** (`aiT='acc'`, `aiBuildAcc`, `AIDEST.acc`) di Kelas AI dari kartu: hanya kartu yang dibuka + kosakata umum; tanpa kartu prioritas/mahir/baru/pembentuk lemah. Tes: tests/test_ainatural.js. Opsional: cek visual baris tab di layar sempit (kini 7 tab) dan alur tempel ke Pustaka → Kalimat.

## Fitur 7.103.0 (SELESAI, jangan dikerjakan ulang)
- **Anti salah-deteksi contoh Pustaka (universal)**: ja grammar berjangkar literal terpanjang + penolakan kutipan/turunan untuk pola berakhir と (gram.js `gmJaSpec/gmJaPosOk`); ja kosakata: veto bentuk turunan yang bertabrakan dengan kata kerja lain (`gmJaVeto`); nl/de kata kerja terpisah wajib stem + partikel di ujung klausa (pustaka.js `libSepScan/libSepCnt`, `F.sep`); sorotan terjemahan tidak menyorot kata generik (`IDGEN`). Tes: tests/test_gmfp.js. Bila user melaporkan salah-deteksi baru, tambahkan kasusnya ke T di test itu dan cari akar umum (jangan tambal per kartu).

## Fitur 7.102.0 (SELESAI, jangan dikerjakan ulang)
- **Speaking Cloze kerangka** (gamedata10.js `scToks/scPos/scFrame`): 1 garis = 1 kosakata; garis ber-clue diganti kosakata langsung; verba garis merah, nomina garis kuning (`.scw .scp-v/.scp-n` di app.css). Tes: tests/test_scframe.js. Opsional: cek visual layar sempit untuk segmen panjang (>6 token).
- **Flashcard lepas tag**: `gmUntagAll` (tombol «🏷✕ Lepas tag kalimat (N)» di baris .fct) dan `gmUntagRow` (✕ per contoh) di gram.js; pengecualian tersimpan di `S.o.gmNo[kartu]` dan dibaca `gmCollect`. Tes di test_fcprio.js.
- **Soal AI Speaking Cloze & Shadowing** (ai-gameq.js, bagian bawah: `aqSentBuild/aqSentSave/aqSentOpen`): prompt kalimat natural ala Pustaka (kartu terverifikasi paling sedikit), level keras, impor → Pustaka → Kalimat satu arah; jumlah kalimat boleh kurang. Cek browser: `node tests/browser_aqsent.js` (butuh `python3 -m http.server 8765` di docs/). Kalimat dari game ini hanya masuk Pustaka; Shadowing sudah memainkan kalimat Pustaka lewat `shLib` (sumber «Pustaka»), Speaking Cloze tetap memakai bank bingkai bawaan (SCD).
- Sisa/opsional: (a) soal rumpang lama (`aqBuild`) untuk scl/shd masih ada di kode tetapi tombolnya kini membuka prompt kalimat; hapus bila tak dipakai; (b) pengecoh soal AI non-angka masih dari pool Grammar Cloze.

## Fitur 7.101.0 (SELESAI, jangan dikerjakan ulang)
- **Flashcard**: kartu BARU yang sudah bercontoh di Pustaka diutamakan (`gmHasEx` + `gmVerFirst` di gram.js; kosakata per entri, grammar via tag g). Tes: tests/test_fcprio.js. Tanpa pengaturan.
- **«➕ Soal AI»** menggantikan «Cloze AI» (dihapus dari Pustaka & Kelas AI). Modul docs/js/ai-gameq.js (tes tests/test_aq.js): tombol di pengaturan semua 49 game; prompt per game × bahasa × level (`AQT` aturan+contoh, batas level keras dari `ACZ[L].up`); impor 7 kolom ke `GXO(game).aq` (maks 200); dimainkan lewat mesin game (`gxItems` + `aqMake` di gxNext/vgNext; kunci SRS `aq|game|u`). Game gcl_xx tetap per-kartu (ai-cloze.js) dengan tombol yang sama. Gen/gnl: kartu «Soal AI» + tombol «Latih soal AI» (aqSolo).
- **Satu arah**: soal AI yang diimpor (semua game) otomatis menambah kalimat lengkap ke Pustaka → Kalimat (`aqToLib` di ai-gameq.js; dipanggil juga dari `aczAdd`); kalimat Pustaka TIDAK menjadi soal game — jangan dibuat dua arah.
- Sisa/opsional: (a) cek visual dialog Soal AI di layar sempit & mode gelap (sudah dicek jalan di 390px tanpa pageerror); (b) game bermode level (num/dt/px) belum menyaring soal AI per level (hanya game dengan chip level); (c) tombol ekspor/impor soal AI bersama cadangan (aq ada di GXO → ikut cadangan otomatis, impor lama belum dites); (d) pengecoh soal AI untuk game non-angka diambil dari pool Grammar Cloze bahasa itu — bila kurang cocok, tambah kelas `GCK`/pool khusus per game.

## Fitur 7.97.0 (SELESAI, jangan dikerjakan ulang)
- **Speaking Cloze (scl_xx) `scFrame`** (docs/js/gamedata10.js): baris slot bernomor bergaris bawah (`<span class=scb><b class=scnum>n</b>＿＿＿</span>`) + legenda `<ol class=sck>` di bawahnya: slot dengan kata petunjuk (clue) menampilkan chip kata (+ label struktur bila dibuka), slot lain «🔒 tersembunyi». CSS `.scnum/.sck/.sckl/.sckh` di app.css. Opsional: cek visual mode gelap & kerangka dengan >6 slot.
- **Grammar Cloze level penuh**: `GXX['gcl_xx'].lvl` = semua `GCV[L]` (bukan hanya level yang sudah bersoal); catatan pengaturan memuat «Soal per level» (`gcLvCount`). Tes: `lvl.length==GCV[L].length` di test_gcl.js.
- **Tombol «🧩 Cloze AI»** di header Pustaka (pustaka.js, sebelah «🎓 Kelas AI») membuka pembuat prompt Cloze (ai-cloze.js, `aczOpen`). Tombol lama di panel Kelas AI dan di pengaturan game tetap.
- Audit: 49 game (GXL) semuanya punya chip level di pengaturan. Bila pengguna ternyata maksud lain dari «konfigurasi level di semua game» (mis. level di prompt Kelas AI per game), tanyakan singkat sebelum menambah.
- Semua 40 tes lulus; bank soal tidak berubah (900/3496 kartu, nq>=1800, made>=3600).

## Fitur 7.92.0 (tetap berlaku) — Panjang kalimat Cloze (SELESAI, jangan dikerjakan ulang)
- Pengaturan game gcl_xx punya chip «Panjang kalimat» Pendek/Sedang/Panjang (`GXO(g).len`, kosong = semua). Klasifikasi otomatis `gcLen(q,L)` + ambang `GCLT` di gamedata14.js (zh ≤6/7–8/≥9 aksara; ja ≤9/10–15/≥16; lainnya ≤5/6–8/≥9 kata). zh: 338 pendek / 215 sedang / 145 panjang. Soal baru tahap berikutnya otomatis terklasifikasi; setelah bank ja/de/en/nl/eo terisi, periksa sebaran dengan skrip pendek dan setel `GCLT` bila timpang. Pertimbangkan menulis soal panjang secukupnya per kartu (belum ada target).

## Fitur 7.92.0 (tetap berlaku) — Kelas AI · soal Cloze (SELESAI, jangan dikerjakan ulang)
- `docs/js/ai-cloze.js` (tes: `tests/test_aicloze.js`): tombol «🧩 Soal Cloze game» di Pustaka → Kelas AI, dan di catatan game gcl_xx. Prompt per bahasa (`ACZ[L]`), batas level KERAS (level maksimum dipilih; struktur level di atasnya dilarang; kolom 7 = level tertinggi per soal; pengimpor menolak yang di atas batas), impor 7 kolom ke `GXO('gcl_<L>').uq` (kunci SRS `gc|<id>|u<uid>`), pengecoh juga dari soal tambahan.
- Format impor: `#n Judul` lalu `kalimat ___ | jawaban(~alt, ;celah) | terjemah | petunjuk | romanisasi | pengecoh terlarang | level`.
- Sisa/opsional: (a) cek visual dialog di layar sempit & mode gelap; (b) tombol ekspor/impor soal tambahan (uq) bersama cadangan progres — uq ada di `S.gg.gx` jadi ikut cadangan otomatis, tetapi belum dites impor lama; (c) bila soal tambahan ingin dijadikan bank permanen: salin ke tools/gcl_src lewat ekspor `GXO('gcl_xx').uq`.
- Tahap bank bawaan (zh HSK 4 dst.) TETAP seperti di bawah; naikkan tes ke `nq>=978` hanya untuk bank bawaan (soal tambahan tidak dihitung di test_gcl).

## Tahap berikutnya (satu per satu, kirim zip tiap tahap)
URUTAN BARU (keputusan pengguna): kerjakan DUA LEVEL TERENDAH tiap bahasa dulu, baru bahasa berikutnya, lalu putaran level berikutnya. Putaran 1: ~~ja N5 (84) selesai~~ → ~~ja N4 (132) selesai~~ → ~~de A1 (102) selesai~~ → ~~de A2 (93) selesai~~ → ~~en A1 (65) selesai~~ → ~~en A2 (153) selesai~~ → ~~nl A1 (98) selesai~~ → nl A2 (123) → eo A1 (48) → eo A2 (71). Putaran 2 (level 3–4 tiap bahasa): zh HSK 4 (111), ja N3, de B1, en B1, nl B1, eo B1, lalu level 4 masing-masing. Putaran 3: sisanya (zh HSK 5, ja N2/N1, de B2/C1, en B2–C2, nl B2–C2, eo B2–C2). Satu tahap = satu bahasa-level (±50–200 kartu × 2 soal). Mulai: **nl A2 (123 kartu)** → `tools/gcl_src/nl_A2.txt`, build `python3 tools/gcl_build.py nl` (gamedata19.js sudah terdaftar; `GCK.nl` ada — tambah kelas untuk pronomen refleksif zich/me, kata kerja terpisah, voltooid deelwoord, konjungsi). Lihat isi kartu nl: skrip /tmp/v.js tidak tersimpan — pakai `V.D.G.filter(g=>g[1]=='nl'&&g[2]=='A2')` (gcl_cards.js untuk nl sering kosong). test_gcl bagian 6 (bahasa tanpa bank) kini memakai eo — GANTI ke bahasa lain setelah eo A1 terisi (tahap 9).
ATURAN KIRIM: setiap tahap selesai → kirim zip + PROMPT_LANJUTAN_<versi>.md baru (jangan lupa file prompt-nya dikirim terpisah juga), lalu tulis 'ketik lanjutkan'.
Per tahap: (1) `node tests/gcl_report.js --list en "A1"` → daftar kartu + indeks `#n`; (2) lihat isi kartu (pola g[6], contoh g[7]) dengan `node tools/gcl_cards.js en "A1" 0 45` (lalu 45 dst.) (jangan membuka data.js); (3) tulis `tools/gcl_src/en_A1.txt`; (4) `python3 tools/gcl_build.py de`; (5) naikkan `GCMIN['en A1']=100` di tests/test_gcl.js dan `nq>=…`/`made>=…` (made = 2×nq; sekarang 1800/3600 → tambah 2×soal baru) bila perlu; (6) jalankan SEMUA tes + cek browser; (7) CHANGELOG, VERSION di docs/sw.js, zip `vortaro-pwa-<versi>.zip`, buat PROMPT_LANJUTAN_<versi>.md baru dengan angka cakupan.
Untuk bahasa baru (ja/de/…): tambahkan `<script src="js/gamedata16.js">` dst. ke docs/index.html (setelah gamedata15.js), daftar SHELL di docs/sw.js, dan `J('gamedata16.js')` di tests/load.js (pola sama dengan gamedata15.js); build_single.py otomatis mengikuti urutan index.html.
Tahap akhir: integrasi opsional — kartu grammar di Pustaka/Kartu memakai bank GCX bila tak ada kalimat Pustaka bertag; tes cakupan 100% seluruh 3496 kartu (semua GCMIN = 100).

## Format sumber ringkas (tools/gcl_src/*.txt)
- `#<indeks>` awal blok kartu (indeks = urutan kartu pada bahasa+level itu di D.G, dari gcl_report --list); sisanya komentar. Baris soal: `kalimat dengan ___ | jawaban | terjemah Indonesia | petunjuk | pengecoh terlarang (a~b)`.
- Jawaban: alternatif sah dipisah `~` (pertama = utama), beberapa celah dipisah `;` (mis. `一边;一边` atau `不但~不仅;而且~也`). Minimal 2 soal per kartu, variatif (bukan sekadar salin contoh kartu).
- zh: kalimat dipisah spasi per kata seperti data; pinyin otomatis dari kamus data; token tak dikenal → generator melapor `pinyin? '…'` → tambahkan ke `PIN_EXTRA` di tools/gcl_build.py atau tulis `kata{pinyin}` di kalimat. Cek hasil pinyin (heteronim: 了 的 地 得 都 还 行 长 …).
- ja/de/nl/en/eo: kolom 5 = romanisasi (ja: romaji) bila ada, kolom 6 = pengecoh terlarang (zh: kolom 5 = pengecoh terlarang). Kana/kanji ja mengikuti pola penulisan data lain.
- Aturan isi: celah = tepat bagian yang diajarkan kartu (partikel, pola, akhiran, bentuk kata kerja, preposisi, urutan); satu jawaban benar tak ambigu — semua alternatif sah didaftar. Pasangan sinonim yang bisa tertukar jadi pengecoh ditambahkan ke `GCS` (gamedata14.js) atau kolom pengecoh terlarang. Kalimat natural, kosakata ≤ level kartu.

## Catatan teknis
- Edit file data lewat skrip Python (baca → replace dengan assert → tulis); escape apostrof di string JS dengan \'; jalankan tes setelah tiap perubahan. Hindari kata "null"/"undefined"/"NaN" di teks yang tampil (generator & test_gcl memeriksa).
- test_globals.js melarang deklarasi global ganda: awalan unik gc/GC untuk game ini (sudah dipakai: GCX GCLG GCN GCV GCM GCS GCT GCI GCP gcCards gcLv gcNGap gcGaps gcOvOf gcValid gcNorm gcPool gcCjk gcOpts gcCells gcMake gcRes gcAct gcStat).
- Kunci SRS baru tidak boleh mengubah kunci lama (test_levels.js, test_lvcount.js, test_modes.js tetap lulus).
- Pecah data per bahasa; tiap berkas < ±400 KB (zh HSK1 ≈ 45 KB untuk 276 soal). Tulis data lewat generator dari daftar ringkas agar hemat token.
- Cek browser (Playwright): serve docs/ dengan python3 -m http.server 8765 di perintah bash YANG SAMA dengan skrip Playwright; klik "Lewati" pada onboarding; tab Games (nav#n) → kartu game (data-a=ggxopen data-v=gcl_xx); ubah mode lewat page.evaluate (GXO('gcl_xx').modes=['t']; gxQ=null; render()); klik elemen via JS. Pastikan tak ada teks undefined/NaN/[object dan tak ada pageerror.
- Kirim akhir tiap tahap: zip (vortaro-pwa-<versi>.zip), CHANGELOG diperbarui, dan PROMPT_LANJUTAN_<versi>.md baru (versi terakhir, cakupan per bahasa/level, tahap berikutnya, catatan teknis ini).
- Pelajaran 7.92.0: (a) test_gcl alur UI sudah menjawab semua celah; (b) pinyin soal tidak boleh memuat `?` di tengah kalimat (tes pinyin) — jangan pakai ？ di tengah kalimat zh, tulis pertanyaan sebagai satu kalimat; (c) tulis kalimat dengan 儿 menyatu (这儿, 玩儿, 点儿) agar pinyin dikenali, atau tambah ke `PIN_EXTRA`; (d) tulis ketiga bagian soal sekaligus per ±60–70 kartu lalu `python3 tools/gcl_build.py zh` — perbaiki `pinyin?` yang muncul; (e) untuk kartu "predikat tanpa 是" jangan minta 是 sebagai jawaban; untuk kartu angka hindari celah angka bebas (ambigu); daftar semua alternatif sah (次~遍~回, 可以~能, 该~应该 dst.) atau taruh di kolom pengecoh terlarang.

- Pelajaran 7.92.0: (a) override pinyin untuk celah: tulis `___{pinyin}` (mis. `___{háng}`, `___{déliǎo}`, `___{yìdiǎnr yě}`) — berlaku untuk jawaban utama; (b) nama diri: `王{Wáng}`; (c) kamus data kadang memuat label aneh (里→nomina, 第一→pertama): koreksi lewat `PIN_EXTRA`; periksa pinyin semua soal dengan skrip yang mencetak `GCX` (ada heteronim 行 觉 得 了 为 还); (d) jangan menulis spasi di dalam kata (他们, bukan 他 们); (e) kartu tanpa pola mudah diuji (mis. intonasi tanya) → pakai pertanyaan penegas `对吗~对不对~是不是`.

- Pelajaran 7.94.0 (ja N5): (a) ja: kolom = `kalimat | jawaban(~alt;celah) | terjemah | petunjuk | romaji kalimat LENGKAP (makron ō ū, は=wa を=o へ=e) | pengecoh terlarang`; tulis ___ tanpa spasi di antara aksara; (b) pengecoh pilihan ganda diambil dari kumpulan jawaban utama bahasa itu → partikel pengganti yang juga gramatikal (は/も/が, に/へ, と/や, から/ので, しかし/でも) WAJIB masuk kolom pengecoh terlarang atau alternatif, dan sinonim lintas-kartu ke `GCS.ja` di gamedata14.js (sudah ada ±27 kelompok: とても…, どうして…, ないと/なくては/…, いけません/ならない…; tambah bila muncul pasangan baru); (c) beberapa judul kartu ja di data rusak ("node" = ので, "naito ikenai" = ないと, "てkara" = てから) — hanya label, tidak perlu diubah; (d) untuk kartu kata sambung/kata keterangan, tulis konteks dua kalimat agar jawaban tak ambigu (mis. もう vs まだ: beri petunjuk waktu di kalimat); (e) soal ja per 7.94.0 sebaran panjang 35 pendek / 110 sedang / 23 panjang (GCLT ja=[9,15]) — periksa lagi setelah N4 terisi, setel GCLT bila timpang; (f) test_gcl bagian 6 (bahasa tanpa bank) kini memakai de — ganti ke bahasa kosong lain (nl/en/eo) setelah de terisi.
- Pelajaran 7.94.0 (ja N4): (a) kartu ja N4 banyak pasangan yang saling bisa menggantikan (らしい/ようだ/みたいだ/そうだ, ばかり/ところ, たら/ば, 場合/とき, かしら/かな): daftarkan semua alternatif sah di kolom jawaban dan tambah ke `GCS.ja` (kini ±45 kelompok); (b) jangan beri celah yang jawabannya ikut tampak di kalimat (mis. なる pada "になると"); (c) sebaran panjang ja N4: 36 pendek / 159 sedang / 69 panjang (GCLT ja=[9,15] masih wajar); (d) test_gcl bagian 6 (bahasa tanpa bank) masih memakai de — ganti ke nl/en/eo begitu de A1 terisi; (e) satu tahap ±130 kartu cukup dalam 3 berkas tulis (≈44 kartu per tulis).

- Pelajaran 7.95.0 (de A1): (a) `gcl_cards.js` untuk de menampilkan pola/contoh KOSONG; pakai skrip lihat isi kartu: tulis ulang dari D.G (g[3]=bagian, g[4]=judul, g[5]=penjelasan, g[7][0]=contoh, g[10]=tabel baris [label,isi]) — mis. node -e dengan `V.D.G.filter(g=>g[1]=='de'&&g[2]=='A2')`; (b) beberapa kartu de punya contoh rusak bercampur Indonesia ("Ich kann heute tidak kommen", "Nein, ich wohne tidak hier") — abaikan, tulis kalimat Jerman yang benar; (c) kartu Wechselpräposition (an/auf/in/neben/über/unter/vor/zwischen/hinter): soal 1 = celah preposisi, soal 2 = celah ARTIKEL (den/dem, die/der, das/dem) agar kasus diuji; tambahkan pengecoh terlarang untuk preposisi yang juga gramatikal (an~auf~in, von~aus, bei~zu); (d) kolom 5 (romanisasi) kosong → tulis `||` lalu kolom 6 pengecoh terlarang; jawaban ber-spasi boleh ("Wie viel", "bei dem~beim"); gcNorm huruf kecil jadi kapital tidak diuji; (e) pengecoh pilihan ganda de kini diutamakan dari KELAS yang sama lewat `GCK.de` di gamedata14.js (preposisi, artikel, pronomen Akk, kata tanya, ja/nein/doch); tambah kelas baru (mis. konjungsi, kata kerja modal, pronomen Dativ) bila A2 memunculkan jawaban sejenis; (f) sebaran panjang de A1: 50 pendek / 105 sedang / 49 panjang dengan `GCLT.de=[4,6]` (def lain =[5,8]); periksa lagi setelah A2; (g) test_gcl bagian 6 (bahasa tanpa bank) kini memakai nl — ganti ke en/eo bila nl terisi.

- Pelajaran 7.96.0 (de A2): (a) skrip lihat kartu: `V.D.G.filter(g=>g[1]==L&&g[2]==lv)` cetak g[4], g[3], g[5], g[7][0], g[10] (label=isi); (b) kartu preposisi A2: 2 soal per makna dengan ban preposisi pesaing (von~durch~wegen~vor untuk "karena", für~um untuk harga/waktu, bei~an~in untuk "sedang"); (c) kartu pronomen Dativ: tulis konteks dua kalimat agar er/sie/es tak ambigu; (d) kata kerja terpisah: soal 1 celah awalan, soal 2 dua celah `stehst;auf`; (e) `GCK.de` kini mencakup konjungsi, pronomen Dativ/refleksif, kata kerja bantu haben/sein, artikel Dativ, preposisi tambahan; Partizip II belum punya kelas (pengecoh acak); (f) sebaran panjang de A2: 14 pendek / 100 sedang / 72 panjang (GCLT.de=[4,6]); (g) hindari petunjuk dalam kurung di kalimat kecuali perlu.

- Pelajaran 7.98.0 (en A1): (a) gcl_cards.js untuk en berfungsi (pola + contoh); kolom: kalimat | jawaban(~alt) | terjemah | petunjuk || pengecoh terlarang; (b) tulis kata asal dalam kurung di kalimat (`(work)`, `(merah)`) bila celah bisa ambigu — kosakata terbuka sulit unik; (c) alternatif sah wajib: `Don't~Do not`, `can't~cannot`, `Can~Could~May`, `at~in`; (d) jawaban sekata ber-apostrof (`sister's`, `students'`) lulus tes ASCII — bila ada masalah ganti ke bentuk lain; (e) sebaran panjang en A1: 51/66/13 (GCLT default [5,8]); (f) bahasa tanpa bank untuk test_gcl bagian 6 kini nl; (g) cek browser (Playwright) belum dijalankan di tahap ini — lakukan bila token cukup.

- Pelajaran 7.99.0 (en A2): (a) sebaran panjang en A1+A2 = 109/226/101, wajar; (b) alternatif banyak (`Can~Could~May`, `because~as~since`) dipakai untuk modal/konjungsi, pengecoh lawan di kolom 6; (c) beri petunjuk Indonesia dalam kurung `(sangat)`/`(write)` bila kosakata terbuka; (d) apostrof ASCII (`ma'am`, `It's`, `students'`) lulus semua tes; (e) cek browser (Playwright) belum dijalankan untuk en — lakukan sekali bila token cukup.

- Pelajaran 7.100.0 (nl A1): (a) kartu nl A1 banyak yang kartu ejaan/bunyi dan tabel tanpa contoh: ubah jadi celah KATA UTUH dengan petunjuk Indonesia dalam kurung (mis. `De ___ schijnt 's nachts. (bulan)`|maan); (b) konjugasi: tulis inversi `je` setelah verba (stam tanpa -t) dan zij/hij + -t; modal ik = hij (tanpa -t); (c) pasangan pengecoh pembeda (de/het, deze/dit, hem/haar, om/op/in) lewat kolom 6; (d) sebaran panjang nl A1 103/86/7 — kalimat nl A1 pendek; (e) kolom 5 romanisasi dikosongkan (`||`); (f) cek browser (Playwright) belum dijalankan untuk en/nl.

<!-- ##### berkas asal: arsip/PROMPT_LANJUTAN_8.2.0_ARSIP.md -->
# PROMPT LANJUTAN — Vortaro 8.1.0 (sudah dirilis)
Balas bahasa Indonesia, singkat, hemat token. Ekstrak zip, jalankan `node tests/jalankan.js` (test_tagreport.js kadang gagal acak). Jangan jalankan dedup_pv*.py.
Grammar di Teks: docs/js/teks.js bagian 6, CSS blok "8.1.0 Teks grammar" di docs/css/ui.css, tes test_teks_gram.js.

## Sisa
1. Cek tampilan di browser (belum pernah): penanda, popup, mode gelap, lebar ≤380px; perluas tests/browser_teks.js (klik .vg → popup).
2. Kinerja: render dengan grammar ±0,3–0,5 ms/kalimat vs 0,1 ms (de/nl/en), melebihi target +20% walau kecil secara absolut.
3. Uji teks bertag AI (p.tg) di libDetail & pemutar; pastikan vtRefresh tidak menutup popup terbuka; batas tier konsisten.
4. Cek «勉強しています» → ている (bukan まだ).

<!-- ##### berkas asal: arsip/PROMPT_LANJUTAN_8.3.0_ARSIP.md -->
# PROMPT PENGERJAAN 2 — Vortaro 8.3.0: perombakan Pustaka Reading & Listening

Balas bahasa Indonesia, singkat, hemat token (akun gratis: kerja langsung, jangan menjelaskan panjang, jangan membaca ulang berkas besar; tulis kode per fase dalam sedikit panggilan).
Ekstrak zip. Baca HANYA: `rancangan/TEMUAN_PUSTAKA_8.3.md` (peta kode, temuan, rancangan, risiko) lalu bagian terkait di `docs/js/pustaka.js` (pembaca: `libDetail` ±845; pemutar: ±952–1075) dan CSS `docs/css/app.css` 325–344 + `docs/css/ui.css` 475–490, 615–632. Jangan buka `data.js`, `gsb-all.js`, `CHANGELOG.md` (1 MB; cukup `head -c 600`).
Baseline: `node tests/jalankan.js` = 63 tes lulus (test_tagreport kadang gagal acak). Jangan jalankan `dedup_pv*.py`. Tanpa build; bahasa UI Indonesia.

## Tujuan
Pengguna sangat tidak nyaman dengan Reading/Listening sekarang dan minta kemajuan BESAR, bukan poles ringan. Bangun **Studio Teks** (rancangan lengkap: `rancangan/TEMUAN_PUSTAKA_8.3.md` §6) — satu layar imersif Baca · Dengar · Latih + mini-player tertambat — di ponsel (390×844, ≤360px, mode gelap), tanpa merusak garis bawah kosakata/grammar, popup kamus, data lama, dan tes.

## Urutan kerja (rilis per fase; tiap fase utuh + tes lulus + PNG dicek sebelum lanjut; bila token habis, rilis fase terakhir yang selesai dan tulis sisa di PROMPT_LANJUTAN_8.3.1.md)
**Fase 1 — Fondasi Studio + Pemutar baru** (nilai terbesar, wajib selesai):
- Studio Teks `#stm` (`.edm > .eds`) dengan tab Baca · Dengar · Latih; state `ST` membungkus `LP` (pertahankan nama `lpNow/lpCtl/lpSetR/lpListR/lpOpen/lpClose` sebagai pembungkus agar teks.js & tes aman).
- Mode Dengar: kartu kalimat besar → bilah progres bersegmen (ketuk = loncat) → transport ⏮ ⏪ ▶/⏸ ⏩ ⏭ (SVG inline, aria) → chip 1 ketukan (kecepatan stepper, Ulang N×, Jeda, Arti, 🧩) → daftar kalimat flex:1. Pengaturan penuh di bottom sheet ⚙.
- Pola putar cerdas: Lambat→Normal, A–B loop (tahan 2 kalimat), geser kiri/kanan, ketuk-ganda = ulang. Pewaktu tidur. Posisi lanjut `it.lp`.
- Mini-player tertambat di bawah layar Pustaka; pemutaran lanjut saat Studio ditutup/berpindah tab; ✕ menghentikan.
**Fase 2 — Pembaca modern + karaoke + Popup Kartu Kata**:
- Mode Baca: header lengket (progres, `Aa` ukuran/jarak/lebar/serif, `Arti`, `⋯` kelola), satu ▶ per kalimat, ketuk kalimat = buka arti, mode fokus 1 kalimat/paragraf, resume `it.rp`, tandai dibaca otomatis + Urungkan, penanda/catatan `it.bm`.
- Karaoke read-along: sorot kalimat + kata aktif via `onboundary`, fallback ke kalimat; "Ikuti otomatis" (gulir halus) default hidup di Baca. `libDetail(it)` tetap fungsi murni.
- **Popup "Kartu Kata"** saat teks diketuk (rancangan lengkap: `rancangan/TEMUAN_PUSTAKA_8.3.md` §7; baseline `rancangan/baseline_popup_390.png`): sheet 3 ukuran (Intip/Setengah/Penuh), arti paling atas, isi sekunder dalam akordeon, tidak menutup kata yang diketuk (gulirkan kata ke area terlihat, tanpa `body.vtpo` padding), geser-bawah = tutup, geser kiri/kanan = kata berikutnya/sebelumnya, 🔊 normal+lambat, `＋ Pelajari`, `▶ Putar dari sini`, "Contoh lain di Pustaka", Buka kartu sebagai lembar bertingkat TANPA menutup Studio, jeda/lanjut otomatis saat popup, kata di luar kamus → Intip minimal, popover di layar lebar. Pertahankan nama fungsi `vtPopHtml/vtGPopHtml/vtDraw/vtOpen/vtClose/vtStep/vtList/vtRoot` (tes memanggilnya); perbarui tes secara sadar.
- Kartu daftar Pustaka: persen kata dikenal, perkiraan waktu, progres per teks, urut "Sesuai level saya".
**Fase 3 — Mode Latih** (sebanyak muat): Dengar murni (blur → ketuk), Dikte (ketik/susun kata, cek toleran), Rumpang dengar (kata kunci disembunyikan), Shadowing (jeda sepanjang durasi kalimat), Playlist "putar berikutnya", statistik sesi ke Statistik. Media Session & rekam suara hanya sakelar eksperimen default mati.

## Aturan wajib
- Tambahkan selektor root baru (`.rdm`, dll.) ke `vtRoot` di teks.js; `vtRefresh` tidak boleh menutup popup `#vtp`; z-index popup di atas lembar baru.
- Kode baru jangan menyentuh `document` saat dimuat tanpa pelindung (tes memuat pustaka.js di `vm`).
- Atur `document.body.style.overflow` seperti `lpOpen/lpClose/libAddClose`; event baru pakai `data-rd` (jangan tabrak `data-a`/`data-lp`).
- CSS baru di AKHIR `docs/css/ui.css` dengan komentar `/* 8.3.0 ... */`; dukung mode gelap, `prefers-reduced-motion`, `env(safe-area-inset-*)`; layar baca merender bertahap (±20 kalimat/tahap) untuk teks panjang.
- Tambahkan tes baru ke `tests/semua_tes.txt` (struktur HTML baru, `it.lp/it.rp` tersimpan, opsi lama tetap terbaca) dan perluas `tests/browser_pustaka.js` (390px terang/gelap, 360px, klik `.vt` → Kartu Kata muncul di 3 ukuran, kata terpilih tetap terlihat di atas sheet, geser-bawah menutup, tanpa lompatan halaman, buka/tutup pembaca & pemutar, tanpa pageerror). Jalankan: `(cd docs && python3 -m http.server 8765 &)` lalu `node tests/browser_pustaka.js /tmp/png` dan LIHAT PNG-nya (bandingkan dengan `rancangan/baseline_*.png`).
- Rilis: `VERSION` di `docs/sw.js` → 8.3.0 (dan daftar SHELL bila ada berkas baru), entri teratas `CHANGELOG.md`, versi di `README.md`, tulis ulang `PROMPT_LANJUTAN_8.3.0.md` → `PROMPT_LANJUTAN_8.3.1.md` berisi sisa pekerjaan saja, pindahkan prompt ini ke `arsip/`.
- Keluaran: `vortaro-pwa-8_3_0.zip` (nama folder dalam zip tetap `vortaro/`), lalu ringkasan ≤10 baris: apa yang berubah, tes (jumlah lulus), yang belum selesai.

<!-- ##### berkas asal: arsip/PROMPT_LANJUTAN_8.3.1_ARSIP.md -->
# PROMPT PENGERJAAN 3 — Vortaro 8.3.1: lanjutan Studio Teks (Fase 2 + 3)

Balas bahasa Indonesia, singkat, hemat token (akun gratis: kerja langsung, tulis kode dalam sedikit panggilan, jangan membaca ulang berkas besar). Ekstrak zip. Baca HANYA: `rancangan/TEMUAN_PUSTAKA_8.3.md` §6–§7, bagian "6. STUDIO TEKS" di `docs/js/pustaka.js` (cari `let LP=null`), `docs/js/teks.js` (vtPopHtml ±235, vtOpen ±276, klik global ±290), CSS di akhir `docs/css/ui.css` (blok `/* 8.3.0 Studio Teks`) dan `ui.css` 584–632. Jangan buka data.js, gsb-all.js, CHANGELOG.md. Baseline: `node tests/jalankan.js` = 64 tes lulus. Uji browser: `bash` dengan server `(cd docs && python3 -m http.server 8765 &)` lalu `node tests/browser_pustaka.js /tmp/png` (server harus dijalankan di panggilan yang sama), LIHAT PNG.

## SUDAH SELESAI di 8.3.0 (jangan kerjakan ulang)
- Studio `#stm` (.edm > .eds), tab Baca/Dengar/Latih; state `LP` (alias `ST()`), fungsi lama dipertahankan (lpOpen(it,startS,tab), lpClose = tutup layar (lanjut via mini-player bila sedang memutar), lpStop = hentikan penuh, lpNow/lpCtl/lpSetR/lpListR/lpChipsR/lpBarR/lpMiniR).
- Mode Dengar lengkap (bilah segmen, transport SVG, chip, sheet ⚙, Lambat→Normal, A–B, geser, ketuk-ganda, pewaktu tidur, it.lp), mini-player `#lpmini`, Dengar murni (P.blind) di tab Latih.
- Tab Baca SEMENTARA = `libDetail(it)` apa adanya (inline lama di dalam Studio). `vtRoot` sudah memuat `.stm,.rdm`.

## FASE 2 (belum)
1. Mode Baca modern menggantikan isi tab Baca: header lengket (progres gulir, "Aa" ukuran/jarak/lebar/serif, "Arti", "⋯" kelola: ganti judul/pindah/hapus/tandai), satu ▶ per kalimat (hapus tombol 🔊 ganda), ketuk kalimat = buka arti, mode fokus 1 kalimat/paragraf, resume `it.rp`, tandai dibaca otomatis + Urungkan, penanda/catatan `it.bm`. Render bertahap ±20 kalimat/tahap. `libDetail(it)` tetap fungsi murni (tes memakainya).
2. Karaoke read-along: sorot kalimat aktif di tab Baca + kata aktif via `onboundary` (fallback kalimat); "Ikuti otomatis" (gulir halus, default hidup di Baca). Ucapan dipecah per chunk di `lpSpeak`: hitung offset charIndex per chunk.
3. Popup "Kartu Kata" (teks.js; baseline `rancangan/baseline_popup_390.png`): sheet 3 ukuran (Intip/Setengah/Penuh), arti paling atas, isi sekunder akordeon, tidak menutup kata yang diketuk (gulirkan kata, hapus padding `body.vtpo`), geser-bawah = tutup, geser kiri/kanan = kata berikutnya/sebelumnya, 🔊 normal + 🐢 0.6×, "＋ Pelajari", "▶ Putar dari sini", "Contoh lain di Pustaka" (libSnips), "Buka kartu"/"Teks lain" sebagai lembar bertingkat TANPA menutup Studio (ganti `lpClose()` di teks.js ±306, 307, 513, 515), jeda/lanjut otomatis (S.o.vtPA/vtPR), kata di luar kamus → Intip minimal, popover ≥700px. Pertahankan nama vtPopHtml/vtGPopHtml/vtDraw/vtOpen/vtClose/vtStep/vtList/vtRoot; `vtRefresh` tidak menutup `#vtp`; z-index popup di atas Studio (sekarang 150 vs 100: aman). Perbarui tes ±2665/±2719 secara sadar.
4. Kartu daftar Pustaka (`libRow`): persen kata dikenal (vtStat), perkiraan waktu, progres per teks (it.lp/it.rp), urut "Sesuai level saya". Mini-player: bottom offset 88px diasumsikan tinggi nav; cek di ≤360px.

## FASE 3 (belum; yang sudah ada hanya Dengar murni)
Dikte (ketik/susun kata, cek toleran aksen/romaji), Rumpang dengar (kata kunci dari kosakata level pengguna disembunyikan), Shadowing (jeda sepanjang durasi kalimat), Playlist "putar berikutnya", statistik sesi ke Statistik (menit baca/dengar, kalimat selesai di `S.o`). Media Session + rekam suara hanya sakelar eksperimen, default mati.

## ATURAN (tetap)
Event baru pakai `data-rd` (Fase 2) — `data-lp` dipakai Studio, `data-a` dipakai libAct. Kode baru tidak menyentuh `document` saat dimuat tanpa pelindung (tes memuat pustaka.js di vm; lihat `tests/test_studio.js` untuk pola stub). CSS baru di AKHIR ui.css dengan komentar `/* 8.3.1 ... */`; mode gelap, reduced-motion, safe-area. Rilis: VERSION `docs/sw.js` → 8.3.1 (+SHELL bila ada berkas baru), entri teratas CHANGELOG.md, versi README.md, tulis PROMPT_LANJUTAN_8.3.2.md berisi sisa saja, arsipkan prompt ini ke `arsip/`. Keluaran: `vortaro-pwa-8_3_1.zip` (folder dalam zip tetap `vortaro/`) + ringkasan ≤10 baris.

<!-- ##### berkas asal: arsip/PROMPT_LANJUTAN_8.3.1_B_ARSIP.md -->
# PENGERJAAN 2 — Vortaro 8.3.1 (bagian 2): popup Kartu Kata + Fase 3

Baca: PROMPT_LANJUTAN_8.3.1.md (aturan wajib & rilis, ikuti), rancangan/TEMUAN_PUSTAKA_8.3.md §7, teks.js (vtPopHtml ±235, vtOpen ±276, klik global ±290, vtGPopHtml ±488), ui.css 584–632, blok "8.3.1 Mode Baca" di akhir ui.css, bagian "6b. MODE BACA" di pustaka.js (cari `rdO()`).

## SUDAH SELESAI (bagian 1, jangan diulang)
Mode Baca modern: rdHtml/rdSentHtml/rdAct (event `data-rd`), header lengket, Aa, Arti, Fokus, ⋯, resume it.rp, tandai dibaca+Urungkan (rdSnack), it.bm, karaoke (rdSync/rdHl; lpSpeak memberi {g,cl,off} per chunk), kartu daftar (libInfo/libInfoHtml, sort 'lvl'). Tes: tests/test_reader.js + blok "8.3.1 Mode Baca" di browser_pustaka.js. Kelas `.rdt` milik app.css → kelas teks kalimat = `.rdq`.

## YANG TERSISA
A. Popup "Kartu Kata" (teks.js): sheet 3 ukuran Intip/Setengah/Penuh (pegangan seret), arti paling atas, isi sekunder akordeon, tidak menutup kata yang diketuk (gulirkan kata ke atas sheet; hapus padding `body.vtpo`), geser-bawah = tutup, geser kiri/kanan = kata berikutnya/sebelumnya, 🔊 normal + 🐢 0.6×, "＋ Pelajari" (+Urungkan), "▶ Putar dari sini", "Contoh lain di Pustaka" (libSnips), "Buka kartu"/"Teks lain" = lembar bertingkat TANPA menutup Studio (ganti `lpClose()` di teks.js ±306, 307, 513, 515), jeda/lanjut otomatis (S.o.vtPA/vtPR), kata di luar kamus → Intip minimal, popover ≥700px, pembaruan parsial tanpa innerHTML penuh. Pertahankan nama vtPopHtml/vtGPopHtml/vtDraw/vtOpen/vtClose/vtStep/vtList/vtRoot; `vtRefresh` tidak menutup `#vtp`; z-index popup di atas Studio (150 vs 100). Perbarui tes ±2665/±2719 secara sadar. Cek saat popup terbuka di Mode Baca: kata aktif karaoke tidak hilang.
B. Fase 3 (tab Latih): Dikte (ketik/susun kata, cek toleran aksen/romaji), Rumpang dengar (kata kunci dari kosakata level pengguna disembunyikan), Shadowing (jeda sepanjang durasi kalimat), Playlist "putar berikutnya", statistik sesi (menit baca/dengar, kalimat selesai di `S.o`, tampil di Statistik). Media Session & rekam suara hanya sakelar eksperimen, default mati. Ganti kartu "Segera hadir" di lpStudioR (tab 'l').
C. Rilis akhir: SW VERSION tetap 8.3.1 (+SHELL bila ada berkas baru), CHANGELOG 8.3.1 digabung (hapus "bagian 1 dari 2"), README "8.3.1" (hapus "-wip"), tulis PROMPT_LANJUTAN_8.3.2.md (sisa saja), arsipkan PROMPT_LANJUTAN_8.3.1.md dan PROMPT_LANJUTAN_8.3.1_B.md ke arsip/. Keluaran: vortaro-pwa-8_3_1.zip + ringkasan ≤10 baris.

<!-- ##### berkas asal: arsip/PROMPT_LANJUTAN_8.3.1_C_ARSIP.md -->
# PENGERJAAN 3 — Vortaro 8.3.1 (bagian 3): verifikasi Fase 3 + rilis akhir

Balas bahasa Indonesia, singkat. Ekstrak zip, baca HANYA berkas ini + PROMPT_LANJUTAN_8.3.1.md bagian ATURAN. Jangan buka data.js / gsb-all.js. Baseline: `node tests/jalankan.js` = 66 tes lulus (65 lama + test_latih.js).
Uji browser: `(cd docs && python3 -m http.server 8765 &) ; sleep 1.5 ; node tests/browser_pustaka.js /tmp/png` lalu LIHAT PNG.

## SUDAH SELESAI
A. Popup Kartu Kata (teks.js + ui.css akhir "8.3.1 Kartu Kata"): sheet Intip/Setengah/Penuh, pegangan seret, akordeon, geser kiri/kanan/bawah (vtSwipe), 🔊+🐢, ＋Pelajari+Urungkan, ▶ Putar dari sini, "Contoh lain di Pustaka", lembar bertingkat #vtl (Buka kartu/Teks lain tanpa lpClose), jeda/lanjut otomatis (vtPA/vtPR), kata di luar kamus (ketuk dua kali → vtOpenO), popover ≥700px. Browser test terverifikasi lulus + PNG dicek.
B. Fase 3 KODE sudah ditulis (belum diuji di browser): pustaka.js bagian "6c. LATIH" (ltO, ltCmp, ltPickBlanks, ltStart/ltCheck/ltNext, ltShRun, ltMedia, ltNextText/ltPlaylistNext, ltStatCard, lpLatHtml, ltExHtml; event `data-lt`/`data-ltc`), hook di lpDone/lpStop/lpCtl/lpFinish/tab, kartu statistik di app.js stats(), CSS "8.3.1 Latih" di akhir ui.css, tes unit test_latih.js (lulus).

## TERSISA
1. Tambahkan blok uji browser Fase 3 di tests/browser_pustaka.js (setelah blok Kartu Kata; patch terakhir mungkin belum tertulis — cek `grep "Fase 3: tab Latih"`): tab Latih (3 tombol mulai, tanpa "Segera hadir"), Dikte ketik benar/salah, susun kata, Rumpang, Shadowing (ph=='wait', .ltpb), playlist (ltNextText), Statistik (.ltb, "Teks & Latih"; cek nama tab statistik di app.js). Jalankan, LIHAT PNG (latih, dikte, rumpang, shadow) di 390 & 360, mode gelap; perbaiki bug.
2. Cek: tanpa pageerror, tanpa gulir horizontal, target sentuh ≥44px di tab Latih.
3. Rilis akhir: SW VERSION tetap 8.3.1 (+SHELL bila ada berkas baru; saat ini tidak ada), CHANGELOG 8.3.1 digabung (hapus "bagian 1 dari 2"; ringkas Kartu Kata + Fase 3), README "8.3.1" (hapus "-wip"), tulis PROMPT_LANJUTAN_8.3.2.md (sisa saja), pindahkan PROMPT_LANJUTAN_8.3.1.md, _B.md, _C.md ke arsip/. Keluaran: vortaro-pwa-8_3_1.zip (folder dalam zip tetap vortaro/) + ringkasan ≤10 baris.


---

# [Digabung utuh dari AUDIT_B.md — audit B; berkas aslinya sudah dihapus karena isinya ada di sini]

# Audit B — kartu grammar Esperanto yang memuat >1 materi (v7.19.2)

> STATUS v7.19.3: bagian PECAH (EO) SELESAI (33 kartu → 78; 2 PERIKSA dibiarkan satu konsep). SISA: saring zh, ja, de, nl, en.

Dasar: heuristik judul pada 3.451 kartu D.G (888 kandidat semua bahasa; EO 62 kandidat), disaring manual.
Format: level | judul | jumlah materi | rencana

## PECAH (EO) — 40 kartu → ±99 kartu
A1 | Konjungsi Koordinatif (aŭ, kaj, nek, sed, tamen) | 5 | aŭ / kaj / nek / sed / tamen
A2 | ĉi tiu (ini) vs tiu (itu) | 2 | tiu · ĉi tiu
A2 | tiu vs ĉi tiu: yang pertama dan yang terakhir | 2 | PERIKSA dulu: bisa satu konsep (former/latter)
A2 | Bentuk Kepemilikan ties / ĉi ties | 2 | ties · ĉi ties
A2 | Adverbia Tempat tie / ĉi tie | 2 | tie · ĉi tie
A2 | Arah dengan tien / ĉi tien | 2 | tien · ĉi tien
A2 | Perbandingan Kata Sifat (pli, plej) | 2 | pli · plej
A2 | malpli dan malplej | 2 | malpli · malplej
A2 | Membedakan diri, paroli, rakonti | 3 | per kata kerja
A2 | Anak Kalimat Sebab (ĉar, tial ke) | 2 | ĉar · tial ke
A2 | Infinitif dengan anstataŭ, por, antaŭ ol | 3 | per preposisi
A2 | da vs de (keseluruhan tertentu) | 2 | da · de
A2 | Adverbia + da vs Kata Sifat Jumlah | 2 | adverbia + da · kata sifat jumlah
A2 | Akusatif Waktu vs Adverbia Frekuensi | 2 | akusatif waktu · adverbia frekuensi
A2 | Preposisi + Adverbia / Preposisi lain | 2 | preposisi + adverbia · preposisi lain
A2 | Pronomo Tanya kiu / kies | 2 | kiu · kies
B1 | koni vs scii | 2 | koni · scii
B1 | tempo vs fojo | 2 | tempo · fojo
B1 | loĝi vs vivi | 2 | loĝi · vivi
B1 | antikva vs maljuna vs malnova | 3 | per kata sifat
B1 | Gelar dan Sapaan | 2 | gelar · sapaan
B1 | Salam dan Seruan (Akusatif) | 2 | salam · seruan
B1 | Bilangan Puluhan, Ratusan, Ribuan | 3 | -dek · -cent · -mil
B2 | Akhiran -uj- (Wadah, Pohon, Negeri) | 3 | tiga fungsi -uj-
C1 | Adverbia Negatif nenial / neniel / neniom | 3 | nenial · neniel · neniom
C1 | Tiga Bentuk: -i, -ig-i, -iĝ-i | 3 | -i · -ig- · -iĝ-
C1 | Partikel ajn (Apa pun / Mana pun) | 1–2 | PERIKSA
C2 | Tekad dan Ajakan (Orang I) | 2 | tekad · ajakan
C2 | Perintah dan Larangan (Orang II/III) | 2 | perintah · larangan
C2 | Imperatif untuk Permohonan, Harapan, Saran | 3 | per fungsi
C2 | Izin (Permesi, Lasi, Imperatif) | 3 | permesi · lasi · imperatif
C2 | Kemungkinan dan Probabilitas | 2 | kemungkinan · probabilitas
C2 | Awalan bo- dan duon- | 2 | bo- · duon-
C2 | Akhiran -ĉj- dan -nj- | 2 | -ĉj- · -nj-
C2 | Satuan Berat dan Ukuran | 2 | berat · ukuran

## DIKECUALIKAN (satu konsep)
- Kala majemuk "estis + -anta", "estos + -inta", pasif "estas + -ata/-ita" (≥12 kartu): satu rumus per kala.
- Pronomo/adverbia berpasangan dasar–akusatif/jamak: tiu / tiuj, ĉiu / ĉiuj, iu / ies?, kie / kien, ĉie / ĉien, ie / ien, nenie / nenien, neniu / nenies (jamak/akusatif dari satu korelatif; "ies", "nenies" PERIKSA: bisa dipecah seperti ties).
- Cara dan Ciri dengan kun; Adverbia Cara dan Tingkat tiel; Adverbia (Definisi dan Jenis); Akhiran -iĝ-; awalan pra-; Gugus Konsonan & Suku Kata; Kata Kerja + Adverbia + da.

## Catatan teknis untuk pemecahan
- Kunci rumpang EO ada di tabel GOR (judul→kunci); tiap kartu baru perlu entri GOR sendiri.
- ID: pecahan pertama memakai ID lama; lainnya `g|eo|LEVEL|judul`; perbarui TX (legacy_id), data.js, xlsx sheet "ESP A1–C2" (kolom 10, 11, 12, 13, 20), HTML.
- Bahasa lain (zh 176, ja 28, de 127, nl 72, en 423 kandidat heuristik) belum disaring.


---

# [Digabung utuh dari PROGRES_7.130.md — progres lama 7.130; berkas aslinya sudah dihapus karena isinya ada di sini]

## PROGRES TUGAS 7.130 (belum dirilis; sw.js masih 7.129.0)

### SELESAI
- **Fase 0 audit**: `audit_pv.py en 3` → 10 kartu (B1 #151–158, B2 #87, #88). Tabel keputusan:
  | Kartu | Keputusan |
  |---|---|
  | B1 #151 COME, #152 GET, #153 GIVE, #154 LOOK, #155 BREAK, #156 PUT, #157 RUN, #158 TAKE | DIPECAH (47 kartu makna; give up/break down/take off dilewati karena sudah ada) |
  | B1 #11 «about to» (BE) | DIBIARKAN: satu konstruksi, satu makna |
  | B1 #149 preposisional, #150 intransitif, #10, #137 | DIBIARKAN: kartu jenis tata bahasa |
  | B1 #278–289 (believe in … insist on) | DIBIARKAN: satu makna per kartu |
  | B1 #211–215 have/make/get/take/give | DIBIARKAN: kartu «light verb» (nomina menentukan arti), bukan phrasal verb |
  | B1 #102, #378; B2 #37, #85 | positif palsu |
  | B2 #84, #86–#90, #87, #88 | DITUNDA ke fase 2 (belum dikerjakan) |
- **Fase 1**: blok baru di akhir `tools/split_en/pv_B1.txt` (penanda «7.130.0»). 8 kartu kategori → 47 kartu makna (8 memakai kartu lama sebagai makna pertama, 39 kartu baru; termasuk tambahan makna `run into（mengalami masalah）`). Judul kartu lama sudah berganti jadi «verba（label）». `split_pv.py` dan `gsb_build.py` sudah dijalankan, galat 0.
- **Fase G**: `phv_add.py` diperbaiki (verba diambil dari judul item untuk blok «Phrasal verb dengan X»; verba SINGLE yang sudah ada tidak ditambah ulang; membaca `tools/split_en/phv_extra.txt`). Game phv 242 → 300 item (+21 dari kartu, +37 dari phv_extra). Dua baris lama dikoreksi manual (`take up`, `run into`: kalimat polisemi tercampur).
- **Dedup gelombang 2**: `tools/dedup_pv2.py` sudah dijalankan: 28 entri kosakata dihapus, 7 konsep dibuang, `docs/js/dedup-pv2.js` (ddqMig, penanda dd6) terpasang di index.html, sw.js SHELL, app.js (blok S.o + merge + onRemote), gram.js gmImpData, vr-store.js BK, tests/load.js. «get on» (naik kendaraan) sengaja TIDAK dihapus dari kosakata (makna berbeda dari «akur»).
- **Tes**: `test_pv_kategori.js` ditambahkan di tests/semua_tes.txt. `node tests/jalankan.js` → SEMUA LULUS: 60 tes.

### BELUM
1. Cek browser opsional (game Phrasal Verb: mode pilih arti/partikel/ketik; item `verba#label`).
2. Tambah verba kosakata ke game bila ingin lebih (37 sudah masuk; sisa ±330 entri kosakata B1 bisa ditambah di phv_extra.txt, ±30–40 per rilis).
3. Fase 2 opsional: B2 #84, #86–#90.
4. Rilis: `python3 tools/gsb_release.py "<ringkasan>" 7.130.0` (otomatis: build, versi, CHANGELOG, tes, PROMPT_LANJUTAN_7.130.0.md, zip). Pastikan CHANGELOG hanya SATU entri 7.130.0 dan masukkan tabel keputusan di atas.
5. Laporan akhir: kartu kategori dipecah 8 → 47 kartu (39 baru), game 242 → 300, kosakata dihapus 28 entri (+7 konsep), daftar dilewati beserta alasan (lihat tabel).

### Jangan diulang
- `dedup_pv2.py` bersifat sekali jalan (sudah ada dedup-pv2.js); jangan jalankan lagi.
- Jangan ganti judul kartu hasil pecahan (key kartu baru = judul; mengganti judul membuat kartu yatim). Untuk mengubah judul, ekstrak ulang zip dasar 7.129.0 lalu ulangi pipeline.
- Urutan bila mengulang dari zip 7.129.0: salin pv_B1.txt, phv_add.py, phv_extra.txt, dedup_pv2.py → `split_pv.py` → `gsb_build.py` → `phv_add.py` → koreksi manual 2 baris game → `dedup_pv2.py` → pasang dd6.


---

# [Digabung utuh dari rancangan/TEMUAN_PUSTAKA_8.3.md — temuan/rancangan Pustaka 8.3; berkas aslinya sudah dihapus karena isinya ada di sini]

# Temuan & rancangan — perombakan Pustaka Reading/Listening (menuju 8.3.0)

Hasil pengerjaan 1 (riset saja, kode aplikasi TIDAK diubah). Baseline: `node tests/jalankan.js` → **63 tes lulus**.
Cuplikan baseline 390px: `rancangan/baseline_baca_390.png`, `rancangan/baseline_putar_390.png` (ulang dengan `tests/browser_pustaka.js`).

## 1. Peta kode (docs/js/pustaka.js, 1137 baris, tanpa build)
| Bagian | Fungsi / baris | Catatan |
|---|---|---|
| Daftar teks | `libView` 877, `libListHtml` 868, `libRow` 836 | kartu per teks; tombol 📖 Baca / ▶ Putar / Tandai dibaca / Tandai didengar |
| Pembaca | `libDetail` 845 | **dibuka inline di dalam kartu** (`libOpenId`), bukan layar sendiri |
| Aksi | `libAct` 924 (`libdet`, `libplay`, `libgo`, `libr`, `libh`, `libren`, `libmv`, `libdel`) | delegasi event lewat `data-a` |
| Pemutar | `lpOpen` 961, `lpSpeak` 977, `lpDone` 997, `lpNow` 1010, `lpCtl` 1023, `lpSetR` 1031, `lpListR` 1043, klik/ubah/tombol keyboard 1052–1075 | modal `#lpm.edm > .eds.lps`; state global `LP` |
| Opsi tersimpan | `lpO()` 953 → `S.o.lpM lpPause lpRep lpAuto lpLoop lpT lpRom lpLs lpV`, plus `S.o.rdt` (terjemahan), `S.o.ttsr` (kecepatan) | |
| Garis bawah/popup kamus | `docs/js/teks.js` (`vtHtml`, `vtBar`, `vtRefresh`, `vtRoot` pakai selektor `.lpn,.lpl,.lbd,.lbi,.sli,.vtex,.card`) | pembaca/pemutar baru WAJIB masuk selektor ini |
| CSS | `docs/css/app.css` 250–252 (`.edm/.eds`), 274–276, 325–344 (`.lbd .lp*`); `docs/css/ui.css` 214–216, 475–490, 615–617 | blok baru → tambahkan di akhir `ui.css` dengan komentar `/* 8.3.0 ... */` |
Model data teks: `it={id,t,L,c,r,h,n,k,nt,temp?, ps:[{f[],i[],r[],sp[],tg[],a}]}`; `a===0` = terjemahan per paragraf.

## 2. Temuan UX — PEMBACA (📖)
1. **Tidak ada layar baca.** Teks mengembang di dalam kartu daftar; bar tab melayang menimpa konten; teks pertama baru muncul ±550px dari atas karena tertimbun: 3 tombol kelola (Judul/Pindah/Hapus), tombol Grammar, legenda "Garis bawah level".
2. **Dua tombol per kalimat** (🔊 dan ▶) → membungkus ke baris baru, memotong alur baca. Bedanya tidak jelas bagi pengguna.
3. **Terjemahan tersensor per kalimat tanpa cara membuka cepat** (harus tahan/ketuk tiap blur); tidak ada sakelar Tampil/Sensor/Sembunyi di layar baca.
4. **Tidak ada kontrol tipografi** (ukuran huruf, jarak baris, lebar baris). Teks `1.04rem`.
5. **Tidak ada posisi terakhir / progres baca.** Tutup lalu buka = mulai dari atas; "dibaca" hanya tombol manual.
6. Tindakan merusak (🗑 Hapus) sejajar tombol biasa; tanpa menu ⋯.
7. Aksi `libmv/libren/libdel` memicu render ulang penuh daftar → posisi gulir hilang.

## 3. Temuan UX — PEMUTAR (🎧)
1. **Kontrol memakan ±55% layar** (kartu kalimat + 5 tombol + slider + 6 chip kecepatan + akordeon) → daftar kalimat hanya terlihat 1–2 baris di 390×844. Chip kecepatan membungkus (1.2× jadi baris sendiri).
2. **Tidak ada bilah progres / geser posisi**; hanya teks "Kalimat 1 / 4".
3. **Ikon jeda ⏸ tampil sebagai ▮ kecil**; ikon 🔁 (ulang) dan 🧩 (grammar) tanpa label → ambigu.
4. **Kecepatan** = slider + 6 chip (dobel). Cukup stepper `− 0.9× +` + chip cepat opsional.
5. **Opsi utama terkubur** di "Pengaturan pemutar" (jeda, ulang N×, terjemahan). Yang sering dipakai (ulang N×, jeda, sembunyikan teks) harus 1 ketukan.
6. **Tidak ada mode "dengar murni"** (teks asing disamarkan sampai diketuk) — padahal inti latihan listening.
7. **Tidak ada pewaktu tidur, tidak ada posisi lanjut** (`it.lp` belum disimpan), tidak ada Media Session (kontrol layar kunci/headset).
8. Tombol footer "Tandai didengar/Tutup" menghabiskan tinggi permanen; "Tutup" ganda dengan ✕.
9. Perpindahan kalimat sengaja TIDAK menggulung daftar (keputusan lama). Pertahankan, tapi beri chip melayang "↧ Sedang diputar" saat baris aktif di luar layar.
10. Kartu kalimat `max-height:30dvh` dengan gulir sendiri → kalimat panjang sulit dibaca; garis grammar/kamus ada tapi kecil di jari.
11. Gestur: tidak ada geser kiri/kanan untuk kalimat berikutnya/sebelumnya.
12. Aksesibilitas: target sentuh beberapa <44px (`.lbgo` 30px, chip kecepatan), tidak ada `aria-live` untuk kalimat berjalan.

## 4. Rancangan (urut prioritas)
**Tahap A — Pemutar (dampak terbesar)**
- Susun ulang atas→bawah: header ringkas (judul, ✕) → kartu kalimat sekarang (teks besar, arti, romanisasi) → **bilah progres bersegmen** (satu segmen per kalimat/paragraf, ketuk untuk loncat, label `3 / 12`) → baris transport `⏮ ⏪ ▶/⏸ ⏩ ⏭` (ikon SVG inline, label aria) → baris chip cepat 1 ketukan: `0.9× ▾` (stepper), `Ulang 2×`, `Jeda 2s`, `Arti: Sensor`, `🧩` → daftar kalimat (flex:1, gulir sendiri).
- Pengaturan lengkap pindah ke lembar bawah (bottom sheet) `⚙`.
- Mode **Dengar murni**: teks asing diblur sampai diketuk / sampai kalimat selesai diputar; opsi tersimpan `S.o.lpBlind`.
- Posisi lanjut `it.lp` (indeks kalimat) + tombol "Lanjut dari kalimat N".
- Pewaktu tidur (15/30/60 mnt, akhir teks), `S.o` tidak perlu; state di `LP`.
- Geser kiri/kanan pada kartu kalimat = berikutnya/sebelumnya; chip melayang "↧ Sedang diputar".
- Footer: hanya satu tombol `✓ Tandai didengar` (otomatis tertanda saat selesai, tetap).
- Eksperimen opsional (beri sakelar, default mati): Media Session + audio senyap agar kontrol layar kunci muncul — **risiko**: speechSynthesis tidak selalu hidup saat layar mati; jangan menjanjikan putar latar.

**Tahap B — Pembaca**
- Layar baca penuh (sheet `#rdm`, pola sama dengan `#lpm`) dibuka dari 📖 Baca; kartu daftar tidak lagi mengembang inline (hapus jalur `libOpenId` inline, tetap dukung `libOpenId` untuk kompatibilitas tes).
- Header lengket: ✕, judul, bilah progres gulir, tombol `Aa` (ukuran huruf S/M/L/XL, jarak baris, lebar), tombol `Arti` (Tampil/Sensor/Sembunyi), tombol `⋯` (Ganti judul, Pindah, Hapus, Tandai).
- Satu tombol ▶ per kalimat (gabung dengan 🔊): ketuk nomor kalimat di gutter kiri; garis grammar/kamus tetap.
- Terjemahan: ketuk kalimat → buka artinya (per kalimat); tombol "Buka semua arti".
- Simpan posisi gulir `it.rp` (paragraf+kalimat) dan tawarkan "Lanjut"; otomatis tandai dibaca saat mencapai akhir (dengan Urungkan).
- Legenda & Grammar ON dipindah ke lembar `Aa`.

**Tahap C — Pelengkap (hanya bila muat)**: kartu daftar lebih ringkas (progres per teks), pemutar → pembaca sinkron (kalimat yang diputar menyorot di layar baca), mode fokus 1 paragraf.

## 5. Risiko & batasan teknis (jangan dilanggar)
- **Tes bergantung pada HTML lama**: `tests/semua_tes.txt` ~2683 mengecek `libDetail` memuat `class="vt `, `data-a=libgo`, `vtbar`. Pertahankan `libDetail(it)` sebagai fungsi murni (boleh dipakai ulang di layar baca) atau perbarui tes secara sadar.
- Tes memuat `pustaka.js` di `vm` tanpa DOM penuh (stub `lpOpen:noop`, `libAddClose:noop`); kode baru tidak boleh menyentuh `document` saat dimuat tanpa pelindung `typeof document`.
- `vtRefresh()` (teks.js) memanggil `lpNow(); lpListR(); lpSetR()` → nama & perilaku fungsi itu dipertahankan atau teks.js disesuaikan. `vtRefresh` tidak boleh menutup popup kamus yang terbuka.
- Z-index: popup kamus `#vtp` harus tetap di atas lembar baru (`.edm` = 100).
- `document.body.style.overflow` diatur di `lpOpen/lpClose/libAddClose`; lembar baca baru harus memakai pola serupa agar tidak saling mengunci.
- Event: penangan klik global memakai `data-a` (libAct) dan `data-lp`; tambah `data-rd` terpisah, jangan tabrakan.
- Tema gelap, ≤380px, `prefers-reduced-motion`, `env(safe-area-inset-*)`, target sentuh ≥44px.
- Setiap rilis: naikkan `VERSION` di `docs/sw.js`, tambah entri teratas `CHANGELOG.md`, perbarui `README.md` (versi), jalankan `node tests/jalankan.js`. Jangan jalankan `dedup_pv*.py`.
- Kinerja: `libDetail` untuk teks panjang sudah berat (garis bawah per kalimat) → render layar baca bertahap (±20 kalimat/tahap lewat `requestIdleCallback`/`IntersectionObserver`).

## 6. REVISI: rancangan ADVANCE (menggantikan prioritas §4 bila bertentangan)
Permintaan pengguna: perubahan harus benar-benar terasa, bukan sekadar rapi-rapi. Konsep: **Studio Teks** — satu layar imersif untuk membaca + mendengar, dengan pemutar yang tetap hidup saat pengguna berpindah layar.
1. **Studio Teks (satu layar, 3 mode via tab atas: Baca · Dengar · Latih)** menggantikan `#rdm` dan `#lpm` terpisah; satu state `ST` (turunan `LP` agar `vtRefresh/lpNow/lpListR/lpSetR` tetap ada sebagai pembungkus).
2. **Karaoke read-along**: kalimat aktif disorot dan, bila tersedia, kata aktif disorot lewat `SpeechSynthesisUtterance.onboundary` (`charIndex`); fallback ke sorotan kalimat bila suara tidak mengirim boundary (sering terjadi di Android). Opsi "Ikuti otomatis" (gulir halus ke kalimat aktif, default hidup di mode Baca; kartu daftar di Dengar tetap tanpa gulir paksa).
3. **Mini-player tertambat** di bawah layar Pustaka (judul, ▶/⏸, ⏭, progres tipis) — pemutaran lanjut saat pengguna menelusuri daftar/tab lain; ketuk = buka Studio. `LP` tidak lagi dibunuh saat Studio ditutup, hanya saat ✕ di mini-player / selesai.
4. **Antrean/Playlist**: "Putar berikutnya" di akhir teks (teks belum didengar bahasa sama, urut terbaru), ulang semua.
5. **Mode Latih (listening aktif)**: (a) *Dengar murni* — teks diblur, ketuk untuk mengungkap; (b) *Dikte* — putar kalimat, pengguna mengetik/menyusun kata, cek per kata (toleransi aksen/romaji); (c) *Rumpang dengar* — 1–2 kata kunci (dari kosakata level pengguna) disembunyikan; (d) *Shadowing* — jeda otomatis sepanjang durasi kalimat agar pengguna menirukan.
6. **Pola putar cerdas**: "Lambat→Normal" (kalimat diputar 0.7× lalu 1×), ulang N×, jeda proporsional, loncat A–B (tahan di dua kalimat), geser kiri/kanan untuk kalimat, ketuk-ganda kartu = ulang.
7. **Pembaca modern**: tipografi (ukuran/jarak/lebar/serif), mode fokus 1 kalimat/1 paragraf, terjemahan per-kalimat ketuk-buka, tahan kata → popup kamus + "tambah ke kartu" (sudah ada `vtSetStatus`), penanda & catatan per kalimat (`it.bm`), progres baca + resume `it.rp`, perkiraan waktu baca.
8. **Wawasan teks**: persentase kata yang sudah dikenal pengguna (dari status kartu/`vtStat`) ditampilkan di kartu daftar dan header Studio; urut "Sesuai level saya"; statistik sesi (menit baca/dengar, kalimat selesai) disimpan ringkas di `S.o` agar masuk Statistik.
9. **Kenyamanan sistem**: pewaktu tidur, wake lock (sudah ada), Media Session sebagai sakelar eksperimen, haptik ringan (`S.o.hap`), mode gelap/AMOLED, ≤360px, `prefers-reduced-motion`, aria-live.
Batas kenyataan: speechSynthesis tidak andal saat layar mati; boundary kata tidak tersedia di semua suara; rekam/penilaian suara (SpeechRecognition) hanya eksperimen opsional, jangan jadi syarat.

## 7. POPUP KATA saat teks diketuk ("Kartu Kata") — temuan & rancangan
Kode: `docs/js/teks.js` `vtOpen` ±276, `vtPopHtml` 235, `vtGPopHtml` 488, `vtDraw` 267, `vtStep` 281, `vtRoot` 270, klik global ±290; CSS `docs/css/ui.css` 584–613 (`.vtp`, `body.vtpo`). Baseline: `rancangan/baseline_popup_390.png`.
**Temuan (terukur di 390×844):** isi popup 803px, hanya 489px terlihat; popup mulai di y=354.
1. **Menutup teks yang sedang dibaca** (58dvh) — kata yang diketuk dan kalimatnya ikut tertutup; `body.vtpo` menambah padding 60vh sehingga halaman melompat/bergeser saat dibuka-tutup.
2. **Arti kata terkubur**: urutan = kata → level → blok aturan kata kerja terpisah (panjang, selalu terbuka) → baru arti. Informasi terpenting harus pertama.
3. **Semua bagian terbuka sekaligus** (aturan, bentuk kata, contoh, status, kandidat lain, kalimat, grammar, 4 tombol, navigasi) → harus gulir di dalam popup kecil.
4. **Di pemutar, popup (z 150) menutupi kontrol transport** (z 100); pemutaran tidak otomatis jeda kecuali `vtPA`.
5. **"📚 Buka kartu" / "🔎 Teks lain" menutup pemutar (`lpClose`)** dan pindah tab → konteks dengar hilang.
6. Tidak ada gestur: tak bisa geser-bawah untuk tutup, tak bisa geser kiri/kanan antar kata; tak ada pegangan/ukuran bertingkat; hanya ketuk di luar.
7. Seluruh popup dirender ulang lewat `innerHTML` pada tiap perubahan kecil (status, lihat arti) → kedip, fokus hilang.
8. 🔊 kecil (`mini`), hanya satu kecepatan; tidak ada ucapan lambat. Tidak ada "contoh lain di Pustaka" walau `libHits/libSnips` sudah ada.
9. Hanya kata bergaris bawah yang bisa diketuk; kata di luar kamus tidak memberi respons sama sekali.
10. Di layar lebar (≥700px) tetap lembar bawah penuh, bukan popover.
**Rancangan (Kartu Kata):**
- **Tiga ukuran**: *Intip* (±24–28dvh: kata + bacaan, pil level, **arti 1–2 baris**, 🔊 besar, chip status Belum/Dipelajari/Hafal, tombol ⤢) → *Setengah* (+contoh, bentuk kata, kalimat & arti) → *Penuh*. Pegangan seret; geser ke bawah = tutup; geser kiri/kanan = kata sebelumnya/berikutnya (pertahankan tombol ‹ ›); Esc = tutup.
- **Tidak menutup konteks**: tanpa `body.vtpo` padding; setelah dibuka, gulirkan kata terpilih ke area terlihat di atas sheet (hitung `getBoundingClientRect` vs tinggi sheet), sorot kata dan kalimatnya. Non-modal: ketuk kata lain langsung berganti.
- **Urutan isi**: kata+bacaan → arti → "Dalam kalimat ini" (bentuk yang terbaca, mis. *bentuk lampau dari aufstehen*, kata dasar) → status → akordeon tertutup (Aturan kata kerja terpisah [ringkas 1 baris saat tertutup], Bentuk kata, Contoh, Kalimat & arti, Grammar di bagian ini, Cocok juga dengan…, **Contoh lain di Pustaka** 2 cuplikan dengan ketuk-untuk-loncat).
- **Aksi utama** (maks 4 tombol, ≥44px): 🔊 normal + 🐢 lambat (0.6×), `＋ Pelajari` (ubah status + haptik + toast Urungkan), `▶ Putar dari sini` (mulai Studio dari kalimat itu), `⋯` (Salin, Buka kartu, Teks lain).
- **Buka kartu / Teks lain = lembar bertingkat** di atas Studio (tombol Kembali), TANPA `lpClose`, tanpa pindah tab bila memungkinkan.
- **Pemutar**: popup menempel di atas transport (bukan menutupnya); pilihan "Jeda otomatis saat popup terbuka, lanjut otomatis saat ditutup" (`S.o.vtPA` + `S.o.vtPR`).
- **Kata dicari berulang**: hitung `S.o.vtLk[k]`; bila ≥3× tawarkan "Tambah ke latihan" (status Dipelajari) dan tandai sebagai kandidat kartu lemah.
- **Kata di luar kamus**: ketukan di kata tanpa garis bawah (deteksi via `caretRangeFromPoint`/`caretPositionFromPoint` dalam kontainer teks) menampilkan Intip minimal: "Belum ada di kamus" + Ucapkan, Salin, Simpan ke Kalimat. Jangan membungkus semua kata dengan `<span>` (jaga kinerja).
- **Layar lebar (≥700px)**: popover bertambat di dekat kata; ponsel tetap sheet bawah.
- **Teknis**: pisahkan *render awal* dan *pembaruan parsial* (status/arti kalimat) tanpa `innerHTML` penuh; pertahankan nama `vtPopHtml/vtGPopHtml/vtDraw/vtOpen/vtClose/vtStep/vtList/vtRoot` (tes ±2665 memanggil `vtOpen` lalu `vtPopHtml` dan mengharapkan `vtw` ada; tes ±2719 memeriksa `vtGPopHtml` panjang>50). Popup grammar (`kind:'g'`) memakai kerangka sheet yang sama. Tema gelap, ≤360px, `prefers-reduced-motion`, `env(safe-area-inset-bottom)`, `role=dialog` non-modal + `aria-live` untuk pergantian kata.

# Riwayat kosakata (dipindah dari kosakata-level.md di 9.59.0)

**B1 / TOPIK 3, riwayat batch:** Batch 1 (9.8.0) 497 · batch 2 (9.9.0) 1.084 · batch 3 (9.10.0) 1.411 · batch 4 (9.11.0) 1.537 · batch 5 (9.12.0) 652 dari 112 konsep.
**Batch 5:** cakupan CEFR-J B1 naik 611 → 728 dari 2.147 (34%); 749 kata B1 konsepnya sudah ada di aplikasi tetapi belum di bahasa baru = daftar kerja batch 6; 670 belum punya konsep. Kata fr/es yang B2+ ATAU tidak ditemukan di FLELex/ELELex TIDAK dimasukkan (fr 58, es 21 calon). Kata es yang belum terbaca karena di luar potongan: sordo, simplificar, suministrar, árbitro, honestidad, veterinario, fluido (cek ulang).
Tabel salah yang ditemukan batch 5 (sudah diperbaiki): pt competir (compito), investir (invisto), consumir (consome); ko 디지털이다 (디지털이에요).
**B2 / TOPIK 4 (batch 1, 9.23.0, 27 Des 2026):** 798 kartu baru (sekitar 100 per bahasa, ko 63), termasuk 95 kartu konsep khas. Permintaan pemilik: **prioritas pertama = kata yang benar-benar dipakai di ujian**, sisanya bebas; **konsep khas satu bahasa juga dimasukkan** dengan level yang sesuai (menggantikan larangan lama «istilah khas satu negara»; agama hanya ungkapan sehari-hari seperti insyaallah).
Bukti: fr = leksikon buku DELF B2 Hachette (`DELFTP_B2NF_PDF/DELFB2TP_lexique.pdf`, `DELFSJ_B2NF_PDF/DELF-B2_Lexique.pdf` di delf.hachettefle.fr); es = Cervantes B1-B2 kolom B2; ru = minimum leksikal TRKI-2 (`plus.ac.at/wp-content/uploads/2021/06/Leksicheskii_minimum_po_russkomu_iazyku_kak_inostrannomu_2_uroven.pdf`, abjad di offset 0–300000) atau Kelly ≤ B2; ko = HANYA kata di daftar TOPIK/NIKL; ar = Kelly; pt (Celpe-Bras), tr (TYS), tl tidak punya daftar per kata: konsepnya dikuatkan bahasa lain.
Ada di daftar ujian tetapi belum dibuat (batch berikutnya): DELF: télétravail, embauche, bourse d'études, parité, surconsommation, recyclage, réchauffement, dépendant, éolienne, abonné, concurrence, patrimoine… · Cervantes B2: convivencia, marginación, explotación, censura, inundación, efecto invernadero, desarrollo sostenible, energía eólica, avance científico, base de datos, jornada laboral, periodo de prueba, beca… · ko 중급: 해결, 성과, 의논, 홍보, 편견, 균형, 교류, 주장.
**TAGALOG, SPANYOL, TURKI +1.000 masing-masing (9.54.0, 2 Jan 2027):** tiga bahasa baru paling sedikit waktu itu (tl 2.243, es 2.291, tr 2.339). Semua memakai konsep yang sudah ada; level = median level konsep itu di bahasa lain (belum dicocokkan per kata ke ELELex atau daftar lain, kerjakan bila sempat). Sebagian besar konsepnya sama untuk ketiganya, jadi sekali tulis tiga bahasa: hemat waktu, kalimat Indonesia dipakai bersama bila terjemahannya memang cocok. Tabel kata kerja es dan tl dibuat dengan aturan + daftar tak beraturan, lalu dibaca. Yang DIBUANG karena katanya sudah dipakai kartu lain (jangan dibuat lagi): ±100 per bahasa, misalnya tl kurtina, uri, alaala; es la cortina, el tipo, el límite; tr perde, tür, sonuç. Kartu berarti sama tetapi beda jenis kata diberi clue «Kata kerja. Kata bendanya: …». `kjTr`: fethetmek dan hükmetmek melunak (fethediyor).
**PRANCIS +1.000 (9.50.0, 1 Jan 2027):** bahasa baru paling sedikit waktu itu (2.059 → 3.059): A1 42, A2 245, B1 550, B2 163. Level = median level konsep itu di bahasa lain; FLELex BELUM dicocokkan per kata (kerjakan bila sempat). IPA kata dari ipa-dict (github open-dict-data) lalu eSpeak (pip `espeakng-loader` + `phonemizer`; biner `espeak-ng` tidak bisa dipasang di sini, jadi dibuat pembungkus kecil untuk `tools/bacaan_buat.py`). Tabel verba dibuat dengan aturan + daftar tak beraturan. Dibuang karena kata Prancisnya sudah dipakai: l’argent (perak), la taille (tinggi badan), la Terre, bref.
**RUSIA +1.000 (9.46.0, 1 Jan 2027):** bahasa baru paling sedikit waktu itu (2.003 → 3.003): A1 28, A2 297, B1 497, B2 178. Level = (2 × median level konsep di bahasa lain + level Kelly) ÷ 3; 659 kata ada di Kelly. Tekanan dan bentuk kata ditulis sendiri dengan aturan, lalu dicocokkan dengan pymorphy3 dan kamus OpenRussian (github Badestrand/russian-dictionary, CC BY-SA: hanya untuk memeriksa, tidak dipasang). Pelajaran: kata yang tekanannya berpindah (холм, пузырь, судьба, война, лиса) harus ditulis satu per satu; kata sifat yang jadi kata benda (учёный, рабочий, служащий) diberi clue. Dibuang karena konsep dan kata Rusia tidak sama luasnya: творчество = kreativitas, сдавать экзамен = lulus, образцовый = ideal.
**ARAB +1.000 (9.44.0, 1 Jan 2027):** pemilik minta bahasa baru yang katanya paling sedikit ditambah tepat 1.000, level disesuaikan, tanpa duplikasi. Arab dipilih (1.861 → 2.861): A1 19, A2 309, B1 453, B2 219. Semua memakai konsep yang sudah ada. Level = (2 × median level konsep itu di 13 bahasa lain + level Kelly) ÷ 3; 536 kata ada di Kelly, sisanya hanya dari median. Yang DIBUANG karena kata Arabnya sudah dipakai kartu lain (jangan dibuat lagi): ±90, misalnya مُوَظَّف, مِنْدِيل, فَائِدَة, كَرِيم, بَعِيد, حَفِظَ, تَسَلَّقَ, طَلَبَ, مَوْقِع, كَمِّيَّة. Bahasa baru paling sedikit sekarang: lihat `STATUS.md`.
**KOREA TOPIK 1–4 TUNTAS (9.25.0, 27 Des 2026):** 2.480 kartu baru (TOPIK 1 89, TOPIK 2 353, TOPIK 3 504, TOPIK 4 1.534), sehingga 902 / 773 / 1.356 / 2.072. Jangan disisir ulang. SENGAJA dilewati: nama kota/daerah, bilangan, imbuhan, ejaan kembar, turunan atau gabungan yang jelas dari kata yang sudah ada, kata alkohol/agama/militer/politik, singkatan percakapan. Kata seperti 갖다, 푸르다, 푸다, 꼽다, 뵙다, 머물다 punya bentuk khusus di `konjug.js` (`KX`). Kata yang artinya sama wajib punya clue di SEMUA anggotanya. Berikutnya untuk ko: TOPIK 5–6.

**KOREA TOPIK 4 (9.24.0, 27 Des 2026):** pemilik meminta satu bahasa dikerjakan dulu, Korea dipilih karena buktinya per kata (github julienshim/combined_korean_vocabulary_list, results.tsv, kolom topik_level 중급 dan nikl_level). 571 kartu baru; TOPIK 3 ± 850, TOPIK 4 ± 540. Aturan level: 중급 dengan NIKL A/B → TOPIK 3, C atau tanpa NIKL → TOPIK 4. Sisanya dituntaskan di 9.25.0 (di atas).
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


