# Turki (tr)

Isi ditulis sendiri, referensi hanya untuk memeriksa: `hak-cipta.md`.
Angka kartu dan kata: `STATUS.md`. Cara kerja: `bahasa-sekali-jalan.md` (isi) dan `bahasa-peta-infrastruktur.md` (kode). Sumber level kata: `kosakata-level.md` §4. Isi buatan AI, belum ditinjau penutur asli.

## Sudah selesai, jangan diulang
Kosakata, suara, tabel bentuk kata, grammar semua level yang tercantum di `STATUS.md` (3 contoh + 15 kalimat dua warna per kartu), catatan sudut pandang Indonesia, pelajaran dan kartu A0, rumpang, Pustaka (deteksi bahasa, garis bawah, ketuk kata), Kelas AI, Adaptasi, Kosakata Baru, game.
Game: tebak kata, lengkapi, susun, angka, kata dalam kalimat, bentuk kata kerja, pahami kalimat, rangkai akhiran.

## Keputusan tetap
- Suara `tr-TR`. Tanpa romanisasi.
- Huruf i/ı/İ/I: selalu `toLocaleLowerCase('tr')`; ı≠i, ş≠s, ö≠o adalah huruf berbeda. Di Python `.lower()` juga salah.
- Verba: `kjTr` (-iyor, -di, -ecek). Aorist hanya dibuat bila pemilik meminta. Nomina hanya ditampilkan bila tak teratur. Tabel sengaja kosong untuk ait olmak, aynı fikirde olmak, kar yağmak.

## Rawan salah
Pelunakan (kitap → kitabı); vokal hilang (burun → burnu, resim → resme); harmoni menyimpang (saat → saati); benda milik di frasa (saçını taramak → saçımı); serapan Arab yang artinya bergeser dari Indonesia.

## Sisa
1. Grammar B2 (B1 sudah ada sejak 9.51.0: 50 kartu, `tr-b1-001` sampai `tr-b1-050`).
   Saat menandai akhiran, tandai akhirannya saja dan hindari kata depan «di» di terjemahan kartu pasif: penanda `{di}` jadi tidak bisa ditunjuk.
2. «Jangan tertukar»: -de · -e · -den, var/yok · değil, -di · -miş.
3. Soal Grammar Cloze. Game harmoni vokal. Pola `AD_GP` di Adaptasi.
