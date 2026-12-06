/* v7.124: pencatatan S.bx, kartu statistik hafalan (hfl/hflm/wtc), tombol dock (sxBtns/sxNote) */
const fs=require('fs'),vm=require('vm'),path=require('path');
let bad=0;const ck=(c,m)=>{if(!c){bad++;console.log('GAGAL:',m)}};
const J=f=>fs.readFileSync(path.join(__dirname,'..','docs','js',f),'utf8');
const TD=20000,NOW=TD*864e5+5*36e5;
const S={o:{},srs:{},nw:{},lg:{},p:{},bx:{}};
const K={'a':['a','N',0,{de:[['Hund','',0,'A1']]}],'b':['b','V',0,{ja:[['食べる','たべる',0,'N5']]}]};
const ctx={S,GK:{g1:[0,'de','A1',0,'Dativ']},K,lang:k=>{const i=String(k).indexOf('@');return i<0?'':k.slice(i+1)},base:k=>String(k).split('@')[0],ent:()=>0,fcDay:()=>TD,Date,Math,Object,Array,JSON,console,
 D:{L:[['de','Jerman'],['ja','Jepang']],C:[]},lgCol:l=>'#000',lgNm:l=>l,LN:{de:'Jerman',ja:'Jepang'},dDate:d=>new Date(d*864e5),dLbl:d=>'d'+d,BL:[],HF:[],ik:(a,b)=>a+'@'+b,
 fcFr:'id',fcSt:(v,d)=>d,fcDay:t=>TD,fresh:()=>({t:0,s:0,e:250,i:0,d:0,l:0,r:0}),fcCalc:(c,r)=>({t:2,i:3,d:TD+3,e:250}),fcFmt:ms=>Math.round(ms/6e4)+' menit',fcFmtD:d=>d+' hari',esc:s=>String(s),window:{}};
ctx.window=ctx;vm.createContext(ctx);
vm.runInContext(J('statx.js')+'\n'+J('srsx.js')+'\nthis.X={sxLog,sxUnlog,sxMsg,sxBtns,sxNote,sxTag,sxToggle,sxOpen,sxOk};',ctx);
const X=ctx.X,stx=ctx.stx;
// 1) log & undo
X.sxLog(5,TD);X.sxLog(5,TD);X.sxLog(3,TD);ck(S.bx[TD][4]==2&&S.bx[TD][2]==1,'log menambah indeks r-1');
X.sxUnlog(5,TD);ck(S.bx[TD][4]==1,'undo mengurangi');X.sxUnlog(5,TD);X.sxUnlog(3,TD);ck(!S.bx[TD],'hari kosong dihapus');
X.sxLog(9,TD);X.sxLog(0,TD);ck(!S.bx[TD],'r di luar 1–8 diabaikan');
X.sxLog(1,TD-500);X.sxLog(1,TD);ck(!S.bx[TD-500],'data > 400 hari dipangkas');
// 2) kartu statistik: kosong -> pesan; berisi -> bagian utama
S.bx={};let h=stx.card('hfl');ck(/Belum ada data tombol/.test(h),'hfl kosong');ck(stx.card('hflm')==='','hflm kosong tanpa data');ck(/Tidak ada kartu dalam pengawasan/.test(stx.card('wtc')),'wtc kosong');
S.bx[TD]=[3,2,10,4,5,2,3,1];S.bx[TD-1]=[1,0,2,0,0,0,0,0];
S.srs['a@de']={t:2,i:4,d:TD+1,w:'f',cf:2};S.srs['b@ja']={t:2,i:2,d:TD+3,w:'i',pa:1};S.srs['g1']={t:2,i:3,d:TD,cf:1};S.srs['a@zz']={t:2,i:3,d:TD,w:'i',z:1};
h=stx.card('hfl');ck(/Kondisi hafalan/.test(h)&&/Sulit di arah ini/.test(h)&&/Salah artikel/.test(h)&&/<svg/.test(h)&&!/NaN|undefined/.test(h),'hfl isi');
ck(h.indexOf('data-a=sxbsel')>0,'hari bisa diketuk');
stx.act('sxbr',7);stx.act('sxbsel',TD);h=stx.card('hfl');ck(/d20000/.test(h),'rincian hari terpilih');
let w=stx.card('wtc');ck(/3<\/b><small>Kartu/.test(w)&&/Hund/.test(w)&&/食べる/.test(w)&&/Dativ/.test(w)&&!/NaN|undefined/.test(w),'wtc isi 3 kartu (ditangguhkan tidak dihitung)');
ck(/ucap/.test(w),'wtc menandai uji ucap');
let m=stx.card('hflm');ck(/7 hari/.test(m)&&/kartu dalam pengawasan/.test(m)&&m.indexOf('data-a=sxtab')>0,'hflm ringkas');
// 3) dock
S.o.fbm="x";S.o.fbo=1;let c={t:2,i:5,d:TD+5,r:3};
let d=X.sxBtns(c,'a@de',null,NOW);ck((d.match(/data-a=fcans/g)||[]).length==8,'8 tombol (nomina de)');ck(/aria-expanded=true/.test(d)&&/fsxq/.test(d),'terbuka default + tombol ?');
d=X.sxBtns(c,'b@ja',null,NOW);ck((d.match(/data-a=fcans/g)||[]).length==7,'7 tombol (bukan nomina)');
X.sxToggle('fcsxt');d=X.sxBtns(c,'a@de',null,NOW);ck((d.match(/data-a=fcans/g)||[]).length==4&&/aria-expanded=false/.test(d)&&/pilihan/.test(d),'terlipat: 4 tombol');
X.sxToggle('fcsxt');X.sxToggle('fcsxq');d=X.sxBtns(c,'a@de',null,NOW);ck(/class=fsxl/.test(d)&&/fcsxst/.test(d),'legenda tampil');
S.o.fbm='c';d=X.sxBtns(c,'a@de',null,NOW);ck((d.match(/data-a=fcans/g)||[]).length==4&&!/fsxh/.test(d),'klasik: 4 tombol saja');S.o.fbm='x';
// 4) catatan & pesan
ctx.fcFr='id';S.srs['x']={t:2,w:'i',pa:2,cf:1,ar:1};let nt=X.sxNote('x');ck((nt.match(/class="fsxi/g)||[]).length==3&&/sisa 2×/.test(nt),'catatan 3 item');
ctx.fcFr='fo';nt=X.sxNote('x');ck((nt.match(/class="fsxi/g)||[]).length==1,'arah asing: hanya Tertukar');
ck(/Tertukar/.test(X.sxMsg(7,{i:7},NOW))&&X.sxMsg(3,{},NOW)==='','pesan tombol');ck(/🗣/.test(X.sxTag({t:2,w:'i',pa:1})),'tag');
console.log(bad?'ADA GAGAL ('+bad+')':'test_hafalan_ui OK');process.exit(bad?1:0);
