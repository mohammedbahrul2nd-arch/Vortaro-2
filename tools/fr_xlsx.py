import os,sys
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'fr_src')
R=lambda f:[l.split('|') for l in open(os.path.join(S,f),encoding='utf-8').read().strip().split('\n')]
K=R('A1_kosakata.txt')
assert len(K)==687 and all(len(r)==8 for r in K) and len({(r[0],r[1]) for r in K})==len(K) and len({r[1] for r in K})==687
wb=Workbook()
def sheet(name,head,rows,w):
    s=wb.create_sheet(name);s.append(head)
    for r in rows:s.append(r)
    for row in s.iter_rows():
        for c in row:c.font=Font(name='Arial',bold=c.row==1);c.alignment=Alignment(wrap_text=True,vertical='top')
    for c in s[1]:c.fill=PatternFill('solid',fgColor='DBEAFE')
    for i,x in enumerate(w):s.column_dimensions[chr(65+i)].width=x
    s.freeze_panes='C2';s.auto_filter.ref=s.dimensions
jenis={'N':'nomina','V':'kata kerja','A':'kata sifat','O':'lainnya'}
sheet('Kosakata',['No','Kata (fr)','IPA','Jenis','Level','Contoh','Arti contoh','IPA contoh','Clue','Kunci konsep','Perlu ditinjau'],
 [[i,r[1],r[2],jenis[r[0][0]],'A1',r[3],r[4],r[5],r[6],r[0],r[7]] for i,r in enumerate(K,1)],[5,18,18,11,6,30,30,30,32,22,28])
sheet('Nomina',['Kata','Gender','Jamak','IPA jamak'],R('A1_nomina.txt'),[20,8,20,20])
sheet('Kata sifat',['Maskulin','Feminin','IPA feminin','Mask. jamak','Fem. jamak','Catatan'],R('A1_sifat.txt'),[14,14,14,14,14,40])
V=[]
for v,p,ip,aux,pp,ipp,fu,ifu in R('A1_kerja.txt'):
    a,b=p.split(','),ip.split(',');assert len(a)==len(b)==6
    V.append([v]+[f'{x} /{y}/' for x,y in zip(a,b)]+[aux,f'{pp} {ipp}',f'{fu} {ifu}'])
sheet('Kata kerja',['Infinitif','je','tu','il/elle','nous','vous','ils/elles','Auxiliaire','Participe passé','Futur (je)'],V,[14]+[19]*6+[11,19,22])
sheet('Panduan kolom',['Kolom di Excel','Tempat di aplikasi','Keterangan'],[
 ['Kunci konsep + Jenis','D.C [kunci, jenis, arti Indonesia]','Konsep lama dipakai ulang, tidak dibuat baru'],
 ['Kata (fr)','kolom 1','Nomina dengan artikel'],['IPA','kolom 2 (bacaan)','Wajib'],
 ['Contoh + Arti contoh','kolom 3','Format: kalimat (arti)'],['Level','kolom 4','A1'],['Clue','kolom 5','Opsional'],
 ['IPA contoh','kolom 6 (baru)','Wajib, liaison ditulis ‿'],['Nomina / Kata sifat / Kata kerja','tabel bentuk kata','Gender, jamak, feminin, konjugasi'],
 ['Perlu ditinjau','tidak diimpor','Catatan untuk diperiksa']],[34,36,48])
del wb['Sheet']
wb.save(sys.argv[1])
