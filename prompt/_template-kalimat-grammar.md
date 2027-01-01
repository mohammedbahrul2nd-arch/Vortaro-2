## TUGAS AKTIF {{VER}} — KALIMAT BAWAAN (GSB) UNTUK SEMUA KARTU GRAMMAR

> **Lokasi isi (9.30.0):** semua isi ada di `docs/database`; arti tiap kolom dan cara mengedit di `docs/database/BACA-SAYA.md`. Sumber lama di `tools/` (`data_src`, `gsb_src`, `gcl_src`, `*_kosakata.txt`, `grammar.txt`, `kalimat_*.txt`, `vclue_<kode>.json`) dan alat yang membacanya (`gsb_release.py`, `split_ja.py`, `split_pv.py`, `vclue_build.js`, `kalimat_rangka.py`, `a1_bangun.py`, `dedup_*.py`, dan sejenisnya) SUDAH DIHAPUS. Bila masih disebut di bawah, itu catatan riwayat: jangan dicari atau dibuat ulang. Alat sekarang: `pasang_kosakata.py`, `gram_blok.py`, `gram_pecah.py`, `split_umum.py`, `gsb_next.py` + `gsb_build.py`, `gcl_build.py`, `vclue_cari.js` + `vclue_tambah.py`, rilis lewat `rakit.py`.

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

> **ATURAN PROMPT:** jika pekerjaan belum selesai, PERBARUI prompt/kalimat-grammar.md (progres + sisa). JANGAN membuat file prompt baru. Jika tuntas, hapus file itu.


> Fitur 7.108.0 (sudah selesai, jangan dikerjakan ulang): rotasi kalimat bawaan di kartu grammar rumpang (gram.js: gsrPick/gsrInfo/gsrReset, state S.o.gsr, tes tests/test_gsr.js) dan proyeksi beban 60/90 hari di Statistik (app.js: fcForecast(90), tombol 7/14/30/60/90).
> Fitur 8.6.0 (sudah selesai, jangan dikerjakan ulang; LANJUTAN = kelompok kata Jepang sisa N5–N3, lalu N2 dan bahasa lain): CLUE KOSAKATA untuk kata ber-arti-Indonesia-sama (satu konsep >1 kata, atau gloss identik antar konsep). Clue tulis tangan di tools/vclue_<bhs>.json (kunci «Arti Indonesia|kata», gaya «nuansa: contoh»), aturan otomatis (kanji↔kana, ejaan serapan, X/Xつ) di tools/vclue_build.js → `node tools/vclue_build.js ja` menulis docs/js/vclue.js (jangan diedit langsung); app.js memasangnya ke e[4] hanya bila kosong. Tes: test_vclue.js.
> Fitur 8.5.0–8.5.1 (sudah selesai, jangan dikerjakan ulang): KARTU MIRIP grammar Jepang. app.js: jbSim (JB manual + JBX hasil pencarian), jbLearning (SRS t/i, kalau tidak chip st==1), jbBack hanya menampilkan yang SEDANG dipelajari + «Kartu mirip lainnya» terlipat + clue 💡 (JBC). Data docs/js/ja-beda2.js DIBUAT OTOMATIS oleh `node tools/jb_cari.js` (clue tulis tangan di tools/jb_clue.json, kunci pendek «N3|として||N3|について»); jangan edit ja-beda2.js langsung. Tes: tests/semua_tes.txt → test_jabeda2.js.
> Fitur 8.0.0 (sudah selesai, jangan dikerjakan ulang): TEKS TERPADU. Reading + Listening digabung jadi «Teks» (docs/js/teks.js: indeks kata vtIndex, anotasi vtAnn, HTML garis bawah vtHtml, popup #vtp; pustaka.js: libKind r/d, tab Teks/Dialog/Kalimat, pemutar memakai vtHtml; ai-class.js: satu tab Teks). Kata kerja terpisah de/nl/en dikenali (tes tests/test_teks.js, browser tests/browser_teks.js, dev tools/teks_dev/). Item lama tanpa k / k=='l' otomatis menjadi Teks.
> Fitur 7.109.0 (sudah selesai, jangan dikerjakan ulang): kosakata N3 dari CSV digabung ke database (tools/gsk_apply.py; 1.369 entri ja N3 baru, 1.138 konsep baru, tanpa duplikasi teks Jepang) + KALIMAT BAWAAN KOSAKATA (GSK, docs/js/gsk-ja-N3.js, 1.168 kartu, 11.703 kalimat tanpa terjemahan/sorotan tersimpan; diperlakukan seperti GSB di gram.js: gskRows/gskFull, blok «📘 Contoh kalimat», rumpang kosakata via gzvCands + rotasi gsrPick). Tes: tests/test_gsk.js, tests/test_gsk_cloze.js.
Konteks: proyek PWA Vortaro (folder vortaro/, kode di docs/js, tes di tests/). Lampirkan vortaro-pwa-<versi terbaru>.zip, ekstrak, jalankan `node tests/jalankan.js` (semua tes ada di tests/semua_tes.txt; hanya yang GAGAL ditampilkan) (tidak boleh ada kata GAGAL). Pemilik memakai Claude berbayar: batch boleh besar; subagen hanya bila perlu; tetap tutup tiap batch dengan file yang bisa diunduh. **ATURAN FILE (permintaan pengguna, berlaku seterusnya): file hasil kerja SELALU harus bisa kuunduh kapan pun** — setelah setiap batch (dan bila token hampir habis, walau batch belum selesai) kirim zip + file prompt yang diperbarui sebagai file unduhan; jangan hanya menyebut path. Tujuannya: bila token habis, aku bisa membuka sesi chat baru, melampirkan zip + file prompt itu, dan pekerjaan lanjut terus tanpa kehilangan progres.

Tujuan: tiap kartu grammar punya 15 kalimat bawaan dengan sorotan konsisten (asing + Indonesia). Kartu dengan 15 kalimat bawaan tidak mengambil contoh dari Pustaka lagi (sudah diimplementasikan di gram.js: GSB, GSBN, gsbRows, gsbFull, gmCollect). Mesin, generator, tes SUDAH SELESAI; sisanya hanya MENULIS ISI.
URUTAN (keputusan pengguna): HSK 1–2 → Jerman A1–B1 → Jepang N5–N3 → Belanda A1–A2 → Esperanto A1–A2 → sisanya bebas. Kartu grammar PENGUCAPAN (nada, pinyin, huruf, lafal) dilewati, tidak dibuatkan kalimat.

### Progres (otomatis dari tools/gsb_release.py)
{{PROGRES}}
Kartu <15 kalimat:
{{PENDEK}}
Untuk Jerman/Jepang/dst: lihat isi kartu lewat `V.D.G.filter(g=>g[1]==L&&g[2]==lv)` (g[4] judul, g[5] penjelasan, g[7] contoh, g[10] tabel); `tools/gsb_next.py <bhs> "<level>"` juga bekerja untuk semua bahasa.

### ALUR HEMAT TOKEN (tulis langsung, tanpa agen/subagen)
1. `python3 tools/gsb_next.py zh "HSK 1" 10` → daftar ringkas 10 kartu berikutnya (otomatis mulai dari kartu belum selesai). Jangan membaca ulang berkas sumber/zip/CHANGELOG.
2. Tulis SEMUA kalimat batch ke satu berkas baru di /tmp (format di kepala `tools/gsb_build.py`), periksa dengan `python3 tools/gsb_build.py <bhs> "<LEVEL>" berkas.txt`, lalu ulangi dengan `--pasang`. Kolom 6 (sorotan kalimat asing) wajib.
3. `python3 tools/gsb_build.py zh | grep -E "!|gsb-"` → perbaiki hanya baris galat (pesan «kalimat ganda = baris N» menunjuk sumber duplikat). Perbaiki banyak baris sekaligus dengan satu skrip python (ganti per nomor baris).
4. zh: `python3 tools/gsb_lvl.py zh_HSK1.txt <baris_awal_batch>` → hanya kata di luar level; ganti bila tidak wajar.
5. Tutup batch dengan SATU perintah: `python3 tools/rakit.py "<ringkasan batch>"`, lalu kirim ZIP dan HTML dari /home/claude/out.
6. Targetkan 10–12 kartu per batch bila token cukup; jangan membuat TaskCreate banyak, jangan narasi panjang, jangan memeriksa browser kecuali diminta.

### Pelajaran
{{PELAJARAN}}

### ATURAN WAJIB: SATU KARTU = SATU MAKNA (keputusan pemilik, 9.15.0)
- Satu kartu grammar hanya menjelaskan SATU konsep: satu makna dalam satu konteks. Bentuk yang sama dengan arti Indonesia berbeda («에» = ke / pada) = kartu berbeda. Dua bentuk dengan fungsi berbeda (sebelum / sesudah, boleh / tidak boleh) = kartu berbeda.
- Tanda harus dipecah: judul atau artinya memakai «dan», «;», atau koma antar-arti; kotak bentuk berisi arti berbeda; terang di arti Indonesia berbeda-beda; satu aturan hanya berlaku untuk sebagian kalimat.
- TIDAK dipecah: variasi bentuk dari makna yang sama (이/가, 와/과, akhiran orang, bentuk lampau), sinonim yang bisa saling ganti (надо/нужно), dan kartu yang memang membandingkan dua hal (ser atau estar?). Kartu pembanding hanya boleh ada bila tiap bentuk sudah punya kartunya sendiri.
- Judul = pola + satu arti: «에: ke (tujuan)». Kasus khusus menyebut kartu tetangganya supaya tidak tertukar.
- Tiap kartu hasil pecahan: 3 contoh + 15 kalimat, semuanya dengan makna kartu itu, dua warna, tanpa kalimat ganda di bahasa yang sama.
- Kartu lama tetap ada dengan ID lama dan makna pertama; makna lain menjadi kartu baru di AKHIR level (progres pengguna aman).
- Jangan menyalin arti, catatan, atau kalimat dari situs lain. Daftar pola boleh dipakai sebagai acuan; penjelasan dan kalimat ditulis sendiri dalam bahasa Indonesia, tanpa terjemahan Inggris.
Cara memecah dan daftar sisa: `pecah-makna-grammar.md`.

### Aturan isi (dari prompt pengguna, berlaku untuk semua bahasa)
1. PRIORITAS TERTINGGI: kalimat NATURAL (benar-benar diucapkan penutur asli, kolokasi wajar, bukan terjemahan harfiah). Lebih baik < 15 kalimat natural daripada ada yang janggal; kartu boleh punya <15 (catat di CHANGELOG/prompt kartu mana).
2. Tiap kalimat memuat grammar kartu itu; berdiri sendiri (tanpa kata ganti merujuk kalimat lain); urut pendek → panjang; bervariasi (subjek, kosakata, situasi, jenis kalimat); tak ada dua kalimat hampir sama; panjang sedang (zh/ja ±8–35 aksara, lain ±6–20 kata; minimal 5 aksara zh agar lolos soal rumpang).
3. TINGKAT: kosakata & pola pembentuk kalimat memakai level KARTU itu sendiri: kartu B1 → pembentuk A1–B1; kartu HSK 1 → hanya HSK 1; kartu HSK 2 → HSK 1–2; dst. Jangan melebihi level kartu.
4. Kunci (potongan kolom 3) = bagian terpendek yang utuh, tepat SATU jawaban wajar, muncul TEPAT SEKALI di kalimat; pola terpisah ditulis `A … B`. Sorotan Indonesia (kolom 4) = salin persis dari kolom arti (huruf besar/kecil bebas), tulis arti dengan kata yang jelas menerjemahkan pola (mis. 是 → «adalah», 吗 → «Apakah»); `-` bila benar-benar tak ada padanan.
5. Arti Indonesia akurat dan natural; hindari kata «null/undefined/NaN».

### SOROTAN DUA TINGKAT: TERANG & GELAP (berlaku SEMUA bahasa)
Dipakai di sisi asing DAN sisi arti Indonesia.
- **Terang = prioritas**: penanda yang membawa makna topik kartu: pola grammar, kata penanda (もう, sudah, already), penanda kala/aspek/negasi (ました・した, -is, -ed).
- **Gelap = ancang-ancang**: kata isi tempat penanda itu menempel atau diterapkan (akar kata kerja/sifat/benda). Pembaca mulai bersiap dari sini.
- Subjek, objek, keterangan, partikel, dan kata lain di luar itu TIDAK disorot.

Contoh topik «sudah melakukan X» (terang / gelap):

| Bahasa | Kalimat | Terang | Gelap |
|---|---|---|---|
| id | (saya) sudah makan | sudah | makan |
| ja | もう食べました | もう, ました | 食べ |
| zh | 我已经吃了 | 已经, 了 | 吃 |
| en | I have already finished | have, already, -ed | finish |
| de | Ich habe schon gemacht | habe, schon, ge-, -t | mach |
| nl | Ik heb al gewerkt | heb, al, ge-, -t | werk |
| eo | Mi jam manĝis | jam, -is | manĝ |
| es | Ya he comido | Ya, he, -ido | com |
| fr | J’ai déjà mangé | ai, déjà, -é | mang |

- Sisi asing boleh memotong DI DALAM kata (akar gelap, imbuhan terang); ini pengecualian dari aturan batas kata.
- Bentuk lebur/tak teratur yang tak bisa dipisah dengan jujur (ate, fui) → seluruh kata terang.
- Penanda tanpa padanan Indonesia tetap terang di sisi asing; jangan dipaksakan di arti.
- Konsisten dalam satu kartu.
- Format: kolom 4 `terang // gelap` (mis. `sudah // makan`); kolom 6 (baru) = sorotan asing (mis. `もう … ました // 食べ`); kolom 5 tetap romaji/IPA, boleh kosong. Tanpa `//` = semuanya terang. `kunci` (kolom 3) TIDAK berubah karena dipakai soal rumpang.
- **Status: KODE SUDAH mendukung. WAJIB untuk SEMUA kalimat baru** (kartu baru, pecahan kartu, bahasa baru). Jangan menulis satu tingkat lalu diaudit belakangan. Judul blok diberi `[2warna]`. `python3 tools/cek_2warna.py` (dijalankan rakit.py) menggagalkan rilis bila kartu baru belum dua tingkat.

#### Pola baku per jenis kartu (dipakai di ja N5–N3 dan de A1; ikuti agar konsisten)
| Jenis kartu | Terang | Gelap |
|---|---|---|
| Pola/akhiran (てはいけない, -ed) | polanya | akar kata yang ditempeli |
| Konjugasi kata kerja | akhiran (`e#1`, `st`, `t`) | akar (`wohn`) |
| Kata bantu/modal | kata bantunya | kata kerja/sifat/benda utama |
| Artikel, preposisi, partikel | artikel/preposisi/partikel | kata benda yang ditempeli |
| Kata ganti, kata tanya, Ja/Nein, angka | kata itu | (tidak ada); bahasa baru: kata yang diterangkan (`berapa // tahun`, `siapa // nama`) |

- Penanda tanpa padanan Indonesia: kolom 4 `- // kata isi` (mis. が, ている kebiasaan, konjugasi).
- Potongan pendek yang muncul lebih dari sekali WAJIB `#n` (kemunculan ke-n): `か#1 … か#2`, `e#2`, `dingin#2`. Tanpa `#n` semua/yang pertama ikut tersorot.
- Kata Indonesia disalin utuh dari arti. Arti tidak menambah kata yang tak ada di kalimat asing (mis. «mobil baru» untuk *ein Auto*).
- Romaji/IPA dibaca ulang: 開く «aite» (terbuka sendiri) vs «hiraite» (membuka sesuatu), 空いている «suite», 辛い «karai», 十分 «juppun» (10 menit) vs «jūbun» (cukup), 寝ちゃ «nechaa», kōhī, pātī.

### Format berkas batch
`#<indeks kartu> judul` lalu 15 baris: `kalimat | arti Indonesia | kunci | terang // gelap (Indonesia) | romaji/IPA (boleh kosong untuk de/nl/en/eo) | terang // gelap (asing)`. Contoh: `Ich kann schwimmen. | Saya bisa berenang. | kann | bisa // berenang |  | kann // schwimmen`. **6 kolom wajib.**
- zh: tulis dipisah spasi per kata (pinyin otomatis); nama diri/aksara tak dikenal → override `李{Lǐ} 明{Míng}`, `北京{Běijīng}`, `中国{Zhōngguó}`; tambah kata yang sering ke PIN_EXTRA di tools/gcl_build.py. Jangan memakai ？ di tengah kalimat; 儿 menyatu (这儿).
- Jalankan `python3 tools/gsb_build.py [bhs]` → menulis docs/js/gsb-<bhs>-<level>.js dan menyinkronkan <script> di docs/index.html + SHELL docs/sw.js. Galat (!) harus 0; peringatan (~) soal rumpang boleh (kalimat <5 aksara tak jadi soal rumpang tetapi tetap tampil sebagai contoh).
- Setelah menulis: `node tests/test_gsb.js`, `node tests/test_globals.js`, semua tes; bila bahasa/level baru, naikkan versi (docs/sw.js VERSION), tambahkan CHANGELOG, zip `vortaro-pwa-<versi>.zip`, perbarui prompt/kalimat-grammar.md.
- ja: kolom 5 romaji (opsional tapi disarankan, は=wa を=o); de/nl/en/eo tanpa romanisasi. Bila gmHLS/gzpFind butuh bentuk terkonjugasi, kunci = bentuk persis di kalimat.
- Cek browser singkat (opsional): serve docs/ dengan `python3 -m http.server 8765`, evaluasi `gmCollect(k,true).length`, `gmExBlock(k)`, `gzpCands(GK[k]).length` (sudah dicek untuk #0: 15/15, tanpa pageerror).
- Belum dikerjakan/opsional: tampilan sorotan di tab Grammar (bukan kartu) tidak berubah; gsb-*.js akan membesar (≈15 KB per 10 kartu) — pecah per level sudah otomatis.

Catatan: prompt lama (Grammar Cloze, Kelas AI, dsb.) diarsipkan UTUH di prompt/arsip-prompt-lama.md (bagian «berkas asal: arsip/PROMPT_LANJUTAN_7.105.2_ARSIP.md») — jangan diedit/diperbarui; tidak perlu dibaca untuk tugas ini.

### Catatan 7.129.0 — PECAH MAKNA PHRASAL VERB INGGRIS
- Spesifikasi: `tools/split_en/pv_B1.txt` (36 phrasal verb → 62 kartu makna, 5 kalimat/kartu; format di kepala berkas). `python3 -I tools/split_pv.py` (idempoten; kartu lama = makna pertama, kunci tetap; pecahan baru di AKHIR level; kartu duplikat B1 «pick on» dihapus karena sudah ada di A2) → `python3 tools/gsb_build.py`.
- Duplikat kosakata↔grammar: `tools/dedup_pv.py` (sekali jalan; 35 entri kosakata Inggris dihapus, 6 konsep kosong dibuang; migrasi progres `docs/js/dedup-pv.js`, penanda S.o.dd5; laporan `tools/dedup_pv_laporan.csv`).
- Game phv: `python3 -I tools/phv_add.py` menambah item per makna dari spesifikasi (id = `verba#label`, kolom ke-6 PHV; PHX dikunci id). Menambah makna baru → tulis di pv_B1.txt, jalankan split_pv, gsb_build, phv_add.
- Belum: kartu kategori «Phrasal verb dengan COME/GET/…» (#149–158 B1) dan kartu preposisi (rely on, depend on, dst.) belum dipecah; sisa phrasal verb di kosakata (±540 entri) tetap kosakata.

### Catatan 7.130.0 — KARTU KATEGORI PHRASAL VERB DIPECAH
- Kartu «Phrasal verb dengan COME/GET/GIVE/LOOK/BREAK/PUT/RUN/TAKE» (B1 #151–158) → 47 kartu makna (39 baru) di akhir `tools/split_en/pv_B1.txt` (penanda «7.130.0»). Judul kartu lama sudah «verba（label）»; JANGAN ganti judul (key = judul; kartu jadi yatim).
- Dedup gelombang 2: `tools/dedup_pv2.py` SEKALI JALAN (28 entri kosakata dihapus, 7 konsep dibuang; migrasi `docs/js/dedup-pv2.js`, penanda dd6). Jangan dijalankan lagi.
- Game phv: 304 item. `tools/split_en/phv_extra.txt` = verba tambahan dari kosakata (format di kepala berkas; verba yang sudah ada di game dilewati otomatis — cek dulu dengan menjalankan `python3 -I tools/phv_add.py`). Sisa ±330 entri kosakata B1 bisa ditambah ±30 per rilis.
- Dibiarkan (jenis tata bahasa/bukan phrasal verb): B1 #149, #150, #10, #137, #11, #211–215, #278–289. Ditunda fase 2: B2 #84, #86–#90 (buat `tools/gsb_src/en_B2.txt` bila belum ada).
- Tes `test_tagreport.js` acak (sampel Jerman A1); toleransi dilonggarkan ke exp-5.

Catatan: laporan CSV skrip dedup sekali jalan (dedup_lv, dedup_pv, dedup_pv2, dedup_pv3) digabung utuh di tools/dedup_laporan_semua.txt; prompt lanjutan lama digabung di prompt/arsip-prompt-lama.md.

Catatan berkas: AUDIT_B.md, PROGRES_7.130.md dan rancangan/TEMUAN_PUSTAKA_8.3.md kini digabung utuh di akhir prompt/arsip-prompt-lama.md (rujukan «rancangan/TEMUAN_PUSTAKA_8.3.md» = bagian itu); rancangan/ hanya berisi 3 baseline PNG.
