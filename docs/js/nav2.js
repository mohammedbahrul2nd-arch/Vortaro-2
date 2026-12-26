/* Vortaro v7.116 — nav2: peningkatan navigasi MANDIRI (hanya memakai DOM + API publik app.js saat dipanggil).
   1. Ingatan gulir per tab: kembali ke tab = kembali ke posisi terakhir (maks 20 menit).
   2. Tombol «ke atas» dengan cincin progres gulir.
   3. Pintasan keyboard: ? (lembar bantuan), / (cari cepat), Alt+←/→ (tab sebelum/berikut), g lalu 1…7.
   4. Status offline/online (toast) + penanda di bar. */
(function(){
var MEM={},TTL=20*60*1000,cur='',ro=matchMedia('(prefers-reduced-motion:reduce)').matches;
function nav(){return document.getElementById('n')}
function curTab(){var b=document.querySelector('nav .navi>button.on');return b?b.dataset.v:''}
function tabs(){return Array.prototype.slice.call(document.querySelectorAll('nav .navi>button[data-v]'))}
function typing(t){return !!t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable)}
function say(m){try{toast(m)}catch(_){}}
function dlg(){return !!document.querySelector('#edm,#lbm,#lpm,#stm,#aim,#vrbk,.cp,#nv2h')}

/* 1. ingatan gulir */
function save(){var t=curTab();if(t)MEM[t]={y:scrollY,t:Date.now()}}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('nav .navi>button[data-v]');if(!b)return;
 var from=curTab(),to=b.dataset.v;if(from&&from!==to)MEM[from]={y:scrollY,t:Date.now()};
 if(from===to)return;
 var m=MEM[to];if(!m||Date.now()-m.t>TTL||m.y<120)return;
 var y=m.y,n=0,go=function(){if(curTab()!==to)return;
   var de=document.documentElement,pm=de.style.scrollBehavior;de.style.scrollBehavior='auto';scrollTo(0,Math.min(y,de.scrollHeight-innerHeight));de.style.scrollBehavior=pm;
   if(++n<4&&Math.abs(scrollY-y)>8&&de.scrollHeight>y)setTimeout(go,90)};
 setTimeout(go,60)},false);
addEventListener('pagehide',save);

/* 2. tombol ke atas + cincin progres */
var fab=document.createElement('button');fab.type='button';fab.className='n2top';fab.setAttribute('aria-label','Kembali ke atas');
fab.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true"><circle class="n2bg" cx="20" cy="20" r="17"/><circle class="n2rg" cx="20" cy="20" r="17"/></svg><svg class="n2ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V6M6 11l6-6 6 6"/></svg>';
document.body.appendChild(fab);
var C=2*Math.PI*17,rg=fab.querySelector('.n2rg');rg.style.strokeDasharray=C;
var tk=0;function upd(){tk=0;var h=document.documentElement.scrollHeight-innerHeight,p=h>0?Math.min(1,Math.max(0,scrollY/h)):0;
 rg.style.strokeDashoffset=C*(1-p);document.body.classList.toggle('n2on',scrollY>innerHeight*1.2)}
addEventListener('scroll',function(){if(!tk){tk=1;requestAnimationFrame(upd)}},{passive:true});addEventListener('resize',upd);
fab.addEventListener('click',function(){try{buzz(8)}catch(_){}scrollTo({top:0,behavior:ro?'auto':'smooth'})});

/* 3. pintasan keyboard */
var HELP=[['Ctrl / ⌘ + K  atau  /','Pencarian cepat (menu, bahasa, kata)'],['Alt + 1 … 5','Pindah langsung ke menu ke-1 … ke-5'],['Alt + ←  /  →','Tab sebelumnya / berikutnya'],['g lalu 1 … 5','Pindah tab (gaya Gmail), tanpa Alt'],['1 … 4  /  5 … 8','Kartu: Lagi · Sulit · Baik · Mudah  /  Sulit di arah ini · Sulit di arah lain · Tertukar · Salah artikel'],['Spasi / Enter  ·  Z','Kartu: tampilkan jawaban atau Baik  ·  urungkan'],['Esc','Tutup dialog / panel yang terbuka'],['Ctrl / ⌘ + Enter','Salin prompt di Kelas AI'],['?','Tampilkan lembar bantuan ini'],['Ketuk tab aktif','Gulir ke atas'],['Tekan lama / geser di bar','Pencarian cepat / pindah tab dengan jari']];
function help(){var o=document.getElementById('nv2h');if(o){o.remove();return}
 o=document.createElement('div');o.id='nv2h';o.className='n2h';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Pintasan keyboard');
 var names=tabs().map(function(b,i){return '<span><b>'+(i+1)+'</b> '+(b.querySelector('em')||{}).textContent+'</span>'}).join('');
 o.innerHTML='<div class="n2hc"><div class="n2ht"><b>⌨️ Pintasan & navigasi</b><button type="button" class="mini" data-n2="x" aria-label="Tutup">✕</button></div><dl>'+HELP.map(function(r){return '<dt>'+r[0].replace(/[<>&]/g,'')+'</dt><dd>'+r[1]+'</dd>'}).join('')+'</dl><div class="n2tn">'+names+'</div></div>';
 document.body.appendChild(o);o.querySelector('button').focus()}
document.addEventListener('click',function(e){var o=document.getElementById('nv2h');if(!o)return;if(e.target===o||e.target.closest('[data-n2=x]')){e.stopPropagation();o.remove()}},true);
var gT=0;
document.addEventListener('keydown',function(e){
 var o=document.getElementById('nv2h');if(o&&e.key==='Escape'){e.stopPropagation();o.remove();return}
 if(e.ctrlKey||e.metaKey)return;var t=e.target;
 if(e.altKey&&(e.key==='ArrowLeft'||e.key==='ArrowRight')&&!typing(t)){var bs=tabs(),i=bs.findIndex(function(b){return b.classList.contains('on')});if(i<0)return;e.preventDefault();bs[(i+(e.key==='ArrowRight'?1:-1)+bs.length)%bs.length].click();return}
 if(e.altKey||typing(t))return;
 if(e.key==='?'){e.preventDefault();help();return}
 if(e.key==='/'&&!dlg()){e.preventDefault();document.dispatchEvent(new KeyboardEvent('keydown',{key:'k',ctrlKey:true,bubbles:true,cancelable:true}));return}
 if(dlg())return;
 if(e.key==='g'){gT=Date.now();return}
 if(gT&&Date.now()-gT<1200&&/^[1-7]$/.test(e.key)){gT=0;var b=tabs()[+e.key-1];if(b){e.preventDefault();b.click()}}
},true);

/* 4. offline / online */
function net(){document.body.classList.toggle('n2off',!navigator.onLine)}
addEventListener('offline',function(){net();say('Offline — Vortaro tetap bisa dipakai, progres tersimpan di perangkat')});
addEventListener('online',function(){net();say('Kembali online ✓')});
/* 5. layar tetap menyala saat belajar (tab Kartu / Games), bisa dimatikan di Pengaturan → Tampilan */
var wl=null;
function wantWake(){try{return !document.hidden&&(curTab()==='fc'||curTab()==='gm')&&!(S.o&&S.o.nowk)}catch(_){return false}}
function wake(){if(!navigator.wakeLock)return;
 if(wantWake()){if(!wl){wl='p';navigator.wakeLock.request('screen').then(function(l){wl=l;l.addEventListener('release',function(){if(wl===l)wl=null})},function(){wl=null})}}
 else if(wl&&wl!=='p'){var l=wl;wl=null;try{l.release()}catch(_){}}}
document.addEventListener('visibilitychange',wake);document.addEventListener('click',function(){setTimeout(wake,350)},true);setInterval(wake,4000);
net();upd();wake();
try{window.vrNav2={help:help,mem:MEM}}catch(_){}
})();
