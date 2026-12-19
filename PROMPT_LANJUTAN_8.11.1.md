PROMPT LANJUTAN — Adaptasi Level (Vortaro 8.11.1 → 8.11.2)
Lampirkan `vortaro-pwa-8_11_1.zip`, ekstrak, `node tests/jalankan.js` (harus «SEMUA LULUS: 74 tes»). Baca CHANGELOG 8.11.1. Hanya `docs/js/adapt.js` (+ versi, GM_NEWS, CHANGELOG, tes). Free plan: bertahap, tanpa subagen, balasan maks ~6 baris. Tes: `--ekstrak` dulu, edit tests/test_adapt_gram.js, `--pak` sesudahnya.
Selesai: 8.11.1 pola otomatis en/nl + pola de + laporan selisih level · 8.11.0 ja/zh otomatis.
Usul 8.11.2
1. Uji dengan 2-3 jawaban AI SUNGGUHAN (naik dan turun) dari pengguna; catat format yang meleset dan apakah AI memakai padanan grammar.
2. Putuskan selisih level di laporan CHANGELOG 8.11.1 (mis. zh 虽然…但是 HSK4 vs kartu HSK2), lalu ubah level AD_GP satu per satu.
3. Pola otomatis eo, pola C2, dan periksa data `on time` (C1 janggal) lewat alur kosakata.
