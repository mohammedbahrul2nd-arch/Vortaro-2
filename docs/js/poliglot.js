/* Vortaro 9.55.0: «Useful for polyglot» di sisi belakang flashcard (kosakata dan grammar) dan di Materi.
   Data: docs/database/poliglot.json (dibuat tools/poliglot_buat.py), dimuat belakangan oleh gsb-load.js; selama belum ada, bagian ini tidak tampil.
   kata    [konsep, h|q|b, [[bahasa, kata, konsep lain?]], [petunjuk]]   h = huruf Han sama, q = sebagian hurufnya sama, b = bentuk dan bunyi mirip
   palsu   [p|s, [[bahasa, kata, arti]], catatan]         p = arti berbeda, s = kembar sejati
   grammar [judul, yang sama, yang beda, [[bahasa, [id kartu], contoh, arti]]] */
const pgInti=(l,w)=>/^(?:zh|ja|ko|ar|ru|tr|tl|eo)$/.test(l)?String(w).toLowerCase().replace(/\u0301/g,'').trim():kluArt(w);
function pgIdx(){if(PGI||!PGD)return PGI;const k=new Map(),p=new Map(),g=new Map(),tb=(m,a,x)=>{const y=m.get(a);y?y.includes(x)||y.push(x):m.set(a,[x])};
 for(const r of PGD.kata.baris)tb(k,r[0],r);for(const r of PGD.palsu.baris)for(const a of r[1])tb(p,a[0]+'|'+pgInti(a[0],a[1]),r);for(const r of PGD.grammar.baris)for(const a of r[3])for(const c of a[1])tb(g,c,r);return PGI={k,p,g}}
const pgNama=l=>l=='id'?'Indonesia':((D.L.find(x=>x[0]==l)||[])[1]||l).replace(/ \(.*/,'');
/* bahasa yang sedang dipelajari dulu, lalu urutan bahasa di aplikasi, Indonesia paling akhir */
function pgUrut(A,L){const ak=typeof aktifLg=='function'?aktifLg():[],u=D.L.map(x=>x[0]),n=a=>a[0]==L?-100:ak.includes(a[0])?ak.indexOf(a[0])-50:a[0]=='id'?99:u.indexOf(a[0]);
 const o=[...A].sort((a,b)=>n(a)-n(b)),dk=o.filter(a=>a[0]==L||ak.includes(a[0]));return{o,n:dk.some(a=>a[0]!=L)?dk.length:Math.min(o.length,4)}}
/* baris di luar bahasa yang dipelajari dilipat, kecuali tinggal satu */
const pgLipat=(h,n)=>h.length>n+1?h.slice(0,n).join('')+`<details class=pgx><summary>Bahasa lain (${h.length-n})</summary>${h.slice(n).join('')}</details>`:h.join('');
const pgKotak=h=>h?`<section class=pg aria-label="Useful for polyglot"><div class=pgj><svg viewBox="0 0 24 24" aria-hidden=true><circle cx=12 cy=12 r=9 /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>Useful for polyglot</div>${h}</section>`:'';
const pgOn=()=>(S.o.pg||'on')!='off'&&!!pgIdx();
function pgKata(c,L,e){if(!pgOn())return'';const w=e[0],I=PGI,o=[],me=pgInti(L,w);
 for(const r of I.k.get(c[0])||[]){if(!r[2].some(a=>a[0]==L&&pgInti(L,a[1])==me))continue;
  const A=r[2].filter(a=>!(a[0]==L&&pgInti(L,a[1])==me));if(!A.length)continue;const{o:U,n}=pgUrut(A,'');
  o.push(`<div class=pgk><p class=pgs>${pgJudul(c,r)}</p>${pgLipat(U.map(a=>pgBaris(c,a)),n)}${r[3].map(x=>`<p class=pgt>${esc(x)}</p>`).join('')}</div>`)}
 const P=[...new Set(String(w).split('/').flatMap(x=>I.p.get(L+'|'+pgInti(L,x))||[]))];
 for(const r of P.slice(0,3)){const{o:U}=pgUrut(r[1],L);o.push(`<div class="pgk${r[0]=='p'?' pgp':''}"><p class=pgs>${r[0]=='p'?'Awas, mirip tetapi beda arti':'Kembar sejati, artinya sama'}</p>${U.map(a=>`<div class=pgr><span class=pgl>${esc(pgNama(a[0]))}</span><div class=pgi><b lang=${a[0]} dir=auto>${esc(a[1])}</b><small>${esc(a[2])}</small></div></div>`).join('')}${r[2]?`<p class=pgt>${esc(r[2])}</p>`:''}</div>`)}
 return pgKotak(o.join(''))}
/* arti disebut hanya bila anggota berasal dari konsep lain dan artinya tidak persis sama */
const pgArti=(c,k)=>{const g=k&&K[k]&&K[k][2]||'',n=s=>String(s).replace(/\(.*?\)/g,'').split(/[~/]/).map(x=>x.trim()).filter(Boolean),a=n(g),b=n(c[2]).map(x=>x.toLowerCase());return a.some(x=>b.includes(x.toLowerCase()))?'':a.slice(0,2).join(', ')};
const pgJudul=(c,r)=>{const d=r[2].some(a=>pgArti(c,a[2]));return r[1]=='q'?'Ada huruf Han yang sama':r[1]=='h'?(d?'Huruf Han sama, artinya berdekatan':'Huruf Han dan artinya sama'):d?'Sekeluarga, artinya sama atau berdekatan':'Bentuk, bunyi, dan artinya mirip'};
function pgBaris(c0,a){const[l,w]=a,c=a[2]&&K[a[2]]||c0,at=pgArti(c0,a[2]),e=l=='id'?null:(c[3][l]||[]).find(x=>x[0]==w),x=e&&e[2]?vtSplitEx(e[2]):null,b=`<b lang=${l} dir=auto>${esc(w)}</b>${e&&e[1]?`<small>${esc(e[1])}</small>`:''}${at?`<small class=pgm>«${esc(at)}»</small>`:''}`;
 return`<div class=pgr><span class=pgl>${esc(pgNama(l))}</span>${x&&x.f?`<details class=pgi><summary>${b}</summary><div class=pge><span lang=${l} dir=auto>${esc(x.f)}</span>${x.i?`<small>${esc(x.i)}</small>`:''}</div></details>`:`<div class=pgi>${b}</div>`}${l=='id'?'':spk(w,l)}</div>`}
function pgGram(k){if(!pgOn())return'';const G=PGI.g.get(k);if(!G||!G.length)return'';const L=String(k).split('|')[1];
 return pgKotak(G.slice(0,3).map(r=>{const{o:U,n}=pgUrut(r[3],L),sm=U.every(a=>a[3]==U[0][3]);
  return`<div class=pgk><p class=pgs>${esc(r[0])}</p><div class=pgn>${kluBaris(r[1])}</div>${sm?`<p class=pga>«${esc(U[0][3])}»</p>`:''}${pgLipat(U.map(a=>{const b=a[1].find(x=>x!=k&&GK[x]);return`<div class="pgr${a[0]==L?' me':''}"><span class=pgl>${esc(pgNama(a[0]))}</span><div class=pgi><b lang=${a[0]} dir=auto>${esc(a[2])}</b>${sm?'':`<small>${esc(a[3])}</small>`}</div>${a[0]!=L&&b?`<button class=pgb data-a=gopen data-k="${esc(b)}" aria-label="Buka kartu grammar ${esc(pgNama(a[0]))}">Kartu</button>`:''}</div>`}),n)}${r[2]?`<div class=pgt>${kluBaris(r[2])}</div>`:''}</div>`}).join(''))}
/* diambil sekali sesudah aplikasi tampil; HTML tunggal menanamnya */
let pgJalan=0;function pgMuat(){if(PGD||pgJalan||globalThis.GSB_INLINE)return;pgJalan=1;fetch('database/poliglot.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(t=>{dbPoliglot(t);pgJalan=0;const a=document.activeElement;if(typeof tab!='undefined'&&/^(?:fc|list|gr)$/.test(tab)&&!(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))&&!document.querySelector('.edm'))try{render()}catch(e){}}).catch(()=>{pgJalan=0})}
if(typeof window!='undefined'&&window.addEventListener)window.addEventListener('online',()=>pgMuat());
