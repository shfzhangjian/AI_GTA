"""Starfall | Celestial army, wild titans and spell shapes.
Run from Blender 5.2: blender -b --factory-startup -P units.py
Native space: Blender +Z up and -Y forward. Export GLBs: +Y up and +Z forward.
"""
import bpy, math, random, os, sys
from mathutils import Vector as V, Quaternion as Q, Euler, Matrix
from math import sin, cos, pi, tau, atan2, sqrt
from pathlib import Path
here=Path(__file__).resolve().parent
out=here.parent/'public'/'models'
out.mkdir(exist_ok=True,parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.fps=30
scene.frame_start=1
scene.frame_end=90
scene.view_settings.view_transform='Standard'
bpy.context.preferences.filepaths.save_version=0
rng=random.Random(3642)
EX='--' in sys.argv
only=sys.argv[sys.argv.index('--')+1:] if EX else []
X,Y,Z=V((1,0,0)),V((0,1,0)),V((0,0,1))
def rot(a,b=0,c=0):return Euler((a,b,c)).to_quaternion()
def radial(a,r,z=0):return V((cos(a)*r,sin(a)*r,z))
def lin(s):return tuple((i/12.92 if i<=.04045 else ((i+.055)/1.055)**2.4) for i in (int(s[j:j+2],16)/255 for j in (0,2,4)))
def mat(name,base='ffffff',metal=0,rough=.56,light=None,power=0):
 m=bpy.data.materials.new(name)
 if not m.node_tree:m.use_nodes=True
 nt=m.node_tree
 p=nt.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(*lin(base),1)
 m.diffuse_color=(*lin(base),1)
 p.inputs['Metallic'].default_value=metal
 p.inputs['Roughness'].default_value=rough
 # Explicitly export the active color layer. Team tones are material factors.
 if light:
  p.inputs['Emission Color'].default_value=(*lin(light),1)
  p.inputs['Emission Strength'].default_value=power
 return m
materials={'stone':mat('Celadon and iron',metal=.14),'metal':mat('Sun gold',metal=.45,rough=.33),'glow':mat('Star inlay',light='fcf9e6',power=.16),
           'Team':mat('Team',base='32afff',metal=.21,rough=.33),'TeamGlow':mat('TeamGlow',base='78faff',light='26dfff',power=.7),
           'Spark':mat('Spark',light='ffffff',power=1),'Glow':mat('Glow',light='e1eeff',power=.66),'Veil':mat('Veil',light='bddfff',power=.2)}
def c(col,b=1):return (col,b)
gold='e6a752'; yellow='ffdc86'; brown='8e522c'; ivory='f7efc7'; white='ffffff'; black='13172e'; navy='293655'; iron='536585'; mint='9af8ee'; sky='41bafa'
goldset=(gold,yellow,brown,'metal')
def color(col):
 if isinstance(col,tuple):col,f=col
 else:f=1.
 if isinstance(col,(float,int)):return (col*f,)*3+(1,)
 return tuple(min(1,l*f) for l in lin(col))+(1,)
def shade(col,f):return (col[0],col[1]*f) if isinstance(col,tuple) else (col,f)
class Asset:
 def __init__(self,name):
  global m
  m=self
  self.name=name
  self.v=[]; self.f=[]; self.cs=[]; self.mi=[]; self.slots=[]
  self.bones={};self.parts={}
  self.bone('base',(0,0,0),None)
 def bone(self,name,pt=None,parent='base'):
  self.part=name
  if pt is not None:self.bones[name]=(V(pt),parent);self.parts[name]=[]
 def geo(self,v,f,col,material='stone',mult=None):
  if material not in self.slots:self.slots.append(material)
  i=self.slots.index(material)
  n=len(self.v);self.v.extend(v);self.f.extend(tuple(k+n for k in poly) for poly in f)
  self.parts[self.part].extend(range(n,n+len(v)))
  self.mi.extend([i]*len(f))
  rgba=color(col)
  if mult:self.cs.extend([(rgba[0]*s,rgba[1]*s,rgba[2]*s,1) for s in mult])
  else:self.cs.extend([rgba]*len(v))
 def finish(self,clips=None):
  if only and self.name not in only:return
  col=bpy.data.collections.new(self.name);scene.collection.children.link(col)
  mesh=bpy.data.meshes.new(self.name)
  mesh.from_pydata(self.v,[],self.f)
  mesh.update()
  for slot in self.slots:mesh.materials.append(materials[slot])
  mesh.polygons.foreach_set('material_index',self.mi)
  vc=mesh.color_attributes.new(name='Pigment',type='BYTE_COLOR',domain='POINT')
  vc.data.foreach_set('color',[v for rgba in self.cs for v in rgba])
  mesh.color_attributes.active_color=vc
  obj=bpy.data.objects.new(self.name,mesh)
  col.objects.link(obj)
  bpy.ops.object.select_all(action='DESELECT')
  if clips:
   rig=bpy.data.armatures.new(self.name+' • Bones')
   arm=bpy.data.objects.new(self.name+' • Motion',rig)
   col.objects.link(arm)
   bpy.context.view_layer.objects.active=arm;arm.select_set(True)
   bpy.ops.object.mode_set(mode='EDIT')
   for name,(head,parent) in self.bones.items():
    b=rig.edit_bones.new(name)
    b.head=head;b.tail=head+Z*.17;b.use_deform=True
    if parent:b.parent=rig.edit_bones[parent]
   bpy.ops.object.mode_set(mode='OBJECT')
   for name,idxs in self.parts.items():
    vg=obj.vertex_groups.new(name=name)
    if idxs:vg.add(idxs,1,'REPLACE')
   obj.parent=arm
   mod=obj.modifiers.new('Rigid skin','ARMATURE');mod.object=arm
   arm.animation_data_create()
   data=arm.animation_data
   bones=arm.pose.bones
   # Every joint has the same rest orientation, its local Y points up.
   rest=rig.bones['base'].matrix_local.to_quaternion()
   for clip,duration,steps,animate in clips:
    ac=bpy.data.actions.new(self.name+' / '+clip)
    data.action=ac
    for i in range(steps+1):
     frame=1+round(duration*i/steps);u=i/steps
     pose=animate(u,tau*u)
     for pb in bones:
      e=pose.get(pb.name,(0,0,0))
      q=rot(*e[:3])
      pb.rotation_quaternion=rest.inverted()@q@rest
      pb.location=rest.inverted()@V(e[3:6]) if len(e)>=6 else (0,0,0)
      pb.keyframe_insert('rotation_quaternion',frame=frame,group=pb.name)
      pb.keyframe_insert('location',frame=frame,group=pb.name)
    track=data.nla_tracks.new();track.name=clip
    strip=track.strips.new(clip,1,ac)
    strip.name=clip
    track.mute=clip!='Idle'
    data.action=None
   root=arm
  else:root=obj
  obj.select_set(True);bpy.context.view_layer.objects.active=root
  scene.frame_set(1)
  bpy.ops.export_scene.gltf(filepath=str(out/(self.name+'.glb')),export_format='GLB',use_selection=True,export_yup=True,export_vertex_color='ACTIVE',export_animations=bool(clips),export_animation_mode='NLA_TRACKS',export_merge_animation='NLA_TRACK',export_force_sampling=True,export_rest_position_armature=True,export_frame_range=False,export_optimize_animation_size=True,export_frame_step=2)
  print('made',self.name,tuple(round(x,3) for x in obj.dimensions),len(self.v),'vertices',sum(len(f)-2 for f in self.f),'triangles',flush=True)
  roots[self.name]=root
roots={}
def bone(*a):m.bone(*a)
def profile(pt,rings,col,mat='stone',n=8,q=None,angle=0,ell=(1,1),caps=True):
 # list of (z, radius, brightness)
 pt=V(pt);v=[];f=[];cs=[]
 for j,(z,r,b) in enumerate(rings):
  for i in range(n):
   a=angle+tau*i/n;p=V((r*cos(a)*ell[0],r*sin(a)*ell[1],z))
   v.append(pt+(q@p if q else p))
   cs.append(b)
   if j:
    k=(j-1)*n+i;l=(j-1)*n+(i+1)%n
    f.append((k,l,l+n,k+n))
 if caps:f.extend([tuple(reversed(range(n))),tuple(range(len(v)-n,len(v)))])
 m.geo(v,f,col,mat,cs)
def pipe(p,t,r,col,mat='stone',n=8,r2=None,bevel=0,angle=0):
 d=V(t)-V(p);L=d.length
 if not L:return
 if r2 is None:r2=r
 a=bevel
 rr=[(0,r,.76),(L,r2,1.)] if a<=0 else [(0,r*(1-a),.6),(L*a,r,.84),(L*(1-a),r2,1),(L,r2*(1-a),1.35)]
 profile(p,rr,col,mat,n,Z.rotation_difference(d),angle)
def gem(pt,r,h,col,mat='TeamGlow',n=6,q=None):
 profile(pt,[(-h*.5,r*.013,.46),(-h*.13,r,.86),(h*.145,r*.94,1.1),(h*.5,r*.01,1.46)],col,mat,n,q)
def orb(p,r,col,mat='stone',n=8,q=None,l=5):
 if type(r) in (int,float):r=(r,)*3
 profile(p,[(r[2]*(-cos(pi*k/l)),max(.03,sin(pi*k/l)),.63+.4*(1-cos(pi*k/l))) for k in range(l+1)],col,mat,n,q,0,(r[0],r[1]))
def box(p,d,col,mat='stone',q=None,b=.15):
 # octagonal chamfered prism; dimensions are full extents
 r=2**.5*.5;profile(p,[(-d[2]/2,r*(1-b),.65),(-d[2]*(.5-b),r,.83),(d[2]*(.5-b),r,1),(d[2]/2,r*(1-b),1.23)],col,mat,4,q,pi/4,d[:2]) if b else profile(p,[(-d[2]/2,r,.77),(d[2]/2,r,1.15)],col,mat,4,q,pi/4,d[:2])
def chain(pts,rs,col,mat='stone',n=6):
 # parallel-transported polygon tube
 pts=list(map(V,pts));v=[];f=[];cs=[];u=None
 if type(rs) in (float,int):rs=[rs]*len(pts)
 for j,p in enumerate(pts):
  direction=(pts[min(len(pts)-1,j+1)]-pts[max(0,j-1)]).normalized()
  if u is None:u=direction.orthogonal().normalized()
  else:u=(u-direction*u.dot(direction)).normalized()
  b=direction.cross(u)
  for i in range(n):
   a=tau*i/n
   v.append(p+(cos(a)*u+sin(a)*b)*rs[j]);cs.append(.7+.45*j/(len(pts)-1))
   if j:
    k=(j-1)*n+i;l=(j-1)*n+(i+1)%n;f.append((k,l,l+n,k+n))
 f.extend([tuple(reversed(range(n))),tuple(range(len(v)-n,len(v)))])
 m.geo(v,f,col,mat,cs)
def rim(p,r,b,col,mat='metal',n=24,q=None,start=0,end=tau,k=4):
 pts=[radial(start+(end-start)*i/n,r) for i in range(n+1)]
 chain([V(p)+(q@v if q else v) for v in pts],b,col,mat,k)
def strip(a,b,col,mat='stone',factors=(1,1),flip=False):
 v=[];cs=[];f=[]
 for i,(x,y) in enumerate(zip(a,b)):
  v.extend((x,y));cs.extend(factors)
  if i:
   k=2*i;poly=(k-2,k-1,k+1,k)
   f.append(poly[::-1] if flip else poly)
 m.geo(v,f,col,mat,cs)
def spike(p,t,r,col,mat='metal',n=5):
 pipe(p,t,r,col,mat,n,r*.012)
def fleur(p,t,width,col,mat='metal',thick=.35,axis=(0,0,1)):
 p=V(p);t=V(t);d=t-p
 w=d.cross(V(axis))
 if w.length<.01:w=X
 w=w.normalized()*width
 n=w.cross(d).normalized()*width*thick
 center=p+d*.38
 m.geo([p,center+w,center+n,center-w,center-n,t],[(0,1,2),(0,2,3),(0,3,4),(0,4,1),(5,2,1),(5,3,2),(5,4,3),(5,1,4)],col,mat,[.42,.82,1.24,.74,.66,1.42])
def sigil(p,r,col,mat='Spark',q=None):
 q=q or rot(0)
 for j in range(4):
  a=tau*j/4
  v=[V(p)+q@radial(a+ang,h*r) for ang,h in [(-pi/4,.2),(0,1 if j%2 else .72),(pi/4,.2),(0,0)]]
  m.geo(v,[(0,1,2,3)],col,mat)
def effects():
 Asset('fx-ring')
 for r,b,mat in [(1,.007,'Glow'),(.948,.013,'Spark'),(.913,.005,'Spark'),(.721,.009,'Glow'),(.46,.008,'Glow'),(.435,.004,'Glow'),(.32,.006,'Glow')]:
  rim((0,0,0),r,b,1.,mat,80)
 for j in range(12):
  a=j*tau/12
  pts=[radial(a+i*tau/12,r) for i,r in [(-.5,.935),(-.17,.824),(0,.701),(.17,.824),(.5,.935)]]
  chain(pts,.009,.93,'Spark',4)
  chain([radial(a+(i-.5)*pi/6,.91) for i in (.07,.37,.5,.63,.93)],[.001,.018,.028,.018,.001],1,'Glow',4)
  chain([radial(a+i*.044,r,.004) for i,r in [(-1,.78),(0,.73),(1,.78),(0,.84),(-1,.78)]],.006,1,'Glow',4)
  for i in range(5):
   aa=a+i*pi/30;pipe(radial(aa,.963),radial(aa,.99 if i else 1.044),.005,1,'Spark',4)
  sigil(radial(a,.872),.038,1,'Spark',rot(0,0,a))
  if j%2==0:
   chain([radial(a+i*pi/3,.697) for i in range(4)],.007,.84,'Glow',4)
   sigil(radial(a,.557),.083,.97,'Spark',rot(0,0,a))
  else:
   chain([radial(a+i*.147,r) for i,r in [(-1,.5),(0,.654),(1,.5)]],.009,.82,'Glow',4)
   gem(radial(a,.554),.025,.045,1,'Spark',4)
 for j in range(8):
  a=j*tau/8
  chain([radial(a+i*.26,r) for i,r in [(0,.073),(-1,.225),(0,.425),(1,.225),(0,.073)]],.008,.84,'Glow',4)
  fleur(radial(a,0),radial(a,.301),.04,.96,'Veil')
 sigil((0,0,0),.209,1)
 ring=[radial(i*tau/96,1) for i in range(97)]
 strip([p*.74 for p in ring],ring,.68,'Veil',(.05,1))
 m.finish()

 Asset('fx-slash')
 for r0,r1,b,o,z,mat in [(.41,.99,1.35,0,0,'Veil'),(.71,.967,1.32,0,.004,'Glow'),(.87,1.,1.46,0,.006,'Spark'),(.61,.655,1.03,-.17,-.015,'Glow'),(.77,.79,1.35,.04,.022,'Spark'),(.94,.96,1.55,.09,-.04,'Glow')]:
  ps=[];ts=[]
  for i in range(43):
   u=i/42;a=-pi/2+o+(u-.5)*2*b
   w=sin(pi*u)**.74
   ps.append(radial(a,r1-.04*(1-w),z))
   ts.append(radial(a,r1-(r1-r0)*w-.04*(1-w),z+.042*w))
  strip(ts,ps,1,mat,(.012 if mat=='Veil' else .26,1.))
 for j in range(22):
  a=-pi/2+rng.uniform(-1.3,1.3);r=rng.uniform(.76,1.09)
  fleur(radial(a+.072,r,rng.uniform(-.09,.08)),radial(a-.055,r+.016,.01),rng.uniform(.006,.016),1.,'Spark')
 m.finish()

 Asset('fx-bolt')
 orb((0,0,0),.153,1,'Spark',10)
 orb((0,.025,0),(.204,.273,.204),.9,'Veil',12)
 for i in range(5):
  a=tau*i/5
  pts=[V((cos(a-t*3)*r,t,sin(a-t*3)*r)) for t,r in [(-.117,.061),(0,.186),(.16,.171),(.34,.12),(.55,.11),(.89,.047),(1.1,.0)]]
  chain(pts,[.004,.035,.047,.033,.022,.012,.001],1.,'Glow' if i%2==0 else 'Spark',5)
 pipe((0,0,0),(0,1.1,0),.122,.9,'Glow',8,.001)
 rim((0,.04,0),.234,.011,1.,'Glow',20,rot(pi/2+.16,0,.39))
 m.finish()

 Asset('fx-arrow')
 pipe((0,.69,0),(0,-.39,0),.014,1,'Spark',8,.027)
 gem((0,-.362,0),.081,.49,1,'Glow',5,rot(pi/2))
 for i in range(3):
  a=tau*i/3
  def pt(r,t):return (cos(a)*r,t,sin(a)*r)
  chain([pt(.032,-.47),pt(.146,-.196),pt(.042,-.252)],[.003,.03,.005],1.,'Spark',4)
  strip([pt(.008,t) for t in [.21,.44,.65,.72]],[pt(r,t) for r,t in [(0,.19),(.091,.48),(.105,.75),(.011,.667)]],1.,'Glow')
  pipe(pt(.082,.45),pt(.1,.75),.01,1,'Spark',4,.003)
 pipe((0,-.3,0),(0,.75,0),.09,.74,'Veil',8,.01)
 m.finish()

 Asset('fx-pillar')
 for r,s,mat in [(.13,.045,'Spark'),(.21,.098,'Glow'),(.39,.21,'Veil'),(.91,.71,'Veil')]:
  profile((0,0,0),[(0,r,1),(.145,r*.75,.85),(.58,s,.54),(1,s*.86,.015)],1.,mat,n=24,caps=False)
 for j in range(8):
  a=tau*j/8
  pts=[radial(a+i*.165,.89-i*.018,i/22) for i in range(23)]
  chain(pts,[max(.001,.026*sin(pi*i/22)) for i in range(23)],1.,'Glow',4)
  h=rng.uniform(.24,.86)
  chain([radial(a,.89,0),radial(a,.86,.135),radial(a,.79,h)],[.013,.027,.001],1,'Spark',5)
  for i in range(3):
   gem(radial(a+i*.24,rng.uniform(.56,1),rng.uniform(.04,.69)),.029,rng.uniform(.024,.076),1.,'Spark',4)
 for z,r in [(.02,1),(.11,.79),(.92,.52)]:rim((0,0,z),r,.012,1,'Glow',40)
 m.finish()

 Asset('fx-ice')
 for j in range(20):
  rr=0 if not j else .24 if j<=6 else .56 if j<=13 else .76
  a=j*2.38996;l=(1 if not j else rng.uniform(.85,1.04))*(1-rr*.81)
  target=radial(a,rr*.42,l)
  p=radial(a,rr,-.056)
  q=Z.rotation_difference(target)
  r=.185*(1-rr*.46)
  profile(p,[(0,r*.78,.2),(l*.6,r,.56),(l*.78,r*.8,.84),(l*1.055,.003,1.15)],1.,'Glow',5,q)
  pipe(p,p+target*.93,r*.47,.9,'Spark',5,.001)
  for i in range(2):
   bp=radial(i*2.51,r*.96,l*.6)
   chain([p+q@V((bp.x*.8,bp.y*.8,0)),p+q@bp,p+q@Z*l*1.05],[.003,.01,.003],1.,'Spark',4)
 m.finish()

 Asset('fx-burst')
 for i in range(33):
  v=V((rng.uniform(-1,1),rng.uniform(-1,1),rng.uniform(-1,1))).normalized()
  t=v*rng.uniform(.36,1.06);r=rng.uniform(.014,.055)
  chain([t*.06,t*.35,t],[.002,r,.001],1,'Spark' if i%3==0 else 'Glow',4)
  if i%3:gem(v*rng.uniform(.46,.92),r*.6,r*2.95,1,'Spark',4,Z.rotation_difference(v))
 orb((0,0,0),.26,1.,'Spark')
 orb((0,0,0),.44,.8,'Veil')
 m.finish()

 Asset('fx-shield')
 # Truncated icosahedron -- each original face gives a hexagon.
 import bmesh
 bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=1,radius=1)
 for face in bm.faces:
  v=[x.co.copy() for x in face.verts];p=sum(v,V((0,0,0)))/3;pts=[]
  for i in range(3):
   for t in [.3333,.6667]:pts.append(v[i].lerp(v[(i+1)%3],t).normalized().lerp(p,.033))
  m.geo([p.normalized()]+pts,[(0,i+1,(i+1)%6+1) for i in range(6)],1.,'Veil',[.01]+[.45]*6)
  chain(pts+[pts[0]],.005,.69,'Glow',4)
  sigil(p.normalized(),.086,1,'Spark',Z.rotation_difference(p))
 bm.free()
 for s in [-1,1]:
  rim((0,0,s*.08),.995,.007,.93,'Glow',48)
 m.finish()

 Asset('fx-lightning')
 pts=[V((rng.uniform(-.053,.053),-i/16,rng.uniform(-.032,.032))) if i not in (0,16) else V((0,-i/16,0)) for i in range(17)]
 chain(pts,.009,1,'Spark',5);chain(pts,.022,.83,'Veil',5)
 for i in [0,3,5,9,11]:
  p=pts[i];s=-1 if i%3 else 1
  chain([p,p+V((s*.081,-.044,.025)),p+V((s*.068,-.13,.012)),p+V((s*.15,-.197,.034))],[.008,.007,.004,.001],.9,'Glow',4)
 m.finish()

def lantern(p,r):
 p=V(p);gem(p,r,r*2.52,.98,'TeamGlow')
 for s in [-1,1]:pipe(p+Z*(s*r*.64),p+Z*(s*r*.98),r*.75,gold,'metal',6,r*.36)
def prism(z,r,h,n):
 # Large crystals have independent facets: bright inner caustics, dark edges,
 # gold cage, alternating split cuts and a sharp glowing crown.
 high=Z*(z+h*.5);low=Z*(z-h*.5)
 for i in range(n):
  a=i*tau/n;b=(i+1)*tau/n
  p=radial(a,r,z-.13*h);q=radial(b,r,z-.13*h)
  u=radial(a,r*.94,z+.145*h);v=radial(b,r*.94,z+.145*h)
  mid=radial((a+b)*.5,r*.971,z+.004*h)
  for j,pts in enumerate([(p,q,mid),(q,v,mid),(v,u,mid),(u,p,mid)]):
   m.geo(pts,[(0,1,2)],1.,'TeamGlow' if j==1 else 'Team',[.64,.49,.96 if j%2 else .71])
  tip=radial((a+b)*.5,r*.599,z+.302*h)
  m.geo([u,v,tip],[(0,1,2)],.92,'Team',[.68,1.03,.83])
  m.geo([v,high,tip],[(0,1,2)],.92,'TeamGlow',[.466,1.01,.091])
  m.geo([tip,high,u],[(0,1,2)],1,'Team',[.493,.98,.95])
  m.geo([q,p,low],[(0,1,2)],1,'TeamGlow' if i%2 else 'Team',[.552,.887,.261])
  pipe(u,v,.013,1.,'TeamGlow',4)
def spire(nexus=False):
 """Sculpted jade lamp tower or a floating armillary heart over a lotus pool."""
 Asset('core' if nexus else 'tower')
 n=12 if nexus else 8
 R=2.38 if nexus else 1.42
 # Plinth, carved stone steps, gilded octagonal border and radial inscriptions.
 def stack(z,h,r1,r2,col,mat='stone',b=.1):
  pipe((0,0,z),(0,0,z+h),r1*R,col,mat,n,r2*R,b,pi/n)
 stack(-.065,.236,.994,1,'394c66')
 stack(.157,.101,.998,.986,gold,'metal',.13)
 stack(.231,.217,.96,.94,'a8c2cb')
 stack(.431,.11,.891,.88,'465774')
 stack(.525,.045,.861,.83,yellow,'metal',.0)
 stack(.552,.042,.78,.78,.6,'Team')
 for i in range(n):
  a=i*tau/n
  q=rot(0,0,a)
  box(radial(a,R*.947,.346),(.089,.28,.157),gold,'metal',q)
  box(radial(a,R*.97,.348),(.043,.148,.088),1.,'TeamGlow',q)
  box(radial(a,R*.845,.54),(.132,.102,.073),yellow,'metal',q)
 if not nexus:
  stack(.58,.286,.69,.502,navy)
  stack(.798,.13,.59,.572,gold,'metal')
  stack(.927,.981,.5,.46,.54,'Team')
  stack(.972,.099,.53,.531,.72,'TeamGlow')
  stack(1.55,.159,.495,.572,gold,'metal')
  stack(1.679,.42,.54,.685,navy)
  stack(1.879,.106,.645,.706,.98,'TeamGlow')
  for i in range(n):
   a=tau*i/n
   q=rot(0,0,a);r=lambda d,z:radial(a,d,z)
   box(r(.677,1.335),(.107,.39,.61),.98,'Team',q,.13)
   box(r(.734,1.357),(.055,.217,.22),gold,'metal',q@rot(pi/4),.21)
   box(r(.77,1.357),(.033,.109,.112),1.,'TeamGlow',q@rot(pi/4))
   if i%2==0:
    chain([r(.85,.531),r(.99,.756),r(.84,.931),r(.776,1.243),r(.933,1.72),r(1.175,1.98)],[.32,.23,.148,.095,.117,.043],gold,'metal')
    gem(r(1.02,.821),.103,.431,1.,'TeamGlow',5,q@rot(0,-.52))
   # Raised eaves with bright ridge caps and diagonal corner supports.
   a+=pi/n
   chain([r(.529,2.145),r(.976,2.313),r(1.376,2.365),r(1.51,2.596)],[.126,.118,.085,.012],yellow,'metal')
   chain([r(.861,1.792),r(1.144,2.06),r(1.32,2.321)],[.068,.106,.05],gold,'metal')
   if not i%2:lantern(r(1.365,2.112),.092)
  stack(2.037,.143,.769,.94,brown,'metal')
  stack(2.138,.142,.924,.973,gold,'metal')
  stack(2.25,.274,.966,.633,.86,'Team')
  stack(2.495,.105,.638,.581,yellow,'metal')
  stack(2.575,.099,.57,.537,navy)
  stack(2.646,.11,.471,.355,1.,'TeamGlow')
  for i in range(4):
   a=(i+.5)*pi/2
   r=lambda d,z:radial(a,d,z)
   chain([r(.447,2.593),r(.816,3.004),r(.969,3.497),r(.873,3.913),r(.634,4.167)],[.093,.156,.106,.073,.009],gold,'metal',6)
   chain([r(.542,2.699),r(.865,3.077),r(1.091,3.538),r(1.146,3.943)],[.054,.093,.076,.008],.99,'Team',5)
   gem(r(1.09,3.562),.083,.493,1.,'TeamGlow',5,rot(0,.35,a))
  bone('axis',(0,0,3.65))
  prism(3.665,.538,1.879,6)
  for i in range(6):
   a=tau*i/6
   chain([radial(a,.008,2.714),radial(a,.57,3.423),radial(a,.522,3.93),radial(a,.009,4.601)],[.016,.042,.034,.008],yellow,'metal',4)
  rim((0,0,3.6),.626,.054,gold,'metal',24,rot(.25))
  for i in range(4):
   gem(V((0,0,3.6))+rot(.25)@radial(i*pi/2,.622),.089,.286,.91,'Team',5)
 else:
  stack(.555,.22,.694,.617,navy)
  stack(.765,.1,.657,.675,yellow,'metal')
  stack(.845,.109,.545,.55,.94,'TeamGlow')
  for i in range(12):
   a=i*tau/12
   r=lambda d,z:radial(a,d,z)
   q=rot(0,0,a)
   # Lotus throne
   pipe(r(1.55,.567),r(1.998,.886),.29,gold,'metal',6,.04,.09)
   fleur(r(.68,.726),r(1.997,1.168),.36,.97,'Team',.58)
   fleur(r(.86,.937),r(2.05,1.22),.077,yellow,'metal',.83)
   if i%2:
    chain([r(1.49,.695),r(2.044,1.347),r(2.135,2.008),r(2.016,2.452),r(1.779,2.846)],[.245,.217,.145,.104,.014],gold,'metal')
    chain([r(1.56,.717),r(2.129,1.467),r(2.252,2.184),r(2.163,2.601)],[.165,.151,.124,.013],.89,'Team')
    gem(r(2.246,1.925),.146,.769,1,'TeamGlow',5)
    chain([r(1.587,1.176),r(1.839,1.629),r(1.808,2.186)],[.088,.074,.009],yellow,'metal')
  bone('axis',(0,0,3.233))
  prism(3.19,.932,3.483,8)
  for i in range(8):
   a=tau*i/8
   chain([radial(a,.021,1.457),radial(a,.943,2.746),radial(a,.884,3.695),radial(a,.006,4.942)],[.008,.057,.042,.016],yellow,'metal')
   if i%2==0:
    gem(radial(a+pi/8,.898,3.236),.177,.741,gold,'metal')
    gem(radial(a+pi/8,.987,3.236),.121,.457,.8,'Team')
  for i,z in enumerate([2.746,3.693]):rim((0,0,z),.899-i*.055,.05,gold,'metal',8)
  bone('halo',(0,0,3.1))
  for i in [-1,1]:
   q=rot(.815*i,0,.29)
   rim((0,0,3.1),1.586,.057,gold,'metal',48,q)
   rim((0,0,3.1),1.467,.018,1.,'TeamGlow',48,q)
   for j in range(8):
    p=V((0,0,3.1))+q@radial(j*pi/4,1.585)
    gem(p,.12,.34,1.,'TeamGlow',5,q@rot(0,pi/2,j*pi/4))
  for j in range(6):
   a=j*pi/3
   gem(radial(a,1.302,3.109),.136,.671,.92,'Team')
   gem(radial(a,1.302,3.58),.073,.159,yellow,'metal')
 def idle(t,a):
  return {'axis':(0,0,a,0,0,.087*sin(a)),'halo':(0,0,-a,0,0,-.09*sin(a))}
 m.finish([('Idle',180,24,idle)])

def soldier():
 Asset('soldier')
 bone('torso',(0,0,.51))
 for s in [-1,1]:
  bone('leg'+str(s),(s*.139,0,.48),'torso')
  pipe((s*.139,.01,.119),(s*.139,0,.485),.106,navy,'stone',6,.126)
  box((s*.139,-.048,.106),(.237,.343,.202),black,'stone',b=.17)
  box((s*.139,-.11,.179),(.206,.115,.089),gold,'metal')
  pipe((s*.139,0,.179),(s*.139,0,.303),.13,.68,'Team',6,.143)
  pipe((s*.139,0,.288),(s*.139,0,.329),.153,gold,'metal',6)
 bone('torso')
 profile((0,0,0),[(.316,.359,.74),(.523,.245,.98),(.748,.323,1),(.869,.229,1)],.72,'Team',8,ell=(1,.818))
 profile((0,0,0),[(.479,.282,.79),(.558,.281,1.1)],gold,'metal',8,ell=(1,.84))
 box((0,-.236,.535),(.146,.06,.155),yellow,'metal',rot(0,.78),0)
 for s in [-1,1]:
  box((s*.15,-.136,.704),(.322,.14,.202),.98,'Team',rot(0,-s*.29,s*.41))
  pipe((s*.289,-.104,.754),(0,-.244,.638),.031,yellow,'metal',4)
 bone('head',(0,-.024,.871),'torso')
 profile((0,-.029,0),[(.812,.209,.61),(.92,.273,.98),(1.091,.25,1.11)],black,'stone',8,angle=pi/8)
 for s in [-1,1]:
  box((s*.111,-.282,.974),(.14,.04,.058),1.,'TeamGlow',rot(0,-s*.29),0)
  box((s*.26,-.049,.94),(.102,.294,.325),.92,'Team',rot(0,-s*.16),.1)
  box((s*.272,-.057,.83),(.09,.277,.033),gold,'metal',rot(0,-s*.16),0)
 profile((0,0,0),[(1.045,.375,.81),(1.213,.259,1),(1.286,.109,1.18)],.89,'Team',8,angle=pi/8)
 pipe((0,0,1.005),(0,0,1.06),.389,gold,'metal',8,.376,angle=pi/8)
 pipe((0,0,1.242),(0,0,1.316),.166,gold,'metal',6,.093)
 chain([(0,-.307,.974),(0,-.357,1.151),(0,-.247,1.303)],[.015,.096,.011],yellow,'metal',5)
 gem((0,-.378,1.112),.049,.135,1.,'TeamGlow',4)
 chain([(0,0,1.269),(0,.145,1.401),(0,.294,1.366),(0,.51,1.145)],[.052,.121,.096,.012],.97,'Team',6)
 for s in [-1,1]:
  bone('arm'+str(s),(s*.306,0,.779),'torso')
  pipe((s*.289,0,.76),(s*.358,-.206,.563),.131,navy,'stone',6,.104)
  orb((s*.363,-.193,.575),.138,black,'stone',6,l=3)
  profile((s*.326,0,.716),[(-.035,.183,.87),(.098,.18,1),(.17,.087,1.18)],.92,'Team',6,rot(0,s*.29))
  pipe((s*.342,0,.657),(s*.342,0,.711),.194,yellow,'metal',6)
  if s==1:
   q=rot(pi/2,0,.19);p=V((.373,-.36,.6))
   profile(p,[(-.064,.326,.68),(.044,.344,1),(.078,.314,1.13)],gold,'metal',7,q,pi/2,(.837,1.152))
   profile(p,[ (.076,.282,.91),(.139,.138,1.2)],.93,'Team',7,q,pi/2,(.837,1.152))
   gem(p+q@Z*.128,.109,.394,gold,'metal',4)
   gem(p+q@Z*.189,.063,.206,1,'TeamGlow',4)
  else:
   p=V((-.376,-.219,.551));u=V((-.182,-.345,.921))
   bone('lance',p,'arm-1')
   pipe(p-u*.412,p+u*.526,.036,brown,'metal',6)
   pipe(p+u*.278,p+u*.369,.083,gold,'metal',6,.049)
   pipe(p-u*.424,p-u*.344,.024,yellow,'metal',6,.057)
   for j in [-1,1]:
    fleur(p+u*.29,p+u*.479+X*j*.169,.061,gold,'metal',.63,(0,1,0))
   gem(p+u*.576,.109,.544,ivory,'metal',4,Z.rotation_difference(u))
   gem(p+u*.559-Y*.074,.041,.263,.94,'TeamGlow',4,Z.rotation_difference(u))
 def pose(t,a,mode):
  l=sin(a);h=sin(pi*t)**2;run=mode=='Run';hit=mode=='Attack'
  swing=1.714*math.exp(-((t-.502)*6)**2)-.433*math.exp(-((t-.214)*8)**2)
  return {'torso':(.175*run+h*.26*hit,.039*l,(.123*l*run+.562*hit*h),0,-.156*hit*h,.024*l+.042*run*abs(l)),
          'head':(-.164+.069*cos(a)-.124*run,0,-hit*.386*h),
          'lance':(swing*hit+.173*run*l,0,0),
          **{'leg'+str(s):(-.793*s*l*run-.06*l,.09*s,0) for s in [-1,1]},
          **{'arm'+str(s):(.66*s*l*run+.065*l+(-.571*h if s==-1 else -.29*h)*hit,.09*s,0) for s in [-1,1]}}
 living(pose)
def living(f):
 m.finish([(name,frames,steps,lambda t,a,n=name:f(t,a,n)) for name,frames,steps in [('Idle',72,12),('Run',20,10),('Attack',24,12)]])
def caster():
 """A levitating celestial diviner wearing a porcelain fox mask."""
 Asset('caster')
 bone('torso',(0,0,.62))
 profile((0,0,0),[(.193,.347,.64),(.443,.253,.92),(.718,.214,1.),(.853,.257,1.14)],.9,'Team',9,ell=(1,.883))
 profile((0,0,0),[(.16,.362,.95),(.218,.346,1.06)],yellow,'metal',9,ell=(1,.9))
 profile((0,0,0),[(.114,.272,.73),(.179,.299,1.11)],.93,'TeamGlow',9,ell=(1,.9))
 for s in [-1,1]:
  box((s*.132,-.191,.387),(.073,.08,.401),ivory,'stone',rot(.195,-s*.285,.54*s),0)
  chain([(s*.221,-.016,.706),(s*.12,-.197,.654),(0,-.223,.562)],.044,gold,'metal',5)
  chain([(s*.17,.173,.731),(s*.397,.366,.438),(s*.416,.684,.359),(s*.329,.825,.447)],[.047,.117,.081,.009],.68,'Team',5)
  chain([(s*.217,.17,.64),(s*.459,.395,.386),(s*.46,.631,.415)],[.016,.035,.003],yellow,'metal',4)
  lantern((s*.346,.622,.462),.079)
 gem((0,-.247,.548),.093,.242,1,'TeamGlow',5)
 bone('head',(0,0,.863),'torso')
 orb((0,.022,1.026),(.362,.34,.32),.88,'Team',9,l=5)
 profile((0,0,.902),[(-.113,.312,.69),(-.092,.371,1),(-.021,.289,1.16)],ivory,'stone',8)
 profile((0,-.228,1.031),[(-.193,.049,.64),(-.067,.271,1),(.087,.258,1.19),(.216,.047,1.12)],ivory,'stone',8,angle=pi/8,ell=(1,.497))
 gem((0,-.351,.95),.039,.069,black,'stone',4)
 gem((0,-.365,1.135),.059,.162,.91,'Team',4)
 for s in [-1,1]:
  box((s*.117,-.347,1.039),(.156,.023,.049),navy,'stone',rot(0,-.436*s,.185*s),0)
  box((s*.142,-.346,.978),(.076,.016,.027),.93,'Team',rot(0,-.572*s),0)
  chain([(s*.11,-.305,1.116),(s*.233,-.256,1.228),(s*.329,-.175,1.435)],[.117,.11,.003],yellow,'metal',5)
  fleur((s*.136,-.337,1.139),(s*.316,-.211,1.381),.064,.76,'Team',.53,(0,-1,0))
  lantern((s*.332,-.036,.967),.065)
 pipe((0,0,1.288),(0,0,1.351),.163,gold,'metal',8,.135)
 gem((0,0,1.361),.088,.231,.97,'TeamGlow')
 rim((0,0,1.062),.44,.021,yellow,'metal',16,rot(pi/2),-.059,pi+.059)
 for s in [-1,1]:
  bone('arm'+str(s),(s*.196,0,.765),'torso')
  p=(s*.184,0,.77);t=(s*.314,-.226,.591)
  pipe(p,t,.115,.81,'Team',7,.151)
  pipe(t,(s*.319,-.281,.567),.165,yellow,'metal',7,.151)
  orb((s*.321,-.289,.575),.084,navy,'stone',6,l=3)
  if s==-1:
   pt=V((-.338,-.316,.543));d=V((-.19,-.075,.979))
   bone('staff',pt,'arm-1')
   pipe(pt-d*.412,pt+d*.498,.029,gold,'metal',6)
   gem(pt-d*.411,.052,.172,1.,'TeamGlow',4)
   chain([pt+d*.287,pt+d*.43-X*.128,pt+d*.536-X*.191,pt+d*.778-X*.143],[.049,.068,.062,.003],gold,'metal',5)
   chain([pt+d*.287,pt+d*.43+X*.128,pt+d*.536+X*.191,pt+d*.778+X*.143],[.049,.068,.062,.003],gold,'metal',5)
   gem(pt+d*.604,.117,.293,1.,'TeamGlow',6,Z.rotation_difference(d))
  else:
   gem((.459,-.341,.826),.069,.22,1.,'TeamGlow',4)
   rim((.459,-.341,.826),.119,.012,gold,'metal',8,rot(0,.456))
 def pose(t,a,mode):
  run=mode=='Run';hit=mode=='Attack';l=sin(a);h=sin(pi*t)**2
  wave=math.exp(-((t-.526)*6)**2)-.41*math.exp(-((t-.242)*9)**2)
  return {'torso':(.166*run+.054*l,-.132*l*run,-.114*l+.32*hit*h,0,0,.075*l+.142*hit*h),
          'head':(-.194-.086*l-.211*run,.076*cos(a),-.11*hit*h),
          'arm1':(-.19-.138*l-.55*hit*h,.072*cos(a),.147*l),
          'arm-1':(-.11+.157*l-.53*hit*h,-.131*cos(a),-.061*l),
          'staff':(1.646*hit*wave,0,0)}
 living(pose)

def siege():
 """Bronze guardian lion cannon on a wheeled cloud chariot."""
 Asset('siege')
 for s in [-1,1]:
  bone('wheel'+str(s),(s*.521,0,.409))
  r=lambda l:(s*l,0,.409)
  pipe(r(.35),r(.593),.411,navy,'stone',12,.411,.093)
  pipe(r(.55),r(.604),.384,gold,'metal',12)
  pipe(r(.588),r(.613),.307,.72,'Team',12)
  for i in range(8):
   a=i*pi/4
   pipe(r(.631),V(r(.631))+V((0,sin(a)*.32,cos(a)*.32)),.029,yellow,'metal',4)
  pipe(r(.597),r(.701),.146,gold,'metal',8,.129,.14)
  gem(r(.708),.094,.17,1.,'TeamGlow',6,rot(0,pi/2))
 bone('wagon',(0,0,.468))
 box((0,0,.451),(.994,1.211,.296),brown,'stone')
 box((0,0,.614),(1.001,1.194,.121),gold,'metal')
 box((0,-.043,.689),(.914,1.175,.161),.81,'Team')
 for s in [-1,1]:
  box((s*.379,-.08,.824),(.134,.681,.413),.971,'Team')
  box((s*.397,-.156,1.01),(.142,.416,.084),yellow,'metal')
  chain([(s*.411,.324,.671),(s*.531,.563,.972),(s*.573,.622,1.262)],[.117,.109,.014],gold,'metal',5)
  chain([(s*.421,-.421,.558),(s*.412,-.619,.48),(s*.261,-.782,.392)],[.106,.116,.009],gold,'metal',5)
  box((s*.227,-.667,.516),(.398,.119,.289),.76,'Team',rot(0,.121*s,.312*s))
 gem((0,-.763,.525),.102,.393,1,'TeamGlow',4)
 pole=V((.211,.535,.74))
 pipe(pole,pole+Z*.902,.031,yellow,'metal',6)
 gem(pole+Z*.907,.062,.249,1.,'TeamGlow',5)
 bone('banner',pole+Z*.56,'wagon')
 a=[pole+Z*.827,pole+V((.114,.278,.817)),pole+V((-.011,.546,.73)),pole+V((.153,.693,.784))]
 b=[p-Z*h for p,h in zip(a,[.331,.314,.24,.002])]
 strip(a,b,.992,'Team',(.9,.44))
 chain(a,.022,yellow,'metal',4);chain(b,.024,gold,'metal',4)
 gem(a[1]-Z*.157,.058,.189,1.,'TeamGlow',4)
 bone('cannon',(0,0,1),'wagon')
 q=rot(pi/2)
 profile((0,0,1.022),[(-.492,.158,.81),(-.334,.353,.68),(.114,.366,1),(.661,.309,1.07),(.818,.334,1.16)],.82,'Team',10,q)
 for y,r,d,col,mat in [(.374,.347,.066,gold,'metal'),(.22,.389,.092,gold,'metal'),(-.075,.392,.062,yellow,'metal'),(-.263,.379,.061,1.,'TeamGlow'),(-.671,.383,.194,gold,'metal'),(-.805,.293,.086,black,'stone'),(-.837,.238,.042,.92,'TeamGlow'),(-.856,.187,.041,black,'stone')]:
  pipe((0,y+d*.5,1.022),(0,y-d*.5,1.022),r,col,mat,10,r,.087)
 gem((0,-.876,1.022),.087,.147,1,'TeamGlow',6,q)
 for s in [-1,1]:
  box((s*.262,-.471,1.267),(.119,.36,.113),yellow,'metal',rot(0,-s*.21,s*.185))
  gem((s*.309,-.507,1.168),.066,.233,1.,'TeamGlow',5,q)
  chain([(s*.183,-.446,1.258),(s*.246,-.245,1.433),(s*.319,.102,1.534)],[.116,.087,.008],gold,'metal',6)
 for i in range(3):
  spike((0,.15-i*.18,1.332),(0,.29-i*.18,1.515+i*.057),.105,yellow,'metal')
 def pose(t,a,mode):
  run=mode=='Run';hit=mode=='Attack';h=math.exp(-((t-.365)*8)**2)*hit
  return {'wagon':(.019*sin(a)+.063*h,.037*sin(a)*run,0,0,.089*h,.048*run*abs(sin(a))),
          'cannon':(-.085+.031*sin(a)-.189*h,0,0,0,.246*h,0),
          'wheel1':(a*run,0,0),'wheel-1':(a*run,0,0),
          'banner':(.113*sin(a),0,.19*cos(a))}
 living(pose)

def golem():
 """A forest guardian with a tiny flowering peach tree sprouting out of its shoulder."""
 Asset('golem')
 shale='414f64';rock='788690';light='adc5b7';moss='78b746';deep='336e46';green='49f7b9'
 def stone(p,r,col,q=None):
  # Irregular, bevelled granite chunks
  if type(r) in (int,float):r=(r,)*3
  profile(p,[(-r[2],.614,.53),(-r[2]*.63,.997,.78),(r[2]*.556,1,1.19),(r[2]*.937,.717,1.26)],col,'stone',6,q,pi/6,(r[0],r[1]))
 def clump(pt,r):
  for i in range(8):
   a=i*2.4
   p=V(pt)+radial(a,r*.25)
   fleur(p,p+radial(a,r*rng.uniform(.47,1.31),r*rng.uniform(.29,1.495)),r*.196,[deep,moss,'bade5c'][i%3],'stone',.51)
 def shard(p,q,r):
  d=V(q)-V(p)
  pipe(p,V(p)+d*.71,r*.76,'228978','stone',5,r)
  pipe(V(p)+d*.64,q,r,green,'glow',5,.002)
  gem(V(p)+d*.26,r*1.14,r*.79,gold,'metal',6,Z.rotation_difference(d))
 bone('chest',(0,0,.86))
 stone((0,.042,.972),(.562,.403,.488),shale)
 stone((0,0,1.183),(.691,.463,.403),rock,rot(0,0,.138))
 stone((0,.108,1.379),(.608,.434,.254),moss)
 rim((0,-.411,1.231),.264,.076,shale,'stone',8,rot(pi/2))
 rim((0,-.46,1.231),.221,.028,gold,'metal',8,rot(pi/2))
 gem((0,-.475,1.229),.196,.424,green,'glow')
 for i in range(6):
  a=i*tau/6
  p=V((cos(a)*.319,-.403,1.25+sin(a)*.321))
  gem(p,.039,.129,green,'glow',4,rot(0,pi/2-a))
 clump((0,.29,1.56),.268)
 bone('head',(0,-.226,1.501),'chest')
 stone((0,-.197,1.654),(.406,.371,.362),shale)
 stone((0,-.263,1.903),(.406,.321,.158),rock)
 stone((0,-.261,1.976),(.372,.304,.096),moss)
 stone((0,-.487,1.514),(.246,.201,.112),light)
 for s in [-1,1]:
  stone((s*.157,-.545,1.791),(.244,.118,.097),light,rot(0,-s*.246,.086*s))
  stone((s*.286,-.4,1.581),(.094,.143,.197),rock,rot(0,s*.247))
  box((s*.128,-.583,1.684),(.153,.056,.074),green,'glow',rot(0,-s*.206))
  shard((s*.242,-.157,1.876),(s*.509,-.112,2.228),.123)
  clump((s*.276,-.121,2.021),.174)
 gem((0,-.589,1.84),.071,.245,gold,'metal',5)
 for s in [-1,1]:
  bone('leg'+str(s),(s*.286,0,.696),'chest')
  stone((s*.351,.037,.549),(.254,.273,.257),shale,rot(0,.116*s,-s*.267))
  stone((s*.407,-.04,.296),(.281,.291,.237),rock)
  stone((s*.407,-.125,.163),(.296,.434,.168),shale)
  stone((s*.411,-.24,.372),(.241,.149,.172),light)
  for j in range(3):stone((s*(.262+j*.149),-.413,.097),(.089,.132,.078),rock)
  clump((s*.565,-.031,.478),.112)
  bone('arm'+str(s),(s*.616,0,1.376),'chest')
  stone((s*.813,-.021,1.346),(.431,.441,.403),light,rot(.145,.291*s,.191))
  stone((s*.817,.021,1.566),(.449,.453,.241),rock,rot(.145,.233*s,-.37))
  stone((s*.832,.021,1.707),(.419,.419,.132),moss,rot(.145,.241*s,.219))
  clump((s*.986,-.166,1.754),.217)
  clump((s*.793,.159,1.847),.121)
  shard((s*.849,-.121,1.592),(s*1.324,-.166,1.989),.156)
  stone((s*.926,0,1.011),(.241,.253,.253),shale)
  bone('fist'+str(s),(s*.963,0,.976),'arm'+str(s))
  stone((s*1.009,-.181,.838),(.353,.388,.302),rock,rot(-.455,-s*.153))
  stone((s*1.057,-.278,.742),(.359,.314,.296),shale,rot(-.631,s*.111,.109))
  rim((s*.994,-.128,.995),.307,.041,gold,'metal',8,rot(-.488))
  rim((s*1.051,-.296,.735),.322,.029,green,'glow',8,rot(-.376))
  for j in range(3):stone((s*(.852+j*.192),-.474,.501),(.139,.189,.203),light if j!=1 else rock,rot(-.226))
  stone((s*.754,-.521,.613),(.139,.137,.188),rock,rot(-.359))
  if s==1:
   shard((.698,.019,1.567),(.878,.183,2.332),.139)
   shard((.861,.181,1.588),(1.258,.484,2.232),.138)
  else:
   p=V((-.808,.049,1.735))
   chain([p,p+V((-.039,0,.194)),p+V((.142,0,.363)),p+V((.128,0,.591))],[.096,.069,.041,.021],brown,'stone',5)
   for j in range(7):
    a=j*tau/7;t=p+radial(a,.247,.534+.075*cos(a*3))
    pipe(p+Z*.249,t,.036,brown,'stone',5,.009)
    orb(t,(.193,.189,.109),['ec819f','ec669f','fca7b1'][j%3],'stone',6,l=3)
   orb(p+Z*.653,(.317,.314,.153),'ffd0cf','stone',6,l=4)
 def pose(t,a,mode):
  run=mode=='Run';hit=mode=='Attack';l=sin(a);h=sin(pi*t)**2
  wind=hit*math.exp(-((t-.282)*6)**2);slam=hit*math.exp(-((t-.558)*7)**2)
  return {'chest':(.043*l+.131*run-.238*wind+.495*slam,.087*l*run,0,0,-.161*slam,.039*l+.098*run*abs(l)-.084*slam),
          'head':(-.131-.07*l-.096*run-.21*slam,.04*l,-.139*cos(a)),
          **{'leg'+str(s):(-.519*s*l*run-.021*l,.03*s,0) for s in [-1,1]},
          **{'arm'+str(s):(.428*s*l*run+.094*l-1.843*wind-.591*slam,-s*(.093+.21*wind),0) for s in [-1,1]},
          **{'fist'+str(s):(-.093*l-.366*wind+.246*slam,0,0) for s in [-1,1]}}
 living(pose)

def wolf():
 """Golden antlered spirit wolf, with a three-tail flame fan."""
 Asset('wolf')
 saffron='ee794a';chestnut='97334b';ruby='ed425c';pale='ffe9b9';blush='ffa66e';scarlet='bc294f'
 bone('chest',(0,0,.771))
 orb((0,.03,.781),(.345,.719,.413),saffron,'stone',10,l=6)
 orb((0,-.34,.821),(.407,.497,.498),pale,'stone',10,l=6)
 orb((0,.402,.78),(.323,.376,.313),chestnut,'stone',8,l=4)
 for s in [-1,1]:
  for i in range(6):
   p=V((.19*s,-.391+i*.073,.843+i*.039))
   fleur(p,p+V((s*.211,.371,.061+i*.019)),.128,[pale,blush,saffron,chestnut][i%4],'stone',.71,(1,0,0))
  for j in [-1,1]:
   front=j==-1
   x=s*(.251 if front else .205);y=-.39 if front else .434
   bone('leg'+str(s)+str(j),(x,y,.821),'chest')
   k=(x,y+.128,.419);f=(x,y-.077,.129)
   chain([(x,y,.855),(x,y+.027,.63),k,f],[.166,.184,.088,.085],saffron if front else chestnut,'stone',7)
   pipe(k,f,.093,chestnut if front else scarlet,'stone',6,.091,.09)
   pipe(k,V(k)+V((0,-.061,-.104)),.121,gold,'metal',6,.119)
   orb((x,y-.138,.099),(.132,.183,.103),pale,'stone',7,l=4)
   for i in [-1,0,1]:spike((x+i*.069,y-.201,.096),(x+i*.073,y-.341,.041),.043,black,'stone')
 for i in [-1,0,1]:
  bone('tail'+str(i),(0,.489,.845),'chest')
  pts=[(0,.395,.798),(.239*i,.691,.881),(.426*i,.925,.971),(.551*i,1.248-i*i*.105,1.168-i*i*.183),(.618*i,1.428-i*i*.145,1.486-i*i*.299),(.779*i,1.386-i*i*.327,1.667-i*i*.314)]
  chain(pts[:4],[.131,.156,.181,.217],ruby,'stone',8)
  chain(pts[3:],[.218,.123,.004],pale,'stone',8)
  fleur(V(pts[2])+Z*.047,V(pts[4])+Z*.201,.153,blush,'stone',.787)
 for i in range(3):fleur((0,-.433+i*.214,1.013),(0,-.042+i*.214,1.48-i*.143),.148,ruby,'stone',.589)
 bone('head',(0,-.481,1.008),'chest')
 orb((0,-.671,1.119),(.378,.328,.328),saffron,'stone',10,l=6)
 orb((0,-.818,1.011),(.274,.3,.175),pale,'stone',9,l=5)
 orb((0,-.912,1.031),(.199,.315,.143),pale,'stone',8,l=4)
 orb((0,-1.235,1.069),(.091,.063,.052),chestnut,'stone',7,l=3)
 gem((0,-1.,1.306),.076,.214,gold,'metal',5,rot(-.416))
 gem((0,-1.056,1.301),.046,.121,ruby,'glow',4)
 for s in [-1,1]:
  p=V((s*.227,-.589,1.232));d=V((s*.121,.067,.43))
  pipe(p,p+d,.172,scarlet,'stone',5,.008)
  fleur(p-Y*.144,p+d-Y*.021,.112,pale,'stone',.34,(0,1,0))
  chain([(s*.166,-.627,1.277),(s*.266,-.427,1.476),(s*.317,-.236,1.643),(s*.473,-.149,1.743)],[.091,.069,.051,.004],yellow,'metal',5)
  spike((s*.291,-.363,1.511),(s*.232,-.382,1.812),.047,yellow)
  for i in range(3):
   p=V((s*.229,-.824,1.194-i*.109))
   fleur(p,p+V((s*(.309-i*.043),.295,.16-i*.162)),.144,pale if i!=1 else blush,'stone',.729,(0,1,0))
  q=rot(0,-s*.316,s*.309)
  box((s*.203,-.943,1.166),(.191,.056,.069),chestnut,'stone',q)
  box((s*.212,-.975,1.154),(.105,.02,.023),'ffef76','glow',q,0)
  box((s*.205,-.916,1.247),(.283,.075,.079),pale,'stone',rot(.019,-s*.521,s*.323))
  for i in range(2):box((s*(.26+.049*i),-.923+i*.038,1.092),(.031,.031,.083),ruby,'stone',rot(0,.436*s,0),0)
  gem((s*.338,-.737,.862),.071,.211,gold,'metal',5)
 rim((0,-.517,.876),.401,.046,gold,'metal',12,rot(.615))
 gem((0,-.853,.664),.107,.227,ruby,'glow',5)
 def pose(t,a,mode):
  run=mode=='Run';hit=mode=='Attack';l=sin(a)
  crouch=hit*math.exp(-((t-.19)*8)**2);snap=hit*math.exp(-((t-.495)*7)**2)
  return {'chest':(.034*l+.179*l*run+.211*crouch+.01*snap,.039*l,.04*l,0,-.284*snap+.165*crouch,.029*l+.104*run*abs(l)-.078*crouch+.134*snap),
          'head':(-.164-.073*l-.196*l*run+.397*snap,.055*l,-.123*cos(a)),
          **{'leg'+str(s)+str(j):(-.533*s*l*run*j-.031*l+j*.521*snap,.039*s,0) for s in [-1,1] for j in [-1,1]},
          **{'tail'+str(i):(.139*sin(a+i*.75)-.233*run+.118*snap,.09*sin(a-i*.67),.212*cos(a+i*.63)) for i in [-1,0,1]}}
 living(pose)

def dragon():
 """Azure river sovereign. Pearlescent scales, deer antlers, finned wings and a hinged jaw."""
 Asset('dragon')
 depth='11245d';cyan='25d5cc';azure='2261b5';teal='087d9b';aqua='7bffe0';ice='c7fcf8'
 jade='178997';violet='513886';rose='b03b65'
 def scale(p,d,r,col,axis=(1,0,0),trim=False):
  p=V(p);d=V(d)
  fleur(p,p+d,r,col,'metal',.61,axis)
  if trim:
   v=V(axis).normalized()*.065
   fleur(p+d*.24+v,p+d*.93+v,r*.34,yellow,'metal',.48,axis)
 def claw(p,t,r):
  p=V(p);t=V(t)
  chain([p,p.lerp(t,.43)+Z*(r*.581),t],[r,r*.79,.004],ivory,'metal',6)
 bone('chest',(0,0,1.131))
 orb((0,.169,1.226),(.702,1.175,.732),azure,'stone',13,l=8)
 orb((0,-.49,1.496),(.741,.745,.745),teal,'stone',12,l=7)
 orb((0,-.131,1.073),(.563,1.087,.602),ice,'metal',12,l=5)
 for s in [-1,1]:
  for j in range(4):
   for k in range(4):
    p=V((s*(.604-.046*k*k/2),-.634+.343*j,1.052+.204*k))
    d=V((s*.147,.466,.216))
    scale(p,d,.176,[teal,cyan,azure,jade][(j+k)%4],(s,0,0),j==1 and k==2)
 for i in range(6):
  p=V((0,-.374+i*.291,2.19-i*.11))
  spike(p-Z*.187,p+V((0,.271,.359-i*.039)),.144,aqua,'metal',5)
  pipe(p-Z*.199,p,.16,gold,'metal',6,.132)
 # Jointed chest medallion and throat plates
 for i in range(4):
  p=V((0,-.984-i*.05,1.021+i*.147))
  chain([p+V((x,abs(x)*.39,abs(x)*.51)) for x in (-.516,-.232,0,.232,.516)],[.067,.128,.111,.128,.067],ice if i%2==0 else ivory,'metal',6)
  chain([p+V((x,abs(x)*.36-.077,abs(x)*.51-.066)) for x in (-.457,-.172,0,.172,.457)],.032,gold,'metal',5)
 for s in [-1,1]:
  for j in [-1,1]:
   fore=j==-1
   p=V((s*.49,j*.598,1.343 if fore else 1.209))
   elbow=p+V((s*.337,-j*.226,-.525))
   wrist=p+V((s*.371,j*.272,-p.z+.283))
   paw=wrist+V((0,-.113,-.097))
   n='leg'+str(s)+str(j)
   bone(n,p,'chest')
   chain([p,p.lerp(elbow,.38),elbow],[.383,.357,.195],azure,'stone',9)
   orb(elbow,.249,depth,'stone',7,l=4)
   for i in range(3):
    scale(p+V((.091*s,-.21,.249-i*.171)),(.29*s,.583,.16),.24,[azure,cyan,teal][i],(s,0,0),i==1)
   bone(n+'claw',elbow,n)
   pipe(elbow,wrist,.211,teal,'stone',8,.154,.119)
   for ratio,rr,h,col in [(.2,.236,.145,gold),(.39,.232,.139,azure),(.58,.221,.082,yellow),(.79,.195,.067,gold)]:
    pt=elbow.lerp(wrist,ratio)
    pipe(pt,pt+(wrist-elbow).normalized()*h,rr,col,'metal',8,rr*.91,.09)
   orb(paw,(.288,.311,.171),cyan,'stone',8,l=4)
   for i in [-1,0,1]:
    toe=paw+V((i*.156,-.136,-.012))
    orb(toe,(.122,.189,.122),teal,'stone',7,l=4)
    claw(toe,toe+V((i*.061,-.261,-.127)),.093)
 # Curved tail with layered ridge vanes and a trident-shaped fin.
 path=[V(p) for p in [(0,.798,1.235),(.131,1.308,1.004),(.264,1.877,.771),(.227,2.347,.841),(-.093,2.732,1.068),(-.592,2.737,1.417),(-.971,2.497,1.817)]]
 sizes=[.426,.336,.264,.211,.167,.119,.046]
 for i in range(3):
  bone('tail'+str(i),path[i*2],'chest' if not i else 'tail'+str(i-1))
  pts=path[2*i:2*i+3];rs=sizes[2*i:2*i+3]
  chain(pts,rs,azure if i%2==0 else teal,'stone',9)
  for j in range(2):
   d=pts[j+1]-pts[j]
   pipe(pts[j],pts[j]+d*.193,rs[j]*1.06,gold,'metal',8,rs[j]*1.016,.137)
   spike(pts[j]+Z*rs[j]*.64,pts[j]+Z*(rs[j]+.281-i*.04)+d*.661,.113-i*.02,aqua,'metal')
   for s in [-1,1]:
    scale(pts[j]+X*s*rs[j]*.57,d*.71+V((s*.261,.123,.117)),.129-.02*i,cyan,(0,0,1))
 for s in [-1,1]:scale(path[-2],(-.493+s*.29,-.341,.85),.214,cyan,(0,1,0))
 scale(path[-2],(-.755,-.39,1.063),.151,yellow,(0,1,0))
 # Folded wing panels. Two-tone membranes drape between individually tapered golden finger bones.
 for s in [-1,1]:
  p=V((s*.465,.059,1.63));n='wing'+str(s)
  bone(n,p,'chest')
  elbow=V((s*1.048,.341,2.57))
  wrist=V((s*1.868,.133,3.299))
  chain([p,p.lerp(elbow,.381),elbow,elbow.lerp(wrist,.412),wrist],[.25,.229,.146,.177,.128],teal,'metal',8)
  for j in range(3):
   scale(p.lerp(elbow,.29*j),(.61*s,-.19,.566),.209,[gold,azure,cyan][j],(0,1,0))
  chain([p-Y*.111,elbow-Y*.122,wrist-Y*.091],[.092,.046,.071],yellow,'metal',5)
  spike(elbow,elbow+V((.05*s,-.183,.471)),.127,gold)
  spike(wrist,wrist+V((.234*s,-.225,.289)),.149,yellow)
  gem(wrist-Y*.106,.125,.405,aqua,'glow',6,rot(0,.453*s))
  endpoints=[V((s*x,y,z)) for x,y,z in [(2.934,.833,2.542),(2.891,1.733,1.941),(2.296,2.229,1.571),(1.48,2.315,1.303),(.689,1.703,1.047),(.452,.739,1.431)]]
  spines=[]
  for j,t in enumerate(endpoints):
   base=wrist if j<4 else elbow if j==4 else p
   mid=base.lerp(t,.504)+V((.131*s,.189,.117))
   spines.append([base,mid,t])
   chain([base,mid,t],[.107-j*.009,.063,.009],gold if j in (0,3) else teal,'metal',6)
   chain([base+Z*.076,mid+Z*.043,t],[.022,.027,.003],aqua,'glow',4)
   if j<4:
    pipe(mid.lerp(t,.562),mid.lerp(t,.696),.065,gold,'metal',7,.047)
    spike(mid.lerp(t,.793),t+(t-mid)*.081,.055,yellow,'metal')
  for j in range(5):
   a,b=spines[j:j+2]
   start=a[0].lerp(b[0],.5)
   mid=a[1].lerp(b[1],.5)+V((0,.014,-.218))
   end=a[2].lerp(b[2],.5).lerp(start,.157)
   stripe=[start,mid,end]
   for edge in [a,b]:
    # Triangular first face when the roots converge.
    k=[start,mid,end]+edge
    faces=[(1,2,5,4),(0,1,4) if j<3 else (0,1,4,3)]
    m.geo(k,faces,cyan if j%2==0 else '49bada','stone',[.21,.58,.96,.41,.82,1.16])
   chain([a[2],end,b[2]],[.021,.044,.016],aqua,'metal',5)
   chain([start,mid,end],[.049,.037,.006],azure,'metal',5)
   gem(end.lerp(mid,.341),.052,.171,ice,'glow',4,Z.rotation_difference(end-mid))
 # Hinged neck, layered cheek fins and crown.
 neck=V((0,-.68,1.608))
 bone('neck',neck,'chest')
 chain([neck,neck+V((0,-.167,.383)),neck+V((0,-.479,.77))],[.596,.492,.411],teal,'stone',11)
 for j in range(4):
  p=neck+V((0,-.489-j*.073,.079+j*.157))
  chain([p+V((x,abs(x)*.283,abs(x)*.306)) for x in (-.333,-.173,0,.173,.333)],.103,ivory,'metal',7)
 for s in [-1,1]:
  for j in range(4):
   p=neck+V((s*.296,-.282-j*.123,j*.167+.129))
   scale(p,(.347*s,.702,.224),.226,[azure,jade,cyan,teal][j],(s,0,0),j==2)
 h=V((0,-1.276,2.481))
 bone('head',h,'neck')
 orb(h,(.571,.624,.521),azure,'stone',12,l=7)
 orb(h+V((0,-.411,-.063)),(.426,.534,.273),teal,'stone',9,l=5)
 orb(h+V((0,-.802,-.069)),(.349,.299,.213),cyan,'stone',9,l=5)
 orb(h+V((0,-.737,-.237)),(.326,.336,.097),depth,'stone',8,l=4)
 for s in [-1,1]:
  p=h+V((.308*s,.029,.274))
  antlers=[p,p+V((s*.189,.31,.326)),p+V((s*.251,.605,.573)),p+V((s*.477,.798,.879)),p+V((s*.419,1.011,1.057))]
  chain(antlers,[.168,.136,.088,.051,.009],gold,'metal',7)
  for j in range(2):
   attach=antlers[j+1]
   chain([attach,attach+V((s*(.132-j*.164),.001,.251)),attach+V((s*(.081-j*.219),.137,.417))],[.082,.05,.003],yellow,'metal',6)
  pipe(p,p.lerp(antlers[1],.276),.184,ice,'metal',8,.164)
  # Pearl ears, mane
  for i in range(5):
   p=h+V((s*.282,-.191,.383-i*.165))
   scale(p,(s*(.382+.081*sin(i)),.802,.647-.228*i),.239,[aqua,cyan,teal,azure,ice][i],(s,0,0),i==1)
  for i in range(3):
   p=h+V((s*.303,-.435,.273-i*.179))
   scale(p,(s*(.393-.057*i),.394,.261-i*.163),.164,[gold,ice,cyan][i],(s,0,0))
  eye=h+V((s*.336,-.485,.087))
  q=rot(-.19,-s*.317,.531*s)
  orb(eye,(.188,.068,.106),depth,'stone',8,q,l=4)
  orb(eye+V((s*.018,-.039,.004)),(.133,.041,.067),'ffd64e','glow',7,q,l=4)
  gem(eye+V((s*.019,-.077,0)),.027,.13,depth,'stone',4,q)
  chain([h+V((s*.074,-.581,.14)),eye+V((0,-.028,.128)),h+V((s*.574,-.143,.419))],[.057,.099,.022],yellow,'metal',6)
  spike(h+V((s*.154,-.884,.059)),h+V((s*.19,-.919,.21)),.044,ivory)
  orb(h+V((s*.131,-1.015,.04)),(.066,.071,.041),depth,'stone',6,l=4)
  chain([h+V((s*.196,-.895,-.126)),h+V((s*.527,-1.022,-.162)),h+V((s*.891,-.921,-.311)),h+V((s*1.066,-.673,-.213)),h+V((s*1.127,-.642,.028))],[.047,.035,.024,.017,.003],yellow,'metal',5)
  for i in range(3):
   p=h+V((s*(.214+.032*i),-.923+i*.137,-.186))
   spike(p,p+V((s*.026,.028,-.177+i*.024)),.055,ivory)
 scale(h+V((0,-.661,.206)),(0,.795,.526),.248,gold,(0,0,1))
 gem(h+V((0,-.446,.393)),.137,.42,aqua,'glow',5,rot(-.947))
 bone('jaw',h+V((0,-.311,-.23)),'head')
 p=h+V((0,-.701,-.396))
 orb(p,(.347,.439,.123),ice,'metal',9,l=5)
 orb(p+Z*.077,(.286,.353,.069),rose,'stone',8,l=4)
 for s in [-1,1]:
  claw(p+V((s*.286,-.099,0)),p+V((s*.34,-.043,.207)),.058)
  for j in range(3):scale(p+V((s*.079,j*.13-.155,-.066)),(s*.14,.201,-.329),.079,ice,(s,0,0))
 gem(p+V((0,-.18,-.297)),.104,.221,aqua,'glow',6)
 def pose(t,a,mode):
  run=mode=='Run';hit=mode=='Attack';l=sin(a)
  up=math.exp(-((t-.286)*6)**2)*hit;strike=math.exp(-((t-.536)*7)**2)*hit
  return {'chest':(.033*l+.071*l*run-.151*up+.194*strike,.038*l*run,0,0,-.229*strike,.057*l+.119*run*abs(l)+.053*up),
          'neck':(-.069*l-.316*up+.377*strike,.046*l,.098*cos(a)),
          'head':(-.169+.064*l+.189*up-.218*strike,.027*l,-.091*cos(a)),
          'jaw':(.048+.083*l+.602*up-.059*strike,0,0),
          **{'leg'+str(s)+str(j):(-.481*s*l*run*j-.048*l+j*.212*strike,.058*s,0) for s in [-1,1] for j in [-1,1]},
          **{'leg'+str(s)+str(j)+'claw':(.257*s*cos(a)*run*j-.051*l,0,0) for s in [-1,1] for j in [-1,1]},
          **{'wing'+str(s):(.043*l,s*(.103+.174*l+.241*run*cos(a)-.274*up+.359*strike),-.077*s*cos(a)) for s in [-1,1]},
          **{'tail'+str(j):(.109*sin(a-.78*j)-.049*run,.028*cos(a),.141*cos(a-.739*j)) for j in range(3)}}
 living(pose)

def titan():
 """Obsidian furnace idol: split hooves, ram's crown, engraved forge hammer."""
 Asset('titan')
 obs='261e3c';slate='3a3558';steel='615b76';coal='160e23';iron='79526d'
 brass='d8833a';fire='ff591b';heat='ffce53';blood='8e1639';red='da2a39'
 def vent(p,d,r,q=None):
  p=V(p);d=V(d)
  box(p,d,fire,'glow',q,.061)
  box(p+V((0,-.013,0)),(d.x*.776,d.y,d.z*.36),heat,'glow',q,.039)
 def tusk(points,rs,col=brass):
  points=list(map(V,points));chain(points,rs,col,'metal',8)
  for i in range(len(points)-2):
   p=points[i];t=points[i+1]
   pipe(p.lerp(t,.649),p.lerp(t,.802),rs[i]*.969,yellow,'metal',8,rs[i]*.946,.059)
 def shard(p,d,r):
  p=V(p);d=V(d)
  q=Z.rotation_difference(d)
  h=d.length
  profile(p,[(0,r,.46),(.463*h,.919*r,.92),(.749*h,.688*r,1.2),(h,.011*r,1.32)],red,'stone',5,q)
  pipe(p+d*.637,p+d*1.005,r*.822,fire,'glow',5,.007)
  pipe(p+d*.836,p+d*1.007,r*.369,heat,'glow',5,.006)
 def clasp(p,r,q=None):
  p=V(p);q=q or rot(0)
  u=q@(-Y)
  pipe(p,p+u*.173*r,r,brass,'metal',8,r*.879,.148)
  pipe(p+u*.138*r,p+u*.217*r,r*.726,coal,'metal',8,r*.627)
  gem(p+u*.22*r,r*.529,r*1.489,fire,'glow',4,q)
  gem(p+u*.464*r,r*.261,r*.822,heat,'glow',4,q)
 bone('spine',(0,0,1.364))
 profile((0,.071,0),[(.949,.66,.43),(1.47,.768,.68),(1.829,.732,.89),(2.387,1.081,1.12),(2.691,.873,1.44)],slate,'stone',10,angle=pi/10,ell=(1,.707))
 orb((0,-.166,2.237),(1.112,.696,.685),obs,'stone',12,l=6)
 # Magma vents and ribbed chest armor.
 for s in [-1,1]:
  for j in range(3):
   q=rot(0,-s*.369,s*.393)
   box((s*(.463+j*.06),-.56-j*.091,1.731+j*.191),(.681,.214,.217),steel if j!=1 else slate,'metal',q,.213)
   vent((s*(.441+j*.058),-.679-j*.09,1.707+j*.192),(.527,.048,.048),1,q)
  chain([(s*.231,-.87,2.109),(s*.537,-.859,2.306),(s*.822,-.671,2.657),(s*.934,-.41,2.807)],[.091,.099,.138,.047],brass,'metal',6)
  box((s*.607,-.643,2.403),(.704,.364,.456),obs,'metal',rot(0,-s*.449,.381*s),.239)
  for j in range(3):
   shard((s*(.407+j*.163),.213,2.364),(.573*s,.664,.982-j*.145),.178)
 clasp((0,-.847,2.181),.379)
 rim((0,-.883,2.179),.441,.043,gold,'metal',8,rot(pi/2))
 for i in range(8):
  a=tau*i/8
  gem((cos(a)*.409,-.932,2.181+sin(a)*.411),.036,.124,fire,'glow',4,rot(0,pi/2-a))
 profile((0,0,1.349),[(-.184,.849,.57),(-.117,.91,.89),(.129,.891,1.03),(.193,.793,1.21)],brass,'metal',10,angle=pi/10,ell=(1,.741))
 pipe((0,0,1.308),(0,0,1.439),.896,blood,'stone',10,.873)
 for i in range(8):
  a=tau*i/8
  p=radial(a,.827,1.357)
  box(p,(.233,.229,.249),gold,'metal',rot(pi/4,0,a))
  gem(radial(a,.961,1.348),.081,.216,fire,'glow',4)
 for j in [-1,0,1]:
  q=rot(.147,-.273*j,.527*j)
  p=V((.451*j,-.763+.155*j*j,1.061))
  box(p,(.421,.147,.667),blood,'stone',q)
  for i in [-1,1]:
   chain([p+q@V((i*.161,-.089,z)) for z in [.302,-.147,-.281]],.027,yellow,'metal',4)
  gem(p+q@V((0,-.094,.018)),.083,.257,brass,'metal',4,q)
 # Cloven armored feet.
 for s in [-1,1]:
  bone('leg'+str(s),(s*.491,.018,1.249),'spine')
  p=V((s*.481,.106,1.223));k=V((s*.669,-.123,.713));ank=V((s*.726,.034,.381))
  pipe(p,k,.354,obs,'stone',8,.392,.167)
  pipe(k,ank,.369,slate,'metal',8,.294,.094)
  profile(ank,[(-.23,.391,.68),(-.183,.411,.96),(-.012,.359,.947),(.157,.399,1.1)],obs,'metal',8,angle=pi/8)
  pipe(ank-Z*.174,ank-Z*.077,.411,brass,'metal',8,.373,.092)
  box(k+V((.052*s,-.245,.028)),(.619,.346,.537),steel,'metal',rot(.219,0,-.116*s),.223)
  clasp(k+V((.068*s,-.432,.029)),.188)
  tusk([k+V((.189*s,-.095,.077)),k+V((.386*s,-.146,.208)),k+V((.475*s,-.118,.438))],[.131,.084,.003])
  for j in [-1,1]:
   toe=ank+V((.212*j,-.237,-.195))
   box(toe,(.427,.751,.379),coal,'stone',rot(.046,0,.092*j),.129)
   box(toe+V((0,-.057,.112)),(.386,.639,.184),slate,'metal',rot(.148,0,.092*j),.182)
   vent(toe+V((0,-.369,.022)),(.277,.052,.049),1)
 # Thick collar, engraved mask, bull nose and curling double horns.
 bone('head',(0,-.329,2.539),'spine')
 h=V((0,-.414,2.951))
 orb(h,(.628,.576,.585),slate,'stone',11,l=7)
 box(h+V((0,-.401,-.041)),(.976,.457,.669),coal,'metal',rot(.046),.193)
 box(h+V((0,-.599,-.141)),(.514,.288,.33),steel,'metal',rot(-.13),.189)
 box(h+V((0,-.522,-.351)),(.689,.279,.233),obs,'metal',b=.199)
 for i in range(5):
  box(h+V(((i-2)*.097,-.675,-.334)),(.031,.031,.148-i%2*.042),fire,'glow',rot(0,.054*(2-i)),.114)
 rim(h+V((0,-.789,-.278)),.184,.037,yellow,'metal',16,rot(pi/2))
 for s in [-1,1]:
  box(h+V((s*.114,-.744,-.121)),(.082,.037,.063),coal,'stone',rot(0,s*.27),.137)
  eye=h+V((s*.231,-.625,.083));q=rot(0,-s*.369,s*.156)
  box(eye,(.291,.091,.127),fire,'glow',q)
  box(eye-Y*.049,(.214,.026,.063),heat,'glow',q)
  box(eye+V((0,-.014,.127)),(.627,.219,.205),brass,'metal',q,.223)
  spike(eye+V((s*.167,0,.107)),eye+V((s*.492,.221,.425)),.117,steel)
  box(h+V((s*.438,-.432,-.133)),(.229,.419,.558),slate,'metal',rot(-.151,.276*s,.233*s),.199)
  tusk([h+V((s*.301,-.565,-.371)),h+V((s*.382,-.744,-.213)),h+V((s*.35,-.815,.021))],[.106,.074,.003],ivory)
  pts=[h+V((s*x,y,z)) for x,y,z in [(.371,.036,.121),(.637,.091,.358),(.941,.108,.583),(1.143,-.037,.588),(1.308,-.239,.418),(1.272,-.573,.321),(1.071,-.714,.401),(.979,-.764,.567)]]
  tusk(pts,[.233,.231,.196,.181,.142,.099,.057,.003],obs)
  for i in [1,2,3,4,5]:
   p=pts[i];t=pts[i+1];rr=[0,.237,.201,.183,.144,.098][i]
   pipe(p,p.lerp(t,.156),rr,fire,'glow',8,rr*.934)
  shard(h+V((.249*s,.137,.245)),(.113*s,.11,.568),.151)
 gem(h+V((0,-.586,.242)),.173,.604,brass,'metal',4)
 gem(h+V((0,-.712,.249)),.087,.292,fire,'glow',4)
 shard(h+V((0,.024,.38)),(0,.146,.581),.233)
 # Lamellar shoulders, clawed gauntlet and hammer hand.
 for s in [-1,1]:
  p=V((1.032*s,-.006,2.356));k=V((1.421*s,-.063,1.832));hand=V((1.521*s,-.708 if s<0 else -.461,1.421 if s<0 else 1.219))
  bone('arm'+str(s),p,'spine')
  pipe(p,k,.417,blood,'stone',9,.324)
  orb(k,(.377,.342,.369),coal,'stone',8,l=5)
  for i in range(3):
   center=p+V((s*(.31-i*.105),0,-.083+.213*i))
   q=rot(.069,.283*s,0)
   profile(center,[(-.192,.576,.65),(-.131,.616,.782),(.113,.556,1.02),(.18,.376,1.172)],slate if i!=1 else obs,'metal',8,q,pi/8,(1,.911))
   pipe(center-q@Z*.139,center-q@Z*.066,.633,brass if i!=1 else fire,'metal' if i!=1 else 'glow',8,.618,.09,pi/8)
  for i in range(5):
   a=i*.831
   pp=p+V((s*(.115+.213*sin(a)),.333*cos(a),.429-.166*sin(a)))
   shard(pp,(s*(.282+.439*sin(a)),.253*cos(a),.644-.178*sin(a)),.178)
  clasp(p+V((s*.291,-.56,.069)),.211)
  bone('fist'+str(s),k,'arm'+str(s))
  d=hand-k
  pipe(k,hand,.397,slate,'metal',8,.298,.164)
  for t,rr,col in [(.163,.419,brass),(.369,.383,coal),(.574,.371,fire),(.712,.373,brass)]:
   pipe(k+d*t,k+d*(t+.129),rr,col,'glow' if col==fire else 'metal',8,rr*.984,.093)
  box(hand,(.669,.649,.6),obs,'stone',rot(.186,0,.089*s),.177)
  for j in [-1,0,1]:
   kn=hand+V((j*.184,-.276,-.047))
   box(kn,(.187,.281,.417),steel,'metal',rot(-.176),.146)
   spike(kn+V((0,-.083,-.126)),kn+V((0,-.188,-.322)),.065,brass)
  box(hand+V((-.276*s,-.18,.119)),(.208,.386,.203),iron,'metal',rot(.121,.297*s),.121)
  if s>0:
   for j in range(3):
    pp=k+d*(j*.227+.186)+X*.216
    shard(pp,(.467,0,.268),.153)
  else:
   bone('maul',hand,'fist-1')
   q=rot(.238,-.223,-.083)
   def H(x,y,z):return hand+q@V((x,y,z))
   pipe(H(0,0,-.967),H(0,0,1.337),.092,coal,'stone',9,.115)
   for i in range(10):
    v=-.948+i*.238
    pipe(H(0,0,v),H(0,0,v+.091),.136,brass,'metal',8,.137,.155)
   gem(H(0,0,-1.03),.161,.481,fire,'glow',5,q)
   box(H(0,0,1.207),(.972,1.347,.971),slate,'metal',q,.173)
   box(H(0,0,1.211),(1.064,.414,1.057),obs,'metal',q,.116)
   # Tang, mirrored anvils, flanges and glowing double strike faces.
   for j in [-1,1]:
    box(H(0,j*.382,1.209),(.981,.12,.985),fire,'glow',q,.097)
    box(H(0,j*.606,1.211),(1.061,.207,1.067),brass,'metal',q,.121)
    box(H(0,j*.758,1.207),(1.176,.226,1.177),coal,'metal',q,.161)
    ring=H(0,j*.862,1.211);mq=q@rot(pi/2)
    rim(ring,.398,.056,fire,'glow',8,mq)
    for k2 in [-1,1]:
     box(H(0,j*.889,1.211),(.091,.036,.642),heat,'glow',q@rot(0,k2*pi/4))
     spike(H(k2*.396,j*.556,1.598),H(k2*.729,j*.589,1.871),.134,gold)
    clasp(H(j*.531,0,1.213),.348,q@rot(0,0,j*pi/2))
   gem(H(0,0,1.762),.141,.379,fire,'glow',5,q)
 def pose(t,a,mode):
  run=mode=='Run';hit=mode=='Attack';l=sin(a)
  wind=hit*math.exp(-((t-.266)*7)**2);slam=hit*math.exp(-((t-.553)*8)**2)
  return {'spine':(.035*l+.146*run-.184*wind+.298*slam,.046*l*run-.089*wind,.074*l-.269*wind+.465*slam,0,-.191*slam,.051*l+.09*run*abs(l)-.073*slam),
          'head':(-.166-.061*l-.114*run-.21*slam,.017*l,-.119*cos(a)-wind*.217+.261*slam),
          'leg-1':(.457*l*run-.103*slam,0,0),'leg1':(-.457*l*run+.061*slam,0,0),
          'arm-1':(.31*l*run+.057*l-.831*wind+.129*slam,.067+.222*wind,.092*slam),
          'arm1':(-.384*l*run-.037*l+.069*wind-.258*slam,-.039-.297*wind,0),
          'fist-1':(-.051*l-.298*wind+.198*slam,0,0),
          'fist1':(.073*l-.233*wind,0,.147*slam),
          'maul':(.048*cos(a)+.275*wind+1.203*slam,.036*sin(a),-.063*l)}
 living(pose)

def workshop():
 """Gather exported models into a native, animated Blender display scene.
 The asset positions, editorial NLA arrangement and preview materials below are
 intentionally applied after GLB export so each file has a neutral transform.
 """
 bpy.ops.object.select_all(action='DESELECT')
 scene.frame_end=180
 scene.timeline_markers.new('Idle',frame=1)
 scene.timeline_markers.new('Run',frame=73)
 scene.timeline_markers.new('Attack',frame=133)
 slots={
  'dragon':(-7.57,5.011,0),'tower':(-2.76,4.53,0),'core':(1.927,4.804,0),'titan':(7.427,4.771,0),
  'golem':(-7.681,-.941,0),'wolf':(-3.7,-1.236,0),'soldier':(-.18,-1.13,0),'caster':(3.327,-1.126,0),'siege':(7.133,-1.092,0),
 }
 fx=['ring','slash','bolt','arrow','shield','lightning','ice','burst','pillar']
 for i,n in enumerate(fx):slots['fx-'+n]=((i-4)*2.398,-5.103,.7 if n in ('bolt','arrow','shield','lightning','burst') else .184)
 for name,root in roots.items():
  root.location=slots[name];root.rotation_euler.z=-slots[name][0]*.033
  if root.type=='ARMATURE':
   root.data.display_type='STICK'
   for track in root.animation_data.nla_tracks:
    strip=track.strips[0]; track.mute=False
    strip.extrapolation='NOTHING'
    start,count={'Idle':(1,1),'Run':(73,3),'Attack':(133,2)}[track.name]
    strip.frame_start=start;strip.repeat=count
    if track.name=='Idle' and name not in ('tower','core'):strip.frame_end=73
    if track.name=='Run':strip.frame_end=133
    if track.name=='Attack':strip.frame_end=181
  else:
   # Reusable demonstrations of the spell shapes. The game aligns these to
   # individual targets and times the effects with combat events.
   item=name[3:]
   if item=='lightning':root.rotation_euler.z=pi/2;root.location.x-=.79
   if item=='arrow' or item=='bolt':root.rotation_euler.z=1.11
   orig=root.rotation_euler.z;p=root.location.copy()
   for f in range(0,181,3):
    u=(f%60)/60;a=u*tau
    phase=sin(a);sz=1
    root.location=p
    root.rotation_euler.z=orig
    if item=='ring':root.rotation_euler.z=orig+f*tau/180
    if item=='slash':root.rotation_euler.z=orig+.725*phase;sz=.92+.167*phase
    if item=='burst':sz=.74+.292*cos(a*2)
    if item=='arrow' or item=='bolt':
     root.location=p+V((.224*phase,0,.114*cos(a*2)));sz=1.09+.143*phase
    if item=='lightning':root.rotation_euler.x=.295*phase;sz=1.59+.083*cos(a*7)
    if item=='shield':root.rotation_euler.z=orig-f*tau/180;sz=.835+.059*phase
    root.scale=(sz,sz,(1.361+.253*phase if item=='ice' else 1.88+.382*phase if item=='pillar' else sz))
    for data_path in ('rotation_euler','location','scale'):root.keyframe_insert(data_path=data_path,frame=f+1)
   root.animation_data.action.name=name+' / Preview'
 # Build render-friendly vertex materials and a second color layer for
 # displaying faction tints in solid mode without compiling shaders.
 colors={}
 for slot,ma in materials.items():
  nodes=ma.node_tree.nodes
  links=ma.node_tree.links
  p=nodes.get('Principled BSDF')
  factor=p.inputs['Base Color'].default_value[:]
  if slot in ['Spark','Glow','Veil']:
   factor=(*lin({'Spark':'defaff','Glow':'36cfff','Veil':'1e74c7'}[slot]),1)
   p.inputs['Emission Color'].default_value=factor
   p.inputs['Alpha'].default_value={'Spark':1,'Glow':.79,'Veil':.17}[slot]
  colors[ma.name]=factor
  mix=nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY'
  mix.inputs[0].default_value=1;mix.inputs[1].default_value=factor;mix.location=(-365,230)
  vc=nodes.new('ShaderNodeVertexColor');vc.layer_name='Pigment';vc.location=(-623,171)
  links.new(vc.outputs['Color'],mix.inputs[2]);links.new(mix.outputs['Color'],p.inputs['Base Color'])
 for name,root in roots.items():
  obj=bpy.data.objects[name]
  mesh=obj.data;col=mesh.color_attributes
  factors=[colors[ma.name] for ma in mesh.materials]
  vv=[None]*len(mesh.vertices)
  for face in mesh.polygons:
   f=factors[face.material_index]
   for vi in face.vertices:vv[vi]=f
  data=col['Pigment'].data
  cs=[v*(vv[i][j] if vv[i] else 1) for i,p in enumerate(data) for j,v in enumerate(p.color[:])]
  view=col.new(name='Workshop',domain='POINT',type='BYTE_COLOR')
  view.data.foreach_set('color',cs);col.active_color=view
 # Lighting and neutral display stage for one-click renders
 studio=bpy.data.collections.new('Atelier • camera and lights');scene.collection.children.link(studio)
 floor=bpy.data.meshes.new('Display floor')
 floor.from_pydata([(-200,-200,-.088),(200,-200,-.088),(200,200,-.088),(-200,200,-.088)],[],[(0,1,2,3)])
 obj=bpy.data.objects.new('Display floor',floor);studio.objects.link(obj)
 obj.hide_set(True)
 floor.materials.append(mat('Navy enamel','10192e',.12,.72))
 # Turned brass dividers live on a separate, non-exported display layer.
 tray=mat('Inlaid brass','a47a47',.61,.44)
 lacquer=mat('Lacquer','243356',.39,.47)
 ink=mat('Blue enamel','263858',.08,.64)
 for name,r in zip(['dragon','tower','core','titan','golem','wolf','soldier','caster','siege'],[2.089,1.767,2.498,2.139,1.694,1.511,1.287,1.281,1.463]):
  x0,y0,z0=slots[name]
  for i,(rad,ma,z) in enumerate([(r,ink,-.025),(r-.03,tray,-.019),(r-.059,lacquer,-.016),(r-.147,tray,-.013),(r-.156,ink,-.011)]):
   n=64;vs=[(x0+cos(a*tau/n)*rad,y0+sin(a*tau/n)*rad,z) for a in range(n)]
   base=bpy.data.meshes.new('Atelier')
   base.from_pydata(vs,[],[tuple(range(n))])
   layer=bpy.data.objects.new('Atelier / '+name+' / '+str(i+1),base);base.materials.append(ma)
   studio.objects.link(layer);layer.hide_set(True)
 scene.world=bpy.data.worlds.new('Starfall sky')
 scene.world.color=(.253,.331,.51)
 for nm,xyz,power,col in [('Dawn',(-7,-12,17),3650,(1,.86,.74)),('Sky',(11,-4,14),2050,(.711,.839,1)),('Rim',(1,11,10),3100,(.721,.831,1))]:
  data=bpy.data.lights.new(nm,'AREA');data.energy=power;data.size=9;data.color=col
  l=bpy.data.objects.new(nm,data);studio.objects.link(l);l.location=xyz;l.rotation_euler=(-V(xyz)).to_track_quat('-Z','Y').to_euler()
 data=bpy.data.cameras.new('Overview');data.type='ORTHO';data.ortho_scale=24.1
 camera=bpy.data.objects.new('Overview',data);studio.objects.link(camera);scene.camera=camera
 center=V((0,.446,1.167));camera.location=(.075,-31.8,24.68)
 orientation=(center-camera.location).to_track_quat('-Z','Y');camera.rotation_euler=orientation.to_euler()
 scene.render.resolution_x=1920;scene.render.resolution_y=1080
 scene.render.engine='CYCLES';scene.cycles.samples=24;scene.cycles.use_denoising=True
 scene.render.film_transparent=False
 scene.render.filepath='//units-preview.png'
 scene.frame_set(1)
 for area in bpy.context.screen.areas:
  if area.type!='VIEW_3D':continue
  sp=area.spaces.active
  sp.overlay.show_overlays=False
  sp.shading.type='SOLID'
  sp.shading.light='STUDIO'
  sp.shading.color_type='VERTEX'
  sp.shading.show_cavity=True
  sp.shading.cavity_type='WORLD'
  sp.shading.background_type='VIEWPORT'
  sp.shading.background_color=(.024,.04,.085)
  rv=sp.region_3d;rv.view_perspective='ORTHO';rv.view_location=center;rv.view_distance=15.4;rv.view_rotation=orientation
 note=bpy.data.texts.new('使用说明')
 note.write("""星阙战纪 · 战场单位与法术模型
按空格预览动作。时间线 1–72 帧待机，73–132 帧移动，133–180 帧攻击。
防御塔与核心旋转展示 180 帧。最前排展示九种法术。
游戏按交战距离和范围控制法术模型的朝向、尺寸、颜色与消散时间。
在非线性动画编辑器中可独立编辑 Idle、Run 与 Attack 动作。
Pigment 为原始顶点色，Workshop 为工作台预览色。Team 和 TeamGlow 材质接受阵营配色。
本场景按展示用途排列。执行同目录 units.py 可重新构建全部模型和独立 GLB。
""")
 bpy.ops.wm.save_as_mainfile(filepath=str(here/'units.blend'),compress=True)
if __name__=='__main__':
 effects()
 spire();spire(True);soldier();caster();siege()
 golem();wolf();dragon();titan()
 if not only:workshop()
