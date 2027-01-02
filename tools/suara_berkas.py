#!/usr/bin/env python3
"""Membuat isi docs/suara dan daftar unduhan di docs/js/suara.js.
   python3 tools/suara_berkas.py ort <folder dist onnxruntime-web>        -> docs/suara/ort.bin (mesin, MIT)
   python3 tools/suara_berkas.py daftar <folder paket npm> ...            -> mencetak daftar potongan + sidiknya (SVP di suara.js)"""
import sys,os,json,struct,gzip,hashlib,re,base64
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));O=R+'/docs/suara/';a=sys.argv
if a[1]=='ort':
    m=open(a[2]+'/ort.wasm.bundle.min.mjs','rb').read();m=re.sub(rb'\n//# sourceMappingURL.*','' .encode(),m);w=open(a[2]+'/ort-wasm-simd-threaded.wasm','rb').read()
    b=gzip.compress(struct.pack('<I',len(m))+m+w,9,mtime=0);open(O+'ort.bin','wb').write(b);print('ort',len(b))
else:
    F={}
    for d in a[2:]:
        s=open(d+'/voice.js').read();s=s[s.index('{'):s.rindex('}')+1]
        v=json.loads(s)['files'] if 'files' in s else {}
        for n,x in v.items():
            L=[]
            for p in x['parts']:
                q,c=re.match(r'(.*@[\d.]+)/(.*)',p).groups();f=os.path.join(os.path.dirname(os.path.dirname(d)),q.replace('@3sln/','3sln-').replace('@','-'),'package',c)
                b=base64.b64decode(re.search(r'"([^"]+)"',open(f).read())[1]);L.append([p,len(b),hashlib.sha256(b).hexdigest()])
            F[n]=L
    print(json.dumps(F,separators=(',',':')))
