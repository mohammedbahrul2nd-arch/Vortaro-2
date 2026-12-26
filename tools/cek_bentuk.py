#!/usr/bin/env python3
"""Ukur pengenal kata Pustaka untuk bahasa baru memakai kalimat grammar bawaan: python3 tools/cek_bentuk.py [kode ...]
Mencetak persen kata yang dikenali dan kata yang paling sering tidak dikenali. Butuh http.server di docs (port 8765)."""
import asyncio,sys
from playwright.async_api import async_playwright
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch();g=await b.new_page();await g.goto('http://localhost:8765/index.html')
        await g.wait_for_function("typeof gsbAda!='undefined'&&gsbAda.size>=14",timeout=90000)
        for L in sys.argv[1:] or ['fr','es','ko','ru','tr','tl','pt','ar']:
            r=await g.evaluate("""L=>{const t0=performance.now();vtIndex(L);const ms=performance.now()-t0,m=new Map(),amb=[];let n=0,ok=0,ex=[];for(const k in GSB)if(k.startsWith('g|'+L+'|'))GSB[k].forEach((x,i)=>{const T=[...x[0].matchAll(/[\\p{L}\\p{M}]+/gu)],S=vtAnn(L,x[0]);let h=0;for(const t of T){n++;const s=S.find(s=>s.a<=t.index&&s.b>=t.index+t[0].length);if(s){ok++;h++}else{const w=vtNorm(t[0],L);m.set(w,(m.get(w)|0)+1)}}
              if(i==3)ex.push(x[0]+' ('+x[2]+') => '+S.map(s=>x[0].slice(s.a,s.b)+'='+s.refs[0].m+(s.refs.length>1?'+'+(s.refs.length-1):'')).join(' | '))});
              return{ms:Math.round(ms),bentuk:VTX[L].one.size,pct:Math.round(ok/n*1000)/10,n,luput:[...m].sort((a,b)=>b[1]-a[1]).slice(0,45).map(x=>x.join(':')),ex:ex.slice(0,14)}}""",L)
            print('##',L,'dikenali',r['pct'],'% dari',r['n'],'kata; bentuk',r['bentuk'],';',r['ms'],'ms\n  luput:',' '.join(r['luput']));[print('   ',e) for e in r['ex']] if '-v' not in sys.argv else 0
        await b.close()
asyncio.run(m())
