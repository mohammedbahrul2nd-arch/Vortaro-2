/* DIBUAT oleh tools/gsb_build.py; jangan edit manual. D2: kalimat bawaan dimuat SETELAH aplikasi tampil, bahasa aktif lebih dulu. */
const GSB_LANGS=["zh", "ja", "de", "en", "nl", "eo", "fr", "es", "ar", "ko", "pt", "ru", "tl", "tr"],gsbAda=new Set();let gsbJalan=0;
function gsbMuat(){
 if(gsbJalan||globalThis.GSB_INLINE)return;
 const akt=(typeof S!='undefined'&&S.o&&S.o.lang)||'',l=[...(typeof aktifLg=='function'&&typeof D!='undefined'?aktifLg():[]),akt,...GSB_LANGS].find(x=>GSB_LANGS.includes(x)&&!gsbAda.has(x));if(!l)return;
 gsbJalan=1;const s=document.createElement('script');s.src='js/gsb-'+l+'.js';
 s.onload=()=>{gsbAda.add(l);gsbJalan=0;if(typeof g4Muat=='function')g4Muat(l);try{GMVER.sigG=null}catch(e){}
  /* gambar ulang sekali untuk bahasa aktif, kecuali pengguna sedang mengetik atau panel terbuka */
  if(l==akt){const a=document.activeElement;if(!(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))&&!document.querySelector('.edm'))try{render()}catch(e){}}
  setTimeout(gsbMuat,60)};
 s.onerror=()=>{s.remove();gsbJalan=0};/* dicoba lagi saat online */
 document.body.appendChild(s)}
if(typeof window!='undefined')window.addEventListener('online',()=>gsbMuat());
