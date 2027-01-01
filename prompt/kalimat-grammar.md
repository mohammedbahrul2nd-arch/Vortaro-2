# Kalimat bawaan grammar (GSB): BAHASA LAMA

> **Lokasi isi (9.30.0):** semua isi ada di `docs/database`; arti tiap kolom dan cara mengedit di `docs/database/BACA-SAYA.md`. Sumber lama di `tools/` (`data_src`, `gsb_src`, `gcl_src`, `*_kosakata.txt`, `grammar.txt`, `kalimat_*.txt`, `vclue_<kode>.json`) dan alat yang membacanya (`gsb_release.py`, `split_ja.py`, `split_pv.py`, `vclue_build.js`, `kalimat_rangka.py`, `a1_bangun.py`, `dedup_*.py`, dan sejenisnya) SUDAH DIHAPUS. Bila masih disebut di bawah, itu catatan riwayat: jangan dicari atau dibuat ulang. Alat sekarang: `pasang_kosakata.py`, `gram_blok.py`, `gram_pecah.py`, `split_umum.py`, `gsb_next.py` + `gsb_build.py`, `gcl_build.py`, `vclue_cari.js` + `vclue_tambah.py`, rilis lewat `rakit.py`.

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> Bahasa baru (fr es ko ru tr tl pt ar): JANGAN memakai alur di file ini. Lihat `bahasa-sekali-jalan.md` §2–§4.

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

> **ATURAN PROMPT:** jika pekerjaan belum selesai, PERBARUI file prompt ini (progres + sisa). JANGAN membuat file prompt baru. Jika tuntas, hapus file ini.

Lampirkan zip Vortaro terbaru, ekstrak, `node tests/jalankan.js` (harus SEMUA LULUS). Pemilik memakai Claude berbayar: batch boleh besar; subagen hanya bila perlu; tetap tutup tiap batch dengan file yang bisa diunduh. Nomor versi di bawah adalah catatan riwayat.

## TUGAS AKTIF 8.6.17 — KALIMAT BAWAAN (GSB) UNTUK SEMUA KARTU GRAMMAR

> Fitur 7.108.0 (sudah selesai, jangan dikerjakan ulang): rotasi kalimat bawaan di kartu grammar rumpang (gram.js: gsrPick/gsrInfo/gsrReset, state S.o.gsr, tes tests/test_gsr.js) dan proyeksi beban 60/90 hari di Statistik (app.js: fcForecast(90), tombol 7/14/30/60/90).
> Fitur 8.6.0 (sudah selesai, jangan dikerjakan ulang; LANJUTAN = kelompok kata Jepang sisa N3 (N5–N4 SELESAI di 8.6.18), lalu N2 dan bahasa lain): CLUE KOSAKATA untuk kata ber-arti-Indonesia-sama (satu konsep >1 kata, atau gloss identik antar konsep). Clue tulis tangan di tools/vclue_<bhs>.json (kunci «Arti Indonesia|kata», gaya «nuansa: contoh»), aturan otomatis (kanji↔kana, ejaan serapan, X/Xつ) di tools/vclue_build.js → `node tools/vclue_build.js ja` menulis docs/js/vclue.js (jangan diedit langsung); app.js memasangnya ke e[4] hanya bila kosong. Tes: test_vclue.js.
> Fitur 8.5.0–8.5.1 (sudah selesai, jangan dikerjakan ulang): KARTU MIRIP grammar Jepang. app.js: jbSim (JB manual + JBX hasil pencarian), jbLearning (SRS t/i, kalau tidak chip st==1), jbBack hanya menampilkan yang SEDANG dipelajari + «Kartu mirip lainnya» terlipat + clue 💡 (JBC). Data docs/js/ja-beda2.js DIBUAT OTOMATIS oleh `node tools/jb_cari.js` (clue tulis tangan di tools/jb_clue.json, kunci pendek «N3|として||N3|について»); jangan edit ja-beda2.js langsung. Tes: tests/semua_tes.txt → test_jabeda2.js.
> Fitur 8.0.0 (sudah selesai, jangan dikerjakan ulang): TEKS TERPADU. Reading + Listening digabung jadi «Teks» (docs/js/teks.js: indeks kata vtIndex, anotasi vtAnn, HTML garis bawah vtHtml, popup #vtp; pustaka.js: libKind r/d, tab Teks/Dialog/Kalimat, pemutar memakai vtHtml; ai-class.js: satu tab Teks). Kata kerja terpisah de/nl/en dikenali (tes tests/test_teks.js, browser tests/browser_teks.js, dev tools/teks_dev/). Item lama tanpa k / k=='l' otomatis menjadi Teks.
> Fitur 7.109.0 (sudah selesai, jangan dikerjakan ulang): kosakata N3 dari CSV digabung ke database (tools/gsk_apply.py; 1.369 entri ja N3 baru, 1.138 konsep baru, tanpa duplikasi teks Jepang) + KALIMAT BAWAAN KOSAKATA (GSK, docs/js/gsk-ja-N3.js, 1.168 kartu, 11.703 kalimat tanpa terjemahan/sorotan tersimpan; diperlakukan seperti GSB di gram.js: gskRows/gskFull, blok «📘 Contoh kalimat», rumpang kosakata via gzvCands + rotasi gsrPick). Tes: tests/test_gsk.js, tests/test_gsk_cloze.js.
Konteks: proyek PWA Vortaro (folder vortaro/, kode di docs/js, tes di tests/). Lampirkan vortaro-pwa-<versi terbaru>.zip, ekstrak, jalankan `node tests/jalankan.js` (semua tes ada di tests/semua_tes.txt; hanya yang GAGAL ditampilkan) (tidak boleh ada kata GAGAL). Pemilik memakai Claude berbayar: batch boleh besar; subagen hanya bila perlu; tetap tutup tiap batch dengan file yang bisa diunduh. **ATURAN FILE (permintaan pengguna, berlaku seterusnya): file hasil kerja SELALU harus bisa kuunduh kapan pun** — setelah setiap batch (dan bila token hampir habis, walau batch belum selesai) kirim zip + file prompt yang diperbarui sebagai file unduhan; jangan hanya menyebut path. Tujuannya: bila token habis, aku bisa membuka sesi chat baru, melampirkan zip + file prompt itu, dan pekerjaan lanjut terus tanpa kehilangan progres.

Tujuan: tiap kartu grammar punya 15 kalimat bawaan dengan sorotan konsisten (asing + Indonesia). Kartu dengan 15 kalimat bawaan tidak mengambil contoh dari Pustaka lagi (sudah diimplementasikan di gram.js: GSB, GSBN, gsbRows, gsbFull, gmCollect). Mesin, generator, tes SUDAH SELESAI; sisanya hanya MENULIS ISI.
URUTAN (keputusan pengguna): HSK 1–2 → Jerman A1–B1 → Jepang N5–N3 → Belanda A1–A2 → Esperanto A1–A2 → sisanya bebas. Kartu grammar PENGUCAPAN (nada, pinyin, huruf, lafal) dilewati, tidak dibuatkan kalimat.

### Progres (otomatis dari tools/gsb_release.py)
- de_A1: kartu #0–#101 selesai (102 kartu, 1530 kalimat, 102 penuh 15). Lanjut dari #102.
- de_A2: kartu #0–#92 selesai (93 kartu, 1395 kalimat, 93 penuh 15). Lanjut dari #93.
- de_B1: kartu #0–#133 selesai (134 kartu, 2010 kalimat, 134 penuh 15). Lanjut dari #134.
- de_B2: kartu #0–#29 selesai (30 kartu, 450 kalimat, 30 penuh 15). Lanjut dari #30.
- de_C1: kartu #0–#26 selesai (27 kartu, 383 kalimat, 18 penuh 15). Lanjut dari #27.
- en_A1: kartu #0–#120 selesai (121 kartu, 1815 kalimat, 121 penuh 15). Lanjut dari #121.
- en_A2: kartu #0–#264 selesai (149 kartu, 2185 kalimat, 144 penuh 15). Lanjut dari #265.
- en_B1: kartu #0–#439 selesai (314 kartu, 4706 kalimat, 310 penuh 15). Lanjut dari #440.
- en_B2: kartu #0–#161 selesai (18 kartu, 90 kalimat, 0 penuh 15). Lanjut dari #162.
- eo_A1: kartu #0–#47 selesai (42 kartu, 517 kalimat, 2 penuh 15). Lanjut dari #48.
- eo_A2: kartu #0–#70 selesai (71 kartu, 887 kalimat, 5 penuh 15). Lanjut dari #71.
- eo_B1: kartu #0–#68 selesai (69 kartu, 1010 kalimat, 52 penuh 15). Lanjut dari #69.
- eo_B2: kartu #0–#47 selesai (48 kartu, 623 kalimat, 0 penuh 15). Lanjut dari #48.
- eo_C1: kartu #0–#32 selesai (33 kartu, 404 kalimat, 0 penuh 15). Lanjut dari #33.
- eo_C2: kartu #0–#41 selesai (42 kartu, 596 kalimat, 30 penuh 15). Lanjut dari #42.
- ja_N2: kartu #0–#196 selesai (197 kartu, 2906 kalimat, 153 penuh 15). Lanjut dari #197.
- ja_N3: kartu #0–#225 selesai (226 kartu, 3380 kalimat, 216 penuh 15). Lanjut dari #226.
- ja_N4: kartu #0–#161 selesai (162 kartu, 2401 kalimat, 139 penuh 15). Lanjut dari #162.
- ja_N5: kartu #0–#98 selesai (99 kartu, 1485 kalimat, 99 penuh 15). Lanjut dari #99.
- nl_A1: kartu #0–#97 selesai (76 kartu, 1138 kalimat, 75 penuh 15). Lanjut dari #98.
- nl_A2: kartu #0–#122 selesai (123 kartu, 1687 kalimat, 48 penuh 15). Lanjut dari #123.
- nl_B1: kartu #0–#87 selesai (88 kartu, 1319 kalimat, 87 penuh 15). Lanjut dari #88.
- nl_B2: kartu #0–#99 selesai (100 kartu, 1473 kalimat, 92 penuh 15). Lanjut dari #100.
- nl_C1: kartu #0–#111 selesai (108 kartu, 1620 kalimat, 108 penuh 15). Lanjut dari #112.
- nl_C2: kartu #0–#88 selesai (87 kartu, 1295 kalimat, 82 penuh 15). Lanjut dari #89.
- zh_HSK1: kartu #0–#137 selesai (138 kartu, 1753 kalimat, 47 penuh 15). Lanjut dari #138.
- zh_HSK2: kartu #0–#210 selesai (211 kartu, 2555 kalimat, 0 penuh 15). Lanjut dari #211.
- zh_HSK3: kartu #0–#139 selesai (140 kartu, 2076 kalimat, 124 penuh 15). Lanjut dari #140.
- zh_HSK4: kartu #0–#110 selesai (111 kartu, 1394 kalimat, 31 penuh 15). Lanjut dari #111.
- zh_HSK5: kartu #0–#101 selesai (102 kartu, 1474 kalimat, 89 penuh 15). Lanjut dari #102.
Kartu <15 kalimat:
- de_A1 <15: -
- de_A2 <15: -
- de_B1 <15: -
- de_B2 <15: -
- de_C1 <15: #18=13, #19=12, #20=13, #21=12, #22=13, #23=12, #24=12, #25=13, #26=13
- en_A1 <15: -
- en_A2 <15: #128=5, #254=5, #262=5, #263=5, #264=5
- en_B1 <15: #121=14, #122=14, #143=14, #160=14
- en_B2 <15: #87=5, #88=5, #89=5, #147=5, #148=5, #149=5, #150=5, #151=5, #152=5, #153=5, #154=5, #155=5, #156=5, #157=5, #158=5, #159=5, #160=5, #161=5
- eo_A1 <15: #6=14, #7=11, #8=14, #9=14, #10=12, #11=12, #12=11, #13=13, #14=13, #15=12, #16=13, #17=13, #18=13, #19=12, #20=12, #21=11, #22=12, #23=12, #24=12, #25=14, #26=13, #27=12, #28=11, #29=13, #30=8, #31=14, #32=13, #33=11, #34=13, #36=14, #38=10, #39=13, #40=12, #41=12, #42=11, #43=12, #44=11, #45=13, #46=7, #47=14
- eo_A2 <15: #0=9, #1=13, #2=11, #3=11, #4=11, #5=12, #6=9, #7=9, #8=8, #9=11, #10=12, #11=11, #12=12, #13=13, #14=13, #15=13, #16=11, #17=11, #18=11, #19=13, #20=12, #21=14, #22=11, #23=12, #24=12, #25=10, #26=10, #27=11, #28=14, #29=12, #30=11, #31=12, #32=11, #33=11, #34=12, #36=13, #37=13, #38=12, #39=13, #40=14, #41=14, #43=13, #44=14, #45=13, #46=14, #47=13, #48=14, #49=14, #50=14, #51=13, #52=13, #53=13, #54=14, #55=14, #56=14, #57=12, #58=14, #60=13, #61=13, #62=14, #63=12, #64=13, #65=14, #68=14, #69=13, #70=12
- eo_B1 <15: #0=13, #1=12, #2=13, #3=14, #4=14, #5=14, #6=14, #58=14, #59=14, #60=14, #61=14, #62=14, #63=14, #65=14, #66=13, #67=13, #68=12
- eo_B2 <15: #0=14, #1=13, #2=11, #3=14, #4=13, #5=12, #6=13, #7=13, #8=13, #9=12, #10=13, #11=13, #12=13, #13=13, #14=14, #15=12, #16=13, #17=9, #18=13, #19=13, #20=13, #21=13, #22=12, #23=13, #24=14, #25=12, #26=14, #27=13, #28=14, #29=13, #30=13, #31=14, #32=13, #33=14, #34=13, #35=14, #36=14, #37=14, #38=14, #39=13, #40=13, #41=12, #42=14, #43=13, #44=12, #45=13, #46=12, #47=13
- eo_C1 <15: #0=12, #1=14, #2=13, #3=12, #4=12, #5=13, #6=13, #7=11, #8=8, #9=13, #10=11, #11=14, #12=14, #13=14, #14=13, #15=11, #16=13, #17=13, #18=11, #19=11, #20=14, #21=13, #22=11, #23=12, #24=12, #25=12, #26=12, #27=13, #28=13, #29=11, #30=12, #31=12, #32=11
- eo_C2 <15: #0=12, #1=12, #2=12, #3=12, #4=12, #5=11, #6=12, #7=12, #18=14, #30=14, #37=12, #40=11
- ja_N2 <15: #150=14, #151=13, #152=14, #153=13, #154=14, #155=14, #156=14, #157=14, #160=14, #161=14, #162=14, #163=14, #164=13, #165=14, #166=14, #167=13, #168=13, #169=14, #170=14, #171=14, #172=14, #173=14, #174=14, #175=14, #176=14, #177=14, #178=14, #179=14, #180=14, #181=14, #182=14, #183=14, #184=14, #185=14, #186=14, #187=14, #188=14, #189=14, #191=14, #192=14, #193=14, #194=14, #195=14, #196=14
- ja_N3 <15: #37=14, #38=14, #39=14, #40=14, #41=14, #42=14, #43=14, #95=14, #141=14, #146=14
- ja_N4 <15: #29=14, #32=14, #36=13, #45=14, #81=13, #82=13, #87=13, #88=14, #89=13, #90=14, #91=14, #93=13, #100=14, #101=14, #102=14, #106=14, #117=14, #123=14, #124=14, #125=14, #129=14, #130=14, #131=14
- ja_N5 <15: -
- nl_A1 <15: #48=13
- nl_A2 <15: #40=13, #41=13, #42=14, #43=14, #44=14, #45=14, #46=12, #47=12, #48=14, #49=12, #50=13, #52=14, #53=14, #54=13, #55=14, #56=14, #57=13, #59=14, #62=14, #66=14, #67=14, #68=14, #70=14, #71=14, #72=14, #73=13, #74=13, #75=12, #76=12, #77=14, #78=13, #79=13, #80=13, #81=13, #82=13, #83=13, #84=13, #85=14, #86=13, #87=14, #88=13, #89=13, #90=13, #91=11, #92=10, #93=11, #94=10, #95=9, #96=9, #97=11, #98=12, #99=13, #100=13, #101=12, #102=13, #103=13, #104=13, #105=13, #106=14, #107=13, #108=14, #109=13, #110=12, #111=13, #112=14, #113=13, #114=13, #115=12, #116=12, #117=12, #118=13, #119=13, #120=13, #121=14, #122=12
- nl_B1 <15: #82=14
- nl_B2 <15: #64=12, #65=12, #67=11, #76=12, #84=13, #85=11, #86=12, #87=10
- nl_C1 <15: -
- nl_C2 <15: #75=11, #78=14, #86=14, #87=13, #88=13
- zh_HSK1 <15: #45=14, #46=14, #47=14, #48=14, #49=12, #50=14, #51=5, #52=13, #54=12, #55=14, #56=4, #57=5, #58=12, #59=12, #60=12, #61=13, #62=12, #63=4, #64=13, #66=13, #67=14, #68=12, #69=12, #70=4, #71=12, #72=12, #73=12, #74=12, #75=12, #76=12, #77=12, #78=13, #79=14, #80=12, #81=13, #82=12, #83=14, #84=13, #85=14, #86=12, #87=13, #88=13, #89=12, #90=4, #91=5, #92=5, #93=4, #94=12, #95=12, #96=12, #97=4, #98=13, #99=13, #100=13, #101=13, #102=5, #103=12, #104=4, #105=12, #106=12, #107=13, #108=13, #109=13, #110=13, #111=13, #112=12, #113=11, #114=11, #115=12, #116=13, #117=13, #118=12, #119=12, #120=12, #121=12, #122=13, #123=12, #124=13, #125=12, #126=12, #127=12, #128=12, #129=14, #130=13, #131=14, #132=12, #133=13, #134=13, #135=13, #136=11, #137=12
- zh_HSK2 <15: #0=12, #1=12, #2=11, #3=12, #4=11, #5=12, #6=6, #7=11, #8=12, #9=12, #10=12, #11=11, #12=14, #13=13, #14=13, #15=14, #16=14, #17=13, #18=13, #19=13, #20=14, #21=14, #22=14, #23=14, #24=14, #25=14, #26=14, #27=14, #28=14, #29=14, #30=14, #31=14, #32=13, #33=13, #34=14, #35=14, #36=14, #37=14, #38=14, #39=14, #40=14, #41=13, #42=14, #43=14, #44=13, #45=14, #46=13, #47=14, #48=14, #49=13, #50=14, #51=14, #52=14, #53=13, #54=13, #55=14, #56=14, #57=14, #58=14, #59=14, #60=14, #61=14, #62=13, #63=13, #64=13, #65=5, #66=12, #67=11, #68=5, #69=5, #70=5, #71=13, #72=13, #73=13, #74=12, #75=13, #76=13, #77=11, #78=12, #79=13, #80=13, #81=14, #82=13, #83=13, #84=13, #85=11, #86=13, #87=13, #88=12, #89=13, #90=12, #91=11, #92=12, #93=13, #94=5, #95=13, #96=12, #97=13, #98=13, #99=12, #100=12, #101=12, #102=13, #103=13, #104=12, #105=13, #106=13, #107=13, #108=13, #109=13, #110=13, #111=13, #112=12, #113=12, #114=12, #115=11, #116=5, #117=12, #118=12, #119=12, #120=12, #121=12, #122=12, #123=12, #124=12, #125=12, #126=12, #127=12, #128=12, #129=12, #130=12, #131=11, #132=5, #133=12, #134=11, #135=12, #136=11, #137=11, #138=5, #139=11, #140=12, #141=11, #142=11, #143=12, #144=12, #145=12, #146=11, #147=12, #148=11, #149=12, #150=12, #151=11, #152=12, #153=12, #154=12, #155=11, #156=12, #157=12, #158=12, #159=12, #160=12, #161=12, #162=12, #163=12, #164=12, #165=12, #166=11, #167=11, #168=12, #169=11, #170=11, #171=11, #172=11, #173=11, #174=12, #175=12, #176=12, #177=12, #178=12, #179=12, #180=11, #181=11, #182=12, #183=12, #184=12, #185=12, #186=11, #187=12, #188=12, #189=12, #190=11, #191=12, #192=12, #193=12, #194=12, #195=12, #196=12, #197=12, #198=12, #199=11, #200=12, #201=12, #202=12, #203=12, #204=12, #205=12, #206=12, #207=12, #208=12, #209=11, #210=12
- zh_HSK3 <15: #58=14, #95=12, #96=12, #99=14, #100=13, #102=14, #103=13, #105=14, #108=14, #109=13, #111=13, #112=14, #114=14, #116=14, #121=14, #124=14
- zh_HSK4 <15: #0=2, #1=5, #2=8, #3=7, #4=7, #5=7, #6=7, #7=5, #8=7, #9=7, #10=6, #11=8, #12=6, #13=5, #14=4, #15=3, #16=3, #17=14, #18=1, #19=14, #20=13, #22=14, #23=13, #25=14, #26=14, #27=14, #29=13, #30=13, #31=14, #32=14, #33=14, #34=14, #35=14, #37=14, #38=14, #43=12, #44=12, #45=14, #47=14, #48=14, #49=13, #50=14, #51=12, #52=14, #53=14, #54=13, #55=14, #56=13, #57=14, #58=14, #59=13, #60=14, #61=12, #62=13, #63=13, #64=13, #65=14, #66=14, #67=12, #68=5, #69=13, #70=12, #71=14, #72=14, #74=13, #75=14, #76=14, #77=14, #78=14, #79=14, #80=14, #81=14, #82=14, #85=14, #87=13, #88=13, #89=13, #104=14, #105=14, #109=14
- zh_HSK5 <15: #34=14, #90=12, #91=5, #92=12, #93=11, #94=11, #95=12, #96=12, #97=12, #98=11, #99=11, #100=5, #101=11
Untuk Jerman/Jepang/dst: lihat isi kartu lewat `V.D.G.filter(g=>g[1]==L&&g[2]==lv)` (g[4] judul, g[5] penjelasan, g[7] contoh, g[10] tabel); `tools/gsb_next.py <bhs> "<level>"` juga bekerja untuk semua bahasa.

### ALUR HEMAT TOKEN (tulis langsung, tanpa agen/subagen)
1. `python3 tools/gsb_next.py zh "HSK 1" 10` → daftar ringkas 10 kartu berikutnya (otomatis mulai dari kartu belum selesai). Jangan membaca ulang berkas sumber/zip/CHANGELOG.
2. Tulis SEMUA kalimat batch ke satu berkas baru di /tmp (format di kepala `tools/gsb_build.py`), periksa dengan `python3 tools/gsb_build.py <bhs> "<LEVEL>" berkas.txt`, lalu ulangi dengan `--pasang`. Kolom 6 (sorotan kalimat asing) wajib.
3. `python3 tools/gsb_build.py zh | grep -E "!|gsb-"` → perbaiki hanya baris galat (pesan «kalimat ganda = baris N» menunjuk sumber duplikat). Perbaiki banyak baris sekaligus dengan satu skrip python (ganti per nomor baris).
4. zh: `python3 tools/gsb_lvl.py zh_HSK1.txt <baris_awal_batch>` → hanya kata di luar level; ganti bila tidak wajar.
5. Tutup batch dengan SATU perintah: `python3 tools/rakit.py "<ringkasan batch>"`, lalu kirim ZIP dan HTML dari /home/claude/out.
6. Targetkan 10–12 kartu per batch bila token cukup; jangan membuat TaskCreate banyak, jangan narasi panjang, jangan memeriksa browser kecuali diminta.

### Pelajaran
- Kalimat ≥5 aksara agar lolos soal rumpang; kunci hanya SATU kali di kalimat (pola berulang seperti 有的…有的 → kunci rentang «有的X，有的»; hindari 我家/这家 bila kunci 家; 现在 mengandung 在).
- Jangan mengisi kalimat janggal demi 15; 6–14 natural lebih baik (catat otomatis oleh gsb_release).
- Kalimat tidak boleh sama persis dengan kalimat lain dalam satu berkas (galat «kalimat ganda»); kalimat sederhana (书在桌子上, 这是我的杯子, 我爸爸是医生, 你叫什么名字) sudah terpakai: variasikan subjek/kosakata.
- Kata di luar level kartu jangan dipakai (gsb_lvl.py membantu); kosakata kartu itu sendiri (别的, 半, 百, 页, 楼, 房子, 面包) boleh. Catatan: 饭馆 tercatat HSK2 di kamus aplikasi (dipakai di #45–#70; untuk HSK 1 baru, lebih baik 商店/饭店 sesuai contoh kartu).
- Kata baru tanpa pinyin → PIN_EXTRA (tools/gcl_build.py); nama diri → override {Pinyin}.
- Kartu tata bahasa umum (subjek/predikat/objek) → kunci = kata inti (kata kerja/sifat) agar tetap satu jawaban.
- tests/test_gsb.js memeriksa kunci sebagai SUBSTRING (bukan batas kata): kunci pendek seperti «bei»(Arbeit), «in»(einer, Minuten, Kind) gagal bila muncul di dalam kata lain → perpanjang kunci («bei der», «in einer») atau hindari kata itu. Audit: de_A2 punya 93 kartu (preposisi #58–#92 sisa 23 kartu mulai #70).
- Urutan prioritas: HSK1–2, de A1–B1, ja N5–N3, nl A1–A2, eo A1–B2 TUNTAS; eo C1 selesai (31 kartu, #0–#30); nl C1 TUNTAS (#0–#111, 108 kartu; #96–#99 «Reformasi ejaan 1947/1954/1995/2005» sengaja dilewati: sejarah ejaan, tanpa pola kalimat). Berikutnya: eo C2, zh HSK3+, ja N2+, de B2+, en. Tulis kunci di tengah kalimat (bukan kapital awal) agar tes substring case-sensitive lolos.
- Kunci pendek untuk eo (se, iam, ial, iel, iom, ja, mem, ajn): substring bisa tersangkut di kata lain (tiam/ĉiam/neniam ⊃ iam; kial/tial/nenial ⊃ ial; kiel/tiel/ĉielo ⊃ iel; neniom/kiom ⊃ iom; jaro/trajno ⊃ ja/ajn; -ajn akusatif jamak ⊃ ajn). Hindari kata itu di kalimat sama, atau pakai kunci 2 kata («se vi», «se la suno»). Kalimat ganda antar kartu juga dicek (galat «kalimat ganda»).
- Kalimat WAJIB berakhir tanda baca (. ! ? ) walau berupa salam/penutup surat («… Groetjes, Sari.»): tes 'akhir' di tests/test_gsb.js gagal bila tidak.
- en (Inggris): en_A1 TUNTAS (121 kartu, #0–#120 termasuk 56 kartu pecahan 7.124.10); berikutnya en_A2 kartu baru (baseline 153 -> 262; lanjut dari #145), lalu en_B1, B2, C1, C2. Kartu pecahan en memakai kunci multi-kata (mis. «loves you», «under the table», «too heavy») agar substring tidak tersangkut (her⊂here/where, us⊂bus, now⊂know, red⊂tired). Kunci = satu kata/frasa persis di kalimat (mis. «is not», «Let's», «years old»); kalimat en A1 hanya A1; hindari kunci berulang («the», «a», «is») dalam kalimat yang sama (cek kalimat ganda antar kartu: «The dog is big», «The soup is hot»). Sorotan «-» bila verba be/it dummy tak punya padanan Indonesia.

- ja N2 dimulai (ja_N2.txt): #0–#39 selesai (あげく…かと思ったら); lanjut #40. Alur hemat: tulis 4 kolom (tanpa romaji) ke berkas mentah, lalu `python3 -I tools/gsb_rom.py mentah.txt` (cutlet) menambah romaji otomatis, tambahkan ke tools/gsb_src/ja_N2.txt. Kunci ja = bentuk persis di kalimat (mis. だけのことはあって, どころではなかった, 悲しげ); hindari 上 ganda untuk kartu «N+上». Setelah ja N2: de B2, en B1+.
- Status 7.124.16: zh HSK4 dimulai (zh_HSK4.txt): #0–#44 selesai (kata satuan, kata keterangan, preposisi, konjungsi, 似的, 啊, 四字格); lanjut #45. Perintah: `python3 tools/gsb_next.py zh "HSK 4" 15`; cek level `python3 tools/gsb_lvl.py zh_HSK4.txt <baris_awal>` (kata «HSK?» = kata dasar yang tak tercatat, boleh). Jangan memakai «？» di tengah kalimat. Urutan berikutnya (non-Inggris dulu, Inggris DIKERJAKAN BELAKANGAN atas permintaan pengguna): zh HSK4 #45+ → zh HSK5 → ja N1 → nl C2 → baru en A2/B1/B2/C1/C2. Tes tests/test_tagreport.js kadang acak-gagal («sisanya belum masuk: 72»); jalankan ulang bila hanya itu yang gagal.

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
| Kata ganti, kata tanya, Ja/Nein, angka | kata itu | (tidak ada) |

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

Catatan: prompt lama (Grammar Cloze, Kelas AI, dsb.) diarsipkan UTUH di arsip/ARSIP_PROMPT_LANJUTAN.md (bagian «berkas asal: arsip/PROMPT_LANJUTAN_7.105.2_ARSIP.md») — jangan diedit/diperbarui; tidak perlu dibaca untuk tugas ini.
