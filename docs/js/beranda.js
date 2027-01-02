/* Vortaro — «Rencana hari ini», kilas balik, dan halaman masuk Grammar/Daftar untuk bahasa yang sedang dipelajari.
   Hanya MEMBACA progres (S.srs, S.p, S.lg, S.lgl, S.gxd). Satu-satunya yang ditulis: S.o.hiG={d:hari,g:1} (grammar sudah dibuka hari ini).
   Jadwal hafalan tidak pernah disentuh dari sini. Dimuat sebelum app.js; fungsi app.js dipakai saat dipanggil. */
const hiTd=()=>fcDay(Date.now());
const hiSafe=(f,d)=>{try{return f()}catch(e){console.error(e);return d}};
/* bahasa yang dikerjakan: filter aktif; bila «semua», bahasa yang dipelajari 14 hari terakhir */
function hiLgs(){const a=aktifLg();if(a.length)return a;const n={},td=hiTd(),X=S.lgl||{};for(const d in X)if(+d>td-14)for(const l in X[d])n[l]=(n[l]|0)+(X[d][l][0]|0);return Object.keys(n).sort((x,y)=>n[y]-n[x])}
const hiLv=(l,G)=>{const all=((G?D.GL:D.L).find(x=>x[0]==l)||[])[G?3:4]||[],f=(G&&(S.o.gff||[]).length?S.o.gff:[]).concat(S.o.ff||[]).filter(x=>x.startsWith(l+':')).map(x=>x.slice(l.length+1)),v=all.filter(x=>f.includes(x));return v.length?v:all.slice(0,G?2:1)};
const hiNm=l=>LN[l]||l;
function hiTopik(l){const lv=hiLv(l,1);let T=D.G.filter(g=>g[1]==l&&lv.includes(g[2]));if(!T.length){const v=(D.G.find(g=>g[1]==l)||[])[2];T=D.G.filter(g=>g[1]==l&&g[2]==v)}const n=T.filter(g=>st(g[0])==2).length,sd=T.filter(g=>st(g[0])==1).length;return{T,n,sd,lv:[...new Set(T.map(g=>g[2]))],nx:T.find(g=>st(g[0])==0)||T.find(g=>st(g[0])==1)||null}}
function hiGame(){const ls=hiLgs(),g=S.gxd&&S.gxd.d==hiTd()?S.gxd.g:{};let n=0;for(const i in g)n+=g[i].a|0;const O=gxOrdered();let m=null;for(const l of ls)if(m=O.find(z=>z.lg==l))break;m=m||O[0];return{n,m}}
function hiTandai(){const h=S.o.hiG,d=hiTd();if(h&&h.d==d&&h.g)return;S.o.hiG={d,g:1};save()}
function hiLangkah(){const q=fcQ(),nn=Math.min(q.Nw.length,q.nL),rr=Math.min(q.R.length,q.rL),sisa=q.L.length+nn+rr+(q.ah||[]).length,td=hiTd(),dj=(S.lg[td]||[0])[0]|0,L=[];
 L.push({ic:'🃏',t:'Kartu hari ini',s:sisa?sisa+' kartu lagi':dj?'Selesai, '+dj+' jawaban':'Tidak ada yang menunggu',ok:!sisa,a:'kartu'});
 const g=hiGame();if(g.m)L.push({ic:'🎮',t:g.m.t,s:g.n>=10?g.n+' soal hari ini':g.n?g.n+' dari 10 soal':'10 soal singkat',ok:g.n>=10,a:'game',v:g.m.id});
 const l=hiLgs()[0],T=l&&hiTopik(l),h=S.o.hiG;if(T&&T.nx)L.push({ic:'📖',t:T.nx[4],s:'1 topik grammar '+hiNm(l),ok:!!(h&&h.d==td&&h.g),a:'topik',v:T.nx[0]});
 const b=(S.lib||[]).find(x=>!x.r&&!x.h&&(!l||hiLgs().includes(x.L)));if(b)L.push({ic:'🎧',t:b.t,s:'Baca atau dengar di Pustaka',ok:false,a:'pustaka'});
 return L}
function hiMinggu(){const td=hiTd(),H=['Min','Sen','Sel','Rab','Kam','Jum','Sab'],w=new Date(Date.now()-144e5).getDay();let h='';for(let i=6;i>=0;i--){const n=(S.lg[td-i]||[0])[0]|0;h+=`<span class="${n?'on':''}${i?'':' kini'}" title="${n} jawaban"><i>${n?'✓':''}</i><small>${H[(w-i+7)%7]}</small></span>`}return`<div class=hiw role=img aria-label="Tujuh hari terakhir">${h}</div>`}
/* kata yang dijawab hari ini; yang masih sulit lebih dulu */
function hiKata(){const X=(S.lgl||{})[hiTd()]||{},a=[];for(const l in X)for(const k of X[l][1]||[]){if(GK[k])continue;const c=K[base(k)],es=c&&c[3][lang(k)];if(!es)continue;const e=es[ent(k)]||es[0],s=S.srs[k];a.push({k,l:lang(k),w:e[0],r:e[1]||'',m:c[2],x:e[2]||'',sulit:!!(s&&(s.t!=2||s.i<=1))})}return a.sort((x,y)=>y.sulit-x.sulit)}
function hiRencana(){const L=hiLangkah(),ok=L.filter(x=>x.ok).length,kn=L.findIndex(x=>!x.ok),W=hiKata();
 return`<div class="card hic"><div class=hih><b>Rencana hari ini</b><span>${ok} dari ${L.length}</span></div><div class=hib role=progressbar aria-label="Rencana hari ini" aria-valuemin=0 aria-valuemax=${L.length} aria-valuenow=${ok}><i style="width:${ok/L.length*100}%"></i></div>${hiMinggu()}`+
 L.map((x,i)=>`<button class="hil${x.ok?' ok':i==kn?' kini':''}" data-hi=${x.a} data-v="${esc(x.v||'')}"><span class=hii aria-hidden=true>${x.ok?'✓':ikon(x.ic)}</span><span class=hit><b>${esc(x.t)}</b><small>${esc(x.s)}</small></span><span class=hip aria-hidden=true>${x.ok?'':'›'}</span></button>`).join('')+
 (ok==L.length?'<p class=hiu>🏆 Semua langkah hari ini tuntas.</p>':'')+`</div>`+
 (W.length?`<div class="card hic"><div class=hih><b>Kata hari ini</b><span>${W.length}</span></div><div class=hik>${W.slice(0,12).map(x=>`<button data-hi=ucap data-l=${x.l} data-v="${esc(x.w)}"${x.sulit?' class=sulit':''}><b lang=${x.l} dir=auto>${esc(x.w)}</b><small>${esc(x.m)}</small></button>`).join('')}</div>${W.length>12?`<small class=gsub>dan ${W.length-12} kata lain</small>`:''}<button class=pri data-hi=kilas>↻ Kilas balik ${Math.min(W.length,20)} kata</button><small class=gsub>Mengulang santai. Jadwal kartu tidak berubah.</small></div>`:'')}
/* ---------- lembar ---------- */
let hiEl=null,hiQ=null,hiFok=null;
function hiBuka(kilas){hiTutup();hiFok=document.activeElement;hiEl=document.createElement('div');hiEl.className='hrm';hiEl.innerHTML='<div class="hrs his" role=dialog aria-modal=true aria-label="Rencana hari ini" tabindex=-1></div>';document.body.appendChild(hiEl);document.body.style.overflow='hidden';hiQ=null;if(kilas)hiMulai();else hiGambar();hiEl.firstChild.focus()}
function hiTutup(){if(!hiEl)return;hiEl.remove();hiEl=null;hiQ=null;document.body.style.overflow='';try{hiFok&&hiFok.isConnected&&hiFok.focus({preventScroll:true})}catch(e){}}
function hiMundur(){if(!hiEl)return false;if(hiQ&&hiQ.dari){hiQ=null;hiGambar()}else hiTutup();return true}
function hiMulai(){const W=hiKata().slice(0,20);if(!W.length)return;hiQ={W,i:0,b:0,dari:!!(hiEl&&hiEl.dataset.r)};hiGambar();hiUcap()}
const hiUcap=()=>{const x=hiQ&&hiQ.W[hiQ.i];if(x&&S.o.tts!==0&&canSay())setTimeout(()=>say(x.w,x.l),150)};
function hiGambar(){if(!hiEl)return;const kep=t=>`<div class=hrh><span></span><b>${t}</b><button class=mini data-hi=tutup aria-label=Tutup>✕</button></div>`;let h;
 if(!hiQ){hiEl.dataset.r=1;h=kep('Hari ini')+hiSafe(hiRencana,'')}
 else if(hiQ.i>=hiQ.W.length)h=kep('Kilas balik')+`<div class=hrz><span class=hrc>🎉</span><p>${hiQ.W.length} kata sudah kamu ulang.</p></div><button class=pri data-hi=kilas>Ulangi lagi</button><button data-hi=tutup>Selesai</button>`;
 else{const x=hiQ.W[hiQ.i];h=kep(`${hiQ.i+1} dari ${hiQ.W.length}`)+`<div class=hib><i style="width:${hiQ.i/hiQ.W.length*100}%"></i></div><button class=hiz data-hi=${hiQ.b?'ucap':'lihat'} data-l=${x.l} data-v="${esc(x.w)}"><b lang=${x.l} dir=auto>${esc(x.w)}</b>${hiQ.b?`${x.r?`<em>${esc(x.r)}</em>`:''}<span>${esc(x.m)}</span>${x.x?`<small lang=${x.l} dir=auto>${esc(x.x)}</small>`:''}`:'<small>Ingat artinya, lalu ketuk.</small>'}</button>`+(hiQ.b?'<button class=pri data-hi=lagi>Lanjut</button>':'<button class=pri data-hi=lihat>Lihat arti</button>')+`<button data-hi=ucap data-l=${x.l} data-v="${esc(x.w)}">🔊 Dengar lagi</button>`}
 hiEl.firstChild.innerHTML=h;hiEl.firstChild.scrollTop=0}
function hiPergi(t){hiTutup();tab=t;lim=50}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-hi]');if(!b){if(hiEl&&e.target===hiEl)hiTutup();return}const a=b.dataset.hi,v=b.dataset.v;
 if(a=='buka')hiBuka();else if(a=='tutup')hiTutup();
 else if(a=='kilas'){if(hiEl)hiMulai();else hiBuka(1)}
 else if(a=='lihat'){hiQ.b=1;hiGambar()}else if(a=='lagi'){hiQ.i++;hiQ.b=0;hiGambar();hiUcap()}
 else if(a=='ucap'){if(canSay())say(v,b.dataset.l);else toast('Suara tidak tersedia di perangkat ini')}
 else if(a=='kartu'){hiPergi('fc');render();scrollTo(0,0)}
 else if(a=='game'){hiPergi('gm');gxAct('ggxopen',v);save();render();scrollTo(0,0)}
 else if(a=='pustaka'){hiPergi('lib');render();scrollTo(0,0)}
 else if(a=='topik'){hiTutup();hiTopikBuka(v)}
 else if(a=='semua'){hiTutup();const T=hiTopik(v);gFresh=0;tab='gr';gLg=v;gLv=1;gFoc=0;S.gf=T.lv.map(x=>v+':'+x);S.gs=0;S.o.gpri='';S.o.gfn='';lim=50;save();render();scrollTo(0,0)}});
document.addEventListener('keydown',e=>{if(hiEl&&e.key=='Escape'){e.stopPropagation();hiMundur()}else if((e.key=='Enter'||e.key==' ')&&e.target.matches&&e.target.matches('.hero[data-hi]')){e.preventDefault();hiBuka()}},true);
function hiTopikBuka(k){const g=GK[k];if(!g)return;gFresh=0;S.gs=k;tab='gr';gFoc=1;gLg=g[1];gLv=1;const T=hiTopik(g[1]);S.gf=T.lv.includes(g[2])?T.lv.map(x=>g[1]+':'+x):[g[1]+':'+g[2]];S.o.gpri='';S.o.gfn='';save();render();scrollTo(0,0)}
/* ---------- halaman masuk Grammar dan Daftar ---------- */
const hiCin=(p,c)=>`<span class=hir style="--p:${p};--lc:${c}" aria-hidden=true><b>${p}%</b></span>`,hiCol=l=>(D.L.find(x=>x[0]==l)||[])[2]||'var(--a)';
function hiMasukG(){const ls=aktifLg().filter(l=>D.G.some(g=>g[1]==l)).slice(0,4);if(!ls.length)return'';
 return ls.map(l=>{const T=hiTopik(l),n=T.T.length,p=n?Math.round((T.n+T.sd*.5)/n*100):0;return`<div class="card him${ls.length>1?' byk':''}" style="--lc:${hiCol(l)}"><div class=hiq>${hiCin(p,hiCol(l))}<span><b>${esc(hiNm(l))}</b><small>${esc(T.lv.join(', '))} · ${T.n} selesai, ${T.sd} sedang, dari ${n} topik</small></span></div>${T.nx?`<button class=pri data-hi=topik data-v="${esc(T.nx[0])}"><small>${T.n+T.sd?'Lanjutkan':'Mulai dari sini'}</small>${esc(T.nx[4])}</button>`:'<p class=gsub>Semua topik di level ini selesai 🎉</p>'}<button data-hi=semua data-v=${l}>${ls.length>1?'Semua':'Semua topik '+esc(T.lv.join(', '))}</button>${hrTombol(l)}</div>`}).join('')}
function hiMasukD(){const ls=aktifLg().slice(0,4);if(!ls.length)return'';
 return ls.map(l=>{const lv=hiLv(l);let n=0,kn=0,mt=0;for(const c of D.C){const es=c[3][l];if(!es||!es.some(e=>lv.includes(e[3])))continue;n++;const s=S.srs[ik(c[0],l)];if(s&&s.t){kn++;if(s.t==2&&s.i>=21)mt++}}const p=n?Math.round(kn/n*100):0;
  return`<div class="card him${ls.length>1?' byk':''}" style="--lc:${hiCol(l)}"><div class=hiq>${hiCin(p,hiCol(l))}<span><b>${esc(hiNm(l))}</b><small>${esc(lv.join(', '))} · ${kn} dari ${n} kata sudah dikenalkan${mt?', '+mt+' matang':''}</small></span></div><button class=pri data-dl=go data-v="${l}|${lv.length==1?esc(lv[0]):'all'}">Buka daftar ${esc(lv.length==1?lv[0]:'kata')}</button><button data-dl=lg data-v=${l}>${ls.length>1?'Level':'Level lain'}</button></div>`}).join('')}
/* petunjuk tombol nilai: hanya untuk 8 jawaban pertama seumur pemakaian */
/* tiga kartu pertama: apa yang harus dilakukan sebelum menekan tombol */
const hiPandu0=()=>{let n=0;for(const d in S.lg)n+=S.lg[d][0]|0;return n<3?'<p class=hiv>Coba ingat dulu jawabannya. Belum tahu? Tidak apa-apa, tekan <b>Tampilkan jawaban</b>.</p>':''};
const hiPandu=()=>{let n=0;for(const d in S.lg)n+=S.lg[d][0]|0;return n<8?'<p class=hiv>Lupa → <b>Lagi</b> · ragu → <b>Sulit</b> · ingat → <b>Baik</b> · langsung ingat → <b>Mudah</b></p>':''};

/* ===== Navigasi 5 menu. Kode layar (tab) tetap: hm fc gm gr list lib stats set; menu hanya mengelompokkannya ===== */
const MNU=[['hm','Beranda',['hm']],['fc','Kartu',['fc']],['gm','Games',['gm']],['mt','Materi',['gr','list','lib']],['sy','Saya',['stats','set']]];
const mnuDari=t=>MNU.find(m=>m[2].includes(t))||MNU[0],mnuAkhir={};
/* layar yang dibuka bila menu ditekan: yang terakhir dipakai di menu itu */
const tabSah=t=>MNU.some(m=>m[2].includes(t));
const mnuKe=m=>m[2].includes(tab)?tab:m[2].includes(mnuAkhir[m[0]])?mnuAkhir[m[0]]:m[2][0];
const SNV={gr:'Grammar',list:'Kosakata',lib:'Pustaka',stats:'Statistik',set:'Pengaturan'};
function mnuSub(){const m=mnuDari(tab);if(m[2].includes(tab))mnuAkhir[m[0]]=tab;return m[2].length<2?'':`<div class=snav role=tablist aria-label="${m[1]}">${m[2].map(t=>`<button role=tab data-a=tab data-v=${t} aria-selected=${t==tab}${t==tab?' class=on':''}>${SNV[t]}</button>`).join('')}</div>${typeof mtPil=='function'?mtPil():''}`}
/* dipakai alat uji dan tombol lain: pindah layar dengan kodenya */
function vrTab(t){hiAksi('tab',t)}
function hiAksi(a,x,k){const b=document.createElement('button');b.dataset.a=a;if(x!=null)b.dataset.v=x;if(k!=null)b.dataset.k=k;b.style.display='none';document.body.appendChild(b);b.click();b.remove()}
/* buka layar, lalu tekan tombol (sel) atau bentangkan lipatan berjudul (jdl) di dalamnya */
function hiKe(t,sel,jdl){hiTutup();if(tab!=t)vrTab(t);let n=0;(function cari(){const V=document.getElementById('v');if(sel){const e=document.querySelector(sel);if(e){e.click();return}}
  else if(jdl){const s=[...V.querySelectorAll('summary')].find(e=>e.textContent.includes(jdl));if(s){let p=s.parentElement;while(p&&p!==V){if(p.tagName=='DETAILS')p.open=true;p=p.parentElement}if(!s.parentElement.open)s.click();const gs=()=>{if(s.isConnected){s.scrollIntoView({block:'start'});scrollBy(0,-60)}};gs();setTimeout(gs,350);return}}else return;
  if(++n<12)setTimeout(cari,80)})()}

/* ---------- Beranda ---------- */
const HIF=[['🎓','Kelas AI','Buat bacaan dan latihan dengan AI',()=>hiKe('lib','[data-a=libai]')],['🎯','Adaptasi','Ubah teks sulit jadi selevelmu',()=>hiKe('lib','[data-ad=open]')],['🧬','Kata baru','Tambah kosakata sendiri',()=>hiKe('lib','[data-xc=open]')],['🔎','Cari','Kata, arti, atau menu',()=>vrCP()],
 ['🪨','Kartu bandel','Yang terus terlupa',()=>{hiKe('stats');stx.act('sxtab','anal:leech');goSec='';render();hiSafe(()=>{const e=[...document.querySelectorAll('#v b,#v summary')].find(x=>/Kartu bandel/.test(x.textContent));e&&e.scrollIntoView({block:'center'})})}],['🔒','Lock-in','Waktu fokus',()=>hiKe('set',0,'Lock-in')],['🔔','Pengingat','Notifikasi belajar',()=>hiKe('set',0,'Pengingat')],['💾','Cadangan',()=>cdStatus().t,()=>hiKe('set',0,'Cadangan')]];
function hiSapa(){const j=new Date().getHours(),n=String(S.o.u_nm||'').trim();return(j<4?'Selamat malam':j<11?'Selamat pagi':j<15?'Selamat siang':j<18?'Selamat sore':'Selamat malam')+(n?', '+n:'')}
function hiBhs(){const ls=hiLgs().slice(0,6);if(!ls.length)return`<div class=card><b>Pilih bahasa</b><p class=gsub>Semua bahasa sedang aktif. Pilih satu atau beberapa supaya kartunya lebih terarah.</p><button data-hi=bahasa>Pilih bahasa dan level</button></div>`;
 return`<div class="card hibh"><div class=hih><b>Bahasaku</b><span class=hibb>${typeof bpBisa=='function'&&bpBisa()?'<button class=mini data-bp=buka>Porsi</button>':''}<button class=mini data-hi=bahasa>Ubah</button></span></div>${ls.map(l=>{const lv=hiLv(l);let n=0,kn=0;for(const c of D.C){const es=c[3][l];if(!es||!es.some(e=>lv.includes(e[3])))continue;n++;const s=S.srs[ik(c[0],l)];if(s&&s.t)kn++}const p=n?Math.round(kn/n*100):0;
  return`<div class=hibr style="--lc:${hiCol(l)}">${hiCin(p,hiCol(l))}<div><b>${esc(hiNm(l))}</b><small>${esc(lv.join(', '))} · ${kn}/${n} kata</small><span class=hibt><button data-dl=go data-ke=list data-v="${l}|${lv.length==1?esc(lv[0]):'all'}">Kata</button><button data-hi=semua data-v=${l}>Grammar</button><button data-hi=main data-v=${l}>Games</button></span></div></div>`}).join('')}</div>`}
function hiUtama(){const q=fcQ(),nn=Math.min(q.Nw.length,q.nL),rr=Math.min(q.R.length,q.rL),sisa=q.L.length+nn+rr+(q.ah||[]).length,dj=(S.lg[hiTd()]||[0])[0]|0,sk=fcStreak(),L=hiLangkah(),nx=L.find(x=>!x.ok),ls=hiLgs();
 const jd=sisa?`${sisa} kartu menunggu`:nx?'Kartu hari ini tuntas 🎉':'Semua tuntas 🎉',kt=sisa?`Sekitar ${Math.max(1,Math.ceil(sisa*25/60))} menit${ls.length?' · '+esc(ls.slice(0,3).map(hiNm).join(', ')):''}`:nx?'Lanjut ke langkah berikutnya.':'Sampai besok, atau lanjut santai.';
 return`<div class=hiu1><div class=hiu2><span>${ikon('🔥')}${sk.run?sk.run+' hari beruntun':Object.keys(S.lg).length?'Selamat datang kembali':'Hari pertama'}</span><span>${ikon('✅')}${dj} dijawab hari ini</span></div><b>${jd}</b><small>${kt}</small>${sisa?`<button data-hi=kartu>${dj?'Lanjutkan belajar':'Mulai belajar'}</button>${sisa>5?`<button class=hisg data-ses=mulai data-v=${sisa>50?10:5}>${sisa>50?'Tidak perlu sekaligus: 10 kartu dulu':'Sebentar saja: 5 kartu'}</button>`:''}`:nx?`<button data-hi=${nx.a} data-v="${esc(nx.v||'')}">${esc(nx.t)}</button>`:`<button data-hi=kartu>Tambah kartu</button>`}</div>`}
/* sekali saja, untuk yang sudah terbiasa dengan 7 tab lama */
function hiPindah(){if(S.o.nav5||!Object.keys(S.srs).length)return'';return`<div class="card hinv"><b>Menu sekarang lebih ringkas</b><p class=gsub><b>Grammar, Daftar, Pustaka</b> ada di <b>Materi</b>. <b>Statistik dan Atur</b> ada di <b>Saya</b>. Semua fitur dan progresmu tetap ada.</p><button data-hi=paham>Mengerti</button></div>`}
function beranda(){return`<div class=hihd><b class=hisp>${esc(hiSapa())}</b><button class=hibt1 data-bt=buka>Bantuan</button><button class=hics data-hi=cari aria-label="Pencarian cepat"><svg viewBox="0 0 24 24" aria-hidden=true><circle cx=11 cy=11 r=6.5 /><path d="M16 16l4.5 4.5"/></svg></button></div>`+hiSafe(hiPindah,'')+hiSafe(hiUtama,'')+hiSafe(hiRencana,'')+hiSafe(LV.strip,'')+expBanner()+hiSafe(hrSaran,'')+hiSafe(hiBhs,'')+
 `<div class=card><div class=hih><b>Alat</b></div><div class=hial>${HIF.slice(0,hiAlat?HIF.length:4).map((x,i)=>`<button data-hi=alat data-v=${i}><span aria-hidden=true>${ikon(x[0])}</span><b>${x[1]}</b><small>${typeof x[2]=='function'?hiSafe(x[2],''):x[2]}</small></button>`).join('')}</div><button class=hials data-hi=alatsemua aria-expanded=${!!hiAlat}>${hiAlat?'Ringkas':'Alat lain: '+HIF.slice(4).map(x=>x[1].toLowerCase()).join(', ')}</button></div>`}
let hiAlat=0;
/* ---------- Kartu: pilihan deck dan filter dilipat ke satu baris ---------- */
let fcAtur=0;
function fcApa(){const o=S.o,dk={v:'Kosakata',g:'Grammar',all:'Kosakata + grammar',b:'Kosakata + grammar'}[o.deck]||'Kartu',f=(o.deck=='g'?o.gff:o.ff)||[],a=[...new Set(f.map(x=>x.split(':')[0]))],s=!f.length?'semua bahasa':a.length==1?hiNm(a[0])+' '+(f.length<3?f.map(x=>x.split(':')[1]).join(', '):f.length+' level'):a.slice(0,3).map(hiNm).join(', ')+(a.length>3?' +'+(a.length-3):'');
 return`<button class=fcapa data-hi=atur aria-expanded=${!!fcAtur}><span><b>${dk}</b> ${esc(s)}</span><em>${fcAtur?'Tutup':'Ubah'}</em></button>`+(fcAtur?fcDeckBar()+fcFilt():'')}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-hi]');if(!b)return;const a=b.dataset.hi,v=b.dataset.v;
 if(a=='cari')vrCP();else if(a=='paham'){S.o.nav5=1;save();render()}else if(a=='alat')hiSafe(HIF[+v][3]);
 else if(a=='alatsemua'){hiAlat=hiAlat?0:1;const y=scrollY;render();scrollTo(0,y)}
 else if(a=='bahasa')vrobBuka('ubah');
 else if(a=='atur'){fcAtur=fcAtur?0:1;render()}
 else if(a=='filter'){fcAtur=1;hiKe('fc');render();const d=document.querySelector('#v details[data-d=ff]');if(d)d.open=true;scrollTo(0,0)}
 else if(a=='main'){const m=gxOrdered().find(m=>m.lg==v);if(m){hiPergi('gm');gxAct('ggxopen',m.id);save();render();scrollTo(0,0)}}});
/* tombol «Kata» di Beranda: pindah ke Kosakata dulu, daftar.js lalu membuka levelnya */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-dl][data-ke]');/* 9.39.1: jendela arti kata juga punya data-ke (letak a/b); dulu ikut tertangkap dan merusak alamat layar */if(b&&tabSah(b.dataset.ke)&&tab!=b.dataset.ke){tab=b.dataset.ke;mnuAkhir.mt=tab}},true);
