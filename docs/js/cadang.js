/* Vortaro 9.6.0 / 9.28.0 / 9.31.0 — CADANGAN: progres + pustaka dalam satu berkas.
   Tulis otomatis ke SATU berkas di tempat pilihan (ditanyakan saat pertama buka), atau unduh / kirim bila browser tidak mendukung.
   Berkas yang lebih banyak isinya tidak pernah ditimpa diam-diam (cdBanding).
   9.31.0: berkas bersidik (ketahuan bila rusak atau terpotong), perubahan dari perangkat lain digabung sebelum ditulis, salinan minggu lalu di folder yang sama,
   layar penolong bila progres di perangkat mendadak hilang, dan isi berkas diperlihatkan dulu sebelum dipulihkan.
   Berkasnya dibaca oleh gmImpData yang sama dengan «Pulihkan dari berkas». */
const CD_NAMA='vortaro-cadangan.json';
const CD_LAMA='vortaro-cadangan-minggu-lalu.json';
/* tanda perangkat ini; sengaja tidak di S.o supaya tidak ikut pindah bersama cadangan */
let cdDevC='';function cdDev(){if(!cdDevC)try{cdDevC=localStorage.getItem('vr_dev')||'';if(!cdDevC){cdDevC=Math.random().toString(36).slice(2,10)+Date.now().toString(36);localStorage.setItem('vr_dev',cdDevC)}}catch(e){cdDevC='?'}return cdDevC}
const cdIsi=()=>({...gmProg(),...gmMeta('vortaro-lengkap'),dev:cdDev(),lib:S.lib,sl:S.sl,legacy2:S.legacy2||{}});
/* sidik 53 bit di ujung berkas: {...,"cek":"…"}; dihitung dari teks sebelum sidik ditambahkan */
function cdHitung(){let a=0xdeadbeef,b=0x41c6ce57;return{t(s){for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}},
 s(){const x=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909),y=Math.imul(b^b>>>16,2246822507)^Math.imul(x^x>>>13,3266489909);return(4294967296*(2097151&y)+(x>>>0)).toString(36)}}}
function cdSidik(t){const h=cdHitung();h.t(t);return h.s()}
const cdTeks=d=>{const t=JSON.stringify(d);return t.slice(0,-1)+',"cek":"'+cdSidik(t)+'"}'};
/* isi yang sama, tetapi disusun sepotong-sepotong langsung ke Blob: tidak pernah ada teks 10 MB utuh di memori, dan layar tetap bisa disentuh di antara potongan */
async function cdBlob(d){const P=[],h=cdHitung(),besar=['lib','sl'],put=s=>{h.t(s);P.push(new Blob([s]))},jeda=()=>new Promise(r=>setTimeout(r,0)),sal={};
 let k1='{';for(const k in d){if(besar.includes(k)&&Array.isArray(d[k])){sal[k]=d[k].slice();continue}const v=JSON.stringify(d[k]);if(v!==undefined)k1+=(k1=='{'?'':',')+JSON.stringify(k)+':'+v}put(k1);
 for(const k in sal){put(','+JSON.stringify(k)+':[');for(let i=0;i<sal[k].length;i+=400){put((i?',':'')+JSON.stringify(sal[k].slice(i,i+400)).slice(1,-1));await jeda()}put(']')}
 h.t('}');P.push(new Blob([',"cek":"'+h.s()+'"}']));return new Blob(P,{type:'application/json'})}
/* true = utuh, false = isinya berubah atau rusak, null = berkas lama tanpa sidik */
function cdUtuh(t){const m=/,"cek":"([0-9a-z]+)"\}\s*$/.exec(t.slice(-60));return m?cdSidik(t.slice(0,t.lastIndexOf(',"cek":"'))+'}')===m[1]:null}
const cdNama=x=>'vortaro-cadangan'+x;/* 9.28.0: nama TETAP, tanpa tanggal, supaya berkas lama yang diganti */
function cdTandai(){S.o.expAt=Date.now();delete S.o.expSnz;save()}

/* ---------- 9.28.0 PENJAGA: berkas yang lebih banyak isinya tidak boleh ditimpa isi yang berkurang ---------- */
const CD_BAGIAN=[['srs','kartu yang sudah dipelajari'],['p','kartu bertanda'],['gg','catatan game'],['lg','hari belajar'],['lib','teks Pustaka'],['sl','kalimat Pustaka'],['xc','kosakata buatanmu'],['xp','lencana'],['ed','kartu yang kamu edit']];
function cdRingkas(d){const o=x=>x&&typeof x=='object'?x:{},a=x=>Array.isArray(x)?x.filter(Boolean):[],L=o(d.lg),R=o(d.srs),P=o(d.p);
 return{srs:Object.keys(R),p:Object.keys(P).filter(k=>+P[k]>0),gg:Object.keys(o(d.gg)),lg:Object.keys(L),lib:a(d.lib).map(x=>String(x.id)),sl:a(d.sl).map(x=>String(x.id)),xc:a(d.xc).map(x=>x.L+'|'+x.w),xp:Object.keys(o(o(d.xp).a)),ed:Object.keys(o(o(d.ed).g)).concat(Object.keys(o(o(d.ed).v))),
  isi:a(d.lib).reduce((n,x)=>n+a(x.ps).reduce((m,p)=>m+(Array.isArray(p.f)?p.f.length:1),0),0),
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
 /* teks Pustaka masih terdaftar tetapi isinya kosong */
 if(A.isi>20&&B.isi<A.isi/2&&lama.type)out.push({nama:'kalimat di teks Pustaka',lama:A.isi,baru:B.isi,hilang:A.isi-B.isi});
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
 try{localStorage.setItem('vr_cd_ringkas',JSON.stringify({srs:o(r.srs,k=>({r:(d.srs[k]&&d.srs[k].r)||0})),p:o(r.p,()=>1),gg:o(r.gg,()=>1),lg:o(r.lg,k=>[(d.lg[k]&&d.lg[k][0])||0]),lib:r.lib.map(id=>({id,ps:[]})),sl:r.sl.map(id=>({id,f:'-'})),xc:(d.xc||[]).map(x=>({L:x.L,w:x.w})),xp:{a:o(r.xp,()=>1)},ed:{g:o(r.ed,()=>1),v:{}},o:d.o&&{dd3:d.o.dd3,dd4:d.o.dd4,dd5:d.o.dd5,dd6:d.o.dd6,dd7:d.o.dd7}}));localStorage.removeItem('vr_cd_kosong')}catch(e){}}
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
function cdUnduhTeks(nama,t){const u=URL.createObjectURL(new Blob([t],{type:'application/json'})),l=document.createElement('a');l.href=u;l.download=nama;document.body.appendChild(l);l.click();setTimeout(()=>{l.remove();URL.revokeObjectURL(u)},1500)}
function cdUnduh(d){cdUnduhTeks(CD_NAMA,cdTeks(d));cdSelesai(d,'Tersimpan di folder Unduhan. Kalau ditanya, pilih «Ganti» supaya berkasnya tidak menumpuk.')}
function cdLakukan(cara,d){const f=cara=='bagi'&&cdBerkas(cdTeks(d));if(!f)return cdUnduh(d);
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
/* tulis SATU berkas. paksa = pengguna sudah menyetujui isi yang berkurang. Hanya satu tab yang menulis pada satu waktu */
const cdTulis=(h,paksa)=>typeof navigator!='undefined'&&navigator.locks?navigator.locks.request('vortaro-berkas',()=>cdTulis1(h,paksa,0)):cdTulis1(h,paksa,0);
async function cdTulis1(h,paksa,ulang){const c0=S.o.cdO||{},f0=await h.getFile(),cat=cdCatatan();let bagus=false;
 /* berkas persis seperti yang terakhir kita tulis: cukup bandingkan dengan catatan, tidak perlu membaca 10 MB */
 if(!paksa&&cat&&c0.lm&&f0.lastModified===c0.lm&&f0.size===c0.sz){bagus=true;const L=cdBanding(cat,cdIsi());if(L.length)throw{tahan:1,h,L}}
 else if(f0.size&&!paksa){let t=await f0.text();if(t.trim()){const d=cdBaca(t),utuh=cdUtuh(t);t='';if(!d||utuh===false)throw{tahan:1,h,rusak:1};bagus=true;
   /* berkas terakhir ditulis perangkat lain: ambil dulu kemajuannya, baru tulis */
   if(d.dev&&d.dev!==cdDev()){cdGabung(d,1);toast('Kemajuan dari perangkat lain digabungkan ✓')}
   const L=cdBanding(d,cdIsi());if(L.length)throw{tahan:1,h,L}}}
 const isi=cdIsi(),b=await cdBlob(isi);
 /* berubah selagi diperiksa (mis. baru disinkronkan dari perangkat lain): periksa ulang */
 if((await h.getFile()).lastModified!==f0.lastModified&&!ulang)return cdTulis1(h,paksa,1);
 if(bagus)await cdMingguan(f0);
 const w=await h.createWritable();await w.write(b);await w.close();
 /* ukuran dan ujungnya (sidik) harus sama; berkas hanya berganti setelah seluruhnya selesai ditulis */
 const f1=await h.getFile(),ujung=async x=>x.slice(Math.max(0,x.size-64)).text();if(f1.size!==b.size||await ujung(f1)!==await ujung(b))throw new Error('berkas tidak tertulis utuh');
 cdTahanan=null;S.o.cdO=Object.assign(S.o.cdO||{},{d:fcDay(Date.now()),t:Date.now(),x:0,h:0,lm:f1.lastModified,sz:f1.size});cdCatat(isi);cdTandai();cdQV=fcQV;return true}
/* salinan kedua di folder yang sama, diganti seminggu sekali dengan isi berkas SEBELUM ditimpa. Gagal = tidak menghalangi cadangan utama */
async function cdMingguan(f){const c=S.o.cdO;if(!c||!c.f||Date.now()-(c.m||0)<6048e5)return;
 try{const dir=await cdDB('readonly',s=>s.get('d'));if(!dir)return;const h=await dir.getFileHandle(CD_LAMA,{create:true}),w=await h.createWritable();await w.write(f);await w.close();if((await h.getFile()).size===f.size)c.m=Date.now()}catch(e){}}
/* gabungkan isi berkas ke aplikasi (tidak menghapus apa pun yang sudah ada) */
function cdGabung(d,diam){const baru=!diam&&!Object.keys(S.srs).length&&!Object.keys(S.lg).length;
 const x=JSON.parse(JSON.stringify(d));if(x.o){delete x.o.cdO;delete x.o.lok}
 VRS.backup(S,'pre');gmImpData(x,baru);if(x.legacy2)S.legacy2=Object.assign({},x.legacy2,S.legacy2||{});
 if(typeof fcHiBetul=='function')fcHiBetul(S);if(typeof a0Saring=='function')a0Saring(baru&&d.o&&!d.o.a0m);if(!diam)fcCur=null;fcQV++;save();if(!diam||!fcCur)render();if(typeof fcPulihOto=='function')fcPulihOto();
 const t=cdCatatan(),isi=cdIsi();if(!t||!cdBanding(t,isi).length)cdCatat(isi)}
/* sambungkan satu berkas: isi lamanya SELALU diambil dulu, baru ditulis */
async function cdSambung(h,nama,sumber,dir){const t=await(await(sumber||h).getFile()).text();let d=null;
 if(t.trim()){d=cdBaca(t);if(!d||cdUtuh(t)===false&&!confirm('Berkas ini tidak utuh: isinya berubah atau terpotong setelah disimpan Vortaro.\n\nAmbil bagian yang masih terbaca?')){toast('Berkas itu bukan cadangan Vortaro, atau rusak. Tidak ada yang diubah.');return false}cdGabung(d)}
 await cdDB('readwrite',s=>{s.put(h,'h');return dir?s.put(dir,'d'):s.delete('d')});S.o.cdO={n:nama,d:-1,f:dir?1:0};save();
 let izin=true;try{if(h.requestPermission)izin=await h.requestPermission({mode:'readwrite'})=='granted'}catch(e){izin=false}
 if(izin)await cdCoba(h);else{S.o.cdO.x=fcDay(Date.now());save()}
 if(!cdTahanan){const n=d?Object.keys(d.srs||{}).length:0;toast(d?'Isi berkas sudah diambil ('+n.toLocaleString('id-ID')+' kartu). Berkas yang sama akan terus diperbarui.':'Tersimpan di '+nama+'. Berkas ini yang akan terus diperbarui.')}
 render();return true}
async function cdPilih(){try{const d=await showDirectoryPicker({id:'vortaro',mode:'readwrite'});
  if(d.requestPermission&&await d.requestPermission({mode:'readwrite'})!='granted'){toast('Izin menulis ditolak, folder belum dipakai.');return false}
  let sumber=null;
  try{await d.getFileHandle(CD_NAMA)}catch(e){if(e.name!='NotFoundError')throw e;
   /* belum ada berkas bernama tetap: ambil cadangan lama yang paling baru di folder itu (nama bertanggal) */
   if(d.values){let t=0;for await(const f of d.values()){if(f.kind!='file'||!/^vortaro-cadangan.*\.(json|txt)$/i.test(f.name)||f.name==CD_LAMA)continue;const m=(await f.getFile()).lastModified;if(m>t){t=m;sumber=f}}}}
  return await cdSambung(await d.getFileHandle(CD_NAMA,{create:true}),(d.name?d.name+'/':'')+CD_NAMA,sumber,d)
 }catch(e){if(e&&e.name!='AbortError')toast('Folder itu tidak bisa dipakai. Buat folder baru, misalnya «Vortaro», lalu pilih.');return false}}
async function cdBuka(){try{const[h]=await showOpenFilePicker({types:[{description:'Cadangan Vortaro',accept:{'application/json':['.json'],'text/plain':['.txt']}}]});return await cdSambung(h,h.name)}
 catch(e){if(e&&e.name!='AbortError')toast('Berkas itu tidak bisa dipakai.');return false}}
/* tulis + tangani penahanan */
async function cdCoba(h,paksa){try{return await cdTulis(h,paksa)}catch(e){
 if(e&&e.tahan){cdTahanan=e;if(S.o.cdO){S.o.cdO.h=1;save()}cdQV=fcQV;cdPeringatan()}else{if(S.o.cdO){S.o.cdO.x=fcDay(Date.now());save()}cdQV=fcQV}return false}}
/* 9.32.0: ditulis saat senggang, bukan tepat ketika tombol ditekan. Selama belajar kartu cukup tiap 15 menit */
let cdTm=0;
function cdJadwal(){clearTimeout(cdTm);cdTm=setTimeout(()=>{const c=S.o.cdO;if(!c||document.body.classList.contains('sesi')&&Date.now()-(c.t||0)<9e5)return;(window.requestIdleCallback||(f=>f()))(()=>cdHarian(),{timeout:5000})},4000)}
/* dipanggil setelah sentuhan dan tiap menit. minta = tombol ditekan (izin hanya boleh diminta saat itu) */
async function cdHarian(minta){const c=S.o.cdO;if(!c||cdSibuk||!cdBisaOto())return;
 if(!minta&&(cdTahanan||fcQV===cdQV||(c.d===fcDay(Date.now())&&Date.now()-(c.t||0)<18e4)))return;
 cdSibuk=1;
 try{const h=await cdDB('readonly',s=>s.get('h'));if(!h)throw 0;let p=await h.queryPermission({mode:'readwrite'});if(p!='granted'&&minta)p=await h.requestPermission({mode:'readwrite'});
  if(p=='granted'){const ok=await cdCoba(h);cdTutupIngat();if(minta&&ok){toast('Cadangan diperbarui ✓');render()}}else cdIngat()
 }catch(e){c.x=fcDay(Date.now());save();if(minta)toast('Berkas cadangan tidak bisa dibuka. Pilih tempatnya lagi.')}cdSibuk=0}
async function cdMati(){delete S.o.cdO;cdTahanan=null;save();try{await cdDB('readwrite',s=>{s.delete('d');return s.delete('h')})}catch(e){}render()}
/* izin browser habis setelah aplikasi ditutup: ingatkan sekali, jangan diam-diam berhenti */
function cdIngat(){if(cdSudahIngat||typeof document=='undefined'||!document.body)return;cdSudahIngat=1;const e=document.createElement('div');e.className='updbar cdingat';
 e.innerHTML='<span style="flex:1">Cadangan belum tersambung</span><button class="mini pri" data-cd=kini>Sambungkan</button><button class=mini data-cd=nanti>Nanti</button>';document.body.appendChild(e)}
function cdTutupIngat(){const e=typeof document!='undefined'&&document.querySelector&&document.querySelector('.cdingat');if(e)e.remove()}

/* ---------- layar penahanan ---------- */
function cdLayar(html){cdTutupLayar();const o=document.createElement('div');o.className='lks';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.innerHTML='<div class=vrobc>'+html+'</div>';document.body.appendChild(o);return o}
function cdTutupLayar(){if(typeof document!='undefined'&&document.querySelector){const e=document.querySelector('.lks');if(e)e.remove()}}
function cdPeringatan(){const t=cdTahanan;if(!t)return;
 cdLayar('<h2>Berkas cadangan TIDAK diganti</h2>'+(t.L?'<p>Isi aplikasi sekarang lebih sedikit daripada isi berkasmu, jadi berkas lama dijaga.</p><p class=lksr>'+esc(cdRincian(t.L))+'</p>':'<p>Berkas itu rusak, terpotong, atau bukan cadangan Vortaro, jadi tidak disentuh. Progres di aplikasi tetap aman.</p>')+
  (t.L?'<button type=button class=pri data-cd=ambil>Ambil kembali dari berkas</button>':'')+'<button type=button data-cd=paksa>Tetap ganti berkas</button><a role=button tabindex=0 data-cd=tutup>Nanti saja</a>')}
async function cdAmbil(){const t=cdTahanan;if(!t)return;try{const d=cdBaca(await(await t.h.getFile()).text());if(!d)throw 0;cdTutupLayar();cdTahanan=null;cdGabung(d);if(await cdCoba(t.h))toast('Data dari berkas sudah kembali ✓');render()}catch(e){toast('Berkas tidak bisa dibaca.')}}
async function cdPaksa(){const t=cdTahanan;if(!t||!confirm('Yakin? Isi lama di berkas akan diganti dan tidak bisa dikembalikan.\n\nLakukan hanya kalau kamu memang sengaja menghapusnya.'))return;cdTutupLayar();if(await cdCoba(t.h,1))toast('Berkas diganti ✓');render()}

/* ---------- pertanyaan saat pertama membuka aplikasi ---------- */
let cdLokSudah=0,cdLanjut=null;
function lkPerlu(){if(cdLokSudah||S.o.cdO)return false;const kosong=!Object.keys(S.srs).length&&!Object.keys(S.lg).length&&!S.lib.length&&!S.sl.length;return kosong||!S.o.lok}
/* 9.31.0: catatan cadangan terakhir menyebut banyak kartu, tetapi aplikasi kosong atau tinggal sebagian */
function cdHilang(){let k=0;try{k=localStorage.getItem('vr_cd_kosong')}catch(e){}if(k)return null;const t=cdCatatan();if(!t)return null;const r=cdRingkas(t);if(r.srs.length<10&&!r.lib.length)return null;
 const L=cdBanding(t,cdIsi());return L.some(x=>x.lama>=10&&x.hilang>=x.lama/2)?{r,L}:null}
function cdHilangLayar(x,lanjut){cdLanjut=lanjut;
 cdLayar('<h2>Sebagian progresmu tidak ada di sini</h2><p>Mungkin data browser terhapus. Jangan mulai dari awal dulu; biasanya bisa diambil kembali.</p><p class=lksr>'+esc(cdRincian(x.L.slice(0,4)))+'</p>'+
  (cdBisaBuka()?'<button type=button class=pri data-cd=lkbuka>Ambil dari berkas cadangan</button>':'<label class="filebtn pri">Ambil dari berkas cadangan<input type=file accept=".json,.txt,application/json,text/plain" data-lk=imp></label>')+
  '<button type=button data-cd=salinan>Lihat salinan di perangkat ini</button><div id=cdls></div><a role=button tabindex=0 data-cd=relakan>Lanjut tanpa mengambilnya</a>')}
function lkBuka(lanjut){cdLanjut=lanjut;const punya='<label class=filebtn>Saya sudah punya berkasnya<input type=file accept=".json,.txt,application/json,text/plain" data-lk=imp></label>';
 let isi;
 if(cdBisaFolder())isi='<p>Pilih satu folder, misalnya folder baru bernama «Vortaro». Berkasnya diperbarui sendiri, ditambah satu salinan minggu lalu.</p><button type=button class=pri data-cd=lkfolder>Pilih folder</button><button type=button data-cd=lkbuka>Saya sudah punya berkasnya</button><a role=button tabindex=0 data-cd=lklewat>Nanti saja</a>';
 else if(cdBisaBuka())isi='<p>Pilih berkas cadanganmu. Berkas itu yang akan terus diperbarui.</p><button type=button class=pri data-cd=lkbuka>Pilih berkas</button><a role=button tabindex=0 data-cd=lklewat>Nanti saja</a>';
 else isi=(cdIOS()?'<p>Simpan di aplikasi <b>File</b>. Vortaro akan mengingatkan. Ketuk Simpan, pilih «Simpan ke File», lalu «Ganti» supaya tetap satu berkas.</p>'+(cdTerpasang()?'':'<p class=lksr>Sebaiknya pasang dulu: tombol Bagikan → Tambah ke Layar Utama, lalu buka dari ikonnya. Data di Safari dan di ikon itu terpisah.</p>'):
   '<p>Browser ini tidak bisa memperbarui berkas sendiri. Vortaro akan mengingatkanmu untuk menyimpan. Supaya otomatis, pakai Chrome atau Edge.</p>')+
  '<button type=button class=pri data-cd=lklewat>Mulai baru</button>'+punya;
 cdLayar('<h2>Di mana pustaka dan progresmu disimpan?</h2>'+isi)}
function lkSelesai(){cdLokSudah=1;S.o.lok=1;save();try{localStorage.setItem('vr_lok','1')}catch(e){}cdTutupLayar();const f=cdLanjut;cdLanjut=null;if(f)f();if(cdTahanan)cdPeringatan()}
if(typeof document!='undefined'&&document.addEventListener){
 document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-cd]');if(!b){if(typeof S!='undefined'&&S.o){if(S.o.cdO)cdJadwal();else if(!cdBisaOto()&&S.o.lok)cdIngatSimpan()}return}
  const a=b.dataset.cd;if(a=='simpan'){cdTutupIngat();cdSimpan()}else if(a=='kirim')cdKirim();else if(a=='pilih')cdPilih();else if(a=='berkas')cdBuka();else if(a=='kini')cdHarian(1);else if(a=='mati')cdMati();else if(a=='balik')cdBalik(b.dataset.v);
  else if(a=='nanti')cdTutupIngat();else if(a=='besok'){S.o.cdS=fcDay(Date.now());save();cdTutupIngat()}else if(a=='lanjut'){const t=cdTunda;cdTunda=null;cdTutupLayar();if(t)cdLakukan(t.cara,t.d)}else if(a=='tutup')cdTutupLayar();else if(a=='ambil')cdAmbil();else if(a=='paksa')cdPaksa();else if(a=='tahan'){cdTahanan?cdPeringatan():cdHarian(1)}
  else if(a=='salinan')cdDaftar(document.getElementById('cdls'));else if(a=='relakan'){if(confirm('Lanjut tanpa mengambil progres lama?\n\nBerkas cadanganmu tidak dihapus dan tetap dijaga.')){try{localStorage.setItem('vr_cd_kosong','1')}catch(x){}lkSelesai()}}else if(a=='hapusya'){cdHapusYa=1;cdTutupLayar();hiAksi('rst');cdHapusYa=0}else if(a=='pulih')cdPulihkan(+b.dataset.v)
  else if(a=='lkfolder'){if(await cdPilih())lkSelesai()}else if(a=='lkbuka'){if(await cdBuka())lkSelesai()}else if(a=='lklewat')lkSelesai()});
 document.addEventListener('change',async e=>{const i=e.target;if(!i||!i.dataset||i.dataset.lk!='imp'||!i.files[0])return;const t=await i.files[0].text(),d=cdBaca(t);if(!d){toast('Berkas itu rusak atau bukan cadangan Vortaro.');return}if(cdUtuh(t)===false&&!confirm('Berkas ini tidak utuh: isinya berubah atau terpotong setelah disimpan Vortaro.\n\nAmbil bagian yang masih terbaca?'))return;cdGabung(d);toast('Data dipulihkan ✓');lkSelesai()});
 /* selama dipakai, berkas diperbarui sendiri (paling sering tiap 3 menit, hanya bila ada perubahan) */
 if(typeof setInterval=='function'&&typeof window!='undefined')setInterval(()=>{if(typeof S!='undefined'&&S.o&&S.o.cdO&&document.visibilityState=='visible')cdJadwal()},60000);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='hidden'&&typeof S!='undefined'&&S.o&&S.o.cdO)cdHarian()})}
/* ---------- pulihkan dari cadangan otomatis di perangkat: daftar yang bisa diketuk ---------- */
const cdTgl=t=>t?new Date(t).toLocaleString('id-ID',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}):'';
let cdL=[];
function cdDaftar(el){VRS.flush().then(()=>VRS.backups()).then(L=>{if(L.some(x=>x.cards))L=L.filter(x=>x.cards);cdL=L;if(!L.length){toast('Belum ada cadangan. Cadangan pertama dibuat otomatis besok.');return}el.innerHTML=L.map((x,i)=>`<button type=button class=cdb data-cd=balik data-v=${i}><b>${esc(x.label)}</b><small>${cdTgl(x.t)} · ${x.cards.toLocaleString('id-ID')} kartu</small></button>`).join('')})}
function cdBalik(i){const x=cdL[+i];if(!x||!confirm('Kembali ke cadangan '+cdTgl(x.t)+' ('+x.cards.toLocaleString('id-ID')+' kartu)?\n\nKeadaan sekarang disimpan dulu, jadi kamu masih bisa membatalkannya.'))return;VRS.restore(S,x.key).then(()=>location.reload()).catch(e=>toast('Gagal memulihkan: '+(e&&e.message||e)))}
/* ---------- 9.31.0: lihat isi berkas dulu, baru pulihkan ---------- */
let cdPilihan=null;
const cdVer=v=>String(v||'').split('.').reduce((n,x)=>n*1000+(+x||0),0);
async function cdPeriksa(files){const A=await Promise.all([...files].map(async f=>{const t=await f.text(),d=cdBaca(t);return{n:f.name,d,utuh:cdUtuh(t)}})),B=A.filter(x=>x.d);
 if(!B.length){toast('Berkas itu rusak atau bukan cadangan Vortaro. Tidak ada yang diubah.');return}
 const sk=cdRingkas(cdIsi()),ada=new Set(sk.srs),an=n=>n.toLocaleString('id-ID');cdPilihan=B.map(x=>x.d);
 cdLayar('<h2>Pulihkan dari berkas</h2>'+A.map(x=>{if(!x.d)return`<div class=warn>${esc(x.n)}: rusak atau bukan cadangan Vortaro, dilewati.</div>`;const r=cdRingkas(x.d),baru=r.srs.filter(k=>!ada.has(k)).length;
   return`<div class=cdo><b>${x.d.at?cdTgl(x.d.at):esc(x.n)}</b><small>${[r.srs.length&&an(r.srs.length)+' kartu dipelajari'+(baru?', '+an(baru)+' belum ada di sini':''),r.lg.length&&an(r.lg.length)+' hari belajar',r.lib.length&&an(r.lib.length)+' teks Pustaka',r.sl.length&&an(r.sl.length)+' kalimat Pustaka',r.xc.length&&an(r.xc.length)+' kosakata buatanmu'].filter(Boolean).join(' · ')||'Tidak ada progres di berkas ini.'}</small>${x.utuh===false?'<div class=warn>Berkas ini tidak utuh. Yang masih terbaca tetap bisa diambil.</div>':''}${cdVer(x.d.app)>cdVer(GM_VER)?'<div class=warn>Dibuat Vortaro versi lebih baru ('+esc(x.d.app)+'). Sebaiknya perbarui aplikasi dulu.</div>':''}</div>`}).join('')+
  `<p class=gsub>Di aplikasi sekarang: ${an(sk.srs.length)} kartu. Isi berkas digabungkan, tidak ada yang dihapus. Keadaan sekarang disimpan dulu, jadi bisa dibatalkan.</p>`+
  (B.some(x=>x.d.o)?'<button type=button class=pri data-cd=pulih data-v=1>Pulihkan progres dan pengaturan</button><button type=button data-cd=pulih data-v=0>Progres saja</button>':'<button type=button class=pri data-cd=pulih data-v=0>Pulihkan</button>')+'<a role=button tabindex=0 data-cd=tutup>Batal</a>')}
async function cdPulihkan(setel){const A=cdPilihan;cdPilihan=null;cdTutupLayar();if(!A)return;const out=[];await VRS.backup(S,'pre');
 try{for(const d of A){gmImpData(d,!!setel).forEach(x=>out.push(x));if(d.legacy2)S.legacy2=Object.assign({},d.legacy2,S.legacy2||{})}}catch(e){toast('Sebagian berkas tidak bisa dibaca.')}
 if(typeof fcHiBetul=='function')fcHiBetul(S);if(typeof a0Saring=='function')a0Saring(setel&&A.some(d=>d.o&&!d.o.a0m));fcCur=null;fcQV++;save();render();if(typeof fcPulihOto=='function')fcPulihOto();if(out.length)toast('Dipulihkan ✓ Untuk membatalkan: Cadangan, lalu Salinan di perangkat ini.')}
/* ---------- hapus semua: tawarkan simpan dulu ---------- */
let cdHapusYa=0;
function cdHapusTanya(){const r=cdRingkas(cdIsi()),an=n=>n.toLocaleString('id-ID');cdLayar(`<h2>Hapus semua progres?</h2><p>${an(r.srs.length)} kartu, ${an(r.lg.length)} hari belajar, dan ${an(r.xp.length)} lencana akan hilang. Pustaka tidak dihapus.</p><button type=button class=pri data-cd=simpan>Simpan cadangan dulu</button><button type=button data-cd=hapusya>Hapus semua progres</button><a role=button tabindex=0 data-cd=tutup>Batal</a>`)}
/* ---------- keadaan cadangan dalam satu kalimat ---------- */
function cdStatus(){const c=S.o.cdO,oto=cdBisaOto(),t=S.o.expAt||0,h=t?fcDay(Date.now())-fcDay(t):null,kapan=h===0?'hari ini':h===1?'kemarin':h+' hari lalu';
 if(oto&&c){if(c.h)return{s:0,t:'Berkas ditahan, perlu dilihat'};if(c.x&&(!c.t||fcDay(c.t)<fcDay(Date.now())))return{s:0,t:'Perlu disambungkan lagi'}}
 if(h===null)return{s:0,t:'Belum pernah disimpan'};return h<=(oto&&c?3:7)?{s:1,t:'Tersimpan '+kapan}:{s:0,t:'Terakhir '+kapan}}
/* ---------- bagian atas kartu Cadangan ---------- */
function cdKartu(){const c=S.o.cdO,f=cdBisaFolder(),b=cdBisaBuka();
 const tombol=(f?'<button class=mini data-cd=pilih>'+(c?'Ganti folder':'Pilih folder')+'</button>':'')+(b?'<button class=mini data-cd=berkas>'+(c?'Pakai berkas lain':'Sudah punya berkas')+'</button>':'');
 const z=cdStatus();return`<div class="cdz${z.s?' ok':''}" role=status><b>${z.s?'Progresmu aman':'Progresmu belum aman'}</b><small>${z.t}.${z.s?'':c&&cdBisaOto()?'':' Sekarang hanya ada di perangkat ini.'}</small></div>`+
 (cdBisaOto()?c?`<div class=cdo><b>Disimpan di ${esc(c.n)}</b><small>Diperbarui sendiri selama dipakai${c.t?' · terakhir '+cdTgl(c.t):''}${c.f?c.m?' · salinan minggu lalu '+cdTgl(c.m):' · salinan mingguan menyusul':'. Pilih folder supaya ada salinan minggu lalu juga'}</small>${c.h?'<div class=warn>Berkas ditahan karena isinya lebih banyak daripada isi aplikasi. <button class=mini data-cd=tahan>Lihat</button></div>':''}<div class=btns><button class=mini data-cd=kini>Perbarui sekarang</button>${tombol}<button class=mini data-cd=mati>Matikan</button></div></div>`:`<div class=cdo><b>Tempat penyimpanan belum dipilih</b><small>Pilih folder, misalnya yang tersambung ke Google Drive. Pustaka dan progres diperbarui di sana sendiri.</small><div class=btns>${tombol}</div></div>`:'')+
 (cdBisaOto()?'':`<div class=cdo><b>${cdIOS()?'Disimpan lewat aplikasi File':'Disimpan sebagai berkas unduhan'}</b><small>${cdIOS()?'Ketuk Simpan, pilih «Simpan ke File», lalu «Ganti».':'Browser ini tidak bisa memperbarui berkas sendiri. Chrome atau Edge bisa.'}</small></div>`)+
 `<div class=btns style="margin-top:10px">${c&&cdBisaOto()?'':`<button class=pri data-cd=simpan>${cdIOS()?'Simpan ke File':'Simpan cadangan'}</button>`}${cdBisaKirim()&&!cdIOS()?'<button data-cd=kirim>Kirim ke Drive, WhatsApp, …</button>':''}</div>`+
 `<p style="margin:10px 0"><label class=filebtn>Pulihkan dari berkas<input type=file accept=".json,.txt,application/json,text/plain" multiple data-i=imp></label></p>`}
