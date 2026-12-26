#!/usr/bin/env node
/* 8.5.0 — Pencari kartu grammar Jepang yang MUDAH TERTUKAR → tulis docs/js/ja-beda2.js (JBX = kembaran tambahan; JBC = clue pasangan).
   Sumber: (1) kembaran manual di ja-beda.js (dibuat dua arah), (2) kartu satu bentuk beda makna (mis. ずつ / ずつ（sedikit demi sedikit）),
           (3) kemiripan teks fungsi/keterangan (TF-IDF) + irisan bentuk Jepang (n-gram kana/kanji), (4) keluarga partikel/pola dasar (SEED).
   Jalankan dari akar proyek: node tools/jb_cari.js        (clue pasangan dibaca dari tools/jb_clue.json, hasil tulis tangan)  */
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..');const J=f=>fs.readFileSync(path.join(R,'docs/js',f),'utf8');
const ctx={};vm.createContext(ctx);vm.runInContext(J('../../tools/data_src/data.js')+'\n'+J('ja-beda.js')+'\nthis.X={D,JB};',ctx);
const {D,JB}=ctx.X;const ja=D.G.filter(g=>g[1]=='ja'),ID=new Set(ja.map(g=>g[0]));
const LV={N5:5,N4:4,N3:3,N2:2,N1:1};
const STOP=new Set('yang dan di ke dari untuk dengan adalah atau dalam pada itu ini saya dia kita akan sudah tidak bisa lebih juga sebagai oleh karena saat ketika bentuk kata benda kerja sifat'.split(' '));
const tok=s=>String(s||'').toLowerCase().split(/[^a-z'-]+/).filter(w=>w.length>2&&!STOP.has(w));
const core=g=>String(g[4]).replace(/[（(][^）)]*[）)]/g,'').replace(/[～〜~・\s/／]/g,'|').split('|').filter(Boolean);
const jgram=s=>{const o=new Set(),t=String(s).replace(/[^\u3040-\u30ff\u4e00-\u9fff]/g,'');for(let n=2;n<=3;n++)for(let i=0;i+n<=t.length;i++)o.add(t.slice(i,i+n));return o};
const docs=ja.map(g=>{const tf={};tok([g[5],g[5],g[5],(g[8]||[]).join(' '),(g[9]||[]).join(' ')].join(' ')).forEach(w=>tf[w]=(tf[w]||0)+1);return{g,tf,cores:core(g),norm:core(g).join('|'),jg:jgram(core(g).join(''))}});
const df={};docs.forEach(d=>Object.keys(d.tf).forEach(w=>df[w]=(df[w]||0)+1));const N=docs.length,idf=w=>Math.log(N/(1+(df[w]||0)));
docs.forEach(d=>{let n=0;for(const w in d.tf){d.tf[w]=(1+Math.log(d.tf[w]))*idf(w);n+=d.tf[w]**2}d.n=Math.sqrt(n)||1});
/* n-gram Jepang diberi bobot idf: gram umum (ない, ている, ます …) hampir tak berarti */
const gdf={};docs.forEach(d=>d.jg.forEach(x=>gdf[x]=(gdf[x]||0)+1));const gw=x=>Math.max(0,Math.log(N/gdf[x])-1.2);
const pairs=new Map();const key=(a,b)=>a<b?a+'||'+b:b+'||'+a;
const add=(a,b,sc,why)=>{if(a==b||!ID.has(a)||!ID.has(b))return;const k=key(a,b),o=pairs.get(k);if(!o||sc>o.sc)pairs.set(k,{a,b,sc,why})};
/* 1) kembaran manual → dua arah (skor tertinggi; ditandai manual agar tidak dihitung "otomatis") */
const manual=new Set();for(const k in JB)for(const s of JB[k][1]){manual.add(key(k,s));add(k,s,100,'manual')}
/* 2+3) otomatis */
for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){const a=docs[i],b=docs[j];
 let dot=0;for(const w in a.tf)if(b.tf[w])dot+=a.tf[w]*b.tf[w];const cos=dot/(a.n*b.n);
 let ov=0,un=0;const U=new Set([...a.jg,...b.jg]);U.forEach(x=>{const w=gw(x);un+=w;if(a.jg.has(x)&&b.jg.has(x))ov+=w});const jac=un?ov/un:0;
 /* satu bentuk: judul inti identik (mis. ずつ / ずつ（sedikit demi sedikit）); containment hanya untuk bentuk ≥3 huruf */
 const same=a.norm==b.norm?1:0;let cont=0;if(!same)for(const x of a.cores)for(const y of b.cores)if(Math.min(x.length,y.length)>=3&&(x.includes(y)||y.includes(x)))cont=1;
 const sc=cos+jac*.9+cont*.2+same*.35-Math.abs(LV[a.g[2]]-LV[b.g[2]])*.03;
 if(same)add(a.g[0],b.g[0],sc+1,'satu bentuk, beda makna/level');else if(sc>=.75&&(cos>=.3||jac>=.45))add(a.g[0],b.g[0],sc,'teks & bentuk mirip')}
/* 4) keluarga dasar (klik: semua pasangan dalam satu keluarga) */
const T=(l,t)=>ja.filter(g=>g[2]==l&&(g[4]==t||g[4].startsWith(t+'（')||g[4].startsWith(t+' (')||g[4].startsWith(t+'#'))).map(g=>g[0]);
const SEED=[
 [['N5','は'],['N5','が'],['N5','も'],['N5','でも'],['N4','でも']],
 [['N5','に/へ'],['N5','に'],['N5','で'],['N5','を']],
 [['N4','ば'],['N4','たら'],['N4','なら'],['N4','と']],
 [['N5','ている'],['N5','てある'],['N4','ておく'],['N4','てしまう / ちゃう']],
 [['N4','ことになる'],['N4','ことにする'],['N4','ようになる']],
 [['N5','まで'],['N4','までに']],
 [['N4','ていく'],['N4','てくる']],
 [['N3','うちに'],['N5','とき']],
 [['N3','によって'],['N3','に対して'],['N3','について'],['N3','にとって'],['N3','として']]];
SEED.forEach(fam=>{const ids=[...new Set(fam.flatMap(([l,t])=>T(l,t)))];for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++)add(ids[i],ids[j],50,'keluarga dasar')});
/* susun JBX: per kartu, ambil yang tidak ada di JB manual-nya, urut skor, maks 6 */
const cur=k=>new Set(JB[k]?JB[k][1]:[]),cand={};
for(const {a,b,sc,why} of pairs.values()){if(why=='manual')continue;(cand[a]=cand[a]||[]).push([b,sc]);(cand[b]=cand[b]||[]).push([a,sc])}
const JBX={};let tot=0;
for(const k of Object.keys(cand).sort()){const c=cur(k);const l=cand[k].filter(([x])=>!c.has(x)).sort((p,q)=>q[1]-p[1]).slice(0,8).map(p=>p[0]);if(l.length){JBX[k]=l;tot+=l.length}}
/* dua arah: bila A memilih B tetapi B (karena batas) tidak memilih A, tambahkan */
for(const a of Object.keys(JBX))for(const b of JBX[a]){if(!JBX[b])JBX[b]=[];if(!JBX[b].includes(a)&&!cur(b).has(a))JBX[b].push(a)}
/* manual yang searah saja → lengkapi arah baliknya lewat JBX */
for(const k in JB)for(const s of JB[k][1])if(ID.has(s)&&!cur(s).has(k)){JBX[s]=JBX[s]||[];if(!JBX[s].includes(k))JBX[s].push(k)}
let JBC={};try{JBC=JSON.parse(fs.readFileSync(path.join(__dirname,'jb_clue.json'),'utf8'))}catch(e){}
/* kunci clue boleh pendek: «N3|として||N3|について» (awalan g|ja| ditambahkan otomatis) */
const fx=k=>k.startsWith('g|')?k:'g|ja|'+k;
const jbcOK={};for(const k in JBC){const [a0,b0]=k.split('||'),a=fx(a0),b=fx(b0);
 if(ID.has(a)&&ID.has(b)){jbcOK[key(a,b)]=JBC[k];/* pasangan ber-clue otomatis ikut daftar kembaran bila belum ada */
  if(!(JB[a]&&JB[a][1].includes(b))&&!(JBX[a]||[]).includes(b))(JBX[a]=JBX[a]||[]).push(b);
  if(!(JB[b]&&JB[b][1].includes(a))&&!(JBX[b]||[]).includes(a))(JBX[b]=JBX[b]||[]).push(a)}
 else console.error('clue: ID tidak ada',k)}
const q=s=>JSON.stringify(s);
let out='/* Kartu grammar Jepang tambahan yang mudah tertukar + clue pasangan (8.5.0). DIBUAT OTOMATIS oleh tools/jb_cari.js — jangan diedit langsung.\n   JBX[id] = ID kartu mirip di luar daftar manual JB (dua arah). JBC["a||b"] = clue singkat pembeda (a<b menurut urutan string). */\nconst JBX={\n';
out+=Object.keys(JBX).sort().map(k=>q(k)+':'+q(JBX[k])).join(',\n')+'\n};\nconst JBC={\n'+Object.keys(jbcOK).sort().map(k=>q(k)+':'+q(jbcOK[k])).join(',\n')+'\n};\n';
fs.writeFileSync(path.join(R,'docs/js/ja-beda2.js'),out);
const cover=new Set([...Object.keys(JB),...Object.keys(JBX)]);
console.log('JBX kartu',Object.keys(JBX).length,'tautan',Object.values(JBX).flat().length,'| kartu ja terliput',cover.size,'/',ja.length,'| clue',Object.keys(jbcOK).length);
