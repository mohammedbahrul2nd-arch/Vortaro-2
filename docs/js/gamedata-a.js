/* Data game (1–6) — gabungan 6 berkas (v7.118). Isi asli tiap berkas dipertahankan apa adanya. */
/* ===== gamedata.js ===== */
/* ===== Data gim Tebak Penggolong Mandarin (量词) — v7.20.0 =====
   ZCL: penggolong → [pinyin, arti/pakai]. ZCN: kata benda → "hanzi|pinyin|arti Indonesia|penggolong benar dipisah /|kategori|catatan(opsional)"
   Kategori: p orang · a hewan · o benda · d minuman · f makanan · e hal/abstrak · l tempat/bangunan
   Catatan: jawaban benar = bentuk baku + bentuk lisan yang sangat umum. */
/* bingkai kalimat: [awalan hanzi, awalan pinyin, akhiran hanzi, akhiran pinyin, terjemahan dgn {n}, kategori yang cocok ('*' = semua)] */
/* soal penggolong verbal (tindakan): [hanzi dengan ___, pinyin dengan ___, terjemahan, [benar], catatan] */
ZCL['声']=['shēng','suara/bunyi (sekali)'];
/* ===== Data jamak terkurasi (v7.21.0, A1) =====
   Hanya kata di sini yang dipakai pada soal jamak. Format ringkas per pola; bentuk jamak diturunkan/diperiksa oleh skrip uji.
   DE pola: n(+n) en(+en) e(+e) ue(umlaut+e) er(+er) uer(umlaut+er) u0(umlaut saja) 0(sama) s(+s) se(+se) x("kata=jamak")
   NL pola: en(+en polos) sp(ejaan berubah "kata=jamak") s(+s) a(+'s) x(tak beraturan "kata=jamak") */
/* A2: Genitiv tunggal Jerman, daftar terkurasi. n = n-Deklination/khusus (bentuk eksplisit), es = suku tunggal & lazim -es, s = lazim -s,
   inv = tak berubah. Kata di luar daftar & aturan akhiran aman (lihat deGen di games2.js) dilewati, tidak ditebak. */
/* Tingkat keyakinan jawaban penggolong. Kunci "kata:penggolong". l = lisan lazim (umum dipakai, kurang baku), d = diperdebatkan.
   Yang tidak tercantum = baku. Verbal: "#indeks:penggolong". */
/* ===== Bingkai kalimat soal Artikel & Akhiran (v7.24). Format 'teks|tag'. {P} = frasa benda; jangan di awal kalimat (huruf kapital). =====
   Jerman: Akk/Dat/Gen tidak bergantung jumlah (dipakai tunggal & jamak); Nom dipisah (kesepakatan kata kerja). */
/* Belanda: o = objek langsung (aman dengan geen), p = frasa preposisi (tidak dipakai dengan geen), s/z = subjek tunggal/jamak (kesepakatan kata kerja) */
/* ===== gamedata2.js ===== */
/* ===== Data & pembuat soal game v7.34: Phrasal Verbs Inggris (phv) =====
   Format PHV: 'verba|partikel|arti Indonesia|kalimat contoh, partikel dalam {…}|terjemahan kalimat'
   Mode: pt = pilih partikel (kalimat rumpang) · ar = pilih arti. Kunci SRS: ph|<mode>|<verba partikel> */
const PHM={pt:'Pilih partikel',ar:'Pilih arti'};
let phA=null;
function phAll(){if(phA)return phA;const ex={};PHX.forEach(l=>{const a=l.split('|'),r=[];for(let i=1;i+1<a.length;i+=2)r.push({s:a[i],tr:a[i+1]});ex[a[0]]=r});
 phA=PHV.map(s=>{const a=s.split('|'),sent=a[3],pt=(sent.match(/\{([^}]+)\}/)||[,a[1]])[1];const id=a[0]+(a[5]?'#'+a[5]:'');return{v:a[0],id,p:a[1],ar:a[2],s:sent,tr:a[4],pt,ss:[{s:sent,tr:a[4]}].concat(ex[id]||[])}});return phA}
const phFull=t=>t.s.replace(/[{}]/g,''),phBlank=t=>t.s.split(/\{[^}]+\}/);
const phVerb=x=>x.v.slice(0,x.v.length-x.p.length).trim();
/* opsi partikel: jawaban benar + pengecoh yang bukan kombinasi verba+partikel di data (agar tidak ambigu) */
function phPtOpts(x){const all=phAll(),pool=[...new Set(all.map(z=>z.p))],multi=x.p.includes(' '),bad=new Set(all.filter(z=>phVerb(z)==phVerb(x)).map(z=>z.p));
 const ok=p=>p!=x.p&&!bad.has(p);let c=gxShuf(pool.filter(p=>ok(p)&&p.includes(' ')==multi));
 if(multi)c=c.concat(gxShuf(pool.filter(p=>ok(p)&&!p.includes(' '))));
 const out=[];for(const p of c)if(!out.includes(p)&&out.length<5)out.push(p);return gxShuf([x.p].concat(out))}
/* opsi arti: pengecoh dari verba/partikel sama (maks. 2) + acak, tanpa kata awal yang sama dengan jawaban benar */
function phArOpts(x){const all=phAll(),w=s=>s.split(/[ ;]/)[0].toLowerCase(),seen=new Set([x.ar]),fw=new Set([w(x.ar)]),out=[];
 const near=gxShuf(all.filter(z=>z!=x&&(phVerb(z)==phVerb(x)||z.p==x.p))).slice(0,2),rest=gxShuf(all.filter(z=>z!=x));
 for(const z of near.concat(rest)){if(out.length>=3)break;if(seen.has(z.ar)||fw.has(w(z.ar)))continue;seen.add(z.ar);fw.add(w(z.ar));out.push(z.ar)}
 return gxShuf([x.ar].concat(out))}
function phCells(){const o=GXO('phv'),c=[];for(const m of o.modes)for(const x of phAll())c.push({k:'ph|'+m+'|'+x.id,m,x});return c}
function phMake(cell){const x=cell.x,m=cell.m,t=gxRnd(x.ss),full=phFull(t);
 if(m=='pt'){const bl=phBlank(t);return{g:'phv',k:cell.k,x,cell:'Phrasal verb · pilih partikel',blanks:[{lab:'Partikel yang tepat',opts:phPtOpts(x),ok:[x.p],soft:[]}],
  parts:[bl[0],0,bl[1]||''],tr:t.tr,expl:`<b>${esc(x.v)}</b> = ${esc(x.ar)}`,fullTxt:full,say:()=>full,L:'en'}}
 return{g:'phv',k:cell.k,x,cell:'Phrasal verb · pilih arti',blanks:[{lab:`Arti “${x.v}” pada kalimat ini`,opts:phArOpts(x),ok:[x.ar],soft:[]}],
  parts:[full],tr:'',expl:`<b>${esc(x.v)}</b> = ${esc(x.ar)}<br>${esc(t.tr)}`,fullTxt:full,say:()=>full,L:'en'}}
/* Kalimat tambahan PHV (v7.35): 'verba|kalimat2|terjemahan2|kalimat3|terjemahan3' — tiap verba jadi ≥3 kalimat; dipilih acak per soal */
/* ===== gamedata3.js ===== */
/* ===== Data game v7.35: Trennbare Verben Jerman (dtv) =====
   DTV (trennbar): 'infinitif|prefiks|arti|Perfekt (aux+partisip)|zu-Infinitiv|k1|t1|k2|t2|k3|t3' — prefiks dalam kalimat ditandai {…}
   DTU (untrennbar): 'infinitif|prefiks|arti|Perfekt|zu-Infinitiv|k1|t1|…' — prefiks dalam kalimat juga ditandai {…} (menempel pada verba; dipakai soal pilih prefiks) */
/* Prefiks: trennbar = tekanan pada prefiks, terlepas di Präsens; untrennbar = be-, emp-, ent-, er-, ge-, miss-, ver-, zer- (tidak terlepas, partisip tanpa ge-) */
const DTM={pf:'Pilih prefiks (trennbar + untrennbar)',pe:'Bentuk Perfekt',zu:'zu-Infinitiv',tu:'Trennbar / untrennbar',ar:'Arti → verba'};
let dtA=null;
function dtAll(){if(dtA)return dtA;dtA=[];const mk=(s,t)=>{const a=s.split('|'),ss=[];for(let i=5;i+1<a.length;i+=2)ss.push({s:a[i],tr:a[i+1]});dtA.push({inf:a[0],t,pre:a[1],ar:a[2],perf:a[3],zu:a[4],ss})};DTV.forEach(s=>mk(s,'T'));DTU.forEach(s=>mk(s,'U'));return dtA}
const dtFull=t=>t.s.replace(/[{}]/g,''),dtBlank=t=>t.s.split(/\{[^}]+\}/),dtStem=x=>x.inf.slice(x.pre.length);
/* DTR: untuk tiap stem, prefiks untrennbar yang membentuk kata Jerman NYATA (be-, emp-, ent-, er-, ge-, miss-, ver-, zer-). Pengecoh untrennbar hanya diambil dari luar daftar ini, sehingga tak pernah menjadi jawaban benar kedua (mis. stellen: be/ent/er/ver semua nyata). Stem yang tidak terdaftar tidak mendapat pengecoh untrennbar. */
/* Prefiks yang bisa trennbar SEKALIGUS untrennbar (umfahren, übersetzen …): tidak pernah dipakai sebagai pengecoh */
/* DTX: stem produktif (kommen, gehen …) hampir selalu bisa dipasangi prefiks trennbar apa pun; prefiks berikut membentuk verba nyata walau tak ada di data → dilarang sebagai pengecoh. DTG: keluarga arah yang saling tumpang-tindih (her/hin/…): jika jawabannya salah satunya, seluruh keluarga dilarang jadi pengecoh. */
const DTG=['her','hin','heraus','hinaus','herein','herunter','hinzu','hoch'];
const DTA=['um','durch','über','unter','hinter','wider','wieder','voll'],DTUP=['be','emp','ent','er','ge','miss','ver','zer'];
const dtSafeU=x=>{const s=dtStem(x),r=DTR[s];if(!r)return[];const inf=dtAll().map(z=>z.inf);return DTUP.filter(p=>p!=x.pre&&!r.includes(p)&&!inf.includes(p+s))};
function dtPfOpts(x){const all=dtAll(),inf=all.map(z=>z.inf),s=dtStem(x),tp=[...new Set(all.filter(z=>z.t=='T').map(z=>z.pre))].filter(p=>p!=x.pre&&!DTA.includes(p)&&!inf.includes(p+s)&&!(x.t=='T'&&((DTX[s]||[]).includes(p)||(DTG.includes(x.pre)&&DTG.includes(p)))));
 /* trennbar: pengecoh = prefiks trennbar lain + prefiks untrennbar (tidak pernah terlepas di akhir klausa). untrennbar: pengecoh = prefiks untrennbar yang pasti bukan kata + prefiks trennbar (tidak pernah menempel di klausa utama) */
 const uu=x.t=='T'?gxShuf(DTUP.filter(p=>p!=x.pre&&!inf.includes(p+s))):gxShuf(dtSafeU(x)),nu=x.t=='T'?2:3,tt=gxShuf(tp);let u=uu.slice(0,nu),t=tt.slice(0,5-u.length);
 if(x.t=='T'&&u.length+t.length<5)u=uu.slice(0,5-t.length);/* stem produktif: sedikit prefiks trennbar aman → tambah pengecoh untrennbar */
 return gxShuf([x.pre].concat(u,t))}
function dtPerfOpts(x){const [aux,pp]=x.perf.split(' '),c=[];
 if(aux=='ist')c.push('hat '+pp);
 c.push(aux+' ge'+pp);c.push(aux+' '+x.inf);c.push(aux+' ge'+x.inf);c.push(aux+' '+pp.replace(/(en|t)$/,'')+'et');
 c.push(aux+' '+(pp.endsWith('en')?pp.slice(0,-2)+'t':pp.endsWith('t')?pp.slice(0,-1)+'en':pp+'t'));
 const out=[];for(const o of gxShuf(c))if(o!=x.perf&&!out.includes(o)&&out.length<4)out.push(o);return gxShuf([x.perf].concat(out))}
function dtZuOpts(x){const r=dtStem(x),c=x.t=='T'?['zu '+x.inf,'zu'+x.inf,x.inf+' zu',x.pre+' zu '+r,x.pre+'zu '+r]:['zu'+x.inf,x.inf+' zu',x.pre+' zu '+r,'zu '+r];
 const out=[];for(const o of gxShuf(c))if(o!=x.zu&&!out.includes(o)&&out.length<4)out.push(o);return gxShuf([x.zu].concat(out))}
function dtCells(){const o=GXO('dtv'),c=[];for(const m of o.modes)for(const x of dtAll()){c.push({k:'dv|'+m+'|'+x.inf,m,x})}return c}
function dtMake(cell){const x=cell.x,m=cell.m,t=gxRnd(x.ss),full=dtFull(t),kind=x.t=='T'?'trennbar':'untrennbar',base={g:'dtv',k:cell.k,x,L:'de'};
 const ex=`${esc(full)} — ${esc(t.tr)}`,head=`<b>${esc(x.inf)}</b> = ${esc(x.ar)} (${kind})`;
 if(m=='pf'){const bl=dtBlank(t),T=x.t=='T',mk=(t.s.match(/\{([^}]+)\}/)||[])[1]||x.pre,C=p=>mk!=mk.toLowerCase()?p[0].toUpperCase()+p.slice(1):p;/* awal kalimat: opsi berhuruf kapital (Be-suchst du…?) */return Object.assign(base,{cell:'Verba Jerman · pilih prefiks',blanks:[{lab:'Prefiks yang tepat',opts:dtPfOpts(x).map(C),ok:[C(x.pre)],soft:[]}],parts:[bl[0],0,bl[1]||''],tr:t.tr,expl:`${head}<br>Infinitiv: ${esc(x.inf)} → prefiks <b>${esc(x.pre)}</b> ${T?'terlepas di Präsens (di akhir klausa)':'tidak bertekanan, menempel pada verba (tidak terlepas); partisip tanpa ge-'}.`,fullTxt:full,say:()=>full})}
 if(m=='pe')return Object.assign(base,{cell:'Verba Jerman · bentuk Perfekt',blanks:[{lab:'Perfekt (er/sie/es)',opts:dtPerfOpts(x),ok:[x.perf],soft:[]}],parts:[`${x.inf} — ${x.ar}`],tr:'',expl:`${head}<br>Perfekt: <b>${esc(x.perf)}</b><br>${ex}`,fullTxt:`${x.inf} → ${x.perf}`,say:()=>x.perf});
 if(m=='zu')return Object.assign(base,{cell:'Verba Jerman · zu-Infinitiv',blanks:[{lab:'zu-Infinitiv',opts:dtZuOpts(x),ok:[x.zu],soft:[]}],parts:[`${x.inf} — ${x.ar}`],tr:'',expl:`${head}<br>zu-Infinitiv: <b>${esc(x.zu)}</b><br>${ex}`,fullTxt:`${x.inf} → ${x.zu}`,say:()=>x.zu});
 if(m=='ar'){const tok=z=>z.toLowerCase().split(/[^a-zà-ÿ]+/).filter(w=>w.length>3),mine=tok(x.ar),all=dtAll().filter(z=>z.inf!=x.inf&&!tok(z.ar).some(w=>mine.includes(w))),st=dtStem(x),same=gxShuf(all.filter(z=>dtStem(z)==st)),rest=gxShuf(all.filter(z=>dtStem(z)!=st&&z.t==x.t)),d=[...same,...rest].slice(0,4).map(z=>z.inf);
  return Object.assign(base,{cell:'Verba Jerman · arti → verba',blanks:[{lab:'Verba Jerman yang tepat',opts:gxShuf([x.inf].concat(d)),ok:[x.inf],soft:[]}],parts:[`“${x.ar}” → `,0],tr:'',expl:`${head}<br>${x.t=='T'?`Prefiks <b>${esc(x.pre)}-</b> terlepas di Präsens.`:`Prefiks <b>${esc(x.pre)}-</b> tidak terlepas.`}<br>${ex}`,fullTxt:x.inf,say:()=>x.inf})}
 return Object.assign(base,{cell:'Verba Jerman · trennbar atau untrennbar',blanks:[{lab:'Jenis verba',opts:['trennbar','untrennbar'],ok:[kind],soft:[]}],parts:[`${x.inf} — ${x.ar}`],tr:'',expl:`${head}<br>${x.t=='T'?`Prefiks <b>${esc(x.pre)}-</b> bertekanan dan terlepas di Präsens, partisip memakai -ge-.`:`Prefiks <b>${esc(x.pre)}-</b> tidak bertekanan dan tidak terlepas; partisip tanpa ge-.`}<br>${ex}`,fullTxt:`${x.inf}: ${kind}`,say:()=>x.inf})}
/* ===== gamedata4.js ===== */
/* Game suara & hitung — data dan pembuat soal angka (num_zh … num_eo). Murni, tanpa DOM.
   Soal: {k,cell,L,dir:'A'|'B',exp,show,say,words,key:{main,sub,tip},judge(alts)->{ok,got}} */
const VG={};
const VGLG=['zh','ja','de','nl','en','eo'];
const VGLN={zh:'Mandarin',ja:'Jepang',de:'Jerman',nl:'Belanda',en:'Inggris',eo:'Esperanto'};
const vgRi=(a,b)=>Math.floor(a+Math.random()*(b-a+1));
const vgPick=a=>a[Math.floor(Math.random()*a.length)];
/* ---------- Mandarin ---------- */
const ZHD='零一二三四五六七八九',ZHPY={零:'líng',一:'yī',二:'èr',三:'sān',四:'sì',五:'wǔ',六:'liù',七:'qī',八:'bā',九:'jiǔ',十:'shí',百:'bǎi',千:'qiān',万:'wàn',点:'diǎn',第:'dì',幺:'yāo',两:'liǎng'};
function zhSub(n,first){let s='',pend=0;const d=[n/1000|0,n/100%10|0,n/10%10|0,n%10],u=['千','百','十',''];
 for(let i=0;i<4;i++){const x=d[i];if(!x){if(s)pend=1;continue}if(pend){s+='零';pend=0}
  if(x==1&&u[i]=='十'&&!s&&first)s+='十';else s+=ZHD[x]+u[i]}return s}
function zhW(n){if(n==0)return '零';if(n<1e4)return zhSub(n,true);const hi=n/1e4|0,lo=n%1e4;let s=zhSub(hi,true)+'万';if(lo){if(lo<1000)s+='零';s+=zhSub(lo,false)}return s}
const zhLiang=s=>s.replace(/二(?=[百千万])/g,'两');
const zhPinyin=s=>[...s].map(c=>ZHPY[c]||'').filter(Boolean).join(' ');
const zhDig=(d,tel)=>d=='1'&&tel?'幺':ZHD[+d];
/* ---------- Jepang ---------- */
const JAD='〇一二三四五六七八九',JAK=['ぜろ','いち','に','さん','よん','ご','ろく','なな','はち','きゅう'];
function jaSub(n){let s='';const th=n/1000|0,h=n/100%10|0,t=n/10%10|0,u=n%10;
 if(th)s+=(th>1?JAD[th]:'')+'千';if(h)s+=(h>1?JAD[h]:'')+'百';if(t)s+=(t>1?JAD[t]:'')+'十';if(u)s+=JAD[u];return s}
function jaN(n){if(n==0)return '零';if(n<1e4)return jaSub(n);const hi=n/1e4|0,lo=n%1e4;return jaSub(hi)+'万'+(lo?jaSub(lo):'')}
function jaKSub(n){let s='';const th=n/1000|0,h=n/100%10|0,t=n/10%10|0,u=n%10;
 if(th)s+=({1:'せん',3:'さんぜん',8:'はっせん'})[th]||JAK[th]+'せん';
 if(h)s+=({1:'ひゃく',3:'さんびゃく',6:'ろっぴゃく',8:'はっぴゃく'})[h]||JAK[h]+'ひゃく';
 if(t)s+=(t>1?JAK[t]:'')+'じゅう';if(u)s+=JAK[u];return s}
function jaK(n){if(n==0)return 'ぜろ';if(n<1e4)return jaKSub(n);const hi=n/1e4|0,lo=n%1e4;return jaKSub(hi)+'まん'+(lo?jaKSub(lo):'')}
/* penguraian kanji posisional ketat (百一 = 101, bukan 110): tambahan untuk penilaian Jepang */
function jaStrict(t){t=String(t).replace(/\s+/g,'');if(!/^[〇零一二三四五六七八九十百千万]+$/.test(t))return null;const V={'〇':0,'零':0,'一':1,'二':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9};let tot=0,sec=0,cur=null;
 for(const c of t){if(c in V)cur=(cur==null?0:cur*10)+V[c];else if(c=='十'||c=='百'||c=='千'){sec+=(cur==null?1:cur)*({十:10,百:100,千:1000})[c];cur=null}else if(c=='万'){sec+=cur||0;tot+=(sec||1)*1e4;sec=0;cur=null}}
 return tot+sec+(cur||0)}
/* ---------- Jerman ---------- */
const DE1=['null','eins','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn','elf','zwölf','dreizehn','vierzehn','fünfzehn','sechzehn','siebzehn','achtzehn','neunzehn'],DET=['','','zwanzig','dreißig','vierzig','fünfzig','sechzig','siebzig','achtzig','neunzig'];
const de99=n=>n<20?DE1[n]:(n%10?(n%10==1?'ein':DE1[n%10])+'und':'')+DET[n/10|0];
function de999(n,ein){const h=n/100|0,r=n%100;let s='';if(h)s+=(h==1?'ein':DE1[h])+'hundert';if(r)s+=de99(r);if(ein)s=s.replace(/eins$/,'ein');return s}
function deW(n){if(n<1000)return n==0?'null':de999(n);const m=n/1e6|0,r=n%1e6,th=r/1000|0,lo=r%1000;let s='';
 if(m)s+=(m==1?'eine Million':de999(m,true)+' Millionen')+(r?' ':'');
 if(th)s+=(th==1?'ein':de999(th,true))+'tausend';if(lo)s+=de999(lo);return s}
/* ---------- Belanda ---------- */
const NL1=['nul','een','twee','drie','vier','vijf','zes','zeven','acht','negen','tien','elf','twaalf','dertien','veertien','vijftien','zestien','zeventien','achttien','negentien'],NLT=['','','twintig','dertig','veertig','vijftig','zestig','zeventig','tachtig','negentig'];
const nl99=n=>n<20?NL1[n]:(n%10?NL1[n%10]+(n%10==2||n%10==3?'ën':'en'):'')+NLT[n/10|0];
const nl999=n=>{const h=n/100|0,r=n%100;return (h?(h==1?'honderd':NL1[h]+'honderd'):'')+(r?nl99(r):'')};
function nlW(n){if(n<1000)return n==0?'nul':nl999(n);const m=n/1e6|0,r=n%1e6,th=r/1000|0,lo=r%1000,p=[];
 if(m)p.push(m==1?'een miljoen':nl999(m)+' miljoen');if(th)p.push(th==1?'duizend':nl999(th)+'duizend');if(lo)p.push(nl999(lo));return p.join(' ')}
/* ---------- Inggris ---------- */
const EN1=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],ENT=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
const en99=n=>n<20?EN1[n]:ENT[n/10|0]+(n%10?'-'+EN1[n%10]:'');
const en999=n=>{const h=n/100|0,r=n%100;return (h?EN1[h]+' hundred'+(r?' and ':''):'')+(r?en99(r):'')};
function enW(n){if(n<1000)return n==0?'zero':en999(n);const m=n/1e6|0,r=n%1e6,th=r/1000|0,lo=r%1000,p=[];
 if(m)p.push(en999(m)+' million');if(th)p.push(en999(th)+' thousand');if(lo)p.push(p.length&&lo<100?'and '+en99(lo):en999(lo));return p.join(' ')}
/* ---------- Esperanto ---------- */
const EO1=['nul','unu','du','tri','kvar','kvin','ses','sep','ok','naŭ'];
const eo99=n=>n<10?EO1[n]:(n<20?'dek':EO1[n/10|0]+'dek')+(n%10?' '+EO1[n%10]:'');
const eo999=n=>{const h=n/100|0,r=n%100;return [h?(h==1?'cent':EO1[h]+'cent'):'',r?eo99(r):''].filter(Boolean).join(' ')};
function eoW(n){if(n<1000)return n==0?'nul':eo999(n);const m=n/1e6|0,r=n%1e6,th=r/1000|0,lo=r%1000,p=[];
 if(m)p.push(m==1?'unu miliono':eo999(m)+' milionoj');if(th)p.push(th==1?'mil':eo999(th)+' mil');if(lo)p.push(eo999(lo));return p.join(' ')}
/* ---------- umum ---------- */
function vgW(n,l){return l=='zh'?zhW(n):l=='ja'?jaN(n):l=='de'?deW(n):l=='nl'?nlW(n):l=='en'?enW(n):eoW(n)}
/* tahun: dibaca seperti orang menyebutnya */
function vgYear(y,l){
 if(l=='zh')return [...String(y)].map(c=>ZHD[+c]).join('');
 if(l=='ja')return jaN(y);
 if(l=='de'){if(y>=1100&&y<2000){const a=y/100|0,b=y%100;return de99(a)+'hundert'+(b?de99(b):'')}return deW(y)}
 if(l=='nl'){if(y>=1100&&y<2000){const a=y/100|0,b=y%100;return nl99(a)+'honderd'+(b?' '+nl99(b):'')}return nlW(y)}
 if(l=='en'){if(y>=2000&&y<2010)return y==2000?'two thousand':'two thousand and '+EN1[y%100];const a=y/100|0,b=y%100;return b==0?en99(a)+' hundred':b<10?en99(a)+' oh '+EN1[b]:en99(a)+' '+en99(b)}
 return eoW(y)}
/* ordinal */
const ENOI={1:'first',2:'second',3:'third',5:'fifth',8:'eighth',9:'ninth',12:'twelfth'};
function enOrd(n){if(n==100)return 'one hundredth';if(n<20)return ENOI[n]||EN1[n]+'th';const t=n/10|0,u=n%10;return u?ENT[t]+'-'+enOrd(u):ENT[t].replace(/y$/,'ieth')}
const DEOI={1:'erste',2:'zweite',3:'dritte',7:'siebte',8:'achte'};
function deOrd(n){if(n==100)return 'hundertste';return n<20?(DEOI[n]||DE1[n]+'te'):de99(n)+'ste'}
const NLOI={1:'eerste',2:'tweede',3:'derde',8:'achtste'};
function nlOrd(n){if(n==100)return 'honderdste';return n<20?(NLOI[n]||NL1[n]+'de'):nl99(n)+'ste'}
function vgOrd(n,l){return l=='zh'?'第'+zhW(n):l=='ja'?jaN(n)+'番目':l=='de'?deOrd(n):l=='nl'?nlOrd(n):l=='en'?enOrd(n):eo99(n)+'a'}
const vgOrdShow=(n,l)=>l=='zh'?'第'+n:l=='ja'?n+'番目':l=='de'?n+'.':l=='nl'?n+'e':l=='en'?n+(n%100>=11&&n%100<=13?'th':({1:'st',2:'nd',3:'rd'})[n%10]||'th'):n+'-a';
/* digit per digit */
const VGDIG={zh:'零一二三四五六七八九'.split(''),ja:JAK,de:DE1.slice(0,10),nl:NL1.slice(0,10),en:EN1.slice(0,10),eo:EO1};
function vgDigits(s,l,tel){const D=VGDIG[l].slice();if(l=='zh'&&tel)D[1]='幺';return [...s].map(c=>/\d/.test(c)?D[+c]:'').filter(Boolean)}
/* format tampilan */
function vgFmt(n,l){const s=String(n);if(n<1000)return s;const sep=l=='de'||l=='nl'?'.':l=='eo'?' ':',';return s.replace(/\B(?=(\d{3})+(?!\d))/g,sep)}
const vgDecSep=l=>l=='de'||l=='nl'||l=='eo'?',':'.';
function vgDecW(x,l){const s=String(x),[a,b]=s.split('.');const w=vgW(+a,l),pt={zh:'点',ja:'点',de:' Komma ',nl:' komma ',en:' point ',eo:' komo '}[l];
 const ds=vgDigits(b||'',l);return w+pt+(l=='zh'||l=='ja'?ds.join(''):ds.join(' '))}
/* bersihkan teks jawaban sebelum dinilai: pemisah ribuan */
function vgClean(t,l){t=String(t==null?'':t).replace(/[  ]/g,' ').trim();
 if(/^\d{1,3}( \d{3})+$/.test(t))return t.replace(/ /g,'');
 if((l=='de'||l=='nl'||l=='eo')&&/^\d{1,3}(\.\d{3})+$/.test(t))return t.replace(/\./g,'');
 if(!(l=='de'||l=='nl'||l=='eo')&&/^\d{1,3}(,\d{3})+$/.test(t))return t.replace(/,/g,'');
 return t}
/* ---------- pecahan ---------- */
const VGFR={
 zh:[['1/2','二分之一','一半'],['1/3','三分之一'],['1/4','四分之一'],['3/4','四分之三'],['2/3','三分之二'],['1/5','五分之一'],['1/10','十分之一']],
 ja:[['1/2','二分の一'],['1/3','三分の一'],['1/4','四分の一'],['3/4','四分の三'],['2/3','三分の二'],['1/5','五分の一'],['1/10','十分の一']],
 de:[['1/2','ein halb'],['1/3','ein Drittel'],['1/4','ein Viertel'],['3/4','drei Viertel'],['2/3','zwei Drittel'],['1/5','ein Fünftel'],['1/10','ein Zehntel']],
 nl:[['1/2','een half'],['1/3','een derde'],['1/4','een kwart'],['3/4','drie kwart'],['2/3','twee derde'],['1/5','een vijfde'],['1/10','een tiende']],
 en:[['1/2','one half','a half'],['1/3','one third','a third'],['1/4','one quarter','a quarter'],['3/4','three quarters'],['2/3','two thirds'],['1/5','one fifth','a fifth'],['1/10','one tenth','a tenth']],
 eo:[['1/2','unu duono'],['1/3','unu triono'],['1/4','unu kvarono'],['3/4','tri kvaronoj'],['2/3','du trionoj'],['1/5','unu kvinono'],['1/10','unu deono']]};
const vgCJ=s=>s.replace(/\s+/g,'').replace(/[0-9]/g,c=>'〇一二三四五六七八九'[+c]).replace(/零/g,'〇').replace(/分の/g,'分之');
function vgJudgeFrac(alts,exp,l){const row=VGFR[l].find(z=>z[0]==exp),forms=row.slice(1);
 for(const a0 of alts||[]){const a=String(a0).trim().replace(/\s*\/\s*/g,'/');if(a==exp)return {ok:true,got:a};
  if(l=='zh'||l=='ja'){const c=vgCJ(a);if(forms.some(f=>vgCJ(f)==c))return {ok:true,got:a}}}
 if(l!='zh'&&l!='ja'){const all=[],own=[];VGFR[l].forEach((z,i)=>z.slice(1).forEach(f=>{all.push(f);own.push(i)}));
  const pk=srPhonPick(alts||[],all);if(pk>=0&&VGFR[l][own[pk]][0]==exp)return {ok:true,got:all[pk]}}
 return {ok:false,got:(alts||[])[0]}}
/* ---------- ordinal: nilai ---------- */
function vgJudgeOrd(alts,n,l){for(const a0 of alts||[]){const a=String(a0).trim();let m=a.match(/\d+/);
  if(m&&+m[0]==n&&!/\d\s*\d/.test(a))return {ok:true,got:+m[0]};
  let g=null;try{g=srOrd(a,l)}catch(e){}if(g===n)return {ok:true,got:g};
  if(l=='zh'||l=='ja'){const z=srNum(a,l);if(z===n)return {ok:true,got:z}}}
 if(l!='zh'&&l!='ja'){const w=vgOrd(n,l);for(const a of alts||[]){if(srOrd(a,l)==null&&srNum(a,l)==null&&srPhonEq(a,w))return {ok:true,got:n}}}
 const g0=alts&&alts.length?(srOrd(alts[0],l)||srNum(alts[0],l)):null;return {ok:false,got:g0}}
/* ---------- telepon ---------- */
function vgTel(l){const r=n=>String(Math.floor(Math.random()*Math.pow(10,n))).padStart(n,'0');
 if(l=='zh')return {d:'1'+vgRi(3,9)+r(9),g:[3,4,4]};
 if(l=='ja')return {d:vgPick(['090','080','070'])+r(8),g:[3,4,4]};
 if(l=='de')return {d:vgPick(['0151','0160','0170','0176'])+r(7),g:[4,3,4]};
 if(l=='nl')return {d:'06'+r(8),g:[2,4,4]};
 if(l=='en')return {d:vgRi(2,9)+r(2)+r(3)+r(4),g:[3,3,4]};
 return {d:r(8),g:[2,2,2,2]}}
const vgGroup=(d,g)=>{let i=0;return g.map(n=>{const s=d.slice(i,i+n);i+=n;return s}).filter(Boolean)};
/* ---------- tingkat ---------- */
const NUM={n10:'0–10',ntn:'Puluhan bulat (10–90)',n20:'0–20',n100:'21–100',n1h:'Ratusan',n1k:'Ribuan',nbig:'Puluh ribu – juta',tel:'Nomor telepon',yr:'Tahun',dec:'Desimal',frc:'Pecahan',ord:'Ordinal',nrd:'Ratusan bulat (100–900)',nth:'Ribuan bulat (1.000–9.000)',n10k:'Puluh ribu (10.000–99.999)',n100k:'Ratus ribu (100.000–999.999)'};
const NUTIP={
 zh:{n20:'十一 = 11, 二十 = 20: tidak ada kata khusus seperti belasan.',n100:'二十一 = 2×10+1: urutan seperti Indonesia (puluhan + satuan).',n1h:'200 boleh 二百 atau 两百 (lisan lebih sering 两); 105 → 一百零五 (零 menandai angka puluhan yang kosong).',n1k:'2000 lisan: 两千; 1010 → 一千零一十; 零 dibaca bila ada angka kosong di tengah.',nbig:'Satuan 万 = 10.000: 35万 = 350.000; 一万二 lisan = 12.000.',tel:'Nomor telepon dibaca digit demi digit; 1 dibaca 幺 (yāo) agar tidak tertukar dengan 7 (qī).',yr:'Tahun dibaca digit demi digit: 2026 → 二零二六, lalu 年.',dec:'Desimal: 点 (diǎn) lalu tiap digit satu per satu.',frc:'Pecahan dibaca penyebut dulu: 3/4 → 四分之三 (“dari empat bagian, tiga”).',ord:'Ordinal = 第 + angka: 第五 = ke-5.'},
 ja:{n20:'4 = し/よん, 7 = しち/なな, 0 = ゼロ/れい; 11 = じゅういち.',n100:'二十一 = に・じゅう・いち: sama seperti Indonesia (puluhan lalu satuan).',n1h:'Ubah bunyi: 300 さんびゃく, 600 ろっぴゃく, 800 はっぴゃく.',n1k:'3000 さんぜん, 8000 はっせん; 1000 = せん (tanpa いち).',nbig:'Satuan 万 (まん) = 10.000, bukan 1000: 35万 = さんじゅうごまん. 1万 harus いちまん.',tel:'Digit demi digit; 0 = ゼロ/れい, 4 = よん, 7 = なな, 2 sering diperpanjang にー.',yr:'Tahun dibaca sebagai bilangan: 2026 = にせんにじゅうろく, lalu 年 (ねん).',dec:'Desimal: 点 (てん) lalu tiap digit.',frc:'Penyebut dulu: 3/4 = 四分の三 (よんぶんのさん).',ord:'Ordinal: ～番目 (ばんめ).'},
 de:{n20:'11 = elf, 12 = zwölf, 16 = sechzehn, 17 = siebzehn (tanpa -s).',n100:'Urutan terbalik: 21 = einundzwanzig (satu-dan-dua puluh). 30 = dreißig, 60 = sechzig, 70 = siebzig.',n1h:'100 = (ein)hundert; 101 = hunderteins; ditulis menyambung.',n1k:'1999 = eintausendneunhundertneunundneunzig; tahun: neunzehnhundert…',nbig:'Satu kata panjang; eine Million, zwei Millionen (jamak, kata benda). 1,5 Mio. = eineinhalb Millionen.',tel:'Digit demi digit; 2 sering zwo agar tidak mirip drei; 0 = null.',yr:'Sampai 1999: hundert-an (neunzehnhundertdreiundachtzig); sejak 2000: zweitausend…',dec:'Pakai koma: 3,14 = drei Komma eins vier.',frc:'halb, Drittel, Viertel, Fünftel (kata benda netral, dieja: ein Viertel).',ord:'Ordinal: 1.–19. +te (erste, dritte, siebte, achte), 20.+ +ste.'},
 nl:{n20:'Bedakan zeven (7) dan zes (6); 11 = elf, 12 = twaalf.',n100:'Urutan terbalik: 21 = eenentwintig; 22 = tweeëntwintig; 23 = drieëntwintig (+ën), lainnya +en.',n1h:'100 = honderd, 200 = tweehonderd; satu kata.',n1k:'1000 = duizend (tanpa een); 1234 = duizend tweehonderdvierendertig.',nbig:'duizend & miljoen; miljoen tidak berubah bentuk jamak (twee miljoen).',tel:'Digit demi digit atau berpasangan; 0 = nul, 06 = nul zes.',yr:'1983 = negentienhonderd drieëntachtig; 2026 = tweeduizend zesentwintig.',dec:'Pakai koma: 3,14 = drie komma een vier.',frc:'half, derde, kwart, vijfde, tiende; 3/4 = drie kwart.',ord:'Ordinal: eerste, tweede, derde, achtste; lainnya +de (≤19) atau +ste (≥20).'},
 en:{n20:'13–19 berakhiran -teen (stres di akhir), 30–90 -ty (stres di awal): thirteen ≠ thirty.',n100:'21–99 pakai tanda hubung: twenty-one.',n1h:'one hundred and twenty-three (“and” Inggris; Amerika sering tanpa and).',n1k:'1,234 = one thousand two hundred and thirty-four; tidak ada “ones”.',nbig:'Jangan jamak: two hundred thousand (bukan thousands).',tel:'Digit demi digit; 0 = oh (lisan) atau zero; 55 sering “double five”.',yr:'Tahun berpasangan: 1983 = nineteen eighty-three; 2026 = twenty twenty-six.',dec:'Pakai “point”: 3.14 = three point one four.',frc:'one half, one third, one quarter; 3/4 = three quarters.',ord:'first, second, third; lainnya +th (fifth, eighth, ninth, twelfth khusus).'},
 eo:{n20:'1–10: unu du tri kvar kvin ses sep ok naŭ dek; 0 = nul.',n100:'Sangat teratur: dudek tri = 2×10 + 3 (kata terpisah).',n1h:'cent, ducent, tricent …; 123 = cent dudek tri.',n1k:'mil = 1000; du mil = 2000; kata terpisah.',nbig:'mil dan miliono (unu miliono, du milionoj).',tel:'Digit demi digit: unu du tri…',yr:'Sama dengan bilangan: 2026 = du mil dudek ses.',dec:'3,14 = tri komo unu kvar.',frc:'duono, triono, kvarono; 3/4 = tri kvaronoj.',ord:'Cardinal + -a: unua, dua, tria, kvara.'}};
const NUMS_PRE=l=>'nu|'+l+'|';
function nuNum(lv,l){
 if(lv=='n10')return vgRi(0,10);
 if(lv=='ntn')return vgRi(1,9)*10;
 if(lv=='nrd')return vgRi(1,9)*100;
 if(lv=='nth')return vgRi(1,9)*1000;
 if(lv=='n10k')return vgRi(10000,99999);
 if(lv=='n100k')return vgRi(100000,999999);
 if(lv=='n20')return vgRi(0,20);
 if(lv=='n100')return vgRi(21,100);
 if(lv=='n1h')return vgRi(101,999);
 if(lv=='n1k')return vgRi(1000,9999);
 const d=vgRi(5,7),x=Math.floor(Math.pow(10,d-1)+Math.random()*9*Math.pow(10,d-1));const keep=vgRi(2,4);return Math.round(x/Math.pow(10,Math.max(0,d-keep)))*Math.pow(10,Math.max(0,d-keep))}
function nuJ(a,n,l,w){const r=srJudgeNum(a,n,l,{eoWords:l=='eo'?[w,w.replace(/ /g,'')]:null});if(r.ok||l!='ja')return r;for(const z of a||[])if(jaStrict(z)===n)return {ok:true,got:n,alt:z};return r}
function nuMake(c){const l=c.l,lv=c.lv,dir=c.dir,q={L:l,dir,cell:NUM[lv]+' · '+(dir=='A'?'dengar':'lihat')+' → '+(dir=='A'?'angka':'ucapkan')};
 const BT={n10:'n20',ntn:'n100',nrd:'n1h',nth:'n1k',n10k:'nbig',n100k:'nbig'},tip=NUTIP[l][lv]||NUTIP[l][BT[lv]];
 const key=(main,sub,x)=>({main,sub:sub||'',tip,x:x||''});
 if(lv=='tel'){const t=vgTel(l),gs=vgGroup(t.d,t.g);q.exp=t.d;q.show=gs.join(l=='ja'?'-':' ');
  const ws=gs.map(g=>vgDigits(g,l,true).join(' '));q.say=ws.join(', ');q.words=ws.join(' · ');
  q.key=key(q.words,l=='ja'?gs.map(g=>vgDigits(g,l,true).join('')).join('・'):'');q.judge=a=>srJudgeNum(a,t.d,l,{digits:true,eoWords:l=='eo'?[vgDigits(t.d,l).join(' ')]:null});q.kind='digits';return q}
 if(lv=='frc'){const row=vgPick(VGFR[l]),w=row[1];q.exp=row[0];q.show=row[0];q.say=w;q.words=w;q.key=key(w);q.judge=a=>vgJudgeFrac(a,row[0],l);q.kind='frac';return q}
 if(lv=='ord'){const n=Math.random()<.7?vgRi(1,31):vgRi(32,100),w=vgOrd(n,l);q.exp=n;q.show=vgOrdShow(n,l);q.say=w;q.words=w;q.key=key(w,l=='zh'?zhPinyin(w):l=='ja'?'':'');q.judge=a=>vgJudgeOrd(a,n,l);q.kind='ord';return q}
 if(lv=='dec'){const dp=vgRi(1,2),x=(vgRi(1,99)+vgRi(1,Math.pow(10,dp)-1)/Math.pow(10,dp)).toFixed(dp).replace(/0+$/,'');
  const ds=String(x);q.exp=+ds;q.show=ds.replace('.',vgDecSep(l));const w=vgDecW(ds,l);q.say=w;q.words=w;q.key=key(w,l=='zh'?zhPinyin(w):'');
  q.judge=a=>srJudgeNum(a.map(z=>vgClean(z,l)),q.exp,l,{eoWords:l=='eo'?[w,w.replace(/ /g,'')]:null});q.kind='num';return q}
 if(lv=='yr'){const y=vgRi(1900,2035),w=vgYear(y,l);q.exp=y;q.show=String(y);q.say=w;q.words=w;
  let sub='';if(l=='zh')sub=zhPinyin(w);if(l=='ja')sub=jaK(y);q.key=key(w,sub);
  q.judge=a=>nuJ(a,y,l,w);q.kind='num';return q}
 const n=nuNum(lv,l),w=vgW(n,l);q.exp=n;q.show=vgFmt(n,l);q.say=w;q.words=w;
 let sub='';if(l=='zh'){sub=zhPinyin(w);const lw=zhLiang(w);if(lw!=w)sub=lw+' · '+sub}if(l=='ja')sub=jaK(n);
 q.key=key(w,sub);q.judge=a=>nuJ(a.map(z=>vgClean(z,l)),n,l,w);q.kind='num';return q}
function nuCells(l,o){const cs=[];for(const lv of o.modes)for(const dir of (o.dir=='M'?['A','B']:[o.dir])){if(lv=='frc'&&false)continue;cs.push({k:NUMS_PRE(l)+lv+'|'+dir,l,lv,dir})}return cs}
VGLG.forEach(l=>{VG['num_'+l]={lg:l,pre:NUMS_PRE(l),modes:NUM,
 def:{n:10,r:200,modes:['n20','n100','n1h','n1k','tel','ord'],dir:'M',inp:'v'},
 cells:o=>nuCells(l,o),make:c=>nuMake(c)}});
/* ===== gamedata5.js ===== */
/* Game suara — jam & tanggal (dt_zh … dt_eo). Murni, tanpa DOM. Pakai mesin games3.js; didaftarkan ke VG. Awalan global jt/JT. */
const JTID={mo:['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'],wd:['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu']};
const JTMON={zh:[],ja:[],de:['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'],nl:['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'],en:['January','February','March','April','May','June','July','August','September','October','November','December'],eo:['januaro','februaro','marto','aprilo','majo','junio','julio','aŭgusto','septembro','oktobro','novembro','decembro']};
const JTWD={zh:['星期一','星期二','星期三','星期四','星期五','星期六','星期日'],ja:['月曜日','火曜日','水曜日','木曜日','金曜日','土曜日','日曜日'],de:['Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag'],nl:['maandag','dinsdag','woensdag','donderdag','vrijdag','zaterdag','zondag'],en:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],eo:['lundo','mardo','merkredo','ĵaŭdo','vendredo','sabato','dimanĉo']};
for(let i=1;i<=12;i++){JTMON.zh.push(zhW(i)+'月');JTMON.ja.push(jaN(i)+'月')}
const JTM={h:'Jam penuh',hm:'Jam + menit',qh:'Kuartal & setengah',h24:'Format 24 jam',dt:'Tanggal',wdd:'Hari + tanggal',mo:'Bulan',yr:'Tanggal + tahun',both:'Jam & tanggal sekaligus',wk:'Nama hari'};
const JTDIR={A:'Dengar → ketik/ucapkan',B:'Lihat → ucapkan'};
const JTTT={
 zh:'点 = jam, 两点 (bukan 二点) untuk 2. Menit: 15 = 一刻, 30 = 半, 45 = 三刻 (atau 差一刻…点); 3:05 = 三点零五分 (零 menandai puluhan kosong). Keterangan waktu: 凌晨 / 上午 / 中午 / 下午 / 晚上.',
 ja:'4時 = よじ, 7時 = しちじ, 9時 = くじ. 分: ふん / ぷん (1, 3, 4, 6, 8, 10 → ぷん; 2, 5, 7, 9 → ふん). 半 (はん) = :30. 午前 = pagi, 午後 = siang/sore.',
 de:'halb drei = 2:30 (setengah MENUJU tiga!). Viertel nach / Viertel vor, zehn nach, zwanzig vor. Resmi (24 jam): vierzehn Uhr dreißig.',
 nl:'half drie = 2:30 (setengah MENUJU tiga!). kwart over / kwart voor; 2:20 = tien voor half drie; 2:40 = tien over half drie. Resmi: veertien uur dertig.',
 en:'past / to: quarter past two, half past two (= 2:30), twenty to three. Digital: two oh five (2:05), fourteen thirty (14:30), fourteen hundred (14:00).',
 eo:'la dua kaj duono = 2:30; kvarono antaŭ la tria = 2:45; 5 menit: la dua kaj kvin. Resmi: la dek-kvara horo kaj tridek minutoj.'};
const JTTD={
 zh:'Urutan besar → kecil: tahun 年, bulan 月, tanggal 号 (lisan) / 日 (tulis), lalu 星期. Tahun digit demi digit: 二零二六年.',
 ja:'日: 1 ついたち, 2 ふつか, 3 みっか, 4 よっか, 5 いつか, 6 むいか, 7 なのか, 8 ようか, 9 ここのか, 10 とおか, 14 じゅうよっか, 20 はつか, 24 にじゅうよっか; bulan: 4 しがつ, 7 しちがつ, 9 くがつ.',
 de:'Tanggal pakai bilangan ordinal: der fünfte März (1. erste, 3. dritte, 7. siebte, 8. achte; 20.+ -ste). Tahun: zweitausendsechsundzwanzig.',
 nl:'Tanggal pakai bilangan pokok: vijf maart (juga de vijfde maart). Hari lebih dulu: donderdag vijf maart. Tahun: tweeduizend zesentwintig.',
 en:'AS: March fifth. Inggris: the fifth of March. Ordinal: first, second, third, fifth, twelfth, twentieth. Tahun: twenty twenty-six.',
 eo:'la kvina de marto (ordinal -a, bulan berakhiran -o). Hari: lundo, mardo, merkredo, ĵaŭdo, vendredo, sabato, dimanĉo.'};
const JTPY=[['凌晨','língchén'],['上午','shàngwǔ'],['中午','zhōngwǔ'],['下午','xiàwǔ'],['晚上','wǎnshang'],['星期','xīngqī'],['一刻','yí kè'],['三刻','sān kè'],['差','chà'],['半','bàn'],['分','fēn'],['整','zhěng'],['月','yuè'],['号','hào'],['日','rì'],['年','nián'],['点','diǎn'],['零','líng'],['一','yī'],['二','èr'],['三','sān'],['四','sì'],['五','wǔ'],['六','liù'],['七','qī'],['八','bā'],['九','jiǔ'],['十','shí'],['两','liǎng']];
function jtPy(s){let r=[],i=0;while(i<s.length){const z=JTPY.find(p=>s.startsWith(p[0],i));if(z){r.push(z[1]);i+=z[0].length}else i++}return r.join(' ')}
const jtH12=h=>h%12||12;
/* ---- kana Jepang ---- */
const JAHU=['','いち','に','さん','よ','ご','ろく','しち','はち','く'],JAMU=['','いっ','に','さん','よん','ご','ろっ','なな','はっ','きゅう'],JAMT=['','じゅっ','にじゅっ','さんじゅっ','よんじゅっ','ごじゅっ'];
function jaHK(h){if(h==0)return 'れい';if(h<10)return JAHU[h];return (h<20?'じゅう':JAHU[h/10|0]+'じゅう')+JAHU[h%10]}
function jaMK(m){if(m==0)return '';const t=m/10|0,u=m%10;if(u==0)return JAMT[t]+'ぷん';const pre=t==0?'':(t==1?'じゅう':JAHU[t]+'じゅう');return pre+JAMU[u]+([1,3,4,6,8].includes(u)?'ぷん':'ふん')}
const JADAY={1:'ついたち',2:'ふつか',3:'みっか',4:'よっか',5:'いつか',6:'むいか',7:'なのか',8:'ようか',9:'ここのか',10:'とおか',14:'じゅうよっか',20:'はつか',24:'にじゅうよっか'};
function jaDK(d){if(JADAY[d])return JADAY[d];const t=d/10|0,u=d%10;return (t==0?'':t==1?'じゅう':JAHU[t]+'じゅう')+(u?JAHU[u]:'')+'にち'}
const JAMOK=['','いち','に','さん','し','ご','ろく','しち','はち','く','じゅう','じゅういち','じゅうに'],JAWK=['げつようび','かようび','すいようび','もくようび','きんようび','どようび','にちようび'];
/* ---- jam: kembalikan {say,words,sub} ---- */
function jtZh(h,m,st){const f=st=='f',hh=f?h:jtH12(h),hz=hh==2?'两':vgW(hh,'zh'),pre=f?'':(h<6?'凌晨':h<12?'上午':h==12?'中午':h<18?'下午':'晚上');let w;
 if(f)w=hz+'点'+(m?(m<10?'零':'')+vgW(m,'zh')+'分':'整');
 else if(m==45&&h!=12&&h!=0&&Math.random()<.4){const nx=jtH12(h)%12+1;w='差一刻'+(nx==2?'两':vgW(nx,'zh'))+'点'}
 else w=hz+'点'+(m==0?'':m==15?'一刻':m==30?'半':m==45?'三刻':(m<10?'零':'')+vgW(m,'zh')+'分');
 w=pre+w;return {say:w,words:w,sub:jtPy(w)}}
function jtJa(h,m,st){const f=st=='f',hh=f?h:jtH12(h),pre=f?'':(h<12?'午前':'午後'),kp=f?'':(h<12?'ごぜん':'ごご');
 const w=pre+vgW(hh,'ja')+'時'+(m==0?'':m==30&&!f?'半':vgW(m,'ja')+'分'),k=kp+jaHK(hh)+'じ'+(m==0?'':m==30&&!f?'はん':jaMK(m));
 return {say:k,words:w,sub:k}}
function jtDe(h,m,st){const f=st=='f',hh=f?h:jtH12(h),nx=jtH12(hh)%12+1,W=x=>vgW(x,'de'),HU=x=>(x==1?'ein':W(x))+' Uhr',HN=x=>x==1?'eins':W(x);let w;
 const exact={5:'fünf nach '+HN(hh),10:'zehn nach '+HN(hh),15:'Viertel nach '+HN(hh),20:'zwanzig nach '+HN(hh),25:'fünf vor halb '+HN(nx),30:'halb '+HN(nx),35:'fünf nach halb '+HN(nx),40:'zwanzig vor '+HN(nx),45:'Viertel vor '+HN(nx),50:'zehn vor '+HN(nx),55:'fünf vor '+HN(nx)};
 if(m==0)w=HU(hh);else if(!f&&exact[m])w=exact[m];else w=HU(hh)+' '+W(m);return {say:w,words:w,sub:''}}
function jtNl(h,m,st){const f=st=='f',hh=f?h:jtH12(h),nx=jtH12(hh)%12+1,W=x=>vgW(x,'nl');let w;
 const exact={5:'vijf over '+W(hh),10:'tien over '+W(hh),15:'kwart over '+W(hh),20:'tien voor half '+W(nx),25:'vijf voor half '+W(nx),30:'half '+W(nx),35:'vijf over half '+W(nx),40:'tien over half '+W(nx),45:'kwart voor '+W(nx),50:'tien voor '+W(nx),55:'vijf voor '+W(nx)};
 if(m==0)w=W(hh)+' uur';else if(!f&&exact[m])w=exact[m];else w=W(hh)+' uur '+W(m);return {say:w,words:w,sub:''}}
function jtEn(h,m,st){const f=st=='f',hh=f?h:jtH12(h),nx=jtH12(hh)%12+1,W=x=>vgW(x,'en');let w;
 const exact={5:'five past '+W(hh),10:'ten past '+W(hh),15:'quarter past '+W(hh),20:'twenty past '+W(hh),25:'twenty-five past '+W(hh),30:'half past '+W(hh),35:'twenty-five to '+W(nx),40:'twenty to '+W(nx),45:'quarter to '+W(nx),50:'ten to '+W(nx),55:'five to '+W(nx)};
 if(f)w=m==0?W(hh)+' hundred':W(hh)+' '+(m<10?'oh ':'')+W(m);
 else if(m==0)w=W(hh)+" o'clock";else if(exact[m]&&Math.random()<.8)w=exact[m];else w=W(hh)+' '+(m<10?'oh ':'')+W(m);
 return {say:w,words:w,sub:''}}
function jtEo(h,m,st){const f=st=='f',hh=f?h:jtH12(h),nx=jtH12(hh)%12+1,O=x=>vgOrd(x,'eo'),W=x=>vgW(x,'eo');let w;
 if(f)w='la '+O(hh)+' horo'+(m?' kaj '+W(m)+' minutoj':'');
 else if(m==0)w='la '+O(hh);else if(m==15)w='la '+O(hh)+' kaj kvarono';else if(m==30)w='la '+O(hh)+' kaj duono';else if(m==45)w='kvarono antaŭ la '+O(nx);
 else if(m>30&&m%5==0)w=W(60-m)+' minutoj antaŭ la '+O(nx);else w='la '+O(hh)+' kaj '+W(m);
 return {say:w,words:w,sub:''}}
function jtSay(h,m,l,st){return l=='zh'?jtZh(h,m,st):l=='ja'?jtJa(h,m,st):l=='de'?jtDe(h,m,st):l=='nl'?jtNl(h,m,st):l=='en'?jtEn(h,m,st):jtEo(h,m,st)}
/* ---- tanggal ---- */
const jtWdIso=(y,m,d)=>(new Date(Date.UTC(y,m-1,d)).getUTCDay()+6)%7+1;
const jtDim=(y,m)=>new Date(Date.UTC(y,m,0)).getUTCDate();
function jtDateSay(o,l){/* o:{y?,m?,d?,wd?,full} → {say,words,sub} */
 const {y,m,d,wd}=o,MN=m?JTMON[l][m-1]:'',WN=wd?JTWD[l][wd-1]:'';let w='',k='';
 if(l=='zh'){w=(y?vgYear(y,'zh')+'年':'')+(m?MN:'')+(d?vgW(d,'zh')+'号':'')+WN;return {say:w,words:w,sub:jtPy(w)}}
 if(l=='ja'){w=(y?vgYear(y,'ja')+'年':'')+(m?MN:'')+(d?vgW(d,'ja')+'日':'')+WN;
  k=(y?jaK(y)+'ねん':'')+(m?JAMOK[m]+'がつ':'')+(d?jaDK(d):'')+(wd?JAWK[wd-1]:'');
  return {say:k,words:w,sub:k}}
 if(l=='de'){w=(WN?WN+', ':'')+(d?'der '+vgOrd(d,'de')+' ':'')+MN+(y?' '+vgYear(y,'de'):'');return {say:w.trim(),words:w.trim(),sub:''}}
 if(l=='nl'){w=(WN?WN+' ':'')+(d?vgW(d,'nl')+' ':'')+MN+(y?' '+vgYear(y,'nl'):'');return {say:w.trim(),words:w.trim(),sub:''}}
 if(l=='en'){const uk=o.uk;w=(WN?WN+', ':'')+(uk&&d?'the '+vgOrd(d,'en')+' of '+MN:(MN?MN+' ':'')+(d?vgOrd(d,'en'):''))+(y?' '+vgYear(y,'en'):'');return {say:w.trim(),words:w.trim(),sub:''}}
 w=(WN?WN+', ':'')+(d?'la '+vgOrd(d,'eo')+' de ':'')+MN+(y?' de '+vgYear(y,'eo'):'');return {say:w.trim(),words:w.trim(),sub:''}}
function jtDateShow(y,m,d,wd,withY){return JTID.wd[wd-1]+', '+d+' '+JTID.mo[m-1]+(withY?' '+y:'')}
/* ---- HTML ---- */
function jtClock(h,m){const a=(h%12+m/60)*30,b=m*6;let t='';for(let i=0;i<12;i++){const r=i*30*Math.PI/180,x1=50+Math.sin(r)*40,y1=50-Math.cos(r)*40,x2=50+Math.sin(r)*(i%3?43:37),y2=50-Math.cos(r)*(i%3?43:37);t+=`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="currentColor" stroke-width="${i%3?1:2}"/>`}
 [['12',50,22],['3',78,53],['6',50,84],['9',22,53]].forEach(z=>{t+=`<text x="${z[1]}" y="${z[2]}" text-anchor="middle" font-size="9" font-weight="700" fill="currentColor">${z[0]}</text>`});
 return `<div class=vgclkw><svg class=vgclk viewBox="0 0 100 100" role=img aria-label="Jam analog"><circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" stroke-width="2.5"/>${t}<line x1="50" y1="50" x2="50" y2="29" stroke="currentColor" stroke-width="4" stroke-linecap="round" transform="rotate(${a.toFixed(1)} 50 50)"/><line x1="50" y1="50" x2="50" y2="14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" transform="rotate(${b} 50 50)"/><circle cx="50" cy="50" r="3" fill="currentColor"/></svg></div>`}
function jtCal(y,m,d){const f=jtWdIso(y,m,1),n=jtDim(y,m);let h=`<div class=vgcal><div class=vgcalt>${JTID.mo[m-1]} ${y}</div><div class=vgcalg>`+['Sen','Sel','Rab','Kam','Jum','Sab','Min'].map((x,i)=>`<b${i>4?' class=we':''}>${x}</b>`).join('');
 for(let i=1;i<f;i++)h+='<i></i>';for(let i=1;i<=n;i++)h+=`<span${i==d?' class=on':''}>${i}</span>`;return h+'</div></div>'}
function jtWk(wd){return `<div class=vgcal><div class=vgcalt>${JTID.wd[wd-1]}</div><div class=vgcalg>`+['Sen','Sel','Rab','Kam','Jum','Sab','Min'].map((x,i)=>`<span${i==wd-1?' class=on':''}>${x}</span>`).join('')+'</div></div>'}
/* ---- penilai ---- */
function jtOkT(a,e,l,strict){return srJudgeTime(a,e,l,strict).ok}
function jtDnum(a,l){const m=String(a).match(/(\d{1,2})\s*[\/.\-]\s*(\d{1,2})(?:\s*[\/.\-]\s*(\d{2,4}))?/);if(!m)return null;const g={},ord=(l=='en'||l=='zh'||l=='ja')?[m[1],m[2]]:[m[2],m[1]];g.m=+ord[0];g.d=+ord[1];if(m[3])g.y=+m[3]<100?2000+ +m[3]:+m[3];if(g.m>12||g.d>31)return null;
 const rest=String(a).replace(m[0],' ').trim();if(rest){let w=srDate(rest,l);if(w&&w.wd)g.wd=w.wd;else if(l!='zh'&&l!='ja'){const t=srAsc(rest.toLowerCase().replace(/ß/g,'ss').replace(/[.,]/g,'')).trim(),i=t.length>=2?JTWD[l].findIndex(x=>srAsc(x.toLowerCase()).startsWith(t)):-1;if(i>=0)g.wd=i+1}}return g}
function jtOkD(a,e,l){for(const z of a||[]){const g=srDate(z,l);if(g&&srDateEq(g,e))return true;
  if(l=='ja'&&e.y!==undefined){const ym=String(z).replace(/\s+/g,'').match(/^(.+?)年/);if(ym){const y=jaStrict(ym[1]),g2=srDate(String(z).replace(/\s+/g,'').replace(ym[0],''),l);if(y!==null&&g2){g2.y=y;if(srDateEq(g2,e))return true}}}const n=jtDnum(z,l);if(n&&srDateEq(n,e))return true;
  if(e.m!==undefined&&e.d===undefined&&e.y===undefined&&e.wd===undefined&&/^\d{1,2}$/.test(String(z).trim())&&+String(z).trim()==e.m)return true}return false}
function jtJudgeT(alts,e,l,strict,words){const r=srJudgeTime(alts,e,l,strict);if(r.ok)return {ok:true,got:srFmtTime(r.got)};
 if(l=='eo'&&words&&srPhonPick(alts||[],words)>=0)return {ok:true,got:srFmtTime(e),phon:true};return {ok:false,got:r.got?srFmtTime(r.got):null}}
function jtGotD(g){return g?[g.y,g.m,g.d].filter(x=>x!==undefined).join('/')+(g.wd?' ('+JTID.wd[g.wd-1]+')':''):null}
function jtJudgeD(alts,e,l,words){if(jtOkD(alts,e,l))return {ok:true,got:jtGotD(e)};
 if(l=='eo'&&words&&srPhonPick(alts||[],words)>=0)return {ok:true,got:jtGotD(e),phon:true};
 const g=alts&&alts.length?(srDate(alts[0],l)||jtDnum(alts[0],l)):null;return {ok:false,got:jtGotD(g)}}
function jtJudgeBoth(alts,e,l,words){for(const a0 of alts||[]){const t=String(a0).trim(),cj=l=='zh'||l=='ja',u=cj?[...t.replace(/\s+/g,'')]:t.split(/\s+/),j=cj?'':' ';
  const tm=t.match(/\d{1,2}\s*[:：]\s*\d{2}(?:\s*[ap]\.?\s?m\.?)?/i);
  if(tm&&jtOkT([tm[0]],e.t,l,false)&&jtOkD([t.replace(tm[0],' ')],e.d,l))return {ok:true,got:srFmtTime(e.t)+' · '+jtGotD(e.d)};
  for(let i=1;i<u.length;i++){const L=u.slice(0,i).join(j),R=u.slice(i).join(j);
   if(jtOkD([L],e.d,l)&&jtOkT([R],e.t,l,false)||jtOkT([L],e.t,l,false)&&jtOkD([R],e.d,l))return {ok:true,got:srFmtTime(e.t)+' · '+jtGotD(e.d)}}}
 if(l=='eo'&&words&&srPhonPick(alts||[],words)>=0)return {ok:true,got:'',phon:true};
 return {ok:false,got:alts&&alts.length?alts[0]:null}}
/* ---- soal ---- */
const pad2=n=>String(n).padStart(2,'0');
function jtPickTime(lv,l){let h,m=0;const cj=l=='zh'||l=='ja';
 if(lv=='h24'){h=vgRi(13,23);m=Math.random()<.5?0:vgRi(0,11)*5}
 else{h=cj?vgRi(0,23):vgRi(1,12);
  if(lv=='hm'){do m=vgRi(1,59);while(m%15==0&&Math.random()<.7)}
  else if(lv=='qh'){m=Math.random()<.7?vgPick([15,30,45]):vgRi(1,11)*5}
  else if(lv=='both'){m=vgRi(0,11)*5}}
 return {h,m}}
function jtRandDate(withY){const y=withY?vgRi(1950,2035):vgRi(2024,2031),m=vgRi(1,12),d=vgRi(1,jtDim(y,m));return {y,m,d,wd:jtWdIso(y,m,d)}}
function jtMake(c){const l=c.l,lv=c.lv,dir=c.dir,q={L:l,dir,cell:JTM[lv]+' · '+(dir=='A'?'dengar':'lihat')+' → '+(dir=='A'?'ketik/ucapkan':'ucapkan')};
 const tipT=JTTT[l],tipD=JTTD[l];
 if(lv=='h'||lv=='hm'||lv=='qh'||lv=='h24'){const {h,m}=jtPickTime(lv,l),f=lv=='h24',cj=l=='zh'||l=='ja',s=jtSay(h,m,l,f?'f':'c'),H=cj||f?h:jtH12(h);
  const e={h:H,m,amb:!(cj||f)};q.exp=e;q.say=s.say;q.words=s.words;q.hn='jamnya';q.kind='time';q.ph='mis. 14:30';q.inm='text';
  q.show=cj&&!f?pad2(h)+':'+pad2(m):f?pad2(h)+':'+pad2(m):jtH12(h)+':'+pad2(m);
  if(dir=='B'&&!f&&Math.random()<.5){q.html=jtClock(h,m);q.noBig=true}
  q.ansHtml=jtClock(h,m);q.key={main:s.words,sub:s.sub,tip:tipT,x:''};
  q.judge=a=>jtJudgeT(a,e,l,f,[s.say,s.words]);return q}
 if(lv=='both'){const {h,m}=jtPickTime('both',l),dd=jtRandDate(false),cj=l=='zh'||l=='ja',s=jtSay(h,m,l,'c'),ds=jtDateSay({m:dd.m,d:dd.d,wd:dd.wd,uk:Math.random()<.4},l);
  const conn={de:'um ',nl:'om ',en:'at ',eo:'je ',zh:'',ja:''}[l],sep=cj?'':', ';
  const e={t:{h:cj?h:jtH12(h),m,amb:!cj},d:{m:dd.m,d:dd.d,wd:dd.wd}};
  q.exp=e;q.say=ds.say+sep+conn+s.say;q.words=ds.words+sep+conn+s.words;q.hn='jam & tanggalnya';q.kind='both';q.ph='mis. 5/3 14:30';q.inm='text';
  q.show=jtDateShow(dd.y,dd.m,dd.d,dd.wd,false)+' · '+(cj?pad2(h)+':'+pad2(m):jtH12(h)+':'+pad2(m));
  q.ansHtml=jtClock(h,m)+jtCal(dd.y,dd.m,dd.d);q.key={main:q.words,sub:(ds.sub&&s.sub)?ds.sub+' · '+s.sub:'',tip:tipD+' '+tipT,x:''};
  q.judge=a=>jtJudgeBoth(a,e,l,[q.say,q.words]);return q}
 if(lv=='mo'){const m=vgRi(1,12),s=jtDateSay({m},l),e={m};q.exp=e;q.say=s.say;q.words=s.words;q.hn='nomor bulannya';q.kind='mo';q.ph='nomor bulan 1–12';q.inm='numeric';
  q.show=JTID.mo[m-1]+' (bulan ke-'+m+')';q.ansHtml=jtCal(2026,m,0);q.key={main:s.words,sub:s.sub,tip:tipD,x:''};q.judge=a=>jtJudgeD(a,e,l,[s.say,s.words]);return q}
 if(lv=='wk'){const wd=vgRi(1,7),s=jtDateSay({wd},l),e={wd};q.exp=e;q.say=s.say;q.words=s.words;q.hn='nama harinya';q.kind='mo';q.ph='nama hari';q.inm='text';
  q.show=JTID.wd[wd-1];q.ansHtml=jtWk(wd);q.key={main:s.words,sub:s.sub,tip:tipD,x:''};q.judge=a=>jtJudgeD(a,e,l,[s.say,s.words]);return q}
 /* dt, wdd, yr */
 const dd=jtRandDate(lv=='yr'),uk=Math.random()<.4,o=lv=='dt'?{m:dd.m,d:dd.d,uk}:lv=='wdd'?{m:dd.m,d:dd.d,wd:dd.wd,uk}:{y:dd.y,m:dd.m,d:dd.d,uk},s=jtDateSay(o,l);
 const e=lv=='dt'?{m:dd.m,d:dd.d}:lv=='wdd'?{wd:dd.wd,m:dd.m,d:dd.d}:{y:dd.y,m:dd.m,d:dd.d};
 q.exp=e;q.say=s.say;q.words=s.words;q.hn=lv=='wdd'?'hari & tanggalnya':'tanggalnya';q.kind='date';q.ph=(l=='en'||l=='zh'||l=='ja')?'mis. 3/5 = bulan/hari':'mis. 5/3 = hari/bulan';q.inm='text';
 q.show=lv=='dt'?dd.d+' '+JTID.mo[dd.m-1]:jtDateShow(dd.y,dd.m,dd.d,dd.wd,lv=='yr');
 if(dir=='B')q.html=jtCal(dd.y,dd.m,dd.d);q.ansHtml=jtCal(dd.y,dd.m,dd.d);
 q.key={main:s.words,sub:s.sub,tip:tipD,x:''};q.judge=a=>jtJudgeD(a,e,l,[s.say,s.words]);return q}
function jtCells(l,o){const cs=[];for(const lv of o.modes)for(const dir of (o.dir=='M'?['A','B']:[o.dir]))cs.push({k:'jt|'+l+'|'+lv+'|'+dir,l,lv,dir});return cs}
VGLG.forEach(l=>{VG['dt_'+l]={lg:l,pre:'jt|'+l+'|',modes:JTM,dirs:JTDIR,def:{n:10,r:200,modes:['h','hm','qh','dt'],dir:'M',inp:'v'},cells:o=>jtCells(l,o),make:c=>jtMake(c)}});
/* ===== gamedata6.js ===== */
/* Game suara — Penghitung Jepang 助数詞 (jcn). Murni, tanpa DOM. Pakai mesin games3.js; didaftarkan ke VG. Awalan global jc/JC.
   Bacaan dibangkitkan dari aturan perubahan bunyi (jcRd) + pengecualian per penggolong (ov = utama, al = lazim, db = diperdebatkan). */
const JCN=['','いち','に','さん','よん','ご','ろく','なな','はち','きゅう','じゅう'];
const JCHD={'は':'ばぱ','ひ':'びぴ','ふ':'ぶぷ','へ':'べぺ','ほ':'ぼぽ'};
const jcDk=(b,i)=>JCHD[b[0]]?JCHD[b[0]][i]+b.slice(1):b;
const JCG={um:'Umum',pp:'Pipih & panjang',bk:'Buku & jilid',ms:'Mesin & kendaraan',hw:'Hewan',rm:'Rumah & bangunan',wk:'Waktu & usia',mm:'Makan & minum',pk:'Pakaian & pasangan',bg:'Bunga & tumbuhan',tl:'Tulisan & cetak',ol:'Olahraga',al:'Alat & benda',uk:'Satuan ukur',lm:'Lain-lain'};
const JCGK=Object.keys(JCG);
const JCM={rd:'Bacaan angka + penggolong',cnt:'Benda + jumlah',obj:'Benda → penggolong',nan:'何〜 (berapa?)',fr:'Hanya yang sering (N5–N3)',irr:'Hanya bacaan tak beraturan'};
JCGK.forEach(g=>{JCM['g_'+g]='Kelompok: '+JCG[g]});
const JCDIR={A:'Dengar → ketik (mis. 3本)',B:'Lihat → ucapkan'};
/* jcA(id, kanji, kana, tipe, kelompok, level(5=N5…1=N1), arti, contoh 'nama|emoji|arti;…', catatan, opsi) — tipe: R biasa · K sokuon (ろっ) · Q sokuon (ろく) · H はひふへほ→ばぱ · F ふん/ぷん */
/* umum */
/* pipih & panjang */
/* buku */
/* mesin */
/* hewan */
/* rumah */
/* waktu & usia */
/* makan-minum */
/* pakaian & pasangan */
/* v7.72 tahap 2 */
/* bunga & tumbuhan */
/* tulisan & cetak */
/* olahraga */
/* alat & benda spesifik */
/* satuan ukur */
/* lain-lain */
JCC.find(c=>c.id=='tsu').kj=(()=>{const k={0:['幾つ'],10:['10','十']};for(let n=1;n<=9;n++)k[n]=[n+'つ',jaN(n)+'つ'];return k})();
/* indeks benda → penggolong yang sah */
const JCOBJ={};JCC.forEach(c=>c.ex.forEach(e=>{(JCOBJ[e[0]]=JCOBJ[e[0]]||[]).push(c.id)}));
/* ---- bacaan ---- */
function jcRd(c,n){const b=c.b,t=c.ty;let m;
 if(c.ov&&c.ov[n]!=null)m=c.ov[n];
 else if(n==0)m='なん'+(t=='H'?jcDk(b,0):t=='F'?jcDk(b,1):b);
 else if(t=='R')m=JCN[n]+b;
 else if(t=='H'||t=='F'){const p=jcDk(b,1);m=n==1?'いっ'+p:n==6?'ろっ'+p:n==8?'はっ'+p:n==10?'じゅっ'+p:n==3?'さん'+(t=='F'?p:jcDk(b,0)):n==4&&t=='F'?'よん'+p:JCN[n]+b}
 else m=n==1?'いっ'+b:n==6?(t=='K'?'ろっ':'ろく')+b:n==8?'はっ'+b:n==10?'じゅっ'+b:JCN[n]+b;
 const o=[{r:m,t:0}],add=(a,tt)=>(a||[]).forEach(r=>{if(!o.some(z=>z.r==r))o.push({r,t:tt})});
 if(!(c.ov&&c.ov[n]!=null)&&n&&t!='R'){if(n==8)add(['はち'+b],1);if(n==10)add(['じっ'+(t=='H'||t=='F'?jcDk(b,1):b)],1)}
 add(c.al&&c.al[n],1);add(c.db&&c.db[n],2);return o}
function jcKan(c,n){if(c.kj&&c.kj[n])return c.kj[n];const o=[];for(const k of [c.c].concat(c.cs||[])){if(n==0)o.push('何'+k,'なん'+k);else o.push(n+k,jaN(n)+k)}return o}
const jcIrr=c=>{for(let n=0;n<=10;n++)if(jcRd(c,n)[0].r!=(n?JCN[n]:'なん')+c.b)return true;return false};
/* ---- penilaian ---- */
function jcNorm(s){s=String(s==null?'':s).normalize('NFKC').replace(/[ヶヵケ]/g,'か').replace(/[\s。、，．,.！!？?「」『』・~〜]/g,'').replace(/(です|だよ)$/,'');return s.replace(/[ァ-ヶ]/g,ch=>String.fromCharCode(ch.charCodeAt(0)-96))}
const jcCache={};
function jcForms(c,n){const k=c.id+'|'+n;if(jcCache[k])return jcCache[k];const rd=new Map(),kj=new Set();
 jcRd(c,n).forEach(z=>{const s=jcNorm(z.r);if(!rd.has(s))rd.set(s,z.t)});jcKan(c,n).forEach(z=>kj.add(jcNorm(z)));return jcCache[k]={rd,kj}}
function jcAnySet(c){const k=c.id+'|any';if(jcCache[k])return jcCache[k];const s=new Set([jcNorm(c.c),jcNorm(c.b),jcNorm('何'+c.c)]);
 for(const x of [c.c].concat(c.cs||[]))s.add(jcNorm(x));if(c.ty=='H'||c.ty=='F')for(let i=0;i<2;i++)s.add(jcNorm(jcDk(c.b,i)));
 for(let n=0;n<=10;n++){const f=jcForms(c,n);f.rd.forEach((v,x)=>s.add(x));f.kj.forEach(x=>s.add(x))}return jcCache[k]=s}
/* cs = penggolong yang sah; n = 0..10 (0 = 何); mode A (kanji/angka saja) · B (bacaan; kanji hanya bila suara) · O (penggolong saja) */
function jcJudge(cs,n,mode,alts,how){for(const a of alts||[]){const s=jcNorm(a);if(!s)continue;
  for(const c of cs){
   if(mode=='O'){if(jcAnySet(c).has(s))return {ok:true,got:c.c+' ('+c.b+')',c};continue}
   const f=jcForms(c,n);
   if(mode=='A'){if(f.kj.has(s))return {ok:true,got:jcRd(c,n)[0].r,c}}
   else if(f.rd.has(s)||(how!='type'&&f.kj.has(s)))return {ok:true,got:jcRd(c,n)[0].r,c,tier:f.rd.get(s)}}}
 return {ok:false,got:null}}
/* ---- tampilan ---- */
function jcTab(c){let h='<div class=jctab>';for(let n=1;n<=10;n++){const r=jcRd(c,n),irr=r[0].r!=JCN[n]+c.b;h+=`<span class="jcc${irr?' irr':''}"><b>${n}</b> ${esc(r[0].r)}${r.length>1?'<small> / '+esc(r.slice(1).map(z=>z.r).join(' / '))+'</small>':''}</span>`}
 const w=jcRd(c,0);h+=`<span class="jcc${w[0].r!='なん'+c.b?' irr':''}"><b>何</b> ${esc(w[0].r)}${w.length>1?'<small> / '+esc(w.slice(1).map(z=>z.r).join(' / '))+'</small>':''}</span></div>`;
 return h+`<div class=jcex>${c.ex.map(e=>esc(e[1]+' '+e[0]+' ('+e[2]+')')).join(' · ')}</div>`}
function jcCells(o){const ms=o.modes||[],Q=['rd','cnt','obj','nan'].filter(m=>ms.includes(m));if(!Q.length)return[];
 const gs=JCGK.filter(g=>ms.includes('g_'+g)),D={rd:['A','B'],nan:['A','B'],cnt:['B'],obj:['B']},cs=[];
 for(const c of JCC){if(gs.length&&!gs.includes(c.g))continue;if(ms.includes('fr')&&c.lv<3)continue;if(ms.includes('irr')&&!jcIrr(c))continue;
  for(const md of Q)for(const dir of D[md]){if(o.dir!='M'&&o.dir!=dir)continue;cs.push({k:'jc|'+c.id+'|'+md+'|'+dir,cn:c.id,md,dir})}}
 return cs}
function jcMake(cell){const c=JCI[cell.cn];if(!c)return null;const md=cell.md,dir=cell.dir,n=md=='rd'||md=='cnt'?vgRi(1,10):0,R=jcRd(c,n),r0=R[0].r;
 const q={L:'ja',dir,kind:'jc',cell:c.c+' · '+JCM[md]},kd=c.kj&&c.kj[n],k=n?(kd?kd[1]||kd[0]:jaN(n)+c.c):(kd?kd[0]:'何'+c.c),dg=n?(kd?kd[0]:n+c.c):k;
 q.say=md=='obj'?c.b:r0;q.words=md=='obj'?c.b:r0;q.exp={c:c.id,n,md};
 const al=R.filter(z=>z.t==1).map(z=>z.r),db=R.filter(z=>z.t==2).map(z=>z.r);
 let tip=c.nt;if(jcIrr(c))tip+=(tip?' ':'')+'Perhatikan perubahan bunyi (merah di tabel).';
 q.ansHtml=jcTab(c);
 q.key={main:md=='obj'?c.c+' ('+c.b+') — '+c.m:k+' = '+r0,sub:(md=='obj'?'':c.c+' ('+c.b+') — '+c.m)+(al.length?' · Lazim: '+al.join('・'):'')+(db.length?' · Diperdebatkan: '+db.join('・'):''),tip,x:''};
 if(md=='rd'||md=='nan'){q.show=dg;q.hn=md=='nan'?'bacaan 何〜':'bilangan + penggolongnya';
  if(dir=='A'){q.ph=md=='nan'?'mis. 何本':'mis. 3本';q.inm='text';q.judge=(a,h)=>jcJudge([c],n,'A',a,h)}
  else{q.ph='ketik hiragana, mis. '+(md=='nan'?'なんぼん':'さんぼん');q.inm='text';q.judge=(a,h)=>jcJudge([c],n,'B',a,h)}
  return q}
 const e=vgPick(c.ex),cs=(JCOBJ[e[0]]||[c.id]).map(i=>JCI[i]);if(cs.indexOf(c)>0){cs.splice(cs.indexOf(c),1);cs.unshift(c)}
 q.noBig=true;q.hn=md=='obj'?'penggolongnya':'jumlah + penggolongnya';
 q.show=e[1]+(md=='cnt'?' ×'+n:'');
 q.html=`<div class=jcem>${md=='cnt'?esc(e[1].repeat(n)):esc(e[1])}</div><div class=jcob>${esc(e[0])} <small>(${esc(e[2])})</small>${md=='cnt'?' × '+n:''}</div>`;
 if(cs.length>1)q.key.tip+=(q.key.tip?' ':'')+'Penggolong lain yang juga sah untuk benda ini: '+cs.filter(z=>z!==c).map(z=>z.c).join('・')+'.';
 if(md=='obj'){q.ph='mis. 本 / ほん';q.judge=(a,h)=>jcJudge(cs,0,'O',a,h)}
 else{q.ph='ketik hiragana, mis. '+r0;q.judge=(a,h)=>jcJudge(cs,n,'B',a,h)}
 return q}
VG.jcn={lg:'ja',pre:'jc|',modes:JCM,dirs:JCDIR,def:{n:10,r:200,modes:['rd','cnt','obj','fr'],dir:'M',inp:'v'},cells:o=>jcCells(o),make:c=>jcMake(c)};
