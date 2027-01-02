import sys,re,collections,itertools,json
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))));import poliglot_hitung as H
LV=int(sys.argv[1]) if len(sys.argv)>1 and sys.argv[1].isdigit() else 3
W,K=H.muat();H.hitung(maks=LV)
P=json.load(open(H.D+'poliglot.json'))['tabel']
# pasangan yang sudah tertaut: (l,w)-(l2,w2)
T=set()
for r in P['kata']['baris']:
    for a,b in itertools.permutations(r[2],2):T.add((a[0],a[1],b[0],b[1]))
n_=lambda l,w:H.polos(H.inti(l,w)).lower()
for r in P['palsu']['baris']:
    for a,b in itertools.permutations(r[1],2):T.add((a[0],n_(a[0],a[1]),b[0],n_(b[0],b[1])))
def tt(a,b):return (a[0],a[5],b[0],b[5]) in T or (a[0],n_(a[0],a[5]),b[0],n_(b[0],b[5])) in T
ID={k:re.sub(r'\(.*?\)','',K.get(k,'')).strip().lower() for k in H.SEMUA}
E=[(k,m) for k,M in H.SEMUA.items() for m in M if m[0]!='id']
