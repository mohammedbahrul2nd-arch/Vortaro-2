/* Vortaro v7.119 — statx: statistik visual tambahan (modul MANDIRI; memakai S, D, GK, K, lang, fcDay, dLbl, … milik app.js hanya saat dipanggil).
   Pencatatan : S.nvk = {kunciKartu: nomorHari} — hari PERTAMA sebuah kartu kosakata unik dinilai (setelah dibuka) di flashcard. Satu kartu hanya dihitung sekali
                seumur hidup (lupa / hapus jadwal / ulang dari awal tidak menghitung lagi). nomorHari 0 = sebelum pencatatan (garis dasar).
   Tampilan   : growth() grafik pertumbuhan kosakata (bar bertumpuk per bahasa, akumulatif / harian), week() minggu ini vs lalu,
                card(id): ret (retensi) · comp (komposisi) · ivl (sebaran interval) · wkd (pola mingguan) · lvl (progres level) · ach (pencapaian). */
(function(){
var st={rg:30,mode:'cum',sel:0,rt:30,rsel:0,lv:'',tab:'ring'};
var STEPS=[1,2,5,10,20,25,50,100,200,250,500,1000,2000,2500,5000,10000,20000,50000,100000];
var own=function(o,k){return Object.prototype.hasOwnProperty.call(o,k)};
var nvk=function(){return S.nvk||(S.nvk={})};
var lgOf=function(k){return (typeof lang=='function'&&lang(k))||'?'};
var td0=function(){return fcDay(Date.now())};
var fmt=function(n){return Math.round(n).toLocaleString('id-ID')};
var fmt1=function(n){return n>=10?fmt(n):(Math.round(n*10)/10).toLocaleString('id-ID')};
var E=function(s){return typeof esc=='function'?esc(s):String(s)};
var order=function(){return D.L.map(function(x){return x[0]})};
function nice(mx){var s=STEPS.find(function(x){return mx/x<=4})||200000;return[s,Math.max(s,Math.ceil(mx/s)*s)]}

/* ---------- pencatatan ---------- */
function mig(){ /* sekali: kartu yang sudah dikenal sebelum v7.119 diberi tanggal perkiraan dari S.nw (catatan lama), sisanya = garis dasar (0) */
 if(S.o.nvm)return 0;var m=nvk(),un={},est=0,td=td0();
 for(var k in S.srs){var c=S.srs[k];if(!c||!c.t||(typeof GK!='undefined'&&GK[k])||own(m,k))continue;(un[lgOf(k)]||(un[lgOf(k)]=[])).push(k)}
 for(var l in un){var ks=un[l],i=0,days=Object.keys(S.nw||{}).map(Number).filter(function(d){return S.nw[d]&&(S.nw[d][l]|0)>0&&d<=td}).sort(function(a,b){return b-a});
  for(var j=0;j<days.length;j++){var n=S.nw[days[j]][l]|0;while(n-->0&&i<ks.length){m[ks[i++]]=days[j];est++}}
  while(i<ks.length)m[ks[i++]]=0}
 S.o.nvm=1;S.o.nve=est;return est}
function rec(k,td){mig();var m=nvk();if(own(m,k))return 0;m[k]=td;return 1}
function unrec(k){if(S.nvk)delete S.nvk[k]}
function merge(into,from){ /* gabung dua catatan: hari paling awal menang */
 if(!from||typeof from!='object')return;var m=into.nvk||(into.nvk={});
 for(var k in from){var d=from[k]|0;if(!own(m,k)||d<m[k])m[k]=d}}

/* ---------- data ---------- */
function agg(){var m=nvk(),by={},base={},tot={};
 for(var k in m){var d=m[k],l=lgOf(k);tot[l]=(tot[l]|0)+1;if(d<=0)base[l]=(base[l]|0)+1;else{var o=by[d]||(by[d]={});o[l]=(o[l]|0)+1}}
 return{by:by,base:base,tot:tot}}
function series(rg,td){ /* rg kolom terakhir berakhir di td; tiap kolom: add (baru hari itu) dan cum (akumulasi) per bahasa */
 td=td==null?td0():td;var A=agg(),langs=order().filter(function(l){return A.tot[l]}),extra=Object.keys(A.tot).filter(function(l){return langs.indexOf(l)<0});langs=langs.concat(extra);
 var start=td-rg+1,cum={},l,d;langs.forEach(function(x){cum[x]=A.base[x]|0});
 Object.keys(A.by).map(Number).forEach(function(x){if(x<start)for(l in A.by[x])cum[l]=(cum[l]|0)+A.by[x][l]});
 var cols=[];for(d=start;d<=td;d++){var add={},cs={},aT=0,cT=0;
  for(l in(A.by[d]||{}))cum[l]=(cum[l]|0)+A.by[d][l];
  langs.forEach(function(x){add[x]=(A.by[d]&&A.by[d][x])|0;cs[x]=cum[x]|0;aT+=add[x];cT+=cs[x]});
  cols.push({d:d,add:add,cum:cs,addT:aT,cumT:cT})}
 return{td:td,langs:langs,cols:cols,total:cols.length?cols[cols.length-1].cumT:0,gain:cols.reduce(function(a,c){return a+c.addT},0),est:S.o.nve|0}}

/* ---------- grafik batang bertumpuk generik ---------- */
function xlab(c,i,n,td,H,x0,cw,sel){var dd=dDate(c.d),dom=dd.getDate(),show;
 if(n<=14)show=1;else if(n<=31)show=(n-1-i)%3==0;else if(n<=62)show=(n-1-i)%7==0;else show=dom==1&&i<n-4;
 if(!show&&c.d!=sel)return'';
 var tx=n>62&&dom==1?BL[dd.getMonth()]:dom;
 return'<text x='+(x0+cw/2).toFixed(1)+' y='+(H-8)+' text-anchor=middle class="'+(c.d==td?'td':'')+(c.d==sel?' sl':'')+'">'+tx+'</text>'}
function stack(cols,langs,val,sel,td,unit,act){
 var n=cols.length,mx=Math.max(1,Math.max.apply(null,cols.map(function(c){return langs.reduce(function(a,l){return a+val(c,l)},0)}))),ny=nice(mx),step=ny[0],ym=ny[1],
  W=340,H=190,pl=36,pr=4,pt=10,pb=24,cw=(W-pl-pr)/n,chh=H-pt-pb,Y=function(v){return pt+chh-v/ym*chh},g='',bars='',lab='';
 for(var v=0;v<=ym;v+=step)g+='<line x1='+pl+' x2='+(W-pr)+' y1='+Y(v).toFixed(1)+' y2='+Y(v).toFixed(1)+' stroke="var(--b)" stroke-width='+(v?.6:1)+'></line><text x='+(pl-5)+' y='+(Y(v)+3).toFixed(1)+' text-anchor=end>'+fmt(v)+'</text>';
 cols.forEach(function(c,i){var x0=pl+i*cw,bw=Math.max(2,cw*(n>60?.82:.7)),bx=x0+(cw-bw)/2,yb=Y(0),tot=0;
  if(c.d==sel)bars+='<rect x='+x0.toFixed(1)+' y='+(pt-4)+' width='+cw.toFixed(1)+' height='+(chh+4)+' rx=3 style="fill:var(--a);opacity:.13"></rect>';
  langs.forEach(function(l){var q=val(c,l);tot+=q;var hh=q/ym*chh;if(hh>0){yb-=hh;bars+='<rect x='+bx.toFixed(1)+' y='+yb.toFixed(1)+' width='+bw.toFixed(1)+' height='+Math.max(.6,hh).toFixed(1)+' rx='+(n>60?.4:1.2)+' style="fill:'+lgCol(l)+'"></rect>'}});
  bars+='<rect data-a='+act+' data-v='+c.d+' x='+x0.toFixed(1)+' y=0 width='+cw.toFixed(1)+' height='+(H-pb+2)+' style="fill:transparent;cursor:pointer"><title>'+E(dLbl(c.d))+': '+fmt(tot)+' '+unit+'</title></rect>';
  lab+=xlab(c,i,n,td,H,x0,cw,sel)});
 return g+bars+lab}

/* ---------- 1. pertumbuhan kosakata ---------- */
function growth(){try{return growth0()}catch(e){try{console.error('statx growth',e)}catch(_){}return''}}
function growth0(){mig();var S2=series(st.rg,td0()),cols=S2.cols,langs=S2.langs,td=S2.td,cum=st.mode=='cum',n=cols.length;
 var seg='<div class=seg2>'+[14,30,60,90,180].map(function(r){return'<button class="'+(st.rg==r?'on':'')+'" data-a=sxrg data-v='+r+'>'+r+' hr</button>'}).join('')+'</div>',
  md='<div class=seg2>'+[['cum','Akumulasi'],['add','Harian']].map(function(x){return'<button class="'+(st.mode==x[0]?'on':'')+'" data-a=sxmode data-v='+x[0]+'>'+x[1]+'</button>'}).join('')+'</div>',
  head='<b>Pertumbuhan kosakata</b><p class=gsub style="margin:2px 0 6px">Kosakata baru = kartu unik yang pertama kali dibuka &amp; dinilai di Kartu. Tiap kartu dihitung sekali seumur hidup; warna = bahasa.</p>';
 if(!S2.total)return'<div class=card>'+head+'<div class="card empty" style="margin:0"><b>Belum ada kosakata</b>Mulai belajar di tab Kartu — kosakata baru yang kamu buka akan tercatat di sini.</div></div>';
 var sel=cols.some(function(c){return c.d==st.sel})?st.sel:td,c=cols.filter(function(x){return x.d==sel})[0]||cols[n-1],today=cols[n-1],
  avg=S2.gain/n,best=cols.reduce(function(b,x){return x.addT>b.addT?x:b},cols[0]);
 var kp='<div class=kpis><div><b>'+fmt(S2.total)+'</b><small>Total kosakata</small></div><div><b>+'+fmt(S2.gain)+'</b><small>'+n+' hari terakhir</small></div><div><b>'+fmt1(avg)+'</b><small>Baru/hari</small></div><div><b>'+fmt(today.addT)+'</b><small>Baru hari ini</small></div></div>';
 var svg='<svg class=fcsvg viewBox="0 0 340 190" role=img aria-label="Grafik '+(cum?'akumulasi':'penambahan harian')+' kosakata '+n+' hari terakhir, per bahasa">'+
  stack(cols,langs,cum?function(c,l){return c.cum[l]}:function(c,l){return c.add[l]},sel,td,cum?'kosakata':'kata baru','sxsel')+'</svg>';
 var leg='<div class=leg>'+langs.map(function(l){return'<span><i style="background:'+lgCol(l)+'"></i>'+E(lgNm(l))+'</span>'}).join('')+'</div>';
 var rows=langs.filter(function(l){return c.cum[l]>0||c.add[l]>0}),lm=Math.max(1,Math.max.apply(null,rows.map(function(l){return cum?c.cum[l]:c.add[l]})));
 var det='<div class=fdet><div class=fdh><b>'+E(dLbl(sel))+(sel==td?' · hari ini':'')+'</b><span>'+fmt(c.cumT)+' total'+(c.addT?' · +'+fmt(c.addT):'')+'</span></div>'+
  (rows.length?rows.map(function(l){var v=cum?c.cum[l]:c.add[l];return'<div class=lgb style="--lc:'+lgCol(l)+'"><em>'+E(lgNm(l))+'</em><span class=tr><i style="width:'+(v/lm*100).toFixed(1)+'%"></i></span><b>'+(cum?fmt(c.cum[l])+(c.add[l]?' <small class=sxup>+'+fmt(c.add[l])+'</small>':''):'+'+fmt(c.add[l])+' <small>dari '+fmt(c.cum[l])+'</small>')+'</b></div>'}).join(''):'<small>Belum ada kosakata pada hari ini.</small>')+
  (S2.gain?'<small style="display:block;margin-top:8px">Hari tersubur dalam periode ini: '+E(dLbl(best.d))+' (+'+fmt(best.addT)+').</small>':'')+'</div>';
 var note=S2.est?'<p class=gsub style="margin:8px 0 0">Riwayat sebelum v7.119 diperkirakan dari catatan lama (bisa termasuk Grammar); kosakata lama tanpa tanggal masuk garis dasar.</p>':'';
 return'<div class=card>'+head+seg+md+kp+svg+leg+det+note+'</div>'}

/* ---------- ringkasan periode ---------- */
function periodStats(from,to,newBy){var rv=0,lp=0,act=0,nw=0;
 for(var d=from;d<=to;d++){var x=S.lg[d];if(x&&(x[0]|0)>0){rv+=x[0]|0;lp+=x[1]|0;act++}nw+=newBy[d]|0}
 return{rv:rv,acc:rv?(1-lp/rv)*100:null,act:act,nw:nw}}
function newByDay(){var m=nvk(),o={};for(var k in m)if(m[k]>0)o[m[k]]=(o[m[k]]|0)+1;return o}
function dCls(a,b){return a==null||b==null||Math.abs(a-b)<.5?'':a>b?'up':'dn'}
function dTxt(a,b,pct){if(a==null||b==null)return'—';var d=a-b;if(Math.abs(d)<.5)return'±0';return(d>0?'▲ +':'▼ −')+fmt1(Math.abs(d))+(pct?' pt':'')}
function delta(a,b,pct){if(a==null||b==null)return'<span class="sxd">—</span>';var d=a-b;if(Math.abs(d)<(pct?.5:.5))return'<span class="sxd">±0</span>';
 return'<span class="sxd '+(d>0?'up':'dn')+'">'+(d>0?'▲ +':'▼ −')+fmt1(Math.abs(d))+(pct?' pt':'')+'</span>'}
function week(){try{var td=td0(),nb=newByDay(),a=periodStats(td-6,td,nb),b=periodStats(td-13,td-7,nb);
 if(!a.rv&&!b.rv&&!a.nw&&!b.nw)return'';
 var cell=function(t,v,p,dl){return'<div><b>'+v+'</b><small>'+t+'</small>'+dl+'<small style="opacity:.8">lalu '+p+'</small></div>'};
 return'<div class=card><b>7 hari terakhir vs 7 hari sebelumnya</b><div class=kpis style="margin:8px 0 0">'+
  cell('Ulasan',fmt(a.rv),fmt(b.rv),delta(a.rv,b.rv))+cell('Kosakata baru',fmt(a.nw),fmt(b.nw),delta(a.nw,b.nw))+
  cell('Benar',a.acc==null?'—':Math.round(a.acc)+'%',b.acc==null?'—':Math.round(b.acc)+'%',delta(a.acc,b.acc,1))+cell('Hari aktif',a.act+'/7',b.act+'/7',delta(a.act,b.act))+'</div></div>'}catch(e){return''}}

/* ---------- 2. retensi / akurasi ---------- */
function accSeries(rg,td){var out=[];for(var d=td-rg+1;d<=td;d++){var x=S.lg[d],n=x?x[0]|0:0,l=x?x[1]|0:0,rn=0,rl=0;
  for(var e=d-6;e<=d;e++){var y=S.lg[e];if(y){rn+=y[0]|0;rl+=y[1]|0}}
  out.push({d:d,n:n,l:l,acc:n>=5?(1-l/n)*100:null,ma:rn>=10?(1-rl/rn)*100:null})}return out}
function ret(){var td=td0(),rg=st.rt,D1=accSeries(rg,td),vals=D1.map(function(x){return x.acc}).concat(D1.map(function(x){return x.ma})).filter(function(v){return v!=null});
 var seg='<div class=seg2>'+[30,60,90,180].map(function(r){return'<button class="'+(st.rt==r?'on':'')+'" data-a=sxrt data-v='+r+'>'+r+' hr</button>'}).join('')+'</div>',
  head='<div class=card><b>📉 Retensi (persentase benar)</b><p class=gsub style="margin:2px 0 6px">Garis = rata-rata 7 hari; titik = harian (min. 5 ulasan). Zona hijau 80–90% = sasaran SRS yang sehat.</p>'+seg;
 if(vals.length<2)return head+'<div class="card empty" style="margin:0"><b>Belum cukup data</b>Butuh beberapa hari ulasan.</div></div>';
 var lo=Math.max(0,Math.floor((Math.min.apply(null,vals.concat([80]))-5)/10)*10),hi=100,W=340,H=170,pl=30,pr=6,pt=8,pb=22,n=D1.length,cw=(W-pl-pr)/n,chh=H-pt-pb,Y=function(v){return pt+chh-(v-lo)/(hi-lo)*chh},X=function(i){return pl+i*cw+cw/2};
 var g='';for(var v=lo;v<=hi;v+=10)g+='<line x1='+pl+' x2='+(W-pr)+' y1='+Y(v).toFixed(1)+' y2='+Y(v).toFixed(1)+' stroke="var(--b)" stroke-width=.6></line><text x='+(pl-5)+' y='+(Y(v)+3).toFixed(1)+' text-anchor=end>'+v+'%</text>';
 var band='<rect x='+pl+' y='+Y(90).toFixed(1)+' width='+(W-pl-pr)+' height='+(Y(80)-Y(90)).toFixed(1)+' style="fill:var(--s2);opacity:.14"></rect>',
  sel=D1.some(function(x){return x.d==st.rsel})?st.rsel:td,dots='',lab='',path='',run=[];
 D1.forEach(function(x,i){if(x.d==sel)dots+='<rect x='+(pl+i*cw).toFixed(1)+' y='+(pt-4)+' width='+cw.toFixed(1)+' height='+(chh+4)+' rx=3 style="fill:var(--a);opacity:.13"></rect>';
  if(x.acc!=null)dots+='<circle cx='+X(i).toFixed(1)+' cy='+Y(x.acc).toFixed(1)+' r='+(n>90?1.3:2)+' style="fill:var(--a);opacity:.4"></circle>';
  if(x.ma!=null)run.push(X(i).toFixed(1)+','+Y(x.ma).toFixed(1));else if(run.length){path+='<polyline points="'+run.join(' ')+'" fill=none stroke="var(--a)" stroke-width=2 stroke-linejoin=round stroke-linecap=round></polyline>';run=[]}
  dots+='<rect data-a=sxrsel data-v='+x.d+' x='+(pl+i*cw).toFixed(1)+' y=0 width='+cw.toFixed(1)+' height='+(H-pb+2)+' style="fill:transparent;cursor:pointer"><title>'+E(dLbl(x.d))+': '+(x.acc==null?'sedikit ulasan':Math.round(x.acc)+'% benar')+'</title></rect>';
  lab+=xlab({d:x.d},i,n,td,H,pl+i*cw,cw,sel)});
 if(run.length)path+=(run.length>1?'<polyline points="'+run.join(' ')+'" fill=none stroke="var(--a)" stroke-width=2 stroke-linejoin=round stroke-linecap=round></polyline>':'<circle cx="'+run[0].split(',')[0]+'" cy="'+run[0].split(',')[1]+'" r=2.5 style="fill:var(--a)"></circle>');
 var svg='<svg class=fcsvg viewBox="0 0 340 170" role=img aria-label="Grafik persentase benar '+n+' hari terakhir">'+g+band+dots+path+lab+'</svg>';
 var cur=periodStats(td-29,td,{}),prv=periodStats(td-59,td-30,{}),bestD=D1.filter(function(x){return x.acc!=null}).sort(function(a,b){return b.acc-a.acc||b.n-a.n})[0],x=D1.filter(function(y){return y.d==sel})[0];
 var kp='<div class=kpis style="grid-template-columns:repeat(3,1fr)"><div><b>'+(cur.acc==null?'—':Math.round(cur.acc)+'%')+'</b><small>Benar 30 hari</small></div><div><b class="sxv '+dCls(cur.acc,prv.acc)+'">'+dTxt(cur.acc,prv.acc,1)+'</b><small>vs 30 hari sebelumnya</small></div><div><b>'+(bestD?Math.round(bestD.acc)+'%':'—')+'</b><small>Hari terbaik'+(bestD?' · '+dDate(bestD.d).getDate()+' '+BL[dDate(bestD.d).getMonth()]:'')+'</small></div></div>';
 var det='<div class=fdet><div class=fdh><b>'+E(dLbl(sel))+'</b><span>'+(x&&x.n?x.n+' ulasan':'tidak ada ulasan')+'</span></div><small>'+(x&&x.n?(x.acc==null?'Terlalu sedikit ulasan untuk persentase.':Math.round(x.acc)+'% benar · '+x.l+' lupa')+(x.ma!=null?' · rata-rata 7 hari '+Math.round(x.ma)+'%':''):'—')+'</small></div>';
 var tip=cur.acc==null?'':cur.acc<80?'<p class=gsub style="margin:8px 0 0">Persentase di bawah 80%: pertimbangkan menurunkan kartu baru/hari agar ulasan tidak menumpuk.</p>':cur.acc>92?'<p class=gsub style="margin:8px 0 0">Di atas 92%: kamu bisa menambah kartu baru/hari atau menaikkan interval.</p>':'';
 return head+kp+svg+det+tip+'</div>'}

/* ---------- 3. komposisi kartu per bahasa ---------- */
function compData(byPos){var T={},mk=function(l){return T[l]||(T[l]={tot:0,m:0,y:0,l:0,n:0})},srs=S.srs,P=S.p;
 for(var i=0;i<D.C.length;i++){var c=D.C[i],id=c[0];for(var l in c[3]){var es=c[3][l];for(var j=0;j<es.length;j++){var k=ik(id,l)+(j>0?'~'+j:''),b=mk(byPos?c[1]:l),r=srs[k];b.tot++;
  if(r&&r.t){if(r.t==2)(r.i>=21?b.m++:b.y++);else b.l++}else if(P[k]==2)b.m++;else b.n++}}}
 return T}
function comp(){var T=compData(),ls=order().filter(function(l){return T[l]&&T[l].tot}),A={tot:0,m:0,y:0,l:0,n:0};
 ls.forEach(function(l){for(var k in A)A[k]+=T[l][k]});
 var bar=function(b,h){var t=b.tot||1;return'<div class=bar style="height:'+h+'px">'+[['m','var(--s2)'],['y','var(--k1)'],['l','var(--s1)']].map(function(z){return'<i style="width:'+(b[z[0]]/t*100).toFixed(2)+'%;background:'+z[1]+'"></i>'}).join('')+'</div>'},
  pc=function(b){return Math.round((b.tot-b.n)/(b.tot||1)*100)};
 return'<div class=card><b>🧩 Komposisi kartu per bahasa</b><p class=gsub style="margin:2px 0 8px">Seluruh kosakata di aplikasi (tanpa filter). Bagian abu-abu = belum pernah dikenalkan.</p>'+
  '<div style="margin:0 0 10px"><div class=sxrow><b>Semua bahasa</b><span>'+fmt(A.tot-A.n)+' / '+fmt(A.tot)+' dikenalkan · '+pc(A)+'%</span></div>'+bar(A,12)+'</div>'+
  ls.map(function(l){var b=T[l];return'<div class=sxlg style="--lc:'+lgCol(l)+'"><div class=sxrow><b><i></i>'+E(lgNm(l))+'</b><span>'+fmt(b.tot-b.n)+' / '+fmt(b.tot)+' · '+pc(b)+'%</span></div>'+bar(b,8)+
   '<small>Matang '+fmt(b.m)+' · Muda '+fmt(b.y)+' · Belajar '+fmt(b.l)+' · Belum '+fmt(b.n)+'</small></div>'}).join('')+
  '<div class=leg style="margin-top:8px"><span><i style="background:var(--s2)"></i>Matang/selesai</span><span><i style="background:var(--k1)"></i>Muda</span><span><i style="background:var(--s1)"></i>Belajar</span></div></div>'}

/* ---------- 4. sebaran interval ---------- */
var BK=[[0,0,'Belajar'],[1,1,'1 hr'],[2,3,'2–3'],[4,7,'4–7'],[8,14,'8–14'],[15,30,'15–30'],[31,60,'31–60'],[61,90,'61–90'],[91,180,'91–180'],[181,1e9,'181+']];
function ivl(g){var cnt=BK.map(function(){return 0}),iv=[],learn=0,srs=S.srs,ttl=g===true?'📊 Sebaran interval grammar':'📊 Sebaran interval kosakata';
 for(var k in srs){var c=srs[k];if(!c||!c.t||c.z)continue;if(!!GK[k]!==(g===true))continue;if(c.t!=2){cnt[0]++;learn++;continue}var v=c.i|0;iv.push(v);for(var b=1;b<BK.length;b++)if(v>=BK[b][0]&&v<=BK[b][1]){cnt[b]++;break}}
 var tot=iv.length+learn;if(!tot)return'<div class=card><b>'+ttl+'</b><div class="card empty" style="margin:8px 0 0"><b>Belum ada kartu terjadwal</b>Mulai belajar di tab Kartu.</div></div>';
 iv.sort(function(a,b){return a-b});var med=iv.length?iv[iv.length>>1]:0,avg=iv.length?iv.reduce(function(a,b){return a+b},0)/iv.length:0,done=typeof FC_DONE!='undefined'?FC_DONE:90,dn=iv.filter(function(v){return v>=done}).length;
 var W=340,H=170,pl=6,pr=6,pt=18,pb=26,n=BK.length,cw=(W-pl-pr)/n,chh=H-pt-pb,mx=Math.max.apply(null,cnt.concat([1])),bars='',lab='';
 BK.forEach(function(b,i){var h=cnt[i]/mx*chh,x0=pl+i*cw,bw=cw*.72,col=i==0?'var(--s1)':b[1]<21?'var(--k1)':'var(--s2)';
  bars+='<rect x='+(x0+(cw-bw)/2).toFixed(1)+' y='+(pt+chh-h).toFixed(1)+' width='+bw.toFixed(1)+' height='+Math.max(cnt[i]?1.5:0,h).toFixed(1)+' rx=3 style="fill:'+col+'"><title>'+b[2]+': '+cnt[i]+' kartu</title></rect>';
  if(cnt[i])bars+='<text x='+(x0+cw/2).toFixed(1)+' y='+(pt+chh-h-4).toFixed(1)+' text-anchor=middle style="font-weight:700;fill:var(--t)">'+fmt(cnt[i])+'</text>';
  lab+='<text x='+(x0+cw/2).toFixed(1)+' y='+(H-9)+' text-anchor=middle>'+b[2]+'</text>'});
 return'<div class=card><b>'+ttl+'</b><p class=gsub style="margin:2px 0 6px">Berapa lama jeda ulasan berikutnya (hari). Makin ke kanan = hafalan makin kuat.</p>'+
  '<div class=kpis><div><b>'+fmt(tot)+'</b><small>Kartu terjadwal</small></div><div><b>'+fmt(med)+' hr</b><small>Median interval</small></div><div><b>'+fmt1(avg)+' hr</b><small>Rata-rata</small></div><div><b>'+fmt(dn)+'</b><small>Interval ≥ '+done+' hr</small></div></div>'+
  '<svg class=fcsvg viewBox="0 0 340 170" role=img aria-label="Histogram interval kartu">'+bars+lab+'<line x1='+pl+' x2='+(W-pr)+' y1='+(pt+chh)+' y2='+(pt+chh)+' stroke="var(--b)"></line></svg>'+
  '<div class=leg><span><i style="background:var(--s1)"></i>Belajar</span><span><i style="background:var(--k1)"></i>Muda (&lt; 21 hr)</span><span><i style="background:var(--s2)"></i>Matang (≥ 21 hr)</span></div></div>'}

/* ---------- 5. pola mingguan ---------- */
function wkd(){var td=td0(),W=12,from=td-W*7+1,nb=newByDay(),rv=[0,0,0,0,0,0,0],nw=[0,0,0,0,0,0,0],cn=[0,0,0,0,0,0,0],any=0;
 for(var d=from;d<=td;d++){var w=dDate(d).getDay(),x=S.lg[d];cn[w]++;if(x){rv[w]+=x[0]|0;any+=x[0]|0}nw[w]+=nb[d]|0}
 if(!any)return'<div class=card><b>📅 Pola belajar mingguan</b><div class="card empty" style="margin:8px 0 0"><b>Belum cukup data</b>Belajar beberapa hari dulu.</div></div>';
 var avR=rv.map(function(v,i){return v/(cn[i]||1)}),avN=nw.map(function(v,i){return v/(cn[i]||1)}),ord=[1,2,3,4,5,6,0],names=['Min','Sen','Sel','Rab','Kam','Jum','Sab'],
  mx=Math.max.apply(null,avR.concat([1])),ny=nice(mx),ym=ny[1],Wd=340,H=170,pl=30,pr=6,pt=10,pb=24,cw=(Wd-pl-pr)/7,chh=H-pt-pb,Y=function(v){return pt+chh-v/ym*chh},g='',bars='',lab='';
 var best=ord.reduce(function(b,w){return avR[w]>avR[b]?w:b},ord[0]),low=ord.reduce(function(b,w){return avR[w]<avR[b]?w:b},ord[0]);
 for(var v=0;v<=ym;v+=ny[0])g+='<line x1='+pl+' x2='+(Wd-pr)+' y1='+Y(v).toFixed(1)+' y2='+Y(v).toFixed(1)+' stroke="var(--b)" stroke-width='+(v?.6:1)+'></line><text x='+(pl-5)+' y='+(Y(v)+3).toFixed(1)+' text-anchor=end>'+fmt(v)+'</text>';
 ord.forEach(function(w,i){var x0=pl+i*cw,bw=cw*.62,h=avR[w]/ym*chh,isw=w==0||w==6;
  bars+='<rect x='+(x0+(cw-bw)/2).toFixed(1)+' y='+(Y(0)-h).toFixed(1)+' width='+bw.toFixed(1)+' height='+Math.max(avR[w]?1.5:0,h).toFixed(1)+' rx=4 style="fill:var(--a);opacity:'+(w==best?1:.62)+'"><title>'+HF[w]+': rata-rata '+fmt1(avR[w])+' ulasan, '+fmt1(avN[w])+' kosakata baru</title></rect>';
  if(avR[w]>0)bars+='<text x='+(x0+cw/2).toFixed(1)+' y='+(Y(0)-h-4).toFixed(1)+' text-anchor=middle style="font-weight:700;fill:var(--t)">'+fmt(avR[w])+'</text>';
  lab+='<text x='+(x0+cw/2).toFixed(1)+' y='+(H-8)+' text-anchor=middle class="'+(isw?'wk':'')+(w==best?' sl':'')+'">'+names[w]+'</text>'});
 return'<div class=card><b>📅 Pola belajar mingguan</b><p class=gsub style="margin:2px 0 6px">Rata-rata ulasan per hari dalam seminggu, '+W+' minggu terakhir (hari kosong dihitung 0).</p>'+
  '<svg class=fcsvg viewBox="0 0 340 170" role=img aria-label="Rata-rata ulasan per hari dalam seminggu">'+g+bars+lab+'</svg>'+
  '<div class=kpis style="grid-template-columns:repeat(2,1fr);margin-top:8px"><div><b>'+HF[best]+'</b><small>Paling rajin · rata-rata '+fmt1(avR[best])+' ulasan</small></div><div><b>'+HF[low]+'</b><small>Paling sepi · rata-rata '+fmt1(avR[low])+' ulasan</small></div></div>'+
  '<div class=sxwn>'+ord.map(function(w,i){return'<span><em>'+names[w]+'</em><b>'+fmt1(avN[w])+'</b></span>'}).join('')+'</div><small class=gsub>Angka di atas = rata-rata kosakata baru per hari.</small></div>'}

/* ---------- 6. progres per level ---------- */
function lvRank(s){var m=/^N(\d)$/.exec(s);if(m)return 10-m[1];m=/(\d+)/.exec(s);if(m&&/HSK/i.test(s))return +m[1];return s}
function lvCmp(a,b){var x=lvRank(a),y=lvRank(b);return typeof x=='number'&&typeof y=='number'?x-y:String(x).localeCompare(String(y),undefined,{numeric:true})}
function lvlData(){var T={},srs=S.srs,P=S.p;
 for(var i=0;i<D.C.length;i++){var c=D.C[i],id=c[0];for(var l in c[3]){var es=c[3][l];for(var j=0;j<es.length;j++){var lv=es[j][3]||'—',k=ik(id,l)+(j>0?'~'+j:''),b=((T[l]||(T[l]={}))[lv]||(T[l][lv]={tot:0,m:0,y:0,l:0,n:0})),r=srs[k];b.tot++;
  if(r&&r.t){if(r.t==2)(r.i>=21?b.m++:b.y++);else b.l++}else if(P[k]==2)b.m++;else b.n++}}}
 return T}
function lvl(){var T=lvlData(),ls=order().filter(function(l){return T[l]});
 var intro=function(l){var a=0;for(var v in T[l])a+=T[l][v].tot-T[l][v].n;return a};
 if(!st.lv||!T[st.lv])st.lv=ls.slice().sort(function(a,b){return intro(b)-intro(a)})[0]||'';
 var chips='<div class=chips>'+ls.map(function(l){return'<button class="chip'+(st.lv==l?' on':'')+'" data-a=sxlv data-v='+l+'>'+E(lgNm(l))+'</button>'}).join('')+'</div>',L=T[st.lv]||{},lvs=Object.keys(L).sort(lvCmp);
 return'<div class=card><b>🎓 Progres per level</b><p class=gsub style="margin:2px 0 6px">Berapa persen kosakata tiap level (HSK / JLPT / CEFR) yang sudah dikenalkan.</p>'+chips+
  lvs.map(function(v){var b=L[v],t=b.tot||1,p=Math.round((b.tot-b.n)/t*100);
   return'<div class=sxlg style="--lc:'+lgCol(st.lv)+'"><div class=sxrow><b>'+E(v)+'</b><span>'+fmt(b.tot-b.n)+' / '+fmt(b.tot)+' · '+p+'%</span></div><div class=bar style="height:8px">'+[['m','var(--s2)'],['y','var(--k1)'],['l','var(--s1)']].map(function(z){return'<i style="width:'+(b[z[0]]/t*100).toFixed(2)+'%;background:'+z[1]+'"></i>'}).join('')+'</div><small>Matang '+fmt(b.m)+' · Muda '+fmt(b.y)+' · Belajar '+fmt(b.l)+'</small></div>'}).join('')+
  '<div class=leg style="margin-top:8px"><span><i style="background:var(--s2)"></i>Matang/selesai</span><span><i style="background:var(--k1)"></i>Muda</span><span><i style="background:var(--s1)"></i>Belajar</span></div></div>'}

/* ---------- 7. pencapaian ---------- */
function ach(){var td=td0(),sk=typeof fcStreak=='function'?fcStreak():{run:0,best:0},days=Object.keys(S.lg).map(Number).filter(function(d){return (S.lg[d][0]|0)>0}).sort(function(a,b){return a-b}),
  rev=0,bestD=0,bestDay=0;days.forEach(function(d){var n=S.lg[d][0]|0;rev+=n;if(n>bestD){bestD=n;bestDay=d}});
 var voc=Object.keys(nvk()).length,defs=[['📚','Kosakata',voc,[25,50,100,250,500,1000,2500,5000,10000]],['🔥','Rentetan terbaik (hari)',sk.best,[3,7,14,30,60,100,200,365]],['✅','Total ulasan',rev,[100,500,1000,2500,5000,10000,25000,50000]],['📆','Hari belajar',days.length,[7,14,30,60,100,200,365]]];
 var kp='<div class=kpis><div><b>'+fmt(voc)+'</b><small>Kosakata dipelajari</small></div><div><b>'+fmt(rev)+'</b><small>Total ulasan</small></div><div><b>'+fmt(bestD)+'</b><small>Rekor ulasan/hari'+(bestD?' · '+dDate(bestDay).getDate()+' '+BL[dDate(bestDay).getMonth()]:'')+'</small></div><div><b>'+days.length+'</b><small>Hari belajar'+(days.length?' · sejak '+dDate(days[0]).getDate()+' '+BL[dDate(days[0]).getMonth()]+' '+dDate(days[0]).getFullYear():'')+'</small></div></div>';
 var sec=defs.map(function(d){var v=d[2],th=d[3],got=th.filter(function(t){return v>=t}),nx=th.filter(function(t){return v<t})[0],prev=got.length?got[got.length-1]:0;
  return'<div class=sxac><div class=sxrow><b>'+d[0]+' '+d[1]+'</b><span>'+fmt(v)+(nx?' → '+fmt(nx):' · semua tercapai')+'</span></div>'+
   '<div class=bar style="height:7px"><i style="width:'+(nx?Math.min(100,(v-prev)/(nx-prev)*100):100).toFixed(1)+'%;background:var(--a)"></i></div>'+
   '<div class=sxbg>'+th.map(function(t){return'<span class="sxb'+(v>=t?' on':'')+'" title="'+fmt(t)+'">'+(v>=t?'🏅':'🔒')+' '+(t>=1000?(t/1000)+'k':t)+'</span>'}).join('')+'</div></div>'}).join('');
 return'<div class=card><b>🏆 Pencapaian</b>'+kp+sec+'</div>'}

/* ---------- v7.120: kerangka tab Statistik + grafik baru ---------- */
var TABS=[['ring','Ringkasan','📊'],['kosa','Kosakata','🌐'],['gram','Grammar','📖'],['anal','Analisis','🔬']];
function tabs(){var h='<div class=sxtabs role=tablist aria-label="Bagian statistik">'+TABS.map(function(t){return'<button role=tab class="'+(st.tab==t[0]?'on':'')+'" data-a=sxtab data-v='+t[0]+' aria-selected='+(st.tab==t[0])+'><span>'+t[2]+'</span><b>'+t[1]+'</b></button>'}).join('')+'</div>';return h}
function pct(a,b){return b?Math.round(a/b*100):0}
function bar3(a,b,c,tot,h,cols){tot=tot||1;return'<div class=bar style="height:'+h+'px">'+[[a,cols[0]],[b,cols[1]],[c,cols[2]]].map(function(z){return'<i style="width:'+(z[0]/tot*100).toFixed(2)+'%;background:'+z[1]+'"></i>'}).join('')+'</div>'}
function donut(parts,mid,sub){var r=42,C=2*Math.PI*r,tot=parts.reduce(function(a,p){return a+p.v},0)||1,off=0,arcs='';
 parts.forEach(function(p){if(p.v<=0)return;var len=p.v/tot*C;arcs+='<circle cx=60 cy=60 r='+r+' fill=none stroke-width=15 stroke="'+p.c+'" stroke-dasharray="'+Math.max(0,len-(parts.length>1?1.2:0)).toFixed(2)+' '+(C-len+(parts.length>1?1.2:0)).toFixed(2)+'" stroke-dashoffset="'+(-off).toFixed(2)+'" transform="rotate(-90 60 60)"><title>'+E(p.l)+': '+fmt(p.v)+'</title></circle>';off+=len});
 return'<svg class=sxdn viewBox="0 0 120 120" role=img aria-label="'+E(sub||'')+'"><circle cx=60 cy=60 r='+r+' fill=none stroke-width=15 stroke="var(--c2)"></circle>'+arcs+'<text x=60 y=58 text-anchor=middle class=dnb>'+E(mid)+'</text><text x=60 y=74 text-anchor=middle class=dns>'+E(sub||'')+'</text></svg>'}
function legRows(parts){return'<div class=sxlr>'+parts.map(function(p){return'<div><i style="background:'+p.c+'"></i><span>'+E(p.l)+'</span><b>'+fmt(p.v)+'</b></div>'}).join('')+'</div>'}

/* status kartu SRS: donut + jatuh tempo 7 hari */
function status(o){var C=['var(--m)','var(--s1)','var(--k1)','var(--s2)'],tot=o.total||0,
  parts=[{l:'Baru',v:o.n,c:'#b4bbcb'},{l:'Belajar',v:o.l,c:'var(--s1)'},{l:'Muda',v:o.y,c:'var(--k1)'},{l:'Matang',v:o.m,c:'var(--s2)'}],seen=tot-o.n,
  mx=Math.max(1,Math.max.apply(null,o.fc)),names=['Hari ini','Besok'];
 var due='<div class=sxdue>'+o.fc.map(function(v,i){var d=td0()+i,dd=dDate(d),nm=i<2?names[i]:['Min','Sen','Sel','Rab','Kam','Jum','Sab'][dd.getDay()];
  return'<div title="'+E(dLbl(d))+': '+v+' kartu jatuh tempo"><b>'+v+'</b><span class=cl><i style="height:'+Math.max(v?4:0,v/mx*100).toFixed(0)+'%"></i></span><small>'+nm+'</small></div>'}).join('')+'</div>';
 return'<div class=card><b>Status kartu</b> <small>· '+fmt(tot)+' kartu aktif di Kartu</small><div class=sxdw>'+donut(parts,pct(seen,tot)+'%','dikenalkan')+legRows(parts)+'</div>'+
  (o.sz?'<small>Ditangguhkan: '+fmt(o.sz)+'</small>':'')+'<p class=sxh>Jatuh tempo 7 hari ke depan</p>'+due+
  '<p class=gsub style="margin:8px 0 0">30 hari terakhir: '+fmt(o.t30)+' ulasan'+(o.t30?' · '+Math.round((1-o.a30/o.t30)*100)+'% benar':'')+'</p></div>'}

/* jenis kata (pengganti dropdown) */
var POSN={N:'Kata benda',A:'Kata sifat',V:'Kata kerja',O:'Lainnya'};
function posCard(){var T=compData(true),ks=['N','V','A','O'].filter(function(k){return T[k]&&T[k].tot}),mx=Math.max.apply(null,ks.map(function(k){return T[k].tot}).concat([1]));
 var nm=function(k){return typeof PN!='undefined'&&PN[k]?PN[k]:POSN[k]||k};
 return'<div class=card><b>🗂️ Jenis kata</b><p class=gsub style="margin:2px 0 8px">Panjang batang = jumlah entri; warna = tahap hafalan.</p>'+
  ks.map(function(k){var b=T[k];return'<div class=sxlg><div class=sxrow><b>'+E(nm(k))+'</b><span>'+fmt(b.tot-b.n)+' / '+fmt(b.tot)+' · '+pct(b.tot-b.n,b.tot)+'%</span></div><div style="width:'+Math.max(18,b.tot/mx*100).toFixed(1)+'%">'+bar3(b.m,b.y,b.l,b.tot,10,['var(--s2)','var(--k1)','var(--s1)'])+'</div></div>'}).join('')+
  '<div class=leg style="margin-top:10px"><span><i style="background:var(--s2)"></i>Matang</span><span><i style="background:var(--k1)"></i>Muda</span><span><i style="background:var(--s1)"></i>Belajar</span><span><i style="background:var(--c2);border:1px solid var(--b)"></i>Belum</span></div></div>'}

/* ---------- grammar ---------- */
function gData(){var by={},lv={};
 for(var i=0;i<D.G.length;i++){var g=D.G[i],id=g[0],l=g[1],v=g[2],p=S.p[id]|0,r=S.srs[id];
  var b=by[l]||(by[l]={tot:0,p:[0,0,0],n:0,le:0,y:0,m:0,seen:0});b.tot++;b.p[p]++;
  var x=(lv[l]||(lv[l]={}))[v]||(lv[l][v]={tot:0,d:0,s:0});x.tot++;if(p==2)x.d++;else if(p==1)x.s++;
  if(r&&r.t){b.seen++;if(r.t==2)(r.i>=21?b.m++:b.y++);else b.le++}else b.n++;
  if(p>0||(r&&r.t)){}}
 return{by:by,lv:lv}}
function gram(){var G=gData(),ls=D.GL.map(function(x){return x[0]}).filter(function(l){return G.by[l]}),A={tot:0,p:[0,0,0],m:0,seen:0,y:0,le:0,n:0};
 ls.forEach(function(l){var b=G.by[l];A.tot+=b.tot;for(var i=0;i<3;i++)A.p[i]+=b.p[i];A.m+=b.m;A.y+=b.y;A.le+=b.le;A.n+=b.n;A.seen+=b.seen});
 var dn=[{l:'Selesai',v:A.p[2],c:'var(--s2)'},{l:'Sedang',v:A.p[1],c:'var(--s1)'},{l:'Belum',v:A.p[0],c:'#b4bbcb'}];
 var h='<div class=card><b>📖 Ringkasan grammar</b><div class=kpis style="margin:8px 0 6px"><div><b>'+fmt(A.tot)+'</b><small>Total topik</small></div><div><b>'+fmt(A.p[2])+'</b><small>Selesai</small></div><div><b>'+fmt(A.p[1])+'</b><small>Sedang</small></div><div><b>'+fmt(A.m)+'</b><small>Kartu matang</small></div></div>'+
  '<div class=sxdw>'+donut(dn,pct(A.p[2]+A.p[1],A.tot)+'%','sudah dikenal')+legRows(dn)+'</div></div>';
 h+='<div class=card><b>🏳️ Grammar per bahasa</b><p class=gsub style="margin:2px 0 4px">Status topik yang kamu tandai (Belum / Sedang / Selesai).</p>'+ls.map(function(l){var b=G.by[l];
  return'<div class=sxlg style="--lc:'+lgCol(l)+'"><div class=sxrow><b><i></i>'+E(lgNm(l))+'</b><span>'+b.p[2]+' selesai · '+b.p[1]+' sedang · '+b.tot+' topik</span></div>'+bar3(b.p[2],b.p[1],b.p[0],b.tot,10,['var(--s2)','var(--s1)','var(--c2)'])+'</div>'}).join('')+
  '<div class=leg style="margin-top:10px"><span><i style="background:var(--s2)"></i>Selesai</span><span><i style="background:var(--s1)"></i>Sedang</span><span><i style="background:var(--c2);border:1px solid var(--b)"></i>Belum</span></div></div>';
 /* matriks bahasa × level */
 h+='<div class=card><b>🧱 Peta level</b><p class=gsub style="margin:2px 0 8px">Persen topik selesai atau sedang dipelajari di tiap level. Makin pekat = makin lengkap.</p><div class=sxmx>'+
  ls.map(function(l){var L=D.GL.filter(function(x){return x[0]==l})[0],lvs=L[3]||Object.keys(G.lv[l]);
   return'<div class=sxmr><em style="--lc:'+lgCol(l)+'">'+E(lgNm(l))+'</em>'+lvs.map(function(v){var x=G.lv[l][v];if(!x)return'<span class=e></span>';var dp=pct(x.d,x.tot),sp=pct(x.d+x.s,x.tot);
    return'<span title="'+E(lgNm(l)+' '+v)+': '+x.d+' selesai, '+x.s+' sedang dari '+x.tot+'" style="--p:'+sp+'%"><small>'+E(v.replace('HSK ','H'))+'</small><b>'+sp+'%</b></span>'}).join('')+'</div>'}).join('')+'</div></div>';
 /* kematangan kartu grammar */
 h+='<div class=card><b>🌱 Kematangan kartu grammar</b><p class=gsub style="margin:2px 0 4px">Dari jadwal ulasan (SRS). Abu-abu = belum pernah diulas.</p>'+ls.filter(function(l){return G.by[l].tot}).map(function(l){var b=G.by[l];
  return'<div class=sxlg style="--lc:'+lgCol(l)+'"><div class=sxrow><b><i></i>'+E(lgNm(l))+'</b><span>'+b.seen+' / '+b.tot+' diulas</span></div>'+bar3(b.m,b.y,b.le,b.tot,10,['var(--s2)','var(--k1)','var(--s1)'])+'</div>'}).join('')+
  '<div class=leg style="margin-top:10px"><span><i style="background:var(--s2)"></i>Matang</span><span><i style="background:var(--k1)"></i>Muda</span><span><i style="background:var(--s1)"></i>Belajar</span></div></div>';
 return h}

var CARDS={ret:ret,comp:comp,ivl:ivl,wkd:wkd,lvl:lvl,ach:ach,pos:posCard,gram:gram,ivg:function(){return ivl(true)}};
function card(id){try{return CARDS[id]()}catch(e){try{console.error('statx',id,e)}catch(_){}return'<div class=card><small>Gagal memuat statistik ini.</small></div>'}}
function act(a,x){
 if(a=='sxtab'){st.tab=x}else if(a=='sxrg'){st.rg=+x;st.sel=0}else if(a=='sxmode'){st.mode=x}else if(a=='sxsel'){st.sel=+x}
 else if(a=='sxrt'){st.rt=+x;st.rsel=0}else if(a=='sxrsel'){st.rsel=+x}else if(a=='sxlv'){st.lv=x}}
window.stx={tabs:tabs,status:status,tab:function(){return st.tab},rec:rec,unrec:unrec,mig:mig,merge:merge,series:series,agg:agg,growth:growth,week:week,card:card,act:act,accSeries:accSeries,periodStats:periodStats,_st:st};
})();
