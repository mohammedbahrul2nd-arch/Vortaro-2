PROMPT LANJUTAN — Adaptasi Level (Vortaro 8.11.2 → 8.11.3)
Lampirkan `vortaro-pwa-8_11_2.zip`, ekstrak, `node tests/jalankan.js --ekstrak` lalu `node tests/jalankan.js` (harus «SEMUA LULUS: 74 tes»). Baca CHANGELOG 8.11.2. Hanya `docs/js/adapt.js` (+ versi, GM_NEWS, CHANGELOG, tes; harness: tests/adapt_harness.js daftar ekspor). Free plan: bertahap, tanpa subagen, balasan maks ~6 baris. Selesai tes: `--pak`.
Selesai: 8.11.2 sidik jari kartu (adGIdx/adGScore/adGMatch/adGCards), gerbang ja/en · 8.11.1 pola otomatis en/nl · 8.11.0 ja/zh otomatis.
Usul 8.11.3
1. Panel UI «Grammar di teks ini» di hasil pindai memakai `adGCards` (nama kartu, level, status belajar, tombol buka kartu; label «mungkin» untuk yang tidak yakin).
2. Naikkan presisi zh/en/nl/eo: gabungkan skor sidik jari dengan jangkar nama kartu dan pola AD_GP; ukur ulang LOO (/tmp/loo.js gaya tes) sebelum menambah gerbang.
3. Uji dengan 2-3 jawaban AI sungguhan (naik/turun) dari pengguna; putuskan selisih level di CHANGELOG 8.11.1.
