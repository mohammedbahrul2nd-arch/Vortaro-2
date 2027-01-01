/* Mengambil isi docs/database, lalu menjalankan skrip aplikasi (di dalam <template id="muatan">) berurutan.
   Kalimat (database/kalimat, kalimat_kosakata) tidak di sini: diambil belakangan oleh gsb-load.js.
   Skrip sudah diunduh sejak awal (preload), jadi menunggu database tidak menambah giliran unduh. HTML tunggal tidak memakai berkas ini. */
const DB_BERKAS=['bahasa','konsep','tag_grammar','grammar_hubungan','grammar_tertukar','grammar_prasyarat','grammar_ciri','grammar_mirip','grammar_beda','clue_kosakata','pemula','furigana','padanan','kata_bantu','lencana','prompt_ai',...['bicara','kasus','khas','nomina','penggolong','soal_grammar','verba'].map(f=>'game/'+f),...['zh','ja','de','eo','nl','en','fr','es','ko','ru','tr','tl','pt','ar'].flatMap(l=>['kosakata/'+l,'grammar/'+l]),...['de','nl','en','fr','es','ru','tl','pt','ar'].map(l=>'bentuk/'+l)];
/* seperti addEventListener('load',f), tetapi tetap jalan bila halaman sudah selesai dimuat lebih dulu */
function saatMuat(f){if(document.readyState=='complete')setTimeout(f,0);else addEventListener('load',f)}
(()=>{
 const isi=[...document.getElementById('muatan').content.querySelectorAll('script')],semua=isi.filter(s=>s.getAttribute('src')),nama=a=>a.map(s=>s.getAttribute('src')),src=nama(semua.filter(s=>!s.defer)),tunda=nama(semua.filter(s=>s.defer)),boot=isi.find(s=>!s.getAttribute('src')).textContent;
 const ambil=(u,sisa)=>fetch('database/'+u+'.json').then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return r.json()}).catch(e=>{if(sisa)return ambil(u,sisa-1);throw e});
 const db={};
 const siap=Promise.allSettled(DB_BERKAS.map(u=>ambil(u,1).then(t=>{db[u]=t})));/* database diminta lebih dulu daripada skrip, supaya tidak mengantre di belakangnya */
 for(const u of[...src,'js/app.js']){const l=document.createElement('link');l.rel='preload';l.as='script';l.href=u;document.head.appendChild(l)}
 siap.then(()=>{
  window.VRDB=db;/* bila ada yang gagal, data-rakit tidak memasang DB_OK dan aplikasi menampilkan pesan, bukan jalan setengah */
  const pasang=(u,f)=>{const s=document.createElement('script');s.async=false;s.src=u;if(f)s.onload=f;document.body.appendChild(s)};
  /* setelah skrip utama terakhir (vr-store): jalankan aplikasi, lalu skrip bertanda defer */
  src.forEach((u,i)=>pasang(u,i==src.length-1?()=>{const b=document.createElement('script');b.textContent=boot;document.body.appendChild(b);tunda.forEach(x=>pasang(x))}:null))})
})();
