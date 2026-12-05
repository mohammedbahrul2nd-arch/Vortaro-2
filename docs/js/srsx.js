/* Vortaro 7.121.0 — srsx.js: tombol jawaban 7 kondisi (pengembangan SRS ala Anki/SM-2).
   Prinsip aman: tombol 1–4 (Lagi/Sulit/Baik/Mudah) tetap memakai fcCalc APA ADANYA; modul ini hanya menambah tombol 5–7
   dan 3 field OPSIONAL pada S.srs[kunci]: w ('i'|'f' = arah yang harus diuji berikutnya: i = sisi depan Indonesia, f = sisi depan asing),
   pa (sisa uji produksi/ucapan), cf (sisa uji pembeda). Kartu lama tanpa field ini berperilaku persis seperti sebelumnya.
   5 Hanya arah ini : hanya ingat di arah ini, arah lain belum tahu -> uji arah sebaliknya 10 menit lagi (satu sesi), interval dipotong 50%, bukan lupa.
   8 Sulit arah lain: arah lain masih bisa tapi sulit -> uji arah sebaliknya BESOK (jeda lebih panjang), interval dipotong 30%, tetap ulas (bukan relearn).
   6 Pasif   : tahu arti, sulit diucapkan/dieja -> uji produksi (depan Indonesia, ucapkan/tulis) 2×: 10 menit, lalu ≤2 hari; interval dipotong 60%.
   7 Tertukar: tercampur kata/pola mirip -> interval maks 7 hari, petunjuk konteks dipaksa tampil, 2 uji pembeda (≤4 hari pada uji pertama). */
const sxMode=()=>S.o.fbm!='c';
const sxDir=()=>fcFr=='id'?'i':'f';
function sxOk(r,k){if(r<5)return true;if(!sxMode())return false;return r==7||!GK[k]}
function sxCap(n,td,m){if(n.t==2&&n.i>m){n.i=m;n.d=td+m}}
/* menjaga/menurunkan penanda setelah tombol 1–4 */
function sxKeep(c,n,r,td){
 if(!c||!(c.w||c.pa||c.cf))return n;
 if(r==1){if(c.pa>0)n.pa=2;if(c.cf>0)n.cf=2;return n}
 if(r==2)return n;
 const dm=c.w&&((c.w=='i')==(fcFr=='id'));
 if(c.w&&dm){if(c.pa>0&&c.w=='i'){n.pa=c.pa-1;if(n.pa>0){n.w='i';sxCap(n,td,2)}else{delete n.pa;delete n.w}}else delete n.w}
 if(c.cf>0){n.cf=c.cf-1;if(n.cf>0)sxCap(n,td,4);else delete n.cf}
 return n}
function fcCalcX(c,r,now,fz){
 const o=S.o,td=fcDay(now);
 if(r<5)return sxKeep(c,fcCalc(c,r,now,fz),r,td);
 const LS=fcSt(o.ls,[1,10]),RS=fcSt(o.rs,[10]),n=c&&c.t?{...c}:fresh();
 n.r=(n.r|0)+1;const iv=Math.max(1,n.i|0);
 if(r==5||r==8)n.w=sxDir()=='i'?'f':'i';else if(r==6){n.w='i';n.pa=2}else n.cf=2;
 if(n.t!=2){const lr=n.t==3;n.t=lr?3:1;if(lr){n.s=0;n.d=now+RS[0]*6e4}else{const s1=Math.min(1,LS.length-1);n.s=s1;n.d=now+LS[s1]*6e4}return n}
 const e=n.e|0||o.se;
 if(r==8){n.i=Math.max(1,Math.round(iv*.7));n.s=0;n.d=td+1;n.e=Math.max(130,e-3);return n}
 if(r==7){n.i=Math.max(1,Math.min(7,Math.round(iv*.5)));n.s=0;n.d=td+n.i;n.e=Math.max(130,e-10);return n}
 n.i=Math.max(1,Math.round(iv*(r==5?.5:.4)));n.t=3;n.s=0;n.d=now+RS[0]*6e4;n.e=Math.max(130,e-5);return n}
/* arah sisi depan yang dipaksa (kosong = ikuti pengaturan biasa) */
function sxFront(k){const c=S.srs[k];if(!c||!c.w||GK[k])return'';if(c.w=='i')return'id';
 const L=lang(k),v=K[base(k)]&&fcVisE(K[base(k)],k);return v&&v[L]?L:''}
function sxNote(k){const c=S.srs[k];if(!c||!sxMode())return'';const t=[];
 if(c.w&&((c.w=='i')==(fcFr=='id'))){t.push(c.pa>0?`🗣 Ucapkan dulu dengan lantang (atau tuliskan), baru buka jawaban · sisa ${c.pa}× uji`:'↔ Uji arah sebaliknya — arah ini sebelumnya lemah')}
 if(c.cf>0)t.push(`🔀 Sering tertukar — perhatikan konteks &amp; bedanya · sisa ${c.cf}× uji`);
 return t.length?`<div class=fsxn>${t.join('<br>')}</div>`:''}
const sxTag=c=>!c||c.z||!sxMode()?'':(c.w?(c.pa>0?' · 🗣':' · ↔'):'')+(c.cf>0?' · 🔀':'');
const SXB=[[5,'Hanya arah ini','➡','Hanya ingat di arah ini; arah lain belum tahu. Arah sebaliknya diuji sebentar lagi.'],[8,'Sulit arah lain','↩','Arah lain masih bisa tapi sulit diingat. Arah sebaliknya diuji besok.'],[6,'Pasif','🗣','Tahu artinya, tapi sulit diucapkan / dieja. Diuji dalam bentuk ucapan.'],[7,'Tertukar','🔀','Tercampur dengan kata/pola yang mirip. Diulang lebih cepat dengan petunjuk konteks.']];
function sxBtns(c,k,g,now){
 const pv=n=>n.t==2?fcFmtD(n.i):fcFmt(n.d-now);
 let h='<div class=dock><div class=fcb>'+[1,2,3,4].map(r=>{const n=fcCalcX(c,r,now,false);return`<button class="fb fb${r}" data-a=fcans data-v=${r}>${['Lagi','Sulit','Baik','Mudah'][r-1]}<small>${pv(n)}</small></button>`}).join('')+'</div>';
 if(sxMode()){const xs=SXB.filter(x=>sxOk(x[0],k));
  h+=`<div class=fsxc>Ingat, tapi…</div><div class="fcb fsx" style="--n:${xs.length}">`+xs.map(([r,t,i,d])=>{const n=fcCalcX(c,r,now,false);return`<button class="fb fb${r}" data-a=fcans data-v=${r} title="${d}">${i} ${t}<small>${pv(n)}</small></button>`}).join('')+'</div>'}
 return h+'</div>'}
