#!/usr/bin/env node
/* Pencari kandidat clue kosakata. Pakai: node tools/vclue_cari.js <bahasa> [level]  — mis. de A1 */
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..');const c={};vm.createContext(c);
vm.runInContext(fs.readFileSync(R+'/tools/data_src/data.js','utf8')+';this.X=D',c);const D=c.X;
vm.runInContext(fs.readFileSync(R+'/docs/js/vclue.js','utf8')+';this.V=VCX',c);
const L=process.argv[2]||'de',LV=process.argv[3]||null;const V=c.V[L]||{};
let H={};try{H=JSON.parse(fs.readFileSync(path.join(__dirname,'vclue_'+L+'.json'),'utf8'))}catch(e){}
const norm=s=>String(s).toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z\s\/]/g,'').trim();
const has=(r,x)=>!!(x[4]||(V[r[0]]&&V[r[0]][x[0]])||H[r[2]+'|'+x[0]]);
const stop=new Set(['dan','atau','yang','dari','untuk','dengan','secara','kata','benda','sifat','dalam','suatu','tidak','sudah','akan','lebih','sangat','sekali','umum','formal']);
const tok=s=>String(s).toLowerCase().replace(/\(.*?\)|\[.*?\]/g,' ').split(/[^a-z]+/).filter(w=>w.length>3&&!stop.has(w));
const lvOk=x=>!LV||x[3]==LV;
const fmt=(r,x)=>`${r[2]}|${x[0]} (${x[3]})${has(r,x)?'*':''}`;
const seen=new Set();
console.log('== 1. satu konsep, >1 kata');
D.C.forEach(r=>{const e=(r[3][L]||[]);if(e.length>1&&e.some(x=>lvOk(x)&&!has(r,x)))console.log(e.map(x=>fmt(r,x)).join(' ; '))});
console.log('== 2. glosa identik antar konsep');
const gl={};D.C.forEach(r=>{if((r[3][L]||[]).length){const k=norm(r[2]);(gl[k]=gl[k]||[]).push(r)}});
Object.values(gl).filter(a=>a.length>1).forEach(a=>{const it=a.flatMap(r=>r[3][L].map(x=>[r,x]));if(it.some(([r,x])=>lvOk(x)&&!has(r,x)))console.log(it.map(([r,x])=>fmt(r,x)).join(' ; '))});
console.log('== 3. glosa berbagi kata kunci');
const items=[];D.C.forEach(r=>(r[3][L]||[]).forEach(x=>{if(lvOk(x)&&!has(r,x))items.push({r,x,t:new Set(tok(r[2]))})}));
const idx={};items.forEach((o,i)=>o.t.forEach(w=>(idx[w]=idx[w]||[]).push(i)));
for(const w in idx){const a=idx[w];if(a.length>=2&&a.length<=5&&new Set(a.map(i=>items[i].r[0])).size>1)console.log(w+': '+a.map(i=>fmt(items[i].r,items[i].x)).join(' ; '))}
