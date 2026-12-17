const c=require('./harness.js'),X=c.X,gm=c.gm;
const T={de:['Ich bleibe zu Hause, weil ich krank bin.','Ich habe keine Lust, heute zu arbeiten.','Er hat das Buch gelesen.'],
 nl:['Ik blijf thuis omdat ik ziek ben.','Ik probeer te slapen.'],
 en:['I have lived here for ten years.','She is going to leave tomorrow.'],
 zh:['因为下雨,所以我没去学校。','我吃了饭。'],
 ja:['私は日本語を勉強しています。','ご飯が食べたいです。'],
 eo:['Mi amas la belan lingvon.']};
for(const L in T){const ks=gm.libGKeys(L);let t=Date.now();const hits={};
 for(const s of T[L]){const d={L,sents:[s],rs:[''],is:[''],tgs:[null],flat:s.replace(/\s+/g,'')};
  if(L!='ja'&&L!='zh'){const tk=gm.libTok(s,L),cnt=new Map();tk.forEach(w=>cnt.set(w,(cnt.get(w)|0)+1));d.cnt=cnt;d.sT=[new Set(tk)]}
  hits[s]=ks.map(k=>[k,gm.gmLv(d,0,k)]).filter(x=>x[1]>0).map(x=>x[0].slice(0,8)+':'+x[1]+':'+X.GK[x[0]][4].slice(0,18))}
 console.log(L,ks.length,'keys',Date.now()-t,'ms');for(const s in hits)console.log('  ',s,'=>',hits[s].slice(0,12).join(' | '),hits[s].length)}
