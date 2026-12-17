const c=require('./harness.js'),X=c.X,V=c.vt;
const I=V.vtGIndex('ja');
for(const e of I.sub){if(/^(まだ|ている（sedang）|たい|に行く)/.test(e.g[4])){console.log(e.g[4],'|',e.g[6],'|',e.F.alts.map(a=>String(a.re)+' '+(a.ord||[]).map(String)).join(' ;; '),'| sp',JSON.stringify(e.sp,(k,v)=>v instanceof Set?[...v]:v).slice(0,200))}}
