"""Observatory above the sea of mist. Blender 5, z up, looking north."""
import bpy,os,math,random
from math import pi,tau,cos,sin,sqrt
from mathutils import Vector,Euler
from functools import lru_cache
random.seed(1541)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
dirname=os.path.dirname(os.path.abspath(__file__))
R=random.uniform
choice=random.choice
@lru_cache(None)
def rgb(c):
 return tuple(((int(c[j:j+2],16)/255+.055)/1.055)**2.4 for j in [0,2,4])+(1,)
def obj(name):
 global P,F,C
 P=[];F=[];C=[]
def pt(p,c):
 P.append(p);C.append(rgb(c));return len(P)-1
def finish(name,light=0):
 mesh=bpy.data.meshes.new(name)
 mesh.from_pydata(P,[],F)
 mat=bpy.data.materials.new(name+'_paint')
 mat.use_nodes=True
 tree=mat.node_tree
 bs=tree.nodes.get('Principled BSDF')
 vc=tree.nodes.new('ShaderNodeVertexColor');vc.layer_name='Color'
 tree.links.new(vc.outputs[0],bs.inputs['Base Color'])
 bs.inputs['Roughness'].default_value=.61
 mat.diffuse_color=rgb('f6be67')
 if light:
  bs.inputs['Emission Strength'].default_value=light;bs.inputs['Emission Color'].default_value=(1,.68,.3,1)
 mesh.materials.append(mat)
 attr=mesh.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
 for v,c in zip(attr.data,C):v.color=c
 ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob)
 return ob
def link(rows,caps=True):
 n=len(rows[0])
 if caps:F.extend([rows[0][::-1],rows[-1]])
 for a,b in zip(rows,rows[1:]):
  for i in range(n):
   j=(i+1)%n;F.append((a[i],a[j],b[j],b[i]))
def profile(x,y,data,n=12,k=0,warp=0):
 rings=[]
 for z,r,c in data:
  rings.append([pt((x+r*cos(i*tau/n+k),y+r*sin(i*tau/n+k),z+warp*cos(i*pi)),c)for i in range(n)])
 link(rings)
def tube(a,b,r,c,s=None,n=7):
 a,b=Vector(a),Vector(b)
 z=(b-a).normalized()
 u=z.orthogonal().normalized();v=z.cross(u)
 link([[pt(p+t*(cos(i*tau/n)*u+sin(i*tau/n)*v),c)for i in range(n)]for p,t in [(a,r),(b,r if s is None else s)]])
def disk(z,r,c,h,n=96):
 profile(0,0,[(z-h,r,c),(z,r,c)],n)
def band(z,r,w,c,n=96):
 link([[pt((t*cos(i*tau/n),t*sin(i*tau/n),z),c)for i in range(n)]for t in (r+w/2,r-w/2)],False)
def face(pts,c):F.append([pt(p,c)for p in pts])
gold='f7ba63';ivory='ffe7a6';light='fff1bd';bronze='b46c2b';dark='132844';rock='24435c'
obj('platform')
profile(0,0,[(-1,2.9,dark),(-.3,2.9,rock),(-.25,3.22,bronze),(-.2,3.28,gold),(-.185,3.28,rock)],64)
for i in range(24):
 a=i*tau/24;b=a+tau/24-.009
 col=choice(['465c6a','3c5368','435568'])
 for z,r,w,c in [(-.17,2.65,1.18,col),(-.085,1.65,.74,'344f5c')]:
  pts=[(t*cos(v),t*sin(v),z)for v,t in [(a,r-w/2),(a,r+w/2),(b,r+w/2),(b,r-w/2)]]
  link([[pt((x,y,h),c)for x,y,_ in pts]for h in (z-.13,z)])
disk(-.013,1.4,'9b6639',.1)
disk(.001,1.38,'34596a',.018)
for r,w,z in [(1.36,.023,.006),(1.29,.01,.006),(.95,.02,.005),(.83,.008,.005),(1.98,.045,-.08),(2.07,.02,-.16),(3.16,.1,-.16),(3.06,.02,-.16)]:
 band(z,r,w,gold)
for i in range(32):
 a=i*tau/32
 def p(r,t=0,z=.008):return (r*cos(a+t),r*sin(a+t),z)
 face([p(.97),p(1.125,-.035),p(1.24),p(1.125,.035)],gold)
 if i%2==0:face([p(.42),p(.79,-.08),p(1.02),p(.79,.08)],'608084')
finish('JadeTerrace')
obj('star')
def hp(a,r,y=0):return (cos(a)*r,y,sin(a)*r)
def arc(r,w,c,start=0,end=tau,y=0,n=140):
 prev=None
 for i in range(n+1):
  a=start+(end-start)*i/n
  cur=[pt(hp(a,r+t*w,y),c)for t in (-.5,.5)]
  if prev:F.append((prev[0],cur[0],cur[1],prev[1]))
  prev=cur
for r,w in [(1.34,.006),(1.39,.012),(1.53,.006),(1.71,.008),(1.735,.009),(1.89,.003)]:
 arc(r,w,gold)
for i in range(144):
 a=i*tau/144
 arc(1.46,.085 if i%3==0 else .036,ivory,a-.0026,a+.0026,n=1)
for i in range(12):
 a=i*tau/12
 arc(1.69,.026,ivory,a+.045,a+tau/12-.045,n=16)
 for j in [-1,1]:
  face([hp(a,1.41),hp(a+j*.037,1.61),hp(a,1.87 if i%3 else 2.03)],gold if j==1 else ivory)
  face([hp(a+j*.047,1.57),hp(a+j*.165,1.61),hp(a+j*.047,1.64)],ivory)
 for j in range(1,7):
  t=a+j*tau/84
  face([hp(t,1.60),hp(t+.009,1.63),hp(t,1.66),hp(t-.009,1.63)],gold)
 if i%3==0:
  for j in [-1,1]:
   face([hp(a,1.26),hp(a+j*.092,1.47),hp(a,1.39)],ivory)
star=finish('Astrolabe',.25)
star.location=(0,1.85,1.45)
obj('land')
def tree(x,y,z,h):
 c='1a3441'
 tube((x,y,z),(x+h*.08,y,z+h*.83),h*.05,c,h*.022)
 for j in range(4):
  v=(-1)**j
  top=z+h*(.43+.15*j)
  xx=x+v*R(.21,.47)*h*(1-j*.16)
  tube((x+h*.05,y,top-.16*h),(xx,y,top),h*.025,c,h*.012)
  for t in [-.1,.07]:
   r=R(.16,.24)*h
   profile(xx+t*h,y,[(top-r*.3,r*.65,'102f3b'),(top,r,'23535d'),(top+r*.59,r*.58,'49837d'),(top+r*.75,r*.11,'639783')],7,R(0,1))
def pagoda(x,y,z,s,m):
 for j in range(m):
  k=s*(1-j*.105)
  profile(x,y,[(z,k*.81,rock),(z+.1*k,k*.82,gold),(z+.18*k,k*.69,dark),(z+k*.81,k*.64,'80423c')],8,.3927)
  for i in range(8):
   a=i*pi/4+.3927
   X=x+.68*k*cos(a);Y=y+.68*k*sin(a)
   tube((X,Y,z+.14*k),(X,Y,z+.82*k),k*.046,'6c3229')
   t=a+.3927;X=x+.61*k*cos(t);Y=y+.61*k*sin(t)
   profile(X,Y,[(z+.27*k,.095*k,gold),(z+.66*k,.095*k,light)],4,t)
  z+=.9*k
  for i in range(8):
   a=i*pi/4+.3927;b=a+pi/4
   rows=[]
   for t in (a,a+.19635,a+.3927,a+.58905,b):
    h=abs(t-(a+.3927))**2
    rows.append([pt((x+k*r*cos(t),y+k*r*sin(t),z+k*(u+v*h)),c)for r,u,v,c in [(1.32,-.16,1.3,dark),(1.37,-.079,1.4,gold),(1.32,0,1.4,'467485'),(.91,.099,.47,'285466'),(.45,.51,0,'223e57')]])
   for f,g in zip(rows,rows[1:]):
    for n in range(4):F.append([f[n],g[n],g[n+1],f[n+1]])
   tube((x+1.21*k*cos(a),y+1.21*k*sin(a),z+.18*k),(x+.5*k*cos(a),y+.5*k*sin(a),z+.5*k),.037*k,'df9750')
   tube((x+1.21*k*cos(a),y+1.21*k*sin(a),z+.135*k),(x+1.49*k*cos(a),y+1.49*k*sin(a),z+.36*k),.056*k,gold,.012*k)
  z+=.41*k
 profile(x,y,[(z,.49*k,dark),(z+.47*k,.14*k,gold),(z+.59*k,.22*k,bronze),(z+1.49*k,.01*k,ivory)],8)
def mountain(x,y,z,r,h,temple=0):
 n=10;g=[(i*tau/n,R(.74,1.22))for i in range(n)]
 hue=R(0,1)
 rings=[]
 shape=[(-1,.28,dark),(-.56,.77,'14304e'),(-.23,1,'27516a'),(-.09,.96,'42627a'),(-.02,.85,'608288'),(0,.69,'64928b')]
 if y>=16:shape=[(-1,2,dark),(-.5,1.5,'183054'),(-.28,.91,'28496a'),(-.11,.58,'45677a'),(-.026,.34,'608288'),(0,.11,'869890')]
 for f,q,c in shape:
  rings.append([pt((x+math.sin(f*4)*r*.13+cos(a)*s*r*q*R(.94,1.06),y+sin(a)*s*r*q,z+f*h*R(.82,1.14)),c)for a,s in g])
 link(rings)
 for j in range(5):
  a=R(0,tau);rx=x+r*R(.8,.98)*cos(a);ry=y+r*.85*sin(a)
  if y>16:rx=x+(rx-x)*.5;ry=y+(ry-y)*.5
  tube((rx,ry,z-h*R(.5,.92)),(rx,ry,z+R(-.33,.04)*h),.039*r,'365775',R(.06,.23)*r,5)
 if temple:pagoda(x,y,z,r*.34,temple)
 if y<16:
  for j in range(random.randint(1,4)):
   a=R(0,tau);tree(x+r*.55*cos(a),y+r*.55*sin(a),z,r*R(.25,.72))
for j in range(63):
 x=R(-33,33);y=R(16,41);mountain(x,y,R(-5,2.25),R(1.45,4.5),R(12,24))
for p in [(5.54,9,-.22,1.61,8,4),(-6.7,8,.15,2,10,3),(9.6,12,2.5,2.1,7,2),(-4.7,12,2.3,.73,2,0),(3.6,6,-.82,.9,4,0),(-4.3,5,-.51,1.32,5,0),(2.9,12,-1.1,1.35,7,0),(-3,13,-1.3,1,6,2)]:
 mountain(*p)
for i in range(28):
 x=choice([-1,1])*R(3,12);y=R(5,14)
 if abs(x)/(5+y)<.24:continue
 z=R(-1,4.9);r=R(.038,.19)
 profile(x,y,[(z-r*2,r*.15,dark),(z,r,rock),(z+r,r*.72,'688f93')],5,R(0,1))
finish('SkyIslands')
for sc in bpy.data.screens:
 for area in sc.areas:
  if area.type=='VIEW_3D':
   v=area.spaces.active;v.shading.color_type='VERTEX';v.overlay.show_overlays=False
   v.region_3d.view_distance=6;v.region_3d.view_location=(0,0,1.28);v.region_3d.view_rotation=Euler((1.46,0,0)).to_quaternion()
bpy.ops.wm.save_as_mainfile(filepath=dirname+'/skycourt.blend',compress=True)
bpy.ops.export_scene.gltf(filepath=dirname+'/../public/models/skycourt.glb',export_format='GLB',export_vertex_color='ACTIVE')
