"""霜月天桥 · Celestial north.
A second, single-lane map built natively in Blender, for an eighteen-metre-wide
bridge running south-west to north-east. All game positions in metres.
From the project directory, rebuild all assets for this map with
blender -b --factory-startup --python blender/skybridge.py
"""
import os,sys,math,time,random,json
from pathlib import Path
from math import pi,sin,cos,atan2,hypot,exp,radians,sqrt,tau
HERE=Path(__file__).resolve().parent
PROJECT=HERE.parent
T0=time.time()
rng=random.Random(3974)
R=rng.uniform
pick=rng.choice
ri=rng.randint
def log(*a):print("LUNA + %.1f"%(time.time()-T0),*a,flush=True)
def clamp(x):return min(1,max(x,0))
def rot(x,z,a):return (x*cos(a)-z*sin(a),x*sin(a)+z*cos(a))
def radial(x,z,r,a):return x+cos(a)*r,z+sin(a)*r
def reflect(x,z,i):return ((x,z),(z,x),(-x,-z),(-z,-x))[i]
def dist(a,b):return hypot(a[0]-b[0],a[1]-b[1])
import bpy
import numpy as np
from functools import lru_cache
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
D=bpy.data
scene=bpy.context.scene
scene.name='霜月天桥 | Northern Crown'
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
 m=D.collections.new('霜月天桥 · '+key);scene.collection.children.link(m);return m
@lru_cache(None)
def material(key):
 m=D.materials.new('Frost_'+key);m.use_nodes=True
 n=m.node_tree.nodes;links=m.node_tree.links
 base=n.get('Principled BSDF')
 paint=n.new('ShaderNodeVertexColor');paint.layer_name='Paint';paint.location=(-380,240)
 links.new(paint.outputs[0],base.inputs['Base Color'])
 if key=='Stone':
  tex=n.new('ShaderNodeTexImage');tex.image=stone_texture();tex.location=(-770,270)
  paint.location=(-700,-100)
  comb=n.new('ShaderNodeMixRGB');comb.blend_type='MULTIPLY';comb.inputs[0].default_value=1;comb.location=(-300,260)
  links.new(tex.outputs[0],comb.inputs[1]);links.new(paint.outputs[0],comb.inputs[2]);links.new(comb.outputs[0],base.inputs['Base Color'])
 base.inputs['Roughness'].default_value={'Ice':.31,'Gilding':.45,'Roof':.6}.get(key,.89)
 base.inputs['Metallic'].default_value={'Gilding':.28,'Ice':.05}.get(key,0)
 base.inputs['Specular IOR Level'].default_value=.24

 if key=='Corona':
  m.surface_render_method='BLENDED'
  base.inputs['Alpha'].default_value=.17
  links.new(paint.outputs[0],base.inputs['Emission Color'])
  base.inputs['Emission Strength'].default_value=.63
 if key in radiant:
  tone,power=radiant[key]
  base.inputs['Emission Color'].default_value=lin(tone)
  base.inputs['Emission Strength'].default_value=power
 return m
chunks={}
radiant={'Lattice':('0299c2',.58),'Runes':('42f5ff',.81),'Restore':('4cf2b8',1.06),'Ruby':('ff437a',.98),'Ivory':('ffe3ae',.74),'Violet':('7590eb',.45)}
def chunk(x,z,k='Stone'):
 size={'Stone':12,'Ice':16,'Snow':46,'Runes':25,'Ivory':32,'Violet':32}.get(k,180.)
 i=math.floor((x-z)*.707/size+.5)
 j=math.floor((x+z)*.707/11+.5) if k in ('Stone','Ice') else 0
 name='%s [%+d,%+d]'%(k,i,j)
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
MAP_SIZE=2048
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
  if q.key in radiant or q.key in ('Snow','Dust','Corona'):continue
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
  if q.key in radiant or q.key in ('Snow','Dust','Corona'):continue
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
 # Polar blue shadow along the parapets, reflected magic from the lanterns.
 co=np.linspace(-81.,81.,n,dtype='f')
 X,Y=co[None,:],co[:,None]
 U=(X+Y)*.707;V=(X-Y)*.707
 edge=np.exp(-((abs(V)-8.95)/3.7)**2)
 dusk=.47+.53*value(16)
 frost=(((coarse-.38)**2)*7).clip(0,1)
 glow=(np.cos(U*pi*.25)**12)*np.exp(-((abs(V)-9.96)/1.62)**2)
 spec=(np.sin(U*.5+V*.27)*.5+.5)**6 *.05
 lit=shade*(1-.12*edge+.026*frost+spec)
 pixels[:,:,0]=lit*(.91-.12*dusk)-.023*edge
 pixels[:,:,1]=lit*(.99-.068*dusk)+.12*glow-.013*edge
 pixels[:,:,2]=lit+.076*edge+.26*glow
 pixels[:,:,:3]=pixels[:,:,:3].clip(.19,1)
 img=D.images.new('Frost_Marble',n,n,alpha=False)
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

def setup_light():
 # Editor-only rig. GLB deliberately excludes camera and lights.
 world=D.worlds.new('天狼星 | Sirius');scene.world=world
 world.use_nodes=True
 n=world.node_tree.nodes.get('Background')
 n.inputs[0].default_value=(.36,.62,1,1)
 n.inputs[1].default_value=.83
 light=D.lights.new('Moonlight','SUN');light.energy=2.07;light.angle=radians(12);light.color=(.79,.87,1)
 sun=D.objects.new('Moonlight',light);collection('Editor').objects.link(sun)
 sun.rotation_euler=Vector((.46,.41,-.76)).to_track_quat('-Z','Y').to_euler()
 cam=D.cameras.new('Aerial');cam.type='ORTHO';cam.ortho_scale=37;cam.clip_end=400
 obj=D.objects.new('Aerial',cam);collection('Editor').objects.link(obj)
 obj.location=(0,-35,49);obj.rotation_euler=(Vector((0,0,0))-obj.location).to_track_quat('-Z','Y').to_euler()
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

# Palette and canonical coordinates, u points toward the red citadel.
A=-pi/4;F=sqrt(.5);END=40*sqrt(2)
def P(u,v):return ((u+v)*F,(v-u)*F)
navy='101d3b';deep='182950';lapis='224577';blue='4685ce';silver='acc6e3'
ice='d1f0ff';snow='f0fcff';gold='edc377';sun='ffe9a7';bronze='976748';cyan='49eaff';aqua='7befff';teal='218991'
def side(u):return ('Ruby','ff659b','81254d','c03a55') if u>0 else ('Runes','68ebfc','214f8b','1b92c8')
def thick(q,x,z,h,r,c,n=48):q.face(ring(q,x,z,h,r,c,n))
def marker(x,z,h,size,a,c,q,w=.035):
 # A four-spoked north star with elongated points.
 p=[pt(x,z,h,size*(.63 if i%4==2 else 1) if i%2==0 else size*.18,a+i*tau/8) for i in range(8)]
 for i in range(8):q.poly([(x,z,h),p[i],p[(i+1)%8]],c)
def snowflake(x,z,h,r,c,q,n=6):
 for i in range(n):
  a=i*tau/n+pi/12
  diamond(q,*radial(x,z,r*.47,a),h,a,r*1.01,r*.079,c)
  for k in (-1,1):
   for j in range(2):
    u,v=radial(x,z,r*(.31+j*.23),a)
    B=a+.87*k
    d=r*(.33-j*.11)
    diamond(q,*radial(u,v,.5*d,B),h+.001,B,d*1.1,d*.19,c)
  diamond(q,*radial(x,z,r,a),h+.002,a,r*.17,r*.12,c)
def sigil(q,x,z,y,a,s,c,index):
 # Each rune takes a slightly different arrangement of notches and dots.
 n=index%5
 diamond(q,x,z,y,a,.92*s,.132*s,c)
 for j in (-1,1):
  b=a+pi*.5+(-1 if n==0 else 1)*.70*j
  u,v=turn(x,z,a,j*.19*s,-s*.14)
  line(q,u,v,y+.0006,b,s*.39,s*.063,c)
  if n%2==0:diamond(q,*turn(x,z,a,-.33*j*s,.14*s),y+.002,a,.24*s,.112*s,c)
  if n==3:line(q,*turn(x,z,a,j*.17*s,.16*s),y+.001,-b,.39*s,.076*s,c)
def calendar(x,z,r,y,c,spokes=24):
 q=chunk(x,z)
 for i in range(spokes):
  a=i*tau/spokes
  b=a+pi/spokes
  sigil(q,*radial(x,z,r,a),y,a,.079*r if r>4 else .175*r,c,i)
  diamond(q,*radial(x,z,r,b),y,b,.048*r,.021*r,c)
def paving():
 # Straight, wide, flat runway. Chunked substructure keeps draw distances low.
 for u in [-48,-32,-16,0,16,32,48]:
  X,Z=P(u,0);q=chunk(X,Z)
  box(q,X,Z,-1.1,16.03,21.2,.982,navy,A,.066)
  for j in (-1,1):
   x,z=P(u,10.2*j)
   box(q,x,z,-1.04,16.06,1.1,.32,gold,A,.054)
   box(q,x,z,-1.49,16.07,.85,.39,lapis,A,.059)
 for index in range(-5,6):
  v=1.67*index
  seams=[-55]+[u+(.98 if index%2 else 0)+R(-.19,.19) for u in range(-53,54,2)]+[55]
  for a,b in zip(seams,seams[1:]):
   u=.5*(a+b)
   x,z=P(u,v);q=chunk(x,z)
   value=clamp((abs(v)/8.)**1.5)
   base=mix('aecbe1','7098bd',value)
   base=mix(base,pick(('9ebcdd','b3d5e4','dacfee','80adcf')),.25)
   base=mul(base,R(.933,1.066))
   y=R(-.063,-.049)
   tile(q,x,z,y,b-a-.048,1.63,base,A,.155,.067)
   if index in (-4,4):
    line(q,x,z,-.047,A,b-a-.26,.065,'5c7cad')
    diamond(q,x,z,-.042,A,.55,.29,'3a6997')
    diamond(q,x,z,-.039,A,.34,.166,'aacacc')
   if index==0:
    diamond(q,x,z,-.045,A,.89,.59,mul(base,.85))
    diamond(q,x,z,-.042,A,.74,.46,mul(base,1.03))
    diamond(q,x,z,-.039,A,.24,.16,mul(base,.78))
   if abs(index) in (1,3,5) and R(0,1)<.23 and abs(u)>7:
    # Icy fissures contained to the flagstones.
    pa=(*turn(x,z,A,-.34,-.771),-.045)
    for j in range(3):
     X,Z=turn(x,z,A,-.42+j*.29+R(-.24,.19),-.55+j*.23)
     pb=(X,Z,-.045)
     q.poly([pa,pb,(X-.033,Z+.017,-.045)],mul(base,.81))
     pa=pb
   if abs(index)>2:
    for j in range(ri(0,3)):
     d=R(.06,.33)
     U,V=turn(x,z,A,R(-.69,.68),R(-.75,.75))
     diamond(q,U,V,-.046,R(0,tau),d,d*.26,mul(base,R(.68,.93)))
 # Paired astral channels, open space between them is the main fighting area.
 for s in (-1,1):
  for i in range(54):
   u=(i-26.5)*2
   x,z=P(u,9.33*s)
   q=chunk(x,z);e=chunk(x,z,'Runes')
   tile(q,x,z,-.037,1.99,.42,deep,A,.065,.092)
   line(q,x,z,-.032,A,1.96,.143,'2084ab')
   line(e,x,z,-.027,A,1.97,.038,'25aaca')
   if i%2==1:
    diamond(q,x,z,-.021,A,1.62,.48,gold)
    diamond(q,x,z,-.018,A,1.35,.38,navy)
    diamond(e,x,z,-.012,A,.73,.18,cyan)
   for k in (-1,1):
    v=s*(5.11+k*.08)
    x,z=P(u,v);line(q,x,z,-.043,A,1.99,.066,'7492af' if k==1 else 'bdd9e6')
   if i%3==0:
    x,z=P(u,5.09*s)
    diamond(q,x,z,-.037,A,1.3,.47,lapis)
    diamond(q,x,z,-.033,A,1.09,.34,'edcd91')
    diamond(q,x,z,-.03,A,.86,.21,'5492b9')
 for i in [-39,-31,-24,-11,11,24,31,39]:
  for j in (-1,1):
   x,z=P(i,3.52*j)
   snowflake(x,z,-.031,.83,'739cb9',chunk(x,z))
def mooncourt():
 q=chunk(0,0);e=chunk(0,0,'Runes')
 # Compass rose at centre. Dusk enamel around the rim, engraved ice within.
 thick(q,0,0,-.023,6.18,'264771',96)
 thick(q,0,0,-.019,5.83,'789bc3',96)
 thick(q,0,0,-.015,5.13,'abcad9',96)
 band(q,0,0,-.009,6.11,.068,gold,96)
 band(e,0,0,-.008,5.94,.044,cyan,96)
 band(q,0,0,-.009,5.34,.106,bronze,96)
 band(q,0,0,-.007,5.29,.081,sun,96)
 calendar(0,0,5.58,-.003,'cfe8f4',40)
 for i in range(8):
  a=i*tau/8
  p=radial(0,0,5.72,a)
  diamond(q,*p,.002,a,1.7,1.02,gold)
  diamond(q,*p,.005,a,1.48,.86,deep)
  diamond(q,*p,.007,a,1.16,.54,'286693')
  diamond(e,*p,.011,a,.66,.34,aqua)
  b=a+tau/16
  diamond(q,*radial(0,0,3.46,b),-.006,b,3.33,.76,'80a3c3')
  diamond(q,*radial(0,0,3.46,b),-.004,b,2.9,.58,'bed9e7')
  band(q,0,0,.004,4.65,.038,'6589ba',10,a+.13,tau/8-.26)
  band(q,0,0,.007,4.78,.062,'789fbb',10,a+.13,tau/8-.26)
 snowflake(0,0,.001,3.98,'789ebf',q,8)
 band(q,0,0,.009,2.22,.056,lapis,48)
 band(q,0,0,.011,2.31,.046,gold,48)
 thick(q,0,0,.013,2.11,'426695')
 thick(q,0,0,.016,2.013,'2a517a')
 # Offset arcs carve a silver crescent on the ink-blue central boss.
 for i in range(40):
  t=i/40;t2=(i+1)/40
  def cp(t,outer):
   a=pi*.54+t*pi*1.34
   return pt(0,0,.018,1.66 if outer else 1.66-.71*sin(pi*t),a)
  q.colored([cp(t,1),cp(t2,1),cp(t2,0),cp(t,0)],[gold,gold,snow,snow])
 marker(.36,.12,.022,.94,pi*.5,'92dafa',q)
 marker(.36,.12,.024,.67,pi*.5,aqua,e)
 for a in range(9):
  x,z=radial(0,0,R(1.19,1.83),R(-.94,1.35))
  marker(x,z,.023,R(.063,.154),0,snow,q)
def restore(x,z):
 q=chunk(x,z);e=chunk(x,z,'Restore')
 lathe(q,x,z,[(1.47,-.114,navy),(1.45,.011,deep),(1.35,.012,gold),(1.29,.015,'1c635e'),(1.08,.015,'12465b'),(.94,.015,'239786'),(.77,.016,'0d665d')],32)
 band(e,x,z,.023,1.17,.075,'54edb8')
 band(q,x,z,.025,.89,.033,ice)
 for i in range(8):
  a=i*pi*.25
  diamond(q,*radial(x,z,1.23,a),.029,a,.59,.43,'106163')
  diamond(q,*radial(x,z,1.23,a),.031,a,.51,.29,gold)
  diamond(e,*radial(x,z,1.23,a),.033,a,.32,.18,'a9ff9c')
 line(e,x,z,.035,0,1.32,.38,'e9ffdd')
 line(e,x,z,.038,pi/2,1.32,.38,'e9ffdd')
def citadel(x,z,core):
 fx,lit,color,mid=side(x)
 q=chunk(x,z);e=chunk(x,z,fx)
 R=10.74 if core else 3.12
 if core:
  lathe(q,x,z,[(R*.85,-4.04,navy),(R*.96,-1.94,'103766'),(R*1.02,-1.2,navy),(R*1.034,-1.02,gold),(R*1.036,-.81,navy),(R*1.01,-.55,lapis),(R,-.041,deep)],48)
 thick(q,x,z,-.016,R,deep)
 band(q,x,z,-.012,R*.991,R*.021,gold,48)
 thick(q,x,z,-.01,R*.967,'6984a6')
 thick(q,x,z,-.006,R*.9,color)
 thick(q,x,z,-.003,R*.83,'b8cbe1')
 for k in range(24 if core else 12):
  a=k*pi/(12 if core else 6)
  p=radial(x,z,.89*R,a)
  diamond(q,*p,.004,a,R*.19,R*.139,gold)
  diamond(q,*p,.007,a,R*.156,R*.1,deep)
  diamond(e,*p,.009,a,R*.089,R*.058,lit)
  if core:
   b=a+pi/24
   diamond(q,*radial(x,z,R*.707,b),.011,b,R*.248,R*.078,'7897b7')
   diamond(q,*radial(x,z,R*.707,b),.012,b,R*.218,R*.063,'d3dfe8')
   if k%3==0:
    p=radial(x,z,7.16,a)
    diamond(q,*p,.013,a,4.78,1.37,mid)
    diamond(q,*p,.015,a,3.65,.96,'bed8e7')
    diamond(q,*p,.017,a,2.24,.69,color)
    diamond(e,*p,.019,a,1.09,.34,lit)
 band(q,x,z,.011,.829*R,.022*R,gold,48)
 band(e,x,z,.013,.958*R,.011*R,lit,48)
 if core:
  thick(q,x,z,.022,5.57,deep)
  thick(q,x,z,.023,4.56,mid)
  thick(q,x,z,.024,4.26,color)
  band(q,x,z,.026,5.50,.12,gold,48)
  band(e,x,z,.027,4.41,.088,lit,48)
  thick(q,x,z,.028,3.51,'234672')
  calendar(x,z,4.98,.031,gold,36)
  snowflake(x,z,.033,3.81,lit,q,8)
 else:
  band(q,x,z,.015,2.14,.08,mid,24)
  snowflake(x,z,.019,2.03,color,q,8)

# Crystal growths, snow shelves and arched reliquaries along the parapets.
def drift(x,z,h,r,height,angle,ratio=.53):
 q=chunk(x,z)
 n=9
 theta=[j*tau/n+R(-.19,.19) for j in range(n)]
 prev=None
 for scale,tone,y in [(1,'5888ad',0),(.84,'bedff2',.58),(.59,'e4f4ff',.89)]:
  cur=[]
  for a in theta:
   u,v=turn(x,z,angle,scale*r*cos(a)*R(.94,1.1),scale*r*sin(a)*ratio)
   cur.append(q.pt((u,v,h+y*height*R(.87,1.13)),mul(tone,R(.93,1.03))))
  if prev:q.stitch(prev,cur,True)
  prev=cur
 top=q.pt((x,z,h+height),snow)
 for i in range(n):q.face((prev[i],prev[(i+1)%n],top),True)
def icicle(x,z,h,s,d,tilt,a,tint=0):
 q=chunk(x,z,'Ice')
 n=5;A0=R(0,tau)
 c1,c2,c3=[('234782','26cefc','ceffff'),('322686','9971ff','e0eaff'),('255782','76acf9','edffff')][tint%3]
 sides=[R(.60,1.17) for i in range(n)]
 top=None
 for off,w,paint in [(0,.73,c1),(.21,1,c1),(.71,.75,c2)]:
  X,Z=radial(x,z,tilt*off,a)
  cur=[q.pt(pt(X,Z,h+off*d+sin(i*1.14)*.067*d,w*s,i*tau/n+A0),mul(paint,sides[i])) for i in range(n)]
  if top:q.stitch(top,cur)
  top=cur
 cap=q.pt(pt(x,z,h+d,tilt,a),c3)
 for i in range(n):q.face((top[i],top[(i+1)%n],cap))
 if d>1.3:
  for j in (1,3):
   U,V=radial(x,z,tilt*.21,a)
   M,N=radial(x,z,tilt*.71,a)
   ang=A0+j*tau/n;dp=sin(j*1.14)*.067*d
   p=pt(U,V,h+d*.21+dp,s*1.009,ang)
   root=pt(M,N,h+d*.71+dp,s*.763,ang)
   end=pt(x,z,h+d,tilt,a)
   p2=pt(M,N,h+d*.71+dp,s*.761,ang+.109)
   q.colored([p,root,p2],[c1,c3,c3])
   q.colored([root,end,p2],[c3,snow,c3])
  e=chunk(x,z,'Runes' if tint==0 else 'Violet')
  X,Z=radial(x,z,tilt*.8,a)
  j=ri(0,4)
  p=pt(X,Z,h+d*.81,s*.53,A0+j*tau/5)
  marker(*p,s*.23,pi*.5,aqua,e)
def crystals(x,z,s=1,h=-.19):
 for i in range(ri(5,8)):
  a=i*2.3998
  f=1 if i==0 else R(.31,.74)
  u,v=radial(x,z,R(.32,.85)*s if i else 0,a)
  icicle(u,v,h,.61*s*f,s*R(2.24,3.39)*f,s*R(.16,1.17),a,pick((0,0,1,2)))
 drift(x,z,h,s*.97,s*.48,R(0,tau),.79)
def lantern(x,z,h,s,red=False):
 q=chunk(x,z);e=chunk(x,z,'Ruby' if red else 'Runes')
 def lat(q,pts,n=6):
  lathe(q,x,z,[(r*s,h+y*s,c) for r,y,c in pts],n)
 lat(q,[(.58,0,navy),(.58,.23,lapis),(.52,.32,gold),(.41,.41,deep),(.21,.93,blue),(.26,1,gold),(.53,1.09,navy),(.59,1.22,gold),(.42,1.29,navy)])
 lat(e,[(.11,1.29,snow),(.34,1.68,'ffb89a' if red else cyan),(.1,2.23,snow)])
 lat(q,[(.4,2.15,bronze),(.51,2.23,gold),(.38,2.31,lapis),(.14,2.46,blue),(.084,2.68,gold),(.01,2.95,sun)])
 for j in range(3):
  a=j*tau/3
  u,v=radial(x,z,.364*s,a)
  tube(q,(u,v,h+s*1.21),(u,v,h+s*2.23),.047*s,gold,.04*s,bronze,4)
def battlements():
 for side in (-1,1):
  for j in range(28):
   u=(j-13.5)*4
   x,z=P(u,10.08*side);q=chunk(x,z)
   box(q,x,z,-.181,3.99,1.06,.55,lapis,A,.088)
   box(q,x,z,.38,3.98,.94,.15,gold,A,.043)
   box(q,x,z,.54,3.97,.82,.22,deep,A,.081)
   X,Z=P(u,9.55*side)
   box(q,X,Z,-.096,4.06,.36,.19,navy,A,.038)
   line(q,X,Z,.099,A,4.01,.041,gold)
   for k in (-1,1):
    X,Z=P(u+1.17*k,10.06*side)
    box(q,X,Z,.743,.57,.86,.37,lapis,A,.062)
    box(q,X,Z,1.115,.61,.91,.084,gold,A,.027)
    line(q,X,Z,1.202,A,.45,.74,deep)
    diamond(q,X,Z,1.206,A,.35,.58,bronze)
    diamond(q,X,Z,1.211,A,.21,.42,ice)
   for i in range(2):
    X,Z=P(u+R(-1.12,1.12),10.03*side)
    drift(X,Z,.714,R(.52,1.18),R(.18,.36),A,.43)
   if j%2:
    drift(*P(u,9.47*side),-.11,R(1.07,1.82),R(.33,.54),A,.44)
   if j%3==0:
    crystals(*P(u+.34,11.03*side),R(.73,1.32))
   if j%2==0:
    X,Z=P(u-2,10.28*side)
    lantern(X,Z,.33,.92,u>36)
   elif j%4==1:
    X,Z=P(u-2,10.08*side)
    lathe(q,X,Z,[(.66,-.19,navy),(.63,.76,lapis),(.54,.86,gold),(.48,1.06,deep),(.56,1.19,blue),(.44,1.25,gold)],4)
    crystals(X,Z,.57,1.22)
   x,z=P(u,10.65*side)
   for k in range(5):
    u1,v1=turn(x,z,A,R(-2,2),side*R(.03,.26))
    icicle(u1,v1,-.19,R(.076,.29),-R(.54,1.91),.10,A,2)
   # The white edge of the deck breaks into patches of frost.
   for l in range(22):
    u1,v1=P(u+R(-2,2),side*R(7.4,9.29));r=R(.041,.21)
    diamond(q,u1,v1,-.03,R(0,tau),r,r*R(.29,.68),pick((ice,snow,ice,silver)))
def crown(x,z,y,s,k):
 q=chunk(x,z)
 fx,c,m,d=side(k)
 lathe(q,x,z,[(1.32*s,y-4*s,navy),(1.18*s,y-.46*s,lapis),(1.44*s,y-.39*s,gold),(1.61*s,y-.27*s,deep),(1.7*s,y-.18*s,gold),(1.76*s,y,navy),(1.48*s,y+.23*s,lapis),(1.24*s,y+.32*s,blue),(.82*s,y+.95*s,deep),(.47*s,y+1.78*s,d),(.24*s,y+2.11*s,deep),(.23*s,y+2.22*s,gold),(.14*s,y+2.32*s,bronze),(.022*s,y+2.91*s,sun)],8,pi/8)
 for j in range(8):
  a=tau*j/8+pi/8
  X,Z=radial(x,z,1.2*s,a)
  U,V=radial(x,z,1.83*s,a)
  W,Q=radial(x,z,.47*s,a)
  tube(q,(U,V,y+.16*s),(X,Z,y+.31*s),s*.044,gold,s*.04,sun,4)
  tube(q,(X,Z,y+.31*s),(W,Q,y+1.79*s),s*.041,gold,s*.029,sun,4)
  e=chunk(X,Z,pick(('Runes',fx,'Ivory')))
  U,V=radial(x,z,1.177*s,a+.39)
  box(e,U,V,y-1.83*s,.18*s,.31*s,s*.98,c,a+.39,.078*s)
  U,V=radial(x,z,1.22*s,a)
  tube(q,(U,V,y-2.11*s),(U,V,y-.47*s),.108*s,'355995',.078*s,gold,5)
def citadel_gate(x,z,s,red):
 # Floating arcades and needle spires overhang the chasm.
 q=chunk(x,z);k=1 if red else -1
 lathe(q,x,z,[(1.67*s,-7.6,navy),(3.27*s,-3.61,deep),(3.35*s,-3.01,bronze),(3.92*s,-2.83,lapis),(4.06*s,-2.58,gold),(4.13*s,-2.37,deep),(3.89*s,-2.14,silver)],8)
 crown(x,z,2.98*s,s*1.26,k)
 for side in (-1,1):
  X,Z=turn(x,z,A,2.48*s*side,0)
  crown(X,Z,1.26*s,s*.66,k)
  for j in (-1,1):
   crystals(*turn(x,z,A,1.98*s*side,1.84*s*j),R(.81,1.22),-2.12)
def armillary(u,v,h,s,angle):
 # A nested celestial clock, suspended within a gilded colonnade.
 x,z=P(u,v);q=chunk(x,z);e=chunk(x,z,'Runes')
 def loc(xx,yy,zz):return (*turn(x,z,angle,xx*s,zz*s),h+yy*s)
 def belt(r,b,c,tilt,n,start=0,span=tau,k=None):
  t=k or q
  shift={3.16:.024,2.81:.024,2.01:.021,3.25:.057}.get(r,0)
  def L(t,r):return loc(r*cos(t),r*sin(t)*cos(tilt)-shift*sin(tilt),r*sin(t)*sin(tilt)+shift*cos(tilt))
  arcs=[]
  for dr in (r,r-b):
   arcs.append(t.ring([L(start+span*i/n,dr) for i in range(n+1)],c))
  t.stitch(*arcs,closed=False)
 belt(3.13,.37,deep,.28,48)
 belt(3.16,.064,sun,.28,48)
 belt(2.81,.06,gold,.28,48)
 belt(2.44,.072,cyan,.28,48,k=e)
 belt(2.11,.34,gold,-.53,36)
 belt(2.01,.18,navy,-.53,36)
 for i in range(24):
  a=i*tau/24
  belt(3.25,.42,sun,.28,2,a-.026,.052)
  if i%3==0:
   p=loc(3.19*cos(a),3.19*sin(a)*cos(.28),3.19*sin(a)*sin(.28))
   tube(q,p,loc(3.82*cos(a),3.82*sin(a)*cos(.28),3.82*sin(a)*sin(.28)),.225*s,gold,.006*s,sun,4)
 lathe(e,x,z,[(.01*s,h-1.94*s,'1878b9'),(.76*s,h-.48*s,'72fafa'),(.85*s,h,snow),(.61*s,h+.47*s,'3dc9e0'),(.01*s,h+1.97*s,aqua)],6)
 for side in (-1,1):
  X,Z=turn(x,z,angle,3.66*s)
  if side<0:X,Z=turn(x,z,angle,-3.66*s)
  crown(X,Z,h-.91*s,s*.56,-1)
  crystals(X,Z,s*.88,h-4.44*s)
def skyline():
 for sign in (-1,1):
  for side_ in (-1,1):
   for u in (17.9,42.4):
    X,Z=P(sign*u,side_*R(16.9,18.8))
    citadel_gate(X,Z,R(.92,1.24),sign>0)
   for i in range(8):
    X,Z=P(sign*R(.11,63),side_*R(21.9,33.4))
    if i%3:crystals(X,Z,R(1.53,3.06),-6.62)
    else:crown(X,Z,R(-3,3),R(1.31,2.04),sign)
   for j in range(5):
    X,Z=P(sign*(5.46+11.5*j),side_*R(12.26,13.11))
    crystals(X,Z,R(1.09,1.71),-.45)
   X,Z=P(END*sign,11.91*side_)
   crown(X,Z,2.62,1.02,sign)
   X,Z=P(END*sign+8.77*sign,7.41*side_)
   crown(X,Z,3.31,1.22,sign);crystals(X,Z,1.23)
  X,Z=P(sign*(END+16.56),0)
  citadel_gate(X,Z,1.83,sign>0)
  armillary(sign*(END+13),0,2.47,1.01,pi*.25)
  for j in range(11):
   a=(j/10-.5)*pi
   x,z=P(sign*(END+11.94*cos(a)),11.94*sin(a))
   if j%2:lantern(x,z,-.11,1.31,sign>0)
   else:crystals(x,z,R(.87,1.63))
 armillary(0,-12.24,2.43,1.23,A)
 armillary(0,15.82,1.18,1.05,A)
 for side_ in (-1,1):
  for sign in (-1,1):
   armillary(sign*30,side_*14.4,1.7,.95,A)
def polar_sky():
 # A miniature auroral sea and layered cloud deck under the floating roadway.
 n=1536;r=np.random.default_rng(896)
 T=np.linspace(-1,1,n,dtype='f')
 X=T[None,:];Z=-T[:,None]
 def wave(step):
  u=np.linspace(0,step-.001,n,dtype='f')
  i=np.floor(u).astype('i');f=(u-i).astype('f');f=f*f*(3-2*f)
  base=r.random((step+1,step+1),dtype=np.float32)
  blend=base[:,i]+f*(base[:,i+1]-base[:,i])
  return blend[i]+f[:,None]*(blend[i+1]-blend[i])
 haze=.46*wave(18)+.24*wave(33)+.19*wave(74)+.075*wave(170)+.035*wave(371)
 warp1=np.sin(6*X+Z*2+3*wave(6))*.061 +np.sin(13*Z-13*X)*.041
 warp2=np.cos(8*X+15*Z+1*wave(13))*.043
 rgb1=np.zeros((n,n,3),np.float32)
 def paint(tone,a):
  for j,c in enumerate(rgb(tone)):rgb1[:,:,j]+=(c-rgb1[:,:,j])*a
 paint('0a1136',1)
 paint('33255f',wave(11))
 paint('41559d',((haze-.28)*2.95).clip(0,1))
 paint('9bb6fa',((haze-.48)*2.75).clip(0,1)**1.33)
 rgb1*=.77
 for i in (-1,1):
  center=(X+Z)*.7071-i*.246+warp1
  band=np.exp(-abs(center)*36)
  paint('2887c7',band*.68)
  paint('39f8db',np.exp(-abs(center)*95)*(.51+.48*wave(114)))
  paint('ac8aff',np.exp(-abs(center+.059+warp2)*64)*.46)
 paint('edfbff',(wave(1392)>.973))
 pixels=np.ones((n,n,4),dtype='f')
 pixels[:,:,:3]=rgb1
 img=D.images.new('NorthLights',n,n,alpha=False)
 img.pixels.foreach_set(pixels.ravel());img.update();img.pack()
 m=D.materials.new('Frost_Aurora');m.use_nodes=True
 nt=m.node_tree;base=nt.nodes.get('Principled BSDF')
 tex=nt.nodes.new('ShaderNodeTexImage');tex.image=img;tex.location=(-450,220)
 nt.links.new(tex.outputs[0],base.inputs['Base Color'])
 nt.links.new(tex.outputs[0],base.inputs['Emission Color'])
 base.inputs['Emission Strength'].default_value=.14
 base.inputs['Roughness'].default_value=.94
 me=D.meshes.new('Aurora')
 me.from_pydata([(-103,-103,-8.45),(103,-103,-8.45),(103,103,-8.45),(-103,103,-8.45)],[],[(0,1,2,3)])
 me.update();uv=me.uv_layers.new(name='Aurora')
 for slot,pos in zip(uv.data,[(0,0),(1,0),(1,1),(0,1)]):slot.uv=pos
 me.materials.append(m)
 obj=D.objects.new('霜月天桥 | Northern Lights',me);collection('Aurora').objects.link(obj)
 for i in range(940):
  x,z=P(R(-87,87),R(10.8,33.1)*pick((-1,1)))
  q=chunk(x,z,pick(('Ivory','Violet','Runes')))
  h=R(-7.9,-1.6);s=R(.018,.158)
  if i%5==0:marker(x,z,h,s,pi*.5,snow,q)
  else:diamond(q,x,z,h,0,s,s,pick((ice,aqua,snow)))

# Moon-phase friezes and six miniature constellations along the playable path.
def lunation(q,x,z,h,r,phase,light,dark):
 thick(q,x,z,h,r*1.21,dark,20)
 band(q,x,z,h+.003,r*1.16,r*.089,'ebd4a3',20)
 phase=min(1,max(0,phase))
 # Glints along the curved terminator.
 def moon_shade(t,s):
  b=-pi/2+pi*t
  return x+cos(b)*r*s,z+sin(b)*r,h+.006
 previous=None
 for i in range(11):
  t=i*.1
  cur=[q.pt(moon_shade(t,side),mix(light,'fdf3e4',.63*t)) for side in (1,2*phase-1)]
  if previous:q.face([previous[0],cur[0],cur[1],previous[1]])
  previous=cur
def northern_star(q,x,z,h,a,r,w,c):
 for j in range(4):
  b=a+j*pi*.5
  L=r if j%2==0 else w
  pts=[pt(x,z,h,.25*w,b-pi*.5),pt(x,z,h,L,b),pt(x,z,h,.25*w,b+pi*.5),(x,z,h+.005)]
  q.colored(pts,[mul(c,.53),c,mul(c,.75),mix(c,snow,.91)])
def emboss(q,x,z,a,h,s,c,edge):
 d=[(-.77,-.18),(-.31,-.13),(.02,-.32),(.37,-.095),(.74,0),(.34,.069),(.008,-.12),(-.31,.081),(-.62,.016)]
 for sig in (-1,1):
  pts=[(*turn(x,z,a,u*s*sig,v*s*sig),h) for u,v in d]
  q.colored(pts,[edge,c,edge,c,edge,c,c,edge,c])
 diamond(q,x,z,h+.003,a,.43*s,.19*s,c)
def constellations():
 forms=[
 [(-2.,-.21),(-1.6,.13),(-.94,-.17),(-.42,.53),(.39,.17),(.71,-.55),(1.16,.03),(1.84,.3)],
 [(-1.7,.35),(-1.2,-.25),(-.35,.55),(.08,-.26),(.83,.24),(1.41,-.46),(1.81,-.19)],
 [(-2.,-.04),(-1.1,.48),(-.64,.24),(-.13,.53),(.04,-.4),(.73,.07),(1.11,-.48),(1.79,-.19)]]
 for side_ in (-1,1):
  for sign in (-1,1):
   for idx,d in enumerate((11.5,21.5,27.8,33.7,43.6)):
    u=sign*d;v=side_*3.42
    x,z=P(u,v);q=chunk(x,z)
    c1='6799c5' if sign<0 else '987eaa'
    pts=forms[(idx+side_)%3]
    last=None
    for i,(a,b) in enumerate(pts):
     px,pz=P(u+a*side_,v+b*sign)
     if last:
      xx,zz=last;n=hypot(px-xx,pz-zz)
      line(q,(xx+px)*.5,(zz+pz)*.5,-.026,atan2(pz-zz,px-xx),n,.032,c1)
     r=.11 if i%3 else .21
     if i%3==0:
      thick(q,px,pz,-.021,r*.62,c1,8)
      band(q,px,pz,-.017,r*.97,r*.11,'6286a1',8)
     northern_star(q,px,pz,-.016,pi/2,r,r*.76,'e7f3ff')
     last=(px,pz)
   for i,d in enumerate((9.5,15.2,21.7,28.2,34.7,41.2)):
    x,z=P(d*sign,5.87*side_);q=chunk(x,z)
    c1='254778' if sign<0 else '543664'
    lunation(q,x,z,-.023,.43,(i+.51)/6,ice,c1)
    for k in (-1,1):
     X,Z=turn(x,z,A,.99*k)
     diamond(q,X,Z,-.013,A,.86,.25,c1)
     diamond(q,X,Z,-.011,A,.71,.14,gold)
   for i in range(8):
    d=9.86+i*5.09
    x,z=P(d*sign,7.52*side_);q=chunk(x,z)
    line(q,x,z,-.039,A,5.04,.58,'324d74')
    line(q,x,z,-.035,A,4.93,.49,'6288ac')
    line(q,x,z,-.033,A,4.88,.36,'2a456e')
    for k in (-1,1):
     a=A if k<0 else A+pi
     X,Z=turn(x,z,a,1.73)
     emboss(q,X,Z,a,-.031,.62,'9fc5e7','87dbe4')
     diamond(q,*turn(x,z,a,.89),-.03,a,.75,.11,'e7be79')
    diamond(q,x,z,-.026,A,1.22,.54,'c1a073')
    diamond(q,x,z,-.024,A,.97,.44,'183555')
    diamond(chunk(x,z,'Lattice'),x,z,-.021,A,.67,.22,aqua)
  for j,u in enumerate((9.1,12.1,21,23.9,27,30.1,32.8,41.5,44.3)):
   x,z=P(u*side_,0);q=chunk(x,z)
   # Navigation arrows and tracery along the centre opal lane.
   for k in (-1,1):
    X,Z=turn(x,z,A,.41*k)
    for m in (-1,1):
     a=A+pi*(.5+.26*k*m)
     line(q,*turn(X,Z,a,.28*m),-.028,a,.72,.067,'457497')
     line(q,*turn(*turn(X,Z,A,.10*k),a,.28*m),-.025,a,.63,.034,'f6e3bd')
   northern_star(q,x,z,-.021,A,.41,.32,'4f86af')
   northern_star(q,x,z,-.017,A,.26,.19,'e1f5ff')
def moonclock():
 # Rotating celestial calendar on a fixed lapis ground.
 q=chunk(0,0);dial=chunk(0,0,'Calendar')
 band(q,0,0,.021,4.10,.44,'284d69',80)
 band(q,0,0,.024,4.10,.056,'dcbd77',80)
 band(q,0,0,.024,3.72,.047,'dcb372',80)
 for i in range(72):
  a=i*tau/72
  line(dial,*radial(0,0,3.89,a),.027,a,.28 if i%3==0 else .151,.038,sun if i%3==0 else silver)
  if i%9==0:
   X,Z=radial(0,0,3.89,a)
   lunation(dial,X,Z,.031,.34,(i/9+.7)/8.6,ice,'17365a')
 for j in range(8):
  a=j*tau/8+pi/8
  band(q,0,0,.033,2.47,.095,'3a5f8c',8,a-.27,.54)
  for k in (-1,1):
   X,Z=radial(0,0,2.63,a+.22*k)
   diamond(q,X,Z,.037,a+.22*k,.71,.163,'457da9')
   diamond(q,X,Z,.039,a+.22*k,.49,.075,'def9ff')
  northern_star(q,*radial(0,0,2.67,a),.03,a,.44,.24,'ecddbb')
  x,z=radial(0,0,4.63,a)
  emboss(q,x,z,a+pi/2,.033,.93,'5982ae','2b4c74')
 for x in (-40,40,-26,26,-12,12):
  z=-x;q=chunk(x,z);fx,c,d,m=side(x)
  core=abs(x)==40
  r=8.14 if core else 2.29
  for j in range(12):
   a=(j+.5)*tau/12
   if core:
    emboss(q,*radial(x,z,r,a),a+pi/2,.047,1.45,d,m)
    lunation(q,*radial(x,z,6.36,a+.132),.046,.32,(j%6+.54)/6,snow,d)
   else:
    diamond(q,*radial(x,z,r,a),.031,a,.34,.25,d)
    diamond(q,*radial(x,z,r,a),.034,a,.25,.14,sun)
   band(q,x,z,.039,r-.04,.041,d,4,a+.036,pi/6-.072)
def iceglow(x,z,h,r,c,ground=False):
 q=chunk(x,z,'Corona')
 prev=None
 for rad,k in ((.01,1),(.21,.56),(.52,.122),(1.,0)):
  pts=[(x+r*rad*cos(t),z+r*rad*sin(t)*(.97 if ground else .8),h-r*rad*sin(t)*(0 if ground else .6)) for t in (i*tau/9 for i in range(9))]
  nxt=q.ring(pts,mul(c,sqrt(k)))
  if prev:q.stitch(prev,nxt,True)
  prev=nxt
def light_cage(x,z):
 # Floating star vial fades with the health pickup timer.
 e=chunk(x,z,'Reliquary')
 lathe(e,x,z,[(.03,.34,'277c91'),(.31,.71,'43ffe5'),(.33,.92,'acfff1'),(.05,1.46,'54efde')],6)
 lathe(e,x,z,[(.14,.41,'bd7c35'),(.23,.54,gold),(.14,.62,sun)],8)
 for j in range(4):
  a=j*pi/2+pi/4
  p1=pt(x,z,.51,.14,a);p2=pt(x,z,.88,.56,a);p3=pt(x,z,1.21,.69,a)
  tube(e,p1,p2,.063,'ce853f',.047,sun,4)
  tube(e,p2,p3,.087,gold,.004,sun,4)
  diamond(e,*radial(x,z,.58,a),1.13,a,.34,.26,'fcffdc')
 for j in range(18):
  a=j*tau/18
  X,Z=radial(x,z,.82,a)
  diamond(e,X,Z,.35+.156*sin(2*a),a,.106,.106,'c7ffff')
 iceglow(x,z,.83,1.54,'58ffb8')
def polar_snow():
 # Slow drifting snow is a single draw per 24-m sector. The face colour
 # differentiates the seeds and the tips sample an oblique diamond cut.
 for j in range(2680):
  u=R(-69,69);v=R(-19,19)
  x,z=P(u,v);h=R(2.7,6.8)
  r=R(.023,.092)*(1.44 if v<-9 or v>9 else 1.)
  q=chunk(x,z,'Snow')
  c=mul(pick(('badeff','fffafa','cbffff')),R(.79,1.0))
  diamond(q,x,z,h,R(0,tau),r,r*.8,c)
 for side_ in (-1,1):
  for i in range(248):
   x,z=P(R(-61,61),R(8.6,14.5)*side_)
   h=R(-.47,2.78);s=R(.03,.18)
   diamond(chunk(x,z,'Dust'),x,z,h,pi/2,s,.44*s,mul(aqua,R(.63,1.27)))
def feather_fan(x,z,angle,h,s,sign,colour):
 # Golden pinions on the gatehouse. Each feather has a folded ridge and tip.
 q=chunk(x,z);e=chunk(x,z,'Lattice')
 for j in range(6):
  f=1-j/7.8
  def p(u,v,relief=0):return (*turn(x,z,angle,s*u*sign,s*(.31+.084*j+relief)),h+s*(v-.14*j))
  root=p(.06+.053*j,.06)
  tip=p(2.34*f,1.86*f)
  low=p(1.43*f,.51*f-.069*j)
  up=p(1.22*f,1.01*f+.11)
  ridge=p(1.49*f,.87*f,.086)
  q.colored([root,low,ridge,up],[navy,bronze,colour,silver])
  q.colored([low,tip,up,ridge],[bronze,sun,gold,colour])
  tube(q,up,tip,s*.034,gold,.004,snow,4)
  if j in (0,4):tube(e,ridge,tip,s*.031,colour,.003,snow,4)
def sky_decor():
 constellations()
 moonclock()
 for p in [(-10,0),(10,0),(-21,31),(21,-31)]:light_cage(*p)
 for s in (-1,1):
  for i in range(0,28,2):
   u=(i-13.5)*4
   x,z=P(u-2,10.28*s)
   tint='ff6593' if u>36 else '51e5ff'
   iceglow(x,z,1.88,1.43,tint)
   iceglow(x,z,.074,2.27,tint,True)
  for u in (-47,-25,-11,11,25,47):
   x,z=P(u,s*10.73)
   q=chunk(x,z)
   colour='39cff9' if u<0 else 'f65589'
   lathe(q,x,z,[(.58,-.37,navy),(.54,.85,deep),(.43,1.07,gold),(.21,1.21,lapis),(.15,2.43,navy),(.21,2.62,gold),(.12,2.78,snow),(.02,3.26,gold)],6)
   for j in (1,-1):feather_fan(x,z,A,1.77,.69,j,colour)
   crystal=chunk(x,z,'Runes' if u<0 else 'Ruby')
   lathe(crystal,x,z,[(.121,2.06,colour),(.351,2.45,snow),(.022,3.28,colour)],6)
   iceglow(x,z,2.42,1.71,colour)
   # Twin strips flutter in the polar wind beyond the bridge rail.
   for j in (-1,1):
    b=chunk(x,z,'Pennant')
    prev=None
    for t in range(8):
     zeta=t/7
     c=mix('1b5488' if u<0 else '7c264a',colour,.58*(1-zeta))
     pts=[]
     for k in range(5):
      lateral=(k-2)*.146+.09*sin(zeta*4.3)
      X,Z=turn(x,z,A,(.61+lateral)*j, .42+.11*sin(k*.93+zeta*3.))
      ht=2.33-1.93*zeta-.21*zeta*(1.-abs(k-2)*.5)
      pts.append(b.pt((X,Z,ht),gold if k in (0,4) or t==7 else c))
     if prev:b.stitch(prev,pts,True,False)
     prev=pts
  for u in (-30,0,30):
   X,Z=P(u,-12.24 if u==0 and s<0 else 15.82 if u==0 else s*14.4)
   h=1.7 if u else (2.43 if s<0 else 1.18)
   iceglow(X,Z,h,3.82,'2ffaff')
   for j in (-1,1):
    x,z=turn(X,Z,A,j*2.83)
    feather_fan(x,z,A,h,.91,j,aqua)
  for u in range(-60,61,6):
   X,Z=P(u,11.81*s)
   q=chunk(X,Z);e=chunk(X,Z,'Lattice')
   # Chains over the gulf connect the distant observatories to the parapets.
   if u%12:continue
   prev=None
   for i in range(11):
    t=i/10
    x,z=P(u+t*5.22,(11.+t*8.46)*s)
    y=-.4-2.78*sin(pi*t)
    p=(x,z,y)
    if prev:tube(q,prev,p,.048,bronze,.059,gold,4,False,False)
    if i%2:
     lathe(q,x,z,[(.13,y-.12,gold),(.22,y-.04,navy),(.19,y+.04,gold),(.077,y+.126,silver)],5)
     lathe(e,x,z,[(.015,y-.87,aqua),(.141,y-.31,cyan),(.055,y-.1,aqua)],5)
    prev=p
 polar_snow()

def run():
 paving()
 mooncourt()
 for x,z in [(-10,0),(10,0),(-21,31),(21,-31)]:restore(x,z)
 for sign in (-1,1):
  for x in (12,26,40):citadel(sign*x,-sign*x,x==40)
 battlements()
 skyline()
 polar_sky()
 sky_decor()
 bake()
 total=0
 for q in chunks.values():
  q.finish()
  total+=sum(len(f)-2 for f in q.faces)
 log('Geometry',len(chunks),'batches',total,'triangles')
 setup_light()
 bpy.context.preferences.filepaths.save_version=0
 bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'skybridge.blend'),compress=True)
 out=PROJECT/'public'/'models'/'skybridge.glb'
 tmp=HERE/'.skybridge.tmp.glb'
 bpy.ops.export_scene.gltf(filepath=str(tmp),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False,export_vertex_color='ACTIVE',export_image_format='JPEG',export_jpeg_quality=91)
 packed_glb(tmp)
 tmp.replace(out)
 log('Completed %.2f MiB'%(out.stat().st_size/2**20))
if __name__=='__main__':run()
