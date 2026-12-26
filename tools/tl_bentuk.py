"""Buat tools/tl_src/bentuk_v.txt: kata|akar|fokus|selesai|berlangsung|akan.
Verba mag-/um- teratur dibangkitkan dengan aturan; sisanya ditulis manual di MANUAL."""
import re,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V='aeiou'
def redup(a):
    if a[0] in V:return a[0]
    m=re.match(r'[^aeiou]+?([aeiou])',a);return a[0]+m.group(1)  # gugus konsonan: hanya konsonan pertama (trabaho -> ta)
def mag(a,pre='mag',past='nag'):
    h='-' if a[0] in V else ''
    r=redup(a)
    return (past+h+a, past+h+r+a, pre+h+r+a)
def um(a):
    ins=lambda s:'um'+s if s[0] in V else s[0]+'um'+s[1:]
    r=redup(a)
    return (ins(a), ins(r+a), r+a)
MAG='magsuot magbukas magbasa maglagay magbigay magsara magturo maghugas magtanong maglaro magpahinga mag-aral maghanap maglakad magdala magpadala magpasalamat magkita maglakbay magbenta magbilang magpaliwanag maglinis mag-imbita magsabi maghurno magkuwento mag-almusal magmaneho magbihis magluto magbayad magsimula magsalita magkaroon mag-isip magnilay'.split()
UM='tumulong kumain lumabas tumawag lumipad uminom umuwi sumagot pumasok bumili kumuha tumakbo bumangon pumunta sumulat gumamit tumira umupo umalis tumanggap umiyak tumigil pumili tumayo umorder tumaas sumunod sumayaw bumaba lumangoy humiga tumawid kumislap kumanta gumuhit umakyat tumawa gumawa'.split()
def akar_um(w): return w[2:] if w.startswith('um') else w[0]+w[3:]
O={ # fokus objek / lain: akar, fokus, selesai, berlangsung, akan
'mahal':'mahal|objek (-in)|minahal|minamahal|mamahalin',
'dumating':'dating|pelaku (-um-)|dumating|dumarating|darating',
'maghintay':'hintay|pelaku (mag-)|naghintay|naghihintay|maghihintay',
'maalala':'alala|objek (ma-)|naalala|naaalala|maaalala',
'makita':'kita|objek (ma-)|nakita|nakikita|makikita',
'pumunta rito':'punta|pelaku (-um-)|pumunta rito|pumupunta rito|pupunta rito',
'subukan':'subok|objek (-an)|sinubukan|sinusubukan|susubukan',
'maging':'ging|pelaku (mag-)|naging|nagiging|magiging',
'naging':'ging|pelaku (mag-)|naging|nagiging|magiging',
'matulog':'tulog|pelaku (ma-)|natulog|natutulog|matutulog',
'makinig':'kinig|pelaku (ma-)|nakinig|nakikinig|makikinig',
'makalimutan':'limot|objek (ma- -an)|nakalimutan|nakakalimutan|makakalimutan',
'umulan':'ulan|cuaca (-um-)|umulan|umuulan|uulan',
'mahanap':'hanap|objek (ma-)|nahanap|nahahanap|mahahanap',
'mamasyal':'pasyal|pelaku (mang-)|namasyal|namamasyal|mamamasyal',
'ulitin':'ulit|objek (-in)|inulit|inuulit|uulitin',
'magtrabaho nang part-time':'trabaho|pelaku (mag-)|nagtrabaho nang part-time|nagtatrabaho nang part-time|magtatrabaho nang part-time',
'makakuha':'kuha|kemampuan (maka-)|nakakuha|nakakakuha|makakakuha',
'maintindihan':'intindi|objek (ma- -an)|naintindihan|naiintindihan|maiintindihan',
'ilapag':'lapag|objek (i-)|inilapag|inilalapag|ilalapag',
'patayin':'patay|objek (-in)|pinatay|pinapatay|papatayin',
'buksan':'bukas|objek (-an)|binuksan|binubuksan|bubuksan',
'makinig ng lektura':'kinig|pelaku (ma-)|nakinig ng lektura|nakikinig ng lektura|makikinig ng lektura',
'itulak':'tulak|objek (i-)|itinulak|itinutulak|itutulak',
'tapusin':'tapos|objek (-in)|tinapos|tinatapos|tatapusin',
'amuyin':'amoy|objek (-in)|inamoy|inaamoy|aamuyin',
'maligo':'ligo|pelaku (ma-)|naligo|naliligo|maliligo',
'maniwala':'tiwala|pelaku (mang-)|naniwala|naniniwala|maniniwala',
'ipakita':'kita|objek (ipa-)|ipinakita|ipinapakita|ipapakita',
'manood':'nood|pelaku (ma-)|nanood|nanonood|manonood',
'mawala':'wala|keadaan (ma-)|nawala|nawawala|mawawala',
'gumawa ng produkto':'gawa|pelaku (-um-)|gumawa ng produkto|gumagawa ng produkto|gagawa ng produkto',
'magluto':None,
'makipagkuwentuhan':'kuwento|timbal balik (makipag-)|nakipagkuwentuhan|nakikipagkuwentuhan|makikipagkuwentuhan',
'umuwi ng bahay':'uwi|pelaku (-um-)|umuwi ng bahay|umuuwi ng bahay|uuwi ng bahay',
'tawagin':'tawag|objek (-in)|tinawag|tinatawag|tatawagin',
'tinatawag':'tawag|objek (-in)|tinawag|tinatawag|tatawagin',
'magustuhan':'gusto|objek (ma- -an)|nagustuhan|nagugustuhan|magugustuhan',
'makilala':'kilala|objek (ma-)|nakilala|nakikilala|makikilala',
'matatagpuan':'tagpo|objek (ma- -an)|natagpuan|natatagpuan|matatagpuan',
'mapoot':'poot|pelaku (ma-)|napoot|napopoot|mapopoot',
'manigarilyo':'sigarilyo|pelaku (mang-)|nanigarilyo|naninigarilyo|maninigarilyo',
'ipakilala':'kilala|objek (ipa-)|ipinakilala|ipinapakilala|ipapakilala',
'ipanganak':'anak|objek (ipang-)|ipinanganak|ipinapanganak|ipapanganak',
'sambahin':'samba|objek (-in)|sinamba|sinasamba|sasambahin',
}
# kata yang tidak berubah menurut aspek
TETAP='kaya gusto may alam dapat kawili-wili buháy puwede kilala nagkakahalaga kailangan mas_gusto mahilig'.replace('_',' ').split()
TETAP=[t for t in 'kaya,gusto,may,alam,dapat,kawili-wili,buháy,puwede,kilala,nagkakahalaga,kailangan,mas gusto,mahilig'.split(',')]
_f=os.path.join(R,'tools/tl_src/verba_A2.txt')
if os.path.exists(_f):
    for _l in open(_f,encoding='utf8'):
        if _l.strip() and _l[0]!='#':
            _w,_s=_l.rstrip('\n').split('|',1)
            if _s=='TETAP':TETAP.append(_w)
            else:O[_w]=_s
def semua(kata):
    out={}
    for w in kata:
        if w in TETAP:out[w]=None
        elif O.get(w):out[w]=O[w].split('|')
        elif w in MAG:
            a=w[3:].lstrip('-');out[w]=[a,'pelaku (mag-)',*mag(a)]
        elif w in UM:
            a=akar_um(w);out[w]=[a,'pelaku (-um-)',*um(a)]
    return out
