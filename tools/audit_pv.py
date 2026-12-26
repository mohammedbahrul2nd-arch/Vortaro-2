#!/usr/bin/env python3
"""Audit kartu grammar (semua bahasa/level, default en) yang memuat BANYAK phrasal verb dalam satu kartu.
Heuristik: hitung pasangan «verba + partikel» (kamus VERBS x PART) pada judul + pola + penjelasan + contoh + kalimat GSB.
Keluaran: daftar kartu (level, indeks, judul, jumlah phrasal verb berbeda, contoh). Pakai: python3 -I tools/audit_pv.py [bhs] [minimum=3]"""
import json,re,sys,os,collections
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));L=sys.argv[1] if len(sys.argv)>1 else 'en';MIN=int(sys.argv[2]) if len(sys.argv)>2 else 3
l0=open(os.path.join(R,'tools/data_src/data.js'),encoding='utf8').read().split('\n')[0]
G=json.JSONDecoder().raw_decode(l0,l0.find('"G":[')+4)[0]
PART='up|down|on|off|out|in|over|away|back|about|around|along|through|across|into|by|apart|ahead|together|aside|forward|after|with|for|to|of'
V='give|take|get|put|look|come|go|run|break|turn|pick|bring|make|set|call|carry|check|cut|fall|find|hold|keep|let|pass|pull|show|stand|throw|wake|work|work|figure|hang|drop|fill|log|sign|try|wear|wind|move|pipe|shut|step|play|nod|kick|lay|count|catch|drag|die|rely|deal|end|face|hand|help|join|knock|lock|mix|point|read|rule|run|sort|speak|stick|switch|tear|think|use|wash|watch|write|back|blow|burn|clean|clear|cheer|calm|cross|dress|eat|fit|grow|head|hold|keep|kick|line|mess|open|pay|pick|rip|sell|send|settle|shake|slow|speed|stay|stop|sum|team|tidy|touch|track|warm|wipe|wrap'
RX=re.compile(r'\b(?:(?:%s)(?:s|es|ed|ing|ting|ning|d|n|ken|ne|ung|en|t|ew|ove|ave|ook|ame|ot|ut|id|ade|ept)?)\s+(?:(?:%s)\b)(?:\s+(?:%s)\b)?'%(V,PART,'with|to|of|on|for|up|out|into'),re.I)
STOP={'to','of','in','on','for','with','by','at'}
gs={}
for lv in ['A1','A2','B1','B2','C1','C2']:
    f=os.path.join(R,'tools/gsb_src/%s_%s.txt'%(L,lv))
    if os.path.exists(f):
        cur=None
        for raw in open(f,encoding='utf8'):
            m=re.match(r'^#(\d+)',raw)
            if m: cur=(lv,int(m.group(1)));gs[cur]=[];continue
            if cur and raw.strip(): gs[cur].append(raw.split('|')[0])
idx=collections.Counter();rows=[]
for g in G:
    if g[1]!=L: continue
    i=idx[g[2]];idx[g[2]]+=1
    head=' '.join([g[4],g[6],g[5]]);txt=head+' '+' '.join(x.split('\n')[0] for x in g[7])
    hs={re.sub(r'\s+',' ',m.group(0).lower()) for m in RX.finditer(head)}
    ts={re.sub(r'\s+',' ',m.group(0).lower()) for m in RX.finditer(' '.join(gs.get((g[2],i),[])))}
    sc=len(hs)
    if sc>=MIN or (len(ts)>=MIN*2 and sc>=2): rows.append((g[2],i,g[4],sc,len(ts),sorted(hs)[:8]))
for r in rows: print('%s #%d | %s | judul/pola=%d, kalimat=%d | %s'%r)
print(len(rows),'kartu')
