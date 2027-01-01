# Tugas: satukan isi di docs/database, lalu siap dipindah ke Supabase

> **Hak cipta (wajib):** aturan lengkap di `hak-cipta.md`.

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md` dan `docs/database/BACA-SAYA.md`.

Kelima tahap selesai. Tulis «siapkan Supabase» bila mau launching.

## Keputusan pemilik (1 Jan 2027)
- Aplikasi membaca isi dari `docs/database`; tidak ada salinan kedua. Format JSON (terukur lebih cepat daripada JS dan CSV). CSV dibuat hanya saat mau mengunggah ke Supabase.
- Semua yang bisa dipindah ikut pindah: juga furigana, goresan, padanan sorotan, teks prompt AI, isi lencana. Di `js` tinggal kode.
- Hanya memindahkan, tidak menambah atau mengubah isi.
- ID kartu dan urutan tetap. Satu tabel per jenis untuk semua bahasa; game yang bentuk soalnya berbeda punya tabel sendiri.
- Sekarang masa pengembangan, akses bebas. SETELAH launching hanya developer yang boleh membuka database. Belum diputuskan: data ditarik ke aplikasi saat rilis (disarankan, tetap offline) atau pengguna login dan mengambil dari Supabase.

## Tahap
1. [x] Kosakata dan bentuk kata (9.26.0).
2. [x] Grammar, clue grammar, dan kalimat (9.27.0).
3. [x] Soal game dan clue (9.28.0). Mesin game, teks antarmuka, dan aturan (G4ATUR, G4ANG, G5DUA, tips) tetap di js karena berupa kode.
4. [x] Pelajaran huruf, goresan (beserta lisensinya), kata awal, furigana, padanan sorotan, isi lencana, dan teks prompt AI yang berdiri sendiri (9.29.0). Kerangka prompt di `js/prompt/*` tetap di js karena berupa kode.
5. [x] Hapus sumber lama di `tools/`, perbarui panduan (9.30.0).

Cara membuktikan tiap tahap: potret data akhir versi sebelumnya (semua variabel global data) harus sama persis dengan hasil baru, lalu `rakit.py` (membandingkan tampilan 14 bahasa).

## Keadaan lama yang ditemukan, belum dibetulkan (tugas isi, bukan tugas ini)
- 19 kartu fr A1 hanya berisi 2 contoh. 3 kalimat es dipakai dua kartu (daftarnya di `tools/cek_kalimat_baru.py`).
- 790 kartu grammar belum punya kalimat: `python3 tools/cek_kalimat_baru.py --status`.
- 2.652 kartu masih satu warna: `tools/sorot_belum.txt`.

## Yang sengaja tersisa di tools
- `<kode>_src/` (ar es fr pt ru tl): tabel bentuk kata yang dibaca dan ditambah `pasang_kosakata.py`. `goresan_src/tangan.json`: goresan buatan sendiri.
- `clue_tangan.txt`: 168 clue yang belum terpasang (26 katanya belum ada di aplikasi, sisanya kata yang sudah punya clue lain).
- `split_en/`, `split_umum/`, `tulis_ulang/catatan_ja.json`: dibaca tes. `pecah/ko.txt`: contoh format `gram_pecah.py`.
- `docs/js/dedup-*.js`: memindahkan progres pengguna versi lama. JANGAN dihapus.
- `khas_buat.py` sekarang menghasilkan 1.267 soal kasus Rusia, terpasang 1.221. `--pasang` mengganti seluruh tabel, jadi tanyakan pemilik dulu.
- Satu clue Jepang yang sejak dulu tidak terpakai: Bersama-sama|一緒に → «Bersama dalam lisan sehari-hari: 一緒に行く。»

Sumber lama yang dihapus masih ada di ZIP 9.29.0 atau sebelumnya.

## Sisa: saat mau launching
1. Putuskan cara aplikasi mengambil isi (lihat Keputusan pemilik).
2. Buat proyek Supabase, jalankan `schema.sql`, impor CSV (langkahnya di `docs/database/BACA-SAYA.md`). Baru diuji di Postgres lokal, belum di Supabase sungguhan.
