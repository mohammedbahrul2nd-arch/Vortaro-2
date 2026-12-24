#!/usr/bin/env python3
"""Cari KANDIDAT sorotan grammar yang meleset di tools/gsb_src (bukan vonis). Jalankan dari folder vortaro/."""
import glob,re,collections,os
C=collections.Counter();ex=collections.defaultdict(list);per=collections.Counter()
for f in sorted(glob.glob('tools/gsb_src/*.txt')):
    n=os.path.basename(f)[:-4];card=''
    for ln,l in enumerate(open(f,encoding='utf8'),1):
        if l.startswith('#'): card=l.strip();continue
        c=[x.strip() for x in l.split('|')]
        if len(c)<4: continue
        C['total']+=1;arti,hl=c[1],c[3]
        def add(k):
            C[k]+=1;per[n]+=1
            if len(ex[k])<3: ex[k].append(f'{n}:{ln} {card} :: {c[0]} | {arti} | {c[2]} | {hl}')
        if hl=='-': add('kosong');continue
        if '#' in hl: continue
        ps=[p for p in re.split(r'\s*(?:…|\.\.\.)\s*',hl) if p]
        for p in ps:
            w=len(re.findall(r'(?<!\w)'+re.escape(p)+r'(?!\w)',arti,re.I))
            if w>1: add('ganda');break
            if w==0 and p.lower() in arti.lower() and not re.search(r'(?<!\w)(?:se|ku|kau)?'+re.escape(p)+r'(?:ku|mu|nya|lah|kah|pun)*(?!\w)',arti,re.I): add('potong_kata');break
        else:
            if sum(map(len,ps))>len(arti)*.6: add('terlalu_lebar')
print(dict(C));print(per.most_common(8))
for k,v in ex.items(): print('##',k,*v,sep='\n')
