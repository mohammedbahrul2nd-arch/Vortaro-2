# Korea (ko)

Isi ditulis sendiri, referensi hanya untuk memeriksa: `hak-cipta.md`.
Angka kartu dan kata: `STATUS.md`. Cara kerja: `bahasa-sekali-jalan.md` (isi) dan `bahasa-peta-infrastruktur.md` (kode). Sumber level kata: `kosakata-level.md` §4. Isi buatan AI, belum ditinjau penutur asli.

## Sudah selesai, jangan diulang
Kosakata, suara, tabel bentuk kata, grammar semua level yang tercantum di `STATUS.md` (3 contoh + 15 kalimat dua warna per kartu), catatan sudut pandang Indonesia, pelajaran dan kartu A0, rumpang, Pustaka (deteksi bahasa, garis bawah, ketuk kata), Kelas AI, Adaptasi, Kosakata Baru, game.
Game: tebak kata, lengkapi, susun, angka, kata dalam kalimat, bentuk kata kerja, pahami kalimat, partikel. Kata satuan TOPIK 1 di `docs/js/satuan.js`. Kosakata TOPIK 1–4 tuntas (9.25.0).

## Keputusan tetap
- Suara `ko-KR`. Romanisasi resmi mengikuti lafal, dibuat otomatis, bisa disembunyikan. Ragam utama 해요체.
- Partikel dan akhiran menempel (`LEKAT` di gram.js). Jangan mencocokkan potongan bebas: 학 tidak boleh menyorot 학교.
- Jangan memakai `normalize('NFD')` untuk Hangul tanpa mengembalikannya ke NFC.
- Verba: `kjKo` di `docs/js/konjug.js`; bentuk khusus di `KX`. Jamak 들 tidak dibuat.

## Rawan salah
Tak teratur ㅂ ㄷ ㄹ 르 ㅅ ㅎ 으; 하다/되다; kata hormat (드시다, 주무시다, 계시다); angka asli atau Sino; homonim (눈, 배, 밤, 말); lebur vokal (마시+어요 → 마셔요).

## Sisa
1. Grammar: -는 사이에, -는 이상, -(으)나 마나, 에 달려 있다, -아/어야겠다, -기 일쑤이다, 에 관해, -(으)ㄴ/는데도; lalu TOPIK 5–6. Batas TOPIK 3 dan 4 masih perkiraan (nama pola dicocokkan ke topikguide.com).
2. Kosakata TOPIK 5–6.
3. «Jangan tertukar»: 은/는 · 이/가, 에 · 에서, 안 · 못, -고 · -아서/어서.
4. Soal Grammar Cloze. Game tingkat kesopanan dan kata satuan.
5. Kartu yang mungkin perlu dipecah: `pecah-makna-grammar.md`.
