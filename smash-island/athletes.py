"""Build, bind and bake the island athletes in Blender, then pack their game meshes."""
import bpy, math, json, os, base64, struct
from mathutils import Vector, Matrix
from math import sin,cos,pi
from pathlib import Path
D=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.fps=30
sc.frame_start=1;sc.frame_end=37
bpy.context.preferences.filepaths.save_version=0
T=Matrix.Rotation(pi/2,4,'X')
def mat4(values):
 return Matrix([values[i::4] for i in range(4)])
def conv(v):
 return (v[0],-v[2],v[1])
def rev(v):
 return (v[0],v[2],-v[1])
def col(c):
 return tuple(((k/255+.055)/1.055)**2.4 for k in bytes.fromhex(c))+(1,)
packs=[]
materials={}
for idx,src in enumerate(json.load(open(D/'checks/poses.json',encoding='utf8'))):
 name=['Ember','Milu','Bamboo','Astra'][idx]
 bones=src['skeleton'];names=[b[0] for b in bones]
 rest=[mat4(m) for m in src['rest']]
 arm=bpy.data.armatures.new(name+' skeleton')
 obj=bpy.data.objects.new(name,arm);sc.collection.objects.link(obj)
 bpy.context.view_layer.objects.active=obj
 obj.select_set(True)
 bpy.ops.object.mode_set(mode='EDIT')
 for i,(bn,parent) in enumerate(bones):
  eb=arm.edit_bones.new(bn)
  eb.head=conv(rest[i].translation)
  nxt=next((j for j,(_,p) in enumerate(bones) if p==i and (rest[j].translation-rest[i].translation).length>.01),None)
  eb.tail=Vector(conv(rest[nxt].translation)) if nxt else eb.head+Vector((0,0,.143))
  if parent>=0:eb.parent=arm.edit_bones[names[parent]]
 bpy.ops.object.mode_set(mode='OBJECT')
 verts=[];faces=[];colors=[];joints=[];mats=[]
 skin=['ff8b2e','fff6ed','222538','ffbc39'][idx]; jersey=['1650ca','fb3867','049e81','743fc9'][idx]
 accent=['ffcf26','ffbd64','affe49','ffeb65'][idx]
 ivory='fff7e8';white='ffffff';dark='102042';navy='0d2459'
 def add(bone,c,pt,w=None):
  x,y,z=pt
  if bone in ('root','spine_02'):r=[1,.84,1.29,.9][idx]
  elif bone=='neck' or bone.endswith('_ear'):r=[1,.94,1.1,.96][idx]
  elif bone.endswith(('upper','lower')):
   r=[1,.87,1.22,.95][idx]
   if bone.endswith('lower'):y*=src['profile']['leg' if 'leg' in bone else 'arm']/(.477 if 'leg' in bone else .489)
  else:r=1
  pt=(x*r,y,z*r)
  v=rest[names.index(bone)]@Vector(pt)
  verts.append(conv(v));colors.append(c)
  joints.append(w or [(bone,1)])
  if c not in mats:mats.append(c)
 # Build smooth tapered cross sections. y is up, +z faces the net.
 def loft(bone,c,rings,N=16,weights=None):
  start=len(verts)
  for row,r in enumerate(rings):
   y,rx,rz,*extra=r
   x,z=extra if extra else (0,0)
   for j in range(N):
    a=2*pi*j/N
    add(bone,c,(x+rx*cos(a),y,z+rz*sin(a)),weights(y) if weights else None)
    if row:
     k=start+row*N+j;l=start+row*N+(j+1)%N
     faces.append((k-N,k,l,l-N))
  faces.extend([tuple(start+j for j in range(N)),tuple(len(verts)-1-j for j in range(N))])
 def oval(bone,c,x,y,z,a,b,d,tilt=0,N=16,L=10):
  rings=[]
  for j in range(L+1):
   t=-1.56+3.12*j/L
   rings.append((y+b*sin(t),a*cos(t),d*cos(t),x+tilt*sin(t),z))
  loft(bone,c,rings,N)
 def tube(bone,c,pts,radii,segments=10):
  start=len(verts)
  prev=Vector((0,0,1))
  for i,pt in enumerate(pts):
   direction=(Vector(pts[min(len(pts)-1,i+1)])-Vector(pts[max(i-1,0)])).normalized()
   if abs(prev.dot(direction))>.996:prev=Vector((1,0,0))
   u=direction.cross(prev).normalized();v=direction.cross(u).normalized();prev=-v
   for j in range(segments):
    a=j*2*pi/segments
    add(bone,c,Vector(pt)+radii[i]*(u*cos(a)+v*sin(a)))
    if i:
     k=start+i*segments+j;l=start+i*segments+(j+1)%segments
     faces.append((k-segments,l-segments,l,k))
 def line(bone,c,pts,r=.016):tube(bone,c,pts,[r]*len(pts),7)
 def dual(a,b,val):
  t=max(0,min(1,val));t=t*t*(3-2*t)
  return [(a,1-t),(b,t)]
 # Jersey and rib knit trim
 root='root';ch='spine_02'
 loft(root,jersey,[(.045,.353,.263),(.115,.364,.257),(.2,.325,.238),(.31,.341,.268),(.46,.434,.301),(.52,.412,.279),(.589,.286,.219),(.62,.215,.178)],26,lambda y:dual(root,ch,(y-.09)/.36))
 loft(root,white,[(.052,.359,.269),(.098,.371,.265)],24)
 loft(root,navy,[(.019,.361,.252),(.056,.355,.269)],24)
 oval(ch,ivory,0,.31,0,.201,.196,.184)
 loft(ch,white,[(.24,.322,.221),(.283,.279,.216),(.305,.226,.194)],24)
 # Back numbers 1–4, viewed from -Z
 for seg in ['bc','abdeg','abcdg','bcfg'][idx]:
  xy={'a':(0,1,1,1),'b':(1,1,1,.5),'c':(1,.5,1,0),'d':(0,0,1,0),'e':(0,.5,0,0),'f':(0,1,0,.5),'g':(0,.5,1,.5)}[seg]
  line(ch,accent,[((.5-x)*.154 if idx else 0,.215*y-.025,-.305+.021*y) for x,y in [xy[:2],xy[2:]]],.028)
 if idx==1:loft(root,jersey,[(-.185,.48,.335),(-.155,.472,.332),(.078,.335,.271)],24)
 oval(root,jersey if idx==1 else navy,0,.003,0,.369,.186,.253)
 if idx==0:
  tube('tail',skin,[(0,0,0),(.09,.016,-.135),(.184,.089,-.249),(.285,.19,-.326),(.411,.286,-.386)],[.09,.144,.195,.193,.147],18)
  tube('tail',ivory,[(.39,.269,-.376),(.472,.335,-.418),(.556,.412,-.447),(.614,.513,-.448)],[.159,.135,.093,.005],18)
 elif idx==3:
  tube('tail',skin,[(0,0,0),(.09,-.12,-.18),(.21,-.31,-.22)],[.046,.04,.032])
  oval('tail','713025',.24,-.362,-.224,.075,.111,.074,.043)
 else:oval('tail',skin,0,.056,-.04,.124,.117,.128)
 # Head, ears, markings, brows and sweatband
 H='neck';fur=skin if idx in [0,3] else ivory
 if idx==3:
  loft(ch,skin,[(.287,.215,.173),(.63,.184,.156),(.98,.196,.167)])
  for i in range(4):
   oval(ch,'b45222',(-1)**i*.077,.383+.136*i,-.13,.083,.074,.031)
   oval(ch,'b45222',(-1)**i*.173,.411+.128*i,.04,.036,.074,.062)
  for i in range(3):oval(H,'ae4921',.285*(i-1),-.11+.057*(i%2),-.449+.072*abs(i-1),.114,.089,.047)
 oval(H,fur,0,0,0,.548,.49,.472,N=28,L=18)
 for n,tag in [(-1,'R'),(1,'L')]:
  ear=tag+'_ear'
  if not idx:
   loft(ear,skin,[(-.112,.201,.126,0,0),(.042,.198,.139,.041*n,0),(.294,.086,.062,.135*n,0),(.388,.018,.018,.174*n,0)])
   loft(ear,'412235',[(.245,.114,.084,.116*n,0),(.392,.026,.024,.171*n,0),(.415,.002,.002,.173*n,0)])
   loft(ear,'ffb68e',[(.022,.121,.032,.044*n,.121),(.274,.005,.017,.126*n,.082)])
   oval(H,ivory,.251*n,-.158,.273,.297,.173,.172,.056*n)
   for a in range(2):
    tube(H,ivory,[(.358*n,-.2+a*.08,.287),(.467*n,-.188+a*.08,.262),(.593*n,-.123+a*.084,.193)],[.141,.091,.003])
  elif idx==1:
   oval(ear,ivory,0,.264,0,.148,.506,.127,.112*n)
   oval(ear,'ff9eb3',0,.304,.075,.091,.391,.071,.081*n)
  elif idx==3:
   oval(ear,skin,n*.213,.02,0,.148,.18,.09,.131*n)
   oval(ear,'ff9469',n*.211,.017,.062,.087,.126,.041,.094*n)
   tube(H,skin,[(n*.176,.386,0),(n*.205,.608,0)],[.071,.049])
   oval(H,'682f25',n*.207,.631,0,.094,.09,.092)
   oval(H,'b45527',n*.476,-.06,.174,.063,.094,.052)
  else:
   oval(ear,dark,n*.058,.033,0,.203,.197,.172)
   oval(H,dark,.224*n,-.016,.387,.147,.171,.081,.054*n)
  x=.216*n
  oval(H,'35182b',x,.002,.437,.084,.118,.051)
  oval(H,white,x-.018,.049,.485,.026,.031,.012)
  line(H,'532427',[(n*.15,.111,.446),(n*.222,.159,.407),(n*.286,.169,.354)],.021)
  oval(H,'ff9b88',n*.342,-.11,.379,.081,.037,.03)
 oval(H,ivory,0,-.154,.413,.211,.124,.132)
 if idx==3:
  oval(H,'ffde99',0,-.198,.448,.284,.165,.156)
  for n in [-1,1]:oval(H,'673330',n*.091,-.15,.592,.025,.033,.012)
  line(H,dark,[(-.06,-.217,.604),(0,-.24,.603),(.072,-.213,.604)],.012)
 else:oval(H,'351728',0,-.105,.526,.067,.043,.037)
 line(H,dark,[(-.066,-.179,.541),(0,-.204,.541),(.062,-.175,.541)],.011)
 loft(H,jersey,[(.143,.538,.461),(.173,.542,.461),(.252,.49,.42),(.269,.453,.383)],32)
 loft(H,accent,[(.146,.544,.464),(.161,.546,.464)],32)
 for k in [-1,1]:
  tube(H,jersey,[(-.234,.182,-.36),(-.362,.192+.061*k,-.478),(-.531,.168+.132*k,-.534)],[.065,.062,.022])
 if idx==0:
  for a in [-1,0,1]:
   tube(H,skin,[(.123*a,.384,.164),(.145*a,.48,.174),(.166*a-.071,.596-.056*abs(a),.16)],[.114,.081,.005])
 # Continuous elbow / knee rings, shorts, socks, shoes, grips
 for n,tag in [(-1,'R_'),(1,'L_')]:
  for leg in [0,1]:
   a=tag+('leg_' if leg else 'arm_')
   U=a+'upper';L=a+'lower'
   h=src['profile']['leg' if leg else 'arm']
   w=.143 if leg else .116
   rings=[(-2*h+h*t,w*r,w*r) for t,r in [(0,.76),(.25,.91),(.55,1),(.84,.84),(.94,.88),(1,.91),(1.07,.94),(1.21,.96),(1.51,1),(1.85,1.04),(2,1)]]
   loft(U,skin,rings,14,lambda y:dual(L,U,(y+h+.125)/.25))
   oval(L,skin,0,-.011,0,w*.935,w*.926,w*.94,N=12,L=8)
   if leg:
    loft(U,jersey if idx==1 else navy,[(-.216,.193,.173),(-.153,.201,.179),(.016,.19,.187),(.052,.171,.164)])
    loft(U,accent,[(-.214,.197,.175),(-.193,.201,.179)])
    loft(L,white,[(-.468,.13,.132),(-.376,.126,.123),(-.213,.155,.152),(-.186,.154,.152)])
    loft(L,jersey,[(-.248,.165,.162),(-.214,.166,.162)])
   else:
    oval(U,jersey,0,-.058,0,.174,.175,.172)
    loft(U,white,[(-.202,.151,.148),(-.158,.167,.163)])
    loft(L,jersey,[(-.411,.118,.117),(-.32,.127,.126)])
    loft(L,accent,[(-.33,.129,.128),(-.31,.125,.126)])
  F=tag+'foot';hand=tag+'hand'
  loft(F,white,[(-.13,.156,.253,0,.072),(-.107,.182,.279,0,.072),(-.047,.183,.279,0,.072)],18)
  loft(F,jersey,[(-.051,.18,.273,0,.071),(.001,.176,.269,0,.072),(.076,.148,.202,0,.03),(.128,.136,.14,0,-.026)],18)
  for h in [0,.058]:line(F,accent,[(-.122,.07-h*.42,.142+h),(0,.108-h*.42,.154+h),(.122,.07-h*.42,.142+h)],.022)
  line(F,accent,[(.15*n,.039,-.095),(.18*n,-.007,.046),(.145*n,.03,.179)],.024)
  oval(F,accent,0,.004,-.189,.092,.036,.02)
  # Knitted glove
  oval(hand,white,0,0,0,.142,.134,.128)
  oval(hand,ivory,-.03,.077,.066,.085,.072,.078)
 R='racket_socket'
 line(R,navy,[(.16,0,0),(-.293,0,0)],.054)
 for n in [-1,1]:
  line(R,'f62a32',[(-.278,0,0),(-.54,.202*n,0)],.034)
 line(R,'ff3026',[(-.88+.437*cos(t*pi/24),.332*sin(t*pi/24),0) for t in range(49)],.042)
 for t in range(-4,5):
  half=math.sqrt(1-(t/5)**2)
  line(R,ivory,[(-.88+j*.426*half,t*.064,0) for j in [-1,1]],.007)
  line(R,ivory,[(-.88+t*.086,j*.32*half,0) for j in [-1,1]],.007)
 me=bpy.data.meshes.new(name+' court kit')
 me.from_pydata(verts,[],faces);me.update()
 model=bpy.data.objects.new(name+' athlete',me);sc.collection.objects.link(model)
 model.parent=obj
 for c in mats:
  if c not in materials:
   material=bpy.data.materials.new(c);material.diffuse_color=col(c);materials[c]=material
  model.data.materials.append(materials[c])
 for poly in me.polygons:
  poly.material_index=mats.index(colors[poly.vertices[0]])
  poly.use_smooth=True
 groups=[model.vertex_groups.new(name=n) for n in names]
 for vi,links in enumerate(joints):
  for bone,w in links:
   if w>0:groups[names.index(bone)].add([vi],w,'REPLACE')
 mod=model.modifiers.new('Athlete skeleton','ARMATURE');mod.object=obj
 me.calc_loop_triangles()
 buffer=bytearray()
 for vi,v in enumerate(me.vertices):
  links=[(g.group,g.weight) for g in v.groups]
  assert abs(sum(w for i,w in links)-1)<1e-5
  buffer.extend(struct.pack('<hhhBBBB',*[round(c*6000) for c in rev(v.co)],mats.index(colors[vi]),links[0][0],links[-1][0],round(links[0][1]*255)))
 for tri in me.loop_triangles:buffer.extend(struct.pack('<HHH',*tri.vertices))
 packs.append(dict(n=len(verts),m=mats,raw=base64.b64encode(buffer).decode()))
 print(name,len(verts),len(me.loop_triangles),'triangles')
 # Retarget world-space deltas into the matching Blender rest axes.
 B=[arm.bones[n].matrix_local.copy() for n in names]
 obj.animation_data_create()
 for label,frames in src['clips'].items():
  action=bpy.data.actions.new(name+' '+label)
  obj.animation_data.action=action;action.use_fake_user=True
  prev={}
  for frame,sample in enumerate(frames,1):
   W=[T@mat4(m)@rest[j].inverted()@T.inverted()@B[j] for j,m in enumerate(sample)]
   for j,(bn,parent) in enumerate(bones):
    pb=obj.pose.bones[bn]
    rel=B[j].inverted()@(B[parent]@W[parent].inverted() if parent>=0 else Matrix.Identity(4))@W[j]
    q=rel.to_quaternion()
    if j in prev:q.make_compatible(prev[j])
    prev[j]=q
    pb.rotation_mode='QUATERNION';pb.rotation_quaternion=q
    pb.keyframe_insert('rotation_quaternion',frame=frame,group=bn)
    if parent<0:
     pb.location=rel.translation
     pb.keyframe_insert('location',frame=frame,group=bn)
  if label=='Forehand':default=action
 obj.animation_data.action=default
 obj.location.x=4*(idx-1.5)
 obj.select_set(False)
 obj.show_in_front=False
 arm.display_type='STICK'
 obj.hide_set(True)
sc.frame_set(19)
for screen in bpy.data.screens:
 for area in screen.areas:
  if area.type=='VIEW_3D':
   area.spaces.active.shading.color_type='MATERIAL'
   area.spaces.active.overlay.show_overlays=False
   area.spaces.active.region_3d.view_location=(0,0,1.3)
   area.spaces.active.region_3d.view_distance=9
(D/'athletes.json').write_text(json.dumps(packs))
bpy.ops.wm.save_as_mainfile(filepath=str(D/'SmashAthletes.blend'),compress=True)
