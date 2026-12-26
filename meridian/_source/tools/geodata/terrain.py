"""Regional RTS terrain tiles. Requires numpy and shapely >=2.0."""
from pathlib import Path
from struct import unpack_from
from zipfile import ZipFile
import json, math, gzip, shutil
import numpy as np
import shapely as geo
import urllib.request
root=Path(__file__).resolve().parents[2]
cache=root/'cache/terrain'
out=root/'public/geo/terrain'
cache.mkdir(parents=True,exist_ok=True)
out.mkdir(parents=True,exist_ok=True)
W,H=97,65
step=1.5
def obtain(path,url):
    if not path.exists():
        urllib.request.urlretrieve(url,path)
    return path
nc=cache/'relief.nc'
if not nc.exists():
    with gzip.open(obtain(cache/'relief.grd.gz','https://www.ngdc.noaa.gov/mgg/global/relief/ETOPO1/data/ice_surface/grid_registered/netcdf/ETOPO1_Ice_g_gmt4.grd.gz'),'rb') as f, nc.open('wb') as g:
        shutil.copyfileobj(f,g)
# Offsets for the COARDS NetCDF classic ETOPO1_Ice_g_gmt4.grd only.
assert nc.stat().st_size==0x3f750+21601*10801*4
dem=np.memmap(nc,mode='r',offset=0x3f750,dtype='>i4',shape=(10801,21601))
assert dem[0,0]==2745 and dem[-1,-1]==-4228
def read(k,layer):
    group='cultural' if k=='urban' else 'physical'
    src='https://naturalearth.s3.amazonaws.com/10m_'+group+'/ne_10m_'+layer+'.zip'
    parts=[]
    with ZipFile(obtain(cache/(k+'.zip'),src)) as z:
        shp=z.read(next(s for s in z.namelist() if s.endswith('.shp')))
    i=100
    while i<len(shp):
        r=i+8
        i=r+unpack_from('>i',shp,r-4)[0]*2
        if not unpack_from('<i',shp,r)[0]:continue
        nr,npt=unpack_from('<ii',shp,r+36)
        start=np.frombuffer(shp,'<i4',nr,offset=r+44)
        xy=np.frombuffer(shp,'<f8',npt*2,offset=r+44+nr*4).reshape(-1,2)
        for j,lo in enumerate(start):
            a=xy[lo:start[j+1] if j+1<nr else npt]
            if k=='rivers':
                if len(a)>1:parts.append(geo.LineString(a))
            elif len(a)>=4:parts.append(geo.Polygon(a))
    print(k,len(parts),flush=True)
    return geo.STRtree(parts)
layers={k:read(k,l) for k,l in [('land','land'),('lakes','lakes'),('rivers','rivers_lake_centerlines'),('urban','urban_areas')]}
def mask(k,x,y):
    tree=layers[k]
    a=np.zeros((H,W),dtype=bool)
    for shift in (0,-360,360):
        lon=x+shift
        if lon[-1]<-180 or lon[0]>180:continue
        bounds=(lon[0]-.02,y[-1]-.02,lon[-1]+.02,y[0]+.02)
        for idx in tree.query(geo.box(*bounds)):
            g=tree.geometries[idx]
            if k=='rivers':
                for seg in geo.get_parts(geo.clip_by_rect(g,*bounds)):
                    points=geo.get_coordinates(geo.segmentize(seg,min(x[1]-x[0],y[0]-y[1])*.4))
                    u=((points[:,0]-lon[0])/(lon[1]-lon[0])).round().astype(int)
                    v=((points[:,1]-y[0])/(y[1]-y[0])).round().astype(int)
                    ok=(u>=0)&(u<W)&(v>=0)&(v<H)
                    a[v[ok],u[ok]]=True
            else:
                geo.prepare(g)
                a ^= geo.contains_xy(g,lon[None,:],y[:,None])
    return a
def tile(city):
    lat=city['lat'];lon=city['lon']
    x=lon+(np.arange(W)-W//2)*step/(111.32*math.cos(math.radians(lat)))
    y=lat-(np.arange(H)-H//2)*step/111.195
    i=(((x+180)*60).round().astype(int)%21600)[None,:]
    j=((y+90)*60).round().astype(int)[:,None]
    elev=dem[j,i].astype('<i2')
    sea=~mask('land',x,y)
    lake=mask('lakes',x,y)
    river=mask('rivers',x,y)
    urban=mask('urban',x,y)
    kinds=np.select([sea,lake,river,urban],[1,2,3,4],0).astype('u1')
    sample=np.s_[15:50,19:78]
    z=elev[sample][(kinds[sample]==0)|(kinds[sample]==4)]
    if not z.size:z=np.array([0])
    wet=np.isin(kinds[sample],[1,2,3])
    stats=[int(z.min()),int(z.max()),round(float(wet.mean()*100),1),round(float(sea[sample].mean()*100),1),round(float((kinds[sample]==4).mean()*100),1),int(elev[H//2,W//2])]
    return elev.tobytes()+kinds.tobytes(),stats
all_data={}
countries=json.loads((root/'public/geo/world.json').read_text(encoding='utf8'))['countries']
for c in countries:
    data=bytearray(); meta=[]
    for city in c['cities']:
        packet,stats=tile(city)
        data.extend(packet);meta.append(stats)
        if city['name'] in ('北京','上海','广州','重庆','拉萨','海参崴','莫斯科','纽约','旧金山','西雅图','华盛顿'):print(city['name'],stats,flush=True)
    (out/(c['id']+'.bin')).write_bytes(gzip.compress(data,compresslevel=6,mtime=0))
    all_data[c['id']]=meta
(out/'index.json').write_text(json.dumps(all_data,separators=(',',':')),encoding='utf8')
print('complete',len(all_data),sum(map(len,all_data.values())))
