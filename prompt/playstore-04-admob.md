# Tugas: iklan rewarded AdMob

Isi ditulis sendiri, referensi hanya untuk memeriksa: `hak-cipta.md`.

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

## Aturan kerja
Baca `CLAUDE.md` dan `PANDUAN_UPDATE.md` dulu; itu yang menang. Tambahan khusus tugas ini:
- Versi web (PWA) harus tetap berfungsi seperti sekarang; kode khusus Android dibungkus pengecekan `window.Capacitor?.isNativePlatform()`.
- Jangan ubah ID kartu, awalan jadwal, kunci `S.o.*`, atau nama penyimpanan di vr-store.js. Logika baru wajib punya tes.
- Periksa dokumentasi resmi terbaru sebelum memilih versi paket atau API. Jangan menebak.
- Jangan minta atau menulis rahasia (keystore, sandi, `service_role` key). Pakai GitHub Secrets.
- Pemilik bekerja dari HP: akhiri dengan apa yang berubah, apa yang belum diuji, dan langkah manualnya (rujuk `playstore-00-tutorial-manual.md`). Perbarui Progres di berkas ini; tuntas = hapus berkas ini dan barisnya di `README.md`.

## Progres
- (belum mulai)
