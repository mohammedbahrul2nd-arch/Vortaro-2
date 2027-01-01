/* Vortaro — LATIHAN MENULIS (9.2.0): menulis dengan jari di layar, diperiksa per goresan (letak, arah, urutan).
   tlGor(L,huruf) = goresan [[x,y]…] skala 0..100 dari GORES (docs/database/pemula.json); hangul disusun otomatis dari jamo. tlPasang(el,{L,t,m,ok}) memasang papan tulis di el.
   m: 'ikut' (garis bantu) | 'ingat' (tanpa contoh). Teks tanpa data goresan (mis. kata Arab bersambung) = 'jiplak': bebas, tanpa penilaian. Tidak menyentuh jadwal kartu. */
const TLB=['ja','zh','ko','ru','ar'];
/* abjad penyandi koordinat goresan (tools/goresan_buat.py) */
const GRA="#%'()*+,-./0123456789:;=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_abcdefghijklmnopqrstuvwxyz{|}";
const tlUrai=s=>s.split(' ').map(g=>{const o=[];for(let i=0;i<g.length;i+=2)o.push([GRA.indexOf(g[i])/.85,GRA.indexOf(g[i+1])/.85]);return o});
/* ---------- hangul: suku kata = jamo yang ditempatkan di kotaknya ---------- */
const TLH=[['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'],['ㅏ','ㅐ','ㅑ','ㅒ','ㅓ','ㅔ','ㅕ','ㅖ','ㅗ','ㅘ','ㅙ','ㅚ','ㅛ','ㅜ','ㅝ','ㅞ','ㅟ','ㅠ','ㅡ','ㅢ','ㅣ'],['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ']];
const TLJ={ㄲ:'ㄱㄱ',ㄸ:'ㄷㄷ',ㅃ:'ㅂㅂ',ㅆ:'ㅅㅅ',ㅉ:'ㅈㅈ',ㄳ:'ㄱㅅ',ㄵ:'ㄴㅈ',ㄶ:'ㄴㅎ',ㄺ:'ㄹㄱ',ㄻ:'ㄹㅁ',ㄼ:'ㄹㅂ',ㄽ:'ㄹㅅ',ㄾ:'ㄹㅌ',ㄿ:'ㄹㅍ',ㅀ:'ㄹㅎ',ㅄ:'ㅂㅅ'},TLV={ㅘ:'ㅗㅏ',ㅙ:'ㅗㅐ',ㅚ:'ㅗㅣ',ㅝ:'ㅜㅓ',ㅞ:'ㅜㅔ',ㅟ:'ㅜㅣ',ㅢ:'ㅡㅣ'};
const tlTaruh=(S,b)=>S.map(g=>g.map(([x,y])=>[b[0]+x*(b[2]-b[0])/100,b[1]+y*(b[3]-b[1])/100]));
function tlJamo(j,b){if(TLJ[j]){const m=(b[0]+b[2])/2;return tlJamo(TLJ[j][0],[b[0],b[1],m+2,b[3]]).concat(tlJamo(TLJ[j][1],[m-2,b[1],b[2],b[3]]))}
 if(TLV[j]){const w=b[2]-b[0];return tlJamo(TLV[j][0],[b[0],b[1]+(b[3]-b[1])*.38,b[0]+w*.68,b[3]]).concat(tlJamo(TLV[j][1],[b[0]+w*.5,b[1],b[2],b[3]]))}
 return GORES.ko[j]?tlTaruh(tlUrai(GORES.ko[j]),b):[]}
function tlHangul(h){const c=h.charCodeAt(0)-44032;if(c<0||c>11171)return null;const a=TLH[0][c/588|0],v=TLH[1][(c%588)/28|0],f=TLH[2][c%28],mix=!!TLV[v],dat='ㅗㅛㅜㅠㅡ'.includes(v);let A,V,F;
 if(mix){A=f?[6,2,58,38]:[4,4,60,52];V=f?[2,2,100,62]:[0,2,100,98]}else if(dat){A=f?[24,0,76,36]:[20,2,80,52];V=f?[4,24,96,68]:[4,38,96,106]}else{A=f?[2,2,54,54]:[0,8,54,84];V=f?[40,0,102,58]:[38,2,104,98]}F=[18,60,86,100];
 return tlJamo(a,A).concat(tlJamo(v,V),f?tlJamo(f,F):[])}
const TLM=new Map();
function tlGor(L,h){const k=L+h;if(TLM.has(k))return TLM.get(k);let r=null;try{if(typeof GORES!='undefined'){if(L=='ko')r=tlHangul(h)||(GORES.ko[h]||TLJ[h]||TLV[h]?tlJamo(h,[0,0,100,100]):null);else{const s=(GORES[L]||{})[h];r=s?tlUrai(s):null}}}catch(e){}TLM.set(k,r);return r}
/* teks kartu -> yang ditulis: satu pilihan saja, tanpa kurung dan tanda baca */
const tlTeks=(t,L)=>{t=String(t||'').replace(/[（(][^）)]*[）)]/g,'').split(/[\/／,،;]/)[0].replace(/[~〜～…。、！？.!?؟«»"“”-]/g,'').trim();return L=='ru'?t.normalize('NFD').replace(/\u0301/g,'').normalize('NFC'):t};
const tlHuruf=(t,L)=>L=='ar'?[t]:[...t].filter(x=>x.trim());
const tlAda=(L,t)=>{const h=tlHuruf(t,L);return h.length>0&&h.every(x=>tlGor(L,x))};
/* ---------- penilaian satu goresan ---------- */
const tlJ=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),tlPj=P=>{let n=0;for(let i=1;i<P.length;i++)n+=tlJ(P[i-1],P[i]);return n};
function tlRata(P,n){const L=tlPj(P)||1e-6,o=[P[0]];let d=0,j=1,p=P[0];const s=L/(n-1);while(o.length<n-1&&j<P.length){const k=tlJ(p,P[j]);if(d+k>=s){const t=(s-d)/k;p=[p[0]+(P[j][0]-p[0])*t,p[1]+(P[j][1]-p[1])*t];o.push(p);d=0}else{d+=k;p=P[j];j++}}while(o.length<n)o.push(P[P.length-1]);return o}
const tlTeng=P=>P.reduce((a,p)=>[a[0]+p[0]/P.length,a[1]+p[1]/P.length],[0,0]);
/* hasil: '' cocok | 'arah' terbalik | 'pendek' | 'letak'. lg = kelonggaran (1 biasa) */
function tlNilai(U,T,lg,ingat){const lt=tlPj(T);let lu=tlPj(U);
 if(lt<9)return Math.max(...[0,1].map(k=>Math.max(...U.map(p=>p[k]))-Math.min(...U.map(p=>p[k]))))<22*lg&&tlJ(tlTeng(U),tlTeng(T))<(ingat?26:19)*lg?'':'letak';
 /* getaran jari dihaluskan dulu supaya tidak dianggap kepanjangan */
 const n=24;let u=tlRata(U,n);for(let k=0;k<3;k++)u=u.map((p,i)=>i&&i<n-1?[(u[i-1][0]+p[0]*2+u[i+1][0])/4,(u[i-1][1]+p[1]*2+u[i+1][1])/4]:p);lu=tlPj(u);const t=tlRata(T,n);
 if(ingat){const a=tlTeng(u),b=tlTeng(t),dx=Math.max(-14,Math.min(14,b[0]-a[0])),dy=Math.max(-14,Math.min(14,b[1]-a[1]));u=u.map(p=>[p[0]+dx,p[1]+dy])}
 const rr=v=>v.reduce((s,p,i)=>s+tlJ(p,t[i]),0)/n,bl=u.slice().reverse(),tutup=tlJ(T[0],T[T.length-1])<12&&lt>60,bts=Math.max(9,Math.min(15,6+lt*.09))*lg;
 const a=rr(u),b=rr(bl),uj=Math.max(20,Math.min(26,10+lt*.18))*lg;
 if(lu<lt*.5)return'pendek';
 if(tutup)return Math.min(a,b)<bts*1.35&&lu<lt*1.8?'':'letak';
 if(a<bts&&lu<lt*1.9+10&&tlJ(u[0],t[0])<uj&&tlJ(u[n-1],t[n-1])<uj*1.15)return'';
 return b<bts&&b<a*.7?'arah':'letak'}
/* ---------- papan tulis ---------- */
const tlD=P=>P.length<2?'':'M'+P.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L');
function tlPasang(el,o){const L=o.L,t=tlTeks(o.t,L),bisa=tlAda(L,t),H=bisa?tlHuruf(t,L):[t];let c=0,g=0,m=bisa?o.m||'ikut':'jiplak',salah=0,sl=0,tinta=null,lukis=[],psn='',an=0,tm=0,rampung=false;
 const lg=()=>typeof NY!='undefined'&&NY.tbl?1.3:1,G=()=>tlGor(L,H[c])||[],bantu=()=>m=='ikut'||sl>=2;
 const awal=()=>m=='jiplak'?(L=='ar'?'Jiplak dari kanan ke kiri. Titiknya terakhir.':'Jiplak tulisannya dengan jari.'):m=='ingat'?'Tulis dari ingatan. Lupa? Coba saja, nanti dibantu.':'Mulai dari titik, ikuti garisnya.';
 function gambar(){const S=m=='jiplak'?[]:G();let s='<path class=tlg d="M50 0V100M0 50H100"/>';
  if(m=='jiplak'){const n=[...t.normalize('NFD').replace(/[\u064b-\u065f]/g,'')].length,z=Math.min(78,(L=='ar'?270:170)/Math.max(1,n));s=`<text class=tlc lang=${L} x=${100} y=52 text-anchor=middle dominant-baseline=central font-size=${z}${L=='ar'?' direction=rtl':''}>${esc(t)}</text>`+lukis.map(p=>`<path class=tlj d="${tlD(p)}"/>`).join('')}
  else{if(m=='ikut'||rampung)s+=S.map(p=>`<path class=tlc d="${tlD(p)}"/>`).join('');s+=S.slice(0,g).map(p=>`<path class=tlo d="${tlD(p)}"/>`).join('');
   if(!rampung&&S[g]&&bantu()&&!an){const p=S[g],r=tlRata(p,16),e=r[15],q=tlPj(p)>9?r[13]:null;s+=`<path class=tlh d="${tlD(p)}"/>`+(q?`<path class=tlp1 d="M-4 -3.4L1.6 0L-4 3.4" transform="translate(${e[0].toFixed(1)} ${e[1].toFixed(1)}) rotate(${(Math.atan2(e[1]-q[1],e[0]-q[0])*57.3).toFixed(0)})"/>`:'')+`<circle class=tlt cx=${p[0][0].toFixed(1)} cy=${p[0][1].toFixed(1)} r=5.4 /><text class=tln x=${p[0][0].toFixed(1)} y=${p[0][1].toFixed(1)} text-anchor=middle dominant-baseline=central>${g+1}</text>`}}
  s+='<path class=tli d=""/>';const vb=m=='jiplak'?'0 0 200 100':'-4 -4 108 108';
  el.innerHTML=(H.length>1?`<div class=tlr lang=${L} aria-hidden=true>${H.map((h,i)=>`<span class="${i<c||rampung?'ok':i==c?'on':''}">${m=='ingat'&&i>=c&&!rampung?'·':esc(h)}</span>`).join('')}</div>`:'')+`<svg class="tls${m=='jiplak'?' lb':''}" viewBox="${vb}" role=img aria-label="Papan tulis untuk ${esc(H[c])}${m=='jiplak'?'':', goresan '+Math.min(g+1,S.length)+' dari '+S.length}">${s}</svg><p class=tlm aria-live=polite>${esc(psn||awal())}</p><div class=tlb>${m=='jiplak'?'<button type=button data-tl=hapus>Hapus</button><button type=button data-tl=beres>Selesai</button>':`<button type=button data-tl=lihat>Lihat cara</button><button type=button data-tl=ulang>Ulangi</button><button type=button data-tl=ganti aria-pressed=${m=='ingat'}>${m=='ingat'?'Pakai contoh':'Tanpa contoh'}</button>`}</div>`}
 const titik=e=>{const v=el.querySelector('.tls'),r=v.getBoundingClientRect(),b=v.viewBox.baseVal;return[b.x+(e.clientX-r.left)/r.width*b.width,b.y+(e.clientY-r.top)/r.height*b.height]};
 function henti(){clearTimeout(tm);an=0}
 function contoh(i){const S=G();if(!el.isConnected)return;if(i>=S.length){an=0;psn='Sekarang giliranmu.';gambar();return}an=1;const v=el.querySelector('.tls');v.querySelectorAll('.tlh,.tlt,.tln,.tlp1').forEach(x=>x.remove());const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('class','tla');p.setAttribute('d',tlD(S[i]));v.appendChild(p);const d=tlPj(S[i])||1,ms=Math.max(260,d*9);p.style.strokeDasharray=d+' '+d*2;
  if(p.animate&&!(typeof NY!='undefined'&&NY.ger))p.animate([{strokeDashoffset:d},{strokeDashoffset:0}],{duration:ms,easing:'linear'});tm=setTimeout(()=>contoh(i+1),ms+180)}
 function selesai(){rampung=true;psn=m=='jiplak'?'Bagus. Bandingkan dengan contohnya.':salah?'Selesai. '+salah+' goresan sempat meleset.':'Rapi, semua goresan tepat.';gambar();if(o.ok)o.ok({salah,m,rapi:salah<=Math.max(1,H.length)})}
 function nilai(U){const S=G(),T=S[g];if(!T)return;let r=tlNilai(U,T,lg(),m=='ingat');
  if(!r){g++;sl=0;psn='';try{if(S1hap()&&navigator.vibrate)navigator.vibrate(8)}catch(e){}if(g>=S.length){if(c+1>=H.length)return selesai();c++;g=0;psn='Lanjut ke huruf berikutnya.'}return gambar()}
  salah++;sl++;if(r=='letak'&&S.some((q,i)=>i>g&&!tlNilai(U,q,lg(),m=='ingat')))r='urut';
  psn={arah:'Arahnya terbalik. Mulai dari titik '+(g+1)+'.',pendek:'Kurang panjang. Tarik sampai ujung panah.',urut:'Goresan itu nanti. Sekarang goresan '+(g+1)+'.',letak:bantu()?'Belum pas. Mulai dari titik '+(g+1)+', lalu ikuti panah.':'Belum pas. Coba lagi.'}[r];gambar()}
 const S1hap=()=>typeof S!='undefined'&&S.o&&S.o.hap!==0;
 el.classList.add('tlk');el.onpointerdown=e=>{if(!e.target.closest('.tls')||rampung||tinta||(e.button|0))return;e.preventDefault();if(an){henti();gambar()}try{el.setPointerCapture(e.pointerId)}catch(x){}tinta={id:e.pointerId,p:[titik(e)]}};
 el.onpointermove=e=>{if(!tinta||e.pointerId!=tinta.id)return;const L1=e.getCoalescedEvents?e.getCoalescedEvents():[e];for(const q of L1.length?L1:[e]){const p=titik(q),z=tinta.p[tinta.p.length-1];if(tlJ(p,z)>.8)tinta.p.push(p)}const d=el.querySelector('.tli');if(d)d.setAttribute('d',tlD(tinta.p))};
 el.onpointerup=e=>{if(!tinta||e.pointerId!=tinta.id)return;const P=tinta.p;tinta=null;if(P.length<2)P.push([P[0][0]+.6,P[0][1]+.6]);if(m=='jiplak'){lukis.push(P);return gambar()}nilai(P)};
 el.onpointercancel=()=>{tinta=null;gambar()};
 el.onclick=e=>{const b=e.target.closest('[data-tl]');if(!b)return;e.stopPropagation();const a=b.dataset.tl;henti();if(a=='hapus'){lukis=[];rampung=false;psn=''}else if(a=='beres')return selesai();else if(a=='lihat'){if(rampung){rampung=false;c=0}g=0;psn='Perhatikan arah dan urutannya.';gambar();return contoh(0)}else{if(a=='ganti')m=m=='ingat'?'ikut':'ingat';c=0;g=0;salah=0;sl=0;psn='';rampung=false}gambar();const f=el.querySelector(`[data-tl=${a}]`);if(f)f.focus({preventScroll:true})};
 gambar();return{henti,get m(){return m}}}
/* ---------- tombol «Tulis» di kartu dan lembarnya ---------- */
function tlBuka(L,t,ket){if(typeof nyBuka!='function')return;nyBuka(`<div class=nyh><h2 id=nyj>Tulis</h2><button type=button data-ny=tutup aria-label="Tutup latihan menulis"><svg viewBox="0 0 24 24" aria-hidden=true><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>${ket?`<p class=nyc>${esc(ket)}</p>`:''}<div id=tlE></div>`);const e=document.getElementById('tlE');if(e)tlPasang(e,{L,t})}
function tlTombol(k){try{if(GK[k])return'';const L=lang(k),e=(K[base(k)][3][L]||[])[ent(k)];if(!e||!TLB.includes(L)||!tlTeks(e[0],L))return'';return'<button data-tlb="'+esc(k)+'">Tulis</button>'}catch(x){return''}}
if(document.addEventListener)document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('[data-tlb]');if(!b)return;e.preventDefault();e.stopPropagation();const k=b.dataset.tlb,L=lang(k),x=K[base(k)][3][L][ent(k)];tlBuka(L,x[0],[x[1],K[base(k)][2]].filter(Boolean).join(' · '))},true);
