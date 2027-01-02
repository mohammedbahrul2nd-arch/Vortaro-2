# Contoh pemakaian fr_ipa untuk kata khas: IPA kata, jamak, dan tabel verba -er. Ganti isi w(...) dan v(...) sesuai kata batchmu. Jalankan di /tmp/kerja/khas.
import sys,json
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)));import fr_ipa as ipa
B=json.load(open('fr_bahan.json'))
G=[('a diz œʁ','a di.z‿œʁ'),('kʁok','kʁɔk'),('ʼ',''),('pa.ʁɑ̃ vjɛ̃n','pa.ʁɑ̃ vjɛn'),('kut kɛ̃z ø.ʁɔ','kut kɛ̃z ø.ʁo'),('bɔ̃.n‿a.pe.ti','bɔ.n‿a.pe.ti'),('bɔ̃ a.pe.ti','bɔ.n‿a.pe.ti'),('ɔ la la','o la la'),('tu.t‿a la pʁɔ','tu a la pʁɔ'),('le ɡʁɑ̃d e.kɔl','le ɡʁɑ̃d.z‿e.kɔl')]
def k(t):
    x=ipa.kalimat(t)
    for a,b in G:x=x.replace(a,b)
    return '/'+x+'/'
w=lambda f,t:open('o/'+f+'.txt','w').write('\n'.join(t)+'\n')
w('fr_ipa',['|'.join([a,k(a),k(e)]) for a,e in B['ip']])
w('fr_nomina',['|'.join(n+[k(n[2]) if n[2]!='tanpa jamak' else '']) for n in B['n']])
w('fr_sifat',['gourmand|gourmande|/ɡuʁ.mɑ̃d/|gourmands|gourmandes|Di belakang nomina','chic|chic|/ʃik/|chics|chics|Di belakang nomina'])
P=['ʒə','ty','il','nu','vu','il']
def v(inf,st,f,pi,fi):
    e=['e','es','e','ons','ez','ent'];return '|'.join([inf,','.join(st+x for x in e),f,'avoir',st+'é','/'+pi+'/',inf+'ai','/'+fi+'/'])
w('fr_kerja',[v('trinquer','trinqu','tʁɛ̃k,tʁɛ̃k,tʁɛ̃k,tʁɛ̃.kɔ̃,tʁɛ̃.ke,tʁɛ̃k','tʁɛ̃.ke','tʁɛ̃.kə.ʁe'),
v('râler','râl','ʁal,ʁal,ʁal,ʁa.lɔ̃,ʁa.le,ʁal','ʁa.le','ʁa.lə.ʁe'),
v('réveillonner','réveillonn','ʁe.vɛ.jɔn,ʁe.vɛ.jɔn,ʁe.vɛ.jɔn,ʁe.vɛ.jɔ.nɔ̃,ʁe.vɛ.jɔ.ne,ʁe.vɛ.jɔn','ʁe.vɛ.jɔ.ne','ʁe.vɛ.jɔ.nə.ʁe')])
