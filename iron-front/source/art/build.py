"""Build Iron Front's editable Blender library and packed runtime meshes.
Run Blender in background with --factory-startup -b --python art/build.py.
All dimensions are metres. Geometry is specified Y up and stored Z up in Blender.
Each movable mesh stays in the local coordinates of its runtime joint.
"""
from pathlib import Path
from math import sin,cos,pi,tau,sqrt,exp
import bpy,bmesh,struct,gzip,json
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

ROOT=Path(__file__).resolve().parent.parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='BLENDER_EEVEE_NEXT' if bpy.app.version[0]<5 else 'CYCLES'
scene.unit_settings.system='METRIC'
swatch=dict(cloth=0xbbb295,vest=0x817e59,dark=0x545340,web=0x9d906c,patch=0xffb11c,
           glove=0x79644b,trim=0xb7ab87,canvas=0x6b694f,leather=0x514233,visor=0x346073,
           rubber=0x222528,black=0x101417,steel=0x636765,edge=0xa1a49a,white=0xece3c5,
           red=0x9c3225,glint=0xb8dce5,lamp=0xfbb639,drab=0x5c654f,crate=0x7e714e,
           orange=0xd7762b,concrete=0x918e83,paint=0xd6d5c8,blue=0x35555e,bronze=0xbb8044)
names=list(swatch)
mats=[]
for name,v in swatch.items():
    m=bpy.data.materials.new(name)
    m.diffuse_color=tuple((((v>>k)&255)/255)**2.2 for k in (16,8,0))+(1,)
    m.roughness=.29 if name in ('visor','steel','glint','edge') else .86
    m.metallic=.46 if m.roughness<.5 else 0
    mats.append(m)

def coord(v): return Vector((v[0],-v[2],v[1]))
def xyz(v): return v.x,v.z,-v.y
parts={}
batch={}
piece='body'
bone=0
def section(label,joint=0):
    global piece,bone
    piece,bone=label,joint
def mesh(color,verts,faces,soft=False,rounding=0,steps=1):
    v=verts
    if rounding:
        bm=bmesh.new()
        vv=[bm.verts.new(q) for q in verts]
        for f in faces:bm.faces.new([vv[i] for i in f])
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
        bmesh.ops.bevel(bm,geom=list(bm.edges),offset=rounding,segments=steps,affect='EDGES',profile=.52)
        bm.verts.index_update()
        v=[t.co.copy() for t in bm.verts]
        faces=[tuple(t.index for t in f.verts) for f in bm.faces]
        bm.free()
    vs,fs,css=batch.setdefault((piece,bone),([],[],[]))
    n=len(vs)
    vs.extend(coord(a) for a in v)
    for f in faces:
        fs.append(tuple(j+n for j in f))
        css.append((names.index(color),soft))
def box(c,x,y,z,w,h,d,b=0,angle=0,tilt=0,steps=1):
    rot=Matrix.Rotation(angle,3,'Z') @ Matrix.Rotation(tilt,3,'X')
    vs=[Vector((x,y,z))+rot @ Vector((i*w*.5,j*h*.5,k*d*.5))
        for k in (-1,1) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    mesh(c,vs,[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,4+(i+1)%4,4+i) for i in range(4)],False,min(b,min(w,h,d)*.47),steps)
def loft(c,rings,soft=True,closed=False):
    n=len(rings[0]); l=len(rings)
    vs=[q for r in rings for q in r]
    fs=[] if closed else [tuple(reversed(range(n))),tuple(range(n*(l-1),n*l))]
    for i in range(l if closed else l-1):
        for j in range(n):
            a=i*n; b=(i+1)%l*n; k=(j+1)%n
            fs.append((a+j,a+k,b+k,b+j))
    mesh(c,vs,fs,soft)
def curve(c,points,r,n=7,loop=False):
    ps=[Vector(p) for p in points]
    rings=[]; a=None
    for i,p in enumerate(ps):
        tangent=(ps[(i+1)%len(ps) if loop else min(i+1,len(ps)-1)]-ps[i-1 if (i or loop) else 0]).normalized()
        if a is None:a=Vector((0,1,0)) if abs(tangent.y)<.92 else Vector((1,0,0))
        b=tangent.cross(a).normalized();a=b.cross(tangent).normalized()
        rings.append([p+(a*cos(tau*j/n)+b*sin(tau*j/n))*(r if isinstance(r,(int,float)) else r[i]) for j in range(n)])
    loft(c,rings,True,loop)
def ring(c,x,y,z,w,d,r,n=24):
    curve(c,[(x+w*cos(tau*i/n),y,z+d*sin(tau*i/n)) for i in range(n)],r,6,True)
def ell(c,x,y,z,w,h,d,n=12,l=7):
    loft(c,[[(x+w*cos(a)*cos(tau*i/n),y+h*sin(a),z-d*cos(a)*sin(tau*i/n)) for i in range(n)] for a in [(j/l-.5)*3.06 for j in range(l+1)]])
def cloth(c,profile,wr=0,seed=0,n=16):
    # Curved compression folds with alternating diagonal tension on opposite sides.
    rows=[]
    for a,b in zip(profile,profile[1:]):
        sub=1 if not wr else max(1,round((b[0]-a[0])/.017))
        for j in range(sub):rows.append([u+(v-u)*j/sub for u,v in zip(a,b)])
    rows.append(profile[-1])
    rings=[]
    for y,w,d,*shift in rows:
        x,z=(shift+[0,0])[:2];q=[]
        for j in range(n):
            t=tau*j/n
            f=115*y+2.1*sin(t*2+y*6+seed)+sin(t*3-y*7)
            a=wr*(.53+.24*sin(31*y+2*t)+.19*sin(19*y-3*t))*(sin(f)+.5*sin(f*.53)+.5*cos(6*t+y*37))
            q.append((x+(w+a)*cos(t),y-.35*a,z-(d+a)*sin(t)))
        rings.append(q)
    loft(c,rings)
def strap(c,x,y,z,w,h,d,angle=0):
    box(c,x,y,z,w,h,d,.002,angle)
    for s in [-1,1]:
        xx=x+s*w*.35*cos(angle);yy=y+s*w*.35*sin(angle)
        box('trim',xx,yy,z+d*.51,.0014,h*.91,.001,0,angle)
def buckle(x,y,z):
    box('rubber',x,y,z,.048,.045,.019,.004)
    box('dark',x,y,z+.011,.032,.028,.006,.003)
    for s in [-1,1]:box('steel',x+s*.021,y,z+.01,.004,.019,.007)
def mark(x,y,z,w):
    # Embroidered unit chevron
    box('black',x,y,z,w*1.18,w*.71,.009,.003)
    for s in [-1,1]:
        for t in [-1,1]:box('patch',x+s*w*.207,y+t*w*.108,z+.006,w*.509,w*.103,.004,0,s*.59)

section('body',0)
cloth('cloth',[(-.098,.133,.11),(-.045,.177,.141),(.082,.161,.127)],.008)
cloth('dark',[(.012,.185,.143),(.085,.183,.143)])
ring('web',0,.07,0,.18,.14,.009)
box('rubber',0,.05,-.146,.09,.057,.024,.004)
for s in [-1,1]:
    box('canvas',.177*s,.012,.015,.068,.142,.104,.016,steps=2)
    box('web',.181*s,.041,.013,.071,.052,.111,.009)
    box('dark',.088*s,.024,.131,.095,.118,.051,.009)
    box('web',.088*s,.055,.144,.097,.037,.037,.005)
section('body',1)
cloth('cloth',[(.043,.15,.12),(.197,.182,.13),(.414,.214,.139),(.496,.23,.128),(.55,.151,.085)],.008,n=22)
cloth('dark',[(.132,.184,.159),(.321,.21,.161),(.462,.198,.166),(.523,.148,.132)])
cloth('canvas',[(.51,.113,.103),(.565,.109,.105),(.594,.085,.088),(.631,.078,.074)],.008)
box('vest',0,.336,-.15,.332,.35,.086,.028,steps=2)
box('canvas',0,.411,-.198,.228,.134,.028,.009)
for j in range(5):box('web',0,.361+j*.025,-.215,.212,.011,.007,.002)
for i in [-1,0,1]:
    x=i*.101
    box('rubber',x,.297,-.215,.08,.192,.046,.008,.039*i)
    box('vest',x,.245,-.222,.096,.14,.069,.01,.04*i)
    for j in range(3):box('web',x,.195+j*.045,-.257,.086,.022,.008,.002)
    curve('dark',[(x-.03,.297,-.261),(x-.022,.39,-.241),(x+.022,.39,-.24),(x+.03,.31,-.238)],.005)
for s in [-1,1]:
    box('dark',s*.182,.28,.028,.074,.213,.147,.016)
    box('vest',s*.19,.335,.022,.07,.089,.145,.011)
    box('web',s*.139,.49,0,.075,.083,.275,.026,tilt=.07,steps=2)
    box('dark',s*.13,.465,-.136,.068,.114,.073,.012)
    box('steel',s*.13,.457,-.181,.056,.038,.012,.005)
    box('canvas',s*.13,.457,-.19,.038,.024,.013,.003)
    strap('dark',s*.139,.343,.148,.067,.382,.057,-s*.102)
box('dark',0,.322,.164,.35,.404,.11,.031,steps=2)
# Ripstop assault pack with expansion gusset, compression straps and PALS loops.
cloth('vest',[(.108,.116,.044,0,.244),(.132,.162,.08,0,.247),(.221,.174,.088,0,.247),(.399,.164,.079,0,.247),(.474,.148,.064,0,.235),(.5,.116,.036,0,.23)],.006,n=24)
box('canvas',0,.27,.31,.271,.263,.097,.029,steps=3)
for i in range(4):
    y=.182+i*.043
    for j in range(5):
        x=(j-2)*.044
        box('web',x,y,.36,.041,.023,.009,.003)
    box('trim',0,y+.01,.363,.219,.001,.001)
for s in [-1,1]:
    curve('dark',[(s*.135,.17,.326),(s*.14,.336,.324),(s*.118,.392,.326),(s*.076,.398,.325),(0,.398,.325)],.007)
    strap('web',s*.083,.316,.368,.027,.34,.012,-s*.076)
    buckle(s*.08,.313,.38)
    box('canvas',s*.165,.245,.202,.073,.206,.12,.021,steps=2)
    box('web',s*.174,.285,.202,.073,.064,.127,.009)
    box('dark',s*.168,.18,.26,.034,.088,.019,.007)
    curve('rubber',[(s*.109,.41,.321),(s*.162,.423,.239),(s*.174,.484,.12),(s*.161,.513,.053)],.011)
curve('web',[(-.07,.48,.236),(-.05,.544,.222),(.05,.544,.222),(.076,.48,.236)],.012)
box('vest',0,.438,.308,.219,.105,.057,.018,steps=2)
mark(0,.434,.34,.115)
# Portable radio and flexible aerial.
box('rubber',-.158,.407,.201,.081,.194,.082,.008)
for x in [-.179,-.152]:curve('steel',[(x,.49,.216),(x,.525,.216)],.009)
curve('rubber',[(-.174,.507,.207),(-.176,.559,.211),(-.195,.757,.248),(-.202,.86,.272)],[.011,.007,.004,.004])
curve('black',[(-.155+.013*cos(t*.85),.495+.0021*t,.163+.013*sin(t*.85)) for t in range(38)],.0028,5)
curve('rubber',[(-.157,.566,.178),(-.134,.603,.096),(-.099,.564,-.113),(-.124,.44,-.182)],.006)
# Class-specific loadouts.
section('rifle',1)
for s in [-1,1]:
    x=.134*s
    curve('dark',[(x,.138,.328),(x,.147,.396)],.028)
    ring('web',x,.141,.365,.029,.044,.006,10)
curve('canvas',[(-.162,.143,.347),(.162,.143,.347)],.044,14)
for x in [-.108,.108]:curve('web',[(x-.014,.143,.347),(x+.014,.143,.347)],.048,12)
section('engineer',1)
box('drab',0,.234,.375,.284,.197,.098,.021,steps=2)
for x in [-.104,.104]:buckle(x,.268,.427)
for w,h in [(.12,.04),(.04,.12)]:box('patch',0,.235,.434,w,h,.009,.001)
for j in range(3):
    x=.116+j*.027
    curve('steel',[(x,.293,.267),(x+.012,.554+.024*j,.272)],.01)
    curve('orange',[(x,.427,.269),(x+.009,.537+.024*j,.272)],.014)
section('at',1)
for s in [-1,1]:
    x=s*.096
    curve('dark',[(x,.044,.386),(x,.12,.39),(x,.564,.4),(x,.635,.401)],[.067,.061,.062,.068],16)
    for y,c in [(.054,'rubber'),(.17,'web'),(.318,'web'),(.496,'patch'),(.59,'steel'),(.639,'rubber')]:
        curve(c,[(x,y-.011,.39),(x,y+.011,.39)],.07,14)
section('body',2)
cloth('rubber',[(-.011,.078,.079,0,.018),(.043,.092,.11,0,-.01),(.144,.109,.123,0,-.004),(.231,.078,.091,0,0)],.003,n=20)
cloth('dark',[(.006,.072,.088,0,-.012),(.031,.094,.106,0,-.023),(.091,.094,.124,0,-.018),(.114,.099,.127,0,-.013)],.003)
# Wrap-around ballistic goggles and integrated ear defenders.
for s in [-1,1]:
    ell('black',s*.053,.119,-.111,.063,.048,.048,18,10)
    ell('visor',s*.052,.118,-.121,.055,.036,.044,18,10)
    curve('glint',[(s*.024,.132,-.16),(s*.051,.136,-.16),(s*.077,.133,-.154),(s*.094,.13,-.146)],.0019)
    curve('black',[(s*.074,.127,-.133),(s*.108,.121,-.063),(s*.111,.113,.062)],.015)
    ell('black',s*.109,.089,.014,.033,.073,.054)
    ell('vest',s*.129,.09,.015,.03,.062,.049)
    ell('dark',s*.145,.09,.017,.017,.045,.033)
    curve('steel',[(s*.144,.067,.055),(s*.15,.129,.057),(s*.142,.182,.021)],.004)
    curve('web',[(s*.118,.123,.063),(s*.089,.049,.014),(s*.054,.009,-.084),(0,.008,-.106)],.009)
    for j in range(3):box('black',s*.052,.045+j*.011,-.108-j*.006,.034,.004,.016,.001,-s*.2)
curve('black',[(-.137,.065,-.014),(-.131,.031,-.086),(-.078,.035,-.134),(-.027,.041,-.145)],.005)
ell('rubber',-.027,.041,-.146,.023,.014,.012)
cloth('dark',[(.14,.139,.159),(.166,.147,.172),(.202,.141,.153)],n=28)
cloth('cloth',[(.158,.147,.171),(.193,.145,.165),(.226,.131,.154),(.253,.109,.13),(.274,.077,.098),(.285,.044,.059),(.288,.014,.018)],.003,n=28)
ring('canvas',0,.188,0,.145,.168,.009)
ring('dark',0,.152,0,.142,.162,.007)
for s in [-1,1]:
    curve('web',[(s*.119,.169,.098),(s*.102,.219,.093),(s*.064,.268,.062),(s*.029,.285,.005),(s*.06,.263,-.081),(s*.077,.203,-.132)],.009)
    box('rubber',s*.139,.176,.008,.023,.047,.152,.007)
    for i in range(7):box('dark',s*.153,.176,-.055+i*.02,.01,.033,.012,.003)
    for z in [-.049,.054]:ell('edge',s*.16,.175,z,.003,.005,.005,6,4)
box('dark',0,.203,-.152,.075,.082,.05,.011)
box('steel',0,.208,-.179,.06,.037,.03,.005)
box('black',0,.208,-.192,.039,.021,.016)
box('dark',0,.178,.164,.117,.059,.023,.006)
box('patch',0,.178,.179,.08,.02,.01,.002)
box('rubber',0,.284,0,.054,.017,.09,.006)
box('trim',0,.292,0,.026,.006,.062)
for s,j in [(-1,3),(1,8)]:
    section('body',j)
    cloth('cloth',[(-.475,.073,.08),(-.405,.088,.1),(-.333,.086,.09),(-.25,.099,.109),(-.131,.106,.12),(-.05,.102,.118),(.051,.072,.099)],.013,s)
    box('vest',s*.092,-.21,.007,.074,.185,.148,.019,steps=2)
    box('canvas',s*.108,-.164,.002,.065,.069,.161,.014)
    for z in [-.047,.047]:box('web',s*.141,-.191,z,.01,.089,.024,.002)
    cloth('dark',[(-.405,.095,.108),(-.374,.095,.109)])
    section('body',j+1)
    cloth('cloth',[(-.425,.058,.072),(-.336,.083,.078),(-.272,.078,.09),(-.176,.096,.113),(-.065,.078,.088),(.049,.082,.092)],.012,1.32*s)
    cloth('dark',[(-.148,.102,.116),(-.118,.1,.117)])
    ell('dark',0,-.038,-.072,.09,.113,.047)
    box('vest',0,-.03,-.108,.137,.129,.052,.018,steps=2)
    for y in [-.057,-.038,-.019]:box('canvas',0,y,-.135,.081,.006,.006,.002)
    section('body',j+2)
    cloth('leather',[(-.088,.075,.151,0,-.047),(-.033,.081,.151,0,-.046),(.014,.074,.11,0,-.021),(.101,.074,.082,0,0)],.003)
    box('rubber',0,-.085,-.048,.157,.052,.306,.02,steps=2)
    ell('dark',0,-.043,-.119,.081,.043,.089)
    for k in range(6):box('black',0,-.097,-.171+k*.047,.16,.027,.028,.007)
    for k in range(4):
        for t in [-1,1]:box('web',0,.008+k*.022,-.119+k*.011,.094,.007,.013,0,t*.23)
    ring('dark',0,.083,0,.073,.083,.011,14)
    section('body',j+3)
    cloth('cloth',[(-.333,.059,.066),(-.239,.074,.076),(-.159,.084,.099),(-.062,.099,.108),(.016,.095,.101),(.056,.065,.067),(.071,.027,.03)],.009,1.2*s)
    cloth('patch',[(-.183,.093,.104),(-.131,.099,.113)],.003)
    box('dark',s*.084,-.05,-.004,.048,.121,.128,.018,steps=2)
    box('canvas',s*.112,-.048,-.004,.011,.089,.094,.005)
    for k in [-1,1]:box('patch',s*.119,-.044,k*.02,.005,.014,.05,0,0,k*.58)
    section('body',j+4)
    cloth('cloth',[(-.244,.054,.062),(-.167,.066,.077),(-.079,.074,.081),(.022,.06,.072),(.044,.044,.052)],.008,s)
    cloth('rubber',[(-.26,.062,.061),(-.216,.064,.068)])
    ell('dark',s*.057,-.014,.024,.037,.09,.068)
    if s<0:
        box('black',-.062,-.218,-.005,.025,.075,.068,.005)
        box('visor',-.077,-.218,-.005,.006,.055,.053,.002)
# Supply-station assembly: single pivot on the turntable for both dish and receiver.
section('relay')
box('concrete',0,-.194,0,5.92,.58,3.72,.079)
box('dark',0,.153,0,5.71,.14,3.41,.04)
box('drab',0,1.277,0,4.9,2.19,3,.094,steps=2)
box('paint',0,2.441,0,5.06,.16,3.18,.04)
for s in [-1,1]:
    for i in range(22):
        x=-2.31+i*.219
        box('canvas',x,1.263,s*1.501,.081,2.054,.065,.014)
    box('orange',0,1.855,s*1.56,4.9,.26,.034)
    box('dark',s*2.45,1.265,0,.095,2.14,2.95,.015)
    for t in [-1,1]:
        box('steel',s*2.438,1.293,t*1.51,.142,2.28,.182,.011)
        box('canvas',s*2.51,1.169,t*.693,.09,1.878,1.27,.025)
        box('rubber',s*2.566,1.462,t*.69,.05,.942,1.066)
        for i in range(11):box('steel',s*2.59,1.049+i*.081,t*.69,.077,.038,1.035)
        box('orange',s*2.527,2.245,t*.69,.039,.125,1.209)
    box('dark',s*1.19,1.166,s*1.602,1.31,1.742,.096,.032)
    box('vest',s*1.19,1.166,s*1.657,1.17,1.623,.041,.016)
    box('black',s*1.19,1.532,s*1.69,.809,.524,.046)
    box('blue',s*1.19,1.532,s*1.723,.724,.424,.039)
    for k in range(4):box('steel',s*1.19,1.39+.096*k,s*1.749,.832,.026,.023)
    for x in [-1.4,0,1.4]:curve('steel',[(x,2.5,1.43*s),(x,3.31,1.43*s)],.036,7)
    for h in [2.95,3.31]:curve('steel',[(-1.4,h,1.43*s),(1.4,h,1.43*s)],.027,7)
for j in range(4):
    y=2.49+j*1.39
    a=.78-.099*j; b=a-.099
    for s in [-1,1]:
        for t in [-1,1]:
            curve('paint' if j%2==0 else 'red',[(s*a,y,t*a),(s*b,y+1.39,t*b)],.068)
            curve('steel',[(s*a,y,t*a),(s*a,y,-t*a)],.039,6)
            curve('steel',[(s*a,y,t*a),(-s*b,y+1.39,t*b)],.033,6)
            curve('steel',[(s*a,y,t*a),(s*b,y+1.39,-t*b)],.033,6)
for s in [-1,1]:curve('dark',[(s*.241,2.57,.85),(s*.241,8.13,.46)],.029,7)
for i in range(17):curve('steel',[(-.24,2.72+i*.32,.83-i*.022),(.24,2.72+i*.32,.83-i*.022)],.024,6)
curve('steel',[(0,7.9,0),(0,8.1,0)],1.14,18)
curve('rubber',[(0,8.05,0),(0,8.39,0)],.534,16)
for x in [-2.184,2.184]:
    curve('steel',[(x,2.47,0),(x,4.89,0)],.073)
    box('white',x,4.14,0,.21,1.41,.23,.03)
    curve('dark',[(x,4.86,0),(x,5.32,0)],.024)
curve('white',[(-2.66,.182,-1.27),(-2.66,6.78,-1.27)],.053)
ell('bronze',-2.66,6.78,-1.27,.092,.088,.092)
section('dish')
curve('steel',[(0,0,0),(0,1.612,0)],.205,12)
for s in [-1,1]:curve('orange',[(s*.27,.09,0),(s*.71,1.55,-.13)],.123,8)
def dish(r,a,s=0):
    z=-.68*(r/2.13)**2+s
    return (r*cos(a),1.81+r*sin(a)*.9-z*.436,r*sin(a)*.436+z*.9)
rows=[0.012,.65,1.14,1.63,2.135]
loft('paint',[[dish(r,tau*i/44) for i in range(44)] for r in rows]+[[dish(2.135,tau*i/44,.086) for i in range(44)]]+[[dish(r,tau*i/44,.096) for i in range(44)] for r in reversed(rows[:-1])])
for i in range(12):
    a=i*tau/12
    curve('steel',[dish(r,a,.119) for r in rows],.035,6)
    if i%4==0:curve('dark',[dish(1.93,a),dish(0,0,-2.27)],.045,6)
curve('orange',[dish(0,0,-2.05),dish(0,0,-2.51)],.212,12)
curve('dark',[dish(0,0,-2.45),dish(0,0,-2.54)],.229,12)
# Roadside equipment is placed next to occupied cover, moving out with its damage stage.
section('cache')
for x,y,z,w,h,d in [(-.41,0,0,.87,.57,.71),(.42,0,.017,.747,.52,.704),(-.501,.57,.025,.551,.316,.555)]:
    box('crate',x,y+.5*h,z,w,h,d,.026)
    for t in [-1,1]:
        box('drab',x+t*w*.322,y+.51*h,z,.052,h+.023,d+.013,.004)
        for a in [-1,1]:
            box('dark',x,y+.5*h,z+t*.5*d,w,.044,.019)
            box('canvas',x,y+.5*h+a*h*.427,z+t*.5*d,w,.063,.033,.005)
        box('paint',x,y+.644*h,z+t*(.5*d+.014),w*.421,.041,.016)
for s in [-1,1]:
    x=.814+s*.198
    curve('drab',[(x,-.1,-.63),(x,.504,-.63)],.168,14)
    for y in [.021,.371,.49]:curve('dark',[(x,y-.017,-.63),(x,y+.017,-.63)],.175,14)
    curve('orange',[(x,.267,-.63),(x,.366,-.63)],.174,14)
    curve('steel',[(x+.08,.497,-.613),(x+.08,.52,-.613)],.033)
# Annotated Blender scene: joints are named editable meshes. Runtime uses the exact same local origins.
joints=['Hips','Plate Carrier','Head','Thigh L','Shin L','Boot L','Arm L','Sleeve L','Thigh R','Shin R','Boot R','Arm R','Sleeve R']
offsets=[(0,.981,0),(0,.981,0),(0,1.549,-.044)]
for s in [-1,1]:offsets.extend([(.097*s,.981,0),(.109*s,.527,0),(.109*s,.093,0),(.222*s,1.471,0),(.265*s,1.16,0)])
collections={}
for key in ['body','rifle','at','engineer','relay','dish','cache']:
    c=bpy.data.collections.new(key)
    scene.collection.children.link(c)
    collections[key]=c
    if key in ['at','engineer']:c.hide_viewport=c.hide_render=True
for (key,joint),(vs,fs,css) in batch.items():
    name=joints[joint] if key=='body' else key
    me=bpy.data.meshes.new(name)
    me.from_pydata(vs,[],fs)
    me.update()
    for mat in mats:me.materials.append(mat)
    for f,(color,soft) in zip(me.polygons,css):
        f.material_index=color;f.use_smooth=soft
    ob=bpy.data.objects.new(name,me);collections[key].objects.link(ob)
    ob.location=coord({'relay':(6,0,2),'dish':(6,8.25,2),'cache':(2,0,-1)}.get(key,offsets[joint]))
    ob['runtime_joint']=joint;ob['section']=key
    me.calc_loop_triangles()
    parts.setdefault(key,[]).append((me,joint))

# Bake local vertex occlusion against each piece of kit in Blender's BVH.
# Quantize normals and deduplicate corners across smooth faces, preserving hard edges.
def compile_mesh(meshes,scale):
    vertices=bytearray();indices=bytearray();cache={}
    for me,j in meshes:
        tree=BVHTree.FromPolygons([v.co for v in me.vertices],[f.vertices[:] for f in me.polygons])
        samples=[Vector((cos(i*2.4)*sqrt(1-((i+.5)/10)**2),sin(i*2.4)*sqrt(1-((i+.5)/10)**2),(i+.5)/10)) for i in range(10)]
        length=.087 if scale==10000 else .58
        for tri in me.loop_triangles:
            for idx in tri.vertices:
                v=me.vertices[idx];n=v.normal if tri.use_smooth else tri.normal
                color=tri.material_index
                key=(j,idx,color,tuple(round(t*127) for t in xyz(n)))
                if key not in cache:
                    quat=Vector((0,0,1)).rotation_difference(n) if n.length>.01 else None
                    hit=0.
                    if quat:
                        org=v.co+n*(.0007 if scale==10000 else .004)
                        for ray in samples:
                            dist=tree.ray_cast(org,quat @ ray,length)[3]
                            if dist is not None:hit+=1-dist/length
                    ao=round(255*(1-.072*hit))
                    cache[key]=len(cache)
                    vertices+=struct.pack('<hhhbbbBBB',*[round(t*scale) for t in xyz(v.co)],*key[-1],color,ao,j)
                indices+=struct.pack('<H',cache[key])
    return vertices,indices
def export():
    meta={'palette':swatch,'parts':{}}
    raw=bytearray()
    for key,meshes in parts.items():
        scale=2000 if key in ['relay','dish','cache'] else 10000
        verts,idx=compile_mesh(meshes,scale)
        print(key, len(verts)//12,'vertices',len(idx)//6,'triangles', flush=True)
        meta['parts'][key]=[len(raw),len(verts)//12,len(idx)//2,scale]
        raw+=verts+idx
    manifest=json.dumps(meta,separators=(',',':')).encode()
    packed=gzip.compress(struct.pack('<I',len(manifest))+manifest+raw,compresslevel=9,mtime=0)
    (ROOT/'src'/'fieldkit.bin').write_bytes(packed)
    print('Wrote',len(packed),'bytes')
bpy.context.view_layer.update()
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'art'/'FieldKit.blend'),compress=True)
export()
