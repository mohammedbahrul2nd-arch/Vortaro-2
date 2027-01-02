const V=require('../../tests/load.js');
for(const L of ['fr','es','ko','ru','ar','pt','tr','tl']){const kata={},arti={},kal={};
 for(const c of V.D.C)for(const e of c[3][L]||[]){const w=e[0].replace(/\u0301/g,'').toLowerCase();
  (kata[w]??=[]).push([c,e]);(arti[c[0].slice(2).toLowerCase()]??=[]).push([c,e]);(kal[e[2].replace(/ \([^)]*\)$/,'')]??=[]).push([c,e]);}
 for(const[g,a]of[['kata',kata],['arti',arti]])for(const k in a)if(a[k].length>1)for(const[c,e]of a[k])if(!e[4])console.log(g,L,c[0],e[0]);
 for(const k in kal)if(kal[k].length>1)console.log('kal',L,k,kal[k].map(x=>x[0][0]).join(';'))}
