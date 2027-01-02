/* Sambutan pengguna baru: perkenalan, bahasa, level, target, huruf (satu-satunya alur; dulu di ui.js).
   8.12.167: dimuat SEBELUM data kosakata, jadi pengguna baru sudah bisa membaca perkenalan dan memilih bahasa selagi kartu diunduh.
   Sebelum aplikasi siap, berkas ini tidak boleh menyentuh D, S, atau fungsi app.js: pakai siap dan DAFTAR. */
(function(){
/* sama persis dengan urutan dan nama D.L (dijaga test_sambut) */
var DAFTAR=[["zh","Mandarin"],["ja","Jepang"],["de","Jerman"],["eo","Esperanto"],["nl","Belanda"],["en","Inggris"],["fr","Prancis"],["es","Spanyol (Meksiko)"],["ko","Korea"],["ru","Rusia"],["tr","Turki"],["tl","Tagalog"],["pt","Portugis (Brasil)"],["ar","Arab"]],siap=false,awalan=false;
function BL(){return siap?D.L:DAFTAR}
var P=[['📚','Belajar tiap hari','Kartu muncul tepat saat hampir lupa, jadi hafalan awet.'],['👆','Jawab dengan 4 tombol','Ketuk kartu untuk membalik, lalu pilih Lagi, Sulit, Baik, atau Mudah. Di bawah tiap tombol tertulis kapan kartu itu muncul lagi.'],['🔔','Pasang seperti aplikasi','Tambahkan ke layar utama agar terbuka layar penuh, bahkan tanpa internet.']],i=0,o=document.createElement('div');o.className='vrob';
/* temuan 11: pengguna baru memilih bahasa & level agar tidak semua kartu aktif sekaligus. Pengguna lama (punya progres/filter) tidak ditanya.
   8.12.162: bahasa bisa lebih dari satu, lalu level dipilih untuk MASING-MASING bahasa. 8.12.163: level juga boleh lebih dari satu; alur yang sama dipakai «Ubah» di Beranda (ubah=1, tanpa target dan huruf).
   Langkah st: '' perkenalan → lg bahasa → lv level (ts tes penempatan) → tg target harian → hr huruf. Bahasa pertama yang dipilih menjadi yang utama. */
var tt=0,awal={},st='',ubah=0,pil=[],lvp={},saran={},baca={},pl='',tq=null;
var ASLI={en:'English',nl:'Nederlands',de:'Deutsch',eo:'Esperanto',ja:'日本語',zh:'中文',fr:'Français',es:'Español (MX)',ko:'한국어',ru:'Русский',tr:'Türkçe',tl:'Filipino',pt:'Português (BR)',ar:'العربية'};
function lgD(l){return BL().find(function(x){return x[0]===l})}
/* tes penempatan: 4 soal per level, lanjut bila benar minimal 3 */
function acak(a){return a.map(function(x){return[Math.random(),x]}).sort(function(p,q){return p[0]-q[0]}).map(function(x){return x[1]})}
function soal(){var L=lvs(pl);
 while(tq.i<L.length){var lv=L[tq.i],pool=D.C.filter(function(c){var e=c[3][pl];return e&&e[0][3]===lv});if(pool.length>=8){var a=acak(pool).slice(0,4),c=a[0];tq.w=c[3][pl][0][0];tq.a=c[2];tq.o=acak(a.map(function(x){return x[2]}));tq.lv=lv;return true}tq.i++}
 tq.lv=L[L.length-1];return false}
function jawab(j){if(j>=0&&tq.o[j]===tq.a)tq.b++;tq.n++;if(tq.n<4)return soal();if(tq.b<3)return false;tq.i++;tq.n=tq.b=0;return soal()}
function fresh(){return !siap||pil.length>0||kosong()}
function kosong(){try{return !S.o.ff.length&&!Object.keys(S.srs).length&&!Object.keys(S.lg).length}catch(_){return false}}
var LV={};
function lvs(l){if(LV[l])return LV[l];var n={};D.C.forEach(function(c){(c[3][l]||[]).forEach(function(e){n[e[3]]=(n[e[3]]|0)+1})});var pk=(S.o.ff||[]);return LV[l]=lgD(l)[4].filter(function(v){return n[v]>=30||(ubah&&n[v]&&pk.length&&pk.indexOf(l+':'+v)>=0)})}
function penuhL(l){return lvs(l).every(function(v){return lvp[l].indexOf(v)>=0})}
function kurang(){return pil.find(function(l){return!lvp[l].length})}
function hrf(){return typeof HRF==='undefined'?[]:pil.filter(function(l){return HRF[l]&&(!lvp[l]||lvp[l].indexOf(lvs(l)[0])>=0)})}
function btn(v,t,k){return'<button type=button class="chip'+(k?' '+k:'')+'" data-ob="'+v+'">'+t+'</button>'}
function kotak(j,sub,isi,kaki){return'<div class="vrobc'+(kaki?' pjg':'')+'"><h2>'+j+'</h2><p>'+sub+'</p>'+isi+(kaki?'<button type=button class=pri data-ob=ok'+(kaki[1]?' disabled':'')+'>'+kaki[0]+'</button>':'')+'<a role=button tabindex=0 data-ob=bk>'+(ubah&&st==='lg'?'Batal':'‹ Kembali')+'</a></div>'}
function ubin(v,on,t,k){return'<button type=button class="vrobu'+(on?' on':'')+'" data-ob="'+v+'" aria-pressed='+!!on+'><i aria-hidden=true></i><span><b>'+t+'</b><small>'+k+'</small></span></button>'}
function draw(jaga){var gl=o.querySelector('.vrobg'),y=jaga&&gl?gl.scrollTop:0,n=pil.length;
if(st==='ts'){o.innerHTML=kotak('','Tes '+lgD(pl)[1]+': apa arti kata ini?','<div class="chips vrobp"></div>');o.querySelector('h2').textContent=tq.w;var bx=o.querySelector('.vrobp');tq.o.concat('Tidak tahu').forEach(function(t,j){var b=document.createElement('button');b.type='button';b.className='chip';b.setAttribute('data-ob',j<tq.o.length?j:-1);b.textContent=t;bx.appendChild(b)})}
else if(st==='tu')o.innerHTML=kotak('Menyiapkan kartu…','Kartu diunduh sekali saja. Setelah itu Vortaro terbuka cepat, juga tanpa internet.','<div class=vrobt role=status aria-label="Sedang mengunduh"><i></i></div>');
else if(st==='lg')o.innerHTML=kotak('Mau belajar bahasa apa?',ubah?'Boleh lebih dari satu. Progres bahasa yang dilepas tetap tersimpan.':'Boleh pilih lebih dari satu.','<div class="vrobg dua">'+BL().map(function(x){return ubin(x[0],pil.indexOf(x[0])>=0,x[1].replace(/ \(.*/,''),ASLI[x[0]]||'')}).join('')+'</div><div class="chips vrobq">'+(n===BL().length?btn('nol','Hapus semua pilihan'):btn('*','Pilih semua bahasa'))+'</div>',[n?'Lanjut dengan '+n+' bahasa':'Pilih minimal 1 bahasa',!n]);
else if(st==='lv')o.innerHTML=kotak(n>1?'Level tiap bahasa':'Mulai dari level mana?',(ubah?'':'Baru mulai? Biarkan pilihan ini. ')+'Boleh lebih dari satu. Paling kiri = paling dasar.',(n>2?'<div class="chips vrobq">'+btn('dasar','Semua dari dasar')+btn('semua','Semua level')+'</div>':'')+'<div class=vrobg>'+pil.map(function(l){var L=lvs(l);return'<div class=vrobl data-l='+l+'><div><b>'+lgD(l)[1]+'</b><button type=button data-ob="t:'+l+'">'+(saran[l]?'Saran tes: '+saran[l]:'Tes level')+'</button></div><div class=chips role=group aria-label="Level '+lgD(l)[1]+'">'+L.concat('*').map(function(v){var on=v==='*'?penuhL(l):lvp[l].indexOf(v)>=0;return'<button type=button class="chip'+(on?' on':'')+'" aria-pressed='+on+' data-ob="l:'+l+':'+v+'">'+(v==='*'?'Semua':(on?'✓ ':'')+v)+'</button>'}).join('')+'</div></div>'}).join('')+'</div>',[kurang()?'Pilih level '+lgD(kurang())[1]:ubah?'Simpan':'Lanjut',!!kurang()]);
else if(st==='tg')o.innerHTML=kotak('Target harianmu?','Jumlah kartu baru per hari'+(n>1?', gabungan '+n+' bahasa':'')+'. Bisa diubah kapan saja di Pengaturan flashcard.','<div class="chips vrobp">'+btn(5,'Santai: 5')+btn(10,'Biasa: 10')+btn(20,'Serius: 20')+'</div>');
else if(st==='hr'){var H=hrf();o.innerHTML=H.length===1?kotak('Sudah bisa membaca hurufnya?',HRF[H[0]].n+'. Kalau belum, mulai dari A0: huruf dan bunyinya, sedikit demi sedikit.','<div class="chips vrobp">'+btn('0','Belum, mulai dari A0')+btn('1','Sudah bisa')+'</div>'):kotak('Huruf mana yang sudah bisa kamu baca?','Kosongkan yang belum. Kita mulai dari A0: huruf dan bunyinya, sedikit demi sedikit.','<div class=vrobg>'+H.map(function(l){return ubin(l,baca[l],HRF[l].n,lgD(l)[1])}).join('')+'</div>',[H.every(function(l){return baca[l]})?'Mulai belajar':'Kenalkan huruf'])}
else{var p=P[i];o.innerHTML='<div class=vrobc><div class=vrobi>'+p[0]+'</div><h2>'+p[1]+'</h2><p>'+p[2]+'</p><div class=vrobd>'+P.map(function(_,j){return'<i'+(j==i?' class=on':'')+'></i>'}).join('')+'</div><button class=pri>'+(i<P.length-1?'Lanjut':fresh()?'Pilih bahasa':'Mulai belajar')+'</button><a role=button tabindex=0>Lewati</a>'+(typeof nyBuka==='function'?'<button type=button class=vrny data-ny=buka>Tulisan terlalu kecil? Atur di sini</button>':'')+'</div>'}
if(jaga&&(gl=o.querySelector('.vrobg'))){gl.scrollTop=y;var c=o.querySelector('.vrobc');if(c)c.style.animation='none'}}
function ke(s){st=s;draw()}
function keLevel(){pil.forEach(function(l){if(!lvp[l]||!lvp[l].length)lvp[l]=[lvs(l)[0]]});ke('lv')}
/* aplikasi selesai dimuat saat sambutan sudah terbuka */
function sudahSiap(){siap=true;if(!awalan||!o.isConnected)return;awalan=false;
 /* ternyata punya progres (penanda di browser hilang): jangan timpa pilihannya */
 if(!kosong()){pil=[];if(st)close();else draw();return}
 if(st==='tu')keLevel()}
/* tulis filter: kosakata (ff) dan grammar (gff). Level tanpa grammar (mis. HSK 6) memakai level grammar tertinggi, sebab gff kosong berarti SEMUA grammar. */
function terap(){var ff=[],gf=[],F=S.o.ff||[],G0=S.o.gff||[],semua=pil.length===D.L.length&&pil.every(penuhL);
 var sama=ubah&&pil.length===Object.keys(awal).length&&pil.every(function(l){return awal[l]===lvp[l].slice().sort().join()});if(sama)return;
 pil.forEach(function(l){var P=l+':',milik=function(x){return x.indexOf(P)===0},g=D.GL.find(function(x){return x[0]===l}),G=g?g[3]:[],tetap=ubah&&awal[l]===lvp[l].slice().sort().join();
  /* bahasa yang tidak diubah: filter kosakata dan grammarnya dibiarkan persis */
  if(tetap&&F.length)ff=ff.concat(F.filter(milik));else (penuhL(l)?lgD(l)[4]:lgD(l)[4].filter(function(v){return lvp[l].indexOf(v)>=0})).forEach(function(v){ff.push(P+v)});
  if(tetap&&G0.length)gf=gf.concat(G0.filter(milik));else{var A=penuhL(l)?G:G.filter(function(v){return lvp[l].indexOf(v==='A0'?lgD(l)[4][0]:v)>=0});(A.length?A:G.slice(-1)).forEach(function(v){gf.push(P+v)})}});
 S.o.ff=semua?[]:ff;S.o.gff=semua?[]:gf;simpan()}
function simpan(){try{fcCur=null;fcQV++;save();render()}catch(_){}}
function close(){try{if(!S.o.onb){S.o.onb=1;save()}}catch(_){}try{localStorage.setItem('vr_onb','1')}catch(_){}o.classList.add('out');tt=setTimeout(function(){o.remove()},300)}
function tutupHuruf(){var H=hrf(),h=S.o.hrf||(S.o.hrf={}),b=H.filter(function(l){return !baca[l]});H.forEach(function(l){if(baca[l]){var z=h[l]={};HRF[l].g.forEach(function(_,j){z[j]=1})}});simpan();close();if(b.length)hrBuka(b[0])}
function mundur(){if(st==='lg'&&ubah)close();else if(st==='lg'){i=P.length-1;ke('')}else if(st==='lv'||st==='tu')ke('lg');else if(st==='ts')ke('lv');else if(st==='tg')ke('lv');else if(st==='hr')ke('tg')}
/* tombol kembali HP: mundur satu langkah; di perkenalan mundur satu halaman */
window.vrobMundur=function(){if(st)mundur();else if(i>0){i--;draw()}};
function klik(e){var a=e.target.closest('a');if(a){if(a.getAttribute('data-ob')==='bk')return mundur();if(fresh())return ke('lg');return close()}
var b=e.target.closest('button');if(!b)return;var v=b.getAttribute('data-ob');
if(!st){if(i<P.length-1){i++;return draw()}if(fresh())return ke('lg');return close()}
if(st==='lg'){if(v==='ok'){if(!pil.length)return;return siap?keLevel():ke('tu')}
 if(v==='*')BL().forEach(function(x){if(pil.indexOf(x[0])<0)pil.push(x[0])});else if(v==='nol'){pil=[];lvp={}}else{var j=pil.indexOf(v);if(j<0)pil.push(v);else pil.splice(j,1)}return draw(1)}
if(st==='lv'){if(v==='ok'){if(kurang())return;terap();if(ubah){close();try{toast('Bahasa dan level diperbarui')}catch(_){}return}return ke('tg')}
 if(v==='dasar'||v==='semua'){pil.forEach(function(l){lvp[l]=v==='dasar'?[lvs(l)[0]]:lvs(l).slice()});return draw(1)}
 if(v.slice(0,2)==='t:'){pl=v.slice(2);tq={i:0,n:0,b:0};if(soal())return ke('ts');return}
 var q=v.split(':');var l=q[1],x=q.slice(2).join(':'),A=lvp[l],j=A.indexOf(x);if(x==='*')lvp[l]=penuhL(l)?[lvs(l)[0]]:lvs(l).slice();else if(j<0)A.push(x);else A.splice(j,1);return draw(1)}
if(st==='ts'){if(jawab(+v))return draw();saran[pl]=tq.lv;lvp[pl]=[tq.lv];ke('lv');var r=o.querySelector('.vrobl[data-l='+pl+']');if(r)r.scrollIntoView({block:'center'});return}
if(st==='tg'){S.o.nl=+v;simpan();if(hrf().length)return ke('hr');return close()}
if(st==='hr'){if(v==='ok')return tutupHuruf();if(v==='0'||v==='1'){baca[hrf()[0]]=v==='1';return tutupHuruf()}baca[v]=!baca[v];return draw(1)}}
o.addEventListener('click',klik);o.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.closest('a')){e.preventDefault();klik(e)}});
function pasang(){o.classList.remove('out');o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',ubah?'Ubah bahasa dan level':'Selamat datang di Vortaro');o.tabIndex=-1;document.body.appendChild(o);try{o.focus({preventScroll:true})}catch(_){}}
/* mode: '' perkenalan · 'lg' langsung pilih bahasa · 'ubah' ganti bahasa & level dari Beranda (terisi pilihan sekarang) */
window.vrobBuka=function(mode){clearTimeout(tt);LV={};saran={};baca={};pil=[];lvp={};ubah=mode==='ubah'?1:0;i=0;
 if(ubah){var ff=S.o.ff||[];if(!ff.length)D.L.forEach(function(x){pil.push(x[0]);lvp[x[0]]=lvs(x[0]).slice()});
  else ff.forEach(function(x){var k=x.indexOf(':'),l=x.slice(0,k),v=x.slice(k+1);if(!lgD(l))return;if(pil.indexOf(l)<0){pil.push(l);lvp[l]=[]}if(lvs(l).indexOf(v)>=0&&lvp[l].indexOf(v)<0)lvp[l].push(v)});
  awal={};pil.forEach(function(l){awal[l]=lvp[l].slice().sort().join()})}
 st=ubah?'lg':mode==='intro'?'':mode;draw();pasang()};
/* tunggu gambar pertama aplikasi: kerangka «Menyiapkan kartu…» hilang */
var tk=setInterval(function(){if(document.querySelector('#v .skl'))return;clearInterval(tk);
 if(typeof render==='function'&&typeof S!=='undefined')sudahSiap();else o.remove()/* gagal dimuat: pesan kesalahannya harus terlihat */},60);
var lama=0;try{lama=!localStorage.getItem('vr_lok')||!!(localStorage.getItem('vr_onb')||localStorage.getItem('vortaro_v1'))}catch(_){lama=1/* tanpa localStorage: onbCheck di app.js yang membuka */}
if(!lama){awalan=true;draw();pasang();if(window.pembukaSiap)pembukaSiap()}})();
