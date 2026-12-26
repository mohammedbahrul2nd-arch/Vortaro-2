# Tugas: ganti fitur browser yang tidak jalan di WebView Android

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

## Tujuan
Semua fitur yang ada di PWA tetap bekerja di aplikasi Android. Prasyarat: tugas 01 selesai.

## Pekerjaan
Satu batch per butir, urut:
1. Suara: speechSynthesis di app.js (say, canSay, daftar suara, ~baris 1444) dan games3.js. Buat satu adaptor (mis. js/native-tts.js) berbasis plugin TTS; pertahankan kecepatan, pilihan suara, ttsClean, dan cancel. Bila suara suatu bahasa tidak terpasang, tampilkan petunjuk. Periksa semua pemanggil canSay, termasuk pemutar Pustaka.
2. Pengenalan suara: js/speech.js (webkitSpeechRecognition). Pakai plugin; izin diminta saat fitur dipakai.
3. Rekam suara: pustaka.js (getUserMedia/MediaRecorder): izin RECORD_AUDIO, uji jalan.
4. Pengingat: reminder.js memakai periodicSync; di native pakai local notifications terjadwal (jam dari pengaturan pengguna, dibatalkan untuk hari ini bila kartu sudah habis, tahan reboot, izin notifikasi Android 13+). Sembunyikan bagian ntfy di native.
5. Cadangan: ekspor via <a download> (vr-store.js, app.js) tidak jalan di WebView; pakai filesystem + share. Pastikan impor .json bisa memilih file.
6. Tombol back: back.js memakai history; sambungkan ke event backButton plugin app (di layar akar, keluar setelah dua kali tekan; hormati peringatan Lock-in).
7. Tautan AI dan clipboard (ai-class.js, pustaka.js): tautan luar terbuka di browser; salin/tempel tetap jalan.

## Selesai bila
- Tiap butir punya perilaku yang bisa kuperiksa lewat daftar uji bagian D tutorial.
- Tidak ada izin Android yang tidak dipakai.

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
