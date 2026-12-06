/* v7.120: Statistik bertab — tab, donut status, grafik grammar, jenis kata, interval per cakupan */
const fs=require('fs'),vm=require('vm'),path=require('path');
let bad=0;const ck=(c,m)=>{if(!c){bad++;console.log('GAGAL:',m)}};
const src=fs.readFileSync(path.join(__dirname,'..','docs','js','statx.js'),'utf8');
const TD=20000,S={o:{},srs:{},nw:{},lg:{},p:{'g1':2,'g2':1,'g3':0}};
S.srs={'g1':{t:2,i:30},'g2':{t:1,i:0},'v@zh':{t:2,i:5},'w@zh':{t:2,i:100}};
const ctx={S,GK:{g1:1,g2:1,g3:1,g4:1},lang:k=>k.split('@')[1]||'',fcDay:()=>TD,Date,Math,Object,Array,JSON,console,
 D:{L:[['zh','Mandarin','#e11d48']],GL:[['zh','Mandarin','',['HSK 1','HSK 2']],['ja','Jepang','',['N5','N4']]],
  G:[['g1','zh','HSK 1'],['g2','zh','HSK 1'],['g3','zh','HSK 2'],['g4','ja','N5']],C:[['v',"N",'x',{zh:[['a','b','','HSK 1']]}],['w','V','y',{zh:[['a','b','','HSK 1']]}]]},
 PN:{N:'Kata Benda',V:'Kata Kerja'},lgCol:l=>'#000',lgNm:l=>l,dDate:d=>new Date(d*864e5),dLbl:d=>'d'+d,BL:[],HF:[],ik:(a,b)=>a+'@'+b,window:{},esc:s=>s};
ctx.window=ctx;vm.createContext(ctx);vm.runInContext(src,ctx);const stx=ctx.stx;
ck(stx.tab()=='ring','tab awal Ringkasan');
for(const t of['kosa','gram','anal','ring']){stx.act('sxtab',t);ck(stx.tab()==t,'pindah tab '+t);ck(/aria-selected=true/.test(stx.tabs()),'tab aktif ditandai')}
ck((stx.tabs().match(/data-a=sxtab/g)||[]).length==4,'4 tab');
const g=stx.card('gram');ck(!/Gagal memuat/.test(g),'kartu grammar tidak gagal');ck(/Ringkasan grammar/.test(g)&&/Peta level/.test(g)&&/Kematangan/.test(g),'bagian grammar lengkap');
ck(/50%|75%|25%/.test(g),'persen dikenal ada');
const pos=stx.card('pos');ck(!/Gagal memuat/.test(pos)&&/Kata Benda/.test(pos)&&/Kata Kerja/.test(pos),'jenis kata');
const ig=stx.card('ivg'),iv=stx.card('ivl');ck(/interval grammar/.test(ig)&&/interval kosakata/.test(iv),'judul interval per cakupan');
ck(!/Gagal memuat/.test(ig+iv),'interval tidak gagal');
const st=stx.status({n:5,l:2,y:3,m:4,sz:0,fc:[1,2,3,0,0,0,9],t30:10,a30:2,total:14});ck(/Status kartu/.test(st)&&(st.match(/class=cl/g)||[]).length==7,'status: donut + 7 hari');
const e=stx.status({n:0,l:0,y:0,m:0,sz:0,fc:[0,0,0,0,0,0,0],t30:0,a30:0,total:0});ck(/0%/.test(e),'status kosong aman');
console.log(bad?'GAGAL: '+bad:'statx_tab ok');process.exit(bad?1:0);
