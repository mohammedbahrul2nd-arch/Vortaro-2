"""Layar tidak boleh menggulir sendiri: sentuh semua tombol/pilihan di semua tab, ukur pergeseran tombol yang disentuh.
python3 tools/cek_gulir.py [folder docs]   (gagal bila ada yang bergeser > 6 px)"""
import asyncio,functools,http.server,os,sys,threading,json
from playwright.async_api import async_playwright
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');D=sys.argv[1] if len(sys.argv)>1 else os.path.join(R,'docs')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
JS='''async T=>{const tunggu=n=>new Promise(r=>setTimeout(r,n)),hasil=[],V=()=>[...document.querySelectorAll(T.akar)].pop();let n=0;
const pil=()=>[...(V()||document.createElement('i')).querySelectorAll('button[data-a],button[data-ap],button[data-ad],button[data-xc],.chip,button[data-hi=atur],input[data-i]:not([type=file]):not([data-i=q]),select,input[type=checkbox],input[type=radio],input[type=number],[data-vp],[data-vpc],.seg button,.sg button')].filter(e=>e.getClientRects().length&&!e.disabled&&!e.closest('.fcard')&&!/"(more|step|ggxpick|tab|gopen|wopen|ggxopen|ggxhome|libsec|sxtab|close|x|tutup|gnext|gprev|groll|glist|gtolv|gback|glg|say|edit)"/.test(JSON.stringify(e.dataset))&&!/reset|rst|hapus|salin|unduh|exp|ekspor|impor|bersih|tutup|copy|^[✕×]/i.test((e.dataset.a||'')+(e.dataset.vp||'')+(e.dataset.ap||'')+e.textContent.trim()));
const kunci=e=>e.tagName+'|'+Object.entries(e.dataset).map(x=>x.join('=')).join('|');
const buka=()=>(V()||document).querySelectorAll('details').forEach(d=>{if(!d.open)d.open=true});
buka();await tunggu(150);
const K=[...new Set(pil().map(kunci))].sort((a,b)=>/hi=atur|fcdeck/.test(a)-/hi=atur|fcdeck/.test(b)).slice(0,T.maks);
for(const k of K){buka();await tunggu(20);const E=pil().filter(e=>kunci(e)==k)[0];if(!E)continue;
 document.documentElement.style.scrollBehavior='auto';E.scrollIntoView({block:'center'});document.documentElement.style.scrollBehavior='';await tunggu(30);
 const jm=pil().filter(e=>kunci(e)==k).length,a=E.getBoundingClientRect().top,y0=scrollY,tab0=tab;
 if(E.tagName=='SELECT'){E.selectedIndex=(E.selectedIndex+1)%E.options.length;E.dispatchEvent(new Event('change',{bubbles:true}))}
 else if(E.type=='number'){E.value=+E.value+1;E.dispatchEvent(new Event('change',{bubbles:true}))}
 else E.click();
 let maks=0,E2;for(const w of[0,60,200,350,300]){await tunggu(w);if(tab!=tab0)break;E2=pil().filter(e=>kunci(e)==k)[0];if(!E2||pil().filter(e=>kunci(e)==k).length!=jm)break;const d=E2.getBoundingClientRect().top-a;if(Math.abs(d)>Math.abs(maks))maks=d}
 if(tab!=tab0){tab=tab0;render();await tunggu(120);continue}n++;
 /* halaman jadi lebih pendek sampai mentok bawah: tak bisa ditahan, bukan bug */const mentok=maks>0&&scrollY>=document.documentElement.scrollHeight-innerHeight-2;
 if(E2&&!mentok&&Math.abs(maks)>6)hasil.push([Math.round(maks),k.slice(0,70),(E2.textContent||'').trim().slice(0,24)])}
return{n,hasil}}'''
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=D));threading.Thread(target=s.serve_forever,daemon=True).start();bad=0
    async with async_playwright() as p:
        b=await p.chromium.launch()
        G="tab='gm';const id=gxOrdered()[%d].id;gxAct('ggxopen',id);render()"
        K=lambda s:"()=>document.querySelector('#v %s').click()"%s
        for t,siap,akar in[('fc','fcAtur=1',0),('fc 1 bahasa',"S.o.ff=['zh:HSK 1'];S.o.gff=['zh:HSK 1'];S.o.deck='all';fcAtur=1",0),('gr',"gFresh=0;gLg='en';gLv=1;S.gf=['en:A1']",0),
            ('list',K('[data-dl=go]'),0),('gm','',0),('gm main',G%0,0),('gm main 2',G%7,0),('lib','',0),('lib d',K('[data-a=libsec][data-v=d]'),0),('lib s',K('[data-a=libsec][data-v=s]'),0),
            ('lib AI',K('[data-a=libai]'),'body>div'),('lib AI 2',K('[data-ad=open]'),'body>div'),('lib AI 3',K('[data-xc=open]'),'body>div'),
            ('stats','',0),('stats kosa',"stx.act('sxtab','kosa')",0),('stats gram',"stx.act('sxtab','gram')",0),('stats anal',"stx.act('sxtab','anal')",0),('stats lencana',"stx.act('sxtab','lenc')",0),('set','',0),('hm','',0)]:
            if os.environ.get('HANYA') and os.environ['HANYA'] not in t:continue
            c=await b.new_context(viewport={'width':390,'height':700});await c.add_init_script("try{localStorage.setItem('vr_pembuka','mati')}catch(e){}")
            g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append((e.stack or str(e))[:420]));g.on('dialog',lambda d:asyncio.ensure_future(d.dismiss()))
            await g.goto('http://127.0.0.1:%d/'%s.server_port);await g.wait_for_function("typeof render=='function'&&!document.querySelector('.skl')",timeout=90000)
            await g.evaluate("()=>{S.o.ob=1;S.o.ff=['zh:HSK 1','en:A1','en:A2','ko:TOPIK 1','de:A1'];S.o.gff=['zh:HSK 1','en:A1','de:A1'];document.querySelectorAll('.vrob').forEach(e=>e.remove());document.body.style.overflow='';document.body.className=document.body.className.replace(/vrob\\S*/g,'')}")
            await g.evaluate("t=>{tab=t;render()}",t.split()[0]);await g.wait_for_timeout(300)
            if siap:await g.evaluate(siap if siap[0]=='(' else '()=>{'+siap+';goTop=0;render()}')
            await g.wait_for_timeout(500);await g.evaluate("()=>scrollTo(0,0)")
            o=await g.evaluate(JS,{'akar':akar or '#v','maks':int(os.environ.get('MAKS','70'))});bad+=len(o['hasil'])+len(er)
            print('✓' if not o['hasil'] and not er else '✗',t,o['n'],'disentuh',er[:2]);[print('    geser %d px: %s «%s»'%tuple(x)) for x in o['hasil'][:14]];await c.close()
        await b.close()
    print('LAYAR DIAM' if not bad else 'GAGAL %d'%bad);return bad>0
sys.exit(asyncio.run(main()))
