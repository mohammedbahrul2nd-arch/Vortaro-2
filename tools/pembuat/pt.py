import sys;sys.argv=['x'];sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)));from ptbuat import *
import os;O='/tmp/kerja/o/';os.makedirs(O,exist_ok=True)
out=out[:0]+out
buang=set()
# pas 1000: buang kelebihan dari B2 terakhir
lebih=len(out)-1000
i=len(out)-1
w=lambda f,t:open(O+f,'w').write('\n'.join(t)+'\n')
w('pt.txt',out);w('pt_nomina.txt',N);w('pt_sifat.txt',A);w('pt_verba.txt',V);print(len(out),lebih)
