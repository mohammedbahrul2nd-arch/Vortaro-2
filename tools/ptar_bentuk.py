"""Bentuk nomina, adjektiva, verba untuk Portugis (DXP) dan Arab (DXA). Dipakai baru_build.py.
Tabel konjugasinya dibangkitkan di docs/js/konjug.js (kjPt, kjAr)."""
import os,re,unicodedata
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def baca(f):
    return [l.rstrip('\n').split('|') for l in open(os.path.join(R,f),encoding='utf8') if l.strip() and not l.startswith('#')]
# ---------- Portugis ----------
PT_VERBA='''amar ajudar comer sair vestir telefonar abrir chegar esperar ler colocar voar fazer dar fechar beber voltar responder poder lembrar ver ensinar entrar pensar vir comprar pegar correr acordar ir experimentar ser dormir falar ouvir brincar esquecer perguntar lavar chover querer rir escrever descansar estudar usar ter procurar encontrar saber morar andar sentar dever ficar visitar repetir partir trabalhar carregar receber entender enviar deixar agradecer apagar encontrar-se aceitar ligar chorar viajar vender contar explicar escutar parar empurrar terminar cheirar confiar escolher cozinhar mostrar pedir pagar assistir começar subir perder fabricar seguir dançar descer nadar limpar refletir deitar-se convidar atravessar conhecer chamar brilhar dizer assar narrar gostar chamar-se dirigir precisar cantar desenhar escalar vestir-se preferir odiar adorar decorar passear casar-se doer fumar apresentar nascer'''.split()
PT_FRASA=['tomar banho','ficar em pé','bater papo','voltar para casa','conhecer alguém','tomar café da manhã','fazer compras','poder (permissão)','ficar (localizar-se)']
TAK_JAMAK={'o arroz','o leite','o sul','o norte','a neve','o sal','o açúcar','o mel','o ouro','o sangue','a fumaça','a gasolina','o algodão','a areia','a poeira','a lama','a fome','a sede','a polícia','a internet','o futebol','o badminton','a natação','janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro','o correio','o amendoim','o leste','o oeste','o inglês','a Indonésia','a matemática','o basquete','a bagagem','a história','o ano passado','o ano que vem','a semana passada','o centro da cidade'}
SUDAH_JAMAK={'os pais','as férias','as pessoas','os óculos'}
def jamak1(w):
    khusus={'mão':'mãos','pão':'pães','irmão':'irmãos','cidadão':'cidadãos','cão':'cães','mês':'meses','país':'países','gás':'gases','lápis':'lápis','ônibus':'ônibus','arco-íris':'arco-íris','guarda-chuva':'guarda-chuvas','meia-noite':'meias-noites','meio-dia':'meios-dias','pimenta-do-reino':'pimentas-do-reino','e-mail':'e-mails','cor':'cores','cartão-postal':'cartões-postais','lar':'lares','simples':'simples','anel':'anéis','difícil':'difíceis','fácil':'fáceis','útil':'úteis','projétil':'projéteis'}
    if w in khusus: return khusus[w]
    if w.endswith('ão'): return w[:-2]+'ões'
    if w.endswith('m'): return w[:-1]+'ns'
    if re.search('[rz]$',w):
        b=w+'es'
        return b.replace('ês','es') if w.endswith('êsz') else b
    if w.endswith('al'): return w[:-2]+'ais'
    if w.endswith('ul'): return w[:-2]+'uis'
    if w.endswith('el'): return w[:-2]+('éis' if not re.search('[áéíóúâêô]',w) else 'eis')
    if w.endswith('ol'): return w[:-2]+'óis'
    if w.endswith('il'): return w[:-1]+'s'
    if w.endswith('ês'): return w[:-2]+'eses'
    if w.endswith('s'): return w
    return w+'s'
def nomina_pt(w):
    if w in SUDAH_JAMAK: return ('m.' if w.startswith('os ') else 'f.')+' · sudah jamak'
    m=re.match(r'^(o|a) (.+)$',w)
    if not m:
        if w in TAK_JAMAK: return 'm. · jarang dijamakkan'
        if w in ('senhor','senhora'): return ('m. · os senhores' if w=='senhor' else 'f. · as senhoras')
        return None
    art,isi=m.groups(); g='m.' if art=='o' else 'f.'
    if w in TAK_JAMAK: return g+' · jarang dijamakkan'
    isi=re.sub(r'\s*\([^)]*\)','',isi); d=isi.split(' ')
    d[0]=jamak1(d[0])
    if len(d)>1 and d[1] in ('frita','bovina','estrangeira','alta','humano','nome'): d[1]=jamak1(d[1])
    return f"{g} · {'os' if art=='o' else 'as'} {' '.join(d)}"
PT_TAKUBAH={'cinza','cor-de-rosa','laranja'}
PT_BUKAN_A={'a segurança','doer','casar-se','a esquerda','desculpe'}
def adj_pt(w):
    if w in PT_BUKAN_A: return None
    w=re.sub('^o ','',w)
    if w in PT_TAKUBAH: return 'tak berubah'
    khusus={'bom':('boa','bons','boas'),'ruim':('ruim','ruins','ruins'),'marrom':('marrom','marrons','marrons'),'simples':('simples','simples','simples'),'feliz':('feliz','felizes','felizes'),'azul':('azul','azuis','azuis'),'jovem':('jovem','jovens','jovens')}
    if w in khusus: f,mp,fp=khusus[w]
    else:
        f=w[:-1]+'a' if w.endswith('o') else w
        mp=jamak1(w); fp=jamak1(f)
    return f'f. {f} · jamak {mp} / {fp}'
def _khusus(f):
    p=os.path.join(R,'tools/pt_src',f)
    return {l.rstrip('\n').split('|')[0]:l.rstrip('\n').split('|')[1:] for l in open(p,encoding='utf8') if l.strip() and l[0]!='#'} if os.path.exists(p) else {}
def pt(rows):
    n,v,a={},{},{}
    NK,AK,VK=_khusus('nomina_A2.txt'),_khusus('sifat_A2.txt'),_khusus('verba_A2.txt')
    for r in rows:
        w=r[1]
        if w in NK:
            g='m.' if w[:2] in('o ','os') and w.split(' ')[0] in('o','os') else 'f.'
            n[w]=g+(' · jarang dijamakkan' if NK[w][0]=='-' else ' · sudah jamak' if NK[w][0]==w else ' · '+NK[w][0])
        if w in AK:a[w]='f. %s · jamak %s / %s'%tuple(AK[w][:3]) if len(set(AK[w][:3]+[w]))>1 else 'tak berubah'
        if w in VK:v[w]='1'
    for r in rows:
        w=r[1]
        if w in PT_VERBA or w in PT_FRASA: v[w]='1'
        t=None if w in NK or w in AK or w in VK else nomina_pt(w)
        if t: n[w]=t
        t=adj_pt(w) if r[0].startswith('A:') else None
        if t and w not in v and w not in AK: a[w]=t
    return {'n':n,'v':v,'a':a}
# ---------- Arab ----------
def buang(x): return re.sub('[\u064b-\u0650\u0652](?=\u0651?$)','',x)
def dual(w):
    if w.endswith('\u064d') and ' ' not in w: return buang(unicodedata.normalize('NFC',w))+'\u0650يَانِ'  # رَاضٍ → رَاضِيَانِ
    b=buang(unicodedata.normalize('NFC',w))
    if b.endswith('ة'): return b[:-1]+'تَانِ'
    if b.endswith('ى'): return b[:-1]+'يَانِ'
    if b.endswith('أ'): return b[:-1]+'آنِ'
    if b.endswith('يْء') or b.endswith('يء'): b=b[:-1]+'ئ'
    return b+'\u064eانِ'
G={'m':'muzakkar (m)','f':'muannats (f)','j':'jamak / kolektif','2':'bentuk dual'}
def ar(rows):
    n,v,a={},{},{}
    for p in baca('tools/ar_src/nomina.txt'):
        w,g,j=p[:3]; d=p[3] if len(p)>3 else ''
        if not d: d='-' if j=='-' else dual(w)
        if g in 'j2': d='-'
        s=G[g]
        if d!='-': s+=' · dua: '+d
        if j!='-': s+=' · jamak (3+): '+j
        elif g in 'mf': s+=' · jamak tidak lazim'
        n[w]=unicodedata.normalize('NFC',s)
    for w,f,j in baca('tools/ar_src/adjektiva.txt'):
        a[w]=unicodedata.normalize('NFC','f. '+f+' · dua: '+dual(w)+(' · jamak: '+j if j!='-' else ''))
    for p in baca('tools/ar_src/verba.txt'): v[p[0]]='|'.join(p[1:])
    ada={r[1] for r in rows}
    for d in (n,v,a):
        assert set(d)<=ada,set(d)-ada
    return {'n':n,'v':v,'a':a}
