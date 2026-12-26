#!/usr/bin/env python3
"""Lihat & periksa kartu grammar di browser, SISI DEPAN dan belakang.
  python3 tools/lihat_kartu.py berkas.html                       -> periksa semua kartu bahasa baru (dipanggil rakit.py; gagal = rilis berhenti)
  python3 tools/lihat_kartu.py berkas.html ko:TOPIK\\ 1:3 ar:A1:12 -> juga gambar kartu itu, mode gelap + terang: /tmp/kartu_gelap.png, /tmp/kartu_terang.png
Yang diperiksa: bila arti Indonesia berwarna, kata pasangannya di kalimat asing harus berwarna juga SEBELUM kartu dibuka (kecuali kata itu
bagian yang dikosongkan); kalimat di sisi jawaban dan contoh di badan kartu harus dua warna; tidak ada error."""
import sys,os,asyncio
try:from playwright.async_api import async_playwright
except ImportError:print('~ lihat_kartu dilewati (playwright tidak ada)');sys.exit(0)
LAMA=['zh','ja','de','nl','en','eo']
CEK="""LAMA=>{const o={},m=[];for(const x of D.G){const L=x[1];if(LAMA.includes(L)||!GSB[x[0]])continue;const q=o[L]=o[L]||{kartu:0,soal:0};q.kartu++;
 const el=h=>{const d=document.createElement('div');d.innerHTML=h;return d};
 for(const r of gzpCands(x)){if(r.src!='b')continue;q.soal++;const d=el(gzpFront(x,r)),c=d.querySelector('.gzc'),t=d.querySelector('.gzm');
  if(!c||c.querySelectorAll('.gzb').length!=r.sp.length)m.push(L+' depan: jumlah kotak kosong salah: '+r.f);
  if(t&&t.querySelector('.sgl')&&!c.querySelector('mark')){const z=gmHLC(r.f,r.hs,L);if(!(z&&z.C&&r.sp.some(([a,b])=>z.C.slice(a,b).includes(1))))m.push(L+' depan: arti berwarna, kalimat asing polos: '+r.f)}
  if(!el(gzpBack(x,r)).querySelector('.gzc mark'))m.push(L+' belakang tanpa sorotan: '+r.f)}
 (x[7]||[]).forEach((e,i)=>{const h=ghlOf(x,i),s=e.split('\\n');if(!h||!ghlT(s[0],h[1],L)||!ghlT(s[s.length-1],h[0],'id'))m.push(L+' contoh kartu tanpa dua warna: '+s[0])})}
 return[o,m]}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pil=[a.split(':') for a in sys.argv[2:]]
        for th,nm in(('dark','gelap'),('light','terang')):
            g=await b.new_page(viewport={'width':1090,'height':800},device_scale_factor=1.3,color_scheme=th);er=[]
            g.on('pageerror',lambda e:er.append(str(e)[:200]))
            await g.goto('file://'+os.path.abspath(sys.argv[1]));await g.wait_for_function("typeof render=='function'&&!document.querySelector('.skl')",timeout=90000);await g.wait_for_timeout(1200)
            if th=='dark':
                o,m=await g.evaluate(CEK,LAMA)
                if er or m:print('\n'.join((er+m)[:25]));print('GAGAL',len(er)+len(m),'masalah kartu');sys.exit(1)
                print('kartu bahasa baru lulus (depan, belakang, contoh):',' '.join(f"{k} {v['kartu']}/{v['soal']}" for k,v in o.items()))
                if not pil:break
            await g.evaluate("""P=>{const o=P.map(([L,lv,i])=>{const x=D.G.filter(g=>g[1]==L&&g[2]==lv)[+i],r=gzpCands(x)[2];return'<div><div class=card style="width:345px">'+gzpFront(x,r)+'</div><div class=card style="width:345px">'+gzpBack(x,r)+gzBack(x,x[0])+'</div></div>'});document.body.innerHTML='<div style="display:grid;grid-template-columns:repeat(3,350px);gap:8px">'+o.join('')+'</div>'}""",pil)
            await g.screenshot(path=f'/tmp/kartu_{nm}.png',full_page=True);print(f'/tmp/kartu_{nm}.png')
        await b.close()
asyncio.run(main())
