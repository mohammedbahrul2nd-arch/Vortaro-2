/* =====================================================================================
 * GAME — soal AI per kartu/kalimat
 * Prompt agar AI membuat soal game (varian kartu dan kalimat) dengan aturan natural.
 * Fungsi di berkas ini (dipindah apa adanya dari js/ai-gameq.js, v8.11.7; tidak ada perubahan perilaku):
 *   aqBuild — Prompt soal game dari kartu (tema, soal yang sudah ada).
 *   aqSentBuild — Blok «ATURAN KHUSUS GAME» untuk soal berbasis kalimat.
 * Berkas ini dimuat SETELAH js/ai-gameq.js (fungsi global, tanpa modul).
 * ===================================================================================== */
function aqBuild(g,capIdx,N,themes){const m=aqMeta(g),L=m.lg,A=ACZ[L],nm=GCN[L],v=AQLV(L),cap=v[capIdx],allow=v.slice(0,capIdx+1),hi=v.slice(capIdx+1),forb=hi.map(x=>`${x}: ${A.up[x]}`),mine=allow.map(x=>`${x}: ${A.up[x]}`);
 const have=aqList(g).slice(-12).map(x=>String(x.q[0]).replace(/\s+/g,' '));
 const th=(themes&&themes.length?themes:AQTH.slice(0,3)).join(', ');
 const nat=ACZNAT;
 const head=`Buatkan sampai ${N} soal TAMBAHAN (boleh lebih sedikit demi kalimat yang natural) untuk game «${m.t}» (${m.d}) bahasa ${nm}, untuk penutur Indonesia. Level MAKSIMUM yang kupilih: ${cap}.`;
 const gm=`ATURAN GAME (soal harus cocok dengan permainan ini):\n${aqTopic(g)}\nBentuk soal selalu kalimat rumpang: kalimat ${nm} utuh dengan celah “___”; pemain memilih atau mengetik bagian yang rumpang.`;
 const lv=[`ATURAN LEVEL (WAJIB & KERAS — soal yang melanggar akan DITOLAK otomatis oleh aplikasi):`,
  `1. Level yang boleh dipakai: ${allow.join(', ')}. Dilarang ada unsur di atas ${cap}${hi.length?' ('+hi.join(', ')+')':''}: tata bahasa, kosakata, maupun ungkapan.`,
  hi.length?`2. Struktur yang baru muncul di level lebih tinggi sehingga DILARANG di kalimatmu (di luar celah pun):\n   ${forb.join('\n   ')}`:`2. ${cap} adalah level tertinggi bahasa ini; tetap pakai kalimat yang jelas dan natural.`,
  `3. Struktur yang boleh dipakai sebagai kerangka (≤ ${cap}):\n   ${mine.join('\n   ')}`,
  `4. Kosakata: pilih kata paling umum dan sederhana (level ≤ ${cap}). Ragu melebihi ${cap} → pakai yang lebih sederhana. Sebarkan soal ke SEMUA level yang boleh (${allow.join(', ')}); jangan semuanya di ${cap}.`,
  `5. Kolom 7 tiap soal = level TERTINGGI unsur apa pun di kalimat itu, memakai penulisan: ${v.join(' / ')}. Jujur: bila ada unsur di atas ${cap}, tulis ulang kalimatnya, jangan sekadar menurunkan angka.`];
 const fmt=`FORMAT OUTPUT (satu soal = satu baris, TEPAT 7 kolom dipisah “ | ”; kolom kosong tetap ditulis sebagai “| |”):\nkalimat dengan ___ | jawaban | terjemah Indonesia | petunjuk singkat | romanisasi | pengecoh terlarang | level\nContoh satu baris soal:\n${aqEx(g)}`;
 const r=[`Kolom 1: kalimat ${nm} utuh dan natural dengan celah “___” (tiga garis bawah) tepat di bagian yang diuji game ini. ${A.fmt}`,
  `Kolom 2 = jawaban. Alternatif yang SAH dipisah “~” (yang pertama = utama). Bila ada lebih dari satu celah, jawaban per celah dipisah “;” (mis. rufe;an). Daftarkan SEMUA alternatif yang juga benar. Maksimal 3 celah per kalimat.`,
  `Kolom 3 = terjemah bahasa Indonesia yang natural. Kolom 4 = petunjuk singkat tanpa membocorkan jawaban.`,
  A.rom?`Kolom 5 WAJIB diisi: romanisasi kalimat penuh dengan jawaban utama terisi.`:`Kolom 5 dikosongkan (bahasa ini tanpa romanisasi).`,
  `Kolom 6 = kata lain yang juga benar di celah itu tetapi tidak kamu daftarkan (supaya tidak jadi pengecoh), dipisah “~”; boleh kosong.`,
  `Variasikan jenis kalimat, subjek, dan tema (mis. ${th}); jangan ada dua soal yang hampir sama. Jangan memakai kata “null”, “undefined”, atau “NaN”.`+(have.length?`\n   Soal yang sudah ada (JANGAN diulang atau dibuat mirip): ${have.join(' // ')}`:''),
  `Tanpa hiasan: tanpa **tebal**, tabel, bullet, emoji, nomor di awal soal, atau blok kode; tanpa judul/kalimat pembuka/penutup. Hanya baris soal.`,
  `Jumlah baris soal paling banyak ${N}; jumlah yang lebih sedikit boleh (kalimat natural lebih penting). Bila jawabanmu terpotong dan aku mengetik “lanjut”, teruskan dengan format sama tanpa mengulang.`,
  `PERIKSA SEBELUM MENGIRIM tiap baris: tepat 7 kolom (6 tanda |); jumlah “___” = jumlah jawaban yang dipisah “;”; kalimat dengan jawaban terpasang benar dan utuh; kolom 3 menerjemahkan kalimat lengkapnya; kolom 7 memakai penulisan level di atas.`];
 return[head,nat,gm,lv.join('\n'),fmt,'ATURAN FORMAT:\n'+r.map((x,i)=>`${i+1}. ${x}`).join('\n')].join('\n\n')}

function aqSentBuild(g,capIdx,k,N){const L=aqLang(g),fam=aqFam(g),nm=GCN[L];
 return aqSentOverride(L,capIdx,k,N,()=>{const ctx=aiGatherLib(L,1);let p=aiBuildSent(ctx);const cap=AQLV(L)[capIdx];
  p+=`\n\nATURAN KHUSUS GAME (WAJIB; bila bertentangan dengan aturan lain di atas, aturan ini yang menang):\n1. ${AQSNAT[fam]}\n2. HANYA kalimat yang benar-benar natural. Jangan memaksakan sebuah kartu ke dalam kalimat janggal/buatan. Bila sebuah kartu tidak bisa dibuatkan kalimat natural pada level ≤ ${cap}, LEWATI kartu itu.\n3. Jumlah kalimat BOLEH KURANG dari ${N} (bahkan sedikit) bila tidak ada lagi kalimat natural yang mungkin; lebih baik sedikit tapi natural. Abaikan perintah “tepat ${N}” di atas: tulis sebanyak kalimat natural yang ada (maksimum ${N}), penomoran [1], [2], … tetap berurutan tanpa lompat sesuai jumlah yang benar-benar ditulis.\n4. Pertama-tama pakai kartu di daftar KARTU PRIORITAS / KARTU BARU (yang contoh terverifikasinya paling sedikit); satu kalimat boleh memuat beberapa kartu bila tetap natural.\n\n${aqLvBlock(L,capIdx)}\n5. Kalimat ${nm} harus benar secara tata bahasa dan idiomatik; tanpa “null”, “undefined”, “NaN”.`;
  return{ctx,prompt:p}})}
