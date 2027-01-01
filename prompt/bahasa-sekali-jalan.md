# Aturan SEKALI JALAN (wajib dibaca semua tugas ko / tl / ru / tr / pt / ar)

> **Lokasi isi (9.30.0):** semua isi ada di `docs/database`; arti tiap kolom dan cara mengedit di `docs/database/BACA-SAYA.md`. Sumber lama di `tools/` (`data_src`, `gsb_src`, `gcl_src`, `*_kosakata.txt`, `grammar.txt`, `kalimat_*.txt`, `vclue_<kode>.json`) dan alat yang membacanya (`gsb_release.py`, `split_ja.py`, `split_pv.py`, `vclue_build.js`, `kalimat_rangka.py`, `a1_bangun.py`, `dedup_*.py`, dan sejenisnya) SUDAH DIHAPUS. Bila masih disebut di bawah, itu catatan riwayat: jangan dicari atau dibuat ulang. Alat sekarang: `pasang_kosakata.py`, `gram_blok.py`, `gram_pecah.py`, `split_umum.py`, `gsb_next.py` + `gsb_build.py`, `gcl_build.py`, `vclue_cari.js` + `vclue_tambah.py`, rilis lewat `rakit.py`.

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

Rujukan, bukan tugas. Tujuan: tidak ada isi yang harus disisir ulang. Lebih ketat daripada file lain bila bertentangan.

## 1. Satu KATA selesai bila semua ini ada
kata · bacaan/tekanan (bila bahasanya perlu) · bentuk (tabel DX*) · contoh · arti Indonesia contoh dalam kurung · romanisasi contoh (ko, ru) · level yang sudah DIUJI ke sumber (`kosakata-level.md` §3–4) · **clue** bila rawan tertukar (`docs/database/clue_kosakata.json`, lewat vclue_tambah.py) · arti dan konsep tanpa duplikat.
Tidak ada tahap «clue belakangan» atau «arti contoh belakangan».

## 2. Satu KARTU grammar selesai bila semua ini ada
0. **Satu kartu = satu makna dan satu konteks**; bila ada makna lain, buat kartu lain (tanda dan cara: `pecah-makna-grammar.md`). Penjelasan dan kalimat ditulis sendiri, tidak disalin dari situs lain.
1. Kartu di `docs/database/grammar/<kode>.json` (lewat `gram_blok.py`): penjelasan, pola, catatan, tabel, TX, 3 contoh.
2. 15 kalimat dua warna + 3 contoh kartu dua warna (§3), ditulis dan ditandai SEKALIGUS.
3. Lolos `rakit.py` (otomatis: jumlah, warna berpasangan, bisa jadi soal rumpang, sisi depan dan belakang di browser).
Tahap berikutnya, dikerjakan terpisah: soal GCL (minimal 2 per kartu), pasangan rawan tertukar, tinjauan penutur.

## 3. Menulis kalimat dua warna: alur sekali jalan
Untuk ko ru tr tl pt ar dan bahasa baru lain. (fr/es juga.)

**Level yang kartunya BELUM ada (cara tercepat, dipakai untuk A2):**
a0. Saat mencatat daftar, tulis satu baris per MAKNA, bukan per bentuk («에 ke», «에 pada» = dua baris = dua kartu × 15 kalimat).
a. Catat dulu NAMA SEMUA pola grammar level itu dari sumber ujiannya, tanpa penjelasan dan contoh sumbernya (`hak-cipta.md`), di satu daftar (contoh: `DAFTAR-GRAMMAR-A2.md`); buang yang sudah ada di level bawah; yang tidak ada di sumber jangan dibuat.
b. Tulis satu berkas blok (format di kepala `tools/gram_blok.py`): kepala kartu `=…`, 3 contoh `*`, 15 kalimat.
c. `python3 tools/gram_blok.py <kode> "<LEVEL>" berkas.txt` sampai 0 masalah, lalu tambah `--pasang`.
d. Kalimat minimal 5–6 kata (fr/es: 4 kata) dan jawaban paling banyak separuh kalimat, supaya bisa jadi soal rumpang.
d2. Pelajaran Spanyol B1 (9.34.0): yang paling sering ditolak pemeriksa = jawaban 3 kata di kalimat 5 kata (es necesario que …). Tulis minimal 7 kata bila jawabannya 3 kata.
d3. Kartu PERTAMA di level baru keluar tanpa kartu mirip: isi kolom `mirip`-nya dengan kartu kedua, dan perbarui jumlah kartu di `test_<kode>`.
e. Lihat pengecoh game: kata yang sama-sama benar masuk `setara` di `G4ATUR` (docs/js/games4.js).
IPA Prancis: `pip download espeakng-loader`, buka di folder sementara (bukan di proyek), lalu rapikan suku kata dan liaison; periksa dengan mata.

**Level yang kartunya sudah ada tetapi belum punya kalimat:**
1. `python3 tools/cek_kalimat_baru.py --status` → pilih level terendah yang BELUM.
2. Tulis berkas blok `tools/gram_blok.py` dengan kepala `#judul kartu yang sudah ada`, 3 contoh `*`, dan 15 kalimat; periksa, lalu `--pasang`. ID kartu tetap.
3. `python3 tools/lihat_kartu.py <html> "ko:TOPIK 2:3" ...` → gambar sisi depan + belakang, mode gelap + terang. Lihat minimal 1 kartu akhiran dan 1 kartu kata utuh per bahasa.
Nomor `#n`, romanisasi, kunci, dan 6 kolom dibuat otomatis: jangan ditulis tangan.

### Bentuk tulisan
`Eu [trabalh]{o} no banco.|Saya [bekerja] di bank.`
- `{terang}` = pola topik kartu, sekaligus jawaban yang dikosongkan. `[gelap]` = kata yang ditempeli pola.
- **Berpasangan:** ada `[gelap]` di arti berarti harus ada `[gelap]` pasangannya di kalimat asing. Ini yang terlihat sebelum kartu dibuka.
- Pola tanpa padanan Indonesia (artikel, akhiran orang, 이/가): di arti cukup `[gelap]`.
- Akhiran dan sisipan dipisah di dalam kata: `[fal]{o}`, `[K]{um}[ain]`, `[먹]{어요}`, `[yap]{ıyorum}`. Penanda negatif ikut pola: `[anla]{mıyorum}` → `{tidak} [memahami]`.
- Bentuk lebur yang tak bisa dipisah jujur (갔어요, 와서, fui): seluruh kata `{terang}`, dan artinya juga `{terang}` (`{pergi}`), bukan `[gelap]`.
- **Arab: tandai kata utuh saja.** Potongan di dalam kata memutus sambungan huruf.
- Arti: tandai kata utuh; klitik boleh dipisah (`[tas]{mu}`).
- Maksimal 3 bagian `{}` per kalimat, dan jawabannya paling banyak separuh kalimat. Kalimat sangat pendek dipanjangkan sejak awal.
- Tidak boleh ada kalimat yang sama di dua kartu dalam satu level. Kalimat umum («Anak-anak bermain di taman», «Saya minum kopi») cepat terpakai: ganti subjek dan bendanya.
- Kosakata tidak melebihi level kartu. Natural lebih penting daripada ragam.

### Jebakan bahasa yang sudah ditemukan
- ko: perhatikan lebur vokal (마시+어요 → 마셔요). ru: genitif sesudah angka, animate akusatif. tr: harmoni vokal, vokal hilang (resim → resme), `İ` besar. tl: din sesudah konsonan, rin sesudah vokal/w/y; `nag-` + vokal pakai tanda hubung (nag-usap). ar: `هل` tidak dipakai bersama `سـ`; angka 3–10 berlawanan gender; kalimat ditutup `؟` `.`.
- fr: ada perbedaan kunci dan warna, mis. kunci `n’ouvre pas`, warna `n … pas // ouvre`.

## 4. Sudah diputuskan, jangan dibuat ulang
- Kunci boleh potongan di dalam kata untuk semua bahasa di `LEKAT` (`docs/js/gram.js`). Itu satu-satunya daftar; `gsb_build.py` dan tes membacanya dari sana.
- Bahasa baru BERIKUTNYA: tambah kodenya ke `LEKAT` (gram.js) dan `GZ` (app.js). `cek_kalimat_baru.py` mengingatkan bila lupa.
- Warna: `--hl1` (terang) dan `--hl2` (gelap) di `docs/css/app.css`, berbeda untuk mode gelap dan terang. Jangan menulis persen warna di tempat lain.
- Sisi depan kartu diwarnai `gzpFq`, sisi belakang `gzpFo`, contoh kartu `ghlT` (data `GHL`).
- Teks Arab: `unicode-bidi:plaintext` pada baris kalimat, supaya kotak kosong dan titik di sisi yang benar.

## 5. Bentuk kata: TERATUR = skrip, TAK TERATUR = manual
**Tabel verba SUDAH jadi di `docs/js/konjug.js` (dibangkitkan saat tampil). Jangan buat skrip atau tabel baru.**

| Bahasa | Sudah tampil | Sumber |
|---|---|---|
| de | Präsens, Präteritum, Perfekt, Imperativ; Konj. II untuk sein/haben/werden/modal | tiga bentuk pokok di `DX.v` |
| nl | presens, verleden, voltooid | `DXN.v` |
| es | presente, pretérito, participio, imperatif tú/usted | `DXS.v` (imperatif jangan ditulis di data) |
| fr | présent, passé composé, futur (sesuai isi data) | `DXF.v` |
| ru | per orang, lampau, perintah, aspek | `DXR.v` |
| tl | selesai, sedang, akan | `DXL.v` |
| tr | -iyor, -di, -ecek | infinitif kartu |
| ja | biasa/sopan, negatif, lampau, て | kata kartu |
| ko | 해요/합니다: kini, lampau, akan, negatif, perintah | kata kartu |
| pt | presente, pretérito, gerúndio, particípio, imperatif, futuro | aturan + `KJ_PT` di konjug.js; daftar verba di `ptar_bentuk.py` |
| ar | lampau, kini, perintah (13 kata ganti), akan, larangan | `tools/ar_src/verba.txt` |

Kata baru otomatis mendapat tabel. Bila hasilnya salah, tambahkan pengecualian di `konjug.js` atau perbaiki bentuk pokoknya, jangan membuat tabel tandingan.

Sudah diputuskan TIDAK dikerjakan kecuali diminta: bentuk verba Jepang tambahan (ou, potensial, pasif, kausatif, dll.), imperatif nl/fr, aorist tr.

Jangan menulis tangan bentuk yang bisa diturunkan dengan aturan pasti. Tulis manual HANYA yang tak bisa ditebak, simpan sebagai daftar pengecualian di samping skripnya, lalu skrip yang menggabungkan.

Nomina dan adjektiva: ru semua bentuk manual (A1 selesai); tr hanya yang tak teratur; ko dan tl tidak perlu.

Portugis: jamak dan feminin dibuat aturan (`ptar_bentuk.py`), pengecualian di daftar skrip itu. Arab: gender, dual, jamak taksir di `tools/ar_src/nomina.txt`; feminin/jamak adjektiva di `adjektiva.txt`. Belum ada: maṣdar, wazan, akar, pasif, manṣub/majzum selain larangan.

Jamak (lainnya): ru perlu kolom jamak. ko dan tl tidak (들, mga). tr cukup menandai pengecualian.

Kata satuan (zh 量词, ja 助数詞, ko): daftar manual di `docs/js/satuan.js`. SUDAH: Mandarin HSK 1 sampai 7-9, Jepang N5–N2, Korea TOPIK 1 (hanya yang lazim dihitung); yang kosong memang sengaja. Kata atau level baru cukup menambah nama nomina ke daftar itu; jangan memaksakan 个 / つ.

## 6. Cegah kerja dua kali
1. Sebelum menulis apa pun, baca bagian Progres prompt yang dikerjakan dan cari di `docs/database/*/<kode>.json`. Yang sudah ada JANGAN ditulis ulang.
2. Kata baru hanya menambah baris; skrip, tabel, dan pemeriksa yang ada dipakai ulang, bukan dibuat baru.
3. Skrip pemeriksa yang berguna disimpan di `tools/`, bukan di /tmp.
4. Selesai satu batch: perbarui Progres (ganti baris lama, jangan hanya menambah di bawahnya).

