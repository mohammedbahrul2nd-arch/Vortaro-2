/* Vortaro — animasi pembuka. Dimuat PALING AWAL (sebelum data) dan hanya memakai transform/opacity supaya tetap mulus selama data dibaca.
   Lengkap (3 detik): kartu 14 bahasa meluncur membentuk huruf V, V dibalik sekaligus dan belakangnya logo; sementara itu pena bintang menulis nama dalam aksara Arab, Hangul, Katakana, Kiril, lalu Latin «Vortaro», dan melompat ke logo. Isinya dibuat tools/pembuka_buat.py.
   Mode disimpan di localStorage 'vr_pembuka': hari (lengkap sekali sehari, selebihnya singkat) | selalu | singkat | mati. Ketuk = lewati.
   Aplikasi dimuat di belakangnya, jadi animasi tidak menambah waktu muat. */
(function(){
const el=document.getElementById('pmb');if(!el)return;
const baca=k=>{try{return localStorage.getItem(k)}catch(e){return null}},tulis=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const d=new Date(),hari=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(),mode=baca('vr_pembuka')||'hari';
let tenang=false;try{tenang=matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){}
let uji=false;try{uji=sessionStorage.getItem('vr_pembuka_uji')=='1';sessionStorage.removeItem('vr_pembuka_uji')}catch(e){}
const penuh=uji||!tenang&&(mode=='selalu'||(mode=='hari'&&baca('vr_pembuka_hari')!=hari)),lama=penuh?3000:mode=='mati'?0:tenang?0:900;
if(penuh)tulis('vr_pembuka_hari',hari);
el.className=penuh?'penuh jeda':mode=='mati'||tenang?'diam':'singkat jeda';
/* pekerjaan berat (kalimat contoh, simpanan offline) menunggu animasi selesai supaya tidak berebut tenaga */
let antre=[];window.pembukaUsai=f=>{if(antre)antre.push(f);else f()};
const usai=()=>{if(!antre)return;const a=antre;antre=null;a.forEach(f=>{try{f()}catch(e){}})};
let siap=false,waktu=false,selesai=false;
const v=document.getElementById('v'),muat=()=>!!(v&&v.querySelector('.skl'));
function tutup(){if(selesai||!siap||!waktu)return;selesai=true;el.classList.add('pergi');setTimeout(()=>{el.remove();setTimeout(usai,60)},lama?300:0)}
new MutationObserver((m,o)=>{if(!muat()){o.disconnect();siap=true;requestAnimationFrame(tutup)}}).observe(v,{childList:true});
/* «jeda»: semua gambar dan huruf disiapkan dulu dalam keadaan awal; animasi baru dijalankan setelah bingkai pertama benar-benar tampil.
   Tanpa ini, penyiapan huruf berbagai aksara memakan 0,1-0,4 detik pertama dan kartunya terlihat melompat. */
let jalan=false;
function mulai(){if(jalan)return;jalan=true;el.classList.remove('jeda');setTimeout(()=>{waktu=true;tutup();if(!siap)el.classList.add('tunggu')},lama-300)}
if(!lama)waktu=true;else{requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(mulai)));setTimeout(mulai,900)}
/* sambutan pengguna baru (sambut.js) sudah siap dilihat walau kartu masih diunduh */
window.pembukaSiap=()=>{siap=true;requestAnimationFrame(tutup)};
el.addEventListener('click',()=>{waktu=true;tutup();if(!siap)el.classList.add('tunggu')});
window.pembukaMode=function(m){if(m){tulis('vr_pembuka',m);if(m=='hari')tulis('vr_pembuka_hari','')}return baca('vr_pembuka')||'hari'};
})();
/* pilihan di Atur → Tema, suara & huruf */
function pembukaPilih(){const m=window.pembukaMode?pembukaMode():'hari';return'<label class=fcl><span>Animasi pembuka</span><select id=pmbSel>'+[['hari','Lengkap sekali sehari'],['selalu','Selalu lengkap (3 detik)'],['singkat','Selalu singkat'],['mati','Mati']].map(x=>'<option value='+x[0]+(x[0]==m?' selected':'')+'>'+x[1]+'</option>').join('')+'</select></label><button type=button class=mini id=pmbLihat>Lihat animasinya</button>'}
document.addEventListener('change',e=>{if(e.target.id=='pmbSel'&&window.pembukaMode)pembukaMode(e.target.value)});
document.addEventListener('click',e=>{if(e.target.id=='pmbLihat'){try{sessionStorage.setItem('vr_pembuka_uji','1')}catch(x){}location.reload()}});
