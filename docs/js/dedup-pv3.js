/* Vortaro 7.131.0 — duplikasi phrasal verb Inggris gelombang 3 (kosakata vs kartu grammar hasil pecahan preposisi B1 dan kategori B2) dihapus; kartu grammar dipertahankan (tools/dedup_pv3.py; jangan edit tabel manual).
   Struktur & aturan migrasi sama dengan dedup-pv.js (mv/rn/cm); penanda S.o.dd7; harus dipanggil SESUDAH ddqMig. */
const DDR={"mv":{"V:mengalami@en":["g|en|B2|go through（mengalami）"],"V:meremehkan@en":["g|en|B2|look down on（meremehkan）"],"O:sampai@en~1":["g|en|B1|up to（hingga）"],"V:bertahan@en":["g|en|B2|Phrasal verb lain (come across, get over, get by, hang out, tag along)"],"V:bertahan@en~3":["g|en|B2|stick around（tetap di sini）"],"V:menghapuskan@en":["g|en|B2|do away with（menghapuskan）"],"V:nongkrong@en~1":["g|en|B2|hang out（nongkrong）"],"V:menebus@en":["g|en|B2|make up for（menebus）"]},"rn":{"V:meremehkan@en~1":"V:meremehkan@en","V:bertahan@en~1":"V:bertahan@en","V:bertahan@en~2":"V:bertahan@en~1","V:bertahan@en~4":"V:bertahan@en~2","V:bertahan@en~5":"V:bertahan@en~3","V:menghapuskan@en~1":"V:menghapuskan@en","V:menebus@en~1":"V:menebus@en","V:menebus@en~2":"V:menebus@en~1"},"cm":{},"gk":[]};
function ddrMig(st,flag){
 if(!st||typeof st!='object')return null;
 const mv=DDR.mv,rn=DDR.rn,cm=DDR.cm,R={moved:0,merged:0,renamed:0,ed:0,tags:0},seal=flag!==false;
 let o=st.o;if(o&&typeof o!='object')o=st.o=seal?{}:null;if(!o&&seal)o=st.o={};
 if(o&&o.dd7)return null;
 const has=Object.prototype.hasOwnProperty,own=(m,k)=>!!m&&has.call(m,k);
 const DONE=90;/* = FC_DONE (app.js): sengaja tidak dibaca dari sana karena ddMig dipanggil sebelum konstanta itu dideklarasikan */
 const rank=c=>c&&c.t==2?(c.i|0):c&&c.t?-1:-2;
 const clone=x=>JSON.parse(JSON.stringify(x));
 /* jadwal kartu: interval paling jauh menang; seri -> ulasan terbanyak -> jadwal berikutnya paling jauh -> kartu tujuan (N4/N5) */
 const pick=(t,s)=>{const rt=rank(t),rs=rank(s);if(rs<=-2)return t;if(rt<=-2)return s;
  if(rs!=rt)return rs>rt?s:t;if((s.r|0)!=(t.r|0))return(s.r|0)>(t.r|0)?s:t;return(s.d||0)>(t.d||0)?s:t};
 const srsMerge=(t,s)=>{const w=pick(t,s);if(w===t||!w)return t;const r=clone(w);if(t&&t.z)r.z=1;else delete r.z;return r};
 const touched=new Set(),MV=new Set();
 const bag=(name,merge)=>{const old=st[name];if(!old||typeof old!='object')return;const out={};
  for(const k in old){if(own(mv,k))continue;const nk=own(rn,k)?rn[k]:k;if(nk!==k)R.renamed++;out[nk]=own(out,nk)?merge(out[nk],old[k]):old[k]}
  for(const k in old){if(!own(mv,k))continue;for(const tk of mv[k]){out[tk]=own(out,tk)?merge(out[tk],old[k]):(name=='srs'?(rank(old[k])<=-2?undefined:srsMerge(undefined,old[k])):old[k]);if(out[tk]===undefined)delete out[tk];else if(name=='srs')touched.add(tk)}MV.add(k)}
  st[name]=out};
 bag('srs',srsMerge);
 bag('p',(a,b)=>Math.max(a|0,b|0));
 bag('s',(a,b)=>a||b?1:a);
 bag('gg',srsMerge);/* jadwal game Tebak Gender (S.gg, kunci kartu kosakata): aturan sama dengan jadwal kartu */
 bag('nvk',(a,b)=>Math.min(a|0,b|0));/* S.nvk = hari pertama kartu dinilai (statx): kartu hanya dihitung sekali */
 /* status chip = jadwal kartu pemenang (aturan fcSync), bila pengaturan «sinkron jadwal» (o.lk) aktif */
 if(st.srs&&st.p&&o&&o.lk)for(const k of touched){const c=st.srs[k];if(c&&c.t){st.p[k]=c.t==2&&(c.i|0)>=DONE?2:1;if(st.s)st.s[k]=1}}
 R.merged=touched.size;R.moved=MV.size;
 /* kunci tunggal bernilai kartu: kartu terakhir/hari ini, rotasi kalimat, daftar «bukan contoh» */
 if(o){
  const one=k=>own(mv,k)?mv[k][0]:own(rn,k)?rn[k]:k;
  if(typeof o.fcn=='string')o.fcn=one(o.fcn);if(typeof o.fcl=='string')o.fcl=one(o.fcl);
  if(o.hd&&o.hd.c&&typeof o.hd.c=='object'){const c={};for(const k in o.hd.c){const nk=one(k);if(!own(c,nk))c[nk]=o.hd.c[k]}o.hd.c=c}
  if(o.gsr&&typeof o.gsr=='object'){const g={};for(const k in o.gsr){if(own(mv,k))continue;const nk=own(rn,k)?rn[k]:k;g[nk]=o.gsr[k]}
   for(const k in mv)for(const tk of mv[k])delete g[tk];o.gsr=g}   /* rotasi diulang: kalimat bawaan kartu tujuan bisa bertambah */
  if(o.gmNo&&typeof o.gmNo=='object'){const g={},add=(k,a)=>{if(!Array.isArray(a))return;const t=g[k]||(g[k]=[]);a.forEach(x=>{if(!t.includes(x))t.push(x)})};
   for(const k in o.gmNo){if(own(mv,k))continue;add(own(rn,k)?rn[k]:k,o.gmNo[k])}
   for(const k in o.gmNo){if(own(mv,k))for(const tk of mv[k])add(tk,o.gmNo[k])}o.gmNo=g}
 }
 /* edit kosakata (S.ed.v[konsep].e[bhs][indeks]): indeks ikut bergeser; edit entri yang dihapus pindah ke kartu tujuan bila slot-nya kosong */
 const ev=st.ed&&st.ed.v;
 if(ev&&typeof ev=='object'){
  const split=k=>{const i=k.indexOf('@'),r=k.slice(i+1),j=r.indexOf('~');return[k.slice(0,i),j<0?r:r.slice(0,j),j<0?0:+r.slice(j+1)]};
  const plan=[];
  for(const cid of Object.keys(ev)){const E=ev[cid]&&ev[cid].e;if(!E||typeof E!='object')continue;
   for(const l of Object.keys(E)){const e=E[l];if(!Array.isArray(e))continue;
    const out=[];e.forEach((x,i)=>{if(x==null)return;const k=cid+'@'+l+(i>0?'~'+i:'');
     if(own(mv,k)){R.ed++;mv[k].forEach(tk=>plan.push([tk,x]))}else{const nk=own(rn,k)?rn[k]:k;if(nk!==k)R.ed++;out[split(nk)[2]]=x}});
    for(let i=0;i<out.length;i++)if(out[i]===undefined)out[i]=null;
    E[l]=out}}
  for(const[tk,x]of plan){const[cid,l,i]=split(tk),r=ev[cid]||(ev[cid]={}),e=r.e||(r.e={}),a=e[l]||(e[l]=[]);while(a.length<=i)a.push(null);if(!a[i])a[i]=x}
  for(const cid of Object.keys(ev)){const r=ev[cid];if(r.e){for(const l of Object.keys(r.e))if(Array.isArray(r.e[l])&&!r.e[l].some(Boolean))delete r.e[l];if(!Object.keys(r.e).length)delete r.e}if(!Object.keys(r).length)delete ev[cid]}
  for(const cid in cm)if(ev[cid])delete ev[cid]}   /* konsep yang dibuang: sisa edit (mis. arti) ikut hilang */
 /* tautan tag Pustaka & riwayat latihan ke konsep yang dibuang -> konsep N4/N5 penggantinya */
 const cid2=a=>{const o2=[];for(const x of a){const y=own(cm,x)?cm[x]:[x];for(const z of y)if(!o2.includes(z))o2.push(z)}return o2};
 const fixTag=it=>{if(!it||typeof it!='object')return;let ch=0;
  if(it.k&&own(cm,it.k)){it.k=cm[it.k][0]||'';ch=1}
  if(Array.isArray(it.ks)&&it.ks.some(x=>own(cm,x))){it.ks=cid2(it.ks);ch=1}
  if(ch)R.tags++};
 const tags=a=>{if(Array.isArray(a))a.forEach(fixTag)};
 if(Array.isArray(st.lib))st.lib.forEach(t=>(t&&t.ps||[]).forEach(p=>(p&&p.tg||[]).forEach(tags)));
 if(Array.isArray(st.sl))st.sl.forEach(t=>t&&Array.isArray(t.tg)&&tags(t.tg));
 if(st.lt&&Array.isArray(st.lt.h))st.lt.h.forEach(h=>{if(h&&Array.isArray(h.k)&&h.k.some(x=>own(cm,x))){h.k=cid2(h.k);R.tags++}});
 if(seal)o.dd7=1;
 return R}
