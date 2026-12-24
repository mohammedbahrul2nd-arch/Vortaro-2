/* =====================================================================================
 * KELAS AI — pembuat bahan bacaan
 * Prompt agar AI menulis bahan: teks bacaan/dengar, dialog, dan kalimat contoh.
 * Fungsi di berkas ini (dipindah apa adanya dari js/ai-class.js, v8.11.7; tidak ada perubahan perilaku):
 *   aiBuildText — Teks bacaan (juga untuk latihan mendengar).
 *   aiBuildDialog — Dialog dua orang (A dan B).
 *   aiBuildSent — Kalimat contoh yang berdiri sendiri.
 * Berkas ini dimuat SETELAH js/ai-class.js (fungsi global, tanpa modul).
 * ===================================================================================== */
function aiBuildText(ctx,dest){const o=aiO(),L=ctx.L,P=AIP[L],NP=o.aiP,lis=false,mi=aiMainInfo(ctx),lv=mi.lv;
 const head=`Tulis sebuah teks bacaan (sekaligus untuk latihan mendengar: akan dibaca di layar dan dibacakan text-to-speech) bahasa ${P.n} (penutur Indonesia${lv?', level '+lv:''}) sepanjang paling banyak ${NP} paragraf, ±4–5 kalimat per paragraf (boleh lebih pendek bila itu membuat teks lebih natural).${mi.lvN}`;
 const b=aiBodyParts(ctx,[`Teks mengalir sebagai satu cerita atau topik yang utuh (misalnya kejadian sehari-hari, surat, atau dialog singkat dalam narasi)${lis?'':' dengan judul'}, bukan kumpulan kalimat lepas. Natural, sesuai level${lv?' '+lv:''}, mudah → sedikit menantang.`]);
 return [head,...b.T,aiOutSpec(ctx,dest)].join('\n\n')}

/* Dialog: dua penutur A dan B, satu kalimat per baris bernomor */
function aiBuildDialog(ctx){const o=aiO(),L=ctx.L,P=AIP[L],R=AIROM[L],rom=!!R,N=o.aiDn,mi=aiMainInfo(ctx),lv=mi.lv,eos=rom?R.eos:'. ! ?';
 const head=`Tulis sebuah dialog bahasa ${P.n} antara dua orang (A dan B) untuk latihanku (penutur Indonesia${lv?', level '+lv:''}) sebanyak paling banyak ${N} baris (boleh lebih pendek bila dialog natural-nya habis). ${AISIT[o.aiSit]||AISIT.free}${mi.lvN}`;
 const b=aiBodyParts(ctx,[`Dialog natural dan bergantian A → B → A …, satu topik yang mengalir, dengan judul. Kalimat pendek–sedang, sesuai level${lv?' '+lv:''}, mudah → sedikit menantang. Jawaban satu kata (“ya”, “oke”) tetap harus memuat ${ctx.cov?'kartu prioritas':'topik utama'}.`]);
 const T=[aiIntroFmt('dialog')];
 T.push(`Judul: [judul bahasa ${P.n}] | [judul bahasa Indonesia]\n\n${aiGroup(P,R,'[1.1]',1)}\n\n${aiGroup(P,R,'[1.2]',1).replace('A: ','B: ')}\n\n${aiGroup(P,R,'[1.3]',1)}\n\n… (terus sampai paling banyak [1.${N}])\n\nPembentuk yang dipakai:\n[1.1] topik utama + kata/grammar tambahan yang dipakai di baris ini\n[1.2] …\n\n${aiTagSpec(ctx,'[1.1]','[1.2]').fmt}`);
 const r=[`Satu baris dialog = satu kalimat utuh = satu kelompok TEPAT ${rom?3:2} baris: baris 1 = nomor [1.n] + penutur (“A: ” atau “B: ”) + kalimat ${P.n}; ${rom?`baris 2 = ${R.n} kalimat itu; baris 3`:'baris 2'} = arti bahasa Indonesia. Hanya baris 1 yang diberi nomor dan penutur. Satu baris kosong antar kelompok.`,
  `Nomor [1.1] sampai paling banyak [1.${N}] berurutan (boleh berhenti lebih awal), tanpa lompat dan tanpa pengulangan; semua dialog satu paragraf (angka pertama selalu 1). Penutur hanya “A:” atau “B:” (huruf besar, titik dua), selalu di baris 1 setelah nomor.`,
  `Satu nomor = satu kalimat utuh (berakhir ${eos}). Bila satu giliran bicara berisi dua kalimat, beri dua nomor dengan penutur yang sama. Jangan menggabungkan atau memecah kalimat.`,aiSplitRule(P,R,L),...aiTagSpec(ctx,'[1.1]','[1.2]').r];
 if(rom)r.push(aiRomRule(R,'kalimat di baris 1 (tanpa awalan A:/B:)'));
 r.push(`Teks akan dibacakan text-to-speech: tanpa arahan panggung atau keterangan dalam kurung, tanpa emoji, singkatan, atau simbol; angka, jam, dan tanggal ditulis dengan kata/aksara. Label A:/B: HANYA di baris 1, tidak di baris ${rom?'romanisasi dan arti':'arti'}.`,aiNoDeco,`Jumlah baris adalah MAKSIMUM ${N}, bukan keharusan (dialog natural lebih penting dari jumlah); setelah selesai, periksa bahwa setiap nomor punya kalimat${rom?`, ${R.n},`:''} dan arti.`);
 T.push(`ATURAN FORMAT:\n`+aiNum(r));
 return [head,...b.T,T.join('\n\n')].join('\n\n')}

/* Kalimat: banyak kalimat tunggal yang berdiri sendiri, untuk bank kalimat */
function aiBuildSent(ctx){const o=aiO(),L=ctx.L,P=AIP[L],R=AIROM[L],rom=!!R,N=o.aiSn,mi=aiMainInfo(ctx),lv=mi.lv,eos=rom?R.eos:'. ! ?';
 const head=`Buatkan sampai ${N} kalimat contoh bahasa ${P.n} (boleh lebih sedikit bila kalimat natural-nya tidak cukup) yang masing-masing BERDIRI SENDIRI (tidak saling berkaitan; tiap kalimat disimpan terpisah di bank kalimatku) untuk latihanku (penutur Indonesia${lv?', level '+lv:''}).${mi.lvN}`;
 const b=aiBodyParts(ctx,[`Kalimat natural dan bervariasi (jenis kalimat, panjang, konteks, subjek), urut dari mudah ke sulit (pendek → panjang), sesuai level${lv?' '+lv:''}. Jangan ada dua kalimat yang hampir sama. Tiap kalimat harus utuh dan dapat dipahami tanpa kalimat lain (jangan memakai kata ganti yang merujuk kalimat sebelumnya).`]);
 const T=[aiIntroFmt('sent')];
 T.push(`${aiGroup(P,R,'[1]')}\n\n${aiGroup(P,R,'[2]')}\n\n… (terus selama masih ada kalimat natural, paling banyak sampai [${N}])\n\nPembentuk yang dipakai:\n[1] topik utama + kata/grammar tambahan yang dipakai di kalimat ini\n[2] …\n\n${aiTagSpec(ctx,'[1]','[2]').fmt}`);
 const r=[`Satu kalimat = satu kelompok TEPAT ${rom?3:2} baris: baris 1 diawali nomor [n] lalu kalimat ${P.n}; ${rom?`baris 2 = ${R.n} kalimat itu; baris 3`:'baris 2'} = arti bahasa Indonesia. HANYA baris 1 yang diberi nomor. Satu baris kosong antar kelompok.`,
  `Nomor mulai dari [1], berurutan, tanpa lompat dan tanpa pengulangan, paling banyak sampai [${N}] (jumlah yang lebih sedikit boleh). Nomor adalah penyelaras untuk program, jangan dihilangkan. Tidak ada judul dan tidak ada paragraf.`,
  `Satu nomor = satu kalimat utuh (berakhir ${eos}). Jangan menggabungkan atau memecah kalimat.`,aiSplitRule(P,R,L),...aiTagSpec(ctx,'[1]','[2]').r];
 if(rom)r.push(aiRomRule(R,'kalimat di baris 1'));
 r.push(aiNoDeco,`Jumlah kalimat adalah MAKSIMUM ${N}, bukan keharusan: tulis hanya kalimat yang natural (boleh jauh lebih sedikit), dengan nomor tetap berurutan tanpa lompat. Bila jawabanmu terpotong dan aku mengetik “lanjut”, teruskan penomoran dari nomor terakhir dengan format yang sama (tanpa mengulang) dan tutup dengan blok “Pembentuk yang dipakai” untuk bagian itu.`);
 T.push(`ATURAN FORMAT:\n`+aiNum(r));
 return [head,...b.T,T.join('\n\n')].join('\n\n')}
