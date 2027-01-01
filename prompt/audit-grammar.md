# Audit sorotan (highlight) kartu grammar

> **Lokasi isi (9.30.0):** semua isi ada di `docs/database`; arti tiap kolom dan cara mengedit di `docs/database/BACA-SAYA.md`. Sumber lama di `tools/` (`data_src`, `gsb_src`, `gcl_src`, `*_kosakata.txt`, `grammar.txt`, `kalimat_*.txt`, `vclue_<kode>.json`) dan alat yang membacanya (`gsb_release.py`, `split_ja.py`, `split_pv.py`, `vclue_build.js`, `kalimat_rangka.py`, `a1_bangun.py`, `dedup_*.py`, dan sejenisnya) SUDAH DIHAPUS. Bila masih disebut di bawah, itu catatan riwayat: jangan dicari atau dibuat ulang. Alat sekarang: `pasang_kosakata.py`, `gram_blok.py`, `gram_pecah.py`, `split_umum.py`, `gsb_next.py` + `gsb_build.py`, `gcl_build.py`, `vclue_cari.js` + `vclue_tambah.py`, rilis lewat `rakit.py`.

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

> **ATURAN PROMPT:** jika pekerjaan belum selesai, PERBARUI file prompt ini (progres + sisa). JANGAN membuat file prompt baru. Jika tuntas, hapus file ini.

## Aturan kerja
Lampirkan zip terbaru, `node tests/jalankan.js` harus SEMUA LULUS. Pemilik memakai Claude berbayar: batch boleh besar; subagen hanya bila perlu; tetap tutup tiap batch dengan file yang bisa diunduh. Tiap batch naikkan versi (`tools/rakit.py`), kirim zip + perbarui progres di file ini.

## Masalah
Kalimat dan arti sudah benar, tetapi sorotan asing/Indonesia tidak tepat. Perbaiki HANYA sorotan; jangan ubah kalimat atau arti (kalau menemukan salah, laporkan).

## Data & cara tampil
- `docs/database/kalimat/<kode>.json`: kolom `sorot_arti` dan `sorot_kalimat`, satu baris per kalimat.
- `gmHLS` (gram.js) menyorot SEMUA kemunculan dan cocok sampai ke potongan di dalam kata.
- Sorotan "-" (kosong) membuat aplikasi menebak dari glosa (`gzTrH`, app.js), bisa salah sorot.

## Tahap 0 — kode (sekali)
1. Utamakan batas kata untuk bahasa berspasi, kecuali klitik Indonesia (-ku -mu -nya -lah -kah, se-) yang memang boleh.
2. Sediakan cara memilih kemunculan ke-n (mis. `tulis#2`), diuji di gsb_build.py dan penampil.
3. Sediakan penanda "tanpa padanan" yang benar-benar tidak menyorot apa pun (tidak menebak).
4. Periksa sisi asing juga memakai aturan yang sama. Tambah tes untuk tiap kasus.

## Tahap 1+ — data
`python3 tools/audit_sorot.py` memberi kandidat. Hasil awal dari 46.962 kalimat: kosong 1.246, terlalu lebar 881, ganda 283, di dalam kata 236 (tidak semuanya salah).
Urutan: ganda → di dalam kata → terlalu lebar → kosong → cek acak sisanya (5 kalimat per kartu), karena salah padanan tidak terdeteksi skrip. Maks 40 kartu per giliran.

## Kriteria sorotan benar
- Sorotan TERANG = padanan fungsi grammar di kartu itu (kata isi hanya boleh GELAP, lihat di bawah): für → "untuk" (bukan "untukmu" seluruhnya).
- Seminimal mungkin tetapi utuh; pola terpisah pakai "A … B" (tidak hanya … tetapi juga).
- Kata sama muncul dua kali → pilih yang sesuai posisi fungsi.
- Makna melebur dalam imbuhan/kata lain (bester → "terbaik") → sorot unit terkecil yang mewakili.
- Tidak ada padanan (mis. kopula) → tanpa sorotan, jangan dipaksa.
- Konsisten antar-15 kalimat dalam satu kartu.

## SOROTAN DUA TINGKAT: TERANG & GELAP (berlaku SEMUA bahasa)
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
- **Status (8.12.43): KODE SUDAH mendukung (selesai, jangan dikerjakan ulang)** (gsb_build.py, data gsb-*.js, gmHLS/gzpTr di gram.js, dua warna mark terang/gelap di mode terang & gelap, tes).

Tahap kerja (urut): 1) kode + tes; 2) isi data per batch (maks 40 kartu), mulai ja N3, lalu bahasa lain. Tanda `[diaudit]` = hanya lolos audit satu tingkat; kartu yang sudah dua tingkat diberi tambahan `[2warna]`, jangan dicek ulang.

## Juga diperiksa
Contoh di kartu grammar (D.G), soal rumpang (`game/soal_grammar.json`), dan kalimat Pustaka bertag: laporkan dulu sebelum diubah.

## Kartu yang kutemukan sendiri (dahulukan)
(tulis di sini: bahasa, judul kartu, kalimat)

## Antrean (urut; maks 40 kartu per giliran; sekalian periksa arti + romaji/IPA, jangan dua kali jalan)
1. de A1 #80–#101
2. ja N2
3. es A1, fr A1 (bahasa baru, masih satu tingkat)
4. de A2–C1, lalu nl, en, eo, zh
Pola baku per jenis kartu: `_template-kalimat-grammar.md` «SOROTAN DUA TINGKAT». Sesudah satu file tuntas: `python3 tools/cek_2warna.py --perbarui`.

## Progres
- Tahap 0 SELESAI: batas kata + klitik, `kata#n`, sorotan «-» tidak menebak; tes tests/test_sorot.js.
- Batch 1: 67 kalimat «ganda» diperbaiki (de A1, A2, B1, C1 dan en A1 sampai kartu #50). Baris de A2 fahren «naik» sengaja menyorot keduanya.
- Batch 2: 40 kalimat «ganda» (en A1 #91–B1, eo, ja). Pola berpasangan (Semakin … semakin, baik … maupun) sengaja menyorot keduanya. Tanpa #n kata persis kini diutamakan.
- Batch 3 (8.12.13): kandidat «ganda» nl dan zh selesai ditinjau (75 baris diperbaiki; pola berpasangan sengaja dibiarkan).
- Batch 4: «di dalam kata» tuntas (sisa 5 = imbuhan sah). Kartu 末に diperbaiki. +39 clue Jepang N5–N3.
- Batch 5: «terlalu lebar» ditinjau (yang lebih lebar dari kunci asing dirapikan; sisanya wajar karena mengikuti kunci). +10 clue Jepang.
- Batch 6: «kosong» selain ja_N5 ditinjau, 121 diisi (pasif de B1, eo C2, -lah nl, orang/sambil/se- nl·zh); sisanya tanpa padanan. +45 clue Jepang.
- Batch 7: nl C2 't (nya) + 60 clue Jepang.
- Batch 8: +60 clue Jepang.
- BERIKUTNYA: clue pasangan Jepang (387 belum ada; `node tools/jb_cari.js`), lalu cek acak sorotan (5 kalimat per kartu).
- Batch 9 (8.12.36): ja N5 «kosong» tuntas (45 diisi: ね→ya, よ→lho, なあ→aduh/wah/ah; sisa は・の・を・が・に dll. memang tanpa padanan). ja N5 kartu #0–#39 dibaca SEMUA kalimatnya; 15 sorotan terlalu lebar dirapikan (に→pada, で→di, が→yang).
- Batch 10 (8.12.37): ja N5 kartu #40–#79 dibaca semua kalimatnya; sorotan diperbaiki: #48 → «lebih … daripada» (15), #60 出かけたり → «kadang … kadang».
- TANDA AUDIT: ID kartu yang sudah diaudit dicatat di `tools/grammar_diaudit.txt`. JANGAN diperiksa lagi; tambahkan setiap batch baru.
- Batch 11 (8.12.38): ja N3 kartu #0–#39 dibaca semua kalimatnya (atas permintaan pemilik, N3 didahulukan); 84 sorotan terlalu lebar/kurang tepat dirapikan. Tanda `[diaudit]` dipasang.
- Batch 12 (8.12.39): pemilik mengizinkan kesalahan romaji/kalimat/arti/kunci LANGSUNG diperbaiki (berlaku juga untuk batch berikutnya). Semua temuan laporan batch 10–11 sudah dibetulkan, termasuk romaji sejenis di semua file ja. Ja N3 #40–#79 diaudit (beberapa arti dan sorotan dirapikan).
- Batch 13 (8.12.40): ja N3 #80–#119 diaudit; sorotan つもりだった dan というより dirapikan, beberapa arti dan fakta usia minum (二十歳) dibetulkan.
- Batch 14 (8.12.41): ja N3 #120–#159 diaudit; sorotan っけ, なんか, には, さらに, むしろ dipersempit; kalimat むしろ yang janggal (蒸し暑い方) dibetulkan.
- SISA cek acak Jepang (satu tingkat): N5 #80–#98, N4, N2. Cari judul tanpa `[diaudit]`.
- 8.12.43: kode dua warna selesai (mark.sgl = gelap; jangan pakai kelas .gl, sudah dipakai label); ja N3 TUNTAS (#0–#225 [2warna], 8.12.59). BERIKUTNYA: ja N4 dua warna (pemilik mendahulukan N4) — TUNTAS #0–#161 [2warna] (8.12.66). ja N5 dua warna TUNTAS #0–#98 [2warna] (8.12.70; N5, N4, N3 selesai). BERIKUTNYA: ja N2 (satu tingkat belum diaudit: baca arti/romaji juga), lalu bahasa lain.
- 8.12.71: de A1 dua warna #0–#39 [2warna] (akhiran konjugasi = terang `e#n`, akar = gelap). BERIKUTNYA: (lihat batch berikut).
- 8.12.72: de A1 dua warna #40–#79 [2warna] (preposisi = terang, nomina = gelap; kata tanya, Ja/Nein, angka = terang saja). BERIKUTNYA: de A1 #80–#101, lalu ja N2, bahasa lain.
- Kartu «-» kini tanpa sorotan: periksa saat menggarap «kosong», sebagian mungkin punya padanan.
- Belum diuji tampilannya di peramban.
