/* v7.119: statx — pencatatan kosakata baru unik, migrasi, deret akumulatif, undo, gabung */
const fs=require('fs'),vm=require('vm'),path=require('path');
let bad=0;const ck=(c,m)=>{if(!c){bad++;console.log('GAGAL:',m)}};
const src=fs.readFileSync(path.join(__dirname,'..','docs','js','statx.js'),'utf8');
function mk(){const S={o:{},srs:{},nw:{},lg:{},p:{}},TD=20000;
 const ctx={S,GK:{'g|x':1},lang:k=>{const i=k.indexOf('@');return i<0?'':k.slice(i+1)},fcDay:()=>TD,Date,Math,Object,Array,JSON,console,
  D:{L:[['zh','Mandarin','#e11d48'],['ja','Jepang','#7c3aed'],['de','Jerman','#0d9488']],C:[]},lgCol:l=>'#000',lgNm:l=>l,dDate:d=>new Date(d*864e5),dLbl:d=>'d'+d,BL:[],HF:[],ik:(a,b)=>a+'@'+b,window:{}};
 ctx.window=ctx;vm.createContext(ctx);vm.runInContext(src,ctx);return{S,stx:ctx.stx,TD}}
{const{S,stx,TD}=mk();
 ck(stx.rec('a@zh',TD)==1,'rec pertama');ck(stx.rec('a@zh',TD)==0,'kartu sama tidak dihitung dua kali');
 ck(stx.rec('b@ja',TD)==1,'rec bahasa lain');
 stx.unrec('b@ja');ck(!('b@ja' in S.nvk),'unrec');ck(stx.rec('b@ja',TD)==1,'rec lagi setelah undo');
 const s=stx.series(14,TD);ck(s.cols.length==14&&s.cols[13].d==TD,'14 kolom berakhir hari ini');
 ck(s.total==2&&s.gain==2,'total/gain '+s.total+'/'+s.gain);ck(s.cols[13].add.zh==1&&s.cols[13].add.ja==1,'add hari ini per bahasa');}
{const{S,stx,TD}=mk();
 /* kartu lama: 3 zh + 1 ja punya jadwal; catatan lama S.nw: zh hari TD-1 = 2, TD-3 = 5 (lebih banyak dari kartu: grammar ikut) */
 S.srs={'a@zh':{t:2},'b@zh':{t:1},'c@zh':{t:2},'d@ja':{t:2},'g|x':{t:2},'e@zh':{}};S.nw[TD-1]={zh:2};S.nw[TD-3]={zh:5,ja:1};
 const n=stx.mig();ck(S.o.nvm==1,'flag migrasi');ck(Object.keys(S.nvk).length==4,'grammar & kartu tanpa jadwal tidak dicatat: '+Object.keys(S.nvk).length);
 const s=stx.series(14,TD);ck(s.total==4,'total setelah migrasi '+s.total);
 const by=d=>s.cols.find(c=>c.d==d);ck(by(TD-1).add.zh==2,'zh TD-1 = 2');ck(by(TD-3).add.zh==1&&by(TD-3).add.ja==1,'sisa kartu mengisi hari lebih lama, tidak melebihi jumlah kartu');
 ck(stx.mig()==0,'migrasi sekali saja');
 /* akumulasi menaik & tidak pernah turun */
 let ok=true;for(let i=1;i<s.cols.length;i++)if(s.cols[i].cumT<s.cols[i-1].cumT)ok=false;ck(ok,'akumulasi monoton');
 ck(s.cols[13].cumT==s.total,'kolom terakhir = total');
 /* rentang yang memotong riwayat: garis dasar memuat semua sebelum rentang */
 const s2=stx.series(2,TD);ck(s2.cols[0].cumT==4-0&&s2.total==4,'garis dasar rentang pendek '+s2.cols[0].cumT);
 /* kartu yang dikenal setelah migrasi tidak dihitung ulang meski dilupakan */
 delete S.srs['a@zh'];ck(stx.rec('a@zh',TD)==0,'lupa lalu belajar lagi tidak dihitung baru');}
{const{S,stx}=mk();const A={nvk:{x:5,y:9}};stx.merge(A,{x:3,y:12,z:0});ck(A.nvk.x==3&&A.nvk.y==9&&A.nvk.z==0,'merge: hari paling awal menang');
 stx.merge(A,null);ck(true,'merge null aman');}
{const{S,stx,TD}=mk();S.lg[TD]=[10,2];S.lg[TD-1]=[20,2];const p=stx.periodStats(TD-1,TD,{});ck(p.rv==30&&p.act==2&&Math.round(p.acc)==87,'periodStats '+JSON.stringify(p));
 const a=stx.accSeries(3,TD);ck(a.length==3&&a[2].acc==80&&a[1].acc==90,'accSeries');}
console.log(bad?'GAGAL: '+bad:'statx ok');process.exit(bad?1:0);
