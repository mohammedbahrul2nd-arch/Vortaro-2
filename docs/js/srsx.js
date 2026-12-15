/* Vortaro 7.124.0 — srsx.js: tombol jawaban 10 kondisi (dock 4 utama + hingga 4 dari 6 «Ingat, tapi…» yang bisa dilipat, legenda ?, pencatatan S.bx) (pengembangan SRS ala Anki/SM-2).
   Prinsip aman: tombol 1–4 (Lagi/Sulit/Baik/Mudah) tetap memakai fcCalc APA ADANYA; modul ini hanya menambah tombol 5–8
   dan field OPSIONAL pada S.srs[kunci]: w ('i'|'f' = arah yang harus diuji berikutnya: i = sisi depan Indonesia, f = sisi depan asing),
   pa (sisa uji produksi: ucapkan / eja / tulis), cf (sisa uji pembeda), ar (sisa uji artikel). Kartu lama tanpa field ini berperilaku persis seperti sebelumnya.
   5 Sulit di arah ini : arah yang SEDANG diuji (depan Indonesia atau asing — mengikuti sisi depan kartu saat ini) terasa sulit -> uji arah SAMA lagi BESOK, interval dipotong 40%, tetap ulas (bukan lupa). Bila arah itu produksi (depan Indonesia): diucapkan / dieja / ditulis 2× (pa=2).
   8 Sulit di arah lain: arah sebaliknya masih bisa tapi sulit -> uji arah SEBALIKNYA BESOK, interval dipotong 30%, tetap ulas (bukan relearn).
     (5 dan 8: bila arah yang diuji berikutnya adalah PRODUKSI (depan Indonesia), kartu minta diucapkan/dieja/ditulis dan diuji 2× (pa=2: 10 mnt/≤2 hari). Ini menggantikan tombol «Pasif» lama; field pa lama tetap dipakai.)
   7 Tertukar        : tercampur kata/pola mirip -> interval maks 7 hari, petunjuk konteks dipaksa tampil, 2 uji pembeda (≤4 hari pada uji pertama).
   9 Salah tone      : (kosakata Mandarin saja) arti & pinyin huruf benar, tone-nya salah -> interval maks 3 hari, 2 uji produksi (depan Indonesia, ucapkan/tulis pinyin LENGKAP dengan tone), uji pertama ≤2 hari. Field tn.
   10 Salah bentuk   : (verba Inggris/Jerman/Belanda saja) arti benar, bentuk tenses / konjugasinya salah -> interval maks 3 hari, 2 uji produksi (depan Indonesia, sebut bentuknya), uji pertama ≤2 hari. Field fm.
   Eskalasi (7.142.1): tombol yang sama ditekan lagi sebelum uji lulus -> uji 3× & uji pertama 1 hari; n.fx menghitung total penandaan (tiap 3× disarankan Mnemonik).
   6 Salah artikel   : (nomina Jerman/Belanda saja) arti benar, artikel salah -> interval maks 4 hari, 2 uji produksi (depan Indonesia, sebut artikel + kata), ≤3 hari pada uji pertama. */
const sxMode=()=>S.o.fbm!='c';
const sxDir=()=>fcFr=='id'?'i':'f';
function sxOk(r,k){if(r<5)return true;if(!sxMode())return false;if(r==7)return true;if(GK[k])return false;if(r==6){const b=K[base(k)],L=lang(k);return !!b&&b[1]=='N'&&(L=='de'||L=='nl')}
 if(r==9)return lang(k)=='zh';
 if(r==10){const b=K[base(k)],L=lang(k);return !!b&&b[1]=='V'&&(L=='en'||L=='de'||L=='nl')}
 return true}
function sxCap(n,td,m){if(n.t==2&&n.i>m){n.i=m;n.d=td+m}}
/* menjaga/menurunkan penanda setelah tombol 1–4 */
function sxKeep(c,n,r,td){
 if(!c||!(c.w||c.pa||c.cf||c.ar||c.tn||c.fm))return n;
 if(r==1){if(c.pa>0)n.pa=2;if(c.cf>0)n.cf=2;if(c.ar>0)n.ar=2;if(c.tn>0)n.tn=2;if(c.fm>0)n.fm=2;return n}
 if(r==2)return n;
 const dm=c.w&&((c.w=='i')==(fcFr=='id'));
 if(c.w&&dm){if(c.pa>0&&c.w=='i'){n.pa=c.pa-1;if(n.pa>0){n.w='i';sxCap(n,td,2)}else{delete n.pa;delete n.w}}else delete n.w}
 if(c.cf>0){n.cf=c.cf-1;if(n.cf>0)sxCap(n,td,4);else delete n.cf}
 if(c.ar>0){n.ar=c.ar-1;if(n.ar>0)sxCap(n,td,3);else delete n.ar}
 if(c.tn>0){n.tn=c.tn-1;if(n.tn>0)sxCap(n,td,3);else delete n.tn}
 if(c.fm>0){n.fm=c.fm-1;if(n.fm>0)sxCap(n,td,3);else delete n.fm}
 return n}
function fcCalcX(c,r,now,fz){
 const o=S.o,td=fcDay(now);
 if(r<5)return sxKeep(c,fcCalc(c,r,now,fz),r,td);
 const LS=fcSt(o.ls,[1,10]),RS=fcSt(o.rs,[10]),n=c&&c.t?{...c}:fresh();
 n.r=(n.r|0)+1;const iv=Math.max(1,n.i|0);
 /* 7.142.1: ditandai LAGI dengan tombol yang sama sementara ujinya belum lulus (rep) -> eskalasi: uji 3× (bukan 2×) dan uji pertama paling lama 1 hari; n.fx = berapa kali kartu ini pernah ditandai «Ingat, tapi…» */
 const rep=!!c&&(r==5||r==8?!!c.w:r==6?c.ar>0:r==9?c.tn>0:r==10?c.fm>0:c.cf>0),q=rep?3:2;n.fx=(n.fx|0)+1;
 if(r==5||r==8){n.w=r==5?sxDir():(sxDir()=='i'?'f':'i');if(n.w=='i')n.pa=q}else if(r==6)n.ar=q;else if(r==9)n.tn=q;else if(r==10)n.fm=q;else n.cf=q;
 if(n.t!=2){const lr=n.t==3;n.t=lr?3:1;if(lr){n.s=0;n.d=now+RS[0]*6e4}else{const s1=Math.min(1,LS.length-1);n.s=s1;n.d=now+LS[s1]*6e4}return n}
 const e=n.e|0||o.se;
 if(r==5){n.i=Math.max(1,Math.round(iv*.6));n.s=0;n.d=td+1;n.e=Math.max(130,e-5);return n}
 if(r==8){n.i=Math.max(1,Math.round(iv*.7));n.s=0;n.d=td+1;n.e=Math.max(130,e-3);return n}
 if(r==6){n.i=rep?1:Math.max(1,Math.min(4,Math.round(iv*.5)));n.s=0;n.d=td+n.i;n.e=Math.max(130,e-5);return n}
 if(r==7){n.i=rep?1:Math.max(1,Math.min(7,Math.round(iv*.5)));n.s=0;n.d=td+n.i;n.e=Math.max(130,e-10);return n}
 if(r==9||r==10){n.i=rep?1:Math.max(1,Math.min(2,Math.round(iv*.5)));n.s=0;n.d=td+n.i;n.e=Math.max(130,e-5);return n}
 n.i=Math.max(1,Math.round(iv*.5));n.t=3;n.s=0;n.d=now+RS[0]*6e4;n.e=Math.max(130,e-5);return n}
/* arah sisi depan yang dipaksa (kosong = ikuti pengaturan biasa) */
function sxFront(k){const c=S.srs[k],w=c&&(c.w||(c.ar>0||c.tn>0||c.fm>0?'i':''));if(!w||GK[k])return'';if(w=='i')return'id';
 const L=lang(k),v=K[base(k)]&&fcVisE(K[base(k)],k);return v&&v[L]?L:''}
/* ---------- 7.124: tampilan tombol & catatan kartu ---------- */
const sxD=o=>fcFr=='id'?(o?'asing → Indonesia':'Indonesia → asing'):(o?'Indonesia → asing':'asing → Indonesia');
const SXN={5:['➡','Sulit di arah ini'],8:['↩','Sulit di arah lain'],7:['🔀','Tertukar'],6:['🏷','Salah artikel'],9:['🎵','Salah tone'],10:['🔧','Salah bentuk']};
const sxFm=k=>{const L=lang(k);return L=='en'?'Sebut bentuk verbanya dulu: infinitive · past · past participle (mis. go · went · gone)':L=='de'?'Sebut konjugasinya dulu: ich · du · er/sie · Perfekt (mis. gehe · gehst · geht · ist gegangen)':'Sebut konjugasinya dulu: ik · hij · imperfectum · voltooid deelwoord (mis. ga · gaat · ging · gegaan)'};
let sxHelp=false;
const sxOpen=()=>S.o.fbo==null?(typeof innerHeight=='undefined'||innerHeight>=800):S.o.fbo!==0;
let sxLast='';
/* pastikan kartu tidak tertutup dock: gulir kartu ke atas layar saat kartu baru muncul / jawaban dibuka */
function sxFit(k,rev){const id=k+'|'+(rev?1:0);if(id==sxLast)return;sxLast=id;if(typeof document=='undefined')return;
 setTimeout(()=>{const c=document.querySelector('.fcard');if(!c)return;const d=document.querySelector('.dock'),r=c.getBoundingClientRect(),dt=d?d.getBoundingClientRect().top:innerHeight,top=(parseInt(getComputedStyle(document.documentElement).getPropertyValue('--navh'))||0)+10;
  if(r.top<top||r.bottom>dt-4||(r.top+Math.min(r.height,220))>dt)scrollBy({top:r.top-top,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})},80)}
function sxToggle(a){if(a=='fcsxt'){S.o.fbo=sxOpen()?0:1}else if(a=='fcsxq'){sxHelp=!sxHelp}}
function sxNote(k){const c=S.srs[k];if(!c||!sxMode())return'';const t=[],pr=fcFr=='id';
 const it=(r,x,n)=>t.push(`<div class="fsxi t${r}"><span class=ic>${SXN[r][0]}</span><span class=tx>${x}</span>${n>0?`<b>sisa ${n}×</b>`:''}</div>`);
 if(c.w&&((c.w=='i')==pr)){if(c.pa>0)it(5,'Ucapkan lantang, eja, atau tulis dulu — baru buka jawaban',c.pa);else it(8,'Arah ini ('+sxD(0)+') sebelumnya sulit — uji lagi',0)}
 if(c.ar>0&&pr)it(6,'Sebut artikel + kata bendanya (der/die/das · de/het) dulu',c.ar);
 if(c.tn>0&&pr)it(9,'Ucapkan / tulis pinyin lengkap dengan tone-nya dulu (mā · má · mǎ · mà)',c.tn);
 if(c.fm>0&&pr)it(10,sxFm(k),c.fm);
 if(c.cf>0)it(7,'Sering tertukar — perhatikan konteks &amp; bedanya',c.cf);
 return t.length?`<div class=fsxn>${t.join('')}</div>`:''}
const sxTag=c=>!c||c.z||!sxMode()?'':(c.w?(c.pa>0?' · 🗣 ucap':' · ↔ arah'):'')+(c.cf>0?' · 🔀 mirip':'')+(c.ar>0?' · 🏷 artikel':'')+(c.tn>0?' · 🎵 tone':'')+(c.fm>0?' · 🔧 bentuk':'');
const SXB=[[5,'Sulit di arah ini','➡',()=>'Arah ini ('+sxD(0)+') terasa sulit. Arah yang sama diuji lagi besok'+(fcFr=='id'?' — diucapkan / dieja / ditulis':'')+'.'],[8,'Sulit di arah lain','↩',()=>'Arah ini ('+sxD(0)+') lancar, tapi arah lain ('+sxD(1)+') sulit. Arah itu diuji besok'+(fcFr=='id'?'':' — diucapkan / dieja / ditulis')+'.'],[7,'Tertukar','🔀','Tercampur dengan kata/pola yang mirip. Diulang lebih cepat dengan petunjuk konteks.'],[6,'Salah artikel','🏷','Artinya benar, artikelnya salah (der/die/das, de/het). Diulang lebih cepat dengan menyebut artikel + kata.'],[9,'Salah tone','🎵','Arti dan pinyin hurufnya ingat, tapi tone-nya salah. Diulang lebih cepat dengan mengucapkan / menulis pinyin lengkap dengan tone.'],[10,'Salah bentuk','🔧',()=>'Artinya ingat, tapi bentuk '+(lang(fcCur)=='en'?'tenses (past / past participle)':'konjugasinya')+' salah. Diulang lebih cepat dengan menyebut bentuknya.']];
function sxBtns(c,k,g,now){
 const pv=n=>n.t==2?fcFmtD(n.i):fcFmt(n.d-now),kb=r=>`<kbd aria-hidden=true>${r==10?0:r}</kbd>`;
 let h='<div class=dock><div class=fcb>'+[1,2,3,4].map(r=>{const n=fcCalcX(c,r,now,false),nm=['Lagi','Sulit','Baik','Mudah'][r-1];return`<button class="fb fb${r}" data-a=fcans data-v=${r} aria-keyshortcuts=${r==10?0:r} aria-label="${nm}, ulang ${pv(n)}">${nm}<small>${pv(n)}</small>${kb(r)}</button>`}).join('')+'</div>';
 if(sxMode()){const xs=SXB.filter(x=>sxOk(x[0],k)).map(x=>[x[0],x[1],x[2],typeof x[3]=='function'?x[3]():x[3]]),op=sxOpen();
  if(xs.length){
   h+=`<div class=fsxh><button type=button class=fsxt data-a=fcsxt aria-expanded=${op}><span>Ingat, tapi…</span><em>${op?'Sembunyikan':xs.length+' pilihan'}</em><i aria-hidden=true>${op?'▾':'▸'}</i></button>${op?`<button type=button class="fsxq${sxHelp?' on':''}" data-a=fcsxq aria-pressed=${sxHelp} aria-label="Penjelasan tombol">?</button>`:''}</div>`;
   if(op){h+=`<div class="fcb fsx" style="--n:${xs.length}">`+xs.map(([r,t,i,d])=>{const n=fcCalcX(c,r,now,false);return`<button class="fb fb${r}" data-a=fcans data-v=${r} aria-keyshortcuts=${r==10?0:r} aria-label="${t}, ${d}">${kb(r)}<span class=fi>${i}</span><span class=fl>${t}</span><small>${pv(n)}</small></button>`}).join('')+'</div>';
    if(sxHelp)h+='<div class=fsxl>'+xs.map(([r,t,i,d])=>`<div class="t${r}"><b>${i} ${t}</b><span>${d}</span></div>`).join('')+'<button type=button class=fsxs data-a=fcsxst>📊 Lihat statistik hafalan</button></div>'}}}
 return h+'</div>'}
/* ---------- 7.124: pencatatan pemakaian tombol (S.bx = {hari:[c1..c8]}) untuk grafik Statistik ---------- */
function sxLog(r,td){if(!(r>=1&&r<=10))return;const X=S.bx||(S.bx={}),a=X[td]||(X[td]=[0,0,0,0,0,0,0,0,0,0]);a[r-1]=(a[r-1]|0)+1;for(const d in X)if(+d<td-400)delete X[d]}
function sxUnlog(r,td){const a=S.bx&&S.bx[td];if(!a||!(r>=1&&r<=10))return;if(a[r-1]>0)a[r-1]--;if(!a.some(v=>v>0))delete S.bx[td]}
function sxMsg(r,n,now){const m=sxMsg0(r,n,now);if(r<5)return m;const q=r==5||r==8?n.pa:r==6?n.ar:r==9?n.tn:r==10?n.fm:n.cf;
 return m+(q>=3?' · uji 3× (ditandai berulang)':'')+(n.fx>=3&&n.fx%3==0?' · 🪨 sudah '+n.fx+'× ditandai — coba Mnemonik':'')}
function sxMsg0(r,n,now){if(r<5)return'';const w=n.w=='i'?' (ucap/eja/tulis)':'';
 if(r==5)return'➡ Sulit di arah ini — diuji lagi besok'+w;
 if(r==8)return'↩ Sulit di arah lain — diuji besok'+w;
 if(r==7)return'🔀 Tertukar — diulang ≤'+Math.max(1,n.i|0)+' hari dengan petunjuk konteks';
 if(r==9)return'🎵 Salah tone — diulang ≤'+Math.max(1,n.i|0)+' hari, ucapkan pinyin + tone';
 if(r==10)return'🔧 Salah bentuk — diulang ≤'+Math.max(1,n.i|0)+' hari, sebut bentuk kata kerjanya';
 return'🏷 Salah artikel — diulang ≤'+Math.max(1,n.i|0)+' hari, sebut artikel + kata'}
