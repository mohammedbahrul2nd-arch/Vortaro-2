# ko2 — Korea: kosakata (kekhasan bahasa)

> **Lokasi isi (9.30.0):** semua isi ada di `docs/database`; arti tiap kolom dan cara mengedit di `docs/database/BACA-SAYA.md`. Sumber lama di `tools/` (`data_src`, `gsb_src`, `gcl_src`, `*_kosakata.txt`, `grammar.txt`, `kalimat_*.txt`, `vclue_<kode>.json`) dan alat yang membacanya (`gsb_release.py`, `split_ja.py`, `split_pv.py`, `vclue_build.js`, `kalimat_rangka.py`, `a1_bangun.py`, `dedup_*.py`, dan sejenisnya) SUDAH DIHAPUS. Bila masih disebut di bawah, itu catatan riwayat: jangan dicari atau dibuat ulang. Alat sekarang: `pasang_kosakata.py`, `gram_blok.py`, `gram_pecah.py`, `split_umum.py`, `gsb_next.py` + `gsb_build.py`, `gcl_build.py`, `vclue_cari.js` + `vclue_tambah.py`, rilis lewat `rakit.py`.

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

> **Alur, sumber level, dan sisa pekerjaan ada di `kosakata-level.md`.** Berkas ini hanya kekhasan bahasanya.

> Baca dulu `bahasa-peta-infrastruktur.md`, `bahasa-sekali-jalan.md`, dan `bahasa-baru-dasar.md`. Jika belum tuntas, PERBARUI bagian Progres di file ini (jangan buat file prompt baru). Jika tuntas, hapus file ini.

**Prasyarat:** tidak ada (kosakata sudah terpasang).

## Pekerjaan
Kosakata TOPIK 1 SUDAH ditulis dan dipasang. Jangan mengulang batch percobaan.

1. Tabel verba SUDAH ada di `docs/js/konjug.js` (dibangkitkan saat tampil). Jangan buat skrip atau tabel bentuk verba baru; kata kerja tak teratur yang belum dikenali cukup ditambahkan ke daftar pengecualian di berkas itu.
2. Nomina: kata bantu bilangan TOPIK 1 SUDAH ada di `docs/js/satuan.js`; jamak tidak perlu.
3. Tidak ada penyambungan kode yang perlu dikerjakan untuk verba.
4. Lengkapi clue yang kurang; tinjau daftar (오빠/언니/형/누나).

## Kasus wajib diperiksa
Konjugasi tak teratur ㅂ ㄷ ㄹ 르 ㅅ ㅎ 으; 하다/되다; honorifik (드시다, 주무시다, 계시다); bilangan asli vs Sino-Korea; homonim (눈, 배, 밤, 말); perubahan bunyi pada romanisasi (liaison, nasalisasi, aspirasi).

## Selesai bila
- Bentuk kata yang perlu sudah tampil di kartu, pengecualian punya tes, semua tes lulus.

## Progres
- SUDAH: `tools/ko_src/TOPIK1_kosakata.txt` (863 konsep) terpasang.
- SUDAH: tabel verba (konjug.js). BELUM: tinjauan pemilik/penutur. Daftar mengikuti konsep A1 aplikasi, bukan daftar resmi TOPIK.
- 8.12.164: TOPIK 2 disusun (415 kata, daftar resmi 초급) + 55 kata dasar; 22 kata 중급 pindah ke TOPIK 3; konjugasi ㅎ (하얘요), 피다/비다, 잘생기다, dan perintah pada kata sifat dibetulkan.
