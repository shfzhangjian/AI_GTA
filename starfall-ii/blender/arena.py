"""星沉群岛 • 岚川  |  Celestial Gardens
Rebuild with Blender 5.2
blender --background --factory-startup --python blender/arena.py

The game loads ../public/models/arena.glb and ../src/obstacles.json.
The editor scene and packed texture atlas are stored in arena.blend.
Ground shading is calculated from the original mesh triangles on the CPU.
Wind, water and drifting light are driven by ../src/garden.js in the game.
Open the scene in material preview or render the included aerial camera.
All distances in game metres. We draw in (east, south, elevation) and convert to Blender.
"""
import os,sys,math,time,random,json
from pathlib import Path
from math import pi,sin,cos,atan2,hypot,exp,radians,sqrt,tau
HERE=Path(__file__).resolve().parent
PROJECT=HERE.parent
T0=time.time()
rng=random.Random(7189)
R=rng.uniform
pick=rng.choice
ri=rng.randint
def log(*a):print("GARDENS + %.1f"%(time.time()-T0),*a,flush=True)
def clamp(x):return min(1,max(x,0))
def rot(x,z,a):return (x*cos(a)-z*sin(a),x*sin(a)+z*cos(a))
def radial(x,z,r,a):return x+cos(a)*r,z+sin(a)*r
def reflect(x,z,i):return ((x,z),(z,x),(-x,-z),(-z,-x))[i]
def dist(a,b):return hypot(a[0]-b[0],a[1]-b[1])
lanes=[((-40,40),(-40,-29)),((-40,-29),(-29,-40)),((-29,-40),(40,-40)),
       ((40,-40),(40,29)),((40,29),(29,40)),((29,40),(-40,40)),((-40,40),(40,-40))]
towers=[(x*s,z*s) for x,z in [(-40,19),(-40,-12),(-19,-40),(12,-40),(-26,26),(-12,12)] for s in (-1,1)]
bases=[(-40,40),(40,-40)]
camps=[(x*s,z*s) for x,z in [(-25,2),(-4,25),(-31,-21),(-21,-31)] for s in (-1,1)]
bosses=[(-13,-13),(13,13)]
segments=[
# index convention: -1 mini shrine, 0 low rock face, 1 maple, 2 cypress, 3 cherry, 4 jade
[(-34.1,23.6,1.54,0),(-31.8,22.2,1.95,3),(-29.7,20.3,1.44,0)],
[(-33.3,10.8,2.18,2),(-31.5,8.2,1.96,4),(-32.2,5.9,1.39,0)],
[(-22.8,14.1,1.67,-1),(-22.4,11.5,1.89,4),(-19.7,10,1.62,0)],
[(-11.4,2.6,1.69,0),(-14.1,1.5,1.89,1),(-14.4,-1.3,1.65,0)],
[(-20.9,-4.9,1.76,4),(-23.8,-6.2,2.0,0),(-24.9,-9,1.76,3)],
[(-33.9,-6.9,1.54,0),(-32.8,-9.25,2.05,2),(-33.4,-12.2,2.02,4),(-34.3,-14.5,1.17,0)],
[(-24.4,-17.9,1.43,0),(-26.8,-18.6,1.45,4)],
[(-34.2,-25.9,1.25,-1)],
[(-18.95,-10.6,1.33,0)],
[(-6.35,-12.15,1.23,0)]
]
rocks=[]
for i in range(4):
 for g in segments:
  for x,z,r,k in g:
   X,Z=reflect(x,z,i)
   for a,b in camps:
    assert hypot(X-a,Z-b)>r+3.25,(X,Z)
   if i in (1,3):k={1:3,3:1,2:4,4:2}.get(k,k)
   rocks.append((X,Z,r,k))
obs=[p[:3] for p in rocks]
(PROJECT/'src'/'obstacles.json').write_text(json.dumps(obs,separators=(',',':'))+'\n')
if __name__=="__main__" and '--layout' in sys.argv:
 print(len(obs))
 for x,z,r in obs:
  assert min(hypot(x-a,z-b)-r for a,b in camps)>3.25
  assert min(hypot(x-a,z-b)-r for a,b in towers)>3.2
  assert min(hypot(x-a,z-b)-r for a,b in bosses)>4.0
  assert min(hypot(x-a,z-b)-r for a,b in bases)>7.0
 print('Jungle collision layout validated.')
 sys.exit()
import bpy
import numpy as np
from functools import lru_cache
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
D=bpy.data
scene=bpy.context.scene
scene.name='岚川 | Celestial Gardens'
@lru_cache(None)
def rgb(c):return tuple(int(c[i:i+2],16)/255 for i in (0,2,4))
def color(c):return rgb(c) if isinstance(c,str) else c
def mul(c,s):return tuple(clamp(v*s) for v in color(c))
def mix(c,d,s=.5):return tuple(a*(1-s)+b*s for a,b in zip(color(c),color(d)))
def lin(c):return tuple(((k+.055)/1.055)**2.4 if k>.04045 else k/12.92 for k in color(c))+(1,)
def at(p,d,h):return(p[0]+d[0],p[1]+d[1],h)
def turn(x,z,a,d,w=0):return (x+cos(a)*d-sin(a)*w,z+sin(a)*d+cos(a)*w)
def pt(x,z,h,r,a):return x+r*cos(a),z+r*sin(a),h
def flip(v):return v[0],-v[1],v[2]
def polyline_distance(x,z,a,b):
 u,v=b[0]-a[0],b[1]-a[1]
 t=clamp(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v))
 return hypot(x-a[0]-t*u,z-a[1]-t*v)
def lane_d(x,z):return min(polyline_distance(x,z,a,b) for a,b in lanes)
def riverpos(t):
 # Centre drift and varying width; t follows the north-west channel.
 centre=.68*sin(t*.27)*sin(t*.069)+.49*sin(t*.42)
 w=3.65+.45*sin(.31*t)+.31*cos(.87*t)+.21*cos(1.24*t)
 for B in (18.385,-18.385):
  w+=1.22*exp(-((t-B)/3.9)**2)
 return centre,w
def river_d(x,z):
 u,w=riverpos((x+z)*.70710678)
 return abs((z-x)*.70710678-u)-w

class Chunk:
 def __init__(self,name,key):
  self.name=name;self.key=key;self.pos=[];self.faces=[];self.cols=[];self.smooth=[]
 def pt(self,p,c):
  self.pos.append(flip(p));self.cols.append(color(c));return len(self.pos)-1
 def face(self,ids,sm=False):
  self.faces.append(tuple(reversed(ids)));self.smooth.append(sm)
 def poly(self,points,c,sm=False):
  self.face([self.pt(p,c) for p in points],sm)
 def colored(self,points,cols,sm=False):
  self.face([self.pt(p,c) for p,c in zip(points,cols)],sm)
 def ring(self,points,c):return [self.pt(p,c) for p in points]
 def stitch(self,a,b,sm=False,closed=True):
  for i in range(len(a) if closed else len(a)-1):
   j=(i+1)%len(a)
   self.face([a[i],a[j],b[j],b[i]],sm)
 def finish(self):
  me=D.meshes.new(self.name);me.from_pydata(self.pos,[],self.faces);me.update()
  if any(self.smooth):me.polygons.foreach_set("use_smooth",np.array(self.smooth,dtype=np.bool_))
  clr=me.color_attributes.new(name="Paint",type='BYTE_COLOR',domain='POINT')
  rgba=np.ones((len(self.cols),4),np.float32)
  rgba[:,:3]=np.asarray(self.cols,dtype=np.float32)
  clr.data.foreach_set('color_srgb',rgba.ravel())
  me.color_attributes.active_color=clr
  if self.key=='Stone':
   uv=me.uv_layers.new(name='Marble')
   coords=np.array(self.pos,dtype=np.float32)
   V=(coords[:,:2]+coords[:,2:]*np.array([.21,.31])+81)/162.
   idx=np.empty(len(me.loops),dtype=np.int32)
   me.loops.foreach_get('vertex_index',idx)
   uv.data.foreach_set('uv',V[idx].astype('f').ravel())
  me.materials.append(material(self.key))
  o=D.objects.new(self.name,me);collection(self.key).objects.link(o)
  return o
@lru_cache(None)
def collection(key):
 m=D.collections.new('岚川 · '+key);scene.collection.children.link(m);return m
@lru_cache(None)
def material(key):
 m=D.materials.new('Garden_'+key);m.use_nodes=True
 n=m.node_tree.nodes;links=m.node_tree.links
 base=n.get('Principled BSDF')
 paint=n.new('ShaderNodeVertexColor');paint.layer_name='Paint';paint.location=(-380,240)
 links.new(paint.outputs[0],base.inputs['Base Color'])
 if key=='Stone':
  tex=n.new('ShaderNodeTexImage');tex.image=stone_texture();tex.location=(-770,270)
  paint.location=(-700,-100)
  comb=n.new('ShaderNodeMixRGB');comb.blend_type='MULTIPLY';comb.inputs[0].default_value=1;comb.location=(-300,260)
  links.new(tex.outputs[0],comb.inputs[1]);links.new(paint.outputs[0],comb.inputs[2]);links.new(comb.outputs[0],base.inputs['Base Color'])
 base.inputs['Roughness'].default_value={'River':.36,'Gilding':.45,'Roof':.6}.get(key,.89)
 base.inputs['Metallic'].default_value={'Gilding':.28,'River':.05}.get(key,0)
 base.inputs['Specular IOR Level'].default_value=.24
 if key=='Glow':
  m.surface_render_method='BLENDED'
  base.inputs['Alpha'].default_value=.25
  links.new(paint.outputs[0],base.inputs['Emission Color'])
  base.inputs['Emission Strength'].default_value=.63
 if key in ('Dragon','Titan'):
  base.inputs['Emission Color'].default_value=lin('19ffd4' if key=='Dragon' else 'ff6216')
  base.inputs['Emission Strength'].default_value=.82
 if key=='Aether':
  base.inputs['Emission Color'].default_value=lin('ffc776')
  base.inputs['Emission Strength'].default_value=1.65
 return m
chunks={}
def chunk(x,z,k='Stone'):
 span={'Stone':14,'Grass':17,'Tree':16,'Bloom':17,'River':21,'Roof':23,'Gilding':23,'Aether':26,'Glow':34}.get(k,144)
 ix,iz=math.floor(x/span+.5),math.floor(z/span+.5)
 name='%s [%+d,%+d]'%(k,ix,iz)
 if name not in chunks:chunks[name]=Chunk(name,k)
 return chunks[name]
def ring(q,x,z,h,r,c,n=16,a=0,ellipse=1):
 return q.ring([(x+r*cos(a+i*tau/n),z+r*ellipse*sin(a+i*tau/n),h) for i in range(n)],c)
def lathe(q,x,z,profile,n=12,a=0,sm=False):
 # Layers = radius,height,paint. Thin bands are tapered/bevelled transitions.
 last=None
 for r,y,c in profile:
  nxt=ring(q,x,z,y,r,c,n,a)
  if last:q.stitch(last,nxt,sm)
  last=nxt
 q.face(last)
def band(q,x,z,h,r,w,c,n=32,a=0,delta=tau):
 b=[a+delta*i/n for i in range(n+1)]
 rings=[q.ring([pt(x,z,h,t,v) for v in b],c) for t in (r,r-w)]
 q.stitch(*rings,closed=False)
def box(q,x,z,h,w,d,H,c,a=0,b=0,shade=.65):
 # h is bottom; w along x (yaw a), d along z
 p=lambda u,v:[turn(x,z,a,t,l) for t,l in [(-u,-v),(u,-v),(u,v),(-u,v)]]
 def edge(w,d,y,c):return q.ring([(i,j,y) for i,j in p(w/2,d/2)],c)
 r=edge(w,d,h,mul(c,shade));s=edge(w,d,h+H-b,c)
 q.stitch(r,s)
 if b:
  top=edge(w-2*b,d-2*b,h+H,mul(c,1.12));q.stitch(s,top);s=top
 q.face(s)
def tile(q,x,z,h,w,d,c,a=0,clip=.12,relief=.075,offset=0):
 # Octagonal worn paving. Sunk shade on vertical skirt.
 W=w*.5;Z=d*.5
 c1,c2,c3,c4=[R(.48,1.35)*clip for _ in range(4)]
 coords=[(-W+c1,-Z),(W-c2,-Z),(W,-Z+c2),(W,Z-c3),(W-c3,Z),(-W+c4,Z),(-W,Z-c4),(-W,-Z+c1)]
 top=[];bottom=[]
 for u,v in coords:
  i,j=turn(x,z,a,u+v*offset,v)
  top.append(q.pt((i,j,h),mul(c,R(.944,1.048))))
  i,j=turn(x,z,a,u*(1+.035/W)+(v*offset),v*(1+.035/Z))
  bottom.append(q.pt((i,j,h-relief),mul(c,.64)))
 q.stitch(bottom,top);q.face(top)
def tube(q,p1,p2,w,c,w2=None,c2=None,n=6,sm=False,cap=True):
 # Construct the section in the X/Z/H coordinate system before the Blender flip.
 p=Vector(p1);d=(Vector(p2)-p).normalized()
 if not d.length:return
 axis=Vector((0,0,1)) if abs(d.z)<.93 else Vector((1,0,0))
 u=axis.cross(d).normalized();v=d.cross(u).normalized()
 vecs=[cos(i*tau/n)*u+sin(i*tau/n)*v for i in range(n)]
 bot=q.ring([p+w*j for j in vecs],c)
 top=q.ring([Vector(p2)+(w if w2 is None else w2)*j for j in vecs],c2 or c)
 q.stitch(bot,top,sm)
 if cap:q.face(top)
def line(q,x,z,h,a,length,w,c):
 q.poly([(*turn(x,z,a,d,t),h) for d,t in [(-length/2,-w/2),(length/2,-w/2),(length/2,w/2),(-length/2,w/2)]],c)
def diamond(q,x,z,h,a,length,w,c):
 q.poly([(*turn(x,z,a,d,t),h) for d,t in [(-length/2,0),(0,-w/2),(length/2,0),(0,w/2)]],c)
def leaf(q,x,z,h,a,length,w,rise,c1,c2):
 a0=q.pt((x,z,h),c1)
 sides=[q.pt((*turn(x,z,a,length*.48,t*w*.5),h+rise*.58),mix(c1,c2,.58)) for t in (-1,1)]
 tip=q.pt((*turn(x,z,a,length),h+rise),c2)
 m=q.pt((*turn(x,z,a,length*.42,0),h+rise*.63+.22*w),mix(c1,c2,.80))
 for i,j in [(a0,sides[0]),(sides[0],tip),(tip,sides[1]),(sides[1],a0)]:q.face((i,j,m))
shadows=[]
def shadow(x,z,r,s=.51):shadows.append((x,z,r,s))

# Trails follow clear corridors between the groves.
trails=[]
for j in range(4):
 for pts in [
 [(-40,17),(-33,16),(-28,13),(-25,3),(-26,-3),(-29,-8),(-30,-17),(-31,-21),(-35,-34)],
 [(-41,-20),(-31,-21),(-22,-22),(-13,-13)],
 [(-41,1),(-34,0),(-25,2),(-19,2),(-17,-3),(-16,-7),(-13,-13),(-4,-5),(-1,-1)],
 [(-40,29),(-31,28),(-26,20),(-25,13)],
 [(-12,12),(-14,7),(-20,5),(-25,2)],
 [(-30,-16),(-24,-13),(-13,-13)]]:
  for p1,p2 in zip(pts,pts[1:]):trails.append((reflect(*p1,j),reflect(*p2,j)))
# Directional occlusion atlas, generated directly from the Blender mesh surfaces.
# Projection and z test are batched so a rebuild needs neither GPU nor add-ons.
MAP_SIZE=2816
WORLD=68.
def cast(tris,dx,dy):
 n=MAP_SIZE;scale=.5*n/WORLD
 zbuf=np.zeros(n*n,'f')
 p=tris.copy()
 p[:,:,0]=n*.5+(p[:,:,0]+p[:,:,2]*dx)*scale
 p[:,:,1]=n*.5+(p[:,:,1]+p[:,:,2]*dy)*scale
 X0=np.ceil(p[:,:,0].min(axis=1)).astype('i').clip(0,n-1)
 X1=np.floor(p[:,:,0].max(axis=1)).astype('i').clip(0,n-1)
 Y0=np.ceil(p[:,:,1].min(axis=1)).astype('i').clip(0,n-1)
 Y1=np.floor(p[:,:,1].max(axis=1)).astype('i').clip(0,n-1)
 W=X1-X0+1;H=Y1-Y0+1; A=W*H
 ids=np.where(A>0)[0]
 counts=A[ids].cumsum()
 cuts=[0]+list(np.searchsorted(counts,np.arange(600000,counts[-1],600000)))+[len(ids)]
 for i1,i2 in zip(cuts,cuts[1:]):
  group=ids[i1:i2]
  sub=np.repeat(group,A[group])
  index=np.arange(len(sub))-np.repeat(A[group].cumsum()-A[group],A[group])
  x=X0[sub]+index%W[sub]; y=Y0[sub]+index//W[sub]
  ax,ay,ah=p[sub,0].T
  bx,by,bh=p[sub,1].T
  cx,cy,ch=p[sub,2].T
  bx-=ax;by-=ay;cx-=ax;cy-=ay
  dx1=x-ax;dy1=y-ay
  det=bx*cy-by*cx
  inv=np.divide(1,det,out=np.zeros_like(det),where=det!=0)
  v=(dx1*cy-dy1*cx)*inv;w=(bx*dy1-by*dx1)*inv
  good=(v>=0)&(w>=0)&(v+w<=1)&(det!=0)
  depth=ah+v*(bh-ah)+w*(ch-ah)
  np.maximum.at(zbuf,(x+n*y)[good],depth[good])
 return zbuf.reshape(n,n)
def blur(arr,r):
 for ax in [0,1]:
  a=arr.cumsum(axis=ax)
  axis=np.arange(arr.shape[ax])
  arr=(np.take(a,axis+r,mode='clip',axis=ax)-np.take(a,axis-r-1,mode='clip',axis=ax))/(2*r+1)
 return arr
def bake():
 polys=[]
 for q in chunks.values():
  if q.key in ('River','Aether','Firefly','Petals','KoiRed','KoiWhite','Cinders','Glow'):continue
  V=np.asarray(q.pos,dtype='f')
  f=np.array([(p[0],p[i],p[i+1]) for p in q.faces for i in range(1,len(p)-1)])
  A=V[f]
  polys.append(A[A[:,:,2].max(axis=1)>.082])
 tris=np.concatenate(polys)
 u,v=.608,.43
 sun=cast(tris,u,v);canopy=cast(tris,0,0)
 log('Baking ambient occlusion and sunlight',len(tris),'caster triangles')
 def coverage(arr):
  return ((arr-.035)*5.8).clip(0,1)
 S=blur(coverage(sun),1)*.55+blur(coverage(sun),3)*.25+blur(coverage(sun),6)*.2
 A=blur(coverage(canopy),3)*.35+blur(coverage(canopy),8)*.35+blur(coverage(canopy),16)*.30
 n=MAP_SIZE;scale=.5*n/WORLD
 for q in chunks.values():
  if q.key in ('Aether','Firefly','Petals','KoiRed','KoiWhite','Cinders','Glow','Dragon','Titan'):continue
  pos=np.asarray(q.pos,dtype='f')
  X,Y,Z=pos.T
  a=np.zeros(len(X),dtype='f');b=np.zeros(len(X),dtype='f')
  i=(.5*n+(X+Z*u)*scale).astype('i');j=(.5*n+(Y+Z*v)*scale).astype('i')
  r=(.5*n+X*scale).astype('i');s=(.5*n+Y*scale).astype('i')
  for g in (-2,0,2):
   for k in (-2,0,2):
    a+=((sun[(j+g).clip(0,n-1),(i+k).clip(0,n-1)]-Z-.087)*3.1).clip(0,1)/9.
    b+=((canopy[(s+g).clip(0,n-1),(r+k).clip(0,n-1)]-Z-.123)*1.18).clip(0,1)/9.
  colors=np.asarray(q.cols,dtype='f')
  colors*=1-a[:,None]*np.array([.242,.204,.117])
  colors*=1-b[:,None]*np.array([.181,.134,.112])
  q.cols=colors.clip(0,1)
 return S,A
def stone_texture():
 # A natural marbling mask over all the stonework.
 n=2048
 r=np.random.default_rng(158)
 def value(step):
  u=np.linspace(0,step-.001,n,dtype='f')
  i=np.floor(u).astype('i');f=(u-i).astype('f')
  base=r.random((step+1,step+1),dtype=np.float32)
  blend=base[:,i]+f*(base[:,i+1]-base[:,i])
  return blend[i]+f[:,None]*(blend[i+1]-blend[i])
 coarse=.35*value(51)+.35*value(105)+.3*value(175)
 chips=.35*value(490)+.38*value(833)+.27*value(2000)
 scuffs=((chips-.54)*12).clip(0,1)*((coarse-.48)*10).clip(0,1)
 vein=((abs(coarse-.463)-.015)*42).clip(0,1)*.02
 shade=(.934+.112*(chips-.5)+.098*(coarse-.5)+vein-scuffs*.045).clip(.78,1)
 pixels=np.ones((n,n,4),dtype='f')
 pixels[:,:,:3]=shade[:,:,None]
 img=D.images.new('Garden_Marble',n,n,alpha=False)
 img.pixels.foreach_set(pixels.ravel());img.update();img.pack()
 return img

def packed_glb(src):
 # KHR_mesh_quantization. Each spatial batch uses a uniform node scale, keeping
 # normals and positions accurate while cutting vertex bandwidth by ~54%.
 from struct import unpack_from,pack
 raw=src.read_bytes()
 size=unpack_from('<I',raw,12)[0]
 g=json.loads(raw[20:20+size]);blob=raw[28+size:]
 views=g['bufferViews'];acc=g['accessors']
 arrays=[blob[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']] for v in views]
 saved=set()
 for node in g['nodes']:
  if 'mesh' not in node:continue
  prim=g['meshes'][node['mesh']]['primitives']
  assert len(prim)==1
  for sem,idx in prim[0]['attributes'].items():
   a=acc[idx];v=a['bufferView'];n=a['count']
   if v in saved:continue
   saved.add(v)
   if a['componentType']!=5126:continue
   A=np.frombuffer(arrays[v],dtype='<f4').reshape(n,-1)
   if sem=='POSITION':
    offset=(A.max(axis=0)+A.min(axis=0))/2
    k=max(.1,float(abs(A-offset).max()))
    node['translation']=offset.tolist();node['scale']=[k]*3
    B=np.zeros((n,4),dtype='<i2')
    B[:,:3]=np.rint((A-offset)*32767/k)
    views[v]['byteStride']=8
    a['min']=B[:,:3].min(axis=0).tolist();a['max']=B[:,:3].max(axis=0).tolist()
    a['componentType']=5122
   elif sem=='NORMAL':
    B=np.zeros((n,4),dtype='i1')
    B[:,:3]=np.rint(A*127)
    a['componentType']=5120;views[v]['byteStride']=4
   elif sem=='COLOR_0':
    B=np.full((n,4),255,dtype='u1')
    B[:,:A.shape[1]]=np.rint(A.clip(0,1)*255)
    a['componentType']=5121;a['type']='VEC4'
   elif sem=='TEXCOORD_0' and A.min()>=0 and A.max()<=1:
    B=np.rint(A*65535).astype('<u2')
    a['componentType']=5123
   else:continue
   a['normalized']=True
   arrays[v]=B.tobytes()
 out=bytearray()
 for v,arr in zip(views,arrays):
  v['byteOffset']=len(out);v['byteLength']=len(arr)
  out+=arr;out+=bytes((-len(out))%4)
 g['buffers'][0]['byteLength']=len(out)
 for key in ('extensionsRequired','extensionsUsed'):g.setdefault(key,[]).append('KHR_mesh_quantization')
 doc=json.dumps(g,ensure_ascii=False,separators=(',',':')).encode()
 doc+=b' '*((-len(doc))%4)
 src.write_bytes(pack('<4sIII4s',b'glTF',2,len(doc)+len(out)+28,len(doc),b'JSON')+doc+pack('<I4s',len(out),b'BIN\0')+out)

def ground(Sun,Occlusion):
 # Bake soft terrain colour and canopy contact shadows at ~5cm per texel.
 N=MAP_SIZE;S=WORLD
 r=np.random.default_rng(2019)
 axis=np.linspace(-S,S,N,dtype='f')
 X=axis[None,:];Z=-axis[:,None]
 def noise(n):
  f=np.linspace(0,n-.001,N,dtype='f');i=f.astype(np.int32);t=(f-i).astype('f')
  t=t*t*(3-2*t)
  arr=r.random((n+1,n+1),dtype=np.float32)*2-1
  arr=arr[:,i]+t*(arr[:,i+1]-arr[:,i])
  return arr[i]+t[:,None]*(arr[i+1]-arr[i])
 def ss(x):
  a=x.clip(0,1);return a*a*(3-2*a)
 def portion(x,z,w,d):
  return (slice(max(0,int((S-z-d)*N/(2*S))),min(N,int((S-z+d)*N/(2*S))+2)),
  slice(max(0,int((x-w+S)*N/(2*S))),min(N,int((x+w+S)*N/(2*S))+2)))
 def distances(segments,falloff=6.0):
  buf=np.full((N,N),falloff,dtype='f')
  for (x,z),(u,v) in segments:
   a,b=u-x,v-z
   region=portion((x+u)/2,(z+v)/2,abs(a)/2+falloff,abs(b)/2+falloff)
   i=X[:,region[1]]-x;j=Z[region[0],:]-z;t=((i*a+j*b)/(a*a+b*b)).clip(0,1)
   buf[region]=np.minimum(buf[region],np.sqrt((i-a*t)**2+(j-b*t)**2))
  return buf
 small=.52*noise(165)+.29*noise(375)+.14*noise(970)+.085*noise(N)
 large=.53*noise(11)+.31*noise(33)+.16*noise(7)
 mid=.45*noise(50)+.31*noise(90)+.24*noise(74)
 la=distances(lanes,9);tr=distances(trails,6)
 # meadow paints shift between forest green, jade, chartreuse, muted gold
 raster=np.zeros((N,N,3),dtype=np.float32)
 def paint(c,weights):
  for channel,tone in enumerate(rgb(c)):
   old=raster[:,:,channel]
   old+=(tone-old)*weights
 paint('236f61',1)
 paint('539765',ss(.58+1.04*large+.37*mid+.3*small))
 paint('a5bd68',ss(.19+1.09*mid+.48*small+.38*large))
 paint('318469',ss(-.34+.8*np.cos(.12*(X+Z))+.28*mid))
 paint('9cb377',ss((3.0-tr)*.43+mid*.36+small*.44)*.68)
 paint('ceb781',ss((1.72-tr)*.76+mid*.32+small*.26)*.57)
 paint('72a457',ss((6.7-la)*.36+small*.52+mid*.52)*.79)
 paint('75a872',ss((5.3-la)*.45+mid*.4+small*.42))
 paint('647d65',ss((4-la)*1.5+small*.36))
 paint('435965',ss((3.45-la)*2))
 rim=np.abs(X-Z)*.707
 paint('458a7a',ss((7-rim)*.42+.44*small+.28*mid))
 paint('76bd8a',ss((5.3-rim)*.8+.53*small+.36*mid))
 paint('255961',ss((3.0-rim)*.8+.6*small))
 # The northern river cave is cold jade. Oxide and coals ring the southern forge.
 for x,z,basecolour,edgecolour in [(-13,-13,'226e92','56bbbb'),(13,13,'653744','e89554')]:
  radius=np.sqrt((X-x)**2+(Z-z)**2)
  paint(edgecolour,ss((11.42-radius)*.23+.44*small+.36*mid)*.69)
  paint(basecolour,ss((8.37-radius)*.41+.28*small+.59*mid)*.86)
 # Two frequencies of clipped brush marks avoid uniformly airbrushed grass.
 marks=noise(872);dots=noise(1690)
 flecks=(marks>.47)*(dots>.14)-(marks<-.52)*(dots<-.13)*.88
 flecks+=((marks>.31)&(np.roll(marks,1,0)>.26))*.54
 light=np.ones((N,N),dtype=np.float32)+.099*small+.036*mid+.092*large+.096*flecks
 for x,z,Rd,dark in shadows:
  if Rd<.1:continue
  rgn=portion(x,z,Rd*1.3,Rd*1.3)
  t=((X[:,rgn[1]]-x)**2+(Z[rgn[0],:]-z)**2)/(Rd*Rd)
  light[rgn]*=1-ss(1-t*.65)*dark*.49
 light*=1-.37*ss((np.maximum(abs(X),abs(Z))-44)/6)
 raster*=light[:,:,None]
 rgba=np.ones((N,N,4),dtype='f')
 raster*=1-Sun[:,:,None]*np.array([.25,.205,.12])
 raster*=1-Occlusion[:,:,None]*np.array([.15,.12,.09])
 rgba[:,:,:3]=raster.clip(0,1)
 img=D.images.new('Garden_CanopyShadows',N,N,alpha=False)
 img.pixels.foreach_set(rgba.ravel());img.update();img.pack()
 m=D.materials.new('Garden_Ground');m.use_nodes=True
 nt=m.node_tree;base=nt.nodes.get('Principled BSDF')
 tex=nt.nodes.new('ShaderNodeTexImage');tex.image=img;tex.location=(-450,220)
 nt.links.new(tex.outputs[0],base.inputs['Base Color'])
 base.inputs['Roughness'].default_value=.95
 me=D.meshes.new('Jade meadow')
 me.from_pydata([(-S,-S,-.118),(S,-S,-.118),(S,S,-.118),(-S,S,-.118)],[],[(0,1,2,3)])
 me.update(); uv=me.uv_layers.new(name='Atlas')
 for slot,pos in zip(uv.data,[(0,0),(1,0),(1,1),(0,1)]):slot.uv=pos
 me.materials.append(m)
 obj=D.objects.new('岚川 | Jade Meadow',me);collection('Ground').objects.link(obj)
# Palette. All constants are sRGB paints.
gold='eac16c';darkgold='90653a';amber='ffda81';snow='ffedbb';verm='b1412c';ink='274354';mist='a4b8ba';jade='147f83';pearl='f4dba0'
def team(x,z):return ('5fe6ef','245789','1783ab') if x<z else ('ff8571','842d4b','c64148')
def road(s,t):
 x,z=s;ang=atan2(t[1]-z,t[0]-x);L=dist(s,t)
 start,end=[7.45 if d in bases else 1.7 for d in (s,t)]
 number=int((L-start-end)/1.86)
 step=(L-start-end)/number
 def point(d,l):return turn(x,z,ang,d,l)
 # weathered path substrate and narrow side band
 xx,zz=point((L+start-end)/2,0)
 q=chunk(xx,zz)
 box(q,xx,zz,-.151,L-start-end+.3,6.47,.074,'465764',ang)
 for row in range(5):
  side=row-2
  off=side*1.237
  seams=[start]+[start+step*(k+(.43 if row%2 else 0)+R(-.17,.17)) for k in range(1,number)]+[L-end]
  for a,b in zip(seams,seams[1:]):
   d=(a+b)/2;X,Z=point(d,off)
   q=chunk(X,Z)
   v=abs(X-Z)/80
   col=mix('b8bbac',pick(('cbbe9f','b4b7a4','b1bba5','b9b5a4','c8c2ac')),.63)
   col=mix(col,'77958d',abs(side)*.15)
   col=mix(col,'e6cbad',clamp((v-.55)*2))
   if abs(X-Z)<5 and L>60:col=mix(col,'b1c1ba',.43)
   y=R(-.037,-.023)
   tile(q,X,Z,y,b-a-.051,1.19,mul(col,R(.945,1.055)),ang,.145 if side else .09,.059)
   if abs(side)==2:
    # Uneven jutting pieces and clover between paving stones.
    x1,z1=point(d,math.copysign(R(3.52,3.84),off))
    if R(0,1)<.41 and river_d(x1,z1)>1.5:tile(q,x1,z1,-.077,R(.31,1.19),R(.22,.66),mul('869889',R(.83,1.06)),ang+R(-.3,.3),.077,.048)
    if R(0,1)<.6 and river_d(x1,z1)>1.5:
     for i in range(3):tuft(*radial(x1,z1,R(.1,.5),R(0,tau)),R(.16,.35))
   if side==0 and ri(0,2)==1:
    # Central auspicious knot.
    diamond(q,X,Z,-.021,ang,.86,.53,mul(col,.83))
    diamond(q,X,Z,-.019,ang,.72,.42,mul(col,1.045))
    diamond(q,X,Z,-.017,ang,.4,.22,mul(col,.86))
 for side in (-1,1):
  beams=round((L-start-end)/3.03);sn=(L-start-end)/beams
  for i in range(beams):
   d=start+(i+.5)*sn;X,Z=point(d,side*3.24);q=chunk(X,Z)
   tile(q,X,Z,-.016,sn-.065,.31,mul('7e948d',R(.86,1.05)),ang,.062,.093)
   line(q,X,Z,-.012,ang,sn-.09,.064,'e3c78c')
   if i%2==0:
    diamond(q,X,Z,-.009,ang,1.31,.42,'687f77')
    diamond(q,X,Z,-.006,ang,.89,.35,gold)
    diamond(q,X,Z,-.003,ang,.51,.20,team(X,Z)[2])
def compass(x,z,r,y,c,d,k=8):
 q=chunk(x,z)
 for i in range(k):
  a=i*tau/k+pi/4
  p=radial(x,z,.72*r,a)
  diamond(q,*p,y,a,.57*r,.16*r,c)
  diamond(q,*p,y+.002,a,.42*r,.095*r,d)
  diamond(q,*radial(x,z,.86*r,a+pi/k),y,a+pi/k,.18*r,.076*r,c)
  band(q,x,z,y+.003,.80*r,.016*r,c,6,a+.085,tau/k-.17)
def platform(x,z,r,h,accent='b99c61',cyan=False):
 q=chunk(x,z)
 n=48 if r>4 else 24
 lathe(q,x,z,[(r,-.135,'29494f'),(r-.01,h-.046,'758888'),(r-.087,h,'b9b8a8'),(r-.16,h,'d6c99d'),(r-.23,h-.011,'7a7762'),(r-.52,h-.012,'506970'),(r-.58,h-.002,'d8b884'),(r-.66,h,'718588'),(r-.79,h,'bac4b0'),(r*.59,h,'a9b4aa')],n)
 band(q,x,z,h+.004,r-.298,.05,accent,n)
 band(q,x,z,h+.005,r*.62,.047,'7d8983',n)
 for i in range(n//2):
  a=i*2*tau/n
  diamond(q,*radial(x,z,r-.37,a),h+.009,a,.35,.6,gold)
  diamond(q,*radial(x,z,r-.37,a),h+.012,a,.20,.39,accent)
  if r>3.5:
   X,Z=radial(x,z,(r-.85+r*.62)*.5,a)
   line(q,X,Z,h+.003,a,r-.85-r*.62,.035,'878e81')
 if r>4:compass(x,z,r*.92,h+.009,accent,'718887',8)
 if cyan:band(q,x,z,h+.008,r*.62,.032,accent,n)
def courtyard(x,z):
 q=chunk(x,z);gem,dark,mid=team(x,z)
 r=8.33;platform(x,z,r,.012,mid,True)
 # Concentric astrolabe with sun-and-cloud relief.
 lathe(q,x,z,[(5.01,.017,'8a8169'),(4.93,.028,gold),(4.69,.03,dark),(4.3,.03,mid),(4.2,.03,amber),(4.1,.03,'688891'),(3.52,.03,'becabc'),(3.05,.03,'f7d27e'),(2.9,.03,'67777b')],48)
 for i in range(24):
  a=i*tau/24
  band(q,x,z,.032,4.57,.037,gem,4,a+.06,tau/24-.12)
  diamond(q,*radial(x,z,4.53,a),.033,a,.36,.43,amber)
  if i%3==0:
   diamond(q,*radial(x,z,3.61,a),.032,a,1.14,.64,mid)
   diamond(q,*radial(x,z,3.61,a),.035,a,.19,.29,gem)
 # Three radial paths leading into the battlefield.
 sign=-1 if x>0 else 1
 for angle in [0,-pi*.25,-pi*.5]:
  for dr in range(3):
   a=angle+(pi if sign<0 else 0)
   i,j=radial(x,z,6.46+dr*.57,a)
   for lr in (-1,1):
    s=a-lr*.69;X,Z=radial(i,j,.46,s+pi/2*lr)
    line(q,X,Z,.037,s,1.17,.115,mid)
    line(q,*radial(X,Z,.136,s+pi/2*lr),.038,s,1.17,.076,gold)
 for side in (-1,1):
  a=3*pi/4+.53*side+(pi if sign<0 else 0)
  X,Z=radial(x,z,9.8,a)
  tower_lamp(X,Z,1.48)
 # Great gate, high enough for the light to stream through, outside play.
 for i in (-1,1):
  xx,zz=turn(x,z,pi*.75,12.9*sign,i*7.9)
  pagoda(xx,zz,.94,2)
def camp_floor(x,z,big):
 q=chunk(x,z);r=4.32 if big else 3.07
 c='d5c997' if not big else '66a599'
 d='8da38c' if not big else '376e78'
 lathe(q,x,z,[(r,-.131,d),(r,-.05,d),(r-.22,-.04,mix(c,d)),(r-.76,-.04,c),(r*.45,-.04,mix(c,d,.22))],24)
 accent='fbe096' if big else 'e5c184'
 for k in range(8):
  a=k*tau/8
  band(q,x,z,-.026,r*.84,.058,d,6,a+.07,tau/8-.14)
  diamond(q,*radial(x,z,r*.84,a),-.021,a,.32,.28,accent)
  if k%2==0 or big:
   for i in range(2):
    p=radial(x,z,r-.02,a+(i-.5)*.19)
    tile(q,*p,-.009,.32,r*.146,Rpaint('889689'),a,.066,.092)
 if big:
  compass(x,z,r*.84,-.023,accent,'387f89',8)
  band(q,x,z,-.022,r*.53,.05,'74e5dc')
  for side in (1,-1):
   X,Z=radial(x,z,r-1,pi/4*side)
   diamond(q,X,Z,-.02,pi/4*side,.92,.56,'73d7c0')
 else:
  band(q,x,z,-.027,r*.63,.04,d)
def Rpaint(c,s=.12):return mul(c,R(1-s,1+s))

# Botanical library: flared blossoms, reeds, stones with slanted facets and moss,
# gnarled timber and secondary clusters of azalea under each canopy.
def tuft(x,z,s,h=-.108,a=None,water=False):
 if a is None:a=R(0,tau)
 q=chunk(x,z,'Grass')
 dark,light=pick([('315d40','93c876'),('23624c','8ebe52'),('2d7144','c7d966'),('356d52','85bc70')]) if not water else ('196967','9ada93')
 for i in range(ri(3,6)):
  b=a+R(-1.1,1.1);p=turn(x,z,b,R(-s*.35,s*.35),R(-s*.3,s*.3))
  q.colored([(*turn(*p,b,0,s*.166),h),(*turn(*p,b,0,-s*.166),h),(*turn(*p,b,s*R(.28,.86)),h+s*R(.46,1.26))],[dark,dark,light])
def head(q,x,z,h,s,c,centre='ffdc73',n=5):
 for i in range(n):
  a=i*tau/n
  p=radial(x,z,s*.54,a)
  q.colored([(x,z,h),(*turn(x,z,a,s*.55,-s*.34),h+s*.12),(*turn(x,z,a,s,0),h+s*.37),(*turn(x,z,a,s*.55,s*.34),h+s*.12)],[mul(c,.65),c,mul(c,1.13),c])
 q.face(ring(q,x,z,h+s*.26,.32*s,centre,5))
def loti(x,z,h,r):
 q=chunk(x,z,'Grass')
 a=R(0,tau);p=q.pt((x,z,h),'348477')
 others=[q.pt(pt(x,z,h+.046,r*R(.86,1.1),a+i*tau/10),Rpaint('83b94d')) for i in range(10)]
 for j in range(len(others)-1):q.face([p,others[j],others[j+1]])
 if ri(0,2)==1:
  g=chunk(x,z,'Bloom')
  for k in range(2):
   for i in range(6):
    leaf(g,x,z,h+.02,tau*i/6+k*.32,r*(.83-k*.25),r*.43,r*(.49+k*.29),'ce3765','ffdcdf')
  head(g,x,z,h+r*.5,r*.25,'ffab72')
def flowerbed(x,z,r,c,n=6):
 q=chunk(x,z,'Bloom')
 for i in range(n):
  a=i*2.39996;X,Z=radial(x,z,r*sqrt((i+1)/n),a)
  head(q,X,Z,R(.048,.185),R(.085,.155),Rpaint(c))
def rosette(x,z,s,h=-.09,c='83c761'):
 q=chunk(x,z,'Grass')
 for j in range(7):
  a=j*2.39996
  leaf(q,x,z,h,a,s*R(.57,1.26),s*(.56-j*.022),s*(.4+j*.1),'145349',Rpaint(c))
def boulder(x,z,s,h=-.143,ratio=1,c='708887',moss=True):
 q=chunk(x,z)
 n=ri(5,7);a=R(0,tau);b=R(.67,1.02);d=R(-.17,.17)
 v=mul(c,R(.84,1.12));u=R(.23,.4);H=s*ratio
 shade=mix(v,'8fab6c',R(.24,.67)) if moss else mul(v,1.15)
 params=[(R(.79,1.13),a+i*tau/n+R(-.16,.16)) for i in range(n)]
 prev=None;offset=R(-.27,.27)
 for ht,scale,C in [(0,.96,mul(v,.51)),(.65,1,v),(1,1-u,shade)]:
  cur=[]
  for r,angle in params:
   X=x+s*(r*cos(angle)*scale+d*ht);Z=z+s*(r*sin(angle)*scale*b+ht*offset)
   y=h+H*ht*(1+sin(angle)*d+R(-.1,.09))
   cur.append(q.pt((X,Z,y),Rpaint(C,.085)))
  if prev:q.stitch(prev,cur)
  prev=cur
 centre=q.pt((x+d*s,z+offset*s,h+H*1.03),mul(shade,1.09))
 for i in range(n):q.face([prev[i],prev[(i+1)%n],centre])
 if s>.42:shadow(x,z,s*1.41,.48)
def sphere(q,x,z,h,s,ratio,base,tip,n=6):
 # Slightly lobed, hand-painted clusters, fewer than 24 triangles apiece.
 y=h-s*ratio*.81;p=q.pt((x,z,y),base);a=R(0,tau)
 prev=None
 for i,(off,r,f) in enumerate(((-.23,.91,.31),(.43,.84,.84))):
  ringv=[]
  for j in range(n):
   b=a+j*tau/n+i*.39
   ringv.append(q.pt(pt(x,z,h+s*ratio*(off+R(-.15,.15)),s*r*R(.87,1.17),b),Rpaint(mix(base,tip,f),.13)))
  if prev:q.stitch(prev,ringv,True)
  else:
   for j in range(n):q.face((p,ringv[(j+1)%n],ringv[j]),True)
  prev=ringv
 top=q.pt((x+s*.03,z,h+ratio*s*.92),mul(tip,1.06))
 for j in range(n):q.face((prev[j],prev[(j+1)%n],top),True)
foliage={1:('ae431c','ffba38','ffdf60','b26338'),2:('123842','189278','67c28a','493e34'),3:('a4335b','ff95ad','ffe3d2','714044'),4:('134038','70b44f','d5de54','523b35')}
def tree(x,z,s,k=4,h=-.1,angle=None):
 base,main,tip,bark=foliage[k]
 q=chunk(x,z)
 t=chunk(x,z,'Bloom' if k in (1,3) else 'Tree')
 a=R(0,tau) if angle is None else angle
 def p(dx,dz,dy):return (*turn(x,z,a,s*dx,s*dz),h+dy*s)
 trunk=[p(0,0,0),p(-.11,.03,.86),p(.31,.04,1.71),p(.17,.14,2.51)]
 for j,(v,w) in enumerate(zip(trunk,trunk[1:])):
  tube(q,v,w,(.39-j*.085)*s,mul(bark,.59),(.25-j*.045)*s,mul(bark,1.34),7,True)
 for j in range(5):tube(q,trunk[1],p(cos(j*1.26)*.78,sin(j*1.26)*.78,-.045),.19*s,bark,s*.083,mul(bark,.69),5)
 n=5 if k!=2 else 4
 for j in range(n+1):
  b=j*tau/n+.23
  end=j==n
  d=R(.82,1.31) if not end else .24
  ht=R(2.13,2.51)+(1 if end else 0)+(.16 if j%2 else -.11)
  start=trunk[1 if j%2 else 2];p1=p(.83*d*cos(b),.84*d*sin(b),ht-.87)
  p2=p(d*cos(b),d*sin(b),ht)
  if not end:
   tube(q,start,p1,.139*s,bark,.107*s,mul(bark,1.32),5,True)
   tube(q,p1,p2,.112*s,bark,.07*s,mul(bark,1.33),5,True)
  else:tube(q,trunk[3],p2,.137*s,bark,.09*s,mul(bark,1.2),5,True)
  sx,sz,sh=p2
  size=R(.72,1.16)*s if not end else (1.15 if k!=2 else .97)*s
  if k==2:size*=.84
  c=Rpaint(mix(main,tip,.42 if end else .07),.06)
  sphere(t,sx,sz,sh,size,1.16 if k==2 else .82,base,c,7)
  for u in range(3):
   b1=a+b+(u-1)*1.53
   p3=pt(sx,sz,sh+R(-.13,.39)*size,size*.77,b1)
   sphere(t,*p3,size*R(.36,.66),1.08 if k==2 else .87,mix(base,c,.27),mix(c,tip,R(0,.7)),5)
  for u in range(19):
   b1=R(0,tau);r=R(.13,.97)*size
   start=pt(sx,sz,sh+size*((1.02 if k==2 else .776)-.42*(r/size)**2)+R(-.086,.122)*size,r,b1)
   # Tips of the sunlit clusters.
   u1=R(.14,.35)*s
   start2=(*radial(start[0],start[1],.091*u1,b1),start[2]-.03)
   lit=mix(c,tip,R(.23,.99))
   if u<12:diamond(t,*start,b1,u1,u1*.51,lit)
   if u%3==2:diamond(t,*start2,b1+.73,u1*.89,u1*.43,Rpaint(c))
 shadow(x+s*.46,z-s*.66,s*2.66,.37)
 if k in (1,3):
  for i in range(24):
   dx,dz=radial(x,z,R(1.35,3.2)*s,R(0,tau))
   if river_d(dx,dz)>.2 and lane_d(dx,dz)>3.32:
    diamond(t,dx,dz,-.096,R(0,tau),R(.13,.29),R(.051,.095),pick((main,tip)))
def grove(x,z,r,k):
 # Never push the collidable volume into a lane.
 shadow(x,z,r*1.29,.41)
 if k==-1:
  boulder(x,z,r*.82,ratio=.6)
  tower_lamp(x,z,.91,r*.4)
 else:
  boulder(x,z,r*.83,ratio=R(.67,1.21) if k==0 else .49)
  if k:
   s=min(r*.65,1.15)*R(.83,1.1)
   tree(x,z,s,k)
 for i in range(5):
  a=i*tau/5+R(-.29,.29)
  X,Z=radial(x,z,r*.72,a)
  boulder(X,Z,r*R(.26,.49),ratio=R(.55,1.17))
  X,Z=radial(x,z,r*R(.84,1.07),a+.34)
  if i%2==0:
   q=chunk(x,z,'Tree')
   sphere(q,X,Z,.171,r*R(.29,.41),1.05,'164b38',Rpaint(pick(('60b247','2da07d','a4bf3f'))))
   shadow(X,Z,.88)
  else:rosette(X,Z,.63)
  if i==1:flowerbed(X,Z,.65,pick(('ffc76a','f985a3','d3eeaf','b099ff')),5)
  for l in range(4):
   X,Z=radial(x,z,r*R(1,1.33),a+R(-.3,.3))
   tuft(X,Z,R(.25,.59))
# Timber architecture, gilded details and lanterns
def hanging(x,z,h,s):
 q=chunk(x,z);L=chunk(x,z,'Aether')
 lathe(q,x,z,[(.09*s,h-.32*s,'bb482f'),(.053*s,h-.09*s,'f48124'),(.133*s,h-.068*s,darkgold),(.125*s,h+.01,amber)],6)
 lathe(L,x,z,[(.131*s,h,'f15021'),(.23*s,h+.16*s,'ffb34a'),(.21*s,h+.38*s,'ff8536'),(.141*s,h+.49*s,'f27833')],8)
 lathe(q,x,z,[(.16*s,h+.48*s,darkgold),(.167*s,h+.516*s,gold),(.052*s,h+.58*s,darkgold),(.05*s,h+.84*s,'69332b')],6)
def tower_lamp(x,z,s,h=-.08):
 q=chunk(x,z)
 L=chunk(x,z,'Aether')
 shadow(x,z,.83*s,.51)
 def p(t):return h+t*s
 def turned(q,arr,n=6):lathe(q,x,z,[(r*s,p(v),c) for r,v,c in arr],n,pi/4)
 turned(q,[(.51,0,ink),(.45,.18,'85929b'),(.32,.235,mist),(.265,.28,ink),(.175,1.19,'478886'),(.25,1.26,gold),(.48,1.39,ink),(.43,1.48,amber)],4)
 turned(L,[(.28,1.48,'f89d48'),(.35,1.82,'ffe49a'),(.287,2.08,'ffd65c')],6)
 turned(q,[(.43,2.03,darkgold),(.53,2.12,gold),(.5,2.145,'376883'),(.28,2.22,jade),(.08,2.47,'326570'),(.117,2.5,gold),(.016,2.77,amber)],6)
 for i in range(4):
  xx,zz=radial(x,z,.335*s,pi/4+i*pi/2)
  box(q,xx,zz,p(1.46),.054*s,.054*s,.589*s,'674630',pi/4)
def roof(x,z,h,r,hi,gem,a=0):
 # tiled roof panels slope towards the raised eaves at each corner.
 q=chunk(x,z,'Roof');g=chunk(x,z,'Gilding')
 top=mix('157270',gem,.17);tilec=mix('1b455e',gem,.09)
 for j in range(4):
  angle=a+j*pi/2
  def point(u,v,off=0):return (*turn(x,z,angle,r*u,r*u*v),h+hi*(.93*(1-u)**2+.31*v**4*u*u+off))
  prev=None
  for u,off,col in [(1,-.13,'422c34'),(1,-.06,'e49e48'),(1,0,top),(.6,0,tilec),(.2,0,top),(.068,0,tilec)]:
   cur=[q.pt(point(u,v/4,off),mix(col,'ffd067',max(0,(abs(v)-3)*.32))) for v in range(-4,5)]
   if prev:q.stitch(prev,cur,closed=False)
   prev=cur
  for v in (-1,0,1):
   a1=point(.76,v,-.09);a2=point(.71,v,-.24)
   tube(q,a1,a2,r*.032,verm,r*.048,darkgold,4)
  p1=point(.073,1,.01)
  for u,off,w in [(.52,.028,.037),(.81,.035,.041),(1.06,.04,.042),(1.13,.21,.009)]:
   p2=point(u,1,off)
   tube(g,p1,p2,r*.031,darkgold,r*w,amber,5)
   p1=p2
def pagoda(x,z,s=1,levels=2):
 gem,dark,mid=team(x,z);q=chunk(x,z)
 shadow(x,z,s*4,.52)
 box(q,x,z,-.15,5.7*s,5.7*s,.83*s,'6f7e8c',b=.18*s)
 box(q,x,z,.55*s,5.32*s,5.32*s,.26*s,'c19a6f',b=.066*s)
 for t in range(levels):
  w=2.1*s*(1-t*.12);h=s*(.81+t*2.55);H=2.33*s
  box(q,x,z,h,2*w,2*w,H,'933536')
  box(q,x,z,h+H*.16,2.08*w,2.08*w,H*.62,'1d393c')
  for j in range(4):
   a=j*pi/2
   for i in (-1,0,1):
    u,v=turn(x,z,a,1.044*w,i*w*.676)
    box(q,u,v,h+H*.25,.045*s,.58*w,.42*H,'feb85f',a)
    for k in (-1,1):
     box(q,*turn(u,v,a,.022*s,k*w*.106),h+H*.18,.077*s,.042*w,.58*H,'8d4336',a)
    box(q,u,v,h+H*.59,.074*s,.66*w,.042*s,'623b30',a)
    u,v=turn(x,z,a,w*1.066,(i-.5)*w*.69)
    lathe(q,u,v,[(.112*s,h,'6b2339'),(.098*s,h+H*.68,'d03d37'),(.147*s,h+H*.77,amber),(.147*s,h+H*.83,'962f31')],5)
   u,v=turn(x,z,a,w*1.35,w*1.35)
   hanging(u,v,h+H-.83*s,s*1.18)
  box(q,x,z,h+H*.77,2.62*w,2.62*w,H*.15,'6b332b',b=.05)
  box(q,x,z,h+H*.95,2.83*w,2.83*w,H*.062,darkgold)
  roof(x,z,h+H,w*1.62,1.82*s,mid)
 y=h+H+1.36*s
 lathe(q,x,z,[(.55*s,y,ink),(.45*s,y+.24*s,gold),(.21*s,y+.48*s,verm),(.28*s,y+.65*s,gold),(.096*s,y+.89*s,darkgold),(.012*s,y+1.36*s,snow)],8)
def walls():
 for j in range(4):
  a=j*pi/2
  for i in range(16):
   X,Z=turn(0,0,a,49.14,6*(i-7.5))
   q=chunk(X,Z);gem,dark,mid=team(X,Z)
   box(q,X,Z,-.25,1.62,6.08,.78,'728c92',a,.064)
   box(q,X,Z,.53,1.48,6.08,.17,mix('70989a',mid,.19),a,.054)
   box(q,X,Z,.704,1.02,6.18,.11,'cab98e',a)
   u,v=turn(X,Z,a,0,-3)
   lathe(q,u,v,[(1.17,-.14,'243f58'),(.98,.72,'879496'),(.82,.89,'b0b197'),(.79,.94,darkgold),(.68,1.32,ink),(.69,1.41,gold),(.81,1.47,ink),(.71,1.56,darkgold),(.15,1.78,jade)],4,a+pi/4)
   if i in (3,6,10,13):
    tower_lamp(u,v,.76,1.72)
   else:
    lathe(q,u,v,[(.15,1.77,gold),(.12,2.02,amber),(.013,2.23,'e8be69')],6)
   for k in (-1,1):
    X1,Z1=turn(X,Z,a,-1.21,k*2.1)
    boulder(X1,Z1,.85,ratio=R(.4,.97))
    rosette(*turn(X1,Z1,a,-.34),.49)
   shadow(X,Z,4,.47)
   if i in (4,11):pagoda(*turn(X,Z,a,6.5),.96,ri(2,3))
   elif i not in (0,1,14,15):
    xm,zm=turn(X,Z,a,6.7+R(-2,1))
    boulder(xm,zm,5.2,ratio=R(.52,1.4))
    xt,zt=turn(X,Z,a,2.2,R(-1.8,1.8))
    tree(xt,zt,R(.96,1.46),pick((1,2,2,3,4,4)))
  # Distant ridgelines under the far cloud bank
  for i in range(20):
   u,v=turn(0,0,a,R(61,69),R(-66,66))
   boulder(u,v,R(4.1,8),h=-5,ratio=R(.71,2.52),c=pick(('385a72','35757e','356579')),moss=False)
 for s in (-1,1):
  pagoda(49*s,49*s,1.18,3)
  pagoda(50*s,-50*s,1.16,3)
  for i in range(6):
   tree(*radial(47*s,47*s,5.3,pi+pi/2*i/5+(pi if s<0 else 0)),1.12,3 if s<0 else 1)
def banner(x,z,a,s,h=-.08):
 q=chunk(x,z);gem,dark,mid=team(x,z)
 y=h+3.15*s
 lathe(q,x,z,[(.35*s,h,ink),(.28*s,h+.35*s,gold),(.145*s,h+.41*s,ink),(.072*s,y,gold),(.094*s,y+.15*s,darkgold),(.01*s,y+.42*s,amber)],6)
 p1=(*turn(x,z,a,-.19*s),y);p2=(*turn(x,z,a,1.39*s),y)
 tube(q,p1,p2,.058*s,ink,.06*s,gold,n=6)
 def P(dx,t):return (*turn(x,z,a,(dx+.17)*s,s*(.11*sin(2.8*t+dx)-.11)),y-s*(.035+t))
 for i in range(5):
  d1=i*.22;d2=(i+1)*.22;w=abs(i-2)*.055
  p=[P(d1,0),P(d2,0),P(d2,1.85+w),P(d1,1.85+w)]
  q.colored(p,[gold,amber,darkgold,gold] if i in (0,4) else [mid,mid,dark,dark])
 for i in (0,1):
  q.poly([P(.55,.33),P(.77,.8),P(.55,1.23),P(.33,.8)],gold)
  q.poly([P(.55,.56),P(.67,.8),P(.55,1.02),P(.43,.8)],gem)
 shadow(x,z,.82)
def bridge(x,z,big):
 # Wide marble causeways, cracked gold koans and perforated rails.
 q=chunk(x,z);a=-pi/4
 d=5.62 if big else 5.34
 w=3.94 if big else 3.69
 box(q,x,z,-.156,d*2,w*2,.165,'426576',a)
 steps=16
 for i in range(steps):
  g=(i+.5)*2*d/steps-d
  for side in (-1,1):
   X,Z=turn(x,z,a,g,side*(w-.43)*.5)
   tile(q,X,Z,.026,d*2/steps-.035,w-.436,Rpaint('b4c0af',.068),a,.072,.035)
   X,Z=turn(x,z,a,g,side*(w-.24))
   tile(q,X,Z,.036,d*2/steps-.043,.41,'6f8e97',a,.049,.052)
   line(q,X,Z,.039,a,d*2/steps-.02,.089,gold)
 for side in (-1,1):
  for i in range(5):
   g=(i/4-.5)*2*d
   X,Z=turn(x,z,a,g,w*side)
   lathe(q,X,Z,[(.47,-.18,'274957'),(.43,.23,'90aba4'),(.27,.31,gold),(.25,.68,'519090'),(.28,.74,amber),(.32,.81,ink),(.17,.93,gold)],4)
   if i!=4:
    U,V=turn(x,z,a,g+d*.25,w*side)
    box(q,U,V,.02,d*.5,.28,.16,'748e9a',a,.025)
    box(q,U,V,.48,d*.5,.15,.13,'ac6353',a,.024)
   if i in (0,4):
    hanging(X,Z,1.06,.88)
    lathe(q,X,Z,[(.43,1.53,gold),(.41,1.58,ink),(.23,1.67,'325b69'),(.04,1.89,amber)],6)
   else:lathe(q,X,Z,[(.1,.93,'e7c078'),(.016,1.27,amber)],6)
 platform(x,z,2.76,.049,'2c8a85')
 compass(x,z,2.51,.056,'d59b55','448480')
 band(q,x,z,.062,1.13,.06,'987b58',32)

def channel():
 def p(t,b,h=-.077):return ((t-b)*.70710678,(t+b)*.70710678,h)
 prev=None;qp=None
 for j in range(281):
  t=-70+j*.5
  x,z,h=p(t,0)
  centre,width=riverpos(t)
  q=chunk(x,z,'River')
  row=[]
  for u in range(-10,11):
   d=u*.1
   val=clamp((abs(d)+.05*cos(t*2.2+d*17)))
   c=mix('145684','32c2b8',clamp(val*1.34))
   if t>0:c=mix(c,'385480',.33*exp(-((t-17.8)/8)**2))
   else:c=mix(c,'19e1db',.27*exp(-((t+17.8)/8)**2))
   c=mix(c,'99dcc7',clamp((val-.61)*2.29))
   c=mix(c,'428f88',clamp((val-.84)*4.25))
   c=mul(c,1+.066*sin(.61*t)+.058*sin(.67*t+8.7*d)+R(-.032,.032))
   row.append((p(t,centre+width*d),c))
  cur=[q.pt(P,C) for P,C in row]
  if prev:
   last=prev if qp==q else [q.pt(P,C) for P,C in r0]
   q.stitch(cur,last,True,False)
  prev=cur;qp=q;r0=row
  for i in range(2):
   dx,dz,_=p(t,centre+width*R(-.95,.95))
   r=R(.15,.83)
   diamond(q,dx,dz,-.065,pi/4+R(-.21,.21),r,r*.146,pick(('77ded5','acf7d3','65e4d6','479eb4')))
  for sign in (-1,1):
   X,Z,_=p(t,centre+width*sign)
   if lane_d(X,Z)<4.1:continue
   if ri(0,4)==1 and min(dist((X,Z),B) for B in bosses)>4.98:
    boulder(X,Z,R(.28,.88),ratio=R(.33,.76),c='57787c')
    tuft(X,Z,R(.3,.88),water=True)
   if ri(0,6)==2:
    for i in range(ri(2,5)):
     dx,dz,_=p(t+R(-.65,.65),centre+width*sign*R(.59,.95))
     loti(dx,dz,R(-.06,-.032),R(.17,.41))
   if ri(0,2):tuft(X,Z,R(.16,.54),water=True)
 for j in range(3):
  t=R(-41,41)
  for k in range(3):
   dx,dz,_=p(t+R(-1.5,1.5),R(-2.2,2.2))
   band(chunk(dx,dz,'River'),dx,dz,-.072,R(.26,.78),.026,'71c9cc',9,R(0,tau),R(1.16,3.6))
def scatter():
 # Broken flagstones and tiny patches of flower colour lead into the jungle.
 for j in range(4):
  for i in range(21):
   x,z=reflect(R(-46.72,-45.6),R(-43,43),j)
   if min([hypot(x-t,z-d) for t,d in bases])<8.9:continue
   if i%5==0 and abs(x-z)>18:
    banner(x,z,R(0,tau),R(.79,.96))
   if i%3:
    boulder(x,z,R(.66,1.56),ratio=.96)
   else:
    tree(x,z,R(.66,.9),pick((2,3,4,1,3)))
   flowerbed(x,z,.74,pick(('fb8382','f4c273','bfafff')),4)
 for i in range(1500):
  x,z=R(-47,47),R(-47,47)
  l=lane_d(x,z)
  if l<3.31 or river_d(x,z)<.23:continue
  if any(hypot(u-x,v-z)<r for u,v,r,_ in rocks):continue
  if any(hypot(u-x,v-z)<3.4 for u,v in camps+bosses):continue
  if any(hypot(u-x,v-z)<8.6 for u,v in bases):continue
  if ri(0,4)==1:
   a=R(0,tau)
   for j in range(ri(2,5)):
    X,Z=radial(x,z,R(0,.71),a+j*.84)
    s=R(.23,.85)
    tile(chunk(x,z),X,Z,R(-.083,-.031),s*.93,s*.62,Rpaint('859b83'),a+R(-.16,.16),.044,.068)
  else:
   for j in range(ri(2,5)):
    X,Z=radial(x,z,R(.1,.49),R(0,tau))
    tuft(X,Z,R(.15,.37))
   if ri(0,4)==2:
    if ri(0,2)==1:rosette(x,z,R(.24,.57))
    else:flowerbed(x,z,R(.32,.65),pick(('ffc64f','ef7e79','fbc1cd','c8edf8','c2a9ff')),ri(3,5))
# Small-scale features are added after the main forms, so the layout remains
# stable while editing flowers, banners, fallen leaves or the decorative fronts.
def detail_pass():
 for i in range(4):
  for d in range(-35,36,2):
   x,z=reflect(-46.17,d,i)
   if any(dist(B,(x,z))<9 for B in bases):continue
   if min(abs(x-z),abs(x+z))<9:continue
   if ri(0,3)==2:
    tree(x,z,R(.84,1.3),pick((1,3,4,2)))
   if ri(0,3)!=1:
    for k in range(2):
     u,v=radial(x,z,R(.3,1.15),R(0,tau))
     s=R(.51,1.14)
     sphere(chunk(u,v,'Tree'),u,v,.19,s,.96,'154452',pick(('329875','458656','88ba46')))
     shadow(u,v,.96*s)
     if not k:
      rosette(*radial(u,v,.7,R(0,tau)),.51,c=pick(('9bd75f','b6c88a','fab84d')))
     if ri(0,2)==1:flowerbed(u,v,s*.66,pick(('fff5e5','ffc14c','ed8393')),5)
  # Side shrines frame entries to the outer lanes.
  for d in (-32.5,-15.6,8.2,30.8):
   X,Z=reflect(-44.32,d,i)
   if min(dist((X,Z),B) for B in bases)<10:continue
   tower_lamp(X,Z,1.07)
   for k in range(3):
    u,v=radial(X,Z,R(.36,.87),R(0,tau))
    rosette(u,v,.47,c=pick(('f99568','83c657','6b9a96','ffab57')))
 for x,z in bases:
  accent,dark,mid=team(x,z);s=-1 if x>0 else 1
  q=chunk(x,z)
  # Pierced sun gates define the three roads departing the home platform.
  for a in (pi*-.125,pi*-.375):
   b=a+(pi if s<0 else 0)
   X,Z=radial(x,z,10.93,b)
   q=chunk(X,Z)
   shadow(X,Z,1.3,.58)
   lathe(q,X,Z,[(1,-.128,'385467'),(.91,.17,ink),(.86,.26,gold),(.72,.31,'4b6779'),(.58,.54,ink),(.57,.61,mid),(.53,.71,gold)],8,pi/8)
   lathe(q,X,Z,[(.51,.68,'6e7584'),(.26,1.26,dark),(.26,1.89,mid),(.48,2.05,gold),(.45,2.17,'976c3f'),(.36,2.28,mid),(.34,2.38,gold)],8)
   lathe(q,X,Z,[(.09,2.37,mid),(.27,2.66,accent),(.225,2.76,mix('fff7e0',accent,.5)),(.017,3.23,accent)],6)
   for i in range(4):
    theta=i*pi*.5+pi/4
    u,v=radial(X,Z,.27,theta)
    tube(q,(u,v,1.27),(*radial(X,Z,.47,theta),2.64),.072,'b88942',.016,amber,n=4)
    u,v=radial(X,Z,.69,theta)
    rosette(u,v,.61,c=pick(('ffb178','63b97f','e0e088')))
    if i%2:flowerbed(*radial(X,Z,1.01,theta),.43,'ffd179',4)
   u,v=radial(X,Z,1.2,b)
   banner(u,v,b,.85)
  for angle in (-pi,pi*.5):
   X,Z=radial(x,z,7.35,angle+(pi if s<0 else 0));shadow(X,Z,1.07)
   tower_lamp(X,Z,.95,.009)
 for x,z,r,k in rocks:
  if k>0:
   a0=R(0,tau)
   for j in range(10):
    a=a0+j*.63;D=R(.9,1.8)*r
    X,Z=radial(x,z,D,a)
    if lane_d(X,Z)<3.4 or river_d(X,Z)<.2:continue
    if ri(0,2)==2:
     rosette(X,Z,R(.31,.64),c=pick(('63bc68','8bd559','84c691')))
     if ri(0,2)==1:flowerbed(X,Z,.46,pick(('ef5292','ffbf62','eedabb','a67cff')),5)
    else:
     for m in range(5):tuft(*radial(X,Z,R(0,.61),R(0,tau)),R(.21,.54))
 # Speckled lees of golden mountain clover to break up the strong pavement lines.
 for s,t in lanes:
  x,z=s;ang=atan2(t[1]-z,t[0]-x);L=dist(s,t)
  for side in (-1,1):
   for i in range(ri(17,27)):
    d=R(.2,L-.2)
    o=side*R(3.43,4.36)
    X,Z=turn(x,z,ang,d,o)
    if min(dist((X,Z),B) for B in bases)<8.8 or river_d(X,Z)<1.4:continue
    if ri(0,3)==1:
     flowerbed(X,Z,R(.35,.69),pick(('eb6f8a','ee9163','ebda92','ffb85d','ef9aab')),6)
     rosette(X,Z,.43)
    else:
     for n in range(5):
      U,V=turn(X,Z,ang,R(-.73,.73),R(-.42,.58))
      tuft(U,V,R(.26,.62))
   for i in range(int(L*1.7)):
    d=R(.2,L-.2);o=side*R(1.51,3.1)
    X,Z=turn(x,z,ang,d,o)
    if min(dist((X,Z),B) for B in bases+towers)<3.2:continue
    q=chunk(X,Z)
    if ri(0,4)==2 and river_d(X,Z)>1.1:
     # fallen maple and cherry leaves
     c=pick(('ec8a76','f7ae5d','fda8c2','89945c','afba82'))
     for j in range(ri(2,6)):
      U,V=turn(X,Z,ang,R(-1.11,1.11),R(-.51,.68))
      b=R(0,tau);o2=R(.1,.29)
      diamond(q,U,V,-.018,b,o2,.43*o2,Rpaint(c))
    else:
     for j in range(3):
      U,V=turn(X,Z,ang,R(-.28,.28),R(-.18,.18))
      w=R(.05,.21)
      diamond(q,U,V,-.02,ang+R(-1.7,1.7),w,.29*w,Rpaint('98977e',.14))
 # Lotus-rimmed river and miniature eddies at the bridge.
 for sign in (-1,1):
  for t in range(-44,45,2):
   c,w=riverpos(t)
   t1=t+R(-.72,.72)
   X,Z=turn(0,0,pi*.25,t1,c+sign*w)
   if lane_d(X,Z)<4.3 or min(dist(B,(X,Z)) for B in bosses)<4.52:continue
   for j in range(ri(3,9)):
    u,v=turn(X,Z,pi*.25,R(-.8,.8),sign*R(-.28,.73))
    tuft(u,v,R(.28,.84),-.09,water=True)
   if ri(0,2)==1:
    X,Z=turn(X,Z,pi*.25,.12,-sign*R(.38,1.0))
    loti(X,Z,-.044,R(.31,.68))
 # Wild camps. Golem camps use squares; wolf packs are marked with a crescent.
 for x,z in camps:
  q=chunk(x,z);a=pi/4;iron='897359';wood='a48f6a'
  if (abs(x),abs(z)) in ((25,2),(21,31)):
   for j in range(4):
    b=a+j*pi*.5
    diamond(q,*radial(x,z,1.42,b),-.016,b,.89,.58,wood)
    diamond(q,*radial(x,z,1.42,b),-.013,b,.61,.31,'d7c891')
   band(q,x,z,-.014,1.16,.061,wood,4,pi*.5)
   diamond(q,x,z,-.011,0,1.42,1.42,wood)
   diamond(q,x,z,-.009,0,1.09,1.09,'c1b980')
  else:
   for j in range(4):
    b=a+j*pi*.5
    band(q,x,z,-.017,1.62,.066,wood,9,b+.09,pi*.5-.18)
    diamond(q,*radial(x,z,1.61,b),-.014,b,.36,.42,wood)
   band(q,x,z,-.015,1.25,.33,wood,26,a+.41,pi*1.23)
   diamond(q,*radial(x,z,.45,-a),-.014,0,1.02,1.02,wood)
 for x,z in bosses:
  q=chunk(x,z);contrast='43e7ee' if x<0 else 'ffd15c'
  for j in range(16):
   a=j*tau/16
   diamond(q,*radial(x,z,3.93,a),-.013,a,.51,.52,'2c5a59')
   diamond(q,*radial(x,z,3.93,a),-.010,a,.24,.26,contrast)
  band(q,x,z,-.023,1.46,.08,contrast)
  band(q,x,z,-.021,1.36,.27,'54777a')
  diamond(q,x,z,-.018,0,1.86,1.86,'5d7775')
  diamond(q,x,z,-.016,0,1.4,1.4,contrast)
def airborne():
 # Each drifting petal and tiny firefly is modelled at an individual resting point.
 # Its colour also acts as a stable seed in the real-time wind shader.
 for x,z,r,k in rocks:
  if k==0:continue
  for j in range(ri(10,16) if k in (3,1) else ri(3,6)):
   a=R(0,tau);u,v=radial(x,z,R(.64,3.2),a);s=R(.07,.16)
   q=chunk(u,v,'Petals')
   c=Rpaint('ff98b8' if k==3 else 'ffc051' if k==1 else 'b7cf64',.27)
   h=R(1.42,3.82)
   diamond(q,u,v,h,a,s,s*.54,c)
  for i in range(6):
   u,v=radial(x,z,R(.9,3.1),R(0,tau));s=R(.031,.057)
   q=chunk(u,v,'Firefly')
   h=R(.31,1.36)
   c=Rpaint('ffe481' if k in (-1,1,3) else '6affc3',.38)
   diamond(q,u,v,h,0,s,s,c)

# The second court: gold-wire cloud scrolls, koi inlay, bronze work and guardian
# shrines. All overlays sit below the combat decals at 8.3 cm.
def disc(q,x,z,h,r,c,n=24):
 q.face(ring(q,x,z,h,r,c,n))
def stroke(q,pts,h,w,c,c2=None,taper=False):
 prev=None
 for i,p in enumerate(pts):
  a,b=pts[max(i-1,0)],pts[min(i+1,len(pts)-1)]
  angle=atan2(b[1]-a[1],b[0]-a[0])+pi/2
  t=i/(len(pts)-1);d=.5*w*(.09+.91*sin(t*pi)**.59 if taper else 1)
  cur=q.ring([pt(*p,h,r,angle) for r in (-d,d)],mix(c,c2 or c,t))
  if prev:q.face([prev[0],cur[0],cur[1],prev[1]])
  prev=cur
def curl(q,x,z,h,r,a,d,c,c2,n=16):
 pts=[radial(x,z,r*(1-.944*i/n),a+d*i*2.74*pi/n) for i in range(n+1)]
 stroke(q,pts,h,.238*r,c,c2,True)
def petal_inlay(q,x,z,h,r,a,w,c,bright):
 shape=[(0.,0),(.31,-.48),(.61,-.43),(1.,0),(.61,.43),(.31,.48)]
 pts=[q.pt((*turn(x,z,a,d*r,s*w),h),mix(c,bright,d)) for d,s in shape]
 mid=q.pt((*turn(x,z,a,r*.48),h+.0009),bright)
 for i in range(6):q.face([pts[i],pts[(i+1)%6],mid])
def scrolls(x,z,r,h,a,c,c2,lapis):
 # 如意云 head, secondary volute and two swept strokes.
 q=chunk(x,z)
 X,Z=turn(x,z,a,-.24*r,.03*r)
 curl(q,X,Z,h,r*.28,a+.78,1,c,c2)
 curl(q,*turn(x,z,a,.07*r,-.114*r),h+.001,r*.175,a-.84,-1,c,c2,10)
 pts=[turn(x,z,a,r*u,r*v) for u,v in ((-.91,.02),(-.75,.018),(-.64,-.12),(-.48,-.09),(-.31,-.31),(-.16,-.32),(-.04,-.24))]
 stroke(q,pts,h+.002,r*.047,c2,c,True)
 pts=[turn(x,z,a,r*u,r*v) for u,v in ((-.54,.25),(-.23,.36),(-.036,.32),(.26,.08),(.57,.02),(.82,.09),(.97,-.01))]
 stroke(q,pts,h+.002,r*.058,c,c2,True)
 diamond(q,*turn(x,z,a,.46*r,.17*r),h+.001,a,r*.39,r*.078,lapis)
def woven_guard(x,z,y,s,a,c,b):
 q=chunk(x,z)
 p=[(-.58,0),(-.37,0),(-.18,-.2),(0.,-.02),(-.14,.13),(-.22,.05)]
 for sig in (-1,1):
  stroke(q,[turn(x,z,a,u*s*sig,w*s*sig) for u,w in p],y,s*.066,c,b)
 diamond(q,x,z,y+.002,a,.23*s,.098*s,c)
def gilded_path():
 # Side panels and full-width wayfinding emblems, kept clear of each turret.
 for s,t in lanes:
  x,z=s;L=dist(s,t)
  if L<32:continue
  a=atan2(t[1]-z,t[0]-x)
  lo=8.38 if s in bases else 3.88
  end=L-(8.38 if t in bases else 3.88)
  tiles=round((end-lo)/3.92)
  for k in range(tiles):
   step=(end-lo)/tiles;j=lo+step*(k+.5)
   U,V=turn(x,z,a,j)
   if river_d(U,V)<2.4:continue
   for side in (-1,1):
    X,Z=turn(x,z,a,j,2.82*side)
    q=chunk(X,Z)
    tone=team(X,Z)[2]
    line(q,X,Z,-.014,a,step-.075,.44,'6b857e')
    line(q,X,Z,-.012,a,step-.098,.36,'a59e79')
    line(q,X,Z,-.010,a,step-.124,.29,'57747a')
    for off in (-1,1):
     line(q,*turn(X,Z,a,.91*off),-.008,a,1.04,.042,'d8c58d')
     diamond(q,*turn(X,Z,a,1.56*off),-.006,a,.35,.17,'eed392')
    woven_guard(X,Z,-.007,1.11,a,'ffe3a4','d0b076')
    # Thin, worn line nearest to the players.
    U,V=turn(x,z,a,j,2.235*side)
    line(q,U,V,-.018,a,step*.88,.05,'97a293')
    diamond(q,*turn(U,V,a,step*.47),-.017,a,.31,.116,'647f79')
    if k%2==0:scrolls(*turn(x,z,a,j,1.73*side),.84,-.015,a+(0 if side==1 else pi),'818d80','6e817c','8c7e60')
   if k%3==1:
    X,Z=turn(x,z,a,j)
    if min(dist((X,Z),p) for p in towers)<3.7:continue
    q=chunk(X,Z);lit,deep,col=team(X,Z)
    disc(q,X,Z,-.013,.93,'627d7c',16)
    disc(q,X,Z,-.010,.864,'c1b18e',16)
    disc(q,X,Z,-.008,.806,'768e87',16)
    for i in range(6):
     inset=a+i*tau/6
     petal_inlay(q,X,Z,-.005,.76,inset,.34,'818879','e5d7ab')
    disc(q,X,Z,-.002,.266,col,10)
    diamond(q,X,Z,.001,a,.43,.29,'f2dc9e')
    for d in (-1,1):
     diamond(q,*turn(X,Z,a,1.15*d),-.008,a,.73,.21,'647f78')
 # Eight scrolls around each base. Sectors use broad warm fills for readability.
 for x,z in bases:
  q=chunk(x,z);lit,dark,mid=team(x,z)
  for j in range(8):
   a=pi*.125+j*pi*.25
   X,Z=radial(x,z,5.96,a)
   scrolls(X,Z,1.29,.021,a+pi*.5,'7c674b','ac7e4b',mid)
   band(q,x,z,.023,6.79,.05,'88795e',9,a-.22,.44)
   band(q,x,z,.024,6.96,.068,mid,9,a-.197,.394)
   for i in (-1,1):
    p=radial(x,z,6.76,a+i*.166)
    disc(q,*p,.027,.13,amber,8);disc(q,*p,.029,.08,dark,8)
  for i in range(16):
   d=i*tau/16
   woven_guard(*radial(x,z,3.78,d+.098),.038,.84,d+pi/2,dark,mid)
  for i in range(48):
   a=tau*i/48
   line(q,*radial(x,z,3.29,a),.043,a,.22 if i%2 else .1,.044,'654d32')
   if i%3==1:diamond(q,*radial(x,z,4.91,a),.045,a,.34,.24,lit)
def koi(x,z,h,s,a,q,palette):
 # Sculpted side fins, articulated spine, whiskers, eyes and forked caudal fin.
 dark,body,pale=palette
 def point(t,w,y=0):
  v=.18*sin(t*pi*1.3+.4)
  return (*turn(x,z,a,t*s,(w+v)*s),h+s*y*.145)
 P=[(-.61,.061),(-.32,.15),(-.15,.219),(.21,.244),(.42,.181),(.54,.073),(.56,.004)]
 last=None
 for i,(t,w) in enumerate(P):
  c=pale if i==2 else body
  cur=[q.pt(point(t,w*side,.032 if side==0 else 0),col) for side,col in [(-1,dark),(0,c),(1,dark)]]
  if last:q.stitch(last,cur,False,False)
  last=cur
 for sign in (-1,1):
  q.colored([point(-.57,.054*sign),point(-.81,.23*sign),point(-1.06,.29*sign),point(-.97,.096*sign),point(-.71,.0)], [dark,body,pale,pale,dark])
  q.colored([point(.16,.19*sign),point(-.04,.39*sign),point(-.28,.48*sign),point(-.108,.16*sign)], [dark,body,pale,dark])
  q.colored([point(.4,.112*sign,.028),point(.334,.16*sign,.028),point(.307,.111*sign,.028),point(.386,.092*sign,.028)], ['23252f']*4)
  q.colored([point(.503,.054*sign,.014),point(.489,.078*sign,.014),point(.579,.32*sign,.014)], [dark,body,pale])
 for j in range(3):
  t= -.41+j*.23
  q.poly([point(t-.063,0,.041),point(t,.077,.04),point(t+.065,0,.041),point(t,-.075,.04)],pale)
def river_court():
 for k in (-34.5,0,34.5):
  q=chunk(k,k)
  # Paired gold and turquoise fish cast into the bridge roundel.
  disc(q,k,k,.065,1.495,'735743',40)
  disc(q,k,k,.067,1.438,'f8c971',40)
  disc(q,k,k,.069,1.358,'224959',40)
  disc(q,k,k,.071,1.156,'175369',40)
  for i in range(2):
   t=pi/4+i*pi
   p=radial(k,k,.589,t)
   koi(*p,.072,.966,t+pi/2,q,('c0763f','ffca56',snow) if not i else ('25809a','64efe9','eaffdd'))
   for j in range(8):
    a=t+j*.33-.68
    diamond(q,*radial(k,k,1.264,a),.074,a,.094,.21,'e0c186')
  for s in (-1,1):
   X,Z=turn(k,k,-pi*.25,s*3.88)
   scrolls(X,Z,1.21,.032,-pi*.75 if s>0 else pi*.25,'3a686c','7d7048','d2ac67')
   for sign in (-1,1):
    X,Z=turn(k,k,-pi*.25,s*3.94,sign*2.69)
    petal_inlay(q,X,Z,.032,1.29,-pi*.25+(pi if s<0 else 0),.28,'7f978c','5b847b')
    for j in range(3):
     X,Z=turn(k,k,-pi*.25,s*(1+j*1.8),sign*3.14)
     woven_guard(X,Z,.037,1.26,-pi*.25,'306b76','a8844b')
  for j in range(12):
   a=j*tau/12
   line(q,*radial(k,k,2.47,a),.076,a+.5*pi,.17,.045,snow)
 # Pools under the arches. Separate materials carry river movement in opposite directions.
 for side in (-1,1):
  for t in (9.1,12.2,27.5,32.1,39.1,42.2):
   for i in range(3):
    X,Z=turn(0,0,pi*.25,t*side+R(-.81,.81),R(-1.03,1.03)+i*.34)
    q=chunk(X,Z,'KoiRed' if t<13 or t>33 else 'KoiWhite')
    koi(X,Z,-.044,R(.51,.79),pi*.25+(0 if t<13 or t>33 else pi),q,
        pick([('c04525','ff8744','fff6df'),('db8a14','ffca50','ffedb5'),('688e91','fde6d4','ff9538')]))
def bamboo(x,z,s):
 q=chunk(x,z,'Tree')
 for k in range(4):
  a=k*2.4;X,Z=radial(x,z,.36*s,a)
  h=s*R(2.23,3.75);t=R(.17,.43)*s
  def p(f):return (*radial(X,Z,t*f,a),-.06+h*f)
  tube(q,p(0),p(1),s*.071,'17464b',s*.041,'87c873',5,True)
  for i in range(2,6):
   f=i/6
   tube(q,p(f),p(f+.019),s*.074,'3d7564',s*.071,'a5c776',5)
   if i>=3:
    b=a+i*1.84;u,v,H=p(f)
    T=pt(u,v,H+s*.16,s*.45,b)
    tube(q,p(f),T,.025,'307565',.014,'90b846',4)
    for l in range(5):
     alpha=b+(l-2)*.61
     if l==2:alpha+=.18
     X1,Z1,Y1=T
     d=s*R(.32,.88)
     q.colored([T,(*turn(X1,Z1,alpha,d*.43,-.097*s),Y1+s*.11),pt(X1,Z1,Y1+s*R(-.23,.06),d,alpha),(*turn(X1,Z1,alpha,d*.51,.053*s),Y1+s*.058)],['16564a','60a551','d9ea76','80ce4a'])
def fern(x,z,s,c):
 q=chunk(x,z,'Grass')
 for i in range(5):
  a=i*2.4+R(-.32,.32);L=R(.56,.94)*s
  for j in range(5):
   d=j*.174
   U,V=radial(x,z,d*L,a);Y=.016+L*(sin(d*2.6)*.36+.27*d)
   for sign in (-1,1):
    q.colored([(U,V,Y),(*turn(U,V,a,L*.26,0),Y+.076),
               (*turn(U,V,a,L*.317,L*(.2-d*.13)*sign),Y+.147-d*.1)],
              ['196354',mix(c,'156344',.27),c])
def garden_shade():
 for x,z,r,k in rocks:
  if k==2:
   X,Z=radial(x,z,.92*r,-pi*.66)
   bamboo(X,Z,.89)
  if k in (1,2,3,4):
   for i in range(2):
    a=R(0,tau);X,Z=radial(x,z,r*.96,a)
    fern(X,Z,R(.61,1.02),pick(('ace254','64cc7f','c6d755','b4d8b6')))
   # Locally distinctive Japanese iris and wildfowl lilies.
   c='eba9ff' if x<0 and z<0 else 'ff804b' if x>0 and z>0 else 'fff5a1'
   for i in range(3):
    a=R(0,tau);X,Z=radial(x,z,r*1.05,a)
    q=chunk(X,Z,'Bloom')
    for j in range(3):
     u,v=radial(X,Z,j*.168,a+j*2.4)
     head(q,u,v,R(.19,.37),R(.14,.24),c,n=5)
    tuft(X,Z,.45)
 # Narrow ornamental arch flags punctuate the long outer avenues.
 for j in range(4):
  for d in (-16,16):
   x,z=reflect(-44.17,d,j);a=(pi*.5 if j in (0,2) else 0)+(pi if j>=2 else 0)
   banner(x,z,a,1.29)
   for i in range(2):
    X,Z=radial(x,z,.62,a+i*pi)
    fern(X,Z,.88,'add954')
def halo(x,z,h,r,c,flat=False):
 # Smooth luminous screens use per-vertex falloff. The effect follows the world,
 # preserving the lit silhouette as the player moves.
 q=chunk(x,z,'Glow')
 p=q.pt((x,z,h),c);old=None
 for rad,f in ((.19,.53),(.49,.11),(1,0)):
  ringv=[]
  for j in range(9):
   a=j*tau/9
   ringv.append(q.pt((x+r*rad*cos(a),z+r*rad*sin(a)*(.99 if flat else .79),h-r*rad*sin(a)*(0 if flat else .61)),mul(c,sqrt(f))))
  if old:q.stitch(old,ringv,True)
  else:
   for i in range(9):q.face((p,ringv[i],ringv[(i+1)%9]),True)
  old=ringv
def shrine_spire(x,z,h,s,c,sky):
 q=chunk(x,z);e=chunk(x,z,sky)
 dark='235565' if sky=='Dragon' else '653243'
 lathe(q,x,z,[(.72*s,h,ink),(.62*s,h+.25*s,dark),(.59*s,h+.32*s,gold),(.49*s,h+.43*s,ink),(.58*s,h+.81*s,dark),(.64*s,h+.86*s,amber),(.38*s,h+1.11*s,dark)],8)
 lathe(e,x,z,[(.06*s,h+1.19*s,c),(.32*s,h+1.52*s,c),(.29*s,h+1.81*s,snow),(.024*s,h+2.43*s,c)],6)
 for j in range(4):
  a=j*pi*.5
  v1=pt(x,z,h+.89*s,.36*s,a);v2=pt(x,z,h+1.49*s,.63*s,a)
  tube(q,v1,v2,s*.12,dark,s*.069,amber,5)
  tube(q,v2,pt(x,z,h+1.87*s,.59*s,a),s*.081,amber,s*.006,gold,5)
 halo(x,z,h+1.63*s,1.43*s,c)
 halo(x,z,h+.073,1.85*s,c,True)
def altar(x,z):
 dragon=x<0;key='Dragon' if dragon else 'Titan'
 q=chunk(x,z);e=chunk(x,z,key)
 c,shade,dark=('53fff9','288696','163955') if dragon else ('ff7524','a65227','4d2d41')
 # Full circular seals with eight linked lotus pennants or twelve fiery blades.
 disc(q,x,z,-.004,4.29,dark,64)
 disc(q,x,z,.001,4.19,shade,64)
 disc(q,x,z,.004,3.78,dark,64)
 disc(q,x,z,.007,3.58,mix(dark,shade),64)
 band(q,x,z,.011,4.23,.075,gold,64)
 band(e,x,z,.012,3.74,.079,c,64)
 count=8 if dragon else 12
 for i in range(count):
  a=i*tau/count
  U,V=radial(x,z,3.94,a)
  diamond(q,U,V,.013,a,.5,1.34,gold)
  diamond(q,U,V,.015,a,.39,1.13,dark)
  diamond(e,U,V,.017,a,.24,.78,c)
  petal_inlay(q,x,z,.009,3.51,a,1.23 if dragon else .78,shade,'e8c085')
  petal_inlay(q,x,z,.011,3.22,a,.87 if dragon else .43,dark,shade)
  b=a+pi/count
  if dragon:curl(q,*radial(x,z,2.62,b),.015,.49,b,-1,'eac182','97f0df')
  else:
   for k in range(3):
    diamond(q,*radial(x,z,2.53+k*.32,b+k*.038),.015,b,.27,.17,'ed9960')
  diamond(e,*radial(x,z,3.25,b),.019,b,.53,.18,c)
 disc(q,x,z,.022,2.07,dark,32)
 band(q,x,z,.024,2.11,.061,gold,32)
 band(e,x,z,.026,1.85,.046,c,32)
 if dragon:
  for j in (-1,1):koi(x,z+j*.69,.028,1.1,0 if j<0 else pi,q,('17699b','6afce5','ecffee'))
 else:
  for i in range(2):
   a=pi*.25+i*pi*.5
   line(q,x,z,.024+i*.002,a,2.37,.19,bronze_gold)
   X,Z=radial(x,z,1.02,a)
   line(q,X,Z,.029,a,.66,1.02,gold)
   line(q,X,Z,.031,a,.39,.91,shade)
  diamond(e,x,z,.033,0,.82,.72,c)
 # Guardian architecture follows the outer rim of each clearing.
 for i in (-1,1):
  X,Z=radial(x,z,4.97,-pi*.75+i*.79)
  shrine_spire(X,Z,-.09,1.28,c,key)
  X,Z=radial(x,z,4.56,pi*.25+i*.76)
  shrine_spire(X,Z,-.09,.75,c,key)
 # The dragon rises from a moon gate. The titan is forged between two anvils.
 if dragon:
  X,Z=radial(x,z,5.1,-pi*.75)
  a=-pi*.25
  def gate(t,r):return (*turn(X,Z,a,cos(t)*r),sin(t)*r+.32)
  for j in range(20):
   start=pi*j/20;end=pi*(j+1)/20
   for r,w,k,col in [(2.79,.216,q,'164566'),(3.02,.07,q,gold),(2.55,.041,e,c)]:
    tube(k,gate(start,r),gate(end,r),w,col,w,mul(col,1.32),6,True,False)
   if j%4==0:
    u,v,y=gate(start,3.05)
    lathe(q,u,v,[(.185,y-.19,gold),(.22,y+.036,amber),(.11,y+.216,gold)],6)
  for sig in (-1,1):
   U,V=turn(X,Z,a,sig*2.77)
   lathe(q,U,V,[(.66,-.121,dark),(.58,.36,gold),(.44,.66,shade),(.41,.82,'9fa497')],6)
   hanging(*turn(X,Z,a,sig*1.47),1.42,1.01)
  U,V=turn(X,Z,a,0)
  lathe(e,U,V,[(.018,1.84,c),(.35,2.22,c),(.37,2.36,snow),(.06,2.79,c)],6)
  halo(U,V,2.27,1.62,c)
  for i in range(12):
   t=tau*i/12
   X,Z=radial(x,z,4.48,t)
   loti(X,Z,-.041,R(.36,.61))
 else:
  for i in range(11):
   t=-pi*.75+R(-.67,.67)
   X,Z=radial(x,z,R(4.59,5.83),t)
   s=R(.71,1.87)
   lathe(q,X,Z,[(.57,-.18,dark),(.53,s*.34,'6d3441'),(.42,s*.72,'a64325'),(.26,s*.84,'dd6135')],5)
   lathe(e,X,Z,[(.22,s*.81,c),(.31,s*1.08,'ffe788'),(.014,s*R(1.28,1.9),c)],5)
   halo(X,Z,s*1.07,.91,c)
 # Floating cinders rise from the floor when the guardian is alive.
 for i in range(53):
  a=R(0,tau)
  u,v=radial(x,z,R(1.8,4.48),a)
  q2=chunk(u,v,'Cinders')
  diamond(q2,u,v,R(.64,2.8),a,.121,.074,Rpaint(c,.38))
bronze_gold='bb8453'
def trailstone(x,z,a,w,c):
 # Irregular pavers lead away from encampments, with a broken-up central seam.
 q=chunk(x,z)
 d=w*R(.61,.88)
 tile(q,x,z,-.079,w,d,c,a,.088,.057)
 if w>.74:
  line(q,*turn(x,z,a,.2*w,.09*d),-.076,a+.37,w*.41,.027,mul(c,.77))
  diamond(q,*turn(x,z,a,-.21*w,.02*d),-.073,a-.48,w*.31,w*.11,mul(c,.93))
def forest_circle(x,z):
 # Small camps carry a reduced crest denoting the pack or the stone guardians.
 wolf=(abs(x),abs(z)) in ((4,25),(31,21))
 q=chunk(x,z)
 shade,tone,glint,pale=('503451','986375','fba88e','ffe69a') if wolf else ('235450','529977','4dffc8','d7e59b')
 disc(q,x,z,-.006,2.88,shade,32)
 disc(q,x,z,-.004,2.79,tone,32)
 disc(q,x,z,-.002,2.49,shade,32)
 disc(q,x,z,.001,2.35,mix('9ba07a',tone),32)
 for k in range(8):
  a=k*pi*.25;b=a+pi*.125
  band(q,x,z,.004,2.46,.052,gold,5,a+.069,pi*.25-.138)
  band(q,x,z,.006,2.64,.054,pale,5,a+.13,pi*.25-.26)
  diamond(q,*radial(x,z,2.58,a),.009,a,.74,.58,shade)
  diamond(q,*radial(x,z,2.58,a),.01,a,.62,.45,gold)
  diamond(q,*radial(x,z,2.58,a),.013,a,.46,.29,'397070' if not wolf else '72465f')
  diamond(q,*radial(x,z,2.58,a),.016,a,.31,.18,glint)
  petal_inlay(q,x,z,.005,2.12,b,.76,tone,pale)
  if k%2==1:
   p=radial(x,z,2.97,b)
   for i in (-1,1):
    X,Z=turn(*p,b,0,.21*i)
    tile(q,X,Z,-.008,.41,.37,'838e7b',b,.034,.067)
 disc(q,x,z,.011,1.52,shade,24)
 band(q,x,z,.013,1.39,.064,gold,24)
 disc(q,x,z,.014,1.26,mix(tone,shade),24)
 if wolf:
  for v in (-1,1):
   def point(a,b):return(x+a*v,z+b,.017)
   q.colored([point(.13,-.58),point(.84,-.86),point(.63,-.17),point(.87,.02),point(.22,.61),point(0,.82),point(.0,-.58)],[gold,pale,gold,gold,glint,pale,snow])
   diamond(q,x+.32*v,z+.06,.02,-.48*v,.43,.16,shade)
   diamond(q,x+.26*v,z+.05,.022,-.48*v,.14,.096,'fffab4')
  diamond(q,x,z+.64,.022,0,.34,.26,shade)
 else:
  for v in (-1,1):
   line(q,x+.53*v,z-.12,.019,-pi*.25*v,.94,.76,pale)
   diamond(q,x+.54*v,z-.12,.021,pi/4,.6,.63,tone)
  diamond(q,x,z,.023,pi/2,2.26,1.19,gold)
  diamond(q,x,z,.025,pi/2,1.75,.85,shade)
  diamond(q,x,z,.027,pi/2,1.19,.41,glint)
 # Two low beacons point toward the nearest traversable approaches.
 for side in (-1,1):
  a=pi*.75 if side<0 else pi*1.75
  U,V=radial(x,z,3,a)
  lathe(q,U,V,[(.33,-.121,ink),(.37,.18,shade),(.31,.25,gold),(.27,.42,shade),(.26,.49,gold)],5)
  lathe(q,U,V,[(.19,.5,tone),(.18,.84,glint),(.02,1.29,snow)],5)
  halo(U,V,.81,.85,glint)
  halo(U,V,.036,1.33,glint,True)
 for i in range(4):
  a=i*pi/2
  for k in range(3):
   for j in (-1,1):
    u,v=turn(x,z,a,3.41+.83*k,j*.49)
    if lane_d(u,v)<3.7 or river_d(u,v)<.14:continue
    if any(hypot(X-u,Z-v)<r+.35 for X,Z,r in obs):continue
    trailstone(u,v,a+R(-.19,.19),R(.76,1.01),Rpaint('8b9e79'))
  u,v=radial(x,z,3.4,a+.44)
  if river_d(u,v)>0:
   fern(u,v,R(.44,.77),'ccbd65' if wolf else '79cd87')
   flowerbed(u,v,.54,'fb9888' if wolf else '88dafa',6)
def pagoda_swags():
 # A ribbon of votive lanterns is laced along the defensive wall, low above play.
 for j in range(4):
  for a,b in [(-35,-28),(-11,-4),(4,11),(28,35)]:
   p1=reflect(-44.84,a,j);p2=reflect(-44.84,b,j)
   if min([dist(p,B) for p in (p1,p2) for B in bases])<8.89:continue
   q=chunk(*p1)
   for p in (p1,p2):
    lathe(q,*p,[(.39,-.14,ink),(.39,.31,'808477'),(.31,.49,gold),(.12,.53,'74352c'),(.082,2.43,'d25b35'),(.28,2.51,amber),(.22,2.67,jade),(.068,3.02,gold)],6)
   prev=None
   for i in range(9):
    t=i*.125;u,v=reflect(-44.84,a+(b-a)*t,j)
    y=2.41-.35*sin(t*pi)
    if prev:tube(q,prev,(u,v,y),.036,'66482d',.022,'ed8554',4,False,False)
    prev=(u,v,y)
    if i%2:
     hanging(u,v,y-.52,.74)
     halo(u,v,y-.33,.89,'ff8f29')
     if i%4==3:halo(u,v,-.04,1.42,'ff9b43',True)
def refinement():
 gilded_path()
 river_court()
 garden_shade()
 for x,z in bosses:altar(x,z)
 for x,z in camps:forest_circle(x,z)
 pagoda_swags()
 for X,Z,r,k in rocks:
  if k==-1:halo(X,Z,r*.4+1.59,1.44,'ffb43b')
 for x,z in bases:
  for a in (pi*-.125,pi*-.375):
   b=a+(pi if x>0 else 0)
   u,v=radial(x,z,10.93,b)
   halo(u,v,2.71,1.46,team(x,z)[0])
   halo(u,v,.077,2.52,team(x,z)[0],True)
 for x in (-34.5,0,34.5):
  for s in (-1,1):
   for t in (-1,1):
    X,Z=turn(x,x,-pi/4,(5.62 if not x else 5.34)*s,(3.94 if not x else 3.69)*t)
    halo(X,Z,1.29,1.16,'ffb84d')
    halo(X,Z,.057,1.94,'ffb14e',True)

def setup_light():
 # Editor-only rig. GLB deliberately excludes camera and lights.
 world=D.worlds.new('晨曦 | Dawn');scene.world=world
 world.use_nodes=True
 n=world.node_tree.nodes.get('Background')
 n.inputs[0].default_value=(.50,.72,.97,1)
 n.inputs[1].default_value=.83
 light=D.lights.new('Sunrise','SUN');light.energy=2.07;light.angle=radians(12);light.color=(1,.86,.68)
 sun=D.objects.new('Sunrise',light);collection('Editor').objects.link(sun)
 sun.rotation_euler=Vector((.46,.41,-.76)).to_track_quat('-Z','Y').to_euler()
 cam=D.cameras.new('Aerial');cam.type='ORTHO';cam.ortho_scale=37;cam.clip_end=400
 obj=D.objects.new('Aerial',cam);collection('Editor').objects.link(obj)
 obj.location=(-28,-57,49);obj.rotation_euler=(Vector((-28,-22,0))-obj.location).to_track_quat('-Z','Y').to_euler()
 scene.camera=obj
 scene.render.engine='CYCLES';scene.cycles.samples=8;scene.cycles.max_bounces=1
 scene.render.resolution_x=1600;scene.render.resolution_y=1000;scene.render.resolution_percentage=100
 scene.view_settings.view_transform='Standard'
 for area in bpy.context.screen.areas:
  if area.type=='VIEW_3D':
   v=area.spaces.active
   v.clip_end=1000;v.region_3d.view_distance=86
   v.region_3d.view_rotation=obj.rotation_euler.to_quaternion()
   v.shading.light='STUDIO';v.shading.color_type='VERTEX';v.shading.type='MATERIAL'
   v.shading.show_cavity=True;v.shading.cavity_type='WORLD';v.overlay.show_overlays=False
def run():
 log('Causeways and bases')
 for a,b in lanes:road(a,b)
 for x,z in bases:courtyard(x,z)
 for x,z in towers:platform(x,z,2.37,-.001,team(x,z)[2])
 for x,z in camps+bosses:camp_floor(x,z,(x,z) in bosses)
 for x,z in [(-40,-29),(-29,-40),(40,29),(29,40)]:
  platform(x,z,3.89,.008,'498983')
  compass(x,z,2.84,.022,gold,'548384')
 log('River')
 channel()
 for x in (-34.5,0,34.5):bridge(x,x,x==0)
 log('Gardens')
 for row in rocks:grove(*row)
 log('Architecture')
 walls()
 scatter()
 detail_pass()
 airborne()
 refinement()
 sunlight,occlusion=bake()
 log('Materials')
 total=0
 for q in chunks.values():
  obj=q.finish();total+=sum(len(f)-2 for f in q.faces)
 log('Geometry',len(chunks),'chunks',total,'triangles')
 ground(sunlight,occlusion)
 setup_light()
 log('Saving Blender project')
 bpy.context.preferences.filepaths.save_version=0
 bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'arena.blend'),compress=True)
 log('Exporting GLB')
 p=PROJECT/'public'/'models'/'arena.glb'
 tmp=HERE/'.riverside.tmp.glb'
 bpy.ops.export_scene.gltf(filepath=str(tmp),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False,export_vertex_color='ACTIVE',export_image_format='JPEG',export_jpeg_quality=93)
 packed_glb(tmp)
 tmp.replace(p)
 log('Exported %.1f MB' % (p.stat().st_size/1e6))
if __name__=='__main__':run()
