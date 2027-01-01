/* =====================================================================================
 * GAME — soal Grammar Cloze
 * Prompt agar AI membuat kalimat rumpang untuk tiap kartu grammar.
 * Fungsi di berkas ini (dipindah apa adanya dari js/ai-cloze.js, v8.11.7; tidak ada perubahan perilaku):
 *   aczBuild — Susun prompt Grammar Cloze per bahasa, level maksimum, dan daftar kartu.
 * Berkas ini dimuat SETELAH js/ai-cloze.js (fungsi global, tanpa modul).
 * ===================================================================================== */
/* dipakai aczBuild dan aqBuild */
const ACZNAT=`PRIORITAS TERTINGGI: KALIMAT NATURAL (hanya kalah dari aturan LEVEL dan FORMAT).\n- Tiap kalimat harus benar-benar akan diucapkan penutur asli: masuk akal, kolokasinya lazim, bukan terjemahan harfiah.\n- Konteks kalimatnya cukup untuk menentukan SATU jawaban. Uji: isi celahnya dengan 2–3 kata lain yang sejenis; bila ada yang juga benar, tambah konteks atau daftarkan sebagai alternatif.\n- Ganti-ganti pelaku, tempat, dan situasi; jangan membuat dua soal yang hanya beda satu kata.\n- Jumlah soal hanyalah MAKSIMUM: kartu yang tidak bisa dibuatkan kalimat natural dikurangi atau dilewati. Yang meragukan dibuang.`;
/* prompt lengkap */
function aczBuild(L,capIdx,cards,per){const A=ACZ[L],nm=GCN[L],v=aczLvs(L),cap=v[capIdx],allow=v.slice(0,capIdx+1),hi=v.slice(capIdx+1),N=cards.length;
 const forb=hi.map(x=>`${x}: ${A.up[x]}`),mine=allow.map(x=>`${x}: ${A.up[x]}`);
 const head=`Buatkan soal Grammar Cloze (kalimat rumpang) bahasa ${nm} untuk game latihanku (penutur Indonesia). Level MAKSIMUM yang kupilih: ${cap}. Untuk tiap kartu grammar di bawah buat sampai ${per} soal berbeda (maksimum total ${N*per} soal; boleh lebih sedikit demi kalimat yang natural).`;
 const nat=ACZNAT;
 const lv=[`ATURAN LEVEL (WAJIB & KERAS — soal yang melanggar akan DITOLAK otomatis oleh aplikasi):`,
  `1. Level yang boleh dipakai: ${allow.join(', ')}. Unsur level yang sama atau LEBIH RENDAH dari ${cap} boleh masuk. Dilarang ada unsur di atas ${cap}${hi.length?' ('+hi.join(', ')+')':''}: tata bahasa, kosakata, maupun ungkapan.`,
  hi.length?`2. Struktur yang baru muncul di level lebih tinggi sehingga DILARANG di kalimatmu (di luar celah pun):\n   ${forb.join('\n   ')}`:`2. ${cap} adalah level tertinggi bahasa ini; tetap pakai kalimat yang jelas dan natural.`,
  `3. Struktur yang boleh dipakai sebagai kerangka (≤ ${cap}):\n   ${mine.join('\n   ')}`,
  `4. Kosakata: pilih kata paling umum dan sederhana (level ≤ ${cap}). Ragu melebihi ${cap} → pakai yang lebih sederhana. Kartu level rendah tetap dibuat pada level kartunya; jangan sengaja menaikkan kalimat ke ${cap}.`,
  `5. Kolom 7 tiap soal = level TERTINGGI unsur apa pun di kalimat itu (tata bahasa atau kosakata), memakai penulisan: ${v.join(' / ')}. Jujur: bila ada unsur di atas ${cap}, kamu salah — tulis ulang kalimatnya, jangan sekadar menurunkan angka.`];
 const cards_=`KARTU (nomor #n dipakai untuk mencocokkan; kerjakan berurutan):\n`+cards.map((g,i)=>aczLine(g,i,L)).join('\n');
 const fmt=`FORMAT OUTPUT (satu soal = satu baris, TEPAT 7 kolom dipisah “ | ”; kolom kosong tetap ditulis sebagai “| |”):\n#1 Judul kartu persis seperti daftar\nkalimat dengan ___ | jawaban | terjemah Indonesia | petunjuk singkat | romanisasi | pengecoh terlarang | level\n(sampai ${per} baris soal untuk #1) lalu satu baris kosong, lanjut ke #2 dst. sampai #${N}.\nContoh satu baris soal:\n${A.ex}`;
 const r=[`Kolom 1: kalimat ${nm} utuh dan natural dengan celah “___” (tiga garis bawah) tepat di bagian yang diajarkan kartu. ${A.fmt}`,
  `Kolom 2 = jawaban. Alternatif yang SAH dipisah “~” (yang pertama = utama). Bila ada lebih dari satu celah, jawaban per celah dipisah “;” (mis. 不但~不仅;而且~也). Daftarkan SEMUA alternatif yang juga benar.`,
  `Kolom 3 = terjemah bahasa Indonesia yang natural. Kolom 4 = petunjuk singkat tanpa membocorkan jawaban (mis. “kata kerja penghubung”).`,
  A.rom?`Kolom 5 WAJIB diisi: romanisasi kalimat penuh dengan jawaban utama terisi (aturan romanisasi ada di aturan kolom 1).`:`Kolom 5 dikosongkan (bahasa ini tanpa romanisasi).`,
  `Kolom 6 = kata lain yang juga benar di celah itu tetapi tidak kamu daftarkan (supaya tidak jadi pengecoh), dipisah “~”; boleh kosong.`,
  A.gap,`Variasikan jenis kalimat, subjek, dan konteks; jangan menyalin contoh materiku. Jangan ada dua soal yang hampir sama. Jangan memakai kata “null”, “undefined”, atau “NaN”.`,
  `Tanpa hiasan: tanpa **tebal**, tabel, bullet, emoji, nomor di awal soal, atau blok kode; tanpa kalimat pembuka/penutup. Hanya baris “#n Judul” dan baris soal.`,
  `Jumlah baris soal paling banyak ${N} kartu × ${per} soal = ${N*per}; jumlah yang lebih sedikit boleh (kalimat natural lebih penting). Bila jawabanmu terpotong dan aku mengetik “lanjut”, teruskan dari kartu berikutnya dengan format sama tanpa mengulang.`,
  `PERIKSA SEBELUM MENGIRIM tiap baris: tepat 7 kolom (6 tanda |); jumlah “___” = jumlah jawaban yang dipisah “;”; kalimat dengan jawaban terpasang benar dan utuh; kolom 3 menerjemahkan kalimat lengkapnya; kolom 7 memakai penulisan level di atas.`];
 return[head,nat,lv.join('\n'),cards_,fmt,'ATURAN FORMAT:\n'+r.map((x,i)=>`${i+1}. ${x}`).join('\n')].join('\n\n')}
