from dem import *
from scipy import ndimage as ndi
import base64, zlib, json
# Display tiles. Broad coastline cutouts are rescaled and stylized as game boards.
# Retain several layers of shoreline and the main ridges. Inset islands when
# necessary and enlarge small landmasses for the fictional playable zones.
data={}
pick={10:(22,36),11:(1,62),12:(3,7),13:(1,2),14:(35,1),15:(1,18),16:(117,132),17:(10,1)}
for i in regions:
 land=np.load(f'land{i}.npy')
 dem=np.load(f'dem{i}.npy')
 label,n=ndi.label(land)
 a,b=pick[i]
 # Center small archipelagos in the display, without changing orientation.
 if i in (12,13,14):
  mag,offX,offY={12:(1.04,-50,2),13:(1.7,-175,115),14:(1.19,0,0)}[i]
  Y,X=np.meshgrid(np.arange(576),np.arange(768),indexing='ij')
  uv=[(Y-288-offY)/mag+288,(X-384-offX)/mag+384]
  land=ndi.map_coordinates(land,uv,order=0)
  label=ndi.map_coordinates(label,uv,order=0)
  dem=ndi.map_coordinates(dem,uv,order=1)
 # Round shallow inlets, keep the archipelago, give tiny islands playable shores.
 water=ndi.distance_transform_edt(~land)
 if i in (12,14):land|=water<({12:13,14:8}[i])
 bases=[]
 for k in (a,b):
  m=label==k
  v,u=np.nonzero(m)
  bases.append([int(round(u.mean())),int(round(v.mean()))])
 d=ndi.distance_transform_edt(~land)-ndi.distance_transform_edt(land)
 d=ndi.gaussian_filter(d,.85)
 d=np.where(d>0,np.maximum(.05,d-.5),np.minimum(-.05,d+.5))
 dist=np.round(d*22.5).clip(-510,510)
 # One-to-one precision at beach, four units at the far ends.
 field=np.clip(np.round(np.sign(dist)*np.sqrt(abs(dist)*31.5))+128,1,255).astype('uint8')
 topo=ndi.gaussian_filter(np.maximum(dem,0),2.6)
 peak=np.percentile(topo[land],99.75)
 h=np.round((topo/max(1,peak))**.86*{10:82,11:148,12:19,13:118,14:88,15:102,16:121,17:86}[i]*1.5)
 relief=np.where(land,h.clip(0,255),0).astype('uint8')
 for k in range(2):
  target=label==[a,b][k]
  ideal=label==[b,a][k]
  y,x=np.nonzero(target & (dist<=-321))
  if not len(x):raise Exception(('tiny',i,bases))
  # Procedural spawn pads prefer space away from the edge of the board.
  cost=((np.hypot(x-bases[1-k][0],y-bases[1-k][1])*.28)+np.abs(-dist[y,x]-358)*.35+np.maximum(0,42-np.minimum.reduce([x,767-x,y,575-y]))*20)
  if i==11:cost+=ndi.gaussian_filter((dist<270).astype(float),25)[y,x]*1300
  if i in (15,17):cost+=np.hypot(x-[[337,525],[314,520]][int(i==17)][k],y-[[232,399],[329,84]][int(i==17)][k])*1.3
  j=np.argmin(cost);bases[k]=[int(x[j]),int(y[j])]
  if i==11 and k==0:bases[k][0]-=1  # leave space for two separate coastal sockets
 raw=field.tobytes()+relief.tobytes()
 data[i]={'bases':bases,'blob':base64.b64encode(zlib.compress(raw,9)).decode()}
 print(i,bases,len(data[i]['blob']))
out=Path(__file__).resolve().parents[2]/'src/island-data.js'
out.write_text('// Game-scale coast distance and elevation. See TERRAIN-CREDITS.txt for source data and transformations.\nexport const atlas='+json.dumps(data,separators=(',',':'))+'\n')
