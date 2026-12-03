#!/usr/bin/env node
/* Penjalan tes (v7.118). Semua tes test_*.js disimpan dalam SATU berkas tests/semua_tes.txt, dipisah baris «//#### test_nama.js».
   node tests/jalankan.js                 jalankan semua; hanya yang GAGAL ditampilkan (kode keluar 1 bila ada)
   node tests/jalankan.js dtv gsb         jalankan yang namanya memuat kata itu; keluaran penuh
   node tests/jalankan.js --daftar        tampilkan nama tes
   node tests/jalankan.js --ekstrak       pecah jadi berkas tests/test_*.js (untuk mengedit/menambah tes satu per satu)
   node tests/jalankan.js --pak           gabungkan lagi tests/test_*.js ke semua_tes.txt lalu hapus berkas lepasnya
   Menambah tes baru: tulis tests/test_baru.js, lalu `--pak` (atau tempel bagian baru di semua_tes.txt dengan penanda yang sama). */
const fs=require('fs'),path=require('path'),cp=require('child_process');
const D=__dirname,TXT=path.join(D,'semua_tes.txt'),MK='//#### ';
function baca(){const t=fs.existsSync(TXT)?fs.readFileSync(TXT,'utf8'):'',o={};let cur=null;
 for(const l of t.split('\n')){if(l.startsWith(MK)){cur=l.slice(MK.length).trim();o[cur]=[];continue}if(cur)o[cur].push(l)}
 for(const k in o)o[k]=o[k].join('\n').replace(/\n+$/,'\n');return o}
const arg=process.argv.slice(2);
if(arg[0]=='--ekstrak'){const o=baca();for(const k in o)fs.writeFileSync(path.join(D,k),o[k]);console.log('diekstrak',Object.keys(o).length,'berkas');process.exit(0)}
if(arg[0]=='--pak'){const o=baca();for(const f of fs.readdirSync(D).filter(f=>/^test_.+\.js$/.test(f)))o[f]=fs.readFileSync(path.join(D,f),'utf8');
 const ks=Object.keys(o).sort();fs.writeFileSync(TXT,ks.map(k=>MK+k+'\n'+o[k].replace(/\n+$/,'')+'\n').join('\n'));
 for(const f of fs.readdirSync(D).filter(f=>/^test_.+\.js$/.test(f)))fs.unlinkSync(path.join(D,f));console.log('dipak',ks.length,'tes ->',path.basename(TXT));process.exit(0)}
const o=baca(),all=Object.keys(o).sort();
if(arg[0]=='--daftar'){console.log(all.join('\n'));process.exit(0)}
const pick=arg.length?all.filter(k=>arg.some(a=>k.includes(a))):all,verbose=arg.length>0;let bad=[];
for(const k of pick){const tmp=path.join(D,'.jalan_'+k);fs.writeFileSync(tmp,o[k]);
 const ref=[...new Set((o[k].match(/test_[A-Za-z0-9_]+\.js/g)||[]))].filter(n=>n!=k&&o[n]&&!fs.existsSync(path.join(D,n)));/* tes yang membaca berkas tes lain sebagai teks */
 for(const n of ref)fs.writeFileSync(path.join(D,n),o[n]);
 const r=cp.spawnSync('node',[tmp],{encoding:'utf8',timeout:180000,cwd:path.dirname(D)});fs.unlinkSync(tmp);for(const n of ref)fs.unlinkSync(path.join(D,n));
 const out=(r.stdout||'')+(r.stderr||'');const gagal=r.status!==0||/GAGAL/.test(out);
 if(gagal){bad.push(k);console.log('✗',k);console.log(out.split('\n').filter(l=>/GAGAL|Error|rror:/.test(l)).slice(0,8).join('\n'))}
 else if(verbose)console.log('✓',k,'—',out.trim().split('\n').pop().slice(0,120))}
console.log(bad.length?'\nGAGAL: '+bad.length+' dari '+pick.length+' tes ('+bad.join(', ')+')':'\nSEMUA LULUS: '+pick.length+' tes');process.exit(bad.length?1:0);
