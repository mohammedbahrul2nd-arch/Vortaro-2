/* Vortaro 9.5.0 — LEVEL (EXP) dan LENCANA.
   S.xp = {v, lv: level tertinggi yang sudah dirayakan, g0:[soal game lama, yang benar], d:{hari:[jawaban kartu, lupa, soal game, soal benar]},
           b:{'YYYY-MM-DD':[detik baca+dengar, kalimat]}, a:{'lencana:ambang': hari didapat (0 = dari progres sebelum fitur ini)}, br:{lencana baru yang belum dilihat}}
   EXP selalu DIHITUNG dari catatan itu, tidak ditambah-tambah, jadi tidak bisa dobel. Catatan ini tidak dipangkas seperti S.lg (400 hari), jadi level tidak turun.
   Jadwal hafalan tidak pernah disentuh dari sini. */
const LV=(()=>{
const TD=()=>fcDay(Date.now()),F=n=>Math.round(n).toLocaleString('id-ID'),X={ok:10,lupa:4,gok:6,gx:2,mnt:5,kal:3,hari:30};
/* ---------- level: tanpa batas, tiap level butuh lebih banyak dari level sebelumnya ---------- */
const butuh=n=>Math.round(10*Math.pow(n,1.35))*10;/* EXP dari level n ke n+1: 100, 250, 440, 650 … */
function dari(xp){let n=1,s=0;while(xp>=s+butuh(n))s+=butuh(n++);return{lv:n,isi:xp-s,ke:butuh(n)}}
const GL=[[1,'Pemula','#5b7083'],[3,'Penjelajah kata','#2f7d6b'],[6,'Pengumpul kata','#1f8a4c'],[10,'Pelajar tekun','#2c5fa8'],[15,'Perangkai kalimat','#4a55c4'],[20,'Penutur','#7446c0'],[30,'Ahli kata','#a83d94'],[40,'Mahir','#c13f5c'],[50,'Cendekia','#c25a1e'],[75,'Poliglot','#a87708'],[100,'Legenda','#8a6a00']];
function gelar(l){let i=GL.length-1;while(GL[i][0]>l)i--;const b=l>=150?Math.floor((l-100)/50)+1:0,nx=GL[i+1];return{n:GL[i][1]+(b>1?' '+b:''),c:GL[i][2],i,nx:nx?[nx[0],nx[1]]:[100+Math.max(1,b||1)*50,'Legenda '+(Math.max(1,b||1)+1)]}}
/* ---------- lencana: [id, ikon, nama, keterangan({n}), kelompok, ambang, terus berlipat?] ---------- */
const G=[['tekun','Ketekunan'],['ingat','Hafalan'],['bahasa','Kosakata dan grammar'],['lain','Games dan bacaan'],['tantang','Tantangan'],['lintas','Lintas bahasa'],['hari','Hari dan momen istimewa']];
const DF=[
 ['rentet','api','Api semangat','Belajar {n} hari berturut-turut','tekun',[3,7,14,30,60,100,200,365],1],
 ['hari','kal','Hari belajar','Belajar di {n} hari berbeda','tekun',[7,14,30,60,100,200,365],1],
 ['pekan','pekan','Minggu rajin','{n} minggu dengan 5 hari belajar','tekun',[1,4,8,12,26,52],1],
 ['kembali','balik','Bangkit lagi','Kembali belajar {n}× setelah jeda seminggu','tantang',[1,3,5]],
 ['ulasan','ulang','Rajin mengulang','{n} jawaban kartu','ingat',[100,500,1000,2500,5000,10000,25000,50000],1],
 ['matang','pohon','Ingatan kuat','{n} kartu matang','ingat',[10,50,100,250,500,1000,2500,5000],1],
 ['jitu','jitu','Jitu','{n} hari dengan 90% benar (minimal 20 kartu)','ingat',[1,5,10,30,60,100],1],
 ['rekor','kilat','Hari tersibuk','{n} jawaban dalam sehari','tantang',[50,100,200,300,500]],
 ['kosa','buku','Kolektor kata','{n} kosakata dipelajari','bahasa',[25,50,100,250,500,1000,2500,5000,10000],1],
 ['gram','susun','Arsitek kalimat','{n} pola grammar dipelajari','bahasa',[10,25,50,100,250,500,1000]],
 ['poli','bumi','Poliglot','{n} bahasa dengan 50 kosakata','bahasa',[1,2,3,5,7,10,14]],
 ['soal','game','Jago games','{n} soal game dijawab benar','lain',[10,50,100,250,500,1000,2500],1],
 ['duo','duo','Serba bisa','{n} hari mengerjakan kartu dan game','tantang',[1,7,30,100],1],
 ['menit','baca','Pembaca Pustaka','{n} menit membaca dan mendengar','lain',[10,60,300,600,1500,3000],1],
 ['kal','pena','Pelatih kalimat','{n} kalimat latihan selesai','lain',[10,50,100,500,1000],1]].concat(typeof LCD=='undefined'?[]:LCD.DF),DM={};for(const d of DF)DM[d[0]]=d;
const V1=new Set(['rentet','hari','pekan','kembali','ulasan','matang','jitu','rekor','kosa','gram','poli','soal','duo','menit','kal']);/* lencana 9.5.0 */
const amb=(d,i)=>i<d[5].length?d[5][i]:d[6]?d[5][d[5].length-1]*Math.pow(2,i-d[5].length+1):null;
const BX=[50,100,200,300,500,750,1000,1500,2000],bonus=(i,d)=>d&&d[5].length==1?150:i<BX.length?BX[i]:2000+(i-8)*500;
/* warna tingkat: perunggu, perak, emas, zamrud, safir, ametis, rubi; lalu berulang */
const TW=['#a5632f','#71808f','#b98a08','#17875a','#2b66c4','#7a4cc9','#c2385a'],TN=['Perunggu','Perak','Emas','Zamrud','Safir','Ametis','Rubi'],satu=d=>d&&d[5].length==1,tw=(i,d)=>TW[satu(d)?2:i%7],tn=(i,d)=>satu(d)?'Didapat':TN[i%7]+(i>6?' '+(Math.floor(i/7)+1):'');
const P={api:'M12 3c.5 3.500 5 5.500 5 10.500a5 5 0 0 1-10 0c0-2 1-3.200 2-4 .2 1.500.8 2.300 1.800 2.600C10.500 9 10.500 6 12 3z',kal:'M4.500 6h15v13.500h-15zM4.500 10.500h15M8.500 3.500v4M15.500 3.500v4M9 15l2 2 4-4',pekan:'M4 12h2.500M8.500 12H11M13 12h2.500M17.500 12H20M12 4l1.500 3h-3zM6 17h12',balik:'M5 9h9a5 5 0 0 1 0 10H9M5 9l4-4M5 9l4 4',ulang:'M19 8a8 8 0 1 0 1 5M19.500 4v4.500H15',pohon:'M12 21v-8M12 13c-4 0-6-2-6-6 4 0 6 2 6 6zM12 11c0-4 2-6 6-6 0 4-2 6-6 6M8 21h8',jitu:'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 11.500v1',kilat:'M13 3L6 13.500h5L10 21l8-11h-5.500z',buku:'M12 6.500C10 5 7 4.500 3.500 5v13c3.500-.5 6.500 0 8.500 1.500 2-1.500 5-2 8.500-1.500V5C17 4.500 14 5 12 6.500zM12 6.500v13',susun:'M4 6h7v5H4zM13 6h7v5h-7zM8.500 14h7v5h-7z',bumi:'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM4 12h16M12 4c-5 5-5 11 0 16 5-5 5-11 0-16z',game:'M7 7.500h10a5 5 0 0 1 0 10H7a5 5 0 0 1 0-10zM8.500 10.500v4M6.500 12.500h4M15 13.500h.01M17.500 11.500h.01',duo:'M4 9h10v10H4zM9 9V5h11v10h-6',baca:'M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v6H4zM17 14h3v6h-3z',pena:'M5 19l1-4L16.500 4.500l3 3L9 18zM14 7l3 3',kunci:'M7 11h10v8H7zM9 11V8a3 3 0 0 1 6 0v3',piala:'M8 4h8v6a4 4 0 0 1-8 0zM8 5.500H4.500c0 3 1.200 4.500 3.700 4.800M16 5.500h3.500c0 3-1.200 4.500-3.700 4.800M12 14v3.500M8.500 20h7'};
const ik1=k=>`<svg viewBox="0 0 24 24" aria-hidden=true><path d="${P[k]}"/></svg>`;
const lgM=l=>`<span class=lve style="--ec:${gelar(l).c}" aria-hidden=true><svg viewBox="0 0 48 52"><path class=lvb d="M24 2l19 9v17c0 11-8 18-19 22C13 46 5 39 5 28V11z"/><path class=lvh d="M24 2l19 9v17c0 11-8 18-19 22z"/></svg><b${l>999?' class=k4':l>99?' class=k3':''}>${l}</b></span>`;
const med=(d,n,cls)=>`<span class="lvk${n?'':' kn'}${cls||''}" style="--mc:${n?tw(n-1,d):'var(--m)'}" aria-hidden=true>${d[1][0]=='='?`<b class=l${Math.min(3,[...d[1]].length-1)}>${d[1].slice(1)}</b>`:ik1(d[1])}</span>`;
/* ---------- catatan ---------- */
let awal=0,naik=0;
function catat(){const td=TD();let x=S.xp;if(!x||typeof x!='object'||!x.d){let n=0,k=0;for(const q in(S.gg||{})){const c=S.gg[q];if(c){n+=c.gn|0;k+=c.go|0}}const h=S.gxd&&S.gxd.d==td?S.gxd.g:{};let a=0,o=0;for(const i in h){a+=h[i].a|0;o+=h[i].ok|0}
  x=S.xp={v:2,lv:0,g0:[Math.max(0,n-a),Math.max(0,k-o)],d:{},b:{},a:{},br:{}};awal=1}
 if(!awal&&(x.v|0)<2){x.v=2;naik=1}/* lencana tambahan 9.7.0: yang sudah tercapai dicatat tanpa puluhan perayaan */
 for(const k of['b','a','br','j'])if(!x[k]||typeof x[k]!='object')x[k]={};if(!Array.isArray(x.g0))x.g0=[0,0];
 for(const d in S.lg){const w=S.lg[d];if(!w||!(w[0]|0))continue;const e=x.d[d]||(x.d[d]=[0,0,0,0]);if((w[0]|0)>=e[0]){e[0]=w[0]|0;e[1]=w[1]|0}}
 if(S.gxd&&S.gxd.d==td){let a=0,o=0;for(const i in S.gxd.g){a+=S.gxd.g[i].a|0;o+=S.gxd.g[i].ok|0}if(a){const e=x.d[td]||(x.d[td]=[0,0,0,0]);if(a>=e[2]){e[2]=a;e[3]=o}}}
 const s=S.o.ses||{};for(const k in s){const w=s[k];if(!w)continue;const t=(w.rd|0)+(w.hr|0),n=w.sd|0;if(!t&&!n)continue;const e=x.b[k]||(x.b[k]=[0,0]);e[0]=Math.max(e[0],t);e[1]=Math.max(e[1],n)}
 return x}
const xd=e=>(e[0]-e[1])*X.ok+e[1]*X.lupa+e[3]*X.gok+(e[2]-e[3])*X.gx+(e[0]||e[2]?X.hari:0),xb=e=>Math.floor(e[0]/60)*X.mnt+e[1]*X.kal;
const kunciHr=()=>typeof ltDay=='function'?ltDay():'';
function hitung(){const x=catat(),td=TD();let t=x.g0[1]*X.gok+(x.g0[0]-x.g0[1])*X.gx,hr=0;
 for(const d in x.d)t+=xd(x.d[d]);for(const k in x.b)t+=xb(x.b[k]);
 if(x.d[td])hr+=xd(x.d[td]);const k=kunciHr();if(k&&x.b[k])hr+=xb(x.b[k]);
 let nb=0;for(const a in x.a){const[i,v]=a.split(':'),d=DM[i];if(!d)continue;let j=d[5].indexOf(+v);if(j<0&&d[6])j=d[5].length-1+Math.round(Math.log2(v/d[5][d[5].length-1]));if(j<0)continue;nb++;t+=bonus(j,d);if(x.a[a]==td)hr+=bonus(j,d)}
 return Object.assign({xp:t,hr,nb},dari(t))}
/* nilai sekarang untuk tiap lencana */
function nilai(){const x=catat(),D1=Object.keys(x.d).map(Number).sort((a,b)=>a-b),v={rentet:0,hari:0,pekan:0,kembali:0,ulasan:0,matang:0,jitu:0,rekor:0,kosa:0,gram:0,poli:0,soal:x.g0[1],duo:0,menit:0,kal:0};let c=0,p=null;const mg={};
 for(const d of D1){const e=x.d[d];if(!e[0]&&!e[2])continue;v.ulasan+=e[0];v.soal+=e[3];if(e[0]&&e[2])v.duo++;if(!e[0])continue;v.hari++;c=p===d-1?c+1:1;if(p!==null&&d-p>7)v.kembali++;p=d;v.rentet=Math.max(v.rentet,c);v.rekor=Math.max(v.rekor,e[0]);if(e[0]>=20&&e[1]/e[0]<=.1)v.jitu++;const w=Math.floor((d+3)/7);mg[w]=(mg[w]|0)+1}
 for(const w in mg)if(mg[w]>=5)v.pekan++;
 let s=0;for(const k in x.b){s+=x.b[k][0];v.kal+=x.b[k][1]}v.menit=Math.floor(s/60);
 v.level=x.lv|0;v.koleksi=Object.keys(x.a).length;v.nolsalah=v.seratus=v.akhir=v.bulan=0;v.awal=v.ulasan;v.cadang=S.o.expAt?1:0;v.simpan=(S.lib||[]).length;v.buatan=(S.xc||[]).length;v.pagi=(x.j.p||[0])[0];v.sore=(x.j.m||[0])[0];
 {const W={},M={};for(const d of D1){const e=x.d[d];if(!e[0])continue;if(e[0]>=20&&!e[1])v.nolsalah++;if(e[0]>=100)v.seratus++;const q=(d+3)%7,w=Math.floor((d+3)/7);if(q>4)W[w]=(W[w]|0)+1;const t=dDate(d);M[t.getFullYear()+'-'+t.getMonth()]=(M[t.getFullYear()+'-'+t.getMonth()]|0)+1;v['h-'+t.getDate()+'-'+(t.getMonth()+1)]=1}for(const w in W)if(W[w]>1)v.akhir++;for(const m in M)if(M[m]>=20)v.bulan++}
 v['x-lompat']=0;for(const d in(S.lgl||{}))v['x-lompat']=Math.max(v['x-lompat'],Object.keys(S.lgl[d]||{}).length);
 v['x-hrf']=0;for(const l in(S.o.hrf||{}))v['x-hrf']+=Object.keys(S.o.hrf[l]||{}).length;
 try{stx.mig()}catch(e){}const L={};for(const k in(S.nvk||{})){v.kosa++;const l=lang(k);L[l]=(L[l]|0)+1}for(const l in L)if(L[l]>=50)v.poli++;
 let gm=0;const gr={};for(const k in S.srs){const r=S.srs[k];if(!r||!r.t)continue;if(r.t==2&&r.i>=21){v.matang++;if(GK[k])gm++}if(GK[k])gr[k]=1}for(const k in S.p)if(S.p[k]&&GK[k])gr[k]=1;v.gram=Object.keys(gr).length;v.gmatang=gm;for(const k in gr){const q=GK[k][1]+'-g';v[q]=(v[q]|0)+1}return Object.assign(v,kata(v.kosa))}
/* hitungan per kata cukup diulang bila jumlah kata yang dipelajari berubah */
let kC=null,kL=null;
function kata(n){if(typeof LCD=='undefined')return{};if(kC&&kC.n===n&&kC.o===S.nvk)return kC.v;const A=[];for(const k in(S.nvk||{})){const c=K[base(k)],e=c&&(c[3][lang(k)]||[])[ent(k)];if(e)A.push([lang(k),String(e[0]),c[2],c[0],e[3]])}
 const v=LCD.kumpul(A);if(!kL){kL={};for(const c of D.C)for(const l in c[3])for(const e of c[3][l])kL[l+':'+e[3]]=(kL[l+':'+e[3]]|0)+1}v['x-lv']=0;for(const q in v._lv)if(kL[q]>=200&&v._lv[q]>=kL[q]*.95)v['x-lv']++;delete v._lv;kC={n,o:S.nvk,v};return v}
/* tingkat yang sudah didapat (berurutan) */
const tk=d=>{let i=0,t;while((t=amb(d,i))!=null&&S.xp.a[d[0]+':'+t]!=null)i++;return i};
/* ---------- periksa setelah layar digambar: lencana baru, naik level, +EXP ---------- */
let jl=-1,tm=0,lalu=null,ant=[],kini=0;
function cek(){if(tm)return;tm=setTimeout(()=>{tm=0;try{cek1()}catch(e){console.error('level',e)}},30)}
function cek1(){if(typeof VRS!='undefined'&&VRS.dead)return;catat();const x=S.xp,pertama=awal;awal=0;let ubah=pertama||naik;const tambah=naik;naik=0;let nt=0;{/* jam belajar: pagi 4–7, malam 21–24 */const e=x.d[TD()],h=new Date().getHours(),g=h>=4&&h<7?'p':h>=21?'m':'';if(e&&e[0]>jl&&jl>=0&&g){const j=x.j[g]||(x.j[g]=[0,0]);if(j[1]!=TD()){j[0]++;j[1]=TD();ubah=1}}jl=e?e[0]:0}
 const v=nilai(),td=TD(),br=[];
 for(const d of DF)for(let i=0,t;(t=amb(d,i))!=null&&v[d[0]]>=t;i++){const k=d[0]+':'+t;if(x.a[k]==null){const diam=pertama||tambah&&!V1.has(d[0]);x.a[k]=diam?0:td;ubah=1;if(diam)nt++;else{x.br[d[0]]=1;const z=br.find(q=>q.d==d);if(z)z.i=i;else br.push({d,i})}}}
 const h=hitung(),lam=x.lv|0,rama=S.o.xpn!==0;
 if(h.lv>lam){x.lv=h.lv;ubah=1}
 if(rama){if(pertama){if(h.xp>0)ant.push({j:'lv',l:h.lv,a:'Kamu di level '+h.lv,b:gelar(h.lv).n+' · '+F(h.xp)+' EXP dari belajarmu sejauh ini'})}
  else{if(tambah&&nt)ant.push({j:'md',d:DM.koleksi,i:2,a:nt+' lencana tambahan',b:'Dihitung dari belajarmu sejauh ini. Lihat di Statistik, bagian Lencana'});if(br.length>3)ant.push({j:'md',d:br[0].d,i:br[0].i,a:br.length+' lencana baru',b:'Lihat semuanya di Statistik, bagian Lencana'});else br.forEach(z=>ant.push({j:'md',d:z.d,i:z.i,a:z.d[2]+(satu(z.d)?'':' · '+tn(z.i)),b:z.d[3].replace('{n}',F(amb(z.d,z.i)))+' · +'+F(bonus(z.i,z.d))+' EXP'}));
   if(h.lv>lam&&lam>0)ant.push({j:'lv',l:h.lv,a:'Naik ke level '+h.lv,b:gelar(h.lv).n+(gelar(h.lv).i>gelar(lam).i?' · gelar baru':'')+' · '+F(h.ke-h.isi)+' EXP lagi ke level '+(h.lv+1)});
   const dl=lalu==null?0:h.xp-lalu;if(dl>0&&dl<=100&&!br.length&&!tambah&&(tab=='fc'||tab=='gm'))apung(dl)}}
 lalu=h.xp;if(ubah){save();if(tab=='hm'||tab=='stats')render()}tampil()}
function gerak(){try{return S.o.u_an!==0&&!!Element.prototype.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&!document.documentElement.hasAttribute('data-ny-ger')}catch(e){return false}}
/* +10 EXP kecil melayang di atas tombol jawaban, tidak menghalangi sentuhan */
let apE=null;function apung(n){if(!apE){apE=document.createElement('div');apE.className='lva';apE.setAttribute('aria-hidden','true');document.body.appendChild(apE)}apE.textContent='+'+n+' EXP';if(!gerak()){apE.style.opacity=1;clearTimeout(apE.t);apE.t=setTimeout(()=>{apE.style.opacity=0},700);return}apE.getAnimations().forEach(a=>a.cancel());apE.animate([{opacity:0,transform:'translate(-50%,8px)'},{opacity:1,transform:'translate(-50%,0)',offset:.2},{opacity:1,transform:'translate(-50%,-6px)',offset:.65},{opacity:0,transform:'translate(-50%,-16px)'}],{duration:950,easing:'ease-out'})}
/* perayaan: spanduk di atas layar; tidak menghentikan belajar, ketuk untuk membuka Lencana (atau menutup saat latihan) */
function tampil(){if(kini||!ant.length)return;if(document.getElementById('pmb')||document.querySelector('.vrob,.hrm,.cp,#edm,#lpm,#stm,#aim')){setTimeout(tampil,1200);return}
 const q=ant.shift(),e=document.createElement('button');kini=1;e.type='button';e.className='lvs';if(tab!='fc'&&tab!='gm')e.dataset.a='sxlvl';/* sedang latihan: ketuk = tutup, sesi tidak terputus */e.style.setProperty('--mc',q.j=='lv'?gelar(q.l).c:tw(q.i,q.d));
 e.innerHTML=`<span class=lvg><i class=lvo></i>${q.j=='lv'?lgM(q.l):med(q.d,q.i+1)}${'<i class=lvt></i>'.repeat(8)}</span><span class=lvx><b>${esc(q.a)}</b><small>${esc(q.b)}</small></span>`;
 let li=document.getElementById('lvlive');if(!li){li=document.createElement('div');li.id='lvlive';li.className='sro';li.setAttribute('role','status');document.body.appendChild(li)}li.textContent=q.a+'. '+q.b;
 document.body.appendChild(e);buzz(q.j=='lv'?[20,50,30]:14);const G1=gerak();
 if(G1){const M=e.querySelector('.lve,.lvk'),es='cubic-bezier(.2,.9,.25,1)';e.animate([{opacity:0,transform:'translate(-50%,-130%)'},{opacity:1,transform:'translate(-50%,0)'}],{duration:380,easing:es});
  M.animate(q.j=='lv'?[{transform:'scale(.2)'},{transform:'scale(1.18)',offset:.6},{transform:'scale(1)'}]:[{transform:'perspective(240px) rotateY(-540deg) scale(.3)'},{transform:'perspective(240px) rotateY(20deg) scale(1.15)',offset:.75},{transform:'perspective(240px) rotateY(0) scale(1)'}],{duration:q.j=='lv'?620:950,delay:180,easing:es,fill:'backwards'});
  const w=q.j=='lv'?520:860;e.querySelector('.lvo').animate([{opacity:.75,transform:'scale(.5)'},{opacity:0,transform:'scale(2.1)'}],{duration:700,delay:w,easing:'ease-out'});
  e.querySelectorAll('.lvt').forEach((s,i)=>{const r=i/8*Math.PI*2-.3,j=38+i%2*12;s.animate([{opacity:0,transform:'translate(0,0) scale(.3)'},{opacity:1,transform:`translate(${Math.cos(r)*j*.7}px,${Math.sin(r)*j*.7}px) scale(1.1) rotate(60deg)`,offset:.45},{opacity:0,transform:`translate(${Math.cos(r)*j}px,${Math.sin(r)*j}px) scale(.4) rotate(140deg)`}],{duration:900,delay:w,easing:'ease-out'})});
  e.querySelectorAll('.lvx>*').forEach((s,i)=>s.animate([{opacity:0,transform:'translateX(-8px)'},{opacity:1,transform:'none'}],{duration:300,delay:260+i*90,easing:'ease-out',fill:'backwards'}))}
 let sl=0;const tt=()=>{if(sl)return;sl=1;const h=()=>{e.remove();kini=0;tampil()};if(G1){const a=e.animate([{opacity:1,transform:'translate(-50%,0)'},{opacity:0,transform:'translate(-50%,-120%)'}],{duration:240,easing:'ease-in',fill:'forwards'});a.onfinish=h}else h()};
 e.addEventListener('click',()=>setTimeout(tt,0));setTimeout(tt,q.j=='lv'?4200:3800)}
/* ---------- tampilan ---------- */
const bar=(a,b,l)=>`<span class=lvw role=progressbar aria-label="${l}" aria-valuemin=0 aria-valuemax=${b} aria-valuenow=${a}><i style="width:${Math.min(100,a/b*100).toFixed(1)}%"></i></span>`;
/* baris di Beranda */
function strip(){const h=hitung(),g=gelar(h.lv);return`<button class="card lvr" data-a=sxlvl style="--ec:${g.c}" aria-label="Level ${h.lv}, ${g.n}. Buka level dan lencana">${lgM(h.lv)}<span><span class=lvq><b>${g.n}</b><small>${F(h.isi)} / ${F(h.ke)} EXP</small></span>${bar(h.isi,h.ke,'EXP menuju level berikutnya')}</span></button>`}
let mF='semua',mB='',mK='umum',mL=0;
const katG=g=>g=='hari'?'hari':g=='lintas'||g[1]=='-'?'bahasa':'umum';
/* sebelum bahasa itu dipelajari, lencananya disimpan di balik «bahasa lain» */
function grup(){if(typeof LCD=='undefined')return[G,[]];const ak=stx.langs(),n=l=>['b-'+l,typeof LN!='undefined'&&LN[l]||l],a=Object.keys(LCD.B);return[[...G.slice(0,-1),...a.filter(l=>ak.includes(l)).sort((p,q)=>ak.indexOf(p)-ak.indexOf(q)).map(n),G[G.length-1]],a.filter(l=>!ak.includes(l)).map(n)]}
function page(){const h=hitung(),g=gelar(h.lv),v=nilai(),x=S.xp,I=DF.map(d=>{const n=tk(d),t=amb(d,n),b=n?amb(d,n-1):0;const w=v[d[0]]||0;return{d,n,t,v:w,p:t==null?1:Math.max(0,Math.min(1,w/t)),b}});
 const[GA,GL2]=grup(),GS=GA.concat(mL?GL2:[]);
 const dk=I.filter(z=>z.t!=null&&z.v>0&&!satu(z.d)).sort((a,b)=>b.p-a.p).slice(0,3),seg=[['semua','Semua'],['dapat','Didapat'],['belum','Belum']];
 let o=`<div class="card lvc" style="--ec:${g.c}"><div class=lvz>${lgM(h.lv)}<div><small>Level ${h.lv}</small><b>${g.n}</b><span>${F(h.xp)} EXP${h.hr?` · +${F(h.hr)} hari ini`:''}</span></div></div>${bar(h.isi,h.ke,'EXP menuju level berikutnya')}<div class=lvq><small>${F(h.isi)} / ${F(h.ke)}</small><small>${F(h.ke-h.isi)} EXP lagi ke level ${h.lv+1}</small></div><p class=gsub>Gelar berikutnya: <b>${g.nx[1]}</b> di level ${g.nx[0]}.</p></div>`+
 stx.lipat('exp','✨','Cara mendapat EXP','Kartu, game, membaca, lencana',()=>`<div class=card><table class=lvtb><tbody>${[['Menjawab kartu dengan benar',X.ok],['Menjawab kartu tapi lupa',X.lupa],['Soal game benar',X.gok],['Soal game belum tepat',X.gx],['Satu menit membaca atau mendengar',X.mnt],['Satu kalimat latihan',X.kal],['Bonus setiap hari belajar',X.hari],['Lencana baru','50 ke atas']].map(r=>`<tr><td>${r[0]}</td><td>+${r[1]}</td></tr>`).join('')}</tbody></table><p class=gsub>Tidak ada level tertinggi. Makin tinggi levelnya, makin banyak EXP yang perlu dikumpulkan.</p></div>`);
 if(dk.length)o+=`<div class=card><b>Hampir didapat</b>${dk.map(z=>`<button class=lvd data-a=sxmd data-v=${z.d[0]} data-k=d>${med(z.d,z.n)}<span><span class=lvq><b>${z.d[2]}</b><small>${F(z.v)} / ${F(z.t)}</small></span>${bar(z.v,z.t,z.d[2])}<small>${z.d[3].replace('{n}',F(z.t))} · +${F(bonus(z.n,z.d))} EXP</small></span></button>`).join('')}</div>`;
 o+=`<div class=card><div class=hih><b>Lencana</b><span>${I.filter(z=>z.n).length} dari ${DF.length} jenis</span></div><div class="chips lvkt" role=group aria-label="Kelompok lencana">${[['umum','Umum'],['bahasa','Bahasa'],['hari','Istimewa']].map(q=>{const a=I.filter(z=>katG(z.d[4])==q[0]),b=a.filter(z=>x.br[z.d[0]]).length;return`<button class="chip${mK==q[0]?' on':''}" data-a=sxmk data-v=${q[0]} aria-pressed=${mK==q[0]}>${q[1]} ${a.filter(z=>z.n).length}/${a.length}${b?' · '+b+' baru':''}</button>`}).join('')}</div><div class=seg2>${seg.map(s=>`<button class="${mF==s[0]?'on':''}" data-a=sxmf data-v=${s[0]}>${s[1]}</button>`).join('')}</div>`;
 let ada=0;for(const[gi,gn]of GS){if(katG(gi)!=mK)continue;const a=I.filter(z=>z.d[4]==gi&&(mF=='semua'||(mF=='dapat')==(z.n>0)));if(!a.length)continue;ada=1;const kl=a.length%4==0&&mK=='bahasa'?4:3;o+=`<h3 class=lvj>${gn}</h3><div class="lvn${kl==4?' k4':''}">`;
  a.forEach((z,i)=>{const on=mB==z.d[0];o+=`<button class="lvm${on?' on':''}${x.br[z.d[0]]?' baru':''}" data-a=sxmd data-v=${z.d[0]} aria-expanded=${on}><span class=lvp style="--p:${z.t==null?100:Math.round(z.p*100)};--mc:${z.n?tw(z.n-1,z.d):'var(--m)'}">${med(z.d,z.n)}</span><b${/^b-/.test(z.d[4])?' dir=auto':''}>${z.d[2]}</b><small>${z.n?tn(z.n-1,z.d):kl==4?'Belum':'Belum didapat'}</small>${x.br[z.d[0]]?'<em>Baru</em>':''}</button>`;
   if((i%kl==kl-1||i==a.length-1)){const q=a.slice(i-i%kl,i+1).find(w=>w.d[0]==mB);if(q)o+=rinci(q)}});o+='</div>'}
 if(mK=='bahasa'&&GL2.length)o+=`<button class="mini lvln" data-a=sxml aria-expanded=${!!mL}>${mL?'Sembunyikan bahasa lain':'Lihat lencana '+GL2.length+' bahasa lain'}</button>`;
 if(!ada)o+=`<p class=gsub style="margin:14px 0 4px">${mF=='dapat'?'Belum ada lencana di kelompok ini. Lanjutkan belajar, yang pertama tidak jauh.':'Semua jenis di kelompok ini sudah kamu punya.'}</p>`;
 o+=`</div><div class=card><label class=fcl><span><input type=checkbox data-i=ui_xpn${S.o.xpn!==0?' checked':''}> Tampilkan +EXP dan perayaan saat belajar</span></label></div>`;return o}
function rinci(z){if(satu(z.d)){const h=S.xp.a[z.d[0]+':1'];return`<div class=lvi><b>${z.d[2]}</b><p>${z.d[3]}.${h!=null?' Sudah didapat'+(h?' pada '+dDate(h).getDate()+' '+BL[dDate(h).getMonth()]:'')+'.':''} +${bonus(0,z.d)} EXP.</p></div>`}const x=S.xp,m=Math.max(z.d[5].length,z.n+1),L=[];for(let i=0,t;i<m&&(t=amb(z.d,i))!=null;i++)L.push([i,t,x.a[z.d[0]+':'+t]]);
 return`<div class=lvi><b>${z.d[2]}</b><p>${z.t==null?'Semua tingkat sudah didapat. Sekarang: '+F(z.v)+'.':z.d[3].replace('{n}',F(z.t))+'. Sekarang '+F(z.v)+', kurang '+F(z.t-z.v)+'.'}</p>${z.t==null?'':bar(z.v,z.t,z.d[2])}<ol>${L.map(([i,t,h])=>`<li class="${h!=null?'on':''}" style="--mc:${tw(i)}"><i>${h!=null?'✓':ik1('kunci')}</i><span>${tn(i)}<small>${F(t)}${h?' · '+dDate(h).getDate()+' '+BL[dDate(h).getMonth()]:''}</small></span><em>+${F(bonus(i))}</em></li>`).join('')}</ol></div>`}
function act(a,v){if(a=='sxmf')mF=v;else if(a=='sxmk'){mK=v;mB=''}else if(a=='sxml')mL=mL?0:1;else if(a=='sxmd'){const d=DM[v];mB=mB==v&&katG(d[4])==mK?'':v;if(mB&&d){mK=katG(d[4]);if(/^b-/.test(d[4])&&!stx.langs().includes(d[4].slice(2)))mL=1}if(mB&&mF!='semua'){if(d&&(mF=='dapat')!=(tk(d)>0))mF='semua'}}}
/* dipanggil setelah halaman Lencana digambar: lencana baru berputar sekali, lalu tandanya hilang di kunjungan berikutnya */
function lihat(){const x=S.xp;if(!x||!Object.keys(x.br||{}).length)return;if(gerak())document.querySelectorAll('.lvm.baru .lvk').forEach((e,i)=>e.animate([{transform:'perspective(240px) rotateY(-360deg) scale(.6)'},{transform:'none'}],{duration:800,delay:120+i*110,easing:'cubic-bezier(.2,.9,.25,1)',fill:'backwards'}));document.querySelectorAll('.lvm.baru').forEach(e=>delete x.br[e.dataset.v]);save()}
/* urungkan satu jawaban kartu */
function urung(r){const e=S.xp&&S.xp.d&&S.xp.d[TD()];if(!e)return;e[0]=Math.max(0,e[0]-1);if(r==1)e[1]=Math.max(0,e[1]-1);lalu=null}
/* gabung dua catatan (dua tab, atau berkas cadangan): angka terbesar per hari menang, lencana disatukan */
function gabung(m,o){if(!o||typeof o!='object'||!o.d)return;if(!m.xp||!m.xp.d){m.xp=JSON.parse(JSON.stringify(o));return}const x=m.xp;
 for(const d in o.d){const a=o.d[d],b=x.d[d];if(!Array.isArray(a))continue;if(!b){x.d[d]=a.slice(0,4);continue}if(a[0]>b[0]){b[0]=a[0];b[1]=a[1]}if(a[2]>b[2]){b[2]=a[2];b[3]=a[3]}}
 x.b=x.b||{};for(const k in(o.b||{})){const a=o.b[k],b=x.b[k]||(x.b[k]=[0,0]);b[0]=Math.max(b[0],a[0]|0);b[1]=Math.max(b[1],a[1]|0)}
 x.j=x.j||{};for(const k in(o.j||{})){const a=o.j[k],b=x.j[k];if(!b||a[0]>b[0])x.j[k]=a.slice(0,2)}
 x.a=x.a||{};for(const k in(o.a||{}))if(x.a[k]==null||(o.a[k]&&(!x.a[k]||o.a[k]<x.a[k])))x.a[k]=o.a[k];
 if(Array.isArray(o.g0)){const g=x.g0||[0,0];if(o.g0[0]>g[0])x.g0=o.g0.slice(0,2)}x.lv=Math.max(x.lv|0,o.lv|0)}
return{butuh,dari,gelar,hitung,nilai,cek,strip,page,act,lihat,urung,gabung,DF,amb,bonus,_ant:ant,_tampil:tampil,_atur:()=>{lalu=null}}})();
