# Tugas: siapkan rilis ke Play Store

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

## Tujuan
AAB bertanda tangan dan semua bahan listing. Prasyarat: tugas 01 sampai 05 selesai dan lulus uji di HP.

## Pekerjaan
1. Tambah job rilis di android.yml: AAB bertanda tangan dari secrets KEYSTORE_B64, KEYSTORE_PASSWORD, KEY_ALIAS, KEY_PASSWORD; versionCode naik otomatis; versionName dari versi aplikasi. File kunci dihapus setelah build.
2. Periksa manifest hasil: target SDK, izin, debuggable=false, ID AdMob asli hanya di rilis. Untuk uji tertutup sediakan opsi build dengan ID iklan uji.
3. Tulis rilis/listing.md: judul (maks 30 karakter), deskripsi singkat (maks 80), deskripsi lengkap, catatan rilis. Hanya klaim yang benar; sebut bahwa ada iklan.
4. Buat ikon 512x512, feature graphic 1024x500, dan screenshot HP dari aplikasi yang berjalan.
5. Tulis rilis/formulir.md: jawaban Data safety, content rating, target audience, deklarasi iklan, tiap jawaban disertai alasannya dari kode.
6. Cek ulang syarat Play terbaru dan sebutkan bila ada yang berubah.

## Selesai bila
- AAB berhasil dibangun dan diterima Play Console.
- Listing dan formulir siap disalin.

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
- (belum mulai)
