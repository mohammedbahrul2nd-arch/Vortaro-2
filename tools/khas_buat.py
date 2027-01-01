#!/usr/bin/env python3
"""Bangun ulang tabel kasus_rusia di docs/database/game/kasus.json (game kasus Rusia, games6.js) dari kalimat Rusia di database (kosakata & kalimat grammar).
Kasus ditentukan dengan pymorphy3 (pip install pymorphy3) dan hanya dipakai bila kasusnya pasti. Tanpa pilihan: hitung saja. Tambahkan --pasang untuk menulis (mengganti seluruh tabel).
Akar kata Arab, fokus Tagalog, dan nomina Turki diedit langsung di docs/database/game/khas.json."""
import json,os,re,subprocess,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,R+'/tools')
import gramdb
# ---------- Rusia
import pymorphy3
M=pymorphy3.MorphAnalyzer()
js=r"""process.chdir(process.argv[1]);const V=require(process.argv[1]+'/tests/load.js'),fs=require('fs'),vm=require('vm');const c={GSB:{}};vm.createContext(c);vm.runInContext(require(process.argv[1]+'/tools/db.js').kal('ru'),c);
const o=[],s=new Set(),put=(f,i,lv)=>{if(f&&i&&!s.has(f)){s.add(f);o.push([f,i,lv])}};for(const k of V.D.C)for(const e of k[3].ru||[]){const m=/^(.+?)\s*\(([^()]+)\)\s*$/.exec(e[2]||'');if(m)put(m[1].trim(),m[2],e[3])}for(const g of V.D.G)if(g[1]=='ru'&&c.GSB[g[0]])for(const x of c.GSB[g[0]])put(x[0],x[2],g[2]);console.log(JSON.stringify(o))"""
K=json.loads(subprocess.run(['node','-e',js,R],capture_output=True,text=True,check=True).stdout)
GOV={}
for c,ps in {'gent':'без для до из из-за от у около после против кроме среди вокруг мимо ради вместо','datv':'к ко благодаря по','loct':'о об обо при','ablt':'над надо перед','accs':'через про'}.items():
    for p in ps.split():GOV[p]={c}
GOV.update({'в':{'accs','loct'},'во':{'accs','loct'},'на':{'accs','loct'},'с':{'gent','ablt'},'со':{'gent','ablt'},'за':{'accs','ablt'},'под':{'accs','ablt'}})
GERAK=set('идти ехать ходить ездить пойти поехать приехать прийти приходить приезжать вернуться возвращаться войти входить положить класть поставить ставить повесить пригласить везти нести бежать лететь летать опоздать переехать отправить упасть падать сесть'.split())
DIAM=set('жить быть работать находиться лежать стоять сидеть учиться отдыхать висеть есть купить покупать спать гулять играть ждать встретиться изучать'.split())
C6={'nomn':'nomn','gent':'gent','gen1':'gent','gen2':'gent','datv':'datv','accs':'accs','ablt':'ablt','loct':'loct','loc1':'loct','loc2':'loct'}
LV={'A1':0,'A2':1,'B1':2,'B2':3}
out=[];stat={}
e=lambda s:s.replace('ё','е').lower()
for f,arti,lv in K:
    T=[(m.group(),m.start()) for m in re.finditer(r'[А-Яа-яЁё]+(?:-[А-Яа-яЁё]+)*',f)]
    if not 3<=len(T)<=11:continue
    P=[M.parse(t) for t,_ in T];lem={p[0].normal_form for p in P};calon=[]
    for i,(t,a) in enumerate(T):
        ps=[p for p in P[i] if p.score>.02];n=[p for p in ps if p.tag.POS=='NOUN']
        if not n or ps[0].tag.POS!='NOUN' or len(n)!=len(ps) and sum(p.score for p in ps if p.tag.POS!='NOUN')>.15:continue
        lm=n[0].normal_form;n=[p for p in n if p.normal_form==lm]
        if 'Fixd' in str(n[0].tag) or 'Abbr' in str(n[0].tag) or 'Name' in str(n[0].tag) or 'Patr' in str(n[0].tag) or 'Surn' in str(n[0].tag):continue
        pre='';j=i-1;lompat=0
        while j>=0 and lompat<2:
            b=T[j][0].lower()
            if b in GOV:pre=b;break
            if P[j][0].tag.POS in('ADJF','PRTF') or 'Anum' in str(P[j][0].tag):j-=1;lompat+=1;continue
            break
        if any(ch in f[T[j][1]:a] for ch in ',.;') if j>=0 else False:continue
        ks={(C6.get(p.tag.case),p.tag.number) for p in n if p.tag.case}
        if pre:ks={x for x in ks if x[0] in GOV[pre]}
        else:
            if any(c=='nomn' for c,_ in ks):continue
        if len(ks)!=1:continue
        kas,num=next(iter(ks))
        if kas=='loct' and not pre or kas=='nomn' or kas is None:continue
        base=next(p for p in n if (C6.get(p.tag.case),p.tag.number)==(kas,num));O={}
        for c in('nomn','gent','datv','accs','ablt','loct'):
            q=base.inflect({c,num})
            if q:O[c]=q.word
        if len(O)<6:continue
        O[kas]=t.lower();buang=set()
        if 'loc2' in str(base.tag) or kas=='loct' and e(O['loct'])!=e(base.inflect({'loct',num}).word):buang.add('loct2')
        if lm in('чай','сахар','сыр','суп','лес','снег','народ','мёд','шоколад'):buang.add('datv')
        if 'не' in [w.lower() for w,_ in T] or 'нет' in [w.lower() for w,_ in T]:
            if kas in('gent','accs'):buang.add({'gent':'accs','accs':'gent'}[kas])
        if pre in('в','во','на','за','под') and kas in('accs','loct','ablt'):
            g=lem&GERAK;d=lem&DIAM;lain={'accs':'ablt' if pre in('за','под') else 'loct','loct':'accs','ablt':'accs'}[kas]
            if not(g and kas=='accs' and not d or d and kas!='accs' and not g):buang.add(lain)
        if pre in('с','со'):buang|=({'gent'} if kas=='ablt' else {'ablt'})
        # kata kerja kadang menerima dua kasus: hanya satu yang ditawarkan
        if not pre and kas=='gent':buang.add('accs')
        if not pre and kas=='accs':buang.add('gent')
        ok=e(O[kas]);sal=[];
        for c in('nomn','gent','datv','accs','ablt','loct'):
            w=O[c]
            if c==kas or c in buang or e(w)==ok or any(e(w)==e(O[b]) for b in buang if b in O) or e(w) in[e(x) for x in sal]:continue
            sal.append(w)
        if len(sal)<2:continue
        calon.append((0 if pre else 1,a,[f,a,len(t),kas,1 if num=='plur' else 0,pre,'|'.join(sal),lm]))
    # paling banyak satu soal per kalimat; preposisi diutamakan, digilir supaya semua kasus muncul
    if calon:
        calon.sort(key=lambda x:(x[0],stat.get((lv,x[2][3]),0)));q=calon[0][2];stat[lv,q[3]]=stat.get((lv,q[3]),0)+1;out.append([lv]+q)
print('kasus Rusia',len(out),dict(sorted(stat.items())))
if '--pasang' in sys.argv:
    T=gramdb.baca('game/kasus_rusia');T['baris']=out;gramdb.tulis('game/kasus_rusia',T)
if __name__=='__main__' and '--lihat' in sys.argv:
    import random;random.seed(4)
    for r in random.sample(out,70):print(r[0],r[4],r[5],'|',r[1][:r[2]]+'['+r[1][r[2]:r[2]+r[3]]+']'+r[1][r[2]+r[3]:],'|',r[7],'|',next(a for f,a,_ in K if f==r[1]))
