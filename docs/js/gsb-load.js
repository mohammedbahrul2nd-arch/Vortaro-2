/* Kalimat bawaan kartu grammar (docs/database/kalimat/<bahasa>.json) diambil SETELAH aplikasi tampil, bahasa aktif lebih dulu. */
const GSB_LANGS=['zh','ja','de','en','nl','eo','fr','es','ar','ko','pt','ru','tl','tr'],gsbAda=new Set();let gsbJalan=0;
/* GSB[id kartu]=[[kalimat, baca, arti, kunci, sorot arti, sorot kalimat], …] */
const dbKalimat=t=>Object.assign(GSB,dbKelompok(t,r=>r.slice(2)));
/* GSK[id kartu kosakata]=[kalimat, …]; hanya bahasa di GSK_LANGS */
const GSK_LANGS=['ja'],dbKalimatKata=t=>Object.assign(GSK,dbKelompok(t,r=>r[2]));
/* cara baca per bentuk kata (docs/database/bacaan/<bahasa>.json), diambil baca.js hanya bila fiturnya dipakai */
var BCT=BCT||{};const dbBacaan=(l,t)=>{BCT[l]=new Map(t.baris)};
function gsbMuat(){
 if(gsbJalan||globalThis.GSB_INLINE)return;
 const akt=(typeof S!='undefined'&&S.o&&S.o.lang)||'',l=[...(typeof aktifLg=='function'&&typeof D!='undefined'?aktifLg():[]),akt,...GSB_LANGS].find(x=>GSB_LANGS.includes(x)&&!gsbAda.has(x));if(!l)return;
 gsbJalan=1;
 const ambil=u=>fetch('database/'+u+'/'+l+'.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json()});
 Promise.all([ambil('kalimat'),GSK_LANGS.includes(l)?ambil('kalimat_kosakata'):null]).then(([t,k])=>{
  dbKalimat(t);if(k){dbKalimatKata(k);try{gmGskCaches()}catch(e){}}gsbAda.add(l);gsbJalan=0;if(typeof g4Muat=='function')g4Muat(l);try{GMVER.sigG=null}catch(e){}
  /* gambar ulang sekali untuk bahasa aktif, kecuali pengguna sedang mengetik atau panel terbuka */
  if(l==akt){const a=document.activeElement;if(!(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))&&!document.querySelector('.edm'))try{render()}catch(e){}}
  setTimeout(gsbMuat,60)}).catch(()=>{gsbJalan=0})/* dicoba lagi saat online */}
if(typeof window!='undefined')window.addEventListener('online',()=>gsbMuat());
