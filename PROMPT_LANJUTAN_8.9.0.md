# PROMPT — Lanjutkan Adaptasi Level (Vortaro 8.9.0)
Lampirkan `vortaro-pwa-8_9_0.zip`, ekstrak, jalankan `node tests/jalankan.js` (harus «SEMUA LULUS: 73 tes»). Baca CHANGELOG 8.9.0 dan 8.8.x.
Uji peramban (opsional): `cd docs && python3 -m http.server 8765 &` lalu `node tests/browser_adapt.js` (Playwright). Belum dijalankan untuk 8.9.0: periksa kartu pindai mode naik, tombol «Naikkan lagi», viewport 320 px.
Claude FREE PLAN: bertahap, TANPA agen/subagen, balasan singkat (maks ~6 baris). Tiap tahap: naikkan versi (docs/sw.js VERSION = GM_VER di docs/js/gram.js, GM_NEWS, CHANGELOG), tes di tests (`--ekstrak` dulu, `--pak` sesudahnya), zip ulang, salin zip + prompt baru ke /mnt/user-data/outputs/.
Prinsip: TANPA TARGET PERSEN (persen hanya info). Awalan `ad`; tanpa tabrakan global; field `S` baru opsional, tidak ikut ekspor. Arah naik/turun OTOMATIS dari level pilihan (tanpa pengaturan tambahan).
Selesai 8.9.0: mode NAIK (adDirOf, adUpScan, adUpGoal, adBad «lo», adUpRes). 
Ide berikutnya: (1) uji dengan jawaban AI sungguhan untuk mode naik; (2) kata sasaran lebih relevan topik (database belum punya kategori); (3) tambah AD_GP untuk nl/eo/zh agar pola pita terdeteksi; (4) tombol «Pakai level X» saat teks jauh lebih mudah dari level.
