# tl2 — Tagalog: kosakata (kekhasan bahasa)

> **Lokasi isi (9.30.0):** semua isi ada di `docs/database`; arti tiap kolom dan cara mengedit di `docs/database/BACA-SAYA.md`. Sumber lama di `tools/` (`data_src`, `gsb_src`, `gcl_src`, `*_kosakata.txt`, `grammar.txt`, `kalimat_*.txt`, `vclue_<kode>.json`) dan alat yang membacanya (`gsb_release.py`, `split_ja.py`, `split_pv.py`, `vclue_build.js`, `kalimat_rangka.py`, `a1_bangun.py`, `dedup_*.py`, dan sejenisnya) SUDAH DIHAPUS. Bila masih disebut di bawah, itu catatan riwayat: jangan dicari atau dibuat ulang. Alat sekarang: `pasang_kosakata.py`, `gram_blok.py`, `gram_pecah.py`, `split_umum.py`, `gsb_next.py` + `gsb_build.py`, `gcl_build.py`, `vclue_cari.js` + `vclue_tambah.py`, rilis lewat `rakit.py`.

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

> **Alur, sumber level, dan sisa pekerjaan ada di `kosakata-level.md`.** Berkas ini hanya kekhasan bahasanya.

> Baca dulu `bahasa-peta-infrastruktur.md`, `bahasa-sekali-jalan.md`, dan `bahasa-baru-dasar.md`. Jika belum tuntas, PERBARUI bagian Progres di file ini (jangan buat file prompt baru). Jika tuntas, hapus file ini.

**Prasyarat:** tidak ada (kosakata sudah terpasang).

## Pekerjaan
Kosakata A1, data aspek, dan tabel verba di kartu SUDAH selesai. Jangan mengulang batch percobaan, menulis ulang bentuk, atau membuat tampilan tabel baru.

1. Tanda tekanan/glotal di kolom bacaan (hanya yang diyakini atau sudah dicek kamus).
2. Tinjauan penutur, termasuk pilihan fokus tiap verba.
3. Verba baru: bila mag-/um- teratur cukup tambah ke daftar MAG/UM di `tools/tl_bentuk.py`; selain itu tulis di O; yang tak beraspek di TETAP.
4. Imperatif teratur sama dengan bentuk dasar: tidak perlu kolom.

## Kasus wajib diperiksa
Tekanan/glotal pembeda arti (báka/baká, áso/asó); palsu kawan dengan Indonesia (mis. «langit» sama arti, «bangka» = perahu): verifikasi tiap pasangan sebelum dijadikan clue; serapan Spanyol dan Inggris; bilangan asli vs Spanyol (jam dan harga); po/opo.

## Selesai bila
- Bentuk kata yang perlu sudah tampil di kartu, pengecualian punya tes, semua tes lulus.

## Progres
- SUDAH: `tools/tl_src/A1_kosakata.txt` (863 konsep), DXL 129 verba.
- BELUM: tanda tekanan, tinjauan penutur, bentuk fokus kedua.
- 8.12.164–165: A1 650, A2 693 kata. Bentuk aspek verba baru di `tools/tl_src/verba_A2.txt` (`kata|akar|fokus|selesai|berlangsung|akan` atau `kata|TETAP`).
- Tidak ada daftar level resmi. Perlu ditinjau penutur: suki, kahit saan, lipad, gabay.
