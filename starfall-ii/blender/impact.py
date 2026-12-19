"""Starfall II / the six schools of celestial magic
Blender 5.2. Build with blender -b --factory-startup -P impact.py
The UV layer encodes heat and coverage. The in-game shader maps heat through
the caster's palette. Every effect is a single batched mesh, including glow.
"""
from pathlib import Path
import bpy,math,random
from mathutils import Vector as V,Euler
from math import tau,pi,sin,cos,sqrt
here=Path(__file__).resolve().parent
out=here.parent/'public'/'models'
out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
sc=bpy.context.scene
sc.view_settings.view_transform='Standard';sc.frame_start=1;sc.frame_end=120
sc.render.fps=30;sc.render.engine='CYCLES';sc.cycles.samples=8
rng=random.Random(193);un=rng.uniform
X,Y,Z=V((1,0,0)),V((0,1,0)),V((0,0,1))
O=V((0,0,0))
def P(a,r,z=0):return V((cos(a)*r,sin(a)*r,z))
def rot(x=0,y=0,z=0):return Euler((x,y,z)).to_quaternion()
def mix(a,b,t):return a*(1-t)+b*t
def frac(i,n):return i/max(1,n-1)
def palette(a,b,c,d,e):
 def convert(rgb):return tuple((int(rgb[i:i+2],16)/255)**2.2 for i in (0,2,4))
 return list(map(convert,[a,b,c,d,e]))
sun=palette('46111c','e32d0e','ff7d12','fff073','fffcf0')
frost=palette('132573','1376eb','35d7ff','b6fbff','ffffff')
storm=palette('1a0a4c','4e1be6','ae49ff','f89fff','fffaff')
jade=palette('07312c','068375','24e19f','ccfb98','ffffe0')
moon=palette('230944','9131df','ff4fbc','ffbbdc','fff6fe')
ember=palette('4e1410','cc3316','ff9a17','ffe67c','ffffee')
def uvColor(pal,uv):
 h,a=uv;s=min(3.9999,max(0,h*4));i=int(s)
 return tuple(mix(x,y,s-i) for x,y in zip(pal[i],pal[i+1]))+(max(0,min(1,a)),)
mats={};objects={}
def material(name):
 if name in mats:return mats[name]
 ma=bpy.data.materials.new(name);nd=ma.node_tree.nodes;links=ma.node_tree.links
 n=nd.get('Principled BSDF');vc=nd.new('ShaderNodeVertexColor');vc.layer_name='Spectral';vc.location=(-411,174)
 links.new(vc.outputs['Color'],n.inputs['Base Color'])
 n.inputs['Roughness'].default_value=.39
 ma.diffuse_color=(.88,.91,1,1)
 mats[name]=ma;return ma
class Mesh:
 def __init__(self,name,pal):
  global m
  m=self;self.n=name;self.pal=pal;self.v=[];self.f=[];self.uv=[]
 def poly(self,v,data):
  n=len(self.v);self.v.extend(v)
  uv=data if isinstance(data,list) else [data]*len(v)
  assert(len(v)==len(uv))
  self.uv.extend(uv)
  for i in range(1,len(v)-1):self.f.append((n,n+i,n+i+1))
 def end(self):
  name='impact-'+self.n
  data=bpy.data.meshes.new(name);data.from_pydata(self.v,[],self.f);data.update()
  vc=data.color_attributes.new(name='Spectral',type='BYTE_COLOR',domain='POINT')
  vc.data.foreach_set('color',[val for uv in self.uv for val in uvColor(self.pal,uv)])
  data.color_attributes.active_color=vc
  # UV0: heat ramp and alpha. Blender exporter flips V to glTF convention.
  uv=data.uv_layers.new(name='Heat and coverage')
  uv.data.foreach_set('uv',[val for f in self.f for i in f for val in [self.uv[i][0],1-self.uv[i][1]]])
  ob=bpy.data.objects.new(name,data);sc.collection.objects.link(ob)
  data.materials.append(material('Spectral'))
  bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob
  bpy.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),export_format='GLB',use_selection=True,export_vertex_color='NONE',export_normals=False,export_materials='EXPORT',export_animations=False,export_texcoords=True,export_yup=True)
  objects[self.n]=ob
  print('Exported',name,len(self.f),'triangles')
def poly(ps,h=.8,a=1):m.poly(ps,(h,a))
def band(p,q,h=.85,a=1,h2=None,a2=None,fall=None):
 n=len(p)
 for i in range(n-1):
  f0=f1=1
  if fall is not None:f0=fall(i/(n-1));f1=fall((i+1)/(n-1))
  k=h2 if h2!=None else h;b=a2 if a2!=None else a
  m.poly([p[i],p[i+1],q[i+1],q[i]],[(h,a*f0),(h,a*f1),(k,b*f1),(k,b*f0)])
def stroke(points,w,h=.9,a=1,normal=Z,soft=0):
 ps=list(map(V,points));n=len(ps)
 A=[];B=[]
 for i,p in enumerate(ps):
  tangent=ps[min(n-1,i+1)]-ps[max(0,i-1)]
  u=tangent.cross(normal).normalized();d=w if isinstance(w,(int,float)) else w[i]
  A.append(p+u*d);B.append(p-u*d)
 if soft:
  band(A,ps,h,0,h,a);band(ps,B,h,a,h,0)
 else:band(A,B,h,a)
def line(p,q,w,h=.9,a=1,normal=Z,soft=0):stroke([p,q],w,h,a,normal,soft)
def circle(r,w,h=.9,a=1,z=0,n=64,o=O,start=0,end=tau,q=None):
 def pts(R):
  return [o+Z*z+(q@P(mix(start,end,i/n),R) if q else P(mix(start,end,i/n),R)) for i in range(n+1)]
 band(pts(r-w),pts(r+w),h,a)
def disk(p,r,h=.56,a=.39,n=32,q=None):
 pts=[p+(q@P(i*tau/n,r) if q else P(i*tau/n,r)) for i in range(n+1)]
 for j in range(n):m.poly([p,pts[j],pts[j+1]],[(h,a),(h,0),(h,0)])
def glowline(p,q,w,h=.62,a=.57,normal=Z):
 line(p,q,w*3,h*.67,a*.44,normal,1);line(p,q,w,h,a,normal,1);line(p,q,w*.139,.97,a,normal)
def shard(p,t,w,h=.63,a=.95,normal=Z):
 u=(t-p).cross(normal).normalized()*w
 c=mix(p,t,.401)
 m.poly([p,c+u,t,c],[(h*.32,a*.6),(h*.81,a),(min(1,h*1.39),a),(h,a)])
 m.poly([p,c,t,c-u],[(h*.64,a*.52),(h*.74,a),(min(1,h*1.41),a),(h*.39,a)])
def star(p,r,h=1,a=1,q=None,stretch=1):
 for i in range(4):
  v=P(i*pi/2,1)
  if i%2==0:v*=stretch
  u=P((i+1)*pi/2,.1)
  if q:v=q@v;u=q@u
  m.poly([p,p+u*r,p+v*r,p-u*r],[(1,a),(h,a),(h,0),(h,a)])
def rune(p,r,theta,h=.93,a=.93):
 def at(i,j):return p+P(theta,r*i)+P(theta+pi/2,r*j)
 stroke([at(i,j) for i,j in [(-.81,0),(-.09,.327),(.451,0),(-.09,-.327),(-.81,0)]],.047*r,h,a)
 line(at(.127,0),at(1,0),r*.042,h,a)
 for s in [-1,1]:stroke([at(i,j*s) for i,j in [(-.78,.19),(-.279,.523),(.431,.293),(.543,.38)]],.039*r,h,a)
def spectrum():
 Mesh('seal',storm)
 disk(O,.988,.014,.23)
 for r,w,h,a in [(1,.006,.757,.9),(.972,.021,.31,.39),(.942,.003,.923,.94),(.834,.007,.84,.9),(.807,.003,.77,.9),(.694,.004,.469,.85),(.296,.008,.58,.78)]:
  circle(r,w,h,a,n=96)
 for j in range(12):
  a=j*pi/6
  arc=[P(a+tau*i/288,.911,.002) for i in range(-12,13)]
  stroke(arc,[.027*sin(i*pi/24)**.61 for i in range(25)],.28,.66)
  for i in range(-4,5):
   t=a+i*.056;line(P(t,.97),P(t,1.004 if i%2 else 1.022),.005,.82,.92)
  rune(P(a,.887,.005),.061,a,.94)
  for s in [-1,1]:
   stroke([P(a+s*t,r,.008) for t,r in [(.019,.818),(.123,.732),(.194,.718),(.247,.736)]],.004,.79,.85)
   stroke([P(a+s*t,r,.011) for t,r in [(.071,.847),(.149,.897),(.203,.889)]],.005,.96,.9)
  if j%2:
   star(P(a,.781,.01),.083)
   line(P(a,.324),P(a,.656),.008,.5,.69)
   continue
  for s in [-1,1]:
   ps=[P(a+t*s,r,.006) for t,r in [(0,.771),(.211,.533),(.222,.454),(.115,.343),(0,.32)]]
   stroke(ps,[.008,.006,.007,.005,.002],.733,.79)
   stroke([P(a+t*s,r,.01) for t,r in [(0,.966),(.105,.841),(.176,.799)]],[.003,.009,.002],.96,.903)
  rune(P(a,.531,.012),.194,a)
  shard(P(a,.789,.014),P(a,1.082,.014),.03,.76)
  star(P(a,.99,.021),.131,.96,.985,rot(z=a))
 for s in [-1,1]:
  stroke([P(.12+s*pi/6+j*tau/3,.71,.012) for j in range(4)],.005,.89,.66)
 m.end()
 Mesh('shock',sun)
 for r,w,h,a in [(.89,.003,.84,.661),(.963,.011,.78,.85),(1,.004,.818,.92)]:
  circle(r,w,h,a,n=80)
 band([P(i*tau/80,.728) for i in range(81)],[P(i*tau/80,.967) for i in range(81)],.125,0,.617,.33)
 for j in range(23):
  a=un(0,tau);r=un(.95,1.06);length=un(.11,.78)
  stroke([P(a+i*.067,r,.005) for i in range(10)], [sin(i*pi/9)*un(.003,.012) for i in range(10)],un(.55,.94),.83)
  line(P(a,1),P(a,1+length*.32),[.012,.001],un(.63,.96),un(.48,.93))
 m.end()
 Mesh('flare',sun)
 # Lens flare lies in the vertical plane. It always faces the camera.
 for r,h,a in [(1,.211,.33),(.51,.456,.613),(.193,.736,.96),(.091,1,1)]:
  disk(O,r,h,a,32,rot(pi/2))
 star(O,.471,.98,.99,rot(pi/2),2.89)
 star(O,.327,.94,.82,rot(pi/2,0,pi/4),1)
 for j in range(10):
  p=P(un(0,tau),un(.051,.312));p=V((p.x,0,p.y))
  star(p,un(.032,.145),.938,un(.48,.93),rot(pi/2))
 m.end()
 Mesh('burst',sun)
 for i in range(37):
  p=P(i*2.399,un(.462,1.27),un(-.33,.765));l=un(.12,.691);w=un(.009,.043)
  u=V((p.z,.213,-p.x)).normalized();r=un(.29,.913)
  c=p*(1-l)
  stroke([c,mix(c,p,.787),p],[.004,w*1.71,.003],r,.56,Y,1)
  stroke([c,mix(c,p,.702),p],[.001,w*.539,.002],max(.76,r),.98,Y)
  shard(p,p+p*un(.018,.146),w*.572,un(.73,1),.949,Y)
  if i%3==0:star(p,.1,.98,.934,rot(pi/2))
 for i in range(18):
  a=i*tau/18
  p=P(a,un(.2,.57),un(-.1,.188))
  shard(p*.382,p,un(.009,.023),.933,.92,Y)
 m.end()
 Mesh('rift',jade)
 # Scorch and fracturing stone. A thin core of cooling light between dark lips.
 disk(O,1.024,.001,.56)
 for j in range(13):
  a=j*tau/13+un(-.09,.09);l=un(.631,1.123)
  ps=[P(a+un(-.136,.136),l*(i*.161+.071)) for i in range(7)]
  w=[.02,.048,.037,.029,.024,.015,.001]
  stroke(ps,w,.003,.97)
  stroke([p+Z*.002 for p in ps],[b*.513 for b in w],.49,.996)
  stroke([p+Z*.004 for p in ps],[b*.21 for b in w],.87,.947)
  for i in [2,4]:
   s=1 if (j+i//2)%2 else -1;t=ps[i]
   branch=[t,t+P(a+s*.713,.104),t+P(a+s*.562,.196),t+P(a+s*.689,.315)]
   stroke(branch,[.018,.019,.013,.001],.008,.883)
   stroke(branch,[.008,.009,.006,.001],.673,.893)
  for i in range(6):
   p=P(a+un(-.211,.211),un(.47,1.02))
   shard(p,p+P(a,un(.061,.19)),un(.009,.029),.052,.966)
 m.end()
def blade():
 Mesh('blade',sun)
 # Foreground-facing broadsword. The engraved ridge runs from the point to its sunstone.
 def A(x,z,y=0):return V((x,y,z))
 for side in [-1,1]:
  def B(x,z,y=0):return A(x*side,z,y)
  shape=[(0,0),(.35,.912),(.529,3.697),(.672,4.075),(.417,4.482)]
  rail=[B(x,z) for x,z in shape];ridge=[B(x*.132,z,-.173*x) for x,z in shape]
  band(rail,ridge,.74,1,.241 if side<0 else .429,1)
  band([B(x*.93,z,-.012) for x,z in shape],rail,1,.99,.871,.98)
  band([B(x*.65,z,-.047) for x,z in shape],[B(x*.33,z,-.129) for x,z in shape],.619,.87,.882,.912)
  band(ridge,[A(0,z,-.164) for _,z in shape],.241,.996,.99,.98)
  stroke([B(x*1.061,z,.022) for x,z in shape],[.004,.211,.218,.263,.149],.436,.84,Y,1)
  # Two tiers of curved phoenix plumage, with individual filigree cuts.
  for j in range(4):
   ps=[B(x*(1-.123*j),z-j*.235,-.15-j*.034) for x,z in [(.176,4.421),(.66,4.818),(1.42,4.876),(1.926,5.404),(2.079,5.816)]]
   low=[p-Z*k for p,k in zip(ps,[.251,.298,.315,.191,.001])]
   band(ps,low,.971,.99,.246,.98)
   band([mix(p,q,.389) for p,q in zip(ps,low)],low,.614,1,.151,.99)
   stroke(ps,[.041,.046,.038,.039,.009],.916,.96,Y)
   stroke(low,[.021,.041,.036,.021,.003],.115,.915,Y)
  stroke([B(x,z,-.119) for x,z in [(.379,3.039),(.677,3.623),(.944,4.092),(1.178,4.928)]],[.014,.094,.126,.011],.791,.982,Y)
  for i in range(9):
   x=un(.51,1.07);z=un(.819,4.417);length=un(.43,1.541)
   ps=[B(x+.113*sin(i+k*.7),z+k*length/8,.118) for k in range(9)]
   stroke(ps,[sin(k*pi/8)*un(.041,.106) for k in range(9)],.658,.662,Y)
  # Superheated trail in the negative space behind the hilt
  stroke([B(.473,.628,.116),B(.522,3.369,.116),B(.421,5.851,.116),B(.339,7.672,.116)],[.208,.627,.483,.025],.433,.7,Y,1)
  for i in range(5):
   z=1.7+i*.449
   stroke([B(.03,z,-.192),B(.166,z+.194,-.192),B(.078,z+.291,-.192)],[.016,.031,.012],.997,.999,Y)
 for r,w,h in [(.714,.044,.196),(.638,.031,.977),(.523,.103,.282),(.438,.023,.969)]:
  circle(r,w,h,.982,o=A(0,4.462,-.373),q=rot(pi/2),n=32)
 disk(A(0,4.462,-.358),.684,.112,.996,32,rot(pi/2))
 star(A(0,4.462,-.411),.749,1,1,rot(pi/2))
 shard(A(0,3.931,-.451),A(0,5.006,-.451),.217,.874,1,Y)
 stroke([A(0,4.796),A(0,5.142),A(0,6.144)],[.269,.158,.123],.164,.988,Y)
 for j in range(6):
  z=5.096+.177*j;line(A(-.165,z,-.124),A(.168,z+.063,-.124),.033,.864,.99,Y)
 shard(A(0,5.938),A(0,6.865),.282,.711,.99,Y)
 star(A(0,6.342,-.1),.398,.998,1,rot(pi/2))
 m.end()
 Mesh('cut',moon)
 # Offset racing edges, pointed brush stroke and ricochet fragments.
 for r1,r2,start,end,h,a,k in [(.39,.91,-1.69,1.189,.247,.13,.78),(.533,.938,-1.551,1.318,.246,.07,.86),(.683,.962,-1.737,1.467,.303,.83,.77),(.879,.991,-1.612,1.521,.728,.953,.99),(.951,1.003,-1.479,1.301,.986,.992,.976),(.633,.676,-1.078,.69,.941,.33,.181),(.97,1.102,-1.278,1.44,.571,.761,.182)]:
  A=[];B=[]
  for j in range(45):
   t=j/44;s=sin(pi*t)**.719
   a0=-pi/2+mix(start,end,t);r=r2-.162*t
   A.append(P(a0,r-s*(r2-r1),.12*(t-.5)));B.append(P(a0,r,.122*(t-.5)))
  band(A,B,h,a,k,.981 if r2<1.05 else 0,lambda t:min(1,sin(t*pi)*2.942))
 for j in range(31):
  a=un(-2.767,-.35);r=un(.613,1.065);l=un(.048,.321)
  shard(P(a,r,un(-.11,.085)),P(a-l,r+.054,un(-.092,.16)),un(.004,.016),un(.31,.993))
 m.end()
 Mesh('ignition',sun)
 for j in range(26):
  a=j*2.4;h=un(.27,1.01);r=un(.45,1.063)
  def flame(u):return P(a+.31*u+.037*sin(u*8),r*(.629+.44*u+.096*sin(u*7)),h*u)
  p=[flame(i/9) for i in range(10)]
  w=[(.023+.062*sin(i*pi/9))*(1-i*.085) for i in range(10)]
  stroke(p,[v*2.284 for v in w],.389,.617,P(a,1),1)
  stroke(p,w,.552,.744,P(a,1))
  stroke(p,[v*.319 for v in w],.877,.83,P(a,1))
  shard(p[-1]+Z*.063,p[-1]+Z*un(.139,.256),.021,.841,.82,P(a,1))
 m.end()
def frost_crown():
 Mesh('frost',frost)
 # Six fluted Glacier pillars. Separate slanted caps and bright bevels around each facet.
 for i in range(18):
  a=i*tau/18
  h=un(.72,1.17) if i%3==0 else un(.218,.618)
  p=P(a,un(.698,.847),-.083)
  d=P(a+.26,h*.231,h);u=P(a+pi/2,.132*h+.039)
  pts=[p+P(a+j*tau/5,.126*h+.018) for j in range(5)]
  crown=[t+d*(.629+.123*sin(j*2.67)) for j,t in enumerate(pts)]
  apex=p+d
  for j,t in enumerate(pts):
   k=(j+1)%5;q=pts[k];b=crown[j];c=crown[k];a2=.33+.16*(j%3)
   m.poly([t,q,c,b],[(.092,.711),(.136,.742),(a2,.781),(a2+.19,.898)])
   m.poly([b,c,apex],[(a2+.15,.837),(a2,.921),(.989,.967)])
   line(b,c,.004,.894,.862,Y)
   line(b,apex,.004,.948,.815,Y)
   if j%2:line(t,b,.007,.765,.681,P(a,1))
  star(apex,.109,1,.98,rot(pi/2))
  p=P(a,.628,un(.131,.617))
  shard(p,p+P(a,.069,.162),.028,.76,.911,Y)
 m.end()
 Mesh('snow',frost)
 for j in range(6):
  a=j*tau/6;v=P(a,1);p=O
  glowline(p,v*.971,.038,.872,.763)
  for s in [-1,1]:
   for r,l in [(.393,.197),(.612,.133),(.766,.159)]:
    p=v*r
    stroke([p,p+P(a+.766*s,l),p+P(a+.676*s,l*1.412)],[.017,.013,.001],.856,.889)
   stroke([v*.189,P(a+s*.267,.381),P(a+s*.5236,.434)],[.013,.009,.009],.756,.871)
  p=v*.324;shard(p,v*.919,.05,.617,.869)
 for j in range(61):
  p=P(j*2.399,un(.043,.98),un(.069,.927))
  star(p,un(.017,.071),.966,un(.377,.963),rot(pi/2))
 m.end()
 Mesh('arrow',frost)
 # Local game +Z is Blender -Y. The projectile's leading edge is at y=0.
 for s in [-1,1]:
  p=[V((x*s,y,z)) for x,y,z in [(0,-.551,0),(.289,.409,0),(.127,.297,0),(.059,1.628,0),(0,3.789,0)]]
  band(p,[V((0,v.y,.048)) for v in p],.277,.177,.863,.912,lambda t:1-t**3)
  stroke(p[:3],[.026,.042,.013],.984,.99)
  stroke([V((x*s,y,0)) for x,y in [(.041,.217),(.219,.523),(.182,1.154),(.051,2.49)]],[.003,.049,.023,.004],.568,.779)
  for x in [0,.082,.177]:
   line(V((x*s,.431,.021)),V((x*s,3.179+x,.021)),[.011,.001],.831,.71)
 glowline(V((0,-.459,.054)),V((0,2.269,.054)),.087,.779,.912)
 star(V((0,.193,.089)),.236,.923,.932)
 m.end()
def storm_bolt():
 Mesh('bolt',storm)
 # Forked discharge running from the point of contact towards the sky.
 for j in range(3):
  amp=[.032,.089,.131][j]
  pts=[V((0,0,0))]+[P(i*1.161+j*2.31,un(.014,amp+.017),i/18) for i in range(1,19)]
  for k in [4,8,14]:
   p=pts[k];a=k*2.172+j*1.7
   branch=[p,p+P(a,.078,-.051),p+P(a+.458,.102,-.104),p+P(a-.063,.154,-.177),p+P(a+.008,.211,-.219)]
   stroke(branch,[.006,.004,.007,.003,.001],.776,.822,Y)
   stroke(branch,[.021,.016,.013,.012,.002],.421,.722,Y,1)
  for scale,h,a,soft in [(5.691,.237,.5,1),(2.308,.474,.88,1),(1,.787,.92,0),(.419,.988,.99,0)]:
   r=scale*[.011,.006,.004][j]
   stroke(pts,[r*un(.725,1.451) for p in pts],h,a,Y,soft)
 m.end()
 Mesh('mandala',storm)
 for r,w,h,a in [(.95,.031,.156,.685),(.886,.009,.749,.974),(.971,.008,.753,.821),(.716,.009,.961,.931)]:
  circle(r,w,h,a,n=60)
 for i in range(10):
  a=tau*i/10
  rune(P(a,.798),.128,a,.783,.918)
  shard(P(a,.94),P(a,1.369),.039,.691,.955)
  star(P(a,1.01),.104,.987,.903)
  for j in [-1,1]:
   stroke([P(a+j*b,r) for b,r in [(0,.629),(.123,.541),(.172,.383),(.31,.271)]],.009,.659,.841)
 for j in range(5):
  a=tau*j/5
  line(P(a,.699),P(a+tau*2/5,.699),.007,.723,.836)
 m.end()
def petals():
 Mesh('lotus',moon)
 for i in range(8):
  a=i*tau/8
  for s in [-1,1]:
   root=P(a,.157)
   tip=P(a,1.015,.366)
   edge=[root,P(a+s*.318,.511,.199),P(a+s*.227,.781,.238),tip]
   mid=[root,P(a,.493,.076),P(a,.781,.201),tip]
   band(edge,mid,.645,.448,.167,.139)
   stroke(edge,[.001,.009,.011,.003],.764,.976)
   stroke([root,P(a+s*.168,.564,.205),P(a,.939,.369)],[.001,.005,.001],.948,.937)
   p=P(a+s*.107,.84,.438)
   shard(p,p+Z*.267,.046,.726,.994,Y)
  star(P(a,.953,.412),.103,.963,.937,rot(pi/2))
 for i in range(30):
  a=i*2.399;r=un(.222,1.165);p=P(a,r,un(.096,.84))
  shard(p,p+P(a+.987,.13,.096),.031,un(.53,.95),.921,Y)
 m.end()
 Mesh('ribbons',moon)
 for i in range(6):
  a=i*pi/3
  p=[];q=[]
  for k in range(21):
   t=k/20;f=a+1.862*t
   p.append(P(f,.614+t*.325,t*.653))
   q.append(P(f,.599+t*.283,t*.653+.121*sin(t*pi)))
  band(p,q,.342,.135,.851,.911,lambda t:sin(t*pi))
  stroke(q,[.014*sin(pi*t/20) for t in range(21)],.893,.943)
  for k in [3,9,15]:star(q[k],.073,.973,.79,rot(pi/2))
 m.end()
 Mesh('basalt',jade)
 for j in range(17):
  a=j*tau/17;h=un(.243,.831);r=un(.639,.876)
  p=P(a,r,-.056);v=P(a,h*.248,h)
  R=un(.069,.132)
  pts=[p+P(a+i*tau/5,R) for i in range(5)]
  cap=[t+v*(.841+.164*cos(i*2.399)) for i,t in enumerate(pts)]
  for i,q in enumerate(pts):
   b,c=cap[i],cap[(i+1)%5];t=pts[(i+1)%5]
   m.poly([q,t,c,b],[(.011,.914),(.043,.943),(.144+.033*i,.97),(.071+.038*i,.93)])
   m.poly([b,c,p+v*1.071],[(.168+.055*i,.955),(.23,.95),(.459,.967)])
   line(b,c,.008,.846,.92,Y)
   if i%2:
    stroke([b,b-v*.237,b-v*.256-P(a+.7,.056),b-v*.721],[.008,.017,.013,.002],.679,.896,Y)
  for s in [-1,1]:
   p=P(a+.11*s,r,un(h,h+.326))
   shard(p,p+P(a,.061,.108),.037,.526,.98,Y)
 m.end()
 Mesh('shell',ember)
 for j in range(6):
  a=j*pi/3
  def v(r,t):return V((cos(a)*r,t,sin(a)*r))
  def w(r,t):return V((cos(a+pi/3)*r,t,sin(a+pi/3)*r))
  pts=[(0,-.53),(.218,-.174),(.245,.418),(.105,.659),(.014,2.721)]
  band([v(*p) for p in pts],[w(*p) for p in pts],.133+.057*(j%2),.938,.566,.912,lambda t:1-t**4)
  stroke([v(.122,-.288),v(.256,.181),v(.292,.612),v(.211,1.632),v(.07,2.637)],[.016,.068,.087,.049,.001],.826,.926)
  stroke([v(.218,.032),v(.446,.587),v(.419,1.083),v(.338,2.163)],[.008,.045,.037,.001],.643,.893)
  shard(v(.135,.186),v(.516,.794),.093,.761,.973)
 for r,y in [(.236,-.068),(.26,.228),(.313,.466),(.431,.711)]:circle(r,.014,.957,.91,o=V((0,y,0)),n=20,q=rot(pi/2))
 disk(V((0,0,.09)),.519,.586,.673)
 m.end()
 Mesh('wake',frost)
 for i in range(7):
  a=tau*i/7;ps=[]
  for j in range(12):
   f=j/11
   ps.append(V((cos(a+f*2.3)*(.181+.133*f),f*1.272,sin(a+f*2.3)*(.181+.133*f))))
  stroke(ps,[.014+.064*sin(j*pi/11) for j in range(12)],.497,.546)
  stroke(ps,[.003+.013*sin(j*pi/11) for j in range(12)],.931,.936)
 for i in range(14):
  p=V((un(-.53,.53),un(.092,1.032),un(-.345,.356)))
  shard(p,p+Y*.15,.026,un(.621,1))
 m.end()
def firework():
 Mesh('comets',ember)
 # Curved shell splinters climb, turn and fade into glowing streaks.
 for j in range(18):
  a=j*2.399;h=un(.461,1.136);r=un(.545,1.071)
  ps=[P(a-.111*sin((i+2)*.38),r*(.297+i*.0875),h*(1-((i-6)/8)**2)) for i in range(9)]
  for n in [Z,Y]:
   stroke(ps,[.073*(i/8)**1.67 for i in range(9)],.476,.871,n,1)
   stroke(ps,[.013*(i/8)**1.618 for i in range(9)],.912,.931,n)
  star(ps[-1],.104,1,.996,rot(pi/2))
  disk(ps[-1],.086,.526,.781,8,rot(pi/2))
  for i in [3,6,7,8]:
   p=ps[i]+P(a+1.382,un(.035,.166),un(-.156,.133))
   shard(p,p+P(a,.033,.049),.018,.779,.971,Y)
 m.end()
def scene_preview():
 # Preserve the original neutral transform in each independent GLB. The
 # .blend file arranges the models in four rows with looping motion studies.
 ma=mats['Spectral'];nd=ma.node_tree.nodes;links=ma.node_tree.links
 p=nd.get('Principled BSDF');vc=next(n for n in nd if n.type=='VERTEX_COLOR')
 links.new(vc.outputs['Color'],p.inputs['Emission Color'])
 links.new(vc.outputs['Alpha'],p.inputs['Alpha'])
 p.inputs['Emission Strength'].default_value=.971
 layout=[
  ('blade','frost','bolt','basalt','lotus','shell'),
  ('ignition','snow','mandala','rift','cut','burst'),
  ('seal','ribbons','wake','shock','flare','arrow'),
  ('comets',),
 ]
 for j,row in enumerate(layout):
  for i,name in enumerate(row):
   ob=objects[name]
   base=V(((i-2.5)*4,(1-j)*4.75,.21))
   if name=='comets':base=V((10,4.83,.02))
   sz=1.52;h=1.62
   if name in ('blade','bolt'):sz,h=((.616,.616) if name=='blade' else (4.1,4.1))
   if name in ('shell','arrow'):sz=h=.856;ob.rotation_euler.z=1.027;base.x+=.831;base.z+=.491
   if name=='shell':base.z+=1.283
   if name in ('burst','flare'):base.z+=.718;sz=1.188
   if name=='cut':base.y+=.527
   if name in ('seal','snow','mandala'):sz=1.371
   for k in range(25):
    t=k/24;a=t*tau
    ob.location=base+Z*(.124+.124*sin(a))
    if name in ('seal','snow','mandala','ribbons','ignition','lotus','shock'):ob.rotation_euler.z=a
    if name=='blade':ob.rotation_euler.y=-.176+.091*cos(a)
    if name=='cut':ob.rotation_euler.z=sin(a)*.703
    if name=='flare':ob.rotation_euler.x=-.52
    x=sz*(.965+.127*sin(2*a))
    ob.scale=(x,x,h*(.997+.12*sin(2*a)))
    for key in ('location','rotation_euler','scale'):ob.keyframe_insert(data_path=key,frame=1+5*k)
   ob.animation_data.action.name='Preview / '+name
 bpy.ops.object.select_all(action='DESELECT')
 sc.world=bpy.data.worlds.new('Ink sky');sc.world.color=(.006,.009,.021)
 data=bpy.data.cameras.new('Workshop');data.type='ORTHO';data.ortho_scale=24
 camera=bpy.data.objects.new('Workshop',data);sc.collection.objects.link(camera);sc.camera=camera
 camera.location=(0,-23,19)
 q=(V((0,.43,.959))-camera.location).to_track_quat('-Z','Y')
 camera.rotation_euler=q.to_euler()
 sc.frame_set(1);sc.render.resolution_x=1920;sc.render.resolution_y=1200
 for area in bpy.context.screen.areas:
  if area.type!='VIEW_3D':continue
  sp=area.spaces.active;sp.overlay.show_overlays=False
  sp.shading.type='SOLID';sp.shading.light='FLAT';sp.shading.color_type='VERTEX'
  sp.shading.background_type='VIEWPORT';sp.shading.background_color=(.007,.013,.029)
  rv=sp.region_3d;rv.view_perspective='ORTHO';rv.view_location=(0,.31,.93);rv.view_rotation=q;rv.view_distance=15.93
 note=bpy.data.texts.new('使用说明')
 note.write('星阙战纪 · 第二卷\n十九组战斗特效网格。按空格预览动作。\n每组几何由一个网格组成。UV 的 U 是发光色阶，V 是反向不透明度。Spectral 顶点色用于 Blender 预览。\n实机着色、节奏、衰减和命中方向由 src/impact.js 控制。复建命令 blender -b --factory-startup -P impact.py。')
 bpy.ops.wm.save_as_mainfile(filepath=str(here/'impact.blend'),compress=True)
if __name__=='__main__':
 spectrum();blade();frost_crown();storm_bolt();petals();firework();scene_preview()
