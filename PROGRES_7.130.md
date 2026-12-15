## PROGRES TUGAS 7.130 (belum dirilis; sw.js masih 7.129.0)

### SELESAI
- **Fase 0 audit**: `audit_pv.py en 3` → 10 kartu (B1 #151–158, B2 #87, #88). Tabel keputusan:
  | Kartu | Keputusan |
  |---|---|
  | B1 #151 COME, #152 GET, #153 GIVE, #154 LOOK, #155 BREAK, #156 PUT, #157 RUN, #158 TAKE | DIPECAH (47 kartu makna; give up/break down/take off dilewati karena sudah ada) |
  | B1 #11 «about to» (BE) | DIBIARKAN: satu konstruksi, satu makna |
  | B1 #149 preposisional, #150 intransitif, #10, #137 | DIBIARKAN: kartu jenis tata bahasa |
  | B1 #278–289 (believe in … insist on) | DIBIARKAN: satu makna per kartu |
  | B1 #211–215 have/make/get/take/give | DIBIARKAN: kartu «light verb» (nomina menentukan arti), bukan phrasal verb |
  | B1 #102, #378; B2 #37, #85 | positif palsu |
  | B2 #84, #86–#90, #87, #88 | DITUNDA ke fase 2 (belum dikerjakan) |
- **Fase 1**: blok baru di akhir `tools/split_en/pv_B1.txt` (penanda «7.130.0»). 8 kartu kategori → 47 kartu makna (8 memakai kartu lama sebagai makna pertama, 39 kartu baru; termasuk tambahan makna `run into（mengalami masalah）`). Judul kartu lama sudah berganti jadi «verba（label）». `split_pv.py` dan `gsb_build.py` sudah dijalankan, galat 0.
- **Fase G**: `phv_add.py` diperbaiki (verba diambil dari judul item untuk blok «Phrasal verb dengan X»; verba SINGLE yang sudah ada tidak ditambah ulang; membaca `tools/split_en/phv_extra.txt`). Game phv 242 → 300 item (+21 dari kartu, +37 dari phv_extra). Dua baris lama dikoreksi manual (`take up`, `run into`: kalimat polisemi tercampur).
- **Dedup gelombang 2**: `tools/dedup_pv2.py` sudah dijalankan: 28 entri kosakata dihapus, 7 konsep dibuang, `docs/js/dedup-pv2.js` (ddqMig, penanda dd6) terpasang di index.html, sw.js SHELL, app.js (blok S.o + merge + onRemote), gram.js gmImpData, vr-store.js BK, tests/load.js. «get on» (naik kendaraan) sengaja TIDAK dihapus dari kosakata (makna berbeda dari «akur»).
- **Tes**: `test_pv_kategori.js` ditambahkan di tests/semua_tes.txt. `node tests/jalankan.js` → SEMUA LULUS: 60 tes.

### BELUM
1. Cek browser opsional (game Phrasal Verb: mode pilih arti/partikel/ketik; item `verba#label`).
2. Tambah verba kosakata ke game bila ingin lebih (37 sudah masuk; sisa ±330 entri kosakata B1 bisa ditambah di phv_extra.txt, ±30–40 per rilis).
3. Fase 2 opsional: B2 #84, #86–#90.
4. Rilis: `python3 tools/gsb_release.py "<ringkasan>" 7.130.0` (otomatis: build, versi, CHANGELOG, tes, PROMPT_LANJUTAN_7.130.0.md, zip). Pastikan CHANGELOG hanya SATU entri 7.130.0 dan masukkan tabel keputusan di atas.
5. Laporan akhir: kartu kategori dipecah 8 → 47 kartu (39 baru), game 242 → 300, kosakata dihapus 28 entri (+7 konsep), daftar dilewati beserta alasan (lihat tabel).

### Jangan diulang
- `dedup_pv2.py` bersifat sekali jalan (sudah ada dedup-pv2.js); jangan jalankan lagi.
- Jangan ganti judul kartu hasil pecahan (key kartu baru = judul; mengganti judul membuat kartu yatim). Untuk mengubah judul, ekstrak ulang zip dasar 7.129.0 lalu ulangi pipeline.
- Urutan bila mengulang dari zip 7.129.0: salin pv_B1.txt, phv_add.py, phv_extra.txt, dedup_pv2.py → `split_pv.py` → `gsb_build.py` → `phv_add.py` → koreksi manual 2 baris game → `dedup_pv2.py` → pasang dd6.
