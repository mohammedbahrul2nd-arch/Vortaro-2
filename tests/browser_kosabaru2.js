/* Uji browser 8.4.1 (Playwright; server :8765): Daftar S.xc, banner Seleksi, chip kandidat, tombol Studio, batch prompt 2, sorotan wm */
const {chromium}=require('playwright');const out=process.argv[2]||'/tmp/kb2_png';require('fs').mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch();const errs=[];let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('GAGAL:',m)}};
for(const W of[390,360]){
const cx=await b.newContext({viewport:{width:W,height:844},colorScheme:'dark',permissions:['clipboard-read','clipboard-write']});const p=await cx.newPage();p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(1500);
await p.evaluate(()=>{const x=[...document.querySelectorAll('button')].find(b=>/Lewati/.test(b.textContent));if(x)x.click();document.querySelectorAll('.vrob,.onb').forEach(e=>e.remove());document.body.style.overflow='';window.confirm=()=>true});
// 1. sorotan dengan pemetaan wm (Dengar)
await p.evaluate(()=>{const f=['She turned it off.','The levee broke near the village.'],i=['Dia mematikannya.','Tanggul jebol dekat desa.'];
 S.lib=[{id:'t0',t:'Uji wm',L:'en',c:Date.now(),ps:[{f,i,r:f.map(()=>''),wm:['turned=mematikan','village=desa'],a:1}],h:0,r:0,n:0,k:'r'}];S.o.libSec='r';S.o.lpT='show';tab='lib';render();lpOpen(S.lib[0],null,'d');LP.idx=1;lpNow()});
await p.waitForTimeout(700);
await p.evaluate(()=>document.querySelector('#lpNow .idn').click());await p.waitForTimeout(300);
const hw=await p.evaluate(()=>[...document.querySelectorAll('#lpNow .vthl')].map(e=>e.textContent.toLowerCase()));console.log(W,'wm Dengar:',JSON.stringify(hw));
ok(hw.length>=1&&hw.every(x=>x=='village'),'Dengar: hanya kata terpetakan (village) yang menyala');
// 4. tombol 🧬 di header Studio, semua tab
for(const t of['b','d','l']){await p.evaluate(t=>{LP.tab=t;lpStudioR()},t);await p.waitForTimeout(150);ok(await p.evaluate(()=>!!document.querySelector('#stm [data-xc=studio]')),'Studio tab '+t+': tombol 🧬')}
await p.evaluate(()=>document.querySelector('#stm [data-xc=studio]').click());await p.waitForTimeout(300);
const so=await p.evaluate(()=>({m:!!document.getElementById('xcm'),tab:XC.tab,src:XC.src2,sel:(document.getElementById('xcSel')||{}).value}));console.log(W,'studio->',JSON.stringify(so));ok(so.m&&so.tab=='s'&&so.src=='t0'&&so.sel=='t0','🧬 Studio membuka tab 2 pada teks yang dibuka');
await p.screenshot({path:out+'/studio-'+W+'.png'});
await p.evaluate(()=>{xcClose();lpClose(true)});
// 2. banner setelah simpan teks
await p.evaluate(()=>{tab='lib';render();const r=libParse('Judul: Banjir | Banjir\n\nParagraf 1\n[1.1] The zorblax near the quibblefrost village broke.\nArti: Zorblax dekat desa quibblefrost jebol.\nKata: zorblax=zorblax\n',{L:'en',fmt:'auto'});libSaveR(r,'r',0,true)});
await p.waitForTimeout(1400);
const bn=await p.evaluate(()=>{const e=document.getElementById('xcbn');return e?e.innerText:''});console.log(W,'banner:',bn.replace(/\n/g,' '));ok(/kata baru belum terindeks/.test(bn),'banner muncul setelah simpan');
const r=await p.evaluate(()=>{const e=document.getElementById('xcbn'),b=e.getBoundingClientRect();return{r:b.right<=innerWidth+1,sw:document.documentElement.scrollWidth<=innerWidth+1}});ok(r.r&&r.sw,'banner tidak melebar');
await p.screenshot({path:out+'/banner-'+W+'.png'});
await p.evaluate(()=>document.querySelector('#xcbn [data-xc=sel]').click());await p.waitForTimeout(300);
const so2=await p.evaluate(()=>({tab:XC.tab,sel:(document.getElementById('xcSel')||{}).value,id:S.lib[0].id,bn:!!document.getElementById('xcbn'),pv:(document.getElementById('xcPv')||{}).innerText}));
ok(so2.tab=='s'&&so2.sel==so2.id&&!so2.bn,'banner → tab 2 langsung pada teks itu ('+JSON.stringify(so2)+')');
// 3. chip di kartu
await p.evaluate(()=>{xcClose();tab='lib';S.o.libSec='r';libOpenId='';render()});await p.waitForTimeout(1200);
const chip=await p.evaluate(()=>[...document.querySelectorAll('.lbk.xcn')].map(e=>e.textContent));console.log(W,'chip:',JSON.stringify(chip));ok(chip.some(x=>/baru/.test(x)),'kartu teks menampilkan jumlah kandidat');
await p.screenshot({path:out+'/chip-'+W+'.png'});
// 5. Daftar
await p.evaluate(()=>{[['en','levee','Tanggul uji','B2','Tanggul itu bertahan.'],['en','drought','Kekeringan uji','C1',''],['de','die Dürre','Kekeringan uji','B1','']].forEach(a=>xcCommit({L:a[0],w:a[1],r:'',n:a[2],p:'N',e:a[4]?'The levee held. ('+a[4]+')':'',v:a[3]},a[1]=='levee'));xcOpen({tab:'l'})});
await p.waitForTimeout(300);
const cnt=()=>p.evaluate(()=>document.querySelectorAll('#xcLs .xcr').length);
ok(await cnt()==3,'Daftar: 3 kartu');
await p.fill('#xcQ','levee');await p.waitForTimeout(150);ok(await cnt()==1,'cari "levee" → 1');
await p.fill('#xcQ','');await p.selectOption('#xcFl','de');await p.waitForTimeout(150);ok(await cnt()==1,'filter bahasa de → 1');
await p.selectOption('#xcFl','');await p.selectOption('#xcFv','C1');await p.waitForTimeout(150);ok(await cnt()==1,'filter level C1 → 1');await p.selectOption('#xcFv','');await p.waitForTimeout(100);
await p.screenshot({path:out+'/daftar-'+W+'.png'});
await p.fill('#xcQ','levee');await p.waitForTimeout(100);
await p.evaluate(()=>document.querySelector('#xcLs [data-xc=edit]').click());await p.waitForTimeout(150);
await p.fill('#xcEn','Tanggul sungai');await p.fill('#xcEr','lavi');await p.selectOption('#xcEv','C1');await p.screenshot({path:out+'/edit-'+W+'.png'});
await p.evaluate(()=>document.querySelector('[data-xc=esave]').click());await p.waitForTimeout(200);
const ed=await p.evaluate(()=>{const x=S.xc.find(x=>x.w=='levee');const c=xcFind('en','levee');return{n:x.n,v:x.v,r:x.r,gl:c.c[2],lv:c.e[3]}});ok(ed.n=='Tanggul sungai'&&ed.v=='C1'&&ed.gl=='Tanggul sungai'&&ed.lv=='C1','edit tersimpan di S.xc dan kartu');
await p.evaluate(()=>document.querySelector('#xcLs [data-xc=del]').click());await p.waitForTimeout(250);
const dl=await p.evaluate(()=>({n:S.xc.length,f:!!xcFind('en','levee'),un:!!document.querySelector('#xcUn [data-xc=undo]'),pk:Object.keys(S.p).filter(k=>/x-tanggul/.test(k)).length}));ok(dl.n==2&&!dl.f&&dl.un&&dl.pk==0,'hapus: bersih + tombol Urungkan ('+JSON.stringify(dl)+')');
await p.screenshot({path:out+'/hapus-'+W+'.png'});
await p.evaluate(()=>document.querySelector('#xcUn [data-xc=undo]').click());await p.waitForTimeout(250);
const ud=await p.evaluate(()=>({n:S.xc.length,f:!!xcFind('en','levee'),pk:Object.keys(S.p).filter(k=>/x-tanggul/.test(k)).length}));ok(ud.n==3&&ud.f&&ud.pk==1,'Urungkan mengembalikan kartu + antrean belajar ('+JSON.stringify(ud)+')');
ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.querySelector('#xcm .edb').scrollWidth<=document.querySelector('#xcm .edb').clientWidth+1),'Daftar tanpa gulir horizontal');
// reload: S.xc sesudah hapus/edit bertahan
await p.evaluate(()=>{xcClose()});await p.waitForTimeout(500);await p.reload();await p.waitForTimeout(1500);
ok(await p.evaluate(()=>!!xcFind('en','levee')&&xcFind('en','levee').c[2]=='Tanggul sungai'),'setelah muat ulang: kartu hasil edit tetap ada');
// 6. batch prompt 2
await p.evaluate(()=>{const al='abcdefghijklmnopqrstuvwxyz',w=[];for(let k=0;k<100;k++)w.push('zq'+al[k%26]+al[(k*7+3)%26]+al[Math.floor(k/26)]+'xv');
 const f=w.map(x=>'The '+x+' came.'),i=f.map(()=>'x');S.lib.unshift({id:'big',t:'Besar',L:'en',c:Date.now(),ps:[{f,i,r:f.map(()=>''),a:1}],h:0,r:0,n:0,k:'r'});xcOpen({tab:'s',src:'big'})});
await p.waitForTimeout(500);
const bt=await p.evaluate(()=>({o:document.querySelectorAll('#xcBt option').length,pv:document.getElementById('xcPv').innerText.slice(0,40)}));console.log(W,'batch:',JSON.stringify(bt));ok(bt.o==2,'>80 kandidat → 2 bagian');
await p.evaluate(()=>document.querySelector('[data-xc=copy2]').click());await p.waitForTimeout(300);
const cl=await p.evaluate(()=>navigator.clipboard.readText());const nl=(cl.match(/^\d+\. /gm)||[]).length;ok(nl==80&&/BAGIAN 1 dari 2/.test(cl),'prompt bagian 1: 80 kandidat ('+nl+')');
await p.selectOption('#xcBt','2');await p.waitForTimeout(150);await p.evaluate(()=>document.querySelector('[data-xc=copy2]').click());await p.waitForTimeout(300);
const c2=await p.evaluate(()=>navigator.clipboard.readText());const l2=(c2.match(/^\d+\. /gm)||[]).length;ok(l2>0&&l2<=80&&/BAGIAN 2 dari 2/.test(c2)&&/^81\. /m.test(c2),'prompt bagian 2: nomor lanjut 81 ('+l2+')');
await p.screenshot({path:out+'/batch-'+W+'.png'});
await cx.close()}
ok(!errs.length,'tanpa galat konsol: '+errs.slice(0,3).join(' || '));
console.log(bad?'ADA GAGAL '+bad:'BROWSER OK 8.4.1');await b.close()})();
