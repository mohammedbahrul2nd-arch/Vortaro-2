# PROMPT LANJUTAN — Adaptasi Level (Vortaro 8.9.3 → 8.9.4)
Lampirkan `vortaro-pwa-8_9_3.zip`, ekstrak, jalankan `node tests/jalankan.js` (harus «SEMUA LULUS: 73 tes»). Baca CHANGELOG 8.9.3. Hanya `docs/js/adapt.js` (+ versi, GM_NEWS, CHANGELOG, tes). Claude FREE PLAN: bertahap, TANPA subagen, balasan maks ~6 baris; kirim zip + PROMPT baru ke /mnt/user-data/outputs/ sebelum token habis.
Prinsip: arah naik/turun OTOMATIS dari level pilihan (tanpa pengaturan baru); TANPA target persen; awalan `ad`; tanpa tabrakan global. Tes: `--ekstrak` dulu, tambah ke tests/test_adapt_naik.js, `--pak` sesudahnya. Uji peramban: `cd docs && python3 -m http.server 8765 &` lalu `node tests/browser_adapt.js` (Playwright/Chromium tersedia; 81 asersi lulus).

## Selesai di 8.9.2 (jangan diulang)
Uji ujung-ke-ujung 8 skenario (jawaban AI simulasi): bin/bist/seid de, partisip kuat/zu de, nama negara ja/zh, peringatan palsu adVet de. Skrip uji: ganti jawaban di tests (lihat CHANGELOG 8.9.3).

## Selesai di 8.9.1 (jangan diulang)
1 upm dihitung ulang tiap putaran dari AD.orig; handler chgL/chgLv/sugLv memanggil adRun · 2 adMaxLen(L,ti,up): naik +50%, dicabut t>=.6 · 3 «terlalu mudah»: nK>=3, atau nK>=2 / ja nK>=1 bila semua kata dikenal (!unN); 12 kalimat B2 baik 0 salah-tanda · 4 adUnWarn («Kata belum ada di database, cek manual») + tes adVet · 5 meter naik = bandPct · 6 peramban teruji (bagian 3 di browser_adapt.js).

## Temuan sisa (usul untuk 8.9.2, urut prioritas)
1. Kalimat B2 baik en/zh yang memuat kata C1 di database ditandai «di atas level» (mis. en «Although the company had expected profits to rise…», zh 虽然…怀疑…效果). Periksa daftar kata penyebab; pertimbangkan toleransi: 1 kata level target+1 per kalimat panjang tidak dihitung bermasalah di mode naik (tanpa target persen).
2. ja kalimat kana-berat dengan kata tak dikenal (unN>0) tidak pernah ditandai «terlalu mudah» (sengaja, hindari salah-tanda); cek apakah kata hiragana umum (たべます, いきます) masuk database sebagai kata berlevel.
3. adUnWarn memakai now.un; kata dalam KOSAKATA BARU berlevel salah (AI memberi «B2» pada kata C1) belum terdeteksi — usul: bandingkan dengan level kata serupa/stem di database bila ada.
4. Uji dengan jawaban AI SUNGGUHAN (bukan tiruan) di mode naik; label berbahasa lain («Meaning:») sudah ditangani sejak 8.8.9.

## Batas yang sudah diketahui (jangan dikerjakan sekarang)
Kata sasaran tidak tahu topik (database tanpa kategori); padanan «bisa dinaikkan» sering kosong; AD_GP kosong untuk bahasa tertentu sehingga pola pita tak terdeteksi.

Selesai: naikkan versi 8.9.4 (docs/sw.js VERSION = GM_VER di gram.js, GM_AT, GM_NEWS, CHANGELOG), tes lulus, zip `vortaro-pwa-8_9_4.zip` + PROMPT_LANJUTAN_8.9.4.md ke /mnt/user-data/outputs/.
