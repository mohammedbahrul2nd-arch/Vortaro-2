import asyncio,subprocess,time,json,sys
exec(open('/tmp/uji_suara.py').read().split('async def main')[0])
import numpy as np
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();c=await b.new_context(viewport={'width':390,'height':844});g=await c.new_page();await c.route('https://cdn.jsdelivr.net/**',rt)
        async def buka():
            await g.goto('http://localhost:8775/');await g.wait_for_function("typeof PGD!='undefined'&&PGD&&typeof render=='function'",timeout=90000);await g.wait_for_timeout(4000)
        await buka();await g.evaluate("nyBuka(ttsCekIsi())");await g.evaluate("svPasang('multi')");await g.evaluate("svPasang('zh')");print(await g.evaluate("SVI.msg"))
        await g.evaluate("document.querySelector('.nyh').parentElement.scrollTop=380");await g.screenshot(path='/tmp/sv4.png');await buka()
        print(await g.evaluate("crossOriginIsolated"));await g.evaluate("svUtas=()=>2") if 0 else None
        T=[('de','Morgen fahren wir mit dem Zug nach Berlin.'),('ar','أَنَا أَتَعَلَّمُ العَرَبِيَّةَ كُلَّ يَوْمٍ.'),('tl','Bumili siya ng mga gulay sa palengke.'),('zh','我每天早上喝一杯咖啡。'),('ko','저는 매일 아침 커피를 마셔요.'),('eo','Ĉu vi ŝatas ĉokoladon kaj freŝan panon?'),('id','Saya belajar bahasa setiap hari.')]
        o=[]
        for l,t in T:
            r=await g.evaluate("async([t,l])=>{const a=performance.now(),b=await svBuat(t,l,1);return[performance.now()-a,[...b]]}",[t,l]);print(l,round(r[0]),flush=True);o.append((l,t,r[1]))
        json.dump(o,open('/tmp/st/br.json','w'))
        # banyak inti
        await buka();print('2 inti',await g.evaluate("""async()=>{Object.defineProperty(navigator,'hardwareConcurrency',{value:3});const o=[svUtas()];for(const t of ['Das ist ein sehr schöner Tag.','Ich gehe heute nicht zur Arbeit.']){const a=performance.now();await svBuat(t,'de',1);o.push(performance.now()-a)}return o}"""))
        await b.close()
try:asyncio.run(main())
finally:s.kill()
