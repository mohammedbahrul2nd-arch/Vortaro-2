# Useful for polyglot

Isi ditulis sendiri, referensi hanya untuk memeriksa: `hak-cipta.md`.

**Pemicu dari pemilik:** «lanjutkan polyglot», «tambah useful for polyglot level berikutnya», «tambah kawan palsu».

## Apa isinya
Bagian di sisi belakang flashcard (kosakata dan grammar) dan di Materi. Judulnya tetap «Useful for polyglot» (permintaan pemilik). Bahasa yang sedang dipelajari tampil dulu, sisanya dilipat.

| Bagian | Dari mana |
|---|---|
| Kata yang bentuk, bunyi, dan artinya sama | dihitung `tools/poliglot_hitung.py`; hanya dalam konsep yang sama; kecocokan kebetulan dibuang di `tools/poliglot/buang.txt` |
| Huruf Han sama (zh, ja, ko) | huruf tradisionalnya sama, atau bunyi Korea dari huruf itu = kata Koreanya |
| Kata serumpun di bawah ambang hitungan, sudah diperiksa | `tools/poliglot/tambah.txt` |
| Sama atau berdekatan artinya tetapi tercatat di konsep lain (学生 mahasiswa, 학생 siswa) | `tools/poliglot/setara.txt`; aplikasi menampilkan artinya bila berbeda |
| Sebagian huruf Han sama (明天, 明日) | dihitung, jenis `q` |
| Pola bunyi, akhiran sepadan, jenis benda yang berbeda | aturan di `tools/poliglot_buat.py` (`petunjuk`, `sino`, `gender`) |
| Mirip tetapi beda arti, dan kembar sejati | ditulis tangan: `tools/poliglot/palsu.txt` |
| Pola grammar yang sama | ditulis tangan: `tools/poliglot/grammar.txt` |

## Sudah
- 9.59.0: **level 3** (B1, HSK 3, N3, TOPIK 3) dari empat arah, ditambah kelompok grammar B1. Berikutnya **level 4** (B2, HSK 4, N2, TOPIK 4). Pemilik minta urut dari level paling bawah, jangan melompat.
- 9.56.0: dua level itu diperiksa ulang dari empat arah: pasangan di bawah ambang, kata di konsep lain, kata Korea dari huruf Han, dan ejaan sama beda arti. Grammar dilengkapi.
- 9.55.0: kosakata yang di salah satu bahasa berlevel A1-A2 (HSK 1-2, N5-N4, TOPIK 1-2); grammar A0, A1, dan sebagian A2.

## Cara melanjutkan
Alatnya sudah ada di `tools/pembuat` (ganti 4 dengan level yang dikerjakan; `mkdir -p /tmp/kerja` dulu). Kerjakan di salinan proyek bila rilis lain sedang berjalan.
1. **Kelompok baru**: `poliglot_beda.py 4`, lalu `poliglot_sus.py` → `/tmp/kerja/sus.txt`. Baca semuanya; yang hanya kebetulan mirip masuk `buang.txt` (`konsep|bahasa`).
2. **Di bawah ambang**: `poliglot_dekat.py 4`. Yang benar serumpun masuk `tambah.txt`.
3. **Huruf Han sama, konsep beda**: `poliglot_han.py 4`. Artinya sama (hanya beda jenis kata) → barisnya langsung ke `setara.txt`. Artinya lain (输入 memasukkan data, 輸入 impor) → `palsu.txt`. Lewati yang kebetulan sama karena kana dibuang (男子, 男の子).
4. **Ejaan sama, arti lain**: `poliglot_palsu.py 4`. Tulis `l:kata=arti ; l:kata=arti` di `/tmp/kerja/palsu_baru.txt`, lalu `poliglot_pasangpalsu.py` membuang yang sudah ada.
   Naikkan `LEVEL` di `tools/poliglot_buat.py` paling akhir.
5. Grammar: tambah kelompok di `grammar.txt`. Kode kartu boleh kosong bila bahasa itu tidak punya kartunya. Rentang kode boleh ditulis `a1-067..071`. Satu baris per bahasa per kelompok, contoh pendek, dan artinya tepat. Periksa dengan `poliglot_cekgram.py`.
6. Jalankan `pip install hanja opencc`, lalu `python3 tools/poliglot_buat.py`. Ulangi setiap kali kosakata diubah; `node tools/db.js --cek` gagal bila ada kata yang sudah tidak ada.
7. Tes: `test_poliglot` (naikkan batas jumlahnya). Baca 70 baris baru secara acak sebelum rilis.

## Aturan
- Jangan menulis «akarnya sama» bila belum pasti; tulis «mirip». Kemiripan kebetulan diberi tahu sebagai kebetulan.
- Mirip bentuk tetapi beda arti lebih berguna daripada yang sudah jelas.
- Kalimat pendek, tanpa istilah tata bahasa yang sulit.
