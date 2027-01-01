/* =====================================================================================
 * KELAS AI — format keluaran & penanda kartu
 * Bagian prompt yang mengatur BENTUK jawaban AI supaya bisa ditempel kembali ke aplikasi.
 * Fungsi di berkas ini (dipindah apa adanya dari js/ai-class.js, v8.11.7; tidak ada perubahan perilaku):
 *   aiOutSpec — Spesifikasi format keluaran paragraf [1.1] [1.2] … dan baris Romaji/Arti.
 *   aiTagSpec — Penanda kartu G1, G2, … (kartu grammar yang harus muncul).
 *   aiPasteFmt — Contoh format tempel (Judul | arti, Paragraf, [n.m]).
 * Berkas ini dimuat SETELAH js/ai-class.js (fungsi global, tanpa modul).
 * ===================================================================================== */
function aiTagSpec(ctx,i1,i2){const o=aiO(),L=ctx.L,gs=[];
 if(ctx.cov){(ctx.pg||[]).forEach(x=>gs.push(x.g));(ctx.ng||[]).forEach(x=>gs.push(x.g))}
 if(!ctx.v&&GK[ctx.k])gs.push(GK[ctx.k]);(o.aiG?ctx.gr:[]).forEach(x=>{if(!gs.includes(x.g))gs.push(x.g)});if((o.aiMs||ctx.cov)&&ctx.mg)ctx.mg.forEach(x=>{if(!gs.includes(x.g))gs.push(x.g)});
 const twinN=new Map();D.G.forEach(x=>{const q=x[1]+'|'+x[2]+'|'+aiClean(x[4]);twinN.set(q,(twinN.get(q)||0)+1)});/* 7.127: judul kembar dalam bahasa+level yang sama diberi suffix #N (dari kunci kartu; kartu pertama tanpa suffix) agar tag tertaut ke kartu yang tepat */
 const leg=gs.slice(0,8).map((g,k)=>{const sm=String(g[0]).match(/#(\d+)$/);return `G${k+1} = ${aiClean(g[4])} (${g[2]})${sm&&twinN.get(g[1]+'|'+g[2]+'|'+aiClean(g[4]))>1?' #'+sm[1]:''}`}),hasF=!!AIFORM[L];
 const fmt=`TAG GRAMMAR & KATA KERJA\n`+(leg.length?leg.join('\n')+'\n':'')+`${i1} ${leg.length?'G1: [potongan kunci persis dari kalimat] >> [potongan arti Indonesia]':'G: [nama pola] = [potongan kunci persis dari kalimat] >> [potongan arti Indonesia]'} ; V: [kata kartu] > [bentuk di kalimat]${hasF?' ([nama bentuk bila berubah])':''}\n${i2} …`;
 /* 9.36.0: ditulis ulang. Satu contoh JADI per bahasa (tabel prompt_ai, AITAG) menggantikan uraian panjang; aturan disusun menurut kesalahan yang paling sering membuat tag ditolak */
 const e=AITAG[L],cj=L=='ja'||L=='zh',r=[`BLOK TAG: tulis PALING AKHIR, sesudah “Pembentuk yang dipakai”, dengan judul persis “TAG GRAMMAR & KATA KERJA”. Blok ini dibaca program untuk menautkan kalimat ke kartuku. Satu baris per nomor kalimat; item dipisah “ ; ”. ${leg.length?'Salin dulu legenda G1, G2, … di atas apa adanya.':''}`+(e?`\n   CONTOH JADI (hanya bentuknya; jangan disalin):\n   ${i1} ${e[0]}\n   Arti: ${e[1]}\n   → ${i1} ${leg.length?'G1':'G'}: ${leg.length?'':e[2]+' = '}${e[3]} >> ${e[4]} ; ${e[5]}`:'')];
 r.push(leg.length?`TAG GRAMMAR (G): tiap pola legenda yang dipakai di kalimat itu WAJIB ditulis “Gn: potongan >> arti”; tanpa itu kalimatnya tidak bisa jadi soal. Pola lain di luar legenda (maksimal 2): “G: nama pola = potongan >> arti”.`:`TAG GRAMMAR (G): tiap pola yang dipakai (maksimal 3) ditulis “G: nama pola = potongan >> arti”.`);
 r.push(`POTONGAN = inti pola saja (partikel, kata bantu, akhiran, kata sambung, atau bentuk kata kerjanya), karena bagian ini DIKOSONGKAN jadi soal. Bukan seluruh klausa. Pola dua bagian dipisah “ … ”. Salin KARAKTER DEMI KARAKTER dari baris 1${cj?' (aksara asli, tanpa spasi dan tanpa romanisasi)':' (huruf besar-kecil, aksen, dan imbuhannya sama)'}, dan harus muncul TEPAT SEKALI di kalimat itu; kalau muncul dua kali, ambil juga kata di sebelahnya.`);
 r.push(`SOROTAN BAHASA ASING DAN INDONESIA (“ >> ”): sesudah “ >> ” tulis kata di baris Arti nomor itu yang menerjemahkan pola tersebut, disalin persis dan sependek mungkin. Tidak ada padanannya → “>> -”. “ >> ” hanya untuk G; V memakai “ > ”.`);
 r.push(`TAG KOSAKATA (V): WAJIB untuk SETIAP kata dari daftar kartuku yang dipakai di kalimat itu, apa pun jenisnya, berubah bentuk atau tidak: “V: kata kartu > bentuk di kalimat”. Kata kartu = persis seperti di daftar${({de:', tanpa artikel',nl:', tanpa artikel',es:', tanpa artikel',pt:', tanpa artikel',fr:', tanpa artikel',ja:', tanpa bacaan dalam kurung',zh:', tanpa pinyin dalam kurung'})[L]||', tanpa keterangan dalam kurung'}.${hasF?` Nama bentuk dalam kurung hanya bila berubah: ${AIFORM[L]}.`:''}`);
 r.push(`Tag V dihitung SAH hanya bila kedua-duanya benar: (1) bentuknya ada di kalimat dan memang kata kartu itu (bukan kata lain yang ejaannya mirip); (2) baris Arti memuat arti kartunya, yaitu tulisan sesudah “=” di daftar (imbuhan ber-/me-/di-/-kan boleh). Jadi pakai kata itu dengan makna kartunya, dan tulis Arti dengan kata itu, bukan sinonimnya.`);
 r.push(`PERIKSA SEBELUM MENGIRIM, nomor demi nomor: nomor di TAG ada di kalimat; tiap potongan sesudah “:” atau “>” bisa ditemukan persis di baris 1; tiap potongan sesudah “>>” bisa ditemukan persis di baris Arti; tiap kartu yang dipakai punya tag. Yang tidak lolos diperbaiki; yang meragukan dihapus, jangan dikarang.`);
 return{fmt,r}}

/* Reading (kelompok berpenanda) & Listening (blok berpenanda) */
function aiOutSpec(ctx,dest){const o=aiO(),L=ctx.L,P=AIP[L],R=AIROM[L],rom=!!R,lis=false,NP=o.aiP,eos=rom?R.eos:'. ! ?',T=[aiIntroFmt(dest)],tg=aiTagSpec(ctx,'[1.1]','[1.2]');
 const ids=`[1.1], [1.2], … lalu [2.1], [2.2], … sampai paragraf ${NP}`;
 if(!lis){
  T.push(`Judul: [judul bahasa ${P.n}] | [judul bahasa Indonesia]\n\nParagraf 1\n${aiGroup(P,R,'[1.1]')}\n\n${aiGroup(P,R,'[1.2]').replace(/^\[1\.2\]/,'[1.2]')}\n\nParagraf 2\n${aiGroup(P,R,'[2.1]')}\n\n… (terus sampai paragraf ${NP})\n\nPembentuk yang dipakai:\n[1.1] topik utama + kata/grammar tambahan yang dipakai di kalimat ini\n[1.2] …\n\n${tg.fmt}`);
  const r=[`Satu kalimat = satu kelompok TEPAT ${rom?3:2} baris: baris 1 diawali nomor [paragraf.kalimat] lalu kalimat ${P.n}; ${rom?`baris 2 = ${R.n} kalimat itu; baris 3`:'baris 2'} = arti bahasa Indonesia kalimat itu. HANYA baris 1 yang diberi nomor. Satu baris kosong memisahkan satu kelompok dari kelompok berikutnya.`,
   `Nomor: ${ids}; mulai dari 1, berurutan, tanpa lompat dan tanpa pengulangan. Nomor adalah penyelaras untuk program, jangan dihilangkan.`,
   `Satu nomor = satu kalimat utuh (berakhir ${eos}). Jangan menggabungkan dua kalimat dalam satu nomor dan jangan memecah satu kalimat ke dua nomor.`,aiSplitRule(P,R,L),...tg.r];
  if(rom)r.push(aiRomRule(R,'kalimat di baris 1'));
  r.push(aiNoDeco,aiTts(P,rom,L),`Sebelum menulis, rencanakan dan hitung jumlah paragraf dan kalimat; setelah selesai, periksa bahwa setiap nomor punya ${rom?`kalimat, ${R.n}, dan arti`:'kalimat dan arti'}.`);
  T.push(`ATURAN FORMAT:\n`+aiNum(r))}
 else{
  const blk=(h,w)=>`=== ${h} ===\n[1.1] ${w} kalimat 1 paragraf 1\n[1.2] ${w} kalimat 2 paragraf 1\n\n[2.1] ${w} kalimat 1 paragraf 2\n… (sampai paragraf ${NP}; baris kosong di antara paragraf)`;
  T.push(blk('TEKS '+P.n.toUpperCase(),`[${P.n}]`)+(rom?`\n\n`+blk(R.H,`[${R.n}]`):'')+`\n\n`+blk('TERJEMAHAN INDONESIA','[Indonesia]')+`\n\n=== PEMBENTUK YANG DIPAKAI ===\n[1.1] topik utama + kata/grammar tambahan yang dipakai\n[1.2] …\n\n${tg.fmt}`);
  const r=[`Tulis TEPAT ${rom?'empat':'tiga'} blok berurutan dengan judul persis seperti di atas (lengkap dengan tanda ===), lalu blok PEMBENTUK. Tidak ada teks lain di luar blok dan jangan dibungkus blok kode.`,
   `Blok TEKS${rom?', '+R.H:''}, dan TERJEMAHAN memakai himpunan nomor yang SAMA PERSIS dengan urutan yang sama: ${ids}. Tiap nomor muncul tepat 1× di tiap blok. Hanya nomor yang dipakai untuk menyelaraskan; jangan menyelaraskan lewat urutan atau tanda baca.`,
   `Satu nomor = satu kalimat utuh (berakhir ${eos}) = satu baris. Jangan menggabungkan dua kalimat dalam satu nomor, jangan memecah satu kalimat ke dua nomor, jangan memecah baris. Baris kosong memisahkan paragraf (saat angka paragraf berganti). Nomor ditaruh di AWAL baris sebagai penanda saja; setelah nomor, teks kalimat harus bersih.`,
   `PISAHKAN BAHASA: blok TEKS hanya berisi bahasa ${P.n}${rom?` dengan aksara aslinya (tanpa huruf Latin, tanpa ${R.n})`:''}; ${rom?`blok ${R.H} hanya berisi ${R.n}; `:''}blok TERJEMAHAN hanya berisi bahasa Indonesia. Jangan menyisipkan satu bahasa ke blok bahasa lain dan jangan memakai | atau tanda kurung untuk menyambungnya.`,...tg.r];
  if(rom)r.push(`Blok ${R.H}: `+aiRomRule(R,'kalimat bernomor sama di blok TEKS')+` Jumlah baris ${R.H} = jumlah baris TEKS.`);
  r.push(aiTts(P,rom,L),`Sebelum menulis, rencanakan dan hitung jumlah paragraf dan kalimat; setelah selesai, periksa bahwa ${rom?`blok TEKS, ${R.H}, dan TERJEMAHAN`:'blok TEKS dan TERJEMAHAN'} punya nomor yang sama persis.`);
  T.push(`ATURAN FORMAT:\n`+aiNum(r))}
 return T.join('\n\n')}

function aiPasteFmt(c,lt){const R=AIROM[c.L],P=AIP[c.L],f=P.n,ro=R?`\n${aiCap(R.n)}: …`:'',ar='\nArti: …';
 return{read:`Judul: … | …\nParagraf 1\n[1.1] kalimat ${f}${ro}${ar}\n[1.2] …`,listen:`=== TEKS ${f.toUpperCase()} ===\n[1.1] …\n=== ${R?R.H:'(tanpa romanisasi)'} ===\n[1.1] …\n=== TERJEMAHAN INDONESIA ===\n[1.1] …`,dialog:`Judul: … | …\n[1.1] A: kalimat ${f}${ro}${ar}\n[1.2] B: …`,sent:`[1] kalimat ${f}${ro}${ar}\n[2] …`}[lt]||''}

/* fr: setiap kalimat yang masuk Pustaka diminta ber-IPA (dibaca lewat libIpaSplit) */
const AIIPA='\n\n## IPA WAJIB\nTepat di bawah SETIAP kalimat Prancis (sebelum baris arti dan baris tag) tulis satu baris «IPA: /…/»: kalimat utuh sebagai satu ujaran, liaison ditandai ‿, r = ʁ, suku kata dipisah titik.';
const aiIpa=fn=>function(ctx){const t=fn.apply(this,arguments);return ctx.L=='fr'&&!t.includes('## IPA WAJIB')?t+AIIPA:t};
aiOutSpec=aiIpa(aiOutSpec);
/* Dialog, Kalimat, Akurat: dipasang setelah semua skrip dimuat (urutan muat bebas) */
setTimeout(()=>{if(typeof aiBuildDialog=='function')aiBuildDialog=aiIpa(aiBuildDialog);if(typeof aiBuildSent=='function')aiBuildSent=aiIpa(aiBuildSent);if(typeof aiBuildAcc=='function')aiBuildAcc=aiIpa(aiBuildAcc)},0);
