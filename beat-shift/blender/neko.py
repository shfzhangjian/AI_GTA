"""BeatShift • Neko. A mint track suit, reactive ear panels and cable tail.
Build from beat-shift with Blender -b --factory-startup --python blender/neko.py
Optional studio pass uses -- preview. Coordinates are (screen right, forward, up).
Pivots and modelling primitives share the original articulated stage rig.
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

mint=paint('01 • Tangerine variant • Neko lagoon','06dbac',.4)
aqua=paint('02 • Apricot variant • Polar mint','77ffdb',.35)
teal=paint('03 • Burnt variant • Pine shadow','008478',.43)
ink=paint('04 • Midnight fleece','101622',.52)
carbon=paint('05 • Sharkskin','252d40',.58)
edge=paint('06 • Sealed seams','414c62',.42)
white=paint('07 • Snow shell','f2fff9',.32)
steel=paint('08 • Powder aluminium','9bb1bd',.25,.4)
black=paint('09 • Soft rubber','080c15',.53)
glass=paint('10 • Smoked visor','031525',.2,.42)
glow=paint('11 • Mint matrix','16ffb4',.23,.06,2.9)
pixel=paint('12 • White phosphor','ebfff4',.21,.04,2.6)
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
def badge(x,y,z,scale,ink,slope=0):
    # Three offset slashes, the reflective sound-wave insignia.
    for j,h in enumerate((.038,.056,.038)):
        box(ink,(x+(j-1)*.019*scale,y-(j-1)*slope,z),(.011*scale,.005,h*scale),.001,(0,-25,0),1)

# Shallow inset plaques in the XZ plane. Support rings soften the edges but
# retain a clean triangular silhouette, even at head-on portrait scale.
def plate(mat,polygon,y,depth,edgewidth=.055):
    cx=sum(p[0] for p in polygon)/len(polygon)
    cz=sum(p[1] for p in polygon)/len(polygon)
    area=sum(a[0]*b[1]-a[1]*b[0] for a,b in zip(polygon,polygon[1:]+polygon[:1]))
    if area>0:polygon=list(reversed(polygon))
    profile=[(.0,.82),(.14,.985),(.32,1),(.78,1),(.965,.985),(1,1-edgewidth)]
    strip(mat,[[(cx+(x-cx)*k,y+(t-.5)*depth,cz+(z-cz)*k) for x,z in polygon] for t,k in profile])

def paw(x,y,z,scale,mat):
    bulb(mat,(x,y,z),(.041*scale,.006*scale,.029*scale),.8,12,6)
    for i in [-1,0,1]:
        bulb(mat,(x+i*.038*scale,y,z+(.056-abs(i)*.014)*scale),(.014*scale,.006*scale,.019*scale),.82,10,5,(0,i*22,0))

pivot("Hips",(0,0,.96))
loft(ink,0,[(.865,.151,.105),(.897,.204,.139),(.971,.232,.146),(1.026,.204,.148),(1.083,.181,.128)],24,.78,.018)
loft(mint,0,[(.987,.222,.147),(.996,.231,.151),(1.043,.222,.148),(1.047,.214,.143)],24,.73)
box(black,(0,.159,1.017),(.113,.032,.063),.011)
box(aqua,(0,.18,1.017),(.071,.009,.033),.004)
box(ink,(0,.187,1.017),(.05,.006,.016),.002)
for s in [-1,1]:
    box(carbon,(s*.148,.125,1.014),(.035,.028,.082),.005,(0,0,-s*22))
    box(steel,(s*.148,.144,1.027),(.019,.006,.017),.003,(0,0,-s*22))
# Curled cable accessory. Its root is a rigid hip socket, well above the deck.
def tail(k):
    return (-.043-.483*sin(pi*k*.738),-.125-.301*sin(k*pi*.60),.994-.369*sin(k*pi*1.255)+.076*k)
disk(teal,tail(0),.092,.068,(0,-1,0),.009,18)
tube(ink,[tail(j/52) for j in range(53)],.036,12)
for j in range(4):
    t=.68+j*.072
    tube(mint if j%2==0 else white,[tail(t+j*.012) for j in range(4)],[.035,.042,.042,.036],12)
tube(mint,[tail(t) for t in [.938,.953,.977,1]],[.033,.048,.051,.048],14)
bulb(glow,tail(1),(.047,.047,.046),.9,14,8)
pivot('Chest',(0,0,1.10),'Hips')
loft(ink,0,[(1.016,.16,.117),(1.075,.189,.139),(1.15,.184,.136),(1.29,.192,.137),(1.4,.237,.151),(1.528,.233,.135),(1.565,.126,.095),(1.72,.107,.096)],24,.88,.013)
# White technical shell with mint cropped jacket, contrast rib at the hem.
loft(white,0,[(1.053,.177,.132),(1.064,.217,.156),(1.08,.22,.163,0,0,.006),(1.111,.198,.144),(1.178,.213,.155),(1.223,.211,.145)],24,.82,.02)
loft(teal,0,[(1.128,.18,.132),(1.132,.224,.164),(1.173,.226,.163),(1.19,.199,.142)],24,.82)
loft(mint,0,[(1.154,.215,.146),(1.169,.243,.167),(1.201,.24,.175,0,0,.012),(1.232,.228,.168,0,0,.011),(1.309,.233,.171,0,0,.009),(1.393,.258,.181),(1.452,.266,.166),(1.497,.248,.15),(1.55,.197,.132),(1.566,.11,.101)],28,.82,.017)
loft(white,0,[(1.415,.254,.16),(1.432,.275,.18),(1.488,.27,.17),(1.526,.247,.155),(1.566,.18,.136)],28,.83)
# Oversized folded collar and double throat zip.
loft(teal,0,[(1.492,.151,.117,0,-.044),(1.524,.216,.19,0,-.061),(1.59,.231,.214,0,-.056),(1.62,.181,.164,0,-.051)],24,.91)
loft(ink,0,[(1.472,.113,.133),(1.49,.18,.168),(1.52,.194,.185),(1.556,.178,.18),(1.625,.159,.151),(1.662,.135,.135),(1.697,.114,.108)],24,.77)
loft(mint,0,[(1.506,.163,.166),(1.512,.196,.19),(1.528,.195,.19),(1.534,.175,.166)],24,.84)
for s in [-1,1]:
    tube(ink,[(s*.195,.121,1.226),(s*.161,.151,1.25),(s*.138,.161,1.29)],.009)
    box(white,(s*.177,.155,1.242),(.018,.011,.049),.003,(0,-s*38,-s*23))
    tube(carbon,[(s*.073,.168,1.536),(s*.086,.181,1.453),(s*.08,.184,1.422),(s*.078,.191,1.366+s*.024)],.006)
    box(steel,(s*.078,.19,1.34+s*.024),(.013,.014,.054),.003)
tube(teal,[(0,.166,1.139),(0,.179,1.193),(0,.175,1.288),(0,.188,1.42),(0,.174,1.51)],.009)
# Strap sculpted around the torso, and the tilted hard-shell sling.
tube(ink,[(-.198,.075,1.537),(-.178,.137,1.505),(-.095,.185,1.421),(.006,.197,1.334),(.14,.165,1.222),(.194,.12,1.183)],.031,10)
box(black,(.035,.201,1.309),(.302,.07,.124),.033,(0,27,0),3)
box(carbon,(.032,.232,1.304),(.263,.041,.1),.021,(0,27,0))
box(ink,(.015,.255,1.298),(.154,.01,.074),.006,(0,27,0))
box(steel,(-.104,.21,1.433),(.059,.028,.086),.008,(0,32,0))
box(ink,(-.104,.226,1.433),(.039,.009,.055),.003,(0,32,0))
paw(.01,.264,1.285,.61,glow)
for i in range(3):
    box(mint,(.099+.018*i,.254,1.29-.009*i),(.008,.009,.043),.002,(0,26,0),1)
# Raised rear speaker housing, active equalizer and diagonal suspension tape.
box(ink,(0,-.174,1.322),(.34,.099,.335),.045,steps=3)
box(white,(0,-.211,1.324),(.311,.062,.298),.03,steps=3)
box(carbon,(0,-.246,1.321),(.253,.029,.239),.014)
disk(black,(0,-.258,1.318),.108,.021,(0,-1,0),.004,22)
disk(mint,(0,-.27,1.318),.097,.012,(0,-1,0),.003,24)
disk(ink,(0,-.278,1.318),.087,.012,(0,-1,0),.003,24)
paw(0,-.286,1.295,1.08,glow)
for i in range(5):
    box(aqua,(.04*(i-2),-.244,1.46),(.029,.007,.013),.002,steps=1)

pivot('Head',(0,0,1.63),'Chest')
# Ear tips are a single rigid extension of the helmet, indexed by Head.
bulb(white,(0,-.026,1.843),(.262,.241,.221),.79,32,16)
for s in [-1,1]:
    poly=[(.044,2.002),(.071,2.057),(.224,2.196),(.245,2.206),(.259,2.195),(.282,1.969),(.258,1.918),(.193,1.926)]
    def patch(f,y,d,mat):
        plate(mat,[(s*(.198+(x-.198)*f),2.036+(z-2.036)*f) for x,z in poly],y,d)
    patch(1,-.012,.165,ink)
    patch(.945,.061,.069,white)
    patch(.744,.095,.037,teal)
    patch(.57,.113,.019,glow)
    patch(.37,.122,.011,mint)
    patch(.76,-.092,.026,mint)
    patch(.50,-.105,.017,carbon)
    tube(glow,[(s*.167,-.116,2.048),(s*.219,-.116,2.099),(s*.227,-.116,2.011)],.008)
# Split white jaw and continuous midnight curved screen.
bulb(ink,(0,.072,1.83),(.257,.19,.176),.745,32,16)
bulb(glass,(0,.099,1.841),(.245,.177,.149),.67,40,16)
def rim(rx,rz,forward):
    return [(rx*curve(cos(a),.81),forward-.113*abs(cos(a))**1.63,1.839+rz*curve(sin(a),.79)) for a in (2*pi*j/44 for j in range(44))]
tube(mint,rim(.237,.159,.209),.022,10,True)
tube(aqua,rim(.246,.165,.21),.006,8,True)
for s in [-1,1]:
    # Angled feline eyes and short eyebrow dashes inlaid into the visor.
    tube(glow,[(s*.042,.276,1.832),(s*.068,.276,1.859),(s*.092,.274,1.874),(s*.121,.27,1.89),(s*.148,.258,1.905)],[.009,.021,.025,.022,.005],12)
    bulb(glow,(s*.089,.276,1.841),(.019,.012,.042),.75,16,9,(0,s*13,-s*12))
    bulb(pixel,(s*.092,.286,1.852),(.008,.006,.032),.75,12,7,(0,s*14,-s*12))
    for j in range(2):
        tube(aqua,[(s*(.126-.008*j),.268,1.802-.02*j),(s*(.18-.006*j),.237,1.812-.021*j)],.0055)
    # Collar-like side audio module, exterior venting and illuminated cheek fins.
    for off,rad,h,mat in [(.247,.103,.061,carbon),(.276,.093,.036,mint),(.296,.079,.019,black),(.307,.066,.01,glow),(.315,.055,.015,ink)]:
        disk(mat,(s*off,-.003,1.819),rad,h,(s,0,0),.004,22)
    for j in [-1,0,1]:
        box(white,(s*.325,.018*j,1.82),(.008,.008,.06-.021*abs(j)),.002,(13,0,0))
    plate(white,[(s*x,z) for x,z in [(.167,1.714),(.238,1.833),(.265,1.82),(.278,1.75),(.201,1.671),(.162,1.678)]],.107,.101)
    for j in [0,1]:
        box(teal,(s*(.219+.024*j),.165,1.722+.017*j),(.012,.013,.052),.003,(0,-s*32,0))
    tube(ink,[(s*.063,-.255,1.793),(s*.107,-.249,1.833),(s*.159,-.237,1.894),(s*.181,-.201,1.98)],.012)
    box(glow,(s*.088,-.254,1.837),(.063,.012,.017),.004,(0,-s*42,s*16))
plate(glow,[(-.021,1.808),(.021,1.808),(.006,1.79),(-.006,1.79)],.279,.008)
for s in [-1,1]:
    tube(aqua,[(0,.276,1.787),(s*.017,.276,1.77),(s*.039,.274,1.779)],.004)
disk(ink,(0,-.263,1.88),.078,.016,(0,-1,0),.005,24)
paw(0,-.275,1.86,.87,glow)
for s,label in [(-1,'R'),(1,'L')]:
    x=.278*s
    pivot('Arm'+label,(x,0,1.48),'Chest')
    loft(ink,x,[(1.12,.065,.066),(1.138,.086,.088),(1.185,.092,.095),(1.29,.096,.098),(1.416,.1,.11),(1.51,.073,.082)],20,.86)
    # Capped, inflated snow-white sleeves with a layered split cuff.
    loft(white,x,[(1.206,.076,.08),(1.22,.115,.11),(1.255,.13,.135,0,0,.01),(1.282,.116,.125,0,0,.015),(1.322,.128,.142,0,0,.009),(1.371,.128,.138),(1.466,.125,.135),(1.503,.116,.128),(1.541,.088,.099,-.012*s),(1.571,.037,.048,-.024*s)],22,.89,.017)
    loft(mint,x,[(1.224,.111,.112),(1.228,.129,.128),(1.267,.135,.144),(1.271,.124,.129)],20,.85)
    loft(ink,x,[(1.283,.118,.123),(1.29,.131,.143),(1.306,.131,.144),(1.31,.112,.118)],20,.84)
    tube(mint,[(x+s*.112,.042,1.339),(x+s*.121,.038,1.425),(x+s*.103,.044,1.497),(x+s*.057,.03,1.54),(x+.01*s,.032,1.558)],.012)
    box(ink,(x+s*.128,0,1.39),(.026,.136,.101),.012)
    for j in range(3):
        box(aqua,(x+s*.143,.026*(j-1),1.388),(.007,.016,.061-.022*abs(j-1)),.002,(18,0,0),1)
    pivot('Forearm'+label,(x,0,1.177),'Arm'+label)
    loft(carbon,x,[(.873,.058,.068),(.929,.069,.074),(1.013,.085,.087),(1.135,.092,.096),(1.191,.071,.08),(1.214,.054,.051)],20,.85)
    loft(mint,x,[(.917,.074,.08),(.927,.086,.091),(.981,.094,.104,0,0,.009),(1.05,.11,.115),(1.099,.105,.11),(1.115,.092,.09)],20,.78)
    loft(black,x,[(.887,.062,.07),(.898,.084,.091),(.948,.086,.092),(.954,.082,.082)],20,.79)
    loft(glow,x,[(.949,.081,.091),(.952,.094,.1),(.963,.093,.099),(.967,.08,.091)],18,.81)
    box(white,(x+s*.1,0,1.027),(.031,.154,.143),.015,(0,s*8,0))
    box(ink,(x+s*.117,0,1.025),(.017,.114,.121),.008,(0,s*8,0))
    for j in range(3):
        box(glow,(x+s*(.126+.004*j),0,.998+.027*j),(.008,.072-.014*j,.012),.003,(0,s*8,0),1)
    pivot('Hand'+label,(x,0,.896),'Forearm'+label)
    bulb(black,(x,0,.84),(.065,.068,.085),.81,16,9)
    box(white,(x+s*.05,0,.839),(.04,.114,.081),.018)
    for j in range(4):
        y=(1.5-j)*.033
        bulb(ink,(x,y,.785+.004*j),(.053,.019,.035),.71,12,6)
        box(aqua,(x+s*.049,y,.794+.004*j),(.02,.028,.041),.008)
    bulb(white,(x-s*.029,.064,.821),(.031,.027,.046),.79,12,7,(19,s*24,0))
    box(mint,(x+s*.073,.002,.839),(.007,.078,.029),.003,steps=1)
    x=.124*s
    pivot('Thigh'+label,(x,0,.96),'Hips')
    loft(ink,x,[(.473,.068,.081),(.486,.087,.107),(.541,.1,.107),(.699,.109,.119),(.876,.119,.124),(.951,.1,.101)],20,.88)
    # Loose woven basketball shorts and paired reflective hem bars.
    loft(carbon,x,[(.615,.113,.117),(.633,.137,.157),(.683,.142,.158,0,0,.006),(.765,.133,.149,0,0,.011),(.825,.145,.154),(.924,.133,.147),(.988,.104,.118),(1.004,.078,.092)],24,.77,.021)
    loft(mint,x,[(.612,.119,.127),(.618,.146,.166),(.654,.148,.169),(.666,.14,.157)],20,.72)
    loft(white,x,[(.657,.141,.158),(.663,.151,.17),(.686,.151,.172),(.695,.132,.151)],20,.72)
    box(black,(x+s*.131,.044,.798),(.047,.176,.191),.016,(0,0,-s*15))
    box(ink,(x+s*.146,.049,.8),(.043,.142,.164),.015,(0,0,-s*15))
    box(mint,(x+s*.163,.056,.839),(.016,.138,.034),.006,(0,0,-s*15))
    box(white,(x+s*.05,.157,.828),(.086,.015,.084),.007,(0,-s*12,-s*9))
    badge(x+s*.05,.167,.829,.81,ink,s*.003)
    pivot('Shin'+label,(x,0,.54),'Thigh'+label)
    loft(ink,x,[(.155,.067,.078),(.199,.084,.083),(.33,.084,.086,0,-.013),(.415,.099,.112,0,-.017),(.522,.1,.107),(.59,.084,.095),(.608,.072,.08)],22,.87)
    bulb(black,(x,.082,.508),(.101,.05,.107),.77,16,9)
    bulb(edge,(x,.11,.509),(.082,.034,.093),.73,16,8)
    for j in [-1,1]:
        tube(mint,[(x,.146,.51),(x+j*.061,.136,.543)],.008)
    loft(white,x,[(.178,.078,.081),(.195,.097,.098),(.216,.105,.091,0,0,.006),(.29,.09,.095,0,-.011,.009),(.349,.096,.103,0,-.011),(.367,.092,.098,0,-.016)],20,.88)
    for j in [0,1]:
        z=.292+.033*j
        loft(mint if j else black,x,[(z,.093,.101,0,-.009),(z+.005,.103,.111,0,-.01),(z+.022,.103,.111,0,-.011),(z+.025,.092,.101,0,-.011)],18,.88)
    box(black,(x+s*.091,-.009,.389),(.029,.06,.11),.011)
    box(glow,(x+s*.108,-.009,.39),(.009,.016,.081),.003)
    # High-top dance sneaker. Segmented outsole, wedge midsole and offset toe box.
    pivot('Foot'+label,(x,0,.135),'Shin'+label)
    loft(black,x,[(.004,.093,.172,0,.074),(.009,.105,.188,0,.077),(.026,.111,.192,0,.079),(.042,.107,.188,0,.077)],24,.62)
    for j in range(7):
        box(mint if j in (0,4,5) else black,(x,-.068+j*.047,.004),(.144 if j in (0,6) else .166,.027,.008),.002,(0,0,-s*6),1)
    loft(white,x,[(.02,.105,.189,0,.078),(.028,.114,.195,0,.078),(.044,.116,.196,0,.078),(.064,.114,.194,0,.078),(.074,.105,.19,0,.078)],24,.62)
    loft(mint,x,[(.055,.105,.187,0,.078),(.062,.114,.196,0,.078),(.074,.113,.194,0,.078),(.081,.105,.184,0,.076)],24,.62)
    loft(ink,x,[(.064,.103,.189,0,.078),(.083,.109,.189,0,.078),(.106,.106,.183,0,.078),(.126,.102,.16,0,.058),(.153,.096,.135,0,.035),(.182,.095,.112,0,.011),(.19,.093,.11,0,.004),(.2,.08,.096,0,.004)],24,.69)
    loft(ink,x,[(.165,.093,.107,0,.005),(.173,.099,.112,0,.008),(.206,.098,.103,0,.005),(.22,.092,.098,0,.002),(.226,.078,.086,0,.001)],24,.72)
    box(ink,(x,.147,.161),(.128,.157,.046),.022,(-33,0,0),3)
    for j in range(4):
        box(white,(x,.199-j*.026,.151+j*.016),(.13,.019,.015),.007,(-26,0,(-1)**j*6))
    box(mint,(x,.103,.213),(.147,.032,.038),.012,(-29,0,0))
    badge(x,.124,.213,.46,ink)
    for k in (-1,1):
        box(mint,(x+k*.095,.011,.127),(.027,.158,.055),.013,(-15,0,0))
        box(white,(x+k*.108,.059,.112),(.014,.158,.029),.006,(-28,0,0))
        box(black,(x+k*.112,-.014,.046),(.013,.116,.026),.006)
        box(glow,(x+k*.119,-.015,.046),(.006,.077,.009),.002)
    for j in range(3):
        box(ink,(x+(j-1)*.035,.273,.038),(.017,.007,.01),.002)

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
bpy.ops.wm.save_as_mainfile(filepath=str(BASE/'Neko.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(BASE.parent/'public'/'neko.glb'),export_format='GLB',export_yup=True,export_animations=False,export_texcoords=False,export_shared_accessors=True)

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
    o.data.lens=97
    for s,label in [(-1,'R'),(1,'L')]:
        rig['Arm'+label][0].rotation_euler=(.043,s*-.296,0)
        rig['Forearm'+label][0].rotation_euler=(-.57,0,0)
        rig['Thigh'+label][0].rotation_euler=(-.19,s*-.19,0)
        rig['Shin'+label][0].rotation_euler=(.36,0,0)
        rig['Foot'+label][0].rotation_euler=(-.17,s*.18,s*.19)
    scene.render.filepath='/tmp/bs-neko-fit.png'
    bpy.ops.render.render(write_still=True)
