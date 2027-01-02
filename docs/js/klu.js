/* Vortaro 9.39.0: satu cara menampilkan petunjuk (clue) di flashcard, kosakata dan grammar.
   Data mentahnya tetap teks bebas (kolom catatan kosakata, clue_kosakata.json, grammar_ciri, grammar_tertukar). Di sini teks itu diurai:
   n nuansa · c contoh · b kata lain yang rawan tertukar {w,a} · l info lain {k,v} (lawan, kata sifatnya, …).
   Depan: hanya yang membantu memilih jawaban, tanpa membocorkan jawabannya. Belakang: semua, tersusun. Tes: test_klu.js */
const KLU_S={zh:/[㐀-鿿]/,ja:/[㐀-鿿぀-ヿ]/,ko:/[가-힣ㄱ-ㆎ]/,ru:/[Ѐ-ӿ]/,ar:/[؀-ۿ]/};
const kluArt=s=>String(s).toLowerCase().trim().replace(/^(?:der\/die|der|die|das|dem|den|de|het|een|ein|eine|to|sich|zich|the|a|an|le|la|les|el|los|las|o|os|as|un|une|una|um|uma)\s+|^l[’']/,'').trim();
const kluBesar=s=>{s=String(s).trim();return s&&s[0].toLowerCase()!=s[0].toUpperCase()?s[0].toUpperCase()+s.slice(1):s};
const KLU_V={};
/* kumpulan kata satu bahasa, untuk tahu sisi mana dari «X = Y» yang bahasa asing */
function kluKata(L){if(KLU_V[L])return KLU_V[L];const s=new Set();try{for(const c of D.C)for(const e of c[3][L]||[])String(e[0]).split(/[\/・]/).forEach(w=>s.add(kluArt(w)))}catch(e){}return KLU_V[L]=s}
function kluAsing(t,L){t=String(t).replace(/[«»"“”'.。!?]/g,'').trim();if(!t)return false;if(KLU_S[L])return KLU_S[L].test(t);const V=kluKata(L);return V.has(t.toLowerCase())||V.has(kluArt(t))||t.split(/\s*[,\/]\s*/).every(x=>V.has(kluArt(x)))}
/* potongan awal kata kartu: dipakai mengenali contoh dan mencegah bocor */
function kluAkar(w){return kluArt(w).split(/[^\p{L}\p{M}]+/u).filter(x=>x.length>=3).map(x=>x.slice(0,Math.max(3,Math.ceil(x.length*.6))))}
function kluMuat(t,w,L){if(KLU_S[L])return KLU_S[L].test(t);const a=kluAkar(w),k=String(t).toLowerCase().split(/[^\p{L}\p{M}]+/u);if(!a.length){const x=kluArt(w);return k.includes(x)}return k.some(x=>a.some(s=>x.startsWith(s)))}
function kluPotong(t){const o=[];let d=0,b='';const s=[...String(t).replace(/\s+/g,' ').trim()];
 s.forEach((c,i)=>{b+=c;if('(（'.includes(c))d++;else if(')）'.includes(c))d=Math.max(0,d-1);if(d)return;
  const n=s[i+1],m=s[i+2];if(';；'.includes(c)||'。！？'.includes(c)||('.!?'.includes(c)&&n==' '&&m&&m!='='&&!/(?:^|[\s(])(?:mis|dll|dsb|dst|bhs|spt|adj|adv|no|st|av|dr|p|note)\.$/i.test(b))){o.push(b);b=''}});if(b.trim())o.push(b);
 return o.map(x=>x.replace(/[;；.。\s]+$/,'').trim()).filter(Boolean)}
/* 9.50.0: satu poin = satu baris. Penjelasan yang terdiri dari beberapa kalimat (atau dipisah «;») dipecah; isi kurung dan kutipan utuh.
   Potongan yang sangat pendek («Salah.») menempel ke kalimat berikutnya. Dipakai semua keterangan di kartu dan di Materi. */
function kluPoin(t){const s=String(t==null?'':t).replace(/[ \t]+/g,' ').trim(),o=[];let d=0,b='';const A=[...s],put=()=>{const x=b.trim();if(x)o.push(x);b=''};
 A.forEach((c,i)=>{if(c=='\n'){put();return}b+=c;if('(（«「“['.includes(c))d++;else if(')）»」”]'.includes(c))d=Math.max(0,d-1);if(d)return;const n=A[i+1],m=A[i+2];if(n!=' '&&!'。！？'.includes(c))return;
  if(';；'.includes(c)){b=b.slice(0,-1);put()}
  else if('。！？'.includes(c)||'.!?'.includes(c)&&A[i-1]!='.'&&A[i+1]==' '&&m&&!/[\p{Ll}=→+.…,/]/u.test(m)&&!/(^|[\s(])(?:\p{L}|\d+|mis|dll|dsb|dst|bhs|spt|no|hlm|vs|qn|qc|sb|jmd|etw|iem)\.$/iu.test(b))put()});put();
 for(let i=0;i<o.length-1;i++)if(o[i].length<9||/[:,]$/.test(o[i])){o[i+1]=o[i]+' '+o[i+1];o.splice(i--,1)}
 return o.map(kluBesar1)}
const kluBesar1=s=>/^\p{Ll}\p{L}* /u.test(s)&&!/[=→:+]/.test(s)&&kluIndo(s)>=.3?kluBesar(s):s;
const kluBaris=t=>{const P=kluPoin(t);return P.length<2?esc(t):P.map(x=>`<span class=poin>${esc(x)}</span>`).join('')};
/* teks polos di elemen yang sudah jadi; elemen yang berisi sorotan tidak disentuh */
const kluPecahEl=e=>{if(e&&!e.children.length){const t=e.textContent;if(kluPoin(t).length>1)e.innerHTML=kluBaris(t.trim())}};
/* kata Indonesia = kata yang muncul di arti kartu, ditambah kata tugas; dipakai membedakan keterangan dari contoh */
let KLU_I=null;function kluIndo(t){if(!KLU_I){KLU_I=new Set('yang dan atau juga untuk bisa dengan bukan berarti kata dari di ke pada lebih sangat secara biasanya hanya tanpa dalam oleh karena jika tetapi sering memakai dipakai bentuk jamak tunggal maskulin feminin adalah seperti'.split(' '));try{for(const c of D.C)(String(c[2]).toLowerCase().match(/\p{L}+/gu)||[]).forEach(x=>{if(x.length>2)KLU_I.add(x)})}catch(e){}}
 const a=String(t).toLowerCase().match(/\p{L}+/gu)||[];return a.length?a.filter(x=>KLU_I.has(x)).length/a.length:1}
const KLU_L=/^(lawan(?:nya)?|lawan kata|kata (?:kerja|sifat|benda|keterangan)(?:nya)?|nomina(?:nya)?|verba(?:nya)?|jamak(?:nya)?|perfekt|santai|sopan|lisan|formal|sehari-hari|lebih (?:sopan|santai|sederhana|formal|umum)|sinonim|singkatan(?:nya)?|perempuan|laki-laki|betina|jantan|untuk (?:perempuan|laki-laki))$/i;
function kluUrai(t,L,w){const r={n:[],c:[],b:[],l:[]};if(!t)return r;const SC=KLU_S[L],sama=x=>kluArt(x)==kluArt(w)||String(w).split('・').some(y=>y==x.trim()),kecil=a=>/^\p{Lu}\p{Ll}/u.test(a)?a[0].toLowerCase()+a.slice(1):a;
 const beda=(x,a)=>{x=x.replace(/^(?:beda(?: dari| dengan)?|bandingkan)\s+/i,'').trim();a=kecil(a.replace(/[«»]/g,'').trim());if(x&&a&&x.toLowerCase()==a.toLowerCase())return;if(x&&a&&!sama(x)){if(!r.b.some(y=>y.w==x&&y.a==a))r.b.push({w:x,a})}else if(a)r.n.push(a)};
 /* «Menggantungkan, = 吊る: 服を吊るす» → keterangan, kata yang sama artinya, lalu contohnya */
 if(SC)t=String(t).replace(/(^|[,;])\s*=\s*([^:;,]+)(?::\s*([^;]+))?/g,(m,a,x,c)=>SC.test(x)?(a?'; ':'')+'sama dengan '+x.trim().replace(/\.$/,'')+(c?'; contoh: '+c.trim().replace(/\.$/,''):''):m);
 const P=kluPotong(t),berpola=P.some(s=>(SC?sama(s.split(' ')[0]):s.split(' ')[0]===String(w).replace(/^(?:der|die|das|de|het|el|la|los|las|le|o|a)\s+/,''))&&/^\S+ [^=:]+$/.test(s)),kep=[],utuh=new Set();
 for(let s of P){let m;
  /* «A (B: X)» dengan X bahasa asing: keterangan A, lalu B = X; dulu terpotong di dalam kurung */
  if((m=/^([^():：]{3,}?)\s*\(([^():：]{2,40})[:：]\s*([^()]+)\)$/.exec(s))&&(SC?SC.test(m[3])&&!SC.test(m[2]):kluAsing(m[3],L))){r.n.push(m[1]);r.l.push({k:kluBesar(m[2]),v:m[3].trim()});continue}
  if(m=/^penulisan (kana|kanji) dari kata yang sama dengan (.+?)(?:, artinya sama)?$/i.exec(s)){r.n.push('Ditulis dengan '+m[1].toLowerCase());r.l.push({k:'Bentuk lain',v:m[2]});continue}if(/^artinya sama$/i.test(s))continue;
  if((m=/^(beda|mirip|sama dengan|sinonim)\s+([^:=]+)$/i.exec(s))&&(SC?SC.test(m[2])&&!/\p{Script=Latin}{3}/u.test(m[2]):kluAsing(m[2],L))){r.l.push({k:/^beda/i.test(m[1])?'Bedakan':'Mirip',v:m[2].trim()});continue}
  if(m=/^lawan(?:nya)?\s*«[^»]*»\s*[:=]\s*(.+)$/i.exec(s)){r.l.push({k:'Lawan',v:m[1]});continue}
  if(m=/^(?:untuk\s+)?«([^»]+)»\s*[:=]\s*(.+)$/i.exec(s)){beda(m[2],m[1]);continue}
  if(m=/^(?:beda(?: dari| dengan)?|bandingkan)\s+(.+?)\s*[:=]\s*(.+)$/i.exec(s)){beda(m[1],m[2]);continue}
  if(m=/^(.+?)\s+=\s+(.+)$/.exec(s)){const a=m[1].trim(),b=m[2].trim(),q=/^([^:]+):\s+(.+)$/.exec(a);
   if(sama(a))s=b;
   else if(q){r.l.push({k:q[1],v:q[2]+' = '+b});continue}
   else{const ka=kluAsing(a,L),kb=kluAsing(b,L);
    if(KLU_L.test(a)){r.l.push({k:a,v:b});continue}
    if(ka&&(!kb||!SC)&&!/\s=\s/.test(b)){if(!SC&&kluMuat(a,w,L)&&/\s/.test(kluArt(a)))r.l.push({k:a,v:b,t:1});else beda(a,b);continue}
    if(kb&&!ka&&!(SC&&!/\p{Script=Latin}/u.test(a))){if(kluMuat(b,w,L)&&!SC)r.l.push({k:b,v:a,t:1});else beda(b,a);continue}
    r.l.push({k:a,v:b,t:1});continue}}
  const sc=SC&&/^([^㐀-鿿぀-ヿ가-힣Ѐ-ӿ؀-ۿ]+)[:：]\s*(.*)$/.exec(s),m2=sc&&SC.test(sc[2])?sc:/^(.+?)[:：]\s*(.+)$/.exec(s);
  if(m2){const a=m2[1].trim(),b=m2[2].trim();
   if(KLU_L.test(a)){if(SC?SC.test(b):kluIndo(b)<.5||kluAsing(b,L))r.l.push({k:a,v:b});else r.n.push(s);continue}
   if(/^(?:contoh|mis(?:alnya)?\.?)$/i.test(a)){r.c.push(b);continue}
   if(sama(a)){r.n.push(b);continue}
   const V=kluKata(L).has(b.toLowerCase())||kluKata(L).has(kluArt(b));
   if(SC?SC.test(b)&&!b.includes(w)&&!kluAkar(w).some(x=>b.startsWith(x))&&(V||(L=='ar'||L=='ru')&&!/\s/.test(b)):V&&!kluMuat(b,w,L)){beda(b,a);continue}
   if(SC?SC.test(b):kluMuat(b,w,L)&&kluIndo(b)<.7||kluIndo(b)<.34){if(r.n.length&&a.split(' ').length<=3){r.l.push({k:a,v:b});continue}if(!/\s|\//.test(a))kep.push([a,b]);r.n.push(a);utuh.add(a);r.c.push(b);continue}}
  /* «kata arti; kata lain arti» tanpa tanda sama dengan */
  if(/^\+ /.test(s)){r.l.push({k:'Pola',v:w+' '+s});continue}
  if(sama(s.split(' ')[0])&&/^\S+ ?[+↔]|[…~]/.test(s)||/^\S+(?: \S{1,4})? \+ /.test(s)){r.l.push({k:'Pola',v:s});continue}
  if(berpola||SC&&SC.test(s.split(' ')[0])){let i=s.indexOf(' ');if(SC){const q=s.split(' '),z=q.findIndex(x=>!SC.test(x));if(z>0)i=q.slice(0,z).join(' ').length}if(i>0){const a=s.slice(0,i),b=s.slice(i+1);if(sama(a)&&(SC||kluIndo(b)>0)){r.n.push(b);continue}if(kluAsing(a,L)&&kluIndo(b)>=.3){beda(a,b);continue}}}
  if(SC?!/\p{Script=Latin}/u.test(s):kluMuat(s,w,L)&&kluIndo(s)==0){r.c.push(s);continue}
  r.n.push(s)}
 if(kep.length>1)for(const[a,b]of kep){r.n=r.n.filter(x=>x!=a);r.c=r.c.filter(x=>x!=b);r.l.push({k:a,v:b})}
 const N=[];for(let x of r.n){const ut=utuh.has(x);x=x.replace(/\s*\/\s*/g,' / ').replace(/^[,:=\s]+/,'').trim();if(!x)continue;if(N.length&&!ut&&x.split(' ').length<=3&&!/[:(]/.test(x)&&N[N.length-1].length+x.length<70&&!/^[«\p{Lu}]{2}/u.test(x))N[N.length-1]+=', '+kecil(x);else N.push(kluBesar(x))}
 r.n=[...new Set(N)];return r}
/* nuansa yang hanya mengulang arti kartu tidak perlu ditampilkan */
function kluUlang(t,arti){const f=x=>(String(x).toLowerCase().match(/\p{L}+/gu)||[]).filter(y=>!/^(?:dan|atau|yang|juga|untuk|sesuatu)$/.test(y)),a=f(t),b=new Set(f(arti));return!a.length||a.every(x=>b.has(x))}
/* teks membocorkan jawaban? Kata lain dalam aksara asing boleh tampil, asal tidak berbagi huruf dengan jawabannya */
const kluPolos=x=>String(x||'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
function kluBocor(x,L,w,bc){if(KLU_S[L]){const run=String(x).match(new RegExp(KLU_S[L].source+'+','g'))||[],H=new Set([...String(w)].filter(c=>!/[\u064B-\u0652ぁ-んー・\s]/.test(c)));
  if(run.some(q=>q.includes(w)||w.includes(q)||(L=='zh'||L=='ja'||L=='ko'?[...q].some(c=>H.has(c)):kluPolos(q).slice(0,3)==kluPolos(w).slice(0,3))))return true;
  const b=new Set(kluPolos(bc).split(/[^a-z]+/).filter(y=>y.length>=3));return b.size>0&&kluPolos(x).split(/[^a-z]+/).some(y=>b.has(y))}
 return kluMuat(x,w,L)||kluAkar(w).some(s=>s.length>3&&String(x).toLowerCase().includes(s))}
/* kata lain di bahasa yang sama dengan arti yang sama persis */
let KLU_D=null;function kluSaudara(c,L,w){if(!KLU_D){KLU_D=new Map();for(const x of D.C){const k0=fcxKey(x[2]);for(const l in x[3])for(const e of x[3][l]){const k=l+'|'+k0;(KLU_D.get(k)||KLU_D.set(k,[]).get(k)).push(e[0])}}}
 const o=[],sm=kluArt(w);for(const x of(c[3][L]||[]).map(e=>e[0]).concat(KLU_D.get(L+'|'+fcxKey(c[2]))||[]))if(kluArt(x)!=sm&&!o.includes(x))o.push(x);return o.filter(x=>!String(x).split('/').slice(1).length||!o.includes(x.split('/')[0]))}
/* depan kartu kosakata: nuansanya, lalu kata mirip yang BUKAN jawabannya */
function kluDepan(t,L,w,arti,bc,lain){const u=kluUrai(t,L,w),bocor=x=>kluBocor(x,L,w,bc);
 const n=u.n.map(x=>bocor(x)?x.replace(/\s*[(（][^)）]*[)）]/g,'').trim():x).filter(x=>x&&!bocor(x)&&!kluUlang(x,arti)).slice(0,2);
 const b=u.b.filter(x=>x.a.length<=60&&!kluBocor(x.w,L,w,'')&&!kluBocor(x.a,L,w,'')).slice(0,n.length?1:2);
 const d=b.length?[]:(lain||[]).filter(x=>String(x).length<=24).slice(0,3);
 if(!n.length&&!b.length&&!d.length)return'';
 return`<div class="klu kluf"><span class=klul>Petunjuk</span>${n.map(x=>`<p>${esc(x)}</p>`).join('')}${b.map(x=>`<p class=klub>Kalau ${esc(x.a)}: <b>${esc(x.w)}</b></p>`).join('')}${d.length?`<p class=klub>Bukan ${d.map(x=>`<b>${esc(x)}</b>`).join(', ')}</p>`:''}</div>`}
/* belakang kartu kosakata: nuansa, contoh, lalu kata yang rawan tertukar */
function kluBelakang(t,L,w,lain,arti){const u=kluUrai(t,L,w),sdh=new Set(u.b.map(x=>x.w)),sr=(lain||[]).filter(x=>!sdh.has(x)&&!u.l.some(y=>y.v.includes(x))).slice(0,4),brs=(k,h)=>`<div class=klur><span>${k}</span><div>${h}</div></div>`;
 const h=u.n.filter(x=>!arti||!kluUlang(x,arti)).map(x=>`<p>${esc(x)}</p>`).join('')+u.c.slice(0,2).map(x=>brs('Contoh',`<i lang=${L} dir=auto>${esc(x)}</i>`)).join('')+u.b.slice(0,4).map(x=>brs('Bedakan',`<b lang=${L}>${esc(x.w)}</b>: ${esc(x.a)}`)).join('')+u.l.slice(0,4).map(x=>x.t?brs('Catatan',`<b>${esc(x.k)}</b> = ${esc(x.v)}`):brs(esc(kluBesar(x.k)),esc(x.v))).join('')+(sr.length?brs('Arti mirip',sr.map(x=>`<b lang=${L}>${esc(x)}</b>`).join(', ')):'');
 return h?`<div class=klu>${h}</div>`:''}
/* 9.63.0: sisi belakang flashcard. Yang terlihat hanya nuansa (paling banyak 2 baris), kata yang rawan tertukar, dan kata yang artinya mirip; sisanya ke lipatan «Catatan» (.kluc) */
function kluKartu(t,L,w,lain,arti){const u=kluUrai(t,L,w),b=x=>`<b lang=${L} dir=auto>${esc(x)}</b>`,br=(k,h)=>`<p class=klk><span>${k}</span> ${h}</p>`,sdh=new Set(u.b.map(x=>x.w)),sm=u.l.filter(x=>x.k=='Mirip').map(x=>x.v),l=u.l.filter(x=>x.k!='Mirip');
 const sr=[...new Set(sm.concat((lain||[]).filter(x=>!sdh.has(x)&&!u.l.some(y=>y.v.includes(x)))))].slice(0,3),n=u.n.filter(x=>!arti||!kluUlang(x,arti)).map(x=>`<p>${esc(x)}</p>`),bd=u.b.map(x=>br('Beda dari',`${b(x.w)}: ${esc(x.a)}`));
 const ln=u.c.map(x=>br('Contoh',`<span lang=${L} dir=auto class=klx>${esc(x)}</span>`)).concat(l.map(x=>x.t?`<p class=klk>${/\p{Script=Latin}/u.test(x.k)&&!KLU_S[L]?b(x.k):esc(x.k)} = ${esc(x.v)}</p>`:br(esc(kluBesar(x.k)),esc(x.v))));
 const at=n.slice(0,2).concat(bd.slice(0,2)),sisa=n.slice(2).concat(bd.slice(2),ln);if(sisa.length==1&&at.length<3)at.push(sisa.pop());if(sr.length)at.push(br('Arti mirip',sr.map(b).join(', ')));
 return(at.length?`<div class="klu klut">${at.join('')}</div>`:'')+(sisa.length?`<div class=kluc data-n=${sisa.length}>${sisa.join('')}</div>`:'')}
const kluRingkas=(t,L,w)=>{const u=kluUrai(t,L,w);return u.n[0]||(u.b[0]?'bukan '+u.b[0].w+' ('+u.b[0].a+')':String(t))};
/* ---------- grammar ---------- */
const kluPola=g=>(String(g[4])+' '+String(g[6]||'')).toLowerCase().split(/[^\p{L}\p{M}]+/u).filter(x=>x.length>=2);
/* penjelasan kelompok tertukar, tanpa nama polanya sendiri di depan */
function kluKet(n){n=String(n||'').trim();if(/…$/.test(n))return'';return kluBesar(n.replace(/[;.\s]+$/,''))}
function kluKetDepan(g,n){n=kluKet(n).replace(/^[^:=]{1,40}\s*[:=]\s+/,'');if(!n||n.length>90||/^versi/i.test(n))return'';const L=g[1];if(KLU_S[L]&&KLU_S[L].test(n))return'';
 kluIndo('');const P=new Set(kluPola(g).filter(x=>!KLU_I.has(x)&&!/^(?:verba|nomina|objek|subjek|kala|kalimat|klausa|modal|genetiv|dativ|akusatif)$/.test(x)));
 if(n.toLowerCase().split(/[^\p{L}\p{M}]+/u).some(x=>x.length>=2&&P.has(x))||/[→+]|\s-\S/.test(n)||kluUlang(n,g[5]))return'';const ta=(n.toLowerCase().match(/\p{L}{3,}/gu)||[]),tb=new Set(String(g[5]).toLowerCase().match(/\p{L}{3,}/gu)||[]);if(ta.filter(x=>tb.has(x)).length>ta.length*.6)return'';return kluBesar(n)}
function kluGDepan(g){if(!g||(S.o.jb||'on')=='off')return'';const o=[];
 if(typeof jbOn=='function'&&jbOn(g))o.push(...JB[g[0]][0]);
 else{try{for(const i of KM[g[0]]||[])for(const[s,n]of TX.K[i][1])if(txK(s)==g[0]){const x=kluKetDepan(g,n);if(x&&!o.includes(x))o.push(x)}const r=txT(g[0]).find(x=>/^reg\./.test(x));if(r&&!/neutral|netral|umum/i.test(r+txL(r)))o.push('Ragam: '+String(txL(r)).toLowerCase())}catch(e){}}
 const sd=o.length>1?[]:kluGSama(g);
 return o.length||sd.length?`<div class="klu kluf klug"><span class=klul>Petunjuk</span>${o.length?`<p>${o.slice(0,3).map(x=>`<span class=gzbc>${esc(x)}</span>`).join('')}</p>`:''}${sd.length?`<p class=klub>Bukan ${sd.map(x=>`<b>${esc(x)}</b>`).join(', ')}</p>`:''}</div>`:''}
/* pola lain yang teks fungsinya persis sama: tanpa ini soalnya tidak bisa dibedakan */
let KLU_G=null;function kluGSama(g){const f=x=>x[1]+'|'+String(x[5]).toLowerCase().replace(/[^\p{L}]+/gu,' ').trim();if(!KLU_G){KLU_G=new Map();for(const x of D.G){const k=f(x);(KLU_G.get(k)||KLU_G.set(k,[]).get(k)).push(x)}}
 const jd=x=>String(x[4]).replace(/#\d+$/,'').trim(),me=jd(g);if(!String(g[5]).trim())return[];return[...new Set((KLU_G.get(f(g))||[]).filter(x=>x!==g).map(jd))].filter(x=>x!=me&&x.length<=26&&!x.includes(me)&&!me.includes(x)).slice(0,3)}
/* belakang, selain Jepang (Jepang: jbBack): kartu dalam kelompok tertukar yang sama; yang sedang dipelajari dulu */
function kluGBelakang(g){if(!g||g[1]=='ja'||(S.o.jb||'on')=='off')return'';const o=new Map();let me='';
 try{for(const i of KM[g[0]]||[]){for(const[s,n]of TX.K[i][1]){const k=txK(s);if(!k||!GK[k])continue;if(k==g[0]){me=me||kluKet(n);continue}if(!o.has(k))o.set(k,kluKet(n))}}}catch(e){return''}
 if(!o.size)return'';const A=[...o].sort((a,b)=>jbLearning(b[0])-jbLearning(a[0])),br=([k,n])=>`<div class=gzbr><b data-a=gopen data-k="${esc(k)}">${esc(GK[k][4])}</b> <small>${esc(GK[k][2])}</small><div class=gzbs>${kluBaris(n||GK[k][5])}</div></div>`;
 return`<details class="gzd gzbk"${A.some(x=>jbLearning(x[0]))?' open':''}><summary><span class=flj>Jangan tertukar <i>${A.length}</i></span></summary>${me?`<div class="gzbr me"><b>${esc(g[4])}</b> <small>kartu ini</small><div class=gzbs>${kluBaris(me)}</div></div>`:''}${A.slice(0,3).map(br).join('')}${A.length>3?`<details class=gzbo><summary>${A.length-3} pola lain</summary>${A.slice(3).map(br).join('')}</details>`:''}</details>`}
/* petunjuk disisipkan tepat sebelum baris ajakan, yaitu sesudah soal dan artinya */
const kluSisip=(h,x)=>{if(!x)return h;const i=h.lastIndexOf('<div class=fchint>');return i<0?h+x:h.slice(0,i)+x+h.slice(i)};
const kluSisipB=(h,x)=>{if(!x)return h;const i=h.indexOf('<details class=gzd>');return i<0?h+x:h.slice(0,i)+x+h.slice(i)};

/* ---------- 9.42.0: urutan sisi belakang kartu grammar, sama untuk semua bahasa ----------
   soal → nama + rumus + kapan dipakai + satu keterangan (satu kotak) → lipatan: contoh lain, catatan, jangan tertukar, polyglot (9.63.0).
   Dulu keterangannya terlipat di bawah contoh, dan belasan contoh mendorong semuanya ke bawah. */
/* 9.43.0: penjelasan dari sudut pandang orang Indonesia, di kotak kartu dan di Materi */
const gpovHtml=k=>typeof GPOV!='undefined'&&GPOV[k]?`<div class="gkr gkp"><span class=gkh>Bagi orang Indonesia</span><div class=gkpt>${kluBaris(GPOV[k])}</div></div>`:'';
/* 9.63.0: satu bentuk lipatan untuk semua bagian tambahan di sisi belakang. Yang dibuka tetap terbuka selama kartu itu masih tampil */
let flB={k:'',s:new Set()};const flK=k=>{if(flB.k!=k)flB={k,s:new Set()};return flB.s};
function flBuat(k,id,j,n,sub,isi){const d=document.createElement('details');d.className='gzd fl';d.dataset.fl=id;if(flK(k).has(id))d.setAttribute('open','');d.innerHTML=`<summary><span class=flj>${j}${n?` <i>${n}</i>`:''}</span>${sub?`<small>${sub}</small>`:''}</summary><div class=fli></div>`;const w=d.lastChild;isi.forEach(x=>w.append(x));return d}
if(typeof document!='undefined'&&document.addEventListener){document.addEventListener('toggle',e=>{const d=e.target;if(d&&d.dataset&&d.dataset.fl)flB.s[d.open?'add':'delete'](d.dataset.fl)},true);
 document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('[data-gmatur]');if(b){const x=b.closest('.gmx').classList.toggle('atur');b.textContent=x?'Selesai':'Atur contoh'}})}
const flKumpul=(k,D)=>{const w=document.createElement('div');w.className='flg';D.filter(Boolean).forEach(x=>w.append(x));return w.children.length?w:null};
/* judul lipatan polyglot memberi cuplikan, supaya isinya terlihat tanpa dibuka */
function flPg(k,S0){if(!S0.length)return null;const p=S0[0],q=[...p.querySelectorAll('.pgk:not(.pgp) .pgr')].slice(0,2).map(r=>{const b=r.querySelector('.pgi b');return b?`${esc(r.querySelector('.pgl').textContent)} <b lang="${esc(b.lang)}">${esc(b.textContent)}</b>`:''}).filter(Boolean),aw=p.querySelector('.pgp'),g=GK[k];
 const sub=g?esc((p.querySelector('.pgs')||{textContent:''}).textContent):q.length?q.join(', ')+(aw?'. Ada yang menipu':''):'Awas, mirip tetapi beda arti';S0.forEach(x=>{const j=x.querySelector('.pgj');if(j)j.remove();x.classList.add('pgf')});return flBuat(k,'pg','Useful for polyglot',0,sub,S0)}
/* kalimat yang sama dengan soal atau dengan contoh sebelumnya dibuang; 5 dulu, sisanya satu lipatan lagi */
function flContoh(k,ex,gm,soal){const nr=e=>{const x=(e.querySelector('.g1')||e.querySelector('.eo')||e).cloneNode(true);x.querySelectorAll('rt,rp,.spk,button').forEach(y=>y.remove());return x.textContent.replace(/[^\p{L}\p{N}]/gu,'').toLowerCase()},ada=new Set(soal?[soal.toLowerCase()]:[]);
 const A=ex.concat(gm?[...gm.querySelectorAll('.gmr')]:[]).filter(e=>{const x=nr(e);if(x&&ada.has(x)){e.remove();return false}ada.add(x);return true}),bt=gm&&gm.querySelector(':scope>.btns');if(!A.length)return null;
 const w=document.createElement('div');w.className='gmx flx';const n=A.length>7?5:A.length;A.slice(0,n).forEach(x=>w.append(x));if(A.length>n){const d=document.createElement('details');d.className='fls';d.innerHTML=`<summary>${A.length-n} contoh lagi</summary>`;A.slice(n).forEach(x=>d.append(x));w.append(d)}if(bt)w.append(bt);return flBuat(k,'ex','Contoh lain',A.length,'',[w])}
/* kosakata: kata → nuansa → kalimat contoh → lipatan (bentuk, catatan, contoh lain, polyglot) */
function vkTata(h,k){if(typeof document=='undefined'||!document.createElement)return h;const R=document.createElement('div');R.innerHTML=h;const G=R.querySelector(':scope>.grid');if(!G)return h;const bt=[],ct=[];
 for(const p of G.querySelectorAll('.r.fx'))if(p.querySelector('.vbw')){const w=p.querySelector('.vbw');w.classList.remove('cz');p.remove();bt.push(w)}
 for(const p of G.querySelectorAll('.kluc')){p.remove();ct.push(p)}
 const pg=[...G.querySelectorAll('section.pg')];pg.forEach(x=>x.remove());const gm=R.querySelector(':scope>.gmx'),ada=gm&&gm.querySelector('.gmr');
 const w=flKumpul(k,[ada?flContoh(k,[],gm,(R.querySelector('.gzps .gzc:not(.gzans)')||{textContent:''}).textContent.replace(/[^\p{L}\p{N}]/gu,'')):null,ct.length?flBuat(k,'ct','Catatan',ct.reduce((a,x)=>a+ +x.dataset.n,0),'',ct):null,bt.length?flBuat(k,'bt','Bentuk kata',0,'',bt):null,flPg(k,pg)]);if(ada)gm.remove();if(w)G.after(w);return R.innerHTML}
const GKLV=/^(?:Level|Alasan level|Sumber)\s*:/i;
function gkTata(h,k){if(typeof document=='undefined'||!document.createElement)return h;const R=document.createElement('div');R.innerHTML=h;const t=R.querySelector('.gzt1');if(!t)return h;const P=t.parentElement,A=[...P.children],cr=s=>A.filter(e=>e.matches(s)),el=(c,x)=>{const e=document.createElement('div');e.className=c;if(x!=null)e.innerHTML=x;return e};
 const A00=GK[k]&&GK[k][2]=='A0',box=el('gkb'),gb=el('gkl'),hr=R.querySelector(':scope>hr');box.append(t);cr('.gzp').forEach(e=>{const w=el('gkr','<span class=gkh>'+(GK[k]&&GK[k][2]=='A0'?'Bunyi':'Rumus')+'</span>');w.append(e);box.append(w)});
 /* satu judul «Kapan dipakai» untuk semua barisnya; baris yang hanya mengulang judul kartu dibuang */
 {let w=null;const jd=t.textContent.toLowerCase(),F=cr('.gzf');F.forEach(e=>{const x=e.textContent.trim();if(!x||F.length>1&&/^=/.test(x)&&jd.includes(x.slice(1).trim().toLowerCase()))return e.remove();
  if(!w){w=el('gkr','<span class=gkh>'+(A00?'Aturan':'Kapan dipakai')+'</span>');box.append(w)}kluPecahEl(e);w.append(e)})}cr('.gzk').forEach(e=>box.append(e));
 const kt=cr('details.gzd').filter(e=>!e.classList.contains('gzbk')),N=kt.flatMap(d=>[...d.querySelectorAll('.gnt')]).filter(n=>{const g=n.querySelector('.gl'),x=(g?n.textContent.slice(g.textContent.length):n.textContent).trim();return x&&!GKLV.test(x)});kt.forEach(d=>d.remove());
 /* keterangan kartu yang tidak ditampilkan oleh fungsi bahasanya (Jerman, Belanda) */
 {const g=GK[k],rp=x=>String(x).replace(/\s+/g,' ').trim(),ada=rp(R.textContent+' '+N.map(x=>x.textContent).join(' '));for(const c of g?(g[8]||[]).concat(g[9]||[]):[])if(!GKLV.test(c)&&!ada.includes(rp(c)))N.push(el('gnt',esc(c)))}
 /* 9.63.0: terlihat hanya rumus, kapan dipakai, dan satu keterangan (sudut pandang orang Indonesia, atau catatan pertama); paling banyak 2 kalimat per bagian. Sisanya di lipatan «Catatan» */
 const ct=[],pendek=e=>{const p=e?[...e.querySelectorAll('.poin')]:[];if(p.length>2){const d=el('gnt');p.slice(2).forEach((x,i)=>{if(!i&&!x.children.length)x.textContent=kluBesar(x.textContent);d.append(x)});ct.push(d)}};
 N.forEach(x=>{const g=x.querySelector('.gl');if(g)g.remove();kluPecahEl(x)});
 if(!A00)cr('.gzf').concat([...box.querySelectorAll('.gzf')]).forEach(pendek);
 {const x=gpovHtml(k);if(x){const w=document.createElement('div');w.innerHTML=x;const q=w.firstChild;pendek(q);box.append(q)}else if(N.length){const w=el('gkr gki','<span class=gkh>Ingat</span>'),p=N.shift();pendek(p);w.append(p);box.append(w)}}ct.push(...N);
 const ex=cr('.gex'),gm=cr('.gmx')[0],bk=R.querySelector('details.gzbk'),o=cr('.a0o')[0],u=el('gku'),soal=(R.querySelector('.gzps .gzc')||{textContent:''}).textContent.replace(/[^\p{L}\p{N}]/gu,''),A0=GK[k]&&GK[k][2]=='A0',mx=A0?9:0;
 ex.sort((a,b)=>{const s=e=>{const g=e.querySelector('.g1');return g&&soal&&g.textContent.replace(/[^\p{L}\p{N}]/gu,'')==soal?1:0};return s(a)-s(b)});
 const lihat=ex.slice(0,mx),sisa=ex.slice(mx);if(lihat.length){u.append(el('gkh','Contoh'));lihat.forEach(x=>u.append(x))}
 const ls=flContoh(k,sisa,gm,soal);if(!ls&&gm&&gm.textContent.trim()&&!gm.querySelector('.gmr')&&!/^\W*Contoh/.test(gm.textContent))gb.append(gm);
 /* «Jangan tertukar» terbuka sendiri hanya untuk kartu yang memang ditandai Tertukar */
 if(bk){const c=S.srs[k];if(c&&c.cf>0)bk.setAttribute('open','');else bk.removeAttribute('open')}
 P.textContent='';P.classList.add('gkx');P.append(box);if(u.children.length)P.append(u);
 if(bk){const d=bk.querySelector(':scope>details');if(d&&bk.children.length==2){const a=[...d.children].slice(1);d.replaceWith(...a)}bk.classList.add('fl');bk.dataset.fl='bk';if(flK(k).has('bk'))bk.setAttribute('open','')}
 {const w=document.createElement('div');w.innerHTML=typeof pgGram=='function'?pgGram(k):'';const f=flKumpul(k,[ls,ct.length?flBuat(k,'ct','Catatan',ct.length,'',ct):null,bk,flPg(k,[...w.children])]);if(f)P.append(f)}if(gb.children.length)P.append(gb);if(o)P.append(o);if(hr)hr.remove();return R.innerHTML}
