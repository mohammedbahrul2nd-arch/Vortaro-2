/* ===== Kelas AI (v5.0): salin prompt belajar komprehensif untuk ChatGPT / Claude / Gemini =====
   Prompt dibangun dari materi aplikasi + kosakata/grammar yang masih lemah (lupa, belajar ulang,
   salah di latihan kalimat, masih belajar) PADA BAHASA YANG SAMA. Berlaku untuk semua bahasa.
   Modul ini hanya memakai fungsi/data app.js saat dipanggil, jadi aman dimuat sebelum app.js. */
const AIP={
 zh:{n:'Mandarin',fmt:'汉字 (spasi antar kata) / pinyin bertanda nada / arti Indonesia',
  lens:['urutan kata dan posisi keterangan (waktu, tempat, cara)','partikel & aspek yang terlibat (了, 过, 着, 的/得/地, 吗, 呢) bila relevan','penggolong / kata bilangan yang dipakai','nada dan perubahan nada yang rawan salah dengar (不, 一, nada 3)','lisan vs tulis, santai vs formal'],
  mn:'pecah hanzi menjadi radikal/komponen bermakna, cerita visual, kaitkan nada dengan gerakan tangan/gambar, kata majemuk lain yang memakai hanzi yang sama',
  jb:'jangan menerjemahkan kata per kata dari bahasa Indonesia (tidak ada imbuhan, jamak, atau kala seperti di Indonesia)'},
 ja:{n:'Jepang',fmt:'tulisan Jepang asli (kanji+kana) / hiragana atau furigana / romaji / arti Indonesia',
  lens:['tingkat kesopanan (kasual, です・ます, hormat) dan kapan dipakai','partikel yang terlibat (は・が・を・に・で・へ・と dst.) dan alasan pemilihannya','bentuk kata kerja / kata sifat yang terlibat (kelompok 1/2/3, bentuk kamus・ます・て・た・ない) dan cara membentuknya','urutan kata SOV dan pelesapan subjek','nuansa: sopan vs memaksa, lisan vs tulis'],
  mn:'pecah kanji menjadi komponen + bacaan on/kun, kata serumpun yang memakai kanji sama, gambar mental, kaitkan bunyi dengan kata Indonesia',
  jb:'jangan memindahkan struktur Indonesia (subjek-dulu, tanpa partikel) ke bahasa Jepang'},
 de:{n:'Jerman',fmt:'kalimat Jerman / arti Indonesia',
  lens:['gender & artikel (der/die/das) beserta bentuk jamaknya','kasus (Nominativ/Akkusativ/Dativ/Genitiv) dan akhiran yang berubah','posisi kata kerja (V2, akhir klausa, Satzklammer)','konjugasi, kata kerja kuat/tak beraturan, kata kerja terpisah, Perfekt vs Präteritum','Du vs Sie dan register'],
  mn:'kognat dengan bahasa Inggris/Belanda/Indonesia, warna untuk gender (der biru, die merah, das hijau), kata majemuk dipecah, kalimat jangkar yang memuat artikelnya',
  jb:'jangan memakai urutan kata Indonesia/Inggris begitu saja; perhatikan posisi kata kerja dan kasus'},
 nl:{n:'Belanda',fmt:'kalimat Belanda / arti Indonesia',
  lens:['de vs het dan bentuk jamak (-en / -s)','posisi kata kerja (V2, akhir klausa) dan urutan waktu-cara-tempat','kata kerja tak beraturan, kata kerja terpisah, voltooid (hebben/zijn)','kata "er", diminutif -je','jij/je vs u dan register','pelafalan khas (g, ui, ij, eu) yang rawan salah dengar'],
  mn:'kognat dengan Jerman/Inggris/Indonesia (banyak serapan Belanda), asosiasi bunyi, kata majemuk dipecah, kalimat jangkar yang memuat de/het-nya',
  jb:'jangan menyamakan urutan kata dengan bahasa Indonesia/Inggris; waspadai "false friend" dengan Jerman'},
 en:{n:'Inggris',fmt:'kalimat Inggris / arti Indonesia (IPA hanya bila diminta)',
  lens:['kala & aspek yang dipakai (simple, continuous, perfect) dan alasan pemilihannya','bentuk kata kerja: -s orang ketiga, past, past participle, -ing, kata kerja tak beraturan, auxiliary & modal','artikel (a / an / the / tanpa artikel), countable vs uncountable, dan bentuk jamak','preposisi & kolokasi (depend on, afraid of), phrasal verb (bisa dipisah atau tidak)','register (formal vs kasual, contraction, hedging) dan nuansa kata','pelafalan: ejaan ≠ bunyi, tekanan kata/kalimat, bunyi yang sering tertukar (th, v/w, ship/sheep)'],
  mn:'kognat & serapan Indonesia–Inggris (banyak, tapi waspadai false friend), pecah kata dengan afiks (un-, re-, -tion, -able, -ness), kolokasi dalam kalimat jangkar, asosiasi bunyi, IPA untuk kata yang ejaannya menipu',
  jb:'jangan menerjemahkan kata per kata dari bahasa Indonesia (Indonesia tanpa kala, artikel, dan jamak wajib); Inggris selalu butuh subjek dan kata kerja finit; waspadai false friend (actually ≠ aktual, eventually ≠ akhirnya sekali, sensible ≠ sensibel, library ≠ libero)'},
 eo:{n:'Esperanto',fmt:'kalimat Esperanto / arti Indonesia',
  lens:['akhiran kelas kata (-o, -a, -e, -i, -as/-is/-os/-us/-u)','akusatif -n (objek & arah) dan urutan kata yang fleksibel','awalan/akhiran pembentuk kata (mal-, -ig-, -iĝ-, -ej-, -ul-, -ad-, -et-, -eg- dst.)','tabel korelatif (ki-, ti-, i-, ĉi-, neni-)','pembentukan kata dari akar'],
  mn:'pecah menjadi akar + afiks, kemiripan dengan bahasa Latin/Roman/Inggris, satu akar membuka satu keluarga kata',
  jb:'jangan lupa -n pada objek dan jangan membuat kata baru tanpa dasar akar yang jelas'}};
const AIX=['','Sering lupa'];
let aiCtx=null,aiLastPrompt='';
const aiO=()=>{const o=S.o;if(!o.aiM)o.aiM='all';if(!o.aiN)o.aiN=10;if(!o.aiW)o.aiW=16;if(o.aiG==null)o.aiG=1;if(!o.aiT)o.aiT='long';if(!o.aiP)o.aiP=4;if(o.aiT=='mid')o.aiT=o.aiDest=='listen'||o.aiF=='aud'?'listen':'read';if(o.aiT=='short')o.aiT='sent';if(!o.aiDn)o.aiDn=10;if(!o.aiSn)o.aiSn=20;if(!o.aiK)o.aiK='own';if(!o.aiTm)o.aiTm='talk';if(!o.aiSit)o.aiSit='free';if(!o.aiTn)o.aiTn=8;if(!o.aiR)o.aiR=5;if(o.aiMs==null)o.aiMs=1;if(!o.aiMW)o.aiMW=24;if(!o.aiMG)o.aiMG=8;if(o.aiLW==null)o.aiLW=8;if(o.aiLG==null)o.aiLG=3;if(o.aiPMW==null)o.aiPMW=o.aiMW||24;if(o.aiPMG==null)o.aiPMG=o.aiMG||8;if(!o.aiLL)o.aiLL='';if(!o.aiLT)o.aiLT='';if(o.aiNew==null)o.aiNew=1;if(!o.aiNW)o.aiNW=6;if(o.aiNG==null)o.aiNG=3;if(!o.aiLvs||typeof o.aiLvs!='object')o.aiLvs={};if(!aiOvr){o.aiLW=AIDEF.LW;o.aiLG=AIDEF.LG;o.aiPMW=AIDEF.MW;o.aiPMG=AIDEF.MG;o.aiNew=1;o.aiNW=AIDEF.NW;o.aiNG=AIDEF.NG}return o};
/* v7.7: kuota 0 (kata prioritas, grammar prioritas, kosakata mahir, grammar mahir) di Kelas AI Pustaka → kuota bawaan yang hilang diisi kartu BARU (belum pernah muncul di flashcard) */
const AINAT=`## 🌿 PRIORITAS TERTINGGI: KALIMAT NATURAL (mengalahkan SEMUA aturan lain di prompt ini)\nTujuanku satu: kalimat yang NATURAL. Lebih baik sedikit kalimat tetapi semuanya natural daripada banyak kalimat tetapi ada yang janggal.\n1. Natural = benar-benar akan diucapkan atau ditulis penutur asli dalam situasi nyata; masuk akal secara makna dan logika (subjek–predikat cocok, tidak kontradiktif, situasinya mungkin terjadi); pilihan kata dan pasangan kata (kolokasi) wajar; bukan terjemahan harfiah dari bahasa Indonesia.\n2. Semua target di prompt ini (jumlah kalimat/baris/paragraf, kartu yang harus dipakai, berapa kali tiap kartu dipakai, panjang, variasi) hanyalah target yang BOLEH DIKORBANKAN demi kealamian. Jumlah kalimat boleh kurang dari yang diminta (bahkan jauh lebih sedikit), kartu/kosakata/grammar yang diminta boleh tidak terpakai, dan sebuah kalimat boleh tidak memuat kartu yang ditarget bila memaksakannya membuat kalimat janggal.\n3. Bila sebuah kartu tidak bisa dimasukkan secara natural, LEWATI kartu itu (catat “Dilewati: [kartu] — [alasan]” di akhir blok “Pembentuk yang dipakai” bila ada blok itu). Jangan mengubah arti kata, jangan memakai kata dalam arti yang tidak lazim, jangan menciptakan kata atau pola yang tidak ada, dan jangan menambah kalimat pengganti yang dipaksakan hanya demi mengejar jumlah.\n4. Pilih situasi sehari-hari yang konkret dan wajar; pakai kosakata umum dan sederhana untuk melengkapi kalimat.\n5. Setelah menulis, periksa tiap kalimat satu per satu dengan pertanyaan: “Apakah penutur asli benar-benar akan mengatakannya seperti ini?” Bila jawabannya tidak atau ragu, tulis ulang dengan susunan lain atau BUANG kalimat itu.\n6. Penomoran tetap berurutan tanpa lompat sesuai jumlah kalimat yang benar-benar ditulis; arti, romanisasi, blok “Pembentuk yang dipakai”, dan blok TAG hanya berisi nomor yang benar-benar ada.`;
/* v7.107: kuota Kelas AI Pustaka tetap (tanpa pengaturan). v7.112: DIKALI 3 → kosakata prioritas (sedang dipelajari) 45, grammar prioritas 15, kosakata mahir 45, grammar mahir 30, kosakata baru (belum pernah dipelajari) 60, grammar baru 15 */
const AIDEF={LW:90,LG:30,MW:90,MG:60,NW:120,NG:30};/* v7.126: DIKALI 2 dari 7.112 (45/15/45/30/60/15) */let aiOvr=0;
const aiLost=o=>({w:(o.aiLW===0?AIDEF.LW:0)+(o.aiPMW===0?AIDEF.MW:0),g:(o.aiLG===0?AIDEF.LG:0)+(o.aiPMG===0?AIDEF.MG:0)});
const aiNewOn=o=>{const x=aiLost(o);return(o.aiNew||x.w||x.g)?1:0};
const aiNQ=o=>{const x=aiLost(o),b=o.aiNew?1:0;return{w:(b?o.aiNW:0)+x.w,g:(b?o.aiNG:0)+x.g,lw:x.w,lg:x.g}};
const aiClean=s=>String(s||'').replace(/\s*\$\\rightarrow\$\s*/g,' → ').replace(/\s+/g,' ').trim();
const aiIsV=k=>String(k).indexOf('@')>=0;
/* v7.115: prompt dibagi DUA pesan. Pesan ① = instruksi, pesan ② = daftar kartu pembentuk (KARTU PRIORITAS / KARTU BARU / PEMBENTUK / profil belajar).
   Penyusun prompt membungkus blok daftar kartu dengan penanda aiCB(); aiSplit() memisahkannya. aiFlat() = prompt utuh tanpa penanda (dipakai laporan kartu Pustaka). */
const AIK0='⟦K⟧',AIK1='⟦/K⟧';
const aiCB=s=>s?AIK0+s+AIK1:'';
const aiFlat=raw=>String(raw==null?'':raw).split(AIK0).join('').split(AIK1).join('');
const AIPTR=`## 🗂️ DAFTAR KARTU — DIKIRIM TERPISAH\nDaftar kartuku (kartu prioritas / kartu baru / kartu pembentuk / profil belajar) TIDAK ada di pesan ini; aku kirim di pesan BERIKUTNYA. Semua rujukan “daftar di atas”, “daftar di bawah”, “profilku”, atau “kartu pembentuk” di instruksi ini berarti daftar kartu di pesan kedua itu.`;
const AIEND=`⏸️ PESAN INI HANYA INSTRUKSI. Jangan menulis hasil apa pun dulu. Balas SATU kalimat saja: “Instruksi diterima. Kirim daftar kartunya.” lalu tunggu. Perintah “mulai”, “kerjakan sekarang”, atau “tulis” di instruksi ini baru berlaku SETELAH pesan daftar kartu kuterima. Setelah itu kerjakan dengan format keluaran PERSIS seperti instruksi (tanpa kalimat pembuka atau penutup).`;
const AICH=`DAFTAR KARTU — lanjutan dari pesan instruksi tadi. Kerjakan SEKARANG sesuai SEMUA instruksi itu, dan keluarkan HANYA format yang diminta (tanpa kalimat pembuka atau penutup).`;
function aiSplit(raw){raw=String(raw==null?'':raw);const re=/⟦K⟧([\s\S]*?)⟦\/K⟧/g,cards=[];let first=0;
 const ins=raw.replace(re,(a,b)=>{cards.push(b.trim());if(!first){first=1;return AIPTR}return''}).replace(/\n{3,}/g,'\n\n').trim();
 if(!cards.length)return{ins:aiFlat(raw).trim(),cards:'',has:0,flat:aiFlat(raw)};
 return{ins:ins+'\n\n'+AIEND,cards:AICH+'\n\n'+cards.join('\n\n'),has:1,flat:aiFlat(raw)}}
const aiPC=c=>PN[c[1]]||'Kata';

/* ---------- label & skor kelemahan: berdasarkan STATUS SAAT INI ----------
   Kartu yang sudah matang (interval ≥ 21 hari; grammar ≥ batas GCAP) dianggap sudah diingat,
   walau jumlah "lupa" lampaunya masih tercatat. Kalimat salah hanya dihitung bila baru (21 hari)
   dan percobaan terakhirnya belum tepat. */
const aiRem=(c,g)=>!!c&&c.t==2&&c.i>=(g?Math.min(21,typeof GCAP!='undefined'?GCAP:20):21);
function aiState(k,g){const c=S.srs[k];if(c&&c.z)return null;if(aiRem(c,g))return null;
 const t=[];let s=0,t1=0;
 if(c&&c.t==3){t.push('baru lupa, belajar ulang'+(c.l>0?' (lupa '+c.l+'× total)':''));s+=22;t1=1}
 else if(c&&c.t==1){t.push('masih belajar');s+=12}
 else if(c&&c.t==2){const f=(21-Math.min(c.i,21))/21;
  if(c.l>0){t.push('lupa '+c.l+'× · interval baru '+c.i+' hr');s+=8+2*Math.min(c.l,3)+4*f;t1=1}
  else{t.push('ulasan muda ('+c.i+' hr)');s+=4+3*f}}
 else if(S.p[k]==1){t.push('sedang dipelajari');s+=5}
 return{t,s,t1}}
function aiWrongRecent(k,g){if(g){const a=(LT('a')[k]||[]).filter(x=>Date.now()-x[0]<2592e6).slice(-4);if(!a.length)return 0;let b=0,w=1,tt=0;a.slice().reverse().forEach(x=>{b+=w*(x[2]==2?0:x[2]==1?.5:1);tt+=w;w*=.8});return b/tt>=.4?1:0}
 const h=(SI.w[k]||[]).filter(x=>Date.now()-x.t<18144e5);return h.length&&h[h.length-1].r<2?h.filter(x=>x.r==0).length||1:0}
/* kandidat kosakata lemah untuk satu bahasa */
function aiPoolV(L,exK){const keys=new Set();Object.keys(S.srs).forEach(k=>keys.add(k));Object.keys(S.p).forEach(k=>{if(S.p[k]==1)keys.add(k)});
 const out=[];keys.forEach(k=>{if(!aiIsV(k)||lang(k)!=L||k==exK)return;const c=K[base(k)];if(!c||!aiEntOk(k,c[3][L]))return;
  const st0=aiState(k,0);if(!st0)return;const wr=(SI.w[base(k)]||[]).filter(h=>(h.l||'')==L).length?aiWrongRecent(base(k),0):0;
  let s=st0.s,tags=st0.t.slice(),t1=st0.t1;if(wr){s+=6;t1=1;tags.push('salah di latihan kalimat baru-baru ini')}
  if(s<=0)return;out.push({E:1,k,c,s,tags,tier:t1?1:2,pos:c[1]})});return out}
/* kandidat grammar lemah */
function aiPoolG(L,exK){const keys=new Set();Object.keys(S.srs).forEach(k=>{if(GK[k])keys.add(k)});Object.keys(S.p).forEach(k=>{if(GK[k]&&S.p[k]==1)keys.add(k)});Object.keys(LT('a')).forEach(k=>{if(GK[k])keys.add(k)});
 const out=[];keys.forEach(k=>{const g=GK[k];if(!g||g[1]!=L||k==exK)return;const c=S.srs[k];if(aiRem(c,1))return;
  const st0=aiState(k,1)||{t:[],s:0,t1:0},wr=aiWrongRecent(k,1);let s=st0.s,tags=st0.t.slice(),t1=st0.t1;
  if(wr){s+=8;t1=1;tags.push('salah di latihan grammar baru-baru ini')}
  if(s<=0)return;out.push({k,g,s,tags,tier:t1?1:2})});return out}
/* kartu yang sudah MAHIR (matang di SRS atau ditandai Selesai): bahan pembentuk kalimat yang aman. Bisa kosakata maupun grammar. */
function aiPoolM(L,exK){const keys=new Set(),W=[],G=[];Object.keys(S.srs).forEach(k=>keys.add(k));Object.keys(S.p).forEach(k=>{if(S.p[k]==2)keys.add(k)});
 keys.forEach(k=>{if(k==exK)return;const c=S.srs[k];if(c&&c.z)return;const g=!!GK[k];if(!(S.p[k]==2||aiRem(c,g?1:0)))return;
  const tg=['sudah mahir'+(c&&c.t==2?' (interval '+c.i+' hr)':'')],sc=Math.min((c&&c.i)||30,120)/120;
  if(g){const gg=GK[k];if(gg&&gg[1]==L)G.push({k,g:gg,s:sc,tags:tg,tier:3})}
  else if(aiIsV(k)&&lang(k)==L){const cc=K[base(k)];if(cc&&aiEntOk(k,cc[3][L]))W.push({E:1,k,c:cc,s:sc,tags:tg,tier:3,pos:cc[1]})}});
 return{W,G}}
function aiSort(a,jit){return a.map(x=>({...x,j:x.s+Math.random()*(jit||0)})).sort((x,y)=>y.j-x.j)}
function aiTake(a,N){const q={V:Math.ceil(N*.4),N:Math.ceil(N*.35),A:Math.ceil(N*.25),O:Math.ceil(N*.15)},u={},out=[],rest=[];
 for(const x of a){const p=x.pos||'O';if(out.length<N&&(u[p]||0)<(q[p]||1)){out.push(x);u[p]=(u[p]||0)+1}else rest.push(x)}
 for(const x of rest){if(out.length>=N)break;out.push(x)}
 return out.sort((x,y)=>x.tier-y.tier||y.j-x.j)}

/* ---------- teks bantu ---------- */
function aiForm(e,pos,L){let t='';
 if(L=='de'&&typeof DX!='undefined'&&DX){if(pos=='N'&&DX.n[e[0]])t='jamak: '+DX.n[e[0]];else if(pos=='V'&&DX.v[e[0]])t='er/sie/es · Präteritum · Perfekt: '+DX.v[e[0]]}
 else if(L=='nl'&&typeof DXN!='undefined'&&DXN){if(pos=='N'&&DXN.n[e[0]])t='jamak: '+DXN.n[e[0]];else if(pos=='V'&&DXN.v[e[0]])t='hij/zij/het · verleden · voltooid: '+DXN.v[e[0]];else if(pos=='A'&&DXN.a[e[0]])t='komparatif: '+DXN.a[e[0]]}
 else if(L=='en'&&typeof DXE!='undefined'&&DXE){const w=String(e[0]).trim();if(pos=='N'&&DXE.n[w])t='jamak: '+DXE.n[w];else if(pos=='V'&&DXE.v[w])t='3sg · past · participle · -ing: '+DXE.v[w];else if(pos=='A'&&DXE.a[w])t='komparatif · superlatif: '+DXE.a[w]}
 return t}
/* v7.66: entri (kata) yang dimaksud kunci k~N; dipakai untuk label chip/judul agar entri ke-2 (sich vergnügen) tidak tampil sebagai kata pertama (spielen) */
const aiEntE=(c,L,k)=>{const es=c[3][L]||[];return es[ent(k)]||es[0]||['']};
const aiEntW=(c,L,k)=>aiEntE(c,L,k)[0];
/* entri k~N valid & bukan duplikat kata entri sebelumnya */
const aiEntOk=(k,es)=>{const e=es&&es[ent(k)];return!!e&&es.findIndex(x=>x[0]==e[0])==ent(k)};
function aiWordLine(c,L,x){const seen=new Set();let es=(c[3][L]||[]).filter(e=>!seen.has(e[0])&&seen.add(e[0])).slice(0,2);
 if(x&&x.E&&x.k&&(c[3][L]||[]).length>1){const e=(c[3][L]||[])[ent(x.k)];if(e)es=[e]}/* v7.60: baris kata kartu per-entri = kata entri itu saja */
 const w=es.map(e=>e[0]+(e[1]?' ('+e[1]+')':'')).join(' / '),f=es.map(e=>aiForm(e,c[1],L)).filter(Boolean)[0];
 return `${w} = ${c[2]} [${aiPC(c)}]`+(f?` · ${f}`:'')}
const aiLvOf=(c,L,k)=>{const e=aiEntE(c,L,k||'');return e&&e[3]?e[3]:''};
function aiExLines(g,n){return(g[7]||[]).slice(0,n).map(e=>'- '+e.split('\n').join(' | '))}
function aiSentHist(h){return h.s.replace(/\s+/g,' ').trim()}

/* konteks taksonomi grammar */
function aiTax(k){const out=[];if(!TX.G[k])return out;
 const t=txT(k),fn=txFn(k).map(x=>txL(x)),pr=txPri(k),reg=t.find(x=>x.startsWith('reg.')),nu=t.filter(x=>x.startsWith('nu.')),as=t.filter(x=>/^(kas|gen|pos|slot|cls|fin|ser|kol|afk)\./.test(x));
 const bits=[];if(fn.length)bits.push('fungsi: '+fn.join(' · '));if(pr)bits.push('prioritas: '+PRIL[pr]);if(reg)bits.push('register: '+txL(reg));if(nu.length)bits.push('nuansa: '+nu.map(txL).join(', '));if(as.length)bits.push('aspek: '+as.map(txL).join(', '));
 if(bits.length)out.push('Peta grammar: '+bits.join(' | '));
 const w=o=>{const wk=aiState(o,1);return wk&&wk.t.length?' (aku masih lemah di sini)':''};
 (KM[k]||[]).forEach(i=>{const c=TX.K[i],oth=c[1].map(([s,n])=>[txK(s),n]).filter(x=>x[0]&&x[0]!=k);if(oth.length)out.push(`Sering tertukar (${c[0]}):\n`+oth.map(([o,n])=>`  - ${txNm(o)} [${GK[o][2]}]${w(o)} — ${n}`).join('\n'))});
 const pk=PRK[k]||[],pb=PRR[k]||[];
 if(pk.length)out.push('Prasyarat (idealnya sudah dikuasai): '+pk.map(o=>txNm(o)+w(o)).join(', '));
 if(pb.length)out.push('Jadi dasar untuk: '+pb.slice(0,8).map(o=>txNm(o)).join(', '));
 return out}

/* ---------- pemilihan bahan ---------- */
function aiGather(k,jit){const o=aiO(),v=aiIsV(k),L=v?lang(k):GK[k][1];
 const pv=aiSort(aiPoolV(L,k),jit),pg=aiSort(aiPoolG(L,k),jit);
 const pm=aiPoolM(L,k),mv=aiSort(pm.W,6),mgp=aiSort(pm.G,6);
 return{k,v,L,poolV:pv,poolG:pg,words:aiTake(pv,o.aiW),gr:pg.slice(0,v?2:3),off:new Set(),poolMW:mv,poolMG:mgp,mw:aiTake(mv,o.aiMW),mg:mgp.slice(0,o.aiMG)}}


/* ---------- level kalimat: sesuai topik, atau level tertinggi yang dipilih di pengaturan ---------- */
function aiRank(L,n){const l=D.L.find(x=>x[0]==L);let i=l?l[4].indexOf(n):-1;if(i<0){const g=D.GL.find(x=>x[0]==L);i=g?g[3].indexOf(n):-1}return i}
function aiMaxLv(L){const o=S.o,names=[];const grab=a=>(a||[]).forEach(x=>{const p=String(x).split(':');if(p[0]==L&&p[1])names.push(p.slice(1).join(':'))});
 /* v7.112: level yang DIPILIH di panel Kelas AI (aiLvs) didahulukan; sebelumnya hanya filter flashcard yang dibaca sehingga pilihan level tidak masuk ke prompt */
 try{const ex=aiLvAct(L);if(ex&&ex.exp)ex.list.forEach(n=>names.push(n))}catch(e){}
 if(!names.length){grab(o.ff);grab(o.gff)}if(!names.length){grab(S.f);grab(S.gf)}
 let best=null,bi=-1;names.forEach(n=>{const i=aiRank(L,n);if(i>bi){bi=i;best=n}});return best}
function aiEff(L,own){if(aiO().aiK!='max')return own;const m=aiMaxLv(L);return m&&aiRank(L,m)>aiRank(L,own)?m:own}
function aiLvNote(L,own){const e=aiEff(L,own);return e&&own&&e!=own?` Level kalimat: ${e} (level tertinggi yang kupilih di aplikasi; topik utama sendiri berlevel ${own}). Kalimat boleh memakai tata bahasa dan kosakata setingkat itu, tetapi SEMUA kartu yang sedang kupelajari di daftar tetap wajib dipakai.`:''}
/* ---------- penyusun prompt ---------- */
function aiWeakBlock(ctx){const L=ctx.L,P=AIP[L],o=aiO(),ws=ctx.words.filter((x,i)=>!ctx.off.has(i)),h=[];
 const line=x=>`- ${aiWordLine(x.c,L,x)} — ${x.tags.join('; ')}`;
 const t1=ws.filter(x=>x.tier==1),t2=ws.filter(x=>x.tier==2);
 h.push(`### Kosakata ${P.n} yang masih lemah (data nyata dari riwayat belajarku)`);
 if(!ws.length)h.push(`(Aku belum punya kosakata ${P.n} yang tercatat lemah. Pakai kosakata umum yang sederhana untuk level ini.)`);
 else{if(t1.length)h.push(`SERING LUPA / SALAH (prioritas tertinggi, ulang paling sering):\n`+t1.map(line).join('\n'));
  if(t2.length)h.push(`MASIH BELAJAR / PENGULANGAN:\n`+t2.map(line).join('\n'))}
 const gs=o.aiG?ctx.gr:[];
 if(gs.length)h.push(`### Grammar ${P.n} lain yang masih lemah (sentuh ringan di contoh bila wajar, jangan jadi fokus)\n`+gs.map(x=>`- ${x.g[4]} [${x.g[2]}] — ${x.tags.join('; ')}${x.g[6]?' · pola: '+aiClean(x.g[6]):''}`).join('\n'));
 return h.join('\n\n')}

function aiRules(ctx,main,hasW,hasG){const gx=hasW||hasG,ex=[hasW?'kosakata lemah (prioritas SERING LUPA)':'',hasG?'grammar lemah':''].filter(Boolean).join(' dan/atau ');
 return `## ⚖️ ATURAN WAJIB UNTUK SETIAP KALIMAT\nBerlaku untuk SEMUA kalimat yang kamu tulis: contoh, dialog, soal tes, jawaban benar, dan kartu hafalan.\n**Namun KEALAMIAN LEBIH PENTING daripada semua aturan di bawah:** kalimat harus natural (benar-benar dipakai penutur asli) dan masuk akal. Bila sebuah aturan di bawah membuat kalimat janggal, jangan paksakan: pakai elemen lain, kurangi jumlah contoh, atau lewati elemen itu dengan menulis “(dilewati: alasan)”. Lebih baik contoh lebih sedikit tetapi natural.\n`+
 `1. SETIAP kalimat HARUS memuat ${main}. Tidak boleh ada satu pun kalimat tanpa unsur ini. **Tebalkan** bagian yang menunjukkannya.\n`+
 (gx?`2. Di samping itu, SETIAP kalimat harus memuat minimal 1 elemen tambahan dari profil belajarku: ${ex}. Maksimal 3 elemen tambahan per kalimat supaya fokus tetap pada topik utama. Tandai elemen tambahan dengan _garis bawah_ atau huruf miring.\n3. Topik utama harus selalu menonjol; elemen tambahan hanya pendamping. Semua elemen di profilku harus muncul minimal 1× di seluruh jawaban, dan yang SERING LUPA minimal 2× dalam konteks berbeda.\n4. Jika sebuah elemen tambahan tidak cocok secara gramatikal atau makna, pakai elemen lain dari daftar, atau tulis “(dilewati: alasan)”. Jangan merusak kealamian kalimat demi memaksa elemen.\n`:`2. Kosakata pendamping: pakai kata sederhana yang umum; beri arti bila ada kata baru.\n`)+
 `${gx?5:3}. Di bawah setiap kalimat contoh tulis satu baris label: “Topik utama: … | Tambahan: …” agar aku bisa memeriksa bahwa aturan ini dipenuhi.`}
function aiBuildG(ctx){const o=aiO(),g=GK[ctx.k],L=ctx.L,P=AIP[L],eff=aiEff(L,g[2]),lvN=aiLvNote(L,g[2]),N=o.aiN,step=o.aiM=='step',ws=ctx.words.filter((x,i)=>!ctx.off.has(i)),hasW=ws.length>0;
 const kv=(g[10]||[]).filter(p=>p[0]||p[1]),cat=aiClean(g[3]),hist=(SI.g[ctx.k]||[]).filter(h=>h.r<2).slice(-3);
 const T=[];
 T.push(`## 🎯 PERAN\nKamu guru ${P.n} berpengalaman sekaligus pelatih memori. Muridmu: penutur bahasa Indonesia yang belajar ${P.n} (level ${eff}).${lvN} Jelaskan dalam bahasa Indonesia, tulis semua contoh dalam bahasa ${P.n}. Gaya: jelas, hangat, konkret, tanpa basa-basi panjang. Jika ragu soal fakta bahasa (pengecualian, nuansa), katakan ragu, jangan mengarang. Pakai bentuk yang natural, bukan terjemahan harfiah.`);
 const tp=[`Grammar: ${g[4]} (${P.n} ${g[2]})`];if(cat)tp.push(`Kategori: ${cat}`);if(g[5])tp.push(`${g[11]||'Fungsi'}: ${g[5]}`);if(g[6])tp.push(`Pola: ${g[6]}`);
 if(kv.length)tp.push(`Tabel/rincian: ${kv.map(p=>p[0]+' = '+p[1]).join('; ')}`);
 if(g[8].length)tp.push(`${g[12]||'Keterangan'}:\n`+g[8].map(x=>'- '+x).join('\n'));
 if(g[9].length)tp.push(`Kasus khusus:\n`+g[9].map(x=>'- '+x).join('\n'));
 if(g[7].length)tp.push(`Contoh dari materiku (jadikan acuan, jangan disalin mentah):\n`+aiExLines(g,3).join('\n'));
 aiTax(ctx.k).forEach(x=>tp.push(x));
 T.push(`## 📘 TOPIK HARI INI\n`+tp.join('\n'));
 let pr=`## 🧠 PROFIL BELAJARKU (dari aplikasi Vortaro)\nPakai data ini sebagai BAHAN contoh supaya aku sekalian mengulang apa yang paling sering kulupa.\n\n`+aiWeakBlock(ctx);
 if(hist.length)pr+=`\n\n### Kalimat buatanku sebelumnya dengan grammar ini (belum tepat)\n`+hist.map(h=>'- '+aiSentHist(h)).join('\n')+`\nAnalisis pola kesalahanku, koreksi, lalu sebut 1–2 kebiasaan yang perlu kuwaspadai.`;
 T.push(aiCB(pr));
 T.push(aiRules(ctx,`grammar utama “${g[4]}”${g[6]?' (pola: '+aiClean(g[6])+')':''} dalam bentuk yang benar`,hasW,o.aiG&&ctx.gr.length>0));
 const lens=P.lens.map(x=>'   · '+x).join('\n');
 const S1=[
 `**1. Gambaran besar** — 3–4 kalimat: grammar ini untuk apa dan intuisi intinya, dengan analogi ke bahasa Indonesia.`,
 `**2. Rumus & cara membentuk** — langkah demi langkah (tabel bila ada pola/bentuk), termasuk pengecualian. Pastikan poin-poin berikut tercakup bila relevan:\n${lens}`,
 `**3. Kapan dipakai & kapan JANGAN** — situasi nyata, nuansa, register; beri 2 contoh “benar tapi tidak natural” beserta alasannya.`,
 `**4. Jebakan penutur Indonesia** — kesalahan paling sering; ingat: ${P.jb}. Tiap jebakan dengan contoh salah → benar.`,
 `**5. Pembeda dengan pola mirip** — tabel perbandingan singkat dengan pola yang sering tertukar${(KM[ctx.k]||[]).length?' (lihat “Sering tertukar” di atas)':''}.`,
 `**6. ${N} contoh kalimat berjenjang** (mudah → sulit; 1–3 pendek, sisanya makin natural). Setiap kalimat mengikuti ATURAN WAJIB di atas (grammar utama + elemen dari profilku). Untuk tiap kalimat: (a) ${P.fmt}; (b) bedah kata per kata singkat; (c) 1 kalimat “kenapa grammar ini dipakai di sini”; (d) baris label. Tutup dengan tabel rekap: elemen profil | bentuk yang dipakai | nomor kalimat.`,
 `**7. Mini dialog** 5–6 baris, tiap baris tetap memuat grammar utama${hasW?' plus elemen dari profilku':''} (aturan wajib berlaku), lengkap dengan terjemahan.`,
 `**8. Jembatan ingatan (mnemonik)** — ${hasW?'untuk setiap kata SERING LUPA di profilku, buat 1 asosiasi yang mudah diingat':'untuk 3 kata kunci dari pelajaran ini, buat 1 asosiasi yang mudah diingat'}; teknik yang bisa dipakai: ${P.mn}. Tambahkan 1 kalimat “jangkar” pendek yang gampang diingat, dan 1 rumus mnemonik untuk grammar ini.`,
 `**9. Tes ingat aktif** — JANGAN tampilkan jawaban dulu; tunggu jawabanku, lalu koreksi satu per satu dan jelaskan kesalahanku:\n   A. 5 soal isian rumpang (cloze) pada bagian grammar utama atau elemen profilku;\n   B. 5 soal terjemahan Indonesia → ${P.n} (kalimat sumber harus menuntut grammar utama);\n   C. 3 kalimat salah yang harus kuperbaiki (jebakan yang umum);\n   D. 3 soal “pilih yang tepat” antara pola mirip;\n   E. 1 tantangan produksi: aku menulis 3 kalimat sendiri dengan grammar ini + 3 kata dari profilku, kamu koreksi.`,
 `**10. Rangkuman & kartu hafalan** — rumus 1 kalimat + cheat-sheet 5 baris; lalu 8 kartu flashcard “depan | belakang”, satu per baris, siap disalin. Kartu berisi kalimat harus memuat grammar utama + elemen profilku.`,
 `**11. Jadwal ulang** — saran apa yang diulang hari ini, besok, +3, +7, +14 hari, dan 1 aktivitas 5 menit untuk setiap sesi.`];
 if(!step)T.push(`## 🛠️ CARA MENGAJAR (ikuti urutan, beri judul bernomor)\n`+S1.join('\n\n')+`\n\nAturan format: tabel untuk rumus/perbandingan/rekap; **tebal** untuk kata lemahku; jangan memotong di tengah bagian. Jika jawaban terlalu panjang, bagi jadi beberapa pesan dan akhiri tiap pesan dengan “ketik: lanjut”. Di akhir, tanya bagian mana yang masih membingungkan dan tawarkan sesi latihan lanjutan.`);
 else T.push(`## 🛠️ CARA MENGAJAR — MODE INTERAKTIF BERTAHAP\nAjari aku seperti les privat, bukan ceramah: kirim SATU tahap per pesan lalu berhenti dan tanya “sudah paham / lanjut?”. Jika aku bilang bingung, jelaskan ulang dengan cara berbeda sebelum lanjut.\nTahap 1–5 (konsep): ceritakan secara ringkas, lalu ajukan 1 pertanyaan cek-pemahaman sebelum lanjut.\nTahap 6–7: contoh dan dialog (aturan kosakata lemah di bawah).\nTahap 8: mnemonik.\nTahap 9: tes ingat — SATU soal per giliran, tunggu jawabanku, beri umpan balik, dan ULANGI soal/kata yang kujawab salah beberapa soal kemudian.\nTahap 10–11: rangkuman, kartu hafalan, jadwal ulang.\n\nIsi tiap tahap:\n`+S1.join('\n')+`\n\nMulai dari tahap 1 sekarang.`);
 return T.join('\n\n')}

function aiBuildV(ctx){const o=aiO(),L=ctx.L,P=AIP[L],c=K[base(ctx.k)],N=o.aiN,step=o.aiM=='step',ws=ctx.words.filter((x,i)=>!ctx.off.has(i)),hasW=ws.length>0;
 const es=c[3][L]||[],lv0=aiLvOf(c,L,ctx.k),lv=aiEff(L,lv0),lvN=aiLvNote(L,lv0),wr=(SI.w[base(ctx.k)]||[]).filter(h=>h.r==0&&(h.l||'')==L).length,tg=(()=>{const x=aiState(ctx.k,0),cc=S.srs[ctx.k];return x?x.t:(cc&&cc.t==2?['sudah cukup matang (interval '+cc.i+' hr)']:[])})(),hist=(SI.w[base(ctx.k)]||[]).filter(h=>h.r<2&&(h.l||'')==L).slice(-2);
 const T=[];
 T.push(`## 🎯 PERAN\nKamu guru ${P.n} berpengalaman sekaligus pelatih memori. Muridku penutur bahasa Indonesia yang belajar ${P.n}${lv?` (level ${lv})`:''}.${lvN} Jelaskan dalam bahasa Indonesia; semua contoh dalam bahasa ${P.n}. Gaya: jelas, hangat, konkret, tanpa basa-basi. Jika ragu soal fakta bahasa, katakan ragu, jangan mengarang. Pakai bentuk natural, bukan terjemahan harfiah.`);
 const tp=[`Kata: ${aiWordLine(c,L,{E:1,k:ctx.k})}${lv0?' · level '+lv0:''}`];
 {const sn=new Set(),us=(es.length>1&&es[ent(ctx.k)]?[es[ent(ctx.k)]]:es).filter(e=>!sn.has(e[0])&&sn.add(e[0]));us.forEach(e=>{if(e[2])tp.push(`Contoh dari materiku${us.length>1?' ('+e[0]+')':''}: ${e[2]}`)})}
 if(tg&&tg.length)tp.push(`Status belajarku untuk kata ini: ${tg.join('; ')}`);
 T.push(`## 📘 KATA YANG DIPELAJARI\n`+tp.join('\n'));
 let pr=`## 🧠 PROFIL BELAJARKU (dari aplikasi Vortaro)\nPasangkan kata utama dengan kosakata ${P.n} lain di bawah ini (yang sering kulupa atau masih kupelajari) supaya aku sekalian mengulang.\n\n`+aiWeakBlock(ctx);
 if(hist.length)pr+=`\n\n### Kalimat buatanku sebelumnya dengan kata ini (belum tepat)\n`+hist.map(h=>'- '+aiSentHist(h)).join('\n')+`\nKoreksi dan jelaskan kebiasaan salahku.`;
 T.push(aiCB(pr));
 {const wd=es.map(e=>e[0]).filter((x,i,a)=>a.indexOf(x)==i).join(' / ');T.push(aiRules(ctx,`kata utama “${wd}” (boleh dalam bentuk terkonjugasi/jamak/berubah sesuai tata bahasa)`,hasW,o.aiG&&ctx.gr.length>0))}
 const S1=[
 `**1. Inti kata** — makna utama + nuansa, ragam makna lain, kelas kata, bentuk-bentuk pentingnya (konjugasi/jamak/gender/bentuk sopan bila ada), pelafalan atau bacaan beserta jebakannya, register, dan seberapa sering dipakai.`,
 `**2. Anatomi & asal-usul** — komponen/akar/kognat/etimologi yang menjelaskan KENAPA artinya begitu. Teknik yang bisa dipakai: ${P.mn}.`,
 `**3. Kolokasi & frasa tetap** — 6–8 pasangan kata/pola yang paling sering dipakai penutur asli (termasuk partikel/preposisi/kasus yang menyertainya), masing-masing dengan arti.`,
 `**4. Keluarga kata & pembeda** — sinonim, antonim, kata turunan, dan kata mirip yang sering tertukar${hasW?' (cek juga daftar kata lemahku di atas)':''}: beda tegas + contoh minimal pasangan.`,
 `**5. ${N} contoh kalimat berjenjang** (mudah → sulit). Setiap kalimat mengikuti ATURAN WAJIB di atas: memuat kata utama + elemen dari profilku. Untuk tiap kalimat: ${P.fmt}; bedah singkat; catatan bila ada perubahan bentuk; baris label. Tutup dengan tabel rekap: elemen profil | bentuk | nomor kalimat.`,
 `**6. Mini cerita/dialog** 5–7 kalimat; tiap kalimat tetap memuat kata utama${hasW?' dan minimal 1 elemen profilku, dan seluruh cerita memuat SEMUA elemen profilku':''}, dengan terjemahan.`,
 `**7. Jembatan ingatan** — untuk kata utama${hasW?' dan setiap kata SERING LUPA':''}: 1 asosiasi (bunyi/gambar/cerita/komponen) + 1 kalimat jangkar yang mudah diingat.`,
 `**8. Tes ingat aktif** — JANGAN tampilkan jawaban dulu; tunggu jawabanku lalu koreksi satu per satu:\n   A. arti → ${P.n} (5 soal)  B. ${P.n} → arti (5 soal)  C. isian rumpang (5 soal; kalimat selalu memuat kata utama)  D. pilih kata yang tepat di antara kata mirip (3 soal)  E. 1 tantangan: aku menulis 3 kalimat dengan kata utama + kata dari profilku, kamu koreksi.`,
 `**9. Kartu hafalan & jadwal ulang** — 8 flashcard “depan | belakang” (satu per baris, siap disalin; kartu kalimat wajib memuat kata utama + elemen profil) dan jadwal ulang hari ini, besok, +3, +7, +14 hari.`];
 if(!step)T.push(`## 🛠️ CARA MENGAJAR (ikuti urutan, beri judul bernomor)\n`+S1.join('\n\n')+`\n\nAturan format: tabel untuk perbandingan/rekap; **tebal** untuk kata target. Jika jawaban terlalu panjang, bagi jadi beberapa pesan dan akhiri tiap pesan dengan “ketik: lanjut”. Di akhir, tanya bagian mana yang masih membingungkan.`);
 else T.push(`## 🛠️ CARA MENGAJAR — MODE INTERAKTIF BERTAHAP\nAjari seperti les privat: kirim SATU tahap per pesan lalu berhenti dan tanya “lanjut?”. Pada tahap 8 beri SATU soal per giliran, tunggu jawabanku, beri umpan balik, dan ULANGI soal/kata yang kujawab salah beberapa soal kemudian.\n\n`+S1.join('\n')+`\n\nMulai dari tahap 1 sekarang.`);
 return T.join('\n\n')}


/* ---------- prompt Sedang & Pendek: hasilnya DITEMPEL ke Pustaka (Reading atau Listening) ----------
   Supaya hasil AI bisa ditempel tanpa error dan romanisasi (Jepang/Mandarin) tidak pernah bergeser dari kalimatnya,
   tiap kalimat diberi nomor [paragraf.kalimat] di semua baris/blok. Parser Pustaka mencocokkan lewat nomor itu. */
const AIROM={ja:{n:'romaji',H:'ROMAJI',d:'romaji sistem Hepburn: spasi antar kata, partikel は ditulis “wa”, へ ditulis “e”, を ditulis “o”, vokal panjang pakai makron (ō, ū, ā, ī, ē), huruf pertama kalimat kapital, tanda baca diganti padanannya (。→ . 、→ , ！→ ! ？→ ?)',eos:'。！？'},
 zh:{n:'pinyin',H:'PINYIN',d:'pinyin bertanda nada (bukan angka nada), suku kata digabung per kata lalu dipisah spasi antar kata, huruf pertama kalimat kapital, tanda baca diganti padanannya (。→ . ，→ , ！→ ! ？→ ?)',eos:'。！？'}};
const AIDEST={acc:{n:'Akurat',ic:'🎯',lib:'Pustaka → Kalimat'},read:{n:'Reading',ic:'📖',lib:'Pustaka → Reading'},listen:{n:'Listening',ic:'🎧',lib:'Pustaka → Listening'},dialog:{n:'Dialog',ic:'💬',lib:'Pustaka → Dialog'},sent:{n:'Kalimat',ic:'🔤',lib:'Pustaka → Kalimat'}};
/* potongan aturan bersama */
const aiRomRule=(R,where)=>`${R.n[0].toUpperCase()+R.n.slice(1)}: ${R.d}. Isinya harus transliterasi PERSIS dari ${where} (bukan terjemahan; tidak boleh menghilangkan, menambah, atau menyingkat kata). Spasi antar kata dipakai program untuk mengenali kartuku, jadi segmentasinya harus konsisten: satu kata (termasuk kata majemuk) ditulis menyatu, partikel dan kata bantu dipisah.`;
const aiNoDeco=`Tanpa hiasan: tidak ada **tebal**, _miring_, #, tabel, bullet, emoji, atau tanda kurung penjelas di dalam kalimat; jangan dibungkus blok kode; tidak ada kalimat pembuka atau penutup di luar format di atas.`;
const aiTts=(P,rom,L)=>`MODE AUDIO: teks bahasa ${P.n} akan dibacakan text-to-speech, jadi di dalam kalimat (bahasa ${P.n} maupun Indonesia) JANGAN pakai tebal, miring, tanda * _ #, emoji, tanda kurung penjelas, singkatan, atau simbol (& % @ →). Tulis angka, jam, dan tanggal dengan kata/aksara yang enak dibacakan. ${rom?`Tulis kalimat ${P.n} dengan aksara biasa (${L=='ja'?'kanji + kana':'hanzi'}), tanpa furigana atau kurung. `:''}Kalimat pendek–sedang (${rom?'±15–40 karakter':'±8–20 kata'}) dengan tanda baca wajar.`;
const aiCap=x=>x[0].toUpperCase()+x.slice(1);
const aiGroup=(P,R,tag,sp)=>`${tag} ${sp?'A: ':''}[kalimat bahasa ${P.n}]\n`+(R?`${aiCap(R.n)}: [${R.n} kalimat itu]\n`:'')+`Arti: [arti bahasa Indonesia kalimat itu]`;
/* aturan pemisah bahasa: tiap bahasa di barisnya sendiri, supaya suara (TTS) hanya membaca bahasa asing */
const aiSplitRule=(P,R,L)=>`PISAHKAN BAHASA. Kalimat ${P.n} (baris 1) hanya berisi bahasa ${P.n}${R?` dengan aksara aslinya (${L=='ja'?'kanji + kana':'hanzi'}); tidak boleh ada huruf Latin, ${R.n}, atau terjemahan di baris 1`:'; tidak boleh ada terjemahan Indonesia di baris 1'}. ${R?`${aiCap(R.n)} hanya di baris 2 dan diawali label “${aiCap(R.n)}: ”. `:''}Arti Indonesia hanya di baris ${R?3:2} dan diawali label “Arti: ”. Jangan menyambung bahasa-bahasa itu dalam satu baris, dan jangan memakai tanda | / – → atau tanda kurung untuk menyambungnya.`;
const aiNum=(arr)=>arr.map((x,i)=>`${i+1}. ${x}`).join('\n');
const aiIntroFmt=d=>`FORMAT KELUARAN — ikuti PERSIS. Hasilnya akan langsung ditempel ke ${AIDEST[d].lib} di aplikasi hafalanku dan dibaca otomatis oleh program, jadi format yang melenceng berarti error.`;

/* ---------- blok TAG: grammar & bentuk kata kerja per kalimat (dibaca program untuk menghubungkan kartu ⇄ Pustaka) ---------- */
const AIFORM={ja:'ます形, ない形, て形, た形, 意向形, 使役, 受身, 可能, 条件(ば), 命令, たい形, たら, たり; gabungkan dengan “+” bila bertumpuk (mis. 使役+た形)',de:'Präsens, Präteritum, Partizip II, Infinitiv mit zu, trennbar (tulis dua bagian dipisah “ … ”, mis. steht … auf), Konjunktiv II, Imperativ',nl:'Presens, Imperfectum, Voltooid deelwoord, scheidbaar (tulis dua bagian dipisah “ … ”, mis. belt … op), Imperatief',en:'Present simple, Present continuous, Past simple, Past continuous, Present perfect, Past perfect, Future (will / be going to), Passive (be + V3), Modal + V, Conditional, Gerund (V-ing), To-infinitive, Phrasal verb terpisah (tulis dua bagian dipisah “ … ”, mis. pick … up), Imperative'};
function aiTagSpec(ctx,i1,i2){const o=aiO(),L=ctx.L,gs=[];
 if(ctx.cov){(ctx.pg||[]).forEach(x=>gs.push(x.g));(ctx.ng||[]).forEach(x=>gs.push(x.g))}
 if(!ctx.v&&GK[ctx.k])gs.push(GK[ctx.k]);(o.aiG?ctx.gr:[]).forEach(x=>{if(!gs.includes(x.g))gs.push(x.g)});if((o.aiMs||ctx.cov)&&ctx.mg)ctx.mg.forEach(x=>{if(!gs.includes(x.g))gs.push(x.g)});
 const twinN=new Map();D.G.forEach(x=>{const q=x[1]+'|'+x[2]+'|'+aiClean(x[4]);twinN.set(q,(twinN.get(q)||0)+1)});/* 7.127: judul kembar dalam bahasa+level yang sama diberi suffix #N (dari kunci kartu; kartu pertama tanpa suffix) agar tag tertaut ke kartu yang tepat */
 const leg=gs.slice(0,8).map((g,k)=>{const sm=String(g[0]).match(/#(\d+)$/);return `G${k+1} = ${aiClean(g[4])} (${g[2]})${sm&&twinN.get(g[1]+'|'+g[2]+'|'+aiClean(g[4]))>1?' #'+sm[1]:''}`}),hasV=true,hasF=!!AIFORM[L];
 const fmt=`TAG GRAMMAR & KATA KERJA\n`+(leg.length?leg.join('\n')+'\n':'')+`${i1} ${leg.length?'G1: [potongan kunci persis dari kalimat] >> [potongan arti Indonesia]':'G: [nama pola] = [potongan kunci persis dari kalimat] >> [potongan arti Indonesia]'}${hasV?' ; V: [bentuk kamus] > [bentuk di kalimat]'+(hasF?' ([nama bentuk bila berubah])':''):''}\n${i2} …`;
 const r=[`Setelah blok “Pembentuk yang dipakai”, tulis blok TAG (judul persis “TAG GRAMMAR & KATA KERJA”) di PALING AKHIR. Blok ini dibaca program untuk menghubungkan kartuku dengan kalimat, bukan untuk dibacakan.`];
 if(leg.length)r.push(`Di awal blok TAG, salin legenda G1, G2, … di atas APA ADANYA. Lalu untuk tiap nomor tulis satu baris: nomor, lalu item dipisah “ ; ”. Tiap grammar dari legenda yang dipakai di kalimat itu WAJIB ditulis “Gn: [potongan kunci persis dari kalimat] >> [potongan arti Indonesia]” (tanpa tag ini kalimat itu tidak bisa dijadikan soal rumpang di kartu grammar-ku). Grammar lain di luar legenda (maksimal 2) ditulis “G: [nama pola] = [potongan persis dari kalimat] >> [potongan arti Indonesia]”.`);
 else r.push(`Untuk tiap nomor tulis satu baris: nomor, lalu item dipisah “ ; ”. Tiap pola grammar yang dipakai di kalimat itu (maksimal 3) ditulis “G: [nama pola] = [potongan persis dari kalimat] >> [potongan arti Indonesia]”.`);
 r.push(`SOROTAN BAHASA ASING DAN INDONESIA (“ >> ”): setiap tag grammar menandai bagian kalimat yang TERPENGARUH grammar itu, di dua tempat sekaligus. Sebelum “ >> ” = potongan kunci di kalimat asing (persis seperti aturan potongan di bawah). Sesudah “ >> ” = potongan di baris “Arti” nomor yang sama yang menerjemahkan bagian itu: kata atau frasa Indonesia yang maknanya dibawa atau diubah oleh pola itu (kata kerja, kata bantu, partikel, kata hubung, atau keterangan yang bentuk dan artinya ditentukan polanya). Salin potongan Indonesia KARAKTER DEMI KARAKTER dari baris Arti (huruf besar/kecil boleh beda), pilih bagian terpendek yang utuh, dan untuk pola dua bagian pisahkan dengan “ … ”. Tulis arti Indonesia dengan kata yang jelas menerjemahkan pola itu supaya sorotannya ada. Bila pola benar-benar tidak punya padanan tersendiri di terjemahan, tulis “>> -”. Contoh: “G1: hat … gesehen >> sudah … melihat”. Program memeriksa bahwa potongan Indonesia ada di baris Arti; yang tidak ada dibuang (sorotan asingnya tetap dipakai). Tanda >> HANYA untuk tag G; tag V: tetap memakai “>” seperti biasa. Berlaku sama untuk kartu grammar utama maupun grammar lain di kalimat.`);
 if(hasV)r.push(`TAG KOSAKATA (V:) — WAJIB untuk SETIAP kata kartu (kosakata dari daftar KARTU PRIORITAS / KARTU BARU / TOPIK UTAMA / pembentuk) yang dipakai di kalimat itu, APA PUN jenisnya (kata kerja, benda, sifat, keterangan, partikel, dll.), baik bentuknya berubah maupun tidak: “V: [kata kartu] > [bentuk di kalimat]${hasF?' ([nama bentuk])':''}”. ${hasF?`Bagian “([nama bentuk])” hanya untuk kata yang bentuknya BERUBAH dari bentuk kamus${L=='ja'?' (kata kerja dan kata sifat)':''}; kata yang tidak berubah cukup “V: 学校 > 学校”-semacam (bentuk kamus > bentuk yang sama). Nama bentuk${L=='ja'?'':' (contoh)'}: ${AIFORM[L]}. `:''}[kata kartu] = kata utama kartu persis seperti di daftar, TANPA bacaan/lafal dalam tanda kurung dan tanpa keterangan tambahan (daftar menulis “${({ja:'一昨日 (Ototoi)',zh:'打 (dǎ)',en:'uncle (/ˈʌŋkəl/)'})[L]||'der Balkon · jamak: …'}”; tulis “V: ${({ja:'一昨日',zh:'打',en:'uncle'})[L]||'Balkon'} > …”). Satu item V untuk setiap kata kartu yang dipakai, dipisah “ ; ”, dan SEBELUM menutup jawaban periksa: setiap nomor kalimat yang memakai kartu punya baris V:, dan baris “Arti” nomor itu memuat arti kartunya. Potongan setelah “>” disalin karakter demi karakter dari baris 1 nomor itu. PROGRAM MEMVERIFIKASI tag V: dengan dua syarat sekaligus: (1) kata asing di tag benar-benar ada di kalimat dan sama dengan kartuku, DAN (2) terjemahan Indonesia (baris “Arti”) memuat PADANAN arti kartu itu (arti kartu = tulisan setelah tanda “=” di daftar; bentuk berimbuhan seperti ber-/me-/di-/-kan boleh). Karena itu: pakai kata dari daftar dengan MAKNA yang sama dengan arti kartu (bukan kata lain yang ejaannya mirip, mis. kata kerja “差す” = menggunakan payung jangan disamakan dengan “さすが”), dan tulis arti Indonesia kalimat dengan memakai kata padanan arti kartu itu. Tag yang salah kata atau yang artinya tidak cocok tidak dihitung terverifikasi.`);
 r.push(`“Potongan” = BAGIAN KUNCI grammar itu saja, karena aplikasi akan MENGOSONGKAN potongan ini sebagai SOAL RUMPANG di kartu grammar-ku (jawabannya = potongan itu). Ambil bagian terpendek yang tetap utuh dan jelas: partikel / preposisi / kata sambung / kata bantu / akhiran / bentuk kata kerja yang menjadi inti pola, plus kata yang harus menyatu dengannya (mis. ${({ja:'食べている',zh:'因为 … 所以',de:'hat … gesehen',nl:'heeft … gezien',en:'has been waiting',eo:'estas … -ata'})[L]||'bentuk lengkapnya'}). JANGAN menyalin seluruh klausa atau seluruh kalimat. Salin KARAKTER DEMI KARAKTER dari baris 1 nomor itu${L=='ja'||L=='zh'?' (tanpa spasi tambahan, tanpa romanisasi)':''}. Potongan harus muncul TEPAT SEKALI di kalimat itu: untuk partikel 1 huruf atau kata yang muncul dua kali, tulis kata/frasa di sekitarnya (mis. ${({ja:'写真を',zh:'吃了',de:'mit dem Bus',nl:'met de bus',en:'on the bus',eo:'en la domo'})[L]||'dengan kata di sampingnya'}) sampai unik. Pola yang terpisah ditulis dua bagian dengan “ … ”. Bila tidak yakin, jangan tulis tag itu; jangan mengarang.`);
 return{fmt,r}}
/* Reading (kelompok berpenanda) & Listening (blok berpenanda) */
function aiOutSpec(ctx,dest){const o=aiO(),L=ctx.L,P=AIP[L],R=AIROM[L],rom=!!R,lis=dest=='listen',NP=o.aiP,eos=rom?R.eos:'. ! ?',T=[aiIntroFmt(dest)],tg=aiTagSpec(ctx,'[1.1]','[1.2]');
 const ids=`[1.1], [1.2], … lalu [2.1], [2.2], … sampai paragraf ${NP}`;
 if(!lis){
  T.push(`Judul: [judul bahasa ${P.n}] | [judul bahasa Indonesia]\n\nParagraf 1\n${aiGroup(P,R,'[1.1]')}\n\n${aiGroup(P,R,'[1.2]').replace(/^\[1\.2\]/,'[1.2]')}\n\nParagraf 2\n${aiGroup(P,R,'[2.1]')}\n\n… (terus sampai paragraf ${NP})\n\nPembentuk yang dipakai:\n[1.1] topik utama + kata/grammar tambahan yang dipakai di kalimat ini\n[1.2] …\n\n${tg.fmt}`);
  const r=[`Satu kalimat = satu kelompok TEPAT ${rom?3:2} baris: baris 1 diawali nomor [paragraf.kalimat] lalu kalimat ${P.n}; ${rom?`baris 2 = ${R.n} kalimat itu; baris 3`:'baris 2'} = arti bahasa Indonesia kalimat itu. HANYA baris 1 yang diberi nomor. Satu baris kosong memisahkan satu kelompok dari kelompok berikutnya.`,
   `Nomor: ${ids}; mulai dari 1, berurutan, tanpa lompat dan tanpa pengulangan. Nomor adalah penyelaras untuk program, jangan dihilangkan.`,
   `Satu nomor = satu kalimat utuh (berakhir ${eos}). Jangan menggabungkan dua kalimat dalam satu nomor dan jangan memecah satu kalimat ke dua nomor.`,aiSplitRule(P,R,L),...tg.r];
  if(rom)r.push(aiRomRule(R,'kalimat di baris 1'));
  r.push(aiNoDeco,`Sebelum menulis, rencanakan dan hitung jumlah paragraf dan kalimat; setelah selesai, periksa bahwa setiap nomor punya ${rom?`kalimat, ${R.n}, dan arti`:'kalimat dan arti'}.`);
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
/* bagian isi yang sama untuk semua prompt pustaka: topik utama, pembentuk, aturan wajib */
function aiBodyParts(ctx,extra){const o=aiO(),L=ctx.L,P=AIP[L],mi=aiMainInfo(ctx),add=aiAddBlock(ctx,1),T=[AINAT];
 if(ctx.cov){const pw=ctx.pw||[],pg=ctx.pg||[];if(pw.length||pg.length||!((ctx.nw||[]).length||(ctx.ng||[]).length))T.push(aiCB(`KARTU PRIORITAS (kartu yang BELUM punya contoh kalimat di Pustakaku, atau contohnya paling sedikit — inilah yang paling perlu dilatih lewat kalimat baru):\n`+(pw.length?`Kosakata ${P.n}:\n`+pw.map(x=>`- ${aiWordLine(x.c,L,x)} — ${x.tags[0]}`).join('\n'):'')+(pw.length&&pg.length?'\n\n':'')+(pg.length?`Grammar ${P.n}:\n`+pg.map(x=>`- ${x.g[4]} [${x.g[2]}]${x.g[6]?' · pola: '+aiClean(x.g[6]):''} — ${x.tags[0]}`).join('\n'):'')+(!pw.length&&!pg.length?'(belum ada kartu yang bisa diprioritaskan; pakai kosakata dan tata bahasa umum sesuai level)':'')));
  const nw=ctx.nw||[],ng=ctx.ng||[];if(nw.length||ng.length)T.push(aiCB(`KARTU BARU (kartu yang BELUM PERNAH muncul di flashcard-ku${ctx.lvTxt?' — level '+ctx.lvTxt:''}; belum kukenal dan belum punya contoh kalimat. Tujuannya: supaya SEMUA kartu di level ini punya contoh kalimat):\n`+(nw.length?`Kosakata ${P.n}:\n`+nw.map(x=>`- ${aiWordLine(x.c,L,x)} — ${x.tags[0]}`).join('\n'):'')+(nw.length&&ng.length?'\n\n':'')+(ng.length?`Grammar ${P.n}:\n`+ng.map(x=>`- ${x.g[4]} [${x.g[2]}]${x.g[6]?' · pola: '+aiClean(x.g[6]):''} — ${x.tags[0]}`).join('\n'):'')))}
 else T.push(`TOPIK UTAMA (wajib ada di SETIAP kalimat yang kamu tulis; bila tidak bisa natural, jangan tulis kalimat itu):\n${mi.main}`);
 T.push(ctx.acc?`PEMBENTUK KALIMAT: TIDAK ADA daftar pembentuk dari progresku. Ini mode KALIMAT AKURAT: jangan memakai kartu prioritas, grammar prioritas, kartu mahir, atau kartu baru milikku. Fokus penuh pada topik utama; untuk melengkapi kalimat pakai kosakata dan pola yang paling umum, sederhana, dan sering dipakai penutur asli (jangan kata langka dan jangan di atas level).`:aiCB(`PEMBENTUK KALIMAT (kartu lain milikku — yang masih lemah/sedang dipelajari DAN yang sudah kukuasai):\n`+(add.length?add.join('\n\n'):`(belum ada yang tercatat; pakai kosakata sederhana yang umum)`)));
 const hasN=!!(ctx.cov&&((ctx.nw||[]).length||(ctx.ng||[]).length)),hasP=!!(ctx.cov&&((ctx.pw||[]).length||(ctx.pg||[]).length)),r=ctx.cov?[`BANGUN kalimat-kalimat dari daftar kartu yang kukirim (KARTU PRIORITAS, KARTU BARU, dan PEMBENTUK KALIMAT): pakai SEBAGIAN atau SELURUH daftar sesuai yang muat secara natural; daftar sengaja panjang sebagai bahan pilihan, bukan untuk dihabiskan. Prioritas utama tetap kalimat NATURAL: pilih kartu yang saling cocok, lewati yang tidak cocok.`,`Sedapat mungkin setiap kalimat memuat 1 sampai 3 kartu dari daftar ${hasP||!hasN?'KARTU PRIORITAS'+(hasN?' dan KARTU BARU (gabungan)':''):'KARTU BARU'} (kosakata atau grammar); kartu bertanda “0 contoh” paling diutamakan. Ini target, bukan kewajiban: kalimat yang tidak natural karena kartunya dipaksakan harus dibuang atau diganti, bukan ditulis.`,`Targetkan agar ${hasP||!hasN?'kartu prioritas'+(hasN?' dan kartu baru':''):'kartu baru'} muncul minimal 1× di seluruh hasil (yang bertanda “0 contoh” 2× dalam kalimat/konteks berbeda; bentuk kata boleh berubah sesuai tata bahasa), TETAPI hanya bila kalimatnya tetap natural. Kartu yang tidak muat secara natural boleh tidak terpakai sama sekali.`].concat(hasN?[`Kartu baru belum pernah kulihat: tulis kalimat yang artinya mudah ditebak dari konteksnya, dengan kata lain di sekitarnya sederhana. Untuk grammar baru, polanya harus tampak jelas di kalimat dan dicatat di blok TAG. Bila belum ada kalimat natural untuk kartu itu, lewati.`]:[]):[`${ctx.acc?'Setiap kalimat harus memuat':'Usahakan setiap kalimat memuat'} ${mi.mainShort}. Bila sebuah kalimat tidak bisa memuatnya secara natural, buang kalimat itu daripada memaksakannya.`];
 if(ctx.cov){if(add.length)r.push(`Pembentuk (yang masih lemah dan yang sudah kukuasai) hanyalah pelengkap supaya kalimat terasa natural; pakai hanya yang cocok secara natural${add.w?' (yang masih lemah sebaiknya muncul bila bisa, tetapi boleh dilewati)':''}; jangan sampai pembentuk menggeser kartu prioritas.`)}
 else if(add.length)r.push(`Kalimat boleh memuat 0 sampai 3 pembentuk dari daftar di atas, hanya yang cocok secara natural. ${add.w?'Pembentuk yang masih lemah/sedang dipelajari sebaiknya muncul bila bisa, tetapi yang tidak muat secara natural boleh dilewati. ':''}${add.m?'Kartu yang sudah kukuasai tidak wajib muncul: pakai sebagai pembentuk pelengkap (boleh berulang) supaya kalimat natural dan topik utama tetap menonjol. ':''}Jika tidak cocok secara gramatikal/makna, pakai pembentuk lain atau tanpa pembentuk; jangan memaksa.`);
 (extra||[]).forEach(x=>r.push(x));
 {const hasGr=ctx.cov?((ctx.pg||[]).length||(ctx.ng||[]).length):((!ctx.v&&GK[ctx.k])||(o.aiG&&(ctx.gr||[]).length));
  if(hasGr)r.push(ctx.acc?`SOAL RUMPANG GRAMMAR (kalah dari PRIORITAS TERTINGGI: kalimat natural): kalimat yang memuat grammar topik utama akan dipakai aplikasiku sebagai SOAL RUMPANG di kartu grammar (potongan di blok TAG dikosongkan; arti Indonesia jadi petunjuk). Karena itu: (a) bagian kunci grammar hanya punya SATU jawaban wajar dari konteks dan artinya; (b) arti Indonesia akurat dan menampakkan makna pola itu; (c) polanya tampak jelas di kalimat dan SELALU dicatat di blok TAG dengan potongan kuncinya; (d) bila bisa natural, pakai grammar ini di kalimat yang berbeda-beda (subjek, kosakata, dan situasi berbeda); (e) kalimat tunggal berpanjang sedang (±6–20 kata, atau ±8–35 karakter untuk Jepang/Mandarin) dan utuh tanpa kata ganti yang merujuk kalimat lain. Bila syarat ini membuat kalimat janggal, buat lebih sedikit kalimat.`:`SOAL RUMPANG GRAMMAR (aturan ini KALAH dari PRIORITAS TERTINGGI: bila memenuhi poin (a)–(e) membuat kalimat janggal, buat lebih sedikit kalimat atau lewati pola itu): kalimat yang memuat kartu grammar akan dipakai aplikasiku sebagai SOAL RUMPANG di kartu grammar (potongan di blok TAG dikosongkan; arti Indonesia jadi petunjuk). Karena itu, untuk SETIAP grammar yang kamu pakai: (a) tulis kalimat yang bagian kuncinya hanya punya SATU jawaban wajar dari konteks dan artinya, jadi tidak ada kata lain yang sama benarnya untuk bagian yang kosong; (b) arti Indonesia harus akurat dan menampakkan makna pola itu; (c) polanya tampak jelas di kalimat dan SELALU dicatat di blok TAG dengan potongan kuncinya; (d) bila bisa natural, pakai tiap grammar prioritas/baru di kalimat yang berbeda-beda (subjek, kosakata, dan situasi berbeda — bukan sekadar mengganti satu kata) supaya soalnya bervariasi: targetkan MINIMAL 3 kalimat per grammar bila jumlah kalimatnya cukup (untuk grammar, ini menggantikan “minimal 2×” di atas); bila tidak cukup, bagi rata dan utamakan grammar yang bertanda “0 contoh”; (e) kalimat tunggal berpanjang sedang (±6–20 kata, atau ±8–35 karakter untuk Jepang/Mandarin) dan utuh tanpa kata ganti yang merujuk kalimat lain.`)}
 r.push(`KUALITAS KALIMAT (sangat penting, ikuti blok “PRIORITAS TERTINGGI: KALIMAT NATURAL” di atas): pilih kalimat yang bermakna dan berguna di kehidupan nyata, bukan sekadar kalimat yang memenuhi daftar. Bila ada kartu yang sulit dimasukkan secara alami, lewati kartu itu dan catat “Dilewati: [kartu] — [alasan]” di akhir blok “Pembentuk yang dipakai”. Sebelum menjawab, periksa ulang tiap kalimat; yang diragukan ditulis ulang atau dibuang.`);
 r.push(mi.lvN?`Kata di luar daftar: boleh setingkat level ${mi.lv}.`:'Kata di luar daftar: sederhana.');
 r.push(`Jangan menandai topik/pembentuk dengan tebal atau garis bawah di dalam kalimat (itu merusak format tempel); pemakaiannya dilaporkan di bagian “Pembentuk yang dipakai” sesuai format di bawah.`);
 T.push(`ATURAN ISI:\n`+aiNum(r));return{T,mi,add}}
function aiBuildText(ctx,dest){const o=aiO(),L=ctx.L,P=AIP[L],NP=o.aiP,lis=dest=='listen',mi=aiMainInfo(ctx),lv=mi.lv;
 const head=`Tulis sebuah teks ${lis?'untuk latihan listening (akan dibacakan text-to-speech)':'bacaan'} bahasa ${P.n} (penutur Indonesia${lv?', level '+lv:''}) sepanjang paling banyak ${NP} paragraf, ±4–5 kalimat per paragraf (boleh lebih pendek bila itu membuat teks lebih natural).${mi.lvN}`;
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

/* ---------- bahan utama bersama (topik utama + level) ---------- */
/* Kalimat AKURAT (hanya dari kartu yang dibuka): tanpa kartu prioritas / mahir / baru / pembentuk lemah; hanya topik kartu ini + kosakata umum; mengutamakan kealamian */
function aiBuildAcc(ctx){const c2=Object.assign({},ctx,{words:[],off:new Set(),gr:[],mw:[],mg:[],pw:[],pg:[],nw:[],ng:[],cov:0,acc:1}),o=aiO(),sv=o.aiMs;o.aiMs=0;let t;try{t=aiBuildSent(c2)}finally{o.aiMs=sv}
 return t+`\n\nMODE KALIMAT AKURAT: kalimat-kalimat ini dipakai sebagai contoh yang BENAR dan NATURAL untuk topik utama saja. Jangan memasukkan kosakata atau grammar lain dari progres belajarku (tidak ada daftarnya di prompt ini). Bila topik utama punya beberapa makna atau pemakaian umum, sebarkan ke pemakaian yang paling lazim dulu dan jangan memakai pemakaian yang jarang atau dipaksakan.`}
function aiMainInfo(ctx){const L=ctx.L;let main,lv,mainShort;
 if(ctx.cov){lv=aiMaxLv(L)||'';const act=aiLvAct(L),pl=act.exp&&act.list.length>1?` Level yang kupilih: ${act.list.join(', ')} — kosakata dan tata bahasa kalimat TIDAK boleh melebihi ${lv}.`:'';
  return{main:'(Tidak ada satu topik tunggal. Fokus kalimat = KARTU PRIORITAS dan KARTU BARU di bawah.)',mainShort:'minimal 1 kartu dari daftar KARTU PRIORITAS atau KARTU BARU',lv,lvN:lv?` Level kalimat: sampai ${lv} (level tertinggi yang kupilih di aplikasi); kalimat boleh sederhana.${pl}`:''}}
 if(ctx.v){const c=K[base(ctx.k)],es=c[3][L]||[],sn=new Set(),us=(es.length>1&&es[ent(ctx.k)]?[es[ent(ctx.k)]]:es).filter(e=>!sn.has(e[0])&&sn.add(e[0]));lv=aiLvOf(c,L,ctx.k);mainShort=`kata “${us.map(e=>e[0]).join(' / ')}” (boleh berubah bentuk)`;
  main=`Kata: ${aiWordLine(c,L,{E:1,k:ctx.k})}${lv?' [level '+lv+']':''}`;const ex=us.map(e=>e[2]).filter(Boolean)[0];if(ex)main+=`\nContoh dari materiku: ${ex}`}
 else{const g=GK[ctx.k];lv=g[2];mainShort=`grammar “${g[4]}”${g[6]?' (pola: '+aiClean(g[6])+')':''}`;
  main=`Grammar: ${g[4]} [${g[2]}]`+(g[5]?`\n${g[11]||'Fungsi'}: ${g[5]}`:'')+(g[6]?`\nPola: ${aiClean(g[6])}`:'')+(g[8].length?`\n${g[12]||'Keterangan'}: ${g[8].slice(0,3).join(' ')}`:'')+(g[7].length?`\nContoh dari materiku:\n`+aiExLines(g,2).join('\n'):'')}
 const lvN=aiLvNote(L,lv);return{main,mainShort,lv:aiEff(L,lv),lvN}}
function aiAddBlock(ctx,withM){const L=ctx.L,P=AIP[L],o=aiO(),ws=ctx.words.filter((x,i)=>!ctx.off.has(i)),gs=o.aiG?ctx.gr:[],add=[];
 if(ws.length)add.push(`Kosakata ${P.n} (sering lupa / sedang kupelajari):\n`+ws.map(x=>`- ${aiWordLine(x.c,L,x)} — ${x.tags[0]}`).join('\n'));
 if(gs.length)add.push(`Grammar ${P.n} (sering lupa / sedang kupelajari):\n`+gs.map(x=>`- ${x.g[4]} [${x.g[2]}]${x.g[6]?' · pola: '+aiClean(x.g[6]):''} — ${x.tags[0]}`).join('\n'));
 add.w=add.length;add.m=0;
 if(withM&&(o.aiMs||ctx.cov)){const mw=ctx.mw||[],mg=ctx.mg||[];
  if(mw.length){add.push(`Kosakata ${P.n} yang SUDAH KUKUASAI (aman dipakai sebagai pembentuk/kerangka kalimat supaya natural):\n`+mw.map(x=>`- ${aiWordLine(x.c,L,x)}`).join('\n'));add.m++}
  if(mg.length){add.push(`Grammar ${P.n} yang SUDAH KUKUASAI (boleh jadi kerangka kalimat; bukan fokus):\n`+mg.map(x=>`- ${x.g[4]} [${x.g[2]}]${x.g[6]?' · pola: '+aiClean(x.g[6]):''}`).join('\n'));add.m++}}
 return add}

/* ---------- prompt keempat: percakapan (mode suara) & koreksi tulisan ---------- */
const AISIT={free:'Pilih sendiri satu situasi sehari-hari yang paling wajar untuk memakai topik utama.',cafe:'Situasi: di kafe / restoran (memesan, bertanya soal menu).',intro:'Situasi: berkenalan dan mengobrol santai dengan orang baru.',shop:'Situasi: berbelanja, bertanya harga dan barang.',trip:'Situasi: bepergian (tanya arah, transportasi, penginapan).',work:'Situasi: di kantor atau sekolah bersama rekan/teman sekelas.'};
function aiBuildT(ctx){const o=aiO(),L=ctx.L,P=AIP[L],mi=aiMainInfo(ctx),add=aiAddBlock(ctx),rom=L=='ja'?'romaji':L=='zh'?'pinyin bertanda nada':'',T=[],fix=o.aiTm=='fix';
 const lv=mi.lv,N=fix?o.aiR:o.aiTn;
 T.push(`## 🎯 PERAN\n`+(fix
  ?`Kamu tutor menulis bahasa ${P.n} yang teliti tapi ringkas. Muridmu: penutur Indonesia${lv?' (level '+lv+')':''}. Kamu memberi tugas menulis pendek, lalu mengoreksi tulisanku secara jelas.${mi.lvN}`
  :`Kamu lawan bicara penutur asli bahasa ${P.n} yang sabar. Kita berlatih ngobrol, kemungkinan lewat MODE SUARA (balasanmu akan DIBACAKAN). Aku penutur Indonesia${lv?' (level '+lv+')':''}.${mi.lvN}`));
 T.push(`## 📘 KARTU YANG KUPELAJARI\nTOPIK UTAMA:\n${mi.main}\n\n`+aiCB(`KARTU PEMBENTUK (milikku, sering lupa / sedang dipelajari):\n`+(add.length?add.join('\n\n'):`(belum ada yang tercatat lemah; pakai kosakata sederhana yang umum)`)));
 if(!fix){
  T.push(`## 🗣️ ${AISIT[o.aiSit]||AISIT.free}`);
  T.push(`## ATURAN SAAT NGOBROL\n1. Selama ngobrol pakai HANYA bahasa ${P.n} (kecuali aku meminta bantuan, lihat no. 7).\n2. Bicara PELAN dan PENDEK: tiap giliranmu 1–2 kalimat (maksimal ±15 kata), kosakata sederhana sesuai level, tanpa kalimat bertingkat yang panjang.\n3. Tiap giliranmu memuat topik utama (${mi.mainShort})${add.length?' dan, bila natural, 1–2 kartu pembentuk dari daftar di atas. Semua kartu pembentuk harus muncul minimal 1× selama obrolan, yang sering lupa minimal 2×':''}, supaya aku mendengarnya berulang dan terpancing memakainya. Jangan memaksa kalau tidak natural.\n4. Akhiri tiap giliran dengan SATU pertanyaan ringan yang jawabannya wajar memuat topik utama. Lalu BERHENTI dan TUNGGU jawabanku. Jangan menjawab sendiri dan jangan menulis giliranku.\n5. JANGAN mengoreksi di tengah obrolan. Kalau aku salah, lanjutkan secara natural (boleh mengulang bentuk yang benar sekilas di kalimatmu) dan catat kesalahanku diam-diam.\n6. Format suara: teks polos tanpa emoji, tanda bintang/markdown, daftar, atau tanda kurung penjelas${rom?`, dan tanpa ${rom}`:''}, supaya enak dibacakan.\n7. Kata bantuan dariku: “arti” → beri arti Indonesia kalimat terakhirmu; “pelan” → ulangi dengan kalimat lebih sederhana; “bantu” → beri petunjuk jawaban dalam bahasa Indonesia lalu ulangi pertanyaan; “selesai” → langsung ke KOREKSI AKHIR.\n8. Mulai sekarang: sapa singkat, lalu ajukan pertanyaan pembuka pertama. Setelah ${N} giliranku, hentikan obrolan dan berikan KOREKSI AKHIR.`);
  T.push(`## ✅ KOREKSI AKHIR (setelah ${N} giliranku atau saat aku bilang “selesai”)\nDi bagian ini boleh memakai format teks (judul, daftar, tabel) dan bahasa Indonesia penuh${rom?`, serta ${rom}`:''}:\na. Skor umum 0–10 (kelancaran, tata bahasa, kosakata) + 1 kalimat alasan.\nb. Daftar kesalahanku (maks. 8, urut yang paling penting): kalimatku → versi benar → alasan singkat.\nc. 2–3 pola kesalahan yang berulang + cara mengingatnya.\nd. Pemakaian kartu: topik utama dan tiap kartu pembentuk — dipakai benar / salah / tidak dipakai.\ne. 5 kalimat benar paling berguna dari obrolan tadi untuk kuulang, format: ${P.fmt}.\nf. Saran latihan berikutnya (1–2 kalimat).`)}
 else{
  T.push(`## 🛠️ ALUR (${N} ronde)\nTiap ronde:\n1. Beri SATU tugas menulis. Instruksi dalam bahasa Indonesia: aku diminta menulis 1–2 kalimat ${P.n} yang MEMUAT topik utama (${mi.mainShort})${add.length?' dan 2–3 kartu pembentuk dari daftar di atas (sebutkan kata/grammar yang wajib dipakai beserta artinya)':''}. Ronde awal mudah, makin sulit (konteks lebih spesifik, kalimat lebih panjang). Lalu BERHENTI dan tunggu tulisanku.\n2. Setelah aku menjawab, koreksi dengan format tetap:\n   • Penilaian: Tepat / Hampir / Perlu perbaikan + skor 0–100.\n   • Cek aturan: topik utama dipakai? tiap kartu pembentuk dipakai? (✓/✗ per item)\n   • Versi benar yang paling natural: ${P.fmt}.\n   • Kesalahan: tiap kesalahan → bagian yang salah → benar → alasan singkat + jenisnya (kosakata / partikel / urutan kata / bentuk kata / ejaan / register).\n   • 1 variasi alternatif yang lebih natural atau lebih kaya.\n   • 1 tip supaya tidak salah lagi.\n3. Tanya “lanjut?”, lalu beri tugas ronde berikutnya.\nJika aku langsung menempelkan tulisanku sendiri tanpa menunggu tugas, lewati langkah 1 dan langsung koreksi.\nSetelah ronde ${N}, beri ringkasan: skor tiap ronde, 3 kebiasaan salah utamaku, kartu yang masih sering salah kupakai, dan 5 kalimat benar untuk kuulang.\n\nMulai ronde 1 sekarang.`)}
 return T.join('\n\n')}

/* ---------- prompt mnemonik khusus kartu bandel ---------- */
function aiBuildMn(ctx){const L=ctx.L,P=AIP[L],c=S.srs[ctx.k]||{},mi=aiMainInfo(ctx),rom=L=='ja'?'romaji':L=='zh'?'pinyin bertanda nada':'',T=[];
 const hist=ctx.v?(SI.w[base(ctx.k)]||[]).filter(h=>h.r<2&&(h.l||'')==L).slice(-2):(SI.g[ctx.k]||[]).filter(h=>h.r<2).slice(-2);
 const stt=`Statistik di aplikasiku: sudah lupa ${c.l|0}× · ${c.t==2?'interval sekarang '+c.i+' hari':c.t==3?'sedang belajar ulang':c.t==1?'masih belajar':'baru'} · diulas ${c.r|0}×`;
 T.push(`## 🎯 PERAN\nKamu pelatih memori untuk pelajar bahasa ${P.n} (penutur Indonesia${mi.lv?', level '+mi.lv:''}). Satu kartuku “bandel”: berkali-kali kulupa padahal sudah diulang. Bantu aku mengingatnya dengan jembatan ingatan yang kuat, bukan penjelasan panjang.`);
 T.push(aiCB(`## 📘 KARTU BANDEL\n${mi.main}\n${stt}`+(hist.length?`\nKalimat buatanku yang belum tepat:\n`+hist.map(h=>'- '+aiSentHist(h)).join('\n'):'')));
 T.push(`## 🛠️ YANG KUMINTA (ringkas, tanpa basa-basi)\n0. Diagnosis 1–2 baris: kemungkinan KENAPA kartu ini sulit menempel (bunyi mirip kata lain, makna ganda, bentuk/gender/partikel, tulisan atau bacaan, dsb.).\n1. TIGA jembatan ingatan yang BERBEDA teknik (pilih dari: ${P.mn}). Tiap jembatan maksimal 3 baris, visual/lucu/janggal supaya lengket, dan jelas menghubungkan bunyi atau bentuk → arti${rom?` (sertakan ${rom} bila perlu)`:''}.\n2. SATU kalimat jangkar: pendek, natural, mudah diingat, memuat kartu ini${ctx.v?' (boleh berubah bentuk)':' dalam bentuk yang benar'}. Format: ${P.fmt}.\n3. Tes ingat mini: 3 pertanyaan pancingan. JANGAN tampilkan jawaban dulu; tunggu jawabanku.\n4. Tanya jembatan mana yang paling cocok untukku, lalu buat 1 kartu hafalan “depan | belakang” dari pilihanku.`);
 return T.join('\n\n')}

const aiBuild=ctx=>{const t=aiO().aiT;if(ctx.mn)return aiBuildMn(ctx);return t=='talk'?aiBuildT(ctx):t=='acc'?aiBuildAcc(ctx):t=='sent'?aiBuildSent(ctx):t=='dialog'?aiBuildDialog(ctx):(t=='read'||t=='listen')?aiBuildText(ctx,t):ctx.v?aiBuildV(ctx):aiBuildG(ctx)};

/* ---------- UI ---------- */
const aiBtn=(k,txt)=>`<button class="mini aibtn" data-ai=open data-k="${esc(k)}" title="Salin prompt belajar komprehensif untuk AI (ChatGPT / Claude / Gemini)" aria-label="Kelas AI">🎓${txt?' '+txt:''}</button>`;
function aiTitle(ctx){return ctx.v?`${AIP[ctx.L].n} · ${aiEntW(K[base(ctx.k)],ctx.L,ctx.k)}`:`${AIP[ctx.L].n} ${GK[ctx.k][2]} · ${GK[ctx.k][4]}`}
function aiPanel(){aiPanel0();aiFootUpd()}
function aiPanel0(){const c=aiCtx,o=aiO(),m=document.getElementById('aim');if(!m)return;m.classList.remove('aipu');if(c&&c.cov)return aiLibPanel(c,o,m);
 if(c&&!c.mn&&AILT[o.aiT]){const fk=c.k;aiCtx=aiGatherLib(c.L);aiCtx.fk=fk;o.aiLL=c.L;o.aiLT=o.aiT;const hs=m.querySelector('.edh small');if(hs)hs.textContent='Prompt isi Pustaka · '+AIP[c.L].n;return aiLibPanel(aiCtx,o,m)}
 if(c.mn){const cc=S.srs[c.k]||{},text=aiBuild(c);c.raw=text;c.text=aiFlat(text);
  m.querySelector('.edb').innerHTML=`<div class=lbsel style="margin:6px 0 10px"><div><small>🪨 Kartu bandel</small><br><b>${esc(aiTitle(c))}</b><br><small>Sudah lupa ${cc.l|0}× · ${cc.t==2?'interval '+cc.i+' hari':cc.t==3?'belajar ulang':cc.t==1?'masih belajar':'baru'}</small></div><button class=mini data-ai=unmn>← Prompt biasa</button></div><p class=gsub style="margin:4px 0 8px">Prompt ini meminta AI membuat <b>3 jembatan ingatan</b> dengan teknik berbeda + <b>1 kalimat jangkar</b> khusus untuk kartu ini, lalu tes ingat mini. Salin ke ChatGPT, Claude, atau Gemini.</p>${aiPrev(text)}`;return}
 const opt=(n,l,ops)=>`<div class=aio><small>${l}</small><div class=chips>${ops.map(([v,t])=>`<button class="chip${o[n]==v?' on':''}" data-ai=opt data-o=${n} data-v="${v}">${t}</button>`).join('')}</div></div>`;
 const tg=x=>`<span class="aitg ${x.tier==1?'t1':'t2'}">${esc(x.tags[0])}</span>`;
 const chips=c.words.map((x,i)=>{const e=aiEntE(x.c,c.L,x.k);return`<button class="aiw${c.off.has(i)?' off':''}" data-ai=chip data-v=${i} title="Ketuk untuk ${c.off.has(i)?'menyertakan':'mengeluarkan'} kata ini"><b>${esc(e[0])}</b>${e[1]?` <small>${esc(e[1])}</small>`:''}<span>${esc(x.c[2])}</span>${tg(x)}</button>`}).join('');
 const gch=o.aiG&&c.gr.length?`<div class=aio><small>Grammar lemah ikut disebut</small><div class=aigr>${c.gr.map(x=>`<span class="aitg ${x.tier==1?'t1':'t2'}">${esc(x.g[4])} · ${esc(x.tags[0])}</span>`).join('')}</div></div>`:'';
const mch=AIDEST[o.aiT]&&o.aiMs&&((c.mw||[]).length||(c.mg||[]).length)?`<div class=aio style="margin-top:10px"><small>Kartu yang sudah mahir ikut jadi pembentuk kalimat (ikut diacak ulang)</small><div class=aigr>${(c.mw||[]).map(x=>{const e=aiEntE(x.c,c.L,x.k);return`<span class="aitg t3">${esc(e[0])} · ${esc(x.c[2])}</span>`}).join('')}${(c.mg||[]).map(x=>`<span class="aitg t3">${esc(x.g[4])}</span>`).join('')}</div></div>`:'';
 const text=aiBuild(c);c.raw=text;c.text=aiFlat(text);
 const nW=c.words.filter((x,i)=>!c.off.has(i)).length;
 const rom=c.L=='ja'?' + romaji':c.L=='zh'?' + pinyin':'',nm=AIP[c.L].n;
 const TD={long:`Pelajaran lengkap: penjelasan, contoh, mnemonik, tes ingat aktif, dan kartu hafalan. Dibaca langsung di chat AI.`,
  read:`Teks bacaan berparagraf${rom} + terjemahan, dengan topik utama di setiap kalimat. Hasilnya ditempel ke Pustaka → Reading.`,
  listen:`Teks untuk latihan mendengar (bersih untuk suara)${rom} + terjemahan. Hasilnya ditempel ke Pustaka → Listening.`,
  dialog:`Dialog dua penutur (A/B)${rom} + terjemahan. Hasilnya ditempel ke Pustaka → Dialog.`,
  sent:`Banyak kalimat tunggal sekaligus${rom} + arti. Hasilnya ditempel ke Pustaka → Kalimat.`,
  acc:`KALIMAT AKURAT: hanya memakai kartu ini sebagai topik. Tanpa kartu prioritas, grammar prioritas, kartu mahir, atau kartu yang belum pernah ditampilkan. Mengutamakan kalimat natural; jumlah boleh berkurang. Hasilnya ditempel ke Pustaka → Kalimat.`,
  talk:o.aiTm=='fix'?`Tutor menulis: AI memberi tugas kalimat, menunggu tulisanmu, lalu mengoreksi tiap ronde. Dibaca langsung di chat AI.`:`Lawan bicara AI yang bicara pelan dan pendek, mengoreksi di akhir. Cocok untuk mode suara di ChatGPT / Gemini.`};
 m.querySelector('.edb').innerHTML=`<div class=aitabs role=tablist>${[['long','Penjelasan','Pelajaran lengkap + tes'],['read','📖 Reading','→ Pustaka Reading'],['listen','🎧 Listening','→ Pustaka Listening'],['dialog','💬 Dialog','→ Pustaka Dialog'],['sent','🔤 Kalimat','→ Pustaka Kalimat'],['acc','🎯 Akurat','Kalimat natural · kartu ini saja'],['talk','Bicara','Obrolan &amp; koreksi']].map(([v,t,d])=>`<button class="${o.aiT==v?'on':''}" data-ai=opt data-o=aiT data-v=${v} role=tab><b>${t}</b><small>${d}</small></button>`).join('')}</div><p class=gsub style="margin:4px 0 2px">Salin prompt ini ke <b>ChatGPT</b>, <b>Claude</b>, atau <b>Gemini</b>. ${TD[o.aiT]||TD.long} ${o.aiT=='acc'?'':`Berbasis kosakata/grammar ${nm} milikmu yang masih lemah.`}</p>`+
  `<div class=aiopts>${o.aiT=='talk'?opt('aiTm','Mode',[['talk','Percakapan (suara)'],['fix','Koreksi tulisanku']])+(o.aiTm=='fix'?opt('aiR','Jumlah tugas',[[3,'3'],[5,'5'],[8,'8']]):opt('aiSit','Situasi',[['free','Bebas'],['cafe','Kafe'],['intro','Berkenalan'],['shop','Belanja'],['trip','Bepergian'],['work','Kantor/sekolah']])+opt('aiTn','Jumlah giliran',[[5,'5'],[8,'8'],[12,'12']])):''}${o.aiT=='long'?opt('aiM','Gaya belajar',[['all','Lengkap sekaligus'],['step','Interaktif bertahap']])+opt('aiN','Contoh kalimat',[[6,'6'],[10,'10'],[15,'15']]):''}${(o.aiT=='read'||o.aiT=='listen')?opt('aiP','Panjang teks',[[3,'3 paragraf'],[4,'4'],[6,'6']]):''}${o.aiT=='dialog'?opt('aiSit','Situasi',[['free','Bebas'],['cafe','Kafe'],['intro','Berkenalan'],['shop','Belanja'],['trip','Bepergian'],['work','Kantor/sekolah']])+opt('aiDn','Jumlah baris dialog',[[6,'6'],[10,'10'],[14,'14']]):''}${(o.aiT=='sent'||o.aiT=='acc')?opt('aiSn',o.aiT=='acc'?'Jumlah kalimat (maksimum; boleh berkurang)':'Jumlah kalimat',[[5,'5'],[10,'10'],[20,'20'],[30,'30'],[50,'50']]):''}${opt('aiK','Level kalimat',[['own','Sesuai topik'],['max',aiMaxLv(c.L)?'Level tertinggi pilihanku ('+aiMaxLv(c.L)+')':'Level tertinggi pilihanku (belum dipilih)']])}${o.aiT=='acc'?'':opt('aiW','Kata lemah maks.',[[5,'5'],[8,'8'],[12,'12']])+opt('aiG','Grammar lemah ikut',[[1,'Ya'],[0,'Tidak']])}${AIDEST[o.aiT]&&o.aiT!='acc'?opt('aiMs','Kartu mahir ikut jadi pembentuk',[[1,'Ikut'],[0,'Tidak']])+(o.aiMs?opt('aiMW','Kosakata mahir',[[6,'6'],[12,'12'],[20,'20']])+opt('aiMG','Grammar mahir',[[2,'2'],[4,'4'],[6,'6']]):''):''}</div>`+
  aiDestBox(c,o)+(o.aiT=='acc'?`<div class=aio style="margin-top:12px"><small>🎯 Mode akurat: hanya topik <b>${esc(aiTitle(c))}</b> yang dipakai sebagai kartu. Kosakata lemah, grammar lemah, kartu mahir, dan kartu yang belum pernah muncul TIDAK dimasukkan ke prompt.</small></div>`:`<div class=aio style="margin-top:12px"><div class=aih><small>Kosakata dari progresmu (${nW}/${c.words.length}) — ketuk untuk mengeluarkan</small><button class=mini data-ai=reroll>↻ Acak ulang</button></div>${c.words.length?`<div class=aiws>${chips}</div><p class=gsub style="margin:6px 0 0;font-size:.74rem">Kartu matang (interval ≥ 21 hari) tidak ikut, walau pernah lupa.</p>`:`<div class="card empty" style="margin:6px 0 0;padding:12px"><b>Belum ada kosakata ${AIP[c.L].n} yang tercatat lemah</b>Setelah kamu memakai Flashcard (tombol “Lagi”) atau menandai kata sebagai “Sedang”, kata-kata itu otomatis masuk ke sini. Untuk sekarang AI memakai kosakata umum.</div>`}</div>${gch}${mch}`)+
  aiPrev(text)+(o.aiT=='acc'?(m.classList.add('aipu'),aiPasteBox(c,'sent')):'')}
/* keterangan: hasil prompt ini dibawa ke mana */
function aiDestBox(c,o){const rom=c.L=='ja'?'romaji':c.L=='zh'?'pinyin':'',d=AIDEST[o.aiT];
 if(d){const x=rom?'kalimat · '+rom+' · arti':'kalimat · arti',FMT={read:'tiap kalimat satu kelompok bernomor [1.1] ('+x+')',listen:'blok === TEKS ===, '+(rom?'=== '+rom.toUpperCase()+' ===, ':'')+'=== TERJEMAHAN === dengan nomor [1.1] di tiap baris',dialog:'tiap baris dialog bernomor [1.1] dengan penutur A:/B: ('+x+')',sent:'tiap kalimat satu kelompok bernomor [1] ('+x+'), banyak sekaligus',acc:'tiap kalimat satu kelompok bernomor [1] ('+x+'), banyak sekaligus'}[o.aiT];
  return`<div class=aidest><b>${d.ic} Hasil prompt ini ditempel di ${esc(d.lib)}</b><small>Salin ① instruksi → kirim ke AI → (AI membalas “Instruksi diterima”) → salin ② daftar kartu → kirim → salin jawaban AI → buka <b>${esc(d.lib)}</b> → “＋ Tambah” → Tempel. Format: ${FMT}.${rom?` Semua baris bernomor sehingga ${rom} dicocokkan lewat nomor — tidak bisa tertukar atau bergeser walau AI melewatkan satu baris.`:' Nomor memastikan terjemahan selalu cocok dengan kalimatnya.'}</small><button class=mini data-ai=golib>📚 Buka ${esc(d.lib)}</button></div>`}
 return`<div class=aidest><b>💬 Hasil prompt ini dibaca langsung di chat AI</b><small>Tidak perlu ditempel ke Pustaka. Untuk hasil yang masuk Pustaka pakai tab <b>Reading</b>, <b>Listening</b>, <b>Dialog</b>, atau <b>Kalimat</b>.</small></div>`}
function aiOpen(k,mn){if(!k||(!aiIsV(k)&&!GK[k])||(aiIsV(k)&&!K[base(k)]))return;const L=aiIsV(k)?lang(k):GK[k][1];if(!AIP[L]){toast('Bahasa ini belum didukung Kelas AI.');return}
 aiClose();aiCtx=aiGather(k,0);aiCtx.mn=!!mn;
 const m=document.createElement('div');m.id='aim';m.className='edm';
 m.innerHTML=`<div class=eds role=dialog aria-modal=true aria-label="Kelas AI"><div class=edh><div><b>🎓 Kelas AI · salin prompt belajar</b><small>${esc(aiTitle(aiCtx))}</small></div><button class=mini data-ai=close aria-label=Tutup>✕</button></div><div class=edb></div><div class="edf aif"><button class="pri aifcopy aifc1" data-ai=copy1>📋 ① Salin instruksi</button><button class="pri aifcopy aifc2" data-ai=copy2>📋 ② Salin daftar kartu</button><div class=aisites><a data-ai=site href="https://chatgpt.com/" target=_blank rel=noopener>ChatGPT</a><a data-ai=site href="https://claude.ai/new" target=_blank rel=noopener>Claude</a><a data-ai=site href="https://gemini.google.com/app" target=_blank rel=noopener>Gemini</a>${navigator.share?'<button data-ai=share>Bagikan</button>':''}</div></div></div>`;
 document.body.appendChild(m);document.body.style.overflow='hidden';aiPanel()}
function aiClose(){const m=document.getElementById('aim');if(m)m.remove();document.body.style.overflow='';aiCtx=null}
const aiSp=()=>aiSplit(aiCtx?(aiCtx.raw!=null?aiCtx.raw:aiCtx.text):'');
const aiText=w=>{const t=document.getElementById(w==2?'aiTxt2':'aiTxt');return t&&t.value.trim()?t.value:(w==2?aiSp().cards:aiSp().ins)};
function aiPrev(raw){const sp=aiSplit(raw),f=n=>n.toLocaleString('id-ID');
 return `<div class=aio style="margin-top:12px"><div class=aih><small>${sp.has?'① Instruksi':'Pratinjau prompt'} <i class=aicnt>${f(sp.ins.length)} karakter</i> — ${sp.has?'kirim PERTAMA; ':''}boleh diedit sebelum disalin</small></div><textarea id=aiTxt spellcheck=false>${esc(sp.ins)}</textarea></div>`+
 (sp.has?`<div class=aio style="margin-top:12px"><div class=aih><small>② Daftar kartu pembentuk <i class=aicnt>${f(sp.cards.length)} karakter</i> — kirim KEDUA, setelah AI membalas “Instruksi diterima”</small></div><textarea id=aiTxt2 spellcheck=false>${esc(sp.cards)}</textarea></div>`:'')}
/* label & status dua tombol salin (footer + kotak tempel) */
function aiFootUpd(){if(!aiCtx)return;const sp=aiSp(),f=n=>n.toLocaleString('id-ID');
 document.querySelectorAll('#aim .aifc1').forEach(b=>{b.innerHTML=b.classList.contains('aicopyb')?`📋 ① Salin instruksi <i>${f(sp.ins.length)} karakter</i>`:`📋 ${sp.has?'① Instruksi':'Salin prompt'}`;b.style.flexBasis=sp.has?'':'100%'});
 document.querySelectorAll('#aim .aifc2').forEach(b=>{b.style.display=sp.has?'':'none';if(sp.has&&!b.classList.contains('aicopyb'))b.innerHTML='📋 ② Daftar kartu'})}
/* v7.17: penyalin clipboard (sebelumnya ltCopy tidak pernah didefinisikan → tombol Salin tidak berfungsi). Async Clipboard API lebih dulu, lalu cadangan execCommand untuk WebView / berkas lokal / HTTP. */
function ltCopy(t){t=String(t==null?'':t);
 const fb=()=>{let ok=false;const a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.setAttribute('aria-hidden','true');a.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;font-size:16px;pointer-events:none';
  (document.getElementById('aim')||document.body).appendChild(a);
  try{a.focus({preventScroll:true});a.select();a.setSelectionRange(0,t.length);ok=!!document.execCommand('copy')}catch(e){ok=false}
  a.remove();return ok};
 try{if(navigator.clipboard&&navigator.clipboard.writeText&&window.isSecureContext!==false)return navigator.clipboard.writeText(t).then(()=>true,()=>fb())}catch(e){}
 return Promise.resolve(fb())}
function aiCopy(w){w=w==2?2:1;const sp=aiSp(),t=aiText(w);if(!t){toast('Prompt ini tidak punya daftar kartu terpisah. Pakai tombol ① saja.');return false}
 aiLastPrompt=sp.flat;/* utuh (instruksi + kartu): dipakai laporan kartu di Pustaka */
 ltCopy(t).then(ok=>{if(ok)toast(w==2?'② Daftar kartu disalin ✓ Kirim setelah AI membalas “Instruksi diterima”':sp.has?'① Instruksi disalin ✓ Kirim ke AI, lalu salin ② daftar kartu':'Prompt disalin ✓ Tempel di AI favoritmu');else{const x=document.getElementById(w==2?'aiTxt2':'aiTxt');if(x){x.focus();x.select()}toast('Salin otomatis gagal. Teks prompt sudah terpilih — tekan Ctrl/Cmd+C atau tahan lalu pilih Salin.')}});return true}
document.addEventListener('click',e=>{const m=document.getElementById('aim');
 if(m&&e.target===m){e.stopPropagation();aiClose();return}
 const b=e.target.closest&&e.target.closest('[data-ai]');if(!b)return;const a=b.dataset.ai;
 if(a=='site'){aiCopy(1);return}
 e.stopPropagation();e.preventDefault();
 if(a=='open'){aiOpen(b.dataset.k)}
 else if(a=='leech'){aiOpen(b.dataset.k,1)}
 else if(!aiCtx)return;
 else if(a=='unmn'){aiCtx.mn=false;aiPanel()}
 else if(a=='golib'){const d={read:'r',listen:'l',dialog:'d',sent:'s',acc:'s'}[aiO().aiT]||'r';aiClose();S.o.libSec=d;save();tab='lib';goTop=1;render()}
 else if(a=='close')aiClose();
 else if(a=='copy'||a=='copy1')aiCopy(1);
 else if(a=='copy2')aiCopy(2);
 else if(a=='lppaste')aiPasteRead();
 else if(a=='lpadd')aiPasteAdd();
 else if(a=='share'){const t=aiText(1);try{navigator.share({title:'Prompt Kelas AI',text:t}).catch(()=>{})}catch(x){}}
 else if(a=='adv'){aiAdvOpen=!aiAdvOpen;aiPanel()}
 else if(a=='reroll'&&aiCtx.cov){aiCtx=aiGatherLib(aiCtx.L,4);aiPanel()}
 else if(a=='reroll'){const o=aiO();aiCtx.poolV=aiSort(aiPoolV(aiCtx.L,aiCtx.k),4);aiCtx.poolG=aiSort(aiPoolG(aiCtx.L,aiCtx.k),4);aiCtx.words=aiTake(aiCtx.poolV,o.aiW);aiCtx.gr=aiCtx.poolG.slice(0,aiCtx.v?2:3);aiCtx.off=new Set();{const pm=aiPoolM(aiCtx.L,aiCtx.k);aiCtx.poolMW=aiSort(pm.W,6);aiCtx.poolMG=aiSort(pm.G,6);aiCtx.mw=aiTake(aiCtx.poolMW,o.aiMW);aiCtx.mg=aiCtx.poolMG.slice(0,o.aiMG)}aiPanel()}
 else if(a=='chip'){const i=+b.dataset.v;aiCtx.off.has(i)?aiCtx.off.delete(i):aiCtx.off.add(i);aiPanel()}
 else if(a=='lv'||a=='lvall'||a=='lvclr'){const o=aiO(),L=aiCtx.L,all=aiLvAll(L);if(a=='lvall')o.aiLvs[L]=all.slice();else if(a=='lvclr')delete o.aiLvs[L];else{const v=b.dataset.v,cur=aiLvAct(L).exp?(o.aiLvs[L]||[]).slice():[],i=cur.indexOf(v);if(i>=0)cur.splice(i,1);else cur.push(v);o.aiLvs[L]=cur}save();aiCtx=aiGatherLib(L);aiPanel()}
 else if(a=='opt'){const o=aiO(),n=b.dataset.o;if(n=='aiLT'||n=='aiLL'||n=='aiT')aiPaste.t='';o[n]=(n=='aiM'||n=='aiT'||n=='aiDest'||n=='aiK'||n=='aiTm'||n=='aiSit'||n=='aiLT'||n=='aiLL')?b.dataset.v:+b.dataset.v;if(n=='aiT'&&aiCtx.cov&&aiCtx.fk){if(AILT[o.aiT])o.aiLT=o.aiT;else{const fk=aiCtx.fk;save();aiOpen(fk);return}}if(aiCtx.cov){aiCtx=aiGatherLib(o.aiLL||aiCtx.L);save();aiPanel();return}if(n=='aiW'){aiCtx.words=aiTake(aiCtx.poolV,o.aiW);aiCtx.off=new Set()}if(n=='aiMW'||n=='aiMG'){aiCtx.mw=aiTake(aiCtx.poolMW,o.aiMW);aiCtx.mg=aiCtx.poolMG.slice(0,o.aiMG)}save();aiPanel()}
},true);
document.addEventListener('keydown',e=>{if(!document.getElementById('aim'))return;if(e.key=='Escape'){aiClose()}else if((e.ctrlKey||e.metaKey)&&e.key=='Enter'){e.preventDefault();aiCopy(1)}});

/* kartu pintas di tab Grammar: grammar & kata paling lemah per bahasa */
function aiHub(){const rows=[];
 for(const L of Object.keys(AIP)){if(!D.L.some(l=>l[0]==L))continue;
  const g=aiSort(aiPoolG(L),0)[0],w=aiSort(aiPoolV(L),0)[0],lbl=AIP[L].n;
  if(g)rows.push(`<div class=row><div data-ai=open data-k="${esc(g.k)}" style="cursor:pointer"><b>${esc(g.g[4])}</b><br><small>${lbl} ${g.g[2]} · grammar · ${esc(g.tags[0])}</small></div>${aiBtn(g.k,'Prompt')}</div>`);
  if(w){const e=aiEntE(w.c,L,w.k);rows.push(`<div class=row><div data-ai=open data-k="${esc(w.k)}" style="cursor:pointer"><b>${esc(e[0])}</b> <small>${esc(e[1]||'')}</small><br><small>${lbl} · kata · ${esc(w.c[2])} · ${esc(w.tags[0])}</small></div>${aiBtn(w.k,'Prompt')}</div>`)}}
 return`<div class=card><b>🎓 Kelas AI</b><p class=gsub style="margin:2px 0 8px">Salin prompt belajar lengkap (penjelasan → contoh → mnemonik → tes ingat) untuk ChatGPT, Claude, atau Gemini, memakai kosakata yang sering kamu lupa. Tekan 🎓 di kartu mana pun.</p>`+
 (rows.length?`<div class=gsec style="margin-top:6px">Yang paling perlu diulang sekarang</div>`+rows.join(''):'<small>Belum ada data lemah. Pakai Flashcard dulu; item yang kamu tandai “Lagi” atau “Sedang” akan muncul di sini. Kamu tetap bisa menekan 🎓 di grammar atau kata apa pun.</small>')+`</div>`}

/* ---------- Kelas AI di PUSTAKA: bikin teks baru untuk kartu yang BELUM / PALING SEDIKIT punya contoh kalimat ----------
   Hanya perlu memilih bahasa. Aplikasi menghitung berapa contoh kalimat tiap kartu di Pustaka (Kalimat, Reading,
   Listening, Dialog), lalu prompt memprioritaskan kartu dengan contoh paling sedikit (0 dulu). */
const aiCovC={};let aiAdvOpen=0;
/* v7.17: tab Reading/Listening/Dialog/Kalimat di Kelas AI dari flashcard memakai prompt yang SAMA dengan Kelas AI Pustaka (aiGatherLib → aiLibBuild); fk = kartu asal untuk kembali ke Penjelasan/Bicara */
const AILT={read:1,listen:1,dialog:1,sent:1};
const aiTabsHtml=o=>`<div class=aitabs role=tablist>${[['long','Penjelasan','Pelajaran lengkap + tes'],['read','📖 Reading','→ Pustaka Reading'],['listen','🎧 Listening','→ Pustaka Listening'],['dialog','💬 Dialog','→ Pustaka Dialog'],['sent','🔤 Kalimat','→ Pustaka Kalimat'],['acc','🎯 Akurat','Kalimat natural · kartu ini saja'],['talk','Bicara','Obrolan &amp; koreksi']].map(([v,t,d])=>`<button class="${o.aiLT==v?'on':''}" data-ai=opt data-o=aiT data-v=${v} role=tab><b>${t}</b><small>${d}</small></button>`).join('')}</div>`;
function aiLibCorpus(L){const sents=[],rs=[],is=[],tgs=[];
 for(const x of S.sl)if(x.L==L){sents.push(x.f);rs.push(x.r||'');is.push(x.i||'');tgs.push(x.tg||null)}
 for(const it of S.lib)if(it.L==L)it.ps.forEach(p=>p.f.forEach((f,k)=>{const a=p.a!==0;sents.push(f);rs.push(a&&p.r?p.r[k]||'':'');is.push(a&&p.i?p.i[k]||'':'');tgs.push(p.tg&&p.tg[k]||null)}));
 const d={L,sents,rs,is,tgs,flat:sents.join('\n').replace(/[ \t]+/g,'')};
 if(L!='ja'&&L!='zh'){const cnt=new Map(),sT=[];sents.forEach(s=>{const tk=libTok(s,L);sT.push(new Set(tk));tk.forEach(w=>cnt.set(w,(cnt.get(w)|0)+1))});d.cnt=cnt;d.sT=sT}
 return d}
/* v7.6: level aktif per bahasa (pilihan di panel; kosong = ikuti filter flashcard) + kartu yang BELUM PERNAH muncul */
const aiLvAll=L=>{const l=D.L.find(x=>x[0]==L);return l?l[4]:[]};
function aiLvAct(L){const o=aiO(),ex=(o.aiLvs[L]||[]).filter(x=>aiLvAll(L).includes(x));if(ex.length)return{set:new Set(ex),exp:1,list:aiLvAll(L).filter(x=>ex.includes(x))};
 const sc=new Set();(S.o.ff||[]).concat(S.o.gff||[]).forEach(x=>{const p=String(x).split(':');if(p[0]==L&&p[1])sc.add(p.slice(1).join(':'))});return{set:sc,exp:0,list:aiLvAll(L).filter(x=>sc.has(x))}}
/* kandidat: kartu yang sudah kusentuh (belajar / mahir) + (v7.6) kartu yang belum pernah muncul di level terpilih; tanpa opsi baru: pengisi terbatas seperti dulu */
/* v7.32: kartu yang sedang / baru saja tampil di flashcard = prioritas Kelas AI Pustaka */
function aiPinsRaw(){const r=[typeof fcCur!='undefined'?fcCur:null,S.o.fcn,S.o.fcl].filter(Boolean);return[...new Set(r)]}
function aiPins(){const o=[];for(const x of aiPinsRaw()){const k=GK[x]?x:(aiIsV(x)?x:null);if(k&&!o.includes(k))o.push(k)}return o}
function aiFcMark(k){try{const g=GK[k],L=g?g[1]:lang(k);if(typeof AIP=='undefined'||!AIP[L])return{ok:0,why:'bahasa ini belum didukung Kelas AI'};if(S.srs[k]&&S.srs[k].z)return{ok:0,why:'kartu sedang ditangguhkan'};
 const kb=k,cd=aiCovCands(L),inc=g?(cd.g.includes(kb)||cd.fg.some(x=>x.k==kb)):(cd.w.includes(kb)||cd.fw.some(x=>x.k==kb));
 if(!inc)return{ok:0,why:'di luar level / filter Kelas AI'};return{ok:1,n:g?0:gmVerNE(kb),L,g:!!g}}catch(e){return null}}
function aiMarkHtml(k){const m=aiFcMark(k);if(!m)return'';const lg=(typeof aiO=='function'&&aiO().aiLL&&aiO().aiLL!=m.L)?` · pilih bahasa ${esc(LN[m.L]||m.L)} di Kelas AI Pustaka`:'';
 return m.ok?`<div class="aimk ok">✅ Masuk Kelas AI Pustaka (prioritas)${m.g?'':m.n?' · '+m.n+' contoh terverifikasi':' · belum ada contoh terverifikasi'}${lg}</div>`:`<div class="aimk no">⛔ Tidak masuk Kelas AI Pustaka: ${esc(m.why)}</div>`}
function aiCovCands(L){const o=aiO(),act=aiLvAct(L),sc=act.set,inSc=lv=>!sc.size||sc.has(lv),seen=new Set(),w=[],g=[],pro=new Set(),fw=[],fg=[];
 /* v7.60: kandidat kosakata PER ENTRI (kunci kartu~N), bukan per arti: tiap kata punya hitungan contoh & barisnya sendiri di prompt */
 const entOk=(k,es)=>{const e=es[ent(k)];return!!e&&es.findIndex(x=>x[0]==e[0])==ent(k)},eKey=(c,i)=>ik(c[0],L)+(i>0?'~'+i:'');
 Object.keys(S.srs).concat(Object.keys(S.p)).forEach(k=>{if(seen.has(k))return;seen.add(k);const c=S.srs[k];if(c&&c.z)return;
  if(GK[k]){if(GK[k][1]==L&&(!act.exp||inSc(GK[k][2]))){g.push(k);pro.add(k)}}
  else if(aiIsV(k)&&lang(k)==L){const cc=K[base(k)],es=cc&&cc[3][L];if(es&&es.length&&entOk(k,es)&&(!act.exp||inSc(es[ent(k)][3]))){w.push(k);pro.add(k)}}});
 const freshW=(fn)=>{for(const c of D.C){const es=c[3][L];if(!es||!es.length)continue;es.forEach((e,i)=>{if(es.findIndex(x=>x[0]==e[0])!=i||!inSc(e[3]))return;const k=eKey(c,i);if(seen.has(k))return;fn({k,r:aiRank(L,e[3])})})}};
 if(aiNewOn(o)){
  freshW(x=>fw.push(x))
  for(const x of D.G){if(x[1]!=L||seen.has(x[0])||!inSc(x[2]))continue;fg.push({k:x[0],r:aiRank(L,x[2])})}}
 else{
  if(w.length<60){const f=[];freshW(x=>f.push(x));
   f.sort((a,b)=>a.r-b.r);f.slice(0,160-w.length).forEach(x=>w.push(x.k))}
  if(g.length<24){const f=[];for(const x of D.G){if(x[1]!=L||seen.has(x[0])||!inSc(x[2]))continue;f.push({k:x[0],r:aiRank(L,x[2])})}
   f.sort((a,b)=>a.r-b.r);f.slice(0,44-g.length).forEach(x=>g.push(x.k))}}
 /* v7.27.0 (B3): kartu yang sedang tampil di flashcard (juga yang belum diungkap) selalu jadi kandidat, apa pun filter tingkat/batas pengisi */
 for(const cur of aiPinsRaw().reverse()){
 if(cur&&!(S.srs[cur]&&S.srs[cur].z)){
  if(GK[cur]){if(GK[cur][1]==L&&!g.includes(cur)&&!fg.some(x=>x.k==cur)){if(seen.has(cur)){g.unshift(cur);pro.add(cur)}else if(aiNewOn(o))fg.unshift({k:cur,r:-1});else g.unshift(cur)}}
  else if(aiIsV(cur)&&lang(cur)==L){const kb=cur,cc=K[base(cur)],es=cc&&cc[3][L];
   if(es&&es.length&&entOk(kb,es)&&!(S.srs[kb]&&S.srs[kb].z)&&!w.includes(kb)&&!fw.some(x=>x.k==kb)){if(seen.has(kb)){w.unshift(kb);pro.add(kb)}else if(aiNewOn(o))fw.unshift({k:kb,r:-1});else w.unshift(kb)}}}}
 return{w:w.slice(0,aiNewOn(o)?1800:480),g:g.slice(0,aiNewOn(o)?400:60),fw,fg,pro,act}}
/* v7.33: jumlah kosakata/grammar menurut level terpilih + berapa yang sudah punya contoh terverifikasi (gmVerN) */
function aiLvCount(L){const act=aiLvAct(L),sc=act.set,inSc=lv=>!sc.size||sc.has(lv),by={},lvs=aiLvAll(L);let tot=0,ver=0,gt=0;
 const slot=lv=>by[lv]||(by[lv]={w:0,v:0,g:0});
 for(const c of D.C){const es=c[3][L];if(!es||!es.length)continue;es.forEach((e,i)=>{if(es.findIndex(x=>x[0]==e[0])!=i||!inSc(e[3]))return;const lv=e[3]||'';const v=gmVerNE(ik(c[0],L)+(i>0?'~'+i:''))>0?1:0;tot++;ver+=v;const z=slot(lv);z.w++;z.v+=v})}
 for(const x of D.G){if(x[1]!=L||!inSc(x[2]))continue;gt++;slot(x[2]).g++}
 return{tot,ver,gt,by,lvs:lvs.filter(v=>by[v]),all:!sc.size}}
function aiCoverage(L){const o=aiO(),sig=(typeof fcCur!='undefined'&&fcCur||'')+'|'+(S.o.fcn||'')+'|'+(S.o.fcl||'')+'|'+S.lib.length+'/'+S.sl.length+'/'+(typeof gmB!='undefined'?gmB.n:0)+'/'+(S.lib[0]?S.lib[0].c:0)+'/'+(S.sl[0]?S.sl[0].c:0)+'/'+(S.o.gmMin||2)+'/'+aiNewOn(o)+'/'+(o.aiLvs[L]||[]).join(',')+'/'+Object.keys(S.srs).length+'/'+Object.keys(S.p).length+'/'+(S.o.ff||[]).join(',')+'/'+(S.o.gff||[]).join(',');
 if(aiCovC[L]&&aiCovC[L].sig==sig)return aiCovC[L];
 const d=aiLibCorpus(L),cd=aiCovCands(L),W=[],G=[],F=[],FG=[],cnt=k=>{if(!d.sents.length)return 0;try{return libCountKey(d,k,true)}catch(e){return 0}};
 /* 7.30.0: yang dihitung sebagai 'contoh' HANYA kalimat terverifikasi (bertag V:/K: asli dari AI); hasil deteksi otomatis tidak ikut (a = info saja) */
 const cv2=k=>{let v=gmVerNE(k);const c0=cnt(k);if(c0>v&&gmNounK(k)){try{v=Math.max(v,gmCollect(k,true).filter(x=>x.ver).length)}catch(e){}}return{n:v,v,a:Math.max(0,c0-v)}};
 cd.w.forEach(k=>{const c=K[base(k)];if(!c)return;const q=cv2(k),n=q.n,s0=aiState(k,0);W.push({E:1,k,c,n,v:q.v,a:q.a,st:s0?s0.s:-1,pr:cd.pro.has(k)?1:0,pos:c[1]})});
 cd.g.forEach(k=>{const g=GK[k];if(!g)return;let n=0;try{n=d.sents.length?gmCount(d,k):0}catch(e){}const s0=aiState(k,1);G.push({k,g,n,st:s0?s0.s:-1,pr:cd.pro.has(k)?1:0})});
 cd.fw.forEach(x=>{const c=K[base(x.k)];if(!c)return;const q=cv2(x.k);F.push({E:1,k:x.k,c,n:q.n,v:q.v,a:q.a,st:-1,pr:0,fr:1,r:x.r,pos:c[1]})});
 cd.fg.forEach(x=>{const g=GK[x.k];if(!g)return;let n=0;try{n=d.sents.length?gmCount(d,x.k):0}catch(e){}FG.push({k:x.k,g,n,st:-1,pr:0,fr:1,r:x.r})});
 return aiCovC[L]={sig,lvC:aiLvCount(L),W,G,F,FG,nS:d.sents.length,act:cd.act,vW:W.concat(F).filter(x=>x.v>0).length,aW:W.concat(F).filter(x=>!x.v&&x.a>0).length}}
/* v7.107: tempel output AI langsung di panel Kelas AI Pustaka (tanpa kotak teks): pratinjau + daftar tag gagal + laporan kartu, lalu "Tambahkan ke Pustaka" */
const aiPaste={t:''},AILK={read:'r',listen:'l',dialog:'d',sent:'s'};
function aiPasteParse(c,lt){const t=aiPaste.t;if(!t.trim())return null;
 try{return lt=='sent'?libParseSents(t,{L:c.L}):libParse(t,{L:c.L,title:'',fmt:'auto',dlg:lt=='dialog'})}catch(e){return{err:'Teks tidak bisa dibaca: '+(e&&e.message||e)}}}
/* tiap jenis punya format sendiri: cek hasil tempelan cocok dengan jenis yang dipilih, kalau tidak beri tahu tab yang benar */
function aiPasteCheck(lt,t){const eq=/^\s*={2,}\s*\S/m.test(t),dot=/^\s*\[\d+\.\d+\]/m.test(t),num=/^\s*\[\d+\]/m.test(t),sp=/^\s*\[\d+\.\d+\]\s*[AB]\s*[:：]/m.test(t),what=eq?'Listening (blok === TEKS ===)':dot&&sp?'Dialog (baris [1.1] A: …)':dot?'Reading (kelompok [1.1])':num?'Kalimat (kelompok [1])':'';
 const bad=n=>`Ini bukan format ${n}. ${what?'Teks yang ditempel berformat '+what+' — ganti tab “Hasil ditempel ke” sesuai prompt yang kamu pakai.':'Pakai prompt dari tab ini lalu tempel jawaban AI apa adanya.'}`;
 if(lt=='listen')return eq?'':bad('Listening: blok === TEKS ===, === ROMAJI/PINYIN ===, === TERJEMAHAN ===');
 if(lt=='dialog')return dot&&sp?'':bad('Dialog: tiap baris “[1.1] A: …” / “[1.2] B: …”');
 if(lt=='read')return !eq&&dot&&!sp?'':bad('Reading: paragraf dengan kelompok bernomor [1.1]');
 if(lt=='sent')return !eq&&!dot&&num?'':bad('Kalimat: tiap kalimat satu kelompok bernomor [1], [2], …');return''}
function aiPasteFmt(c,lt){const R=AIROM[c.L],P=AIP[c.L],f=P.n,ro=R?`\n${aiCap(R.n)}: …`:'',ar='\nArti: …';
 return{read:`Judul: … | …\nParagraf 1\n[1.1] kalimat ${f}${ro}${ar}\n[1.2] …`,listen:`=== TEKS ${f.toUpperCase()} ===\n[1.1] …\n=== ${R?R.H:'(tanpa romanisasi)'} ===\n[1.1] …\n=== TERJEMAHAN INDONESIA ===\n[1.1] …`,dialog:`Judul: … | …\n[1.1] A: kalimat ${f}${ro}${ar}\n[1.2] B: …`,sent:`[1] kalimat ${f}${ro}${ar}\n[2] …`}[lt]||''}
/* v7.112.2: seperti ＋ Tambah di versi lama, jawaban AI ditempel di KOTAK TEKS (textarea) sehingga baris baru ([1] / Romaji: / Arti:) utuh.
   prompt() di Chrome HP membuang baris baru → format rusak, jadi tidak dipakai lagi */
function aiPasteLt(){const c=aiCtx,o=aiO();return c&&c.cov?(o.aiLT||'read'):'sent'}
function aiPasteState(c,lt){let r=aiPasteParse(c,lt);const K=AILK[lt]||'r',NM={read:'Reading',listen:'Listening',dialog:'Dialog',sent:'Kalimat'}[lt];
 if(r&&!r.err){const e=aiPasteCheck(lt,aiPaste.t);if(e)r={err:e}}
 const fmt=`<pre class=aifmt style="white-space:pre-wrap;font-size:.76rem;margin:4px 0 0">${esc(aiPasteFmt(c,lt))}</pre>`;
 let pv=`<small>Format ${NM} yang dibaca:</small>${fmt}`,ok=false;
 if(r){if(r.err)pv=`<span style="color:var(--bad)">${esc(r.err)}</span>${fmt}`;else{ok=true;try{pv=libPrevHtml(r,{x:aiPaste.t,t:'',L:c.L,f:'auto'},K,c.text||'')}catch(e){pv='Terbaca ✓'}}}
 return{pv,ok,add:ok?`<button class="pri aiaddb" data-ai=lpadd>➕ Tambahkan ke Pustaka → ${LIBKN[K]}</button>`:''}}
function aiPasteBox(c,lt){const NM={read:'Reading',listen:'Listening',dialog:'Dialog',sent:'Kalimat'}[lt],st=aiPasteState(c,lt),sp=aiSplit(c.raw!=null?c.raw:c.text),nch=sp.ins.length.toLocaleString('id-ID'),nc2=sp.cards.length.toLocaleString('id-ID');
 return`<div class="aio aiact" style="margin-top:12px"><div class=aistep><span class=aisn>1</span><div class=aisb><button class="pri aicopyb aifc1" data-ai=copy1>📋 ① Salin instruksi <i>${nch} karakter</i></button>${sp.has?`<button class="pri aicopyb aifc2" data-ai=copy2>📋 ② Salin daftar kartu <i>${nc2} karakter</i></button>`:''}<small>${sp.has?'Kirim ① ke ChatGPT, Claude, atau Gemini; setelah AI membalas “Instruksi diterima”, kirim ②.':'Tempel ke ChatGPT, Claude, atau Gemini.'}</small></div></div>`+
  `<div class=aistep><span class=aisn>2</span><div class=aisb><button class=aipasteb data-ai=lppaste>📥 Tempel output ${NM}</button><textarea id=aiPasteTa rows=4 spellcheck=false autocomplete=off placeholder="Atau tempel jawaban AI di sini (tahan lalu pilih Tempel)" style="width:100%;margin-top:6px;font-size:.82rem">${esc(aiPaste.t)}</textarea><small>Salin jawaban AI, tekan tombol di atas, atau tempel manual di kotak ini.</small></div></div>`+
  `<div class=gsub id=aiPv style="margin:8px 0">${st.pv}</div><div id=aiAddW>${st.add}</div></div>`}
function aiPasteUpd(){const c=aiCtx;if(!c)return;const st=aiPasteState(c,aiPasteLt()),a=document.getElementById('aiPv'),b=document.getElementById('aiAddW');if(a)a.innerHTML=st.pv;if(b)b.innerHTML=st.add}
document.addEventListener('input',e=>{if(e.target&&e.target.id=='aiPasteTa'){aiPaste.t=e.target.value;aiPasteUpd()}});
function aiPasteApply(t){aiPaste.t=String(t||'');aiPanel();const ta=document.getElementById('aiPasteTa');if(ta)ta.value=aiPaste.t}
function aiPasteManual(msg){const ta=document.getElementById('aiPasteTa');if(ta){ta.focus();try{ta.scrollIntoView({block:'center'})}catch(e){}}toast(msg||'Tempel jawaban AI di kotak teks (tahan lalu pilih Tempel).')}
function aiPasteRead(){
 try{if(navigator.clipboard&&navigator.clipboard.readText&&window.isSecureContext!==false){navigator.clipboard.readText().then(t=>{if(!String(t||'').trim())toast('Clipboard kosong. Salin jawaban AI dulu.');else aiPasteApply(t)},()=>aiPasteManual('Akses clipboard ditolak. Tempel manual di kotak teks.'));return}}catch(e){}
 aiPasteManual()}
/* v7.126: kartu yang SUDAH dicoba AI tetapi tetap tak terverifikasi (tag gagal / arti tak cocok / dilewati) dihitung di S.o.aiTry; setelah 2 percobaan
   kartu itu diurutkan paling belakang di prompt berikutnya supaya tidak terus-menerus diminta ulang. Terverifikasi = hitungan dihapus. */
const aiTry=k=>(S.o.aiTry&&S.o.aiTry[k])|0;
function aiTryNote(r,c,raw){try{const z=gmTagReport(r,c.text||'',raw,c.L);if(!z)return;const t=S.o.aiTry=S.o.aiTry||{};
 const bad=[...z.unv,...z.miss.filter(m=>m.att)];bad.forEach(m=>{t[m.k]=(t[m.k]|0)+1});
 const bs=new Set(bad.map(m=>m.k));/* terverifikasi / tidak dicoba: yang lolos dihapus */
 (z.n-bad.length>0)&&Object.keys(t).forEach(k=>{if(!bs.has(k)&&t[k]&&!z.miss.some(m=>m.k==k)&&!z.unv.some(m=>m.k==k)&&gmPromptCards(c.text||'',c.L).some(x=>x.k==k))delete t[k]})}catch(e){}}
function aiPasteAdd(){const c=aiCtx,o=aiO(),lt=c&&c.cov?(o.aiLT||'read'):'sent';if(!c||(!c.cov&&o.aiT!='acc'))return;const r=aiPasteParse(c,lt),ce=r&&!r.err?aiPasteCheck(lt,aiPaste.t):'';if(!r||r.err||ce){toast(ce||(r&&r.err)||'Tempel output dulu.');return}
 if(c.cov)aiTryNote(r,c,aiPaste.t);libSaveR(r,AILK[lt]||'r',0,true);aiPaste.t='';if(!c.cov){aiPanel();return}aiCtx=aiGatherLib(c.L);aiCtx.fk=c.fk;aiPanel()}
function aiGatherLib(L,jit){const o=aiO(),cv=aiCoverage(L),j=jit||1;
 const pins=aiPins(),pn=x=>pins.includes(x.k)?1:0,srt=(a,b)=>pn(b)-pn(a)||(aiTry(a.k)>=2)-(aiTry(b.k)>=2)||a.n-b.n||b.pr-a.pr||b.st-a.st||a.j-b.j,tg=x=>[x.v!=null?x.v+' contoh terverifikasi di Pustaka':x.n==0?'0 contoh di Pustaka':x.n+' contoh di Pustaka'];
 const W=cv.W.concat(cv.F.filter(x=>pins.includes(x.k))).map(x=>({...x,j:Math.random()*j})).sort(srt),G=cv.G.concat(cv.FG.filter(x=>pins.includes(x.k))).map(x=>({...x,j:Math.random()*j})).sort(srt);
 const pw=W.slice(0,Math.max(o.aiLW,W.filter(pn).length)).map(x=>({...x,tags:tg(x),tier:x.n==0?1:2})),pg=G.slice(0,Math.max(o.aiLG,G.filter(pn).length)).map(x=>({...x,tags:tg(x),tier:x.n==0?1:2}));
 /* kartu yang belum pernah muncul: yang belum punya contoh dulu, level terendah dulu (supaya seluruh level terpilih terisi bertahap) */
 const fsr=(a,b)=>(aiTry(a.k)>=2)-(aiTry(b.k)>=2)||a.n-b.n||a.r-b.r||a.j-b.j,tn=x=>['belum pernah muncul · '+(x.v!=null?x.v+' contoh terverifikasi':x.n==0?'0 contoh':x.n+' contoh')];
 const fw=cv.F.filter(x=>!pins.includes(x.k)).map(x=>({...x,j:Math.random()*j*3})).sort(fsr),fg=cv.FG.filter(x=>!pins.includes(x.k)).map(x=>({...x,j:Math.random()*j*3})).sort(fsr);
 const nq=aiNQ(o),nw=nq.w?fw.slice(0,nq.w).map(x=>({...x,tags:tn(x),tier:0})):[],ng=nq.g?fg.slice(0,nq.g).map(x=>({...x,tags:tn(x),tier:0})):[];
 const ex=new Set(pw.map(x=>x.k).concat(pg.map(x=>x.k),nw.map(x=>x.k),ng.map(x=>x.k)));
 const wv=aiSort(aiPoolV(L,''),j+1).filter(x=>!ex.has(x.k)),wg=aiSort(aiPoolG(L,''),j+1).filter(x=>!ex.has(x.k)),pm=aiPoolM(L,''),mv=aiSort(pm.W.filter(x=>!ex.has(x.k)),6),mgp=aiSort(pm.G.filter(x=>!ex.has(x.k)),6);
 const aw=cv.W.concat(cv.F),ag=cv.G.concat(cv.FG),lvTxt=cv.act.list.length?cv.act.list.join(', '):'semua level';
 return{k:'',v:false,L,cov:1,fk:(aiCtx&&aiCtx.cov&&aiCtx.fk)||'',nS:cv.nS,vW:cv.vW,aW:cv.aW,pw,pg,nw,ng,poolV:wv,poolG:wg,words:aiTake(wv,o.aiW),gr:wg.slice(0,3),off:new Set(),poolMW:mv,poolMG:mgp,mw:aiTake(mv,o.aiPMW),mg:mgp.slice(0,o.aiPMG),lvC:cv.lvC,zeroW:aw.filter(x=>x.n==0).length,zeroG:ag.filter(x=>x.n==0).length,totW:aw.length,totG:ag.length,freshW:cv.F.length,freshG:cv.FG.length,freshWz:cv.F.filter(x=>x.n==0).length,freshGz:cv.FG.filter(x=>x.n==0).length,lvTxt,lvExp:cv.act.exp}}
const aiLibBuild=(c,lt)=>lt=='sent'?aiBuildSent(c):lt=='dialog'?aiBuildDialog(c):aiBuildText(c,lt=='listen'?'listen':'read');
function aiLibOpen(){aiClose();const o=aiO(),avail=Object.keys(AIP).filter(l=>D.L.some(x=>x[0]==l));if(!avail.length)return;
 let L=o.aiLL;if(!avail.includes(L))L=avail.includes(S.o.lang)?S.o.lang:avail[0];o.aiLL=L;
 const sm={r:'read',l:'listen',d:'dialog',s:'sent'};o.aiLT=sm[typeof libSecV=='function'?libSecV():'r']||'read';
 aiCtx=aiGatherLib(L);
 const m=document.createElement('div');m.id='aim';m.className='edm';
 m.innerHTML=`<div class=eds role=dialog aria-modal=true aria-label="Kelas AI Pustaka"><div class=edh><div><b>🎓 Kelas AI · isi Pustaka</b><small>Prompt untuk kartu yang belum punya contoh kalimat</small></div><button class=mini data-ai=close aria-label=Tutup>✕</button></div><div class=edb></div><div class="edf aif"><button class="pri aifcopy aifc1" data-ai=copy1>📋 ① Salin instruksi</button><button class="pri aifcopy aifc2" data-ai=copy2>📋 ② Salin daftar kartu</button><div class=aisites><a data-ai=site href="https://chatgpt.com/" target=_blank rel=noopener>ChatGPT</a><a data-ai=site href="https://claude.ai/new" target=_blank rel=noopener>Claude</a><a data-ai=site href="https://gemini.google.com/app" target=_blank rel=noopener>Gemini</a>${navigator.share?'<button data-ai=share>Bagikan</button>':''}</div></div></div>`;
 document.body.appendChild(m);document.body.style.overflow='hidden';aiPanel()}
function aiLvRow(c){const lvs=aiLvAll(c.L),act=aiLvAct(c.L);
 return `<div class=aio><small>Level aktif${act.exp?'':' — sekarang mengikuti filter flashcard ('+(act.list.length?act.list.join(', '):'semua level')+')'}</small><div class=chips>${lvs.map(v=>`<button class="chip${act.exp&&act.set.has(v)?' on':''}" data-ai=lv data-v="${esc(v)}">${esc(v)}</button>`).join('')}<button class=chip data-ai=lvall>Semua</button>${act.exp?'<button class=chip data-ai=lvclr>Ikuti filter</button>':''}</div>${aiLvCountHtml(c)}</div>`}
function aiLvCountHtml(c){const z=c.lvC;if(!z)return'';const f=n=>n.toLocaleString('id-ID'),pc=z.tot?Math.round(z.ver*100/z.tot):0;
 return `<div class=ailvn><b>${f(z.tot)} kosakata</b> ${z.all?'(semua level)':'di level terpilih'} · ${f(z.ver)} sudah punya contoh terverifikasi (${pc}%) · ${f(z.tot-z.ver)} belum · ${f(z.gt)} grammar${z.lvs.length>1?`<small>${z.lvs.map(v=>`${esc(v||'—')}: ${f(z.by[v].w)} kata (${f(z.by[v].v)} ✓)`).join(' · ')}</small>`:''}</div>`}
function aiNewRow(c,o,opt){const q=aiNQ(o),zq=q.lw||q.lg;
 return opt('aiNew','Kartu belum pernah muncul ikut jadi pembentuk',[[1,'Ikut'],[0,'Tidak']])+(o.aiNew?opt('aiNW','Kosakata baru per prompt',[[3,'3'],[6,'6'],[10,'10'],[15,'15']])+opt('aiNG','Grammar baru per prompt',[[0,'0'],[2,'2'],[3,'3'],[5,'5'],[8,'8']]):'')+
 (zq?`<small class=aiz>Kuota 0 digantikan kartu baru: +${q.lw} kosakata · +${q.lg} grammar (total ${q.w} kosakata · ${q.g} grammar baru)</small>`:'')}
function aiQuotaRow(c,o,opt){return `<div class=aiopts>`+opt('aiLW','Kosakata prioritas',[[0,'0'],[5,'5'],[8,'8'],[12,'12'],[16,'16']])+opt('aiLG','Grammar prioritas',[[0,'0'],[2,'2'],[3,'3'],[5,'5']])+opt('aiPMW','Kosakata mahir',[[0,'0'],[6,'6'],[12,'12'],[20,'20']])+opt('aiPMG','Grammar mahir',[[0,'0'],[2,'2'],[4,'4'],[6,'6']])+`</div>`}
function aiLibPanel(c,o,m){m.classList.add('aipu');const lt=o.aiLT||'read',langs=Object.keys(AIP).filter(l=>D.L.some(x=>x[0]==l)),P=AIP[c.L],rom=c.L=='ja'?' + romaji':c.L=='zh'?' + pinyin':'';
 const opt=(n,l,ops)=>`<div class=aio><small>${l}</small><div class=chips>${ops.map(([v,t])=>`<button class="chip${o[n]==v?' on':''}" data-ai=opt data-o=${n} data-v="${v}">${t}</button>`).join('')}</div></div>`;
 const text=aiLibBuild(c,lt);c.raw=text;c.text=aiFlat(text);
 const tg=(x,l)=>`<span class="aitg ${x.n==0?'t1':'t2'}">${esc(l)} · ${x.v!=null?x.v+' terverifikasi':x.n==0?'0 contoh':x.n+' contoh'}</span>`;
 const wch=c.pw.map(x=>tg(x,aiEntW(x.c,c.L,x.k)+' = '+x.c[2])).join(''),gch=c.pg.map(x=>tg(x,x.g[4]+' ['+x.g[2]+']')).join(''),nch=(c.nw||[]).map(x=>tg(x,aiEntW(x.c,c.L,x.k)+' = '+x.c[2])).join('')+(c.ng||[]).map(x=>tg(x,x.g[4]+' ['+x.g[2]+']')).join('');
 const TD={read:'Teks bacaan berparagraf',listen:'Teks untuk latihan mendengar',dialog:'Dialog dua penutur (A/B)',sent:'Banyak kalimat tunggal sekaligus'}[lt];
 m.querySelector('.edb').innerHTML=(c.fk?aiTabsHtml(o):'')+
  `<div class=aio><small>Bahasa</small><div class=chips>${langs.map(l=>`<button class="chip${c.L==l?' on':''}" data-ai=opt data-o=aiLL data-v="${l}">${esc(AIP[l].n)}</button>`).join('')}</div></div>`+
  aiLvRow(c)+(c.fk?'':`<div class=aio><small>Hasil ditempel ke</small><div class=chips>${[['read','📖 Reading'],['listen','🎧 Listening'],['dialog','💬 Dialog'],['sent','🔤 Kalimat']].map(([v,t])=>`<button class="chip${lt==v?' on':''}" data-ai=opt data-o=aiLT data-v="${v}">${t}</button>`).join('')}</div></div>`)+
  `<div class=aio style="margin-top:6px"><button class=mini data-ai=adv>⚙ Opsi lanjutan ${aiAdvOpen?'▴':'▾'}</button></div>${aiAdvOpen?`<div class=aiopts>${(lt=='read'||lt=='listen')?opt('aiP','Panjang teks',[[3,'3 paragraf'],[4,'4'],[6,'6']]):''}${lt=='dialog'?opt('aiDn','Jumlah baris dialog',[[6,'6'],[10,'10'],[14,'14']]):''}${lt=='sent'?opt('aiSn','Jumlah kalimat',[[10,'10'],[20,'20'],[30,'30'],[50,'50']]):''}</div>`:''}`+
  aiPasteBox(c,lt)}
