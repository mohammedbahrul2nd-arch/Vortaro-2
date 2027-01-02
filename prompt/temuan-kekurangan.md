# Kekurangan yang diketahui

Hanya yang BELUM selesai. Yang sudah selesai tercatat di `SUDAH-ADA.md` dan CHANGELOG. Selesai mengerjakan satu butir: hapus dari sini. Angka isi (kalimat, contoh, warna): `STATUS.md`.

## Menahan penjualan
- Asal kalimat dan penjelasan en dan nl belum ditelusuri (`playstore-05-privasi-lisensi.md` butir 3, `hak-cipta.md`).

## Isi
- Contoh kosakata tanpa arti Indonesia di 6 bahasa lama, dan kata ja eo tanpa contoh (`STATUS.md` tabel terakhir). Tulis arti dalam kurung di kolom `contoh`, mulai level terendah, maksimal 300 per kali. Contoh en dan nl sebaiknya menunggu penelusuran asal di atas, supaya tidak dikerjakan dua kali.
- «Jangan tertukar» untuk kartu grammar 8 bahasa baru (calon pasangan: «Sisa» di tiap `bahasa-*.md`).
- Soal Grammar Cloze untuk 8 bahasa baru, dan level atas bahasa lama.
- Kartu `fr` A1 yang contohnya baru 2, dan 3 kalimat es yang dipakai dua kartu (`KEMBAR_LAMA` di `tools/cek_kalimat_baru.py`).
- Tinjauan penutur asli: kosakata, kalimat, kartu A0, goresan ko ru ar, dan catatan sudut pandang Indonesia.
- Goresan: kanji di atas N5 dan hanzi di atas HSK 1 masih jiplak; bentuk sambung Arab dan tulisan sambung Rusia belum dinilai.

## Fitur
- Adaptasi belum mengenali pola grammar di atas level untuk 8 bahasa baru (`AD_GP`); pola tulisan tangan dan level kartu kadang berselisih. Kata fungsi zh dan eo masih tipis.
- Pustaka: romanisasi otomatis untuk ko ru ar; ±10% kata Arab berimbuhan tidak dikenali.
- Studio Teks: sisa kode tab Dengar lama (`lpBarR`, `lpListR`, `.stcard`) boleh dibersihkan setelah diuji di HP; `test_studio` dan `test_globals` harus tetap lulus.
- Kotak kalender Statistik kecil (16 px). Pembaca tag Kelas AI salah pada kalimat seperti «Das erste Mal war ich …» (sampel `test_tagstress` distabilkan, pembacanya belum dibetulkan).

## Kecepatan
- Kunjungan pertama mengunduh semua bahasa (±6 detik di 8 Mbps, 25 detik di 1,6 Mbps). Data per bahasa SENGAJA tidak dikerjakan: app.js dan migrasi progres menganggap semua bahasa ada. Pembukaan berikutnya sudah cepat; jangan mengukur dengan service worker mati.
- JSON lebih cepat daripada JS dan CSV: sudah diukur, jangan diulang.

## Belum pernah diuji di HP sungguhan
Ketukan, tombol kembali, suara, mikrofon (termasuk jawab dengan bicara), pemasangan, iPhone, TalkBack/VoiceOver, sambungan huruf Arab. Semua uji memakai browser komputer yang diperlambat.
