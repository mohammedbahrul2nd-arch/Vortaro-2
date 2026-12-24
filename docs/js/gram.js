function rxLB(s,f){try{return new RegExp(s,f)}catch(e){return new RegExp(String(s).replace(/\(\?<[=!][^)]*\)/g,''),f)}}
/* =============================================================================================
   gram.js — v7.4  Penghubung kartu ⇄ Pustaka yang lebih akurat
   1. TAG dari AI (grammar & bentuk kata kerja) — dikonfirmasi dengan mencocokkan potongan teks ke kalimat
   2. Kata kerja/kata sifat Jepang: konjugator berlabel (て・た・意向・使役・受身 …) dari kosakata kartu
   3. Grammar Jepang: pola dengan slot (V-て + …) diverifikasi lewat bentuk kata kerja; partikel 1 huruf tidak
      lagi menandai semua kalimat
   4. Grammar Mandarin: hanzi + pinyin (suku kata) + kata kunci Indonesia
   5. Grammar Jerman/Belanda: deteksi fitur struktural (Perfekt, Präteritum, Passiv, Futur, Konjunktiv II,
      trennbar, zu-Infinitiv, Nebensatz, …) memakai bentuk kata kerja dari kartu verbmu
   6. 5 contoh dari Pustaka saat kartu dibuka
   ============================================================================================= */
const GM_VER='8.12.83',GM_AT='2026-12-24T09:40:00+07:00';/* satu-satunya nomor versi tampil; tools/gsb_release.py menyamakannya dengan VERSION di sw.js */
const gmB={n:0};
const gmNorm=s=>String(s||'').toLowerCase().normalize('NFC').replace(/[〜～~\s()（）「」『』\[\]【】\/／・…*+,，、.。:：;；!！?？"'’`\-–—]/g,'');
const gmHan=ch=>/[\u3400-\u9fff]/.test(ch);

/* ---------- 1. TAG dari AI ---------- */
const GM_TAGHEAD=/^\s*(?:={2,}\s*)?(?:TAG|TAGS)(?:\s+(?:GRAMMAR|TATA\s*BAHASA))?(?:\s*(?:&|DAN|\+|\/)\s*(?:KATA\s*KERJA|VERB|BENTUK(?:\s+KATA)?))?\s*(?:={2,})?\s*:?\s*$/i;
/* 7.126: baris yang tampak seperti baris tag («1. V: …», «[1] V: …», «Kalimat 1: V: …») tidak boleh dianggap awal kalimat baru yang menutup blok TAG */
const GM_TAGLIKE=/^\s*(?:[-*•>#]+\s*)*(?:kalimat\s+|no\.?\s*|nomor\s+)?[\[(]?\d+(?:\.\d+)?[\])]?\s*[.):：]?\s*\*{0,2}\s*(?:V|K|G\d*)\s*\*{0,2}\s*[:：=]/i;
function gmSplitTag(t){const lines=String(t).split('\n');const i=lines.findIndex(l=>GM_TAGHEAD.test(l.trim()));if(i<0)return{body:t,tag:''};
 let j=lines.length;for(let k=i+1;k<lines.length;k++){const l=lines[k];if((libHead(l)&&!GM_TAGLIKE.test(l))||/^\s*(?:daftar\s+)?(?:kartu\s+)?pembentuk\b[^\n]{0,45}$/i.test(l)){j=k;break}}
 return{body:lines.slice(0,i).concat(lines.slice(j)).join('\n'),tag:lines.slice(i+1,j).join('\n')}}
const GM_IDRES=[LIBID,LIBIDP,LIBID1,LIBID1P];
/* 7.126: pemisah «lemma > bentuk di kalimat»: > → -> => ⇒ ➜ ➔ ⟶ » dan tanda hubung/en-dash/em-dash BERSPASI */
const GM_ARR=/\s*(?:>|→|->|=>|＞|⇒|➜|➔|➡|⟶|»)\s*|\s+[–—-]\s+/;
function gmItems(ln){const r=[];r.bad=[];/* 7.126: «V: a > a, V: b > b» (dipisah koma) dipisah seperti «;» */ln=String(ln).replace(/[,，、]\s*(?=\*{0,2}(?:V|K|G\d*)\*{0,2}\s*[:：=])/gi,' ; ');for(const it of ln.split(/\s*[;；|｜]\s*/)){const t=it.trim();if(!t)continue;const m=t.match(/^(G\d*|V|K)(?:\s*#\d+)?\s*[:：=]\s*(.+)$/i);if(m)r.push({c:m[1].toUpperCase(),v:m[2].trim()});else r.bad.push(t)}return r}
/* 7.126: toleransi format nomor di blok TAG: «1. V: …», «1) V: …», «1: V: …», «Kalimat 1: V: …», «- 1. V: …» → «[1] V: …». Hanya bila setelah nomor langsung ada V:/K:/G…: (tidak menyentuh baris biasa). */
const gmTagLineNorm=ln=>String(ln).replace(/^\s*(?:[-*•>#]+\s*)*(?:kalimat\s+|no\.?\s*|nomor\s+)?(\d+(?:\.\d+)?)\s*[.):：]\s*(?=\*{0,2}\s*(?:V|K|G\d*)\s*\*{0,2}\s*[:：=])/i,'[$1] ');
/* 7.127.1 (P6a): lepas grup kurung AKHIR dengan pencocokan kurung seimbang (bacaan boleh memuat kurung, mis. «(お)湯を沸かす ((o)yu o wakasu)»); grup yang membuka di awal teks tidak dilepas */
function gmTailParen(s){s=String(s).replace(/\s+$/,'');const c=s.slice(-1);if(c!==')'&&c!=='）')return null;let d=0;
 for(let i=s.length-1;i>=0;i--){const ch=s[i];if(ch===')'||ch==='）')d++;else if(ch==='('||ch==='（'){d--;if(d==0)return i>0?{rest:s.slice(0,i).trimEnd(),inner:s.slice(i+1,-1).trim()}:null}}return null}
const gmStripTail=x=>{const t=gmTailParen(x);return t?t.rest:String(x)};
/* 7.127.1 (P5): tabel markdown «| 1 | V | lemma | bentuk |» → «[1] V: lemma > bentuk»; «| 1 | G1 | potongan |» → «[1] G1: potongan». Hasil: {ln} baris biasa, {skip:1} pemisah/judul tabel, {bad:1} baris tabel tak terbaca, null bukan tabel */
function gmTagTable(ln){const t=String(ln).replace(/^\s*(?:[-*•>]+\s*)*/,'');if(!/^\|/.test(t))return null;
 if(/^[\s|:\-–—=]+$/.test(t))return{skip:1};
 const c=t.replace(/^\||\|\s*$/g,'').split('|').map(x=>x.replace(/\*\*|`/g,'').trim());
 const num=x=>{const m=String(x).match(/^[\[(]?(\d{1,4}(?:\.\d{1,3})?)[\])]?\.?$/);return m?m[1]:''};
 if(c.length==2&&/^G\d+$/i.test(c[0])&&c[1])return{ln:c[0].toUpperCase()+' = '+c[1]};
 const n=num(c[0]),kd=(c[1]||'').match(/^(V|K|G\d*)$/i);
 if(n&&kd&&c[2]){const k=kd[1].toUpperCase();if(k[0]=='G')return{ln:'['+n+'] '+k+': '+c.slice(2).filter(Boolean).join(' ; ')};
  return{ln:'['+n+'] '+k+': '+c[2]+(c[3]?' > '+c[3]:'')+(c[4]?' ('+c[4]+')':'')}}
 return{bad:1,raw:t}}
function gmTagLines(tag){const out=[],leg={},badRows=[],RW=String(tag).split('\n');
 for(let ri=0;ri<RW.length;ri++){let ln=RW[ri].trim();if(!ln)continue;
  {const tb=gmTagTable(ln);if(tb){if(tb.skip)continue;if(tb.bad){const nx=(RW[ri+1]||'').trim(),h=gmTagTable(nx);if(!(h&&h.skip&&/^[\s|:\-–—=]+$/.test(nx.replace(/^\s*(?:[-*•>]+\s*)*/,''))))badRows.push(tb.raw);continue}ln=tb.ln}}
  ln=gmTagLineNorm(ln);
  const m=ln.match(/^(G\d+)\s*[=：:]\s*(.+)$/i);if(m&&!/^[\[【(（]/.test(ln)){leg[m[1].toUpperCase()]=m[2].trim();continue}
  let key='';for(const re of GM_IDRES){const mm=ln.match(re);if(mm){key=(re===LIBID||re===LIBIDP)?mm[1]+'.'+mm[2]:mm[1];ln=ln.slice(mm[0].length);break}}
  if(key)out.push({key,items:gmItems(ln),raw:ln.trim()})}
 return{leg,lines:out,badRows}}
/* judul kartu grammar -> kunci kartu */
const GMTK={};
const gmLvN=s=>String(s||'').replace(/\s+/g,'').toUpperCase();
function gmTitleMap(L){if(GMTK[L])return GMTK[L];const m=new Map(),add=(t,k)=>{t=gmNorm(t);if(!t)return;if(!m.has(t))m.set(t,[]);if(!m.get(t).includes(k))m.get(t).push(k)};
 for(const g of D.G){if(g[1]!=L)continue;const t=String(g[4]||'');add(t,g[0]);add(t.replace(/[（(][^)）]*[)）]/g,''),g[0]);for(const a of t.split(/\s*[\/／]\s*/))add(a.replace(/[（(][^)）]*[)）]/g,''),g[0])}
 return GMTK[L]=m}
/* 7.127: urutan level naik (untuk memilih kartu bila level tidak diketahui) */
const gmLvRank=l=>{l=gmLvN(l);let m=l.match(/^N([1-5])$/);if(m)return 10-m[1];m=l.match(/^HSK(\d)/);if(m)return+m[1];m=l.match(/^([ABC])([12])$/);return m?'ABC'.indexOf(m[1])*2+ +m[2]:99};
/* 7.127: judul boleh berakhiran «#N» (kartu berjudul kembar: kunci kartu berakhiran #N; kartu pertama tanpa suffix). Level diketahui + judul sama >1 kartu → semua (maks 8); level tak diketahui → maks 3, urut level naik. */
function gmTitleKeys(title,L,lv){let t=String(title||'').trim(),num=0;const nm=t.match(/\s*#(\d+)\s*$/);if(nm){num=+nm[1];t=t.slice(0,nm.index)}
 const lvm=t.match(/\s*[(\[（·]\s*(N[1-5]|HSK\s*\d|[ABC][12])\s*[)\]）]?\s*$/i);
 if(lvm){lv=lv||lvm[1];t=t.slice(0,lvm.index)}
 const m=gmTitleMap(L),n=gmNorm(t);if(!n)return[];let c=m.get(n)||[];
 if(!c.length){const alt=gmNorm(t.replace(/[（(][^)）]*[)）]/g,''));c=m.get(alt)||[]}
 if(!c.length&&n.length>=3){for(const [k,v] of m)if(k.startsWith(n)||(k.length>=4&&n.startsWith(k))){c=v;break}}
 let lvOk=false;
 if(lv&&c.length>1){const f=c.filter(k=>gmLvN(GK[k][2])==gmLvN(lv));if(f.length){c=f;lvOk=true}}
 if(num>1){const f=c.filter(k=>k.endsWith('#'+num));if(f.length)return f}
 if(lvOk)return c.slice(0,8);
 if(c.length>1)c=c.map((k,i)=>[k,i]).sort((a,b)=>gmLvRank(GK[a[0]][2])-gmLvRank(GK[b[0]][2])||a[1]-b[1]).map(x=>x[0]);
 return c.slice(0,3)}
/* lemma -> kunci kartu kosakata */
const GMWM={};
function gmWordMap(L){if(GMWM[L])return GMWM[L];const m=new Map();
 for(const c of D.C){const es=c[3][L];if(!es)continue;for(const e of es){let w=libLow(libC1(e[0])).replace(/^(?:der|die|das|de|het|sich|zich)\s+/,'');if(L=='ja'||L=='zh')w=w.replace(/\s+/g,'');if(!w)continue;const k=ik(c[0],L);if(!m.has(w))m.set(w,[]);if(!m.get(w).includes(k))m.get(w).push(k)}}
 return GMWM[L]=m}
const gmWordKeys0=(w,L)=>{w=libLow(libC1(w)).replace(/^(?:der|die|das|de|het|sich|zich)\s+/,'');if(L=='ja'||L=='zh')w=w.replace(/\s+/g,'');return gmWordMap(L).get(w)||[]};
const gmWordKeys=(w,L)=>{let r=gmWordKeys0(w,L);if(r.length)return r;for(const c of gmLemCands(w)){r=gmWordKeys0(c,L);if(r.length)return r}
 /* 7.127.1 (P4): NFC + tanpa pembungkus kutip/tanda baca akhir */
 const w2=gmSurfClean(String(w).normalize('NFC'));if(w2&&w2!==w){r=gmWordKeys0(w2,L);if(r.length)return r;for(const c of gmLemCands(w2)){r=gmWordKeys0(c,L);if(r.length)return r}}return[]};
const gmWordKey=(w,L)=>gmWordKeys(w,L)[0]||'';
/* potongan teks harus muncul di kalimat */
function gmSurfOk0(f,s,L){s=String(s||'').trim();if(!s)return true;
 const parts=s.split(/\s*(?:…|\.{3}|⋯)\s*/).filter(Boolean);
 if(L=='ja'||L=='zh'){const t=String(f).replace(/\s+/g,'');let p=0;for(const x of parts){const q=x.replace(/\s+/g,'');const i=t.indexOf(q,p);if(i<0)return false;p=i+q.length}return true}
 const t=' '+libTok(f,L).join(' ')+' ';let p=0;for(const x of parts){const q=' '+libTok(x,L).join(' ')+' ';const i=t.indexOf(q,p);if(i<0)return false;p=i+q.length-1}return true}
/* 7.127.1 (P4): potongan dicari apa adanya DULU (singkatan «etc.» tak rusak); bila gagal: NFC pada kalimat & potongan, lalu tanpa pembungkus kutip dan tanda baca akhir */
const GM_WRAPQ='“”"\'‘’「」『』«»',gmWrapRe=new RegExp('^['+GM_WRAPQ+'\\s]+|['+GM_WRAPQ+'\\s]+$','g'),gmTailPunc=/[.,;!?。、，！？]+$/;
const gmSurfClean=s=>String(s).split(/\s*(?:…|\.{3}|⋯)\s*/).map(x=>{let y=x.replace(gmWrapRe,'');y=y.replace(gmTailPunc,'').replace(gmWrapRe,'');return y}).filter(Boolean).join(' … ');
function gmSurfUse(f,s,L){s=String(s||'').trim();if(!s)return s;if(gmSurfOk0(f,s,L))return s;
 const f2=String(f).normalize('NFC'),s2=s.normalize('NFC');if(s2!==s&&gmSurfOk0(f2,s2,L))return s2;
 const s3=gmSurfClean(s2);if(s3&&s3!==s2&&gmSurfOk0(f2,s3,L))return s3;
 return gmSurfOk0(f2,s2,L)?s2:null}
const gmSurfOk=(f,s,L)=>gmSurfUse(f,s,L)!==null;
/* keluarkan tag per kalimat: kembalikan {map:{key:[tag]},drop,unres} */
/* v7.105.0: tag grammar boleh memuat sorotan terjemahan Indonesia: «Gn: potongan asing >> potongan Indonesia» (potongan Indonesia harus ada di baris Arti) */
const gmIdSplit=v=>{const m=String(v).split(/\s*(?:>>|»|⇒|＞＞)\s*/);return[m[0].trim(),(m[1]||'').trim()]};
const gmIdTrOk=(tr,s)=>{const t=String(tr).toLowerCase().replace(/\s+/g,' '),ps=String(s).split(/\s*(?:…|\.{3})\s*/).map(x=>x.trim().toLowerCase().replace(/\s+/g,' ')).filter(Boolean);return ps.length>0&&ps.every(p=>t.includes(p))};

/* 7.126: kata entri kartu (e[0]) yang cocok dengan lemma tag (atau bentuk di kalimat); '' bila tak ada yang cocok */
function gmCanonEntry(wks,lem,surf,L){const cl=gmEnV(lem),sf=gmEnV(surf);let hit='';
 for(const wk of wks){const c=K[base(wk)],es=c&&c[3][lang(wk)];if(!es)continue;
  for(const e of es){const w=gmEnV(e[0]);if(w&&w==cl)return e[0]}
  if(!hit)for(const e of es){const w=gmEnV(e[0]);if(w&&sf&&w==sf){hit=e[0];break}}}
 return hit}
function gmResolveTags(tag,L,sentOf,iOf){const P=gmTagLines(tag),map={};let drop=0,unres=0,n=0,idDrop=0;
 /* v7.29.0 (B5): daftar tag yang gagal masuk beserta alasannya */
 const fail=[],F=(key,kind,name,surface,reason)=>fail.push({key,kind,name:String(name||''),surface:String(surface||''),reason}),many={},twin={};
 const dsc=it=>{if(it.c=='V'||it.c=='K'){const sp=it.v.split(GM_ARR);return{kind:it.c,name:sp[0].trim(),surface:gmStripTail((sp[1]||sp[0]).trim())}}
  if(/^G\d+$/.test(it.c))return{kind:'G',name:P.leg[it.c]||it.c,surface:gmStripTail(gmIdSplit(it.v)[0]).trim()};
  const mm=gmIdSplit(it.v)[0].match(/^(.*?)\s*(?:＝|=)\s*(.+)$/);return{kind:'G',name:mm?mm[1].trim():gmIdSplit(it.v)[0],surface:mm?gmStripTail(mm[2].trim()):''}};
 (P.badRows||[]).forEach(b=>F('','?',b,'','baris tabel tidak terbaca (pakai kolom: nomor | V | lemma | bentuk  atau  nomor | G1 | potongan)'));
 for(const ln of P.lines){const f=sentOf(ln.key),bad=ln.items.bad||[];
  if(f==null){for(const it of ln.items){const d=dsc(it);F(ln.key,d.kind,d.name,d.surface,'nomor kalimat tidak ada di teks yang ditempel')}
   bad.forEach(b=>F(ln.key,'?',b,'','nomor kalimat tidak ada di teks yang ditempel; format tag juga tidak dikenali'));
   if(!ln.items.length&&!bad.length)F(ln.key,'?',ln.raw,'','nomor kalimat tidak ada di teks dan baris tidak berisi tag yang dikenali');continue}
  bad.forEach(b=>F(ln.key,'?',b,'','format tag tidak dikenali (pakai V:lemma > potongan, atau G1:potongan)'));
  if(!ln.items.length&&!bad.length)F(ln.key,'?',ln.raw,'','baris tidak berisi tag yang dikenali');
  for(const it of ln.items){
   if(it.c=='V'||it.c=='K'){const sp=it.v.split(GM_ARR);let lem=sp[0].trim(),s=(sp[1]||sp[0]).trim(),fm='';lem=lem.replace(gmWrapRe,'')||lem;
    const fmm=gmTailParen(s);if(fmm){fm=fmm.inner;s=fmm.rest.trim()}
    if(!fm&&sp[2])fm=sp[2].trim();
    {const su=gmSurfUse(f,s,L);if(su===null){drop++;F(ln.key,it.c,lem,s,'potongan teks tidak ada di kalimat');continue}s=su}
    let wks=gmWordKeys(lem,L);if(!wks.length)wks=gmWordKeys(s,L);
    /* 7.127: lemma dengan >8 kartu: kartu yang glosnya ada di arti Indonesia kalimat didahulukan, lalu dipotong 8 (ukuran penyimpanan) */
    if(wks.length>8){const I=iOf?iOf(ln.key):'';let a=[],b=[];for(const k of wks)(I&&gmIdOk(I,k)?a:b).push(k);many[lem]=wks.length;wks=a.concat(b)}
    const wk=wks[0]||'';if(!wk)F(ln.key,it.c,lem,s,'kartu kosakata tidak ditemukan (tag disimpan sebagai catatan tanpa tautan)');
    /* 7.126: n = kata entri di database bila lemma (tanpa bacaan/kurung) cocok dengan salah satu entri kartu; supaya cocok per entri */
    const nn=wk?gmCanonEntry(wks,lem,s,L):lem;
    (map[ln.key]=map[ln.key]||[]).push({t:'v',k:wk,ks:wks.slice(0,8),n:nn||lem,s,f:fm});n++;continue}
   let title='',s='',keys=[];const sp2=gmIdSplit(it.v),vv=sp2[0],idp=sp2[1];
   if(/^G\d+$/.test(it.c)){title=P.leg[it.c]||'';s=vv;keys=title?gmTitleKeys(title,L):[]}
   else{const mm=vv.match(/^(.*?)\s*(?:＝|=)\s*(.+)$/);if(mm){title=mm[1].trim();s=mm[2].trim()}else{title=vv;s=''}keys=gmTitleKeys(title,L)}
   s=gmStripTail(s).trim();
   {const su=gmSurfUse(f,s,L);if(su===null){drop++;F(ln.key,'G',title||it.v,s,'potongan teks tidak ada di kalimat');continue}s=su}
   const trI=iOf?iOf(ln.key):'';let idv='';if(idp&&idp!='-'&&idp!='–'){if(trI&&gmIdTrOk(trI,idp))idv=idp;else idDrop++}
   const idO=idv?{id:idv}:{};
   if(!keys.length){unres++;F(ln.key,'G',title||it.c,s,/^G\d+$/.test(it.c)&&!title?'legenda '+it.c+' tidak ditemukan (baris "'+it.c+' = judul grammar")':'judul grammar tidak cocok dengan kartu mana pun');(map[ln.key]=map[ln.key]||[]).push({t:'g',k:'',n:title||it.v,s,...idO});continue}
   if(keys.length>1){const l0=GK[keys[0]][2],nm0=GK[keys[0]][4]+' ('+(keys.every(k=>GK[k][2]==l0)?l0:'beberapa level')+')';twin[nm0]=keys.length}
   keys.forEach(k=>{(map[ln.key]=map[ln.key]||[]).push({t:'g',k,n:GK[k][4],s,...idO});n++})}}
 return{map,drop,unres,n,fail,idDrop,many,twin}}
/* pasang ke hasil parser (ps atau sents) */
function gmApplyTags(r,tag,L){if(!tag||!tag.trim())return;let res,ordWarn=0;
 if(r.sents){const idx=new Map();r.sents.forEach((s,i)=>{if(s.n)idx.set(String(s.n),i)});
  /* 7.127 (P3): bila SEMUA kalimat tanpa nomor tetapi blok TAG bernomor, petakan menurut urutan (1 = kalimat pertama); sebagian kosong: tidak menebak */
  if(!idx.size&&r.sents.length&&r.sents.every(s=>!s.n)&&gmTagLines(tag).lines.length){r.sents.forEach((s,i)=>idx.set(String(i+1),i));ordWarn=1}
  res=gmResolveTags(tag,L,key=>idx.has(key)?r.sents[idx.get(key)].f:null,key=>idx.has(key)?r.sents[idx.get(key)].i||'':'');
  for(const k in res.map)r.sents[idx.get(k)].tg=res.map[k]}
 else if(r.ps){const idx=new Map();r.ps.forEach((p,pi)=>(p.ks||[]).forEach((k,si)=>{if(k&&!idx.has(k))idx.set(k,[pi,si])}));
  res=gmResolveTags(tag,L,key=>idx.has(key)?r.ps[idx.get(key)[0]].f[idx.get(key)[1]]:null,key=>{if(!idx.has(key))return'';const q=r.ps[idx.get(key)[0]];return q.a!==0&&q.i?q.i[idx.get(key)[1]]||'':''});
  for(const k in res.map){const [pi,si]=idx.get(k),p=r.ps[pi];if(!p.tg)p.tg=p.f.map(()=>0);p.tg[si]=res.map[k]}}
 r.warn=r.warn||[];r.fail=res.fail||[];
 if(ordWarn)r.warn.push('nomor kalimat di badan teks tidak terbaca; tag dipetakan menurut urutan.');
 if(res.n)r.tagN=res.n;
 if(res.drop)r.warn.push(res.drop+' tag dibuang karena potongan teksnya tidak ada di kalimat (kemungkinan salah ketik/halusinasi AI).');
 if(res.idDrop)r.warn.push(res.idDrop+' sorotan terjemahan Indonesia (setelah >>) dibuang karena potongannya tidak ada di baris Arti.');
 /* 7.127 (P0): kegagalan diam-diam dibuat terlihat (peringatan, bukan galat; hitungan «tag gagal masuk» tak berubah) */
 {const mk=Object.keys(res.many||{});if(mk.length)r.warn.push('lemma "'+mk[0]+'" dipakai '+res.many[mk[0]]+' kartu; tag ditautkan ke 8 kartu'+(mk.length>1?' (dan '+(mk.length-1)+' lemma lain yang dipakai >8 kartu)':'')+' — kartu yang glosnya ada di arti kalimat didahulukan.');
  const tk=Object.keys(res.twin||{});if(tk.length)r.warn.push('judul "'+tk[0]+'" cocok '+res.twin[tk[0]]+' kartu kembar; tag ditautkan ke semuanya (tulis "#N" di legenda/judul untuk memilih satu kartu)'+(tk.length>1?' (dan '+(tk.length-1)+' judul lain)':'')+'.')}
 if(res.unres)r.warn.push(res.unres+' tag grammar tidak cocok dengan kartu mana pun (tetap disimpan sebagai catatan).');
 if(!res.n&&!res.unres&&!res.drop)r.warn.push('Blok TAG ditemukan tetapi tidak ada baris bernomor yang cocok.')}

/* ---------- v7.33: laporan kartu/grammar di prompt yang belum masuk (tanpa tag) ---------- */
/* ambil daftar kartu dari prompt Kelas AI Pustaka (bagian KARTU PRIORITAS / KARTU BARU): {k,kind:'V'|'G',name,gloss,lv} */
function gmPromptCards(prompt,L){const out=[],seen=new Set(),lines=String(prompt||'').replace(/\u27E6\/?K\u27E7/g,'').split(/\r?\n/);let on=0,kind='';
 const gk=Object.values(GK).filter(g=>g[1]==L);let vc=null;
 const vcards=()=>vc||(vc=D.C.filter(c=>c[3][L]&&c[3][L].length));
 for(const raw of lines){const ln=raw.trim();
  if(/^KARTU (PRIORITAS|BARU)\b/.test(ln)){on=1;kind='';continue}
  if(on&&/^[A-ZÀ-Ý][A-ZÀ-Ý ]{4,}[:(]/.test(ln)&&!/^KARTU (PRIORITAS|BARU)/.test(ln)){on=0;continue}
  if(!on)continue;
  if(/^Kosakata\b/i.test(ln)){kind='V';continue}if(/^Grammar\b/i.test(ln)){kind='G';continue}
  const m=ln.match(/^[-•]\s+(.+)$/);if(!m||!kind)continue;let t=m[1].replace(/\s+—\s+[^—]*(?:contoh|muncul)[^—]*$/,'');
  if(kind=='G'){const gm=t.match(/^(.+?)\s+\[([^\]]+)\]/);if(!gm)continue;const ti=gm[1].trim(),g=gk.find(x=>x[4]==ti&&x[2]==gm[2])||gk.find(x=>x[4]==ti);if(g&&!seen.has(g[0])){seen.add(g[0]);out.push({k:g[0],kind:'G',name:g[4],lv:g[2]})}}
  else{const em=t.match(/^(.+?)\s+=\s+(.+?)\s+\[[^\]]*\]/);if(!em)continue;const head=em[1],gloss=em[2].trim(),w=head.split(' / ')[0].replace(/\s*[（(][^()（）]*[)）]\s*$/,'').trim();
   const cs=vcards().filter(c=>c[3][L].some(e=>e[0]==w)),c=cs.find(x=>x[2]==gloss)||cs[0];
   if(c){const k=ik(c[0],L);if(!seen.has(k)){seen.add(k);out.push({k,kind:'V',name:w,gloss:c[2]})}}}}
 return out}
/* r = hasil parser (sents / ps), prompt = teks prompt, raw = teks yang ditempel */
function gmTagReport(r,prompt,raw,L){const cards=gmPromptCards(prompt,L);if(!cards.length)return null;
 const tagged=new Map(),sents=[];
 const add=(tg,f,i)=>{sents.push(f||'');if(!tg)return;for(const t of tg){const ks=t.t=='v'?gmTagKeys(t):(t.k?[t.k]:[]);for(const k of ks){const a=tagged.get(k)||{n:0,v:0};a.n++;if(t.t!='v'||gmIdOk(i,k))a.v++;tagged.set(k,a)}}};
 if(r.sents)r.sents.forEach(s=>add(s.tg,s.f,s.i));
 else if(r.ps)r.ps.forEach(p=>p.f.forEach((f,si)=>add(p.tg&&p.tg[si],f,p.a!==0&&p.i?p.i[si]||'':'')));
 const skip=[];String(raw||'').split(/\r?\n/).forEach(l=>{const m=l.match(/Dilewati\s*[:：]\s*(.+)$/i);if(m)skip.push(m[1].trim())});
 const fl=r.fail||[],txt=sents.join('\n').toLowerCase(),res={n:cards.length,nS:sents.length,ok:0,unv:[],miss:[]};
 for(const c of cards){const a=tagged.get(c.k);
  if(a&&(c.kind=='G'||a.v>0)){res.ok++;continue}
  if(a){res.unv.push({...c,att:1,why:'ada tag V:, tetapi terjemahan Indonesia kalimat tidak memuat arti kartu ('+(c.gloss||'')+'), jadi belum terverifikasi'});continue}
  const key=x=>c.kind=='G'?gmTitleKeys(x.name,L).includes(c.k)||x.name==c.name:(x.kind=='V'||x.kind=='K')&&(gmWordKeys(x.name,L).includes(c.k)||gmWordKeys(x.surface,L).includes(c.k));
  const f=fl.find(x=>key(x)),nm=String(c.name).toLowerCase(),sk=skip.find(x=>x.toLowerCase().includes(nm));
  let why;
  if(f)why='tag ada tapi gagal (kalimat '+f.key+'): '+f.reason;
  else if(sk)why='dilewati oleh AI: '+sk.slice(0,120);
  else if(c.kind=='V'&&txt.includes(nm))why='kata tampak di kalimat tetapi tidak ada tag V: yang menunjuk kartu ini';
  else if(c.kind=='G')why='tidak ada tag grammar (G…) yang menunjuk grammar ini';
  else why='tidak ada kalimat dan tidak ada tag yang memuat kartu ini';
  res.miss.push({...c,why,att:(f||sk)?1:0})}
 return res}
/* ---------- 2. Jepang: konjugator berlabel dari kosakata kartu ---------- */
const GMJR={'う':['わ','い','う','え','お'],'く':['か','き','く','け','こ'],'ぐ':['が','ぎ','ぐ','げ','ご'],'す':['さ','し','す','せ','そ'],'つ':['た','ち','つ','て','と'],'ぬ':['な','に','ぬ','ね','の'],'ぶ':['ば','び','ぶ','べ','ぼ'],'む':['ま','み','む','め','も'],'る':['ら','り','る','れ','ろ']};
/* kata kerja ~る golongan 1 (godan) yang berbentuk seperti golongan 2 */
const GMJ_GK=['帰る','返る','入る','走る','切る','知る','要る','限る','減る','蹴る','参る','喋る','滑る','握る','散る','焦る','湿る','捻る','練る','照る','陥る','遮る','罵る','翻る','覆る','嘲る','煎る','炒る','混じる','交じる','弄る','蘇る','甦る'];
const GMJ_GKANA=new Set(['はいる','はしる','しる','かぎる','へる','ける','まいる','しゃべる','すべる','にぎる','ちる','あせる']);
const GMJ_BOTH=new Set(['かえる','きる']);
const GMJF={dict:'辞書形',masu:'ます形',stem:'連用形',nai:'ない形',naistem:'ず形',te:'て形',ta:'た形',tari:'たり形',tara:'たら形',ba:'ば形',ou:'意向形',imp:'命令形',tai:'たい形',pot:'可能形',pass:'受身形',caus:'使役形',cpass:'使役受身形',Ai:'い形容詞',ku:'〜く',kunai:'〜くない',katta:'〜かった',kute:'〜くて',kereba:'〜ければ',sa:'〜さ',sou:'〜そう',Ana:'な形容詞',na:'〜な',ni:'〜に',de:'〜で',da:'〜だ/じゃない'};
const GMJFI={dict:'bentuk kamus',masu:'sopan (〜ます)',stem:'akar-ます',nai:'negatif',naistem:'akar-ない/ず',te:'bentuk-te',ta:'lampau',tari:'〜たり',tara:'〜たら (jika)',ba:'jika (〜ば)',ou:'ajakan/niat (〜よう)',imp:'perintah',tai:'ingin (〜たい)',pot:'potensial (bisa)',pass:'pasif',caus:'kausatif (menyuruh)',cpass:'kausatif-pasif',sa:'kata benda (〜さ)',sou:'tampaknya (〜そう)'};
const gmFormName=f=>String(f).split('+').map(x=>GMJF[x]||x).join(' + ');
const gmFormId=f=>String(f).split('+').map(x=>GMJFI[x]).filter(Boolean).join(' + ');
function gmJaCls(base,kana){
 if(/する$/.test(base)||/為る$/.test(base))return['suru'];
 if(/(?:来る|^くる|[てで]くる)$/.test(base))return['kuru'];
 const last=base.slice(-1);if(last!='る')return GMJR[last]?['godan']:[];
 if(GMJ_GK.some(w=>base.endsWith(w)))return['godan'];
 const kn=/^[ぁ-ゟー]+$/.test(base)?base:(kana||'');
 if(GMJ_BOTH.has(base)||GMJ_BOTH.has(kn))return['ichi','godan'];
 if(GMJ_GKANA.has(base)||(!/[㐀-鿿]/.test(base)&&GMJ_GKANA.has(kn)))return['godan'];
 const pen=(kn||base).slice(-2,-1);
 if(/[㐀-鿿]/.test(base)&&!kn){return base.length==2&&'見着居出寝似煮得経干射'.includes(base[0])?['ichi']:['godan','ichi']}
 return 'いきぎしじちぢにひびぴみりえけげせぜてでねへべぺめれ'.includes(pen)?['ichi']:['godan']}
function gmIchi(base){const S=base.slice(0,-1);return{dict:[base],masu:[S+'ます',S+'ません',S+'ました',S+'ませんでした',S+'ましょう'],stem:[S],nai:[S+'ない',S+'なかった',S+'なく',S+'なくて',S+'なければ',S+'ないで'],naistem:[S],te:[S+'て'],ta:[S+'た'],tari:[S+'たり'],tara:[S+'たら'],ba:[S+'れば'],ou:[S+'よう'],imp:[S+'ろ',S+'よ'],tai:[S+'たい',S+'たかった',S+'たくない',S+'たく']}}
function gmGodan(base){const last=base.slice(-1),S=base.slice(0,-1),r=GMJR[last];if(!r)return null;const[a,i,u,e,o]=r;
 let te,ta;if('うつる'.includes(last)){te='って';ta='った'}else if('ぬぶむ'.includes(last)){te='んで';ta='んだ'}else if(last=='く'){te='いて';ta='いた'}else if(last=='ぐ'){te='いで';ta='いだ'}else{te='して';ta='した'}
 if(/(?:行く|いく)$/.test(base)){te='って';ta='った'}
 return{dict:[base],masu:[S+i+'ます',S+i+'ません',S+i+'ました',S+i+'ませんでした',S+i+'ましょう'],stem:[S+i],nai:[S+a+'ない',S+a+'なかった',S+a+'なく',S+a+'なくて',S+a+'なければ',S+a+'ないで'],naistem:[S+a],te:[S+te],ta:[S+ta],tari:[S+ta+'り'],tara:[S+ta+'ら'],ba:[S+e+'ば'],ou:[S+o+'う'],imp:[S+e],tai:[S+i+'たい',S+i+'たかった',S+i+'たくない',S+i+'たく']}}
function gmSuru(base){const P=base.slice(0,-2);return{dict:[base],masu:[P+'します',P+'しません',P+'しました',P+'しませんでした',P+'しましょう'],stem:[P+'し'],nai:[P+'しない',P+'しなかった',P+'しなく',P+'しなくて',P+'しなければ',P+'しないで'],naistem:[P+'せ',P+'し'],te:[P+'して'],ta:[P+'した'],tari:[P+'したり'],tara:[P+'したら'],ba:[P+'すれば'],ou:[P+'しよう'],imp:[P+'しろ',P+'せよ'],tai:[P+'したい',P+'したかった',P+'したくない',P+'したく']}}
function gmKuru(base){const P=base.slice(0,-2),kj=/来る$/.test(base),k=kj?'来':'き',ko=kj?'来':'こ',ku=kj?'来':'く';
 return{dict:[base],masu:[P+k+'ます',P+k+'ません',P+k+'ました',P+k+'ませんでした',P+k+'ましょう'],stem:[P+k],nai:[P+ko+'ない',P+ko+'なかった',P+ko+'なく',P+ko+'なくて',P+ko+'なければ',P+ko+'ないで'],naistem:[P+ko],te:[P+k+'て'],ta:[P+k+'た'],tari:[P+k+'たり'],tara:[P+k+'たら'],ba:[P+ku+'れば'],ou:[P+ko+'よう'],imp:[P+(kj?'来い':'こい')],tai:[P+k+'たい',P+k+'たかった',P+k+'たくない',P+k+'たく']}}
function gmDeriv(base,cls){const last=base.slice(-1),S=base.slice(0,-1);
 if(cls=='ichi')return{pot:S+'られる',pass:S+'られる',caus:S+'させる',cpass:S+'させられる'};
 if(cls=='godan'){const r=GMJR[last];if(!r)return{};return{pot:S+r[3]+'る',pass:S+r[0]+'れる',caus:S+r[0]+'せる',cpass:S+r[0]+'せられる'}}
 if(cls=='suru'){const P=base.slice(0,-2);return{pot:P+'できる',pass:P+'される',caus:P+'させる',cpass:P+'させられる'}}
 if(cls=='kuru'){const P=base.slice(0,-2),k=/来る$/.test(base)?'来':'こ';return{pot:P+k+'られる',pass:P+k+'られる',caus:P+k+'させる',cpass:P+k+'させられる'}}
 return{}}
const GMJ={built:0,idx:new Map(),sets:{},lem:new Map()};
function gmJaBuild(){if(GMJ.built)return GMJ;GMJ.built=1;const idx=GMJ.idx,sets=GMJ.sets;
 const addSet=(t,s)=>{(sets[t]||(sets[t]=new Set())).add(s)};
 const addIdx=(s,k,f,lem)=>{if(s.length<2)return;if(!/[㐀-鿿]/.test(s)&&s.length<3)return;let a=idx.get(s);if(!a){a=[];idx.set(s,a)}if(!a.some(x=>x.k==k&&x.f==f))a.push({k,f,lem})};
 const put=(forms,pre,key,lem)=>{for(const t in forms)for(const s of forms[t]){addSet(t,s);addIdx(s,key,pre?pre+'+'+t:t,lem)}};
 for(const c of D.C){const es=c[3].ja;if(!es||!es.length||(c[1]!='V'&&c[1]!='A'))continue;const key=ik(c[0],'ja');
  for(const e of es){for(let alt of String(e[0]).split(/\s*[\/、]\s*/)){alt=alt.replace(/[（(][^)）]*[)）]/g,'').replace(/\s+/g,'').trim();if(!alt||/[～〜~…]/.test(alt))continue;
   (GMJ.lem.get(alt)||GMJ.lem.set(alt,[]).get(alt)).push(key);
   if(c[1]=='A'){gmJaAdj(alt,key,addSet,addIdx);continue}
   const kana=(libRomaji2Kana(e[1]||'')||[])[0]||'';
   for(const cls of gmJaCls(alt,kana)){
    const F=cls=='ichi'?gmIchi(alt):cls=='godan'?gmGodan(alt):cls=='suru'?gmSuru(alt):gmKuru(alt);if(!F)continue;
    put(F,'',key,alt);
    const dv=gmDeriv(alt,cls);for(const d in dv){const I=gmIchi(dv[d]);
     for(const t of['dict','masu','nai','te','ta','ba','tai']){for(const s of I[t]){addSet(t,s);addIdx(s,key,t=='dict'?d:d+'+'+t,alt)}}
     for(const t of['stem','naistem','tari','tara','ou','imp'])for(const s of I[t])addSet(t,s)}}}}}
 return GMJ}
function gmJaAdj(base,key,addSet,addIdx){const naI=['きれい','綺麗','奇麗','嫌い','きらい','大嫌い','だいきらい'];
 const isI=/い$/.test(base)&&!naI.some(x=>base.endsWith(x));
 const add=(t,s,pre)=>{addSet(pre||t,s);addIdx(s,key,t,base)};
 if(isI){let S=base.slice(0,-1);if(base=='いい')S='よ';
  addSet('Ai',base);addSet('Aistem',S);addIdx(base,key,'Ai',base);
  add('ku',S+'く','ku');add('kunai',S+'くない','kunai');add('katta',S+'かった','katta');add('kute',S+'くて','kute');add('kereba',S+'ければ','kereba');add('sa',S+'さ','sa');add('sou',S+'そう','sou');
  addSet('ta',S+'かった');addSet('te',S+'くて');addSet('nai',S+'くない');addSet('ba',S+'ければ')}
 else{addSet('Ana',base);addIdx(base,key,'Ana',base);add('na',base+'な','na');add('ni',base+'に','ni');add('sa',base+'さ','sa');add('da',base+'だった','da');add('da',base+'じゃない','da')}}
/* deteksi bentuk di satu kalimat (pencocokan terpanjang) */
function gmJaScan(s){gmJaBuild();const t=String(s||'').replace(/\s+/g,''),out=[],idx=GMJ.idx;
 for(let i=0;i<t.length;){let hit=null;for(let n=Math.min(14,t.length-i);n>=2;n--){const a=idx.get(t.substr(i,n));if(a){hit={s:t.substr(i,n),i,a};break}}
  if(hit){out.push(hit);i+=hit.s.length}else i++}
 return out}
/* teks sebelum posisi p berakhir dengan bentuk bertipe types? */
function gmJaBefore(flat,p,types){gmJaBuild();for(let k=1;k<=10&&k<=p;k++){const sub=flat.slice(p-k,p);for(const t of types){const st=GMJ.sets[t];if(st&&st.has(sub))return t}}return''}

/* ---------- 3. Spesifikasi & penilaian per kartu grammar ---------- */
/* tingkat: 3 = ditandai AI · 2 = pasti (terverifikasi) · 1 = perkiraan lemah · 0 = tidak cocok */
function gmRec(d,i){d.rc=d.rc||[];let r=d.rc[i];if(r)return r;const f=d.sents[i],flat=String(f).replace(/\s+/g,'');
 r=d.rc[i]={f,flat,r:(d.rs&&d.rs[i])||'',i:(d.is&&d.is[i])||'',tg:(d.tgs&&d.tgs[i])||null,L:d.L,d1:{flat,sents:[f]}};
 if(d.L!='ja'&&d.L!='zh'){const tk=libTok(f,d.L),cnt=new Map();tk.forEach(w=>cnt.set(w,(cnt.get(w)|0)+1));r.tk=tk;r.d1.cnt=cnt;r.d1.sT=[new Set(tk)]}
 return r}
function gmRaw(rec,key){const F=libForms(key);if(!F)return 0;let n=0;for(const a of F.alts)n+=libCount1(rec.d1,a);return n}
const GMS=new Map();
function gmSpec(key){if(GMS.has(key))return GMS.get(key);const g=GK[key];let sp=null;try{sp=g?gmBuild(g,key):null}catch(e){sp=null}GMS.set(key,sp);return sp}
function gmBuild(g,key){const L=g[1];if(L=='ja')return gmJaSpec(g,key);if(L=='zh')return gmZhSpec(g,key);if(L=='de'||L=='nl')return gmEuSpec(g,key);if(L=='en')return gmEnSpec(g,key);return{L,k:'raw'}}

/* --- Jepang --- */
const GMJ_CATRE=/(副词|短语|谓语|定语|状语|补语|主语|宾语|词语|量词|名词|动词|形容词|结构|类型|后缀|复句|副詞|名詞|動詞|形容詞)/;
const GMJ_PRE=[[/V[-‑ ]?(?:te|て)(?![a-z])/i,'te'],[/V[-‑ ]?tara/i,'tara'],[/V[-‑ ]?(?:ta|た)(?![a-z])/i,'ta'],[/V[-‑ ]?(?:nai|ない)[^+]*(?:buang|stem|akar)/i,'naistem'],[/V[-‑ ]?(?:nai|ない)(?![a-z])/i,'nai'],[/V[-‑ ]?masu[^+]*(?:buang|stem|akar)/i,'stem'],[/V[-‑ ]?(?:renyou|stem)/i,'stem'],[/V[-‑ ]?(?:ba|ば)(?![a-z])/i,'ba'],[/V[-‑ ]?(?:kamus|jisho|dict)/i,'dict'],[/V[-‑ ]?(?:ikou|ou\b|volisi)/i,'ou'],[/V[-‑ ]?(?:sase|kausatif)/i,'caus'],[/V[-‑ ]?(?:rare|pasif)/i,'pass'],[/V[-‑ ]?(?:potensial|kanou)/i,'pot'],[/Sifat[-‑ ]?i[^+]*(?:buang|stem|akar)/i,'Aistem'],[/(?:Sifat|Adj)[-‑ ]?i(?![a-z])/i,'Ai'],[/(?:Sifat|Adj)[-‑ ]?na(?![a-z])/i,'Ana'],[/V[-‑ ]?masu/i,'masu']];
const GMJ_VER=new Set(['te','ta','tara','nai','naistem','stem','ba','dict','ou','caus','pass','pot','Ai','Aistem','Ana','masu']);
const GMJ_GEN={te:/[てで]$/,ta:/[たた]$/,nai:/ない$/,ba:/[ばれ]$/,dict:/[うくぐすつぬぶむる]$/,ou:/[おこそとのほもよろ]う$|よう$/,stem:/[いきぎしじちにびみりえけげせてねべめれ]$/,masu:/ます$/};
const GMJ_FT={'意向形':['ou'],'受身形':['pass'],'られる':['pass','pot'],'させる':['caus','cpass'],'させられる':['cpass'],'可能形':['pot']};
/* kata kerja di ujung pola (と思う, にする, 慣れる …) -> semua bentuk konjugasinya */
function gmJaAlt(a){let m=a.match(/^(.*?)((?:[㐀-鿿][ぁ-ゟ]{0,3})[うくぐすつぬぶむる])$/)||a.match(/^(.*?)(する|いる|ある|なる|くる|おく|みる|いく|しまう|あげる|もらう|くれる|やる)$/);
 if(!m||!m[2]||a.length<2)return null;const pre=m[1],v=m[2],out=new Set();
 for(const cls of gmJaCls(v,'')){const F=cls=='ichi'?gmIchi(v):cls=='godan'?gmGodan(v):cls=='suru'?gmSuru(v):gmKuru(v);if(!F)continue;for(const t in F)for(const x of F[t])if((pre+x).length>=2)out.add(pre+x)}
 return out.size?[...out].sort((x,y)=>y.length-x.length):null}
function gmJaSpec(g,key){const ttl=String(g[4]||'').replace(/^[〜～~\s]+/,'').trim();if(GMJ_FT[ttl])return{L:'ja',k:'jaf',feats:GMJ_FT[ttl]};
 const pat=String(g[6]||''),title=String(g[4]||''),strip=t=>String(t).replace(/\([^)]*\)|（[^）]*）/g,' ');
 const isCat=r=>LIBGCAT.has(r)||/^[぀-ヿ㐀-鿿]{1,3}形$/.test(r)||(r.length>=3&&GMJ_CATRE.test(r));
 let src=pat,runs=libCjkRuns(src).filter(r=>!isCat(r));
 if(!runs.length&&!/[A-Za-z]/.test(strip(title))){src=title;runs=libCjkRuns(src).filter(r=>!isCat(r))}
 if(!runs.length)return{L:'ja',k:'none'};
 /* v7.103: pola multi-komponen ([A] か、それとも [B] か): jangkar = literal khas TERPANJANG, bukan partikel 1 huruf di depan */
 if(runs.length>=2&&runs[0].length<=1){let bi=0;runs.forEach((r,j)=>{if(r.length>runs[bi].length)bi=j});if(bi>0&&runs[bi].length>=3)runs=[runs[bi],...runs.filter((_,j)=>j!=bi)]}
 const ixo=src.indexOf(runs[0]),before=ixo>0?src.slice(0,ixo):'',seg=before.split(/\s*\+\s*/).filter(x=>x.trim()).pop()||'';
 const ver=[];if(src===pat)for(const [re,t] of GMJ_PRE)if(re.test(seg)&&!ver.includes(t)){ver.push(t);if(t=='te'||t=='ta'||t=='tara')break}
 const free=!ver.length||/Benda|Kalimat|Angka|Waktu|Satuan|Kata Ganti|Akhir|Nama|Pronomina|Bebas|\bN\b|\[|Sifat(?![-‑ ]?(?:i|na)\b)/i.test(seg)||/^\s*$/.test(seg);
 const all=runs.join(''),kanaOnly=!/[㐀-鿿]/.test(all),amb=all.length<=1?2:(all.length<=2&&kanaOnly)||(runs.length>=2&&kanaOnly&&all.length<=3&&runs.every(r=>r.length<=1))?1:0;
 return{L:'ja',k:'ja',a:runs[0],runs,ver,free,amb,alt:gmJaAlt(runs[0])}}
/* v7.103: pola berakhir partikel と tidak boleh diikuti kutipan (という/といった/と言う/って) atau kata lain berawalan と (とき・ところ) */
const GMJ_TOX=/^(?:いう|いっ|いわ|いえ|言|ってい|き|ころ)/;
function gmJaPosOk(flat,p,a){return!(/と$/.test(a)&&GMJ_TOX.test(flat.slice(p+a.length)))}
function gmJaPos(flat,sp){const P=[];for(const a of (sp.alt||[sp.a])){let p=flat.indexOf(a);while(p>=0){if(gmJaPosOk(flat,p,a))P.push(p);p=flat.indexOf(a,p+1)}}return P}
function gmJaLv(rec,sp,key){if(sp.k=='none')return 0;
 if(sp.k=='jaf'){const sc=rec.scan||(rec.scan=gmJaScan(rec.flat));return sc.some(h=>h.a.some(x=>sp.feats.includes(String(x.f).split('+')[0])))?2:0}
 const raw=gmRaw(rec,key),flat=rec.flat,P=gmJaPos(flat,sp);if(!P.length){if(!raw||flat.indexOf(sp.a)>=0)return 0;/* v7.103: pola multi-komponen: cocok hanya lewat komponen pendek (か) tanpa literal khasnya -> bukan */if(sp.runs.length>=2&&!sp.alt&&sp.a.length>=3)return 0}
 if(sp.ver.length&&P.length){let gen=0;for(const p of P){if(gmJaBefore(flat,p,sp.ver))return 2;if(sp.ver.some(t=>GMJ_GEN[t]&&GMJ_GEN[t].test(flat.slice(Math.max(0,p-6),p))))gen=1}
  if(!sp.free)return gen?1:0}
 else if(sp.ver.length&&!sp.free)return 0;
 return sp.amb==0?2:1}

/* --- Mandarin: hanzi + pinyin (suku kata) + kata kunci Indonesia --- */
const GMV_RE='aeiouüvāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ';
const GMSYL=new RegExp('(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?['+GMV_RE+']+(?:ng(?!['+GMV_RE+'])|n(?!['+GMV_RE+'])|r(?!['+GMV_RE+']))?','g');
function gmSyl(py){const out=[];for(const tk of String(py||'').toLowerCase().normalize('NFC').split(/[^a-zA-Z'üÜ'āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+/)){if(!tk)continue;
  for(const part of tk.split("'")){const m=part.match(GMSYL);if(m)m.forEach(x=>out.push(x))}}return out}
const gmSylN=s=>s.replace(/bú/g,'bù').replace(/yí|yì/g,'yī').replace(/v/g,'ü');
function gmZhExpect(g,lit){const exp=new Map();for(const e of g[7]||[]){const ls=String(e).split('\n');if(ls.length<2)continue;
  const han=[...ls[0]].filter(gmHan),syl=gmSyl(ls[1]);if(!han.length||han.length!=syl.length)continue;const flat=han.join('');let p=flat.indexOf(lit);
  while(p>=0){const q=syl.slice(p,p+lit.length).map(gmSylN).join('|');exp.set(q,(exp.get(q)|0)+1);p=flat.indexOf(lit,p+1)}}return exp}
function gmKw(g){const cnt=new Map(),n=[];
 const toks=s=>libTok(s,'id').filter(w=>w.length>=4&&!LIBSWS.id.has(w)&&!LIBGSTOP.has(w));
 const ex=(g[7]||[]).map(e=>{const ls=String(e).split('\n');return ls.length>=3?ls[2]:(String(e).match(/[（(]([^()（）]+)[)）]\s*$/)||[])[1]||(ls.length==2&&!/[\u3400-\u9fff]/.test(ls[1])?ls[1]:'')}).filter(Boolean);
 ex.forEach(t=>new Set(toks(t)).forEach(w=>cnt.set(w,(cnt.get(w)|0)+1)));const need=Math.max(2,Math.ceil(ex.length*.5)),kw=new Set();
 for(const [w,c] of cnt)if(c>=need)kw.add(w);
 const q=[...String(g[5]||'').matchAll(/["“”']([^"“”']{3,20})["“”']/g)].map(m=>m[1]);q.forEach(t=>toks(t).forEach(w=>kw.add(w)));
 return kw}
const GMZ_DEF={'的':'de','地':'de','得':'de','了':'le','着':'zhe','过':'guo','吗':'ma','呢':'ne','吧':'ba','啊':'a','把':'bǎ','被':'bèi','不':'bù','没':'méi','在':'zài','是':'shì','有':'yǒu','很':'hěn','都':'dōu','也':'yě','就':'jiù','还':'hái','才':'cái','又':'yòu','再':'zài','会':'huì','能':'néng','可':'kě','要':'yào','想':'xiǎng','比':'bǐ','跟':'gēn','和':'hé','对':'duì','给':'gěi','让':'ràng','向':'xiàng','从':'cóng','到':'dào','像':'xiàng','最':'zuì','太':'tài','更':'gèng','几':'jǐ','个':'gè'};
function gmZhSpec(g,key){const F=libForms(key);if(!F)return{L:'zh',k:'none'};
 const pat=String(g[6]||''),title=String(g[4]||''),gl=t=>String(t).replace(/\([^)]*\)|（[^）]*）/g,' ');
 const isCat=r=>LIBGCAT.has(r)||(r.length>=3&&GMJ_CATRE.test(r));let runs=libCjkRuns(pat).filter(r=>!isCat(r));if(!runs.length&&!/[A-Za-z]/.test(gl(title)))runs=libCjkRuns(title).filter(r=>!isCat(r));
 const singles=runs.length>=1&&runs.length<=2&&runs.every(r=>r.length==1)&&!/[…⋯]|\.{3}/.test(pat),lits=singles?runs:[];
 const exp=new Map();for(const l of lits){const e=gmZhExpect(g,l);if(!e.size&&GMZ_DEF[l])e.set(GMZ_DEF[l],1);exp.set(l,e)}
 return{L:'zh',k:'zh',lits,lit:lits[0]||'',amb:lits.length?1:0,exp,kw:gmKw(g)}}
function gmZhLv(rec,sp,key){if(!gmRaw(rec,key))return 0;if(!sp.amb)return 2;
 const han=rec.han||(rec.han=[...rec.flat].filter(gmHan)),h=han.join('');let found=0;
 for(const l of sp.lits)if(h.includes(l))found=1;if(!found)return 1;
 if(rec.r){const syl=rec.syl||(rec.syl=gmSyl(rec.r).map(gmSylN));
  if(syl.length&&syl.length==han.length){let any=0;for(const l of sp.lits){const ex=sp.exp.get(l);if(!ex||!ex.size)continue;let p=h.indexOf(l);while(p>=0){any=1;if(ex.has(syl.slice(p,p+l.length).join('|')))return 2;p=h.indexOf(l,p+1)}}if(any)return 0}
  else{const j='|'+syl.join('|')+'|';for(const l of sp.lits){const ex=sp.exp.get(l);if(ex)for(const k of ex.keys())if(j.includes('|'+k+'|'))return 2}}}
 if(sp.kw.size&&rec.i&&libTok(rec.i,'id').some(w=>sp.kw.has(w)))return 2;
 return 1}

/* --- Jerman & Belanda: fitur struktural dari bentuk kata kerja kartumu --- */
const gmW=s=>new Set(s.split(/\s+/));
const GMDE={HAB:gmW('habe hast hat haben habt'),SEI:gmW('bin bist ist sind seid'),WER:gmW('werde wirst wird werden werdet'),WUR:gmW('wurde wurdest wurden wurdet'),WUE:gmW('würde würdest würden würdet'),
 KON:gmW('hätte hättest hätten hättet wäre wärst wären wärt könnte könntest könnten könntet müsste müsstest müssten müsstet dürfte dürftest dürften dürftet sollte solltest sollten solltet möchte möchtest möchten möchtet'),
 MOD:gmW('kann kannst können könnt muss musst müssen müsst will willst wollen wollt soll sollst sollen sollt darf darfst dürfen dürft mag magst mögen mögt möchte möchtest möchten möchtet'),
 PRA:gmW('war warst waren wart hatte hattest hatten hattet konnte konntest konnten konntet musste musstest mussten musstet wollte wolltest wollten wolltet sollte solltest sollten solltet durfte durftest durften durftet mochte mochtest mochten mochtet'),
 SUB:gmW('dass weil obwohl wenn als ob damit während bevor nachdem falls sodass indem seit seitdem bis sobald solange ehe obgleich'),
 AUX:{haben:'habe hast hat haben habt hatte hattest hatten hattet hätte hättest hätten hättet gehabt',sein:'bin bist ist sind seid war warst waren wart wäre wärst wären wärt gewesen',werden:'werde wirst wird werden werdet wurde wurdest wurden wurdet würde würdest würden würdet geworden worden',können:'kann kannst können könnt konnte konntest konnten konntet könnte könntest könnten könntet gekonnt',müssen:'muss musst müssen müsst musste musstest mussten musstet müsste müsstest müssten müsstet gemusst',wollen:'will willst wollen wollt wollte wolltest wollten wolltet gewollt',sollen:'soll sollst sollen sollt sollte solltest sollten solltet gesollt',dürfen:'darf darfst dürfen dürft durfte durftest durften durftet dürfte dürftest dürften dürftet gedurft',mögen:'mag magst mögen mögt mochte mochtest mochten mochtet möchte möchtest möchten möchtet gemocht'}};
const GMNL={HEB:gmW('heb hebt heeft hebben'),ZIJ:gmW('ben bent is zijn'),WOR:gmW('word wordt worden werd werden'),ZUL:gmW('zal zult zullen'),MOD:gmW('kan kunt kunnen moet moeten wil wilt willen mag mogen'),
 PRA:gmW('was waren had hadden kon konden moest moesten wilde wilden mocht mochten zou zouden'),SUB:gmW('dat omdat als terwijl hoewel toen voordat nadat zodat tenzij zolang sinds indien of'),
 AUX:{hebben:'heb hebt heeft hebben had hadden gehad',zijn:'ben bent is zijn was waren geweest',worden:'word wordt worden werd werden geworden',kunnen:'kan kunt kunnen kon konden gekund',willen:'wil wilt willen wilde wilden gewild',moeten:'moet moeten moest moesten gemoeten',mogen:'mag mogen mocht mochten gemogen',zullen:'zal zult zullen zou zouden'}};
const GM_PART=gmW('ab an auf aus bei ein mit nach vor weg zu zurück fest her hin los um über durch unter zusammen vorbei heraus herein hinaus hinein voraus vorüber empor op af aan uit in mee na om over toe voor terug samen door neer rond');
const GMV={};
function gmVerbK(L){if(GMV[L])return GMV[L];if(L=='en')return GMV[L]=gmEnVerbK();const X=L=='de'?DX:DXN,inf=new Map(),pp=new Map(),prt=new Map(),p3=new Map(),sep=[];
 if(X&&X.v)for(const raw in X.v){const info=String(X.v[raw]).split(' · ').map(x=>x.trim()),w=libLow(libC1(raw).replace(/^(?:sich|zich)\s+/i,''));if(!w||/\s/.test(w))continue;inf.set(w,raw);
  if(info.length>=2&&info[0]){const a=info[0].split(/\s+/),b=info[1].split(/\s+/),c=(info[2]||'').split(/\s+/),h3=libLow(a[0]),hr=libLow(b[0]),pw=libLow(c[c.length-1]||'');
   p3.set(h3,w);prt.set(hr,w);if(pw&&!/^(?:hat|ist|heeft|is|haben|sein|hebben|zijn)$/.test(pw))pp.set(pw,w);
   if(a.length>1&&GM_PART.has(libLow(a[a.length-1])))sep.push({inf:w,fin:h3,prt:hr,part:libLow(a[a.length-1])})}}
 return GMV[L]={inf,pp,prt,p3,sep}}
const GM_NOTPP=new Set(['gerät','gebärde','genug','gegen','gesund','gelb','gern','gerne','genau','gestern','gerade']);
const gmDePP=(t,K)=>K.pp.has(t)||(/^ge[a-zäöüß]{2,}t$/.test(t)&&!GM_NOTPP.has(t))||(/^(?:ab|an|auf|aus|bei|ein|mit|nach|vor|weg|zu|zurück|fest|her|hin|los)ge[a-zäöüß]{2,}t$/.test(t));
const gmNlVD=(t,K)=>K.pp.has(t)||(/^ge[a-zéëï]{2,}[dt]$/.test(t)&&!GM_NOTPP.has(t))||(/^(?:op|af|aan|uit|in|mee|na|om|over|toe|voor|weg|terug|samen)ge[a-zéëï]{2,}[dt]$/.test(t));
const GMNL_ANY=gmW('dat omdat terwijl hoewel voordat nadat zodat tenzij zolang indien');
function gmClauseVerbFinal(f,SUB,K,L,isPP){const vlike=e=>K.inf.has(e)||K.p3.has(e)||K.prt.has(e)||isPP(e,K)||(L=='de'?(GMDE.HAB.has(e)||GMDE.SEI.has(e)||GMDE.WER.has(e)||GMDE.MOD.has(e)||GMDE.PRA.has(e)||GMDE.KON.has(e)):(GMNL.HEB.has(e)||GMNL.ZIJ.has(e)||GMNL.WOR.has(e)||GMNL.MOD.has(e)||GMNL.PRA.has(e)))||/(?:t|en|te|ten|de|den)$/.test(e);
 for(const c of String(f).split(/[,;:.!?]/)){const tk=libTok(c,L);if(tk.length<3)continue;
  let j=SUB.has(tk[0])?0:-1;if(j<0&&L=='nl')j=tk.findIndex((w,i)=>i>0&&GMNL_ANY.has(w));
  if(j>=0&&tk.length-j>=3&&vlike(tk[tk.length-1]))return true}return false}
function gmEuFeat(rec,L){if(L=='en')return gmEnFeat(rec);if(rec.fe)return rec.fe;const K=gmVerbK(L),T=rec.tk||[],S=new Set(T),has=s=>{for(const x of T)if(s.has(x))return true;return false},fe=new Set();
 const inf=T.some(t=>K.inf.has(t));
 if(L=='de'){const hab=has(GMDE.HAB)||['hatte','hattest','hatten','hattet'].some(x=>S.has(x)),sei=has(GMDE.SEI)||['war','warst','waren','wart'].some(x=>S.has(x)),wer=has(GMDE.WER),wur=has(GMDE.WUR),pp=T.some(t=>gmDePP(t,K)),pra=has(GMDE.PRA),hp=['hatte','hattest','hatten','hattet','war','warst','waren','wart'].some(x=>S.has(x));
  if(hab||sei){if(pp)fe.add(hp?'plus':'perfekt')}
  if((wer||wur||S.has('worden'))&&pp)fe.add('passiv');
  if(wer&&inf&&!pp)fe.add('futur');
  if((has(GMDE.WUE)&&inf)||has(GMDE.KON))fe.add('konj2');
  if((has(GMDE.MOD)||pra)&&inf)fe.add('modal');
  if(T.some(t=>K.prt.has(t))||pra||wur)fe.add('praet');
  if(K.sep.some(s=>S.has(s.fin)&&S.has(s.part))||K.sep.some(s=>S.has(s.prt)&&S.has(s.part)))fe.add('trenn');
  if(T.some((t,i)=>t=='zu'&&T[i+1]&&K.inf.has(T[i+1]))||T.some(t=>/^(?:ab|an|auf|aus|bei|ein|mit|nach|vor|weg|zu|zurück|fest|her|hin|los)zu[a-zäöüß]+en$/.test(t)))fe.add('zuinf');
  if(gmClauseVerbFinal(rec.f,GMDE.SUB,K,L,gmDePP))fe.add('neben');
  if(S.has('sich'))fe.add('refl')}
 else{const heb=has(GMNL.HEB),zij=has(GMNL.ZIJ),wor=has(GMNL.WOR),zul=has(GMNL.ZUL),vd=T.some(t=>gmNlVD(t,K)),pra=has(GMNL.PRA);
  if((heb||zij)&&vd)fe.add('perfect');
  if(wor&&vd)fe.add('passief');
  if(zul&&inf)fe.add('futur');
  if(T.some(t=>K.prt.has(t))||pra)fe.add('praet');
  if(has(GMNL.MOD)&&inf)fe.add('modal');
  if(K.sep.some(s=>(S.has(s.fin)||S.has(s.prt))&&S.has(s.part)))fe.add('trenn');
  if(S.has('om')&&S.has('te')&&inf)fe.add('omte');
  if(gmClauseVerbFinal(rec.f,GMNL.SUB,K,L,gmNlVD))fe.add('neben');
  if(S.has('zich'))fe.add('refl')}
 return rec.fe=fe}
const GMEU_F={
 de:[[/plusquamperfekt/,'plus'],[/passiv/,'passiv'],[/perfekt/,'perfekt'],[/pr[äa]teritum/,'praet'],[/futur/,'futur'],[/konjunktiv\s*ii/,'konj2'],[/trennbar/,'trenn'],[/modalverb/,'modal'],[/infinitiv|klausa tujuan/,'zuinf'],[/subordinatif|nebensatz/,'neben'],[/reflexiv/,'refl']],
 nl:[[/pasi[ef]|passie[f]/,'passief'],[/perfectum|kata bantu: (?:zijn|hebben)/,'perfect'],[/imperfectum/,'praet'],[/masa depan|toekomst/,'futur'],[/scheidbar/,'trenn'],[/\bom\b.{0,6}\bte\b|infinitif.*te/,'omte'],[/subordinatif|klausa anak|tak langsung/,'neben'],[/reflexi/,'refl'],[/kata kerja modal|modal/,'modal']]};
function gmEuSpec(g,key){const L=g[1],sec=String(g[3]||'').toLowerCase(),title=String(g[4]||'').toLowerCase();let feat='';
 if(L=='de'&&sec=='preposisi'){const m=String(g[4]||'').match(/^(an|auf|hinter|in|neben|über|unter|vor|zwischen)\s*\((akk|dativ)/i);if(m)return{L,k:'prep',p:m[1].toLowerCase(),cs:/^akk/i.test(m[2])?'a':'d'}}
 if(sec!='preposisi')for(const [re,f] of GMEU_F[L])if(re.test(sec)||(L=='nl'&&re.test(title))){feat=f;break}
 if(!feat)return{L,k:'raw'};
 const AUX=(L=='de'?GMDE:GMNL).AUX,SUB=(L=='de'?GMDE:GMNL).SUB,req=new Set();
 for(const w of libTok(title,L)){for(const v in AUX)if(v==w||AUX[v].split(' ').includes(w)){AUX[v].split(' ').forEach(x=>req.add(x));req.add(v)}if(feat=='neben'&&SUB.has(w))req.add(w)}
 const K=gmVerbK(L);for(const w of libTok(title,L).slice(0,3)){if(K.inf.has(w)){req.add(w);for(const m of[K.pp,K.prt,K.p3])for(const [f,l] of m)if(l==w)req.add(f)}}
 return{L,k:'eu',feat,req:req.size?req:null}}
/* v7.40: Wechselpräposition (an/auf/hinter/in/neben/über/unter/vor/zwischen) punya kartu Akkusativ & Dativ. Kasus ditentukan dari artikel/pronomen setelah preposisi; tanpa penentu (mis. "in Berlin") -> lv 1 (perkiraan), kasus berlawanan -> 0. */
const GMDE_AKK=new Set('die das einen eine ein meinen meine mein deinen deine dein seinen seine sein unseren unsere unser diesen diese dieses jeden jede jedes keinen keine kein mich dich'.split(' ')),
 GMDE_DAT=new Set('dem der einem einer meinem meiner deinem deiner seinem seiner unserem unserer diesem dieser jedem jeder keinem keiner im am vom zum beim zur mir dir ihm'.split(' '));
function gmPrepLv(rec,sp,key){if(!gmRaw(rec,key))return 0;const T=rec.tk||[];let seen='';
 for(let i=0;i<T.length;i++){if(T[i]!=sp.p)continue;for(let j=i+1;j<=i+3&&j<T.length;j++){const w=T[j];if(GMDE_AKK.has(w)){seen+='a';break}if(GMDE_DAT.has(w)){seen+='d';break}}}
 if(!seen&&T.includes('im')&&sp.p=='in')seen='d';
 if(!seen)return 1;return seen.includes(sp.cs)?2:0}
function gmEuLv(rec,sp){const fe=gmEuFeat(rec,sp.L);if(!fe.has(sp.feat))return 0;if(sp.req&&!rec.tk.some(t=>sp.req.has(t)))return 0;return 2}

/* ---- Inggris (v7.6): daftar bentuk kata kerja dari DXE.v ('3sg · past · participle · -ing') ---- */
const GMEN={BE:gmW('am is are was were be been being m s re'),MOD:gmW('can could may might must should would shall cannot ought'),REL:gmW('who whom whose which that where'),
 NOTING:gmW('something nothing anything everything morning evening during ceiling spring string bring sing king ring thing things wing swing sting cling fling sling wring darling sibling pudding wedding building painting clothing feeling meeting ending beginning')};
const GM_ENNOTPP=gmW('need indeed speed seed feed weed bleed breed proceed succeed exceed hundred red bed shed sacred naked wicked kindred embed');
function gmEnVerbK(){const inf=new Map(),pp=new Map(),prt=new Map(),p3=new Map(),ing=new Map();
 if(typeof DXE!='undefined'&&DXE&&DXE.v)for(const raw in DXE.v){const w=libLow(libC1(raw));if(!w||/\s/.test(w))continue;const f=String(DXE.v[raw]).split(' · ').map(x=>libLow(x.trim()));if(f.length<4)continue;inf.set(w,raw);
  p3.set(f[0],w);for(const a of f[1].split('/'))prt.set(a.trim(),w);for(const a of f[2].split('/'))pp.set(a.trim(),w);ing.set(f[3],w)}
 return{inf,pp,prt,p3,ing,sep:[]}}
const gmEnPP=(t,K)=>K.pp.has(t)||(/^[a-z]{3,}ed$/.test(t)&&!GM_ENNOTPP.has(t));
const gmEnIng=(t,K)=>K.ing.has(t)||(/^[a-z]{3,}ing$/.test(t)&&t.length>=5&&!GMEN.NOTING.has(t));
function gmEnFeat(rec){if(rec.fe)return rec.fe;const K=gmVerbK('en'),T=rec.tk||[],S=new Set(T),has=s=>{for(const x of T)if(s.has(x))return true;return false},fe=new Set();
 const be=has(GMEN.BE),pps=T.filter(t=>gmEnPP(t,K)),pp=pps.length>0,ppn=pps.some(t=>t!='been'),ing=T.some(t=>gmEnIng(t,K)),hv=S.has('have')||S.has('has')||S.has('ve'),hd=S.has('had')||(S.has('d')&&pp);
 if(hv&&pp&&!S.has('will')&&!S.has('ll')&&!S.has('would'))fe.add('pperf');if(hd&&pp)fe.add('plup');if(be&&ppn&&!(S.has('being')&&!S.has('is')&&!S.has('are')&&!S.has('was')&&!S.has('were')&&!S.has('be')&&!S.has('been')&&!S.has('am')))fe.add('pass');
 if(be&&ing)fe.add('prog');if(S.has('will')||S.has('ll')||S.has('shall')||(S.has('going')&&S.has('to')&&T.indexOf('to')==T.indexOf('going')+1))fe.add('fut');
 if(has(GMEN.MOD)||S.has('can')||S.has('won')||S.has('ca'))fe.add('modal');if(S.has('if')||S.has('wish')||S.has('unless'))fe.add('cond');
 if(T.some(t=>K.prt.has(t)&&!K.inf.has(t))||T.some(t=>/^[a-z]{3,}ed$/.test(t)&&!GM_ENNOTPP.has(t))){if(!(pp&&(hv||hd||be)))fe.add('past')}
 if(ing&&!be)fe.add('ger');if(T.some((t,i)=>t=='to'&&T[i+1]&&K.inf.has(T[i+1])))fe.add('toinf');if(has(GMEN.REL))fe.add('rel');
 return rec.fe=fe}
const GMEN_F=[[/past perfect|plusquam/,'plup'],[/present perfect|perfect continuous|have gotten/,'pperf'],[/pasif|passive|\bvoice\b/,'pass'],[/future|going to|will vs shall/,'fut'],[/conditional|\bwish\b|if only|subjunctive|were to/,'cond'],[/continuous|progressive/,'prog'],[/past simple|past tense/,'past'],[/gerund/,'ger'],[/infinitive/,'toinf'],[/relative|klausa relatif/,'rel'],[/^(?:can|could|may|might|must|should|would|shall|will|ought|need|dare)\b|modal/,'modal']];
function gmEnSpec(g,key){const title=String(g[4]||'').toLowerCase(),sec=String(g[3]||'').toLowerCase();let feat='';
 for(const [re,f] of GMEN_F)if(re.test(title)){feat=f;break}
 if(!feat&&/modal/.test(sec))feat='modal';
 if(!feat)return{L:'en',k:'raw'};const req=new Set();
 if(feat=='modal'){for(const m of title.match(/\b(?:can|could|may|might|must|should|would|shall|will|ought|need|dare)\b/g)||[])req.add(m);if(req.has('can'))req.add('cannot');if(req.has('will'))req.add('ll')}
 if(feat=='fut'&&/going to/.test(title))req.add('going');
 if(feat=='prog'){if(/past continuous/.test(title)){req.add('was');req.add('were')}else if(/present continuous/.test(title))['am','is','are','m','s','re'].forEach(x=>req.add(x))}
 return{L:'en',k:'eu',feat,req:req.size?req:null}}
/* --- penilai utama --- */
function gmLv(d,i,key){const rec=gmRec(d,i);
 if(rec.tg)for(const t of rec.tg)if(t.t=='g'&&t.k==key)return t.s?3:2;
 const sp=gmSpec(key);if(!sp||sp.k=='none')return 0;
 switch(sp.k){case'ja':case'jaf':return gmJaLv(rec,sp,key);case'zh':return gmZhLv(rec,sp,key);case'eu':return gmEuLv(rec,sp);case'prep':return gmPrepLv(rec,sp,key);default:return gmRaw(rec,key)?2:0}}
const gmMin=()=>S.o.gmMin==1?1:2;
function gmCount(d,key){let n=0;const m=gmMin();for(let i=0;i<d.sents.length;i++)if(gmLv(d,i,key)>=m)n++;return n}
/* rincian untuk tampilan analisis: {n3,n2,n1} */
function gmCountL(d,key){const r={n3:0,n2:0,n1:0};for(let i=0;i<d.sents.length;i++){const v=gmLv(d,i,key);if(v==3)r.n3++;else if(v==2)r.n2++;else if(v==1)r.n1++}return r}

/* ---------- 4. Pengelompokan bentuk kata kerja per teks ---------- */
const GMEU_L={inf:'Infinitiv',p3:'Präsens (3. Pers.)',prt:'Präteritum',pp:'Partizip II'};
const GMNL_L={inf:'Infinitief',p3:'Presens (3e pers.)',prt:'Imperfectum',pp:'Voltooid deelwoord'},GMEN_L={inf:'Infinitive',p3:'Present (3sg -s)',prt:'Past simple',pp:'Past participle',ing:'-ing form'};
/* fr/es: bentuk kata kerja dikenali dari tabel konjugasi kartu (DXF/DXS) */
const GMRO={},GMRO_DET=new Set('le la les l un une des du el los las una unos unas mon ma mes mi mis tu su sus'.split(' ')),GMRO_AMB=new Set(['como','para','sobre','entre']);
function gmRomK(L){if(GMRO[L])return GMRO[L];const m=new Map(),X=L=='es'?(typeof DXS!='undefined'?DXS:null):(typeof DXF!='undefined'?DXF:null);if(!X)return m;
 for(const c of D.C)(c[3][L]||[]).forEach((e,j)=>{const t=c[1]=='V'&&X.v[e[0]];if(!t)return;const k=ik(c[0],L)+(j?'~'+j:'');
  t.split(' · ').forEach((sec,i)=>{const h=sec.match(/^([^:;\/]+):\s*/),lab=h?h[1]:(L=='fr'?'présent':'presente');
   for(const part of(h?sec.slice(h[0].length):sec).replace(/\/[^\/]*\//g,'').split(';')){const w=(libLow(part).match(/\p{L}+/gu)||[]).pop();
    if(w&&!LIBRO_SKIP.has(w)&&!GMRO_AMB.has(w)&&!m.has(w))m.set(w,{k,l:e[0],lab})}})});
 return GMRO[L]=m}
function gmVerbForms(it){const L=it.L,G=new Map(),seen=new Set();
 const add=(k,lem,form,s,ref)=>{const dk=ref+'|'+s;if(seen.has(dk))return;seen.add(dk);let g=G.get(k||'~'+lem);if(!g){g={k:k||'',lem,total:0,forms:new Map()};G.set(k||'~'+lem,g)}
  g.total++;let f=g.forms.get(form);if(!f){f={n:0,s:new Set()};g.forms.set(form,f)}f.n++;f.s.add(s)};
 let K=null;if(L=='de'||L=='nl'||L=='en')K=gmVerbK(L);
 it.ps.forEach((p,pi)=>p.f.forEach((f,si)=>{const ref=pi+'.'+si,tg=p.tg&&p.tg[si];
  if(tg)for(const t of tg)if(t.t=='v')add(t.k,t.n,t.f||'tag AI',t.s,ref);
  if(L=='ja'){for(const h of gmJaScan(f)){const a=h.a[0];if(a.f=='dict'||a.f=='Ai'||a.f=='Ana')continue;add(a.k,a.lem,gmFormName(a.f),h.s,ref)}}
  else if(L=='fr'||L=='es'){const M=gmRomK(L),tk=libTok(f,L);tk.forEach((t,i)=>{const h=M.get(t);if(h&&!GMRO_DET.has(tk[i-1]))add(h.k,h.l,h.lab,t,ref)})}
  else if(K){const lab=L=='de'?GMEU_L:L=='en'?GMEN_L:GMNL_L;for(const t of libTok(f,L)){
    if(L=='en'&&K.ing.has(t)&&!K.inf.has(t)&&!K.pp.has(t))add(gmWordKey(K.ing.get(t),L),K.ing.get(t),lab.ing,t,ref);
    else if(K.pp.has(t))add(gmWordKey(K.pp.get(t),L),K.pp.get(t),L=='en'&&K.prt.has(t)&&!K.inf.has(t)?lab.prt+' / participle':lab.pp,t,ref);
    else if(K.prt.has(t)&&!K.inf.has(t))add(gmWordKey(K.prt.get(t),L),K.prt.get(t),lab.prt,t,ref);
    else if(K.p3.has(t)&&!K.inf.has(t))add(gmWordKey(K.p3.get(t),L),K.p3.get(t),lab.p3,t,ref)}}}));
 return[...G.values()].sort((a,b)=>b.total-a.total)}
function gmVerbView(it){if(!['ja','de','nl','en','fr','es'].includes(it.L))return'';const V=gmVerbForms(it);if(!V.length)return'';
 return`<div class=gsec style="margin-top:12px">Kata kerja yang berubah bentuk <small>(${V.length} kata kerja · dikelompokkan per kartu)</small></div><p class=gsub style="margin:2px 0 6px">${it.L=='ja'?'Bentuk て・た・ない・意向… dikenali dari kosakata kartumu.':'Bentuk dikenali dari kartu verbmu.'} Ketuk untuk mencari teks lain.</p>`+
  V.slice(0,12).map(g=>{const l=g.k?libLbl(g.k):{w:g.lem,r:'',m:''};
   return`<div class=row><div ${g.k?`data-a=libpick data-k="${esc(g.k)}"`:''}><b>${esc(l.w||g.lem)}</b> ${l.r?`<small>${esc(l.r)}</small>`:''}${l.m?` <small>${esc(l.m)}</small>`:''}<br>`+
   [...g.forms].map(([f,v])=>`<span class="gmf">${esc(f)}${it.L=='ja'&&GMJFI[f.split(' + ')[0]]?'':''} <i>${[...v.s].slice(0,3).map(esc).join('・')}</i>${v.n>1?' ×'+v.n:''}</span>`).join(' ')+`</div><span class=bdg>${g.total}×</span></div>`}).join('')}

/* ---------- 5. Tag AI: tampilan & penyorotan ---------- */
function gmTagChips(p,si){const tg=p.tg&&p.tg[si];if(!tg||!tg.length)return'';
 return`<div class=gmts>`+tg.map(t=>t.t=='g'?`<span class="gmt${t.k?' ok':''}" title="${t.k?'Grammar terhubung ke kartu':'Grammar tanpa kartu yang cocok'}">${esc(String(t.n).replace(/\s*[（(][^)）]*[)）]/g,'').slice(0,40))}${t.s?' <i>'+esc(t.s)+'</i>':''}${t.id?' → <i>'+esc(t.id)+'</i>':''}</span>`:`<span class="gmt v">${esc(t.n)}${t.s&&t.s!=t.n?' → <i>'+esc(t.s)+'</i>':''}${t.f?' <em>'+esc(t.f)+'</em>':''}</span>`).join('')+`</div>`}
/* Posisi satu potongan sorotan. «kata#2» = hanya kemunculan ke-2. Kata utuh diutamakan (Indonesia: klitik se-/ku-/kau- dan -ku/-mu/-nya/-lah/-kah/-pun boleh menempel);
   bila tak ada kata utuh (imbuhan, mis. «baca» di «membaca») semua potongan yang cocok dipakai. */
function gmHLPos(hay,nd,L,n){const all=[];for(let i=hay.indexOf(nd);i>=0;i=hay.indexOf(nd,i+nd.length))all.push([i,i+nd.length]);
 let r=all;if(L!='ja'&&L!='zh'){const W='[\\p{L}\\p{M}\\p{N}]',id=L=='id',pre=new RegExp(id?'(?<!'+W+')(?:se|ku|kau)?$':'(?<!'+W+')$','u'),suf=new RegExp(id?'^(?:ku|mu|nya|lah|kah|pun)*(?!'+W+')':'^(?!'+W+')','u'),
  w=all.filter(([a,b])=>pre.test(hay.slice(0,a))&&suf.test(hay.slice(b)));if(w.length)r=w}
 if(L=='id'&&/^(ku|mu|nya)$/.test(nd)){const c=all.filter(([a,b])=>!/^[\p{L}\p{N}]/u.test(hay.slice(b)));if(c.length)r=c}
 if(L=='id'&&!n){const x=r.filter(([a,b])=>!/[\p{L}\p{N}]$/u.test(hay.slice(0,a))&&!/^[\p{L}\p{N}]/u.test(hay.slice(b)));if(x.length)r=x}
 return n?r.slice(n-1,n):r}
function gmHLS(f,sf,L){const rom=L=='ja'||L=='zh',t=rom?String(f).replace(/\s+/g,''):String(f),R=[];
 if(sf.length&&sf.every(x=>/^-(\s*\/\/\s*-)?$/.test(x)))return esc(t); /* «-» = memang tanpa padanan: jangan menebak */
 for(const s1 of sf){String(s1).split('//').forEach((s0,dim)=>{for(const part0 of String(s0).trim().split(/\s*(?:…|\.{3})\s*/)){const m=/^(.*?)#(\d+)$/.exec(part0),part=m?m[1]:part0,s=rom?part.replace(/\s+/g,''):part;if(!s||s=='-')continue;R.push(...gmHLPos(rom?t:t.toLowerCase(),rom?s:s.toLowerCase(),L,m?+m[2]:0).map(r=>[r[0],r[1],dim?1:2]))}})}
  if(!R.length)return null;
 /* dua tingkat: 2 = terang, 1 = gelap (sesudah «//»); terang menang bila bertumpuk */
 const C=new Array(t.length).fill(0);R.forEach(([x,y,v])=>{for(let i=x;i<y;i++)C[i]=Math.max(C[i],v)});
 let h='';for(let i=0,j;i<t.length;i=j){for(j=i+1;j<t.length&&C[j]==C[i];j++);const q=esc(t.slice(i,j));h+=C[i]?(C[i]==1?'<mark class=sgl>':'<mark>')+q+'</mark>':q}
 return h}
/* tag grammar untuk kartu `key` pada kalimat bertag */
const gmTagSf=(tg,key)=>(tg||[]).filter(t=>t.t=='g'&&t.k==key&&t.s).map(t=>t.h||t.s);
const gmTagId=(tg,key)=>(tg||[]).filter(t=>t&&t.t=='g'&&t.k==key&&t.id).map(t=>t.id);

/* ---------- 6. Contoh dari Pustaka saat kartu dibuka ---------- */
const GMEXC=new Map();
const gmSig=()=>S.lib.length+'/'+S.sl.length+'/'+gmB.n+'/'+(S.lib[0]?S.lib[0].c:0)+'/'+(S.sl[0]?S.sl[0].c:0)+'/'+gmMin();
/* v7.28.0 (B4): kosakata "terverifikasi" = kalimat punya tag V:/K: asli dari AI untuk kartu itu (t.k = base@lang). Selain itu = "terdeteksi otomatis" (pencocok libHL/libCountKey). */
const GMVER={sig:'',m:new Map()};
/* v7.30.0: terverifikasi = (1) kalimat punya tag V:/K: asli dari AI yang menunjuk kartu itu (t.k atau t.ks untuk homonim) DAN (2) terjemahan Indonesia kalimat itu memuat padanan arti kartu (gzvIdSpan). Dua-duanya harus cocok: mencegah salah-tag seperti 差す (payung) pada さすが. */
/* arti yang dicocokkan = arti kartu + kepala catatan entri bahasa itu (mis. "Meneteskan cairan: ..." -> "Meneteskan cairan") */
/* 7.67: format "arti kartu ‖ petunjuk entri". Petunjuk (mis. "Mengerti, umum") hanya boleh cocok PERSIS dan kata penanda gaya ("umum", "sopan"...) dibuang;
   dulu semuanya digabung setara sehingga "umum" menyorot "Pengumuman" pada kalimat Die Ansage war so leise... */
const gmGloss=key=>{const c=K[base(key)];if(!c)return'';const L=lang(key),ex=((c[3][L]||[]).length>1&&(c[3][L]||[])[ent(key)]?[(c[3][L]||[])[ent(key)]]:(c[3][L]||[])).map(e=>typeof fcHintGloss=='function'?fcHintGloss(e[4]):String(e[4]||'').split(/[:：。]/)[0].trim()).filter(x=>x&&x.split(/\s+/).length<=7);return String(c[2])+(ex.length?'‖'+ex.join(' / '):'')};
const gmIdOk=(i,key)=>!!(i&&K[base(key)]&&gzvIdSpan(i,gmGloss(key),true));
const gmTagKeys=t=>{const r=[];if(t&&t.t=='v'){if(t.k)r.push(t.k);if(t.ks)for(const k of t.ks)if(k&&!r.includes(k))r.push(k)}return r};
const gmTagHit=(tg,key,i)=>!!(tg&&tg.some(t=>gmTagKeys(t).includes(key)))&&gmIdOk(i,key);
function gmVerMap(){const sig=gmSig();if(GMVER.sig==sig)return GMVER.m;const m=new Map();
 const add=(tg,i)=>{if(!tg)return;const s=new Set();for(const t of tg)for(const k of gmTagKeys(t))if(!s.has(k)&&gmIdOk(i,k))s.add(k);for(const k of s)m.set(k,(m.get(k)|0)+1)};
 for(const x of S.sl)add(x.tg,x.i);for(const it of S.lib)for(const p of it.ps)if(p.tg)p.tg.forEach((tg,si)=>add(tg,p.a!==0&&p.i?p.i[si]||'':''));
 GMVER.sig=sig;GMVER.m=m;return m}
const gmVerN=k=>GK[k]||!aiVk(k)?0:(gmVerMap().get(ik(base(k),lang(k)))|0);
/* v7.60: contoh terverifikasi PER ENTRI (kunci kartu~N). Tag {k:kartu,n:kata}: dihitung untuk entri yang kata-nya = n. Kartu satu-entri = hitungan level kartu. */
function gmVerMapE(){const sig=gmSig();if(GMVER.sigE==sig)return GMVER.mE;const m=new Map();
 /* 7.126: n tag dicocokkan LONGGAR (tanpa bacaan/kurung/artikel) ke entri kartu; bila tak cocok dengan entri mana pun, tag berlaku untuk semua entri kartu itu (sama seperti pemanggilan di flashcard: gmTagEnt = 0) */
 const add=(tg,i)=>{if(!tg)return;const s=new Set();for(const t of tg)for(const k of gmTagKeys(t))if(gmIdOk(i,k)){const n=gmEnV(t.n),c=K[base(k)],es=c&&c[3][lang(k)]||[];let hit=0;
   if(n)for(const e of es){const w=gmEnV(e[0]);if(w&&w==n){s.add(k+'|'+w);hit=1}}
   if(!hit)for(const e of es){const w=gmEnV(e[0]);if(w)s.add(k+'|'+w)}}for(const x of s)m.set(x,(m.get(x)|0)+1)};
 for(const x of S.sl)add(x.tg,x.i);for(const it of S.lib)for(const p of it.ps)if(p.tg)p.tg.forEach((tg,si)=>add(tg,p.a!==0&&p.i?p.i[si]||'':''));
 GMVER.sigE=sig;GMVER.mE=m;return m}
function gmVerNE(k){if(GK[k]||!aiVk(k))return 0;const c=K[base(k)],es=c&&c[3][lang(k)];if(!es||es.length<2)return gmVerN(k);const e=es[ent(k)];if(!e)return 0;return gmVerMapE().get(ik(base(k),lang(k))+'|'+gmEnV(e[0]))|0}
const aiVk=k=>String(k).indexOf('@')>=0;
/* v7.101.0: kartu BARU yang sudah punya contoh kalimat di Pustaka diutamakan di flashcard.
   Kosakata = contoh terverifikasi PER ENTRI (gmVerNE); grammar = kalimat Pustaka bertag grammar (blok TAG) untuk kartu itu. */
function gmGramMap(){const sig=gmSig();if(GMVER.sigG==sig)return GMVER.mG;const m=new Map();
 const add=(tg)=>{if(!tg)return;const s=new Set();for(const t of tg)if(t&&t.t=='g'&&t.k)s.add(t.k);for(const k of s)m.set(k,(m.get(k)|0)+1)};
 for(const x of S.sl)add(x.tg);for(const it of S.lib)for(const p of it.ps)if(p.tg)p.tg.forEach(tg=>add(tg));
 for(const k in GSB)m.set(k,(m.get(k)|0)+GSB[k].length);
 GMVER.sigG=sig;GMVER.mG=m;return m}
const gmHasEx=k=>GK[k]?(gmGramMap().get(k)|0)>0:gmVerNE(k)>0;
function gmVerFirst(a){if(!S.lib.length&&!S.sl.length&&!Object.keys(GSB).length)return a;if(!gmVerMap().size&&!gmGramMap().size)return a;const v=[],o=[];a.forEach(k=>(gmHasEx(k)?v:o).push(k));return v.concat(o)}
/* v7.40: kecocokan tag AI dengan ENTRI kartu. Tag {k:kartu,n:kata}. 1 = n sama dgn entri ini; -1 = n sama dgn entri LAIN di kartu yang sama; 0 = tak ada tag kartu / n tak dikenal. */
const gmEnN=s=>String(s||'').toLowerCase().normalize('NFC').replace(/^(?:der|die|das|de|het|een|ein|eine|to|sich|zich)\s+/,'').replace(/[\s~〜・･\-]/g,'');

/* 7.126: pembersih kata kartu yang ditulis AI di tag V:. Prompt menampilkan «一昨日 (Ototoi)», «打 (dǎ)», «uncle (/ˈʌŋkəl/)»; AI sering menyalin
   bacaan/lafalnya ke tag. Bagian dalam kurung, garis miring lafal, dan keterangan «jamak:» dibuang; artikel/penentu di depan dibuang. */
const GM_DET=/^(?:der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines|de|het|een|to|sich|zich|the|a|an)\s+/i;
function gmLemClean(s){let t=String(s==null?'':s).replace(/[*`_]+/g,'').replace(/\s+/g,' ').trim();
 t=t.replace(/\s*[（(\[【][^)）\]】]*[)）\]】]/g,'').replace(/\s*\/[^\/\s][^\/]{0,38}[^\/\s]\/\s*/g,' ').replace(/\s*·\s*(?:jamak|plural|hij\/zij|er\/sie|3sg)[^]*$/i,'').replace(/^[「『"“'‘]+|[」』"”'’.,;:!?。、]+$/g,'').trim();
 return t}
function gmLemCands(s){const raw=String(s==null?'':s).trim(),out=[],add=x=>{x=String(x||'').trim();if(x&&!out.includes(x))out.push(x)};
 add(raw);const c=gmLemClean(raw);add(c);add(c.replace(GM_DET,''));
 for(const p of c.split(/\s+\/\s+|\s*[、・]\s*/))if(p){add(p);add(p.replace(GM_DET,''))}
 return out}
/* normalisasi LONGGAR (hanya untuk menghitung kosakata terverifikasi per entri; pemanggilan kalimat ke flashcard tetap memakai gmEnN yang lama) */
const gmEnV=s=>gmLemClean(s).toLowerCase().normalize('NFC').replace(GM_DET,'').replace(GM_DET,'').replace(/[\s~〜・･\-]/g,'');
function gmTagEnt(tg,key){if(!tg)return 0;const c=K[base(key)],es=c&&c[3][lang(key)];if(!es||es.length<2)return 1;const vk=ik(base(key),lang(key)),mine=gmEnN((es[ent(key)]||[])[0]),oth=new Set();es.forEach((e,j)=>{if(j!=ent(key))oth.add(gmEnN(e[0]))});let r=0;
 for(const t of tg){if(!gmTagKeys(t).includes(vk))continue;const n=gmEnN(t.n);if(n&&n==mine)return 1;if(n&&oth.has(n))r=-1}return r}
/* v7.40: entri zh/ja yang merupakan potongan entri saudara (听 ⊂ 听见/听到, 吊る ⊂ 吊るす): kemunculan di dalam entri saudara dibuang dulu sebelum dihitung. */
function gmSupSib(key){const L=lang(key);if(L!='ja'&&L!='zh')return null;const c=K[base(key)],es=c&&c[3][L];if(!es||es.length<2)return null;const me=ent(key),mw=String(es[me][0]||'').replace(/\(.*?\)/g,'').trim(),o=[];
 if(!mw)return null;es.forEach((e,j)=>{const w=String(e[0]||'').replace(/\(.*?\)/g,'').trim();if(j!=me&&w.length>mw.length&&w.includes(mw.replace(/[るうくぐすつぬぶむ]$/,'')))o.push(ik(base(key),L)+(j>0?'~'+j:''))});return o.length?o:null}
function gmStripSib(d,sib){const res=[];for(const k of sib){const F=libForms(k,true);if(F)for(const a of F.alts){if(a.re)res.push(a.re);(a.ord||[]).forEach(r=>res.push(r))}}
 if(!res.length)return d;const st=t=>{let x=String(t);for(const r of res){r.lastIndex=0;x=x.replace(r,'\u0000')}return x};return Object.assign({},d,{flat:st(d.flat),sents:d.sents.map(st),rs:[],rb:null})}
/* v7.62/63: KATA BENDA (semua bahasa) otomatis TERVERIFIKASI tanpa tag AI bila (1) kata asing terdeteksi (jamak/infleksi ikut; Jerman wajib huruf kapital; zh/ja tidak boleh bagian dari kata lebih panjang yang ada di leksikon kartu, kana pendek ditolak) dan (2) terjemahan Indonesia memuat arti kartu PERSIS (jamak berulang rumah-rumah, akhiran -nya/-ku/-mu/-lah/-kah). Jumlah tidak dipersoalkan: friend~teman, friend~teman-teman, friends~teman, friends~teman-teman semuanya lolos. Akar longgar (menulis~penulis) TIDAK cukup. */
const gmNounK=key=>{const c=K[base(key)];return!!c&&!GK[key]&&c[1]=='N'&&/^(de|nl|en|eo|zh|ja)$/.test(lang(key))},IDNSFX=new Set(['nya','ku','mu','lah','kah']);
function gmNounIdOk(i,key){const c=K[base(key)];if(!i||!c)return false;const T=idTok(i).map(x=>x.w);let red=false;
 const eq=(t,w)=>t==w||(t.startsWith(w)&&IDNSFX.has(t.slice(w.length)))?1:(t==w+'-'+w||(t.startsWith(w+'-'+w)&&IDNSFX.has(t.slice(2*w.length+1))))?2:0;
 for(const g of idAlts(c[2])){if(g.length==1&&(IDSTOP.has(g[0])||g[0].length<3))continue;for(let a=0;a+g.length<=T.length;a++){let ok=true,r=0;for(let j=0;j<g.length;j++){const q=eq(T[a+j],g[j]);if(!q){ok=false;break}if(q==2)r=1}if(ok){if(!r)return'e';red=true}}}return red?'r':false}
const GMLEX={};function gmLex(L){if(GMLEX[L])return GMLEX[L];const z=new Set();for(const id in K){const es=K[id][3][L];if(es)es.forEach(e=>{const w=String(e[0]||'').replace(/[（(].*?[)）]/g,'').replace(/[〜~]/g,'').trim();if(w)z.add(w)})}return GMLEX[L]=z}
function gmNounForOk(key,E,f,idm){const L=lang(key),p=gzpParse(libHL(f,key,L,E));if(!p||!p.sp||!p.sp.length)return false;
 const t=p.t,spB=(a,b)=>(a==0||/[\s\p{P}]/u.test(t[a-1]))&&(b>=t.length||/[\s\p{P}]/u.test(t[b]));
 if(L=='zh'||L=='ja'){const lx=gmLex(L);return p.sp.some(([a,b])=>{const s=t.slice(a,b),han=/\p{Script=Han}/u.test(s);if(s.length<2&&!han)return false;if(s.length<3&&!han)return false;
  if(/\S\s+\S/.test(t.slice(Math.max(0,a-1),b+1))||(a>0&&/\s/.test(t[a-1]))||(b<t.length&&/\s/.test(t[b])))if(spB(a,b))return true;
  for(let l=0;l<=2;l++)for(let r=0;r<=2;r++){if(!l&&!r)continue;if(a-l<0)continue;const w=t.slice(a-l,b+r);if(w!=s&&lx.has(w))return false}return true})}
 return p.sp.some(([a,b])=>{const s=t.slice(a,b);if(!spB(a,b))return false;if(L=='de'&&!/^\p{Lu}/u.test(s))return false;
  return true})}
/* v7.103: kata kerja ja yang bentuk turunannya (potensial/pasif/kausatif) bertabrakan dengan bentuk BIASA kata kerja lain (入る~入れる, 開く~開ける): kecocokan itu milik kartu lain */
function gmJaVeto(d,key,E){const F=libForms(key,E);if(!F||!F.alts||!F.alts[0])return false;const a=F.alts[0];if(!a.re||a.co||a.ord)return false;
 if(F.rom&&F.rom.length&&libRomCount(d,F.rom))return false;gmJaBuild();const vk=ik(base(key),lang(key)),sc=gmJaScan(d.flat),re=new RegExp(a.re.source,'g'),DV=/^(?:pot|pass|caus|cpass)(?:\+|$)/;let any=0,ok=0,m;
 while((m=re.exec(d.flat))){if(!m[0].length){re.lastIndex++;continue}any++;const h=sc.find(h=>h.i<=m.index&&m.index<h.i+h.s.length);
  if(h){const mine=h.a.filter(x=>x.k==vk),oth=h.a.some(x=>x.k!=vk&&!DV.test(x.f));if(oth&&(!mine.length||mine.every(x=>DV.test(x.f))))continue}
  ok++}
 return any>0&&!ok}
/* v7.106.0: KALIMAT BAWAAN per kartu grammar (docs/js/gsb-<bhs>.js dibuat oleh tools/gsb_build.py). Tiap baris [kalimat, romanisasi, arti, potongan kunci, sorotan Indonesia].
   v7.107: bila kartu punya kalimat di GSB, SEMUANYA ditampilkan (tanpa istilah "bawaan") dan Pustaka TIDAK dipakai; kartu tanpa GSB memakai Pustaka. */
const GSBN=15,GSB={},GSK={};
function gsbRows(key){const a=GSB[key];if(!a||!a.length)return[];const no=gmNoSet(key),L=libOfKey(key);
 return a.filter(x=>!(no&&no.has(x[0]))).map(x=>({lv:3,f:x[0],r:x[1]||'',i:x[2]||'',t:'b',tg:[{t:'g',k:key,s:x[3],h:x[5]||'',id:x[4]||''}],L,ver:false,o:null}))}
const gsbFull=key=>!!GK[key]&&!!GSB[key]&&gsbRows(key).length>0;
/* v7.109.0: KALIMAT BAWAAN KOSAKATA (GSK, docs/js/gsk-ja-N3.js; dibuat oleh tools/gsk_apply.py). Kunci = kartu kosakata (<konsep>@ja[~indeks]); nilai = daftar kalimat.
   Diperlakukan seperti GSB: bila kartu punya GSK, semua kalimat tampil sebagai «📘 Contoh kalimat», Pustaka tidak dipakai untuk kartu itu, dan soal rumpang kosakata
   memakai rotasi gsrPick. Beda dari grammar: TANPA terjemahan dan TANPA kunci/sorotan tersimpan (sorotan kata dihitung otomatis oleh libHL/gzvCands). */
function gskRows(key){const a=!GK[key]&&GSK[key];if(!a||!a.length)return[];const no=gmNoSet(key),L=libOfKey(key);
 return a.filter(f=>!(no&&no.has(f))).map(f=>({lv:3,f,r:'',i:'',t:'b',tg:null,L,ver:false,o:null}))}
const gskFull=key=>!GK[key]&&!!GSK[key]&&gskRows(key).length>0;
const gskE2=key=>{const c=K[base(key)],es=c&&c[3][lang(key)],e=es&&es[ent(key)];return e&&e[2]?String(e[2]):''};
function gmCollect(key,E){if(GK[key]&&GSB[key]){const B=gsbRows(key);if(B.length)return B}if(gskFull(key))return gskRows(key);return gmCollect0(key,E)}
function gmCollect0(key,E){const L=libOfKey(key),isG=!!GK[key],m=gmMin(),out=[],no=gmNoSet(key);E=!!E&&!isG;const sup=E?gmSupSib(key):null,nn=gmNounK(key);
 const vk=isG?'':ik(base(key),lang(key)),ver=(d,i)=>!isG&&gmTagHit(d.tgs&&d.tgs[0],vk,i)&&(!E||gmTagEnt(d.tgs[0],key)>=0),test=(d,i)=>{if(isG)return gmLv(d,0,key);if(E&&gmTagEnt(d.tgs&&d.tgs[0],key)<0)return 0;if(ver(d,i))return 3;if(!(libCountKey(sup?gmStripSib(d,sup):d,key,E)>0))return 0;if(!isG&&L=='ja'&&gmJaVeto(d,key,E))return 0;if(nn){const im=gmNounIdOk(i,key);if(im&&gmNounForOk(key,E,d.sents[0],im))return 3}return 2};
 for(const x of S.sl){if(x.L!=L||(no&&no.has(x.f)))continue;const it=slPs(x),d=libSentDoc(it,0,0),lv=test(d,x.i||'');if(lv>=m)out.push({lv,f:x.f,r:x.r||'',i:x.i||'',t:'s',tg:x.tg||null,L,ver:!isG&&lv==3,o:{t:'sl',id:x.id}})}
 for(const it of S.lib){if(it.L!=L)continue;it.ps.forEach((p,pi)=>p.f.forEach((f,si)=>{if(no&&no.has(f))return;const d=libSentDoc(it,pi,si),ii=p.a!==0&&p.i?p.i[si]||'':'',lv=test(d,ii);if(lv>=m)out.push({lv,f,r:p.a!==0&&p.r?p.r[si]||'':'',i:p.a!==0&&p.i?p.i[si]||'':'',t:libKind(it),tg:p.tg&&p.tg[si]||null,L,sp:p.sp&&p.sp[si]||'',ver:!isG&&lv==3,o:{t:'lib',id:it.id,pi,si}})}))}
 return out}
function gmPick(c,N){const seen=new Set(),sc=x=>x.lv*100+(x.i?12:0)+(x.r||x.L=='de'||x.L=='nl'||x.L=='en'||x.L=='eo'?4:0)-Math.abs(String(x.f).replace(/\s+/g,'').length-(x.L=='ja'||x.L=='zh'?14:60))*.4;
 return c.map(x=>({...x,s:sc(x)})).sort((a,b)=>b.s-a.s).filter(x=>{const k=String(x.f).replace(/\s+/g,'').toLowerCase();if(seen.has(k))return false;seen.add(k);return true}).slice(0,N)}
const GMSRC={b:'',s:'🔤 Kalimat',r:'📖🎧 Teks',l:'📖🎧 Teks',d:'💬 Dialog'};
function gmExamples(key,N){N=N||5;const sig=gmSig(),c=GMEXC.get(key);if(c&&c.sig==sig&&c.N==N)return c.v;
 let v={n:0,rows:[]};try{const all=gmCollect(key,true);v={n:all.length,nv:all.filter(x=>x.ver).length,rows:gmPick(all,N)}}catch(e){v={n:0,rows:[]}}
 GMEXC.set(key,{sig,N,v});return v}
/* 5 contoh diambil acak dari 10 kalimat berskor tertinggi; acak ulang tiap berpindah kartu, stabil selama kartu yang sama dirender ulang */
const gmRoll={key:'',sig:'',rows:[]};
function gmRollRows(key,v){const sig=gmSig();if(gmRoll.key==key&&gmRoll.sig==sig)return gmRoll.rows;
 const a=v.rows.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 gmRoll.key=key;gmRoll.sig=sig;gmRoll.rows=a.slice(0,5);return gmRoll.rows}
function gmExBlock(key){if(!key||(!S.lib.length&&!S.sl.length&&!GSB[key]&&!GSK[key]))return'';const gsa=GSB[key]||GSK[key],v0=gmExamples(key,gsa?Math.max(30,gsa.length):10);if(!v0.rows.length)return'';const bw=gsbFull(key)||gskFull(key),e2=gskFull(key)?gskE2(key):'',rw=(bw?v0.rows:gmRollRows(key,v0)).filter(x=>!e2||x.f!==e2),v={n:e2?rw.length:v0.n,nv:v0.nv|0,rows:rw};const L=libOfKey(key);
 return`<div class=gmx><div class=gsec style="margin-top:12px">${bw?'📘 Contoh kalimat':'📚 Contoh dari Pustakamu'} <small>(${v.rows.length}${v.n>v.rows.length?' dari '+v.n:''})</small>${GK[key]||bw?'':`<br><small class=gmcnt>${v.nv} terverifikasi (bertag AI / kata benda cocok persis) · ${v.n-v.nv} terdeteksi otomatis</small>`}</div>`+
  v.rows.map((x,xi)=>{const sf=GK[key]?gmTagSf(x.tg,key):[];const hl=(sf.length&&gmHLS(x.f,sf,L))||libHL(x.f,key,L,true);
   return`<div class=gmr>${x.o?`<button class=gmdel data-a=fcxdel data-k=\"${esc(key)}\" data-v=${xi} title=\"Hapus kalimat ini dari Pustaka\" aria-label=\"Hapus kalimat\">🗑</button><button class="gmdel gmunt" data-a=fcxuntag data-k=\"${esc(key)}\" data-v=${xi} title=\"Lepas tag kartu ini dari kalimat ini (kalimat tetap di Pustaka)\" aria-label=\"Lepas tag kartu dari kalimat\">✕</button>`:''}<div class=eo>${x.sp?`<b class=spk>${esc(x.sp)}</b> `:''}${hl}${spk(x.f,L)}</div>${x.r?`<div class="r rom">${esc(x.r)}</div>`:''}${x.i?`<div class=idn>${(GK[key]&&gmTagId(x.tg,key).length&&gmHLS(x.i,gmTagId(x.tg,key),'id'))||esc(x.i)}</div>`:''}<small class=gmsrc>${GMSRC[x.t]||''}${GK[key]?(x.t=='b'?'':x.lv==3?' · ✓ ditandai AI':x.lv==1?' · perkiraan':''):(x.ver?' · ✓ terverifikasi':'')}</small></div>`}).join('')+
  (bw?'':`<div class=btns style="margin-top:6px"><button class=mini data-a=libfind data-k="${esc(key)}">Lihat semua di Pustaka${v.n>v.rows.length?' ('+v.n+')':''}</button></div>`)+'</div>'}

/* v7.102.0: lepas TAG KARTU dari kalimat (kalimat tetap di Pustaka). S.o.gmNo[kartu]=[teks kalimat] = "bukan contoh kartu ini" (juga mencegah terdeteksi otomatis lagi). */
const gmNoSet=key=>{const m=S.o.gmNo;return m&&m[key]&&m[key].length?new Set(m[key]):null};
function gmUntagList(tg,key){const isG=!!GK[key],vk=isG?key:ik(base(key),lang(key)),out=[];let ch=false;
 for(const t of(tg||[])){if(!t)continue;
  if(isG){if(t.t=='g'&&t.k==key){ch=true;continue}out.push(t);continue}
  if(t.t=='v'){const ks=gmTagKeys(t);if(ks.includes(vk)){ch=true;const rest=ks.filter(z=>z!=vk);if(!rest.length)continue;const n={...t,k:rest[0]};if(rest.length>1)n.ks=rest.slice(1);else delete n.ks;out.push(n);continue}}
  out.push(t)}
 return[out,ch]}
function gmAddNo(key,fs){const o=S.o;if(!o.gmNo||typeof o.gmNo!='object')o.gmNo={};const a=o.gmNo[key]||(o.gmNo[key]=[]);for(const f of fs)if(f&&!a.includes(f))a.push(f);if(a.length>400)a.splice(0,a.length-400)}
function gmUntagRec(o,key,f){let n=0;
 if(o.t=='sl'){const x=S.sl.find(y=>y.id==o.id);if(x&&x.tg){const[a,ch]=gmUntagList(x.tg,key);if(ch){if(a.length)x.tg=a;else delete x.tg;n++}}}
 else{const it=S.lib.find(t=>t.id==o.id);if(it){let p=it.ps[o.pi],si=o.si;if(!p||p.f[si]!==f){p=null;it.ps.some(q=>{const b=q.f.indexOf(f);if(b>=0){p=q;si=b;return true}return false})}
  if(p&&Array.isArray(p.tg)&&p.tg[si]){const[a,ch]=gmUntagList(p.tg[si],key);if(ch){p.tg[si]=a.length?a:0;n++}}}}
 return n}
function gmUntagRow(key,idx){return gmUntagR(key,gmRoll.key==key?gmRoll.rows[idx]:null)}
/* v7.110: soal rumpang yang sedang tampil di kartu (kalimat dari Pustaka saja; kalimat bawaan tak punya .o) */
function gmQRow(key){const c=GZP.cur;if(!c||c.k!=key)return null;const r=c.row||c.v;return r&&r.o?r:null}
function gmUntagR(key,r){if(!r||!r.o)return false;
 if(!confirm('Lepas tag kartu ini dari kalimat berikut? Kalimat tetap ada di Pustaka, tetapi tidak dipakai lagi sebagai contoh kartu ini.\n\n'+String(r.f).slice(0,120)))return false;
 gmUntagRec(r.o,key,r.f);gmAddNo(key,[r.f]);gmDelCaches();
 const c=GZP.cur;if(c&&c.k==key&&((c.row&&c.row.f===r.f)||(c.v&&c.v.f===r.f))){try{gzpRoll(key)}catch(e){GZP.cur={k:key,row:null,v:null}}}
 toast('Tag kartu dilepas dari kalimat ✓');return true}
function gmUntagAll(key){const rows=gmCollect(key).filter(x=>x.o);if(!rows.length){toast('Tidak ada kalimat terkait kartu ini.');return false}
 if(!confirm('Lepas SEMUA tag kalimat yang berkaitan dengan kartu ini ('+rows.length+' kalimat)? Kalimat tetap ada di Pustaka, tetapi tidak dipakai lagi sebagai contoh kartu ini.'))return false;
 let n=0;for(const r of rows)n+=gmUntagRec(r.o,key,r.f);gmAddNo(key,rows.map(r=>r.f));gmDelCaches();
 try{gzpRoll(key)}catch(e){GZP.cur={k:key,row:null,v:null}}
 toast(rows.length+' kalimat dilepas dari kartu ini ('+n+' tag dihapus) ✓');return true}
/* v7.26.0 (B2): hapus satu kalimat contoh dari Pustaka lewat daftar contoh di flashcard */
function gmDelCaches(){GMVER.sig='';GMVER.sigG='';GMVER.sigE='';GMEXC.clear();gmRoll.key='';gmRoll.rows=[];GZP.c.clear();GZP.sig='';GZV.c.clear();GZV.sig='';
 libSD.clear();libDocs.clear();libAna.clear();libAnaG.clear()}
function gmDelSent(key,idx){return gmDelR(key,gmRoll.key==key?gmRoll.rows[idx]:null)}
function gmDelR(key,r){if(!r||!r.o)return false;
 if(!confirm('Hapus kalimat ini dari Pustaka?\n\n'+String(r.f).slice(0,120)))return false;
 const o=r.o;let ok=false;
 if(o.t=='sl'){const n=S.sl.length;S.sl=S.sl.filter(y=>y.id!=o.id);ok=S.sl.length<n}
 else{const it=S.lib.find(t=>t.id==o.id);
  if(it){let pi=o.pi,si=o.si,p=it.ps[pi];
   if(!p||p.f[si]!==r.f){pi=-1;si=-1;it.ps.some((q,a)=>{const b=q.f.indexOf(r.f);if(b>=0){pi=a;si=b;return true}return false});p=it.ps[pi]}
   if(p&&si>=0){['f','r','i','tg','sp'].forEach(f=>{if(Array.isArray(p[f])&&si<p[f].length)p[f].splice(si,1)});
    if(!p.f.length)it.ps.splice(pi,1);
    if(!it.ps.length){S.lib=S.lib.filter(t=>t.id!=it.id);if(typeof libOpenId!='undefined'&&libOpenId==it.id)libOpenId=''}
    ok=true}}}
 if(!ok){toast('Kalimat tidak ditemukan di Pustaka.');gmDelCaches();return true}
 gmDelCaches();
 /* kartu yang sedang tampil tidak boleh memakai kalimat yang sudah dihapus */
 const c=GZP.cur;if(c&&c.k==key&&((c.row&&c.row.f===r.f)||(c.v&&c.v.f===r.f))){try{gzpRoll(key)}catch(e){GZP.cur={k:key,row:null,v:null}}}
 toast('Kalimat dihapus ✓');return true}

/* ---------- 6b. v7.17: soal rumpang kartu grammar dari Pustaka ----------
   Sumber: kalimat Pustaka (Kalimat, Reading, Listening, Dialog) yang terhubung ke kartu grammar lewat TAG AI (potongan kunci = jawaban)
   atau — khusus kartu leksikal (kata/pola/partikel) — lewat pencocok otomatis (penanda libHL). Kartu struktural (kala, pasif, bentuk kata kerja)
   hanya memakai kalimat bertag. Dipilih acak, tiap kali kartu muncul; sisi jawaban menampilkan kalimat yang sama dengan jawaban ditandai. */
const GZP={sig:'',c:new Map(),last:{},cur:{k:'',row:null}};
const gzpUn=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&');
function gzpParse(h){let t='',sp=[],m;const re=/<mark>([\s\S]*?)<\/mark>|<[^>]*>|[^<]+/g;
 while((m=re.exec(h))){if(m[1]!==undefined){const x=gzpUn(m[1]);sp.push([t.length,t.length+x.length]);t+=x}else if(m[0][0]!='<')t+=gzpUn(m[0])}
 const mg=[];for(const r of sp){if(r[1]<=r[0])continue;const l=mg[mg.length-1];if(l&&/^\s*$/.test(t.slice(l[1],r[0])))l[1]=r[1];else mg.push(r.slice())}
 return{t,sp:mg}}
const gzpN=(s,cj)=>cj?s.replace(/\s+/g,'').length:(s.match(/\p{L}+/gu)||[]).length;
function gzpOk(p,L,tagged){const cj=L=='ja'||L=='zh',t=p.t,len=gzpN(t,cj);
 if(!p.sp.length||p.sp.length>(tagged?3:2)||(cj?(len<5||len>70):(len<(L=='fr'||L=='es'?3:4)||len>32)))return false;
 let bl=0;for(const[a,b]of p.sp){const n=gzpN(t.slice(a,b),cj);if(n==0||n>(cj?(tagged?16:10):(tagged?6:4)))return false;bl+=n}
 return bl<=len*.5}
/* jawaban pada kalimat bertag: potongan TAG dicari dengan batas kata (“in” bukan bagian dari “tuin”); pola terpisah “a … b” dicari berurutan */
function gzpFind(f,sf,L){const cj=L=='ja'||L=='zh',t=cj?String(f).replace(/\s+/g,''):String(f),R=[];
 for(const s0 of sf){const parts=String(s0).split(/\s*(?:…|\.{3}|⋯)\s*/).map(x=>cj?x.replace(/\s+/g,''):x.trim()).filter(Boolean);if(!parts.length)continue;
  const find=(x,from,all)=>{const o=[];
   if(cj){let i=t.indexOf(x,from);while(i>=0){o.push([i,i+x.length]);if(!all)break;i=t.indexOf(x,i+x.length)}}
   else{const re=rxLB('(?<![\\p{L}\\p{N}])'+libEsc(x).replace(/\s+/g,'\\s+')+'(?![\\p{L}\\p{N}])','giu');re.lastIndex=from;let m;while((m=re.exec(t))){o.push([m.index,m.index+m[0].length]);if(!all)break}}
   return o};
  if(parts.length==1){const a=find(parts[0],0,true);(a.length<=2?a:a.slice(0,1)).forEach(r=>R.push(r))}
  else{let p=0;const tmp=[];for(const x of parts){const a=find(x,p,false);if(!a.length){tmp.length=0;break}tmp.push(a[0]);p=a[0][1]}tmp.forEach(r=>R.push(r))}}
 if(!R.length)return null;R.sort((a,b)=>a[0]-b[0]);
 const mg=[];R.forEach(r=>{const l=mg[mg.length-1];if(l&&r[0]<l[1])l[1]=Math.max(l[1],r[1]);else mg.push(r.slice())});
 return{t,sp:mg}}
function gzpCands(g){const key=g[0],L=g[1],q=S.o.gzq=='tag'?'tag':'auto',sig=gmSig()+'|'+q;
 if(GZP.sig!=sig){GZP.sig=sig;GZP.c.clear()}
 let v=GZP.c.get(key);if(v)return v;v=[];
 try{const sp=gmSpec(key),lex=!!sp&&(sp.k=='raw'||sp.k=='zh'||sp.k=='ja'),seen=new Set();
  for(const x of gmCollect(key)){if(x.lv<2)continue;
   const sf=gmTagSf(x.tg,key);let p=sf.length?gzpFind(x.f,sf,L):null;const tagged=!!p;
   if(!p){if(!lex||q=='tag')continue;p=gzpParse(libHL(x.f,key,L))}
   if(!gzpOk(p,L,tagged))continue;
   const nk=p.t.replace(/\s+/g,'').toLowerCase();if(seen.has(nk))continue;seen.add(nk);
   v.push({k:key,L,t:p.t,sp:p.sp,i:x.i||'',ids:tagged?gmTagId(x.tg,key):[],r:x.r||'',f:x.f,src:x.t,o:x.o,lv:tagged?3:2,w:(tagged?3:1)*(x.i?2:1)})}}
 catch(e){v=[]}
 GZP.c.set(key,v);return v}
/* dipanggil sekali tiap kartu grammar muncul (lihat fcView) */
function gzpRoll(k){const g=GK[k],fm=S.o.fct||'rumpang',bi=fm=='biasa'||(fm=='campur'&&Math.random()<.5);GZP.cur={k,row:null,v:null,bi};if(bi)return;
 if(!g){try{GZP.cur.v=gzvPick(k)}catch(e){GZP.cur.v=null}return}
 if(typeof gzOn!='function'||!gzOn(g)||(S.o.gz||'cloze')!='cloze')return;
 const m=S.o.gzp||'pl';if(m=='off')return;
 let c;try{c=gzpCands(g)}catch(e){return}if(!c.length)return;
 if(m=='mix'&&Math.random()<.5)return;
 if(gsbFull(k)){const p=gsrPick(k,c);GZP.last[k]=p.f;GZP.cur.row=p;return}
 const last=GZP.last[k],pool=c.length>1?c.filter(x=>x.f!==last):c;let tw=0;pool.forEach(x=>tw+=x.w);
 let r=Math.random()*tw,pick=pool[0];for(const x of pool){r-=x.w;if(r<=0){pick=x;break}}
 GZP.last[k]=pick.f;GZP.cur.row=pick}
/* v7.108.0: ROTASI kalimat bawaan kartu grammar. Tiap kemunculan mengambil satu kalimat yang BELUM pernah ditampilkan pada putaran ini (acak),
   lalu menandainya (S.o.gsr[kunci] = daftar kalimat sudah tampil). Setelah semua kalimat tampil, penanda direset dan putaran baru dimulai
   (kalimat terakhir putaran lama tidak jadi yang pertama di putaran baru). Hanya untuk kartu dengan kalimat bawaan (gsbFull). */
function gsrPick(k,c){const R=S.o.gsr&&typeof S.o.gsr=='object'?S.o.gsr:(S.o.gsr={});let sh=Array.isArray(R[k])?R[k]:(R[k]=[]);
 const have=new Set(c.map(x=>x.f));sh=R[k]=sh.filter(f=>have.has(f));/* kalimat yang sudah tak jadi kandidat dibuang dari penanda */
 const seen=new Set(sh);let pool=c.filter(x=>!seen.has(x.f));
 if(!pool.length){const last=sh[sh.length-1];sh=R[k]=[];pool=c.length>1?c.filter(x=>x.f!==last):c}
 const pick=pool[Math.floor(Math.random()*pool.length)];sh.push(pick.f);
 try{VRS.save(S)}catch(e){}
 return pick}
/* progres rotasi kartu: {n: sudah tampil, t: total kalimat} (untuk tampilan/tes) */
function gsrInfo(k){const sh=S.o.gsr&&S.o.gsr[k];return{n:Array.isArray(sh)?sh.length:0,t:gsbFull(k)?gsbRows(k).length:0}}
/* reset rotasi: satu kartu (k) atau semua (tanpa argumen) */
function gsrReset(k){if(k){if(S.o.gsr)delete S.o.gsr[k]}else S.o.gsr={};try{VRS.save(S)}catch(e){}}
const gzpRow=k=>GZP.cur&&GZP.cur.k==k?GZP.cur.row:null;
/* ---------- 6c. v7.25: soal rumpang kartu KOSAKATA dari Pustaka (B1) ----------
   Sumber: kalimat Pustaka yang memuat kata kartu (gmCollect). Jerman/Belanda + kata benda: bagian kosong dimulai dari artikel
   (der/die/das/den/dem/des/ein.., de/het/een) lalu kata bendanya. Tanpa kalimat cocok -> tampilan kartu biasa. */
const GZV={sig:'',c:new Map(),last:{}};
const GZV_ART={de:/(?:^|[^\p{L}\p{N}])((?:der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines)\s+)$/iu,nl:/(?:^|[^\p{L}\p{N}])((?:de|het|een)\s+)$/iu};
function gzvExt(p,L,pos){if(pos!='N'||!GZV_ART[L])return p;
 const sp=p.sp.map(([a,b])=>{const m=p.t.slice(0,a).match(GZV_ART[L]);return m?[a-m[1].length,b]:[a,b]});
 return{t:p.t,sp}}
/* ---------- 6c-2. v7.30: penanda kata Indonesia di terjemahan kalimat ----------
   Arti kartu (K[..][2], mis. "Berlari / Berlari-lari") dicari di kalimat Indonesia dengan toleransi imbuhan (ber-, me-, di-, -kan, -i, -an, -nya ...).
   Dipakai agar sisi depan kartu rumpang menandai kata yang dicari di terjemahan, atau mengosongkannya (arah Indonesia). */
const IDSTOP=new Set('yang dan di ke dari untuk dengan pada itu ini ada adalah akan atau juga sudah telah saya aku kamu dia kami kita mereka tidak bukan lebih sangat sekali saja lagi oleh dalam sebagai karena jika bila agar supaya tetapi tapi namun masih belum dapat bisa harus mau ingin se'.split(' '));
const IDPRE=[['memper',''],['diper',''],['meng',''],['meng','k'],['meny','s'],['men',''],['men','t'],['mem',''],['mem','p'],['me',''],['peng',''],['peng','k'],['peny','s'],['pen',''],['pen','t'],['pem',''],['pem','p'],['pe',''],['ber',''],['bel',''],['be',''],['ter',''],['te',''],['di',''],['ke',''],['se',''],['per','']];
function idCands(w){w=String(w).toLowerCase();const A=new Set([w]),sf=(l)=>{for(const x of [...A])for(const t of l)if(x.length>t.length+2&&x.endsWith(t))A.add(x.slice(0,-t.length))};
 sf(['lah','kah','pun']);sf(['ku','mu','nya']);sf(['kan','an','i']);
 const B=new Set(A);for(const x of A)for(const[p,r]of IDPRE)if(x.startsWith(p)&&x.length-p.length>=3)B.add(r+x.slice(p.length));
 return B}
const idTok=t=>{const o=[],re=/\p{L}+(?:-\p{L}+)*/gu;let m;while((m=re.exec(t)))o.push({a:m.index,b:m.index+m[0].length,w:m[0].toLowerCase()});return o};
function idSame(x,y,strict){if(x==y)return true;if(strict)return false;
 const px=x.split('-'),py=y.split('-');let cx=new Set(),cy=new Set();px.forEach(w=>idCands(w).forEach(c=>cx.add(c)));py.forEach(w=>idCands(w).forEach(c=>cy.add(c)));
 for(const c of cx)if(c.length>=4&&cy.has(c))return true;return false}
function idAlts(gl){const r=String(gl||'').replace(/\([^)]*\)|\[[^\]]*\]/g,' ').split(/[\/~,;]|\batau\b/i).map(x=>x.trim().toLowerCase()).filter(x=>/\p{L}{2,}/u.test(x)).map(x=>(x.match(/\p{L}+(?:-\p{L}+)*/gu)||[])).filter(a=>a.length).sort((a,b)=>b.length-a.length);
 /* 7.127.1 (P6b): glos «Atau» (kata hubung) = kata «atau» itu sendiri; hanya padanan persis, kelas lain tak dilonggarkan */
 return!r.length&&/^\s*atau\s*$/i.test(String(gl||'').replace(/\([^)]*\)|\[[^\]]*\]/g,' '))?[['atau']]:r}
/* -> [[a,b]] posisi kata Indonesia yang cocok dengan arti kartu, atau null */
const IDGEN=new Set('menggunakan memakai melakukan membuat menjadi pergi datang mengambil memberi punya memiliki berada orang barang sesuatu hal tempat waktu arah cara titik bagian posisi lokasi keadaan kondisi hubungan'.split(' '));
const IDQUAL=new Set('umum sopan santai formal resmi lisan informal kasar halus tegas langsung biasa lembut keras tulisan percakapan netral populer klasik kuno baru lama'.split(' '));
function gzvIdSpan(txt,gloss,relax){if(!txt||!gloss)return null;const T=idTok(txt);if(!T.length)return null;
 const pg=String(gloss).split('\u2016'),alts=idAlts(pg[0]),alts2=pg[1]?idAlts(pg[1]).filter(a=>!(a.length==1&&IDQUAL.has(a[0]))):[];
 const run=(A,strictOnly)=>{for(const strict of strictOnly?[true]:[true,false])for(const g of A){const one=g.length==1,stop=one&&(IDSTOP.has(g[0])||g[0].length<4);if(strict==false&&stop)continue;
   for(let i=0;i+g.length<=T.length;i++){let ok=true;for(let j=0;j<g.length;j++){if(!idSame(T[i+j].w,g[j],strict)){ok=false;break}}
    if(ok)return[[T[i].a,T[i+g.length-1].b]]}}return null};
 /* arti kartu (boleh berimbuhan) -> petunjuk entri (hanya persis) -> kata tunggal dari frasa */
 let r=run(alts,false)||run(alts2,true);if(r)return r;
 if(relax)for(const g of alts)if(g.length>1)for(const w of g){if(w.length<4||IDSTOP.has(w)||IDGEN.has(w))continue;for(let i=0;i<T.length;i++)if(idSame(T[i].w,w,false))return[[T[i].a,T[i].b]]}
 return null}
function gzvIdSeg(row,f){const t=row.i,sp=row.ix||[];let o='',l=0;sp.forEach(([a,b],i)=>{o+=esc(t.slice(l,a))+f(t.slice(a,b),i);l=b});return o+esc(t.slice(l))}
function gzvCands(k){const sig=gmSig();if(GZV.sig!=sig){GZV.sig=sig;GZV.c.clear()}
 let v=GZV.c.get(k);if(v)return v;v=[];
 try{const L=libOfKey(k),c=K[base(k)],pos=c&&c[1],gl=gmGloss(k),seen=new Set();
  for(const x of gmCollect(k,true)){if(x.lv<2)continue;
   let p=gzvExt(gzpParse(libHL(x.f,k,L,true)),L,pos);
   if(!gzpOk(p,L,false))continue;
   const nk=p.t.replace(/\s+/g,'').toLowerCase();if(seen.has(nk))continue;seen.add(nk);
   const tg=!!x.ver,ix=x.i?gzvIdSpan(x.i,gl,true):null;if(!ix&&x.t!='b')continue;/* 7.30: soal rumpang hanya dari kalimat yang terjemahan Indonesianya cocok dengan arti kartu (anti false-positive) */
   v.push({k,L,t:p.t,sp:p.sp,i:x.i||'',ix,r:x.r||'',f:x.f,src:x.t,o:x.o,lv:tg?3:2,ver:tg,tg,art:p.sp.some(([a,b])=>/\s/.test(p.t.slice(a,b))&&pos=='N'),w:(x.i?2:1)*(ix?2:1)*(tg?3:1)})}}
 catch(e){v=[]}
 GZV.c.set(k,v);return v}
/* arah soal (S.o.gzd): 'mix' = acak tiap kartu muncul · 'f' = kosongkan kata asing (kalimat Indonesia ditandai) · 'i' = kosongkan kata Indonesia (kalimat asing ditandai) */
function gzvPick(k){if((S.o.gz||'cloze')=='old'||(S.o.gzv||'on')=='off')return null;
 if(!S.lib.length&&!S.sl.length&&!GSK[k])return null;
 const c=gzvCands(k);if(!c.length)return null;
 if(gskFull(k)){const p=gsrPick(k,c);GZV.last[k]=p.f;return{...p,d:'f'}}/* 7.109: kalimat bawaan kosakata (tanpa terjemahan) -> rotasi acak tanpa ulang, arah kata asing */
 const dm=S.o.gzd||'mix',last=GZV.last[k];let pool=c.length>1?c.filter(x=>x.f!==last):c;
 if(dm=='i'){const q=pool.filter(x=>x.ix);if(q.length)pool=q}
 let tw=0;pool.forEach(x=>tw+=x.w);
 let r=Math.random()*tw,pick=pool[0];for(const x of pool){r-=x.w;if(r<=0){pick=x;break}}
 GZV.last[k]=pick.f;
 const d=pick.ix&&(dm=='i'||(dm=='mix'&&Math.random()<.5))?'i':'f';
 return{...pick,d}}
const gzvRow=k=>GZP.cur&&GZP.cur.k==k?GZP.cur.v||null:null;
const gzvChip=(n,col)=>`<div class=fcp><span class=fch style="--lc:${col}">${esc(n)}</span></div>`;
const gzvLang=L=>{const l=(typeof D!='undefined'&&D.L||[]).find(x=>x[0]==L);return l?gzvChip(l[1],l[2]):''};
const gzvMean=row=>{if(typeof fcMean=='function')return fcMean(row.k);const c=K[base(row.k)];return c?String(c[2]):''};
/* sisi depan: TIDAK memuat kata kartu itu sendiri (tidak ada kepala kartu di atas kalimat) */
function gzvFront(row){const L=row.L,m=gzvMean(row);
 if(row.d=='i'){
  return gzvChip('Indonesia','var(--a)')+`<div class="gzc gzen gzde">${gzvIdSeg(row,w=>gzpBox('id',[...w.replace(/\s/g,'')].length))}</div>`+
   `<div class="gzc gzfo ${gzpCls(L)}">${gzpSeg(row,w=>`<mark class=gzh>${esc(w)}</mark>`)}${spk(row.f,L)}</div>`+(row.r?`<div class="r rom">${esc(row.r)}</div>`:'')+
   `<div class=fchint><small>Isi kata Indonesia yang hilang (padanan kata yang ditandai) · ${row.src=='b'?'📘 kalimat bawaan':'📚 soal dari Pustakamu'}</small></div>`}
 const idl=row.i?(row.ix?`<div class="gzm gzid">${gzvIdSeg(row,w=>`<mark class=gzh>${esc(w)}</mark>`)}</div>`:`<div class="gzm gzid">${esc(row.i)}</div><div class=gzm>🎯 Kata yang dicari: <b>${esc(m)}</b></div>`):`<div class=gzm>🎯 Arti kata yang dicari: <b>${esc(m)}</b></div>`;
 return gzvLang(L)+`<div class="gzc ${gzpCls(L)}">${gzpSeg(row,w=>gzpBox(L,[...w.replace(/\s/g,'')].length))}</div>`+idl+
  `<div class=fchint><small>Isi kata yang hilang${row.art?' (artikel + kata benda)':''} · ${row.src=='b'?'📘 kalimat bawaan':'📚 soal dari Pustakamu'}</small></div>`}
function gzvAns(row){const L=row.L;
 if(row.d=='i'){const a=row.ix?row.i.slice(row.ix[0][0],row.ix[0][1]):gzvMean(row);return`<div class="gzc gzans">${esc(a)}</div>`}
 const w=row.t.slice(row.sp[0][0],row.sp[row.sp.length-1][1]),c=K[base(row.k)],es=(c&&c[3][L])||[],bw=x=>String(x).replace(/^(?:der|die|das|de|het|een|ein)\s+/i,'').toLowerCase(),
  e=es.find(e=>e[1]&&bw(e[0])&&w.toLowerCase().includes(bw(e[0])));
 return`<div class="gzc gzans ${gzpCls(L)}">${esc(w)}${spk(w,L)}${e&&e[1]?` <span class="r rom">${esc(e[1])}</span>`:''}</div>`}
function gzvBack(row){const L=row.L;
 return`<div class=gzps><small class=gzpl>${row.src=='b'?'📘 Kalimat bawaan':'📚 Soal dari Pustakamu · '+(GMSRC[row.src]||'')}${row.ver?' · ✓ terverifikasi':''}</small>${gzvAns(row)}<div class=\"gzc ${gzpCls(L)}\">${gzpSeg(row,w=>`<mark class=gzh>${esc(w)}</mark>`)}${spk(row.f,L)}</div>${row.r?`<div class="r rom">${esc(row.r)}</div>`:''}${row.i?`<div class=gzm>${row.ix?gzvIdSeg(row,w=>`<mark class=gzh>${esc(w)}</mark>`):esc(row.i)}</div>`:''}</div>`}
const gzpCls=L=>L=='ja'?'gzja':L=='zh'?'':'gzen gzde';
const gzpBox=(L,n)=>`<span class="gzb${L=='ja'||L=='zh'?'':' gze'}" style="--n:${n}">&nbsp;</span>`;
const gzpSeg=(row,f)=>{let o='',l=0;row.sp.forEach(([a,b],i)=>{o+=esc(row.t.slice(l,a))+f(row.t.slice(a,b),i);l=b});return o+esc(row.t.slice(l))};
/* samarkan jawaban pada teks fungsi (hanya node teks, bukan tag) */
function gzpMask(h,parts){const ps=[...new Set(parts.map(x=>String(x).trim()).filter(x=>x))].filter(x=>/[㐀-鿿぀-ヿ]/.test(x)||x.length>=3).sort((a,b)=>b.length-a.length);if(!h||!ps.length)return h;
 const cj=ps.filter(x=>/[㐀-鿿぀-ヿ]/.test(x)),la=ps.filter(x=>!/[㐀-鿿぀-ヿ]/.test(x)),alt=[];
 if(la.length)alt.push('(?<![\\p{L}\\p{N}])(?:'+la.map(libEsc).join('|')+')(?![\\p{L}\\p{N}])');if(cj.length)alt.push('(?:'+cj.map(libEsc).join('|')+')');
 const re=rxLB(alt.join('|'),'giu');
 return h.split(/(<[^>]*>)/).map(p=>p[0]=='<'?p:p.replace(re,m=>`<span class="gzb gze gzs" style="--n:${m.length}">&nbsp;</span>`)).join('')}
function gzTrG(g,t){if(typeof gzTrH!='function')return esc(t);const o=GZG;GZG=g;try{return gzTrH(t)}finally{GZG=o}}
function gzpTr(g,row){if(!row.i)return'';if(row.ids&&row.ids.length){const h=gmHLS(row.i,row.ids,'id');if(h)return h.replace(/<mark>/g,'<mark class=gzh>')}return gzTrG(g,row.i)}
function gzpFront(g,row){const L=g[1],base=String(gzFront(g)),m=base.match(/^<div class="gzq[^"]*">[\s\S]*?<\/div>/),
  fn=m?gzpMask(m[0],row.sp.map(([a,b])=>row.t.slice(a,b))):''+(L=='ja'&&typeof jbFront=='function'?jbFront(g):'');
 return fn+`<div class="gzc ${gzpCls(L)}">${gzpSeg(row,(w)=>gzpBox(L,[...w.replace(/\s/g,'')].length))}</div>`+(row.i?`<div class=gzm>${gzpTr(g,row)}</div>`:'')+`<div class=fchint><small>Isi bagian yang hilang &amp; ingat rumus polanya · ${row.src=='b'?'📘 soal':'📚 soal dari Pustakamu'}</small></div>`}
function gzpBack(g,row){const L=g[1];
 return`<div class=gzps><small class=gzpl>${row.src=='b'?'📘 Soal':'📚 Soal dari Pustakamu · '+(GMSRC[row.src]||'')+(row.lv==3?' · ✓ ditandai AI':' · terdeteksi otomatis')}</small><div class="gzc ${gzpCls(L)}">${gzpSeg(row,w=>`<mark class=gzh>${esc(w)}</mark>`)}${spk(row.f,L)}</div>${row.i?`<div class=gzm>${gzpTr(g,row)}</div>`:''}${row.r?`<div class="r rom">${esc(row.r)}</div>`:''}</div><hr>`}

/* ---------- 7. Ekspor / impor: JSON progres dan JSON pustaka ---------- */
const gmP2=n=>String(n).padStart(2,'0');
const gmStamp=()=>{const d=new Date();return d.getFullYear()+'-'+gmP2(d.getMonth()+1)+'-'+gmP2(d.getDate())+'_'+gmP2(d.getHours())+gmP2(d.getMinutes())};
function gmDownload(name,obj){const u=URL.createObjectURL(new Blob([JSON.stringify(obj)],{type:'application/json'})),l=document.createElement('a');l.href=u;l.download=name;document.body.appendChild(l);l.click();setTimeout(()=>{l.remove();URL.revokeObjectURL(u)},1500)}
const gmMeta=type=>({type,v:3,app:GM_VER,at:new Date().toISOString()});
function gmExpProgress(){const o={...gmMeta('vortaro-progress'),p:S.p,s:S.s,srs:S.srs,lg:S.lg,lgl:S.lgl||{},bx:S.bx||{},nw:S.nw,nvk:S.nvk||{},lt:S.lt,ed:S.ed,rd:S.rd,gg:S.gg||{},ggd:S.ggd||null,gmMin:S.o.gmMin==1?1:2,sch:S.v||1,o:S.o,f:S.f,gf:S.gf,sd:S.sd,ses:S.ses,gs:S.gs,xc:S.xc||[],xcx:S.xcx||{}};gmDownload('progres-kosakata_'+gmStamp()+'.json',o);return o}
function gmExpLibrary(){const o={...gmMeta('vortaro-library'),lib:S.lib,sl:S.sl,xc:S.xc||[],xcx:S.xcx||{}};gmDownload('pustaka-kosakata_'+gmStamp()+'.json',o);return o}
function gmMergeLib(d){let a=0,b=0;
 if(Array.isArray(d.lib)){const m=new Map(S.lib.map(t=>[t.id,t]));d.lib.forEach(t=>{if(!t||!t.id||!Array.isArray(t.ps))return;const o=m.get(t.id);
   if(o){o.h=Math.max(o.h|0,t.h|0);o.r=Math.max(o.r|0,t.r|0);(t.ps||[]).forEach((p,k)=>{if(o.ps[k]&&!o.ps[k].tg&&p.tg)o.ps[k].tg=p.tg});if(!o.nt&&t.nt)o.nt=t.nt}
   else{S.lib.push(t);m.set(t.id,t);a++}});S.lib.sort((x,y)=>y.c-x.c)}
 if(Array.isArray(d.sl)){const m=new Map(S.sl.map(t=>[t.id,t])),seen=new Map(S.sl.map(t=>[t.L+'|'+t.f,t]));
  d.sl.forEach(t=>{if(!t||!t.id||!t.f)return;const o=m.get(t.id)||seen.get(t.L+'|'+t.f);if(o){o.d=Math.max(o.d|0,t.d|0);if(!o.tg&&t.tg)o.tg=t.tg}else{S.sl.push(t);m.set(t.id,t);seen.set(t.L+'|'+t.f,t);b++}});S.sl.sort((x,y)=>y.c-x.c)}
 return[a,b]}
function gmImpData(d){const out=[];if(!(d.o&&d.o.dd3)){try{d=JSON.parse(JSON.stringify(d));ddMig(d,false)}catch(e){}}/* v7.111: berkas dari versi lama: kunci kartu N3 yang duplikat dipetakan ke N4/N5 dulu (tanpa menandai berkas) */
 if(!(d.o&&d.o.dd4)){try{d=JSON.parse(JSON.stringify(d));ddlMig(d,false)}catch(e){}}/* v7.125: sama, untuk duplikat lintas level semua bahasa */
 if(!(d.o&&d.o.dd5)){try{d=JSON.parse(JSON.stringify(d));ddpMig(d,false)}catch(e){}}/* v7.129: duplikat phrasal verb Inggris (kosakata vs grammar) */
 if(!(d.o&&d.o.dd6)){try{d=JSON.parse(JSON.stringify(d));ddqMig(d,false)}catch(e){}}/* v7.130: gelombang 2 */
 if(!(d.o&&d.o.dd7)){try{d=JSON.parse(JSON.stringify(d));ddrMig(d,false)}catch(e){}}/* v7.131: gelombang 3 */
 try{const nx=typeof xcImport=='function'?xcImport(d):0;if(nx)out.push('kosakata buatan (+'+nx+')')}catch(e){}/* 8.4.1: S.xc masuk D.C/K SEBELUM kunci kartunya diperiksa di bawah */
 const hasProg=['p','s','srs','lg','nw','rd','lt','ed'].some(k=>d[k]&&typeof d[k]=='object');
 if(hasProg){{const nw=(o,n)=>!o||!o.t||((n.r|0)>(o.r|0));for(const k in(d.srs||{})){const n=d.srs[k],o=S.srs[k];if(nw(o,n)&&!(o&&o.z))S.srs[k]=n;else if(o&&o.z&&!o.t)S.srs[k]=Object.assign({},n,{z:1})}for(const k in(d.p||{}))if(!(S.srs[k]&&S.srs[k].t)||S.p[k]===undefined)S.p[k]=Math.max(S.p[k]|0,d.p[k]|0);for(const k in(d.s||{}))S.s[k]=d.s[k]}Object.assign(S.lg,d.lg||{});for(const x in(d.bx||{})){const X=S.bx||(S.bx={}),a=d.bx[x],b=X[x]||(X[x]=[0,0,0,0,0,0,0,0]);for(let i=0;i<8;i++)b[i]=Math.max(b[i]|0,a[i]|0)}for(const x in(d.lgl||{})){const X=S.lgl||(S.lgl={});X[x]=Object.assign(X[x]||{},d.lgl[x])}for(const x in(d.nw||{}))S.nw[x]=Object.assign(S.nw[x]||{},d.nw[x]);stx.merge(S,d.nvk);Object.assign(S.rd,d.rd||{});S.gg=Object.assign(S.gg||{},d.gg||{});
  if(d.ed){for(const t of['g','v'])Object.assign(S.ed[t],d.ed[t]||{});edApplyAll()}
  migKeys([...new Set(S.f.map(x=>String(x).split(':')[0]))]);
  {let unk=0;S.legacy2=S.legacy2||{};for(const bag of['p','s','srs'])for(const k of Object.keys(S[bag])){if(GK[k]||K[base(k)])continue;S.legacy2[bag+'|'+k]=S[bag][k];delete S[bag][k];unk++}if(unk)out.push('⚠ '+unk+' entri lama tidak dikenali (grammar yang sudah diganti, dilewati)')}
  if(d.ggd&&typeof d.ggd=='object'&&S.ggd&&d.ggd.d===S.ggd.d){for(const x of['n','r','x'])S.ggd[x]=Math.max(S.ggd[x]|0,d.ggd[x]|0);const dn=d.ggd.nl&&typeof d.ggd.nl=='object'?d.ggd.nl:null;if(dn){const sn=ggSd('nl');for(const x of['n','r','x'])sn[x]=Math.max(sn[x]|0,dn[x]|0)}}
  if(d.lt){const m=new Map();(S.lt.h||[]).concat(d.lt.h||[]).forEach(x=>m.set(x.t+'|'+x.s,x));S.lt.h=[...m.values()].sort((a,b)=>a.t-b.t).slice(-1000);sMig();Object.assign(S.lt.g,d.lt.g||{});Object.assign(S.lt.d,d.lt.d||{})}
  if(d.gmMin)S.o.gmMin=d.gmMin==1?1:2;
  if(d.sch>(S.v||1))alert('Berkas ini dibuat versi aplikasi yang lebih baru (skema '+d.sch+'). Sebagian data mungkin tidak dikenali.');
  if(d.sd&&d.sd.d===S.sd.d)for(const x of['n','r','x','y'])S.sd[x]=Math.max(S.sd[x]|0,d.sd[x]|0);
  if(d.ses&&typeof d.ses=='object')S.ses=Object.assign(S.ses||{},d.ses);if(d.gs>0)S.gs=Math.max(S.gs|0,d.gs|0);
  if(d.o&&typeof d.o=='object'&&confirm('Berkas ini memuat pengaturan. Terapkan pengaturan dari berkas? (OK = ya, Batal = pertahankan pengaturan sekarang)')){
   S.o=Object.assign(S.o,d.o);if(typeof SENS!='undefined')Object.assign(S.o,SENS);if(Array.isArray(d.f))S.f=d.f.slice();if(Array.isArray(d.gf))S.gf=d.gf.slice();out.push('pengaturan')}
  out.push('progres')}
 if(Array.isArray(d.lib)||Array.isArray(d.sl)){const[a,b]=gmMergeLib(d);gmB.n++;if(typeof libDocs!='undefined'){libDocs.clear();libSD.clear();libAna.clear();libAnaG.clear()}GMEXC.clear();out.push('pustaka (+'+a+' teks, +'+b+' kalimat)')}
 return out}
function gmImpFiles(files){const fs=[...files];if(!fs.length)return;let done=[],bad=0;
 VRS.backup(S,'pre');Promise.all(fs.map(f=>f.text().then(t=>{try{return JSON.parse(t)}catch(_){bad++;return null}}))).then(arr=>{
  try{arr.filter(Boolean).forEach(d=>gmImpData(d).forEach(x=>done.push(x)))}catch(e){bad++}
  save();render();toast(done.length?'Dipulihkan: '+done.join(' · ')+(bad?' · '+bad+' file tidak valid':''):'File tidak valid.')})}

/* ---------- 8. Info versi ---------- */
const GM_NEWS=["Versi 8.12.13: 140 clue pembeda baru pada kartu grammar Jepang yang mirip, dan sorotan terjemahan Belanda/Mandarin dirapikan.","Versi 8.11.7: Pustaka kini berfolder (bahasa → level, hanya yang berisi) dan bahasa/level terisi otomatis saat prompt ditempel; kode prompt dipisah per tugas di js/prompt/.","Versi 8.11.5: semua kata di teks Pustaka bisa diketuk (kata fungsi punya arti, kata tak dikenal dilabeli jujur); tombol Romaji/Pinyin untuk membuka sensor romanisasi di mode baca; laporan menyusut/mengembang teks hasil konversi.","Adaptasi Level 8.11.4: taksonomi grammar kini membantu konversi level. Padanan pola dicari juga lewat fungsi yang sama (mis. konsesif, sebab) di semua bahasa, pasangan «kontras» dibuang, dan pola anjuran per level diambil dari kartu inti. Padanan lewat fungsi diberi label.","Taksonomi grammar 8.11.3: 565 kartu yang belum punya «tetangga» (kartu mirip) kini terisi, terutama Inggris dan Jepang, sehingga tiap kartu punya kartu pembanding.","Adaptasi Level 8.11.2: kalimat teks yang ditempel kini dicocokkan ke SEMUA kartu grammar database lewat sidik jari contoh kartu (Jepang paling akurat; bahasa lain hanya sebagai perkiraan). Kartu yang yakin dan di atas level ikut ditandai.","Adaptasi Level 8.11.1: deteksi tata bahasa kini juga otomatis untuk Inggris dan Belanda (frasa dari kartu database, mis. because of, as long as, naar aanleiding van) dan Jerman mengenali wegen/trotz/statt.","Adaptasi Level 8.11.0: deteksi tata bahasa jauh lebih luas. Pola Jepang dan Mandarin kini dibangun otomatis dari kartu database (±600 pola tambahan, disaring presisi), padanan arti Indonesia mengenali sinonim (karena/sebab, meskipun/walaupun), dan hasil adaptasi menampilkan pola di atas level sebelum → sesudah.","Adaptasi Level 8.10.4: perbaikan dari uji ujung-ke-ujung: although/even though (B1) tidak lagi ditandai sebagai pola B2, dan padanan grammar tidak lagi menyarankan pola yang sama dengan yang ditandai.","Adaptasi Level 8.10.3: pola tata bahasa Esperanto dan level C1 ditambah; di mode naik, satu pola tepat 1 level di atas target dalam kalimat panjang tidak lagi ditandai bermasalah.","Adaptasi Level 8.10.2: daftar pola tata bahasa yang dikenali bertambah (47 → 76 pola; Jerman, Belanda, Inggris, Jepang, Mandarin), sehingga padanan grammar muncul lebih sering.","Adaptasi Level 8.10.1: panel hasil pindai mode naik kini menampilkan padanan tata bahasa (pola dasar → pola setingkat pita, arti Indonesia sama).","Adaptasi Level 8.10.0: tata bahasa ikut menyesuaikan (naik maupun turun). Pola di atas level dicarikan padanan lewat ARTI Indonesia kartu grammar (level ≤ target), pola dasar dicarikan padanan di pita level; prompt meminta AI memahami arti Indonesia kalimat dulu. Padanan kata kini membawa clue konteks.","Adaptasi Level 8.9.4: prompt 🛠 Perbaiki untuk kalimat «terlalu mudah» kini menyertakan contoh kata setingkat pita level target, supaya AI punya bahan untuk menaikkan kalimat.","Adaptasi Level 8.9.3: saat menaikkan level, SATU kata tepat satu level di atas target dalam kalimat panjang tidak lagi ditandai «di atas level» (kalimat B2 yang baik sering memuat satu kata C1); dua kata atau lebih, atau pola tata bahasa di atas level, tetap ditandai. Mode turun tidak berubah.","Adaptasi Level 8.9.2: hasil uji ujung-ke-ujung naik/turun di 6 bahasa. «bin/bist/seid» Jerman tidak lagi dihitung «belum ada»; partisip kuat (geblieben) dan infinitif ber-zu dikenali; nama negara/kota umum Jepang dan Mandarin dikecualikan; peringatan palsu «tidak terlihat di teks» untuk verba kuat dihapus.","Adaptasi Level 8.9.1: perbaikan mode NAIK. Mengganti level/bahasa di putaran 2 kini ikut mengubah arah prompt; batas panjang kalimat dilonggarkan saat menaikkan; kalimat pendek (Ich heiße Anna., kalimat hiragana) kini ditandai «terlalu mudah»; kata tak ada di database yang mungkin melewati level ditandai untuk dicek manual; meter hasil naik memakai «kata setingkat pita».","Adaptasi Level 8.9.0: arah OTOMATIS. Teks yang lebih mudah dari level pilihanmu (mis. perkenalan A1 dengan level B2) kini bisa DINAIKKAN, bukan hanya diturunkan; tanpa pengaturan tambahan. Prompt meminta kata dan pola tata bahasa level target tanpa melewati batas atas, hasilnya menandai kalimat yang masih terlalu mudah, 🛠 Perbaiki menaikkan kalimat itu, dan «↻ Naikkan lagi» untuk putaran berikut.","Adaptasi Level 8.8.9: perbaikan dari hasil uji — label baris dari AI seperti «Translation:», «Meaning:», «Artinya:», «Pinyin:», «Words:» kini disamakan (sebelumnya labelnya ikut tersimpan sebagai isi arti); nama orang/tempat umum (Anna, Berlin, München, Deutschland, dsb.) tidak lagi dihitung «belum ada»; karakter Mandarin tunggal serpihan kata majemuk tidak lagi muncul sebagai kata baru.","Adaptasi Level 8.8.8 (tahap G): diuji menyeluruh di peramban untuk 6 bahasa (pindai, prompt, tempel jawaban berpagar, simpan, putaran 2, Kembalikan, perbaikan 🛠, teks panjang per bagian, masukan aneh, layar 320 px). Perbaikan: jawaban AI yang hanya berisi daftar kosakata kini diberi pesan jelas; baris «Pratinjau sebelum → sesudah» tidak lagi terpotong aneh.","Adaptasi Level 8.8.7 (tahap F): prompt kini menyertakan contoh mini bentuk keluaran (1–2 kalimat + satu baris kosakata) untuk keenam bahasa, dan pembaca jawaban AI lebih tahan — pagar kode ```, ocehan di luar pagar, CRLF, teks tebal, judul «KOSAKATA BARU» tanpa ===, pipa lebar penuh, pemisah tab, baris kosakata tanpa kolom bacaan, level «(A1)», dan «Cek» dalam kurung atau rentang.","Adaptasi Level 8.8.6 (tahap E): pratinjau «sebelum → sesudah» kalimat, tombol «Kembalikan perbaikan terakhir» dan «Kembali ke hasil putaran sebelumnya», pilihan prompt ringkas (< 3500 karakter), pilihan register dan genre, serta saran level bila teks hanya < 40% setara level terpilih.","Adaptasi Level 8.8.5 (tahap D): pindai tata bahasa lebih tepat — lebih sedikit salah tanda (gegen/gehen, adjektiva seperti «is tired», «would like», のです, geen, 把 sebagai pengukur), pola baru untuk Belanda, Esperanto, dan Mandarin, dan kalimat berpola di atas level kini ikut daftar «kalimat bermasalah» serta prompt perbaikan.","Adaptasi Level 8.8.4 (tahap C): kosakata baru dari AI divalidasi — bentuk lain dari kata yang sudah ada ditandai «mungkin sudah ada» (tidak dipilih otomatis), usul level untuk kata tanpa level, peringatan (level di atas target, nomina tanpa artikel, bukan infinitif, tak terlihat di teks, arti terlalu panjang), dan pilihan jumlah kosakata baru maks. 10/20/30.","Adaptasi Level 8.8.3 (tahap B): klaim «Cek» AI dibandingkan dengan pindai aplikasi; selisih > 15 poin ditandai «AI terlalu optimis/pesimis» (info), tersimpan di riwayat, dan bila AI optimis 2 putaran berturut prompt berikutnya diberi peringatan.","Adaptasi Level 8.8.2 (tahap A): korpus uji 6 bahasa + laporan mutu pindai. Perbaikan: bentuk kata kerja Jerman/Belanda dengan stem berakhir -n (wohne, woont, kenne) kini dikenali; zum/zur/im/mein dan heb/ben tidak lagi dihitung «belum ada».","Verba terpisah (trennbar / scheidbaar / phrasal) 8.8.1: kartu kosakata baru tanpa data tambahan kini dikenali terpisah di teks Pustaka (räumt … ab, gooi … weg); awalan terpanjang dipakai (zurück, vorbei, heraus); Adaptasi Level meminta AI menulis verba terpisah sebagai infinitif bersambung dan menormalkan «steht auf» → aufstehen.","Adaptasi Level 8.8.0 (tahap 0): tanpa target persen. Pilihan «Target kosakata» dihapus; tujuan: semua kata dan pola di level terpilih. Persen hanya informasi, tombol «Naikkan lagi» menjadi «Sederhanakan lagi».","Adaptasi Level 8.7.8: pindai pola tata bahasa di atas level target (perkiraan heuristik untuk Jerman, Inggris, Jepang), tampil di kartu pindai dan hasil, serta dikirim ke prompt AI.","Adaptasi Level 8.7.7 (tahap 4–5): teks panjang (> ~1500 karakter / 25 kalimat) bisa dipotong otomatis per paragraf — prompt «Bagian k dari N», hasil tiap bagian ditempel berurutan lalu digabung. Draf (teks, level, target, putaran, bagian) tersimpan otomatis dan dipulihkan saat dibuka lagi. Pesan kesalahan parser kini spesifik.","Adaptasi Level 8.7.6 (tahap 3): persentase lebih akurat — kata ganti (mis. «Sie») dan nama diri dikecualikan, ditampilkan dua angka (per token untuk target, per kata unik), dan kata «mungkin bentuk dari…» punya tombol «Anggap dikenal» (hanya untuk sesi ini).","Adaptasi Level 8.7.5 (tahap 2): setelah «Periksa hasil», kalimat yang masih berisi kata di atas level ditampilkan (terburuk dulu) beserta kata bermasalahnya. Tombol «🛠 Perbaiki kalimat bermasalah saja» membuat prompt kecil; jawaban pengganti digabung tanpa menyentuh kalimat lain. Ada riwayat putaran (x% → y%).","Adaptasi Level 8.7.4 (tahap 1): prompt AI lebih ketat — memuat ±45 contoh kata level target sebagai patokan, padanan level rendah untuk kata di atas level, batas panjang kalimat per level, larangan mengubah nama/angka/istilah kunci, dan baris «Cek: n% perkiraan» (hanya info, diabaikan parser).","Studio Teks 8.7.3: tab Baca dan Dengar digabung jadi satu «📖 Baca & Dengar». Kontrol Dengar (kalimat/paragraf sebelumnya-berikutnya, kecepatan, ulang, jeda, A–B, 😴, 🐢→1×, 🙈 Dengar murni) pindah ke dok pemutar di bawah teks Baca, sehingga kosakata bergaris bawah dan popup-nya tetap bisa diketuk saat audio diputar. Tombol ▶ Putar di Pustaka membuka Baca dan langsung memutar.","8.7.2: rancangan penggabungan Dengar dan Baca di Studio Teks (belum ada perubahan tampilan). Menunggu persetujuan sebelum kode diubah.","Adaptasi Level 8.7.1: 🔍 Periksa teks kini lebih teliti. Bentuk jamak/kala dicocokkan dulu dengan bentuk di database; kata yang tetap tak cocok masuk «belum ada» (dengan petunjuk «mungkin bentuk dari …» bila akhirannya mirip kata kamus). Kartu hasil menampilkan rincian: bentuk lain sudah dikenali · di atas level · belum ada.","Adaptasi Level jadi fitur sendiri (8.7.0): tombol 🎯 di Pustaka. Tempel teks → pilih level target → aplikasi memindai % kosakata setara level itu → prompt AI menaikkannya ke ≥ 80–95% sekaligus meminta daftar KOSAKATA BARU (bacaan + arti + level). Satu jawaban AI = teks adaptasi + kartu flashcard baru; lalu pilih Cukup atau Naikkan lagi. 🧬 Kosakata kini hanya Seleksi · Tambah/Impor · Daftar.","Clue kosakata Belanda A1–A2 sisiran tambahan (8.6.39): +33 clue 💡 — werken, soms, de les, iemand/iets, de kom, de oma, de huur, het blad, het café, de ervaring, de afspraak, het excuus, ruiken, de room/slagroom, het veld/bos/de heuvel, opvoeden, bereiden, het deksel, dll.","Clue kosakata Belanda penyisiran akhir A2 (8.6.38): +30 clue 💡 — de juf/meester, de som/het getal, de ijskast, de bromfiets/scooter, het spijt me, stinken, zoenen, de reisgids/gids, tot en met, de wasserette, het gebakken/gekookte ei, dll.","Clue kosakata Belanda sisiran A2 lanjutan (8.6.37): +65 clue 💡 — de luchthaven/het vliegveld, de beek/sloot/kanaal, de wasbak/gootsteen, kwart/kwartier/halfuur, beide, vorig/laatste, de schoondochter/schoonzus/stiefvader, solliciteren/de sollicitatie, de docent/leraar, het bestek, dll.","Clue kosakata Belanda sisiran A1–A2 (8.6.36): +180 clue 💡 untuk kata tunggal rawan tertukar — kunnen/mogen/willen/zullen, weten/kennen/herkennen, zitten/liggen, naar/voor/over/om/tussen, geven/krijgen, het gebak/de taart/het koekje, verwarmen/opwarmen, stemmen/uitzoeken, het gezin/de familie, dll.","Clue kosakata Belanda A2 lanjutan (8.6.35): +87 clue 💡 — onlangs/recent, volgend/volgende, verkouden/de verkoudheid, de deken/het dekbed/de matras, het begin/het eind, de handdoek/het badlaken, het schaap/de geit, hopen/verwachten, dansen/de dans, dll.","Clue kosakata Belanda A1 bagian 3 + A2 (8.6.34): +287 clue 💡, mis. de woning/het huis/thuis, douchen/baden, reizen/de reis, spelen/voetballen, tot ziens/tot straks, aankomen/vertrekken, serta A2: examen/toets/tentamen, tillen/lichten, aansteken/aanzetten, raar/vreemd/bizar, afzeggen/opzeggen, de ketting/halsband.","Clue kosakata Belanda tahap A1 (8.6.33): +154 clue 💡 untuk kata berarti sama/mirip, mis. jij/je/jou, hij/zij, ik/mij, deze/dit, dat/die/het, kijken/zien/bekijken, horen, tenang (stil/kalm/rustig), de leraar/lerares, dank je/u wel, alsjeblieft/alstublieft, aan/bij, uit/van, pas/nieuw.","Pemeriksaan ulang clue Jerman B1 (8.6.32): semua kandidat pencari B1 kini berclue; beberapa clue dirapikan (verlassen/pulang, überfahren, Schein, Viertel, Ausgabe, Griechenland) dan +1 clue (Speise-).","Clue kosakata Jerman B1 penyisiran akhir (8.6.31): +84 clue 💡 — Bancomat, Kloß/Knödel, Pflaume/Zwetschge, Steckdose/Stecker, Fähre/Boot, Quittung, Klassenarbeit/Schularbeit, herein/hinein, duzen/siezen, Möbel, Garantie, dll.","Clue kosakata Jerman B1 dituntaskan (8.6.30): +170 clue 💡 untuk kata berglosa banyak dan sisa B1 — Verbindung/Verhältnis, Verhalten/sich verhalten, Verbrecher/Verdacht/verdächtig, Vergangenheit, Vergnügen/vergnügt, verhindern/verhaften/verlassen, Fluss/Hafen/Kanal, Technik/Technologie, dll.","Clue kosakata Jerman B1 lanjutan (8.6.29): +417 clue 💡 — pasangan sekolah/lembaga (Realschule/Gymnasium/Gesamtschule/Berufsschule), kartu & uang, Jerman–Austria–Swiss, awalan (un-/miss-/rück-/unter-), kata kerja rawan tertukar (unterrichten/lehren, begrüßen/grüßen, kündigen, überholen/überfahren), dan kata benda umum B1.","Clue kosakata Jerman tahap B1 (8.6.28): +175 clue 💡 untuk pasangan rawan tertukar, mis. Patient/Patientin, Schriftsteller/Autor, Folge/Konsequenz, Flur/Gang, Karotte/Möhre/Rüebli, Rahm/Sahne/Obers, Backofen/Backrohr, Verdacht/Vorwurf, verhindern/vermeiden, still/schweigen, Hälfte/halb, serta varian Jerman–Austria–Swiss.","Clue kosakata Jerman sisiran kelima (8.6.27): +14 clue 💡 untuk kata kunci tata bahasa yang menyertai A1–A2 — wer/was, leben, sondern, ob, obwohl, damit, sich anziehen, setzen, jederzeit/jedes Mal, funktionieren, Alltag.","Clue kosakata Jerman A1–A2 sisiran keempat (8.6.26), kini lewat pencarian kata berakar sama: +20 clue 💡 (packen/einpacken/auspacken, Messer/Messe, Rezeption/Rezept, Fernseher/fernsehen, Dusche/duschen, Sprechstunde, sich informieren, wiederholen, dll.).","Clue kosakata Jerman A1–A2 sisiran ketiga (8.6.25): +27 clue 💡 (mis. wir «kami/kita», dann/denn, heißen/nennen, außer, Universität/Hochschule, Kaufhaus, Umzug, geschieden, Auszubildende). Kata yang tersisa tanpa clue di A1–A2 adalah kata tunggal yang jelas.","Clue kosakata Jerman A1–A2 disisir ulang (8.6.24): +105 clue 💡 untuk kata yang terlewat, mis. helfen/schmecken/fehlen (Dativ), mieten/vermieten, dass/das, plötzlich/endlich, beenden/enden, zeichnen/malen, Ausweis/Pass, Kasse/Schalter, geöffnet/auf sein, niemand/nichts.","Clue kosakata Jerman tahap A2 (8.6.23): +156 clue 💡 untuk pasangan rawan tertukar, mis. Menge/Anzahl/Betrag/Summe, Erfahrung/Erlebnis, Notiz/Mitschrift/Zettel, Ausbildung/Schulung, Verspätung/Verzögerung, pasangan gender (Sänger/Sängerin), nama negara/bahasa/orang (Österreich, die Schweiz, Deutsch).","Clue kosakata Jerman (8.6.22, tahap A1): kata Jerman yang artinya mirip/rawan tertukar kini diberi clue 💡 pembeda, mis. wissen/kennen/können, hungrig/der Hunger, wo/woher/wohin, seit, nie, hören, werden, liegen, fahren, mit/mitmachen/mitkommen, Schüler/Student, Datum/Nummer. Dibuat dari tools/vclue_build.js + tools/vclue_de.json.","Clue kosakata untuk kata yang artinya sama (8.6.0): kata Jepang N5–N3 yang punya padanan Indonesia identik (mis. 食べる/召し上がる, 先生/教師, 重要/大切, 船/舟, 一緒に/共に) kini diberi clue 💡 pembeda (sopan vs biasa, lisan vs tulisan, tempat/ pelaku, ejaan kanji vs kana). Tampil di belakang kartu dan di «Konteks» sisi depan; clue yang sudah ada tidak ditimpa. Dibuat dari tools/vclue_build.js + tools/vclue_ja.json.","Clue pembeda kartu mirip diperbanyak (8.5.1): kini ada di tempat yang memang rawan tertukar — keluarga partikel (は/が/も/でも, に/で/を/へ, と/や), に対して/について/によって/として, ように, ために, くらい/ほど, ている, 代わりに, dan lainnya; satu kartu bisa punya lebih dari 3 clue 💡.","Kartu mirip lebih tepat (8.5.0): di belakang kartu grammar Jepang, «Bedakan dari kartu mirip» hanya memuat kartu yang SEDANG dipelajari (sisanya terlipat di «Kartu mirip lainnya»). Pencarian diperluas: 604 kartu Jepang kini punya kembaran (sebelumnya 495), termasuk kartu satu bentuk beda makna dan keluarga partikel; 49 pasangan punya clue 💡 pembeda singkat.","Kelola kosakata buatan sendiri (8.4.1): tab 📚 Daftar di layar 🧬 (cari, filter bahasa/level, edit arti/bacaan/contoh/level, hapus + Urungkan); kosakata buatan ikut cadangan, ekspor/impor, dan sinkron antar-tab. Prompt 1 kini meminta baris «Kata: asing=indonesia» agar sorotan terjemahan akurat. Setelah teks tersimpan muncul banner jumlah kata baru → Seleksi, ada tombol 🧬 di Studio Teks, dan prompt 2 dibagi per 80 kata.","Teks terpadu (8.0.0): Reading dan Listening digabung jadi satu bagian «Teks» di Pustaka (📖🎧): baca dan putar dari teks yang sama, dengan penanda dibaca, didengar, dan tuntas. Kosakata di teks digaris-bawahi sesuai level kartunya (hijau mudah → ungu sulit); ketuk kata untuk popup kamus (arti, contoh, status, buka kartu, teks lain). Kata kerja terpisah (trennbare Verben, scheidbare werkwoorden, phrasal verb) dikenali walau terpisah jauh: stehe … auf, ik sta … op, turned it off. Tab Reading dan Listening di Kelas AI juga menjadi satu tab Teks; data lama tetap muncul di Teks.","Kelas AI Pustaka: pembacaan tag lebih tahan gagal. Kata kartu yang ditulis AI beserta bacaan/lafal (mis. 一昨日 (Ototoi)) kini tetap terverifikasi di kartu multi-entri (sebelumnya gagal sehingga kartu terus diminta ulang); format nomor «1.», «1)», «Kalimat 1:», pemisah koma, tanda hubung/panah lain, dan artikel di depan kata juga terbaca. Daftar pembentuk (prioritas, mahir, baru) dikali 2 dan prompt memerintahkan AI membangun kalimat dari daftar (sebagian/seluruh) dengan kalimat natural sebagai prioritas utama. Kartu yang sudah dicoba AI 2× tetapi tetap tak terverifikasi diurutkan belakang. Kalimat lama di Pustaka dan pemanggilannya ke flashcard tidak berubah.","Kosakata duplikat antar level dirapikan di semua bahasa: kata asing yang sama di level berbeda kini hanya ada di level TERENDAH (752 entri dihapus: Jepang 490, Jerman 233, Mandarin 29). Progres kartu yang dihapus tidak hilang: bila interval kartu level tinggi lebih jauh, progresnya dipindah ke kartu level rendah (status, jadwal Tebak Gender, dan hari pertama dinilai ikut). Daftar lengkap: tools/dedup_lv_laporan.csv.","Statistik dibagi 4 tab (Ringkasan, Kosakata, Grammar, Analisis) dengan grafik baru: donut status kartu, jatuh tempo 7 hari, grafik grammar (ringkasan, per bahasa, peta level, kematangan, interval), dan jenis kata. Pustaka: bilah jenis menempel, pencarian judul/isi selalu terlihat, filter satu baris geser, bilah progres.","Pengaturan lebih ringkas: kartu Cadangan data + Penyimpanan digabung, dan nomor versi tampil hanya satu. Status Selesai di Daftar kini berarti interval ulasan ≥ 90 hari (diperbarui saat kartu diulas). Kartu: tombol Hapus kalimat / Hapus tag untuk soal rumpang dari Pustaka. Perbaikan grafik Aktivitas belajar dan pengetikan di pencarian Pustaka.","Perbaikan soal & contoh dari Pustaka: kalimat kini cocok dengan ENTRI kartu (mis. kartu 吊るす tidak lagi memanggil kalimat 掛ける, 听见 tidak memanggil 听); kartu grammar preposisi Jerman memeriksa Akkusativ/Dativ dari artikelnya.","Trennbare Verben Jerman: 30 verba untrennbar baru (kini 79) dan soal Pilih prefiks kini mencampur verba trennbar + untrennbar (prefiks terlepas di akhir klausa vs menempel pada verba). Pengecoh disaring agar tak pernah jadi jawaban benar kedua (mis. tidak ada \"um-\", \"er-\"+stellen).","Trennbare Verben Jerman bertambah 30 verba trennbar baru (abbiegen, aufessen, auffallen, einfallen, kennenlernen, weiterempfehlen, zusammenfassen, dst.): kini 150 verba trennbar + 49 untrennbar, total 946 kalimat contoh.","Trennbare Verben Jerman kini punya 5 kalimat contoh per verba trennbar dan 4 per verba untrennbar (total 796 kalimat): subjek, pertanyaan, dan perintah yang bervariasi.","Phrasal Verbs Inggris kini punya 5 kalimat contoh per phrasal verb (total 890 kalimat): bentuk lampau, pertanyaan, perintah, kalimat negatif, dan subjek yang bervariasi.","Game baru Trennbare Verben Jerman: 120 verba trennbar + 49 untrennbar, tiap verba punya 2–3 kalimat contoh. Soal: pilih prefiks, bentuk Perfekt, zu-Infinitiv, trennbar vs untrennbar.","Phrasal Verbs Inggris kini punya 3 kalimat contoh per phrasal verb (dipilih acak tiap soal, total 534 kalimat).","Game baru Phrasal Verbs Inggris (grup Inggris di hub Games): 178 phrasal verb dengan kalimat contoh + terjemahan Indonesia, dua jenis soal (pilih partikel, pilih arti), jadwal ulasan sendiri.","Game Tebak Gender dipecah jadi dua: Tebak Gender Jerman (der/die/das) dan Tebak Gender Belanda (de/het), masing-masing dengan hitungan harian sendiri.","Hub Games: urutan default per bahasa (Mandarin, Inggris, Jerman, Belanda) dan tombol “Atur urutan” (▲▼) yang tersimpan.","Kelas AI Pustaka menampilkan jumlah kosakata di level terpilih beserta yang sudah punya contoh terverifikasi.","Tempel banyak kalimat: ada kotak “Prompt yang dipakai” + laporan kartu/grammar yang belum masuk beserta alasannya.","Saat menempel output Kelas AI, tag yang gagal masuk kini ditampilkan sebagai daftar (nomor kalimat, kartu, potongan teks, dan alasannya), bukan hanya jumlahnya.","Kosakata di kalimat Pustaka kini dibedakan: ✓ terverifikasi (bertag AI) diprioritaskan; terdeteksi otomatis tetap dihitung dan dipakai. Hitungan tampil sebagai dua angka. Kartu baru yang terverifikasi muncul lebih dulu, dan kalimat terverifikasi lebih sering jadi soal rumpang.","Perbaikan Kelas AI: kartu yang baru muncul di flashcard (termasuk entri ke-2 dan yang belum diungkap) kini selalu masuk daftar kandidat.","Contoh kalimat Pustaka di flashcard kini punya tombol 🗑 per kalimat (dengan konfirmasi). Kalimat dihapus dari Pustaka dan tidak muncul lagi, termasuk sebagai soal rumpang.","Kartu kosakata kini punya soal kalimat rumpang dari Pustaka. Jerman/Belanda: bagian kosong dimulai dari artikel (der/die/das, de/het) lalu kata bendanya. Tanpa kalimat cocok, kartu tampil seperti biasa. Bisa dimatikan di Pengaturan flashcard.","Game Artikel & Akhiran Jerman/Belanda kini punya jauh lebih banyak kalimat soal (Jerman ≥33 per kasus, Belanda 53 bingkai), tidak berulang berturut-turut, dan penjelasan hasil menyebut alasan kasusnya (mis. mit + Dativ).","Uji headless semua game di hub Games (Tebak Gender, Penggolong, Artikel & Akhiran DE/NL) lolos tanpa error; tidak ada perubahan fitur.","Game Penggolong Mandarin: tiap jawaban kini punya tingkat (baku, lisan lazim, diperdebatkan). Pengaturan baru \"Penerimaan jawaban\" (Baku saja / Baku + lisan lazim / Semua); jawaban di luar tingkat tidak dihitung salah, hanya diberi label. Tombol 🚩 untuk menolak atau menambah jawaban pribadi.","Game Artikel & Akhiran Jerman: soal Genitiv kini memakai daftar kata terkurasi (n-Deklination seperti Junge→Jungen, Name→Namens; -es/-s yang pasti). Kata yang bentuknya tidak pasti dilewati, tidak ditebak.","Games Jerman & Belanda: soal bentuk jamak baru (artikel jamak, akhiran adjektiva jamak, bentuk jamak kata benda, Dativ jamak +n) dari daftar jamak terkurasi (460 kata Jerman, 444 Belanda); aktifkan lewat Pengaturan game → Jenis soal.","Penyimpanan lebih aman: dua tab Vortaro yang terbuka bersamaan kini saling menggabungkan progres (tidak lagi saling menimpa), ada cadangan harian otomatis (kemarin & dua hari lalu) plus cadangan sebelum Hapus/Impor, dan tombol Pulihkan dari cadangan di Atur → Penyimpanan. Ekspor progres kini ikut membawa pengaturan, filter, dan batas harian; impor berkas lama tetap aman.","Kosakata kini punya penjelasan konteks singkat (dari kolom baru di database): tampil di kartu saat jawaban dibuka dan di Daftar kosakata. Di sisi depan kartu, petunjuknya muncul (kata bahasa target disamarkan) bila beberapa kartu berarti sama atau satu kartu punya beberapa kata. Atur di Pengaturan flashcard → Petunjuk konteks.","Soal rumpang kartu grammar kini bisa diambil dari Pustaka: tiap kali kartu muncul, kalimat dipilih acak dari kalimat Pustakamu yang bertag grammar kartu itu (bagian kuncinya dikosongkan, arti Indonesia jadi petunjuk). Kalimat lama tanpa tag ikut dipakai bila pencocok otomatis yakin. Atur → Pengaturan flashcard → Sumber soal rumpang grammar.","Prompt Kelas AI isi Pustaka kini meminta kalimat yang pas untuk soal rumpang: potongan kunci per grammar, jawaban tunggal, minimal 3 kalimat per grammar prioritas.","Perbaikan: tombol Salin di Kelas AI berfungsi lagi; tab Reading/Listening/Dialog/Kalimat di Kelas AI dari flashcard kini memakai prompt yang sama dengan Kelas AI di Pustaka.","Kartu grammar Belanda (A1–C2, 380 kartu) kini memakai soal rumpang seperti Mandarin, Inggris, Jepang dan Jerman. Preposisi, kata kerja + preposisi (hanya preposisinya yang dikosongkan), konjungsi, partikel, kala, pasif dan posisi kata kerja: fungsi + kalimat contoh dengan kata kunci dikosongkan + arti. Kata kerja kuat, konjugasi, pronomen, komparatif, jamak dan daftar kata: soal sel tabel (mis. Imperfectum ik / hij ___).","Terjemahan Indonesia ditambahkan untuk 105 kalimat contoh Belanda yang dipakai sebagai soal.","Kartu grammar Jerman (A1–C1, 386 kartu) kini memakai soal rumpang seperti Mandarin, Inggris dan Jepang. Preposisi: fungsi + kalimat contoh dengan preposisinya dikosongkan + arti. Tabel konjugasi/deklinasi: soal sel tabel (mis. du ___).","Sisi jawaban: judul kecil → rumus/tabel (jawaban ditandai) → fungsi lengkap → kalimat contoh dengan kata kunci ditandai + tombol 🔊 + arti. Kontraksi (im = in dem) dikenali.","Atur → Pengaturan flashcard → Sisi depan kartu grammar: berlaku untuk Mandarin, Inggris, Jepang, Jerman dan Belanda."];
function gmWhen(){const m=GM_AT.match(/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/);if(!m)return GM_AT;const hr=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'],bl=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'],dt=new Date(Date.UTC(+m[1],+m[2]-1,+m[3]));
 return hr[dt.getUTCDay()]+', '+(+m[3])+' '+bl[+m[2]-1]+' '+m[1]+' · pukul '+m[4]+'.'+m[5]+' WIB'}
function verCard(){return`<div class=card><div class=hd><span><b>Vortaro v${GM_VER}</b></span><span class=bdg>terbaru</span></div><small>Diperbarui ${gmWhen()}</small><ul style="margin:8px 0 0;padding-left:18px;font-size:.85rem;line-height:1.5">${GM_NEWS.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`}
/* v7.110: kartu «Cadangan & penyimpanan» digabung → dataCard() di app.js */
