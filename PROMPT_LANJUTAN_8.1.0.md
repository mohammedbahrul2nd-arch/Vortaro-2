# PROMPT LANJUTAN — Vortaro 8.1.0 (sudah dirilis)
Balas bahasa Indonesia, singkat, hemat token. Ekstrak zip, jalankan `node tests/jalankan.js` (test_tagreport.js kadang gagal acak). Jangan jalankan dedup_pv*.py.
Grammar di Teks: docs/js/teks.js bagian 6, CSS blok "8.1.0 Teks grammar" di docs/css/ui.css, tes test_teks_gram.js.

## Sisa
1. Cek tampilan di browser (belum pernah): penanda, popup, mode gelap, lebar ≤380px; perluas tests/browser_teks.js (klik .vg → popup).
2. Kinerja: render dengan grammar ±0,3–0,5 ms/kalimat vs 0,1 ms (de/nl/en), melebihi target +20% walau kecil secara absolut.
3. Uji teks bertag AI (p.tg) di libDetail & pemutar; pastikan vtRefresh tidak menutup popup terbuka; batas tier konsisten.
4. Cek «勉強しています» → ている (bukan まだ).
