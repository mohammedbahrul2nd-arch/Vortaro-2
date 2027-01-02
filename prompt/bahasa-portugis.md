# Portugis Brasil (pt)

Isi ditulis sendiri, referensi hanya untuk memeriksa: `hak-cipta.md`.
Angka kartu dan kata: `STATUS.md`. Cara kerja: `bahasa-sekali-jalan.md` (isi) dan `bahasa-peta-infrastruktur.md` (kode). Sumber level kata: `kosakata-level.md` §4. Isi buatan AI, belum ditinjau penutur asli.

## Sudah selesai, jangan diulang
Kosakata, suara, tabel bentuk kata, grammar semua level yang tercantum di `STATUS.md` (3 contoh + 15 kalimat dua warna per kartu), catatan sudut pandang Indonesia, pelajaran dan kartu A0, rumpang, Pustaka (deteksi bahasa, garis bawah, ketuk kata), Kelas AI, Adaptasi, Kosakata Baru, game.
Game: tebak kata, lengkapi, susun, angka, kata dalam kalimat, bentuk kata kerja, gender, jamak, pahami kalimat, gabungan preposisi.

## Keputusan tetap
- Ragam Brasil, suara `pt-BR`. Tanpa vós; tu hanya catatan. IPA tidak diisi.
- Jamak dan feminin dari aturan `tools/ptar_bentuk.py`; pengecualian di `tools/pt_src/{nomina,sifat,verba}_A2.txt`, verba tak teratur di `KJ_PT` (konjug.js).
- Infinitif pribadi dan futuro do subjuntivo mulai B1. Kartu subjuntivo: sesudah ungkapan (quero que, talvez) yang terang = bentuk verbanya; sesudah kata hubung (para que, embora) yang terang = kata hubungnya.

## Rawan salah
Setiap verba -ter, -uir, -erir, -fazer HARUS dibaca tabelnya; jamak nomina majemuk; mirip Spanyol (deteksi: não, você, uma, com, em, ã õ ç); aksen mengubah arti (é/e, avó/avô).

## Sisa
1. Grammar B1 batch 1 sudah (50 kartu, 9.47.0). Lanjutannya: cujo, por causa de, não só … mas também, no entanto/porém, além de, acabar + gerúndio, ir + gerúndio, aumentatif -ão, particípio ganda (pago, aceito), tenha feito, deixar de, crase (à). Kosakata +1.000 sudah (9.58.0), pembuatnya `tools/pembuat/pt.py`. Kosakata A2: bagian A2 Referencial Camões belum terbaca.
2. «Jangan tertukar»: ser · estar · ficar, perfeito · imperfeito, por · para, palsu kawan Spanyol.
3. Soal Grammar Cloze. Game ser / estar / ficar. Pola `AD_GP` di Adaptasi.
