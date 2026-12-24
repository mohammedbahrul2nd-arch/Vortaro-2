import os,sys
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment
S=os.path.join(os.path.dirname(os.path.abspath(__file__)),'es_src')
R=lambda f:[l.split('|') for l in open(os.path.join(S,f),encoding='utf-8').read().strip().split('\n')]
wb=Workbook();del wb['Sheet']
def sheet(name,head,rows,w):
    s=wb.create_sheet(name);s.append(head)
    for r in rows:s.append(r)
    for row in s.iter_rows():
        for c in row:c.font=Font(name='Arial',bold=c.row==1);c.alignment=Alignment(wrap_text=True,vertical='top')
    for c in s[1]:c.fill=PatternFill('solid',fgColor='FEF3C7')
    for i,x in enumerate(w):s.column_dimensions[chr(65+i)].width=x
    s.freeze_panes='C2';s.auto_filter.ref=s.dimensions
sheet('Kosakata',['No','Kata (es-MX)','Arti','Contoh','Arti contoh','Clue','Catatan tinjauanmu'],
 [[i,r[1],r[0][2:],r[3],r[4],r[5],''] for i,r in enumerate(R('A1_kosakata.txt'),1)],[5,18,18,34,34,44,24])
sheet('Nomina',['Kata','Gender','Jamak'],R('A1_nomina.txt'),[20,8,30])
sheet('Kata sifat',['Maskulin','Feminin','Mask. jamak','Fem. jamak'],R('A1_sifat.txt'),[16]*4)
sheet('Kata kerja',['Infinitif','Presente (yo, tú, él, nosotros, ellos)','Pretérito','Participio'],R('A1_kerja.txt'),[14,48,56,14])
wb.save(sys.argv[1])
