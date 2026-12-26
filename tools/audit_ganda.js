const V=require('../tests/load.js');
const F=['fr','es','ko','ru','ar','pt','tr','tl'];let tot=0,tc=0;
const nk=s=>s.normalize('NFC').replace(/\u0301/g,'').toLowerCase().replace(/^(le |la |les |l’|se |s’|el |las |los |o |a |os |as )/,'');
for(const L of F){const m={},km={};for(const c of V.D.C)for(const e of c[3][L]||[]){(m[e[0].replace(/\u0301/g,'').toLowerCase()]??=[]).push([c[0],e[4]||'',e[3]]);const k=(e[2]||'').replace(/ \(.*$/,'').trim();if(k)(km[k]??=[]).push(c[0]+'='+e[0])}
const d=Object.entries(m).filter(x=>x[1].length>1),dk=Object.entries(km).filter(x=>x[1].length>1);
console.log('##',L,'kata ganda',d.length,'kalimat ganda',dk.length);
for(const[w,a]of d){tot++;console.log('  ',w,a.map(x=>x[0]+(x[1]?'«'+x[1]+'»':'')+'·'+x[2]).join(' | '))}
for(const[k,a]of dk.slice(0,12))console.log('   K',k,'|',a.join(' ; '));}
const g={};for(const c of V.D.C){const w=c[2].toLowerCase();(g[w]??=[]).push(c)}
const h=Object.values(g).filter(a=>a.length>1&&a.filter(c=>F.some(l=>c[3][l])).length>1);console.log('label Indonesia sama di >1 konsep:',h.length);console.log(h.slice(0,80).map(a=>a.map(c=>c[0]+':'+F.filter(l=>c[3][l]).length).join('=')).join(' ; '));
