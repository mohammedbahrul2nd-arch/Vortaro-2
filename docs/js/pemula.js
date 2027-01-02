/* Vortaro — ramah pemula: bahasa pilihan didahulukan, urutan kata baru, dan pengenalan huruf (ko ru ar). Dimuat sebelum app.js. */
/* ---------- 1. Bahasa yang sedang dipelajari (dari filter flashcard). [] = semua / belum memilih ---------- */
function aktifLg(){try{const a=[...new Set((S.o.ff||[]).concat(S.o.deck=='g'?S.o.gff||[]:[]).map(x=>String(x).split(':')[0]))];return a.length>=D.L.length?[]:a}catch(e){return[]}}
/* daftar bahasa: yang dipelajari dulu, urutan lain tetap */
function lgDulu(list,kode){const a=aktifLg();if(!a.length)return list;const f=kode||(x=>x[0]);return list.filter(x=>a.includes(f(x))).concat(list.filter(x=>!a.includes(f(x))))}

/* ---------- 2. Urutan kata baru untuk pemula ----------
   Hanya urutan KEMUNCULAN kartu baru. Data, ID kartu, dan jadwal tidak berubah. Kata di luar daftar ini menyusul dengan urutan lama.
   Berlaku untuk bahasa baru; S.o.udh = 'semua' menerapkannya ke bahasa lama juga, 'off' mematikannya. */
/* «Tolong / pasti» berisi kata «pasti» (обязательно, 꼭, mutlaka, siguraduhin) di bahasa ini: tidak ikut didahulukan */
const UD_LEWAT={ru:['O:tolong'],ko:['O:tolong'],tr:['O:tolong'],tl:['O:tolong']};
const UD_BARU=['fr','es','ko','ru','tr','tl','pt','ar'];
const UD_KATA=dbT('pemula/kata_awal').map(r=>r[0]);
let UD_R=null;const udRank=b=>{if(!UD_R)UD_R=new Map(UD_KATA.map((k,i)=>[k,i]));const r=UD_R.get(b);return r===undefined?1e6:r};
/* kartu yang baru saja tampil: dipakai agar bahasa bergantian dan konsepnya tidak langsung berulang */
let udBaru=[];
/* 9.6.0 porsi bahasa: S.o.pb={bahasa:1|2|4} (tak ada = 2). S.o.udc={d:hari,v:{},g:{}} = kartu baru hari ini per bahasa, S.o.udg = bahasa grammar baru terakhir. */
const udPorsi=l=>((S.o.pb||{})[l]|0)||2;
function udCatat(k,n){const d=fcDay(Date.now()),g=!!GK[k],l=g?GK[k][1]:lang(k);let c=S.o.udc;if(!c||c.d!==d)c=S.o.udc={d,v:{},g:{}};const m=g?c.g:c.v;m[l]=Math.max(0,(m[l]|0)+n);if(g&&n>0)S.o.udg=l}
/* pemilih giliran: porsi sama = bergantian; berbeda = bahasa yang paling tertinggal dari porsinya */
function udGiliran(ur,jenis){const c0=S.o.udc&&S.o.udc.d===fcDay(Date.now())?S.o.udc[jenis]||{}:{},beda=new Set(ur.map(udPorsi)).size>1,c={};let p=-1;ur.forEach(l=>c[l]=beda?c0[l]|0:0);
 return ada=>{let b=-1,s=1e9;for(let n=1;n<=ur.length;n++){const i=(p+n)%ur.length;if(!ada(i))continue;const v=beda?(c[ur[i]]+1)/udPorsi(ur[i]):n;if(v<s-1e-9){s=v;b=i}}if(b>=0){c[ur[b]]++;p=b}return b}}
function udGrammar(G){const by=new Map();for(const k of G){const l=GK[k][1];let a=by.get(l);if(!a)by.set(l,a=[]);a.push(k)}if(by.size<2)return G;
 const L=D.L.map(l=>l[0]).filter(l=>by.has(l)),ps=L.indexOf(S.o.udg),ur=L.slice(ps+1).concat(L.slice(0,ps+1)),A=ur.map(l=>by.get(l)),i=ur.map(()=>0),pilih=udGiliran(ur,'g'),V=[];for(let n=0;n<400;n++){const j=pilih(x=>i[x]<A[x].length);if(j<0)break;V.push(A[j][i[j]++])}
 A.forEach((a,j)=>{for(let q=i[j];q<a.length;q++)V.push(a[q])});return V}
function udUrut(N){const o=S.o;if(o.ord=='rand')return N;const G=[],by=new Map();
 for(const k of N){if(GK[k]){G.push(k);continue}const p=k.lastIndexOf('@'),L=k.slice(p+1,p+3);let a=by.get(L);if(!a)by.set(L,a=[]);a.push(k)}
 if(!by.size)return udGrammar(N);const m=o.udh||'baru';
 if(m!='off')by.forEach((a,L)=>{if(m=='semua'||UD_BARU.includes(L)){const w=a.map((k,i)=>[(UD_LEWAT[L]||[]).includes(base(k))?1e6:udRank(base(k)),i,k]);w.sort((x,y)=>x[0]-y[0]||x[1]-y[1]);by.set(L,w.map(x=>x[2]))}});
 let V;if(by.size==1)V=[...by.values()][0];
 else{/* beberapa bahasa: bergiliran, dan konsep yang baru saja muncul di satu bahasa ditunda di bahasa lain supaya tidak tertukar */
  const akhir=o.fcn;if(akhir&&udBaru[udBaru.length-1]!=akhir){udBaru.push(akhir);if(udBaru.length>40)udBaru.shift()}
  const JD=Math.min(40,8*by.size),near=udBaru.map(k=>base(k)).slice(-JD),lgs=D.L.map(l=>l[0]).filter(l=>by.has(l)),sisa=[...by.keys()].filter(l=>!lgs.includes(l)),ps=lgs.indexOf(String(akhir||'').slice(String(akhir||'').lastIndexOf('@')+1).replace(/~\d+$/,'')),ur=lgs.slice(ps+1).concat(lgs.slice(0,ps+1),sisa),A=ur.map(l=>({a:by.get(l),i:0,d:new Set()}));V=[];let n=0;
  const beda=new Set(ur.map(udPorsi)).size>1,pilih=beda&&udGiliran(ur,'v'),maju=q=>{while(q.i<q.a.length&&q.d.has(q.i))q.i++;return q.i<q.a.length};
  while(n<400){let ada=0;const giliran=beda?[A[pilih(x=>maju(A[x]))]].filter(Boolean):A;for(const q of giliran){if(!maju(q))continue;ada=1;
    let j=q.i;for(let s=0;s<60&&j<q.a.length;j++){if(q.d.has(j))continue;s++;if(!near.includes(base(q.a[j])))break}
    if(j>=q.a.length||near.includes(base(q.a[j])))j=q.i;q.d.add(j);V.push(q.a[j]);n++;near.push(base(q.a[j]));if(near.length>JD)near.shift()}
   if(!ada)break}
  for(const q of A){const d=q.d,a=q.a;for(let i=0;i<a.length;i++)if(!d.has(i))V.push(a[i])}}
 return V.concat(udGrammar(G))}

/* ---------- 3. Pelajaran A0: isi huruf dari docs/database/pemula.json ---------- */
/* [huruf, bunyi, petunjuk, kata contoh, cara baca, arti] */
const HRF=dbHRF();
const HR_PUTUS='ادذروزء';
/* bahasa berhuruf Latin: tanpa latihan menulis, nama huruf diucapkan dari hurufnya */
const a0Latin=L=>!['ja','zh','ko','ru','ar'].includes(L);
const hrSt=L=>{const o=S.o.hrf||(S.o.hrf={});return o[L]||(o[L]={})};
const hrBeres=L=>HRF[L].g.filter((g,i)=>hrSt(L)[i]).length;
/* layar pelajaran: a0.js; papan tulis: tulis.js */
/* tombol masuk: tab Grammar (selalu) dan bagian «Lanjutkan» di Kartu (selama belum tuntas) */
const hrTombol=L=>HRF[L]?`<button class=hrbk data-hrbuka=${L}><b>Pelajaran A0: ${a0Latin(L)?'huruf dan pengucapan':'huruf, bunyi, dan menulis'}</b><small>${esc(HRF[L].n)} · ${hrBeres(L)} dari ${HRF[L].g.length} pelajaran selesai</small></button>`:'';
/* disarankan hanya kepada yang belajar dari level paling dasar dan belum banyak hafal; yang sudah mahir tidak diganggu */
function hrPerlu(L){if(!HRF[L]||hrBeres(L)>=HRF[L].g.length)return false;if(hrBeres(L)||(S.o.hrp||{})[L])return true;const d=(typeof D!='undefined'&&D.L.find(x=>x[0]==L)||[])[4]||[],f=(S.o.ff||[]).filter(x=>x.startsWith(L+':'));if(d.length&&f.length&&!f.includes(L+':'+d[0]))return false;let n=0;for(const k in S.srs)if(k.endsWith('@'+L)&&S.srs[k].t==2&&++n>=40)return false;return true}
/* beberapa bahasa = satu kartu dengan satu baris per bahasa, bukan kartu bertumpuk */
const hrSaran=()=>{const a=aktifLg().filter(hrPerlu).filter(L=>HRF[L]);if(a.length<2)return a.map(hrTombol).join('');
 return`<div class="card hra0"><div class=hih><b>Pelajaran A0: huruf dan bunyi</b></div>${a.slice(0,4).map(L=>`<button data-hrbuka=${L}><b>${esc(LN[L]||HRF[L].n)}</b><small>${hrBeres(L)} dari ${HRF[L].g.length} pelajaran</small><span aria-hidden=true>›</span></button>`).join('')}</div>`};
