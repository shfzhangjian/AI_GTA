"""BEATSHIFT 07 · AERO / 疾风
Original lime sprint suit. Compatible with the BeatShift 15-pivot stage.
Run Blender -b --factory-startup --python blender/aero.py
Add -- preview for a temporary fitting render. Axes in design space are
screen right, forward, and up. Mesh helpers shared with the dancer source.
"""
from collections import defaultdict
from math import pi, cos, sin, radians, copysign
from pathlib import Path
import sys
import bpy, bmesh
from mathutils import Vector as V, Euler

bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
BASE=Path(__file__).resolve().parent
rig={}
geo=defaultdict(lambda:defaultdict(lambda:[[],[]]))
def color(hexcode):
    def decode(t):
        return t / 12.92 if t <= 0.04045 else ((t+.055)/1.055)**2.4
    return tuple(decode(int(hexcode[i:i+2],16)/255) for i in [0,2,4])+(1,)
def paint(name,tint,rough=.54,metal=.02,light=0):
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=color(tint)
    if mat.node_tree is None: mat.use_nodes=True
    mat.use_backface_culling=True
    p=mat.node_tree.nodes['Principled BSDF'].inputs
    p['Base Color'].default_value=color(tint)
    p['Roughness'].default_value=rough
    p['Metallic'].default_value=metal
    if light:
        p['Emission Color'].default_value=color(tint)
        p['Emission Strength'].default_value=light
    return mat

lime=paint('01 • Aero lime','c5fe0b',.32,.13,.11)
lemon=paint('02 • Aero lemon','edff49',.28,.12,.08)
citron=paint('03 • Aero citron','78a311',.33,.28)
coal=paint('04 • Microtex','090b11',.64,.06)
navy=paint('05 • Charcoal composite','212830',.42,.23)
edge=paint('06 • Tungsten','4b5b65',.35,.43)
white=paint('07 • Ice lacquer','f7ffff',.32,.15)
metal=paint('08 • Machined aluminum','b2c8d8',.30,.65)
rubber=paint('09 • Tread','07090c',.68)
visor=paint('10 • Spectrum visor','112644',.12,.68)
ice=paint('11 • Cool flash','c9fcff',.24,.09,2.6)
hot=paint('12 • Sulfur strip','d9ff20',.22,.13,2.2)
glass=paint('13 • Blue film','177eaf',.26,.62)
def axis(v): return V((v[0],-v[1],v[2]))
def pivot(name,pos,parent=None):
    global part
    obj=bpy.data.objects.new(name,None)
    scene.collection.objects.link(obj)
    obj.empty_display_type='PLAIN_AXES'
    obj.empty_display_size=.066
    obj.rotation_mode='XYZ'
    loc=axis(pos)
    if parent: obj.parent=rig[parent][0]
    obj.location=loc-(rig[parent][1] if parent else V((0,0,0)))
    rig[name]=(obj,loc)
    part=name
def add(mat,verts,faces):
    vs,fs=geo[part][mat]
    start=len(vs)
    origin=rig[part][1]
    vs.extend(axis(p)-origin for p in verts)
    fs.extend(tuple(start+i for i in face[::-1]) for face in faces)
def box(mat,pos,size,bevel=.003,angle=(0,0,0),steps=2):
    bm=bmesh.new()
    bmesh.ops.create_cube(bm,size=1.)
    for v in bm.verts:
        v.co=V([v.co[i]*size[i] for i in range(3)])
    if bevel>0:
        bmesh.ops.bevel(bm,geom=list(bm.edges),offset=min(bevel,.48*min(size)),segments=steps,profile=.5,affect='EDGES')
    bm.verts.index_update()
    rot=Euler(tuple(radians(t) for t in angle)).to_matrix()
    add(mat,[rot@v.co+V(pos) for v in bm.verts],[[v.index for v in f.verts] for f in bm.faces])
    bm.free()
def curve(t,p):return copysign(abs(t)**p,t)
def strip(mat,rings,loop=False,cap=True):
    n=len(rings[0])
    verts=[v for ring in rings for v in ring]
    faces=[]
    for start in range(0,len(verts)-(0 if loop else n),n):
        for i in range(n):
            a=start+i
            b=start+(i+1)%n
            faces.append((a,b,(b+n)%len(verts),(a+n)%len(verts)))
    if not loop and cap:
        faces.extend((tuple(reversed(range(n))),tuple(range(len(verts)-n,len(verts)))))
    add(mat,verts,faces)
def loft(mat,x,profile,n=24,p=.86,folds=.0):
    rings=[]
    for j,row in enumerate(profile):
        z,rx,ry,dx,dy,tilt=(list(row)+[0]*3)[:6]
        line=[]
        for i in range(n):
            a=i*2*pi/n
            f=1+folds*(sin(5*a+j*.71)+.5*sin(8*a-j*1.4))
            line.append((x+dx+rx*curve(cos(a),p)*f,dy+ry*curve(sin(a),p)*f,z+tilt*sin(a+.61*j)))
        rings.append(line)
    strip(mat,rings)
def bulb(mat,pos,size,p=1.,n=24,k=12,angle=(0,0,0)):
    rot=Euler(tuple(radians(t) for t in angle)).to_matrix()
    rings=[]
    for j in range(k+1):
        a=(j/k-.5)*(pi-.006)
        c=curve(cos(a),p)
        rings.append([rot@V((size[0]*c*curve(cos(t*2*pi/n),p),size[1]*c*curve(sin(t*2*pi/n),p),size[2]*curve(sin(a),p)))+V(pos) for t in range(n)])
    strip(mat,rings)
def tube(mat,coords,r=.005,n=8,loop=False):
    points=list(map(V,coords))
    rings=[]
    right=None
    for j,o in enumerate(points):
        d=(points[(j+1)%len(points) if loop else min(j+1,len(points)-1)]-points[j-1 if loop else max(0,j-1)]).normalized()
        if right is None: right=d.orthogonal()
        up=d.cross(right).normalized()
        right=up.cross(d).normalized()
        rad=r[j] if isinstance(r,list) else r
        rings.append([o+rad*(cos(i*2*pi/n)*right+sin(i*2*pi/n)*up) for i in range(n)])
    strip(mat,rings,loop)
def disk(mat,pos,r,height,normal,edge=.002,n=28):
    d=V(normal).normalized()
    right=d.orthogonal().normalized()
    up=d.cross(right).normalized()
    h=height/2
    b=min(edge,h*.85)
    strip(mat,[[V(pos)+z*d+a*(cos(i*2*pi/n)*right+sin(i*2*pi/n)*up) for i in range(n)]
           for z,a in [(-h,r-b),(-h+b,r),(h-b,r),(h,r-b)]])
def facet(mat,points,b=.005):
    """Forged panel between arbitrary points, including a tiny rolled edge."""
    bm=bmesh.new()
    vs=[bm.verts.new(p) for p in points]
    bmesh.ops.convex_hull(bm,input=vs,use_existing_faces=False)
    bmesh.ops.dissolve_limit(bm,angle_limit=.002,verts=list(bm.verts),edges=list(bm.edges))
    if b:bmesh.ops.bevel(bm,geom=list(bm.edges),offset=b,segments=2,profile=.5,affect='EDGES',clamp_overlap=True)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.verts.index_update()
    add(mat,[v.co for v in bm.verts],[[v.index for v in f.verts] for f in bm.faces])
    bm.free()
def plate(mat,points,trans,b=.005):
    facet(mat,points+[V(p)+V(trans) for p in points],b)
def seven(y,z,size,ink):
    # Readable from each side, including the chase camera.
    direction = 1 if y > 0 else -1
    box(ink,(0,y,z+.046*size),(.11*size,.006,.026*size),.002,steps=1)
    box(ink,(.006*size*direction,y,z-.005*size),(.036*size,.007,.127*size),.002,(0,32*direction,0),1)
    box(ink,(-.041*size*direction,y,z+.018*size),(.026*size,.007,.015*size),.002,(0,28*direction,0),1)
def pair(mat,coords,s,r=.005):
    tube(mat,[(x*s,y,z) for x,y,z in coords],r,6)

pivot('Hips',(0,0,.96))
loft(coal,0,[(.855,.123,.087),(.89,.18,.117),(.944,.218,.136),(1.052,.205,.135),(1.115,.17,.117)],24,.8)
loft(navy,0,[(.993,.199,.12),(1.002,.225,.148),(1.065,.218,.146),(1.075,.197,.13)],24,.78)
loft(lime,0,[(1.021,.224,.149),(1.04,.224,.148)],24,.79)
box(coal,(0,.148,1.036),(.118,.036,.081),.019)
box(metal,(0,.163,1.036),(.09,.019,.061),.009)
box(coal,(0,.174,1.036),(.078,.009,.045),.003)
for i in range(3):box(hot,((i-1)*.019,.181,1.036),(.010,.005,.024),.002,(0,21,0),1)
for s in (-1,1):
    box(navy,(s*.176,.105,1.025),(.058,.043,.108),.012,(0,s*10,-s*39))
    box(white,(s*.182,.124,1.032),(.033,.012,.069),.005,(0,s*10,-s*39))
pivot('Chest',(0,0,1.1),'Hips')
# Compression suit, articulated abdomen, layered cuirass.
loft(coal,0,[(1.02,.165,.107),(1.046,.192,.13),(1.152,.184,.122),(1.297,.212,.132),(1.413,.248,.152),(1.5,.249,.132),(1.563,.161,.119),(1.595,.091,.09),(1.69,.079,.069)],24,.79)
for j in range(3):
    z=1.103+j*.061
    box(navy,(0,.126+j*.004,z),(.236+j*.033,.072,.089),.021,(6,0,0))
    for s in (-1,1):
        box(edge,(s*(.108+.011*j),.144+.005*j,z),(.019,.012,.066),.004,(0,s*11,-s*17))
loft(lime,0,[(1.215,.157,.129),(1.249,.191,.159),(1.342,.248,.181),(1.447,.27,.173),(1.503,.231,.159),(1.549,.159,.123)],28,.68)
for s in (-1,1):
    # Thin undercut black aeration line and stand-off shoulder wings.
    pair(coal,[(.007,.181,1.269),(.127,.164,1.282),(.212,.126,1.337),(.246,.087,1.405)],s,.013)
    pair(white,[(.113,.172,1.3),(.21,.139,1.358),(.239,.105,1.397)],s,.01)
    box(lime,(s*.174,.074,1.18),(.068,.09,.153),.023,(0,s*13,-s*24))
    for j in range(3):
        box(coal,(s*(.168+j*.006),.122,1.142+j*.033),(.053,.011,.012),.003,(0,-s*19,-s*23),1)
    plate(navy,[(s*.069,.156,1.499),(s*.155,.124,1.555),(s*.254,.072,1.51),(s*.226,.128,1.42)],(0,.023,0))
    box(white,(s*.164,.165,1.48),(.097,.016,.029),.005,(-10,0,-s*29))
    for j in range(2):
        box(coal,(s*(.175+.026*j),.173-.01*j,1.398+.022*j),(.013,.011,.072),.002,(0,s*28,-s*21),1)
box(coal,(0,.178,1.4),(.203,.04,.218),.020,steps=3)
box(navy,(0,.197,1.403),(.184,.013,.194),.006)
seven(.208,1.404,1.32,white)
for s in (-1,1):
    for j in range(3):
        box(hot if j==0 else edge,(s*.083,.204,1.342+.021*j),(.009,.006,.012),.002,steps=1)
# Shaped carbon back shell and illuminated counter-chevron for the chase view.
box(navy,(0,-.168,1.392),(.373,.072,.246),.033,steps=3)
box(coal,(0,-.196,1.389),(.206,.035,.223),.017)
seven(-.218,1.393,1.41,lime)
for s in (-1,1):
    pair(white,[(.01,-.178,1.235),(.103,-.171,1.257),(.171,-.154,1.282)],s,.009)
    pair(hot,[(.123,-.212,1.341),(.16,-.203,1.37),(.179,-.192,1.439)],s,.008)
    box(lime,(s*.17,-.17,1.495),(.071,.07,.105),.018,(0,s*14,s*28))
    for j in range(3):
        box(navy,(s*.163,-.202,1.47+.023*j),(.041,.012,.012),.002,(0,-s*8,s*28),1)
loft(navy,0,[(1.524,.103,.101),(1.549,.158,.15),(1.6,.151,.142),(1.631,.106,.098)],24,.77)
loft(white,0,[(1.563,.16,.15),(1.584,.157,.147)],24,.8)

pivot('Head',(0,0,1.63),'Chest')
# Composite helmet shell. The screen is curved in plan view and tapered at
# the temples, with cool blue laminate glints and a luminous asymmetric cut.
loft(lime,0,[(1.598,.097,.098),(1.634,.158,.188,0,.009),(1.683,.205,.236,0,.015),(1.768,.235,.248,0,.004),(1.89,.245,.251,0,-.008),(1.982,.223,.221,0,-.022),(2.05,.176,.161,0,-.034),(2.089,.106,.093,0,-.045),(2.101,.035,.032,0,-.046)],36,.91)
def shell(a,v,gap=0):
    # v=0 along the bottom of the visor. Lead edge dips at the central ridge.
    w=abs(a/1.42)
    return ((.247+gap)*sin(a),.016+(.266+gap)*cos(a)+.007*sin(v*pi),
            1.738+.049*w**1.7+(.189-.024*w)*v+.023*sin(pi*w))
def arc(mat,start,end,lo,hi,gap,steps=32):
    points=[]
    for j in range(steps+1):
        f=j/steps
        a=start+(end-start)*f
        for v in (lo(f),hi(f)):points.append(shell(a,v,gap))
    add(mat,points,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(steps)])
def line(mat,s0,s1,v,gap,r):
    tube(mat,[shell(s0+(s1-s0)*i/32,v,gap) for i in range(33)],r,8)
arc(coal,-1.42,1.42,lambda _: -.07,lambda _:1.08,.001)
arc(visor,-1.365,1.365,lambda _:0,lambda _:1,.006)
arc(glass,-1.302,1.302,lambda f:.09-.022*sin(f*pi),lambda f:.133-.02*sin(f*pi),.011)
arc(glass,-1.28,1.28,lambda f:.845+.07*cos(3*f),lambda _:1,.011)
line(navy,-1.41,1.41,0,.01,.012)
line(coal,-1.42,1.42,1.014,.008,.019)
line(lemon,-1.38,1.38,1.09,.014,.012)
for s in (-1,1):
    a,b=(.101,.945) if s==1 else (-.945,-.101)
    arc(hot,a,b,lambda f:.37+.12*(f if s==1 else 1-f),lambda f:.56-.038*(f if s==1 else 1-f),.018,14)
    arc(ice,a,b,lambda f:.472+.03*(f if s==1 else 1-f),lambda f:.54-.03*(f if s==1 else 1-f),.022,14)
    for j in range(3):
        a=1.03+.094*j
        b=a+.042
        arc(ice if j==0 else glass,*((a,b) if s==1 else (-b,-a)),lambda _: .365,lambda _: .575,.015,3)
    # Articulated jaw trim.
    plate(lemon,[(s*.018,.239,1.653),(s*.162,.186,1.709),(s*.219,.1,1.789),(s*.207,.071,1.701),(s*.123,.136,1.63)],(0,.021,0))
    pair(navy,[(.081,.25,1.702),(.151,.211,1.733),(.201,.144,1.773)],s,.012)
    # Turbine axle, fore-and-aft helmet cleat, twin upswept stabilizers.
    for off,r,h,mat in [(.223,.104,.07,coal),(.261,.089,.033,edge),(.278,.076,.013,lemon),(.287,.062,.014,coal),(.296,.045,.012,navy),(.306,.024,.012,hot)]:
        disk(mat,(s*off,-.012,1.838),r,h,(s,0,0),.003,24)
    upper=[(s*.214,.008,1.862),(s*.268,-.026,1.874),(s*.376,-.303,2.056),(s*.215,-.2,1.99),(s*.182,-.119,1.893)]
    plate(coal,upper,(0,0,-.051),.009)
    plate(lime,upper,(0,0,.029),.008)
    pair(hot,[(.265,-.018,1.873),(.317,-.153,1.969),(.372,-.294,2.067)],s,.007)
    lower=[(s*.235,-.023,1.775),(s*.268,-.06,1.774),(s*.34,-.269,1.818),(s*.196,-.201,1.833)]
    plate(white,lower,(0,0,.034),.006)
    pair(coal,[(.106,.132,2.049),(.101,.057,2.081),(.096,-.043,2.091),(.1,-.138,2.071),(.109,-.199,2.02),(.129,-.241,1.94),(.132,-.249,1.88)],s,.022)
    pair(white,[(.127,.116,2.047),(.126,.031,2.074),(.127,-.065,2.08),(.129,-.159,2.045),(.156,-.207,1.974)],s,.007)
box(navy,(0,.237,1.669),(.159,.083,.097),.024,(-17,0,0),3)
for j in range(3):
    box(coal,(0,.273+j*.002,1.649+.021*j),(.077+j*.015,.01,.012),.003,(-17,0,0),1)
box(coal,(0,-.24,1.819),(.27,.061,.126),.025)
for j in [-1,0,1]:
    box(hot if j==0 else edge,(0,-.273,1.82+j*.024),(.153-.04*abs(j),.011,.011),.003,steps=1)

for s,label in [(-1,'R'),(1,'L')]:
    x=.278*s
    pivot('Arm'+label,(x,0,1.48),'Chest')
    # Impact cap over a streamlined black stretch sleeve.
    loft(coal,x,[(1.106,.045,.059),(1.142,.075,.086),(1.225,.084,.09),(1.317,.093,.103),(1.445,.106,.114),(1.528,.09,.105),(1.566,.029,.045)],20,.87)
    loft(navy,x,[(1.363,.086,.115),(1.392,.13,.127,.025*s),(1.464,.143,.135,.029*s),(1.535,.112,.121,.013*s),(1.582,.046,.074)],20,.65)
    loft(lime,x,[(1.421,.118,.121,.02*s),(1.441,.143,.144,.034*s),(1.489,.14,.147,.024*s),(1.548,.109,.126,.014*s),(1.586,.061,.078),(1.59,.031,.035)],20,.68)
    plate(coal,[(x+s*.066,.077,1.492),(x+s*.112,.028,1.545),(x+s*.201,-.136,1.568),(x+s*.177,-.089,1.468)],(0,0,.021))
    box(navy,(x+s*.034,.145,1.48),(.106,.02,.072),.009,(0,s*11,-s*13))
    for j in range(3):box(hot if j==1 else white,(x+s*(.014+.024*j),.156-.004*j,1.479),(.014,.01,.041),.002,(0,s*19,-s*13),1)
    for j,mat in enumerate((white,lime)):
        z=1.284+j*.044
        loft(mat,x,[(z,.098,.113),(z+.025,.099,.114)],20,.82)
    disk(edge,(x+s*.082,0,1.184),.06,.022,(s,0,0))
    disk(coal,(x+s*.097,0,1.184),.048,.012,(s,0,0))
    pivot('Forearm'+label,(x,0,1.177),'Arm'+label)
    loft(coal,x,[(.877,.049,.061),(.928,.069,.079),(1.111,.094,.103),(1.178,.081,.086),(1.215,.048,.053)],20,.85)
    loft(navy,x,[(.911,.063,.077),(.948,.083,.089),(1.076,.098,.114),(1.129,.078,.098)],20,.7)
    plate(lime,[(x-s*.046,.073,.949),(x+s*.063,.063,.931),(x+s*.117,.045,1.11),(x+s*.053,.106,1.153),(x-s*.048,.095,1.081)],(0,.025,0),.007)
    pair(citron,[(.352,.088,.955),(.384,.081,1.08),(.367,.106,1.111)],s,.011)
    for j in range(2):box(coal,(x+s*.022,.121-.01*j,1.066-j*.043),(.1,.015,.018),.004,(-7,-s*21,0),1)
    box(edge,(x+s*.094,-.026,1.038),(.036,.118,.175),.016,(0,s*9,0))
    box(white,(x+s*.109,-.023,1.049),(.018,.077,.113),.007,(8,s*9,0))
    loft(lime,x,[(.904,.075,.082),(.928,.079,.085)],20,.84)
    pivot('Hand'+label,(x,0,.896),'Forearm'+label)
    bulb(coal,(x,.002,.842),(.064,.075,.09),.67,16,8)
    box(navy,(x+s*.051,0,.839),(.043,.123,.092),.017)
    for j in range(4):
        y=(1.5-j)*.032
        bulb(rubber,(x,y,.784+.004*j),(.056-.002*j,.02,.033),.67,10,5)
        box(lime,(x+s*(.054-.002*j),y,.79+.004*j),(.021,.027,.041),.007)
    bulb(navy,(x-s*.026,.068,.821),(.032,.027,.05),.82,12,6,(19,s*24,0))
    box(lemon,(x+s*.071,.004,.851),(.012,.078,.038),.005)
    x=.124*s
    pivot('Thigh'+label,(x,0,.96),'Hips')
    loft(coal,x,[(.473,.065,.082),(.536,.092,.103),(.61,.104,.111),(.707,.114,.134),(.849,.122,.14),(.948,.112,.127),(1.006,.061,.066)],22,.8)
    # Two-piece thigh guard, outer white competition stripes and thigh rails.
    loft(navy,x,[(.614,.094,.114),(.64,.106,.129),(.802,.117,.149),(.881,.113,.139),(.913,.095,.133)],20,.73)
    box(lime,(x+s*.087,.073,.786),(.088,.128,.239),.028,(2,s*9,-s*23),3)
    pair(white,[(.158,.126,.634),(.168,.15,.717),(.185,.153,.8),(.188,.132,.906)],s,.011)
    box(navy,(x+s*.129,.038,.792),(.034,.113,.178),.014,(0,s*10,-s*21))
    for j in range(3):
        box(white if j==0 else lime,(x+s*(.114+.006*j),.107,.74+.026*j),(.044,.016,.013),.002,(0,-s*26,-s*43),1)
    loft(edge,x,[(.632,.107,.128),(.644,.111,.131)],20,.79)
    pivot('Shin'+label,(x,0,.54),'Thigh'+label)
    loft(coal,x,[(.161,.064,.075),(.205,.075,.081),(.381,.096,.109,0,-.018),(.46,.094,.106),( .532,.1,.11),(.596,.085,.094),(.611,.058,.062)],20,.8)
    loft(navy,x,[(.198,.064,.083),(.224,.084,.096),(.388,.112,.127,0,-.021),(.436,.11,.122),(.462,.096,.106)],20,.66)
    box(edge,(x,.088,.513),(.203,.114,.181),.039,steps=3)
    box(lime,(x,.117,.522),(.172,.094,.149),.041,steps=3)
    box(coal,(x,.161,.535),(.105,.019,.039),.009)
    box(hot,(x,.174,.535),(.075,.009,.012),.003)
    plate(white,[(x-s*.05,.099,.418),(x+s*.056,.108,.435),(x+s*.072,.067,.238),(x+s*.016,.079,.255)],(0,.027,0),.007)
    pair(lime,[(.211,.064,.22),(.232,.064,.343),(.229,.073,.426)],s,.012)
    for j in range(2):box(lime,(x,-.14,.354+j*.029),(.131,.018,.017),.005,(-7,-s*21,0))
    loft(lime,x,[(.211,.088,.1),(.233,.085,.099)],20,.76)
    pivot('Foot'+label,(x,0,.135),'Shin'+label)
    loft(rubber,x,[(.001,.094,.17,0,.074),(.007,.111,.19,0,.077),(.033,.116,.195,0,.08),(.049,.111,.186,0,.077)],24,.64)
    loft(lime,x,[(.03,.112,.189,0,.078),(.04,.118,.2,0,.078),(.063,.114,.192,0,.078)],24,.61)
    loft(coal,x,[(.055,.111,.195,0,.077),(.094,.11,.188,0,.072),(.119,.106,.166,0,.056),(.158,.097,.128,0,.034),(.214,.093,.102,0,.001),(.227,.077,.084)],24,.63)
    box(white,(x,.189,.098),(.188,.147,.057),.026,(-14,0,0),3)
    box(lime,(x,.127,.155),(.164,.131,.048),.016,(-31,0,0))
    for j in range(3):
        box(navy,(x,.176-j*.028,.157+j*.016),(.128,.014,.012),.004,(-28,0,s*7))
    for k in (-1,1):
        box(navy,(x+k*.094,.019,.122),(.042,.194,.089),.017,(-15,0,0))
        box(lime,(x+k*.114,.031,.124),(.014,.157,.028),.006,(-20,0,0))
        box(white,(x+k*.118,-.015,.169),(.013,.064,.015),.004,(-20,0,0))
    box(lime,(x,-.094,.11),(.174,.039,.076),.017)
    box(rubber,(x,-.118,.106),(.116,.012,.041),.005)
    box(hot,(x,-.127,.112),(.079,.011,.013),.004)
    for j in range(5):
        box(rubber,(x,-.054+.057*j,.004),(.162,.036,.008),.002,(0,0,s*5),1)
assert len(rig)==15

# All disconnected trim pieces sharing a finish are joined within each articulated part.
for name,materials in geo.items():
    mesh=bpy.data.meshes.new(name+' • garment')
    vertices,faces,indices=[],[],[]
    for i,(mat,(vs,fs)) in enumerate(materials.items()):
        mesh.materials.append(mat)
        start=len(vertices)
        vertices.extend(vs)
        faces.extend([tuple(start+k for k in f) for f in fs])
        indices.extend([i]*len(fs))
    mesh.from_pydata(vertices,[],faces)
    mesh.polygons.foreach_set("material_index",indices)
    mesh.polygons.foreach_set("use_smooth",[True]*len(indices))
    mesh.update()
    obj=bpy.data.objects.new(name+' • form',mesh)
    scene.collection.objects.link(obj)
    obj.parent=rig[name][0]
    obj.select_set(True)
bpy.context.view_layer.objects.active=obj
scene.render.fps=60
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        space=area.spaces.active
        space.overlay.show_overlays=False
        space.shading.color_type='MATERIAL'
        space.region_3d.view_distance=3.44
        space.region_3d.view_location=(0,0,1.05)
        space.region_3d.view_rotation=Euler((radians(82),0,radians(15))).to_quaternion()
        space.clip_start=.01
bpy.ops.object.select_all(action='DESELECT')
bpy.context.preferences.filepaths.save_version=0
(BASE.parent/'public').mkdir(exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(BASE/'Aero.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(BASE.parent/'public'/'aero.glb'),export_format='GLB',export_yup=True,export_animations=False,export_texcoords=False,export_shared_accessors=True)

if 'preview' in sys.argv:
    scene.render.engine='CYCLES'
    scene.cycles.samples=6
    scene.cycles.use_denoising=True
    scene.render.resolution_x=810
    scene.render.resolution_y=1080
    scene.render.resolution_percentage=100
    scene.view_settings.view_transform='Khronos PBR Neutral'
    scene.world=bpy.data.worlds.new('Stage')
    scene.world.color=(.062,.081,.136)
    def aim(o,pt):
        o.rotation_euler=(V(pt)-o.location).to_track_quat('-Z','Y').to_euler()
    for pos,col,energy,size in [((-3,-4,5),(1,.85,.74),406,3),((3,-2,2),(.53,.82,1.),156,2),((-2,1,3),(.2,.76,1.),262,1.3),((2,1,3),(1,.62,.25),196,1.3)]:
        bpy.ops.object.light_add(type='AREA',location=pos)
        o=bpy.context.object
        o.data.energy=energy
        o.data.color=col
        o.data.shape='DISK'
        o.data.size=size
        aim(o,(0,0,1.2))
    bpy.ops.object.camera_add(location=(1.94,-6.8,1.93))
    o=bpy.context.object
    scene.camera=o
    aim(o,(0,0,1.04))
    o.data.lens=109
    for s,label in [(-1,'R'),(1,'L')]:
        rig['Arm'+label][0].rotation_euler=(.043,s*-.296,0)
        rig['Forearm'+label][0].rotation_euler=(-.57,0,0)
        rig['Thigh'+label][0].rotation_euler=(-.19,s*-.19,0)
        rig['Shin'+label][0].rotation_euler=(.36,0,0)
        rig['Foot'+label][0].rotation_euler=(-.17,s*.18,s*.19)
    scene.render.filepath='/tmp/bs-aero-fitting.png'
    bpy.ops.render.render(write_still=True)
