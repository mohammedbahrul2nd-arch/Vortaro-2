/* Uji pecah kartu grammar Inggris: node tests/test_split_en.js */
const fs=require('fs'),path=require('path');
const V=require('./load.js');const D=V.D;
let n=0;const T=(c,m)=>{n++;if(!c){console.log('GAGAL',m);process.exitCode=1}};
const dir=path.join(__dirname,'..','tools','split_en');
const base=JSON.parse(fs.readFileSync(path.join(dir,'baseline_en.json'),'utf8'));
const keys=D.G.map(g=>g[0]);
T(new Set(keys).size==keys.length,'tidak ada kunci kartu ganda');
/* kartu lama tidak hilang & urutan indeks lama tidak bergeser */
for(const lv in base){const L=D.G.filter(g=>g[1]=='en'&&g[2]==lv).map(g=>g[0]);
 T(L.length>=base[lv].length,'jumlah kartu en '+lv+' tidak berkurang');
 T(base[lv].every((k,i)=>L[i]===k),'urutan indeks lama en '+lv+' tetap');}
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
for(const f of fs.readdirSync(dir).filter(x=>/^en_.+\.txt$/.test(x))){
 const lv=f.replace(/^en_|\.txt$/g,'');const L=D.G.filter(g=>g[1]=='en'&&g[2]==lv);
 let cur=null;const items=[];
 fs.readFileSync(path.join(dir,f),'utf8').split('\n').forEach(l=>{let m=l.match(/^#(\d+)\s/);if(m){cur={i:+m[1],t:[]};items.push(cur);return}
  if(l.startsWith('== '))cur.t.push(l.slice(3).split('|')[0].trim())});
 for(const b of items){const old=L[b.i];
  T(old&&old[4]==b.t[0],'kartu lama '+lv+' #'+b.i+' jadi item pertama');
  b.t.forEach((t,k)=>{const g=k==0?old:L.find(x=>x[0]=='g|en|'+lv+'|'+t);
   T(!!g,'kartu ada: '+lv+' '+t);if(!g)return;
   T(g[4]==t,'judul '+t);
   T(g[7].length>=3&&g[7].length<=5,lv+' '+t+': 3–5 contoh ('+g[7].length+')');
   const re=new RegExp('(^|[^A-Za-z])'+esc(t)+'([^A-Za-z]|$)','i');
   T(g[7].every(x=>re.test(x.split('\n')[0])),lv+' '+t+': semua contoh memuat item');
   T(k==0||L.indexOf(g)>=base[lv].length,lv+' '+t+': kartu baru di akhir daftar level');
   T(k==0||!!V.D&&true,'ok')})}}
console.log(n+' cek pecah kartu');
