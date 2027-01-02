/* Vortaro — MATERI (9.48.0): daftar topik Grammar, halaman satu topik, dan tautan dari popup kosakata di kartu ke Grammar dan Pustaka.
   Daftar : mtDaftar (dipanggil gram() di app.js), kelompok mtGrup, pencarian mtCari.
   Topik  : mtKartu (dipanggil gFocus() di app.js).
   Tautan : mtTautan(X,i,k) mencari pola grammar di sekitar kata yang diketuk; dipakai kkGambar di ketuk.js.
   Kembali: mtAsal = kartu yang sedang dikerjakan saat tautan ditekan; pil «Kembali ke kartu» ada di semua layar Materi.
   Berkas ini tidak menulis jadwal hafalan (S.srs). */
let mtQ='',mtSt='',mtLim=40,mtY=0,mtAsal=0;
const mtBuka=new Map();/* kunci kelompok -> 1 terbuka, 0 tertutup (pilihan pengguna selama aplikasi terbuka) */
const mtIk=(d)=>`<svg class=ik viewBox="0 0 24 24" aria-hidden=true><path d="${d}"/></svg>`,
 MTI={kiri:'M15 5l-7 7 7 7',kanan:'M9 5l7 7-7 7',cari:'M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14M16.2 16.2L21 21',buku:'M12 6.5C10 5 7 4.5 3.5 4.5v14c3.5 0 6.5.5 8.5 2c2-1.5 5-2 8.5-2v-14c-3.5 0-6.5.5-8.5 2v14',pola:'M4 6h16M4 12h10M4 18h13'};
/* ---------- kelompok ---------- */
function mtNamaGrup(g){const s=String(g[3]||'').split(' › ')[0].trim();if(s)return s;
 try{const f=txFn(g[0])[0];if(f)return txL(txDom(f)).replace(/\s*\(.*$/,'')}catch(e){}return'Topik lain'}
function mtGrup(P,ban){const M=new Map();for(const g of P){const n=mtNamaGrup(g),k=(ban?g[2]+'|':'')+n;let o=M.get(k);if(!o)M.set(k,o={k:g[1]+'|'+k,n,lv:g[2],a:[]});o.a.push(g)}
 const A=[...M.values()];if(!ban)return A;const L=P.length?gLvs(P[0][1]):[];return A.map((o,i)=>[o,i]).sort((x,y)=>L.indexOf(x[0].lv)-L.indexOf(y[0].lv)||x[1]-y[1]).map(x=>x[0])}
/* topik berikutnya: yang sedang dipelajari dulu, lalu yang belum, sesuai urutan daftar */
const mtLanjut=P=>P.find(g=>st(g[0])==1)||P.find(g=>!st(g[0]));
/* ---------- pencarian: nama pola dulu, lalu kegunaan, lalu contoh kalimat; semua level ---------- */
const mtSed=s=>String(s||'').normalize('NFD').replace(/\p{M}+/gu,'').toLowerCase();
const mtKata=(t,q)=>{const i=t.indexOf(q);if(i<0)return 0;if(/[^\u0000-\u024f]/.test(q))return 2;
 for(let p=i;p>=0;p=t.indexOf(q,p+1))if(!/\p{L}/u.test(t[p-1]||' ')&&!/\p{L}/u.test(t[p+q.length]||' '))return 2;return 1};
function mtCari(L,q){q=mtSed(q).trim();const R=[[],[],[]];if(!q)return R;
 for(const g of D.G){if(g[1]!=L)continue;const a=mtKata(mtSed(g[4]),q);if(a){R[0].push([a,g]);continue}
  if(mtKata(mtSed(g[5]+' '+g[6]+' '+g[3]),q)==2||q.length>3&&mtSed(g[5]+' '+g[6]).includes(q)){R[1].push([1,g]);continue}
  if((q.length>2||/[^\u0000-\u024f]/.test(q))&&(g[7]||[]).some(e=>mtKata(mtSed(e),q)==2))R[2].push([1,g])}
 R[0].sort((x,y)=>y[0]-x[0]);return R.map(a=>a.map(x=>x[1]))}
/* ---------- daftar ---------- */
function mtBaris(g,lv){const s=st(g[0]),f=String(g[5]||'').split('\n')[0];
 return`<div class="mtr${S.gs==g[0]?' ini':''}"><button class=mtb data-a=gopen data-k="${esc(g[0])}"><b>${esc(g[4])}</b><small>${lv?`<i class=mtlv>${esc(g[2])}</i>`:''}${esc(f.length>90?f.slice(0,88)+'…':f)}</small></button><button class="mts mts${s}" data-a=cyc data-k="${esc(g[0])}" aria-label="Status: ${STN[s]}. Ketuk untuk mengganti">${['','Sedang','Selesai'][s]||'Belum'}</button></div>`}
function mtHasil(){if(mtQ.trim()){const R=mtCari(gLg,mtQ),n=R[0].length+R[1].length+R[2].length;
  if(!n)return`<div class="card empty"><b>Tidak ada topik dengan «${esc(mtQ.trim())}»</b>Coba kata yang lebih pendek, atau cari artinya dalam bahasa Indonesia, misalnya «supaya».<br><button data-mt=hapus>Hapus pencarian</button></div>`;
  let sisa=mtLim,h=`<p class=mtn aria-live=polite>${n} topik di semua level</p>`;
  ['Nama pola','Kegunaan dan rumus','Ada di contoh kalimat'].forEach((t,i)=>{if(!R[i].length||sisa<1)return;const a=R[i].slice(0,sisa);sisa-=a.length;h+=`<h2 class=mth>${t} <small>${R[i].length}</small></h2><div class=mtl>${a.map(g=>mtBaris(g,1)).join('')}</div>`});
  return h+(n>mtLim?`<button class=mtlebih data-mt=lebih>Tampilkan lebih banyak (${n-mtLim})</button>`:'')}
 const P0=gp(),P=mtSt===''?P0:P0.filter(g=>st(g[0])==mtSt);
 if(!P.length)return`<div class="card empty"><b>Tidak ada topik di sini</b>${mtSt===''?'Tidak ada yang cocok dengan saringan.':'Belum ada topik berstatus «'+STN[mtSt]+'» di level ini.'}<br><button data-mt=st data-v="">Tampilkan semua</button></div>`;
 const ban=new Set(P.map(g=>g[2])).size>1,G=mtGrup(P,ban),nx=mtLanjut(P0),sm=P.length<=24;let lv='';
 return G.map(o=>{const sel=o.a.filter(g=>st(g[0])==2).length,u=mtBuka.get(o.k),bk=u!=null?u:sm||nx&&o.a.includes(nx)||S.gs&&o.a.some(g=>g[0]==S.gs);
  const kp=ban&&o.lv!=lv?`<h2 class=mth>${esc(lv=o.lv)}</h2>`:'';
  return kp+`<section class="mtg${bk?' bk':''}"><button class=mtgh data-mt=grup data-v="${esc(o.k)}" aria-expanded=${!!bk}><span>${esc(o.n.replace(/^\d+[.)]\s*/,''))}</span><small>${sel?`${sel}/`:''}${o.a.length}${sel==o.a.length?' selesai':''}</small>${mtIk(MTI.kanan)}</button>${bk?`<div class=mtl>${o.a.map(g=>mtBaris(g)).join('')}</div>`:''}</section>`}).join('')}
function mtDaftar(){const P=gp(),lv=gLvs(gLg),allL=S.gf.length>=lv.length,L0=D.GL.find(x=>x[0]==gLg),c=[0,0,0];P.forEach(g=>c[st(g[0])]++);const nx=mtLanjut(P),n=(S.o.gpri?1:0)+(S.o.gfn?1:0),tf=gTaxFilt()+msel();
 return`<div class=mttop><button class=mtk data-a=gback aria-label="Ganti bahasa">${mtIk(MTI.kiri)}<b>${esc(L0[1])}</b></button><small>${c[2]} dari ${P.length} selesai</small></div>
<div class=mtcari>${mtIk(MTI.cari)}<input type=search id=mtq value="${esc(mtQ)}" placeholder="Cari pola, arti, atau contoh" aria-label="Cari topik grammar" autocomplete=off enterkeyhint=search></div>
<div id=mtatur${mtQ.trim()?' hidden':''}><div class="chips mtc" role=group aria-label=Level><button class="chip${allL?' on':''}" data-a=glv data-v=all aria-pressed=${allL}>Semua</button>${lv.filter(v=>gStat(gLg,v).n).map(v=>{const on=!allL&&S.gf.includes(gLg+':'+v);return`<button class="chip${on?' on':''}" data-a=glv data-v="${v}" aria-pressed=${on}>${v}</button>`}).join('')}</div>
${nx?`<button class="pri mtnx" data-a=gopen data-k="${esc(nx[0])}"><small>${c[1]+c[2]?'Lanjutkan':'Mulai dari sini'}</small>${esc(nx[4])}</button>`:''}
<div class=mtseg role=group aria-label=Status>${[['','Semua',P.length],['0','Belum',c[0]],['1','Sedang',c[1]],['2','Selesai',c[2]]].map(([v,t,m])=>`<button data-mt=st data-v="${v}" class="${String(mtSt)===v?'on':''}" aria-pressed=${String(mtSt)===v}>${t} <small>${m}</small></button>`).join('')}</div></div>
<div id=mtl0>${mtHasil()}</div>
${dtag('gf')}<summary>Rekomendasi, acak, dan saringan lain${n?` (${n} aktif)`:''}</summary><button data-a=groll class=mtacak>Buka satu topik acak</button>${gNxtCard()}${tf}</details>`}
/* ---------- satu topik ---------- */
function mtKartu(){const P=gp(),i=P.findIndex(g=>g[0]==S.gs),k=S.gs,g=GK[k],s=st(k),n=P.length,A=i<0?null:P[i-1],B=i<0?P[0]:P[i+1],ts=(S.lib||[]).some(t=>t.L==g[1]);
 const pt=(x,a,t)=>`<button class="mtp${a=='gnext'?' mtpn':''}" data-a=${a}${x?'':' disabled'} aria-label="${t}${x?': '+esc(x[4]):''}">${a=='gprev'?mtIk(MTI.kiri):`<span><small>${t}</small><b>${x?esc(x[4]):'Sudah yang terakhir'}</b></span>${mtIk(MTI.kanan)}`}</button>`;
 return`<div class="gfoc mtf"><div class=mttop><button class=mtk data-a=glist>${mtIk(MTI.kiri)}<b>Daftar topik</b></button><small>${esc(g[2])}${i>=0?` · ${i+1} dari ${n}`:''}</small></div>
<div class="card mtkar"><h1>${esc(g[4])}</h1><p class=mtdi>${esc(mtNamaGrup(g).replace(/^\d+[.)]\s*/,''))}${s?` · <b class=mts${s}>${STN[s]}</b>`:''}${fcTag(k)}</p>
${mtBadan(g)}</div>
<div class="card mtpa"><b>Seberapa paham topik ini?</b><div class=mtseg role=group aria-label="Status topik ini">${STN.map((x,j)=>`<button data-a=set data-k="${esc(k)}" data-v=${j} class="${j==s?'on':''}" aria-pressed=${j==s}>${['Belum','Masih belajar','Sudah paham'][j]}</button>`).join('')}</div></div>
${ts?`<button class=mttaut data-a=libfind data-k="${esc(k)}">${mtIk(MTI.buku)}<span>Cari pola ini di Pustaka</span>${mtIk(MTI.kanan)}</button>`:''}
<div class=mtlain>${gTax(k)}<div class=mtalat><span>Alat</span>${aiBtn(k,'Kelas AI')}${edBtn('g',k)}</div></div>
<div class=mtbar>${pt(A,'gprev','Sebelumnya')}<button class=mtp data-a=glist aria-label="Daftar topik">${mtIk(MTI.pola)}</button>${pt(B,'gnext','Berikutnya')}</div></div>`}
/* ---------- badan satu topik: urutan untuk BELAJAR ----------
   kegunaan -> rumus -> sudut pandang Indonesia -> contoh -> yang perlu diingat -> latihan -> seberapa paham -> sisanya dilipat.
   Catatan sumber level («Level: …», «Sumber: …») bukan bahan belajar: dipindah ke lipatan. */
const MTSUM=/^(Alasan level|Level|Sumber|Referensi|Acuan)\b\s*[:：]|^Tidak ada di (dua )?daftar/;
function mtContoh(g){const L=g[1];return(g[7]||[]).map((e,i)=>{const a=e.split('\n'),q=ghlOf(g,i),z=a[a.length-1],rm=['zh','fr','ko','ru','ar'].includes(L)&&a.length>=3?a[1]:'',ar=rm?a.slice(2).join('\n'):a.slice(1).join('\n');
  return mtKal(q&&ghlT(a[0],q[1],L)||esc(a[0]),a[0],L,rm,ar?(q&&(rm||a.length==2)&&ghlT(z,q[0],'id')||esc(ar)):'')}).join('')}
/* satu kalimat: bahasa asing, cara baca, arti, suara */
const mtKal=(h,t,L,rm,ar)=>`<div class=mtku><div class=mtkt><div class=eo lang=${L} dir=auto>${h}</div>${rm?`<div class="r rom">${esc(rm)}</div>`:''}${ar?`<div class=idn>${ar}</div>`:''}</div>${spk(t,L)}</div>`;
let mtUji=0,mtLt={k:'',n:5};
function mtLatih(k){if(!gsbFull(k))return gmExBlock(k);const L=libOfKey(k),R=gmExamples(k,Math.max(30,GSB[k].length)).rows;if(!R.length)return'';if(mtLt.k!=k)mtLt={k,n:5};
 return`<section class="mtlt${mtUji?' uji':''}"><div class=mtsb><h2>Latihan kalimat</h2><div class=mtseg role=group aria-label="Cara latihan"><button data-mt=uji data-v=0 class="${mtUji?'':'on'}" aria-pressed=${!mtUji}>Baca</button><button data-mt=uji data-v=1 class="${mtUji?'on':''}" aria-pressed=${!!mtUji}>Uji diri</button></div></div>${mtUji?'<p class=mtn>Isi bagian kosong dalam hati, lalu ketuk kalimatnya.</p>':''}<div class=mtks>${R.slice(0,mtLt.n).map(x=>{const sf=gmTagSf(x.tg,k),ih=gmTagId(x.tg,k);return mtKal((sf.length&&gmHLS(x.f,sf,L))||libHL(x.f,k,L,true),x.f,L,x.r||'',x.i?(ih.length&&gmHLS(x.i,ih,'id'))||esc(x.i):'')}).join('')}</div>${R.length>mtLt.n?`<button class=mtlebih data-mt=kal>Tampilkan ${R.length-mtLt.n} kalimat lagi</button>`:''}</section>`}
function mtBadan(g){const k=g[0],kv=g[10]||[],cat=(g[8]||[]).filter(x=>!MTSUM.test(x)),sum=(g[8]||[]).filter(x=>MTSUM.test(x)),khu=g[9]||[],pov=typeof GPOV!='undefined'&&GPOV[k]||'',ex=mtContoh(g),pr=kv.filter(p=>p[0]!='Tahap belajar'),tb=kv.filter(p=>p[0]=='Tahap belajar');
 return(g[5]?`<div class=mtfu>${kluBaris(g[5])}</div>`:'')+(g[6]?`<div class=mtru><small>Rumus</small><div dir=auto>${esc(g[6])}</div></div>`:'')+
 (pr.length?`<dl class=gkv>${pr.map(p=>`<dt dir=auto>${esc(p[0])}</dt><dd dir=auto>${esc(p[1])}</dd>`).join('')}</dl>`:'')+
 (pov?`<div class=mtpov><b>Dari sudut pandang orang Indonesia</b><p>${kluBaris(pov)}</p></div>`:'')+
 (ex?`<h2>Contoh</h2><div class=mtks>${ex}</div>`:'')+
 (khu.length+cat.length?`<h2>Yang perlu diingat</h2><ul class=mtig>${khu.concat(cat).flatMap(kluPoin).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'')+
 (typeof pgGram=='function'?pgGram(k):'')+
 `<div id=mtlat>${mtLatih(k)}</div>`+(sum.length+tb.length?`<details class=mtsum><summary>Sumber level</summary>${tb.map(p=>`<p>${esc(p[0])}: ${esc(p[1])}</p>`).join('')}${sum.map(x=>`<p>${esc(x)}</p>`).join('')}</details>`:'')}
/* ---------- kosakata: satu baris dan isinya ---------- */
let mtTutupArti=0;
function mtKataBaris(c,L,es){const k=c[0],i=ik(k,L),s=st(i),bk=xo.has(k),e=es[0],rd=es.map(x=>x[1]).filter((x,n,a)=>x&&a.indexOf(x)==n).join(' / ');
 return`<div class="mtw${bk?' bk':''}"><div class=mtr><button class=mtb data-a=wtog data-k="${esc(k)}" aria-expanded=${bk}><b lang=${L} dir=auto>${es.map(x=>wd(x[0],c[1],'K',L,1)).join(' / ')}</b>${rd?`<span class=mtrd>${esc(rd)}</span>`:''}<small class=mtart>${esc(c[2])}</small></button>${spk(e[0],L)}<button class="mts mts${s}" data-a=cyc data-k="${esc(i)}" aria-label="Status: ${STN[s]}. Ketuk untuk mengganti">${STN[s]}</button></div>${bk?mtKataIsi(c,L,es):''}</div>`}
function mtKataIsi(c,L,es){const k=c[0],i=ik(k,L),s=st(i),gw=es.map(e=>String(e[0]).split(/\s*[\/(,]/)[0].trim()).find(w=>w&&mtCariNama(L,w));
 return`<div class=mtwi>${es.map(e=>{const x=vtSplitEx(e[2]);return`<p class=mtn>${es.length>1?`<b lang=${L}>${esc(e[0])}</b> `:''}${esc(PN[c[1]])}, ${esc(e[3]||'')}</p>${kluBelakang(e[4],L,e[0],kluSaudara(c,L,e[0]),c[2])}${x.f?`<div class=mtks>${mtKal(esc(x.f),x.f,L,e[5]||'',esc(x.i||''))}</div>`:''}${fmx(e,c[1],L,1)}${typeof pgKata=='function'?pgKata(c,L,e):''}`}).join('')}
<div class=mtseg role=group aria-label="Status kata ini">${STN.map((x,j)=>`<button data-a=set data-k="${esc(i)}" data-v=${j} class="${j==s?'on':''}" aria-pressed=${j==s}>${x}</button>`).join('')}</div>
<div class=mtalat>${gw?`<button class=mini data-mt=gkata data-v="${esc(gw)}" data-l=${L}>Grammar</button>`:''}${S.lib.some(t=>t.L==L)?`<button class=mini data-a=libfind data-k="${esc(i)}">Pustaka</button>`:''}<button class=mini data-a=wopen data-k="${esc(k)}">Kartu lengkap</button>${aiBtn(i)}</div></div>`}
function mtKosa(P,nama,lvs,res,t){const n=[0,0,0];res.forEach(x=>n[st(ik(x[0][0],P.lg))]++);const a=fs===''?res:res.filter(x=>st(ik(x[0][0],P.lg))==fs);
 return`<div class=mttop><button class=mtk data-dl=top aria-label="Ganti bahasa">${mtIk(MTI.kiri)}<b>${nama}</b></button><small>${n[2]} dari ${res.length} selesai</small></div>
<div class=mtcari>${mtIk(MTI.cari)}<input type=search value="${esc(q)}" data-i=q placeholder="Cari kata, arti, atau bacaan" aria-label="Cari kosakata" autocomplete=off enterkeyhint=search></div>
<div class="chips mtc" role=group aria-label=Level>${['all'].concat(lvs).map(v=>`<button class="chip${P.lv==v?' on':''}" data-dl=lv data-v="${esc(v)}" aria-pressed=${P.lv==v}>${v=='all'?'Semua':esc(v)}</button>`).join('')}</div>
<div class=mtseg role=group aria-label=Status>${[['','Semua',res.length],['0','Belum',n[0]],['1','Sedang',n[1]],['2','Selesai',n[2]]].map(([v,x,m])=>`<button data-dl=fs data-v="${v}" class="${String(fs)===v?'on':''}" aria-pressed=${String(fs)===v}>${x} <small>${m}</small></button>`).join('')}</div>
${a.length?`<button class=mttutup data-mt=arti aria-pressed=${!!mtTutupArti}>${mtTutupArti?'Tampilkan arti':'Sembunyikan arti untuk menguji diri'}</button><div class="mtl mtwl${mtTutupArti?' uji':''}">${a.slice(0,lim).map(x=>mtKataBaris(x[0],P.lg,x[1][P.lg])).join('')}</div>${a.length>lim?`<button data-a=more class=mtlebih>Tampilkan lebih banyak (${a.length-lim})</button>`:''}`:`<div class="card empty"><b>Tidak ada kata di sini</b>${t?`Tidak ada kata dengan «${esc(q)}» di pilihan ini.`:'Belum ada kata dengan status ini.'}<br><button data-a=lreset>Tampilkan semua</button></div>`}`}
/* ---------- pil kembali ke kartu ---------- */
const mtPil=()=>mtAsal&&['gr','list','lib'].includes(tab)?`<button class=mtpil data-mt=balik>${mtIk(MTI.kiri)}Kembali ke kartu</button>`:'';
function mtPindah(f){const k=typeof fcCur!='undefined'&&tab=='fc'&&fcCur;mtAsal=k?{k,y:scrollY}:0;f();if(mtAsal)scrollTo(0,0)}
function mtBalik(){if(!mtAsal)return false;const y=mtAsal.y;mtAsal=0;vrTab('fc');scrollTo(0,y);return true}
/* ---------- pola grammar di sekitar kata yang diketuk ----------
   Urutan: kartu grammar yang sedang dibuka (bila katanya memang bagian polanya), pengenal pola Pustaka, lalu nama pola yang semua katanya ada di kalimat. */
const mtIdx={};
function mtPolaIdx(L){if(mtIdx[L])return mtIdx[L];const cj=L=='ja'||L=='zh',M=mtIdx[L]=new Map();
 for(const g of D.G){if(g[1]!=L||g[2]=='A0')continue;const t=String(g[4]).split(/[:：]/)[0].replace(/\([^)]*\)|（[^）]*）/g,' ').replace(/#\d+/g,' ');
  if(!cj&&/\+/.test(t))continue;
  for(const a of t.split(/\s*[,，、\/;]\s*|\s+(?:vs\.?|dan|atau)\s+/)){let w;
   if(cj){w=(a.match(/[぀-ヿ㐀-鿿々ー]+/g)||[]);if(!w.length||w[0]=='って')continue;if(L=='ja')w=w.map(x=>x.length>3&&/[るうくすむぶぬつぐい]$/.test(x)?x.slice(0,-1):x)/* ことがある → ことがあります */}
   else{if(/(^|\s)-|-(\s|$)|\+/.test(a.trim()))continue;w=libTok(a,L);if(!w.length||w.length>6)continue}
   const o={g,w,j:/…|\.\.\./.test(a)};for(const x of new Set(cj?w.map(y=>y[0]):w)){const q=M.get(x);q?q.push(o):M.set(x,[o])}}}
 return M}
function mtPola(X,i,k){const L=X.L,q=X.S[i],O=[],ad=(key,p)=>{if(key&&GK[key]&&GK[key][2]!='A0'&&!O.some(o=>o.k==key))O.push({k:key,p})};if(!q)return O;
 const kunci=document.querySelector(`.kk[data-s="${KKB&&KKB.s}"][data-i="${i}"]`),di=kunci&&(kunci.closest('mark,.gzh')||kunci.querySelector('mark,.gzh'));
 /* sebelum jawaban dibuka, kartu ini sendiri tidak disebut: namanya sering sama dengan jawabannya */
 const buka=typeof fcRevd=='undefined'||fcRevd;if(k&&GK[k]&&di&&buka)ad(k,0);
 const cj=L=='ja'||L=='zh',lem=s=>{const o=new Set([...libTok(s.s,L)]);if(s.g)s.g.refs.slice(0,2).forEach(r=>{const t=libTok(String(r.w).split(/\s*[\/,(]/)[0],L);if(t.length==1)o.add(t[0])});return o};
 const V=vtO(),g0=V.vtG,gm=V.vtGM;try{/* indeks pengenal Jepang berat: hanya dipakai bila Pustaka sudah menyiapkannya; nama pola sudah cukup */V.vtG=L!='ja'||VTGX.ja?1:0;V.vtGM='ver';for(const s of vtGAnn(L,X.t,{sync:1}))if(s.parts.some(p=>q.a<p[1]&&p[0]<q.b))ad(s.k,1)}catch(e){}finally{V.vtG=g0;V.vtGM=gm}
 const M=mtPolaIdx(L);
 if(cj){const t=X.t;for(const c of new Set(t.slice(Math.max(0,q.a-6),q.b)))for(const{g,w}of M.get(c)||[]){let p=0,kena=0,ok=1;for(const x of w){const j=t.indexOf(x,p);if(j<0){ok=0;break}if(j<q.b&&q.a<j+x.length)kena=1;p=j+x.length}
   if(ok&&kena&&(w.join('').length>1||q.s==w[0]))ad(g[0],3-w.join('').length/10)}}
 else{const W=X.S.map(lem),me=W[i];for(const m of me)for(const{g,w,j:jauh}of M.get(m)||[]){let ok=0;/* kata-kata pola harus berdampingan, kecuali namanya memuat … ; kata yang diketuk harus termasuk */
   for(let n0=0;n0<W.length&&!ok;n0++){if(!W[n0].has(w[0]))continue;let p=n0,kena=n0==i,y=1;for(const x of w.slice(1)){let n=p+1;const mx=jauh?W.length:p+1;while(n<=mx&&!(W[n]&&W[n].has(x)))n++;if(n>mx||n>=W.length){y=0;break}p=n;kena=kena||n==i}ok=y&&kena}
   if(ok)ad(g[0],3-Math.min(w.length,5)/5)}}
 return O.filter(o=>buka||o.k!=k).sort((a,b)=>a.p-b.p).slice(0,5)}
function mtTautan(X,i,k){if(X.mt&&X.mt[i])return X.mt[i];const L=X.L,q=X.S[i],r=q.g&&q.g.refs.find(x=>String(x.k).slice(0,4)!='phv:');let g=[],c='';
 try{g=mtPola(X,i,k);if(!g.length){const w=[q.s,r&&String(r.w).split(/\s*[\/(,]/)[0]].filter(Boolean);c=w.find(x=>mtCariNama(L,x))||''}}catch(e){console.error('tautan',e)}
 const o={g,c,lib:-1,k:r?r.k:''};(X.mt||(X.mt={}))[i]=o;return o}
const mtCariNama=(L,w)=>{w=mtSed(w);return D.G.some(g=>g[1]==L&&g[2]!='A0'&&mtKata(mtSed(String(g[4]).split(/[:：]/)[0]),w)==2)};
/* jumlah teks Pustaka yang memuat kata: dihitung sesudah popup tampil, dicicil supaya HP lemah tidak tersendat */
function mtHitung(o,L,usai){if(!o.k||o.lib>=0)return;const T=S.lib.filter(t=>t.L==L);let n=0,j=0;(function jln(){const t0=performance.now();while(j<T.length&&performance.now()-t0<12)try{if(libCountKey(libDoc(T[j++]),o.k)>0)n++}catch(e){}
  if(j<T.length)setTimeout(jln,16);else{try{for(const x of S.sl)if(x.L==L&&slCnt(x,o.k)>0){o.kal=(o.kal|0)+1;if(o.kal>98)break}}catch(e){}o.lib=n;usai()}})()}
const mtLibTeks=o=>o.lib<0?'Pustaka':o.lib?`${o.lib} teks`:o.kal?`${o.kal} kalimat`:'Pustaka';
function mtTautHtml(o){const a=o.g[0],b=[];
 if(a)b.push(`<button data-kk=gram${o.g.length>1?'':` data-v="${esc(a.k)}"`}>${mtIk(MTI.pola)}<span><small>Grammar</small>${o.g.length>1?o.g.length+' pola terkait':esc(GK[a.k][4])}</span></button>`);
 else if(o.c)b.push(`<button data-kk=gcari data-v="${esc(o.c)}">${mtIk(MTI.pola)}<span><small>Grammar</small>Cari «${esc(o.c)}»</span></button>`);
 if(o.k)b.push(`<button data-kk=pustaka>${mtIk(MTI.buku)}<span><small>Pustaka</small><i id=kklib>${o.lib>0||o.kal?mtLibTeks(o):'Cari kata ini'}</i></span></button>`);
 return b.length?`<div class=kktaut>${b.join('')}</div>`:''}
const mtGramHtml=o=>`<div class=kko><small>Grammar di sekitar kata ini</small>${o.g.map(x=>`<button data-kk=gram data-v="${esc(x.k)}"><b>${esc(GK[x.k][4])}</b> <span class=kkgl>${esc(GK[x.k][2])}</span><small>${esc(String(GK[x.k][5]||'').slice(0,70))}</small></button>`).join('')}</div>`;
function mtAksi(a,v,X,i){const o=mtTautan(X,i);if(a=='gram'){if(!v){KKB.tab='gram';kkGambar();return}kkTutup();mtPindah(()=>{mtQ='';hiAksi('gopen',null,v)})}
 else if(a=='gcari'){kkTutup();mtPindah(()=>{vrTab('gr');gFresh=0;gLg=X.L;gLv=1;gFoc=0;S.gs=0;S.gf=gAll0(X.L);S.o.gpri='';S.o.gfn='';mtSt='';mtQ=v;mtLim=40;save();render()})}
 else if(a=='pustaka'){kkTutup();mtPindah(()=>{hiAksi('libfind',null,o.k);if(!S.lib.some(t=>t.L==X.L)||o.lib==0&&o.kal){if(o.kal){S.o.libSec='s';render()}}})}}
if(typeof document!='undefined'&&document.addEventListener){
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-mt]');if(!b)return;const a=b.dataset.mt,v=b.dataset.v;
 if(a=='balik'){mtBalik();return}
 if(a=='uji'||a=='kal'){if(a=='uji')mtUji=+v;else mtLt.n=99;const e=document.getElementById('mtlat');if(e&&S.gs)e.innerHTML=mtLatih(S.gs);return}
 if(a=='gxl'){gxB=v;document.querySelectorAll('.gxlist>.gxsek').forEach(s=>s.hidden=s.dataset.l!=v);document.querySelectorAll('[data-mt=gxl]').forEach(c=>{const on=c.dataset.v==v;c.classList.toggle('on',on);c.setAttribute('aria-pressed',on)});return}
 if(a=='arti'){mtTutupArti=mtTutupArti?0:1;render();return}
 if(a=='gkata'){vrTab('gr');gFresh=0;gLg=b.dataset.l;gLv=1;gFoc=0;S.gs=0;S.gf=gAll0(gLg);S.o.gpri='';S.o.gfn='';mtSt='';mtQ=v;mtLim=40;save();render();scrollTo(0,0);return}
 const y=scrollY;if(a=='grup'){const bk=b.getAttribute('aria-expanded')=='true';mtBuka.set(v,bk?0:1)}else if(a=='st')mtSt=v;else if(a=='lebih')mtLim+=40;else if(a=='hapus'){mtQ='';mtLim=40}
 if(a=='st'||a=='hapus'){render();scrollTo(0,y)}else{const l=document.getElementById('mtl0');if(l)l.innerHTML=mtHasil();if(a=='grup'){const f=[...document.querySelectorAll('.mtgh')].find(x=>x.dataset.v==v);if(f)f.focus({preventScroll:true})}}});
/* uji diri: ketuk kalimat untuk membuka atau menutup bagian kosong */
document.addEventListener('click',e=>{const r=e.target.closest&&e.target.closest('.mtlt.uji .mtku');if(r&&!e.target.closest('button'))r.classList.toggle('bk')});
/* kembali dari satu topik ke daftar: posisi gulir semula; sebelum tindakan app.js dijalankan */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
 if(a=='gopen'&&tab=='gr'&&!gFoc)mtY=scrollY;
 else if(a=='glist')setTimeout(()=>{scrollTo(0,mtY);const r=document.querySelector('.mtr.ini');if(r){const q=r.getBoundingClientRect();if(q.top<60||q.bottom>innerHeight-90)r.scrollIntoView({block:'center'})}},0);
 else if(a=='cyc'&&b.classList.contains('mts')){const k=b.dataset.k,s0=S.p[k]|0;/* status mudah tertekan saat menggulir: beri tahu dan bisa diurungkan */
  setTimeout(()=>vtNote('Ditandai: '+STN[S.p[k]|0],()=>{if(s0)S.p[k]=s0;else delete S.p[k];fcFS(k);save();const y=scrollY;render();scrollTo(0,y)}),0)}
 else if(a=='glg'||a=='gback'){mtQ='';mtSt='';mtY=0;mtLim=40}
 else if(a=='tab'&&!['gr','list','lib'].includes(b.dataset.v))mtAsal=0},true);
let mtT=0;document.addEventListener('input',e=>{if(e.target.id!='mtq')return;mtQ=e.target.value;mtLim=40;clearTimeout(mtT);mtT=setTimeout(()=>{const l=document.getElementById('mtl0'),t=document.getElementById('mtatur');if(l)l.innerHTML=mtHasil();if(t)t.hidden=!!mtQ.trim()},130)})}
