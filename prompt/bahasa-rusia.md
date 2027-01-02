# Rusia (ru)

Isi ditulis sendiri, referensi hanya untuk memeriksa: `hak-cipta.md`.
Angka kartu dan kata: `STATUS.md`. Cara kerja: `bahasa-sekali-jalan.md` (isi) dan `bahasa-peta-infrastruktur.md` (kode). Sumber level kata: `kosakata-level.md` §4. Isi buatan AI, belum ditinjau penutur asli.

## Sudah selesai, jangan diulang
Kosakata, suara, tabel bentuk kata, grammar semua level yang tercantum di `STATUS.md` (3 contoh + 15 kalimat dua warna per kartu), catatan sudut pandang Indonesia, pelajaran dan kartu A0, rumpang, Pustaka (deteksi bahasa, garis bawah, ketuk kata), Kelas AI, Adaptasi, Kosakata Baru, game.
Game: tebak kata, lengkapi, susun, angka, kata dalam kalimat, bentuk kata kerja, gender, jamak, pahami kalimat, kasus.

## Keputusan tetap
- Suara `ru-RU`. Kolom bacaan = kata bertanda tekanan + transliterasi; teks utama TANPA tanda tekanan.
- `\b`, `\w`, `[a-z]` di JavaScript tidak mengenal Sirilik: pakai `\p{L}` dengan flag u. NFD memecah й dan ё: buang hanya U+0301. ё dan е dianggap sama saat mencocokkan.
- Bentuk nomina, sifat, verba ditulis di `tools/ru_src/bentuk_{n,v,a}.txt`, diperiksa `python3 -I tools/ru_cek_bentuk.py` (perlu pymorphy3). `kjRu` menurunkan он/мы/вы dari я/ты/они.

## Rawan salah
Tekanan berpindah; nomina hanya jamak; tak berubah (кофе, метро); verba gerak; человек/люди; genitif sesudah angka; akusatif untuk makhluk hidup; `docs/database/game/kasus.json` dibangun `tools/khas_buat.py`: `--pasang` mengganti seluruh tabel, tanyakan pemilik dulu.

## Sisa
1. Grammar B2 (B1 sudah ada sejak 9.51.0: 50 kartu, `ru-b1-001` sampai `ru-b1-050`). Kosakata: dua kali +1.000 sudah (9.46.0, 9.58.0). Pembuatnya `tools/pembuat/ru/`; tekanan dicocokkan ke kamus, yang dikoreksi tangan: jawaban pymorphy3 untuk nomina yang tekanannya berpindah.
2. Kartu yang kelas katanya tak cocok dengan konsepnya (интересный di konsep verba, болеть di konsep sifat). Komparatif «бо́лее» kurang tepat untuk старший, младший, единственный.
3. «Jangan tertukar»: akusatif · preposisional sesudah в/на, aspek, ходить · идти.
4. Soal Grammar Cloze. Game aspek dan verba gerak. Tekanan dan pasangan aspek belum diperiksa kamus.
