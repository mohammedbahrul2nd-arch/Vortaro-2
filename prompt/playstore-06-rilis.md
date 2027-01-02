# Tugas: siapkan rilis ke Play Store

Isi ditulis sendiri, referensi hanya untuk memeriksa: `hak-cipta.md`.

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

## Aturan kerja
Baca `CLAUDE.md` dan `PANDUAN_UPDATE.md` dulu; itu yang menang. Tambahan khusus tugas ini:
- Versi web (PWA) harus tetap berfungsi seperti sekarang; kode khusus Android dibungkus pengecekan `window.Capacitor?.isNativePlatform()`.
- Jangan ubah ID kartu, awalan jadwal, kunci `S.o.*`, atau nama penyimpanan di vr-store.js. Logika baru wajib punya tes.
- Periksa dokumentasi resmi terbaru sebelum memilih versi paket atau API. Jangan menebak.
- Jangan minta atau menulis rahasia (keystore, sandi, `service_role` key). Pakai GitHub Secrets.
- Pemilik bekerja dari HP: akhiri dengan apa yang berubah, apa yang belum diuji, dan langkah manualnya (rujuk `playstore-00-tutorial-manual.md`). Perbarui Progres di berkas ini; tuntas = hapus berkas ini dan barisnya di `README.md`.

## Progres
- (belum mulai)
