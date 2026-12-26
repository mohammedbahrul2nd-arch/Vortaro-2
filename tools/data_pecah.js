/* D3: pecah tools/data_src/data.js (SUMBER TUNGGAL, edit di sini) -> docs/js/data-{inti,tx,zh,ja,de,eo,nl,en,cek}.js.
   Dipanggil tools/rakit.py; hasil jangan diedit manual. node tools/data_pecah.js */
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..'),c={};vm.createContext(c);
const SUMBER=fs.readFileSync(path.join(__dirname,'data_src','data.js'),'utf8');
vm.runInContext(SUMBER+';this.X={D,DX,DXN,DXE,TX,SK,STN,PN}',c);
const {D,DX,DXN,DXE,TX,SK,STN,PN}=c.X,J=JSON.stringify;
const KODE={z:'zh',j:'ja',d:'de',o:'eo',n:'nl',e:'en'},LG=Object.values(KODE),DARI={};for(const k in KODE)DARI[KODE[k]]=k;
const mati=m=>{console.error('data_pecah: '+m);process.exit(1)};
/* bentuk sumber harus tetap dikenal: deklarasi baru tidak boleh hilang diam-diam */
const baris=SUMBER.split('\n'),nama=baris.map(l=>(l.match(/^(?:const|let|var|function)\s+([\w$]+)/)||[])[1]).filter(Boolean);
if(J(nama)!=J(['D','DX','DXN','DXE','TX']))mati('deklarasi di data.js berubah ('+nama+'): sesuaikan pemecah');
if(!/\},SK='[^']*',STN=\[[^\]]*\],PN=\{[^{}]*\};$/.test(baris[0]))mati('ekor baris D berubah (SK/STN/PN): sesuaikan pemecah');
if(baris.slice(1).some(l=>l&&!/^(const |\/\*|\(function\(\)\{const X=)/.test(l)))mati('ada baris kode baru di data.js: sesuaikan pemecah');
if(J(Object.keys(D))!=J(['G','GL','L','C']))mati('kunci D berubah: '+Object.keys(D));
/* penjaga: kata kartu tidak boleh memuat catatan koreksi, jamak Inggris tidak boleh dobel */
for(const k of D.C)for(const l in k[3])for(const e of k[3][l])if(e[0].includes('→'))mati('catatan koreksi di kata kartu: '+e[0]);
for(const w of ['shoes','parents','gloves','socks'])if(DXE.n[w]==w+'es')mati('jamak dobel: '+w);
const ids=new Set();
for(const k of D.C){if(k.length!=4)mati('panjang kartu '+k[0]);if(ids.has(k[0]))mati('id kembar '+k[0]);ids.add(k[0]);for(const l in k[3])if(!DARI[l])mati('bahasa tak dikenal '+l)}
const urut=D.G.map(g=>g[1]).filter((l,i,a)=>!i||l!=a[i-1]);
if(J(urut)!=J(LG))mati('urutan grammar D.G harus berkelompok '+LG+', sekarang '+urut);
const HDR='/* DIBUAT oleh tools/data_pecah.js; jangan edit manual. */\n';
const tulis=(n,s)=>{const p=path.join(R,'docs','js','data-'+n+'.js');s=HDR+s+'\n';if(!fs.existsSync(p)||fs.readFileSync(p,'utf8')!=s)fs.writeFileSync(p,s)};
tulis('inti','const D='+J({G:[],GL:D.GL,L:D.L,C:D.C.map(k=>[k[0],k[1],k[2],Object.keys(k[3]).map(l=>DARI[l]).join('')])})+',SK='+J(SK)+',STN='+J(STN)+',PN='+J(PN)+';\n'
 +'{const N='+J(KODE)+';for(const k of D.C){const o={};for(const x of k[3])o[N[x]]=0;k[3]=o}}');
tulis('tx','const TX='+J(TX)+';');
const tambah={de:'const DX='+J(DX)+';\n',nl:'const DXN='+J(DXN)+';\n',en:'const DXE='+J(DXE)+';\n'};
for(const l of LG){const E={};for(const k of D.C)if(k[3][l])E[k[0]]=k[3][l];
 tulis(l,(tambah[l]||'')+'{const E='+J(E)+';\nfor(const k of D.C){if(E[k[0]])k[3].'+l+'=E[k[0]]}\nD.G.push(...'+J(D.G.filter(g=>g[1]==l))+')}')}
/* penjaga: bila satu berkas bahasa gagal termuat, aplikasi tidak boleh jalan dengan data setengah */
tulis('cek','if(D.C.every(k=>Object.values(k[3]).every(Boolean))&&'+J(LG)+'.every(l=>D.G.some(g=>g[1]==l))&&typeof TX!="undefined")globalThis.DATA_OK=1;');
