const c=require('./harness.js'),X=c.X,V=c.vt,S=X.S;
const T={de:['Ich bleibe zu Hause, weil ich krank bin.','Ich habe keine Lust, heute zu arbeiten.','Er hat das Buch gelesen.','Ich gehe in die Stadt, um Brot zu kaufen.','Ich muss heute arbeiten.'],
 nl:['Ik blijf thuis omdat ik ziek ben.','Ik heb het boek gelezen.','Ik ga naar de winkel om brood te kopen.'],
 en:['I have lived here for ten years.','She is going to leave tomorrow.','He is reading a book.','I will call you later.','They have been waiting for an hour.'],
 zh:['因为下雨,所以我没去学校。','我吃了饭。','我想去北京。'],
 ja:['私は日本語を勉強しています。','ご飯が食べたいです。','昨日、友達と映画を見に行きました。'],
 eo:['Mi amas la belan lingvon.']};
for(const L in T){let t=Date.now();V.vtGIndex(L);console.log(L,'index',Date.now()-t,'ms',V.vtGIndex(L).n,'cards');
 for(const mode of ['ai','ver','est']){S.o.vtGM=mode;if(mode=='ai')continue;console.log(' ['+mode+']');
  for(const s of T[L]){const t0=Date.now();const G=V.vtGAnn(L,s,{sync:1});console.log('  ',s,'=>',G.map(g=>g.src+':'+g.parts.map(p=>s.slice(p[0],p[1])).join('…')+'→'+g.cands.map(x=>(c.X.GK[x.k]||[])[4].slice(0,16)).join('|')).join('  ;  '),(Date.now()-t0)+'ms')}}}
