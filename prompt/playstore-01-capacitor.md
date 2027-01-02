# Tugas: bungkus Vortaro menjadi aplikasi Android (Capacitor)

Isi ditulis sendiri, referensi hanya untuk memeriksa: `hak-cipta.md`.

## Tujuan
APK uji yang dibangun GitHub Actions, tanpa perlu laptop.

## Tanyakan dulu bila belum kuisi
Nama aplikasi, ID paket (permanen).

## Pekerjaan
1. Pilih versi Capacitor mayor TERTINGGI yang didukung semua plugin ini (cek peerDependencies di npm): @capacitor-community/admob, @capacitor-community/text-to-speech, @capacitor-community/speech-recognition, @capacitor/local-notifications, app, filesystem, share. Laporkan pilihan dan alasannya; kunci versinya.
2. Tambahkan package.json, capacitor.config (webDir: docs, appId dan appName dari isianku), proyek android/. Target SDK minimal 36. .gitignore: node_modules, build, *.jks, *.b64.
3. Di aplikasi native jangan daftarkan service worker (aset sudah ada di paket).
4. Ikon dan splash adaptif dari docs/icons.
5. Workflow .github/workflows/android.yml (workflow_dispatch): pasang Node dan JDK sesuai versi Capacitor, `npx cap sync android`, bangun APK debug, unggah sebagai artifact. Jangan ganggu reminder-ntfy.yml.

## Selesai bila
- Workflow menghasilkan APK yang bisa dipasang.
- Aplikasi terbuka dalam mode pesawat dan semua tes lulus.

## Aturan kerja
Baca `CLAUDE.md` dan `PANDUAN_UPDATE.md` dulu; itu yang menang. Tambahan khusus tugas ini:
- Versi web (PWA) harus tetap berfungsi seperti sekarang; kode khusus Android dibungkus pengecekan `window.Capacitor?.isNativePlatform()`.
- Jangan ubah ID kartu, awalan jadwal, kunci `S.o.*`, atau nama penyimpanan di vr-store.js. Logika baru wajib punya tes.
- Periksa dokumentasi resmi terbaru sebelum memilih versi paket atau API. Jangan menebak.
- Jangan minta atau menulis rahasia (keystore, sandi, `service_role` key). Pakai GitHub Secrets.
- Pemilik bekerja dari HP: akhiri dengan apa yang berubah, apa yang belum diuji, dan langkah manualnya (rujuk `playstore-00-tutorial-manual.md`). Perbarui Progres di berkas ini; tuntas = hapus berkas ini dan barisnya di `README.md`.

## Progres
- (belum mulai)
