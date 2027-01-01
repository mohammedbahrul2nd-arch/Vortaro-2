# Tugas: kebijakan privasi, lisensi, dan asal data

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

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

## Aturan kerja (wajib)
- Proyek: PWA Vortaro (vanilla HTML/CSS/JS, tanpa build; kode di docs/, tes di tests/). Ekstrak ZIP terlampir, baca README.md dan PANDUAN_UPDATE.md, jalankan `node tests/jalankan.js` sebelum mengubah apa pun.
- Aku memakai Claude paket gratis dan bekerja dari HP: batch kecil, tanpa subagen, jangan membaca berkas data besar (data-*.js, gsb-*.js, gamedata-*.js).
- Jangan ubah ID kartu, awalan SRS, kunci S.o.*, atau nama DB/kunci di vr-store.js.
- Berkas JS baru didaftarkan di docs/index.html (sebelum vr-store.js). Rilis lewat `python3 tools/rakit.py "ringkasan"`; semua tes harus lulus; tambahkan tes untuk logika baru.
- Versi web (PWA) harus tetap berfungsi seperti sekarang; kode khusus Android dibungkus pengecekan `window.Capacitor?.isNativePlatform()`.
- Periksa dokumentasi resmi terbaru sebelum memilih versi paket atau API. Jangan menebak.
- Jangan minta atau menulis rahasia (keystore, sandi, service_role key). Pakai GitHub Secrets.
- Setelah tiap batch kirim ZIP proyek + file prompt ini yang sudah diperbarui (bagian Progres). Bila tugas tuntas, hapus file prompt ini dari ZIP.
- Akhiri dengan: apa yang berubah, apa yang belum diuji, dan langkah manualku (rujuk prompt/playstore-00-tutorial-manual.md).

## Progres
- Butir 3 sebagian (9.38.0): isi zh ja de eo yang dulu salinan dari berkas belajar pemilik sudah diganti semua (`hak-cipta.md`). SISA: telusuri asal en dan nl.
- Ikon: Lucide (ISC) dan sebagian kecil Noto Emoji (OFL); teks lisensinya di `docs/lisensi/ikon.txt`.
