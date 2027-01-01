/* Vortaro — PORSI DAN GILIRAN BAHASA (9.31.0): satu tempat untuk mengatur bahasa mana yang lebih sering muncul dan kapan berganti.
   Isi yang sama tampil di Pengaturan dan di lembar yang dibuka dari Kartu, Beranda, Bantuan, dan pencarian.
   Logika antrean ada di app.js (fcPick, fcLgN) dan pemula.js (udPorsi). Di sini hanya tampilan. */
const bpBisa=()=>{try{return fcLgSemua().length>1}catch(e){return false}};
const BPM=[['campur','Campur','Bahasa berselang-seling. Porsi menentukan jumlah kartu barunya.'],['giliran','Bergiliran','Beberapa kartu satu bahasa, lalu pindah ke bahasa berikutnya. Porsi menentukan panjang gilirannya.'],['tuntas','Satu per satu','Kartu satu bahasa dihabiskan dulu, baru bahasa berikutnya. Porsi menentukan jumlah kartu barunya.']];
const bpCara=()=>BPM.find(x=>x[0]==S.o.lgm)||BPM[0];
function bpIsi(){const q=fcQ(),ls=fcLgSemua();if(ls.length<2)return'<p class=gsub>Muncul bila kamu belajar dua bahasa atau lebih.</p>';
 const m=bpCara(),urut=m[0]!='campur',gil=m[0]=='giliran',{P}=fcPerLg(q),n=fcLgN(),sm=ls.reduce((a,l)=>a+udPorsi(l),0),g=S.sd.g,
  seg=(nm,op)=>`<div class=seg2 role=group aria-label="${nm}">${op.map(([a,v,t,on,k])=>`<button data-a=${a} data-v=${v}${k?' data-k='+k:''} class="${on?'on':''}" aria-pressed=${!!on}>${t}</button>`).join('')}</div>`;
 return`<small class=lbl>Cara berganti bahasa</small>${seg('Cara berganti bahasa',BPM.map(x=>['fclgm',x[0],x[1],m==x]))}<p class=gsub>${m[2]}</p>`+
 (gil?`<small class=lbl>Rata-rata kartu per giliran</small>${seg('Kartu per giliran',[...new Set([5,10,20,30,n])].sort((a,b)=>a-b).map(v=>['fclgn',v,v,n==v]))}`:'')+
 `<small class=lbl>${urut?'Urutan dan porsi':'Porsi'}</small><ol class=bpl>${ls.map((l,i)=>{const p=P[l],b=Math.min(p.Nw.length,p.nL),u=Math.min(p.R.length,p.rL)+p.L.length+p.ah.length,c=(D.L.find(x=>x[0]==l)||[])[2],nm=esc(LN[l]||l),ro=fcRoOn(l),
   k=gil?fcLgN(l,ls)+' kartu per giliran':ro?'hanya review':Math.round(udPorsi(l)/sm*100)+'% kartu baru',
   pj=(a,t,d,mati)=>`<button data-a=${a} data-v=${l} aria-label="${t} ${nm}"${mati?' disabled':''}><svg viewBox="0 0 24 24" aria-hidden=true><path d="${d}"/></svg></button>`;
  return`<li style="--lc:${c}"${gil&&g&&g.l==l?' class=kini':''}><div class=bph><span><b>${nm}</b><small>${k} · sisa hari ini: ${b} baru, ${u} ulas</small></span>${urut?`<span class=bpa>${pj('fclgu','Naikkan','M6 15l6-6 6 6',!i)}${pj('fclgd','Turunkan','M6 9l6 6 6-6',i==ls.length-1)}</span>`:''}</div>${seg('Porsi '+nm,[[1,'Sedikit'],[2,'Biasa'],[4,'Banyak']].map(([v,t])=>['fcpb',v,t,udPorsi(l)==v,l]))}</li>`}).join('')}</ol>`}
/* kartu di Pengaturan, dan tautan dari Pengaturan flashcard (tempat lamanya) */
const bpKartu=()=>bpBisa()?`<div class="card bpk"><b>Porsi dan giliran bahasa</b>${bpIsi()}</div>`:'';
const bpRingkas=()=>bpCara()[1]+(S.o.lgm=='giliran'?', rata-rata '+fcLgN()+' kartu':'');
const bpTaut=()=>bpBisa()?`<button type=button class=bpt data-bp=buka><span><b>Porsi dan giliran bahasa</b><small>${bpRingkas()}</small></span><svg viewBox="0 0 24 24" aria-hidden=true><path d="M9 5l7 7-7 7"/></svg></button>`:'';
const bpBuka=()=>nyBuka(`<div class=nyh><h2 id=nyj>Porsi dan giliran</h2><button type=button data-ny=tutup aria-label="Tutup"><svg viewBox="0 0 24 24" aria-hidden=true><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div id=bpl>${bpIsi()}</div>`);
/* penanda giliran di bilah belajar */
function bpBilah(l){const m=S.o.lgm;if(!l||m!='giliran'&&m!='tuntas'||!bpBisa())return'';const g=S.sd.g,n=fcLgN(l),c=g&&g.l==l&&g.c<n?g.c:0,ls=fcLgSemua();
 return`<button class=bpb data-bp=buka aria-label="Atur porsi dan giliran bahasa">${esc(LN[l]||l)} <b>${m=='giliran'?c+1+'/'+n:'ke-'+(ls.indexOf(l)+1)+' dari '+ls.length}</b></button>`}
if(typeof document!='undefined'&&document.addEventListener)document.addEventListener('click',e=>{const t=e.target.closest?e.target:null;if(!t)return;if(t.closest('[data-bp]')){e.preventDefault();bpBuka();return}
 /* tombol di lembar diproses app.js dulu, lalu isinya digambar ulang di tempat */
 const b=t.closest('#bpl [data-a]');if(!b)return;const{a,v,k}=b.dataset;setTimeout(()=>{const d=document.getElementById('bpl');if(!d)return;const p=d.parentElement,y=p.scrollTop;d.innerHTML=bpIsi();p.scrollTop=y;const f=d.querySelector(`[data-a=${a}][data-v="${v}"]${k?`[data-k=${k}]`:''}`);if(f&&!f.disabled)f.focus({preventScroll:true})},0)});
