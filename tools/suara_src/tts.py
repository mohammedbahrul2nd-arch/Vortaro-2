import numpy as np,onnxruntime as o,unicodedata,re,sys,json
M='/tmp/st/m/'
def ses(f,n=1):
    q=o.SessionOptions();q.intra_op_num_threads=n;q.inter_op_num_threads=1;return o.InferenceSession(M+f+'.onnx',q,providers=['CPUExecutionProvider'])
class T:
    def __init__(s,n=1):
        s.dp,s.en,s.ve,s.vo=[ses(f,n) for f in('duration_predictor','text_encoder','vector_estimator','vocoder')]
        b=open(M+'voice.bin','rb').read();f=np.frombuffer(b[48:],'<f4');s.ttl=f[:128000].reshape(10,50,256);s.sdp=f[128000:].reshape(10,8,16)
        raw=open(M+'unicode_indexer.bin','rb').read();s.ix=np.frombuffer(raw,'<i4')
    def pre(s,t,l):
        t=unicodedata.normalize('NFKD',t)
        for a,b in[('–','-'),('—','-'),('“','"'),('”','"'),('‘',"'"),('’',"'"),('/',' ')]:t=t.replace(a,b)
        t=re.sub(r'\s+',' ',t).strip()
        if not re.search(r'[.!?;:,\'")\]}…؟،]$',t):t+='.'
        return f'<{l}>{t}</{l}>'
    def say(s,texts,l,voice=0,steps=8,speed=1.0,seed=1):
        P=[s.pre(t,l) for t in texts];n=max(map(len,P));B=len(P)
        ids=np.zeros((B,n),np.int64);tm=np.zeros((B,1,n),np.float32)
        for i,p in enumerate(P):
            v=[int(s.ix[ord(c)]) if ord(c)<65536 else -1 for c in p]
            if min(v)<0:raise ValueError((p,[c for c,x in zip(p,v) if x<0]))
            ids[i,:len(p)]=v;tm[i,0,:len(p)]=1
        st=np.repeat(s.ttl[voice:voice+1],B,0);sd=np.repeat(s.sdp[voice:voice+1],B,0)
        d=s.dp.run(None,{'text_ids':ids,'style_dp':sd,'text_mask':tm})[0].reshape(-1)/speed
        te=s.en.run(None,{'text_ids':ids,'style_ttl':st,'text_mask':tm})[0]
        C=3072;wl=(d*44100).astype(int);L=int((wl.max()+C-1)//C);lm=np.zeros((B,1,L),np.float32)
        for i,w in enumerate(wl):lm[i,0,:(w+C-1)//C]=1
        x=np.random.default_rng(seed).standard_normal((B,144,L)).astype(np.float32)*lm
        for k in range(steps):x=s.ve.run(None,{'noisy_latent':x,'text_emb':te,'style_ttl':st,'latent_mask':lm,'text_mask':tm,'current_step':np.full(B,k,np.float32),'total_step':np.full(B,steps,np.float32)})[0]
        w=s.vo.run(None,{'latent':x})[0].reshape(B,-1);return[w[i,:wl[i]] for i in range(B)]
