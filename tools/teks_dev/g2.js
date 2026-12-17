const c=require('./harness.js'),X=c.X,gm=c.gm;
const find=(L,re)=>gm.libGKeys(L).filter(k=>re.test(X.GK[k][4]+' '+X.GK[k][6]));
function show(L,re,n){for(const k of find(L,re).slice(0,n||4)){const g=X.GK[k],F=gm.libForms(k),sp=gm.gmSpec(k);
 console.log(L,k,'|',g[4].slice(0,40),'|',String(g[6]).slice(0,50),'| sec',g[3],'| spec',JSON.stringify(sp,(a,b)=>b instanceof Set?[...b]:b instanceof Map?'Map':b).slice(0,160));
 console.log('    F',F&&JSON.stringify(F.alts.map(a=>({k:a.k,re:a.re&&String(a.re).slice(0,60),ord:a.ord&&a.ord.map(String).map(s=>s.slice(0,50)),co:a.co,sets:a.sets&&a.sets.map(s=>[...s].slice(0,6)) ,pre:a.pre,cont:a.cont}))).slice(0,300),F&&F.gen,F&&F.mined)}}
show('de',/^weil|um \.\.\. zu/i,3);show('ja',/ている|たい/,4);show('zh',/因为/,3);show('en',/present perfect/i,3);show('de',/zu-?infin|^zu /i,3);
const d={L:'ja'};console.log(JSON.stringify(c.gm.gmRec?'':''));
