import asyncio,subprocess,time,json,sys
exec(open('/tmp/uji_suara.py').read().split('async def main')[0])
T={'ar':'ذَهَبَ أَحْمَدُ إِلَى السُّوقِ صَبَاحًا. اِشْتَرَى خُبْزًا وَحَلِيبًا. ثُمَّ عَادَ إِلَى البَيْتِ.','tl':'Maagang gumising si Lina kahapon. Pumunta siya sa dagat kasama ang kanyang kapatid. Masaya silang naglaro sa buhangin.'}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);c=await b.new_context(viewport={'width':390,'height':844});g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));await c.route('https://cdn.jsdelivr.net/**',rt)
        await g.goto('http://localhost:8775/');await g.wait_for_function("typeof PGD!='undefined'&&PGD&&typeof render=='function'",timeout=90000);await g.wait_for_timeout(2500)
        await g.evaluate("VZ=[{lang:'en-US',name:'x',voiceURI:'x'}];say('كتاب','ar')");await g.wait_for_timeout(500);await g.screenshot(path='/tmp/sv5.png')
        await g.evaluate("svPasang('multi')");print(await g.evaluate("SVI.msg"));await g.evaluate("nyTutup&&nyTutup()") if await g.evaluate("typeof nyTutup=='function'") else None
        print('buka',await g.evaluate("[...Object.getOwnPropertyNames(window)].filter(k=>/^lp(Open|Buka|Play|Start)/.test(k)).join()"))
        await g.evaluate("""()=>{window.LOG=[];window.KL=[];const P=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){LOG.push([Math.round(performance.now()),'putar']);this.addEventListener('ended',()=>LOG.push([Math.round(performance.now()),'selesai']),{once:true});return P.call(this)};const B=svBuat;svBuat=(t,l,d)=>B(t,l,d).then(b=>{if(d)KL.push([l,t,[...b]]);return b});const t=toast;toast=m=>{LOG.push(m);t(m)}}""")
        o=[]
        for l in T:
            await g.evaluate("""([l,t])=>{LOG=[];KL=[];window.T0=performance.now();const r=libParse(t,{L:l,title:'Uji'});if(r.err)throw new Error(r.err);S.o.lpAuto=1;libSaveR(r,'r',false);lpOpen(S.lib[0],0,'s')}""",[l,T[l]])
            try:await g.wait_for_function("LOG.some(x=>x=='Selesai didengar ✓ Ditandai sudah didengar.'||x=='Selesai.')",timeout=90000)
            except Exception as e:print('TIDAK SELESAI')
            print(l,await g.evaluate("LOG.map(x=>Array.isArray(x)?[((x[0]-T0)/1000).toFixed(1),x[1]].join(' '):x)"));o+=await g.evaluate("KL");await g.evaluate("lpStop()")
        json.dump(o,open('/tmp/st/br.json','w'))
        print(er);await b.close()
try:asyncio.run(main())
finally:s.kill()
