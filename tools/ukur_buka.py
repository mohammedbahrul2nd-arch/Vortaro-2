#!/usr/bin/env python3
"""Ukur KUNJUNGAN PERTAMA (internet dibatasi, CPU 4x lebih lambat, service worker aktif). Tidak ikut rakit; jalankan sebelum & sesudah mengubah pemuatan.
  python3 tools/ukur_buka.py 3 docs [/folder/docs-lama]     -> 3 kali per folder: sambutan terlihat, siap penuh, total unduhan"""
import asyncio,sys,threading,http.server,gzip,os
from playwright.async_api import async_playwright
class H(http.server.SimpleHTTPRequestHandler):
  protocol_version='HTTP/1.1'
  def log_message(s,*a):pass
  def handle(s):
    try:super().handle()
    except OSError:pass
  def translate_path(s,p):s.directory=s.server.dir;return super().translate_path(p)
  def do_GET(s):
    p=s.translate_path(s.path.split('?')[0]);p=p+'index.html' if p.endswith('/') else p
    if not os.path.isfile(p):s.send_error(404);return
    b=open(p,'rb').read();z=p.endswith(('.js','.css','.html','.svg'));b=gzip.compress(b,6) if z else b
    s.send_response(200);s.send_header('Content-Type',s.guess_type(p));z and s.send_header('Content-Encoding','gzip');s.send_header('Content-Length',str(len(b)));s.send_header('Cache-Control','max-age=600');s.end_headers();s.wfile.write(b);s.server.n+=len(b)
async def main():
  async with async_playwright() as p:
    for d in sys.argv[2:]:
     for mb,lat in((8,80),(1.6,150)):
      for k in range(int(sys.argv[1])):
        sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);sv.n=0;sv.dir=d;threading.Thread(target=sv.serve_forever,daemon=True).start()
        b=await p.chromium.launch();c=await b.new_context(viewport={'width':360,'height':740},reduced_motion='reduce');g=await c.new_page();s=await c.new_cdp_session(g)
        await s.send('Network.enable');await s.send('Network.emulateNetworkConditions',{'offline':False,'latency':lat,'downloadThroughput':mb*1e6/8,'uploadThroughput':1e6/8});await s.send('Emulation.setCPUThrottlingRate',{'rate':4})
        await g.add_init_script("const t=setInterval(()=>{if(!window.__sam&&document.querySelector('.vrob')&&!document.querySelector('#pmb'))window.__sam=performance.now();if(typeof render=='function'&&!document.querySelector('.skl')){window.__siap=performance.now();if(window.__sam)clearInterval(t)}},20)")
        await g.goto(f'http://127.0.0.1:{sv.server_port}/index.html',wait_until='commit');await g.wait_for_function("window.__siap&&window.__sam",timeout=180000);x=await g.evaluate('[__sam,__siap].map(Math.round)')
        a=''
        if k==0 and mb==8:
          await g.evaluate("navigator.serviceWorker.ready.then(()=>1)");await g.wait_for_timeout(20000);a='total unduhan KB %d'%(sv.n//1024)
        print(d,mb,'Mbps: sambutan',x[0],'siap penuh',x[1],a,flush=True);await b.close()
asyncio.run(main())
