# Tugas: bungkus Vortaro menjadi aplikasi Android (Capacitor)

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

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
