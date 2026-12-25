from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from math import floor,cos,radians
import numpy as np
from scipy.ndimage import map_coordinates
import subprocess
from PIL import Image
# General terrain windows, not live data or terrain for navigation.
regions={
10:(118.29,24.445,47,11),
11:(120.15,23.75,600,7),
12:(112.246,16.927,29,12),
13:(123.515,25.744,14,12),
14:(127.53,26.22,86,10),
15:(120.165,11.981,42,11),
16:(115.75,18.34,1590,6),
17:(56.035,26.74,152,9),
}
def bounds(id):
 x,y,width,z=regions[id]
 dx=width/222.64/cos(radians(y));dy=width*.75/222.64
 return x-dx,y-dy,x+dx,y+dy
def xy(id):
 x,y,width,z=regions[id]
 l,b,r,t=bounds(id)
 n=1<<z
 u=(np.linspace(l,r,768)+180)/360*n
 v=(1-np.arcsinh(np.tan(np.radians(np.linspace(t,b,576))))/np.pi)/2*n
 return u,v
def get(tile):
 z,x,y=tile
 p=Path(f'tiles/{z}-{x}-{y}.png')
 if not p.exists():
  p.parent.mkdir(exist_ok=True)
  tmp=p.with_suffix('.part')
  for domain in ['s3.amazonaws.com/elevation-tiles-prod','elevation-tiles-prod.s3.amazonaws.com']:
   res=subprocess.run(['curl','--fail','--max-time','32','--retry','1','-sSL',f'https://{domain}/terrarium/{z}/{x}/{y}.png','-o',str(tmp)])
   if res.returncode==0:
    tmp.replace(p)
    break
  else:raise RuntimeError(f'Download failed for {tile}')
 im=np.asarray(Image.open(p),dtype=float)
 return im[:,:,0]*256+im[:,:,1]-32768+im[:,:,2]/256
def run(id):
 u,v=xy(id)
 l,b,r,t=map(floor,[u[0],v[0],u[-1],v[-1]])
 z=regions[id][3]
 tiles=[(z,x,y) for y in range(b,t+1) for x in range(l,r+1)]
 with ThreadPoolExecutor(max_workers=6) as pool:
  heights=np.array(list(pool.map(get,tiles))).reshape(t-b+1,r-l+1,256,256).transpose(0,2,1,3).reshape((t-b+1)*256,(r-l+1)*256)
 xi,yi=np.meshgrid((u-l)*256-.5,(v-b)*256-.5)
 dem=map_coordinates(heights,[yi,xi],order=1,mode='nearest')
 print(id,len(tiles),dem.min(),dem.max(),np.mean(dem>0),flush=True)
 np.save(f'dem{id}.npy',dem)
if __name__=='__main__':
 for id in regions:run(id)
