/* Vortaro — CARA BACA (9.27.0): bacaan per kata untuk ko ru en fr, harakat untuk ar, dan ruby pada kata kepala kartu.
   Fungsi di sini hanya MEMBACA progres. Pilihan tampilan dan pemasang ke kalimat ada di ketuk.js.
   Korea dan Rusia: aturan yang sama dengan tools/baru_rom.py (diuji test_baca). Inggris/Prancis dan tekanan Rusia: docs/database/bacaan (tools/bacaan_buat.py). */

/* ambang «sudah hafal» KHUSUS cara baca: kartu ulas berjarak minimal 21 hari. Tidak berhubungan dengan FC_DONE atau status Kosakata. */
const bcHafal=k=>{const c=S.srs[k];return!!(c&&c.t==2&&c.i>=21)};
/* ruas dianggap hafal bila salah satu kartu untuk kata yang sama sudah hafal; tanpa kartu = belum */
const bcHafalRuas=s=>!!(s.g&&s.g.refs.some(r=>r.w==s.g.refs[0].w&&bcHafal(r.k)));

/* ---------- Korea: Revised Romanization dengan perubahan bunyi antar suku kata ---------- */
const BC_C='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',BC_CHO='g,kk,n,d,tt,r,m,b,pp,s,ss,,j,jj,ch,k,t,p,h'.split(','),
BC_JUNG='a,ae,ya,yae,eo,e,yeo,ye,o,wa,wae,oe,yo,u,wo,we,wi,yu,eu,ui,i'.split(','),
BC_T=',ㄱ,ㄲ,ㄱㅅ,ㄴ,ㄴㅈ,ㄴㅎ,ㄷ,ㄹ,ㄹㄱ,ㄹㅁ,ㄹㅂ,ㄹㅅ,ㄹㅌ,ㄹㅍ,ㄹㅎ,ㅁ,ㅂ,ㅂㅅ,ㅅ,ㅆ,ㅇ,ㅈ,ㅊ,ㅋ,ㅌ,ㅍ,ㅎ'.split(','),
BC_END={ㄱ:'ㄱ',ㄲ:'ㄱ',ㅋ:'ㄱ',ㄴ:'ㄴ',ㄷ:'ㄷ',ㅅ:'ㄷ',ㅆ:'ㄷ',ㅈ:'ㄷ',ㅊ:'ㄷ',ㅌ:'ㄷ',ㅎ:'ㄷ',ㄹ:'ㄹ',ㅁ:'ㅁ',ㅂ:'ㅂ',ㅍ:'ㅂ',ㅇ:'ㅇ'},
BC_GUG={ㄱㅅ:'ㄱ',ㄴㅈ:'ㄴ',ㄴㅎ:'ㄴ',ㄹㄱ:'ㄱ',ㄹㅁ:'ㅁ',ㄹㅂ:'ㄹ',ㄹㅅ:'ㄹ',ㄹㅌ:'ㄹ',ㄹㅍ:'ㅂ',ㄹㅎ:'ㄹ',ㅂㅅ:'ㅂ'},
BC_FIN={ㄱ:'k',ㄴ:'n',ㄷ:'t',ㄹ:'l',ㅁ:'m',ㅂ:'p',ㅇ:'ng'},BC_ASP={ㄱ:'ㅋ',ㄷ:'ㅌ',ㅂ:'ㅍ',ㅈ:'ㅊ'},BC_NAS={ㄱ:'ㅇ',ㄷ:'ㄴ',ㅂ:'ㅁ'};
function bcKo(word){const syl=[...word].map(ch=>{const n=ch.charCodeAt(0)-0xAC00;return n>=0&&n<11172?[BC_C[Math.floor(n/588)],Math.floor(n%588/28),BC_T[n%28]]:ch}),h=x=>Array.isArray(x);
 for(let i=0;i+1<syl.length;i++){const a=syl[i],b=syl[i+1];if(!h(a)||!h(b)||!a[2])continue;let t=a[2];const o=b[0];
  if(o=='ㅇ'){if(t=='ㅇ')continue;if(t.slice(-1)=='ㅎ')t=t.slice(0,-1);if(!t){a[2]='';continue}let m=t.slice(-1);if(b[1]==20&&(m=='ㄷ'||m=='ㅌ'))m=m=='ㄷ'?'ㅈ':'ㅊ';a[2]=t.slice(0,-1);b[0]=m}
  else if(t.slice(-1)=='ㅎ'&&BC_ASP[o]){a[2]=t.slice(0,-1);b[0]=BC_ASP[o]}
  else if(o=='ㅎ'&&BC_ASP[t.slice(-1)]){a[2]=t.slice(0,-1);b[0]=BC_ASP[t.slice(-1)]}}
 for(let i=0;i<syl.length;i++){const a=syl[i];if(!h(a))continue;let t=BC_GUG[a[2]]||BC_END[a[2]]||'';const b=h(syl[i+1])?syl[i+1]:null;
  if(b){const o=b[0];if((o=='ㄴ'||o=='ㅁ')&&BC_NAS[t])t=BC_NAS[t];
   else if(o=='ㄹ'&&(t=='ㅁ'||t=='ㅇ'))b[0]='ㄴ';
   else if(o=='ㄹ'&&(t=='ㄱ'||t=='ㅂ')){t=BC_NAS[t];b[0]='ㄴ'}
   else if(t=='ㄴ'&&o=='ㄹ'||t=='ㄹ'&&(o=='ㄴ'||o=='ㄹ')){t='ㄹ';b[0]='LL'}}
  a[2]=t}
 return syl.map(a=>h(a)?(a[0]=='LL'?'l':BC_CHO[BC_C.indexOf(a[0])])+BC_JUNG[a[1]]+(BC_FIN[a[2]]||''):a).join('')}

/* ---------- Rusia: Latin gaya kolom e[1]; tekanan hanya bila diketahui dari data ---------- */
const BC_RU={};'абвгдезийклмнопрстуфхцчшщъыьэюяёж'.split('').forEach((c,i)=>BC_RU[c]='a,b,v,g,d,e,z,i,y,k,l,m,n,o,p,r,s,t,u,f,kh,ts,ch,sh,shch,’,y,’,e,yu,ya,yo,zh'.split(',')[i]);
function bcRu(w,tekan){let out='',prev=' ',i=0;for(const ch of w){const c=ch.toLowerCase();let x=c in BC_RU?BC_RU[c]:ch;if(c=='е'&&' -аеёиоуыэюяъь'.includes(prev))x='ye';
  if(i===tekan)x=x.replace(/[aeiouy](?=[^aeiouy]*$)/,v=>v+'\u0301');if(ch!=c&&ch==ch.toUpperCase())x=x.slice(0,1).toUpperCase()+x.slice(1);out+=x;prev=c;i++}
 return out.normalize('NFC')}

/* ---------- tabel per bentuk kata ---------- */
var BCT=BCT||{},bcJalan={};
const bcTabel=L=>BCT[L]||(bcAmbil(L),new Map());
/* diambil sekali saat pertama dibutuhkan; kartu yang sedang tampil digambar ulang setelah datanya ada */
function bcAmbil(L){if(bcJalan[L]||BCT[L]||!['en','fr','ru'].includes(L)||typeof fetch!='function'||globalThis.GSB_INLINE)return;bcJalan[L]=1;
 fetch('database/bacaan/'+L+'.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(t=>{dbBacaan(L,t);if(typeof tab!='undefined'&&tab=='fc'&&fcCur&&fcLg(fcCur)==L&&!nyEl)render()}).catch(()=>{setTimeout(()=>{bcJalan[L]=0},15e3)})}
/* kata pada teks; harus sama dengan TOK di tools/bacaan_buat.py (ditambah angka) */
const BCTOK=/[\p{L}\p{M}\p{N}]+(?:['’\-][\p{L}\p{M}\p{N}]+)*/gu;
/* bacaan satu kata di kalimat; '' = tidak diketahui (jangan ditebak) */
function bcKata(L,w){if(/^\p{N}+$/u.test(w))return'';const k=w.normalize('NFC').toLowerCase().replace(/’/g,"'");
 if(L=='ko')return/^[가-힣]+$/.test(w)?bcKo(w):'';
 if(L=='ru'){if(!/^[а-яё\u0301-]+$/.test(k))return'';const t=bcTabel('ru').get(k);return bcRu(w,t===undefined?undefined:+t)}
 if(L=='en'||L=='fr')return bcTabel(L).get(k)||'';
 return''}

/* ---------- Arab: harakat disembunyikan hanya di tampilan ---------- */
const BC_HRK=/[\u064B-\u0652\u0670]/g;
const bcPolos=s=>String(s).replace(BC_HRK,'');

/* ---------- apakah baris bacaan lama isinya sama dengan yang tampil di atas huruf ---------- */
const bcNorm=(s,L)=>{let x=String(s||'').normalize('NFD');if(L=='ru')x=x.replace(/\u0301/g,'');return x.toLowerCase().replace(/[ˈˌ]/g,'').replace(/[^\p{L}\p{M}\p{N}]/gu,'')};

/* ---------- ruby pada teks di dalam el ---------- */
/* simpul teks yang terlihat (tanpa tombol, keterangan, bacaan); kotak kosong = □ */
function bcSimpul(el){const N=[];let t='';(function jln(e){for(const c of e.childNodes){if(c.nodeType==3){N.push({n:c,a:t.length});t+=c.nodeValue}else if(c.nodeType==1){if(c.classList.contains('gzb')){t+='□';continue}if(c.tagName=='BUTTON'||c.tagName=='SMALL'||c.tagName=='RT'||c.classList.contains('rom')||c.classList.contains('gl'))continue;jln(c)}}})(el);return{t,N}}
/* bagian = [[a,b,bacaan]] berurutan (posisi pada bcSimpul(el).t); dipasang dari belakang. Sorotan warna di dalam kata tetap utuh. -> jumlah terpasang */
function bcRuby(el,bagian){let n=0;for(let i=bagian.length-1;i>=0;i--){const[a,b,rd]=bagian[i];if(!rd)continue;const T=bcSimpul(el),x=T.N.find(q=>a>=q.a&&a<q.a+q.n.nodeValue.length),y=T.N.find(q=>b>q.a&&b<=q.a+q.n.nodeValue.length);if(!x||!y)continue;
  const R=document.createRange();R.setStart(x.n,a-x.a);R.setEnd(y.n,b-y.a);
  /* lebarkan sampai tepi elemen pembungkus supaya tidak tersisa elemen kosong */
  while(R.startOffset==0&&R.startContainer!=el&&R.startContainer!=R.commonAncestorContainer)R.setStartBefore(R.startContainer);
  while(R.endContainer!=el&&R.endContainer!=R.commonAncestorContainer&&R.endOffset==(R.endContainer.nodeType==3?R.endContainer.nodeValue.length:R.endContainer.childNodes.length))R.setEndAfter(R.endContainer);
  const r=document.createElement('ruby'),t=document.createElement('rt');t.textContent=rd;t.setAttribute('aria-hidden','true');r.append(R.extractContents(),t);R.insertNode(r);n++}return n}
/* sembunyikan harakat pada rentang [a,b); teks asli disimpan di data-h (dipakai «Bacakan») */
function bcSembunyi(el,a,b){const T=bcSimpul(el);for(const{n,a:p}of T.N){const v=n.nodeValue,x=Math.max(a-p,0),y=Math.min(b-p,v.length);if(x>=y)continue;const s=v.slice(x,y);if(bcPolos(s)==s)continue;const e=document.createElement('span');e.setAttribute('data-h',s);e.textContent=bcPolos(s);n.replaceWith(v.slice(0,x),e,v.slice(y))}}
