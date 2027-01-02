# Peta infrastruktur bahasa

Isi ditulis sendiri, referensi hanya untuk memeriksa: `hak-cipta.md`.
Rujukan kode untuk bahasa yang sudah ada dan bahasa ke-15 nanti. Bukan tugas. Cari nama simbolnya dengan grep, jangan mengandalkan nomor baris.

14 bahasa sudah terdaftar di SEMUA tempat di bawah, kecuali yang ditulis di «Belum». Jangan mendaftarkan ulang.

## 1. Bentuk data
- Isi diedit di `docs/database` (kolom: `docs/database/BACA-SAYA.md`). `docs/js/data-rakit.js` menyusunnya saat aplikasi dibuka.
- `D.L` = [kode, nama, warna, 0, level kosakata]; `D.GL` sama untuk grammar, selalu diawali `A0`.
- `D.C` = [konsep, jenis, arti Indonesia, {kode: [[kata, bacaan, "contoh (arti)", level, clue, bacaan contoh]]}]. Kunci jadwal = `konsep@kode[~urut]`.
- `D.G` = [id, kode, level, bagian, judul, fungsi, pola, contoh[], catatan[], kasus khusus[], tabel[[a,b]], judul fungsi, judul catatan]. Indeks di sini bergeser satu dari kolom JSON.
- `GSB[id]` = 15 kalimat, `GPOV[id]` = catatan sudut pandang Indonesia, `PGD` = «Useful for polyglot», `GSK` = kalimat kosakata Jepang. Ketiganya dimuat belakangan oleh `docs/js/gsb-load.js`; kode yang memakainya harus tahan bila belum ada.
- `TX` = tag, tetangga, pasangan tertukar, prasyarat (dari `grammar_*.json`).
- Bentuk kata: `DX` de, `DXN` nl, `DXE` en, `DXF` fr, `DXS` es, `DXR` ru, `DXL` tl, `DXP` pt, `DXA` ar.

## 2. Tempat kode bahasa
| Tempat | Simbol |
|---|---|
| `docs/database/bahasa.json` | satu baris; pemuat, sw.js, dan pilihan bahasa mengikuti |
| app.js | `GZ` (rumpang), `TL` (suara), `TXLG`, bentuk `fmx`, editor kartu |
| gram.js | `LEKAT` (pola boleh menempel pada kata), `gmBuild`, `gmWordMap` |
| pustaka.js | `LIBL`, `LIBHN`, `LIBSW`, `libDetectL`, `libForms` |
| teks.js, bentuk.js | `VTLG`, `VTFWS`, bentuk untuk garis bawah (ukur: `tools/cek_bentuk.py`) |
| speech.js | `SRL` |
| kosabaru.js, adapt.js | `XC_FW`; `AD_FW`, `AD_GP` |
| `docs/database/prompt_ai.json` | `AIP`, `AIFORM`, `AITAG`, `AD_RAG`, `AD_MINI`, `AQT`; `AIROM` hanya ja zh |
| konjug.js, satuan.js | tabel verba `kj…`, kata satuan |
| games4.js, games5.js | `G4L`, `G4ANG`, `G4ATUR` |
| sambut.js, pembuka | `DAFTAR`, `ASLI`; `tools/pembuka_buat.py` |
| `docs/database/pemula.json` | pelajaran A0 (`huruf_pelajaran`, `huruf_butir`), kata awal |
| tests | `test_bahasa_baru`, `test_grammar_baru`, `test_level_baru`, `ORD` di `test_dedup_lv` |

## 3. Belum untuk 8 bahasa baru (fr es ko ru tr tl pt ar)
- Soal Grammar Cloze dan soal rumpang dari AI (`ACZ`).
- Game menyebut nomor, jam dan tanggal, harga, shadowing (`num dt px shd scl`).
- `AD_GP`: Adaptasi belum mengenali pola grammar di atas level. Kelompok «Jangan tertukar» (`grammar_tertukar.json`).
- Romanisasi otomatis di Pustaka untuk ko ru ar. Angka, jam, dan tanggal yang diucapkan (`speech.js`).

## 4. Aturan kode
- Jangan mengubah ID kartu, awalan jadwal, kunci `S.o.*`, atau urutan baris lama. Kartu dan konsep baru hanya di akhir.
- Jangan membuat konjugator, pemeriksa, atau daftar bahasa tandingan. Modul baru didaftarkan di `SUDAH-ADA.md`.
- Regex: `\b`, `\w`, `[a-z]` tidak mengenal huruf bukan Latin. Pakai `\p{L}\p{M}` dengan flag u.
- Setiap keluaran teks dari data pengguna lewat `esc()`.

## 5. Menambah bahasa BARU, urut
1. Satu baris di `bahasa.json`, lalu berkas `kosakata/`, `bentuk/`, `grammar/`, `grammar_pov/`, `kalimat/` berkolom sama (boleh tanpa baris).
2. Daftarkan di semua tempat §2; cek dengan grep `'tr'` dan `tr:` di `docs/js` dan `tools`.
3. Kosakata lewat `tools/pasang_kosakata.py`; romanisasi dan bentuk kata: cabang di `tools/baru_build.py`.
4. Pelajaran A0 dan kartu A0 (`SUDAH-ADA.md` §A0), baru grammar A1.
5. `node tools/db.js --cek`, `python3 tools/rakit.py --cek`, lihat kartu di lebar 360.
