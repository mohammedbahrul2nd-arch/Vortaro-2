const c=require('./harness.js'),X=c.X;
const tests={
 de:['Ich stehe jeden Morgen um sieben Uhr auf.','Er ruft mich heute Abend an, und wir gehen zusammen essen.','Wenn ich aufstehe, trinke ich Kaffee.','Sie hat gestern ihre Freunde eingeladen.','Der alte Mann kauft ein Brot.'],
 nl:['Ik sta om zeven uur op.','Hij belt zijn moeder op.','Ik haal je op bij het station.','Zij heeft de kamer opgeruimd.','Het is een mooie dag.'],
 en:['She picked the book up and turned it off.','They look forward to the weekend.','He gave up smoking last year.','I will take off my coat.','The quick brown fox jumps over the lazy dog.'],
 zh:['我每天早上七点起床,然后去学校学习汉语。','他喜欢吃苹果。'],
 ja:['私は毎日七時に起きて、ご飯を食べました。','日本語を勉強しています。'],
 eo:['Mi amas la belan lingvon.']};
for(const L in tests){let t=Date.now();for(const s of tests[L]){const segs=c.vtAnn(L,s);
  console.log(L,'|',s);console.log('   ',segs.map(g=>s.slice(g.a,g.b)+'['+g.refs.map(r=>r.w+':'+r.lv).join('/')+(g.kind&&g.kind!='one'?' '+g.kind+g.g+'.'+g.gn:'')+']').join(' '))}
 console.log('   ('+(Date.now()-t)+'ms incl. index)')}
