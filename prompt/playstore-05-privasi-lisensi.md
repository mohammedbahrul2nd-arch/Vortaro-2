# Tugas: kebijakan privasi, lisensi, dan asal data

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

## Tujuan
Dokumen yang jujur dan cocok dengan perilaku aplikasi.

## Tanyakan dulu bila belum kuisi
Nama pengembang, email kontak, username GitHub, asal data kosakata dan kalimat.

## Pekerjaan
1. Audit kode: daftar semua data yang disimpan atau dikirim (penyimpanan lokal, ntfy, mikrofon dan layanan pengenalan suara, rekaman, clipboard, tautan AI, AdMob). Untuk AdMob pakai halaman pengungkapan data resmi Google.
2. Tulis privacy.html dan index.html sederhana (Indonesia + Inggris) untuk repo <username>.github.io: nama pengembang, email, data, tujuan, pihak ketiga, penyimpanan, cara menghapus, usia, tanggal berlaku. Sertakan tautannya di Atur.
3. Audit asal konten: untuk tiap kelompok data (kosakata per bahasa, grammar, kalimat, game, font, ikon) tulis sumber, lisensi, boleh komersial atau tidak, atribusi wajib. Yang tidak bisa dipastikan tandai «TIDAK DIKETAHUI», jangan dikarang; cari jejak di tools/ dan CHANGELOG, lalu tanya aku. Isi yang asalnya tidak diketahui dan tampak menyalin: tulis ulang dari nol, ID kartu tetap.
4. Buat LICENSE (tanyakan pilihanku: tertutup atau open source; kode dan konten boleh berbeda) dan THIRD_PARTY.md, plus layar «Tentang & lisensi».
5. Tambah catatan bahwa sebagian materi bisa salah dan arahkan ke tombol Lapor salah; buat laporan bisa dikirim lewat share/email.

## Selesai bila
- Tidak ada klaim di kebijakan privasi yang bertentangan dengan kode.
- Daftar sumber lengkap dengan yang masih perlu kupastikan.

## Aturan kerja
Baca `CLAUDE.md` dan `PANDUAN_UPDATE.md` dulu; itu yang menang. Tambahan khusus tugas ini:
- Versi web (PWA) harus tetap berfungsi seperti sekarang; kode khusus Android dibungkus pengecekan `window.Capacitor?.isNativePlatform()`.
- Jangan ubah ID kartu, awalan jadwal, kunci `S.o.*`, atau nama penyimpanan di vr-store.js. Logika baru wajib punya tes.
- Periksa dokumentasi resmi terbaru sebelum memilih versi paket atau API. Jangan menebak.
- Jangan minta atau menulis rahasia (keystore, sandi, `service_role` key). Pakai GitHub Secrets.
- Pemilik bekerja dari HP: akhiri dengan apa yang berubah, apa yang belum diuji, dan langkah manualnya (rujuk `playstore-00-tutorial-manual.md`). Perbarui Progres di berkas ini; tuntas = hapus berkas ini dan barisnya di `README.md`.

## Progres
- Butir 3 sebagian (9.38.0): isi zh ja de eo yang dulu salinan dari berkas belajar pemilik sudah diganti semua (`hak-cipta.md`). Inggris dibereskan di 9.54.0 (`hak-cipta.md` bagian Inggris). SISA: telusuri asal nl.
- Ikon: Lucide (ISC) dan sebagian kecil Noto Emoji (OFL); teks lisensinya di `docs/lisensi/ikon.txt`.
- Lisensi yang sudah tercatat di `docs/lisensi/` dan `docs/database/BACA-SAYA.md`: goresan Jepang KanjiVG (CC BY-SA 3.0), hanzi Make Me a Hanzi (Arphic), cara baca CMU dan lainnya (`bacaan.txt`), ikon.
- Kartu A0, clue, kalimat bahasa baru, dan catatan sudut pandang Indonesia ditulis sendiri (AI), belum ditinjau penutur.
- Data yang keluar dari HP: tempelan yang disalin pengguna ke AI lain, suara ke layanan pengenal suara browser, dan ntfy bila dinyalakan.
- Suara (9.64.0), lihat `docs/lisensi/suara.txt`: Suara Vortaro memakai model Supertonic 3 (Open RAIL-M: boleh komersial, tetapi batasan pemakaiannya wajib diteruskan ke pengguna dan suaranya wajib disebut buatan mesin), MeloTTS dan ONNX Runtime (MIT). Masukkan batasan itu ke syarat pemakaian. Saat pengguna menekan «Pasang», HP menghubungi jsDelivr atau unpkg (alamat IP terlihat oleh mereka); teks yang dibacakan tidak dikirim ke mana pun.
