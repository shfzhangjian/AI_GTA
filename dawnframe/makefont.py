# Optional maintenance step. Prebuilt subset included in assets.
from fontTools.ttLib import TTFont
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from pathlib import Path
chars={ord(c) for p in Path('src').glob('*') for c in p.read_text() if ord(c)>0x100}
glyphs={'.notdef':TTGlyphPen(None).glyph()}
metrics={'.notdef':(1000,0)}
cmap={}
for f in sorted(Path('node_modules/@fontsource/noto-sans-sc/files').glob('*-900-normal.woff2')):
    tt=TTFont(f); src=tt.getBestCmap(); ids=(chars & set(src))-set(cmap)
    if not ids:continue
    gs=tt.getGlyphSet()
    for cp in sorted(ids):
        name='uni%04X'%cp; rec=DecomposingRecordingPen(gs);gs[src[cp]].draw(rec)
        pen=TTGlyphPen(None);rec.replay(pen)
        glyphs[name]=pen.glyph();metrics[name]=tt['hmtx'].metrics[src[cp]];cmap[cp]=name
fb=FontBuilder(1000,isTTF=True)
fb.setupGlyphOrder(list(glyphs))
fb.setupCharacterMap(cmap);fb.setupGlyf(glyphs);fb.setupHorizontalMetrics(metrics)
fb.setupHorizontalHeader(ascent=880,descent=-120)
fb.setupNameTable(dict(familyName='Pilot',styleName='Black',fullName='Pilot Black',psName='Pilot-Black',licenseDescription='SIL Open Font License 1.1. Subset of Noto Sans SC.'))
fb.setupOS2(sTypoAscender=880,sTypoDescender=-120,usWinAscent=1000,usWinDescent=200,usWeightClass=900)
fb.setupPost();fb.font.flavor='woff2';fb.save('assets/Pilot.woff2')
print(len(cmap),'characters, fallback:',''.join(map(chr,chars-set(cmap))))
