#!/usr/bin/env python3
"""Pemenggalan dan cara baca (furigana) semua kata Jepang yang muncul di kalimat Vortaro -> docs/js/furi.js
  pip install --break-system-packages sudachipy sudachidict_core ;  python3 tools/furi_buat.py
Isi: FURI = "bentuk di teks=baca,kata dasar|…". Bacaan yang bergantung konteks (人: ひと/にん/じん) ditulis sebagai "sebelumnya>bentuk" atau "bentuk<sesudahnya".
Jalankan ulang bila kalimat Jepang bertambah. Akhir skrip mengukur ketepatan terhadap penganalisisnya."""
import asyncio,json,os,re,collections,threading,http.server,functools,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS="""()=>{const P=new Set(),W=[],add=f=>{f=String(f||'').replace(/\\s+/g,'');if(f&&f.length<200&&/[㐀-鿿々]/.test(f))P.add(f)};
for(const k in GSB)if(k.split('|')[1]=='ja')GSB[k].forEach(r=>add(r[0]));for(const k in GSK)if(/@ja/.test(k))GSK[k].forEach(x=>add(Array.isArray(x)?x[0]:x));
for(const c of D.C)for(const e of c[3].ja||[]){add(vtSplitEx(e[2]).f);W.push([e[0],e[1]])}
for(const g of D.G)if(g[1]=='ja')for(const x of g[7]||[])add(gzLn(x)[0]);return[[...P],W]}"""
async def ambil():
    from playwright.async_api import async_playwright
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(s,*a):pass
    sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=R+'/docs'));threading.Thread(target=sv.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch();g=await(await b.new_context(service_workers='block')).new_page();await g.goto('http://127.0.0.1:%d/index.html'%sv.server_port)
        await g.wait_for_function("typeof gsbAda!='undefined'&&gsbAda.size==GSB_LANGS.length",timeout=120000);r=await g.evaluate(JS);await b.close();return r
KJ=re.compile('[㐀-鿿々]');hira=lambda s:''.join(chr(ord(c)-96) if 'ァ'<=c<='ヶ' else c for c in s)
# bacaan lazim yang berbeda dari pilihan penganalisis (resmi/tulisan)
GANTI={(a,b):c for a,b,c in (x.split() for x in '''私 わたくし わたし;私達 わたくしたち わたしたち;私たち わたくしたち わたしたち;日本 にっぽん にほん;日本人 にっぽんじん にほんじん;日本中 にっぽんじゅう にほんじゅう;明日 あす あした;明後日 みょうごにち あさって;一昨日 いっさくじつ おととい;一昨日 おとつい おととい
時々 じじ ときどき;下 もと した;箱 ばこ はこ;言う ゆう いう;鶏肉 けいにく とりにく;昨夜 さくや ゆうべ;込む ごむ こむ;所謂 しょい いわゆる;洒落 しゃらく しゃれ;未だ いまだ まだ;蒸す ふかす むす;就く づく つく;擦る する こする;米 べい こめ;種 しゅ たね;品 ひん しな;数 すう かず;位 い くらい;白髪 はくはつ しらが;盛り もり さかり;良い よい いい;家 うち いえ;他 た ほか;留守 りゅうしゅ るす;一言 いちげん ひとこと;色々 いろいろ いろいろ;十 とお じゅう;下手 しもて へた;上手 うわて じょうず;行って おこなって いって;行った おこなった いった;言った ゆった いった;言って ゆって いって;言い ゆい いい;言わ ゆわ いわ;言え ゆえ いえ;市場 しじょう いちば;一日 いちじつ いちにち'''.replace('\n',';').split(';'))}
def main():
    from sudachipy import dictionary,tokenizer
    tk=dictionary.Dictionary().create();C=tokenizer.Tokenizer.SplitMode.C
    P,W=asyncio.run(ambil());print(len(P),'kalimat',len(W),'kata kartu')
    def urai(t):
        o=[]
        for m in tk.tokenize(t,C):
            s,p=m.surface(),m.part_of_speech();r=hira(m.reading_form())
            if p[0] in('補助記号','空白','記号'):o.append(None);continue
            sambung=o and o[-1] and o[-1][3] and (p[0]=='助動詞' and s[0]=='だ' and re.search('[んい]$',o[-1][0]) and o[-1][4]=='動詞' or p[0]=='助動詞' and m.dictionary_form() not in('だ','です','らしい','みたい','よう') or p[0]=='助詞' and s in('て','で','ば') and p[1]=='接続助詞' or p[0]=='動詞' and p[1]=='非自立可能' and 0)
            if sambung:
                q=o[-1];q[0]+=s;q[1]+=r;continue
            r=GANTI.get((s,r),r)
            o.append([s,r,m.dictionary_form(),p[0] in('動詞','形容詞','助動詞'),p[0]])
        return o
    X=collections.defaultdict(collections.Counter);L={};U=[]
    for t in P:
        u=urai(t);U.append((t,u))
        for i,q in enumerate(u):
            if q:
                pv=u[i-1][0] if i and u[i-1] else '';nx=u[i+1][0] if i+1<len(u) and u[i+1] else ''
                X[q[0]][q[1],pv,nx]+=1;L.setdefault(q[0],collections.Counter())[q[2]]+=1
    T={};ganda=0
    for s,c in X.items():
        by=collections.Counter()
        for (r,pv,nx),n in c.items():by[r]+=n
        top=by.most_common(1)[0][0];lm=L[s].most_common(1)[0][0];kj=bool(KJ.search(s))
        if not kj and lm==s and len(s)==1:continue
        T[s]=(top if kj else '')+(','+lm if lm!=s else '')
        if kj and len(by)>1:
            ganda+=1;A=collections.defaultdict(collections.Counter);B=collections.defaultdict(collections.Counter)
            for (r,pv,nx),n in c.items():A[pv][r]+=n;B[nx][r]+=n
            for (r,pv,nx),n in c.items():
                if r==top:continue
                if pv and A[pv].most_common(1)[0][0]==r and sum(A[pv].values())==A[pv][r]:T[pv+'>'+s]=r
                elif nx and B[nx].most_common(1)[0][0]==r and sum(B[nx].values())==B[nx][r]:T[s+'<'+nx]=r
    out='|'.join(k+('='+v if v else '') for k,v in sorted(T.items()))
    open(R+'/docs/js/furi.js','w',encoding='utf8').write('/* DIBUAT oleh tools/furi_buat.py; jangan edit manual. Pemenggalan, cara baca, dan kata dasar bahasa Jepang di kalimat Vortaro. */\nvar FURI='+json.dumps(out,ensure_ascii=False)+';\n')
    print(len(T),'bentuk,',ganda,'berbacaan ganda,',len(out.encode())//1024,'KB')
    json.dump([[t,[q and q[:3] for q in u]] for t,u in U],open('/tmp/furi_uji.json','w'),ensure_ascii=False);json.dump(W,open('/tmp/furi_kartu.json','w'),ensure_ascii=False)
main()
