import re
ST='dan yang di ke dari untuk atau dengan tidak sangat lebih hal orang secara bersifat sekali kecil besar alat tempat suatu sesuatu seseorang kata resmi milik negara sendiri bagian jenis kumpulan uang sama tanpa pada dalam sebuah para juga'.split()
def akar(w):
    w=re.sub('nya$','',w);o=w
    for p,r in(('memper',''),('meng',''),('meny','s'),('mem','p'),('men','t'),('me',''),('peng',''),('peny','s'),('pem','p'),('pen','t'),('per',''),('ber',''),('ter',''),('di',''),('ke',''),('se',''),('pe','')):
        if o.startswith(p) and len(o)-len(p)>=3:o=r+o[len(p):];break
    for s in('kan','an','i'):
        if o.endswith(s) and len(o)-len(s)>=4:o=o[:-len(s)];break
    return o
def A(t):
    o=set()
    for w in re.findall('[a-zé-]+',t.lower()):
        if w in ST or len(w)<3:continue
        o.add(w);a=akar(w);o.add(a)
        if a[0] in 'pt':o.add({'p':'b','t':'d'}[a[0]]+a[1:])
        if a[0] in 'aiueo':o.add('k'+a)
        for z in(akar(a),):
            if len(z)>=4:o.add(z)
    return {x for x in o if len(x)>=4}
def sama(a,b):return bool(A(a)&A(b))
