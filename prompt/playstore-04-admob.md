# Tugas: iklan rewarded AdMob

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

## Tujuan
Menonton iklan secara sukarela membuka +15 kartu baru. Prasyarat: tugas 01 dan 03 selesai.

## Tanyakan dulu bila belum kuisi
App ID dan Ad unit ID AdMob (bila sudah ada). ID ini bukan rahasia.

## Pekerjaan
1. Pasang @capacitor-community/admob sesuai versi Capacitor proyek.
2. Persetujuan UMP sebelum memuat iklan; tombol «Pilihan privasi iklan» di Atur.
3. Iklan hanya tampil setelah pengguna menekan tombol yang menjelaskan hadiahnya. Hadiah hanya diberikan pada event Rewarded, sekali per iklan. Tidak ada banner atau interstitial di v1.
4. Tangani: offline, iklan gagal dimuat, ditutup sebelum selesai, aplikasi dipindah ke latar. Jangan pernah membuat pengguna buntu: ulasan tetap bisa dilanjutkan.
5. Build debug selalu memakai ID uji resmi Google. ID asli hanya untuk build rilis, dibaca dari GitHub Secrets/variables (ADMOB_APP_ID, ADMOB_REWARDED_ID).
6. Buat app-ads.txt contoh dan jelaskan di mana menaruhnya.
7. Catat bahwa verifikasi sisi server (SSV) ditunda sampai ada akun/server (v2).

## Selesai bila
- Iklan uji memberi +15 tepat sekali; semua kasus gagal punya pesan yang jelas.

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
