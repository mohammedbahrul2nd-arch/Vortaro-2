# Prancis (fr)

Isi ditulis sendiri, referensi hanya untuk memeriksa: `hak-cipta.md`.
Angka kartu dan kata: `STATUS.md`. Cara kerja: `bahasa-sekali-jalan.md` (isi) dan `bahasa-peta-infrastruktur.md` (kode). Sumber level kata: `kosakata-level.md` §4. Isi buatan AI, belum ditinjau penutur asli.

## Sudah selesai, jangan diulang
Kosakata, suara, tabel bentuk kata, grammar semua level yang tercantum di `STATUS.md` (3 contoh + 15 kalimat dua warna per kartu), catatan sudut pandang Indonesia, pelajaran dan kartu A0, rumpang, Pustaka (deteksi bahasa, garis bawah, ketuk kata), Kelas AI, Adaptasi, Kosakata Baru, game.
Game: tebak kata, lengkapi, susun, angka, kata dalam kalimat, bentuk kata kerja, gender, jamak, pahami kalimat, être atau avoir. Juga selesai: IPA di kartu, Pustaka, Kelas AI, dan editor; tombol sembunyi IPA; peringatan salah artikel; 18 pasangan kartu mirip.

## IPA wajib untuk setiap kata dan kalimat
- Format `/…/`; kosakata: kolom `baca` dan `baca_contoh`; contoh grammar: baris kedua; kalimat: kolom `baca`.
- Ditranskripsi utuh sebagai ujaran: liaison `‿` (les amis /le.z‿a.mi/), titik pemisah suku kata, r = ʁ, nasal ɑ̃ ɛ̃ ɔ̃ (œ̃ digabung ke ɛ̃).
- Draf otomatis: `tools/pembuat/fr_ipa.py` (kata, kalimat) dan `fr_ipa_blok.py` (berkas blok grammar); lalu periksa liaison dan h aspiré dengan mata. Yang pernah salah: tu à, bon appétit, vin/viens, ʒə di awal kalimat.
- Adaptasi dan Kosakata Baru SENGAJA tidak meminta IPA.

## Keputusan tetap
- Prancis standar, suara `fr-FR`. Nomina dengan artikel; bila l’ atau les, gender (m./f.) di tabel bentuk. Semua nomina punya jamak + IPA.
- Gender beda arti = kartu terpisah (le/la tour, le/la livre, le/la poste). Imperatif tidak perlu kolom.

## Rawan salah
-al → -aux, -ail → -aux, œil/yeux, monsieur/messieurs; œufs /ø/; h aspiré (le héros); bel, nouvel, vieil; partitif menjadi de sesudah negasi; ejaan manger, commencer, acheter; kunci `n’ouvre pas` berwarna `n … pas // ouvre`.

## Sisa
1. Grammar B2 (B1 sudah 50 kartu, 9.57.0): subjonctif passé, futur proche du passé, passif pronominal, concordance des temps, quoi que, si bien que, de sorte que, faute de, à force de, participe présent, inversion.
   Kosakata: cocokkan ke FLELex Beacco.
2. «Jangan tertukar»: tu · vous, c’est · il est, savoir · connaître, passé composé · imparfait, depuis · pendant · pour, amener · apporter.
3. Soal Grammar Cloze. Game le / du / de dan huruf bisu. Pola `AD_GP` di Adaptasi.
