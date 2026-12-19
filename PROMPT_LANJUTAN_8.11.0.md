# PROMPT LANJUTAN — Adaptasi Level (Vortaro 8.11.0 → 8.11.1)
Lampirkan `vortaro-pwa-8_11_0.zip`, ekstrak, jalankan `node tests/jalankan.js` (harus «SEMUA LULUS: 74 tes»). Baca CHANGELOG 8.11.0. Hanya `docs/js/adapt.js` (+ versi, GM_NEWS, CHANGELOG, tes). Claude FREE PLAN: bertahap, TANPA subagen, balasan maks ~6 baris; kirim zip + PROMPT baru ke /mnt/user-data/outputs/ sebelum token habis.
Prinsip: arah naik/turun OTOMATIS; TANPA target persen; awalan `ad`. Tes: `--ekstrak` dulu, tambah ke tests/test_adapt_gram.js, `--pak` sesudahnya.

## Selesai (jangan diulang)
8.11.0: pola otomatis ja/zh dari kartu (+601), sinonim arti, delta grammar · 8.10.4: although B1 tidak ditandai + saringan padanan melingkar (hasil uji jawaban gaya-AI buatan Claude) · 8.10.3: pola eo/C1 (+11) + toleransi grammar +1 mode naik · 8.10.2: AD_GP 47→76 pola · 8.10.1: panel naik menampilkan padanan grammar · 8.10.0: padanan tata bahasa via arti Indonesia (adGMap/adGLink/adGEq/adGramLow/adGLadder/adGPivot), clue konteks pada padanan kata.

## Usul 8.11.1
1. (opsional) periksa level pola baru yang janggal; tambah pola C2 bila ada.
2. Uji dengan jawaban AI SUNGGUHAN (naik dan turun): pengguna menempelkan 2–3 jawaban nyata; catat format yang meleset dan apakah AI memakai padanan grammar. Ini satu-satunya tugas yang tersisa.
3. (data) periksa level `on time` (C1 janggal) dan kata serupa via alur kosakata, bukan kode.
4. Selaraskan level pola tulisan tangan dengan level kartu database bila berbeda (mis. zh 虽然…但是: manual HSK 4, kartu HSK 2); buat laporan dulu, jangan ubah massal.
5. Pola otomatis untuk de/nl/en dari kartu bertipe preposisi/konjungsi (nama pendek berhuruf kecil); ukur presisi seperti 8.11.0 (tes ratePct) sebelum mengaktifkan.
