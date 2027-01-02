#!/usr/bin/env python3
"""Pastikan HTML tunggal benar-benar sama dengan ZIP.  python3 tools/cek_html.py <vortaro.html> <vortaro-pwa.zip>
1 Isi: setiap css/js di dalam ZIP ada utuh di HTML (byte demi byte), urutan muat sama, tidak ada berkas terlewat/berlebih, versi sama.
2 Perilaku: ZIP (disajikan lewat server) dan HTML dibuka di browser dengan waktu & acak yang sama; data, fungsi global, dan tampilan
  semua layar + sambutan + isi 14 bahasa dibandingkan. Dijalankan otomatis oleh rakit.py; bila berbeda, rilis dibatalkan."""
import sys,re,zipfile,tempfile,os,asyncio,threading,http.server,functools,hashlib
html,zp=sys.argv[1:3];H=open(html,encoding='utf8',newline='').read();T=tempfile.mkdtemp();bad=[]
with zipfile.ZipFile(zp) as z:z.extractall(T)
R=os.path.join(T,'vortaro/docs');rd=lambda p:open(os.path.join(R,p),encoding='utf8',newline='').read()
idx=rd('index.html');blok=re.findall(r'<script(?: type="text/plain" id="vr-app")?>(.*?)</script>',H,re.S);blok=[b.replace('<\\/script','</script').rstrip('\n') for b in blok]
posisi={}
semua=sorted(os.path.relpath(os.path.join(d,f),R) for d,_,fs in os.walk(R) for f in fs if f.endswith(('.js','.css')))
for f in semua:
    t=rd(f)
    if f in('sw.js','js/db-muat.js'):continue  # db-muat butuh server; di HTML isi database ditanam
    if f.endswith('.css'):
        import base64;t=re.sub(r'url\(\.\./(font/[\w-]+\.woff2)\)',lambda m:'url(data:font/woff2;base64,%s)'%base64.b64encode(open(os.path.join(R,m[1]),'rb').read()).decode(),t)
        if t not in H:bad.append('css berbeda: '+f)
        continue
    t=t.replace('<\\/script','</script').rstrip('\n');n=[i for i,b in enumerate(blok) if b==t]
    if len(n)!=1:bad.append('js %s: %s'%('tidak ada/berbeda' if not n else 'ganda',f))
    else:posisi[f]=n[0]
urut=['js/'+x for x in re.findall(r'<script src="js/([^"]+)"',idx)]
for a,b in zip(urut,urut[1:]):
    if a in posisi and b in posisi and posisi[a]>posisi[b]:bad.append('urutan muat: %s setelah %s'%(a,b))
sisa=[b[:70] for i,b in enumerate(blok) if i not in posisi.values()]
import json;tanam={k:v for x in re.findall(r'<script type="application/json" id="vr(?:db|kal)">(.*?)</script>',H,re.S) for k,v in json.loads(x).items()};adb={os.path.relpath(os.path.join(d,f),R+'/database')[:-5]:json.loads(rd(os.path.relpath(os.path.join(d,f),R))) for d,_,fs in os.walk(R+'/database') for f in fs if f.endswith('.json')}
if tanam!=adb:bad.append('isi database berbeda')
if len(sisa)!=3:bad.append('skrip tambahan di HTML: %s'%sisa)
badan=lambda s:re.search(r'<body>(.*?</main>)',s,re.S)[1]
if badan(idx)!=badan(H):bad.append('kerangka halaman / animasi pembuka berbeda')
v=re.search(r"VERSION='([\d.]+)'",rd('sw.js'))[1];g=re.search(r"GM_VER='([\d.]+)'",H)[1]
if not(v==g and 'Vortaro v'+v in H):bad.append('versi: ZIP %s, HTML %s'%(v,g))
print('isi: %d berkas dibandingkan, versi %s'%(len(semua)-1,v))
SEED="""(()=>{let s=7;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};const D0=Date,t0=D0.UTC(2026,11,25,3,0,0);
class D1 extends D0{constructor(...a){a.length?super(...a):super(t0)}static now(){return t0}}window.Date=D1;window.__acak=()=>{s=7}})()"""
SIDIK="""()=>{const h=x=>{let a=5381,b=52711;for(let i=0;i<x.length;i++){const c=x.charCodeAt(i);a=(a*33)^c;b=(b*31)^c}return(a>>>0)+'-'+(b>>>0)+'-'+x.length},o={};
 o.kata=h(JSON.stringify(D.C));o.grammar=h(JSON.stringify(D.G));o.level=h(JSON.stringify([D.L,D.GL]));o.sudutPandang=h(JSON.stringify(Object.keys(GPOV).sort().map(k=>[k,GPOV[k]])));o.kalimatBawaan=h(JSON.stringify(Object.keys(GSB).sort().map(k=>[k,GSB[k]])));
 for(const k of Object.getOwnPropertyNames(window).sort()){try{const v=window[k];if(typeof v=='function'&&!/\\[native code\\]/.test(v))o['fn '+k]=h(String(v))}catch(e){}}return o}"""
async def jalan():
    from playwright.async_api import async_playwright
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(s,*a):pass
    sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=R));threading.Thread(target=sv.serve_forever,daemon=True).start()
    hs=[]
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for nama,url in(('ZIP','http://127.0.0.1:%d/index.html'%sv.server_port),('HTML','file://'+os.path.abspath(html))):
            c=await b.new_context(viewport={'width':360,'height':740},service_workers='block',reduced_motion='reduce');g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));await g.add_init_script(SEED)
            await g.goto(url);await g.wait_for_function("typeof render=='function'&&!document.querySelector('.skl')&&document.querySelector('.lks')",timeout=90000)
            tanya=await g.evaluate("document.querySelector('.lks').innerHTML");await g.evaluate("document.querySelector('.lks [data-cd=lklewat]').click()")
            await g.wait_for_function("document.querySelector('.vrob')")
            # ZIP memuat kalimat bawaan bertahap; tunggu lengkap supaya adil
            await g.wait_for_function("typeof GSB_INLINE!='undefined'||gsbAda.size==GSB_LANGS.length",timeout=90000);await g.wait_for_timeout(500)
            o=await g.evaluate(SIDIK);teks=lambda s:g.evaluate("s=>{const e=document.querySelector(s);return e?e.innerHTML.replace(/ style=\"animation[^\"]*\"/g,''):''}",s)
            o['layar tempat simpan']=tanya;o['layar sambutan']=await teks('.vrob');await g.evaluate("document.querySelector('.vrob a').click()");o['layar pilih bahasa']=await teks('.vrob')
            for q in('[data-ob=ko]','[data-ob=ja]','[data-ob=de]','[data-ob=ok]'):await g.evaluate("q=>document.querySelector('.vrob '+q).click()",q)
            o['layar pilih level']=await teks('.vrob');await g.evaluate("document.querySelector('.vrob').remove()")
            for l in await g.evaluate("D.L.map(l=>[l[0],l[4][0]])"):
                await g.evaluate("([l,v])=>{S.o.onb=1;S.o.ff=[l+':'+v];S.o.gff=[l+':'+v];S.o.deck='all';fcCur=null;fcQV++;__acak();save();render()}",l)
                for t in('hm','fc','gm','gr','list','lib','stats','set'):
                    await g.evaluate("t=>{__acak();vrTab(t)}",t);await g.wait_for_timeout(120 if t!='set' else 200)
                    if t=='gm':await g.wait_for_function("!/menghitung…/.test(document.querySelector('#v').innerText)",timeout=30000)
                    o['layar %s %s'%(l[0],t)]=await g.evaluate("document.querySelector('#v').innerText")
                await g.evaluate("()=>{vrTab('fc');const e=[...document.querySelectorAll('#v button')].find(e=>/Tampilkan jawaban/.test(e.innerText));e&&e.click()}");o['jawaban '+l[0]]=await g.evaluate("document.querySelector('#v').innerText")
            o['gaya']=await g.evaluate("[...document.styleSheets].map(s=>[...s.cssRules].map(r=>r.cssText.replace(/url\\([^)]*\\)/g,'url()')).join('')).join('')")
            if er:bad.append('error JS di %s: %s'%(nama,er[:3]))
            hs.append(o);await c.close()
        await b.close()
    A,B=hs
    for k in sorted(set(A)|set(B)):
        x,y=A.get(k),B.get(k)
        if x!=y:
            i=next((i for i,(p1,q1) in enumerate(zip(x or '',y or '')) if p1!=q1),0);bad.append('%s berbeda: ZIP «%s» HTML «%s»'%(k,(x or '-')[max(0,i-30):i+60],(y or '-')[max(0,i-30):i+60]))
    print('perilaku: %d hal dibandingkan (%d layar)'%(len(A),sum(k[:5] in('layar','jawab') for k in A)))
asyncio.run(jalan())
if bad:
    print('BERBEDA (%d):'%len(bad));[print(' -',x) for x in bad[:25]];sys.exit(1)
print('HTML SAMA DENGAN ZIP')
