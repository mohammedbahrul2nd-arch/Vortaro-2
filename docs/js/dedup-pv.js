/* Vortaro 7.129.0 — duplikasi phrasal verb Inggris (kosakata vs kartu grammar per makna) dihapus; kartu grammar dipertahankan (tools/dedup_pv.py; jangan edit tabel manual).
   Struktur & aturan migrasi sama dengan dedup-lv.js (mv/rn/cm); penanda S.o.dd5; harus dipanggil SESUDAH ddlMig. */
const DDP={"mv":{"V:mengantar@en~1":["g|en|B1|drop off"],"V:memeriksa@en~4":["g|en|B1|Phrasal verb dengan partikel (bisa dipisah)"],"V:muncul@en~1":["g|en|B1|come up"],"V:muncul@en~2":["g|en|B1|show up"],"V:muncul@en~3":["g|en|B1|turn up"],"V:menjemput@en":["g|en|A2|Phrasal verb dengan PICK"],"V:berhasil@en~2":["g|en|B1|pull off"],"V:membatalkan@en~1":["g|en|B1|Phrasal verb dengan OFF (call off, take off, show off, drop off)"],"V:hilang@en":["g|en|B1|wear off"],"V:bersantai@en~2":["g|en|B1|wind down"],"V:meremehkan@en~1":["g|en|B1|play down"],"V:melepas@en":["g|en|B1|take off"],"V:bergantung@en~1":["g|en|B1|rely on"],"V:mengundurkan diri@en":["g|en|B1|step down"],"V:mengganggu@en":["g|en|A2|pick on"],"V:menyerah@en":["g|en|B1|Phrasal verb dengan UP (give up, show up, turn up, come up)"],"V:menolak@en~2":["g|en|B1|turn down"],"V:muntah@en":["g|en|B1|throw up"],"V:mengandalkan@en~1":["g|en|B1|Phrasal verb dengan ON (count on, catch up on, move on, pick on)"],"V:dimulai@en":["g|en|B1|kick off"],"V:rusak@en":["g|en|B1|Phrasal verb dengan DOWN (break down, let down, turn down, step down)"],"V:berlanjut@en":["g|en|B1|go on"],"V:diam@en":["g|en|B1|pipe down"],"V:diam@en~1":["g|en|B1|shut up"],"V:memberhentikan@en":["g|en|B1|lay off"],"V:membesarkan@en":["g|en|B1|bring up"],"V:berlarut-larut@en":["g|en|B1|drag on"],"V:mengecewakan@en~1":["g|en|B1|let down"],"V:berdamai@en":["g|en|B1|make up"],"V:tunggu sebentar@en":["g|en|B1|hang on"],"V:menutup telepon@en":["g|en|B1|hang up"],"V:melanjutkan hidup@en":["g|en|B1|move on"],"V:terkantuk@en":["g|en|B1|nod off"],"V:pamer@en":["g|en|B1|show off"],"V:mencoba pakaian@en":["g|en|B1|try on"],"g|en|B1|pick on":["g|en|A2|pick on"]},"rn":{"V:mengantar@en~2":"V:mengantar@en~1","V:memeriksa@en~5":"V:memeriksa@en~4","V:muncul@en~4":"V:muncul@en~1","V:berhasil@en~3":"V:berhasil@en~2","V:membatalkan@en~2":"V:membatalkan@en~1","V:membatalkan@en~3":"V:membatalkan@en~2","V:membatalkan@en~4":"V:membatalkan@en~3","V:bersantai@en~3":"V:bersantai@en~2","V:meremehkan@en~2":"V:meremehkan@en~1","V:melepas@en~1":"V:melepas@en","V:bergantung@en~2":"V:bergantung@en~1","V:mengundurkan diri@en~1":"V:mengundurkan diri@en","V:mengganggu@en~1":"V:mengganggu@en","V:mengganggu@en~2":"V:mengganggu@en~1","V:mengganggu@en~3":"V:mengganggu@en~2","V:mengganggu@en~4":"V:mengganggu@en~3","V:menyerah@en~1":"V:menyerah@en","V:menyerah@en~2":"V:menyerah@en~1","V:menyerah@en~3":"V:menyerah@en~2","V:menyerah@en~4":"V:menyerah@en~3","V:menolak@en~3":"V:menolak@en~2","V:menolak@en~4":"V:menolak@en~3","V:menolak@en~5":"V:menolak@en~4","V:mengandalkan@en~2":"V:mengandalkan@en~1","V:mengecewakan@en~2":"V:mengecewakan@en~1"},"cm":{"V:pamer":[],"V:tunggu sebentar":[],"V:menutup telepon":[],"V:melanjutkan hidup":[],"V:terkantuk":[],"V:mencoba pakaian":[]},"gk":[]};
function ddpMig(st,flag){
 if(!st||typeof st!='object')return null;
 const mv=DDP.mv,rn=DDP.rn,cm=DDP.cm,R={moved:0,merged:0,renamed:0,ed:0,tags:0},seal=flag!==false;
 let o=st.o;if(o&&typeof o!='object')o=st.o=seal?{}:null;if(!o&&seal)o=st.o={};
 if(o&&o.dd5)return null;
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
 if(seal)o.dd5=1;
 return R}
