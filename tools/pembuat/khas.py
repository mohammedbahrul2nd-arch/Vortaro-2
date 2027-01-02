import re,json,os
F='/tmp/kerja/khas/';O=F+'o/';os.makedirs(O,exist_ok=True)
NAMA=dict(l.rstrip('\n').split('|') for l in open(F+'nama.txt')) if os.path.exists(F+'nama.txt') else {}
D=__import__('os').path.abspath(__file__).rsplit('/tools/',1)[0]+'/docs/database/'
LL='fr es pt ru tr tl ar ko'.split()
S={l:{r[0] for r in json.load(open(D+f'kosakata/{l}.json'))['baris']} for l in LL}
ada={r[0]:r[1] for r in json.load(open(D+'konsep.json'))['baris']}
PROP='prancis paris natal meksiko brasil rusia turki arab filipina korea istanbul moskow usmani soviet siberia petersburg maroko mesir yordania ramadan lebaran tula bahia rio'.split()
K={};P=[]
wr=lambda f,t:open(O+f+'.txt','w').write('\n'.join(t)+'\n') if t else None
tk=lambda w:re.sub('\u0301',"'",w)
arb=lambda w:re.sub('[\u064c\u064f](\u0651?)$',r'\1',re.sub('(\u0651)[\u064c\u064f]$',r'\1',w))
fr=dict(ip=[],n=[],a=[],v=[])
for l in LL:
    out=[];n=[];a_=[];v=[]
    for x in open(F+l+'.txt'):
        a=x.rstrip('\n').split('|');t,nm,w,ex,ar,cl,lv=a[:7];b=a[7:]
        if l=='ar' and t in 'NA':w=arb(w);b=[arb(q) for q in b]
        if l=='ru' and len(re.findall('[аеиоуыэюя]',w.lower()))==1 and 'ё' not in w:w=w.replace('\u0301','')
        teks=NAMA.get(nm) or ' '.join(p.capitalize() if p in PROP else p for p in nm.split());teks=teks[0].upper()+teks[1:]
        k=t+':'+re.sub(r'[^\w /-]','',teks.lower())
        if k in S[l] or k in K:k+=' '+l
        if k in ada:P.append((k,w))
        else:assert k not in K,k;K[k]=teks
        out.append('|'.join([k,w,ex,ar,cl,lv]))
        tp=len(b)>1 and b[1]=='-'
        if l=='fr':
            fr['ip'].append((w,ex))
            if t=='N':fr['n'].append((w,b[0],'tanpa jamak' if tp else b[1] if len(b)>1 else re.sub(r'^(le |la |l’)','les ',w)+('' if w.endswith('s') else 's')))
            if t=='A':fr['a'].append([w]+b)
            if t=='V':fr['v'].append([w]+b)
        elif l=='es' and t=='N':
            n.append(f'{w}|{b[0]}|tanpa jamak' if tp else f'{w}|{b[0]}|{b[1] if len(b)>1 else re.sub("^la ","las ",re.sub("^el ","los ",w))+"s"}')
        elif l=='pt' and t=='N':
            if b[0]!='-':n.append(w+'|'+b[0])
        elif l=='pt' and t=='V':
            if ' ' not in w:v.append(w)
        elif l in('ru','tl','tr','ko') and not(l=='ru' and b and t!='O'):pass
        elif l=='ru':
            {'N':n,'V':v,'A':a_}[t].append('|'.join([w.replace('\u0301','')]+[tk(q) for q in b]))
        elif l=='ar' and t=='N' and b:n.append('|'.join([w]+b))
        elif t=='A':a_.append('|'.join([w]+b))
        elif t=='V':v.append('|'.join([w]+b))
    wr(l,out)
    nm_={'es':('es_nomina','es_sifat','es_kerja'),'pt':('pt_nomina','pt_sifat','pt_verba'),'ru':('ru_bentuk_n','ru_bentuk_a','ru_bentuk_v'),'ar':('ar_nomina','ar_adjektiva','ar_verba')}.get(l)
    if nm_:
        for q,z in zip(nm_,(n,a_,v)):wr(q,z)
json.dump(fr,open(F+'fr_bahan.json','w'),ensure_ascii=False)
wr('konsep',[k+'|'+t for k,t in K.items()])
print('PAKAI',P);print(len(K));print(' ; '.join(K.values()))
