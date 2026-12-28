/* Vortaro 9.6.0 / 9.28.0 — CADANGAN: progres + pustaka dalam satu berkas.
   Tulis otomatis ke SATU berkas di tempat pilihan (ditanyakan saat pertama buka), atau unduh / kirim bila browser tidak mendukung.
   Berkas yang lebih banyak isinya tidak pernah ditimpa diam-diam (cdBanding).
   Berkasnya dibaca oleh gmImpData yang sama dengan «Pulihkan dari berkas». */
const CD_NAMA='vortaro-cadangan.json';
const cdIsi=()=>({...gmProg(),...gmMeta('vortaro-lengkap'),lib:S.lib,sl:S.sl,legacy2:S.legacy2||{}});
const cdNama=x=>'vortaro-cadangan'+x;/* 9.28.0: nama TETAP, tanpa tanggal, supaya berkas lama yang diganti */
function cdTandai(){S.o.expAt=Date.now();delete S.o.expSnz;save()}

/* ---------- 9.28.0 PENJAGA: berkas yang lebih banyak isinya tidak boleh ditimpa isi yang berkurang ---------- */
const CD_BAGIAN=[['srs','kartu yang sudah dipelajari'],['p','kartu bertanda'],['gg','catatan game'],['lg','hari belajar'],['lib','teks Pustaka'],['sl','kalimat Pustaka'],['xc','kosakata buatanmu']];
function cdRingkas(d){const o=x=>x&&typeof x=='object'?x:{},a=x=>Array.isArray(x)?x.filter(Boolean):[],L=o(d.lg),R=o(d.srs),P=o(d.p);
 return{srs:Object.keys(R),p:Object.keys(P).filter(k=>+P[k]>0),gg:Object.keys(o(d.gg)),lg:Object.keys(L),lib:a(d.lib).map(x=>String(x.id)),sl:a(d.sl).map(x=>String(x.id)),xc:a(d.xc).map(x=>x.L+'|'+x.w),
  ulang:Object.keys(L).reduce((n,k)=>n+((L[k]&&+L[k][0])||0),0),reps:Object.keys(R).reduce((n,k)=>n+((R[k]&&+R[k].r)||0),0)}}
/* berkas dari versi lama: kunci kartunya dirapikan dulu seperti saat diimpor, supaya tidak dikira hilang */
function cdRapi(d){const c=JSON.parse(JSON.stringify(d));if(typeof vrClean=='function')vrClean(c);
 [['dd3','ddMig'],['dd4','ddlMig'],['dd5','ddpMig'],['dd6','ddqMig'],['dd7','ddrMig']].forEach(([m,f])=>{if(!(c.o&&c.o[m])&&typeof globalThis[f]=='function')try{globalThis[f](c,false)}catch(e){}});return c}
/* kelonggaran kecil untuk «Urungkan» dan hapus satu-dua hal */
const cdLonggar=n=>n>=10?3:n>=4?1:0;
const cdKosong=r=>CD_BAGIAN.every(([k])=>!r[k].length);
/* lama, baru = isi cadangan. Hasil: daftar yang berkurang; [] berarti aman ditimpa */
function cdBanding(lama,baru){const A=cdRingkas(cdRapi(lama)),B=cdRingkas(baru),L2=baru.legacy2||{},X=baru.xcx||{},out=[];
 for(const[k,nama]of CD_BAGIAN){const ada=new Set(B[k]);
  const hilang=A[k].filter(x=>!ada.has(x)&&!((k=='srs'||k=='p')&&L2[k+'|'+x]!==undefined)&&!(k=='xc'&&typeof xcTk=='function'&&X[xcTk({L:x.split('|')[0],w:x.slice(x.indexOf('|')+1)})])).length;
  if(hilang>cdLonggar(A[k].length)||(hilang&&cdKosong(B)))out.push({nama,lama:A[k].length,baru:B[k].length,hilang})}
 for(const[k,nama]of[['ulang','jumlah jawaban'],['reps','pengulangan kartu']])if(A[k]-B[k]>Math.max(10,A[k]*.02))out.push({nama,lama:A[k],baru:B[k],hilang:A[k]-B[k]});
 return out}
const cdRincian=L=>L.map(x=>x.nama+': '+x.lama.toLocaleString('id-ID')+' → '+x.baru.toLocaleString('id-ID')).join('\n');
function cdBaca(t){let d;try{d=JSON.parse(t)}catch(e){return null}return d&&typeof d=='object'&&!Array.isArray(d)&&['p','srs','lg','lib','sl'].some(k=>d[k]&&typeof d[k]=='object')?d:null}

/* ---------- unduh / bagikan: iPhone, iPad, Firefox, Safari (tidak bisa menulis ke berkas pilihan) ----------
   Berkas lama tidak bisa dibaca di sini, jadi yang dibandingkan adalah catatan cadangan terakhir. */
const cdIOS=()=>typeof navigator!='undefined'&&(/iP(hone|ad|od)/.test(navigator.userAgent||'')||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1));
const cdTerpasang=()=>!!(navigator.standalone||(typeof matchMedia=='function'&&matchMedia('(display-mode: standalone)').matches));
function cdCatatan(){try{return JSON.parse(localStorage.getItem('vr_cd_ringkas')||'null')}catch(e){return null}}
/* cukup kunci dan angka, bukan seluruh data */
function cdCatat(d){const r=cdRingkas(d),o=(a,v)=>Object.fromEntries(a.map(k=>[k,v(k)]));
 try{localStorage.setItem('vr_cd_ringkas',JSON.stringify({srs:o(r.srs,k=>({r:(d.srs[k]&&d.srs[k].r)||0})),p:o(r.p,()=>1),gg:o(r.gg,()=>1),lg:o(r.lg,k=>[(d.lg[k]&&d.lg[k][0])||0]),lib:r.lib.map(id=>({id,ps:[]})),sl:r.sl.map(id=>({id,f:'-'})),xc:(d.xc||[]).map(x=>({L:x.L,w:x.w})),o:d.o&&{dd3:d.o.dd3,dd4:d.o.dd4,dd5:d.o.dd5,dd6:d.o.dd6,dd7:d.o.dd7}}))}catch(e){}}
let cdTunda=null;
/* cara: 'bagi' (menu Bagikan) atau 'unduh' */
function cdKeluar(cara){const d=cdIsi(),r=cdRingkas(d);
 if(cdKosong(r)){toast('Belum ada yang perlu disimpan. Kalau datamu hilang, pakai «Pulihkan dari berkas».');return}
 const t=cdCatatan(),L=t?cdBanding(t,d):null;
 if(t?!L.length:cdBisaOto())return cdLakukan(cara,d);
 /* ditanya lewat layar sendiri: menu Bagikan hanya boleh dibuka langsung dari ketukan tombol */
 cdTunda={cara,d};
 cdLayar((L?'<h2>Isi sekarang lebih sedikit</h2><p>Kalau datamu hilang tanpa sengaja, jangan timpa berkas lama.</p><p class=lksr>'+esc(cdRincian(L))+'</p>':
  '<h2>Periksa sebelum menyimpan</h2><p>Yang akan disimpan: '+r.srs.length.toLocaleString('id-ID')+' kartu, '+r.lib.length+' teks Pustaka. Kalau berkas lamamu isinya lebih banyak, jangan diganti; pulihkan dulu.</p>')+
  '<button type=button class=pri data-cd=lanjut>'+(L?'Tetap simpan':'Simpan sekarang')+'</button><label class=filebtn>Pulihkan dari berkas<input type=file accept=".json,.txt,application/json,text/plain" data-lk=imp></label><a role=button tabindex=0 data-cd=tutup>Batal</a>')}
function cdSelesai(d,pesan){cdCatat(d);cdTandai();cdTutupIngat();render();toast(pesan)}
function cdUnduh(d){gmDownload(CD_NAMA,d);cdSelesai(d,'Tersimpan di folder Unduhan. Kalau ditanya, pilih «Ganti» supaya berkasnya tidak menumpuk.')}
function cdLakukan(cara,d){const f=cara=='bagi'&&cdBerkas(JSON.stringify(d));if(!f)return cdUnduh(d);
 /* hanya berkas, tanpa judul: di iPhone judul bisa ikut tersimpan sebagai berkas kedua */
 navigator.share({files:[f]}).then(()=>cdSelesai(d,cdIOS()?'Selesai. Pastikan tadi memilih «Simpan ke File», lalu «Ganti».':'Cadangan terkirim ✓')).catch(e=>{if(e&&e.name!='AbortError')cdUnduh(d)})}
function cdSimpan(){if(cdTersambung()){cdHarian(1);return}cdKeluar(cdIOS()?'bagi':'unduh')}
/* sebagian browser menolak membagikan .json, jadi berkas .txt berisi data yang sama dipakai sebagai gantinya */
function cdBerkas(isi){const F=[[ '.json','application/json'],['.txt','text/plain']];for(const[x,m]of F)try{const f=new File([isi],cdNama(x),{type:m});if(navigator.canShare&&navigator.canShare({files:[f]}))return f}catch(e){}return null}
const cdBisaKirim=()=>{try{return!!navigator.share&&!!cdBerkas('{}')}catch(e){return false}};
function cdKirim(){cdKeluar('bagi')}

/* tanpa tulis otomatis: ingatkan sehari sekali bila ada progres yang belum disimpan */
let cdSudahIngatSimpan=0;
function cdIngatSimpan(){if(cdSudahIngatSimpan||cdBisaOto()||typeof document=='undefined'||!document.body||document.querySelector('.lks,.vrob'))return;
 const hari=fcDay(Date.now());if(S.o.cdS===hari)return;const r=cdRingkas(cdIsi());if(r.reps<10&&!r.lib.length)return;
 const t=cdCatatan();if(t){const u=cdRingkas(t);if(Date.now()-(S.o.expAt||0)<72e6||(u.reps===r.reps&&u.ulang===r.ulang&&u.lib.length===r.lib.length&&u.sl.length===r.sl.length))return}
 cdSudahIngatSimpan=1;const e=document.createElement('div');e.className='updbar cdingat';
 e.innerHTML='<span style="flex:1">Progres belum disimpan ke berkas</span><button class="mini pri" data-cd=simpan>Simpan</button><button class=mini data-cd=besok>Nanti</button>';document.body.appendChild(e)}

/* ---------- satu berkas tetap di tempat pilihan pengguna ---------- */
/* pilih FOLDER / BUKA berkas, bukan «Simpan sebagai»: jendela «Simpan sebagai» mengosongkan berkas lama begitu dipilih */
const cdBisaFolder=()=>typeof showDirectoryPicker=='function'&&typeof indexedDB!='undefined';
const cdBisaBuka=()=>typeof showOpenFilePicker=='function'&&typeof indexedDB!='undefined';
const cdBisaOto=()=>cdBisaFolder()||cdBisaBuka();
const cdTersambung=()=>!!(S.o.cdO&&cdBisaOto());
const cdDB=(m,f)=>new Promise((ok,no)=>{const r=indexedDB.open('vortaro-berkas',1);r.onupgradeneeded=()=>r.result.createObjectStore('b');r.onerror=()=>no(r.error);r.onsuccess=()=>{const d=r.result,t=d.transaction('b',m),q=f(t.objectStore('b'));t.oncomplete=()=>{d.close();ok(q&&q.result)};t.onerror=()=>{d.close();no(t.error)}}});
let cdSibuk=0,cdQV=-1,cdTahanan=null,cdSudahIngat=0;
/* tulis SATU berkas. paksa = pengguna sudah menyetujui isi yang berkurang */
async function cdTulis(h,paksa){const lama=await(await h.getFile()).text(),isi=cdIsi();
 if(!paksa&&lama.trim()){const d=cdBaca(lama),L=d?cdBanding(d,isi):null;if(!d||L.length)throw{tahan:1,h,L}}
 const js=JSON.stringify(isi),w=await h.createWritable();await w.write(js);await w.close();
 if(await(await h.getFile()).text()!==js)throw new Error('berkas tidak tertulis utuh');
 cdTahanan=null;S.o.cdO=Object.assign(S.o.cdO||{},{d:fcDay(Date.now()),t:Date.now(),x:0,h:0});cdCatat(isi);cdTandai();cdQV=fcQV;return true}
/* gabungkan isi berkas ke aplikasi (tidak menghapus apa pun yang sudah ada) */
function cdGabung(d){const baru=!Object.keys(S.srs).length&&!Object.keys(S.lg).length;
 const x=JSON.parse(JSON.stringify(d));if(x.o){delete x.o.cdO;delete x.o.lok}
 VRS.backup(S,'pre');gmImpData(x,baru);if(x.legacy2)S.legacy2=Object.assign({},x.legacy2,S.legacy2||{});
 if(typeof fcHiBetul=='function')fcHiBetul(S);fcCur=null;fcQV++;save();render();if(typeof fcPulihOto=='function')fcPulihOto();
 const t=cdCatatan(),isi=cdIsi();if(!t||!cdBanding(t,isi).length)cdCatat(isi)}
/* sambungkan satu berkas: isi lamanya SELALU diambil dulu, baru ditulis */
async function cdSambung(h,nama,sumber){const t=await(await(sumber||h).getFile()).text();let d=null;
 if(t.trim()){d=cdBaca(t);if(!d){toast('Berkas itu bukan cadangan Vortaro, atau rusak. Tidak ada yang diubah.');return false}cdGabung(d)}
 await cdDB('readwrite',s=>s.put(h,'h'));S.o.cdO={n:nama,d:-1};save();
 let izin=true;try{if(h.requestPermission)izin=await h.requestPermission({mode:'readwrite'})=='granted'}catch(e){izin=false}
 if(izin)await cdCoba(h);else{S.o.cdO.x=fcDay(Date.now());save()}
 if(!cdTahanan){const n=d?Object.keys(d.srs||{}).length:0;toast(d?'Isi berkas sudah diambil ('+n.toLocaleString('id-ID')+' kartu). Berkas yang sama akan terus diperbarui.':'Tersimpan di '+nama+'. Berkas ini yang akan terus diperbarui.')}
 render();return true}
async function cdPilih(){try{const d=await showDirectoryPicker({id:'vortaro',mode:'readwrite'});
  if(d.requestPermission&&await d.requestPermission({mode:'readwrite'})!='granted'){toast('Izin menulis ditolak, folder belum dipakai.');return false}
  let sumber=null;
  try{await d.getFileHandle(CD_NAMA)}catch(e){if(e.name!='NotFoundError')throw e;
   /* belum ada berkas bernama tetap: ambil cadangan lama yang paling baru di folder itu (nama bertanggal) */
   if(d.values){let t=0;for await(const f of d.values()){if(f.kind!='file'||!/^vortaro-cadangan.*\.(json|txt)$/i.test(f.name))continue;const m=(await f.getFile()).lastModified;if(m>t){t=m;sumber=f}}}}
  return await cdSambung(await d.getFileHandle(CD_NAMA,{create:true}),(d.name?d.name+'/':'')+CD_NAMA,sumber)
 }catch(e){if(e&&e.name!='AbortError')toast('Folder itu tidak bisa dipakai. Buat folder baru, misalnya «Vortaro», lalu pilih.');return false}}
async function cdBuka(){try{const[h]=await showOpenFilePicker({types:[{description:'Cadangan Vortaro',accept:{'application/json':['.json'],'text/plain':['.txt']}}]});return await cdSambung(h,h.name)}
 catch(e){if(e&&e.name!='AbortError')toast('Berkas itu tidak bisa dipakai.');return false}}
/* tulis + tangani penahanan */
async function cdCoba(h,paksa){try{return await cdTulis(h,paksa)}catch(e){
 if(e&&e.tahan){cdTahanan=e;if(S.o.cdO){S.o.cdO.h=1;save()}cdQV=fcQV;cdPeringatan()}else{if(S.o.cdO){S.o.cdO.x=fcDay(Date.now());save()}cdQV=fcQV}return false}}
/* dipanggil setelah sentuhan dan tiap menit. minta = tombol ditekan (izin hanya boleh diminta saat itu) */
async function cdHarian(minta){const c=S.o.cdO;if(!c||cdSibuk||!cdBisaOto())return;
 if(!minta&&(cdTahanan||fcQV===cdQV||(c.d===fcDay(Date.now())&&Date.now()-(c.t||0)<18e4)))return;
 cdSibuk=1;
 try{const h=await cdDB('readonly',s=>s.get('h'));if(!h)throw 0;let p=await h.queryPermission({mode:'readwrite'});if(p!='granted'&&minta)p=await h.requestPermission({mode:'readwrite'});
  if(p=='granted'){const ok=await cdCoba(h);cdTutupIngat();if(minta&&ok){toast('Cadangan diperbarui ✓');render()}}else cdIngat()
 }catch(e){c.x=fcDay(Date.now());save();if(minta)toast('Berkas cadangan tidak bisa dibuka. Pilih tempatnya lagi.')}cdSibuk=0}
async function cdMati(){delete S.o.cdO;cdTahanan=null;save();try{await cdDB('readwrite',s=>s.delete('h'))}catch(e){}render()}
/* izin browser habis setelah aplikasi ditutup: ingatkan sekali, jangan diam-diam berhenti */
function cdIngat(){if(cdSudahIngat||typeof document=='undefined'||!document.body)return;cdSudahIngat=1;const e=document.createElement('div');e.className='updbar cdingat';
 e.innerHTML='<span style="flex:1">Cadangan belum tersambung</span><button class="mini pri" data-cd=kini>Sambungkan</button><button class=mini data-cd=nanti>Nanti</button>';document.body.appendChild(e)}
function cdTutupIngat(){const e=typeof document!='undefined'&&document.querySelector&&document.querySelector('.cdingat');if(e)e.remove()}

/* ---------- layar penahanan ---------- */
function cdLayar(html){cdTutupLayar();const o=document.createElement('div');o.className='lks';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.innerHTML='<div class=vrobc>'+html+'</div>';document.body.appendChild(o);return o}
function cdTutupLayar(){if(typeof document!='undefined'&&document.querySelector){const e=document.querySelector('.lks');if(e)e.remove()}}
function cdPeringatan(){const t=cdTahanan;if(!t)return;
 cdLayar('<h2>Berkas cadangan TIDAK diganti</h2>'+(t.L?'<p>Isi aplikasi sekarang lebih sedikit daripada isi berkasmu, jadi berkas lama dijaga.</p><p class=lksr>'+esc(cdRincian(t.L))+'</p>':'<p>Berkas itu tidak bisa dibaca sebagai cadangan Vortaro, jadi tidak disentuh.</p>')+
  (t.L?'<button type=button class=pri data-cd=ambil>Ambil kembali dari berkas</button>':'')+'<button type=button data-cd=paksa>Tetap ganti berkas</button><a role=button tabindex=0 data-cd=tutup>Nanti saja</a>')}
async function cdAmbil(){const t=cdTahanan;if(!t)return;try{const d=cdBaca(await(await t.h.getFile()).text());if(!d)throw 0;cdTutupLayar();cdTahanan=null;cdGabung(d);if(await cdCoba(t.h))toast('Data dari berkas sudah kembali ✓');render()}catch(e){toast('Berkas tidak bisa dibaca.')}}
async function cdPaksa(){const t=cdTahanan;if(!t||!confirm('Yakin? Isi lama di berkas akan diganti dan tidak bisa dikembalikan.\n\nLakukan hanya kalau kamu memang sengaja menghapusnya.'))return;cdTutupLayar();if(await cdCoba(t.h,1))toast('Berkas diganti ✓');render()}

/* ---------- pertanyaan saat pertama membuka aplikasi ---------- */
let cdLokSudah=0,cdLanjut=null;
function lkPerlu(){if(cdLokSudah||S.o.cdO)return false;const kosong=!Object.keys(S.srs).length&&!Object.keys(S.lg).length&&!S.lib.length&&!S.sl.length;return kosong||!S.o.lok}
function lkBuka(lanjut){cdLanjut=lanjut;const punya='<label class=filebtn>Saya sudah punya berkasnya<input type=file accept=".json,.txt,application/json,text/plain" data-lk=imp></label>';
 let isi;
 if(cdBisaFolder())isi='<p>Pilih satu folder, misalnya folder baru bernama «Vortaro». Di sana hanya ada satu berkas, yang selalu diperbarui.</p><button type=button class=pri data-cd=lkfolder>Pilih folder</button><button type=button data-cd=lkbuka>Saya sudah punya berkasnya</button><a role=button tabindex=0 data-cd=lklewat>Nanti saja</a>';
 else if(cdBisaBuka())isi='<p>Pilih berkas cadanganmu. Berkas itu yang akan terus diperbarui.</p><button type=button class=pri data-cd=lkbuka>Pilih berkas</button><a role=button tabindex=0 data-cd=lklewat>Nanti saja</a>';
 else isi=(cdIOS()?'<p>Simpan di aplikasi <b>File</b>. Vortaro akan mengingatkan. Ketuk Simpan, pilih «Simpan ke File», lalu «Ganti» supaya tetap satu berkas.</p>'+(cdTerpasang()?'':'<p class=lksr>Sebaiknya pasang dulu: tombol Bagikan → Tambah ke Layar Utama, lalu buka dari ikonnya. Data di Safari dan di ikon itu terpisah.</p>'):
   '<p>Browser ini tidak bisa memperbarui berkas sendiri. Vortaro akan mengingatkanmu untuk menyimpan. Supaya otomatis, pakai Chrome atau Edge.</p>')+
  '<button type=button class=pri data-cd=lklewat>Mulai baru</button>'+punya;
 cdLayar('<h2>Di mana pustaka dan progresmu disimpan?</h2>'+isi)}
function lkSelesai(){cdLokSudah=1;S.o.lok=1;save();try{localStorage.setItem('vr_lok','1')}catch(e){}cdTutupLayar();const f=cdLanjut;cdLanjut=null;if(f)f();if(cdTahanan)cdPeringatan()}
if(typeof document!='undefined'&&document.addEventListener){
 document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-cd]');if(!b){if(typeof S!='undefined'&&S.o){if(S.o.cdO)cdHarian();else if(!cdBisaOto()&&S.o.lok)cdIngatSimpan()}return}
  const a=b.dataset.cd;if(a=='simpan'){cdTutupIngat();cdSimpan()}else if(a=='kirim')cdKirim();else if(a=='pilih')cdPilih();else if(a=='berkas')cdBuka();else if(a=='kini')cdHarian(1);else if(a=='mati')cdMati();else if(a=='balik')cdBalik(b.dataset.v);
  else if(a=='nanti')cdTutupIngat();else if(a=='besok'){S.o.cdS=fcDay(Date.now());save();cdTutupIngat()}else if(a=='lanjut'){const t=cdTunda;cdTunda=null;cdTutupLayar();if(t)cdLakukan(t.cara,t.d)}else if(a=='tutup')cdTutupLayar();else if(a=='ambil')cdAmbil();else if(a=='paksa')cdPaksa();else if(a=='tahan'){cdTahanan?cdPeringatan():cdHarian(1)}
  else if(a=='lkfolder'){if(await cdPilih())lkSelesai()}else if(a=='lkbuka'){if(await cdBuka())lkSelesai()}else if(a=='lklewat')lkSelesai()});
 document.addEventListener('change',async e=>{const i=e.target;if(!i||!i.dataset||i.dataset.lk!='imp'||!i.files[0])return;const d=cdBaca(await i.files[0].text());if(!d){toast('Berkas itu bukan cadangan Vortaro.');return}cdGabung(d);toast('Data dipulihkan ✓');lkSelesai()});
 /* selama dipakai, berkas diperbarui sendiri (paling sering tiap 3 menit, hanya bila ada perubahan) */
 if(typeof setInterval=='function'&&typeof window!='undefined')setInterval(()=>{if(typeof S!='undefined'&&S.o&&S.o.cdO&&document.visibilityState=='visible')cdHarian()},60000)}
/* ---------- pulihkan dari cadangan otomatis di perangkat: daftar yang bisa diketuk ---------- */
const cdTgl=t=>t?new Date(t).toLocaleString('id-ID',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}):'';
let cdL=[];
function cdDaftar(el){VRS.flush().then(()=>VRS.backups()).then(L=>{cdL=L;if(!L.length){toast('Belum ada cadangan. Cadangan pertama dibuat otomatis besok.');return}el.innerHTML=L.map((x,i)=>`<button type=button class=cdb data-cd=balik data-v=${i}><b>${esc(x.label)}</b><small>${cdTgl(x.t)} · ${x.cards.toLocaleString('id-ID')} kartu</small></button>`).join('')})}
function cdBalik(i){const x=cdL[+i];if(!x||!confirm('Kembali ke cadangan '+cdTgl(x.t)+' ('+x.cards.toLocaleString('id-ID')+' kartu)?\n\nKeadaan sekarang disimpan dulu, jadi kamu masih bisa membatalkannya.'))return;VRS.restore(S,x.key).then(()=>location.reload()).catch(e=>toast('Gagal memulihkan: '+(e&&e.message||e)))}
/* ---------- bagian atas kartu Cadangan ---------- */
function cdKartu(){const c=S.o.cdO,f=cdBisaFolder(),b=cdBisaBuka();
 const tombol=(f?'<button class=mini data-cd=pilih>'+(c?'Ganti folder':'Pilih folder')+'</button>':'')+(b?'<button class=mini data-cd=berkas>'+(c?'Pakai berkas lain':'Sudah punya berkas')+'</button>':'');
 return`<p style="margin:4px 0 10px">${S.o.expAt?'Terakhir dicadangkan '+new Date(S.o.expAt).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})+'.':'Belum pernah dicadangkan.'}${c?'':' Progresmu hanya ada di perangkat ini.'}</p>`+
 (cdBisaOto()?c?`<div class=cdo><b>Disimpan di ${esc(c.n)}</b><small>Satu berkas yang selalu diperbarui${c.t?' · terakhir '+cdTgl(c.t):''}</small>${c.h?'<div class=warn>Berkas ditahan karena isinya lebih banyak daripada isi aplikasi. <button class=mini data-cd=tahan>Lihat</button></div>':''}<div class=btns><button class=mini data-cd=kini>Perbarui sekarang</button>${tombol}<button class=mini data-cd=mati>Matikan</button></div></div>`:`<div class=cdo><b>Tempat penyimpanan belum dipilih</b><small>Satu berkas berisi pustaka dan progres, diperbarui sendiri.</small><div class=btns>${tombol}</div></div>`:'')+
 (cdBisaOto()?'':`<div class=cdo><b>${cdIOS()?'Disimpan lewat aplikasi File':'Disimpan sebagai berkas unduhan'}</b><small>${cdIOS()?'Ketuk Simpan, pilih «Simpan ke File», lalu «Ganti».':'Browser ini tidak bisa memperbarui berkas sendiri. Chrome atau Edge bisa.'}</small></div>`)+
 `<div class=btns style="margin-top:10px">${c&&cdBisaOto()?'':`<button class=pri data-cd=simpan>${cdIOS()?'Simpan ke File':'Simpan cadangan'}</button>`}${cdBisaKirim()&&!cdIOS()?'<button data-cd=kirim>Kirim ke Drive, WhatsApp, …</button>':''}</div>`+
 `<p style="margin:10px 0"><label class=filebtn>Pulihkan dari berkas<input type=file accept=".json,.txt,application/json,text/plain" multiple data-i=imp></label></p>`}
