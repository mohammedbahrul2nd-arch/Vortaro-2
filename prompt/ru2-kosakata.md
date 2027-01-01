# ru2 — Rusia: kosakata (kekhasan bahasa)

> **Lokasi isi (9.30.0):** semua isi ada di `docs/database`; arti tiap kolom dan cara mengedit di `docs/database/BACA-SAYA.md`. Sumber lama di `tools/` (`data_src`, `gsb_src`, `gcl_src`, `*_kosakata.txt`, `grammar.txt`, `kalimat_*.txt`, `vclue_<kode>.json`) dan alat yang membacanya (`gsb_release.py`, `split_ja.py`, `split_pv.py`, `vclue_build.js`, `kalimat_rangka.py`, `a1_bangun.py`, `dedup_*.py`, dan sejenisnya) SUDAH DIHAPUS. Bila masih disebut di bawah, itu catatan riwayat: jangan dicari atau dibuat ulang. Alat sekarang: `pasang_kosakata.py`, `gram_blok.py`, `gram_pecah.py`, `split_umum.py`, `gsb_next.py` + `gsb_build.py`, `gcl_build.py`, `vclue_cari.js` + `vclue_tambah.py`, rilis lewat `rakit.py`.

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

> **Alur, sumber level, dan sisa pekerjaan ada di `kosakata-level.md`.** Berkas ini hanya kekhasan bahasanya.

> Baca dulu `bahasa-peta-infrastruktur.md`, `bahasa-sekali-jalan.md`, dan `bahasa-baru-dasar.md`. Jika belum tuntas, PERBARUI bagian Progres di file ini (jangan buat file prompt baru). Jika tuntas, hapus file ini.

**Prasyarat:** tidak ada (kosakata sudah terpasang).

## Pekerjaan
Kosakata A1, data bentuk, dan tabel verba di kartu SUDAH selesai. Jangan mengulang batch percobaan, menulis ulang bentuk, atau membuat tampilan tabel baru.

1. Tinjauan penutur: tekanan dan pilihan pasangan aspek (belum diperiksa kamus).
2. Betulkan kartu yang kelas katanya tak cocok dengan konsep (mis. интересный di konsep verba, болеть di konsep adjektiva).
3. Kata baru: tambah baris di `bentuk_{n,v,a}.txt`, lalu `python3 -I tools/ru_cek_bentuk.py` (perlu pymorphy3).

## Kasus wajib diperiksa
Tekanan berpindah; nomina hanya jamak; tak berubah (кофе, метро); kata kerja gerak (идти/ходить, ехать/ездить); bentuk suplétif (человек/люди); palsu kawan.

## Selesai bila
- Bentuk kata yang perlu sudah tampil di kartu, pengecualian punya tes, semua tes lulus.

## Progres
- SUDAH: `tools/ru_src/A1_kosakata.txt` (863 konsep), transliterasi, `bentuk_{n,v,a}.txt` (474 nomina, 122 verba, 89 adjektiva).
- BELUM: tinjauan penutur; kartu kelas kata tak cocok. Level diaudit di 8.12.142 (`tools/level_baru.txt`) terhadap daftar Kelly, belum terhadap leksikon minimum TORFL resmi.
- 8.12.164: A2 (448 kata, Kelly), 56 kata lama ternyata A1 dan dipindah; `bentuk_*` diperiksa pymorphy3 (tekanan tetap belum bisa diperiksa alat).
- Komparatif «-» tampil sebagai бо́лее + kata dasar: kurang tepat untuk старший, младший, единственный.
