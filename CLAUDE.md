# Vortaro: baca ini dulu

Aplikasi kartu hafalan untuk orang Indonesia. Kode di `docs/`, tugas di `prompt/`. **Kosakata, grammar, kalimat, soal game, dan clue: `docs/database/`** (satu-satunya tempat; baca `docs/database/BACA-SAYA.md`). Sisa pemindahan: `prompt/database-supabase.md`.

## Mulai kerja
1. `node tests/jalankan.js` harus SEMUA LULUS.
2. Baca `prompt/SUDAH-ADA.md`, lalu prompt tugasnya (kode di `prompt/README.md`).
3. Grammar bahasa baru: `python3 tools/cek_kalimat_baru.py --status` menunjukkan level yang belum punya kalimat.

4. Pemilik menulis **«buatkan kosakata level X»**, «periksa level», atau «cocokkan dengan ujian»: kerjakan `prompt/kosakata-level.md` langsung.
5. Pemilik menulis **«kembangkan game X di bahasa Y»** (atau «buat game …»): kerjakan `prompt/game-baru.md` langsung, tanpa meminta rincian.

## Menutup kerja
`python3 tools/rakit.py "ringkasan"`: membangun ulang semua data, memeriksa, menguji di browser, menaikkan versi, membuat ZIP + HTML di `/home/claude/out`. Jangan melakukan langkahnya satu per satu. Coba tanpa rilis: `python3 tools/rakit.py --cek`.
Lalu kirim ZIP dan HTML, dan perbarui Progres prompt.

## Keputusan pemilik (jangan ditanyakan lagi)
- **Folder database** (1 Jan 2027): aplikasi membaca isi langsung dari `docs/database` (JSON), tanpa salinan lain; nanti dipindah ke Supabase. Dikerjakan 5 tahap, tiap tahap isinya harus terbukti sama persis. Setelah launching hanya developer yang boleh membuka database. Rinciannya: `prompt/database-supabase.md`.
- **Bahasa lama** (en nl de eo ja zh) dibuat dengan hati-hati: datanya (kosakata, kartu, kalimat, sorotan) TIDAK diubah tanpa izin. Pengecualian yang sudah diizinkan: memecah kartu grammar (satu kartu = satu pola, `prompt/pecah-makna-grammar.md`). Perbaikan tampilan aplikasi boleh berlaku untuk semua bahasa.
- **Bahasa baru** (fr es ko ru tr tl pt ar) buatan AI: boleh diperiksa dan dibetulkan. Spanyol = Meksiko, Portugis = Brasil, Arab = MSA.
- Level mengikuti ujian aslinya (sumber dan cara membukanya: `prompt/kosakata-level.md` §4); yang tidak cocok dibetulkan DAN kata resmi yang belum ada sekalian ditambahkan. Kerjakan **level terendah sampai lengkap di semua bahasa baru dulu**, baru naik level (kosakata A1 dan A2 sudah; grammar A1 dan A2 sudah; berikutnya B1 / TOPIK 3).
- **Hak cipta:** referensi hanya untuk memeriksa kata, nama pola, dan level. Kalimat, penjelasan, clue, dan soal SELALU ditulis sendiri dari nol; berkas sumber tidak masuk proyek (`prompt/hak-cipta.md`).
- Grammar bahasa baru SELALU: 15 kalimat per kartu dan sorotan **dua warna** di kalimat asing DAN artinya, juga di 3 contoh pada kartu.
- Warna harus benar **sebelum kartu dibuka** dan sesudahnya, di mode gelap dan terang.
- Navigasi 5 menu (Beranda, Kartu, Games, Materi, Saya) dengan submenu; UI boleh dirombak asal **tidak ada fitur yang dipangkas** dan progres lama aman (`python3 tools/cek_progres.py <docs versi lama>`).
- Kalimat di kartu bergaya Todai: setiap kata bisa diketuk, muncul kartu kamus kecil, dan padanannya di arti Indonesia tersorot. Kartu kamus tidak boleh menutupi kalimat dan artinya, dan mengetuk kata tidak boleh membuka jawaban.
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
- Update hanya diterima bila tidak menimbulkan error dan progres lama tidak hilang.

## Cara menjawab pemilik
Bahasa Indonesia, singkat (dibaca di HP), hasil dulu, tanpa istilah teknis. Sebut jujur apa yang belum selesai dan bahwa isi bahasa baru belum diperiksa penutur asli.
