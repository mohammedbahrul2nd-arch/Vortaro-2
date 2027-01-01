#!/usr/bin/env python3
"""Hitung isi bawaan yang masih sama/mirip dengan berkas Excel sumber (berkasnya TIDAK boleh disimpan di proyek).
  python3 -I tools/cek_mirip.py /tmp/berkas.xlsx                      -> ringkasan per bahasa dan level
  python3 -I tools/cek_mirip.py /tmp/berkas.xlsx --daftar ja N4 kosakata   -> kata/kartu yang perlu diganti (tanpa kalimat sumbernya)
Lembar: HSK n, N n, DE xx, ESP xx (Esperanto). Mirip = irisan pasangan huruf >= 0,75."""
import collections,json,os,re,sys,unicodedata
import openpyxl
B=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'docs','database')
n=lambda s:re.sub(r'[\W_]+','',re.sub(r'^\s*\(?\d+[.)．、]\s*','',unicodedata.normalize('NFKC',s))).lower()
SL=lambda t:'zh' if t.startswith('HSK') else 'ja' if re.match(r'N\d',t) else 'de' if t.startswith('DE') else 'eo' if t.startswith('ESP') else ''
bg=lambda q:frozenset(q[i:i+2] for i in range(len(q)-1))
def sumber(f):
    X=collections.defaultdict(set)
    for ws in openpyxl.load_workbook(f,data_only=True,read_only=True):
        l=SL(ws.title)
        if not l:continue
        for r in ws.iter_rows(values_only=True):
            for c in r:
                if not isinstance(c,str) or len(c)<3:continue
                for p in [c]+re.split(r'\n+|(?<=[。！？])|[(（]',c)+re.split(r'(?<=[.!?])\s+',c):
                    q=n(p)
                    if len(q)>=(4 if l in('zh','ja') else 10):X[l].add(q)
    return X
class Mirip:
    def __init__(s,Q):
        s.P=Q;s.Q=[bg(q) for q in Q];s.ix=collections.defaultdict(list)
        for i,b in enumerate(s.Q):
            for g in b:s.ix[g].append(i)
    def __call__(s,t):
        q=n(t);b=bg(q)
        if q in s.P:return 1.
        if len(b)<4:return 0.
        c=collections.Counter()
        for g in sorted(b,key=lambda g:len(s.ix.get(g,())))[:max(4,len(b)//2)]:c.update(s.ix.get(g,()))
        return max([len(b&s.Q[i])/len(b|s.Q[i]) for i,_ in c.most_common(25)] or [0.])
def main():
    X=sumber(sys.argv[1]);mau=sys.argv[3:6] if '--daftar' in sys.argv else None
    J=lambda f:json.load(open(os.path.join(B,f),encoding='utf8'))['baris']
    for l in([mau[0]] if mau else sorted(X)):
        M=Mirip(X[l]);H=collections.Counter()
        for r in J(f'kosakata/{l}.json'):
            if r[4] and (not mau or mau[1:]==[r[5],'kosakata']) and M(re.split(r'[(（]',r[4])[0])>=.75:
                H[r[5],'kosakata']+=1
                if mau:print(r[2],'|',r[0])
        for r in J(f'grammar/{l}.json'):
            for i,x in enumerate(r[6]):
                if (not mau or mau[1:]==[r[1],'grammar']) and M(re.split(r'[\n(]',x)[0])>=.75:
                    H[r[1],'grammar']+=1
                    if mau:print(r[0],'| contoh',i+1)
        print(l,', '.join(f'{a} {b} {c}' for (a,b),c in sorted(H.items())) or 'bersih')
if __name__=='__main__':main()
