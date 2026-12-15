/* Evaluasi tahap 2 (v7.145): seberapa berguna saran pengganti «fungsi sama, level lebih rendah» untuk Adaptasi Level. Jalankan dari folder vortaro: node tools/tx_eval_adapt.js. Hasil: cakupan 25-62%, kualitas campur -> TIDAK dipasang. */
const fs=require('fs'),vm=require('vm');
const s=fs.readFileSync('docs/js/data.js','utf8');
const ctx={};vm.createContext(ctx);vm.runInContext(s+';this.D=D;this.TX=TX;',ctx);const {D,TX}=ctx;
const LV={ja:['N5','N4','N3','N2','N1'],zh:['HSK 1','HSK 2','HSK 3','HSK 4','HSK 5','HSK 6','HSK 7-9'],en:['A1','A2','B1','B2','C1','C2'],de:['A1','A2','B1','B2','C1','C2'],nl:['A1','A2','B1','B2','C1','C2'],eo:['A1','A2','B1','B2','C1','C2']};
const SKIP=/^fn\.(particle|class|wordform|verbform|case|noun|pronoun|number|sound|wordclass|adjdecl|syntax|sentence|writing|variety|idiom|prep|inflection|article|er|address|nonfinite|participle)/;
let t0=process.hrtime.bigint();
const fnOf=g=>TX.G[g[0]][1].split(' ').filter(x=>x.startsWith('fn.'));
const byLeaf={};D.G.forEach(g=>{fnOf(g).forEach(t=>{(byLeaf[g[1]+'|'+t]||(byLeaf[g[1]+'|'+t]=[])).push(g)})});
const ms=Number(process.hrtime.bigint()-t0)/1e6;console.log('index ms',ms.toFixed(1));
for(const L in LV){const lv=LV[L];const cards=D.G.filter(g=>g[1]==L);let tot=0,sub=0,skip=0;
 for(let T=1;T<lv.length-1;T++){ // target idx T-1 (rank T)
  cards.filter(g=>lv.indexOf(g[2])>=T).forEach(g=>{tot++;const f=fnOf(g)[0];if(SKIP.test(f)){skip++;return}
   const alt=fnOf(g).flatMap(t=>byLeaf[L+'|'+t]||[]).filter(a=>a!==g&&lv.indexOf(a[2])<T&&/pri\.(core|common)/.test(TX.G[a[0]][1]));
   if(alt.length)sub++})}
 console.log(L,'item-di-atas-level(simulasi)',tot,'skip(non-substitusi)',skip,'punya pengganti level-aman',sub,(sub/(tot-skip)*100).toFixed(0)+'%')}
console.log('--- contoh ---');
function show(L,T,n){const lv=LV[L];const cards=D.G.filter(g=>g[1]==L&&lv.indexOf(g[2])>=T);let i=0;
 for(const g of cards.filter((_,j)=>j%Math.ceil(cards.length/n)==0)){const fs_=fnOf(g);if(SKIP.test(fs_[0]))continue;
  const exact=fs_.flatMap(t=>byLeaf[L+'|'+t]||[]).filter(a=>a!==g&&lv.indexOf(a[2])<T&&/pri\.(core|common)/.test(TX.G[a[0]][1]));
  const sc=a=>fnOf(a).filter(x=>fs_.includes(x)).length*3+(/pri\.core/.test(TX.G[a[0]][1])?1:0)+lv.indexOf(a[2])*.1;
  const u=[...new Map(exact.map(a=>[a[4],a])).values()].sort((a,b)=>sc(b)-sc(a)).slice(0,4);
  console.log(L,lv[T-1],'<-',g[4],'('+g[2]+') =>',u.map(a=>a[4]+'('+a[2]+')').join(' | ')||'-')}}
show('ja',2,14);show('en',2,10);show('zh',2,8);
