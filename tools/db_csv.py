#!/usr/bin/env python3
"""Buat CSV siap impor ke Supabase dari docs/database.  python3 tools/db_csv.py <folder tujuan>
Hasil: berkas bernomor 1 sampai 10 (impor menurut nomornya; nama setelah nomor = nama tabel) dan salinan schema.sql. Nama kolom = nama kolom tabel."""
import sys,os,csv,json,glob,shutil
if len(sys.argv)!=2:sys.exit(__doc__)
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));DB=os.path.join(R,'docs','database');O=sys.argv[1]
rd=lambda f:json.load(open(os.path.join(DB,f),encoding='utf8'))['baris']
def tulis(f,kolom,baris):
    p=os.path.join(O,f);os.makedirs(os.path.dirname(p),exist_ok=True);n=0
    with open(p,'w',encoding='utf8',newline='') as h:
        w=csv.writer(h);w.writerow(kolom)
        for b in baris:assert len(b)==len(kolom),b;w.writerow(b);n+=1
    print(f,n)
larik=lambda a:'{'+','.join('"%s"'%x for x in a)+'}'
tulis('1_bahasa.csv',['kode','urut','nama','warna','level_kosakata','level_grammar'],[[k,i,n,w,larik(a),larik(b)] for i,(k,n,w,a,b) in enumerate(rd('bahasa.json'))])
tulis('2_konsep.csv',['id','urut','arti','urutan_bahasa'],[[r[0],i,r[1],r[2] if len(r)>2 else ''] for i,r in enumerate(rd('konsep.json'))])
kode=lambda f:os.path.basename(f)[:-5]
for f in sorted(glob.glob(DB+'/kosakata/*.json')):
    l=kode(f);tulis(f'3_kosakata/{l}.csv',['id','konsep','bahasa','urut','kata','baca','contoh','level','catatan','baca_contoh'],[[r[0]+'@'+l+('~%d'%r[1] if r[1] else ''),r[0],l,r[1]]+(r[2:]+['']*6)[:6] for r in rd('kosakata/'+l+'.json')])
for f in sorted(glob.glob(DB+'/bentuk/*.json')):
    l=kode(f);tulis(f'4_bentuk_kata/{l}.csv',['bahasa','jenis','kata','bentuk'],[[l]+r for r in rd('bentuk/'+l+'.json')])
js=lambda o:json.dumps(o,ensure_ascii=False)
T=rd('tag_grammar.json');tulis('5_tag_grammar.csv',['id','induk','nama'],[r for r in T])
tulis_g=['id','bahasa','urut','level','bagian','judul','fungsi','pola','contoh','catatan','kasus_khusus','bentuk','judul_fungsi','judul_catatan','kode','tag','mirip','urut_saran','sorot_contoh']
for f in sorted(glob.glob(DB+'/grammar/*.json')):
    l=kode(f);tulis(f'6_grammar/{l}.csv',tulis_g,[[r[0],l,i]+r[1:6]+[js(x) for x in r[6:10]]+r[10:14]+[js(r[14]),r[15],js(r[16]) if len(r)>16 else ''] for i,r in enumerate(rd('grammar/'+l+'.json'))])
tulis('7_grammar_hubungan.csv',['urut','kode_a','kode_b','jenis','penjelasan'],[[i]+r for i,r in enumerate(rd('grammar_hubungan.json'))])
n={};K=[]
for r in rd('grammar_tertukar.json'):K.append([r[0],n.get(r[0],0)]+r[1:]);n[r[0]]=n.get(r[0],0)+1
tulis('7_grammar_tertukar.csv',['kelompok','urut','judul','kode','penjelasan'],K)
tulis('7_grammar_prasyarat.csv',['kode','urut','butuh'],rd('grammar_prasyarat.json'))
for f in sorted(glob.glob(DB+'/kalimat/*.json')):
    l=kode(f);tulis(f'8_kalimat/{l}.csv',['kartu','urut','bahasa','kalimat','baca','arti','kunci','sorot_arti','sorot_kalimat'],[r[:2]+[l]+(r[2:]+[''])[:6] for r in rd('kalimat/'+l+'.json')])
for f in sorted(glob.glob(DB+'/kalimat_kosakata/*.json')):
    l=kode(f);tulis(f'9_kalimat_kosakata/{l}.csv',['kartu','urut','kalimat'],rd('kalimat_kosakata/'+l+'.json'))
for f in sorted(glob.glob(DB+'/grammar_pov/*.json')):
    l=kode(f);tulis(f'8_grammar_pov/{l}.csv',['kartu','bahasa','catatan'],[[r[0],l,r[1]] for r in rd('grammar_pov/'+l+'.json')])
for f in sorted(glob.glob(DB+'/bacaan/*.json')):
    l=kode(f);tulis(f'9_bacaan/{l}.csv',['bahasa','kata','bacaan'],[[l]+r for r in rd('bacaan/'+l+'.json')])
def isi(t,j):
    n=len(j['kolom']);tulis('10_'+t+'.csv',['nomor']+j['kolom'],[[i]+[js(x) if isinstance(x,(list,dict)) else x for x in r]+['']*(n-len(r)) for i,r in enumerate(j['baris'])])
for f in sorted(glob.glob(DB+'/game/*.json')):
    for t,j in json.load(open(f,encoding='utf8'))['tabel'].items():isi('game_'+t,j)
for f in('pemula','lencana','poliglot'):
    for t,j in json.load(open(os.path.join(DB,f+'.json'),encoding='utf8'))['tabel'].items():isi(t if f=='pemula' else f+'_'+t,j)
j=json.load(open(os.path.join(DB,'prompt_ai.json'),encoding='utf8'));tulis('10_prompt_ai.csv',['nomor']+j['kolom'],[[i,r[0],r[1],js(r[2])] for i,r in enumerate(j['baris'])])
for t in('furigana','padanan','kata_bantu','clue_kosakata','grammar_ciri','grammar_mirip','grammar_beda'):isi(t,json.load(open(os.path.join(DB,t+'.json'),encoding='utf8')))
shutil.copy(DB+'/schema.sql',O)
