"""Membuat docs/font/ikon.woff2: huruf khusus supaya tanda seperti 🔊 atau 🎯 tampil sebagai ikon garis
yang seragam, bukan emoji bawaan HP. Sumber (tidak disimpan di proyek): lucide-static (ISC) dan @fontsource/noto-emoji (OFL).
Pakai: python3 tools/buat_ikon.py <folder lucide> <folder noto-emoji>   Daftar pasangan: tools/ikon.json."""
import json,sys,os
from fontTools.ttLib import TTFont
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
lu,ne=sys.argv[1:3]
P=json.load(open(os.path.join(R,'tools/ikon.json'),encoding='utf8'))
A=TTFont(lu+'/font/lucide.ttf');CP=json.load(open(lu+'/font/codepoints.json'));AG=A.getGlyphSet();AC=A.getBestCmap();AU=A['head'].unitsPerEm
B=TTFont(ne+'/files/noto-emoji-emoji-400-normal.woff2');BG=B.getGlyphSet();BC=B.getBestCmap()
U=1000;gl={'.notdef':TTGlyphPen(None).glyph()};cm={};mt={'.notdef':(U,0)}
def masuk(n,gs,g,kotak):
    b=BoundsPen(gs);gs[g].draw(b);x0,y0,x1,y1=kotak or b.bounds;s=1000/max(x1-x0,y1-y0)
    dx=(1060-(x1-x0)*s)/2-x0*s;dy=-130+(1000-(y1-y0)*s)/2-y0*s
    r=DecomposingRecordingPen(gs);gs[g].draw(r);p=TTGlyphPen(None);r.replay(TransformPen(p,(s,0,0,s,dx,dy)));gl[n]=p.glyph();mt[n]=(1060,0)
for e,v in P.items():
    n='u%04X'%ord(e)
    if v=='noto':masuk(n,BG,BC[ord(e)],None)
    else:masuk(n,AG,AC[CP[v]],(0,A['hhea'].descent,AU,A['hhea'].descent+AU))
    cm[ord(e)]=n
# tanda «tampilkan sebagai emoji» dibuat tak terlihat
gl['vs']=TTGlyphPen(None).glyph();mt['vs']=(0,0);cm[0xFE0F]='vs'
f=FontBuilder(U,isTTF=True);f.setupGlyphOrder(list(gl));f.setupCharacterMap(cm);f.setupGlyf(gl)
f.setupHorizontalMetrics({n:(w,gl[n].xMin if getattr(gl[n],'numberOfContours',0) else 0) for n,(w,_) in mt.items()})
f.setupHorizontalHeader(ascent=900,descent=-150);f.setupNameTable({'familyName':'VIkon','styleName':'Regular'});f.setupOS2(sTypoAscender=900,sTypoDescender=-150,usWinAscent=900,usWinDescent=150);f.setupPost()
f.font.flavor='woff2';o=os.path.join(R,'docs/font/ikon.woff2');f.save(o)
k=sorted(x for x in cm if x!=0xFE0F);print(len(k),'ikon',os.path.getsize(o),'bait');print('unicode-range:'+','.join('U+%X'%x for x in k))
