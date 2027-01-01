/* =====================================================================================
 * KOSAKATA BARU — adaptasi teks sumber/topik
 * Prompt kosakata-baru: adaptasi teks/topik ke level dan minta daftar kata baru untuk flashcard.
 * Fungsi di berkas ini (dipindah apa adanya dari js/kosabaru.js, v8.11.7; tidak ada perubahan perilaku):
 *   xcP1 — Prompt utama adaptasi + daftar kosakata baru.
 *   xcP2 — Daftar kata dengan konteks untuk prompt lanjutan (per halaman).
 * Berkas ini dimuat SETELAH js/kosabaru.js (fungsi global, tanpa modul).
 * ===================================================================================== */
function xcP1(o){const L=o.L,nm=xcLn(L),rom=(L=='ja'||L=='zh');const lvs=xcLevels(L);
 return `Kamu adalah penulis materi belajar ${nm} untuk penutur Indonesia. Tugasmu: ADAPTASI ${o.src?'teks sumber di bawah':'topik di bawah'} ke level ${o.lv} (${nm}).

${o.src?'TEKS SUMBER:\n"""\n'+o.src.trim()+'\n"""':'TOPIK: '+(o.topic||'(bebas, pilih topik umum yang menarik)')}

ATURAN:
1. Tulis ulang dalam ${nm} level ${o.lv} saja. Pakai kosakata dan tata bahasa yang umum dikuasai pembelajar level ${o.lv} (level yang tersedia: ${lvs.join(', ')}). Kata di atas level ${o.lv} boleh muncul hanya bila mutlak perlu (nama, istilah kunci), maksimal sekitar 5% dari kata.
2. Isi harus setia pada ${o.src?'fakta teks sumber':'topik'}; jangan menambah fakta baru. Kalimat harus NATURAL seperti ditulis penutur asli, bukan terjemahan kaku; tiap kalimat menyambung dengan sebelumnya.${typeof adRag=='function'?adRag(L):''}
3. Panjang: sekitar ${o.n} kalimat, dibagi dalam 2–4 paragraf. Satu kalimat = satu baris, pendek sesuai level.
4. ${rom?`Setiap kalimat diberi ${L=='ja'?'romaji':'pinyin bernada'} pada baris "Romaji:".`:'Tanpa baris romanisasi.'} Setiap kalimat diberi terjemahan Indonesia yang alami pada baris "Arti:".
5. Setelah baris "Arti:", tambahkan baris "Kata:" berisi pasangan kata/frasa penting di kalimat ${nm} dengan padanannya dalam kalimat Indonesia pada baris "Arti:". Format: Kata: asing=indonesia; asing=indonesia. Kedua bagian disalin PERSIS: yang asing dari kalimat (bentuk berinfleksi apa adanya${rom?', aksara asli bukan romanisasi':''}), yang Indonesia dari baris "Arti:". Pilih 2–6 pasangan kata isi; lewati kata fungsi dan nama diri. Boleh dihilangkan bila kalimat terlalu pendek.
6. Jangan pakai markdown, komentar, pembuka, atau penutup. Periksa sebelum mengirim: nomor berurutan, tiap nomor punya "Arti:", tiap pasangan "Kata:" ada di kedua baris.

FORMAT KELUARAN (persis, tempel langsung ke Pustaka):
Judul: Adaptasi ${o.lv} · [judul dalam ${nm}] | [arti judul Indonesia]

Paragraf 1
[1.1] [kalimat ${nm}]
${rom?'Romaji: [romanisasi]\n':''}Arti: [arti Indonesia]
Kata: [asing]=[indonesia]; [asing]=[indonesia]

[1.2] …

Paragraf 2
[2.1] …`}

function xcP2(L,title,cands,note,off){off=off|0;const nm=xcLn(L),lvs=xcLevels(L),tbl=cands.map((c,i)=>`${i+1+off}. ${c.w} (${c.n}×) — «${String(c.ctx).slice(0,140)}»`).join('\n');
 return `Kamu adalah penyeleksi kosakata untuk aplikasi flashcard ${nm} (penutur Indonesia). Daftar di bawah berisi kata/potongan dari teks "${title}" yang BELUM ada di database flashcard (hasil pindai otomatis, bisa keliru).

KANDIDAT:
${tbl}

TUGAS: untuk tiap kandidat putuskan apakah LAYAK jadi kartu flashcard baru.
LAYAK bila: kata isi yang akan dijumpai lagi, dan kamu yakin artinya DI KALIMAT itu (bukan arti lain dari ejaan yang sama).
TIDAK layak bila: nama diri, angka, potongan kata yang salah dipenggal, kata sangat langka, atau ejaan keliru.
Jika layak, kembalikan ke BENTUK KAMUS (lemma): kata kerja bentuk dasar/infinitif, nomina bentuk tunggal${L=='de'||L=='nl'?' dengan artikel (der/die/das atau de/het)':''}${L=='fr'?', nomina dengan artikel (le/la/l’/les)':L=='es'?', nomina dengan artikel (el/la/los/las), kosakata ragam Meksiko':typeof adLema=='function'?adLema(L):''}${L=='ja'?', kata kerja bentuk kamus, tulis kanji bila lazim':''}${L=='zh'?' dengan pinyin bernada pada "rd"':''}.

PENENTUAN LEVEL ("lv"): isi SATU nilai persis dari daftar ini: ${lvs.join(' | ')}. Pilih level tempat pembelajar lazim mempelajari kata itu (pertimbangkan frekuensi dan kerumitan, bukan sulitnya teks ini). Ragu antara dua level → pilih yang lebih tinggi.
${note?note+'\n':''}
KELUARAN: HANYA satu objek JSON valid (tanpa markdown, komentar, atau koma di akhir daftar; tanda kutip di dalam teks ditulis «»), skema:
{"bahasa":"${L}","kata":[{"w":"bentuk kamus","rd":"${L=='zh'?'pinyin':L=='ja'?'bacaan/romaji':'(kosongkan)'}","idn":"arti Indonesia singkat (1–3 kata, tanpa titik)","pos":"N|V|A|O","lv":"salah satu level di atas","ex":"kalimat contoh ${nm} sederhana (terjemahan Indonesia)"}],"ditolak":[{"w":"kandidat","alasan":"singkat"}]}
Keterangan pos: N=nomina, V=verba, A=adjektiva, O=lainnya. Semua kandidat harus muncul tepat sekali, di "kata" atau di "ditolak"; bentuk kamus yang sama cukup satu di "kata". "ex" memuat kata itu, 4–10 kata.`}
