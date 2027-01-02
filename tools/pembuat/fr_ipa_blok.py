import sys,re
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import fr_ipa as ipa
for f in sys.argv[1:]:
    o=[]
    for l in open(f,encoding='utf8'):
        l=l.rstrip('\n')
        if l and l[0] not in '=@#' :
            a=l.lstrip('*').split('|')
            if len(a)==2:
                t=re.sub(r'[\[\]{}]','',a[0]);x=ipa.kalimat(t.replace('-',' - ') if 0 else t)
                l=l+'|'+(x or 'XX')
        o.append(l)
    open(f.replace('.txt','.ipa.txt'),'w',encoding='utf8').write('\n'.join(o)+'\n')
    print(f,sum('|XX' in x for x in o))
