# ar1 — Arab MSA: infrastruktur (tanpa isi massal)

> **Lokasi isi (9.30.0):** semua isi ada di `docs/database`; arti tiap kolom dan cara mengedit di `docs/database/BACA-SAYA.md`. Sumber lama di `tools/` (`data_src`, `gsb_src`, `gcl_src`, `*_kosakata.txt`, `grammar.txt`, `kalimat_*.txt`, `vclue_<kode>.json`) dan alat yang membacanya (`gsb_release.py`, `split_ja.py`, `split_pv.py`, `vclue_build.js`, `kalimat_rangka.py`, `a1_bangun.py`, `dedup_*.py`, dan sejenisnya) SUDAH DIHAPUS. Bila masih disebut di bawah, itu catatan riwayat: jangan dicari atau dibuat ulang. Alat sekarang: `pasang_kosakata.py`, `gram_blok.py`, `gram_pecah.py`, `split_umum.py`, `gsb_next.py` + `gsb_build.py`, `gcl_build.py`, `vclue_cari.js` + `vclue_tambah.py`, rilis lewat `rakit.py`.

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

> Baca dulu `bahasa-peta-infrastruktur.md`, `bahasa-sekali-jalan.md`, dan `bahasa-baru-dasar.md`. Jika belum tuntas, PERBARUI bagian Progres di file ini (jangan buat file prompt baru). Jika tuntas, hapus file ini.

**Prasyarat:** tidak ada (kosakata sudah terpasang).

## Keputusan dasar
Kode `ar`, nama «Arab», ragam fusha (MSA), bukan dialek. Level A1–C2. Suara dan pengenalan `ar-SA` (cadangan `ar`).
Kata disimpan BERHARAKAT penuh; kolom 2 = transliterasi Latin konsisten (ā ī ū, ṣ ḍ ṭ ẓ, ḥ, kh, gh, ʿ, ʾ). Pengaturan tampil/sembunyi untuk harakat dan untuk transliterasi.

## Pekerjaan (satu butir per batch)
Sudah jadi, JANGAN diulang: `data-ar.js` (lewat baru_build.py), suara, kanan-ke-kiri dan ukuran huruf di kartu, romanisasi otomatis, tabel verba.

1. 1 kartu grammar percobaan.
2. Normalisasi (satu fungsi untuk semua pencocokan): buang harakat dan tatwil; samakan أ إ آ → ا, ى → ي, ة → ه HANYA untuk pencarian.
3. Pemecahan kata (RAWAN): harakat adalah `\p{M}`; regex `\p{L}+` di app.js/pustaka.js/gram.js/teks.js memotong kata berharakat. Pakai `[\p{L}\p{M}]` di jalur `ar`; bahasa lain tidak boleh berubah.
4. Sorot dua warna (RAWAN): memecah kata jadi beberapa span dapat memutus sambungan huruf. Uji di Android; bila putus, sorot seluruh kata.
5. Daftarkan di Pustaka/grammar/game (peta §2). `libArSets`: lepas awalan (ال و ف ب ك ل س) dan pronomina menempel; bentuk verba dari `kjAr`, jamak/dual dari DXA; jangan menebak akar.
6. Pengaturan sembunyikan harakat. Permainan berbasis huruf: uji; matikan bila tidak bisa benar.
7. Arah `dir="auto"` di rumpang, Pustaka, game, editor (kartu kosakata sudah).
8. Tes `test_arab.js` (normalisasi, awalan menempel, tanpa false positive).

## Selesai bila
- Kartu percobaan benar di Pustaka (tersorot), rumpang, dan permainan, huruf tetap tersambung.
- Semua tes lulus, tampilan bahasa lain tidak berubah.

## Progres
- SUDAH: kartu kosakata, suara ar-SA, kanan-ke-kiri di kartu.
- BELUM: butir 1–8. Tampilan belum diuji di HP Android asli.
