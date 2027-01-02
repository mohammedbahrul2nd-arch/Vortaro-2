# Vortaro: baca ini dulu

Aplikasi kartu hafalan untuk orang Indonesia. Kode di `docs/`, tugas di `prompt/`. **Kosakata, grammar, kalimat, soal game, dan clue: `docs/database/`** (satu-satunya tempat; baca `docs/database/BACA-SAYA.md`). Pindah ke Supabase: `prompt/database-supabase.md`.

## Mulai kerja
1. Baca `prompt/SUDAH-ADA.md` (yang sudah ada) dan `prompt/STATUS.md` (angka terbaru), lalu berkas tugasnya dari tabel di `prompt/README.md`.
2. `node tests/jalankan.js` harus SEMUA LULUS.
3. Pemilik sering meminta «+1.000 kosakata» atau «+50 grammar» di bahasa baru yang paling sedikit, kata khas, dan lanjutan polyglot: resepnya sudah ada (`prompt/README.md`), skripnya di `tools/pembuat/`. Pemilik menulis **«buatkan kosakata level X»**, «periksa level», atau «cocokkan dengan ujian»: kerjakan `prompt/kosakata-level.md` langsung.
4. Pemilik menulis **«kembangkan game X di bahasa Y»** (atau «buat game …»): kerjakan `prompt/game-baru.md` langsung, tanpa meminta rincian.
5. Pemilik menulis «kerjakan», «ya», atau «lanjutkan»: teruskan pekerjaan terakhir sampai selesai tanpa bertanya lagi. Pesan baru di tengah kerja = tambahan tugas, kecuali ia berkata berhenti.

## Menutup kerja
1. Perbarui prompt: baris di `prompt/SUDAH-ADA.md` untuk fitur atau alat baru, «Sisa» di berkas tugas, keputusan baru di bawah ini. Angka tidak ditulis tangan.
2. Satu kalimat di `GM_NEWS` (`docs/js/gram.js`) bila pengguna melihat perubahannya.
3. `python3 tools/rakit.py "ringkasan" [versi]`: memeriksa, menguji di browser, menaikkan versi, menulis STATUS, membuat ZIP + HTML di `/home/claude/out` (±5–10 menit, bersama pembuat data ±30 menit lewat `tools/pembuat/rilis.sh`; jangan mengubah proyek selama berjalan; folder itu tidak boleh berisi folder lain). Coba tanpa rilis: `python3 tools/rakit.py --cek`. Gagal sesudah versi naik: hapus baris teratas CHANGELOG sebelum mengulang.
4. Kirim ZIP dan HTML.

## Keputusan pemilik (jangan ditanyakan lagi)
- **Folder database** (1 Jan 2027): aplikasi membaca isi langsung dari `docs/database` (JSON), tanpa salinan lain; nanti dipindah ke Supabase. Pemindahannya sudah selesai. Sekarang masih pengembangan, akses bebas; setelah launching hanya developer yang boleh membuka database. Rinciannya: `prompt/database-supabase.md`.
- **Bahasa lama** (en nl de eo ja zh) dibuat dengan hati-hati: datanya (kosakata, kartu, kalimat, sorotan) TIDAK diubah tanpa izin. Pengecualian yang sudah diizinkan: memecah kartu grammar (satu kartu = satu pola, `prompt/pecah-makna-grammar.md`). Perbaikan tampilan aplikasi boleh berlaku untuk semua bahasa.
- **Bahasa baru** (fr es ko ru tr tl pt ar) buatan AI: boleh diperiksa dan dibetulkan. Spanyol = Meksiko, Portugis = Brasil, Arab = MSA.
- Level mengikuti ujian aslinya (sumber dan cara membukanya: `prompt/kosakata-level.md` §4); yang tidak cocok dibetulkan DAN kata resmi yang belum ada sekalian ditambahkan. Kerjakan **level terendah sampai lengkap di semua bahasa baru dulu**, baru naik level (A1 dan A2 sudah lengkap di semuanya; grammar B1 juga sudah ada di semuanya; berikutnya B2. Korea sudah sampai TOPIK 4, Tagalog sebagian B2).
- **Hak cipta:** referensi hanya untuk memeriksa kata, nama pola, dan level. Kalimat, penjelasan, clue, dan soal SELALU ditulis sendiri dari nol; berkas sumber tidak masuk proyek (`prompt/hak-cipta.md`).
- **Setiap kartu grammar, semua bahasa, punya penjelasan dari sudut pandang orang Indonesia** (bahasa sehari-hari dan sosial budaya). Kartu baru tanpa itu ditolak pemeriksa (`tools/pov_pasang.py`).
- **Semua bahasa punya level A0**: huruf, cara baca, pengucapan. Aturan baca ditaruh di A0, bukan di A1.
- **Satu kartu grammar = satu makna** (`prompt/pecah-makna-grammar.md`). Sisi belakangnya: rumus, kegunaan, dan yang perlu diingat di atas contoh.
- Flashcard: petunjuk membedakan kata tanpa membocorkan jawaban; 4 tombol nilai, lalu «Ingat, tapi ada yang kurang» satu baris; tindakan lain di «Lainnya untuk kartu ini». Menjawab dengan mengetik atau bicara bisa diatur persennya, bawaannya mati, dan selalu ada tombol lewati.
- Bagian tampilan yang jarang dipakai boleh dilipat atau disembunyikan supaya layar ringkas, tetapi tidak dihapus.
- Grammar bahasa baru SELALU: 15 kalimat per kartu dan sorotan **dua warna** di kalimat asing DAN artinya, juga di 3 contoh pada kartu.
- Warna harus benar **sebelum kartu dibuka** dan sesudahnya, di mode gelap dan terang.
- Navigasi 5 menu (Beranda, Kartu, Games, Materi, Saya) dengan submenu; UI boleh dirombak asal **tidak ada fitur yang dipangkas** dan progres lama aman (`python3 tools/cek_progres.py <docs versi lama>`).
- Kalimat di kartu bergaya Todai: setiap kata bisa diketuk, muncul kartu kamus kecil, dan padanannya di arti Indonesia tersorot. Kartu kamus tidak boleh menutupi kalimat dan artinya, dan mengetuk kata tidak boleh membuka jawaban.
- Materi (Grammar dan Kosakata) harus enak untuk BELAJAR dan tidak berantakan: satu kolom, urutan tetap, tanpa kotak bertumpuk, alat dan catatan sumber dilipat (1 Jan 2027).
- Tampilan: tenang, biru tua logo + hijau bintang, tanpa gradasi; ikon garis, bukan emoji, untuk menu.
- **Prioritas: pengguna dengan kondisi ideal.** Tampilan bawaan tetap ringkas dan cepat; bantuan untuk kebutuhan khusus hanya muncul bila dinyalakan di Kenyamanan. Yang boleh berlaku untuk semua: kontras, nama untuk pembaca layar, bidang sentuh yang diperluas tanpa mengubah tampilan.
- Pengguna gaptek tidak boleh kebingungan: kata sehari-hari, satu tombol utama per layar, tanpa istilah teknis; panduannya di «Bantuan».
- ID kartu dan urutan kartu tidak boleh berubah (jadwal hafalan pengguna menempel di sana). Kartu baru hanya di akhir level.

- HTML tunggal harus benar-benar sama dengan ZIP (`tools/cek_html.py`, otomatis di rakit).
- Nama pengaturan jadwal di `S.o` (gr fmin nl rl gi ei se eb hi ni im mx lch xn xr ls rs) TIDAK BOLEH dipakai modul lain. Pada 9.0.0–9.22.0 `S.o.hi` tertimpa Beranda dan merusak jarak ulang; dijaga `test_jadwal_rusak`, dipulihkan `fcPulihOto`.
- Lencana: sebagian benar-benar tersembunyi sampai didapat (`UMPET`), urutan tampil dari yang paling penting untuk hafalan (`URUT`), keduanya di `docs/js/lencana.js`. Lencana baru yang kebetulan atau hanya menghitung banyaknya jawaban masuk `UMPET`.
- Lencana hari bahasa (mis. Hari Bahasa Rusia) hanya didapat dengan menjawab kartu bahasa itu di harinya; lencana yang sudah didapat tidak dicabut (kolom `bahasa` tabel `hari` di `docs/database/lencana.json`).
- Pengguna baru memilih BEBERAPA bahasa, lalu level untuk masing-masing bahasa.
- Logo V + bintang hijau tidak diganti; animasi pembuka mewakili semua bahasa.
- Update hanya diterima bila tidak menimbulkan error dan progres lama tidak hilang. Cadangan lama harus tetap bisa dibuka; bila format berubah, sediakan pemindahannya.
- Uji seperlunya: bug ditemukan = langsung dibetulkan lalu uji bagian itu, bukan menguji terus. Perubahan flashcard, Pustaka, dan Materi diuji juga di HP lemah (browser diperlambat 4×) dengan cadangan berisi data nyata.
- Semua isi prompt AI, teks bawaan, dan ikon harus seragam dan natural di 14 bahasa; fitur baru berlaku untuk semua bahasa, bukan sebagian.
- Berkas Excel dan cadangan milik pemilik tidak pernah disimpan di proyek. Kunci `service_role`, sandi, dan kunci tanda tangan tidak pernah ditulis di aplikasi, repositori, atau chat.
- Aplikasi belum dijual sampai asal isi en dan nl jelas (`prompt/hak-cipta.md`).

## Cara menjawab pemilik
Bahasa Indonesia, singkat (dibaca di HP), hasil dulu, tanpa istilah teknis. Sebut jujur apa yang belum selesai dan bahwa isi bahasa baru belum diperiksa penutur asli.
