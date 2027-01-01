/* Menyusun kosakata dari docs/database (VRDB, diisi db-muat.js; di HTML tunggal diisi build_single.py) menjadi bentuk yang dipakai aplikasi:
   D.G = kartu grammar [id, bahasa, level, bagian, judul, fungsi, pola, contoh, catatan, kasus khusus, bentuk, judul kotak fungsi, judul kotak catatan]
   TX = clue grammar: T tag, G id->[kode, tag], N kartu mirip, R hubungan, K kelompok tertukar, P prasyarat (N K P memakai kode pendek txPendek)
   D.C = [id konsep, jenis, arti, {bahasa:[[kata, baca, contoh, level, catatan, baca contoh], …]}], DX* = bentuk kata per bahasa.
   ID kartu = <konsep>@<bahasa>[~urut]; jadwal hafalan pengguna menempel di sana. */
const SK='vortaro_v1',STN=['Belum','Sedang','Selesai'],PN={N:'Kata Benda',A:'Kata Sifat',V:'Kata Kerja',O:'Kata Lain'};
const dbLama=['zh','ja','de','eo','nl','en'];
const D=(db=>{
 const H={G:[],GL:[],L:[],C:[]};if(!db||!db.bahasa||!db.konsep)return H;
 const bhs=db.bahasa.baris,C=H.C;let utuh=true;
 for(const[kode,nama,warna,lv]of bhs)H.L.push([kode,nama,warna,0,lv]);
 for(const[kode,nama,warna,,lg]of bhs)H.GL.push([kode,nama,dbLama.includes(kode)?'':warna,lg]);
 for(const[l]of bhs){const t=db['grammar/'+l];if(!t||!t.baris.length){utuh=false;continue}for(const r of t.baris)H.G.push([r[0],l,r[1],r[2],r[3],r[4],r[5],r[6],r[7],r[8],r[9],r[10],r[11]])}
 for(const k of db.konsep.baris){const e={};if(k[2])for(const l of k[2].split(' '))e[l]=[];C.push([k[0],k[0][0],k[1],e])}
 /* baris kosakata berurutan sama dengan konsep.json (dijaga tools/db.js --cek), jadi cukup maju bersama tanpa tabel pencarian */
 for(const[l]of bhs){const t=db['kosakata/'+l];if(!t){utuh=false;continue}
  let i=0,a=null,id='';const n=C.length;
  for(const r of t.baris){if(r[0]!==id){id=r[0];while(i<n&&C[i][0]!==id)i++;if(i==n){utuh=false;break}const e=C[i][3];a=e[l]||(e[l]=[])}
   a.push(r.length==6?[r[2],r[3],r[4],r[5]]:r.length==7?[r[2],r[3],r[4],r[5],r[6]]:r.slice(2))}}
 if(utuh&&C.every(c=>{let ada=false;for(const l in c[3]){if(!c[3][l].length)return false;ada=true}return ada}))utuh=1;else utuh=false;
 globalThis.DB_OK=utuh;
 return H})(globalThis.VRDB);
const dbBentuk=l=>{const o={n:{},v:{}},t=(globalThis.VRDB||{})['bentuk/'+l];if(!t)return o;if(l!='de')o.a={};for(const[j,w,s]of t.baris)o[j][w]=s;return o};
const DX=dbBentuk('de'),DXN=dbBentuk('nl'),DXE=dbBentuk('en'),DXR=dbBentuk('ru'),DXL=dbBentuk('tl'),DXP=dbBentuk('pt'),DXA=dbBentuk('ar');
var DXF=dbBentuk('fr'),DXS=dbBentuk('es');
const txPendek=c=>{const l=c.slice(0,3);return l=='ja-'||l=='zh-'||l=='de-'?c.slice(3):c};
const TX=(db=>{const o={T:{},G:{},N:{},R:[],K:[],P:{}},b=f=>{if(!db||!db[f])globalThis.DB_OK=false;return db&&db[f]?db[f].baris:[]};
 for(const[id,induk,nama]of b('tag_grammar'))o.T[id]=[induk,nama];
 /* urutan kartu untuk rekomendasi mengikuti kolom urut_saran */
 for(const[l]of b('bahasa')){const g=[],pd=l=='ja'||l=='zh'||l=='de';for(const r of b('grammar/'+l))g[r[15]]=r;for(const r of g)if(r){o.G[r[0]]=[r[12],r[13]];if(pd)o.N[r[12].slice(3)]=r[14].map(txPendek);else o.N[r[12]]=r[14]}}
 o.R=b('grammar_hubungan');
 for(const[k,judul,kode,x]of b('grammar_tertukar'))(o.K[k]||(o.K[k]=[judul,[]]))[1].push([txPendek(kode),x]);
 for(const[kode,,butuh]of b('grammar_prasyarat'))(o.P[txPendek(kode)]||(o.P[txPendek(kode)]=[])).push(txPendek(butuh));
 return o})(globalThis.VRDB);
/* sorotan dua warna untuk contoh di badan kartu: GHL[id]=[[sorot arti, sorot kalimat], …] */
var GHL={};if(globalThis.VRDB)for(const f in VRDB)if(f.startsWith('grammar/'))for(const r of VRDB[f].baris)if(r[16])GHL[r[0]]=r[16];
/* baris [kartu, urut, …isi] -> {kartu:[isi, …]} */
const dbKelompok=(t,f)=>{const o={};let id=null,a;for(const r of t.baris){if(r[0]!==id){id=r[0];a=o[id]=[]}a.push(f(r))}return o};
/* DATA_OK dipasang di isi-rakit.js, setelah semua isi terbaca */
