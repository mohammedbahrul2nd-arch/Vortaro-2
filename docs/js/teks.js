/* ===== Vortaro 8: Teks terpadu (Reading + Listening) — mesin garis-bawah kosakata per level =====
   Dimuat SESUDAH pustaka.js dan gram.js, SEBELUM app.js. Memakai pencocok bentuk-kata milik pustaka.js (libForms)
   tetapi membaliknya: dari kata di teks -> kartu (indeks terbalik per bahasa, dibuat malas, ±0,1–0,3 dtk per bahasa).
   Bagian 1 : tingkat/warna level
   Bagian 2 : indeks terbalik + penganotasi kalimat (Latin: bentuk berubah, kata kerja terpisah, frasa; Mandarin/Jepang: pencocokan terpanjang)
   Bagian 3 : pembuat HTML (garis bawah) + pengaturan
   Bagian 4 : popup kata (kartu, status, kata kerja terpisah, bunyi, cari teks lain, dst.)
   Bagian 5 : tampilan baca terpadu (kartu Teks, detail baca, pemutar) — dipanggil dari pustaka.js
   Bagian 6 : GRAMMAR (8.1.0) — pola grammar terdeteksi, penanda .vg, popup mode 'g' (di akhir berkas) */

/* ---------------------------------------------------------------------------------------------
   1. LEVEL -> TIER 1..6 (warna & gaya garis)
   --------------------------------------------------------------------------------------------- */
function vtTier(L,lv){const s=String(lv||'').trim();if(s=='A0')return 1;let m;
 if(L=='zh'){m=s.match(/HSK\s*(\d)/i);return m?Math.min(6,Math.max(1,+m[1])):0}
 if(L=='ja'){m=s.match(/N\s*([1-5])/i);return m?6-+m[1]:0}
 if(L=='ko'){m=s.match(/TOPIK\s*([1-6])/i);return m?+m[1]:0}
 m=s.match(/^([ABC])\s*([12])/i);if(!m)return 0;return({A:0,B:2,C:4}[m[1].toUpperCase()])+ +m[2]}
const VTTN={1:'Pemula',2:'Dasar',3:'Menengah',4:'Menengah atas',5:'Mahir',6:'Sangat mahir'};
const vtLvName=(L,lv)=>{const t=vtTier(L,lv);return lv?lv+(t?' · '+VTTN[t]:''):''};
const VTPOS={N:'Kata benda',V:'Kata kerja',A:'Kata sifat',O:'Kata lain'};

/* ---------------------------------------------------------------------------------------------
   2. INDEKS TERBALIK
   --------------------------------------------------------------------------------------------- */
const VTX={};
/* kata fungsi: jangkar frasa tidak boleh jatuh di kata-kata ini bila ada pilihan lain */
const VTSTOP=new Set('a an the to of in on at for with and or but not no it is be as by up out off de het een en van op voor met dat die dit zijn te aan in uit der das den dem des ein eine einen einem einer und oder zu von im am um zum zur auf mit bei nach aus'.split(' '));
const VTENSEP=new Set('up down on off out in over away back around apart through along ahead together aside about round by across forward'.split(' '));
const VTEND_C=/^(?:om|bij|naar|met|voor|tot|van|in|aan|op|uit|vanaf|vanuit|tegen|toen|want|omdat|dat|als|zodat|maar|dus|nog|ook|weer|vanavond|vanmorgen|morgen|vandaag|elke|iedere|ieder|elk|zo|dan|ver|erg|altijd|vaak|samen|ervoor|erbij|uur|jaar|week|maand|nach|um|bis|weil|dass|damit|wenn|obwohl|dann|noch|auch|wieder|heute|morgen|abend|immer|oft|wir|und|aber|oder|sondern)$/iu;
function vtNorm(w,L){if(BTL.includes(L))return btNorm(w,L).replace(/[’‘]/g,"'");let t=libLow(w).replace(/[’‘]/g,"'");if(L=='eo')t=t.replace(/([cghjs])x/g,(m,c)=>({c:'ĉ',g:'ĝ',h:'ĥ',j:'ĵ',s:'ŝ'}[c])).replace(/ux/g,'ŭ');return t}
function vtAdd(map,form,ref){const o=map.get(form);if(!o)map.set(form,ref);else if(Array.isArray(o)){if(o.indexOf(ref)<0)o.push(ref)}else if(o!==ref)map.set(form,[o,ref])}
const vtArr=v=>!v?[]:Array.isArray(v)?v:[v];
function vtIndex(L){if(VTX[L])return VTX[L];const I=VTX[L]={one:new Map(),sep:new Map(),phr:new Map(),n:0};
 if(L=='zh'||L=='ja'){vtCjkIndex(L,I);return I}
 for(const c of D.C){const es=c[3][L];if(!es||!es.length)continue;const b=ik(c[0],L);
  for(let j=0;j<es.length;j++){const e=es[j],key=j?b+'~'+j:b;let F=null;try{F=libForms(key,true)}catch(x){}
   if(!F||!F.alts)continue;
   const ref={k:key,L,lv:e[3]||'',t:vtTier(L,e[3]),pos:c[1],w:e[0],m:c[2]};I.n++;
   for(const a of F.alts){if(a.k!='tok'||!a.sets||!a.sets.length)continue;
    if(a.sets.length==1){const s0=a.sets[0],sp=a.sep,sp0=sp&&sp.size?sp.values().next().value:'';
     if(sp0)ref.sp=sp0;
     /* bentuk finit "telanjang" kata kerja terpisah (stehe, stehst, haal, sta) hanya sah bila partikelnya ada di ujung klausa; bentuk menyatu (aufstehe, aufgestanden, opgeruimd) tetap kata tunggal */
     s0.forEach(x=>{let p1='';
      if(sp&&sp.has(x))p1=sp.get(x);else if(sp0&&!x.startsWith(sp0))p1=sp0;
      if(p1){vtAdd(I.sep,x,{r:ref,p:p1});if(L=='nl'&&/(?:aa|ee|oo|uu)$/.test(x))vtAdd(I.sep,x.slice(0,-1),{r:ref,p:p1})}/* sta, ga, doe: stam tunggal Belanda */
      else vtAdd(I.one,x,ref)})}
    else{/* frasa: jangkar = himpunan paling jarang (kata fungsi dihindari); frasa kata kerja Inggris selalu berjangkar di kata kerjanya */
     const sets=a.sets;let ai=0;
     if(!(L=='en'&&c[1]=='V')){let bs=1e9;sets.forEach((s,i)=>{let stop=1;for(const x of s)if(!VTSTOP.has(x)){stop=0;break}const sc=(stop?1e6:0)+s.size-i*.001;if(sc<bs){bs=sc;ai=i}})}
     const ph={r:ref,sets,ai,ph:L=='en'&&c[1]=='V'?1:0};ref.ph=1;sets[ai].forEach(x=>vtAdd(I.phr,x,ph))}}}}
 if(L=='en')vtPhvAdd(I);
 return I}
/* frasa kata kerja Inggris dari daftar Phrasal Verb di Games (bukan kartu kosakata): tingkat perkiraan B1 */
function vtPhvAdd(I){let A=[];try{A=typeof phAll=='function'?phAll():[]}catch(e){return}
 const have=new Set();I.phr.forEach(v=>vtArr(v).forEach(p=>have.add(libLow(p.r.w))));
 for(const it of A){const v=libLow(it.v||'');if(!v||have.has(v))continue;have.add(v);const ws=v.split(' ').filter(Boolean);if(ws.length<2)continue;
  const sets=[libEnVerb(ws[0])].concat(ws.slice(1).map(x=>new Set([x])));if(!sets[0].size)continue;
  const ref={k:'phv:'+it.id,L:'en',lv:'B1',t:3,pos:'V',w:it.v,m:it.ar||'',ph:1,phv:1,ex:[it.s||'',it.tr||'']};
  const ph={r:ref,sets,ai:0,ph:1};sets[0].forEach(x=>vtAdd(I.phr,x,ph))}}
/* ----- Mandarin / Jepang ----- */
const VTJAUX=/^(?:ませんでした|ましょう|ました|ません|ます|たくなかった|たくない|たかった|たい|なかった|ない|なくて|ている|ています|ていました|ていた|ていない|てください|てくれ|てみ|ておく|てしまっ|て|で|た|だ|ず|れば|ば|よう|せる|させる|られる|れる|さ|し|ろ)+/;
function vtCjkIndex(L,I){I.map=new Map();I.stem=new Map();I.max=2;const kan=/[㐀-鿿々]/;
 const clean=a=>String(a).replace(/\([^)]*\)|（[^）]*）/g,'').replace(/\s+/g,'').trim();
 const put=(s,ref)=>{if(!s)return;vtAdd(I.map,s,ref);if(s.length>I.max)I.max=s.length};
 for(const c of D.C){const es=c[3][L];if(!es||!es.length)continue;const b=ik(c[0],L);
  for(let j=0;j<es.length;j++){const e=es[j],key=j?b+'~'+j:b,ref={k:key,L,lv:e[3]||'',t:vtTier(L,e[3]),pos:c[1],w:e[0],m:c[2]};I.n++;
   const raw=String(e[0]||'');
   for(const alt0 of raw.split(/\s*[\/、]\s*/)){const alt=clean(alt0);if(!alt||/[…~～〜—]|\.{2,}/.test(alt))continue;
    if(L=='zh'){put(alt,ref);continue}
    if(alt.length==1&&!kan.test(alt))continue;/* partikel 1 kana tidak digaris-bawahi */
    put(alt,ref);
    if(c[1]=='V'){
     if(alt.length>2&&/する$/.test(alt)){const s=alt.slice(0,-2);if(s.length>=(kan.test(s)?1:2))vtAdd(I.stem,s,{r:ref,nx:'',su:1})}
     else if(alt!='する'&&alt!='来る'&&LIBROW[alt.slice(-1)]&&alt.length>=2){const st=alt.slice(0,-1);if(st.length>=2||kan.test(st))vtAdd(I.stem,st,{r:ref,nx:LIBROW[alt.slice(-1)]})}}
    else if(c[1]=='A'&&/い$/.test(alt)&&alt.length>=3){vtAdd(I.stem,alt.slice(0,-1),{r:ref,nx:'いくかけさそ'})}}
   if(L=='ja'&&/[㐀-鿿]/.test(raw)){let ks=[];try{ks=libRomaji2Kana(e[1]||'')}catch(x){}
    ks.forEach(k=>{if(k.length>=3&&k.length<=8&&!/^(?:し[ていまたな]|い[てまるたな]|あり|なり|なっ)/.test(k)){put(k,ref);if(c[1]=='V'&&LIBROW[k.slice(-1)]&&k.length>=3)vtAdd(I.stem,k.slice(0,-1),{r:ref,nx:LIBROW[k.slice(-1)]})}})}}}}
/* 9.33.0: nama orang Mandarin yang umum di kalimat latihan (小明, 李华, 王先生 tetap dua kata). Bukan kosakata: tidak boleh dipecah jadi 小 «kecil» + 明. */
const VTZN=/^(?:小(?:明|红|王|李|张|刘|陈|丽|华|芳|刚|强|军|林|杨|赵|周|吴|美|东|兰|玲|梅|亮|龙|宁)(?![天色花书包茶灯酒饭马洲豆])|(?:李|王|张|刘|陈|赵|周)(?:明|红|华|丽|芳|刚|强|军|伟|娜|静|敏|亮)(?![天色花亮白])|大卫|玛丽|安娜|麦克|约翰)/;
const vtNama=(t,i)=>{const m=VTZN.exec(t.slice(i,i+5));return m?m[0].length:0};
function vtAnnCjk(L,text){const I=vtIndex(L),idx=[];let t='';for(let i=0;i<text.length;i++){if(/\s/.test(text[i]))continue;idx.push(i);t+=text[i]}
 const segs=[];let i=0;
 while(i<t.length){const ch=t[i];if(!/[぀-ヿ㐀-鿿々ー]/.test(ch)){i++;continue}
  if(L=='zh'&&/[一二两三四五六七八九十几这那每某]/.test(ch)&&t[i+1]=='个'&&t[i+2]=='人'&&I.map.get(ch)&&I.map.get('个')){segs.push({a:idx[i],b:idx[i]+1,refs:vtArr(I.map.get(ch)),n:1,i0:i},{a:idx[i+1],b:idx[i+1]+1,refs:vtArr(I.map.get('个')),n:1,i0:i+1});i+=2;continue}/* 一个人 = 一 + 个 + 人, bukan 个人 «pribadi» */
  if(L=='zh'){const nm=vtNama(t,i);if(nm){i+=nm;continue}}
  let best=null;
  const mx=Math.min(I.max,t.length-i);
  for(let n=mx;n>=1;n--){const s=t.substr(i,n),h=I.map.get(s);if(h){best={n,refs:vtArr(h)};break}}
  if(L=='ja'&&I.stem.size){for(let n=Math.min(8,t.length-i-1);n>=1;n--){if(best&&n+1<=best.n)break;const s=t.substr(i,n),h=I.stem.get(s);if(!h)continue;
    const nxc=t[i+n],hit=vtArr(h).filter(x=>x.su?true:x.nx.indexOf(nxc)>=0);
    if(hit.length){let len=hit[0].su?n:n+1;const rest=t.slice(i+len),mm=rest.match(VTJAUX);if(mm)len+=mm[0].length;
     if(!best||len>best.n)best={n:len,refs:hit.map(x=>x.r)};break}}}
  if(best){segs.push({a:idx[i],b:idx[i+best.n-1]+1,refs:best.refs,n:best.n,i0:i});i+=best.n}else i++}
 if(L=='ja'){/* satu kanji yang bersebelahan dengan kanji lain tanpa kata majemuk di kamus = potongan dari kata lain, bukan kata sendiri */
  const kan=/[㐀-鿿々]/,mc=new Array(t.length).fill(0);segs.forEach(g=>{if(g.n>=2)for(let q=g.i0;q<g.i0+g.n;q++)mc[q]=1});
  return segs.filter(g=>!(g.n==1&&kan.test(t[g.i0])&&((g.i0>0&&kan.test(t[g.i0-1])&&!mc[g.i0-1])||(g.i0+1<t.length&&kan.test(t[g.i0+1])&&!mc[g.i0+1]))))}
 return segs}
/* ----- Latin ----- */
function vtAnnAlpha(L,text){const I=vtIndex(L),T=[],re=BTL.includes(L)?/[\p{L}\p{M}]+(?:['’][\p{L}\p{M}]+)*/gu:/\p{L}+(?:['’]\p{L}+)*/gu;let m;
 while((m=re.exec(text))){T.push({raw:m[0],w:vtNorm(m[0],L),a:m.index,b:m.index+m[0].length})}
 if(!T.length)return[];
 const startAt=i=>{if(i==0)return true;return/[.!?…:؟]["”’»)]*\s*$/.test(text.slice(0,T[i].a))||/^\s*["“«(¿¡]?\s*$/.test(text.slice(0,T[i].a))};
 /* kandidat tunggal per token (+ aturan huruf kapital Jerman) */
 const one=T.map((t,i)=>{let r=vtArr(I.one.get(t.w));
  if(!r.length&&t.w.indexOf("'")>0){const h=L=='fr'&&/^(?:[jldnmtsc]|qu|jusqu|lorsqu|puisqu)'/.test(t.w)?t.w.slice(t.w.indexOf("'")+1):t.w.split("'")[0];r=vtArr(I.one.get(h))}
  if(!r.length)return[];
  if(L=='de'){const cap=/^\p{Lu}/u.test(t.raw)&&!(t.raw.length>1&&t.raw==t.raw.toUpperCase()),st=startAt(i);
   if(cap&&!st){const n=r.filter(x=>x.pos=='N');if(n.length)r=n}
   else if(!cap){const n=r.filter(x=>x.pos!='N');r=n}   /* kata benda Jerman selalu berhuruf kapital */
   else if(cap&&st){const n=r.filter(x=>x.pos=='N');if(n.length&&r.length>n.length)r=r.slice().sort((a,b)=>(b.pos=='N')-(a.pos=='N'))}}
  return r});
 const cands=[];/* {parts:[token idx], ref, kind} */
 /* a) kata kerja terpisah (Jerman/Belanda): kata kerja finit ... partikel di ujung klausa */
 if(I.sep.size)for(let i=0;i<T.length;i++){const sv=vtArr(I.sep.get(T[i].w));if(!sv.length)continue;
  for(const q of sv){let hit=-1,rel=0;
   for(let j=i+1;j<T.length&&j<=i+9;j++){if(/[.!?;]/.test(text.slice(T[j-1].b,T[j].a)))break;
    if(T[j].w==q.p){const rest=text.slice(T[j].b);
     if(LIBSEP_END.test(rest)){hit=j;break}
     const nx=rest.match(/^\s+(\p{L}+)/u);if(nx&&j-i<=4&&VTEND_C.test(nx[1])){hit=j;rel=1;break}}}
   if(hit>0)cands.push({parts:[i,hit],ref:q.r,kind:'sep',rel,p:q.p})}}
 /* b) frasa */
 if(I.phr.size)for(let i=0;i<T.length;i++){const ps=vtArr(I.phr.get(T[i].w));
  for(const ph of ps){const sets=ph.sets,ai=ph.ai,parts=new Array(sets.length);parts[ai]=i;let ok=true,sepd=0;
   for(let s=ai-1;s>=0&&ok;s--){const j=parts[s+1]-1;if(j<0||!sets[s].has(T[j].w)||/[.!?;,]/.test(text.slice(T[j].b,T[j+1].a)))ok=false;else parts[s]=j}
   for(let s=ai+1;s<sets.length&&ok;s++){const prev=parts[s-1];let j=prev+1;
    if(j<T.length&&sets[s].has(T[j].w)&&!/[.!?;,]/.test(text.slice(T[prev].b,T[j].a))){parts[s]=j;continue}
    /* partikel kata kerja frasal Inggris boleh terpisah oleh objek (pick the book up, turn it off) */
    if(ph.ph&&s==1&&sets[s].size==1){let found=-1;const w0=[...sets[s]][0];
     if(VTENSEP.has(w0))for(let g=1;g<=4&&prev+1+g<T.length;g++){const jj=prev+1+g;if(/[.!?;,]/.test(text.slice(T[jj-1].b,T[jj].a)))break;
      if(T[jj].w==w0){found=jj;break}if(/^(?:to|and|or|but|that|which|who|because|if|when|while|with|for|at|from|of|in|on)$/.test(T[jj].w))break}
     if(found>0){parts[s]=found;sepd=1;continue}}
    ok=false}
   if(ok)cands.push({parts,ref:ph.r,kind:'phr',rel:sepd})}}
 /* c) pilih: sep/frasa lebih dulu (lebih banyak token, lalu level rendah), sisanya kata tunggal */
 const used=new Array(T.length).fill(0),chosen=[];
 cands.sort((x,y)=>y.parts.length-x.parts.length||(x.rel-y.rel)||((x.ref.t||9)-(y.ref.t||9)));
 for(const c of cands){if(c.parts.some(p=>used[p]))continue;
  /* frasa Inggris tanpa celah kalah dari ejaan kata tunggal yang lebih khas? tidak: frasa yang cocok lengkap lebih spesifik */
  c.parts.forEach(p=>used[p]=1);chosen.push(c)}
 const segs=[];let gid=0;
 for(const c of chosen){const g=++gid,same=chosen.filter(x=>x.parts.join()==c.parts.join()&&x!==c);
  const refs=[c.ref];
  c.parts.forEach((p,n)=>segs.push({a:T[p].a,b:T[p].b,refs:[c.ref].concat(one[p].filter(x=>x!==c.ref)),g,gn:n,gl:c.parts.length,kind:c.kind,rel:c.rel,p:c.p,surf:c.parts.map(q=>T[q].raw)}))}
 /* kata tunggal */
 for(let i=0;i<T.length;i++){if(used[i]||!one[i].length)continue;
  const r=one[i].slice().sort((x,y)=>vtPrio(x,T[i].w)-vtPrio(y,T[i].w));
  segs.push({a:T[i].a,b:T[i].b,refs:r,kind:'one'})}
 segs.sort((x,y)=>x.a-y.a);return segs}
/* urutan pilihan bila satu bentuk cocok dengan beberapa kartu: kartu yang sedang kamu pelajari dulu, lalu level paling rendah */
function vtPrio(r,w){let s=(r.t||9)*10;if(w&&libLow(libC1(r.w)).replace(/^(?:der|die|das|de|het|to|sich|zich)\s+/,'')==w)s-=25;try{const c=S.srs&&S.srs[r.k];if(c&&c.t)s-=60;else if(S.p&&S.p[r.k]>0)s-=40}catch(e){}return s}
const VTC=new Map();
function vtAnn(L,text){const key=L+'|'+text,h=VTC.get(key);if(h)return h;let segs=[];
 try{segs=(L=='zh'||L=='ja')?vtAnnCjk(L,text):vtAnnAlpha(L,text)}catch(e){segs=[]}
 if(VTC.size>4000)VTC.clear();VTC.set(key,segs);return segs}
/* 9.33.0: satu bentuk cocok dengan beberapa kartu (left = kiri / pergi): kartu yang artinya ada di terjemahan kalimat ditaruh pertama; sisanya tetap urut */
function vtUrut(segs,tr,L){if(!tr||tr.length>600)return segs;let ub=0;const R=segs.map(g=>{if(!g.refs||g.refs.length<2)return g;if(g.g)return g;const c=g.refs.map(r=>{/* 2 = kata persis ada di terjemahan (bertemu), 1 = hanya seakar (pertemuan) */let x=null;try{const gl=r.phv?'':gmGloss(r.k);x=gl?gzvIdSpan(tr,gl,true):null;if(x){const w=tr.slice(x[0][0],x[0][1]).toLowerCase();return idAlts(gl.split('\u2016')[0]).some(q=>q.join(' ')==w)?2:1}}catch(e){}return 0});/* kartu frasa («nama saya») tidak mengalahkan kartu kata tunggal untuk satu kata */if(L!='ja'&&L!='zh')g.refs.forEach((r,i)=>{if(!r.phv&&/\s/.test(gmArt(libLow(libC1(r.w)),L).trim()))c[i]-=1.5});if(c.every(x=>x<=c[0]))return g;ub=1;
  return{...g,refs:g.refs.map((r,i)=>[r,c[i],i]).sort((a,b)=>b[1]-a[1]||a[2]-b[2]).map(x=>x[0])}});return ub?R:segs}
/* 9.36.0: KATA TANPA KARTU -> kata dasarnya. Dua jalan: (1) akhiran/awalan umum dilepas dan sisanya persis ada di indeks; (2) awal katanya sama DAN arti kartunya ada di terjemahan kalimat.
   Jalan 2 hanya dipakai bila terjemahan ada, supaya tidak menebak. -> {refs, akar:1} atau null */
const VTAKH={ko:'을 를 이 가 은 는 에 에서 에게 께 도 만 까지 부터 으로 로 의 와 과 하고 보다 처럼 마다 밖에 이에요 예요 이 들 들이 들을 한테 이나 나'.split(' '),
 tr:'yı yi yu yü ı i u ü a e ya ye da de ta te dan den tan ten ın in un ün nın nin nun nün lar ler ım im um üm m n sı si su sü la le yla yle lık lik luk lük ca ce ki'.split(' '),
 de:'e en em er es n s st t et te ten tes ter ste sten'.split(' '),nl:'e en s t je jes tje tjes er ers ere ste te ten de den'.split(' '),en:"s es ed d ing er est ly 's".split(' '),
 eo:'j n jn as is os us u i a e o oj on ojn aj an ajn en'.split(' '),es:'s es a as o os é ó an en n mos lo la los las me te se nos le les ando iendo'.split(' '),pt:'s es a as o os e em am m mos ei ou ando endo indo'.split(' '),
 fr:'e s es x ée ées és é er ez ent ons ais ait aient ions iez a ai ont'.split(' '),ru:'а я ы и у ю е ой ей ом ем ам ям ами ями ах ях ов ев ть л ла ло ли ет ит ут ют ат ят ешь ишь ого его ому ему ый ий ая яя ое ее ые ие ым им ых их ую юю'.split(' '),
 ar:'ه ها هم ك ي نا ة ات ان ين ون ا ت وا ني كم'.split(' '),tl:'ng g'.split(' ')};
const VTAWL={ar:['وال','بال','لل','ال','و','ف','ب','ل','ك','س'],tl:['pinaka','napaka','nakaka','nagsi','magsi','nakapag','makapag','nagka','magka','naka','maka','paki','taga-','taga','nag-','mag-','nag','mag','pag','pang','ipag','ma','na','ka','pa','i','um','in'],de:['ge'],nl:['ge'],eo:['mal','ek','re','dis','for','sen','ge','bo','pra','eks','ĉiu'],ru:['по','с','при','за','у','вы','на','от','про','пере'],ja:['お','ご']};
const VTPRE={};
function vtPre(L){let p=VTPRE[L];if(p)return p;p=VTPRE[L]=new Map();const I=vtIndex(L),M=I.one.size?I.one:I.map||I.one;M.forEach((v,k)=>{if(k.length<2)return;const q=k.slice(0,2);let a=p.get(q);if(!a)p.set(q,a=[]);a.push(k)});return p}
function vtAkar(L,w,tr){if(L=='zh')return null;let x=vtNorm(w,L);if(x.length<2||/^[\p{N}]/u.test(x))return null;const I=vtIndex(L),M=I.one.size?I.one:I.map||I.one,ada=k=>vtArr(M.get(k)).filter(r=>!r.phv),V=new Set([x]);
 for(const a of VTAWL[L]||[])if(x.startsWith(a)&&x.length-a.length>=(L=='ar'?3:3))V.add(x.slice(a.length));
 if(L=='tl'){const m=/^([^aeiou]*)(?:um|in)(.{3,})$/.exec(x);if(m)V.add(m[1]+m[2]);for(const v of[...V]){const r=/^((?:[^aeiou]{0,2})[aeiou])\1/.exec(v);if(r)V.add(v.slice(r[1].length));if(/(?:hin|in|han|an)$/.test(v)&&v.length>5)V.add(v.replace(/(?:hin|in|han|an)$/,''))}}
 const skor=r=>{if(!tr)return 0;try{const gl=gmGloss(r.k),s=gl?gzvIdSpan(tr,gl,true):null;return s?(idAlts(gl.split('\u2016')[0]).some(q=>q.join(' ')==tr.slice(s[0][0],s[0][1]).toLowerCase())?2:1):0}catch(e){return 0}};
 const kerja=L=='en'&&/(?:ing|ed)$/.test(x),pilih=R=>R.map((r,i)=>[r,skor(r)+(kerja&&r.pos=='V'?.5:0),i]).sort((a,b)=>b[1]-a[1]||vtPrio(a[0])-vtPrio(b[0])||a[2]-b[2]);
 /* 1: lepas akhiran; tanpa kecocokan arti hanya diterima bila sisanya cukup panjang */
 for(const v of V)for(const e of['',...(VTAKH[L]||[]).slice().sort((a,b)=>b.length-a.length)]){if(e&&!v.endsWith(e))continue;const d=e?v.slice(0,-e.length):v;if(d.length<(L=='ko'?1:3)||d==x)continue;
  const T=[d];if(e)for(const t of({en:['e'],nl:[d.slice(-1)==d.slice(-2,-1)?'':null],eo:['i','o','a','e'],es:['ar','er','ir','o','a','e'],pt:['ar','er','ir','o','a','e'],fr:['er','ir','re','e'],de:['en','e'],ru:['ть','а','я','о','ый','ий','ь']}[L]||[]))if(t!=null)T.push(t?d+t:d.slice(0,-1));if(L=='tr'&&/[bdcğ]$/.test(d))T.push(d.slice(0,-1)+{b:'p',d:'t',c:'ç',ğ:'k'}[d.slice(-1)]);if(L=='en'&&/i$/.test(d))T.push(d.slice(0,-1)+'y');if(L=='en'&&d.slice(-1)==d.slice(-2,-1))T.push(d.slice(0,-1));
  for(const t of T){const R=ada(t);if(!R.length)continue;const q=pilih(R);if(q[0][1]>=1||!tr&&d.length>=(L=='ko'?2:5)||tr&&v==x&&e&&d.length>=(L=='ko'?2:5)&&d.length>=x.length*.75&&L!='ar'&&L!='tl')return{refs:q.map(y=>y[0]),akar:q[0][1]>=1?2:1}}}
 /* 2: awal kata sama + arti cocok */
 if(!tr)return null;let bs=null;for(const v of V){const C=vtPre(L).get(v.slice(0,2));if(!C)continue;for(const k of C){let p=2;const n=Math.min(k.length,v.length);while(p<n&&k[p]==v[p])p++;const mn=L=='ko'?2:3;if(L=='ja'&&k.length>v.length||p<mn||p<Math.min(k.length,v.length)*.6||p<Math.max(k.length,v.length)*.45)continue;if(bs&&p/Math.max(k.length,v.length)<=bs[0])continue;
   for(const r of ada(k)){const s=skor(r);if(s){bs=[p/Math.max(k.length,v.length),r,s];break}}}}
 return bs?{refs:[bs[1]],akar:2}:null}
/* nama orang/tempat: kata berhuruf besar yang juga ada (huruf besar) di terjemahan */
const vtNamaLatin=(w,tr)=>{if(!tr||!/^\p{Lu}/u.test(w)||w.length<2)return'';const d=w.replace(/['’].*$/,'').replace(/(?:n|s)$/,'');const m=[...String(tr).matchAll(/\p{Lu}[\p{L}]+/gu)].map(x=>x[0]).find(x=>x==w||x.startsWith(d)&&d.length>2&&x.length-w.length<2);return m||''};
/* arti kata tanpa kartu: {fw} glosarium, {g} kata dasar, {nm} nama */
const VTLC=new Map();
function vtLuar(L,w,tr){const key=L+'|'+w+'|'+(tr||''),h=VTLC.get(key);if(h)return h;let o={};const f=vtFWGet(L,w);if(f)o={fw:f};else{const nm=vtNamaLatin(w,tr);if(nm)o={nm};else{const g=vtAkar(L,w,tr);if(g)o={g}}}if(VTLC.size>4000)VTLC.clear();VTLC.set(key,o);return o}
const VTCT=new Map();
function vtAnnT(L,text,tr){const S0=vtAnn(L,text);if(!tr)return S0;const k=L+'|'+text+'|'+tr,h=VTCT.get(k);if(h&&h[0]===S0)return h[1];const r=vtUrut(S0,tr,L);if(VTCT.size>3000)VTCT.clear();VTCT.set(k,[S0,r]);return r}
function vtReset(){VTC.clear();VTCT.clear();VTLC.clear();try{VTGC.clear()}catch(e){}}

/* ---------------------------------------------------------------------------------------------
   3. PENGATURAN + HTML GARIS BAWAH
   --------------------------------------------------------------------------------------------- */
const VTLG=new Set(['zh','ja','de','nl','en','eo','fr','es',...BTL]);
function vtO(){const o=S.o;if(o.vtM==null)o.vtM='all';if(!Array.isArray(o.vtH))o.vtH=[];if(o.vtLab==null)o.vtLab=0;if(o.vtShp==null)o.vtShp=0;
 if(o.vtSp==null)o.vtSp=1;if(o.vtPA==null)o.vtPA=1;if(o.vtPR==null)o.vtPR=1;if(o.vtSt==null)o.vtSt=1;
 if(o.vtG==null)o.vtG=1;if(o.vtGM!='ai'&&o.vtGM!='est')o.vtGM='ver';if(!o.vtGMx||typeof o.vtGMx!='object')o.vtGMx={};return o}
function vtStat(k){try{return String(k).slice(0,4)=='phv:'?'n':libSt(k)}catch(e){return'n'}}
const VTS=new Map(),VTSK=new Map();let VTN=0;
function vtSid(L,text,tr,tg){const tgs=tg&&tg.length?tg.map(q=>(q.t||'')+(q.k||'')+'~'+(q.s||'')).join(','):'',key=L+'\u0001'+text+'\u0001'+(tr||'')+(tgs?'\u0001'+tgs:'');let id=VTSK.get(key);if(id)return id;
 if(VTS.size>5000){VTS.clear();VTSK.clear()}id=++VTN;VTSK.set(key,id);VTS.set(id,{L,text,tr:tr||'',tg:tg&&tg.length?tg:null});return id}
const vtLvLbl=r=>r&&r.lv?r.lv:'';
/* kalimat/teks -> HTML dengan <span class="vt t3 s-n"> di tiap kosakata yang dikenali */
/* ===== v8.11.5: SEMUA kata di teks bisa diketuk. Kata tanpa kartu dibungkus span.vx (ketuk tunggal); popup memakai glosarium kata fungsi bila ada.
   Tidak ada arti yang ditebak: kata di luar glosarium dan kamus hanya diberi popup «Belum ada di kamus» (ucapkan/salin). ===== */
const VTFWS={
de:'der=artikel «der»: yang (maskulin nominatif; juga feminin datif/genitif, jamak genitif)|die=artikel «die»: yang (feminin dan jamak)|das=artikel «das»: yang (netral); juga «itu»|den=artikel: yang (maskulin akusatif; jamak datif)|dem=artikel: yang (maskulin/netral datif)|des=artikel: dari yang (maskulin/netral genitif)|ein=sebuah / satu (maskulin/netral)|eine=sebuah / satu (feminin)|einen=sebuah / satu (maskulin akusatif)|einem=sebuah / satu (maskulin/netral datif)|einer=sebuah / satu (feminin datif/genitif)|eines=sebuah / satu (maskulin/netral genitif)|ich=saya|du=kamu|er=dia (laki-laki)|sie=dia (perempuan) / mereka; «Sie» huruf besar = Anda (sopan)|es=itu / dia (netral)|wir=kami / kita|ihr=kalian; juga «miliknya (perempuan) / milik mereka»|mich=saya (akusatif)|mir=kepada saya (datif)|dich=kamu (akusatif)|dir=kepada kamu (datif)|ihn=dia laki-laki (akusatif)|ihm=kepada dia (datif)|ihnen=kepada mereka (datif)|uns=kami / kita (akusatif/datif)|euch=kalian (akusatif/datif)|mein=milik saya|meine=milik saya|meinen=milik saya|meiner=milik saya|meinem=milik saya|dein=milik kamu|deine=milik kamu|seine=miliknya (laki-laki/netral)|seinen=miliknya (laki-laki/netral)|seinem=miliknya (laki-laki/netral)|seiner=miliknya (laki-laki/netral)|unser=milik kami|unsere=milik kami|ihre=miliknya (perempuan) / milik mereka|ihren=miliknya (perempuan) / milik mereka|sind=adalah (bentuk «sein» untuk wir/sie/Sie)|bin=adalah (bentuk «sein» untuk ich)|bist=adalah (bentuk «sein» untuk du)|seid=adalah (bentuk «sein» untuk ihr)|hast=punya / telah (bentuk «haben» untuk du)|kann=bisa / dapat (ich/er/sie/es)|kannst=bisa / dapat (du)|musst=harus (du)|im=«in dem»: di dalam|am=«an dem»: di / pada|zum=«zu dem»: ke / untuk|zur=«zu der»: ke / untuk|beim=«bei dem»: di dekat / saat|ins=«in das»: ke dalam|vom=«von dem»: dari|alle=semua|alles=semuanya|jeden=setiap (akusatif)|jeder=setiap / semua orang|diese=ini|dieser=ini|dieses=ini|diesem=ini|diesen=ini|keine=tidak ada / bukan|keinen=tidak ada / bukan|keinem=tidak ada / bukan|zwei=dua|drei=tiga|fünf=lima|zehn=sepuluh',
nl:'de=artikel «de»: yang (maskulin/feminin/jamak)|het=artikel «het»: yang (netral); juga «itu»|een=sebuah / satu|is=adalah (bentuk «zijn» untuk hij/zij/het)|zij=dia (perempuan) / mereka|wij=kami / kita|je=kamu; juga «milikmu»|jij=kamu (penekanan)|u=Anda (sopan)|ik=saya|hij=dia (laki-laki)|we=kami / kita|me=saya (objek)|ons=kami / kita (objek); juga «milik kami»|onze=milik kami|er=di sana; juga kata pengisi «ada»|heb=punya (bentuk «hebben» untuk ik)|ben=adalah (bentuk «zijn» untuk ik)|ga=pergi (bentuk «gaan» untuk ik)|kun=bisa (bentuk «kunnen» untuk je/jij setelah kata kerja)|kunt=bisa (bentuk «kunnen» untuk u)|geweest=pernah ada / sudah menjadi (participle «zijn»)|zo=begitu / seperti itu',
en:'a=sebuah / seorang|an=sebuah / seorang (sebelum bunyi vokal)|the=(artikel tentu) itu / yang disebutkan|yourself=dirimu sendiri',
ja:'を=penanda objek|が=penanda subjek|に=ke / di / pada|の=milik / penghubung kata benda|は=penanda topik|で=di / dengan / menggunakan|と=dan / dengan / kutipan|も=juga|へ=ke (arah)|から=dari / karena|まで=sampai|ので=karena|か=partikel tanya|ね=ya? / kan? (meminta persetujuan)|よ=penegas «lho»|な=akhiran sifat «na» / larangan|です=adalah (sopan)|だ=adalah (biasa)|ます=akhiran sopan|した=bentuk lampau «melakukan»|ない=tidak|たい=ingin|さん=sufiks sapaan sopan «Tuan/Nyonya»|お=awalan sopan|ご=awalan sopan|って=kutipan / informal «と»|て=bentuk-te (penyambung)|し=penyambung alasan|た=akhiran lampau|でしょう=mungkin / kan?|でしょうか=apakah ya? (tanya halus)|だろう=mungkin / pasti|だろうか=apakah ya?|でした=adalah (sopan, lampau)|だった=adalah (lampau)|ました=akhiran sopan lampau|ません=akhiran sopan negatif|ませんでした=akhiran sopan negatif lampau|ましょう=ayo / mari|じゃない=bukan|ではない=bukan|なら=kalau|こと=hal; pembentuk kata benda|もの=benda / sesuatu|よう=seperti; agar|だけ=hanya|より=daripada|など=dan lain-lain|のに=padahal|いる=ada; sedang (〜ている)|いた=ada; sedang (lampau)',
zh:'的=partikel kepemilikan/penjelas|了=partikel perubahan/selesai|在=di / sedang|是=adalah|和=dan|也=juga|不=tidak|我=saya|你=kamu|他=dia (laki-laki)|她=dia (perempuan)|们=akhiran jamak'};
const VTFW={};
/* 9.36.0: glosarium utama ada di database/kata_bantu.json (KBANTU: [bahasa, kata, arti]); VTFWS hanya cadangan. Arti berawalan «!» = menang atas kartu yang artinya tidak cocok dengan kalimat (nl en = dan). */
const VTFWU={};
function vtFWMap(L){let m=VTFW[L];if(!m){m=VTFW[L]=new Map();VTFWU[L]=new Set();const put=(k,v)=>{const u=v[0]=='!';if(u)v=v.slice(1);for(const q of[k,vtNorm(k,L)]){m.set(q,v);if(u)VTFWU[L].add(q)}};String(VTFWS[L]||'').split('|').forEach(x=>{const i=x.indexOf('=');if(i>0)m.set(x.slice(0,i),x.slice(i+1))});if(typeof KBANTU!='undefined')for(const r of KBANTU)if(r[0]==L)put(r[1],r[2])}return m}
const vtFWUtama=(L,w)=>{vtFWMap(L);const n=vtNorm(w,L);return VTFWU[L]&&(VTFWU[L].has(w)||VTFWU[L].has(n))};
function vtFWGet(L,w){const m=vtFWMap(L);return m.get(vtNorm(w,L))||m.get(w)||(L=='zh'&&vtNama(w,0)==w.length?'nama orang':'')}
VTFWS.tl='niya=-nya / oleh dia|namin=kami (milik / pelaku)|natin=kita (milik / pelaku)|nila=mereka (milik / pelaku)|ninyo=kalian (milik / pelaku)|nasa=ada di|tuwing=setiap (waktu)|kay=kepada / milik (orang)|kina=kepada (beberapa orang)|sina=penanda topik beberapa orang|nina=milik beberapa orang|rito=di sini|roon=di sana|nga=penegas; tolong|kang=kamu (ka + penghubung)|naman=penegas halus|din=juga|rin=juga|lang=hanya|'+'ang=penanda topik: «si / yang»|ng=milik / dari; penanda objek atau pelaku|sa=di / ke / dari / kepada|mga=penanda jamak|si=penanda topik nama orang|ay=penghubung bila topik di depan|na=sudah; penghubung kata|pa=masih|po=kata sopan|ba=apakah';
VTFWS.pt='está=(dia) sedang / berada (estar)|estou=(saya) sedang / berada (estar)|estão=(mereka) sedang / berada (estar)|estamos=(kami) sedang / berada (estar)|estava=waktu itu sedang / berada (estar)|estive=saya pernah berada (estar)|nos=kami / kita (objek); di (em + os)|me=saya (objek)|te=kamu (objek)|se=-lah; diri; jika|pelo=oleh / lewat (por + o)|pela=oleh / lewat (por + a)|por=oleh / demi / per|nas=di (em + as)|dos=dari (de + os)|das=dari (de + as)|aos=ke (a + os)|às=ke (a + as); pada pukul|deste=dari ini|desta=dari ini|neste=di ini|nesta=di ini|isto=ini|isso=itu|lhe=kepadanya|'+'o=artikel maskulin|a=artikel feminin; ke|os=artikel jamak maskulin|as=artikel jamak feminin|um=sebuah / seorang (maskulin)|uma=sebuah / seorang (feminin)|de=dari / milik|do=dari (de + o)|da=dari (de + a)|em=di|no=di (em + o)|na=di (em + a)|ao=ke (a + o)|à=ke (a + a)|e=dan|que=yang / bahwa';
VTFWS.tr='miyim=apakah saya|misin=apakah kamu|misiniz=apakah Anda|mısın=apakah kamu|mısınız=apakah Anda|muyum=apakah saya|musun=apakah kamu|musunuz=apakah Anda|müyüm=apakah saya|müsün=apakah kamu|müsünüz=apakah Anda|mıyım=apakah saya|değilim=saya bukan / tidak|değiliz=kami bukan / tidak|'+'mi=partikel tanya: apakah|mı=partikel tanya: apakah|mu=partikel tanya: apakah|mü=partikel tanya: apakah|de=juga|da=juga|ki=bahwa / yang';
VTFWS.ru='свой=milik sendiri|свою=milik sendiri|своя=milik sendiri|своё=milik sendiri|свои=milik sendiri|своего=milik sendiri|своей=milik sendiri|своих=milik sendiri|своим=milik sendiri|'+'бы=partikel pengandaian «akan / seandainya»|ли=partikel «apakah»|же=penegas|ко=ke / kepada|со=dengan|во=di / ke|об=tentang';
VTFWS.ar='كان=dulu / adalah (lampau, dia)|كانت=dulu / adalah (lampau, dia perempuan)|كنت=dulu saya / kamu|'+'ال=«the»: kata tentu|و=dan|قد=sudah (sebelum verba lampau)|ان=bahwa / sesungguhnya';
VTFWS.ko='마세요=jangan (-지 마세요)|마십시오=jangan (resmi)|'+'수=kemungkinan: -(으)ㄹ 수 있다 = bisa|거예요=akan (-(으)ㄹ 거예요)|것=hal / benda';
VTFWS.fr="moi=saya (bentuk tegas)|toi=kamu (bentuk tegas)|lui=dia (bentuk tegas); kepadanya|eux=mereka (bentuk tegas)|leur=milik mereka; kepada mereka|leurs=milik mereka|y=di sana; ke sana|le=artikel: si / sang (maskulin)|la=artikel: si / sang (feminin); «-nya»|les=artikel jamak; mereka (objek)|un=sebuah / seorang (maskulin)|une=sebuah / seorang (feminin)|des=beberapa; dari para|du=sebagian; dari (de+le)|de=dari / milik|à=di / ke / pada|au=ke / di (à+le)|aux=ke / kepada (à+les)|en=di / ke; darinya|dans=di dalam|sur=di atas / tentang|sous=di bawah|avec=dengan|sans=tanpa|pour=untuk|par=oleh / lewat|chez=di rumah / tempat|et=dan|ou=atau|où=di mana|mais=tetapi|donc=jadi|car=karena|que=bahwa / yang / apa|qui=siapa / yang|quand=kapan / ketika|comme=seperti|si=jika; ya (bantahan)|ne=penanda negasi (bersama pas)|pas=tidak|plus=lebih; tidak lagi|très=sangat|aussi=juga|je=saya|tu=kamu|il=dia (lk) / itu|elle=dia (pr)|on=kita / orang|nous=kami / kita|vous=Anda / kalian|ils=mereka|elles=mereka (pr)|me=saya (objek)|te=kamu (objek)|se=diri sendiri|y=di sana|ce=ini / itu|cette=ini / itu (feminin)|ces=ini / itu (jamak)|mon=-ku|ma=-ku (feminin)|mes=-ku (jamak)|ton=-mu|son=-nya|est=adalah|sont=adalah (jamak)";
VTFWS.es="el=artikel: si / sang (maskulin)|la=artikel: si / sang (feminin); «-nya»|los=artikel jamak (maskulin)|las=artikel jamak (feminin)|un=sebuah / seorang (maskulin)|una=sebuah / seorang (feminin)|de=dari / milik|del=dari (de+el)|a=ke / pada; penanda objek orang|al=ke (a+el)|en=di / dalam|con=dengan|sin=tanpa|para=untuk|por=karena / lewat / per|sobre=di atas / tentang|y=dan|o=atau|pero=tetapi|porque=karena|que=bahwa / yang|qué=apa|quién=siapa|cuando=ketika|dónde=di mana|como=seperti|si=jika|sí=ya|no=tidak|muy=sangat|más=lebih|también=juga|yo=saya|tú=kamu|él=dia (lk)|ella=dia (pr)|usted=Anda|nosotros=kami / kita|ustedes=kalian / Anda sekalian|ellos=mereka|ellas=mereka (pr)|me=saya (objek)|te=kamu (objek)|se=diri sendiri|lo=itu (objek)|le=kepadanya|mi=-ku|tu=-mu|su=-nya / mereka / Anda|este=ini (maskulin)|esta=ini (feminin)|ese=itu|hay=ada|es=adalah|son=adalah (jamak)|está=sedang / berada|estoy=saya sedang / berada";
/* token kata dalam teks: huruf+angka (ja/zh: segmentasi kata Intl bila ada, kalau tidak per huruf) */
function vtTokens(L,text){if(L=='zh'){const N=[];for(let i=0;i<text.length;i++){const n=vtNama(text,i);if(n){N.push({a:i,b:i+n});i+=n-1}}if(N.length){const R=vtTokens0(L,text).filter(t=>!N.some(n=>t.a<n.b&&t.b>n.a)).concat(N);for(const n of N)for(const t of vtTokens0(L,text))if(t.a<n.b&&t.b>n.a){if(t.a<n.a)R.push({a:t.a,b:n.a});if(t.b>n.b)R.push({a:n.b,b:t.b})}return R.sort((x,y)=>x.a-y.a)}}return vtTokens0(L,text)}
function vtTokens0(L,text){const out=[];if(L=='ja'||L=='zh'){let ok=false;try{if(typeof Intl!='undefined'&&Intl.Segmenter){for(const g of new Intl.Segmenter(L,{granularity:'word'}).segment(text))if(g.isWordLike)out.push({a:g.index,b:g.index+g.segment.length});ok=true}}catch(e){}if(!ok){const re=/[\p{L}\p{N}]/gu;let m;while((m=re.exec(text)))out.push({a:m.index,b:m.index+m[0].length})}}
 else{const re=/[\p{L}\p{N}\p{M}]+(?:['’\-][\p{L}\p{N}\p{M}]+)*/gu;let m;while((m=re.exec(text)))out.push({a:m.index,b:m.index+m[0].length})}return out}
/* HTML untuk celah [a,b) yang tak tertutup anotasi: tiap kata jadi span.vx (ketuk tunggal → popup) */
function vtGap(L,text,a,b,sid){if(a>=b)return'';const O=vtO();if(O.vtM=='off'||!VTLG.has(L))return esc(text.slice(a,b));let h='',p=a;
 for(const t of vtTokens(L,text)){if(t.b<=a)continue;if(t.a>=b)break;const x=Math.max(a,t.a),y=Math.min(b,t.b);h+=esc(text.slice(p,x))+`<span class=vx data-vx="${esc(text.slice(t.a,t.b))}" data-vl=${L}${sid?` data-vq=${sid}`:''} tabindex=0 role=button>${esc(text.slice(x,y))}</span>`;p=y}
 return h+esc(text.slice(p,b))}
function vtHtml0(L,text,x){text=String(text==null?'':text);const O=vtO();
 if(O.vtM=='off'||!text||!VTLG.has(L))return esc(text);
 const segs=vtAnnT(L,text,x&&x.tr);const sid=vtSid(L,text,x&&x.tr);if(!segs.length)return vtGap(L,text,0,text.length,sid);
 let h='',p=0;
 for(let i=0;i<segs.length;i++){const g=segs[i],r=g.refs[0];if(g.a<p)continue;
  const st=vtStat(r.k);
  if(O.vtH.indexOf(r.t)>=0||(O.vtM=='new'&&st=='m'))continue;
  h+=vtGap(L,text,p,g.a,sid);
  const cls='vt t'+r.t+' s-'+st+(g.g?' vsp'+(g.gn==0?' vsf':g.gn==g.gl-1?' vsl':''):(r.sp?' vsa':''));
  h+=`<span class="${cls}" data-vs=${sid} data-vi=${i} data-vk="${esc(r.k)}" data-lv="${esc(vtLvLbl(r))}" tabindex=0 role=button title="${esc(r.w)}${r.lv?' · '+esc(r.lv):''}${g.g?' (terpisah)':''}">${esc(text.slice(g.a,g.b))}</span>`;
  p=g.b}
 return h+vtGap(L,text,p,text.length,sid)}
/* 8.1.0: kosakata + grammar. Tanpa span grammar (opsi mati / tak ada) hasilnya IDENTIK dengan vtHtml0 (8.0.0). */
function vtHtml(L,text,x){text=String(text==null?'':text);const O=vtO();
 if(!vtGOn()||!text||!VTLG.has(L))return vtHtml0(L,text,x);
 let GS=[];try{GS=vtGShow(L,text,x)}catch(e){GS=[]}
 if(!GS.length)return vtHtml0(L,text,x);
 try{return vtHtmlG(L,text,x,GS,O)}catch(e){return vtHtml0(L,text,x)}}
/* baris "🔗 aufstehen ← stehe … auf" di bawah kalimat berisi kata kerja terpisah / frasa kata kerja */
function vtLinks(L,text,tr){const O=vtO();if(O.vtM=='off'||!O.vtSp||(L!='de'&&L!='nl'&&L!='en'))return'';
 const segs=vtAnn(L,text),seen=new Set(),out=[];let sid=0;
 segs.forEach((g,i)=>{if(!g.g||seen.has(g.g))return;seen.add(g.g);const r=g.refs[0];if(O.vtH.indexOf(r.t)>=0)return;
  if(!sid)sid=vtSid(L,text,tr);
  out.push(`<span class="vtlk t${r.t}" data-vs=${sid} data-vi=${i} tabindex=0 role=button>🔗 <b>${esc(r.w)}</b> <i>${esc(g.surf.join(' … '))}</i></span>`)});
 return out.length?`<div class=vtlks>${out.join('')}</div>`:''}
/* kata kerja terpisah yang menyatu di teks (aufstehe, opgeruimd) tidak punya pasangan: tetap diberi tanda ⇄ lewat kelas .vsa */

/* ---------------------------------------------------------------------------------------------
   3b. LEGENDA + TOMBOL PENGATURAN (dipakai di Pustaka dan pemutar)
   --------------------------------------------------------------------------------------------- */
function vtLevels(L){return((D.GL.find(x=>x[0]==L)||[0,0,0,[]])[3]||[]).filter(x=>x!='A0')}
function vtLegend(L){const O=vtO(),lv=vtLevels(L),big=L=='zh'?['HSK 1','HSK 2','HSK 3','HSK 4','HSK 5','HSK 6']:lv;
 return`<div class=vtleg role=group aria-label="Level kosakata">`+big.map(x=>{const t=vtTier(L,x);return`<button class="vtlg t${t}${O.vtH.indexOf(t)>=0?' off':''}" data-vt-a=tier data-v=${t} aria-pressed=${O.vtH.indexOf(t)<0} title="${esc(VTTN[t]||'')} — ketuk untuk ${O.vtH.indexOf(t)>=0?'menampilkan':'menyembunyikan'}"><i></i>${esc(x)}</button>`}).join('')+`</div>`}
function vtBar(L,open){const O=vtO(),sg=(n,ops)=>`<div class=seg2>${ops.map(([v,t])=>`<button class="${O[n]==v?'on':''}" data-vt-a=opt data-o=${n} data-v="${v}">${t}</button>`).join('')}</div>`;
 return`<div class=vtq><button class="chip${+O.vtG?' on':''}" data-vt-a=gq aria-pressed=${+O.vtG?'true':'false'} title="Tampilkan / sembunyikan penanda grammar di teks">🧩 Grammar ${+O.vtG?'ON':'OFF'}</button></div><details class=vtbar${open?' open':''} data-vtd=1><summary>🎨 Garis bawah level kosakata &amp; grammar <small>${O.vtM=='off'?'mati':O.vtM=='new'?'belum matang':'semua'} · G ${+O.vtG?(O.vtGM=='ai'?'AI':O.vtGM=='est'?'+perkiraan':'terverifikasi'):'mati'}</small></summary>`+
  `<small class=lbl>Kosakata yang digaris-bawahi</small>${sg('vtM',[['all','Semua kartu'],['new','Belum matang'],['off','Mati']])}`+
  `<small class=lbl>Level (ketuk untuk menyembunyikan)</small>${vtLegend(L)}`+
  `<small class=lbl>Tampilan</small><label class=fcl><span><input type=checkbox data-vt-c=vtLab${O.vtLab?' checked':''}> Tulis level kecil di atas kata</span></label>`+
  `<label class=fcl><span><input type=checkbox data-vt-c=vtShp${O.vtShp?' checked':''}> Beda pola garis per level (ramah buta warna)</span></label>`+
  `<label class=fcl><span><input type=checkbox data-vt-c=vtSt${O.vtSt?' checked':''}> Sorot kata yang sedang lemah / dipelajari</span></label>`+
  ((L=='de'||L=='nl'||L=='en')?`<label class=fcl><span><input type=checkbox data-vt-c=vtSp${O.vtSp?' checked':''}> Tampilkan baris kata kerja terpisah di bawah kalimat</span></label>`:'')+
  `<label class=fcl><span><input type=checkbox data-vt-c=vtPA${O.vtPA?' checked':''}> Jeda pemutar saat popup kata dibuka</span></label>`+
  `<label class=fcl><span><input type=checkbox data-vt-c=vtPR${O.vtPR?' checked':''}> Lanjutkan pemutar otomatis saat popup ditutup</span></label>`+
  `<small class=lbl>Grammar di teks <small>(garis atas bergelombang + lencana G)</small></small>${sg('vtG',[[1,'Tampil'],[0,'Mati']])}`+
  `<small class=lbl>Yang ditandai</small>${sg('vtGM',[['ai','Hanya tanda AI'],['ver','+ Terverifikasi pola'],['est','+ Perkiraan']])}`+
  `<label class=fcl><span>Sembunyikan grammar di atas levelku <select data-vt-sel=vtGMx style="width:auto"><option value=0>Tampilkan semua level</option>${vtLevels(L).map(x=>{const tt=vtTier(L,x);return`<option value=${tt}${+((O.vtGMx||{})[L]|0)==tt?' selected':''}>sampai ${esc(x)}</option>`}).join('')}</select></span></label>`+
  `<div class=vtleg2><span class="vgdemo gs-ai">AI ✓</span> pasti (ditandai AI) · <span class="vgdemo gs-ver">terverifikasi</span> cocok pola · <span class="vgdemo gs-est">perkiraan</span> pola longgar (titik-titik). Warna = level grammar; kosakata tetap garis bawah.</div>`+
  `<small>Warna garis = level kartu (hijau paling mudah → ungu paling sulit). Ketuk kata bergaris bawah untuk membuka kartunya; ketuk kata bergaris atas bergelombang (atau lencana G) untuk grammarnya.</small></details>`}
function vtApply(){if(typeof S=='undefined'||!S||!S.o)return;document.body.classList.toggle('vtlab',!!vtO().vtLab);document.body.classList.toggle('vtshp',!!vtO().vtShp);document.body.classList.toggle('vtnost',!vtO().vtSt)}
function vtRefresh(){vtApply();try{if(VP)setTimeout(vtMark,0)}catch(e){}try{if(typeof LP!='undefined'&&LP&&document.getElementById('stm')){lpNow();lpListR();lpSetR();lpChipsR()}}catch(e){}
 try{if(typeof tab!='undefined'&&tab=='lib')render()}catch(e){}}
document.addEventListener('toggle',e=>{if(e.target.dataset&&e.target.dataset.vtd)VTBO=e.target.open},true);let VTBO=false;

/* ---------------------------------------------------------------------------------------------
   4. POPUP KATA
   --------------------------------------------------------------------------------------------- */
let VP=null;
const vtPill=(L,lv)=>{const t=vtTier(L,lv);return lv?`<span class="vtpill t${t}"><i></i>${esc(lv)}${t?` <small>${esc(VTTN[t])}</small>`:''}</span>`:''};
const vtEnt=k=>{const c=K[base(k)],L=lang(k),es=c&&c[3][L]||[],e=es[ent(k)]||es[0]||null;return{c,L,e}};
function vtScale(L,t){return`<span class=vtsc aria-hidden=true>${[1,2,3,4,5,6].map(i=>`<i class="t${i}${i==t?' on':''}"></i>`).join('')}</span>`}
function vtSplitEx(s){const m=String(s||'').match(/^(.*?)\s*\(([^()]*)\)\s*$/);return m?{f:m[1],i:m[2]}:{f:String(s||''),i:''}}
const VTRULE={
 de:'Kata kerja terpisah (trennbares Verb): di klausa utama awalan lepas dan pindah ke ujung kalimat (<b>Ich stehe … auf</b>). Di klausa bawahan, partisip, dan infinitif dengan zu, awalan menyatu: <b>weil ich aufstehe · aufgestanden · aufzustehen</b>.',
 nl:'Scheidbaar werkwoord: di klausa utama partikel lepas dan pindah ke ujung klausa (<b>Ik sta … op</b>). Di klausa bawahan dan infinitif partikel menyatu (<b>omdat ik opsta · opstaan</b>); participle: <b>op·ge·staan → opgestaan</b>.',
 en:'Phrasal verb: partikel (up, off, out, on…) mengubah arti kata kerja. Bila objeknya kata ganti, partikel wajib dipisah (<b>turn it off</b>); bila objek berupa kata benda boleh dua cara (<b>turn off the light / turn the light off</b>).'};
function vtForms(r){const L=r.L,w=r.w;let f='';
 try{if(L=='de'&&typeof DX!='undefined')f=DX.v[w]||'';else if(L=='nl'&&typeof DXN!='undefined')f=DXN.v[w]||'';else if(L=='en')f=libEnDx('v',w)||'';else if(L=='fr'&&typeof DXF!='undefined')f=DXF.v[w]||'';else if(L=='es'&&typeof DXS!='undefined')f=DXS.v[w]||'';else if(L=='ru'&&typeof DXR!='undefined')f=DXR.v[w]||'';else if(L=='tl'&&typeof DXL!='undefined')f=DXL.v[w]||''}catch(e){}
 if(typeof kjTbl=='function'&&'ru tl tr ja ko'.split(' ').includes(L)){const h=(f||(L!='ru'&&L!='tl'))?kjTbl(L,w,f):'';if(h)return`<div class=vbw><b>Bentuk</b>${h}</div>`}
 if(!f)return'';const a=f.split(' · ').map(x=>x.trim());
 const lb=L=='de'?['er/sie/es','Präteritum','Perfekt']:L=='nl'?['hij/zij','imperfectum','voltooid']:['bentuk','',''];
 if((L=='de'||L=='nl')&&typeof kjTbl=='function'){const h=kjTbl(L,w,f);if(h)return`<div class=vbw><b>Bentuk</b>${h}</div>`}
 if(L=='fr'||L=='es')return`<div class=vbw><b>Bentuk</b>${vbTbl(f,w,L)}</div>`;
 if(L=='en'||L=='ru'||L=='tl')return`<div class=vtfm><b>Bentuk</b> ${esc(a.join(' · '))}</div>`;
 return`<div class=vtfm>${a.map((x,i)=>`<span><small>${lb[i]||''}</small> ${esc(x)}</span>`).join('')}</div>`}
/* ---- 8.3.1 Kartu Kata: sheet 3 ukuran (Intip/Setengah/Penuh), popover di layar lebar ---- */
let VTZ=1,VTD=null,VTT=null;
const vtWide=()=>{try{return matchMedia('(min-width:700px)').matches}catch(e){return false}};
const VTST=['Belum','Dipelajari','Hafal'];
const vtAc=(id,t,b)=>b?`<details class=vtd data-d=${id}><summary>${t}</summary><div class=vtdb>${b}</div></details>`:'';
const vtStG=k=>`<div class=vtst role=group aria-label="Status kartu"><small>Status kartu</small>${VTST.map((t,v)=>`<button class="${(S.p[k]|0)==v?'on':''}" data-vt-a=st data-v=${v}>${t}</button>`).join('')}</div>`;
const vtChip=k=>k?`<span class="vtchip s${S.p[k]|0}" id=vtStC>${VTST[S.p[k]|0]}</span>`:'';
const vtHd=(inner,say)=>`<div class=vth><div class=vtw>${inner}</div><div class=vtbt>${say?`<button class="mini vtsay" data-vt-a=say data-v=w aria-label="Ucapkan">🔊</button><button class=mini data-vt-a=slow data-v=w aria-label="Ucapkan pelan">🐢</button>`:''}<button class=mini data-vt-a=close aria-label=Tutup>✕</button></div></div>`;
const vtTrHtml=(sn,P)=>sn.tr?(P.tr?`<div class=idn>${esc(sn.tr)}</div>`:`<button class=mini data-vt-a=tr>👁 Lihat arti kalimat</button>`):'';
const vtLibAc=(k,L)=>{try{if(!k||!S.lib||!S.lib.some(t=>t.L==L))return''}catch(e){return''}return vtAc('lib','Contoh lain di Pustaka',`<div class=vtlib data-k="${esc(k)}" data-l=${L}><small>Memuat…</small></div>`)};
function vtPopHtml(){const P=VP;if(!P)return'';if(P.kind=='g')return vtGPopHtml();if(P.kind=='o')return vtOPopHtml();const sn=VTS.get(P.sid);if(!sn)return'';const segs=vtAnnT(sn.L,sn.text,sn.tr),g=segs[P.i];if(!g)return'';
 const L=sn.L,refs=g.refs.filter((r,i,a)=>a.findIndex(x=>x.w==r.w&&x.lv==r.lv&&x.pos==r.pos)==i),r=refs[Math.min(P.c,refs.length-1)]||g.refs[0];
 const isP=String(r.k).slice(0,4)=='phv:',en=isP?{c:null,e:null}:vtEnt(r.k),e=en.e,rd=e&&e[1]?e[1]:'';
 const surf=g.g?g.surf.join(' … '):sn.text.slice(g.a,g.b),isSepRef=!!(r.sp||(r.ph&&L=='en')),ex=e?vtSplitEx(e[2]):(r.ex?{f:r.ex[0],i:r.ex[1]}:{f:'',i:''});
 let h=vtHd(`<span class="vts t${r.t}">${esc(surf)}</span>${rd?` <span class=vtr>${esc(rd)}</span>`:''}`,1);
 h+=`<div class=vtmeta>${vtPill(L,r.lv||'')}${vtScale(L,r.t)}<span class=vtpos>${esc(VTPOS[r.pos]||'')}</span>${isP?'<span class=vtpos>Phrasal Verb</span>':vtChip(r.k)}<span id=vtPos class=vtposn></span></div>`;
 const mean=isP?r.m:(en.c?en.c[2]:r.m);
 h+=`<div class=vtmean>${esc(mean||'')}</div>`;
 const lem=esc(r.w);let cx='';
 if(g.g)cx=`Dalam kalimat ini: <b>${esc(surf)}</b> = <b>${lem}</b> (bagian terpisah)`;else if(r.w&&r.w!=surf)cx=`Dalam kalimat ini: <b>${esc(surf)}</b> — bentuk dari <b>${lem}</b>`;
 if(cx)h+=`<div class=vtctx>${cx}</div>`;
 h+='<div class=vtmore>';
 if(e&&e[4])h+=`<div class=vtnote>${esc(e[4])}</div>`;
 if(!isP)h+=vtStG(r.k);
 if(g.g||(r.sp&&!g.g)||(isP&&g.g)){
  const nm=L=='en'?'Phrasal verb':L=='de'?'Trennbares Verb':'Scheidbaar werkwoord';
  h+=vtAc('rule',`🔗 ${nm} <small>${g.g?esc(g.surf.join(' … '))+' = '+lem:'menyatu: '+lem}</small>`,`<div class=vtrule>${VTRULE[L]||''}</div>`+(g.g&&g.rel?'<small>Partikel agak jauh dari kata kerjanya.</small>':''))}
 let fm='';try{fm=isP?'':vtForms(r)}catch(x){}h+=vtAc('form','Bentuk kata',fm);
 h+=vtAc('ex','Contoh',ex.f?`<div class=vtex><div class=eo>${esc(ex.f)} <button class=mini data-vt-a=say data-v=ex aria-label="Ucapkan contoh">🔊</button></div>${ex.i?`<div class=idn>${esc(ex.i)}</div>`:''}</div>`:'');
 h+=vtAc('sn','Kalimat &amp; arti',`<div class=vtsn><div class=eo>${esc(sn.text)}</div><span id=vtTr>${vtTrHtml(sn,P)}</span> <button class=mini data-vt-a=say data-v=s>🔊 Ucapkan kalimat</button></div>`);
 let gov=[];try{gov=vtGOver(sn,g)}catch(x){gov=[]}
 if(gov.length)h+=vtAc('gr','Grammar di bagian ini',`<div class=vtalt>${gov.slice(0,3).map(o=>`<button data-vt-a=g2 data-v=${o.i}>🧩 <b>${esc(String((GK[o.s.k]||[])[4]||o.s.k).slice(0,36))}</b> ${o.s.lv?`<span class="vtpill t${o.s.t}"><i></i>${esc(o.s.lv)}</span>`:''}${o.s.src=='est'?' <small>perkiraan</small>':''}</button>`).join('')}</div>`);
 if(refs.length>1)h+=vtAc('alt',`Cocok juga dengan… <small>${refs.length-1} kata</small>`,`<div class=vtalt>${refs.map((x,i)=>i==Math.min(P.c,refs.length-1)?'':`<button data-vt-a=cand data-v=${i}><b>${esc(x.w)}</b> ${x.lv?`<span class="vtpill t${x.t}"><i></i>${esc(x.lv)}</span>`:''} <small>${esc((String(x.k).slice(0,4)=='phv:'?x.m:(K[base(x.k)]||[])[2])||'')}</small></button>`).join('')}</div>`);
 if(!isP)h+=vtLibAc(r.k,L);
 return h+'</div>'}
function vtOMean(L,w,tr){const g=vtFWGet(L,w);if(g)return{m:g,c:'Kata fungsi (artikel, kata ganti, partikel, bentuk kata kerja bantu) — tidak punya kartu sendiri.'};
 if(/^\p{N}+$/u.test(w))return{m:'Angka',c:'Bilangan; tidak perlu kartu.'};
 if((L=='ja'||L=='zh')&&/^[A-Za-z]+$/.test(w))return{m:'Teks Latin',c:'Kata asing atau romanisasi di dalam teks; bukan kata bahasa ini.'};
 if(L=='ja'&&/^[ぁ-ゟ]{1,2}$/.test(w))return{m:'Potongan kata / akhiran',c:'Kana pendek ini biasanya bagian konjugasi atau okurigana, bukan kata mandiri.'};
 if(tr!==undefined){const o=vtLuar(L,w,tr);if(o.nm)return{m:o.nm,c:'Nama orang atau tempat.'};if(o.g){const r=o.g.refs[0];return{m:String((K[base(r.k)]||[])[2]||r.m||''),c:'Kemungkinan bentuk dari '+r.w+'.',r}}}
 return{m:'Belum ada di kamus',c:'Kata ini tidak punya kartu. Kamu masih bisa mengucapkan atau menyalinnya.'}}
function vtOPopHtml(){const P=VP,o=vtOMean(P.L,P.word,P.ktr||'');return vtHd(`<span class="vts t0">${esc(P.word)}</span>`,1)+`<div class=vtmeta><span class=vtpos>${esc((typeof LN!='undefined'&&LN[P.L])||P.L)}</span><span id=vtPos class=vtposn></span></div><div class=vtmean>${esc(o.m)}</div><div class=vtctx>${esc(o.c)}</div>`}
function vtKeyNow(){const P=VP;if(!P)return'';if(P.kind=='g'){const C=vtGCur();return C?C.c.k:''}const C=vtCur();return C&&String(C.r.k).slice(0,4)!='phv:'?C.r.k:''}
function vtCanPlay(){try{const el=VP&&VP.el,s=el&&el.closest&&el.closest('.rds');return!!(s&&s.querySelector('[data-rd=go],[data-a=libgo]'))}catch(e){return false}}
function vtFootHtml(){const P=VP;if(!P)return'';const nv=(d,l,a)=>`<button class=vtnv data-vt-a=${d} aria-label="${a}">${l}</button>`;let main='',mn='';
 if(P.kind=='o')main=`<button data-vt-a=say data-v=w>🔊 Ucapkan</button><button data-vt-a=copy>📋 Salin</button><button data-vt-a=newcard>＋ Kartu baru</button>`;
 else{const k=vtKeyNow(),s=k?S.p[k]|0:0,g=P.kind=='g',lk=k&&!g?((vtO().vtLk||{})[base(k)]|0):0,C=g?null:vtCur(),isP=C&&String(C.r.k).slice(0,4)=='phv:';
  main=(k?`<button id=vtLn class="${s?'on':''}" data-vt-a=learn>${s?'✓ '+VTST[s]:'＋ Pelajari'}</button>`:'')+(vtCanPlay()?`<button data-vt-a=play>▶ Putar dari sini</button>`:'')+`<button id=vtMb data-vt-a=more aria-expanded=false aria-label="Lainnya">⋯</button>`;
  mn=`<button data-vt-a=copy>📋 Salin</button>`+(isP?'':g?`<button data-vt-a=gopen>📚 Buka kartu grammar</button>`:`<button data-vt-a=card>📚 Buka kartu</button>`)+(isP?'':`<button data-vt-a=find>🔎 Teks lain</button>`)+(lk>=3&&!s&&!g?`<button data-vt-a=learn>＋ Tambah ke latihan <small>(dicari ${lk}×)</small></button>`:'')}
 return`<div class=vtmn id=vtMn hidden>${mn}</div><div class=vtrow>${nv('prev','‹','Kata sebelumnya')}${main}${nv('next','›','Kata berikutnya')}</div>`}
function vtPopEl(){let p=document.getElementById('vtp');if(!p){p=document.createElement('div');p.id='vtp';p.className='vtp vz1';p.setAttribute('role','dialog');p.setAttribute('aria-modal','false');p.setAttribute('aria-label','Kartu Kata');
 p.innerHTML='<div class=vtgrip role=separator aria-orientation=horizontal aria-label="Ubah ukuran kartu (seret)" tabindex=0><i></i></div><div class=vtbd id=vtBd aria-live=polite></div><div class=vtft id=vtFt></div>';document.body.appendChild(p)}return p}
function vtMark(){document.querySelectorAll('.vt-on').forEach(x=>x.classList.remove('vt-on'));const P=VP;if(!P||P.kind=='o')return;
 const sn=VTS.get(P.sid);if(!sn)return;
 if(P.kind=='g'){document.querySelectorAll('.vg[data-gs="'+P.sid+'"][data-gi="'+P.i+'"]').forEach(x=>x.classList.add('vt-on'));return}
 const g=vtAnnT(sn.L,sn.text,sn.tr)[P.i];if(!g)return;
 document.querySelectorAll('.vt[data-vs="'+P.sid+'"]').forEach(x=>{const o=vtAnnT(sn.L,sn.text,sn.tr)[+x.dataset.vi];if(o&&(+x.dataset.vi==P.i||(g.g&&o.g==g.g)))x.classList.add('vt-on')})}
function vtSpacer(sc,h){try{let s=document.getElementById('vtsp');if(!h){if(s)s.remove();return}if(!s){s=document.createElement('div');s.id='vtsp';s.setAttribute('aria-hidden','true')}s.style.height=h+'px';(sc&&sc!==document.body?sc:document.body).appendChild(s)}catch(e){}}
/* gulirkan kata terpilih ke area di atas sheet (tanpa padding body; spacer sementara hanya bila halaman tak cukup panjang) */
function vtReveal(){try{const P=VP,el=P&&P.el,p=document.getElementById('vtp');if(!el||P.kind=='o'||!p||vtWide()||!el.getBoundingClientRect||!document.body.contains(el))return;
 const st=p.getBoundingClientRect().top,r=el.getBoundingClientRect();let sc=el.parentElement;
 while(sc&&sc!==document.body&&sc!==document.documentElement){const o=getComputedStyle(sc).overflowY;if((o=='auto'||o=='scroll')&&sc.scrollHeight>sc.clientHeight+1)break;sc=sc.parentElement}
 const win=!sc||sc===document.body||sc===document.documentElement,top0=win?0:sc.getBoundingClientRect().top,hd=document.getElementById('rdhd'),hh=hd&&(win||sc.contains(hd))?hd.offsetHeight:0,lim=top0+hh+8;
 let d=0;if(r.bottom>st-14)d=Math.min(r.bottom-(st-14),r.top-lim);else if(r.top<lim)d=r.top-lim;
 if(Math.abs(d)<3)return;const cur=win?scrollY:sc.scrollTop,max=win?document.documentElement.scrollHeight-innerHeight:sc.scrollHeight-sc.clientHeight;
 if(d>0&&cur+d>max)vtSpacer(win?null:sc,Math.ceil(cur+d-max)+6);
 if(win)scrollTo({top:cur+d,behavior:'smooth'});else sc.scrollTo({top:cur+d,behavior:'smooth'})}catch(e){}}
function vtPlace(){try{const p=document.getElementById('vtp'),P=VP;if(!p||!P)return;if(!vtWide()||!P.el||!P.el.getBoundingClientRect||P.kind=='o'&&!P.el.getBoundingClientRect){p.style.removeProperty('--px');p.style.removeProperty('--py');return}
 const r=P.el.getBoundingClientRect(),W=innerWidth,H=innerHeight,ph=p.offsetHeight||300,x=Math.min(Math.max(8,r.left),W-388),y=(H-r.bottom>=ph+16||r.top<ph+16)?Math.min(r.bottom+8,Math.max(8,H-ph-8)):Math.max(8,r.top-ph-8);
 p.style.setProperty('--px',x+'px');p.style.setProperty('--py',y+'px')}catch(e){}}
function vtSz(n){const P=VP;if(!P)return;n=Math.max(1,Math.min(3,n|0));P.z=VTZ=n;const p=document.getElementById('vtp');if(!p)return;p.className='vtp vz'+n;
 if(n>=2&&p.querySelectorAll)p.querySelectorAll('.vtd[data-d=ex],.vtd[data-d=sn]').forEach(d=>{d.open=true});
 setTimeout(vtReveal,260)}
function vtDraw(){const P=VP;let p=document.getElementById('vtp');if(!P){if(p)p.remove();vtSpacer(null,0);vtSheetClose();try{document.body.classList.remove('vtpo')}catch(e){}return}
 p=vtPopEl();const bd=(p.querySelector&&p.querySelector('.vtbd'))||p,ft=p.querySelector&&p.querySelector('.vtft');
 p.className='vtp vz'+(P.z||VTZ||1)+(P.kind=='o'?' vto':'');const keep=bd.scrollTop;bd.innerHTML=vtPopHtml();bd.scrollTop=P.keepTop?keep:0;if(ft)ft.innerHTML=vtFootHtml();vtMark();
 if((P.z||1)>=2&&bd.querySelectorAll)bd.querySelectorAll('.vtd[data-d=ex],.vtd[data-d=sn]').forEach(d=>{d.open=true});
 const all=vtList(),cur=document.querySelector('.vt-on'),ix=all.indexOf(cur),pos=document.getElementById('vtPos');if(pos&&all.length&&P.kind!='o')pos.textContent=(ix>=0?ix+1:'–')+' / '+all.length;
 vtPlace();setTimeout(vtReveal,30)}
/* pembaruan parsial: tanpa innerHTML penuh */
function vtStUI(){const k=vtKeyNow();if(!k)return;const s=S.p[k]|0;
 document.querySelectorAll('#vtp .vtst button,#vtl .vtst button').forEach(b=>b.classList.toggle('on',+b.dataset.v==s));
 const c=document.getElementById('vtStC');if(c){c.textContent=VTST[s];c.className='vtchip s'+s}
 const l=document.getElementById('vtLn');if(l){l.textContent=s?'✓ '+VTST[s]:'＋ Pelajari';l.classList.toggle('on',!!s)}}
function vtTrUI(){const P=VP,sn=P&&VTS.get(P.sid),e=document.getElementById('vtTr');if(!sn||!e){vtDraw();return}e.innerHTML=vtTrHtml(sn,P)}
function vtRoot(el){return(el&&el.closest&&el.closest('.lpn,.lpl,.lbd,.lbi,.sli,.vtex,.card,.stm,.rdm'))||document.body}
function vtList(){const el=VP&&VP.el&&document.body.contains(VP.el)?VP.el:document.querySelector('.vt-on');const root=VP&&VP.root&&document.body.contains(VP.root)?VP.root:vtRoot(el);
 return[...root.querySelectorAll('.vt,.vg')].filter((x,i,a)=>{if(/\bvsc\b/.test(x.className))return false;
  if(x.classList&&x.classList.contains('vg')){return!a.some(y=>y!==x&&y.classList.contains('vg')&&y.dataset.gs==x.dataset.gs&&y.dataset.gi==x.dataset.gi&&a.indexOf(y)<i)}
  const f=a.find(y=>y.dataset.vs==x.dataset.vs&&y.dataset.vk==x.dataset.vk&&y.dataset.vi!=x.dataset.vi&&/\bvsp\b/.test(x.className)&&/\bvsp\b/.test(y.className));return!f||+f.dataset.vi>+x.dataset.vi})}
const vtElP=el=>el.classList&&el.classList.contains('vg')?{kind:'g',sid:+el.dataset.gs,i:+el.dataset.gi}:{kind:'w',sid:+el.dataset.vs,i:+el.dataset.vi};
function vtPause(){try{if(vtO().vtPA&&typeof LP!='undefined'&&LP&&LP.playing){lpPause();return 1}}catch(e){}return 0}
function vtCount(){const C=vtCur();if(!C||String(C.r.k).slice(0,4)=='phv:')return;const O=vtO(),m=O.vtLk||(O.vtLk={}),b=base(C.r.k);m[b]=(m[b]|0)+1}
function vtOpen(el){const E=vtElP(el),sid=E.sid,i=E.i;if(!VTS.get(sid))return;
 const rs=VP?VP.rs:vtPause();
 VP={kind:E.kind,sid,i,c:0,tr:0,el,root:vtRoot(el),z:VP?VP.z:1,rs:rs||0};try{vtCount()}catch(e){}vtDraw()}
function vtOpenO(w,L,el){const rs=VP?VP.rs:vtPause(),sn=el&&el.dataset&&VTS.get(+el.dataset.vq);VP={kind:'o',word:w,L,ktr:sn&&sn.tr||'',c:0,tr:0,el,root:vtRoot(el),z:VP?VP.z:1,rs:rs||0};vtDraw()}
function vtClose(nr){const rs=VP&&VP.rs;VP=null;vtDraw();
 if(rs&&!nr&&vtO().vtPR!==0){try{if(typeof LP!='undefined'&&LP&&!LP.playing)lpSpeak()}catch(e){}}}
function vtStep(d){const all=vtList();if(!all.length)return;const cur=document.querySelector('.vt-on'),ix=all.indexOf(cur);let n=ix<0?(d>0?0:all.length-1):(ix+d+all.length)%all.length;const el=all[n];
 VP=Object.assign(vtElP(el),{c:0,tr:0,el,root:VP&&VP.root,z:VP?VP.z:VTZ,rs:VP?VP.rs:0});try{vtCount()}catch(e){}vtDraw();try{if(vtWide())el.scrollIntoView({block:'center',behavior:'smooth'})}catch(e){}}
function vtSwipe(dx,dy,st){if(!VP)return false;const ax=Math.abs(dx),ay=Math.abs(dy);
 if(ax>56&&ax>ay*1.5){vtStep(dx<0?1:-1);return'h'}
 if(dy>70&&ay>ax*1.5&&!st){if((VP.z||1)>1)vtSz(VP.z-1);else vtClose();return'v'}return false}
function vtSay(t,L,slow){if(!slow){try{say(t,L)}catch(e){}return}
 try{if(!canSay())return toast('Perangkat ini belum mendukung suara.');const r=ttsVoice(L);speechSynthesis.cancel();const u=new SpeechSynthesisUtterance((typeof ttsClean=='function'?ttsClean(t,L):String(t)).replace(/[~〜]/g,'').trim());u.lang=r.v?r.v.lang:r.lc;if(r.v)u.voice=r.v;u.rate=Math.max(.35,+(ttsRate()*.6).toFixed(2));speechSynthesis.speak(u)}catch(e){}}
function vtSheet(t,h){vtSheetClose();const d=document.createElement('div');d.id='vtl';d.className='vtl';d.setAttribute('role','dialog');d.setAttribute('aria-label',t);d.innerHTML=`<div class=vtlh><button class=vtbk data-vt-a=sback>← Kembali</button><b>${esc(t)}</b></div><div class=vtlb>${h}</div>`;document.body.appendChild(d)}
function vtSheetClose(){try{const d=document.getElementById('vtl');if(d)d.remove()}catch(e){}}
function vtHitRows(k,L,max){const rows=[];(S.lib||[]).forEach(it=>{if(it.L!=L)return;let H=[];try{H=libHits(it,k)}catch(e){}if(H.length)rows.push({it,H})});rows.sort((a,b)=>b.H.length-a.H.length);return rows}
const vtHitEl=(it,h,k,L)=>`<div class=lbs data-vt-a=jump data-id="${esc(it.id)}" data-v=${h.g} role=button tabindex=0><small>${esc(it.t)} · kalimat ${h.g+1}</small><div class=eo>${libHL(h.f,k,L)}</div><span class=lbgo>▶ Putar dari sini</span></div>`;
function vtLibFill(box){if(!box||box.dataset.done)return;box.dataset.done=1;const k=box.dataset.k,L=box.dataset.l;const rows=vtHitRows(k,L);
 if(!rows.length){box.innerHTML='<small>Belum ada kalimat di Pustaka yang memuat kata ini.</small>';return}
 const tot=rows.reduce((a,x)=>a+x.H.length,0);let out=[];rows.forEach(({it,H})=>{if(out.length<2)H.slice(0,2-out.length).forEach(h=>out.push(vtHitEl(it,h,k,L)))});
 box.innerHTML=out.join('')+(tot>2?`<button class=mini data-vt-a=finds>Lihat semua (${tot} kalimat)</button>`:'')}
function vtFindSheet(k,L){const rows=vtHitRows(k,L);vtSheet('Teks lain',rows.length?rows.slice(0,12).map(({it,H})=>`<div class="card vtfr"><b>${esc(it.t)}</b> <small>${H.length} kalimat</small>${H.slice(0,2).map(h=>vtHitEl(it,h,k,L)).join('')}</div>`).join(''):'<p class=gsub>Belum ada teks di Pustaka yang memuat kata ini.</p>')}
function vtCardSheet(C){const r=C.r,en=vtEnt(r.k),e=en.e,rd=e&&e[1]?e[1]:'',m=(K[base(r.k)]||[])[2]||r.m||'',ex=e?vtSplitEx(e[2]):{f:'',i:''};
 vtSheet('Kartu: '+r.w,`<div class=vtw><span class="vts t${r.t}">${esc(r.w)}</span>${rd?` <span class=vtr>${esc(rd)}</span>`:''}</div><div class=vtmeta>${vtPill(C.sn.L,r.lv||'')}${vtScale(C.sn.L,r.t)}<span class=vtpos>${esc(VTPOS[r.pos]||'')}</span></div><div class=vtmean>${esc(m)}</div>${e&&e[4]?`<div class=vtnote>${esc(e[4])}</div>`:''}${ex.f?`<div class=vtex><div class=eo>${esc(ex.f)}</div>${ex.i?`<div class=idn>${esc(ex.i)}</div>`:''}</div>`:''}${vtStG(r.k)}<div class=vtact><button data-vt-a=cardfull>📚 Buka di tab Kartu <small>(menutup Studio)</small></button></div>`)}
const vtStudio=()=>{try{return typeof LP!='undefined'&&LP&&!!document.getElementById('stm')}catch(e){return false}};
function vtWordAt(x,y,L){let n,o;try{if(document.caretPositionFromPoint){const c=document.caretPositionFromPoint(x,y);if(c){n=c.offsetNode;o=c.offset}}else if(document.caretRangeFromPoint){const r=document.caretRangeFromPoint(x,y);if(r){n=r.startContainer;o=r.startOffset}}}catch(e){}
 if(!n||n.nodeType!=3)return'';const t=n.nodeValue;
 if(L=='ja'||L=='zh'){try{if(typeof Intl!='undefined'&&Intl.Segmenter){for(const s of new Intl.Segmenter(L,{granularity:'word'}).segment(t))if(o>=s.index&&o<=s.index+s.segment.length)return s.isWordLike?s.segment:''}}catch(e){}return/[\p{L}]/u.test(t[o]||'')?t[o]:''}
 const re=/[\p{L}\p{M}\p{N}'’-]/u;let a=Math.min(o,t.length),b=a;if(a>0&&!re.test(t[a]||'')&&re.test(t[a-1]))a--,b--;while(a>0&&re.test(t[a-1]))a--;while(b<t.length&&re.test(t[b]))b++;return t.slice(a,b).replace(/^[-'’]+|[-'’]+$/g,'')}
function vtCur(){const P=VP,sn=P&&VTS.get(P.sid);if(!sn||P.kind=='g')return null;const g=vtAnnT(sn.L,sn.text,sn.tr)[P.i];if(!g)return null;
 const refs=g.refs.filter((r,i,a)=>a.findIndex(x=>x.w==r.w&&x.lv==r.lv&&x.pos==r.pos)==i);return{sn,g,r:refs[Math.min(P.c,refs.length-1)]||g.refs[0]}}
function vtSetStatus(k,v){if(v)S.p[k]=v;else delete S.p[k];try{fcFS(k)}catch(e){}try{save()}catch(e){}
 document.querySelectorAll('.vt[data-vk="'+CSS.escape(k)+'"]').forEach(x=>{x.classList.remove('s-n','s-w','s-m');x.classList.add('s-'+vtStat(k))})}
document.addEventListener('click',e=>{
 const xo=e.target.closest&&e.target.closest('.vx');if(xo&&xo.dataset.vx){e.preventDefault();e.stopPropagation();vtOpenO(xo.dataset.vx,xo.dataset.vl,xo);return}
  const w=e.target.closest&&e.target.closest('.vt,.vtlk,.vg');
 if(w&&(w.dataset.vs||w.dataset.gs)){e.preventDefault();e.stopPropagation();vtOpen(w);return}
 const b=e.target.closest&&e.target.closest('[data-vt-a]');
 if(b){e.stopPropagation();const a=b.dataset.vtA,v=b.dataset.v;
  if(a=='opt'){const O=vtO();O[b.dataset.o]=v;try{save()}catch(x){}vtRefresh();return}
  if(a=='tier'){const O=vtO(),t=+v,i=O.vtH.indexOf(t);if(i>=0)O.vtH.splice(i,1);else O.vtH.push(t);try{save()}catch(x){}vtRefresh();return}
  if(a=='gq'){const O=vtO();O.vtG=+O.vtG?0:1;try{save()}catch(x){}document.querySelectorAll('.vgq').forEach(b=>{b.classList.toggle('on',!!O.vtG);b.setAttribute('aria-pressed',!!O.vtG)});vtRefresh();return}
  if(a=='close'){vtClose();return}
  if(a=='sback'){vtSheetClose();return}
  if(a=='more'){const m=document.getElementById('vtMn');if(m){m.hidden=!m.hidden;b.setAttribute('aria-expanded',!m.hidden)}return}
  if(a=='jump'){const it=(S.lib||[]).find(x=>x.id==b.dataset.id);if(it){const g=+v;if(VP)VP.rs=0;vtClose(1);try{lpOpen(it,g)}catch(x){}}return}
  if(a=='finds'){const bx=b.closest('.vtlib');if(bx)vtFindSheet(bx.dataset.k,bx.dataset.l);return}
  if(a=='learn'){const k=vtKeyNow();if(!k)return;const s0=S.p[k]|0,nm=VP&&VP.kind=='g'?'grammar':((vtCur()||{r:{w:''}}).r.w);
   if(s0==0){vtSetStatus(k,1);try{navigator.vibrate&&navigator.vibrate(12)}catch(x){}vtStUI();vtNote('＋ Dipelajari: '+nm,()=>{vtSetStatus(k,0);vtStUI()})}
   else{vtSetStatus(k,0);vtStUI();vtNote('Dikembalikan ke Belum',()=>{vtSetStatus(k,s0);vtStUI()})}return}
  if(a=='play'){vtPlay();return}
  if(VP&&VP.kind=='o'&&a=='newcard'){const w=VP.word,L=VP.L;let cx='';try{const el=VP.el&&VP.el.closest&&VP.el.closest('.lpf,.lpfc,.rdq,.lpl,.lbd,.lbi');cx=el?el.textContent.trim().slice(0,200):''}catch(x){}vtClose();try{xcOpen({tab:'t',L,pre:{L,w,e:cx}})}catch(x){}return}
  if(VP&&VP.kind=='o'&&/^(say|slow|copy)$/.test(a)){if(a=='say'||a=='slow')vtSay(VP.word,VP.L,a=='slow');else if(a=='copy'){try{navigator.clipboard.writeText(VP.word).then(()=>toast('Disalin ✓')).catch(()=>toast(VP.word))}catch(x){toast(VP.word)}}return}
  if(a=='prev'){vtStep(-1);return}if(a=='next'){vtStep(1);return}
  if(a=='g2'){if(VP){VP=Object.assign({},VP,{kind:'g',i:+v,c:0});vtDraw()}return}
  if(VP&&VP.kind=='g'){vtGAct(a,v);return}
  const C=vtCur();
  if(!C)return;
  if(a=='cand'){VP.c=+v;vtDraw();return}
  if(a=='tr'){VP.tr=1;vtTrUI();return}
  if(a=='say'||a=='slow'){const t=v=='w'?(C.g.g?C.r.w.replace(/^(?:der|die|das|de|het|to|sich|zich)\s+/i,''):C.sn.text.slice(C.g.a,C.g.b)):v=='ex'?vtSplitEx((vtEnt(C.r.k).e||[])[2]||'').f||(C.r.ex||[])[0]:C.sn.text;
   try{vtSay(libSan(String(t||''),C.sn.L).f||t,C.sn.L,a=='slow')}catch(x){}return}
  if(a=='st'){if(String(C.r.k).slice(0,4)!='phv:'){vtSetStatus(C.r.k,+v);vtStUI()}return}
  if(a=='card'){if(vtStudio()){vtCardSheet(C);return}vtGoCard(C);return}
  if(a=='cardfull'){vtGoCard(C);return}
  if(a=='find'){if(vtStudio()){vtFindSheet(C.r.k,C.sn.L);return}const k=C.r.k;vtClose(1);libAct('libfind',null,k);render();scrollTo(0,0);return}
  if(a=='copy'){const t=C.r.w+(vtEnt(C.r.k).e&&vtEnt(C.r.k).e[1]?' ('+vtEnt(C.r.k).e[1]+')':'')+' — '+((String(C.r.k).slice(0,4)=='phv:'?C.r.m:(K[base(C.r.k)]||[])[2])||'')+(C.r.lv?' ['+C.r.lv+']':'');
   try{navigator.clipboard.writeText(t).then(()=>toast('Disalin ✓')).catch(()=>toast(t))}catch(x){toast(t)}return}
  return}
 /* ketuk di luar popup menutupnya */
 if(VP&&!e.target.closest('#vtp,#vtl,#rdsn'))vtClose()},true);
function vtNote(m,fn){try{if(typeof rdSnack=='function')rdSnack(m,'Urungkan',fn);else toast(m)}catch(e){}}
function vtPlay(){const el=VP&&VP.el,s=el&&el.closest&&el.closest('.rds'),b=s&&s.querySelector('[data-rd=go],[data-a=libgo]');if(!b)return;VP.rs=0;vtClose(1);b.click()}
function vtGoCard(C){vtClose(1);try{if(typeof LP!='undefined'&&LP)lpClose()}catch(x){}const k=base(C.r.k);tab='list';q='';fs='';try{fk=''}catch(x){}foc=k;try{libAddClose()}catch(x){}render();scrollTo(0,0)}
document.addEventListener('toggle',e=>{const d=e.target;if(d&&d.dataset&&d.dataset.d=='lib'&&d.open)vtLibFill(d.querySelector('.vtlib'))},true);
/* gestur: seret pegangan = ubah ukuran / tutup; geser kiri-kanan = kata lain; geser bawah = kecil/tutup */
document.addEventListener('pointerdown',e=>{const g=e.target.closest&&e.target.closest('.vtgrip');if(!g||!VP)return;const p=document.getElementById('vtp');if(!p)return;VTD={y0:e.clientY,h0:p.getBoundingClientRect().height,p,h:0,mv:0};try{g.setPointerCapture(e.pointerId)}catch(x){}p.classList.add('vtdrag');p.style.height=VTD.h0+'px'},true);
document.addEventListener('pointermove',e=>{if(!VTD)return;const dy=e.clientY-VTD.y0;VTD.mv=Math.max(VTD.mv,Math.abs(dy));VTD.h=Math.max(40,Math.min(innerHeight*.92,VTD.h0-dy));VTD.p.style.height=VTD.h+'px'},true);
function vtDragEnd(){const D=VTD;VTD=null;if(!D)return;D.p.classList.remove('vtdrag');D.p.style.height='';if(!VP)return;const H=innerHeight;
 if(D.mv<6){vtSz((VP.z||1)%3+1);return}
 const h=D.h||D.h0;if(h<H*.17){vtClose();return}const fr=[.3,.58,.9],n=fr.reduce((b,f,i)=>Math.abs(h-f*H)<Math.abs(h-fr[b]*H)?i:b,0)+1;vtSz(n)}
document.addEventListener('pointerup',vtDragEnd,true);document.addEventListener('pointercancel',vtDragEnd,true);
document.addEventListener('touchstart',e=>{const b=e.target.closest&&e.target.closest('#vtp .vtbd');if(!b||!VP||!e.touches||!e.touches[0])return;VTT={x:e.touches[0].clientX,y:e.touches[0].clientY,b}},{passive:true});
document.addEventListener('touchend',e=>{if(!VTT)return;const t=e.changedTouches[0],T=VTT;VTT=null;if(t)vtSwipe(t.clientX-T.x,t.clientY-T.y,T.b.scrollTop)},{passive:true});
/* kata di luar kamus: ketuk dua kali → Intip minimal */
document.addEventListener('dblclick',e=>{const t=e.target;if(!t.closest||t.closest('.vt,.vg,#vtp,#vtl,button,a,input,textarea'))return;const x=t.closest('.rdq,.lpfc,.lbd .eo,.vtex .eo');if(!x)return;
 const L=vtGLangNow(),w=vtWordAt(e.clientX,e.clientY,L);if(w&&w.length<=40){try{getSelection().removeAllRanges()}catch(z){}vtOpenO(w,L,x)}},true);
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.vtC){vtO()[t.dataset.vtC]=t.checked?1:0;try{save()}catch(x){}vtRefresh()}
 else if(t.dataset&&t.dataset.vtSel=='vtGMx'){const O=vtO();O.vtGMx=O.vtGMx||{};O.vtGMx[vtGLangNow()]=+t.value||0;try{save()}catch(x){}vtRefresh()}});
function vtGLangNow(){try{if(typeof LP!='undefined'&&LP&&LP.L)return LP.L}catch(e){}try{if(typeof libOpenId!='undefined'&&libOpenId){const it=S.lib.find(x=>x.id==libOpenId);if(it)return it.L}}catch(e){}return(typeof libLg!='undefined'&&libLg)||'de'}
document.addEventListener('keydown',e=>{
 if(e.key=='Escape'&&document.getElementById('vtl')){vtSheetClose();e.stopPropagation();return}
 if(e.key=='Escape'&&VP){vtClose();e.stopPropagation();return}
 if((e.key=='Enter'||e.key==' ')&&e.target.classList&&(e.target.classList.contains('vt')||e.target.classList.contains('vtlk')||e.target.classList.contains('vg'))){e.preventDefault();vtOpen(e.target)}
 if((e.key=='Enter'||e.key==' ')&&e.target.classList&&e.target.classList.contains('vx')&&e.target.dataset.vx){e.preventDefault();vtOpenO(e.target.dataset.vx,e.target.dataset.vl,e.target)}
 else if(VP&&(e.key=='ArrowRight'&&e.altKey)){e.preventDefault();vtStep(1)}else if(VP&&(e.key=='ArrowLeft'&&e.altKey)){e.preventDefault();vtStep(-1)}},true);
try{document.addEventListener('DOMContentLoaded',vtApply);(typeof saatMuat=='function'?saatMuat:f=>addEventListener('load',f))(()=>setTimeout(vtApply,400))}catch(e){}

/* ---------------------------------------------------------------------------------------------
   6. GRAMMAR (8.1.0): pola grammar di teks -> penanda .vg (garis atas bergelombang + lencana G) + popup mode 'g'
   Sumber (prioritas): (1) tag AI p.tg[si] {t:'g',k,s}  (2) pola terverifikasi (gmLv>=2 + posisi ditemukan)  (3) perkiraan (gmLv==1 / kata umum / pola umum)
   Indeks per bahasa dibuat malas (vtGIndex); bila belum siap, vtGAnn mengembalikan [] dan indeks dibangun sesudah render (setTimeout) lalu tampilan disegarkan.
   --------------------------------------------------------------------------------------------- */
const VTGX={},VTGC=new Map(),VTGQ={};
const VTG_NO=[];
const vtGOn=()=>{const O=vtO();return+O.vtG?1:0};
function vtGIndex(L){if(VTGX[L])return VTGX[L];const I=VTGX[L]={sub:[],jaf:[],feat:{},tok:new Map(),byK:new Map(),n:0};
 let ks=[];try{ks=libGKeys(L)}catch(e){}
 let DF=null;try{DF=libExDF(L)}catch(e){}
 for(const k of ks){const g=GK[k];if(!g)continue;let F=null,sp=null;try{F=libForms(k)}catch(e){}try{sp=gmSpec(k)}catch(e){}
  const e={k,g,F,sp,t:vtTier(L,g[2]),lv:g[2]||''};I.n++;I.byK.set(k,e);
  if(L=='ja'||L=='zh'){
   if(sp&&sp.k=='jaf'){I.jaf.push(e);continue}
   const a=F&&F.alts&&F.alts[0];if(!a||a.k!='sub')continue;
   e.ord=(a.ord||[]).map(re=>{const pcs=re.source.split('.{0,15}?');return{full:new RegExp(re.source,'g'),pcs:pcs.map(p=>new RegExp(p,'g'))}});
   e.re=a.re?new RegExp(a.re.source,'g'):null;I.sub.push(e);continue}
  if(sp&&sp.k=='eu'){(I.feat[sp.feat]||(I.feat[sp.feat]=[])).push(e);continue}
  const a=F&&F.alts&&F.alts[0];if(!a||a.k!='tok'||!a.sets||a.sets.length!=1)continue;const s0=a.sets[0];if(!s0.size||s0.size>14)continue;
  let common=0;if(DF)for(const w of s0)if((DF.df.get(w)|0)/DF.n>.03){common=1;break}
  e.common=common;e.gen=F.gen?1:0;e.mi=F.mined?1:0;s0.forEach(w=>{const o=I.tok.get(w);if(o)o.push(e);else I.tok.set(w,[e])})}
 return I}
/* indeks dibangun SESUDAH render pertama; pemanasan mesin pola (kamus bentuk kata kerja) dipisah satu putaran lagi supaya layar tidak membeku */
function vtGWarm(L){try{if(L=='ja')gmJaBuild();else if(L=='de'||L=='nl'||L=='en')gmVerbK(L)}catch(e){}}
function vtGReady(L){if(VTGX[L])return true;if(typeof setTimeout=='function'&&!VTGQ[L]){VTGQ[L]=1;setTimeout(()=>{try{vtGIndex(L)}catch(e){}setTimeout(()=>{vtGWarm(L);VTGC.clear();try{vtRefresh()}catch(e){}},20)},30)}return false}
/* ----- posisi ----- */
function vtGPos(L,text){const cjk=L=='zh'||L=='ja';if(!cjk)return null;const idx=[];let flat='';for(let i=0;i<text.length;i++){if(/\s/.test(text[i]))continue;idx.push(i);flat+=text[i]}return{flat,idx}}
const vtGMap=(P,i,j)=>[P.idx[i],P.idx[j-1]+1];
function vtGTok(L,text){const T=[],re=/\p{L}+/gu;let m;while((m=re.exec(text)))T.push({w:vtNorm(m[0],L),a:m.index,b:m.index+m[0].length});return T}
/* tag AI -> bagian-bagian posisi */
function vtGLoc(L,text,P,s){const pcs=String(s).split(/\s*(?:…|\.{3}|⋯)\s*/).map(x=>x.trim()).filter(Boolean);if(!pcs.length)return null;
 const out=[];let from=0;const hay=P?P.flat:text.toLowerCase();
 for(const p0 of pcs){const p=P?p0.replace(/\s+/g,''):p0.toLowerCase();if(!p)continue;const i=hay.indexOf(p,from);if(i<0)return null;out.push(P?vtGMap(P,i,i+p.length):[i,i+p.length]);from=i+p.length}
 return out.length?out:null}
/* ----- pendeteksi struktur Eropa (de/nl/en): hasil = {feat:[{parts:[[a,b]..],w:Set kata,kw}]} ----- */
function vtGEu(L,text,T){const R={},add=(f,idxs,kw)=>{(R[f]||(R[f]=[])).push({parts:idxs.map(i=>[T[i].a,T[i].b]),w:new Set(idxs.map(i=>T[i].w)),kw:kw||'',ix:idxs})};
 let K=null;try{K=gmVerbK(L)}catch(e){}if(!K)return R;
 const punct=(i,j)=>/[.!?;,:]/.test(text.slice(T[i].b,T[j].a));
 const clauseEnd=i=>{let j=i;while(j+1<T.length&&!punct(j,j+1))j++;return j};
 const W=(set,w)=>set.has(w);
 if(L=='de'){const G=GMDE,isPP=w=>gmDePP(w,K),inf=w=>K.inf.has(w)||(/en$/.test(w)&&w.length>3&&K.inf.has(w)),fin=w=>K.p3.has(w)||K.prt.has(w)||W(G.HAB,w)||W(G.SEI,w)||W(G.MOD,w)||W(G.WER,w)||W(G.WUR,w)||W(G.PRA,w);
  const PRT=new Set('hatte hattest hatten hattet war warst waren wart'.split(' '));
  for(let i=0;i<T.length;i++){const w=T[i].w,ce=clauseEnd(i);
   if(W(G.HAB,w)||W(G.SEI,w)||PRT.has(w)){for(let j=ce;j>i;j--)if(isPP(T[j].w)&&!K.inf.has(T[j].w)){add(PRT.has(w)?'plus':'perfekt',[i,j]);break}}
   if(W(G.WER,w)){for(let j=ce;j>i;j--){if(isPP(T[j].w)){add('passiv',[i,j]);break}if(inf(T[j].w)){add('futur',[i,j]);break}}}
   if(W(G.WUR,w)){for(let j=ce;j>i;j--)if(isPP(T[j].w)){add('passiv',[i,j]);break}}
   if(W(G.WUE,w)||W(G.KON,w)){add('konj2',[i],w)}
   if(W(G.MOD,w)){for(let j=ce;j>i;j--)if(inf(T[j].w)){add('modal',[i,j]);break}}
   if(K.prt.has(w)&&!K.inf.has(w)||W(G.PRA,w)||PRT.has(w))add('praet',[i]);
   if(w=='sich')add('refl',[i]);
   if(W(G.SUB,w)&&i<T.length-1){let j=-1;for(let q=ce;q>i;q--)if(fin(T[q].w)||isPP(T[q].w)||inf(T[q].w)){j=q;break}add('neben',j>i+1?[i,j]:[i],w)}
   if(w=='zu'&&i+1<T.length&&!punct(i,i+1)&&(inf(T[i+1].w)||/en$/.test(T[i+1].w))){let st=-1,kw='zu';for(let q=i-1;q>=0&&!punct(q,q+1);q--){if(T[q].w=='um'||T[q].w=='ohne'||T[q].w=='statt'||T[q].w=='anstatt'){st=q;kw=T[q].w=='anstatt'?'statt':T[q].w;break}}
    add('zuinf',st>=0?[st,i,i+1]:[i,i+1],kw)}}}
 else if(L=='nl'){const G=GMNL,isPP=w=>gmNlVD(w,K),inf=w=>K.inf.has(w)||(/en$/.test(w)&&w.length>3),fin=w=>K.p3.has(w)||K.prt.has(w)||W(G.HEB,w)||W(G.ZIJ,w)||W(G.MOD,w)||W(G.ZUL,w)||W(G.WOR,w)||W(G.PRA,w);
  for(let i=0;i<T.length;i++){const w=T[i].w,ce=clauseEnd(i);
   if(W(G.HEB,w)||W(G.ZIJ,w)){for(let j=ce;j>i;j--)if(isPP(T[j].w)&&!K.inf.has(T[j].w)){add('perfect',[i,j]);break}}
   if(W(G.WOR,w)){for(let j=ce;j>i;j--)if(isPP(T[j].w)){add('passief',[i,j]);break}}
   if(W(G.ZUL,w)){for(let j=ce;j>i;j--)if(inf(T[j].w)){add('futur',[i,j]);break}}
   if(W(G.MOD,w)){for(let j=ce;j>i;j--)if(inf(T[j].w)){add('modal',[i,j]);break}}
   if(W(G.PRA,w)||(K.prt.has(w)&&!K.inf.has(w)))add('praet',[i]);
   if(w=='zich')add('refl',[i]);
   if(W(G.SUB,w)&&w!='of'&&i<T.length-1){let j=-1;for(let q=ce;q>i;q--)if(fin(T[q].w)||isPP(T[q].w)||inf(T[q].w)){j=q;break}add('neben',j>i+1?[i,j]:[i],w)}
   if(w=='om'){for(let j=i+1;j<T.length&&!punct(j-1,j);j++)if(T[j].w=='te'&&j+1<T.length&&!punct(j,j+1)){add('omte',[i,j,j+1]);break}}}}
 else if(L=='en'){const isPP=w=>gmEnPP(w,K)||w=='been',ing=w=>gmEnIng(w,K),inf=w=>K.inf.has(w),BE=new Set('am is are was were be been being m re s'.split(' ')),HV=new Set('have has ve haven hasn'.split(' ')),MOD=new Set('can could may might must should would shall ought need dare will ll cannot won'.split(' '));
  for(let i=0;i<T.length;i++){const w=T[i].w;
   if(HV.has(w)||w=='had'||w=='d'){const lim=Math.min(T.length-1,i+4);
    for(let j=i+1;j<=lim&&!punct(j-1,j);j++){const x=T[j].w;
     if(x=='been'){let q=-1;for(let m=j+1;m<=Math.min(T.length-1,j+3)&&!punct(m-1,m);m++)if(ing(T[m].w)){q=m;break}
      if(q>0){add(w=='had'||w=='d'?'plup':'pperf',[i,j,q],'cont');break}
      add(w=='had'||w=='d'?'plup':'pperf',[i,j]);break}
     if(isPP(x)&&!inf(x)||(isPP(x)&&K.pp.has(x))){add(w=='had'||w=='d'?'plup':'pperf',[i,j]);break}
     if(j-i>=3)break}}
   if(BE.has(w)&&w!='been'){const lim=Math.min(T.length-1,i+3);for(let j=i+1;j<=lim&&!punct(j-1,j);j++){if(ing(T[j].w)&&T[j].w!='being'){add('prog',[i,j]);break}if(isPP(T[j].w)&&!(i>0&&HV.has(T[i-1].w))){add('pass',[i,j]);break}}}
   if(w=='going'&&i+2<T.length&&T[i+1].w=='to'&&!punct(i,i+1)&&!punct(i+1,i+2)&&inf(T[i+2].w))add('fut',[i,i+1,i+2],'going');
   if(MOD.has(w)&&i+1<T.length&&!punct(i,i+1)){let j=i+1;if(T[j].w=='not'||T[j].w=='t'||T[j].w=='never'||T[j].w=='also')j++;if(j<T.length&&inf(T[j].w)){add(w=='will'||w=='ll'||w=='shall'||w=='won'?'fut':'modal',[i,j],w=='will'||w=='ll'?'will':w);if(w=='would'||w=='could'||w=='might')add('modal',[i,j],w)}}
   if(w=='to'&&i+1<T.length&&!punct(i,i+1)&&inf(T[i+1].w)&&!(i>0&&T[i-1].w=='going'))add('toinf',[i,i+1])}}
 return R}
/* ja: potongan yang cocok harus berkaitan dengan literal di judul kartu (pola cadangan seperti ...|ています tidak boleh dianggap terverifikasi) */
function vtGLit(e,m){if(e.lit==null){const ti=String(e.g[4]||'').replace(/[（(][^）)]*[）)]/g,'').replace(/^[〜～~\s]+/,'');e.lit=ti.split(/[～〜~…\.\s\/／・、+]+/).filter(x=>x)}
 if(!e.lit.length)return true;
 for(const p of e.lit){if(m.indexOf(p)>=0)return true;if(p.length>=3){const q=p.slice(0,p.length-1);if(m.indexOf(q)>=0)return true}if(m.length>=2&&p.indexOf(m)==0)return true}return false}
/* ----- mesin utama: kandidat mentah ----- */
function vtGRaw(L,text,tg,mode,I){const P=vtGPos(L,text),out=[],seen=new Set();
 const d={L,sents:[text],rs:[''],is:[''],tgs:[tg||null],flat:P?P.flat:text.replace(/\s+/g,'')};
 const push=(e,parts,src,extra)=>{out.push(Object.assign({k:e.k,t:e.t,lv:e.lv,parts,src,gen:e.gen||0,mi:e.mi||0,e},extra||{}))};
 /* (1) tag AI */
 if(tg)for(const t of tg){if(!t||t.t!='g'||!t.k||!GK[t.k]||GK[t.k][1]!=L||!t.s)continue;const parts=vtGLoc(L,text,P,t.s);if(!parts)continue;
  const e=I.byK.get(t.k)||{k:t.k,g:GK[t.k],t:vtTier(L,GK[t.k][2]),lv:GK[t.k][2]||''};push(e,parts,'ai');seen.add(t.k)}
 if(mode=='ai')return out;
 const lvOf=k=>{try{return gmLv(d,0,k)}catch(x){return 0}};
 const est=mode=='est';
 if(P){/* ja / zh */
  const flat=P.flat;
  for(const e of I.sub){if(seen.has(e.k))continue;let parts=null;
   for(const o of e.ord){o.full.lastIndex=0;const m=o.full.exec(flat);if(!m)continue;
    const ps=[];let pos=m.index,ok=true;for(const r of o.pcs){r.lastIndex=pos;const mm=r.exec(flat);if(!mm||mm.index>m.index+m[0].length){ok=false;break}ps.push([mm.index,mm.index+mm[0].length]);pos=mm.index+mm[0].length}
    if(!ok||!ps.length)ps.splice(0,ps.length,[m.index,m.index+m[0].length]);parts=ps.map(q=>vtGMap(P,q[0],q[1]));break}
   let weak=0;
   if(!parts&&e.re){e.re.lastIndex=0;const m=e.re.exec(flat);if(m){parts=[vtGMap(P,m.index,m.index+m[0].length)];if(m[0].length<2)weak=1}}
   if(!parts)continue;const lv=lvOf(e.k);
   if(L=='ja'&&!weak&&!vtGLit(e,parts.map(q=>text.slice(q[0],q[1])).join('')))weak=1;
   if(lv>=2&&!weak)push(e,parts,'ver');else if(est&&lv>=1)push(e,parts,'est');else if(est&&weak&&lv>=2)push(e,parts,'est')}
  if(I.jaf.length&&L=='ja'){let sc=[];try{sc=gmJaScan(flat)}catch(x){}
   for(const e of I.jaf){if(seen.has(e.k))continue;for(const h of sc)if(h.a.some(x=>e.sp.feats.includes(String(x.f).split('+')[0]))){push(e,[vtGMap(P,h.i,h.i+h.s.length)],'ver');break}}}
  return out}
 const T=vtGTok(L,text);if(!T.length)return out;
 /* (2) struktur: de/nl/en */
 if(L=='de'||L=='nl'||L=='en'){let R={};try{R=vtGEu(L,text,T)}catch(x){R={}}
  for(const f in R){const ents=I.feat[f];if(!ents)continue;
   for(const e of ents){if(seen.has(e.k))continue;const title=String(e.g[4]||'').toLowerCase();let ms=R[f];
    if(e.sp.req&&e.sp.req.size)ms=ms.filter(m=>{for(const w of m.w)if(e.sp.req.has(w))return true;return false});
    if(f=='zuinf'){const kw=/\bum\b/.test(title)?'um':/\bohne\b/.test(title)?'ohne':/\bstatt\b/.test(title)?'statt':'';ms=kw?ms.filter(m=>m.kw==kw):ms.filter(m=>m.kw=='zu')}
    else if(f=='pperf'||f=='plup'){const c=/continuous|progressive/.test(title);ms=ms.filter(m=>(m.kw=='cont')==c)}
    else if(f=='fut'&&L=='en'){const g=/going to/.test(title),w=/\bwill\b|\bshall\b/.test(title);ms=g?ms.filter(m=>m.kw=='going'):w?ms.filter(m=>m.kw=='will'||m.kw=='shall'):ms}
    if(!ms.length||lvOf(e.k)<2)continue;push(e,ms[0].parts,'ver',{ph:ms[0]})}}}
 /* (3) kata-kunci khas dari kartu (tok): jarang = terverifikasi, umum/pola-umum/tambang = perkiraan */
 let nt=0;for(const t of T){const es=I.tok.get(t.w);if(!es)continue;
  for(const e of es){if(seen.has(e.k)||out.some(o=>o.k==e.k))continue;
   if(e.tt==null)e.tt=new Set(libTok(String(e.g[4]||'').replace(/\([^)]*\)/g,' '),L));
   const lv=lvOf(e.k);if(lv<1)continue;
   if(!e.common&&!e.gen&&!e.mi&&lv>=2&&e.tt.has(t.w)&&t.w.length>=3&&nt<2){push(e,[[t.a,t.b]],'ver');nt++}else if(est)push(e,[[t.a,t.b]],'est')}}
 return out}
/* gabung: kelompokkan per potongan yang sama, selesaikan tumpang-tindih, batasi jumlah */
function vtGAnn(L,text,ctx){text=String(text==null?'':text);if(!vtGOn()||!text||!VTLG.has(L)||L=='eo'&&false)return VTG_NO;
 const O=vtO(),mode=O.vtGM=='ai'||O.vtGM=='est'?O.vtGM:'ver';
 if(!VTGX[L]&&!(ctx&&ctx.sync)){if(!vtGReady(L))return VTG_NO}
 const tg=ctx&&ctx.tg&&ctx.tg.length?ctx.tg:null,key=L+'|'+mode+'|'+text+(tg?'|'+tg.map(t=>t.t+(t.k||'')+(t.s||'')).join(','):''),h=VTGC.get(key);if(h)return h;
 const I=vtGIndex(L);if(ctx&&ctx.sync)vtGWarm(L);let raw=[];try{raw=vtGRaw(L,text,tg,mode,I)}catch(e){raw=[]}
 const rk={ai:0,ver:1,est:2},G=new Map();
 for(const r of raw){const sig=r.parts.map(p=>p[0]+'-'+p[1]).join(',');let o=G.get(sig);if(!o){o={parts:r.parts,cands:[],src:r.src,sw:new Set(libTok(r.parts.map(p=>text.slice(p[0],p[1])).join(' '),L))};G.set(sig,o)}
  let bn=0;if(r.e&&r.e.g){const ti=String(r.e.g[4]||'').toLowerCase();for(const w of o.sw)if(w.length>=2&&ti.indexOf(w)>=0){bn=-5;break}}
  if(!o.cands.some(c=>c.k==r.k))o.cands.push({k:r.k,t:r.t,lv:r.lv,src:r.src,gen:r.gen,mi:r.mi,sc:rk[r.src]*100+(r.e&&r.e.sp&&r.e.sp.req&&r.e.sp.req.size?0:10)+(r.t||0)+bn});
  if(rk[r.src]<rk[o.src])o.src=r.src}
 let L2=[...G.values()];L2.forEach(o=>{o.cands.sort((a,b)=>a.sc-b.sc);o.cands=o.cands.slice(0,6);o.src=o.cands[0].src;o.k=o.cands[0].k;o.t=o.cands[0].t;o.lv=o.cands[0].lv;
  /* gabungkan bagian yang bersebelahan (hanya spasi di antaranya) */
  const ps=[];o.parts.slice().sort((a,b)=>a[0]-b[0]).forEach(p=>{const l=ps[ps.length-1];if(l&&/^\s*$/.test(text.slice(l[1],p[0])))l[1]=Math.max(l[1],p[1]);else ps.push(p.slice())});o.parts=ps;o.a=ps[0][0];o.b=ps[ps.length-1][1]});
 L2.sort((x,y)=>rk[x.src]-rk[y.src]||y.parts.length-x.parts.length||(y.b-y.a)-(x.b-x.a)||x.a-y.a);
 const acc=[],ov=(p,q)=>p[0]<q[1]&&q[0]<p[1],estCap=4;let ne=0;
 for(const o of L2){if(acc.some(z=>z.parts.some(p=>o.parts.some(q=>ov(p,q)))))continue;if(o.src=='est'){if(ne>=estCap)continue;ne++}if(acc.length>=8&&o.src!='ai')continue;acc.push(o)}
 acc.sort((x,y)=>x.a-y.a);if(VTGC.size>3000)VTGC.clear();VTGC.set(key,acc);return acc}
/* daftar yang ditampilkan (setelah saringan level), tiap item = {gi,s} */
function vtGShow(L,text,x){const G=vtGAnn(L,text,x);if(!G.length)return G;const O=vtO(),mx=O.vtGMx&&O.vtGMx[L]?+O.vtGMx[L]:0,out=[];
 G.forEach((s,gi)=>{if(O.vtH.indexOf(s.t)>=0)return;if(mx&&s.t>mx)return;out.push({gi,s})});return out}
/* HTML berlapis: bungkus luar .vg (grammar) berisi .vt (kosakata). Dipakai hanya bila ada span grammar; bila tidak, vtHtml0 (identik 8.0.0). */
function vtHtmlG(L,text,x,GS,O){const segs=O.vtM=='off'?[]:vtAnnT(L,text,x&&x.tr),sid=vtSid(L,text,x&&x.tr,x&&x.tg);
 const V=[];let p0=0;
 for(let i=0;i<segs.length;i++){const g=segs[i],r=g.refs[0];if(g.a<p0)continue;const st=vtStat(r.k);if(O.vtH.indexOf(r.t)>=0||(O.vtM=='new'&&st=='m'))continue;V.push({i,g,r,st});p0=g.b}
 const GP=[];GS.forEach(({gi,s})=>s.parts.forEach((pt,pi)=>GP.push({a:pt[0],b:pt[1],gi,s,pi,np:s.parts.length})));
 const cuts=new Set([0,text.length]);V.forEach(v=>{cuts.add(v.g.a);cuts.add(v.g.b)});GP.forEach(q=>{cuts.add(q.a);cuts.add(q.b)});
 const cs=[...cuts].filter(c=>c>=0&&c<=text.length).sort((a,b)=>a-b);
 let h='',cur=null;const cover=(arr,a,b,fa,fb)=>{for(const q of arr)if(q[fa]<=a&&b<=q[fb])return q;return null};
 const vA=V.map(v=>({a:v.g.a,b:v.g.b,v}));
 for(let n=0;n<cs.length-1;n++){const a=cs[n],b=cs[n+1];if(a>=b)continue;const piece=text.slice(a,b);
  const q=cover(GP,a,b,'a','b'),v=cover(vA,a,b,'a','b'),vv=v&&v.v;
  if(q!==cur){if(cur)h+='</span>';cur=null}
  if(q&&!cur){const s=q.s,c0=GK[s.k],cls='vg g'+s.t+' gs-'+s.src+(q.np>1?' vgm'+(q.pi==0?' vgf':q.pi==q.np-1?' vgl':''):'')+(q.pi==q.np-1?' vgb':'')+((c0&&(s.cands[0].gen||s.cands[0].mi))&&s.src!='ai'?' gs-gen':'');
   h+=`<span class="${cls}" data-gs=${sid} data-gi=${q.gi} data-gk="${esc(s.k)}" tabindex=0 role=button title="Grammar: ${esc(c0?c0[4]:s.k)}${s.lv?' · '+esc(s.lv):''}${s.src=='est'?' (perkiraan)':''}">`;cur=q}
  if(vv){const r=vv.r,g=vv.g,cls='vt t'+r.t+' s-'+vv.st+(g.g?' vsp'+(g.gn==0?' vsf':g.gn==g.gl-1?' vsl':''):(r.sp?' vsa':''))+(a>g.a?' vsc':'');
   h+=`<span class="${cls}" data-vs=${sid} data-vi=${vv.i} data-vk="${esc(r.k)}" data-lv="${esc(vtLvLbl(r))}" tabindex=0 role=button title="${esc(r.w)}${r.lv?' · '+esc(r.lv):''}${g.g?' (terpisah)':''}">${esc(piece)}</span>`}
  else h+=vtGap(L,text,a,b,sid)}
 if(cur)h+='</span>';return h}
/* ---- popup grammar (VP.kind=='g') ---- */
const VTGSRC={ai:'ditandai AI ✓',ver:'terverifikasi pola',est:'perkiraan'};
function vtGCur(){const P=VP,sn=P&&VTS.get(P.sid);if(!sn||P.kind!='g')return null;const G=vtGAnn(sn.L,sn.text,{tg:sn.tg,sync:1})[P.i];if(!G)return null;const c=G.cands[Math.min(P.c,G.cands.length-1)]||G.cands[0];return{sn,G,c,g:GK[c.k]}}
function vtGMark(text,parts){let h='',p=0;parts.forEach(q=>{h+=esc(text.slice(p,q[0]))+'<mark>'+esc(text.slice(q[0],q[1]))+'</mark>';p=q[1]});return h+esc(text.slice(p))}
function vtGPopHtml(){const C=vtGCur();if(!C)return'';const{sn,G,c,g}=C,L=sn.L;if(!g)return'';const P=VP,surf=G.parts.map(q=>sn.text.slice(q[0],q[1])).join(' … ');
 const est=c.src=='est'||((c.gen||c.mi)&&c.src!='ai');
 let h=vtHd(`<span class="vts vgs t${c.t}">${esc(String(g[4]||'').slice(0,60))}</span>`,1);
 h+=`<div class=vtmeta><span class=vtpos>🧩 Grammar</span>${vtPill(L,g[2]||'')}${vtScale(L,c.t)}<span class="vtpos vgsrc ${est?'est':c.src}">${est?'perkiraan':VTGSRC[c.src]}</span>${vtChip(c.k)}<span id=vtPos class=vtposn></span></div>`;
 if(g[5])h+=`<div class=vtmean>${esc(String(g[5]))}</div>`;
 if(g[6])h+=`<div class=vgpat>${esc(String(g[6]))}</div>`;
 h+=`<div class=vtctx>Potongan di kalimat ini: <b>${esc(surf)}</b></div><div class=vtmore>`;
 if(est)h+=`<div class="vtnote">Dikenali dari pola yang longgar, jadi bisa meleset. Cek penjelasan dan contoh di bawah.</div>`;
 const nt=(g[8]&&g[8][0])?String(g[8][0]):'';if(nt)h+=`<div class=vtnote>${esc(nt)}</div>`;
 h+=vtStG(c.k);
 const exs=(g[7]||[]).slice(0,2).map(e=>{const ls=String(e).split('\n'),sp=vtSplitEx(ls[0]);return{f:sp.f,i:sp.i||ls.slice(1).join(' ')}}).filter(x=>x.f);
 h+=vtAc('ex','Contoh dari kartu',exs.length?`<div class=vtex>${exs.map(x=>`<div class=eo>${esc(x.f)}</div>${x.i?`<div class=idn>${esc(x.i)}</div>`:''}`).join('')}</div>`:'');
 h+=vtAc('sn','Kalimat &amp; arti',`<div class=vtsn><div class=eo>${vtGMark(sn.text,G.parts)}</div><span id=vtTr>${vtTrHtml(sn,P)}</span> <button class=mini data-vt-a=say data-v=s>🔊 Ucapkan kalimat</button></div>`);
 const vs=vtAnnT(L,sn.text,sn.tr),ins=[];vs.forEach((x,i)=>{if(x.refs&&x.refs.length&&G.parts.some(q=>x.a<q[1]&&q[0]<x.b)&&!ins.some(y=>y.refs[0]===x.refs[0]))ins.push(Object.assign({i},x))});
 if(ins.length)h+=vtAc('kv','Kosakata di potongan ini',`<div class=vtalt>${ins.slice(0,4).map(x=>`<button data-vt-a=gword data-v=${x.i}><b>${esc(x.refs[0].w)}</b> ${x.refs[0].lv?`<span class="vtpill t${x.refs[0].t}"><i></i>${esc(x.refs[0].lv)}</span>`:''}</button>`).join('')}</div>`);
 if(G.cands.length>1)h+=vtAc('alt',`Cocok juga dengan… <small>${G.cands.length-1} grammar</small>`,`<div class=vtalt>${G.cands.map((x,i)=>i==Math.min(P.c,G.cands.length-1)?'':`<button data-vt-a=cand data-v=${i}><b>${esc(String((GK[x.k]||[])[4]||x.k).slice(0,40))}</b> ${x.lv?`<span class="vtpill t${x.t}"><i></i>${esc(x.lv)}</span>`:''}${x.src=='est'?' <small>perkiraan</small>':''}</button>`).join('')}</div>`);
 h+=vtLibAc(c.k,L);
 return h+'</div>'}
function vtGAct(a,v){const C=vtGCur();if(!C)return;const{sn,G,c,g}=C;
 if(a=='cand'){VP.c=+v;vtDraw();return}
 if(a=='tr'){VP.tr=1;vtTrUI();return}
 if(a=='st'){vtSetStatus(c.k,+v);vtStUI();return}
 if(a=='gword'){const vs=vtAnnT(sn.L,sn.text,sn.tr),i=+v,el=document.querySelector('.vt[data-vs="'+VP.sid+'"][data-vi="'+i+'"]');if(vs[i]){VP={kind:'w',sid:VP.sid,i,c:0,tr:VP.tr,el:el||VP.el,root:VP.root};vtDraw()}return}
 if(a=='say'||a=='slow'){const t=v=='s'?sn.text:G.parts.map(q=>sn.text.slice(q[0],q[1])).join(' ');try{vtSay(libSan(String(t||''),sn.L).f||t,sn.L,a=='slow')}catch(x){}return}
 if(a=='gopen'&&vtStudio()){vtSheet('Grammar: '+String(g[4]||'').slice(0,40),`<div class=vtmean>${esc(String(g[5]||''))}</div>${g[6]?`<div class=vgpat>${esc(String(g[6]))}</div>`:''}${(g[8]&&g[8][0])?`<div class=vtnote>${esc(String(g[8][0]))}</div>`:''}${vtStG(c.k)}<div class=vtact><button data-vt-a=gfull>📚 Buka di tab Grammar <small>(menutup Studio)</small></button></div>`);return}
 if(a=='gopen'||a=='gfull'){try{if(typeof LP!='undefined'&&LP)lpClose()}catch(x){}vtClose(1);
  try{const g0=GK[c.k];gFresh=0;S.gs=c.k;tab='gr';gFoc=1;if(g0){const f=g0[1]+':'+g0[2];if(!S.gf.includes(f)){S.gf=[f];S.o.gpri='';S.o.gfn=''}gLg=g0[1];gLv=1}try{save()}catch(x){}render();scrollTo(0,0)}catch(x){}return}
 if(a=='find'){if(vtStudio()){vtFindSheet(c.k,sn.L);return}vtClose(1);libAct('libfind',null,c.k);render();scrollTo(0,0);return}
 if(a=='copy'){const t=String(g[4]||'')+(g[6]?' — '+g[6]:'')+(g[5]?' — '+g[5]:'')+(g[2]?' ['+g[2]+']':'');try{navigator.clipboard.writeText(t).then(()=>toast('Disalin ✓')).catch(()=>toast(t))}catch(x){toast(t)}return}}
/* dari popup kata -> grammar yang menutupi kata itu */
function vtGOver(sn,g){const G=vtGAnn(sn.L,sn.text,{tg:sn.tg,sync:1}),O=vtO(),mx=O.vtGMx&&O.vtGMx[sn.L]?+O.vtGMx[sn.L]:0;const r=[];G.forEach((s,i)=>{if(O.vtH.indexOf(s.t)>=0||(mx&&s.t>mx))return;if(s.parts.some(q=>g.a<q[1]&&q[0]<g.b))r.push({i,s})});return r}
