/* Laporan mutu pindai Adaptasi Level: node tools/laporan_adapt.js [de en ...]
   Per teks di tests/korpus: token, % per level kumulatif, kata di atas level / belum ada, pola grammar. Tanpa AI. */
const fs=require('fs'),path=require('path');
const {X}=require('../tests/adapt_harness.js');
const dir=path.join(__dirname,'..','tests','korpus'),want=process.argv.slice(2);
function laporan(){const rows=[];
 for(const f of fs.readdirSync(dir).filter(f=>/\.txt$/.test(f)).sort()){const [L,tp]=f.replace('.txt','').split('_');if(want.length&&!want.includes(L))continue;
  const sents=X.adSplit(fs.readFileSync(path.join(dir,f),'utf8')),lvs=X.xcLevels(L);
  const per=lvs.map((lv,i)=>{const c=X.adCover(L,sents,i);return{lv,pct:c.pct,pctU:c.pctU,up:c.upN,un:c.unW,T:c.T,gm:X.adGram(L,sents,i).length}});
  rows.push({f,L,tp,nS:sents.length,T:per[0].T,per,unWords:X.adCover(L,sents,0).un.slice(0,8).map(x=>x.w)})}
 return rows}
if(require.main===module){for(const r of laporan()){console.log(`${r.f}: ${r.nS} kalimat · ${r.T} token terhitung`);
 console.log('  '+r.per.map(p=>p.lv+' '+p.pct+'%').join(' · ')+'  | belum ada (unik): '+r.per[0].un+' | pola grammar di atas '+r.per[0].lv+': '+r.per[0].gm);
 if(r.unWords.length)console.log('  contoh belum ada: '+r.unWords.join(', '))}}
module.exports={laporan};
