# Arab baku (ar)

Isi ditulis sendiri, referensi hanya untuk memeriksa: `hak-cipta.md`.
Angka kartu dan kata: `STATUS.md`. Cara kerja: `bahasa-sekali-jalan.md` (isi) dan `bahasa-peta-infrastruktur.md` (kode). Sumber level kata: `kosakata-level.md` §4. Isi buatan AI, belum ditinjau penutur asli.

## Sudah selesai, jangan diulang
Kosakata, suara, tabel bentuk kata, grammar semua level yang tercantum di `STATUS.md` (3 contoh + 15 kalimat dua warna per kartu), catatan sudut pandang Indonesia, pelajaran dan kartu A0, rumpang, Pustaka (deteksi bahasa, garis bawah, ketuk kata), Kelas AI, Adaptasi, Kosakata Baru, game.
Game: tebak kata, lengkapi, susun, angka, kata dalam kalimat, bentuk kata kerja, gender, jamak, pahami kalimat, akar kata. Harakat bisa disembunyikan (9.27.0).

## Keputusan tetap
- Fusha (MSA), bukan dialek. Suara `ar-SA`. Kata dan kalimat berharakat penuh; Latin dibuat `tools/latin_ar.py`. Tanpa alif kecil (هَذِهِ), kalau tidak, Latinnya rusak.
- Warna HANYA pada kata utuh: potongan di dalam kata memutus sambungan huruf. Baris Arab memakai `unicode-bidi:plaintext`.
- Pencocokan membuang harakat dan tatwil. Pecah kata dengan `[\p{L}\p{M}]`.
- Verba 13 kata ganti: `kjAr`, akar di `tools/ar_src/verba.txt`; gender, dual, jamak di `nomina.txt`, sifat di `adjektiva.txt`. Menambah kata: `tools/ar_susun.py` menurunkan akar verba lemah. Frasa dengan kata ganti pemilik (خَلَعَ ثِيَابَهُ) ditulis dengan هُ; tabelnya menyesuaikan pelaku sendiri. Maṣdar, wazan, pasif hanya bila diminta.

## Rawan salah
Jamak taksir; verba lemah dan hamzah; angka 3–10 berlawanan gender; هل tidak bersama سـ; kalimat ditutup ؟ atau titik; homonim di daftar Kelly karena tanpa harakat; بِالاِ… dibaca bil-i….

## Sisa
1. Grammar B2 (B1 sudah ada sejak 9.51.0: 50 kartu, `ar-b1-001` sampai `ar-b1-050`). Tandai kata utuh, jangan potongan kata. Kosakata Kelly yang belum punya kartu (dua kali +1.000 sudah: 9.44.0, 9.58.0; pembuatnya `tools/pembuat/ar/ar.py`).
2. ±10% kata berimbuhan di Pustaka belum dikenali. Sambungan huruf belum diuji di HP Android asli.
3. «Jangan tertukar»: لا · ما · لم · لن, أن · إنّ, هذا · هذه.
4. Soal Grammar Cloze. Game kesesuaian gender dan jumlah. Pola `AD_GP` di Adaptasi.
