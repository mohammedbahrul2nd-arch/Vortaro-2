#!/usr/bin/env node
/* 8.6.0 — Clue kosakata untuk kata yang ARTINYA SAMA dalam bahasa Indonesia (satu konsep punya beberapa kata, atau arti identik antar konsep).
   Menulis docs/js/vclue.js: VCX[bahasa][idKonsep][kata] = clue. Dipasang di app.js hanya bila kolom clue kata (e[4]) masih kosong.
   Sumber: (1) aturan otomatis (ejaan lain / hitungan angka), (2) clue tulis tangan tools/vclue_<bhs>.json, kunci «Arti Indonesia|kata».
   Pakai: node tools/vclue_build.js [bahasa …]   (tanpa argumen = semua bahasa yang punya berkas vclue_<bhs>.json / aturan)        */
const fs=require('fs'),vm=require('vm'),path=require('path');
const R=path.join(__dirname,'..');const c={};vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(R,'tools/data_src/data.js'),'utf8')+';this.X=D',c);const D=c.X;
const norm=s=>String(s).toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z\s\/]/g,'').trim();
const rom=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z]/g,'').replace(/([aiueo])\1+/g,'$1').replace(/ou/g,'o');
const out={};let tot=0,auto=0,hand=0;
const langs=process.argv.slice(2).length?process.argv.slice(2):fs.readdirSync(__dirname).filter(f=>/^vclue_.+\.json$/.test(f)).map(f=>f.replace(/^vclue_|\.json$/g,''));
for(const L of langs){
 let H={};try{H=JSON.parse(fs.readFileSync(path.join(__dirname,'vclue_'+L+'.json'),'utf8'))}catch(e){}
 const groups=[],gl={};
 D.C.forEach(r=>{const e=r[3][L]||[];if(e.length>1)groups.push(e.map(x=>({r,x})));if(e.length){const k=norm(r[2]);(gl[k]=gl[k]||[]).push(r)}});
 Object.values(gl).filter(a=>a.length>1).forEach(a=>groups.push(a.flatMap(r=>r[3][L].map(x=>({r,x})))));
 const used=new Set(),put=(r,x,t,src)=>{if(x[4])return;const o=(out[L]=out[L]||{});const m=(o[r[0]]=o[r[0]]||{});if(m[x[0]])return;m[x[0]]=t;tot++;src=='a'?auto++:hand++};
 /* tulis tangan lebih dulu (menang atas otomatis) */
 for(const g of groups)for(const {r,x} of g){const kk=r[2]+'|'+x[0],t=H[kk];if(t){used.add(kk);put(r,x,t,'h')}}
 /* 8.6.20: clue tulis tangan juga untuk kata yang artinya MIRIP (bukan identik) — tidak harus masuk kelompok di atas */
 for(const r of D.C)for(const x of (r[3][L]||[])){const kk=r[2]+'|'+x[0],t=H[kk];if(t&&!used.has(kk)){used.add(kk);put(r,x,t,'h')}}
 for(const kk in H)if(!used.has(kk))console.error('clue tak terpakai (kunci tidak cocok / entri sudah punya clue):',kk)
 if(L=='ja')for(const g of groups){
  const kj=w=>/[\u4e00-\u9fff]/.test(w),kt=w=>/^[\u30a0-\u30ff・\s]+$/.test(w);
  for(const a of g)for(const b of g){if(a.x===b.x)continue;const wa=a.x[0],wb=b.x[0];
   if(wa+'つ'==wb){put(b.r,b.x,`Hitungan umum 1–10 untuk benda atau umur (angka biasa: ${wa})`,'a');put(a.r,a.x,`Angka biasa, bukan hitungan benda (hitungan benda: ${wb})`,'a')}
   else if(a.x[1]&&b.x[1]&&wa!==wb&&rom(a.x[1])===rom(b.x[1])){
    if(kj(wa)&&kj(wb))continue;/* kanji berbeda, bacaan sama: butuh clue tulis tangan */
    if(kj(wa)&&!kj(wb))put(a.r,a.x,`Penulisan kanji dari kata yang sama dengan ${wb}; artinya sama`,'a');
    else if(!kj(wa)&&kj(wb))put(a.r,a.x,`Penulisan kana dari kata yang sama dengan ${wb}; artinya sama`,'a');
    else if(kt(wa)&&kt(wb))put(a.r,a.x,`Ejaan serapan lain (ー panjang atau ejaan berbeda) dari ${wb}; artinya sama`,'a')}}}
}
let s='/* Clue kosakata untuk kata yang artinya sama dalam bahasa Indonesia (8.6.0). DIBUAT OTOMATIS oleh tools/vclue_build.js — jangan diedit langsung.\n   VCX[bahasa][idKonsep][kata] = clue; dipasang ke kolom e[4] hanya bila kosong. */\nconst VCX='+JSON.stringify(out)+';\n';
fs.writeFileSync(path.join(R,'docs/js/vclue.js'),s);
console.log('clue baru',tot,'(otomatis',auto,', tulis tangan',hand,')');
