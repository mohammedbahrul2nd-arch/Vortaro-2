/* Vortaro — RAPIKAN PUSTAKA (9.36.0). Dimuat sesudah teks.js dan gram.js.
   1. rpBahasa  : bahasa sebenarnya dari sekumpulan kalimat (aksara dulu, lalu kata umum); '' = cocok atau tidak yakin
   2. rpTolak   : pesan penolakan saat hasil AI yang ditempel ternyata bahasa lain
   3. rpHitung  : kalimat salah bahasa (per kelompok simpan) + tag yang belum tertaut tetapi kartunya ada
   4. rpKartu / rpKerja : tawaran di Pustaka; hanya berubah setelah disetujui, cadangan dibuat dulu */
const RPA={ru:/[а-яё]/gi,ko:/[가-힣]/g,ar:/[\u0621-\u064a]/g,ja:/[\u3040-\u30ff\u3400-\u9fff]/g,zh:/[\u3400-\u9fff]/g};
function rpBahasa(L,F){const t=F.join('\n'),hr=(t.match(/\p{L}/gu)||[]).length;if(hr<12)return'';const di=(t.match(RPA[L]||/\p{Script=Latin}/gu)||[]).length;
 if(di/hr<.3){const d=libDetectL(t);return d&&d!=L?d:''}
 if(L=='ja'&&F.length>2&&hr>=30&&(t.match(/[\u3040-\u30ff]/g)||[]).length/hr<.05)return'zh';
 if(RPA[L])return L=='zh'&&(t.match(/[\u3040-\u30ff]/g)||[]).length/hr>.12?'ja':'';
 /* sama-sama beraksara Latin: butuh beberapa kalimat dan selisih yang jauh */
 if(F.length<4||hr<120)return'';const s=libScore(t);let b='',bv=0;for(const l in s)if(l!='id'&&s[l]>bv){b=l;bv=s[l]}return b&&b!=L&&bv>=8&&bv>=3*Math.max(1,s[L]||0)?b:''}
const rpNm=l=>(typeof LN!='undefined'&&LN[l])||l;
const rpKal=r=>r?(r.sents||[]).map(x=>x.f).concat(...(r.ps||[]).map(p=>p.f||[])):[];
function rpTolak(L,r){const d=rpBahasa(L,rpKal(r));return d?`Ini tampaknya bahasa ${rpNm(d)}, padahal yang dipilih ${rpNm(L)}. Tidak disimpan supaya Pustaka tidak tercampur. Pilih bahasa ${rpNm(d)} dulu, lalu tempel lagi.`:''}
/* kartu untuk tag tanpa tautan; hanya dipakai bila artinya ada di terjemahan (kata) atau judulnya cocok persis (grammar) */
function rpTaut(t,L,i){if(t.k)return null;if(t.t=='v'){let ks=gmWordKeys(t.n||t.s||'',L);if(!ks.length&&t.s)ks=gmWordKeys(t.s,L);if(!ks.length)return null;if(i)ks=ks.filter(k=>gmIdOk(i,k)).concat(ks.filter(k=>!gmIdOk(i,k)));return{...t,k:ks[0],ks:ks.slice(0,8)}}
 if(t.t=='g'&&t.n){const k=gmTitleKeys(t.n,L);return k.length&&gmNorm(String(t.n).replace(/\s*[(（\[]\s*(?:[ABC][12]|N[1-5]|HSK ?\d|TOPIK ?\d)\s*[)）\]]\s*$/i,''))==gmNorm(GK[k[0]][4])?{...t,k:k[0]}:null}return null}
let RP={sig:'',v:null};
function rpHitung(){const sig=gmSig();if(RP.sig==sig&&RP.v)return RP.v;const G=new Map(),pindah=[];let taut=0;
 for(const x of S.sl){const k=x.L+'|'+x.c;let g=G.get(k);if(!g)G.set(k,g=[]);g.push(x)}
 G.forEach(g=>{const L=g[0].L,d=rpBahasa(L,g.map(x=>x.f));if(d)pindah.push([L,d,g]);else if(RPA[L]){const a=g.filter(x=>{const h=(x.f.match(/\p{L}/gu)||[]).length;return h>=6&&(x.f.match(RPA[L])||[]).length/h<.2});if(a.length){const e=rpBahasa(L,a.map(x=>x.f));if(e)pindah.push([L,e,a])}}});
 const pd=new Set();pindah.forEach(p=>p[2].forEach(x=>pd.add(x)));
 for(const x of S.sl)if(x.tg&&!pd.has(x))for(const t of x.tg)if(!t.k&&rpTaut(t,x.L,x.i))taut++;
 for(const it of S.lib)for(const p of it.ps||[])(p.tg||[]).forEach((a,j)=>{if(a)for(const t of a)if(!t.k&&rpTaut(t,it.L,p.i&&p.i[j]))taut++});
 RP={sig,v:{pindah,taut,n:pindah.reduce((a,p)=>a+p[2].length,0)}};return RP.v}
const rpPerlu=v=>v&&(v.n>0||v.taut>=20);
function rpKartu(){if(RP.sig!=gmSig()||!RP.v||!rpPerlu(RP.v)||S.o.rpN==RP.v.n+'/'+RP.v.taut)return'';const v=RP.v,M=new Map();v.pindah.forEach(([a,b,g])=>{const k=a+'>'+b;M.set(k,(M.get(k)||0)+g.length)});const nf=x=>x.toLocaleString('id-ID');
 return`<div class="card rpk"><b>Pustaka bisa dirapikan</b>${v.n?`<p>${nf(v.n)} kalimat tersimpan di bahasa yang salah:</p><ul>${[...M].map(([k,n])=>{const[a,b]=k.split('>');return`<li>${nf(n)} kalimat di ${esc(rpNm(a))} sebenarnya ${esc(rpNm(b))}</li>`}).join('')}</ul>`:''}${v.taut?`<p>${nf(v.taut)} tanda kata dan grammar belum tertaut ke kartunya.</p>`:''}<p class=gsub>Kalimat dan jadwal hafalanmu tidak dihapus. Cadangan dibuat dulu.</p><div class=btns><button class=pri data-rp=ya>Rapikan</button><button data-rp=nanti>Jangan sekarang</button></div></div>`}
function rpKerja(){const v=rpHitung();let n=0,g=0,t=0;const ada=new Set(S.sl.map(x=>x.L+'|'+x.f)),buang=new Set();
 for(const[,b,a]of v.pindah)for(const x of a){if(ada.has(b+'|'+x.f)){buang.add(x.id);g++;continue}x.L=b;ada.add(b+'|'+x.f);n++;if(x.tg)x.tg=x.tg.map(q=>({...q,k:'',...(q.t=='v'?{ks:[]}:{})}))}
 if(buang.size)S.sl=S.sl.filter(x=>!buang.has(x.id));
 const isi=(a,L,i)=>a.map(q=>{const r=q.k?null:rpTaut(q,L,i);if(r)t++;return r||q});
 for(const x of S.sl)if(x.tg)x.tg=isi(x.tg,x.L,x.i);for(const it of S.lib)for(const p of it.ps||[])if(p.tg)p.tg=p.tg.map((a,j)=>a?isi(a,it.L,p.i&&p.i[j]):a);
 RP={sig:'',v:null};gmB.n++;gmDelCaches();return{n,g,t}}
/* dihitung saat perangkat senggang setelah Pustaka dibuka, tidak pernah di dalam ketukan */
let rpJ=0;function rpJadwal(){if(rpJ||typeof document=='undefined'||RP.sig==gmSig())return;rpJ=1;(typeof requestIdleCallback=='function'?f=>requestIdleCallback(f,{timeout:4000}):f=>setTimeout(f,1200))(()=>{rpJ=0;try{const v=rpHitung();if(rpPerlu(v)&&typeof tab!='undefined'&&tab=='lib'&&rpKartu()){const o=document.getElementById('rpw');if(o)o.innerHTML=rpKartu()}}catch(e){console.error('rapi',e)}})}
if(typeof document!='undefined'&&document.addEventListener)document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rp]');if(!b)return;e.stopPropagation();
 if(b.dataset.rp=='nanti'){const v=RP.v;S.o.rpN=v?v.n+'/'+v.taut:'';save();render();return}
 muJalan('Merapikan Pustaka',()=>{});Promise.resolve(VRS.backup(S,'rapi')).catch(()=>{}).then(()=>muJalan('Merapikan Pustaka',()=>{const r=rpKerja();save();render();const nf=x=>x.toLocaleString('id-ID');toast([r.n?nf(r.n)+' kalimat dipindah':'',r.g?nf(r.g)+' kembar dibuang':'',r.t?(r.n?'tanda kata ditautkan':nf(r.t)+' tanda ditautkan'):''].filter(Boolean).join(', ')+' ✓')}))},true);
