"""Konsep khusus bahasa baru (konsep_baru.tsv): js(keys) = kode yang menambahkannya ke akhir D.C bila belum ada. Dipakai baru_build, fr_build, es_build, pasang_kosakata."""
import os,json
KB={};
for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'konsep_baru.tsv'),encoding='utf8'):
    if l.strip() and l[0]!='#':
        k,p,t=l.rstrip('\n').split('|');assert k not in KB and k[0]==p,l;KB[k]=(p,t)
def js(keys):
    x=[[k,*KB[k]] for k in KB if k in set(keys)]
    return 'for(const[k,p,t]of '+json.dumps(x,ensure_ascii=False,separators=(',',':'))+')if(!M.has(k)){const c=[k,p,t,{}];D.C.push(c);M.set(k,c)}' if x else ''
