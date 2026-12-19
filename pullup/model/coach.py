"""Blender 5.3. Build the coach and bake six independently scrubbable exercise loops."""
import bpy, math, json, sys
from mathutils import Vector as V, Quaternion as Q, Matrix
from math import sin,cos,pi,sqrt
from pathlib import Path
root=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.fps=30
sc.render.engine='BLENDER_WORKBENCH'
sc.display.shading.color_type='MATERIAL'
sc.display.shading.light='STUDIO'
sc.display.shading.show_cavity=True
sc.view_settings.view_transform='Standard'
sc.render.resolution_x=sc.render.resolution_y=900
sc.render.resolution_percentage=100
sc.render.film_transparent=True
mats={}; parts={}; nodes={}
skin='DC9364'; dark='101B37'; blue='1656EB'; mid='2144A6'; white='EDF6FF'; lime='BCF334'; hair='132346'; rubber='273651'
def lin(c):
 return tuple((int(c[j:j+2],16)/255)**2.2 for j in [0,2,4])+(1,)
def group(name):
 global current
 current=name
 if name not in nodes:
  ob=bpy.data.objects.new(name,None);sc.collection.objects.link(ob)
  ob.empty_display_size=.025;ob.rotation_mode='QUATERNION'
  nodes[name]=ob
def lathe(c,rings,off=(0,0,0),rot=Q(),n=20):
 # Convex profile sections (height, half width, half depth, optional fore/aft offset)
 if c not in mats:
  m=bpy.data.materials.new(c);m.diffuse_color=lin(c);mats[c]=m
 v=[];f=[]
 for r in rings:
  z,x,y,*dy=r
  for j in range(n):
   t=j*2*pi/n
   v.append(tuple(V(off)+rot@V((cos(t)*x,sin(t)*y+(dy[0] if dy else 0),z))))
 k=len(rings)-1
 for j in range(n):
  a=(j+1)%n
  for l in range(k):
   b=l*n
   f.append([b+j,b+a,b+a+n,b+j+n])
  if j>0 and j<n-1:
   f.extend([[0,a,j],[k*n,k*n+j,k*n+a]])
 me=bpy.data.meshes.new(current)
 me.from_pydata(v,[],f);me.update();me.materials.append(mats[c])
 for p in me.polygons:p.use_smooth=len(p.vertices)==4
 ob=bpy.data.objects.new(current+'_'+c,me);ob.parent=nodes[current];sc.collection.objects.link(ob)
 me.calc_loop_triangles()
 parts.setdefault(current,[]).append([c,[round(x,5) for a in v for x in a],[x for tri in me.loop_triangles for x in tri.vertices]])
def ball(c,pos,x,y,z,rot=Q(),n=16):
 lathe(c,[(z*sin(i*.149),x*cos(i*.149),y*cos(i*.149)) for i in range(-10,11,2)],pos,rot,n)
def axis(a,b):return (V(b)-V(a)).normalized().to_track_quat('Z','Y')
def line(c,a,b,r,end=None,n=12):
 lathe(c,[(0,r,r),((V(a)-V(b)).length,end or r,end or r)],a,axis(a,b),n)
def X(a):return Q((1,0,0),a)
def Y(a):return Q((0,1,0),a)
group('Core')
# Pelvis origin, forward is -Y
lathe(dark,[(-.078,.115,.092),(-.024,.153,.113,.007),(.060,.145,.101),(.112,.135,.089)])
lathe(blue,[(.063,.151,.107),(.085,.156,.107),(.148,.135,.091),(.20,.133,.094),(.32,.164,.111),(.405,.192,.117,-.007),(.49,.196,.092),(.525,.165,.082),(.551,.085,.072)])
lathe(white,[(.073,.158,.113),(.089,.160,.113)])
lathe(skin,[(.495,.075,.06),(.55,.06,.066),(.616,.05,.055),(.635,.064,.071)])
lathe(white,[(.539,.095,.079),(.551,.089,.077),(.559,.074,.071)])
lathe(blue,[(.547,.097,.083),(.565,.079,.073)])
for s in [-1,1]:
 line(white,(s*.128,-.044,.153),(s*.169,-.052,.38),.010)
 line(lime,(s*.148,-.055,.377),(s*.169,-.042,.48),.012,.007)
 line(white,(s*.14,.071,.435),(s*.16,.040,.50),.013)
# Custom sports crest
line(lime,(.071,-.119,.39),(.090,-.109,.435),.009,.012)
line(white,(.05,-.120,.39),(.071,-.115,.435),.008)
# Head with sculpted jaw, nose, eyes, ears and layered crop
lathe(skin,[(.596,.034,.046,-.038),(.615,.06,.074,-.024),(.656,.079,.088,-.010),(.698,.086,.095),(.745,.082,.095),(.781,.067,.081),(.801,.025,.027)])
ball(skin,(0,-.094,.660),.013,.018,.022)
ball('984633',(0,-.099,.635),.024,.003,.0035)
for s in [-1,1]:
 ball(skin,(s*.084,0,.673),.016,.016,.03)
 ball(dark,(s*.034,-.089,.682),.011,.005,.008)
 ball(white,(s*.036,-.093,.685),.003,.002,.003,n=8)
 line(dark,(s*.014,-.097,.696),(s*.057,-.074,.705),.005,.004)
lathe(hair,[(.687,.077,.082,.024),(.699,.091,.095,.012),(.734,.099,.108,.004),(.782,.096,.102,.012),(.823,.061,.071,.01),(.833,.019,.031,.008)])
ball(hair,(0,.063,.707),.081,.05,.087)
for j in range(9):
 x=(j-4)*.019
 ball(hair if j%3 else '203661',(x,-.074+.036*(x/.08)**2,.767+.010*cos(j*1.9)),.024,.042,.071,X(-.4)@Y(.46),12)
for s in [-1,1]:
 group('Upper'+str(s))
 lathe(skin,[(-.03,.032,.033),(.04,.055,.056),(.13,.051,.054),(.196,.049,.051),(.275,.035,.038),(.31,.036,.036),(.337,.021,.021)])
 lathe(dark,[(-.055,.021,.023),(-.042,.048,.05),(-.012,.065,.066),(.048,.066,.064),(.132,.059,.061),(.145,.063,.063)])
 lathe(blue,[(.093,.065,.065),(.115,.063,.065)])
 lathe(lime,[(.131,.067,.067),(.148,.068,.068)])
 group('Fore'+str(s))
 lathe(skin,[(-.032,.016,.016),(-.012,.034,.036),(.033,.04,.042),(.077,.045,.044),(.132,.04,.039),(.24,.027,.026),(.291,.026,.024),(.325,.025,.018)])
 lathe(lime,[(.204,.036,.036),(.21,.037,.037),(.261,.033,.033),(.264,.032,.032)])
 lathe(dark,[(.217,.038,.038),(.226,.037,.037)])
 group('Grip'+str(s))
 ball(skin,(0,.021,-.011),.047,.025,.044)
 for j in range(4):
  x=(j-1.5)*.020
  ball(skin,(x,0,.024),.0105,.031,.013,X(.18),12)
  ball(skin,(x,-.023,.003),.0103,.013,.024,X(-.23),12)
 ball(skin,(-s*.032,-.006,-.021),.016,.029,.016)
 group('Thigh'+str(s))
 lathe(skin,[(.05,.081,.078),(.245,.068,.071),(.361,.059,.056),(.435,.047,.052),(.471,.032,.034)])
 lathe(dark,[(-.046,.058,.069),(.042,.087,.088),(.179,.082,.086),(.278,.078,.079),(.31,.082,.081)])
 lathe(mid,[(.272,.083,.082),(.296,.084,.082)])
 lathe(white,[(.292,.087,.087),(.304,.087,.087)])
 group('Calf'+str(s))
 lathe(skin,[(-.039,.025,.027),(-.014,.047,.048),(.048,.046,.047),(.138,.054,.054),(.203,.049,.044),(.325,.033,.036),(.437,.028,.028),(.457,.021,.025)])
 lathe(white,[(.248,.047,.045),(.261,.046,.043),(.364,.034,.035),(.427,.033,.032)])
 lathe(blue,[(.265,.046,.045),(.281,.045,.044)])
 group('Shoe'+str(s))
 lathe(white,[(-.077,.051,.126,-.046),(-.067,.058,.135,-.048),(-.047,.058,.135,-.048),(-.025,.051,.127,-.045),(.008,.046,.071),(.02,.042,.059)])
 lathe(blue,[(-.055,.063,.140,-.048),(-.038,.061,.136,-.048),(-.021,.054,.085,-.013),(.014,.050,.076)])
 lathe(rubber,[(-.082,.052,.128,-.046),(-.073,.057,.133,-.048)])
 line(lime,(s*.055,-.078,-.033),(s*.042,.034,-.009),.007,.012)
group('Rack')
line(rubber,(-.718,0,0),(.718,0,0),.016,n=24)
for s in [-1,1]:
 line(dark,(s*.67,0,-1.245),(s*.67,0,.046),.031,n=16)
 line(blue,(s*.67,0,-.16),(s*.67,0,.05),.035,n=16)
 line(lime,(s*.67,0,-.1),(s*.67,0,-.068),.039,n=16)
group('Stand')
for s in [-1,1]:line(rubber,(s*.67,0,-.012),(s*.67,0,1.07),.037,n=16)
group('Floor')
lathe('D4E2F6',[(-.03,.97,.97),(-.005,.97,.97),(0,.961,.961)],n=80)
# Two-link inverse kinematics. Pole is the desired bend direction.
def ik(a,b,pole,l1,l2):
 d=(b-a).length
 assert abs(l1-l2)<d<=l1+l2+.0001,d
 u=(b-a).normalized()
 v=(pole-u*pole.dot(u)).normalized()
 along=(d*d+l1*l1-l2*l2)/(2*d)
 return a+u*along+v*sqrt(max(0,l1*l1-along*along))
def solve(n,t):
 H=[-1,2.10,1.986,1.435,1.435,2.15][n]
 y=.15 if n in (3,4,5) else .093
 z0=H-sqrt(.64**2-.08**2-y*y)
 rise=[0,0,0,.255,H-.029-z0,H-.029-z0][n]
 sh=z0+rise*t
 hip=[.964,.963-.038*t,z0-.545+.032*t,sh-.53,sh-.53,sh-.53][n]
 pose={}
 def setp(g,v,q=Q()):pose[g]=(V(v),q)
 setp('Core',(0,y,hip));setp('Rack',(0,0,H));setp('Floor',(0,0,0));setp('Stand',(0,0,0))
 for s in [-1,1]:
  def move(g,v,q=Q()):setp(g+str(s),v,q)
  if n==0:
   shoulder=V((s*.18,y,hip+.54-.023*t))
   elbow=shoulder+V((s*sin(.49+1.72*t),0,cos(.49+1.72*t)))*.31
   hand=elbow+V((s*sin(.28-.39*t),-.18,cos(.28-.39*t))).normalized()*.33
  else:
   shoulder=V((s*.18,y,sh))
   hand=V((s*.26,0,H))
   elbow=ik(shoulder,hand,V((s*.54,.27,-1)),.31,.33)
  move('Upper',shoulder,axis(shoulder,elbow))
  move('Fore',elbow,axis(elbow,hand))
  move('Grip',hand)
  thigh=V((s*.091,y,hip))
  ankle=V((s*(.117 if n<5 else .067),-.232 if n in (3,4) else y-.031,.082 if n!=5 else hip-.887))
  knee=ik(thigh,ankle,V((s*.07,-1,0)),.45,.44)
  move('Thigh',thigh,axis(thigh,knee));move('Calf',knee,axis(knee,ankle))
  move('Shoe',ankle)
 return pose
names=['01 Activate','02 Supported grip','03 Scapula','04 Half pull','05 Assisted','06 Pull-up']
clips=[]
for n,name in enumerate(names):
 clip=[]
 start=1+n*210
 sc.timeline_markers.new(name,frame=start)
 for j in range(61):
  t=(1-cos(j*pi/30))/2
  poses=solve(n,t)
  for g,(v,q) in poses.items():
   ob=nodes[g];ob.location=v
   if ob.rotation_quaternion.dot(q)<0:q.negate()
   ob.rotation_quaternion=q
   for path in ['location','rotation_quaternion']:ob.keyframe_insert(data_path=path,frame=start+j*3)
 for j in range(31):
  poses=solve(n,j/30)
  clip.append({g:[round(x,6) for x in [*v,q.x,q.y,q.z,q.w]] for g,(v,q) in poses.items()})
 clips.append(clip)
for g in ['Stand','Rack']:
 for ob in nodes[g].children:
  for frame,hidden in [(1,True),(211,False)]:
   ob.hide_render=ob.hide_viewport=hidden
   for path in ['hide_render','hide_viewport']:ob.keyframe_insert(data_path=path,frame=frame)
sc.frame_start=1;sc.frame_end=1231
sc.frame_set(1+4*210+36)
cam=bpy.data.objects.new('Coach Camera',bpy.data.cameras.new('Orthographic'));sc.collection.objects.link(cam)
cam.location=(3.4,-5,1.63);cam.rotation_euler=(V((0,0,1.13))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO';cam.data.ortho_scale=2.6;sc.camera=cam
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  area.spaces.active.region_3d.view_perspective='CAMERA'
  area.spaces.active.shading.color_type='MATERIAL'
  area.spaces.active.overlay.show_overlays=False
sc['Clips']='Each marker begins a 180 frame loop, motion apex +90. Use timeline markers 1,211,421,631,841,1051.'
sc['Coach height metres']=1.80
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'PullUp.blend'),compress=True)
(root/'coach.json').write_text(json.dumps([parts,clips],separators=(',',':')))
print('Objects',len(sc.objects),'materials',len(mats),'triangles',sum(len(p[2])//3 for g in parts.values() for p in g))




