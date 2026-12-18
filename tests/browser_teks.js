/* Cek browser Teks terpadu (Playwright, butuh server di :8765): (cd docs && python3 -m http.server 8765 &) ; node tests/browser_teks.js [folder_png] */
const {chromium}=require('playwright');const out=process.argv[2]||'/tmp/teks_png';require('fs').mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch();const errs=[];let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('GAGAL:',m)}};
for(const [name,vp,scheme] of [['ponsel',{width:390,height:844},'light'],['ponsel_gelap',{width:390,height:844},'dark'],['desktop',{width:1100,height:800},'light']]){
 const p=await b.newPage({viewport:vp,colorScheme:scheme});p.on('pageerror',e=>errs.push(name+': '+String(e)));p.on('console',m=>{if(m.type()=='error')errs.push(name+' console: '+m.text())});
 await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(1500);
 await p.evaluate(()=>{const x=[...document.querySelectorAll('button')].find(b=>/Lewati/.test(b.textContent));if(x)x.click()});await p.waitForTimeout(300);await p.evaluate(()=>{document.querySelectorAll('.vrob,.onb').forEach(e=>e.remove());document.body.style.overflow=''});
 const seed=await p.evaluate(()=>{const T=[['de','Hari','Ich stehe jeden Morgen um sieben Uhr auf. Er ruft mich heute Abend an.','Saya bangun jam tujuh. Dia menelepon saya.'],['nl','Dag','Ik sta om zeven uur op. Hij belt zijn moeder op.','Saya bangun. Dia menelepon.'],['en','Day','She turned it off. They look forward to the weekend.','Dia mematikannya. Mereka menantikan akhir pekan.'],['zh','Hari','我每天早上七点起床。他喜欢吃苹果。','Saya bangun jam tujuh. Dia suka apel.'],['ja','Hari','私は毎日七時に起きて、ご飯を食べました。','Saya bangun jam tujuh.']];
  S.lib=[];const t0=performance.now();
  T.forEach(([L,t,f,i],ix)=>{const fs=f.split(/(?<=[.。])\s*/).filter(Boolean),is=i.split(/(?<=[.。])\s*/).filter(Boolean);S.lib.push({id:'t'+ix,t,L,c:Date.now(),ps:[{f:fs,i:is,r:fs.map(()=>''),a:1}],h:0,r:0,n:0,k:ix==1?'l':(ix==2?undefined:'r')})});
  S.o.libSec='r';tab='lib';libOpenId='t0';render();return{ms:Math.round(performance.now()-t0),n:S.lib.length}});
 await p.waitForTimeout(600);
 const cnt=await p.evaluate(()=>({vt:document.querySelectorAll('.vt').length,sp:document.querySelectorAll('.vt.vsp').length,lk:document.querySelectorAll('.vtlk').length,tab:document.querySelector('.lbseg').innerText.replace(/\n/g,' ')}));
 ok(cnt.vt>5,name+': ada kata bergaris bawah ('+cnt.vt+')');ok(cnt.sp>=2,name+': kata kerja terpisah ('+cnt.sp+')');ok(cnt.lk>=1,name+': chip tautan');ok(!/Listening|Reading/.test(cnt.tab),name+': tab tanpa Listening/Reading ('+cnt.tab+')');
 const css=await p.evaluate(()=>{const e=document.querySelector('.vt');const c=getComputedStyle(e);return{u:c.textDecorationLine,col:c.textDecorationColor,cur:c.cursor}});
 ok(/underline/.test(css.u),name+': underline aktif');ok(css.col!=''&&css.cur=='pointer',name+': warna & kursor');
 await p.screenshot({path:`${out}/${name}_teks.png`});
 await p.click('#lbl .vt.vsf');await p.waitForTimeout(400);
 const pop=await p.evaluate(()=>{const e=document.getElementById('vtp');if(!e)return null;const r=e.getBoundingClientRect();return{txt:e.innerText.slice(0,200),h:r.height,btm:r.bottom,vh:innerHeight,sep:!!e.querySelector('.vtsep')}});
 ok(pop&&pop.txt.length>20,name+': popup terbuka');ok(pop&&pop.sep,name+': banner kata kerja terpisah');ok(pop&&pop.h<pop.vh*0.7,name+': popup tak menutupi layar');
 await p.screenshot({path:`${out}/${name}_popup.png`});
 await p.click('[data-vt-a=next]');await p.waitForTimeout(200);ok(await p.evaluate(()=>!!document.getElementById('vtp')),name+': navigasi ›');
 await p.click('[data-vt-a=close]');await p.waitForTimeout(200);ok(await p.evaluate(()=>!document.getElementById('vtp')),name+': popup tertutup');
 /* pemutar */
 await p.evaluate(()=>{libAct('libgo',0,'t0');});await p.waitForTimeout(600);
 const pl=await p.evaluate(()=>({m:!!document.getElementById('stm'),vt:document.querySelectorAll('#stm .vt').length,list:document.querySelectorAll('#lpList .vt').length}));
 ok(pl.m&&pl.vt>0&&pl.list>0,name+': pemutar memuat garis bawah ('+JSON.stringify(pl)+')');
 await p.screenshot({path:`${out}/${name}_pemutar.png`});
 await p.click('#lpNow .vt');await p.waitForTimeout(300);ok(await p.evaluate(()=>!!document.getElementById('vtp')&&!!document.getElementById('stm')),name+': ketuk kata di pemutar membuka popup tanpa menutup pemutar');
 await p.evaluate(()=>{vtClose();lpClose()});
 /* bahasa lain: waktu indeks + tidak ada galat */
 const tm=await p.evaluate(()=>{const r={};for(const L of ['nl','en','zh','ja']){const t=performance.now();vtAnn(L,'Test');r[L]=Math.round(performance.now()-t)}return r});console.log(name,'indeks ms',JSON.stringify(tm),'render awal',seed.ms+'ms');
 const ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+4);ok(!ov,name+': tidak ada scroll horizontal');
 await p.close()}
if(errs.length){bad++;console.log('GALAT JS:',errs.slice(0,5))}
await b.close();console.log(bad?'ADA GAGAL '+bad:'browser_teks: lolos');process.exit(bad?1:0)})();
