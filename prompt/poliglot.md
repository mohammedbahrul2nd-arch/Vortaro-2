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
| Huruf Han sama di konsep mana pun | `tools/poliglot/sehuruf.txt` |
| Petunjuk kata kerja (bentuk lampau, kata kerja terbelah, golongan -ar/-er/-ir) | `kerja()` di `tools/poliglot_buat.py`, dihitung dari tabel bentuk |
| Akhiran sepadan, jamak tidak biasa, bentuk feminin, bentuk «lebih» | `tambahan()` di `tools/poliglot_buat.py` |
| Dua akar berbeda dalam satu baris | dipecah lewat `tools/poliglot/pisah.txt` |
| Anggota yang akarnya ternyata lain | dilepas lewat `tools/poliglot/lepas.txt` (`konsep\|bahasa:kata`) |
| Pola bunyi, akhiran sepadan, jenis benda yang berbeda | aturan di `tools/poliglot_buat.py` (`petunjuk`, `sino`, `gender`) |
| Mirip tetapi beda arti, dan kembar sejati | ditulis tangan: `tools/poliglot/palsu.txt` |
| Pola grammar yang sama | ditulis tangan: `tools/poliglot/grammar.txt` |

## Sudah
- 9.68.0: **kata benda, kata sifat, dan jenis lain dengan pola 9.67.0**. Jermanik dan Roman dibaca per rumpun, Korea ditambah 543 kata dengan huruf Hannya (`hanja_ko.txt`) lalu dicocokkan `tools/pembuat/poliglot_sehuruf.py`, serapan Inggris di Jepang dan Korea dipasangkan. Pemeriksaan kedua: `tools/pembuat/poliglot_cekakar.py` (leluhur kata). Hasilnya sebelas pasang keluarga kata dipecah (`pisah.txt`), misalnya stad dan city, sing dan chanter. Petunjuk baru dihitung `tambahan()`.
- 9.67.0: **per rumpun, kata kerja didahulukan**, lalu diperiksa lagi dengan cara kedua. Cara pertama: awalan + akar + akhiran untuk Jermanik (`poliglot_rumpun.py`, akar di `jermanik.txt`), huruf Han yang sama di konsep mana pun untuk Asia Timur, pasangan dibaca satu per satu untuk Roman. Cara kedua (`tools/pembuat/poliglot_luas.py`): hukum bunyi Latin, akar sama dengan awalan berbeda, dan leluhur kata dari paket pip `ety` (hanya pemeriksa, datanya tidak disalin). Cara kedua juga menemukan 15 anggota lama yang keliru (rustig dan ruhig, overcome dan überwinden). Serumpun yang ikut terpasang, kata kerja: de 36%, nl 33%, en 15%, zh 28%, ja 27%, ko 19%, fr 54%, es 69%, pt 72%. Sisanya kebanyakan memang beda akar; jangan dipaksa.
- 9.62.0: **semua level atas** (B2, C1, C2, HSK 4 ke atas, N2, N1, TOPIK 4 ke atas). `LEVEL` di `tools/poliglot_buat.py` sekarang 7, artinya tanpa batas: kosakata baru level apa pun langsung ikut dihitung. Kelompok yang mencurigakan, pasangan di bawah ambang, huruf Han dan kata Korea di konsep lain sudah dibaca sampai level tertinggi. Grammar +91 kelompok. Yang masih sendirian kebanyakan memang khas satu bahasa: idiom dan ejaan Belanda C2, phrasal verb Inggris, awalan Esperanto, pola N1 yang jarang. Sesudah ini cukup jalankan alatnya untuk kata baru.
- 9.61.0: **A1 dan A2 (dan setaranya) diperdalam** dengan cara yang sama seperti level 3, atas permintaan pemilik: «tetap antara A1 dan B1». Kartu grammar A1 dan A2 yang belum berpasangan dipasangkan, kawan palsu A1–A2 ditambah. Rentang A1–B1 sekarang sudah disisir dari semua arah di bawah; **jangan diulang**. 
- 9.60.0: **level 3 diperdalam** atas permintaan pemilik: kata mirip di konsep berbeda, kata Korea dari huruf Han di konsep berbeda, kata seasal yang bunyinya sudah jauh (Arab, Turki, Spanyol, Indonesia, Tagalog, Jermanik, Roman), serapan katakana, kawan palsu yang hampir sama ejaannya, dan kartu grammar B1 yang belum berpasangan. Yang belum berpasangan di en B1 kebanyakan phrasal verb dan kata depan: tidak punya padanan antarbahasa.
- 9.59.0: **level 3** (B1, HSK 3, N3, TOPIK 3) dari empat arah, ditambah kelompok grammar B1. Pemilik minta urut dari level paling bawah, jangan melompat.
- 9.56.0: dua level itu diperiksa ulang dari empat arah: pasangan di bawah ambang, kata di konsep lain, kata Korea dari huruf Han, dan ejaan sama beda arti. Grammar dilengkapi.
- 9.55.0: kosakata yang di salah satu bahasa berlevel A1-A2 (HSK 1-2, N5-N4, TOPIK 1-2); grammar A0, A1, dan sebagian A2.

## Cara melanjutkan
Alatnya sudah ada di `tools/pembuat` (ganti 4 dengan level yang dikerjakan; `mkdir -p /tmp/kerja` dulu). Kerjakan di salinan proyek bila rilis lain sedang berjalan.
1. **Kelompok baru**: `poliglot_beda.py 4`, lalu `poliglot_sus.py` → `/tmp/kerja/sus.txt`. Baca semuanya; yang hanya kebetulan mirip masuk `buang.txt` (`konsep|bahasa`).
2. **Di bawah ambang**: `poliglot_dekat.py 4`. Yang benar serumpun masuk `tambah.txt`.
3. **Huruf Han sama, konsep beda**: `poliglot_han.py 4`. Artinya sama (hanya beda jenis kata) → barisnya langsung ke `setara.txt`. Artinya lain (输入 memasukkan data, 輸入 impor) → `palsu.txt`. Lewati yang kebetulan sama karena kana dibuang (男子, 男の子).
3b. **Mirip di konsep lain**: `poliglot_silang.py 4` (Eropa; bagian «seakar» ke `setara.txt`, sisanya calon kawan palsu) dan `poliglot_korea.py 4` (Korea dengan huruf Han). Arah ini paling banyak hasilnya.
3c. **Seasal tetapi bunyinya jauh** (azúcar dan سُكَّر, jabón dan sabun): tulis sendiri seperti `kognat_contoh.txt`, lalu `poliglot_kognat.py`. Hapus yang tidak benar-benar seasal; «menteri» dan minister hanya kebetulan mirip.
4. **Ejaan sama, arti lain**: `poliglot_palsu.py 4`. Tulis `l:kata=arti ; l:kata=arti` di `/tmp/kerja/palsu_baru.txt`, lalu `poliglot_pasangpalsu.py` membuang yang sudah ada.
   Naikkan `LEVEL` di `tools/poliglot_buat.py` paling akhir.
5. Grammar: tambah kelompok di `grammar.txt`. Kode kartu boleh kosong bila bahasa itu tidak punya kartunya. Rentang kode boleh ditulis `a1-067..071`. Satu baris per bahasa per kelompok, contoh pendek, dan artinya tepat. Mulai dari kartu yang belum berpasangan; menambah baris ke kelompok lama: `poliglot_pasang_baris.py`. Periksa dengan `poliglot_cekgram.py`.
6. Jalankan `pip install hanja opencc`, lalu `python3 tools/poliglot_buat.py`. Ulangi setiap kali kosakata diubah; `node tools/db.js --cek` gagal bila ada kata yang sudah tidak ada.
7. Tes: `test_poliglot` (naikkan batas jumlahnya). Baca 70 baris baru secara acak sebelum rilis.

## Aturan
- Jangan menulis «akarnya sama» bila belum pasti; tulis «mirip». Kemiripan kebetulan diberi tahu sebagai kebetulan.
- Mirip bentuk tetapi beda arti lebih berguna daripada yang sudah jelas.
- Kalimat pendek, tanpa istilah tata bahasa yang sulit.
