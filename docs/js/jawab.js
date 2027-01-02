/* Vortaro 9.41.0 — jawab.js: menjawab flashcard dengan mengetik atau mengucapkan.
   Pengaturan (S.o): jwT, jwS = persen kartu yang diketik / diucapkan (0 = mati, sisanya seperti biasa) · jwK, jwKs = kemiripan minimal supaya dianggap benar (ketik / suara)
   jwB = 1: kartu baru ikut · jwL = 0: pinyin, romaji, huruf Latin tidak diterima · jwO = 1: mikrofon menyala sendiri.
   Hasil pemeriksaan TIDAK menilai kartu: hanya menandai tombol yang disarankan. Jadwal, riwayat, dan Urungkan tetap lewat fcAns.
   Bagian murni (jwN … jwNilai) diuji di tests/test_jawab.js. */
const JWD={jwT:0,jwS:0,jwK:90,jwKs:80,jwB:0,jwL:1,jwO:0},jwO=f=>{const v=S.o[f];return typeof v=='number'&&isFinite(v)?v:JWD[f]};
let JW={k:''},jwAk=[0,0,0],jwBuka=0;
const jwNyala=()=>jwO('jwT')+jwO('jwS')>0,jwCj=L=>L=='zh'||L=='ja',jwHan=/[㐀-鿿々]/,jwLatin=s=>/[a-z]/i.test(s)&&!/[^\u0000-\u024f\u1e00-\u1eff\u02b0-\u036f\s\p{P}]/u.test(s);

/* ---------- penyeragaman tulisan ---------- */
/* ketat: besar-kecil huruf, spasi, tanda baca, dan harakat Arab diabaikan; aksen tetap */
function jwN(s,L){s=srShNorm(String(s==null?'':s).replace(/[\u064B-\u0652\u0670\u0640]/g,''),L).replace(/i\u0307/g,'i');
 if(L=='eo')s=s.replace(/([cghjs])x/g,(m,c)=>({c:'ĉ',g:'ĝ',h:'ĥ',j:'ĵ',s:'ŝ'})[c]).replace(/ux/g,'ŭ');return s}
/* longgar: aksen dibuang juga. Dakuten Jepang dan suku kata Korea tidak disentuh karena membedakan kata */
function jwLg(s,L){s=jwN(s,L);if(jwCj(L)||L=='ko')return s;if(L=='ar')return s.replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي');
 return s.replace(/œ/g,'oe').replace(/æ/g,'ae').replace(/ø/g,'o').replace(/ı/g,'i').normalize('NFD').replace(/\p{M}/gu,'').normalize('NFC')}
const jwRap=s=>String(s).replace(/\s+/g,'');
/* 0–100; aks = hanya beda aksen */
function jwMirip(a,b,L){const x=jwRap(jwN(a,L)),y=jwRap(jwN(b,L));if(!x||!y)return{p:0};if(x==y)return{p:100};
 if(L=='de'&&x==y.replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue'))return{p:100};
 const u=jwRap(jwLg(a,L)),v=jwRap(jwLg(b,L));if(u==v)return{p:96,aks:1};
 const m=Math.max([...u].length,[...v].length);let p=Math.floor((1-srLev(u,v)/m)*100);if(m<=3)p=Math.min(p,45);return{p}}
/* variasi yang ditulis di satu entri: «弟弟 / 弟», «der/die Manager/in», «nah(e)», «el metro (medida)» */
function jwVar(w){const out=new Set(),push=x=>{x=x.replace(/[~〜…]/g,' ').replace(/\s+/g,' ').trim();if(/[\p{L}\p{N}]/u.test(x))out.add(x)};
 for(const a of String(w||'').split(/\s+\/\s+|[・、;]|,\s+/)){const P=[];
  if(/\(/.test(a)){P.push(a.replace(/\s\([^)]*\)|^\([^)]*\)\s/g,' ').replace(/\([^)]*\)/g,''),a.replace(/\s\([^)]*\)|^\([^)]*\)\s/g,' ').replace(/[()]/g,''))}else P.push(a);
  for(const b of P){const T=b.split(/\s+/),n=Math.max(...T.map(t=>t.split('/').length));if(n<2||n>4){push(b);continue}
   const alt=t=>{const x=t.split('/').filter(Boolean);return x.map((y,i)=>i&&y.length<=3&&x[0].length>y.length+1?(/^[a-z]/.test(y)&&!x[0].endsWith(y)?(y=='a'&&/[oe]$/.test(x[0])?x[0].slice(0,-1)+y:x[0]+y):y):y)};
   const A=T.map(alt);for(let i=0;i<n;i++)push(A.map(x=>x[Math.min(i,x.length-1)]).join(' '));
   const br=A.filter(x=>x.length>1);if(br.length>1)for(const x of A[0])for(const y of A[A.length-1])push([x,...A.slice(1,-1).map(z=>z[0]),y].join(' '))}}
 return[...out]}
/* artikel di depan (dan «sich», «to») */
const JWART={de:/^(?:der|die|das|den|dem|des|eine[mnrs]?|ein)\s+/i,nl:/^(?:de|het|een|'t)\s+/i,fr:/^(?:(?:le|la|les|un|une|des)\s+|l['’])/i,es:/^(?:el|la|los|las|un|una|unos|unas)\s+/i,pt:/^(?:o|a|os|as|um|uma)\s+/i,en:/^(?:the|an?)\s+/i},JWKC={en:/^to\s+/i,de:/^sich\s+/i,nl:/^zich\s+/i};
function jwArt(s,L){s=String(s).trim();const r=JWART[L],m=r&&r.exec(s);return m&&s.length>m[0].length?[m[0].trim().toLowerCase(),s.slice(m[0].length).trim()]:['',s]}

/* ---------- bunyi (untuk tulisan Latin, kana, dan kata berbunyi sama dari mikrofon) ---------- */
function jwRom(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\p{M}]/gu,'').replace(/ß/g,'ss').replace(/\p{Lm}|[^\p{L}]/gu,'')}
function jwRomJa(s){return jwRom(s).replace(/sy/g,'sh').replace(/si/g,'shi').replace(/ty/g,'ch').replace(/ti/g,'chi').replace(/tsu/g,'tu').replace(/tu/g,'tsu').replace(/zy|jy/g,'j').replace(/zi/g,'ji').replace(/hu/g,'fu').replace(/m(?=[bp])/g,'n').replace(/wo$/,'o').replace(/ou|oo/g,'o').replace(/uu/g,'u')}
const jwRomL=(s,L)=>L=='ja'&&/[ぁ-ヶ]/.test(s)?jwBunyi(s,L):L=='ja'?jwRomJa(s):L=='zh'?jwRom(s).replace(/v/g,'u'):L=='ru'?jwRom(s).replace(/j/g,'y').replace(/iy|yy/g,'y'):jwRom(s);
let jwZ=null;
function jwZh(){if(jwZ)return jwZ;jwZ=new Map();const ad=(w,r)=>{w=jwRap(w);if(w&&r&&!jwZ.has(w))jwZ.set(w,jwRomL(r,'zh'))};
 try{for(const c of D.C)for(const e of c[3].zh||[]){const W=String(e[0]).split(/\s*\/\s*/),R=String(e[1]||'').split(/\s*\/\s*/);W.forEach((w,i)=>ad(w,R[i]||(W.length==1?R[0]:'')))}}catch(e){}
 if(typeof KKZ!='undefined')for(const w in KKZ)ad(w,KKZ[w]);return jwZ}
function jwBunyi(s,L){s=jwRap(s);
 if(L=='zh'){const M=jwZh();let o='';for(let i=0;i<s.length;){let n=Math.min(6,s.length-i);while(n>1&&!M.has(s.substr(i,n)))n--;const w=s.substr(i,n);o+=M.get(w)||(/[\p{L}\p{N}]/u.test(w)?w:'');i+=n}return o}
 if(L=='ja'){let t=s;if(jwHan.test(s))try{t=kkSegJa(s).map(x=>x.y||x.s).join('')}catch(e){}t=t.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));if(jwHan.test(t))return t;try{return jwRomJa(libKana2Rom(t))}catch(e){return t}}
 return''}

/* ---------- apa jawaban kartu yang sedang tampil ----------
   {L, ans:[tulisan], bag:[potongan bila bagian kosong lebih dari satu], lem:[bentuk dasar], rom:[bacaan], kal:kalimat utuh} · L='id' + gl = arti kartu · null = tidak bisa diperiksa */
function jwRata(front,baris){const m=/<div class="?gzc[^>]*>([\s\S]*?)<\/div>/.exec(String(front));if(!m)return null;
 const un=s=>s.replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&'),P=m[1].split(/<span class="?gzb[^>]*>[\s\S]*?<\/span>/);if(P.length<2||P.length>5)return null;
 const re=new RegExp('^\\s*'+P.map(x=>un(x).trim().split(/\s+/).map(y=>y.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('\\s*')).join('\\s*(.+?)\\s*')+'\\s*$','u');
 for(const b of baris){const q=re.exec(b);if(q)return{bag:q.slice(1).map(x=>x.trim()),kal:b}}return null}
function jwSoal(k){const g=GK[k],L=g?g[1]:lang(k),cj=jwCj(L),gab=(b,kal)=>({L,ans:[b.join(cj?'':' ')],bag:b,lem:[],rom:[],kal});
 if(g){if(g[2]=='A0'||!gzOn(g)||(S.o.gz||'cloze')!='cloze')return null;const r=gzpRow(k);
  if(r)return gab(r.sp.map(([a,b])=>r.t.slice(a,b)),r.t);
  const B=[];for(const e of g[7]||[]){const a=gzLn(e);B.push(a[0],...a[0].split(/\s*[\/→]\s*/))}
  const q=jwRata(gzFront(g),B);return q&&gab(q.bag,q.kal)}
 const c=K[base(k)];if(!c)return null;const e=vtEnt(k).e||c[3][L][0],v0=fcVisE(c,k)||{},es=v0[L]||[e],rom=es.flatMap(x=>L=='en'||L=='fr'?[]:String(x[1]||'').split(/\s*[\/·,]\s*/)).filter(Boolean),lem=es.flatMap(x=>jwVar(x[0]));
 const arti=i=>({L:'id',ans:i||[],bag:[],lem:[],rom:[],gl:[...idAlts(gmGloss(k).replace(/\u2016/g,'/')),...idAlts(c[2])],tampil:fcMean(k)});
 const dgr=S.o.ld==1&&S.o.tts&&canSay()&&typeof TL!='undefined'&&TL[L],r=gzvRow(k);if(dgr)return arti();
 if(r){if(r.d=='i')return arti(r.ix?r.ix.map(([a,b])=>r.i.slice(a,b)):[]);const q=gab(r.sp.map(([a,b])=>r.t.slice(a,b)),r.t);q.lem=lem;q.rom=rom;return q}
 if(fcFr!='id'&&v0[fcFr])return arti();
 return lem.length?{L,ans:lem,bag:[],lem:[],rom,kal:''}:null}

/* ---------- pemeriksaan ----------
   -> {s:'ok'|'hm'|'no', p, got, ans, why, art}. hm = hampir benar */
function jwJendela(u,ans,L){if(jwCj(L)){const x=jwRap(jwN(u,L)),n=jwRap(jwN(ans,L)).length,o=[];for(let i=0;i+n<=x.length;i++)o.push(x.substr(i,n));return o}
 const w=jwN(u,L).split(' '),n=jwN(ans,L).split(' ').length,o=[];for(let i=0;i+n<=w.length;i++)o.push(w.slice(i,i+n).join(' '));return o}
function jwNilaiId(a,q,thr){const T=idTok(a).map(x=>x.w),isi=T.filter(x=>!IDSTOP.has(x));let b={s:'no',p:0,got:a,ans:q.ans[0]||q.tampil};
 for(const g of q.gl)if(g.length&&g.every(w=>T.some(t=>idSame(t,w,false)))&&isi.length<=g.length+2)return{...b,s:'ok',p:100};
 for(const g of[...q.ans,...q.gl.map(x=>x.join(' '))]){const m=jwMirip(a,g,'id');if(m.p>b.p)b={...b,p:m.p,s:m.p>=thr?'ok':m.p>=Math.max(60,thr-20)?'hm':'no',why:m.p>=thr?'':'ejaan'}}
 if(b.s=='no')for(const g of q.gl)if(g.length>1&&g.some(w=>w.length>3&&!IDSTOP.has(w)&&T.some(t=>idSame(t,w,false))))return{...b,s:'hm',p:Math.max(b.p,60),why:'sebagian'};return b}
function jwSatu(a,q,suara,thr){const L=q.L;if(L=='id')return jwNilaiId(a,q,thr);const hm=Math.max(50,thr-25);let b={s:'no',p:0,got:a,ans:q.ans[0]};
 const R={no:0,hm:1,ok:2},coba=(s,p,x)=>{if(R[s]>R[b.s]||R[s]==R[b.s]&&p>b.p)b={s,p,got:a,ans:q.ans[0],...x}};
 const calon=suara||q.kal&&jwMirip(a,q.kal,L).p>=80?x=>[a,...jwJendela(a,x,L)]:()=>[a];
 for(const t of q.ans){const[ta,ti]=jwArt(t,L),kc=JWKC[L],polos=x=>kc?x.replace(kc,''):x;
  for(const u of calon(t)){const m=jwMirip(polos(u),polos(t),L);coba(m.p>=thr?'ok':m.p>=hm?'hm':'no',m.p,{ans:t,why:m.aks?'aksen':m.p>=thr?'':'ejaan'})}
  if(ta)for(const u of calon(ti).concat(a)){const[ua,ui]=jwArt(u,L);if(ua!=ta&&jwMirip(ui,ti,L).p>=thr)coba('hm',90,{ans:t,why:'artikel',art:1})}
  if(suara&&typeof srNum=='function'&&/^(?:zh|ja|de|nl|en|eo)$/.test(L))try{const x=srNum(a,L);if(x!=null&&x===srNum(ti,L))coba('ok',100,{ans:t})}catch(e){}
  if(L=='eo'&&suara&&srPhonEq(a,t))coba('ok',95,{ans:t})}
 if(q.bag.length>1&&(suara||jwMirip(a,q.kal,L).p>=80)){if(q.bag.every(t=>[a,...jwJendela(a,t,L)].some(u=>jwMirip(u,t,L).p>=thr)))coba('ok',100,{})}
 if(b.s!='ok'&&jwCj(L))for(const t of q.ans){const y=jwBunyi(t,L);if(!y||jwHan.test(y))continue;
   if(jwLatin(a)){if(jwO('jwL')&&(jwRomL(a,L)==y))coba('ok',100,{ans:t,why:'bacaan'})}
   else{const x=jwBunyi(a,L),sama=x==y||suara&&y.length>=4&&x.includes(y);if(sama)coba(suara||!jwHan.test(a)?'ok':'hm',95,{ans:t,why:suara?'':jwHan.test(a)?'huruf':'bacaan'})}}
 if(b.s!='ok'&&q.rom.length&&(jwLatin(a)&&jwO('jwL')||L=='ja'&&!jwLatin(a)&&!jwHan.test(a))&&(jwCj(L)||/^(?:ko|ru|ar)$/.test(L))){const x=jwRomL(a,L);for(const r of q.rom){const y=jwRomL(r,L);if(!y||!x)continue;const m=Math.max(x.length,y.length),p=Math.floor((1-srLev(x,y)/m)*100);if(x==y||m>3&&p>=thr)coba('ok',p,{why:'bacaan'});else if(m>3&&p>=hm)coba('hm',p,{why:'ejaan'})}}
 if(b.s=='no')for(const t of q.lem)for(const u of[a,jwArt(a,L)[1]])if(jwMirip(u,jwArt(t,L)[1],L).p>=thr)coba('hm',85,{why:'bentuk'});
 return b}
function jwNilai(alts,q,suara){const thr=jwO(suara?'jwKs':'jwK'),R={no:0,hm:1,ok:2};let b=null;for(const a of alts){const r=jwSatu(String(a),q,suara,thr);if(!b||R[r.s]>R[b.s]||r.s==b.s&&r.p>b.p)b=r}if(b&&b.s=='no')b.why='';return b}
/* huruf jawaban yang terlewat atau salah ditandai */
function jwBeda(a,t,L){const A=[...t],U=[...a],e=(x,y)=>jwN(x,L)==jwN(y,L)||/^[\s\p{P}]$/u.test(x),m=A.length,n=U.length,d=Array.from({length:m+1},()=>new Uint16Array(n+1));
 for(let i=m-1;i>=0;i--)for(let j=n-1;j>=0;j--)d[i][j]=e(A[i],U[j])?d[i+1][j+1]+1:Math.max(d[i+1][j],d[i][j+1]);
 let i=0,j=0,o='',on=0;const s=(c,x)=>{if(x!=on){o+=x?'<u>':'</u>';on=x}o+=esc(c)};while(i<m){if(j<n&&e(A[i],U[j])&&d[i][j]==d[i+1][j+1]+1){s(A[i],0);i++;j++}else if(j<n&&d[i][j+1]>=d[i+1][j])j++;else{s(A[i],/[\s\p{P}]/u.test(A[i])?0:1);i++}}return o+(on?'</u>':'')}

/* ---------- pemilihan kartu menurut persen ----------
   Penjumlah berjalan: 30% benar-benar mendekati 30 dari 100 kartu, tetapi urutannya tetap acak */
function jwUndi(t,s){const P=[t,s,Math.max(0,100-t-s)];P.forEach((p,i)=>jwAk[i]+=p);const W=jwAk.map((a,i)=>P[i]?Math.max(a,0):0),n=W[0]+W[1]+W[2];let r=Math.random()*n,x=2;for(let i=0;i<3;i++){r-=W[i];if(W[i]&&r<=0){x=i;break}}jwAk[x]-=100;return'ts'[x]||''}
const jwMik=L=>typeof srSupported=='function'&&srSupported()&&!!srLangCode(L);
/* dipanggil sekali tiap kartu muncul, sesudah gzpRoll */
function jwRoll(k){jwStop();JW={k,m:'',v:'',msg:''};if(!k||!jwNyala())return;const c=S.srs[k];if(!(c&&c.t)&&!jwO('jwB'))return;
 let q=null;try{q=jwSoal(k)}catch(e){}if(!q)return;let t=jwO('jwT'),s=jwO('jwS');if(s&&!jwMik(q.L)){if(!t)return;t=Math.min(100,t+s);s=0}
 /* kartu yang sedang diawasi («Ingat, tapi…») memang diminta diucapkan, dieja, atau ditulis */
 const uji=c&&(c.pa>0||c.ar>0)&&q.L!='id';JW.q=q;JW.m=uji?(t&&(!s||Math.random()*(t+s)<t)?'t':'s'):jwUndi(t,s);
 if(JW.m=='s'&&jwO('jwO'))setTimeout(()=>{if(JW.k===k&&JW.m=='s'&&!JW.on&&!JW.r&&fcCur===k&&!fcRevd&&tab=='fc'&&!document.hidden)jwMulai()},500)}
const jwAktif=k=>JW.k===k&&!!JW.m&&!!JW.q;

/* ---------- tampilan ---------- */
const jwNm=L=>L=='id'?'bahasa Indonesia':'bahasa '+(LN[L]||'asing');
function jwDock(k,baru){const q=JW.q,lw=`<button data-a=fcshow>Lewati</button>`+(baru?'<button data-a=fcskip title="Tidak memakai jatah kartu baru; muncul lagi 90 hari">Sudah tahu</button>':''),msg=`<p class=jwm role=status>${esc(JW.msg||'')}</p>`;
 if(JW.m=='t')return`<div class="dock jwd"><div class=vgtype><input id=jwIn type=text enterkeyhint=done autocomplete=off autocapitalize=off autocorrect=off spellcheck=false lang=${q.L} dir=auto aria-label="Jawaban dalam ${jwNm(q.L)}" placeholder="${q.L=='id'?'Arti Indonesia':'Jawaban '+(LN[q.L]||'')}" value="${esc(JW.v)}"><button class=pri data-jw=kirim>Periksa</button></div>${JW.msg?msg:''}<div class=jwb>${jwMik(q.L)?'<button data-jw=suara>🎤 Ucapkan saja</button>':''}${lw}</div></div>`;
 return`<div class="dock jwd"><button class="pri jwmic${JW.on?' on':''}" data-jw=mik aria-pressed=${!!JW.on}${JW.on?' aria-label="Mendengarkan, ketuk untuk berhenti"':''}>${JW.on?'Mendengarkan…':'🎤 Ucapkan dalam '+jwNm(q.L)}</button>${JW.msg?msg:''}<div class=jwb><button data-jw=ketik>⌨ Ketik saja</button>${lw}</div></div>`}
const JWY={aksen:'Perhatikan tandanya.',ejaan:'Ada huruf yang berbeda.',artikel:'Katanya benar, artikelnya belum.',bentuk:'Katanya benar, tetapi bentuknya di kalimat ini berbeda.',huruf:'Bunyinya sama, hurufnya berbeda.',sebagian:'Baru sebagian dari artinya.',bacaan:'Bacaannya benar.'};
const jwSaran=()=>JW.r?{ok:3,hm:2,no:1}[JW.r.s]:0;
function jwHasil(k){const r=JW.k===k&&JW.r,q=JW.q;if(!r)return'';const t={ok:'Benar',hm:'Hampir benar',no:'Belum cocok'}[r.s],ans=q.bag.length>1?q.bag.join(' … '):r.ans,tl=q.L=='id';
 return`<div class="jwr ${r.s}" role=status><b>${t}</b>${r.why&&JWY[r.why]?`<span>${JWY[r.why]}</span>`:''}<dl><dt>${r.suara?'Terdengar':'Kamu'}</dt><dd lang=${q.L} dir=auto>${esc(r.got)}</dd>${r.s=='ok'&&!r.why?'':`<dt>Jawaban</dt><dd lang=${q.L} dir=auto>${tl||r.why=='bacaan'||r.why=='huruf'?esc(ans):jwBeda(r.got,ans,q.L)}</dd>`}</dl>${tl&&r.s!='ok'?'<small>Arti lain yang semakna juga benar. Kamu yang menentukan nilainya.</small>':''}${r.art&&typeof sxOk=='function'&&sxOk(6,k)?'<button data-a=fcans data-v=6>Tandai: artikelnya salah</button>':''}</div>`}
/* ---------- pengaturan: dipakai di Pengaturan flashcard dan di tombol Aa pada kartu ---------- */
function jwAtur(){const t=jwO('jwT'),s=jwO('jwS'),P=[0,10,20,30,40,50,60,70,80,90,100],pl=(f,l,o)=>`<label class=fcl><span>${l}</span><select data-jws=${f} style="width:auto;margin:0">${o.map(([v,x])=>`<option value=${v}${jwO(f)==v?' selected':''}>${x}</option>`).join('')}</select></label>`,
  pr=P.map(v=>[v,v?v+'%':'Mati']),ada=typeof srSupported=='function'&&srSupported();
 return`<div class=jws><p class=gsub>Pilih berapa persen kartu yang kamu jawab dengan mengetik atau bicara. Tombol Lewati selalu ada.</p>`+pl('jwT','Diketik',pr)+pl('jwS','Diucapkan lewat mikrofon',pr)+
 `<p class=gsub role=status><b>Dari 100 kartu: ${t} diketik, ${s} diucapkan, ${100-t-s} seperti biasa.</b></p>`+(s&&!ada?'<p class=gsub>Browser ini belum mendukung pengenal suara. Kartu itu '+(t?'diganti menjadi diketik':'tampil seperti biasa')+'. Di Android, pakai Chrome.</p>':'')+
 (t+s?(t?pl('jwK','Ketikan dianggap benar bila mirip',[[70,'70%'],[80,'80%'],[90,'90% (disarankan)'],[100,'100%, harus persis']]):'')+(s?pl('jwKs','Ucapan dianggap benar bila mirip',[[60,'60%'],[70,'70%'],[80,'80% (disarankan)'],[90,'90%'],[100,'100%, harus persis']])+pl('jwO','Mikrofon',[[0,'Menyala saat diketuk'],[1,'Menyala sendiri saat kartu muncul']]):'')+
  pl('jwB','Kartu yang belum pernah dilihat',[[0,'Seperti biasa (disarankan)'],[1,'Ikut diketik atau diucapkan']])+pl('jwL','Pinyin, romaji, dan huruf Latin',[[1,'Diterima'],[0,'Harus huruf aslinya']])+
  '<p class=gsub>Hasilnya hanya menyarankan nilai. Kamu tetap memilih Lagi, Sulit, Baik, atau Mudah.'+(s?' Suara diproses oleh layanan pengenal suara browser dan biasanya butuh internet. Vortaro tidak menyimpannya.':'')+'</p>':'')+'</div>'}
const jwPanel=()=>`<details class=jwx${jwBuka?' open':''}><summary>Jawab dengan mengetik atau bicara</summary>${jwAtur()}</details>`;

/* ---------- tindakan ---------- */
function jwStop(){if(JW.on){JW.on=0;try{srStop()}catch(e){}}}
function jwGbr(){const d=document.querySelector('.dock.jwd');if(!d||!jwAktif(fcCur)||fcRevd)return;const c=S.srs[fcCur];d.outerHTML=jwDock(fcCur,!(c&&c.t));if(typeof nyRapi=='function')try{nyRapi(document.getElementById('v'))}catch(e){}jwFokus()}
function jwFokus(){const i=JW.m=='t'&&!fcRevd&&!(typeof sesAa!='undefined'&&sesAa)&&document.getElementById('jwIn');if(i&&document.activeElement!==i)try{i.focus({preventScroll:true});i.setSelectionRange(i.value.length,i.value.length)}catch(e){}}
function jwPeriksa(alts,suara){if(!jwAktif(fcCur)||fcRevd)return;jwStop();JW.r=Object.assign(jwNilai(alts,JW.q,suara),{suara:!!suara});fcRevd=true;const s=JW.r.s;try{buzz(s=='ok'?10:[16,40,16])}catch(e){}fcAuto();save();render()}
function jwMulai(){if(JW.on){jwStop();JW.msg='';jwGbr();return}const me=JW;try{if(window.speechSynthesis)speechSynthesis.cancel()}catch(e){}JW.on=1;JW.msg='';jwGbr();
 const akhir=m=>{if(JW!==me||!me.on)return;me.on=0;if(m!=null)me.msg=m;jwGbr()};
 const h=srStart({lang:me.q.L,alts:5,onResult:a=>{if(JW!==me||!a.length)return;me.on=0;jwPeriksa(a,1)},
  onError:(c,m)=>{if(JW!==me)return;if(c=='eo-fallback'){me.msg=m;jwGbr();return}if(c=='aborted'){akhir('');return}akhir(String(m).replace(/⌨ Ketik jawaban/g,'Ketik saja'))},onEnd:()=>akhir(null)});
 if(!h)akhir(JW.msg||'Mikrofon tidak bisa dipakai. Ketik saja atau tekan Lewati.')}
/* dipanggil tiap layar selesai digambar */
function jwSetelah(){if(JW.on&&(tab!='fc'||fcCur!==JW.k||fcRevd))jwStop();document.body.classList.toggle('jwt',tab=='fc'&&jwAktif(fcCur)&&JW.m=='t'&&!fcRevd);if(tab=='fc'&&jwAktif(fcCur))jwFokus()}
if(typeof document!='undefined'&&document.addEventListener){
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-jw]');if(!b||!jwAktif(fcCur)||fcRevd)return;const a=b.dataset.jw;
  if(a=='kirim')jwKirim();else if(a=='mik')jwMulai();else if(a=='suara'){JW.m='s';JW.msg='';document.body.classList.remove('jwt');jwMulai()}else if(a=='ketik'){jwStop();JW.m='t';JW.msg='';document.body.classList.add('jwt');jwGbr()}});
 document.addEventListener('input',e=>{if(e.target.id=='jwIn')JW.v=e.target.value});
 document.addEventListener('keydown',e=>{if(e.target.id!='jwIn'||e.key!='Enter'||e.isComposing||e.keyCode==229)return;e.preventDefault();e.stopPropagation();jwKirim()});
 document.addEventListener('change',e=>{const f=e.target.dataset&&e.target.dataset.jws;if(!f)return;S.o[f]=+e.target.value;const l=f=='jwT'?'jwS':f=='jwS'?'jwT':'';if(l&&jwO('jwT')+jwO('jwS')>100)S.o[l]=100-S.o[f];jwAk=[0,0,0];save();if(fcCur&&!fcRevd&&fcFrK===fcCur)jwRoll(fcCur);const p=document.querySelector('.sesa'),y=p&&p.scrollTop;render();if(p){const z=document.querySelector('.sesa');if(z)z.scrollTop=y}});
 document.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('jwx'))jwBuka=e.target.open?1:0},true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&JW.on){jwStop();jwGbr()}});
 /* papan ketik HP menutupi bagian bawah layar: kolom jawaban diangkat ke atasnya, soalnya ikut digulir supaya tetap terbaca */
 const vv=typeof window!='undefined'&&window.visualViewport;if(vv){let n=0;const pas=()=>{n=0;const i=document.activeElement,on=i&&i.id=='jwIn',t=on?Math.max(0,Math.round(innerHeight-vv.height-vv.offsetTop)):0,R=document.documentElement;R.style.setProperty('--jwk',t+'px');document.body.classList.toggle('jwkb',t>80);
   if(t>80){const q=document.querySelector('.fcard .fcf')||document.querySelector('.fcard'),d=document.querySelector('.dock.jwd'),s=document.querySelector('.ses');if(q&&d){const a=(s?s.getBoundingClientRect().bottom:0)+10,r=q.getBoundingClientRect();if(r.top<a-2||r.top>a+2&&r.bottom>innerHeight-t-d.offsetHeight-8)scrollBy({top:r.top-a,behavior:'instant'})}}},m=()=>{if(!n)n=requestAnimationFrame(pas)};vv.addEventListener('resize',m);vv.addEventListener('scroll',m);document.addEventListener('focusin',()=>setTimeout(m,60));document.addEventListener('focusout',()=>setTimeout(m,60))}}
function jwKirim(){const i=document.getElementById('jwIn'),t=String(i?i.value:JW.v).trim();if(!t){JW.msg='Isi jawabannya dulu, atau tekan Lewati.';JW.v='';jwGbr();return}jwPeriksa([t],0)}
