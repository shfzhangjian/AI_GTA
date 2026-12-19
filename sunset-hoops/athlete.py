"""Run with Blender --background --factory-startup --python athlete.py"""
import bpy,bmesh,json,random,os,sys
from math import pi,cos,sin,sqrt
from mathutils import Vector
random.seed(11)
path=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
palette=['93472b','171324','fcf5e4','182140','ff5921','b95d33','525679','f0bf75','381f21','272235']
skin,hair,white,blue,fire,light,grey,gold,dark,fade=range(len(palette))
mats=[]
for i,h in enumerate(palette):
    m=bpy.data.materials.new('Swatch_'+h)
    m.diffuse_color=(*(pow(int(h[j:j+2],16)/255,2.2) for j in (0,2,4)),1)
    mats.append(m)
data={}
def start():
    global v,f,mi
    v=[];f=[];mi=[]
def face(ids,m):
    f.append(ids);mi.append(m)
# Cross sections in metres. Y up and negative Z forward in the browser.
def loft(mat,rows,x=0,z=0,n=24,cloth=0):
    for j,row in enumerate(rows):
        y,w,d,*ex=row
        c=ex[0] if ex else 0
        r=ex[1] if len(ex)>1 else 0
        k=len(v)
        for i in range(n):
            a=2*pi*i/n
            ripple=cloth*(sin(7*a+y*4)+.42*sin(12*a-y*12))
            v.append((x+r+(w+ripple)*cos(a),-z-c-(d+ripple)*sin(a),y))
        if not j:face(list(range(k,k+n)),mat)
        else:
            for i in range(n):
                b=k+i;e=k+(i+1)%n
                face([b-n,b,e,e-n],mat if len(ex)<3 else ex[2])
    face(list(reversed(range(k,k+n))),mat)
def oval(m,x,y,z,w,h,d,n=14):
    loft(m,[(y-h*cos(i*pi/10),max(.001,w*sin(i*pi/10)),max(.001,d*sin(i*pi/10))) for i in range(11)],x,z,n)
def finish(name,x,y,z):
    me=bpy.data.meshes.new(name)
    me.from_pydata(v,[],f)
    slots=sorted(set(mi))
    for j in slots:me.materials.append(mats[j])
    for p,m in zip(me.polygons,mi):
        p.material_index=slots.index(m);p.use_smooth=True
    bm=bmesh.new();bm.from_mesh(me)
    bmesh.ops.triangulate(bm,faces=[p for p in bm.faces if len(p.verts)>4])
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.to_mesh(me);bm.free();me.update()
    ob=bpy.data.objects.new(name,me)
    bpy.context.collection.objects.link(ob)
    ob.location=(x,-z,y)
    if name[:3] in ('arm','for','han'):
        ob.rotation_euler[1]=-.215*(1 if x>0 else -1)
        ob.location.x+=(1 if x>0 else -1)*(1.51-y)*.213
        ob.location.z+=(1.51-y)*.023
    if name=='thighL':ob.rotation_euler[0]=.06
    me.calc_loop_triangles()
    data[name]=dict(pos=[round(a,5) for p in me.vertices for a in (p.co.x,p.co.z,-p.co.y)],
        idx=[i for tri in me.loop_triangles for i in tri.vertices],
        color=[int(palette[slots[t.material_index]],16) for t in me.loop_triangles])
    print(name,len(me.loop_triangles),[round(a,3) for a in ob.dimensions])
start()
loft(white,[(-.03,.174,.126),(.054,.185,.135),(.076,.182,.132),(.093,.19,.139),(.13,.178,.126),(.175,.18,.126),(.30,.194,.14,-.009),(.38,.213,.147,-.01),(.465,.206,.128),(.51,.19,.105),(.55,.123,.091),(.554,.075,.071)],n=48,cloth=.0022)
loft(skin,[(.48,.09,.083),(.58,.069,.068,-.015),(.68,.068,.071,-.037)])
loft(blue,[(.526,.136,.098),(.548,.116,.097),(.561,.101,.092,0,0,fire),(.567,.083,.081)])
for s in (-1,1):
    for i in range(2):
        loft([blue,fire][i],[(y,.011,.026 if i==0 else .009,.01+i*.037,s*w) for y,w in [(.03,.179),(.09,.184),(.17,.175),(.315,.192),(.42,.205)]])
finish('jersey',0,1.04,0)
start()
loft(blue,[(-.134,.173,.133),(-.10,.204,.15),(-.024,.201,.146),(.025,.184,.134),(.048,.18,.129,0,0,fire)],n=36,cloth=.002)
finish('waist',0,1.04,0)
start()
loft(skin,[(-.043,.04,.058,-.081),(-.022,.075,.085,-.05),(.037,.093,.105,-.034),(.09,.099,.111,-.031),(.163,.09,.099,-.025),(.195,.06,.075,-.03)])
for s in (-1,1):
    oval(skin,.096*s,.054,-.012,.017,.032,.019)
    oval(gold,.106*s,.033,-.016,.005,.006,.006,8)
    oval(dark,.04*s,.062,-.131,.014,.005,.005)
    oval(hair,.044*s,.079,-.129,.021,.005,.005)
oval(skin,0,.039,-.133,.018,.022,.019)
oval(dark,0,.008,-.135,.024,.004,.003)
loft(fade,[(.046,.078,.068,.009),(.09,.103,.109,-.021),(.14,.109,.12,-.03),(.2,.095,.099,-.03)])
loft(white,[(.091,.105,.117,-.026),(.119,.11,.121,-.028),(.124,.11,.121,-.028,0,fire)])
oval(hair,0,.178,-.032,.121,.088,.132)
for i in range(86):
    a=2.4*i;u=i/86
    r=sqrt(1-u*u);w=random.uniform(.018,.029)
    oval(random.choice([hair,hair,fade]),.103*cos(a)*r,.149+.104*u,-.032+.116*sin(a)*r,w,w*1.18,w,8)
finish('head',0,1.68,-.012)
for s,l in [(-1,'L'),(1,'R')]:
    start()
    loft(skin,[(-.516,.025,.027),(-.49,.056,.062),(-.45,.07,.073),(-.392,.075,.084),(-.31,.088,.098),(-.20,.103,.109),(-.13,.095,.105)])
    loft(blue,[(-.321,.115,.129),(-.312,.116,.13,0,0,white),(-.302,.116,.13),(-.283,.115,.13,0,0,fire),(-.22,.114,.132),(-.149,.119,.141),(-.06,.111,.138),(.00,.091,.113)],n=36,cloth=.0028)
    loft(fire,[(y,.011,.037,0,s*w) for y,w in [(-.295,.111),(-.20,.112),(-.15,.118),(-.055,.11),(-.019,.092)]])
    finish('thigh'+l,.102*s,1.04,0)
    start()
    loft(skin,[(-.421,.033,.043),(-.29,.042,.051,.012),(-.213,.055,.069,.02),(-.159,.067,.078,.026),(-.106,.064,.069,.016),(-.055,.056,.059),(-.003,.066,.072,-.006),(.038,.056,.065),(.059,.03,.03)])
    loft(white,[(-.45,.044,.05),(-.32,.047,.058,.007),(-.27,.052,.063,.011),(-.258,.054,.064,.012,0,blue),(-.25,.055,.065,.012),(-.238,.058,.07,.014,0,fire),(-.223,.061,.073,.015)])
    finish('shin'+l,.102*s,.57,0)
    start()
    loft(white,[(-.1,.064,.16,-.068),(-.088,.071,.164,-.069,0,blue),(-.064,.073,.166,-.071),(-.052,.071,.16,-.07,0,fire),(-.031,.07,.151,-.062),(-.014,.062,.106,-.024),(.021,.057,.074,.003),(.041,.054,.065,.006,0,blue)])
    for i in range(4):oval(blue,0,-.022+i*.012,-.139+i*.019,.042,.005,.008,8)
    oval(fire,0,-.029,.078,.05,.038,.018)
    finish('shoe'+l,.102*s,.10,0)
    start()
    loft(skin,[(-.385,.019,.022),(-.365,.046,.048),(-.321,.052,.058),(-.265,.061,.072,.009),(-.20,.073,.084),(-.135,.067,.076),(-.086,.086,.087),(-.031,.09,.093),(.025,.078,.081),(.06,.051,.061),(.074,.022,.025)])
    if s<0:loft(blue,[(-.362,.051,.056),(-.31,.057,.064),(-.263,.066,.079,.007),(-.23,.074,.084,.002)])
    finish('arm'+l,.242*s,1.51,0)
    start()
    loft(skin,[(-.325,.029,.034),(-.26,.037,.04),(-.172,.045,.052),(-.09,.059,.064),(-.044,.056,.061),(.018,.048,.052),(.042,.027,.033)])
    loft(white if s>0 else blue,[(-.269,.04,.045),(-.215,.045,.05),(-.201,.046,.052,0,0,fire)] if s>0 else [(-.294,.039,.045),(-.23,.043,.049),(-.14,.055,.062),(-.08,.063,.069),(-.02,.059,.065),(.019,.051,.055)])
    finish('fore'+l,.242*s,1.17,0)
    start()
    loft(skin,[(-.123,.037,.023),(-.093,.049,.028),(-.048,.043,.026),(.012,.033,.033)])
    for i in range(4):
        a=(i-1.5)*.024;d=[.194,.204,.196,.176][i]
        loft(skin,[(-d,.007,.008,-.03,a*1.28),(-d+.014,.01,.011,-.019,a*1.24),(-.147,.011,.012,-.007,a*1.16),(-.11,.0114,.014,0,a)],n=10)
    loft(skin,[(-.133,.01,.011,-.048,-s*.065),(-.095,.016,.016,-.032,-s*.059),(-.048,.022,.019,-.009,-s*.032)],n=10)
    finish('hand'+l,.242*s,.868,0)
bpy.context.view_layer.update()
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(path,'West07.blend'),compress=True)
with open(os.path.join(path,'player.json'),'w') as file:json.dump(data,file,separators=(',',':'))
