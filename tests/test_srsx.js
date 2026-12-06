/* 7.121: tombol jawaban 7 kondisi (srsx.js). Memuat fcCalc asli dari app.js + srsx.js dalam vm. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const J=f=>fs.readFileSync(path.join(__dirname,'..','docs','js',f),'utf8');
const app=J('app.js'),a=app.indexOf('const fcSt='),b=app.indexOf('function fcAL');
const fcSrc=app.slice(a,app.indexOf('\n',a))+'\n'+app.slice(app.indexOf('const fresh='),app.indexOf('\n',app.indexOf('const fresh=')))+'\n'+app.slice(app.indexOf('const fcFz='),app.indexOf('\n',app.indexOf('const fcFz=')))+'\n'+app.slice(app.indexOf('function fcCalc('),b);
const FCD={ls:'1 10',rs:'10',gi:1,ei:4,se:250,eb:130,hi:120,ni:0,im:100,mx:36500};
const ctx={K:{v1:['v1','N'],v2:['v2','V']},base:k=>k,lang:k=>'de',Math,Date,JSON,Object,String,Number,GK:{},S:{o:{...FCD}},fcFr:'id',fcDay:t=>Math.floor(t/864e5)};
vm.createContext(ctx);
vm.runInContext(fcSrc+'\n'+J('srsx.js')+'\nthis.X={fcCalc,fcCalcX,sxKeep,sxOk,sxCap};',ctx);
const X=ctx.X;let bad=0;const T=(n,c)=>{if(!c){bad++;console.log('GAGAL',n)}};
const DAY=864e5,now=1000*DAY+5*36e5,td=ctx.fcDay(now);
const sig=o=>JSON.stringify(o);
// 1) tombol 1–4 TIDAK berubah untuk kartu lama (tanpa w/pa/cf) pada semua keadaan
const states=[undefined,{t:0,s:0,e:250,i:0,d:0,l:0,r:0},{t:1,s:0,e:250,i:0,d:now,l:0,r:1},{t:1,s:1,e:250,i:0,d:now,l:0,r:2},{t:3,s:0,e:230,i:5,d:now,l:1,r:9},{t:2,s:0,e:250,i:10,d:td+10,l:0,r:5},{t:2,s:0,e:180,i:90,d:td+80,l:3,r:30}];
for(const c of states)for(let r=1;r<=4;r++)T('lama r'+r+' '+sig(c),sig(X.fcCalc(c,r,now,false))===sig(X.fcCalcX(c,r,now,false)));
// 2) Sulit di arah ini (5): tetap ulas, uji BESOK, interval 60%, arah SAMA dipaksa, bukan lupa
ctx.fcFr='fo';let c=states[5],n=X.fcCalcX(c,5,now,false);
T('sulit ini (asing)',n.t==2&&n.i==6&&n.d==td+1&&n.w=='f'&&n.pa==undefined&&n.l==0);
ctx.fcFr='id';let n1=X.fcCalcX(c,5,now,false);T('sulit ini (Indonesia) = produksi',n1.w=='i'&&n1.pa==2&&n1.t==2&&n1.i==6&&n1.l==0);
// 3) lulus uji arah -> w hilang; gagal (Lagi) -> w tetap
ctx.fcFr='fo';let n2=X.fcCalcX(n,3,now,false);T('w lulus',n2.t==2&&n2.w==undefined);
T('w gagal',X.fcCalcX(n,1,now,false).w=='f');
// 4) arah produksi (w='i') membawa uji ucapan/eja/tulis 2×
ctx.fcFr='id';let p=n1;let p1=X.fcCalcX(p,3,now,false);T('produksi uji1',p1.t==2&&p1.pa==1&&p1.w=='i'&&p1.i<=2);
let p2=X.fcCalcX(p1,3,now+DAY,false);T('produksi uji2 selesai',p2.pa==undefined&&p2.w==undefined&&p2.i>2);
T('produksi lagi reset',X.fcCalcX(p1,1,now,false).pa==2);
// 4a) arah mengikuti sisi depan: sama-sama tombol 5, arah dipaksa berbeda
ctx.fcFr='fo';T('5 asing->w f',X.fcCalcX(states[6],5,now,false).w=='f');ctx.fcFr='id';T('5 Indonesia->w i',X.fcCalcX(states[6],5,now,false).w=='i');
// 4b) Salah artikel (6): tetap ulas, maks 4 hari, ar=2, bukan lupa
let ar0=X.fcCalcX(states[6],6,now,false);T('artikel',ar0.t==2&&ar0.i==4&&ar0.ar==2&&ar0.d==td+4&&ar0.l==3);
let a1=X.fcCalcX(ar0,3,now,false);T('artikel uji1',a1.ar==1&&a1.i<=3);T('artikel selesai',X.fcCalcX(a1,3,now,false).ar==undefined);
T('artikel lagi reset',X.fcCalcX(a1,1,now,false).ar==2);
T('artikel hanya nomina de/nl',X.sxOk(6,'v1')&&!X.sxOk(6,'v2'));
// 5) Tertukar: tetap ulas, maks 7 hari, cf=2 lalu turun
let q=X.fcCalcX(states[6],7,now,false);T('tertukar',q.t==2&&q.i==7&&q.cf==2&&q.d==td+7&&q.l==3);
let q1=X.fcCalcX(q,3,now,false);T('tertukar uji1',q1.cf==1&&q1.i<=4);
let q2=X.fcCalcX(q1,3,now,false);T('tertukar selesai',q2.cf==undefined);
// 6) kartu baru: tetap di langkah belajar, langkah ke-2 (10 mnt)
for(const r of[5,6,7]){const z=X.fcCalcX(undefined,r,now,false);T('baru r'+r,z.t==1&&z.s==1&&Math.abs(z.d-now-6e5)<1&&z.l==0&&z.r==1)}
// 7) grammar: hanya Tertukar; mode klasik: tombol 5–7 ditolak
ctx.GK={};
ctx.GK={};ctx.S.o.fbm='c';T('klasik',!X.sxOk(5,'v1')&&X.sxOk(3,'v1'));ctx.S.o.fbm='x';T('lengkap',X.sxOk(5,'v1'));
ctx.GK={g1:1};T('gram ok',!X.sxOk(5,'g1')&&!X.sxOk(6,'g1')&&X.sxOk(7,'g1'));
// 7b) Sulit di arah lain (tombol 8): tetap ulas, uji besok, interval 70%, arah sebaliknya, bukan lupa
ctx.fcFr='id';let m=X.fcCalcX(states[5],8,now,false);T('sulit arah lain',m.t==2&&m.i==7&&m.d==td+1&&m.w=='f'&&m.l==0);
ctx.fcFr='fo';T('sulit arah lain lulus',X.fcCalcX(m,3,now+DAY,false).w==undefined);
ctx.fcFr='id';const z8=X.fcCalcX(undefined,8,now,false);T('baru r8',z8.t==1&&z8.s==1&&z8.w=='f');
ctx.GK={g1:1};T('gram r8',!X.sxOk(8,'g1'));ctx.GK={};
// 8) field ekstra aman: JSON bolak-balik & jadwal lama tetap valid
T('json',sig(JSON.parse(sig(p)))===sig(p));
console.log(bad?'ADA GAGAL ('+bad+')':'test_srsx OK');process.exit(bad?1:0);
