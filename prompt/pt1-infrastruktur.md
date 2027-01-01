# pt1 — Portugis (Brasil): infrastruktur (tanpa isi massal)

> **Lokasi isi (9.30.0):** semua isi ada di `docs/database`; arti tiap kolom dan cara mengedit di `docs/database/BACA-SAYA.md`. Sumber lama di `tools/` (`data_src`, `gsb_src`, `gcl_src`, `*_kosakata.txt`, `grammar.txt`, `kalimat_*.txt`, `vclue_<kode>.json`) dan alat yang membacanya (`gsb_release.py`, `split_ja.py`, `split_pv.py`, `vclue_build.js`, `kalimat_rangka.py`, `a1_bangun.py`, `dedup_*.py`, dan sejenisnya) SUDAH DIHAPUS. Bila masih disebut di bawah, itu catatan riwayat: jangan dicari atau dibuat ulang. Alat sekarang: `pasang_kosakata.py`, `gram_blok.py`, `gram_pecah.py`, `split_umum.py`, `gsb_next.py` + `gsb_build.py`, `gcl_build.py`, `vclue_cari.js` + `vclue_tambah.py`, rilis lewat `rakit.py`.

> **Hak cipta (wajib):** referensi hanya untuk memeriksa kata, pola, dan level. Kalimat, penjelasan, clue, dan soal ditulis sendiri dari nol. Aturan lengkap: `hak-cipta.md`.

> **Sebelum mulai:** baca `prompt/SUDAH-ADA.md`. Pakai ulang yang sudah ada; daftarkan di sana bila membuat yang baru.

> Baca dulu `bahasa-peta-infrastruktur.md`, `bahasa-sekali-jalan.md`, dan `bahasa-baru-dasar.md`. Jika belum tuntas, PERBARUI bagian Progres di file ini (jangan buat file prompt baru). Jika tuntas, hapus file ini.

**Prasyarat:** tidak ada (kosakata sudah terpasang).

## Keputusan dasar
Kode `pt`, nama «Portugis», ragam Brasil (seperti es memakai Meksiko; tanpa «vós», «tu» hanya catatan). Level A1–C2. Suara dan pengenalan `pt-BR`. Ejaan teratur: kolom bacaan IPA seperti fr boleh dikosongkan.

## Pekerjaan (satu butir per batch)
Sudah jadi, JANGAN diulang: `data-pt.js` (lewat baru_build.py; `pt_build.py` TIDAK perlu), suara, tabel verba, nomina/adjektiva.

1. 1 kartu grammar percobaan.
2. Daftarkan di Pustaka/grammar/game (peta §2), tiru es.
3. Deteksi Pustaka (RAWAN): mirip Spanyol. LIBSW.pt: não, você, uma, com, em, mais, então, também + huruf ã õ ç. Tes minimal 30 kalimat tiap bahasa.
4. Highlight: bentuk verba dari `kjPt`, jamak/feminin dari DXP; kontraksi (do, da, no, na, pelo, ao, à) dan enklisis (chamo-me).
5. Pencocokan jawaban memberi peringatan aksen seperti es (é/e, à/a beda arti).
6. Tes `test_portugis.js`.

## Selesai bila
Kartu percobaan benar di Pustaka (tersorot) dan rumpang; teks Spanyol tidak terdeteksi Portugis dan sebaliknya; semua tes lulus.

## Progres
- SUDAH: kartu kosakata, suara pt-BR, bentuk kata.
- BELUM: butir 1–6.
