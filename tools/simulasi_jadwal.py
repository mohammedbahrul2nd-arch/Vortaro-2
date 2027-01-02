import asyncio,subprocess,time,json
from playwright.async_api import async_playwright
s=subprocess.Popen(['python3','-m','http.server','8776','-d','/home/claude/src/vortaro/docs'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
JS=r"""([jam,hari,rl,nl])=>{let s=11;const rnd=()=>(s=s*16807%2147483647)/2147483647;const asli=Date.now;let T=new Date(2027,0,4,4,0).getTime();Date.now=()=>T;
 S.srs={};S.p={};S.lg={};S.lgl={};S.nw={};S.sd={d:-1,n:0,r:0,x:0,y:0};S.o.cp=0;S.o.deck='v';S.o.ff=['en:A1'];S.o.gff=[];S.o.nl=nl;S.o.rl=rl;S.o.ro={};S.o.ord='seq';S.o.sp=[];S.o.lgm='campur';fcUn=[];fcQV++;
 const J={},H={};let antre=0,jwb=0;const H0=fcDay(T);
 for(let h=0;h<hari;h++){const W=jam(h,rnd);for(const w of W){T=new Date(2027,0,4+h,Math.floor(w),Math.round(w%1*60)).getTime();
   for(let n=0;n<3000;n++){const q=fcQ(),k=fcPick(q);if(!k){if(q.rL==0&&q.R.length)antre++;break}const c=S.srs[k],td=fcDay(T);
     if(c&&c.t==2&&J[k]){const{iv,t,lb}=J[k],g=iv<7?'1-6 hari':iv<30?'1-4 minggu':iv<80?'1-2,6 bulan':iv<105?'sekitar 3 bulan':'lebih dari 3,5 bulan',z=H[g]=H[g]||{n:0,cepat:0,tepat:0,telat1:0,lebih:0,maks:0,iv:0,jamAwal:1e9};const sel=td-J[k].d;z.n++;z.iv+=iv;sel<0?z.cepat++:sel==0?z.tepat++:sel==1?z.telat1++:z.lebih++;z.maks=Math.max(z.maks,sel);z.jamAwal=Math.min(z.jamAwal,(T-t)/36e5-iv*24)}
     const x=rnd(),r=!c||!c.t?3:c.t!=2?3:x<.08?1:x<.18?2:x<.93?3:4;fcCur=k;fcRevd=true;fcAns(r);jwb++;const m=S.srs[k];if(m.t==2)J[k]={d:m.d,iv:m.d-td,t:T};T+=9e3}}}
 Date.now=asli;for(const g in H){H[g].iv=+(H[g].iv/H[g].n).toFixed(1);H[g].jamAwal=+H[g].jamAwal.toFixed(1)}return{jwb,antre,kartu:Object.keys(S.srs).length,H}}"""
P={'tetap jam 20.00':'()=>[20]','pagi atau malam bergantian':'(h)=>[h%2?7:21]','jam acak 06-22':'(h,r)=>[6+r()*16]','makin pagi':'(h)=>[21-h%14]','lewat tengah malam':'(h)=>[h%3?22:25]','pagi dan malam':'()=>[7,21]'}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();g=await b.new_page(timezone_id='Asia/Jakarta');er=[];g.on('pageerror',lambda e:er.append(str(e)))
        for nm,j in P.items():
            await g.goto('http://localhost:8776/');await g.wait_for_function("typeof PGD!='undefined'&&PGD&&typeof render=='function'",timeout=90000);await g.wait_for_timeout(1500)
            r=await g.evaluate(f"()=>({JS})([{j},420,9999,20])");print('##',nm,r['jwb'],'jawaban',r['kartu'],'kartu, antre',r['antre'])
            for k,v in sorted(r['H'].items()):print('   %-22s n=%5d rata-rata %6.1f hari | terlalu cepat %d | tepat %.1f%% | telat 1 hari %.1f%% | telat >1 hari %.1f%% (paling lama %d)'%(k,v['n'],v['iv'],v['cepat'],100*v['tepat']/v['n'],100*v['telat1']/v['n'],100*v['lebih']/v['n'],v['maks']))
        print(er);await b.close()
try:asyncio.run(main())
finally:s.kill()
