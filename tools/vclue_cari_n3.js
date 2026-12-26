const fs=require('fs'),vm=require('vm');
const R='/home/claude/w/vortaro';const c={};vm.createContext(c);vm.runInContext(fs.readFileSync(R+'/tools/data_src/data.js','utf8')+';this.X=D',c);const D=c.X;
vm.runInContext(fs.readFileSync(R+'/docs/js/vclue.js','utf8')+';this.V=VCX',c);const V=c.V.ja||{};
const stop=new Set(['dan','atau','yang','di','ke','dari','untuk','dengan','secara','kata','benda','sifat','dalam','suatu','tidak','sudah','akan','lebih','sangat','sekali','umum','formal']);
const tok=s=>String(s).toLowerCase().replace(/\(.*?\)|\[.*?\]/g,' ').split(/[^a-z]+/).filter(w=>w.length>3&&!stop.has(w));
const items=[];
D.C.forEach(r=>(r[3].ja||[]).forEach(x=>{if(x[3]=='N3'&&!x[4]&&!(V[r[0]]&&V[r[0]][x[0]]))items.push({id:r[0],a:r[2],k:x[0],y:x[1],t:new Set(tok(r[2]))})}));
console.log('N3 tanpa clue:',items.length);
const idx={};items.forEach((o,i)=>o.t.forEach(w=>(idx[w]=idx[w]||[]).push(i)));
const pairs=new Map();
for(const w in idx){const a=idx[w];if(a.length>1&&a.length<=8)for(const i of a)for(const j of a)if(i<j&&items[i].a!=items[j].a&&items[i].id!=items[j].id){const k=i+','+j;pairs.set(k,(pairs.get(k)||[]).concat(w))}}
const out=[...pairs.entries()].map(([k,w])=>{const[i,j]=k.split(',').map(Number);return[items[i],items[j],w]});
fs.writeFileSync('/tmp/vclue_n3items.json',JSON.stringify(items.map(o=>({a:o.a,k:o.k,y:o.y}))));
console.log('pasangan:',out.length);
out.forEach(([p,q,w])=>console.log(`${p.a}|${p.k}(${p.y}) ~ ${q.a}|${q.k}(${q.y}) [${w[0]}]`));
const lines=[];
for(const w in idx){const a=idx[w];if(a.length>=2&&a.length<=5){const ids=new Set(a.map(i=>items[i].id));if(ids.size>1)lines.push(w+': '+a.map(i=>`${items[i].a}|${items[i].k}`).join(' ; '))}}
fs.writeFileSync('/tmp/vclue_sets.txt',lines.join('\n'));console.log('sets',lines.length);
