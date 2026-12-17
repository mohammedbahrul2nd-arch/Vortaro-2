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
function vtTier(L,lv){const s=String(lv||'').trim();let m;
 if(L=='zh'){m=s.match(/HSK\s*(\d)/i);return m?Math.min(6,Math.max(1,+m[1])):0}
 if(L=='ja'){m=s.match(/N\s*([1-5])/i);return m?6-+m[1]:0}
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
function vtNorm(w,L){let t=libLow(w).replace(/[’‘]/g,"'");if(L=='eo')t=t.replace(/([cghjs])x/g,(m,c)=>({c:'ĉ',g:'ĝ',h:'ĥ',j:'ĵ',s:'ŝ'}[c])).replace(/ux/g,'ŭ');return t}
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
function vtAnnCjk(L,text){const I=vtIndex(L),idx=[];let t='';for(let i=0;i<text.length;i++){if(/\s/.test(text[i]))continue;idx.push(i);t+=text[i]}
 const segs=[];let i=0;
 while(i<t.length){const ch=t[i];if(!/[぀-ヿ㐀-鿿々ー]/.test(ch)){i++;continue}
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
function vtAnnAlpha(L,text){const I=vtIndex(L),T=[],re=/\p{L}+(?:['’]\p{L}+)*/gu;let m;
 while((m=re.exec(text))){T.push({raw:m[0],w:vtNorm(m[0],L),a:m.index,b:m.index+m[0].length})}
 if(!T.length)return[];
 const startAt=i=>{if(i==0)return true;return/[.!?…:]["”’»)]*\s*$/.test(text.slice(0,T[i].a))||/^\s*["“«(¿¡]?\s*$/.test(text.slice(0,T[i].a))};
 /* kandidat tunggal per token (+ aturan huruf kapital Jerman) */
 const one=T.map((t,i)=>{let r=vtArr(I.one.get(t.w));
  if(!r.length&&t.w.indexOf("'")>0){const h=t.w.split("'")[0];r=vtArr(I.one.get(h))}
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
function vtReset(){VTC.clear();try{VTGC.clear()}catch(e){}}

/* ---------------------------------------------------------------------------------------------
   3. PENGATURAN + HTML GARIS BAWAH
   --------------------------------------------------------------------------------------------- */
const VTLG=new Set(['zh','ja','de','nl','en','eo']);
function vtO(){const o=S.o;if(o.vtM==null)o.vtM='all';if(!Array.isArray(o.vtH))o.vtH=[];if(o.vtLab==null)o.vtLab=0;if(o.vtShp==null)o.vtShp=0;
 if(o.vtSp==null)o.vtSp=1;if(o.vtPA==null)o.vtPA=1;if(o.vtSt==null)o.vtSt=1;
 if(o.vtG==null)o.vtG=1;if(o.vtGM!='ai'&&o.vtGM!='est')o.vtGM='ver';if(!o.vtGMx||typeof o.vtGMx!='object')o.vtGMx={};return o}
function vtStat(k){try{return String(k).slice(0,4)=='phv:'?'n':libSt(k)}catch(e){return'n'}}
const VTS=new Map(),VTSK=new Map();let VTN=0;
function vtSid(L,text,tr,tg){const tgs=tg&&tg.length?tg.map(q=>(q.t||'')+(q.k||'')+'~'+(q.s||'')).join(','):'',key=L+'\u0001'+text+'\u0001'+(tr||'')+(tgs?'\u0001'+tgs:'');let id=VTSK.get(key);if(id)return id;
 if(VTS.size>5000){VTS.clear();VTSK.clear()}id=++VTN;VTSK.set(key,id);VTS.set(id,{L,text,tr:tr||'',tg:tg&&tg.length?tg:null});return id}
const vtLvLbl=r=>r&&r.lv?r.lv:'';
/* kalimat/teks -> HTML dengan <span class="vt t3 s-n"> di tiap kosakata yang dikenali */
function vtHtml0(L,text,x){text=String(text==null?'':text);const O=vtO();
 if(O.vtM=='off'||!text||!VTLG.has(L))return esc(text);
 const segs=vtAnn(L,text);if(!segs.length)return esc(text);
 const sid=vtSid(L,text,x&&x.tr);let h='',p=0;
 for(let i=0;i<segs.length;i++){const g=segs[i],r=g.refs[0];if(g.a<p)continue;
  const st=vtStat(r.k);
  if(O.vtH.indexOf(r.t)>=0||(O.vtM=='new'&&st=='m'))continue;
  h+=esc(text.slice(p,g.a));
  const cls='vt t'+r.t+' s-'+st+(g.g?' vsp'+(g.gn==0?' vsf':g.gn==g.gl-1?' vsl':''):(r.sp?' vsa':''));
  h+=`<span class="${cls}" data-vs=${sid} data-vi=${i} data-vk="${esc(r.k)}" data-lv="${esc(vtLvLbl(r))}" tabindex=0 role=button title="${esc(r.w)}${r.lv?' · '+esc(r.lv):''}${g.g?' (terpisah)':''}">${esc(text.slice(g.a,g.b))}</span>`;
  p=g.b}
 return h+esc(text.slice(p))}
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
function vtLevels(L){return(D.GL.find(x=>x[0]==L)||[0,0,0,[]])[3]||[]}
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
  `<small class=lbl>Grammar di teks <small>(garis atas bergelombang + lencana G)</small></small>${sg('vtG',[[1,'Tampil'],[0,'Mati']])}`+
  `<small class=lbl>Yang ditandai</small>${sg('vtGM',[['ai','Hanya tanda AI'],['ver','+ Terverifikasi pola'],['est','+ Perkiraan']])}`+
  `<label class=fcl><span>Sembunyikan grammar di atas levelku <select data-vt-sel=vtGMx style="width:auto"><option value=0>Tampilkan semua level</option>${vtLevels(L).map(x=>{const tt=vtTier(L,x);return`<option value=${tt}${+((O.vtGMx||{})[L]|0)==tt?' selected':''}>sampai ${esc(x)}</option>`}).join('')}</select></span></label>`+
  `<div class=vtleg2><span class="vgdemo gs-ai">AI ✓</span> pasti (ditandai AI) · <span class="vgdemo gs-ver">terverifikasi</span> cocok pola · <span class="vgdemo gs-est">perkiraan</span> pola longgar (titik-titik). Warna = level grammar; kosakata tetap garis bawah.</div>`+
  `<small>Warna garis = level kartu (hijau paling mudah → ungu paling sulit). Ketuk kata bergaris bawah untuk membuka kartunya; ketuk kata bergaris atas bergelombang (atau lencana G) untuk grammarnya.</small></details>`}
function vtApply(){if(typeof S=='undefined'||!S||!S.o)return;document.body.classList.toggle('vtlab',!!vtO().vtLab);document.body.classList.toggle('vtshp',!!vtO().vtShp);document.body.classList.toggle('vtnost',!vtO().vtSt)}
function vtRefresh(){vtApply();try{if(typeof LP!='undefined'&&LP&&document.getElementById('lpm')){lpNow();lpListR();lpSetR()}}catch(e){}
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
 try{if(L=='de'&&typeof DX!='undefined')f=DX.v[w]||'';else if(L=='nl'&&typeof DXN!='undefined')f=DXN.v[w]||'';else if(L=='en')f=libEnDx('v',w)||''}catch(e){}
 if(!f)return'';const a=f.split(' · ').map(x=>x.trim());
 const lb=L=='de'?['er/sie/es','Präteritum','Perfekt']:L=='nl'?['hij/zij','imperfectum','voltooid']:['bentuk','',''];
 if(L=='en')return`<div class=vtfm><b>Bentuk</b> ${esc(a.join(' · '))}</div>`;
 return`<div class=vtfm>${a.map((x,i)=>`<span><small>${lb[i]||''}</small> ${esc(x)}</span>`).join('')}</div>`}
function vtPopHtml(){const P=VP;if(!P)return'';if(P.kind=='g')return vtGPopHtml();const sn=VTS.get(P.sid);if(!sn)return'';const segs=vtAnn(sn.L,sn.text),g=segs[P.i];if(!g)return'';
 const L=sn.L,refs=g.refs.filter((r,i,a)=>a.findIndex(x=>x.w==r.w&&x.lv==r.lv&&x.pos==r.pos)==i),r=refs[Math.min(P.c,refs.length-1)]||g.refs[0];
 const isP=String(r.k).slice(0,4)=='phv:',en=isP?{c:null,e:null}:vtEnt(r.k),e=en.e,rd=e&&e[1]?e[1]:'',st=isP?'':vtStat(r.k),sp=g.g&&g.refs[0]===refs[0]&&r===refs[0];
 const surf=g.g?g.surf.join(' … '):sn.text.slice(g.a,g.b),isSepRef=!!(r.sp||(r.ph&&L=='en')),ex=e?vtSplitEx(e[2]):(r.ex?{f:r.ex[0],i:r.ex[1]}:{f:'',i:''});
 const rows=segs.filter(x=>x.refs&&x.refs.length);let h=`<div class=vth><div class=vtw><span class="vts t${r.t}">${esc(surf)}</span>${rd?` <span class=vtr>${esc(rd)}</span>`:''}</div>`+
  `<div class=vtbt><button class=mini data-vt-a=say data-v=w aria-label="Ucapkan kata">🔊</button><button class=mini data-vt-a=close aria-label=Tutup>✕</button></div></div>`;
 h+=`<div class=vtmeta>${vtPill(L,r.lv||'')}${vtScale(L,r.t)}<span class=vtpos>${esc(VTPOS[r.pos]||'')}</span>${isP?'<span class=vtpos>dari daftar Phrasal Verb</span>':''}`+
  (r.w&&r.w!=surf?`<span class=vtlem>kata dasar: <b>${esc(r.w)}</b></span>`:'')+`</div>`;
 if(g.g||(r.sp&&!g.g)||(isP&&g.g)){
  const lem=esc(r.w);
  h+=`<div class=vtsep><b>🔗 ${L=='en'?'Phrasal verb':L=='de'?'Trennbares Verb':'Scheidbaar werkwoord'}</b>`+
   (g.g?` — <span class=vtjoin>${esc(g.surf.join(' … '))}</span> = <b>${lem}</b>${g.rel?` <small>(partikel agak jauh dari kata kerjanya)</small>`:''}`:` — bentuk menyatu dari <b>${lem}</b>${r.sp?` (partikel <b>${esc(r.sp)}</b> tidak dipisah di sini)`:''}`)+
   `<div class=vtrule>${VTRULE[L]||''}</div>${vtForms(r)}</div>`}
 const mean=isP?r.m:(en.c?en.c[2]:r.m);
 h+=`<div class=vtmean>${esc(mean||'')}</div>`;
 if(e&&e[4])h+=`<div class=vtnote>${esc(e[4])}</div>`;
 if(ex.f)h+=`<div class=vtex><div class=eo>${esc(ex.f)} <button class=mini data-vt-a=say data-v=ex aria-label="Ucapkan contoh">🔊</button></div>${ex.i?`<div class=idn>${esc(ex.i)}</div>`:''}</div>`;
 if(!isP){h+=`<div class=vtst role=group aria-label="Status kartu"><small>Status kartu</small>${[[0,'Belum'],[1,'Dipelajari'],[2,'Hafal']].map(([v,t])=>`<button class="${(S.p[r.k]|0)==v?'on':''}" data-vt-a=st data-v=${v}>${t}</button>`).join('')}</div>`}
 if(refs.length>1)h+=`<div class=vtalt><small>Kata ini juga cocok dengan:</small>${refs.map((x,i)=>i==Math.min(P.c,refs.length-1)?'':`<button data-vt-a=cand data-v=${i}><b>${esc(x.w)}</b> ${x.lv?`<span class="vtpill t${x.t}"><i></i>${esc(x.lv)}</span>`:''} <small>${esc((String(x.k).slice(0,4)=='phv:'?x.m:(K[base(x.k)]||[])[2])||'')}</small></button>`).join('')}</div>`;
 h+=`<div class=vtsn><small>Kalimat</small><div class=eo>${esc(sn.text)}</div>${sn.tr?(P.tr?`<div class=idn>${esc(sn.tr)}</div>`:`<button class=mini data-vt-a=tr>👁 Lihat arti kalimat</button>`):''}<button class=mini data-vt-a=say data-v=s>🔊 Ucapkan kalimat</button></div>`;
 let gov=[];try{gov=vtGOver(sn,g)}catch(x){gov=[]}
 if(gov.length)h+=`<div class=vtalt><small>Grammar di bagian ini:</small>${gov.slice(0,3).map(o=>`<button data-vt-a=g2 data-v=${o.i}>🧩 <b>${esc(String((GK[o.s.k]||[])[4]||o.s.k).slice(0,36))}</b> ${o.s.lv?`<span class="vtpill t${o.s.t}"><i></i>${esc(o.s.lv)}</span>`:''}${o.s.src=='est'?' <small>perkiraan</small>':''}</button>`).join('')}</div>`;
 h+=`<div class=vtact>`+(isP?'':`<button data-vt-a=card>📚 Buka kartu</button><button data-vt-a=find>🔎 Teks lain</button>`)+`<button data-vt-a=copy>📋 Salin</button></div>`;
 /* navigasi antar kata bergaris bawah */
 h+=`<div class=vtnav><button data-vt-a=prev aria-label="Kata sebelumnya">‹ Sebelumnya</button><span id=vtPos></span><button data-vt-a=next aria-label="Kata berikutnya">Berikutnya ›</button></div>`;
 return h}
function vtPopEl(){let p=document.getElementById('vtp');if(!p){p=document.createElement('div');p.id='vtp';p.className='vtp';p.setAttribute('role','dialog');p.setAttribute('aria-label','Kamus kata');document.body.appendChild(p)}return p}
function vtMark(){document.querySelectorAll('.vt-on').forEach(x=>x.classList.remove('vt-on'));const P=VP;if(!P)return;
 const sn=VTS.get(P.sid);if(!sn)return;
 if(P.kind=='g'){document.querySelectorAll('.vg[data-gs="'+P.sid+'"][data-gi="'+P.i+'"]').forEach(x=>x.classList.add('vt-on'));return}
 const g=vtAnn(sn.L,sn.text)[P.i];if(!g)return;
 document.querySelectorAll('.vt[data-vs="'+P.sid+'"]').forEach(x=>{const o=vtAnn(sn.L,sn.text)[+x.dataset.vi];if(o&&(+x.dataset.vi==P.i||(g.g&&o.g==g.g)))x.classList.add('vt-on')})}
function vtDraw(){const P=VP,p=vtPopEl();if(!P){p.remove();document.body.classList.remove('vtpo');return}
 const keep=p.scrollTop;p.innerHTML=vtPopHtml();p.scrollTop=keep;document.body.classList.add('vtpo');vtMark();
 const all=vtList(),cur=document.querySelector('.vt-on'),ix=all.indexOf(cur),pos=document.getElementById('vtPos');if(pos&&all.length)pos.textContent=(ix>=0?ix+1:'–')+' / '+all.length}
function vtRoot(el){return(el&&el.closest('.lpn,.lpl,.lbd,.lbi,.sli,.vtex,.card'))||document.body}
function vtList(){const el=VP&&VP.el&&document.body.contains(VP.el)?VP.el:document.querySelector('.vt-on');const root=VP&&VP.root&&document.body.contains(VP.root)?VP.root:vtRoot(el);
 return[...root.querySelectorAll('.vt,.vg')].filter((x,i,a)=>{if(/\bvsc\b/.test(x.className))return false;
  if(x.classList&&x.classList.contains('vg')){return!a.some(y=>y!==x&&y.classList.contains('vg')&&y.dataset.gs==x.dataset.gs&&y.dataset.gi==x.dataset.gi&&a.indexOf(y)<i)}
  const f=a.find(y=>y.dataset.vs==x.dataset.vs&&y.dataset.vk==x.dataset.vk&&y.dataset.vi!=x.dataset.vi&&/\bvsp\b/.test(x.className)&&/\bvsp\b/.test(y.className));return!f||+f.dataset.vi>+x.dataset.vi})}
const vtElP=el=>el.classList&&el.classList.contains('vg')?{kind:'g',sid:+el.dataset.gs,i:+el.dataset.gi}:{kind:'w',sid:+el.dataset.vs,i:+el.dataset.vi};
function vtOpen(el){const E=vtElP(el),sid=E.sid,i=E.i;if(!VTS.get(sid))return;
 if(vtO().vtPA&&typeof LP!='undefined'&&LP&&LP.playing){try{lpPause()}catch(e){}}
 VP={kind:E.kind,sid,i,c:0,tr:0,el,root:vtRoot(el)};vtDraw();
 try{el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'})}catch(e){}}
function vtClose(){VP=null;vtDraw()}
function vtStep(d){const all=vtList();if(!all.length)return;const cur=document.querySelector('.vt-on'),ix=all.indexOf(cur);let n=ix<0?(d>0?0:all.length-1):(ix+d+all.length)%all.length;const el=all[n];
 VP=Object.assign(vtElP(el),{c:0,tr:0,el,root:VP&&VP.root});vtDraw();try{el.scrollIntoView({block:'center',behavior:'smooth'})}catch(e){}}
function vtCur(){const P=VP,sn=P&&VTS.get(P.sid);if(!sn||P.kind=='g')return null;const g=vtAnn(sn.L,sn.text)[P.i];if(!g)return null;
 const refs=g.refs.filter((r,i,a)=>a.findIndex(x=>x.w==r.w&&x.lv==r.lv&&x.pos==r.pos)==i);return{sn,g,r:refs[Math.min(P.c,refs.length-1)]||g.refs[0]}}
function vtSetStatus(k,v){if(v)S.p[k]=v;else delete S.p[k];try{fcFS(k)}catch(e){}try{save()}catch(e){}
 document.querySelectorAll('.vt[data-vk="'+CSS.escape(k)+'"]').forEach(x=>{x.classList.remove('s-n','s-w','s-m');x.classList.add('s-'+vtStat(k))})}
document.addEventListener('click',e=>{
 const w=e.target.closest&&e.target.closest('.vt,.vtlk,.vg');
 if(w&&(w.dataset.vs||w.dataset.gs)){e.preventDefault();e.stopPropagation();vtOpen(w);return}
 const b=e.target.closest&&e.target.closest('[data-vt-a]');
 if(b){e.stopPropagation();const a=b.dataset.vtA,v=b.dataset.v;
  if(a=='opt'){const O=vtO();O[b.dataset.o]=v;try{save()}catch(x){}vtRefresh();return}
  if(a=='tier'){const O=vtO(),t=+v,i=O.vtH.indexOf(t);if(i>=0)O.vtH.splice(i,1);else O.vtH.push(t);try{save()}catch(x){}vtRefresh();return}
  if(a=='gq'){const O=vtO();O.vtG=+O.vtG?0:1;try{save()}catch(x){}document.querySelectorAll('.vgq').forEach(b=>{b.classList.toggle('on',!!O.vtG);b.setAttribute('aria-pressed',!!O.vtG)});vtRefresh();return}
  if(a=='close'){vtClose();return}
  if(a=='prev'){vtStep(-1);return}if(a=='next'){vtStep(1);return}
  if(a=='g2'){if(VP){VP=Object.assign({},VP,{kind:'g',i:+v,c:0});vtDraw()}return}
  if(VP&&VP.kind=='g'){vtGAct(a,v);return}
  const C=vtCur();
  if(!C)return;
  if(a=='cand'){VP.c=+v;vtDraw();return}
  if(a=='tr'){VP.tr=1;vtDraw();return}
  if(a=='say'){const t=v=='w'?(C.g.g?C.r.w.replace(/^(?:der|die|das|de|het|to|sich|zich)\s+/i,''):C.sn.text.slice(C.g.a,C.g.b)):v=='ex'?vtSplitEx((vtEnt(C.r.k).e||[])[2]||'').f||(C.r.ex||[])[0]:C.sn.text;
   try{say(libSan(String(t||''),C.sn.L).f||t,C.sn.L)}catch(x){}return}
  if(a=='st'){if(String(C.r.k).slice(0,4)!='phv:'){vtSetStatus(C.r.k,+v);vtDraw()}return}
  if(a=='card'){try{if(typeof LP!='undefined'&&LP)lpClose()}catch(x){}const k=base(C.r.k);vtClose();tab='list';q='';fs='';try{fk=''}catch(x){}foc=k;try{libAddClose()}catch(x){}render();scrollTo(0,0);return}
  if(a=='find'){const k=C.r.k;try{if(typeof LP!='undefined'&&LP)lpClose()}catch(x){}vtClose();libAct('libfind',null,k);render();scrollTo(0,0);return}
  if(a=='copy'){const t=C.r.w+(vtEnt(C.r.k).e&&vtEnt(C.r.k).e[1]?' ('+vtEnt(C.r.k).e[1]+')':'')+' — '+((String(C.r.k).slice(0,4)=='phv:'?C.r.m:(K[base(C.r.k)]||[])[2])||'')+(C.r.lv?' ['+C.r.lv+']':'');
   try{navigator.clipboard.writeText(t).then(()=>toast('Disalin ✓')).catch(()=>toast(t))}catch(x){toast(t)}return}
  return}
 /* ketuk di luar popup menutupnya */
 if(VP&&!e.target.closest('#vtp')&&!e.target.closest('#vtp'))vtClose()},true);
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.vtC){vtO()[t.dataset.vtC]=t.checked?1:0;try{save()}catch(x){}vtRefresh()}
 else if(t.dataset&&t.dataset.vtSel=='vtGMx'){const O=vtO();O.vtGMx=O.vtGMx||{};O.vtGMx[vtGLangNow()]=+t.value||0;try{save()}catch(x){}vtRefresh()}});
function vtGLangNow(){try{if(typeof LP!='undefined'&&LP&&LP.L)return LP.L}catch(e){}try{if(typeof libOpenId!='undefined'&&libOpenId){const it=S.lib.find(x=>x.id==libOpenId);if(it)return it.L}}catch(e){}return(typeof libLg!='undefined'&&libLg)||'de'}
document.addEventListener('keydown',e=>{
 if(e.key=='Escape'&&VP){vtClose();e.stopPropagation();return}
 if((e.key=='Enter'||e.key==' ')&&e.target.classList&&(e.target.classList.contains('vt')||e.target.classList.contains('vtlk')||e.target.classList.contains('vg'))){e.preventDefault();vtOpen(e.target)}
 else if(VP&&(e.key=='ArrowRight'&&e.altKey)){e.preventDefault();vtStep(1)}else if(VP&&(e.key=='ArrowLeft'&&e.altKey)){e.preventDefault();vtStep(-1)}},true);
try{document.addEventListener('DOMContentLoaded',vtApply);addEventListener('load',()=>setTimeout(vtApply,400))}catch(e){}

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
function vtHtmlG(L,text,x,GS,O){const segs=O.vtM=='off'?[]:vtAnn(L,text),sid=vtSid(L,text,x&&x.tr,x&&x.tg);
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
  if(q&&!cur){const s=q.s,c0=GK[s.k],cls='vg g'+s.t+' gs-'+s.src+(q.np>1?' vgp'+(q.pi==0?' vgf':q.pi==q.np-1?' vgl':''):'')+(q.pi==q.np-1?' vgb':'')+((c0&&(s.cands[0].gen||s.cands[0].mi))&&s.src!='ai'?' gs-gen':'');
   h+=`<span class="${cls}" data-gs=${sid} data-gi=${q.gi} data-gk="${esc(s.k)}" tabindex=0 role=button title="Grammar: ${esc(c0?c0[4]:s.k)}${s.lv?' · '+esc(s.lv):''}${s.src=='est'?' (perkiraan)':''}">`;cur=q}
  if(vv){const r=vv.r,g=vv.g,cls='vt t'+r.t+' s-'+vv.st+(g.g?' vsp'+(g.gn==0?' vsf':g.gn==g.gl-1?' vsl':''):(r.sp?' vsa':''))+(a>g.a?' vsc':'');
   h+=`<span class="${cls}" data-vs=${sid} data-vi=${vv.i} data-vk="${esc(r.k)}" data-lv="${esc(vtLvLbl(r))}" tabindex=0 role=button title="${esc(r.w)}${r.lv?' · '+esc(r.lv):''}${g.g?' (terpisah)':''}">${esc(piece)}</span>`}
  else h+=esc(piece)}
 if(cur)h+='</span>';return h}
/* ---- popup grammar (VP.kind=='g') ---- */
const VTGSRC={ai:'ditandai AI ✓',ver:'terverifikasi pola',est:'perkiraan'};
function vtGCur(){const P=VP,sn=P&&VTS.get(P.sid);if(!sn||P.kind!='g')return null;const G=vtGAnn(sn.L,sn.text,{tg:sn.tg,sync:1})[P.i];if(!G)return null;const c=G.cands[Math.min(P.c,G.cands.length-1)]||G.cands[0];return{sn,G,c,g:GK[c.k]}}
function vtGMark(text,parts){let h='',p=0;parts.forEach(q=>{h+=esc(text.slice(p,q[0]))+'<mark>'+esc(text.slice(q[0],q[1]))+'</mark>';p=q[1]});return h+esc(text.slice(p))}
function vtGPopHtml(){const C=vtGCur();if(!C)return'';const{sn,G,c,g}=C,L=sn.L;if(!g)return'';const P=VP,surf=G.parts.map(q=>sn.text.slice(q[0],q[1])).join(' … ');
 const est=c.src=='est'||((c.gen||c.mi)&&c.src!='ai');
 let h=`<div class=vth><div class=vtw><span class="vts vgs t${c.t}">${esc(String(g[4]||'').slice(0,60))}</span></div><div class=vtbt><button class=mini data-vt-a=say data-v=w aria-label="Ucapkan potongan">🔊</button><button class=mini data-vt-a=close aria-label=Tutup>✕</button></div></div>`;
 h+=`<div class=vtmeta><span class=vtpos>🧩 Grammar</span>${vtPill(L,g[2]||'')}${vtScale(L,c.t)}<span class="vtpos vgsrc ${est?'est':c.src}">${est?'perkiraan':VTGSRC[c.src]}</span></div>`;
 if(est)h+=`<div class="vtnote">Dikenali dari pola yang longgar, jadi bisa meleset. Cek penjelasan dan contoh di bawah.</div>`;
 if(g[6])h+=`<div class=vgpat>${esc(String(g[6]))}</div>`;
 if(g[5])h+=`<div class=vtmean>${esc(String(g[5]))}</div>`;
 const nt=(g[8]&&g[8][0])?String(g[8][0]):'';if(nt)h+=`<div class=vtnote>${esc(nt)}</div>`;
 const exs=(g[7]||[]).slice(0,2).map(e=>{const ls=String(e).split('\n'),sp=vtSplitEx(ls[0]);return{f:sp.f,i:sp.i||ls.slice(1).join(' ')}}).filter(x=>x.f);
 if(exs.length)h+=`<div class=vtex><small>Contoh dari kartu</small>${exs.map(x=>`<div class=eo>${esc(x.f)}</div>${x.i?`<div class=idn>${esc(x.i)}</div>`:''}`).join('')}</div>`;
 h+=`<div class=vtsn><small>Potongan yang cocok di kalimat ini: <b>${esc(surf)}</b></small><div class=eo>${vtGMark(sn.text,G.parts)}</div>${sn.tr?(P.tr?`<div class=idn>${esc(sn.tr)}</div>`:`<button class=mini data-vt-a=tr>👁 Lihat arti kalimat</button>`):''}<button class=mini data-vt-a=say data-v=s>🔊 Ucapkan kalimat</button></div>`;
 /* kata bergaris bawah di dalam potongan */
 const vs=vtAnn(L,sn.text),ins=[];vs.forEach((x,i)=>{if(x.refs&&x.refs.length&&G.parts.some(q=>x.a<q[1]&&q[0]<x.b)&&!ins.some(y=>y.refs[0]===x.refs[0]))ins.push(Object.assign({i},x))});
 if(ins.length)h+=`<div class=vtalt><small>Kosakata di potongan ini:</small>${ins.slice(0,4).map(x=>`<button data-vt-a=gword data-v=${x.i}><b>${esc(x.refs[0].w)}</b> ${x.refs[0].lv?`<span class="vtpill t${x.refs[0].t}"><i></i>${esc(x.refs[0].lv)}</span>`:''}</button>`).join('')}</div>`;
 h+=`<div class=vtst role=group aria-label="Status kartu grammar"><small>Status grammar</small>${[[0,'Belum'],[1,'Dipelajari'],[2,'Hafal']].map(([v,t])=>`<button class="${(S.p[c.k]|0)==v?'on':''}" data-vt-a=st data-v=${v}>${t}</button>`).join('')}</div>`;
 if(G.cands.length>1)h+=`<div class=vtalt><small>Potongan ini juga cocok dengan grammar:</small>${G.cands.map((x,i)=>i==Math.min(P.c,G.cands.length-1)?'':`<button data-vt-a=cand data-v=${i}><b>${esc(String((GK[x.k]||[])[4]||x.k).slice(0,40))}</b> ${x.lv?`<span class="vtpill t${x.t}"><i></i>${esc(x.lv)}</span>`:''}${x.src=='est'?' <small>perkiraan</small>':''}</button>`).join('')}</div>`;
 h+=`<div class=vtact><button data-vt-a=gopen>📚 Buka kartu grammar</button><button data-vt-a=find>🔎 Teks lain</button><button data-vt-a=copy>📋 Salin</button></div>`;
 h+=`<div class=vtnav><button data-vt-a=prev aria-label="Sebelumnya">‹ Sebelumnya</button><span id=vtPos></span><button data-vt-a=next aria-label="Berikutnya">Berikutnya ›</button></div>`;
 return h}
function vtGAct(a,v){const C=vtGCur();if(!C)return;const{sn,G,c,g}=C;
 if(a=='cand'){VP.c=+v;vtDraw();return}
 if(a=='tr'){VP.tr=1;vtDraw();return}
 if(a=='st'){vtSetStatus(c.k,+v);vtDraw();return}
 if(a=='gword'){const vs=vtAnn(sn.L,sn.text),i=+v,el=document.querySelector('.vt[data-vs="'+VP.sid+'"][data-vi="'+i+'"]');if(vs[i]){VP={kind:'w',sid:VP.sid,i,c:0,tr:VP.tr,el:el||VP.el,root:VP.root};vtDraw()}return}
 if(a=='say'){const t=v=='s'?sn.text:G.parts.map(q=>sn.text.slice(q[0],q[1])).join(' ');try{say(libSan(String(t||''),sn.L).f||t,sn.L)}catch(x){}return}
 if(a=='gopen'){try{if(typeof LP!='undefined'&&LP)lpClose()}catch(x){}vtClose();
  try{const g0=GK[c.k];gFresh=0;S.gs=c.k;tab='gr';gFoc=1;if(g0){const f=g0[1]+':'+g0[2];if(!S.gf.includes(f)){S.gf=[f];S.o.gpri='';S.o.gfn=''}gLg=g0[1];gLv=1}try{save()}catch(x){}render();scrollTo(0,0)}catch(x){}return}
 if(a=='find'){try{if(typeof LP!='undefined'&&LP)lpClose()}catch(x){}vtClose();libAct('libfind',null,c.k);render();scrollTo(0,0);return}
 if(a=='copy'){const t=String(g[4]||'')+(g[6]?' — '+g[6]:'')+(g[5]?' — '+g[5]:'')+(g[2]?' ['+g[2]+']':'');try{navigator.clipboard.writeText(t).then(()=>toast('Disalin ✓')).catch(()=>toast(t))}catch(x){toast(t)}return}}
/* dari popup kata -> grammar yang menutupi kata itu */
function vtGOver(sn,g){const G=vtGAnn(sn.L,sn.text,{tg:sn.tg,sync:1}),O=vtO(),mx=O.vtGMx&&O.vtGMx[sn.L]?+O.vtGMx[sn.L]:0;const r=[];G.forEach((s,i)=>{if(O.vtH.indexOf(s.t)>=0||(mx&&s.t>mx))return;if(s.parts.some(q=>g.a<q[1]&&q[0]<g.b))r.push({i,s})});return r}
