#!/usr/bin/env python3
"""Bangun HTML tunggal: python3 build_single.py 7.21.0 out.html  (inline css + semua js; app.js sebagai text/plain #vr-app)"""
import sys,re
ver,out=sys.argv[1],sys.argv[2]
import base64
fnt=lambda t:re.sub(r'url\(\.\./(font/[\w-]+\.woff2)\)',lambda m:'url(data:font/woff2;base64,%s)'%base64.b64encode(open('docs/'+m[1],'rb').read()).decode(),t)  # huruf tambahan ditanam di HTML
rd=lambda p:open('docs/'+p,encoding='utf8').read() if not p.endswith('.css') else fnt(open('docs/'+p,encoding='utf8').read())
esc=lambda s:s.replace('</script','<\\/script')
idx=rd('index.html')
order=re.findall(r'<script src="js/([^"]+)"></script>',idx)
# kepala halaman DIAMBIL dari index.html supaya tidak pernah berbeda dari ZIP; hanya manifest (butuh server) dibuang, ikon disisipkan
import base64
b64=lambda p:base64.b64encode(open('docs/'+p,'rb').read()).decode()
head=idx[:idx.index('</head>')]
head=re.sub(r'<link rel="manifest"[^>]*>\n?','',head);head=re.sub(r'<link rel="stylesheet"[^>]*>','',head)
head=re.sub(r'<title>.*?</title>','<title>Vortaro v%s</title>'%ver,head)
head=re.sub(r'href="(icons/[^"]+)"',lambda m:'href="data:image/%s;base64,%s"'%('svg+xml' if m[1].endswith('svg') else 'png',b64(m[1])),head)+'<style>'
css=re.findall(r'<link rel="stylesheet" href="([^"]+)"',idx);assert css
tunda=re.findall(r'<script src="js/([^"]+)" defer></script>',idx);assert 'ui.js' in tunda
skl=re.search(r'<body>(.*?</main>)',idx,re.S).group(1)  # animasi pembuka (#pmb) + main
assert 'id="pmb"' in skl and 'id="v"' in skl
h=[head]+[rd(c) for c in css]+['</style></head><body>'+skl+'<nav id="n"></nav>\n']
import glob,os
# isi docs/database ditanam sebagai JSON (bukan lewat db-muat.js, yang butuh server)
import json,subprocess
assert 'db-muat.js' in order;order.remove('db-muat.js')
DB={f:json.loads(rd('database/'+f+'.json')) for f in subprocess.run(['node','tools/db.js','--berkas'],capture_output=True,text=True,check=True).stdout.split()}
KAL={f:DB.pop(f) for f in list(DB) if f.startswith(('kalimat','bacaan/','grammar_pov/','poliglot'))}
def tanam(id,o):h.append('<script type="application/json" id="%s">'%id+json.dumps(o,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')+'</script>\n')
for f in order:
    if f=='data-rakit.js':tanam('vrdb',DB);h.append("<script>window.VRDB=JSON.parse(document.getElementById('vrdb').textContent);document.getElementById('vrdb').remove();"+re.search(r'^function saatMuat.*$',rd('js/db-muat.js'),re.M)[0]+"</script>\n")
    h.append('<script>'+esc(rd('js/'+f))+'\n</script>\n')
    if f=='gsb-load.js':  # HTML tunggal tetap lengkap: semua bahasa disisipkan, pemuat dimatikan
        tanam('vrkal',KAL);h.append("<script>{const e=document.getElementById('vrkal'),k=JSON.parse(e.textContent);for(const f in k)f.startsWith('bacaan/')?dbBacaan(f.slice(7),k[f]):f.startsWith('grammar_pov/')?dbPov(k[f]):f=='poliglot'?dbPoliglot(k[f]):(f.startsWith('kalimat_')?dbKalimatKata:dbKalimat)(k[f]);e.remove()}window.GSB_INLINE=1</script>\n")
for f in tunda:h.append('<script>'+esc(rd('js/'+f))+'\n</script>\n')  # 7.116: sebelumnya back.js tidak ikut HTML tunggal
for f in('ort',):h.append('<script type="text/plain" id="vxb-%s">'%f+b64('suara/'+f+'.bin')+'</script>\n')  # mesin suara
h.append('<script type="text/plain" id="vr-app">'+esc(rd('js/app.js'))+'\n</script>\n')
h.append("<script>/* 7.29.2: vr-app kini SEBELUM skrip ini + tunggu DOM selesai (sebelumnya balapan: boot selesai sebelum #vr-app terurai -> null.textContent) */\nconst vrGo=()=>(window.DATA_OK?VRS.boot(typeof SK!='undefined'?SK:undefined):Promise.reject(new Error('data kosakata tidak lengkap'))).then(()=>{const e=document.getElementById('vr-app');if(!e)throw new Error('vr-app tidak ada (HTML terpotong?)');const s=document.createElement('script');s.textContent=e.textContent;document.body.appendChild(s)}).catch(vrFatal);\nif(document.readyState==='loading')document.addEventListener('DOMContentLoaded',vrGo);else vrGo()</script></body></html>\n")
open(out,'w',encoding='utf8').write(''.join(h));print(out,sum(map(len,h))//1024,'KB; skrip:',order)
