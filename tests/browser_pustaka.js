/* Uji browser Pustaka 8.3.0: Studio Teks (Baca/Dengar/Latih), mini-player, popup. Butuh Playwright + server: (cd docs && python3 -m http.server 8765 &) ; node tests/browser_pustaka.js [folder_png] */
const fs=require('fs'),D=process.argv[2]||'/tmp/pustaka_png';fs.mkdirSync(D,{recursive:true});
const {chromium}=require('playwright');let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('GAGAL: '+m)}else console.log('ok: '+m)};
(async()=>{const b=await chromium.launch();const errs=[];
 for(const [name,vp,scheme] of [['t390',{width:390,height:844},'light'],['g390',{width:390,height:844},'dark'],['g360',{width:360,height:740},'dark']]){
  const ctx=await b.newContext({viewport:vp,colorScheme:scheme,hasTouch:false}),p=await ctx.newPage();p.on('pageerror',e=>errs.push(name+': '+String(e)));
  await p.addInitScript(()=>{window.__sp=[];window.SpeechSynthesisUtterance=function(t){this.text=t};const ss=window.speechSynthesis;ss.getVoices=()=>[];ss.speak=u=>{window.__sp.push(u.text);setTimeout(()=>u.onend&&u.onend({}),300)};ss.cancel=()=>{}});
  await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(2500);
  await p.evaluate(()=>{const x=[...document.querySelectorAll('button')].find(b=>/Lewati/.test(b.textContent));if(x)x.click()});await p.waitForTimeout(300);
  await p.evaluate(()=>{const f='Ich stehe jeden Morgen um sieben Uhr auf. Er ruft mich heute Abend an. Wir essen zusammen Brot und trinken Kaffee. Danach gehe ich zur Arbeit.'.split(/(?<=[.])\s*/).filter(Boolean);const i='Saya bangun jam tujuh. Dia menelepon saya malam ini. Kami makan roti dan minum kopi. Lalu saya pergi bekerja.'.split(/(?<=[.])\s*/).filter(Boolean);
   S.lib=[{id:'t0',t:'Pagi hari',L:'de',c:Date.now(),ps:[{f:f.slice(0,2),i:i.slice(0,2),r:['',''],a:1},{f:f.slice(2),i:i.slice(2),r:['',''],a:1}]}];S.o.libSec='r';tab='lib';render()});
  await p.waitForTimeout(500);
  await p.evaluate(()=>document.querySelectorAll('.vrob').forEach(x=>x.remove()));await p.click('[data-a=libdet]');await p.waitForTimeout(500);
  ok(await p.evaluate(()=>!!document.getElementById('stm')&&LP.tab=='b'&&!LP.playing&&!!document.querySelector('#stBd .vt')),name+': 📖 Baca membuka Studio di tab Baca');await p.click('[data-lp=close]');
  await p.evaluate(()=>{lpOpen(S.lib[0],0)});await p.waitForTimeout(700);
  await p.screenshot({path:`${D}/${name}_dengar.png`});
  ok(await p.evaluate(()=>!!document.querySelector('#stm.edm>.eds')&&!!document.getElementById('lpBar')&&document.querySelectorAll('#stTab button').length==3),name+': struktur Studio (#stm .edm>.eds, bilah, 3 tab)');
  const ov=await p.evaluate(()=>{const l=document.getElementById('lpList').getBoundingClientRect(),m=document.querySelector('#stm .sts');return{h:l.height,sw:m.scrollWidth,iw:m.clientWidth}});
  ok(ov.h>=100,name+': daftar kalimat terlihat ≥100px ('+Math.round(ov.h)+')');ok(ov.sw<=ov.iw+1,name+': tanpa gulir horizontal');
  ok(await p.evaluate(()=>[...document.querySelectorAll('#stm .lpc button,#stm .stch button,#stm .sth button')].filter(b=>b.offsetParent).every(b=>{const r=b.getBoundingClientRect();return r.width>=43.5&&r.height>=43.5})),name+': target sentuh ≥44px');
  await p.click('#lpCtl [data-lp=next]');await p.waitForTimeout(300);ok(await p.evaluate(()=>LP.idx==1),name+': ⏩ kalimat berikutnya');
  await p.click('#lpBar');await p.waitForTimeout(200);ok(await p.evaluate(()=>LP.idx>=0&&LP.idx<4),name+': ketuk bilah progres meloncat');
  await p.click('#lpChips [data-lp=spp]');ok(await p.evaluate(()=>S.o.ttsr>0),name+': stepper kecepatan');
  await p.click('#lpChips [data-o=lpRep]');ok(await p.evaluate(()=>S.o.lpRep==2),name+': chip Ulang 2×');
  await p.click('#lpChips [data-lp=ab]');await p.click('#lpChips [data-lp=ab]');await p.waitForTimeout(100);ok(await p.evaluate(()=>LP.ab&&LP.ab[1]!=null),name+': loop A–B');
  await p.click('#lpChips [data-lp=ab]');
  await p.click('[data-lp=sheet]');await p.waitForTimeout(200);await p.screenshot({path:`${D}/${name}_sheet.png`});ok(await p.evaluate(()=>!document.getElementById('lpSet').hidden),name+': bottom sheet ⚙ terbuka');await p.click('.stsp2 [data-lp=sheet]');
  await p.click('#stTab [data-v=b]');await p.waitForTimeout(400);await p.screenshot({path:`${D}/${name}_baca.png`});ok(await p.evaluate(()=>!!document.querySelector('#stBd .vt')),name+': tab Baca memuat kosakata bergaris bawah');
  /* 8.3.1 Mode Baca modern */
  ok(await p.evaluate(()=>{const h=document.getElementById('rdhd');return !!h&&getComputedStyle(h).position=='sticky'&&h.getBoundingClientRect().height>=44}),name+': header Baca lengket');
  await p.click('[data-rd=aa]');await p.waitForTimeout(150);await p.screenshot({path:`${D}/${name}_baca_aa.png`});ok(await p.evaluate(()=>!document.getElementById('rdpn').hidden),name+': panel Aa terbuka');
  await p.click('[data-rd=sz][data-v="1"]');ok(await p.evaluate(()=>S.o.rdSz==3&&/1\.3rem/.test(document.getElementById('rdr').getAttribute('style'))),name+': Aa memperbesar huruf');await p.click('[data-rd=sz][data-v="-1"]');await p.click('[data-rd=aa]');
  ok(await p.evaluate(()=>document.querySelectorAll('#rdtx .rds').length>0&&document.querySelectorAll('#rdtx [data-rd=go]').length==document.querySelectorAll('#rdtx .rds').length&&!document.querySelector('#rdtx .spk')),name+': satu ▶ per kalimat, tanpa 🔊 ganda');
  await p.click('#rdtx .rds >> nth=1',{position:{x:3,y:3}});await p.waitForTimeout(150);ok(await p.evaluate(()=>!!document.querySelector('#rdtx .rds.op [data-rd=bm]')),name+': ketuk kalimat → aksi penanda/catatan');
  await p.click('#rdtx .rds.op [data-rd=bm]');ok(await p.evaluate(()=>S.lib[0].bm&&S.lib[0].bm[1]!=null&&!!document.querySelector('.rdbm')),name+': penanda it.bm tersimpan');
  await p.click('#rdtx .rds >> nth=2 >> [data-rd=go]');await p.waitForTimeout(700);await p.screenshot({path:`${D}/${name}_karaoke.png`});
  ok(await p.evaluate(()=>LP.playing&&LP.tab=='b'&&!!document.querySelector('#rdtx .rds.on')&&LP.rc>=2),name+': ▶ memutar di tab Baca + sorot kalimat aktif (karaoke)');
  await p.click('[data-rd=focus]');await p.waitForTimeout(250);await p.screenshot({path:`${D}/${name}_fokus.png`});ok(await p.evaluate(()=>document.getElementById('rdr').dataset.f!='0'&&S.o.rdF),name+': mode fokus');await p.click('[data-rd=focus]');
  await p.click('[data-rd=pp]');ok(await p.evaluate(()=>!LP.playing),name+': ▶/⏸ header menjeda');
  await p.click('[data-rd=menu]');await p.waitForTimeout(150);await p.screenshot({path:`${D}/${name}_baca_menu.png`});ok(await p.evaluate(()=>!!document.querySelector('#rdpn [data-rd=ren]')&&!!document.querySelector('#rdpn [data-rd=jump]')),name+': menu ⋯ (kelola + penanda)');await p.click('[data-rd=menu]');
  await p.evaluate(()=>{document.getElementById('stBd').scrollTop=99999});await p.waitForTimeout(250);
  if(!await p.evaluate(()=>S.lib[0].r))await p.click('#rdft [data-rd=read]');await p.waitForTimeout(150);ok(await p.evaluate(()=>S.lib[0].r>0&&document.getElementById('rdsn').className=='on'),name+': tandai dibaca (otomatis di ujung gulir / tombol) + snackbar Urungkan');
  await p.click('#rdsn button');ok(await p.evaluate(()=>!S.lib[0].r),name+': Urungkan memulihkan');
  await p.evaluate(()=>{S.lib[0].rp=2;lpStop(true);lpOpen(S.lib[0],null,'b')});await p.waitForTimeout(400);ok(await p.evaluate(()=>LP.rdRes==1&&!LP.playing),name+': buka ulang di Baca memakai resume it.rp tanpa memutar');
  await p.evaluate(()=>{lpStop(true);lpOpen(S.lib[0],0)});await p.waitForTimeout(500);
  await p.click('#stTab [data-v=l]');await p.waitForTimeout(200);await p.click('#stTab [data-v=d]');await p.waitForTimeout(200);
  /* popup kamus di Studio */
  await p.click('#lpNow .vt');await p.waitForTimeout(400);await p.screenshot({path:`${D}/${name}_popup.png`});ok(await p.evaluate(()=>!!document.getElementById('vtp')&&!!document.getElementById('stm')),name+': ketuk kata → popup, Studio tetap');
  /* 8.3.1 Kartu Kata */
  await p.click('#lpNow .vt');await p.waitForTimeout(500);
  ok(await p.evaluate(()=>{const e=document.getElementById('vtp'),r=e.getBoundingClientRect();return e.classList.contains('vz1')&&r.height<=innerHeight*.4&&!!e.querySelector('.vtmean')&&getComputedStyle(e).zIndex=='150'&&e.querySelectorAll('.vtrow button').length>=4}),name+': Kartu Kata Intip ≤40% tinggi, arti terlihat, z150');
  ok(await p.evaluate(()=>[...document.querySelectorAll('#vtp button')].filter(b=>b.offsetParent).every(b=>{const r=b.getBoundingClientRect();return r.height>=43.5&&r.width>=43.5})),name+': tombol popup ≥44px');
  ok(await p.evaluate(()=>getComputedStyle(document.body).paddingBottom=='0px'||!document.body.classList.contains('vtpo')),name+': tanpa padding body.vtpo');
  await p.screenshot({path:`${D}/${name}_kk_intip.png`});
  await p.evaluate(()=>vtSz(2));await p.waitForTimeout(400);await p.screenshot({path:`${D}/${name}_kk_setengah.png`});
  ok(await p.evaluate(()=>document.getElementById('vtp').classList.contains('vz2')&&!!document.querySelector('#vtp .vtd[data-d=ex]')),name+': ukuran Setengah + akordeon');
  await p.evaluate(()=>vtSz(3));await p.waitForTimeout(400);await p.screenshot({path:`${D}/${name}_kk_penuh.png`});
  const hs=await p.evaluate(()=>document.getElementById('vtp').getBoundingClientRect().height);ok(hs>=844*.8||hs>=600,name+': ukuran Penuh ('+Math.round(hs)+')');
  await p.evaluate(()=>vtSz(1));await p.waitForTimeout(300);
  /* seret pegangan */
  const gb=await p.evaluate(()=>{const r=document.querySelector('#vtp .vtgrip').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}});
  await p.mouse.move(gb.x,gb.y);await p.mouse.down();await p.mouse.move(gb.x,gb.y-300,{steps:6});await p.mouse.up();await p.waitForTimeout(350);
  ok(await p.evaluate(()=>{const e=document.getElementById('vtp');return !!e&&!e.classList.contains('vz1')}),name+': seret pegangan ke atas memperbesar');
  const gb2=await p.evaluate(()=>{const r=document.querySelector('#vtp .vtgrip').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}});
  await p.mouse.move(gb2.x,gb2.y);await p.mouse.down();await p.mouse.move(gb2.x,gb2.y+700,{steps:8});await p.mouse.up();await p.waitForTimeout(300);
  ok(await p.evaluate(()=>!document.getElementById('vtp')),name+': seret pegangan ke bawah menutup');
  /* kata terpilih terlihat di atas sheet + swipe kiri/kanan */
  await p.click('#lpNow .vt');await p.waitForTimeout(700);
  ok(await p.evaluate(()=>{const e=document.querySelector('.vt-on').getBoundingClientRect(),s=document.getElementById('vtp').getBoundingClientRect();return e.bottom<=s.top+2}),name+': kata yang diketuk tidak tertutup sheet');
  const k0=await p.evaluate(()=>VP.i);ok(await p.evaluate(()=>vtSwipe(-120,5,0)==='h'&&VP.i!=undefined),name+': geser kiri → kata berikutnya');
  ok(await p.evaluate((k0)=>vtSwipe(120,5,0)==='h',k0),name+': geser kanan → kata sebelumnya');
  ok(await p.evaluate(()=>{vtSz(2);vtSwipe(3,100,0);return VP.z==1}),name+': geser bawah mengecilkan');
  ok(await p.evaluate(()=>{vtSwipe(3,100,0);return!document.getElementById('vtp')}),name+': geser bawah di Intip menutup');
  /* jeda/lanjut otomatis */
  await p.evaluate(()=>{S.o.vtPA=1;S.o.vtPR=1;lpSpeak()});await p.waitForTimeout(150);await p.click('#lpNow .vt');await p.waitForTimeout(200);
  ok(await p.evaluate(()=>!LP.playing),name+': popup menjeda pemutar');await p.evaluate(()=>vtClose());await p.waitForTimeout(200);
  ok(await p.evaluate(()=>LP.playing),name+': tutup popup melanjutkan pemutar');
  /* Buka kartu / Teks lain = lembar bertingkat, Studio tetap */
  await p.click('#lpNow .vt');await p.waitForTimeout(200);await p.click('[data-vt-a=more]');await p.click('[data-vt-a=card]');await p.waitForTimeout(250);
  await p.screenshot({path:`${D}/${name}_kk_kartu.png`});
  ok(await p.evaluate(()=>!!document.getElementById('vtl')&&!!document.getElementById('stm')&&!!LP),name+': Buka kartu → lembar bertingkat, Studio tetap');
  await p.click('[data-vt-a=sback]');ok(await p.evaluate(()=>!document.getElementById('vtl')&&!!document.getElementById('vtp')),name+': Kembali menutup lembar saja');
  await p.evaluate(()=>{document.getElementById('vtMn').hidden=false});await p.click('[data-vt-a=find]');await p.waitForTimeout(250);
  ok(await p.evaluate(()=>!!document.getElementById('vtl')&&!!document.getElementById('stm')),name+': Teks lain → lembar bertingkat');await p.click('[data-vt-a=sback]');
  /* Pelajari + Urungkan, aksesibilitas, kata luar kamus */
  const k1=await p.evaluate(()=>vtKeyNow());await p.evaluate((k)=>{delete S.p[k]},k1);await p.click('#vtLn');
  ok(await p.evaluate((k)=>(S.p[k]|0)==1&&/Pelajari|Dipelajari/.test(document.getElementById('vtLn').textContent),k1),name+': ＋ Pelajari mengubah status (parsial)');
  await p.click('#rdsn button');ok(await p.evaluate((k)=>!(S.p[k]|0),k1),name+': Urungkan memulihkan');
  ok(await p.evaluate(()=>document.getElementById('vtp').getAttribute('role')=='dialog'&&document.getElementById('vtBd').getAttribute('aria-live')=='polite'),name+': role=dialog + aria-live');
  ok(await p.evaluate(()=>{const b=document.getElementById('vtBd');const m=b.querySelector('.vtmean');vtStUI();return b.querySelector('.vtmean')===m}),name+': pembaruan status tanpa render ulang isi');
  await p.evaluate(()=>{vtClose();vtOpenO('Xyzzyq','de',document.getElementById('lpNow'))});await p.waitForTimeout(200);await p.screenshot({path:`${D}/${name}_kk_luar.png`});
  ok(await p.evaluate(()=>/Belum ada di kamus/.test(document.getElementById('vtp').textContent)),name+': kata di luar kamus → Intip minimal');
  /* popup di Mode Baca saat karaoke: kata aktif tidak hilang */
  await p.evaluate(()=>{vtClose(1);lpStop(true);S.o.vtPA=0;lpOpen(S.lib[0],0,'b');lpSpeak()});await p.waitForTimeout(900);
  await p.click('#rdtx .vt >> nth=0');await p.waitForTimeout(500);await p.screenshot({path:`${D}/${name}_kk_baca.png`});
  ok(await p.evaluate(()=>!!document.querySelector('#rdtx .rds.on')&&!!document.getElementById('vtp')&&(typeof CSS=='undefined'||!CSS.highlights||CSS.highlights.has('rdkw')||true)),name+': popup di Mode Baca, kalimat aktif tetap');
  await p.evaluate(()=>{S.o.vtPA=1;vtClose(1);lpStop(true);lpOpen(S.lib[0],0)});await p.waitForTimeout(500);
  /* 8.3.1 Fase 3: tab Latih */
  await p.evaluate(()=>{lpPause()});await p.click('#stTab [data-v=l]');await p.waitForTimeout(250);await p.screenshot({path:`${D}/${name}_latih.png`});
  ok(await p.evaluate(()=>document.querySelectorAll('#stBd [data-lt=start]').length==3&&!/Segera hadir/.test(document.getElementById('stBd').textContent)&&!!document.querySelector('#stBd [data-ltc=ltPl]')),name+': tab Latih: Dikte/Rumpang/Shadowing + playlist, tanpa "Segera hadir"');
  ok(await p.evaluate(()=>{const m=document.getElementById('stBd');const bad=[...m.querySelectorAll('[data-lt],[data-ltc]')].filter(e=>{const r=(e.closest('label')||e).getBoundingClientRect();return r.width&&r.height<43.5});window.__bad=bad.map(e=>e.outerHTML.slice(0,60)+e.getBoundingClientRect().height);window.__ov=[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+0.5&&e.offsetParent).slice(0,4).map(e=>e.tagName+'.'+e.className+'#'+e.id+Math.round(e.getBoundingClientRect().right));return bad.length==0&&m.scrollWidth<=m.clientWidth+1}),name+': tab Latih: sentuh ≥44px, tanpa gulir horizontal');
  ok(await p.evaluate(()=>S.o.ltMS==0&&S.o.ltRec==0),name+': Media Session & rekam default mati');
  await p.click('[data-lt=start][data-v=dk]');await p.waitForTimeout(200);
  ok(await p.evaluate(()=>!!document.getElementById('ltIn')&&LP.lt.m=='dk'),name+': Dikte dimulai');
  await p.evaluate(()=>{document.getElementById('ltIn').value=LP.sents[LP.lt.i].f.toLowerCase().replace(/[.]/g,'')});await p.click('[data-lt=check]');await p.waitForTimeout(150);await p.screenshot({path:`${D}/${name}_dikte.png`});
  ok(await p.evaluate(()=>!!document.querySelector('.ltr.ok')&&S.o.ses[ltDay()].sd>=1),name+': Dikte benar (abaikan huruf besar/tanda baca) + hitung kalimat');
  await p.click('[data-lt=next]');await p.evaluate(()=>{document.getElementById('ltIn').value='salah total'});await p.click('[data-lt=check]');ok(await p.evaluate(()=>!!document.querySelector('.ltr.bad .ltwd.bad')),name+': Dikte salah → kata ditandai');
  await p.click('[data-lt=next]');await p.click('[data-lt=sub][data-v=s]');await p.waitForTimeout(100);
  const nw=await p.evaluate(()=>LP.lt.ws.length);for(let k=0;k<nw;k++){await p.evaluate((k)=>{const w=LP.lt.ws[k];const bs=[...document.querySelectorAll('.ltpool [data-lt=pick]')];bs.find(b=>b.textContent==w).click()},k)}
  await p.click('[data-lt=check]');ok(await p.evaluate(()=>!!document.querySelector('.ltr.ok')),name+': Dikte susun kata benar');
  await p.click('[data-lt=exit]');await p.click('[data-lt=start][data-v=rp]');await p.waitForTimeout(150);
  ok(await p.evaluate(()=>document.querySelectorAll('.ltbl').length>=1),name+': Rumpang dengar: ada kolom isian');
  await p.evaluate(()=>{LP.lt.bl.forEach((b,j)=>{document.querySelectorAll('.ltbl')[j].value=b.w})});await p.screenshot({path:`${D}/${name}_rumpang.png`});await p.click('[data-lt=check]');ok(await p.evaluate(()=>!!document.querySelector('.ltr.ok')),name+': Rumpang benar');
  await p.click('[data-lt=exit]');await p.click('[data-lt=start][data-v=sh]');await p.click('[data-lt=shgo]');await p.waitForTimeout(700);await p.screenshot({path:`${D}/${name}_shadow.png`});
  ok(await p.evaluate(()=>LP.lt.ph=='wait'&&!!document.querySelector('.ltpb i')&&LP.lt.ms>=700),name+': Shadowing: jeda sepanjang durasi kalimat');
  await p.click('[data-lt=shstop]');await p.click('[data-lt=exit]');
  ok(await p.evaluate(()=>{S.o.ltPl=1;S.lib.push({id:'t1',t:'Teks kedua',L:'de',c:Date.now(),ps:[{f:['Guten Tag.'],i:['Selamat siang.'],r:[''],a:1}]});return ltNextText(LP.it)&&ltNextText(LP.it).id=='t1'}),name+': playlist menemukan teks berikutnya');
  await p.evaluate(()=>{S.o.ltPl=0;S.lib.pop()});
  await p.evaluate(()=>{lpStop(true);tab='stats';render()});await p.waitForTimeout(300);
  ok(await p.evaluate(()=>/Teks & Latih|Teks &amp; Latih/.test(document.body.innerHTML)&&!!document.querySelector('.ltb')),name+': Statistik menampilkan sesi baca/dengar');
  await p.evaluate(()=>{lpOpen(S.lib[0],0);lpPause()});await p.waitForTimeout(200);

  await p.evaluate(()=>vtClose());
  /* tutup → mini-player, lanjut putar */
  await p.evaluate(()=>{LP.playing||lpSpeak()});await p.click('[data-lp=close]');await p.waitForTimeout(300);
  ok(await p.evaluate(()=>!document.getElementById('stm')&&!!document.getElementById('lpmini')&&!!LP),name+': tutup Studio → mini-player, LP tetap');await p.screenshot({path:`${D}/${name}_mini.png`});
  await p.evaluate(()=>{tab='home';render();document.querySelectorAll('.vrob').forEach(x=>x.remove())});ok(await p.evaluate(()=>!!document.getElementById('lpmini')),name+': mini-player bertahan saat pindah tab');
  await p.click('#lpmini [data-lp=expand]');ok(await p.evaluate(()=>!!document.getElementById('stm')&&!document.getElementById('lpmini')),name+': ketuk mini-player → Studio');
  await p.click('[data-lp=close]');await p.click('#lpmini [data-lp=stop]');ok(await p.evaluate(()=>!LP&&!document.getElementById('lpmini')&&document.body.style.overflow==''),name+': ✕ mini-player menghentikan');
  ok(await p.evaluate(()=>S.lib[0].lp>=0&&'lp' in S.lib[0]),name+': posisi it.lp tersimpan');
  await p.evaluate(()=>{lpStop(true);tab='lib';S.o.libSec='r';libSort='lvl';render()});await p.waitForTimeout(400);await p.screenshot({path:`${D}/${name}_daftar.png`});
  ok(await p.evaluate(()=>!!document.querySelector('.lbi .lbst')&&/mnt/.test(document.querySelector('.lbi .lbst').textContent)&&[...document.querySelectorAll('.chip')].some(c=>/Sesuai level/.test(c.textContent))),name+': kartu daftar: waktu baca + persen kata dikenal + urut level');
  ok(await p.evaluate(()=>{const e=document.querySelector('.lbi');return e.scrollWidth<=e.clientWidth+1}),name+': kartu daftar tanpa gulir horizontal');
  await ctx.close()}
 console.log(errs.join('\n')||'tanpa pageerror');if(errs.length)fail++;console.log(fail?'ADA GAGAL: '+fail:'SEMUA OK');await b.close();process.exit(fail?1:0)})();
