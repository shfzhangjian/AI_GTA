"""Make watertight outlines for Blender from the OFL Ma Shan Zheng subset."""
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from shapely import Polygon,constrained_delaunay_triangles
from shapely.affinity import scale,translate
import json
font=TTFont('assets/ma-shan-zheng.woff2')
class Pen(BasePen):
    def _moveTo(self,p):
        self.line=[p]
    def _lineTo(self,p):
        self.line.append(p)
    def _qCurveToOne(self,b,c):
        a=self.line[-1]
        for t in [.25,.5,.75,1]:
            self.line.append(tuple((1-t)**2*a[i]+2*(1-t)*t*b[i]+t*t*c[i] for i in [0,1]))
    def _closePath(self):
        if len(self.line)>2:
            self.outline=self.outline.symmetric_difference(Polygon(self.line).buffer(0))
gs=font.getGlyphSet()
data={}
for letter in '帅仕相马车炮兵将士象卒':
    p=Pen(gs);p.outline=Polygon()
    gs[font.getBestCmap()[ord(letter)]].draw(p)
    x,y,X,Y=p.outline.bounds
    sz=.455/max(X-x,Y-y)
    geo=scale(translate(p.outline,-(x+X)/2,-(y+Y)/2),sz,sz,origin=(0,0))
    geo=geo.buffer(.0038,quad_segs=2).simplify(.00125)
    faces=[];ids={}
    def index(pt):
        return ids.setdefault(pt,len(ids))
    for tri in constrained_delaunay_triangles(geo).geoms:
        ring=tri.exterior
        a=[index(v) for v in ring.coords[:-1]]
        if not ring.is_ccw:a.reverse()
        faces.append(a)
    n=len(ids)
    edges=set()
    mesh=[]
    for tri in faces:
        mesh.extend([tri[::-1],[i+n for i in tri]])
        for a,b in zip(tri,tri[1:]+tri[:1]):
            if (b,a) in edges:edges.remove((b,a))
            else:edges.add((a,b))
    mesh.extend([[a,b,b+n,a+n] for a,b in edges])
    data[letter]=[[(x,y,z) for z in [.205,.216] for x,y in ids],mesh]
json.dump(data,open('art/outlines.json','w'),separators=(',',':'))
