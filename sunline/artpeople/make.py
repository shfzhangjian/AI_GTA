from pathlib import Path
import numpy as np
from PIL import Image
from collections import defaultdict
from math import *
cache = Path(__file__).parent / 'cache'
out = cache.parent.parent / 'assets'
def obj(name):
    xyz=[];uv=[];fs=defaultdict(list);g='default'
    for ln in (cache/(name+'.obj')).read_text(encoding='utf-8',errors='ignore').splitlines():
        fields=ln.split()
        if not fields:continue
        k,*args=fields
        if k=='v':xyz.append(list(map(float,args[:3])))
        if k=='vt':uv.append(list(map(float,args[:2])))
        if k=='g':g=args[0]
        if k=='f':fs[g].append([tuple(int(v)-1 for v in pair.split('/')[:2]) for pair in args])
    return np.array(xyz),np.array(uv),fs
xyz,uv,fs=obj('base')
for w,k in [(.82,'asian-male-young'),(.18,'caucasian-male-young'),(.45,'universal-male-young-maxmuscle-averageweight')]:
    data=np.loadtxt(cache/(k+'.target'))
    xyz[data[:,0].astype(int)]+=w*data[:,1:4]
def center(name):
    return xyz[[v[0] for face in fs['joint-'+name] for v in face]].mean(0)
skin=np.asarray(Image.open(cache/'young_lightskinned_male_diffuse3.png').convert('RGB'))
hair=np.asarray(Image.open(cache/'short01_diffuse.png').convert('RGBA'))
hxyz,huv,hfs=obj('short01')
scale=[1.,1.,1.]; attrs=[]
for l in (cache/'short01.mhclo').read_text(encoding='utf-8').splitlines():
    row=l.split()
    if not row:continue
    if '_scale' in row[0]:
        ii='xyz'.index(row[0][0])
        scale[ii]=abs(xyz[int(row[1])][ii]-xyz[int(row[2])][ii])/float(row[3])
    if len(row)==9 and row[0].isnumeric():attrs.append(list(map(float,row)))
attrs=np.array(attrs)
hxyz=(xyz[attrs[:,:3].astype(int)]*attrs[:,3:6,None]).sum(1)+attrs[:,6:9]*scale
def sample(tex,uv):
    x,y=uv
    return tex[min(tex.shape[0]-1,int(tex.shape[0]*(1-y))),min(tex.shape[1]-1,int(tex.shape[1]*x))]
body=fs['body']
head=(xyz[:,1]>5.48)&((abs(xyz[:,0])<.77)|(xyz[:,1]>6.1))
# Align a neutral hand along local -Y using the palm's longitudinal and lateral axes.
wrist=center('l-hand')
down=center('l-finger-3-1')-wrist
down/=np.linalg.norm(down)
lat=center('l-finger-2-1')-center('l-finger-5-1')
right=np.cross(lat,down);right/=np.linalg.norm(right)
forward=np.cross(down,right)
palm=(xyz-wrist)@np.array([right,-down,forward]).T*.101
lhand=(palm[:,1]<.037)&(xyz[:,0]>3.6)&(xyz[:,2]>1.)
def bake(faces,vertices,coords,mask,img,mode):
    lookup={};vs=[];inds=[]
    for f in faces:
        if not all(mask[v] for v,u in f):continue
        indices=[]
        for v,u in f:
            if v not in lookup:
                lookup[v]=len(vs)
                col=np.array(sample(img,coords[u])[:3],float)
                if mode=='hair':col=np.minimum([63,52,51],col*.65+[8,5,4])
                vs.append([*vertices[v],*col])
            indices.append(lookup[v])
        for i in range(2,len(f)):inds+= [indices[0],indices[i-1],indices[i]]
    a=np.array(vs,dtype=np.float32)
    b=np.array(inds,dtype=np.uint32)
    print(mode,a.shape,b.shape,a[:,:3].min(0),a[:,:3].max(0),a[:,3:].mean(0))
    return np.array([len(a),len(b)],dtype=np.uint32).tobytes()+a.tobytes()+b.tobytes()
def orient(pts): return (pts-[0,5.9,.18])*[-.104,.104,-.104]
(out/'people.bin').write_bytes(
    bake(body,orient(xyz),uv,head,skin,'face')
    +bake([f for group in hfs.values() for f in group],orient(hxyz),huv,np.ones(len(hxyz),bool),hair,'hair')
    +bake(body,palm,uv,lhand,skin,'hand'))
