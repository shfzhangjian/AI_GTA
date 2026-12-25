from dem import *
import shapefile, shapely as shp
from scipy import ndimage as ndi
areas={k:bounds(k) for k in regions}
hits={i:[] for i in areas}
def inter(a,b):return a[0]<=b[2] and a[2]>=b[0] and a[1]<=b[3] and a[3]>=b[1]
with shapefile.Reader('GSHHS_shp/f/GSHHS_f_L1.shp') as f:
 for g in f.iterShapes(bbox=(54,5,130,29)):
  if g.shapeType==0:continue
  ids=[i for i in areas if inter(g.bbox,areas[i])]
  if not ids:continue
  pts=np.array(g.points)
  if len(pts)<3:continue
  poly=shp.Polygon(pts)
  for i in ids:
   clip=shp.clip_by_rect(poly,*areas[i])
   if not clip.is_empty:hits[i].append(clip)
for id,polys in hits.items():
 l,b,r,t=areas[id]
 x=np.linspace(l+1e-7,r-1e-7,768)
 y=np.linspace(t-1e-7,b+1e-7,576)
 land=np.zeros((576,768),bool)
 for poly in polys:
  a,b,c,d=poly.bounds
  xx=(x>=a)&(x<=c); yy=(y>=b)&(y<=d)
  if xx.any() and yy.any():land[np.ix_(yy,xx)]|=shp.contains_xy(poly,x[xx][None,:],y[yy][:,None])
 np.save(f'land{id}',land)
 p=ndi.label(land)[0]
 print(id,len(polys),land.mean(),sorted(np.bincount(p.flatten())[1:],reverse=True)[:8],flush=True)
 for v in land.reshape(18,32,48,16).mean((1,3)):
  print(''.join(' .:+*#@'[int(np.ceil(i*6))] for i in v))
