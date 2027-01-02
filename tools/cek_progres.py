#!/usr/bin/env python3
"""Pastikan progres dari versi LAMA utuh di versi ini: python3 tools/cek_progres.py /jalur/vortaro-lama/docs
1 belajar 45 kartu di versi lama, 2 buka profil yang sama dengan versi baru, 3 impor cadangan lama ke pemasangan baru. Gagal bila jadwal/status/riwayat berubah."""
import asyncio,sys,os,json,shutil,tempfile,threading,functools,http.server
from playwright.async_api import async_playwright
BARU=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','docs');LAMA=sys.argv[1];K=['srs','p','lg','lgl','gg','lib','sl','ed','nw','bx']
class H(http.server.SimpleHTTPRequestHandler):
    akar=LAMA
    def translate_path(s,p):s.directory=H.akar;return super().translate_path(p)
    def end_headers(s):s.send_header('Cache-Control','no-store');super().end_headers()
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{srv.server_port}/index.html'
async def main():
    T=tempfile.mkdtemp();bad=0
    async with async_playwright() as p:
        async def buka(d):
            c=await p.chromium.launch_persistent_context(d,viewport={'width':360,'height':740},service_workers='block');g=c.pages[0];g.er=[];g.on('pageerror',lambda e:g.er.append(str(e)[:200]))
            await g.goto(U);await g.wait_for_function("typeof render=='function'&&!document.querySelector('.skl')&&!document.getElementById('pmb')",timeout=90000);await g.wait_for_timeout(1200);return c,g
        st=lambda g:g.evaluate("()=>JSON.parse(JSON.stringify(S))")
        c,g=await buka(T+'/a')
        await g.evaluate("""()=>{document.querySelectorAll('.vrob').forEach(e=>e.remove());S.o.ff=['de:A1','ja:N5'];S.o.gff=['de:A1'];S.o.deck='b';S.o.nl=60;fcQV++;vrTab('fc');render();
          for(let i=0;i<45;i++){const b=document.querySelector('#v [data-a=fcshow]');if(b)b.click();const x=document.querySelector('#v .fb'+[1,3,3,4,2][i%5]);if(x)x.click()}
          const d=fcDay(Date.now());for(let i=1;i<20;i++)if(i!=9)S.lg[d-i]=[20+i,5];gxAct('ggxopen','gen');S.gg['uji|x']={t:2,d:d+5,i:9,e:250,l:0,r:3};save()}""")
        await g.wait_for_timeout(1500);await c.close();c,g=await buka(T+'/a');await g.evaluate('save()');await g.wait_for_timeout(1200);a=await st(g);await c.close();assert len(a['srs'])>20,'kartu uji gagal dibuat'
        def banding(nm,b,er):
            nonlocal bad
            for k in K:
                x,y=a.get(k),b.get(k)
                if x==y:continue
                if isinstance(x,dict) and isinstance(y,dict):
                    ub=[(i,x[i],y.get(i)) for i in x if y.get(i)!=x[i]];br=[i for i in y if i not in x]
                    if not ub and k=='p' and len(br)<=1:continue  # kartu yang sedang tampil ditandai «Sedang»; perilaku sejak dulu
                    bad+=1;print('✗',nm,k,'berubah:',ub[:3],'baru:',br[:3])
                else:bad+=1;print('✗',nm,k,'berubah')
            if er:bad+=1;print('✗',nm,er[:2])
            print('✓' if not bad else '…',nm,len(b['srs']),'kartu,',len(b['p']),'status,',len(b['lg']),'hari')
        H.akar=BARU;c,g=await buka(T+'/a');assert await g.evaluate("typeof hiBuka=='function'"),'bukan versi baru';banding('perbarui di perangkat yang sama',await st(g),g.er)
        async with g.expect_download() as d:await g.evaluate("()=>{document.querySelectorAll('.vrob').forEach(e=>e.remove());vrTab('set');const b=document.querySelector('[data-a=expp]');b.click()}")
        await (await d.value).save_as(T+'/cadangan.json');await c.close()
        c,g=await buka(T+'/b');g.on('dialog',lambda x:asyncio.ensure_future(x.accept()));await g.evaluate("()=>{document.querySelectorAll('.vrob').forEach(e=>e.remove());vrTab('set')}")
        await g.set_input_files('input[data-i=imp]',T+'/cadangan.json');await g.wait_for_timeout(1500);await g.evaluate("()=>document.querySelector('[data-cd=pulih]')?.click()");await g.wait_for_timeout(2500);banding('impor cadangan ke pemasangan baru',await st(g),g.er);await c.close()
    shutil.rmtree(T,ignore_errors=True);print('PROGRES AMAN' if not bad else 'GAGAL');return 1 if bad else 0
sys.exit(asyncio.run(main()))
