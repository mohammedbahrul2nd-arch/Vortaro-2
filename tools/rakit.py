#!/usr/bin/env python3
"""RAKIT: satu perintah untuk menutup pekerjaan apa pun (game, daftar kartu, fitur, perbaikan).
  python3 tools/rakit.py "ringkasan perubahan"            -> versi patch+1  (mis. 7.118.0 -> 7.118.1)
  python3 tools/rakit.py "ringkasan perubahan" 7.119.0    -> versi tertentu
  python3 tools/rakit.py --cek                            -> hanya sinkron + bangun + tes (tanpa naik versi / zip)
Urutan: 1 sinkronkan daftar berkas sw.js dengan index.html (otomatis; tak perlu mengedit sw.js lagi) -> 2 bangun ulang data
turunan (tools/gcl_build.py, tools/gsb_build.py) -> 3 jalankan semua tes -> 4 naikkan versi (sw.js + gram.js) + CHANGELOG
-> 5 buat HTML tunggal + ZIP ke /home/claude/out.
Berhenti di langkah pertama yang gagal dan mengatakan apa yang harus diperbaiki."""
import sys,os,re,glob,subprocess,shutil,datetime,hashlib,json
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(R)
rd=lambda p:open(p,encoding='utf8').read()
def wr(p,s):open(p,'w',encoding='utf8').write(s)
def stop(m):print('\n✗ '+m);sys.exit(1)
def run(cmd,label):
    r=subprocess.run(cmd,capture_output=True,text=True);o=r.stdout+r.stderr
    if r.returncode:print(o[-2500:]);stop(label+' GAGAL — perbaiki dulu')
    return o
# 1. sinkron SHELL service worker <- index.html
def sync_shell():
    ix=rd('docs/index.html');sw=rd('docs/sw.js')
    scripts=re.findall(r'<script src="js/([^"]+)"',ix)
    m=re.search(r"const SHELL=\[(.*?)\];",sw,re.S);old=re.findall(r"'([^']+)'",m.group(1))
    keep_js=[o[3:] for o in old if o.startswith('js/') and o[3:] not in scripts]
    js=[f for f in scripts+keep_js if os.path.exists('docs/js/'+f)]
    for f in scripts:
        if not os.path.exists('docs/js/'+f):print('  ! index.html memuat js/%s tetapi berkasnya tidak ada'%f)
    free=sorted(set(os.listdir('docs/js'))-set(js))
    if free:print('  ~ berkas js tidak terdaftar di index.html/sw.js (abaikan bila memang dimuat lewat app.js):',', '.join(free))
    new=['./','index.html']+[o for o in old if o.startswith('css/')]+['js/'+f for f in js]+[o for o in old if not o.startswith(('js/','css/')) and o not in ('./','index.html')]
    sw2=sw[:m.start(1)]+','.join("'%s'"%x for x in new)+sw[m.end(1):]
    if sw2!=sw:wr('docs/sw.js',sw2);print('✓ sw.js SHELL disinkronkan (%d berkas)'%len(new))
    else:print('✓ sw.js SHELL sudah sinkron (%d berkas)'%len(new))
# sidik isi tiap berkas SHELL -> sw.js, agar update hanya mengunduh yang berubah. Harus dijalankan SETELAH semua berkas final.
def stamp_hash():
    sw=rd('docs/sw.js');shell=re.findall(r"'([^']+)'",re.search(r"const SHELL=\[(.*?)\];",sw,re.S).group(1))
    h={u:hashlib.sha1(open('docs/'+('index.html' if u=='./' else u),'rb').read()).hexdigest() for u in shell}
    sw2,n=re.subn(r"const H=\{.*?\};/\*HASH\*/",lambda m:'const H='+json.dumps(h,separators=(',',':'))+';/*HASH*/',sw)
    if n!=1:stop('baris /*HASH*/ di sw.js tidak ditemukan')
    wr('docs/sw.js',sw2);print('✓ sidik berkas sw.js (%d)'%len(h))
args=[a for a in sys.argv[1:]]
cek=(args[:1]==['--cek']);summ=None if cek else (args[0] if args else None)
if not cek and not summ:stop('beri ringkasan: python3 tools/rakit.py "ringkasan perubahan"  (atau --cek)')
run(['node','tools/data_pecah.js'],'pecah data per bahasa');print('✓ data per bahasa')
sync_shell()
if glob.glob('tools/gcl_src/*.txt'):run(['python3','tools/gcl_build.py'],'build bank soal Cloze');print('✓ bank soal Cloze')
run(['python3','tools/gsb_tanda.py'],'kalimat bertanda');print('✓ kalimat bertanda bahasa baru')
run(['python3','tools/cek_kalimat_baru.py'],'cek kalimat bahasa baru');print('✓ kalimat bahasa baru: lengkap dan warnanya berpasangan')
for b in('baru_build','fr_build','es_build'):run(['python3','tools/%s.py'%b],b)
print('✓ data bahasa baru dibangun ulang dari sumber')
if glob.glob('tools/gsb_src/*.txt'):run(['python3','tools/gsb_build.py'],'build kalimat bawaan grammar');print('✓ kalimat bawaan grammar')
run(['python3','tools/cek_2warna.py'],'cek sorotan dua tingkat');print('✓ sorotan dua tingkat')
sync_shell()
o=run(['node','tests/jalankan.js'],'tes');print('✓',o.strip().splitlines()[-1])
if cek:stamp_hash();sys.exit(0)
sw=rd('docs/sw.js');cur=re.search(r"VERSION\s*=\s*['\"]([\d.]+)",sw).group(1)
new=args[1] if len(args)>1 else '.'.join(cur.split('.')[:2]+[str(int(cur.split('.')[2])+1)])
wr('docs/sw.js',re.sub(r"(VERSION\s*=\s*['\"])[\d.]+",r"\g<1>"+new,sw,count=1))
gj=rd('docs/js/gram.js');at=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).strftime('%Y-%m-%dT%H:%M:00+07:00')
wr('docs/js/gram.js',re.sub(r"GM_VER='[\d.]+',GM_AT='[^']*'","GM_VER='"+new+"',GM_AT='"+at+"'",gj,count=1))
wr('CHANGELOG.md','## %s\n- %s\n\n'%(new,summ)+rd('CHANGELOG.md'))
print('✓ versi',cur,'->',new)
stamp_hash()
os.chdir('..');out='/home/claude/out';os.makedirs(out,exist_ok=True)
for f in glob.glob(out+'/*'):os.remove(f)
b=subprocess.run(['python3','build_single.py',new,out+'/vortaro-%s.html'%new],capture_output=True,text=True,cwd=os.path.join(os.getcwd(),'vortaro'))
if b.returncode:print(b.stdout[-800:]+b.stderr[-1500:]);stop('build HTML tunggal GAGAL')
u=subprocess.run(['python3','vortaro/tools/uji_asap.py',out+'/vortaro-%s.html'%new],capture_output=True,text=True)
print((u.stdout+u.stderr)[-900:].strip())
if u.returncode:os.remove(out+'/vortaro-%s.html'%new);stop('uji asap browser GAGAL')
k=subprocess.run(['python3','vortaro/tools/lihat_kartu.py',out+'/vortaro-%s.html'%new],capture_output=True,text=True);print((k.stdout+k.stderr)[-2500:].strip())
if k.returncode:os.remove(out+'/vortaro-%s.html'%new);stop('cek kartu di browser GAGAL')
z='vortaro-pwa-%s.zip'%new
if os.path.exists(z):os.remove(z)
subprocess.run(['zip','-qr',z,'vortaro','-x','*/__pycache__/*','*/.jalan_*','*.whl','*.tar.gz'],check=True);shutil.move(z,out+'/'+z)
c=subprocess.run(['python3','vortaro/tools/cek_html.py',out+'/vortaro-%s.html'%new,out+'/'+z],capture_output=True,text=True);print((c.stdout+c.stderr)[-2500:].strip())
if c.returncode:os.remove(out+'/vortaro-%s.html'%new);os.remove(out+'/'+z);stop('HTML TIDAK sama dengan ZIP')
print('✓ selesai. Kirim:',out+'/'+z,'dan',out+'/vortaro-%s.html'%new)
