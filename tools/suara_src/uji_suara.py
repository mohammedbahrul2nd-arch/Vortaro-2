import asyncio,subprocess,time,sys,os
from playwright.async_api import async_playwright
H=sys.argv[1] if len(sys.argv)>1 else ''
s=subprocess.Popen(['python3','-m','http.server','8775','-d','/home/claude/src/vortaro/docs'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
X='/tmp/st/x/'
async def rt(r):
    import re
    m=re.match(r'https://cdn.jsdelivr.net/npm/@3sln/(.*)@0.1.1/(.*)',r.request.url)
    await r.fulfill(path=f'{X}3sln-{m[1]}-0.1.1/package/{m[2]}',headers={'access-control-allow-origin':'*','content-type':'application/javascript'})
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);c=await b.new_context(viewport={'width':390,'height':844});g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:er.append(m.text) if m.type=='error' else 0)
        await c.route('https://cdn.jsdelivr.net/**',rt)
        await g.goto('file://'+H if H else 'http://localhost:8775/');await g.wait_for_function("typeof PGD!='undefined'&&PGD&&typeof render=='function'",timeout=90000);await g.wait_for_timeout(2500)
        await g.evaluate("""()=>{window.LOG=[];const P=Audio.prototype.play||HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){LOG.push('putar '+this.src.slice(0,12));this.addEventListener('loadedmetadata',()=>LOG.push('durasi '+this.duration.toFixed(2)),{once:true});return P.call(this)};const t=toast;toast=m=>{LOG.push('toast '+m);return t(m)};const ss=speechSynthesis.speak.bind(speechSynthesis);speechSynthesis.speak=u=>{LOG.push('HP '+u.lang+' '+u.text);ss(u)}}""")
        L=lambda:g.evaluate("()=>{const a=LOG;LOG=[];return a}")
        await g.evaluate("svRekam('ar').then(m=>say([...m.keys()][5],'ar'))");await g.wait_for_timeout(3000);print('kata ar',await L())
        await g.evaluate("say('هَذَا وَلَدٌ صَغِيرٌ.','ar')");await g.wait_for_timeout(1000);print('kalimat tanpa mesin',await L())
        await g.evaluate("nyBuka(ttsCekIsi())");await g.wait_for_timeout(300);await g.screenshot(path='/tmp/sv1.png')
        await g.click('[data-sv=pasang][data-p=multi]');await g.wait_for_timeout(700);await g.screenshot(path='/tmp/sv2.png')
        await g.wait_for_function("!SVI.p",timeout=200000);print('pasang',await g.evaluate("SVI.msg"),await L());await g.screenshot(path='/tmp/sv3.png')
        for l in 'ar tl de eo ja'.split():
            a=time.time();await g.evaluate("l=>new Promise(ok=>{const r=ttsVoice(l),u=svU(ttsUcap(TTSC[l],l,r));u.voice=r.v;u.lang=r.lc;u.onend=()=>ok();u.onerror=e=>{LOG.push('gagal '+JSON.stringify(e));ok()};u.onboundary=e=>LOG.push(e.charIndex);SV.speak(u)})",l);print(l,round(time.time()-a,1),'dtk',await L())
        await g.click('[data-sv=pasang][data-p=zh]');await g.wait_for_timeout(500);await g.wait_for_function("!SVI.p",timeout=200000);print('zh',await g.evaluate("SVI.msg"),await L())
        if not H:
            await g.wait_for_timeout(6000);await g.reload();await g.wait_for_function("typeof PGD!='undefined'&&PGD&&typeof render=='function'",timeout=90000);print('isolasi',await g.evaluate("[crossOriginIsolated,svUtas(),!!navigator.serviceWorker.controller]"))
            print('ulang',await g.evaluate("async()=>{const t=performance.now();await svBuat('Morgen fahren wir mit dem Zug nach Berlin.','de',1);return performance.now()-t}"),await g.evaluate("async()=>{const t=performance.now();await svBuat('Wir haben heute keine Zeit für dich.','de',1);return performance.now()-t}"))
        print('galat',er[:6]);await b.close()
try:asyncio.run(main())
finally:s.kill()
