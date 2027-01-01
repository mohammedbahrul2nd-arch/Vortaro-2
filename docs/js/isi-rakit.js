/* Menyusun isi lain dari docs/database: pelajaran huruf dan goresan (pemula), furigana, padanan sorotan, lencana, dan teks prompt AI.
   Dimuat setelah game-rakit.js. Arti kolom: docs/database/BACA-SAYA.md. */
/* pelajaran A0: HRF[bahasa]={n nama, s keterangan, g:[[judul kelompok,[[huruf, bunyi, petunjuk, contoh, baca, arti], …]], …]}; progres memakai nomor kelompok */
const dbHRF=()=>{const o={};for(const[l,n,s]of dbT('pemula/huruf_pelajaran'))o[l]={n,s,g:[]};for(const r of dbT('pemula/huruf_butir')){const g=o[r[0]].g;(g[r[1]]||(g[r[1]]=[r[2],[]]))[1].push(r.slice(3))}return o};
/* goresan: GORES[bahasa][huruf]; Jepang KanjiVG (Ulrich Apel, CC BY-SA 3.0), Mandarin Make Me a Hanzi / hanzi-writer-data (Arphic Public License, lisensi/ARPHICPL.TXT), disederhanakan */
const GORES={};for(const[l,h,s]of dbT('pemula/huruf_goresan'))(GORES[l]||(GORES[l]={}))[h]=s;
/* furigana: [tulisan, baca, kata dasar]; padanan: [bahasa, kata, "arti:nilai,arti:nilai"]. Diurai di ketuk.js saat pertama dipakai */
var FURI=dbT('furigana'),PADAN=dbT('padanan'),KBANTU=dbT('kata_bantu');/* kata_bantu: arti kata umum yang tidak punya kartu, dipakai popup (teks.js vtFWMap) */
/* lencana (lencana.js, level.js) */
const dbLen=n=>dbT('lencana/'+n),dbLencana=(b,rahasia)=>rahasia?dbLen('rahasia').map(r=>r.slice()):dbLen('umum').filter(r=>r[0]==b).map(r=>r.slice(1));
const dbTema=b=>dbLen('tema').filter(r=>r[0]==b).map(r=>[...r.slice(1,5),'tema',r[5],0,,r[6].split(',').map(x=>x.split('|'))]),dbKataTema=k=>dbLen('kata_tema').find(r=>r[0]==k)[1];
const dbHari=b=>dbLen('hari').filter(r=>r[0]==b).map(r=>r.slice(1,4)),dbHariBahasa=()=>dbObj(dbLen('hari').filter(r=>r[4]),r=>'h-'+r[1],r=>r[4]);
const dbLencanaBahasa=b=>{const o={};if(b==1)for(const[l,s,n,k]of dbLen('bahasa'))o[l]=[s,n,k,[]];for(const r of dbLen('bahasa_khusus'))if(r[0]==b){if(b==1)o[r[1]][3].push(r.slice(2,7));else(o[r[1]]||(o[r[1]]=[])).push([...r.slice(2,7),r[7]?new RegExp(r[7],r[8]||''):null])}return o};
const dbTrivia=()=>dbBagi(dbLen('trivia'),0,r=>r[2]);
/* teks prompt AI yang berdiri sendiri: bagian = nama tetapan; kunci kosong = satu teks */
const dbPrompt=b=>{const a=dbT('prompt_ai').filter(r=>r[0]==b);return a.length==1&&!a[0][1]?a[0][2]:dbObj(a,r=>r[1],r=>r[2])};
/* lencana.js, pemula.js, dan berkas prompt membaca tabelnya saat dimuat, sesudah ini; tabel lain sudah tersalin */
dbTabel.prompt_ai={baris:dbT('prompt_ai')};for(const n of['umum','tema','kata_tema','hari','bahasa','bahasa_khusus','rahasia','trivia'])dbLen(n);
for(const f in dbTabel)if(f.startsWith('game/'))delete dbTabel[f];
if(globalThis.DB_OK)globalThis.DATA_OK=1;
globalThis.VRDB=null;
