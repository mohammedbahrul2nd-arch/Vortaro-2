import asyncio,subprocess,time,json,sys
exec(open('/tmp/uji_suara.py').read().split('async def main')[0])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);c=await b.new_context(viewport={'width':390,'height':844});g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));await c.route('https://cdn.jsdelivr.net/**',rt)
        await g.goto('http://localhost:8775/');await g.wait_for_function("typeof PGD!='undefined'&&PGD&&typeof render=='function'",timeout=90000);await g.wait_for_timeout(2500)
        # HP yang mendaftarkan suara tetapi diam
        await g.evaluate("""()=>{window.LOG=[];speechSynthesis.speak=u=>LOG.push('HP diam '+u.text);const P=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){LOG.push('mesin berbunyi');return P.call(this)};VZ=['de-DE','fr-FR','tr-TR','ko-KR'].map(x=>({lang:x,name:'HP '+x,voiceURI:x}));
          const H=SV.hp;SV.hp=function(u,f){const v=u.voice;u.voice=null;H.call(this,u,f);u.voice=v};say('Guten Morgen','de')}""")
        await g.wait_for_timeout(4800);print('sebelum pasang',await g.evaluate("LOG"),'| kotak terbuka:',await g.evaluate("!!document.getElementById('svk')"),await g.evaluate("SVI.msg"))
        await g.evaluate("svPasang('multi')");print(await g.evaluate("SVI.msg"))
        await g.evaluate("LOG=[];say('Guten Abend','de')");await g.wait_for_timeout(5000);print('de',await g.evaluate("LOG"))
        await g.evaluate("LOG=[];say('Bonjour','fr')");await g.wait_for_timeout(9000);print('fr',await g.evaluate("LOG"))
        await g.evaluate("LOG=[];say('Bonsoir','fr')");await g.wait_for_timeout(4000);print('fr lagi',await g.evaluate("LOG"))
        await g.evaluate("nyBuka(ttsCekIsi())");await g.click('[data-svg=ko]');await g.wait_for_timeout(3500);print('ko diganti',await g.evaluate("LOG.slice(-1)"));await g.evaluate("document.querySelector('[data-tck=ko]').scrollIntoView({block:'center'})");await g.wait_for_timeout(500);await g.screenshot(path='/tmp/sv6.png')
        print(er);await b.close()
try:asyncio.run(main())
finally:s.kill()
