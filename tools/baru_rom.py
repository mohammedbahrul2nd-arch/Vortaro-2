"""Romanisasi Korea (Revised Romanization), Rusia, dan Arab untuk kalimat. Dipakai baru_build.py dan gsb_tanda.py."""
import unicodedata
from latin_ar import latin
CHO=['g','kk','n','d','tt','r','m','b','pp','s','ss','','j','jj','ch','k','t','p','h']
JUNG=['a','ae','ya','yae','eo','e','yeo','ye','o','wa','wae','oe','yo','u','wo','we','wi','yu','eu','ui','i']
C='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
T=['','ㄱ','ㄲ','ㄱㅅ','ㄴ','ㄴㅈ','ㄴㅎ','ㄷ','ㄹ','ㄹㄱ','ㄹㅁ','ㄹㅂ','ㄹㅅ','ㄹㅌ','ㄹㅍ','ㄹㅎ','ㅁ','ㅂ','ㅂㅅ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ']
END={'ㄱ':'ㄱ','ㄲ':'ㄱ','ㅋ':'ㄱ','ㄴ':'ㄴ','ㄷ':'ㄷ','ㅅ':'ㄷ','ㅆ':'ㄷ','ㅈ':'ㄷ','ㅊ':'ㄷ','ㅌ':'ㄷ','ㅎ':'ㄷ','ㄹ':'ㄹ','ㅁ':'ㅁ','ㅂ':'ㅂ','ㅍ':'ㅂ','ㅇ':'ㅇ'}
CLUSTER={'ㄱㅅ':'ㄱ','ㄴㅈ':'ㄴ','ㄴㅎ':'ㄴ','ㄹㄱ':'ㄱ','ㄹㅁ':'ㅁ','ㄹㅂ':'ㄹ','ㄹㅅ':'ㄹ','ㄹㅌ':'ㄹ','ㄹㅍ':'ㅂ','ㄹㅎ':'ㄹ','ㅂㅅ':'ㅂ'}
FIN={'':'','ㄱ':'k','ㄴ':'n','ㄷ':'t','ㄹ':'l','ㅁ':'m','ㅂ':'p','ㅇ':'ng'}
ASP={'ㄱ':'ㅋ','ㄷ':'ㅌ','ㅂ':'ㅍ','ㅈ':'ㅊ'}
def rom_ko(word):
    syl=[]
    for ch in word:
        n=ord(ch)-0xAC00
        syl.append([C[n//588],n%588//28,T[n%28]] if 0<=n<11172 else ch)
    for i in range(len(syl)-1):
        a,b=syl[i],syl[i+1]
        if isinstance(a,str) or isinstance(b,str) or not a[2]: continue
        t,o=a[2],b[0]
        if o=='ㅇ':
            if t=='ㅇ': continue
            if t[-1]=='ㅎ': t=t[:-1]
            if not t: a[2]='';continue
            keep,move=t[:-1],t[-1]
            if b[1]==20 and move in 'ㄷㅌ': move={'ㄷ':'ㅈ','ㅌ':'ㅊ'}[move]
            a[2],b[0]=keep,move
        elif t[-1]=='ㅎ' and o in ASP: a[2],b[0]=t[:-1],ASP[o]
        elif o=='ㅎ' and t[-1] in ASP: a[2],b[0]=t[:-1],ASP[t[-1]]
    for i,a in enumerate(syl):
        if isinstance(a,str): continue
        t=CLUSTER.get(a[2],END.get(a[2],''));b=syl[i+1] if i+1<len(syl) and not isinstance(syl[i+1],str) else None
        if b:
            o=b[0]
            if o in 'ㄴㅁ' and t in ('ㄱ','ㄷ','ㅂ'): t={'ㄱ':'ㅇ','ㄷ':'ㄴ','ㅂ':'ㅁ'}[t]
            elif o=='ㄹ' and t in ('ㅁ','ㅇ'): b[0]='ㄴ'
            elif o=='ㄹ' and t in ('ㄱ','ㅂ'): t={'ㄱ':'ㅇ','ㅂ':'ㅁ'}[t];b[0]='ㄴ'
            elif (t,o) in (('ㄴ','ㄹ'),('ㄹ','ㄴ'),('ㄹ','ㄹ')): t='ㄹ';b[0]='LL'
        a[2]=t
    return ''.join(a if isinstance(a,str) else ('l' if a[0]=='LL' else CHO[C.index(a[0])])+JUNG[a[1]]+FIN[a[2]] for a in syl)
RU=dict(zip('абвгдезийклмнопрстуфхцчшщъыьэюяёж',['a','b','v','g','d','e','z','i','y','k','l','m','n','o','p','r','s','t','u','f','kh','ts','ch','sh','shch','’','y','’','e','yu','ya','yo','zh']))
def rom_ru(w):
    out='';prev=' '
    for ch in w:
        if ch=='\u0301': out+=ch;continue
        x=RU.get(ch.lower(),ch)
        if ch.lower()=='е' and (prev in ' -аеёиоуыэюяъь'): x='ye'
        if ch.isupper(): x=x[:1].upper()+x[1:]
        out+=x;prev=ch.lower()
    return unicodedata.normalize('NFC',out)
def kalimat(code,t):
    f={'ko':rom_ko,'ru':rom_ru,'ar':latin}.get(code)
    if not f:return ''
    r=f(t);return r[:1].upper()+r[1:]
