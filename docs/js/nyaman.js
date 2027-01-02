/* Vortaro — KENYAMANAN (9.1.0): ukuran, kontras, huruf, warna, gerak, tombol, dan suara, untuk pengguna dengan kebutuhan berbeda.
   Dimuat paling awal (sebelum data) supaya layar pertama pun sudah sesuai. Pilihan disimpan di localStorage 'vr_ny' dan S.o.ny (ikut cadangan).
   Hanya memasang atribut data-ny-* di <html>; gayanya di css/nyaman.css. Tidak menyentuh progres. */
const NYD={uk:0,kon:0,hrf:0,wrn:0,ger:0,tbl:0,snyi:0,bc:0};
let NY=(()=>{let x={};try{x=JSON.parse(localStorage.getItem('vr_ny')||'{}')}catch(e){}return Object.assign({},NYD,x&&typeof x=='object'?x:{})})();
const nyMq=q=>{try{return matchMedia(q).matches}catch(e){return false}};
function nyPasang(){const h=document.documentElement,set=(k,v)=>v?h.setAttribute('data-ny-'+k,v):h.removeAttribute('data-ny-'+k);set('uk',NY.uk);set('kon',NY.kon||nyMq('(prefers-contrast:more)')?1:0);set('hrf',NY.hrf);set('wrn',NY.wrn);set('ger',NY.ger);set('tbl',NY.tbl)}
function nyTulis(){try{localStorage.setItem('vr_ny',JSON.stringify(NY))}catch(e){}try{if(typeof S!='undefined'&&S.o){S.o.ny=Object.assign({},NY);save()}}catch(e){}nyPasang()}
/* setelah aplikasi siap: cadangan yang diimpor membawa pilihannya sendiri */
function nySelaras(){try{let ada=null;try{ada=localStorage.getItem('vr_ny')}catch(e){}if(S.o.ny&&!ada){NY=Object.assign({},NYD,S.o.ny);nyPasang()}else if(ada&&JSON.stringify(S.o.ny)!=JSON.stringify(NY))S.o.ny=Object.assign({},NY)}catch(e){}}
const nyDiam=()=>!!NY.snyi;
const NYI=[['Penglihatan',[['kon','Kontras kuat','Tulisan dan garis tepi lebih tegas'],['wrn','Tidak bergantung warna','Warna aman untuk buta warna, garis level berpola']]],
 ['Membaca',[['hrf','Huruf mudah dibedakan','Huruf dan jarak lebih lega, membantu disleksia'],['bc','Bacakan kartu','Soal dan jawaban dibacakan otomatis']]],
 ['Tangan dan gerak',[['tbl','Tombol lebih besar','Lebih mudah diketuk'],['ger','Tanpa animasi','Untuk yang mudah pusing atau HP lambat']]],
 ['Suara',[['snyi','Tanpa suara','Soal dengar diganti tulisan; tombol suara disembunyikan']]]];
let nyEl=null,nyFk=null;
function nyIsi(){const u=['Normal','Besar','Lebih besar','Terbesar'];return`<div class=nyh><h2 id=nyj>Kenyamanan</h2><button type=button data-ny=tutup aria-label="Tutup kenyamanan"><svg viewBox="0 0 24 24" aria-hidden=true><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
<p class=nyc>Langsung berlaku. Bisa diubah kapan saja di Saya, Pengaturan.</p>
<fieldset><legend>Ukuran tampilan</legend><div class=nyu>${u.map((t,i)=>`<button type=button data-ny=uk data-v=${i} aria-pressed=${NY.uk==i}><b aria-hidden=true style="font-size:${[16,20,24,28][i]}px">A</b><span>${t}</span></button>`).join('')}</div></fieldset>
${NYI.map(([j,a])=>`<fieldset><legend>${j}</legend>${a.map(([k,t,s])=>`<button type=button class=nys role=switch aria-checked=${!!NY[k]} data-ny=ganti data-v=${k}><span><b>${t}</b><small>${s}</small></span><i aria-hidden=true></i></button>`).join('')}</fieldset>`).join('')}
<div class=nyk><button type=button data-ny=semula>Kembalikan semula</button><button type=button class=pri data-ny=tutup>Selesai</button></div>`}
function nyBuka(isi){if(nyEl)nyTutup();nyFk=document.activeElement;nyEl=document.createElement('div');nyEl.className='nym';nyEl.innerHTML='<div class=nyp role=dialog aria-modal=true aria-labelledby=nyj tabindex=-1></div>';nyEl.firstChild.innerHTML=isi||nyIsi();document.body.appendChild(nyEl);nyEl.firstChild.focus()}
function nyTutup(){if(!nyEl)return false;nyEl.remove();nyEl=null;try{if(typeof render=='function'&&typeof S!='undefined'&&!document.querySelector('#v .skl'))render()}catch(e){}try{if(nyFk&&!nyFk.isConnected&&nyFk.dataset&&nyFk.dataset.a=='sxmd')nyFk=document.querySelector('[data-a=sxmd][data-v="'+nyFk.dataset.v+'"]');if(nyFk&&nyFk.isConnected)nyFk.focus({preventScroll:true})}catch(e){}return true}
const nyKartu=()=>`<div class="card nyt"><b>Kenyamanan</b><p class=gsub>Ukuran huruf, kontras, warna, suara, dan tombol yang lebih mudah diketuk.</p><button type=button class=pri data-ny=buka>Sesuaikan</button></div>`;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ny]');if(!b){if(nyEl&&e.target===nyEl)nyTutup();return}e.preventDefault();e.stopPropagation();const a=b.dataset.ny,v=b.dataset.v;
 if(a=='buka')return nyBuka();if(a=='tutup')return nyTutup();
 if(a=='uk')NY.uk=+v;else if(a=='ganti')NY[v]=NY[v]?0:1;else if(a=='semula')NY=Object.assign({},NYD);nyTulis();
 if(nyEl){const p=nyEl.firstChild,y=p.scrollTop;p.innerHTML=nyIsi();p.scrollTop=y;const f=p.querySelector(`[data-ny=${a}]${v!=null?`[data-v="${v}"]`:''}`);if(f)f.focus({preventScroll:true})}},true);
/* fokus berputar di dalam lembar; Esc menutup */
document.addEventListener('keydown',e=>{if(!nyEl)return;if(e.key=='Escape'){e.stopPropagation();e.preventDefault();nyTutup();return}if(e.key!='Tab')return;const f=[...nyEl.querySelectorAll('button,summary')].filter(x=>x.offsetParent),i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i==f.length-1){e.preventDefault();f[0].focus()}},true);
nyPasang();try{matchMedia('(prefers-contrast:more)').addEventListener('change',nyPasang)}catch(e){}

/* ---------- pembaca layar dan keyboard ---------- */
/* dipanggil render() setelah layar digambar: beri nama yang bisa dibacakan pada hal yang hanya terlihat mata */
function nyRapi(v){v.querySelectorAll('.gzb').forEach(e=>{e.setAttribute('role','img');e.setAttribute('aria-label','bagian kosong');const n=e.nextSibling;if(n&&n.nodeType==3&&/^[。、，．？！.,?!;:]/.test(n.data))n.data='\u2060'+n.data});
 const R=document.body.classList.contains('romh');v.querySelectorAll((R?'.rom:not(.rv),':'')+'.cz:not(.rv),.rvl:not(.rv)').forEach(e=>{if(e.closest('button')||e.hasAttribute('tabindex'))return;e.tabIndex=0;e.setAttribute('role','button');e.setAttribute('aria-label','Tersembunyi, tekan untuk melihat')});
 v.querySelectorAll('.spk[data-v]').forEach(b=>{const p=b.parentElement;if(p&&!p.lang&&p.matches('.w,.gzans,.g1,.eo,h2'))p.lang=b.dataset.v})}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('.rom[role=button],.cz[role=button],.rvl[role=button]');if(t)setTimeout(()=>{if(t.classList.contains('rv')){t.removeAttribute('aria-label');t.removeAttribute('role')}},0)});
document.addEventListener('keydown',e=>{const t=e.target;if((e.key=='Enter'||e.key==' ')&&t.matches&&t.matches('.rom[role=button],.cz[role=button],.rvl[role=button]')){e.preventDefault();e.stopPropagation();t.click()}},true);
/* fokus tidak hilang saat layar digambar ulang: kembali ke tombol yang sama, atau ke kartu */
function nyIngat(v){const a=document.activeElement;if(!a||a==document.body||/INPUT|TEXTAREA|SELECT/.test(a.tagName)||!v.contains(a))return null;const d=a.dataset;return{q:['a','v','k','ses','hi','dl'].filter(k=>d[k]!=null).map(k=>`[data-${k}="${CSS.escape(d[k])}"]`).join('')}}
function nyFokus(v,m){if(!m||v.contains(document.activeElement))return;let e=null;if(m.q&&!/fcshow|fcans|fcskip/.test(m.q))try{e=v.querySelector(m.q)}catch(x){}if(!e||e.disabled){e=v.querySelector('.fcard')||v.querySelector('h1');if(e)e.tabIndex=-1}if(e)try{e.focus({preventScroll:true})}catch(x){}}

/* ---------- layar diam saat mengatur ----------
   Layar digambar ulang setiap kali pilihan disentuh; isi di atasnya (kartu, jumlah, lipatan) bisa berubah tinggi sehingga pilihan itu lompat.
   Pilihan yang disentuh dijaga tetap di tempatnya; bila kodenya memang sengaja pindah (scrollTo lain), penjagaan dibatalkan. */
let jgE=null;
const JGQ='.sxfh,.lvm,.lvd,.chip,select,input,.deckbar button,.fcapa,.seg button,.sg button,[data-vp],[data-vpc],[data-a=ui],#v details button,#v details label',jgK=e=>e.tagName+['a','v','k','i','vp','vpc','vpi','hi','ses','hr'].map(k=>e.dataset[k]==null?'':k+'='+e.dataset[k]).join('|')+(e.id||'');
function jgCari(J){if(J.e.isConnected)return J.e;const a=[...document.querySelectorAll('#v '+J.e.tagName)].filter(e=>jgK(e)==J.k&&e.getClientRects().length);return a.length==J.c?a[J.i]:null}
function jgIngat(ev){const v=document.getElementById('v'),t=ev.target&&ev.target.closest&&ev.target.closest('button,input,select,label,[data-a]');jgBatal();if(!t||!v||!v.contains(t))return;
 const e=t.tagName=='LABEL'&&t.querySelector('input,select')||t,k=jgK(e),J=jgE={e,k,i:0,at:e.matches(JGQ)&&!e.closest('.fcard')&&e.getClientRects().length?e.getBoundingClientRect().top:null,y:scrollY,tab,n:0};
 if(J.at!=null){const a=[...v.querySelectorAll(e.tagName)].filter(x=>jgK(x)==k&&x.getClientRects().length);J.c=a.length;J.i=a.indexOf(e)}}
function jgKe(y){const de=document.documentElement,p=de.style.scrollBehavior;de.style.scrollBehavior='auto';window.scrollTo(0,y);de.style.scrollBehavior=p}
/* penyesuaian gulir bawaan browser dimatikan sebentar selama posisi dijaga sendiri */
function jgBatal(){if(jgE&&jgE.p)document.documentElement.style.overflowAnchor='';jgE=null}
function jgLurus(J){if(jgE!==J||J.tab!==tab)return;
 if(J.at!=null){const e=jgCari(J);if(e&&e.getClientRects().length){const d=e.getBoundingClientRect().top-J.at;if(Math.abs(d)>1)jgKe(scrollY+d);return}}
 if(!J.n&&scrollY<J.y)jgKe(J.y)}
/* dipanggil di akhir render(): sekali setelah lipatan terpasang, lalu dua kali lagi untuk isi yang datang belakangan */
function jgPasang(){const J=jgE;if(!J||J.tab!==tab||J.p)return;J.p=1;if(J.at!=null)document.documentElement.style.overflowAnchor='none';const s=scrollY;queueMicrotask(()=>{if(jgE!==J)return;if(Math.abs(scrollY-s)>2&&Math.abs(scrollY-J.y)>2||(!scrollY&&J.y>0&&s>0)){jgBatal();return}
  jgLurus(J);J.n=1;requestAnimationFrame(()=>jgLurus(J));setTimeout(()=>jgLurus(J),140);setTimeout(()=>{jgLurus(J);if(jgE===J)jgBatal()},380)})}
document.addEventListener('click',jgIngat,true);document.addEventListener('change',jgIngat,true);
for(const n of['touchstart','wheel','pointerdown','keydown'])document.addEventListener(n,jgBatal,{passive:true,capture:true});

/* ---------- bacakan kartu (Indonesia + bahasa asing bergantian) ---------- */
function nyBaca(){try{if(!('speechSynthesis'in window)||nyDiam())return;const c=document.querySelector('.fcard .fcf');if(!c||!fcCur)return;const L=GK[fcCur]?GK[fcCur][1]:lang(fcCur),Q=[],ad=(e,l)=>{if(!e)return;const x=e.cloneNode(true);x.querySelectorAll('[data-h]').forEach(y=>y.textContent=y.dataset.h);x.querySelectorAll('button,rt,.rom,.gl,small').forEach(y=>y.remove());x.querySelectorAll('.gzb').forEach(y=>y.replaceWith(' … '));const t=x.textContent.replace(/[🎯📘]/g,'').trim();if(t)Q.push([t,l])};
 const s=c.querySelector('.gzps')||c;ad(c.querySelector('.mean'),'id');if(!fcRevd)ad(c.querySelector('.gzq'),'id');const f=s.querySelector('.kkf.gzc');ad(f||c.querySelector('.fcp .w'),L);ad(s.querySelector('.gzm'),'id');if(fcRevd&&!f)ad(c.querySelector('.lg .w'),L);
 speechSynthesis.cancel();for(const[t,l]of Q){const u=new SpeechSynthesisUtterance(l=='id'?t:ttsClean(t,l));if(l=='id'){u.lang='id-ID';const z=speechSynthesis.getVoices().find(x=>/^id/i.test(x.lang));if(z)u.voice=z}else{const r=ttsVoice(l);u.lang=r.v?r.v.lang:r.lc;if(r.v)u.voice=r.v}u.rate=ttsRate();speechSynthesis.speak(u)}}catch(e){}}
let nyBk='';function nyOtomatis(){if(!NY.bc||tab!='fc'||!fcCur)return;const k=fcCur+'|'+fcRevd;if(k==nyBk)return;nyBk=k;setTimeout(nyBaca,250)}

/* ---------- 9.53.0: konfirmasi milik aplikasi ----------
   Kode lama tetap menulis if(confirm('…')). Saat dipanggil di tengah ketukan, lembar sendiri dibuka dan confirm menjawab «tidak» dulu;
   setelah disetujui, tombol yang sama ditekan ulang dan confirm menjawab «ya» satu kali. Di luar ketukan (mis. sesudah membaca berkas) tetap memakai bawaan browser. */
let ykOk=null,ykT=null;
function ykPecah(m){m=String(m).trim();const i=m.search(/\?(\s|$)/),j=i<0?m.length:i+1,t=m.slice(0,j),d=m.slice(j).trim().replace(/^\(([\s\S]*)\)$/,'$1').replace(/([^.!?»"])$/,'$1.');
 const k=/Tetap simpan/.test(m)?'Tetap simpan':(/^(Hapus|Lepas|Kembalikan|Pulihkan|Lanjut)/.exec(t)||[])[1]||'Ya, lanjutkan';return{t,d,k,bahaya:/^(Hapus|Yakin)/.test(t)}}
const ykHtml=m=>{const x=ykPecah(m);return`<div class=yk><h2 id=nyj>${esc(x.t)}</h2>${x.d?`<p>${esc(x.d).replace(/\n+/g,'<br>')}</p>`:''}<div class=ykb><button type=button data-yk=ya class="${x.bahaya?'ykh':'pri'}">${x.k}</button><button type=button data-yk=batal>Batal</button></div></div>`};
if(typeof window!='undefined'&&typeof window.confirm=='function'&&typeof document!='undefined'){const asli=window.confirm.bind(window);
 window.confirm=m=>{if(ykOk===m){ykOk=null;return true}const e=window.event;if(!e||e.type!='click'||!e.target||!e.target.closest||!document.body||typeof esc!='function')return asli(m);
  const b=e.target.closest('button,a,[data-a],[role=button]')||e.target;ykT={m,b,f:document.activeElement};setTimeout(()=>{if(!ykT||ykT.m!==m)return;nyBuka(ykHtml(m));const t=document.querySelector('[data-yk=batal]');if(t)t.focus({preventScroll:true})},0);return false};
 document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-yk]');if(!t)return;e.stopPropagation();const x=ykT;ykT=null;nyTutup();if(t.dataset.yk!='ya'||!x)return;
  let b=x.b;if(!b.isConnected){const s=b.tagName.toLowerCase()+[...b.attributes].filter(a=>a.name.startsWith('data-')).map(a=>`[${a.name}="${CSS.escape(a.value)}"]`).join('');b=document.querySelector(s);if(!b){b=x.b.cloneNode(true);b.style.display='none';document.body.appendChild(b);setTimeout(()=>b.remove(),0)}}
  ykOk=x.m;try{b.click()}finally{ykOk=null}},true)}
