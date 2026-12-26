"""Semua lencana bahasa harus bisa dicapai dengan data yang ada. python3 tools/cek_lencana.py"""
import asyncio,functools,http.server,threading,os,sys
from playwright.async_api import async_playwright
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','docs')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
async def m():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=D));threading.Thread(target=s.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch();g=await b.new_page();await g.goto('http://127.0.0.1:%d/'%s.server_port);await g.wait_for_function("typeof render=='function'&&!document.querySelector('.skl')",timeout=90000)
        r=await g.evaluate("""()=>{const A=[];for(const c of D.C)for(const l in c[3])for(const e of c[3][l])A.push([l,e[0],c[2],c[0],e[3]]);const v=LCD.kumpul(A),gr={};D.G.forEach(x=>gr[x[1]+'-g']=(gr[x[1]+'-g']|0)+1);
         return LCD.DF.filter(d=>/^(b-|lintas|tema)/.test(d[4])&&!/x-(lv|hrf|lompat|mat|gr|pekan|adil)/.test(d[0])).map(d=>[d[0],d[5][d[5].length-1],v[d[0]]??gr[d[0]]??0])}""")
        x=[q for q in r if q[2]<q[1]];print(len(r),'lencana bahasa; terbanyak yang tersedia:',' '.join('%s %d/%d'%tuple(q) for q in r));print('BISA DICAPAI' if not x else 'TIDAK BISA: '+str(x));await b.close();return bool(x)
sys.exit(asyncio.run(m()))
