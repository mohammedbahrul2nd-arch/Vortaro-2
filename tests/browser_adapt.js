/* Uji browser 8.8.8 (Playwright; server statis :8765 dari docs/): alur Adaptasi Level penuh untuk 6 bahasa, lewat klik nyata.
   node tests/browser_adapt.js [folder_png] */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const out=process.argv[2]||'/tmp/ad_png';fs.mkdirSync(out,{recursive:true});
const K=f=>fs.readFileSync(path.join(__dirname,'korpus',f),'utf8').trim();
(async()=>{const b=await chromium.launch();const errs=[];let bad=0,n=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('GAGAL:',m)}};
const p=await b.newPage({viewport:{width:390,height:844},colorScheme:'dark'});p.on('pageerror',e=>errs.push('pageerror '+e));p.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(1500);
await p.evaluate(()=>{const x=[...document.querySelectorAll('button')].find(b=>/Lewati/.test(b.textContent));if(x)x.click();document.querySelectorAll('.vrob,.onb').forEach(e=>e.remove());document.body.style.overflow=''});
const cl=async sel=>{await p.evaluate(s=>{const e=document.querySelector(s);if(!e)throw new Error('tak ada '+s);e.click()},sel);await p.waitForTimeout(120)};
const sel=async(id,v)=>{await p.evaluate(([i,v])=>{const e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))},[id,v]);await p.waitForTimeout(100)};
for(const L of['de','en','ja','nl','eo','zh']){
 const src=K(L+'_sulit.txt'),mud=K(L+'_mudah.txt').split('\n').filter(x=>x.trim());
 const lvs=await p.evaluate(l=>xcLevels(l),L);
 await p.evaluate(([l,s])=>{adOpen({L:l,src:s})},[L,src]);await p.waitForTimeout(200);
 ok(await p.evaluate(()=>!!document.getElementById('adm')),L+': layar #adm terbuka');
 await sel('adL',L);await sel('adLv',lvs[0]);
 await p.evaluate(s=>{const e=document.getElementById('adSrc');e.value=s;e.dispatchEvent(new Event('input',{bubbles:true}))},src);
 await cl('[data-ad=scan]');
 const cov=await p.evaluate(()=>document.querySelector('#adm .card.adcv')?document.querySelector('#adm .card.adcv').innerText:'');ok(/setara/i.test(cov),L+': kartu pindai tampil ('+cov.slice(0,50).replace(/\n/g,' ')+')');
 await p.screenshot({path:out+'/'+L+'_1scan.png'});
 /* prompt: lengkap lalu ringkas, tangkap lewat adPrompt() */
 const pr=await p.evaluate(()=>{AD.cp=0;const a=adPrompt();AD.cp=1;const b=adPrompt();AD.cp=0;return{a,b}});
 ok(/CONTOH BENTUK/.test(pr.a)&&/CONTOH BENTUK/.test(pr.b)&&pr.b.length<3500&&pr.a.includes(src.slice(0,30)),L+': prompt memuat contoh + sumber ('+pr.a.length+'/'+pr.b.length+')');
 await cl('[data-ad=copy]');
 /* jawaban AI tiruan: kalimat mudah + Arti + Kata + kosakata, dibungkus pagar kode + CRLF + tebal */
 const rom=(L=='ja'||L=='zh');
 const body=['Judul: Adaptasi '+lvs[0]+' · Uji | Uji','','Paragraf 1'].concat(mud.map((s,i)=>'**[1.'+(i+1)+']** '+s+'\n'+(rom?'Romaji: tes\n':'')+'**Arti:** arti tes '+(i+1))).join('\n');
 const vw=await p.evaluate(([l,s])=>{const c=adCover(l,adSplit(s),adLvIdx(l,AD.lv));return c.un.slice(0,3).map(x=>x.w)},[L,src]);
 const voc='=== KOSAKATA BARU ===\n'+vw.map(w=>w+' | | arti uji | N | '+lvs[0]+' | contoh uji. (arti)').join('\n');
 const ans='Berikut hasilnya:\r\n```\r\n'+body+'\r\n'+voc+'\r\nCek: 85–90%\r\n```\r\nSemoga membantu.';
 await cl('[data-ad=step][data-v=out]');
 await p.evaluate(a=>{const e=document.getElementById('adOut');e.value=a;e.dispatchEvent(new Event('input',{bubbles:true}))},ans);
 await cl('[data-ad=check]');await p.waitForTimeout(200);
 const res=await p.evaluate(()=>({err:AD.res&&AD.res.err,ns:AD.res&&AD.res.sents&&AD.res.sents.length,nr:AD.res&&AD.res.rows&&AD.res.rows.length,cek:AD.res&&AD.res.cek,html:document.getElementById('adm').innerText}));
 ok(!res.err&&res.ns==mud.length&&res.cek==85,L+': hasil terbaca ('+(res.err||res.ns+' kalimat, cek '+res.cek)+')');
 ok(/Setara/.test(res.html)&&/Pratinjau/.test(res.html),L+': kartu hasil + pratinjau tampil');
 await p.screenshot({path:out+'/'+L+'_2hasil.png'});
 /* perbaiki kalimat bermasalah (bila ada) */
 const hasFix=await p.evaluate(()=>!!document.querySelector('[data-ad=fix],[data-ad=fixgo],[data-ad=fixp]'));
 /* simpan */
 const before=await p.evaluate(()=>S.lib.length);
 const sv=await p.evaluate(()=>[...document.querySelectorAll('#adm [data-ad=save]')].length);ok(sv>=1,L+': tombol Simpan ada');
 await cl('[data-ad=save]');await p.waitForTimeout(300);
 const after=await p.evaluate(()=>({n:S.lib.length,nw:(S.xc||[]).length,t:S.lib[S.lib.length-1]&&S.lib[S.lib.length-1].t,m:!!document.getElementById('adm')}));
 ok(after.n==before+1,L+': teks tersimpan di Pustaka ('+after.t+')');
 await p.evaluate(()=>{adClose();AD.src='';AD.res=null;AD.out='';AD.acc=[];AD.hist=[];AD.cov=null;AD.round=1;AD.lv='';delete S.adDraft});
}
/* putaran kedua + Kembalikan, bahasa de */
await p.evaluate(()=>adOpen({L:'de',src:'Obwohl die Regierung die Verhandlungen für gescheitert erklärt hatte, setzten die Delegierten ihre Bemühungen fort.'}));await p.waitForTimeout(150);
await sel('adLv','A1');await cl('[data-ad=scan]');await cl('[data-ad=step][data-v=out]');
await p.evaluate(()=>{const e=document.getElementById('adOut');e.value='Judul: x | y\n\nParagraf 1\n[1.1] Die Regierung sagt: Nein.\nArti: Pemerintah berkata: tidak.\n[1.2] Der Mann kommt später an.\nArti: Pria itu tiba nanti.\n=== KOSAKATA BARU ===\nankommen | | tiba | V | A1 | Er kommt an. (Dia tiba.)'});
await cl('[data-ad=check]');
ok(await p.evaluate(()=>AD.res&&!AD.res.err),'putaran 1 terbaca');
await p.evaluate(()=>adMore());await p.waitForTimeout(150);ok(await p.evaluate(()=>AD.round==2&&!!document.querySelector('[data-ad=back]')),'putaran 2 + tombol kembali');
await cl('[data-ad=back]');await p.waitForTimeout(200);ok(await p.evaluate(()=>AD.round==1&&AD.res&&!AD.res.err),'kembali ke putaran 1 terbaca ulang');
await p.screenshot({path:out+'/de_3kembali.png'});
/* mode ringkas + register/genre */
await cl('[data-ad=step][data-v=in]');await p.evaluate(()=>{const c=document.getElementById('adCp');c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))});
await sel('adReg','santai');await sel('adGen','dialog');
const pr2=await p.evaluate(()=>adPrompt());ok(/GAYA/.test(pr2)&&/CONTOH BENTUK/.test(pr2),'ringkas + gaya + contoh');
/* Pustaka → tombol 🎯 */
await p.evaluate(()=>{adClose();tab='lib';render()});await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!document.querySelector('[data-ad=open],[data-xc=ad],[data-lp=ad]')||[...document.querySelectorAll('button')].some(b=>/🎯/.test(b.textContent))),'tombol 🎯 ada di Pustaka');
/* layar sempit 320 px: tidak ada gulir horizontal */
await p.setViewportSize({width:320,height:700});await p.evaluate(()=>adOpen({L:'ja',src:'私は昨日、友達と一緒に新しい映画を見に行きました。'}));await p.waitForTimeout(200);await cl('[data-ad=scan]');
ok(await p.evaluate(()=>{const m=document.querySelector('#adm .eds');return m.scrollWidth<=m.clientWidth+1}),'320 px: tanpa gulir horizontal');
await p.screenshot({path:out+'/ja_320.png'});
const real=errs.filter(e=>!/favicon|manifest|net::ERR|Failed to load resource/.test(e));
ok(real.length==0,'tanpa galat JS/konsol: '+real.slice(0,3).join(' | '));
console.log(bad?'browser_adapt GAGAL '+bad+' dari '+n:'browser_adapt OK '+n+' asersi');await b.close();process.exitCode=bad?1:0})();

/* ===== bagian 2: perbaikan 🛠, teks panjang bertahap, masukan aneh ===== */
(async()=>{const b=await chromium.launch();const errs=[];let bad=0,n=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('GAGAL:',m)}};
const p=await b.newPage({viewport:{width:390,height:844},colorScheme:'light'});p.on('pageerror',e=>errs.push('pageerror '+e));p.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
p.on('dialog',d=>d.accept());
await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(1500);
await p.evaluate(()=>{const x=[...document.querySelectorAll('button')].find(b=>/Lewati/.test(b.textContent));if(x)x.click();document.querySelectorAll('.vrob,.onb').forEach(e=>e.remove());document.body.style.overflow=''});
const cl=async sel=>{await p.evaluate(s=>{const e=document.querySelector(s);if(!e)throw new Error('tak ada '+s);e.click()},sel);await p.waitForTimeout(120)};
const sel=async(id,v)=>{await p.evaluate(([i,v])=>{const e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))},[id,v]);await p.waitForTimeout(100)};
const paste=async a=>{await cl('[data-ad=step][data-v=out]');await p.evaluate(a=>{const e=document.getElementById('adOut');e.value=a;e.dispatchEvent(new Event('input',{bubbles:true}))},a);await cl('[data-ad=check]');await p.waitForTimeout(150)};
/* A. perbaikan kalimat bermasalah */
await p.evaluate(()=>adOpen({L:'de',src:'Die Regierung hat die Verhandlungen für gescheitert erklärt.'}));await sel('adLv','A1');await cl('[data-ad=scan]');
await paste('Judul: x | y\n\nParagraph 1\n[1.1] Die Regierung erklärt die Verhandlungen für gescheitert.\nArti: Pemerintah menyatakan gagal.\n[1.2] Ich wohne in Berlin.\nArti: Aku tinggal di Berlin.\n=== KOSAKATA BARU ===\nVerhandlung | | perundingan | N | B1 | x');
const A=await p.evaluate(()=>({bad:AD.res.bad.length,btn:!!document.querySelector('[data-ad=fix]')}));console.log('perbaikan:',JSON.stringify(A));
ok(A.btn&&A.bad>=1,'tombol 🛠 muncul bila ada kalimat bermasalah');
if(A.btn){await cl('[data-ad=fix]');const fp=await p.evaluate(()=>({fixP:AD.fixP&&AD.fixP.slice(),step:AD.step}));ok(fp.fixP&&fp.fixP.length>=1,'mode perbaikan aktif '+JSON.stringify(fp));
 const lab=fp.fixP[0];await paste('**['+lab+']** Die Regierung sagt: Nein.\n**Arti:** Pemerintah berkata: tidak.');
 const r=await p.evaluate(()=>({m:AD.fixMsg,u:!!AD.undo,s:AD.res&&AD.res.sents[0]}));ok(/diganti/.test(r.m)&&r.u&&/Nein/.test(r.s),'perbaikan diterapkan lewat klik: '+r.m);
 await cl('[data-ad=undo]');ok(await p.evaluate(()=>/gescheitert/.test(AD.res.sents[0])),'Kembalikan memulihkan kalimat')}
/* B. teks panjang → bagian-bagian */
const para=i=>Array.from({length:9},(_,j)=>'Ich habe heute Nummer '+(i*10+j)+' gesehen.').join(' ');
const longTxt=[0,1,2,3].map(para).join('\n\n');
await p.evaluate(t=>adOpen({L:'de',src:t}),longTxt);await sel('adLv','A2');
const np=await p.evaluate(()=>({n:AD.parts.length,m:adMulti()}));console.log('bagian:',JSON.stringify(np));ok(np.n>=2&&np.m,'teks panjang dipotong ('+np.n+' bagian)');
for(let i=0;i<np.n;i++){const pr=await p.evaluate(()=>adPrompt());ok(new RegExp('BAGIAN '+(i+1)+' dari '+np.n).test(pr),'prompt bagian '+(i+1));
 await paste('Judul: t | t\n\nParagraf 1\n[1.1] Ich sehe das.\nArti: Aku lihat itu.\n[1.2] Ich gehe heim.\nArti: Aku pulang.\n=== KOSAKATA BARU ===\nheim | | pulang | O | A1 | x'+(i<np.n-1?'':''));
 if(i<np.n-1){ok(await p.evaluate(k=>AD.res&&AD.res.partDone==k,[i+1][0]),'bagian '+(i+1)+' tersimpan');await cl('[data-ad=nextpart]')}}
ok(await p.evaluate(n=>AD.res&&!AD.res.err&&AD.res.sents.length==n*2,np.n),'bagian digabung: '+np.n*2+' kalimat');
/* C. masukan aneh: tidak melempar galat, tidak ada HTML lolos */
const odd=['','   ','1234 5678 9012','<img src=x onerror=window.__xss=1> <script>window.__xss=1</script> Ich bin hier.','😀😀 Ich 😀 gehe. 🎉','Ich gehe. '.repeat(400),'Mixed: Ich gehe 日本語 and English words.','Ünïcödé Straße: Größe, Äpfel. Es ist schön!'];
for(const t of odd){await p.evaluate(t=>adOpen({L:'de',src:t}),t);await sel('adLv','A1');
 try{await cl('[data-ad=scan]')}catch(e){ok(false,'scan melempar pada «'+t.slice(0,15)+'»')}
 await p.evaluate(()=>{AD.cp=1;try{adPrompt()}catch(e){window.__pe=String(e)}AD.cp=0;try{adPrompt()}catch(e){window.__pe=String(e)}});}
ok(await p.evaluate(()=>!window.__pe),'prompt tidak melempar untuk masukan aneh: '+await p.evaluate(()=>window.__pe));
ok(await p.evaluate(()=>!window.__xss&&!document.querySelector('#adm img[src=x]')),'HTML di teks sumber tidak dieksekusi');
/* hasil dengan jawaban AI berbahaya */
await p.evaluate(()=>adOpen({L:'de',src:'Ich gehe.'}));await sel('adLv','A1');await cl('[data-ad=scan]');
await paste('Judul: <img src=x onerror=window.__xss=2> | y\n\nParagraf 1\n[1.1] Ich <b>gehe</b> <script>window.__xss=3</script>.\nArti: <img src=x onerror=window.__xss=4>\n=== KOSAKATA BARU ===\n<img src=x onerror=window.__xss=5> | | <b>x</b> | N | A1 | y');
ok(await p.evaluate(()=>!window.__xss&&!document.querySelector('#adm img[src=x],#adm script')),'HTML di jawaban AI di-escape');
/* jawaban rusak: pesan spesifik, tidak melempar */
const broken=['halo saya AI','Arti: saja','[1.1] Ich gehe.','=== KOSAKATA BARU ===\na | b','Judul: x\nParagraf 1\n[1.1] Ich gehe.\nArti: Aku pergi.'];
for(const t of broken){await p.evaluate(()=>{adOpen({L:'de',src:'Ich gehe.'})});await sel('adLv','A1');await paste(t);
 const r=await p.evaluate(()=>({e:AD.res&&AD.res.err,ok:AD.res&&!AD.res.err,vs:AD.res&&AD.res.vs}));ok(r.e||r.ok,'jawaban rusak «'+t.slice(0,20).replace(/\n/g,'⏎')+'» → '+(r.e?'err: '+r.e.slice(0,50):'terbaca, vs='+r.vs))}
const real=errs.filter(e=>!/favicon|manifest|net::ERR|Failed to load resource/.test(e));ok(real.length==0,'bagian 2 tanpa galat JS: '+real.slice(0,3).join(' | '));
console.log(bad?'browser_adapt2 GAGAL '+bad+' dari '+n:'browser_adapt2 OK '+n+' asersi');await b.close();process.exitCode=(process.exitCode||bad)?1:0})();

/* ===== bagian 3 (8.9.1): mode NAIK di peramban: kartu pindai, hasil, «Naikkan lagi», ganti level di putaran 2, 320 px ===== */
(async()=>{const b=await chromium.launch();const errs=[];let bad=0,n=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('GAGAL:',m)}};
const p=await b.newPage({viewport:{width:390,height:844},colorScheme:'light'});p.on('pageerror',e=>errs.push('pageerror '+e));p.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
p.on('dialog',d=>d.accept());
await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(1500);
await p.evaluate(()=>{const x=[...document.querySelectorAll('button')].find(b=>/Lewati/.test(b.textContent));if(x)x.click();document.querySelectorAll('.vrob,.onb').forEach(e=>e.remove());document.body.style.overflow=''});
const cl=async sel=>{await p.evaluate(s=>{const e=document.querySelector(s);if(!e)throw new Error('tak ada '+s);e.click()},sel);await p.waitForTimeout(120)};
const sel=async(id,v)=>{await p.evaluate(([i,v])=>{const e=document.getElementById(i);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))},[id,v]);await p.waitForTimeout(100)};
const paste=async a=>{await cl('[data-ad=step][data-v=out]');await p.evaluate(a=>{const e=document.getElementById('adOut');e.value=a;e.dispatchEvent(new Event('input',{bubbles:true}))},a);await cl('[data-ad=check]');await p.waitForTimeout(200)};
const EASY='My name is Tom. I am twenty years old. I live in a small house. I have a dog. My dog is big and nice. I like to eat bread and drink milk. On Sunday I play football with my friend.';
await p.evaluate(t=>adOpen({L:'en',src:t}),EASY);await p.waitForTimeout(150);await sel('adLv','B2');await cl('[data-ad=scan]');
const cov=await p.evaluate(()=>({t:document.querySelector('#adm .card.adcv').innerText,dir:AD.cov.dir,upm:AD.upm,bar:!!document.querySelector('#adm .adbar[aria-label^="Kata setingkat"]')}));
ok(cov.dir=='naik'&&cov.upm&&/lebih mudah dari B2/.test(cov.t),'naik: kartu pindai «lebih mudah dari B2» ('+cov.t.slice(0,50).replace(/\n/g,' ')+')');ok(cov.bar,'naik: bar kartu pindai = kata setingkat pita');
const pr=await p.evaluate(()=>adPrompt());ok(/NAIKKAN LEVEL/.test(pr)&&!/MAKSIMAL (?:\d|1\d|20|21) /.test(pr),'naik: prompt NAIKKAN, tanpa MAKSIMAL < 22');
await p.screenshot({path:'/tmp/ad_png/en_naik_1scan.png'});
await paste('Judul: Naik · Uji | Uji\n\nParagraf 1\n[1.1] My name is Tom.\nArti: Namaku Tom.\n[1.2] I have a dog.\nArti: Aku punya anjing.\n[1.3] Notwithstanding the cost, he endeavoured unequivocally to go.\nArti: Meski biayanya, dia berusaha dengan tegas pergi.\n=== KOSAKATA BARU ===\nhouse | | rumah | N | A1 | I live in a house. (Aku tinggal di rumah.)\nCek: 90%');
const res=await p.evaluate(()=>({err:AD.res&&AD.res.err,t:document.getElementById('adm').innerText,bar:!!document.querySelector('#adm .adbar[aria-label^="Kata setingkat"]'),old:!!document.querySelector('#adm .adbar[aria-label="Setara B2"]')}));
ok(!res.err,'naik: jawaban terbaca '+(res.err||''));ok(/terlalu mudah/.test(res.t),'naik: kalimat «terlalu mudah» ditandai');ok(/Kata setingkat B1–B2/.test(res.t)&&res.bar&&!res.old,'naik: meter utama = kata setingkat pita');
ok(/Kata belum ada di database/.test(res.t)&&/cek manual/.test(res.t),'naik: daftar kata belum ada di database (cek manual)');
ok(await p.evaluate(()=>[...document.querySelectorAll('#adm button')].some(b=>/↻ Naikkan lagi/.test(b.textContent))),'naik: tombol «↻ Naikkan lagi»');
await p.screenshot({path:'/tmp/ad_png/en_naik_2hasil.png'});
/* putaran 2: ganti level ke A1 -> prompt mode turun (bug 8.9.0) */
await p.evaluate(()=>adMore());await p.waitForTimeout(200);
ok(await p.evaluate(()=>AD.round==2&&AD.upm===true&&/NAIKKAN/.test(adPrompt())),'putaran 2 level B2: tetap naik');
await sel('adLv','A1');
const r2=await p.evaluate(()=>({upm:AD.upm,p:adPrompt(),dir:AD.cov&&AD.cov.dir}));ok(r2.upm===false&&!/NAIKKAN LEVEL/.test(r2.p),'putaran 2 ganti ke A1: prompt mode turun (dir '+r2.dir+')');
await sel('adLv','B2');ok(await p.evaluate(()=>AD.upm===true&&/NAIKKAN LEVEL/.test(adPrompt())),'putaran 2 kembali ke B2: naik lagi');
/* 320 px: tanpa gulir horizontal pada kartu pindai & hasil naik */
await p.setViewportSize({width:320,height:700});await p.evaluate(t=>{adClose();adOpen({L:'en',src:t})},EASY);await p.waitForTimeout(150);await sel('adLv','B2');await cl('[data-ad=scan]');
ok(await p.evaluate(()=>{const m=document.querySelector('#adm .eds');return m.scrollWidth<=m.clientWidth+1}),'320 px naik: kartu pindai tanpa gulir horizontal');
await paste('Judul: Naik · Uji | Uji\n\nParagraf 1\n[1.1] My name is Tom.\nArti: Namaku Tom.\n[1.2] Notwithstanding the cost, he endeavoured unequivocally to go.\nArti: x\n=== KOSAKATA BARU ===\nhouse | | rumah | N | A1 | I live in a house. (Aku tinggal di rumah.)');
ok(await p.evaluate(()=>{const m=document.querySelector('#adm .eds');return m.scrollWidth<=m.clientWidth+1}),'320 px naik: kartu hasil tanpa gulir horizontal');
await p.screenshot({path:'/tmp/ad_png/en_naik_320.png'});
const real=errs.filter(e=>!/favicon|manifest|net::ERR|Failed to load resource/.test(e));ok(real.length==0,'bagian 3 tanpa galat JS: '+real.slice(0,3).join(' | '));
console.log(bad?'browser_adapt3 GAGAL '+bad+' dari '+n:'browser_adapt3 OK '+n+' asersi');await b.close();process.exitCode=(process.exitCode||bad)?1:0})();
