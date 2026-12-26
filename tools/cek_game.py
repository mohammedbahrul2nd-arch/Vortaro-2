#!/usr/bin/env python3
"""Alat game Vortaro (jalankan dari folder utama; server dibuka sendiri).
  python3 tools/cek_game.py --status                 daftar game per bahasa dan jumlah soalnya
  python3 tools/cek_game.py <id> [<id> ...]          mainkan 40 soal per game dengan jawaban benar, cetak galat, simpan gambar di /tmp/game
  python3 tools/cek_game.py --pilihan <id> [n]       cetak n soal (bawaan 60) beserta SEMUA pilihannya, untuk dibaca satu per satu
Contoh id: lk_ko, tk_ru. Hanya untuk game pilihan ganda / susun (GXX); game suara (VG) dicoba dengan tangan."""
import asyncio,sys,os,threading,functools,http.server
from playwright.async_api import async_playwright
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='docs'));threading.Thread(target=srv.serve_forever,daemon=True).start()
URL=f'http://127.0.0.1:{srv.server_port}/index.html'
MAIN="""()=>{const q=gxQ;if(!q)return'TIDAK ADA SOAL';
 if(q.papan){const t=q.benar||skTok(q.fullTxt),u=new Set();for(const w of t){const i=q.kata.findIndex((z,j)=>z==w&&!u.has(j));u.add(i);const b=document.querySelector('.skb2 [data-k="'+i+'"]');if(!b)return'tombol kata hilang: '+q.k;b.click()}}
 else for(let i=0;i<q.blanks.length;i++){const b=q.blanks[i],o=b.opts||[];if(new Set(o).size!=o.length)return'pilihan ganda: '+q.k+' '+o;if(o.length<2)return'pilihan < 2: '+q.k;if(!b.ok.every(v=>o.includes(v)))return'jawaban tidak ada di pilihan: '+q.k;
  for(const v of b.multi?b.ok:[b.ok[0]]){const e=[...document.querySelectorAll('.gxo')].find(e=>e.dataset.v==i&&e.dataset.k==v);if(!e)return'tombol hilang: '+q.k;e.click()}}
 const c=document.querySelector('[data-a=ggxchk]');if(c)c.click();if(!gxRes)return'tidak dinilai: '+q.k;if(document.documentElement.scrollWidth>innerWidth)return'melebar: '+q.k;return gxRes.sc}"""
async def main():
    a=sys.argv[1:] or ['--status']
    async with async_playwright() as p:
        b=await p.chromium.launch()
        async def buka(cs='dark'):
            c=await b.new_context(viewport={'width':360,'height':740},is_mobile=True,has_touch=True,color_scheme=cs);g=await c.new_page();g.er=[];g.on('pageerror',lambda e:g.er.append(str(e)[:200]))
            await g.goto(URL);await g.wait_for_function("typeof gsbAda!='undefined'&&gsbAda.size>=GSB_LANGS.length&&!document.getElementById('pmb')",timeout=120000)
            await g.evaluate("()=>{document.querySelectorAll('.vrob').forEach(e=>e.remove());vrTab('gm')}");await g.wait_for_timeout(500);return g
        g=await buka();ids=await g.evaluate('GXL.map(m=>m.id)')
        if a[0]=='--status':
            print(await g.evaluate("""()=>D.L.map(l=>l[0]+' '+l[1]+'\\n'+GXL.filter(m=>m.lg==l[0]).map(m=>{let n='?';try{n=gxIsGen(m.id)?ggAll(m.lg).length:gxItems0(m.id).length}catch(e){}return'   '+m.id.padEnd(8)+m.t+' ('+n+(GXX[m.id]&&G4L.includes(m.lg)?' terbuka sekarang':'')+')'}).join('\\n')).join('\\n')"""));await b.close();return 0
        lihat=a[0]=='--pilihan';n=60
        if lihat:a=a[1:];n=int(a.pop()) if a[-1].isdigit() else 60
        salah=[x for x in a if x not in ids]
        if salah:print('Game tidak ada:',salah);await b.close();return 1
        if lihat:
            for i in a:
                for r in await g.evaluate("""([i,n])=>{const o=JSON.parse(JSON.stringify(GXX[i].def));const C=gxShuf(GXX[i].cells(o)),R=[];/* buka semua, bukan hanya yang terdepan */
                  const s=S.gg;S.gg=new Proxy({},{get:()=>({t:1})});const A=gxShuf(GXX[i].cells(o));S.gg=s;for(const c of A.slice(0,n)){const q=GXX[i].make(c);if(q)R.push([q.cell,q.fullTxt,q.tr||String(q.expl).replace(/<[^>]*>/g,' ').slice(0,70),q.blanks.map(b=>'['+b.ok.join('/')+'] '+(b.opts||[]).filter(x=>!b.ok.includes(x)).join(' / ')).join(' ;; ')].join(' | '))}return R}""",[i,n]):print(r)
            await b.close();return 0
        os.makedirs('/tmp/game',exist_ok=True);gagal=0
        for cs in('dark','light'):
            if cs=='light':g=await buka('light')
            for i in a:
                await g.evaluate("i=>{gxAct('ggxhome');gxAct('ggxopen',i);render()}",i);await g.wait_for_timeout(300);await g.screenshot(path=f'/tmp/game/{i}_{cs}_soal.png');er=[]
                for k in range(40 if cs=='dark' else 2):
                    r=await g.evaluate(MAIN)
                    if r!=3:er.append(str(r))
                    if k==0:await g.wait_for_timeout(250);await g.screenshot(path=f'/tmp/game/{i}_{cs}_hasil.png')
                    await g.evaluate("()=>{const b=document.querySelector('[data-a=ggxnext]');b&&b.click()}")
                if cs=='dark':print(('✗ ' if er else '✓ ')+i,er[:4] or '40 soal lancar')
                gagal+=len(er)
            if g.er:print('✗ galat halaman:',g.er[:3]);gagal+=1
        print('gambar: /tmp/game');await b.close();return 1 if gagal else 0
sys.exit(asyncio.run(main()))
