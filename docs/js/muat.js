/* Vortaro — ANIMASI TUNGGU (9.32.0): flashcard berisi huruf 14 bahasa yang dibalik satu per satu selagi Kelas AI menghitung.
   Hanya transform/opacity, jadi tetap bergerak walau JavaScript sedang sibuk. Dipasang lewat penangkap ketukan: tombolnya ditahan dua bingkai supaya animasi sempat tampil, lalu dijalankan seperti biasa. */
const MUH=[['zh','中'],['ja','あ'],['de','ß'],['nl','ij'],['en','A'],['eo','ĉ'],['fr','ç'],['es','ñ'],['ko','한'],['ru','Я'],['tr','ğ'],['tl','ng'],['pt','ã'],['ar','ع']];
function muHtml(teks){let a=[];try{a=aktifLg()}catch(e){}const H=MUH.filter(x=>a.includes(x[0])).concat(MUH.filter(x=>!a.includes(x[0]))),w=l=>{try{return(D.L.find(x=>x[0]==l)||[])[2]||'#2b5ca8'}catch(e){return'#2b5ca8'}};
 return`<div class=muk aria-hidden=true>${H.map(([l,h],i)=>`<i style="--j:${i};--w:${w(l)}"><b lang=${l}>${h}</b><u></u></i>`).join('')}</div><p>${teks}</p>`}
let muEl=null;
function muTampil(teks){muTutup();muEl=document.createElement('div');muEl.className='mu';muEl.setAttribute('role','status');muEl.innerHTML=muHtml(teks);document.body.appendChild(muEl)}
function muTutup(){if(muEl){muEl.remove();muEl=null}}
/* kerjakan f setelah animasi benar-benar tergambar */
function muJalan(teks,f){muTampil(teks);requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>{try{f()}finally{muTutup()}},30)))}
if(typeof document!='undefined'&&document.addEventListener){let lewat=null,lama=999;
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-a=libai],[data-ai]');if(!b||b===lewat)return;
  if(muEl){e.stopImmediatePropagation();e.preventDefault();return}
  const a=b.dataset.ai,buka=b.dataset.a=='libai'||a=='open'||a=='leech',hitung=['reroll','opt','lv','lvall','lvclr','next'].includes(a)&&aiCtx&&aiCtx.cov&&lama>250;if(!buka&&!hitung)return;
  e.stopImmediatePropagation();e.preventDefault();
  muJalan(buka?'Menyiapkan Kelas AI…':'Menghitung ulang…',()=>{const t=performance.now();lewat=b;try{b.click()}finally{lewat=null;if(hitung)lama=performance.now()-t}})},true)}
