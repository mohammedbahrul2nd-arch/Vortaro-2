/* Vortaro 9.6.0 — CADANGAN SATU TOMBOL: progres + pustaka dalam satu berkas.
   Simpan (unduh), kirim lewat menu Bagikan HP, atau tulis otomatis tiap hari ke satu berkas pilihan (hanya di browser yang mendukung).
   Berkasnya dibaca oleh gmImpData yang sama dengan «Pulihkan dari berkas». */
const cdIsi=()=>({...gmProg(),...gmMeta('vortaro-lengkap'),lib:S.lib,sl:S.sl});
const cdNama=x=>'vortaro-cadangan_'+(typeof gmStamp=='function'?gmStamp():new Date().toISOString().slice(0,10))+x;
function cdTandai(){S.o.expAt=Date.now();delete S.o.expSnz;save()}
function cdSimpan(){cdTandai();gmDownload(cdNama('.json'),cdIsi());toast('Cadangan disimpan di folder Unduhan. Pindahkan ke Drive atau kirim ke dirimu sendiri supaya aman kalau HP hilang.')}
/* sebagian browser menolak membagikan .json, jadi berkas .txt berisi data yang sama dipakai sebagai gantinya */
function cdBerkas(isi){const F=[[ '.json','application/json'],['.txt','text/plain']];for(const[x,m]of F)try{const f=new File([isi],cdNama(x),{type:m});if(navigator.canShare&&navigator.canShare({files:[f]}))return f}catch(e){}return null}
const cdBisaKirim=()=>{try{return!!navigator.share&&!!cdBerkas('{}')}catch(e){return false}};
function cdKirim(){const f=cdBerkas(JSON.stringify(cdIsi()));if(!f)return cdSimpan();navigator.share({files:[f],title:'Cadangan Vortaro'}).then(()=>{cdTandai();render();toast('Cadangan terkirim ✓')}).catch(e=>{if(e&&e.name!='AbortError')cdSimpan()})}
/* ---------- tulis otomatis ke satu berkas ---------- */
const cdBisaOto=()=>typeof showSaveFilePicker=='function'&&typeof indexedDB!='undefined';
const cdDB=(m,f)=>new Promise((ok,no)=>{const r=indexedDB.open('vortaro-berkas',1);r.onupgradeneeded=()=>r.result.createObjectStore('b');r.onerror=()=>no(r.error);r.onsuccess=()=>{const d=r.result,t=d.transaction('b',m),q=f(t.objectStore('b'));t.oncomplete=()=>{d.close();ok(q&&q.result)};t.onerror=()=>{d.close();no(t.error)}}});
async function cdPilih(){try{const h=await showSaveFilePicker({suggestedName:'vortaro-cadangan.json',types:[{description:'Cadangan Vortaro',accept:{'application/json':['.json']}}]});await cdDB('readwrite',s=>s.put(h,'h'));S.o.cdO={n:h.name,d:-1};save();if(await cdTulis(h))toast('Mulai sekarang cadangan ditulis otomatis setiap hari ke '+h.name);render()}catch(e){if(e&&e.name!='AbortError')toast('Berkas itu tidak bisa dipakai. Coba pilih folder lain.')}}
async function cdTulis(h){const w=await h.createWritable();await w.write(JSON.stringify(cdIsi()));await w.close();S.o.cdO=Object.assign(S.o.cdO||{},{d:fcDay(Date.now()),t:Date.now(),x:0});cdTandai();return true}
let cdSibuk=0;
/* sekali sehari, setelah sentuhan pertama (izin menulis hanya boleh diminta saat pengguna menyentuh layar) */
async function cdHarian(minta){const c=S.o.cdO;if(!c||cdSibuk||!cdBisaOto()||(!minta&&(c.d===fcDay(Date.now())||c.x===fcDay(Date.now()))))return;cdSibuk=1;
 try{const h=await cdDB('readonly',s=>s.get('h'));if(!h)throw 0;let p=await h.queryPermission({mode:'readwrite'});if(p!='granted'&&minta)p=await h.requestPermission({mode:'readwrite'});if(p=='granted'){await cdTulis(h);if(minta){toast('Cadangan diperbarui ✓');render()}}else{c.x=fcDay(Date.now());save()}}catch(e){c.x=fcDay(Date.now());save()}cdSibuk=0}
async function cdMati(){delete S.o.cdO;save();try{await cdDB('readwrite',s=>s.delete('h'))}catch(e){}render()}
if(typeof document!='undefined'&&document.addEventListener)document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cd]');if(!b){if(typeof S!='undefined'&&S.o&&S.o.cdO)cdHarian();return}
 const a=b.dataset.cd;if(a=='simpan'){cdSimpan();render()}else if(a=='kirim')cdKirim();else if(a=='pilih')cdPilih();else if(a=='kini')cdHarian(1);else if(a=='mati')cdMati();else if(a=='balik')cdBalik(b.dataset.v)});
/* ---------- pulihkan dari cadangan otomatis di perangkat: daftar yang bisa diketuk ---------- */
const cdTgl=t=>t?new Date(t).toLocaleString('id-ID',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}):'';
let cdL=[];
function cdDaftar(el){VRS.flush().then(()=>VRS.backups()).then(L=>{cdL=L;if(!L.length){toast('Belum ada cadangan. Cadangan pertama dibuat otomatis besok.');return}el.innerHTML=L.map((x,i)=>`<button type=button class=cdb data-cd=balik data-v=${i}><b>${esc(x.label)}</b><small>${cdTgl(x.t)} · ${x.cards.toLocaleString('id-ID')} kartu</small></button>`).join('')})}
function cdBalik(i){const x=cdL[+i];if(!x||!confirm('Kembali ke cadangan '+cdTgl(x.t)+' ('+x.cards.toLocaleString('id-ID')+' kartu)?\n\nKeadaan sekarang disimpan dulu, jadi kamu masih bisa membatalkannya.'))return;VRS.restore(S,x.key).then(()=>location.reload()).catch(e=>toast('Gagal memulihkan: '+(e&&e.message||e)))}
/* ---------- bagian atas kartu Cadangan ---------- */
function cdKartu(){const c=S.o.cdO;return`<p style="margin:4px 0 10px">${S.o.expAt?'Terakhir dicadangkan '+new Date(S.o.expAt).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})+'.':'Belum pernah dicadangkan.'} Progresmu hanya ada di perangkat ini.</p><div class=btns style="margin-top:0"><button class=pri data-cd=simpan>Simpan cadangan</button>${cdBisaKirim()?'<button data-cd=kirim>Kirim ke Drive, WhatsApp, …</button>':''}</div>`+
 `<p style="margin:10px 0"><label class=filebtn>Pulihkan dari berkas<input type=file accept=".json,.txt" multiple data-i=imp></label></p>`+
 (cdBisaOto()?c?`<div class=cdo><b>Cadangan otomatis menyala</b><small>Ditulis setiap hari ke ${esc(c.n)}${c.t?' · terakhir '+cdTgl(c.t):''}${c.x&&c.x>=c.d+1?' · perlu izin lagi, tekan Perbarui':''}</small><div class=btns><button class=mini data-cd=kini>Perbarui sekarang</button><button class=mini data-cd=mati>Matikan</button></div></div>`:`<div class=cdo><b>Cadangan otomatis ke berkas</b><small>Pilih satu tempat, misalnya folder yang tersambung ke Google Drive. Setelah itu berkasnya diperbarui sendiri setiap hari.</small><div class=btns><button class=mini data-cd=pilih>Pilih tempat</button></div></div>`:'')}
