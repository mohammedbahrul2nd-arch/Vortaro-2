"""Simulasi animasi pembuka di banyak perangkat. python3 tools/cek_pembuka.py [folder docs]
Tiap 20 ms diperiksa: bintang tidak menutupi tulisan atau kartu, tidak ada huruf keluar layar, logo dan nama di tengah."""
import asyncio,functools,http.server,os,sys,threading
from playwright.async_api import async_playwright
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');D=sys.argv[1] if len(sys.argv)>1 else os.path.join(R,'docs')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
P=[('Galaxy Fold tertutup',280,653,3),('iPhone SE lama',320,568,2),('Galaxy S9',360,740,4),('Redmi/Oppo umum',360,800,3),('iPhone SE',375,667,2),('iPhone 13/14',390,844,3),('Galaxy S23',393,852,3),
 ('Pixel 7',412,915,2.625),('iPhone Pro Max',430,932,3),('Fold terbuka',717,512,2.5),('iPad',768,1024,2),('iPad Pro',1024,1366,2),('HP mendatar',844,390,3),('HP kecil mendatar',568,320,2),('Laptop',1366,768,1),('Layar besar',1920,1080,1)]
JS='''async()=>{const st=document.getElementById('pmb');const A=document.getAnimations({subtree:true}).filter(a=>st.contains(a.effect.target));A.forEach(a=>a.pause());
const q=s=>[...st.querySelectorAll(s)],W=innerWidth,H=innerHeight,o={tutup:0,kartu:0,luar:0,contoh:''};
/* kotak tinta huruf yang sebenarnya, bukan kotak baris */
const cx=document.createElement('canvas').getContext('2d'),B=q('.pmw b').map(e=>{const c=getComputedStyle(e);cx.font=c.fontWeight+' '+c.fontSize+' '+c.fontFamily;const m=cx.measureText(e.textContent),n=cx.measureText('x');return{e,a:m.actualBoundingBoxAscent,d:m.actualBoundingBoxDescent,fa:m.fontBoundingBoxAscent,fd:m.fontBoundingBoxDescent}});
const z=q('.pmh')[0].getBoundingClientRect().width/176||1;
for(let t=0;t<=2700;t+=20){A.forEach(a=>a.currentTime=t);
 const S=q('.pmp,.pms').filter(e=>+getComputedStyle(e).opacity>.05).map(e=>{const p=e.querySelector('polygon').getBoundingClientRect(),r=Math.min(p.width,p.height)/2;return{x:p.x+p.width/2,y:p.y+p.height/2,r}});
 if(+getComputedStyle(q('.pmf')[0]).opacity>.5&&t<1180)for(const c of q('.pmf>i')){if(+getComputedStyle(c).opacity<.2)continue;const r=c.getBoundingClientRect();for(const s of S){const dx=Math.max(r.left-s.x,0,s.x-r.right),dy=Math.max(r.top-s.y,0,s.y-r.bottom);if(Math.hypot(dx,dy)<s.r*.8)o.kartu++}}
 for(const b of B){if(+getComputedStyle(b.e).opacity<.3)continue;const r=b.e.getBoundingClientRect(),k=r.width/(b.e.offsetWidth||1),mid=r.y+r.height/2,base=mid+(b.fa-b.fd)/2*k,T=base-b.a*k,Bo=base+b.d*k;
  if(r.left<0||r.right>W||T<0||Bo>H)o.luar++;
  for(const s of S){const dx=Math.max(r.left-s.x,0,s.x-r.right),dy=Math.max(T-s.y,0,s.y-Bo);if(Math.hypot(dx,dy)<s.r*.55){o.tutup++;if(!o.contoh)o.contoh=t+'ms '+b.e.textContent}}}}
const l=q('.pmh')[0].getBoundingClientRect(),n=q('.pma b'),a=n[0].getBoundingClientRect(),c=n[n.length-1].getBoundingClientRect();
o.logo=+((l.left+l.right-W)/2).toFixed(1);o.nama=+((a.left+c.right-W)/2).toFixed(1);const b=B[B.length-1],m=a.y+a.height/2;o.tegak=+(((l.top-4)+(m+14*(l.width/176)))/2-H/2).toFixed(1);return o}'''
# huruf bawaan tiap merek HP berbeda: uji beberapa keluarga huruf yang bentuk dan ekornya berlainan
F=['','serif','monospace','DejaVu Sans','Noto Naskh Arabic, serif','FreeSans, sans-serif']
async def main():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=D));threading.Thread(target=s.serve_forever,daemon=True).start();bad=0
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for mode in('selalu','singkat'):
            for n,w,h,d,f in [q+('',) for q in P]+[('iPhone 13/14 huruf '+f,390,844,3,f) for f in F[1:]]:
                c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=d)
                await c.add_init_script("try{localStorage.setItem('vr_pembuka','%s')}catch(e){};const _s=setTimeout;window.setTimeout=(f,t,...a)=>_s(f,t>=250?1e8:t,...a)"%mode)
                await c.route('**/data-*.js',lambda r:r.abort());g=await c.new_page();await g.goto('http://127.0.0.1:%d/'%s.server_port,wait_until='commit')
                await g.wait_for_selector('#pmb.penuh:not(.jeda),#pmb.singkat:not(.jeda)',state='attached');
                if f:await g.add_style_tag(content='.pmn{font-family:%s!important}'%f)
                o=await g.evaluate(JS)
                ok=o['tutup']<=(2 if f else 0) and not o['kartu'] and not o['luar'] and abs(o['logo'])<=1 and abs(o['nama'])<=1.5 and abs(o['tegak'])<=5;bad+=not ok
                print('✓' if ok else '✗',mode,n,f'{w}x{h}',o);await c.close()
        await b.close()
    print('PEMBUKA RAPI di %d perangkat'%len(P) if not bad else 'GAGAL %d'%bad);return bad>0
sys.exit(asyncio.run(main()))
