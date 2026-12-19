# PROMPT LANJUTAN — Adaptasi Level (Vortaro 8.9.4 → 8.9.5)
Lampirkan `vortaro-pwa-8_9_4.zip`, ekstrak, jalankan `node tests/jalankan.js` (harus «SEMUA LULUS: 73 tes»). Baca CHANGELOG 8.9.4. Hanya `docs/js/adapt.js` (+ versi, GM_NEWS, CHANGELOG, tes). Claude FREE PLAN: bertahap, TANPA subagen, balasan maks ~6 baris; kirim zip + PROMPT baru ke /mnt/user-data/outputs/ sebelum token habis.
Prinsip: arah naik/turun OTOMATIS dari level pilihan (tanpa pengaturan baru); TANPA target persen; awalan `ad`; tanpa tabrakan global. Tes: `--ekstrak` dulu, tambah ke tests/test_adapt_naik.js, `--pak` sesudahnya. Uji peramban: `cd docs && python3 -m http.server 8765 &` lalu `node tests/browser_adapt.js` (Playwright/Chromium tersedia; 81 asersi lulus).

## Selesai (jangan diulang)
8.9.1: upm per putaran, batas panjang naik, ambang «terlalu mudah», adUnWarn, meter bandPct, uji peramban · 8.9.2: de bin/bist/seid, partisip kuat/zu, nama negara ja/zh · 8.9.3: toleransi 1 kata +1 level di mode naik (kalimat >=8 kata); ja kana-berat dan adVet level jauh sudah benar · 8.9.4: adFixPrompt memuat contoh kata pita untuk kalimat «terlalu mudah».

## Temuan sisa (usul 8.9.4)
1. (data, belum dikerjakan) Tambah kata umum yang hilang di database (en quick, de entscheiden/wegziehen, eo reformo) lewat alur kosakata baru, dan periksa level janggal (en reconsider C2, ja 終わる N2) — data, bukan kode.
2. Uji dengan jawaban AI SUNGGUHAN di mode naik dan turun (tempel ke aplikasi, catat format yang meleset).
3. Pertimbangkan tolerance serupa untuk pola tata bahasa +1 level (zh 以便 HSK6 di HSK4 = +2, tetap ditandai).

## Batas yang sudah diketahui (jangan dikerjakan sekarang)
Kata sasaran tidak tahu topik (database tanpa kategori); padanan «bisa dinaikkan» sering kosong; AD_GP kosong untuk bahasa tertentu sehingga pola pita tak terdeteksi.

Selesai: naikkan versi 8.9.5 (docs/sw.js VERSION = GM_VER di gram.js, GM_AT, GM_NEWS, CHANGELOG), tes lulus, zip `vortaro-pwa-8_9_5.zip` + PROMPT_LANJUTAN_8.9.5.md ke /mnt/user-data/outputs/.
