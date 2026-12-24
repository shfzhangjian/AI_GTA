"""Original character sculpts for the market. Blender 5.2
/Applications/Blender.app/Contents/MacOS/Blender -b -t 4 -P art/people.py
Coordinates in meters. Sculpt in player space (+Y up, +Z toward cart),
then transform into Blender space. Each mesh origin is a joint's pivot.
"""
import bpy, math
from math import pi, sin, cos, sqrt
from pathlib import Path
from mathutils import Vector
from functools import lru_cache

here=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
bpy.context.preferences.filepaths.save_version=0
mat=bpy.data.materials.new('Market • hand-painted linen')
mat.use_nodes=True
mat.use_backface_culling=True
n=mat.node_tree.nodes
n.get("Principled BSDF").inputs['Roughness'].default_value=.70
color=n.new('ShaderNodeVertexColor')
color.layer_name='Pigment'
color.location.x=-340
mat.node_tree.links.new(color.outputs[0],n.get("Principled BSDF").inputs[0])

@lru_cache(None)
def linear(rgb):
    conv=lambda a: ((a/255+.055)/1.055)**2.4 if a>10 else a/3294.6
    return tuple(conv(int(rgb[i:i+2],16)) for i in (0,2,4))

def mul(c,v):
    return tuple(min(1,t*v) for t in (linear(c) if isinstance(c,str) else c))

def v3(xyz):
    x,y,z=xyz
    return Vector((x,-z,y))

def power(x,k):
    return math.copysign(abs(x)**k,x)

class Part:
    def __init__(self,name,p,parent):
        self.name=person+'_'+name
        self.p=Vector(p)
        self.parent=parent
        self.verts=[]; self.cols=[]; self.faces=[]
        parts.append(self)
    def vertex(self,p,c):
        self.verts.append(v3(Vector(p)-self.p)); self.cols.append((*c,1.0))
        return len(self.verts)-1
    def band(self,rings,cap=True):
        # CCW profile as seen from above. Progress bottom to top.
        for a,b in zip(rings,rings[1:]):
            for i in range(len(a)):
                self.faces.append((a[i-1],a[i],b[i],b[i-1]))
        if cap:
            self.faces+=[tuple(reversed(rings[0])),tuple(rings[-1])]
    def finish(self):
        mesh=bpy.data.meshes.new(self.name)
        mesh.from_pydata(self.verts,[],self.faces)
        mesh.materials.append(mat)
        mesh.polygons.foreach_set('use_smooth',[True]*len(self.faces))
        attr=mesh.color_attributes.new(name="Pigment",type='BYTE_COLOR',domain='POINT')
        attr.data.foreach_set('color',[c for col in self.cols for c in col])
        mesh.color_attributes.active_color=attr
        mesh.update()
        obj=bpy.data.objects.new(self.name,mesh)
        coll.objects.link(obj)
        self.obj=obj
        obj.parent=self.parent.obj if self.parent else root
        obj.location=v3(self.p-(self.parent.p if self.parent else Vector()))
        return obj

def profile(rows,c,n=16,x=0,z=0,k=1,twist=0):
    # rows: y, half width, half depth, center Z, center X, local tone
    rings=[]
    for j,row in enumerate(rows):
        y,rx,rz,*o=row
        dz,dx,shade=(o+[0]*(2-len(o))+[1])[:3]
        ids=[]
        for i in range(n):
            a=2*pi*i/n+twist
            ids.append(P.vertex((x+dx+rx*power(sin(a),k),y,z+dz+rz*power(cos(a),k)),mul(c,shade*(.81+.19*min(1,j*3/(len(rows)-1))))))
        rings.append(ids)
    P.band(rings)

def ball(p,r,c,n=12,m=8,rot=0,k=1,ry=0):
    x,y,z=p
    rx,hy,rz=r if isinstance(r,tuple) else (r,r,r)
    rings=[]
    for j in range(m+1):
        a=(j/m-.5)*(pi-.055)
        u=power(cos(a),k); dy=hy*power(sin(a),k)
        ids=[]
        for i in range(n):
            t=2*pi*i/n
            dx=rx*u*power(sin(t),k); dz=rz*u*power(cos(t),k)
            xx=dx*cos(rot)-dy*sin(rot); yy=dx*sin(rot)+dy*cos(rot)
            ids.append(P.vertex((x+xx*cos(ry)+dz*sin(ry),y+yy,z+dz*cos(ry)-xx*sin(ry)),mul(c,.90+.10*sin(a))))
        rings.append(ids)
    P.band(rings)

def line(points,r,c,n=7):
    # Parallel transport cross sections to avoid twisted curves and reflections.
    rings=[]
    pts=[Vector(p) for p in points]
    axis=None
    for j,p in enumerate(pts):
        dy=(pts[min(j+1,len(pts)-1)]-pts[max(j-1,0)]).normalized()
        if axis is None:
            axis=Vector((0,0,1)) if abs(dy.z)<.92 else Vector((0,1,0))
        sideways=dy.cross(axis).normalized()
        axis=sideways.cross(dy)
        radius=r[j] if type(r) in [tuple,list] else r
        rings.append([P.vertex(p+radius*(axis*cos(2*pi*i/n)+sideways*sin(2*pi*i/n)),mul(c,1.0)) for i in range(n)])
    P.band(rings)

def curve(points,r,c,n=7,steps=8):
    def at(points,t):
        pts=points[:]
        while len(pts)>1:pts=[v*(1-t)+w*t for v,w in zip(pts,pts[1:])]
        return pts[0]
    line([at([Vector(p) for p in points],j/steps) for j in range(steps+1)],
         [at(r,j/steps) for j in range(steps+1)] if type(r) in [tuple,list] else r,c,n)

def hoop(p,r,c,w=.005,n=26,ry=0):
    x,y,z=p; rx,ryy=r
    line([(x+rx*sin(a*2*pi/n)*cos(ry),y+ryy*cos(a*2*pi/n),z-rx*sin(a*2*pi/n)*sin(ry)) for a in range(n+1)],w,c,6)

def blossom(x,y,z,r,inner='f9ac2c',petal='fff5df'):
    for j in range(5):
        t=2*pi*j/5
        ball((x+sin(t)*r*.61,y+cos(t)*r*.61,z),(r*.29,r*.42,r*.20),petal,7,4,rot=-t)
    ball((x,y,z+r*.12),(r*.33,r*.33,r*.24),inner,8,5)

milk='fff2d9'; white='fffafa'; gold='ffbd3c'; navy='233457'; black='291c2b'
# complexion, cheek, hair, iris, trousers, shoe, main textile, trim
swatch={
    'gran':('f6bf92','ec8d7e','bcb4c9','533749','3d3452','782e48','ac3860','ee7a5f'),
    'mom':('ffbf8b','f58a73','55302c','62383b','2f435d','b24328','ef6135','ffe4ad'),
    'student':('ffcea4','ff9882','282139','352335','293456','1456a3','226ed2','ffcc48'),
    'clerk':('f1a06f','dd6955','402538','482437','2e3745','19544e','0a866f','fff3d7'),
    'man':('bd7753','bd5c4c','2d2030','392137','886348','37324a','53755e','edac59')
}
def face():
    global P
    P=head
    # Rounded cheekbones taper to small chin. Highlights continue into ears.
    profile([(1.246,.034,.044,.024),(1.257,.091,.094,.025),(1.281,.142,.126,.025),
       (1.315,.183,.151,.022),(1.358,.21,.171,.018),(1.394,.219,.181,.012),
       (1.452,.222,.196,.002),(1.506,.218,.196,-.002),(1.574,.209,.18,-.01),
       (1.629,.175,.156,-.022),(1.678,.124,.1,-.027),(1.695,.055,.049,-.036)],skin,32,k=.87)
    for s in [-1,1]:
        ball((.214*s,1.38,-.001),(.04,.054,.033),skin)
        ball((.231*s,1.381,.022),(.016,.029,.012),blush,9,6)
        if person in ('gran','mom','clerk'):
            ball((.229*s,1.343,.028),(.014,.015,.011),gold,10,6)
            if person=='gran':ball((.23*s,1.322,.025),(.015,.018,.014),'54c2bd',10,6)
        # Sideburns
        ball((.205*s,1.49,.044),(.02,.069,.03),hair,10,7,rot=.15*s)
        if person!='man':
            ball((.134*s,1.37,.156),(.035,.014,.007),blush,12,6,rot=.1*s,ry=.45*s)
            if person in ('student','clerk'):
                for j in range(3): ball((s*(.117+.013*j),1.374-(j%2)*.006,.173-.006*j),.0032,'c35b49',6,4)
        # Eyebrows with lifted center
        d=.02 if person=='gran' else .002
        curve([(.047*s,1.505+d,.195),(.072*s,1.525+d,.192),(.104*s,1.525+d,.183),(.136*s,1.506+d,.161)],[.005,.012,.011,.002],mul(hair,.57),7,7)
        if person=='gran':
            # Tortoiseshell glasses with brass bridge, arms and nose pads
            hoop((s*.098,1.443,.211),(.084,.073),'55314b',.008,32,ry=.23*s)
            hoop((s*.098,1.443,.211),(.077,.066),'cf8543',.0028,32,ry=.23*s)
            curve([(.177*s,1.462,.194),(.211*s,1.46,.154),(.23*s,1.43,.008)],.007,'563648',6,6)
            ball((s*.177,1.464,.194),(.009,.008,.01),gold,8,5)
            curve([(.135*s,1.318,.156),(.14*s,1.328,.158),(.147*s,1.342,.151)],[.002,.003,.001],mul(blush,1.08),5,5)
    if person=='gran':curve([(-.023,1.452,.229),(0,1.465,.236),(.023,1.452,.229)],.005,gold,7,5)
    # Small button nose
    ball((0,1.389,.191),(.021,.017,.021),mul(skin,.96))
    if person=='man':
        # Shaped jaw, moustache, short beard
        profile([(1.231,.067,.08,.026),(1.243,.13,.121,.019),(1.273,.166,.145,.015),(1.307,.187,.162,.015),(1.338,.198,.163,.014),(1.364,.183,.148,.008)],hair,24,k=.78)
        for s in [-1,1]:
            ball((.18*s,1.347,.069),(.039,.099,.035),hair,11,6,-.43*s)
            ball((.046*s,1.359,.185),(.056,.019,.013),hair,11,6,-.24*s)
    # smile
    if person=='man':
        curve([(-.05,1.343,.182),(-.03,1.321,.182),(.023,1.318,.182),(.05,1.343,.182)],[.002,.007,.007,.002],'ed946d',7,12)
    elif person in ('mom','student'):
        # Smile ribbons follow the curvature of the cheeks.
        def smile(t,u):
            y=1.349-(1-t*t)*(.008+.025*u)
            z=.174+.357*(y-1.315)-.003*t*t+.003
            return (.055*t,y,z)
        for u0,u1,c in [(0,.245,milk),(.245,.759,'66232c'),(.759,1,'cc5951')]:
            for j in range(14):
                t0=j/7-1
                t1=(j+1)/7-1
                P.faces.append(tuple(P.vertex(smile(t,u),linear(c)) for t,u in [(t0,u1),(t1,u1),(t1,u0),(t0,u0)]))
        curve([(-.053,1.348,.182),(-.032,1.335,.185),(.031,1.335,.185),(.053,1.348,.182)],[.002,.003,.003,.002],'713237',6,10)
    else:
        curve([(-.053,1.345,.179),(-.028,1.318,.176),(.03,1.32,.176),(.053,1.349,.181)],[.003,.007,.007,.002],'813536',7,12)
    P=Part('eyes',(0,1.438,.18),head)
    for s in [-1,1]:
        x=.092*s; ey=1.438
        ball((x,ey,.182),(.038,.049,.014),white,14,9,ry=.31*s)
        ball((x-.002*s,ey,.193),(.028,.043,.011),iris,12,9,ry=.3*s)
        ball((x-.003*s,ey+.004,.199),(.022,.032,.009),'241a27',11,8,ry=.3*s)
        ball((x-.01,ey+.02,.207),(.009,.011,.005),white,8,5)
        ball((x+.009,ey-.014,.208),(.004,.004,.003),'ffd3b3',6,4)
        curve([(.06*s,ey+.02,.2),(.079*s,ey+.064,.191),(.124*s,ey+.056,.182),(.132*s,ey+.008,.171)],[.001,.006,.009,.003],black,6,8)
        if person!='man':
            curve([(.122*s,ey+.027,.183),(.135*s,ey+.027,.176),(.147*s,ey+.043,.171)],[.005,.004,.001],black,6,5)

def hairdo():
    global P
    P=head
    hi=mul(hair,1.32)
    lo=mul(hair,.75)
    # Skull cap and nape; shaped temples
    ball((0,1.505,-.095),(.235,.226,.163),hair,24,13,k=.84)
    profile([(1.503,.213,.168,-.035),(1.541,.236,.203,-.013),(1.61,.229,.207,-.014),
             (1.677,.198,.175,-.02),(1.718,.139,.123,-.027),(1.743,.048,.055,-.04)],hair,24,k=.82)
    if person=='gran':
        # Curled silver swoop, chignon, pearl pin
        for s in [-1,1]:
            ball((s*.133,1.601,.126),(.134,.07,.08),hair,15,9,rot=-s*.66,ry=s*.28)
            ball((s*.21,1.515,.063),(.042,.084,.062),hair,12,8,rot=s*.13)
        ball((-.034,1.636,.166),(.138,.068,.074),hair,17,9,rot=.26)
        for i in range(3):
            curve([(.051+i*.01,1.667,.199),(.008,1.633+i*.024,.257),(-.102,1.562+i*.018,.242),(-.177,1.578+i*.015,.176)],[.002,.005,.006,.001],hi,6,10)
        ball((0,1.672,-.217),(.125,.136,.125),hair,16,11)
        ball((.019,1.696,-.229),(.132,.11,.11),hi,15,10,rot=-.62)
        ball((-.029,1.699,-.226),(.119,.108,.117),hair,15,8,rot=.72)
        ball((0,1.645,-.174),(.144,.045,.126),'733458',14,7)
        line([(-.156,1.728,-.218),(.171,1.648,-.244)],.006,'c48e4f')
        ball((-.164,1.73,-.218),.019,milk,9,6)
        for s in [-1,1]:
            curve([(.223*s,1.456,-.047),(.25*s,1.43,-.204),(.118*s,1.49,-.266),(0,1.612,-.257)],[.001,.008,.005,.001],hi)
    if person=='mom':
        # Side-part waves with a short flared bob and a brass hairclip
        for s in [-1,1]:
            ball((s*.219,1.446,-.069),(.063,.184,.135),hair,13,10,rot=-.14*s)
            ball((s*.186,1.344,-.131),(.108,.122,.134),hair,13,9,rot=-.38*s)
            ball((s*.1,1.362,-.189),(.136,.147,.112),hair,12,8,rot=-.2*s)
            curve([(.053*s,1.72,-.137),(.181*s,1.682,-.245),(.185*s,1.359,-.287),(.229*s,1.28,-.209)],[.002,.014,.009,.001],hi)
        ball((-.077,1.621,.137),(.185,.078,.099),hair,20,12,rot=.39,ry=-.38)
        ball((.173,1.585,.132),(.106,.072,.064),hair,14,8,rot=-.85,ry=.2)
        curve([(.069,1.699,.16),(.037,1.646,.25),(-.141,1.577,.223),(-.198,1.552,.14)],[.001,.009,.006,.001],hi,7,11)
        for j in range(2):
            line([(.135,1.579-.019*j,.202),(.198,1.619-.019*j,.195)],.007,gold)
    if person=='student':
        for s in [-1,1]:
            ball((s*.206,1.49,.105),(.038,.145,.049),hair,12,8,rot=s*.091,ry=.2*s)
        for i in range(-2,3):
            ball((i*.072,1.608+.009*(i*i),.171-.014*(i*i)),(.062,.097,.062),hair,12,8,rot=.31+.12*i,ry=.2*i)
        for i in range(-1,2):
            curve([(i*.072+.033,1.664,.209),(i*.072,1.62,.244-abs(i)*.016),(i*.072-.022,1.565,.227-abs(i)*.02)],[.001,.008,.001],hi,6,5)
        ball((0,1.643,-.228),(.11,.102,.082),'f9b735',15,8)
        P=Part('tail',(0,1.64,-.24),head)
        profile([(1.269,.021,.02,-.405),(1.297,.066,.047,-.39),(1.374,.099,.063,-.36),
            (1.483,.106,.082,-.34),(1.601,.115,.087,-.316),(1.665,.094,.073,-.295),
            (1.69,.049,.041,-.251)],hair,16)
        curve([(.01,1.682,-.305),(.074,1.629,-.434),(.094,1.453,-.424),(.012,1.287,-.419)],[.001,.009,.007,.001],hi)
    if person=='clerk':
        ball((0,1.371,-.241),(.12,.112,.106),hair)
        for s in [-1,1]:
            ball((s*.131,1.558,.145),(.115,.063,.061),hair,13,8,rot=-s*.4,ry=s*.35)
        profile([(1.546,.246,.254,-.018),(1.564,.255,.261,-.016),(1.625,.251,.253,-.016),(1.711,.20,.195,-.016),
                 (1.754,.118,.104),(1.773,.042,.04)],outer,24,k=.87)
        ball((0,1.566,.199),(.225,.023,.144),mul(outer,.68),20,7)
        ball((0,1.575,.202),(.223,.022,.143),outer,20,7)
        ball((0,1.772,0),(.024,.015,.024),gold)
        ball((0,1.651,.23),(.061,.056,.011),milk,14,6)
        blossom(0,1.651,.244,.04,inner='df6930',petal=gold)
    if person=='man':
        for i in range(-2,3):
            ball((.079*i,1.66-.016*abs(i),.123-.016*i*i),(.085,.104,.119),hair,13,9,rot=-.48)
        for s in [-1,1]:
            ball((s*.202,1.545,.049),(.046,.102,.071),hair,11,8)
        curve([(-.111,1.716,.162),(-.081,1.731,.238),(.064,1.723,.248),(.113,1.611,.19)],[.002,.008,.009,.001],hi)

def torso():
    global P
    P=body
    profile([(1.113,.077,.077),(1.229,.068,.065),(1.274,.082,.079),(1.3,.104,.09)],skin)
    # Fitted hem, waist, gently sloping shoulders
    bodycolor=trim if person=='clerk' else outer
    base=[(.724,.148,.108),(.84,.16,.116),(.906,.169,.132)] if person in ('clerk','mom') else [(.657,.184,.141),(.674,.204,.158),(.76,.207,.164),(.84,.191,.145),(.906,.171,.135)]
    profile(base+[
        (1.013,.18,.147,.01),(1.075,.192,.151,.009),(1.126,.195,.121), (1.155,.18,.102),
        (1.177,.132,.088),(1.189,.077,.076)],bodycolor,24,k=.82)
    if person=='gran':
        # Slightly flared cardigan over linen placket
        profile([(.616,.198,.165),(.631,.221,.174),(.709,.22,.175),(.778,.21,.167),(.836,.195,.149)],outer,24,k=.85)
        profile([(.632,.222,.176),(.642,.224,.178),(.657,.222,.176)],mul(outer,.74),24,k=.85)
        line([(0,.632,.175),(0,.766,.166),(0,.904,.14),(0,1.041,.168),(0,1.106,.153),(0,1.154,.097)],.009,'7f2e4b')
        for y,z in [(.729,.174),(.835,.158),(.949,.155),(1.045,.17)]:
            ball((.016,y,z),(.012,.012,.009),gold,8,5)
        for s in [-1,1]:
            ball((.136*s,.771,.14),(.048,.062,.022),mul(outer,.91),11,8,ry=.49*s,k=.45)
            line([(.089*s,.823,.183),(.136*s,.823,.16),(.182*s,.823,.127)],.007,'da6378')
        # Ribbed knitted cowl and drape down one shoulder
        profile([(1.084,.103,.111,.038),(1.108,.146,.145,.018),(1.157,.168,.153,.007),
             (1.208,.154,.146,.015),(1.235,.112,.103,.015)],trim,22)
        curve([(-.151,1.171,.079),(-.081,1.085,.211),(.107,1.145,.205),(.146,1.187,.067)],[.006,.025,.021,.004],'ff9a65',9)
        ball((.092,1.04,.155),(.048,.151,.024),trim,13,8,rot=.163,k=.49)
        for j in range(2):line([(.048,.943+.021*j,.182),(.154,.958+.021*j,.176)],.006,milk)
        for j in range(6):line([(.063+.016*j,.911,.164),(.068+.016*j,.865+.002*j,.169)],.005,trim)
        blossom(-.112,1.089,.146,.046)
        for s in [-1,1]:
            ball((s*.04,1.103,-.155),(.052,.029,.021),trim,12,7,rot=s*.45)
            ball((s*.032,1.049,-.142),(.019,.066,.017),trim,9,7,rot=s*.52)
        ball((0,1.096,-.172),.021,'ff9a65',8,5)
    elif person=='mom':
        # Quilted down gilet
        for y,w,d,dy,z in [(.753,.211,.159,.091,.003),(.887,.193,.149,.088,.005),(1.012,.199,.161,.078,.012),(1.11,.202,.148,.067,.005)]:
            profile([(y-dy,w*.81,d*.82,z),(y-.80*dy,w*.954,d*.95,z),(y-.44*dy,w,d,z),
                 (y+.22*dy,w,d,z),(y+.91*dy,w*.88,d*.91,z),(y+dy,w*.77,d*.8,z)],outer,20,k=.78)
        profile([(1.114,.111,.095,.023),(1.159,.137,.117,.016),(1.204,.126,.105,.013),
              (1.225,.096,.091,.013)],trim,20,k=.85)
        # Contrast zipper, quilted pockets
        line([(0,.691,.136),(0,.724,.163),(0,.812,.157),(0,.871,.159),(0,.934,.15),(0,1.01,.178),(0,1.083,.159),(0,1.155,.132)],.009,'b63926')
        ball((0,1.118,.161),(.01,.024,.009),gold,8,5,k=.57)
        for s in [-1,1]:
            line([(.097*s,.867,.147),(.132*s,.827,.136),(.167*s,.776,.121)],.008,'bd4027')
        # Leather saddle bag and cross-body strap
        line([(-.131,1.16,-.057),(-.133,1.201,.025),(-.121,1.174,.112),(-.084,1.125,.158),(-.034,1.048,.177),(.048,.952,.168)],.021,'6b3831',12)
        line([(.047,.957,.168),(.131,.865,.131),(.207,.811,.061)],.021,'6b3831',12)
        line([(-.133,1.16,-.059),(-.112,1.111,-.127),(-.052,1.04,-.152),(.06,.937,-.154),(.135,.861,-.126),(.195,.799,-.079),(.205,.767,-.012)],.022,'6b3831',12)
        ball((.207,.763,.013),(.063,.109,.114),'80402a',15,8,k=.39)
        ball((.257,.801,.016),(.031,.06,.115),'af6034',12,8,k=.49)
        ball((.286,.771,.013),(.012,.016,.016),gold,8,5)
        blossom(-.124,1.057,.157,.038)
    elif person=='student':
        # Ribbed jacket and fleece-lined folded hood
        profile([(.657,.19,.148),(.671,.211,.165),(.713,.211,.166)],mul(outer,.64),18,k=.8)
        profile([(.679,.213,.167),(.689,.213,.167)],milk,18,k=.8)
        profile([(1.118,.134,.114),(1.163,.169,.134),(1.197,.136,.112),(1.216,.092,.087)],'8dd1fa',16)
        ball((0,1.103,-.12),(.175,.121,.114),outer,16,9)
        for s in [-1,1]:
            line([(.029*s,1.16,.126),(.042*s,1.109,.162),(.041*s,1.003,.176)],.005,milk)
            ball((.041*s,1.003,.176),(.008,.016,.008),gold,7,5)
            curve([(.118*s,1.14,-.146),(.142*s,1.279,.028),(.157*s,1.076,.163),(.132*s,.98,.128)],[.027,.038,.033,.026],'b9652c',9)
            line([(.132*s,.993,.128),(.146*s,.87,.084),(.189*s,.823,-.04),(.162*s,.801,-.148)],.022,'b9652c')
            ball((.135*s,.996,.131),(.032,.024,.013),navy,8,5,k=.4,ry=.51*s)
        # Waxed canvas pack
        ball((0,.936,-.201),(.177,.226,.111),'c36c27',16,12,k=.51)
        ball((0,.934,-.224),(.165,.218,.117),'edad3a',16,12,k=.5)
        ball((0,.869,-.329),(.129,.094,.043),'c36126',15,8,k=.4)
        ball((0,.872,-.334),(.123,.082,.046),'ffb33b',15,8,k=.4)
        line([(-.113,.91,-.373),(0,.91,-.381),(.113,.91,-.373)],.006,'9b482b')
        ball((-.082,.899,-.382),(.009,.017,.008),navy,8,5,k=.4)
        blossom(.066,.865,-.382,.042)
        for s in [-1,1]:
            ball((.136*s,1.021,-.304),(.017,.046,.014),'8f4931',9,6,k=.5)
    elif person=='clerk':
        # Wrap-around apron and knot
        profile([(.556,.199,.167),(.572,.213,.171),(.725,.208,.16),(.898,.18,.143),(.917,.18,.143)],outer,20,k=.86)
        profile([(.572,.214,.172),(.583,.215,.173)],'84cca8',20,k=.86)
        ball((0,.973,.127),(.138,.15,.049),outer,18,10,k=.49)
        ball((0,.744,.158),(.114,.072,.017),mul(outer,.72),14,8,k=.38)
        profile([(.88,.184,.15),(.922,.183,.147)],mul(outer,.83),20,k=.82)
        for s in [-1,1]:
            line([(.103*s,1.08,.146),(.11*s,1.16,.111),(.12*s,1.183,.041),(.123*s,1.185,-.04),(.12*s,1.109,-.112),(.105*s,.976,-.132),(.077*s,.897,-.149)],.019,outer,9)
            ball((s*.041,.886,-.152),(.053,.02,.018),outer,10,5,rot=.5*s)
        profile([(1.136,.095,.092),(1.16,.117,.107),(1.207,.088,.082)],gold,18)
        ball((.1,1.067,.167),(.057,.03,.009),milk,9,6,k=.42)
        line([(.073,1.068,.176),(.133,1.068,.176)],.007,outer)
        blossom(-.061,.962,.178,.049)
    else:
        # Open overshirt
        profile([(1.122,.098,.104,.033),(1.16,.11,.099,.026),(1.201,.086,.088,.007)],trim,18)
        for s in [-1,1]:
            line([(.016*s,.68,.156),(.016*s,.773,.165),(.016*s,.906,.137),(.016*s,1.053,.163),(.016*s,1.124,.141),(.078*s,1.173,.11)],.012,mul(outer,.63))
            ball((.098*s,1.146,.114),(.036,.064,.018),mul(outer,1.23),10,7,rot=-s*.61,k=.42,ry=s*.36)
            ball((.112*s,1.022,.131),(.053,.059,.014),mul(outer,.81),10,7,ry=.41*s,k=.49)
            ball((.101*s,1.045,.156),.009,trim,7,4)
        for y,z in [(.749,.17),(.878,.151),(1.021,.162)]:ball((0,y,z),.009,milk,7,4)

def arms(s):
    global P
    a=.2*s
    side='L' if s==1 else 'R'
    P=Part('arm'+side,(a,1.148,0),None)
    c=trim if person in ('mom','clerk') else outer
    profile([(.862,.039,.047),(.874,.061,.061),(.94,.067,.068),(1.059,.074,.073),
        (1.125,.074,.082),(1.165,.063,.066),(1.187,.041,.046),(1.192,.024,.026)],c,15,x=a)
    if person=='student':
        for y in [1.04,1.075]:
            profile([(y,.075,.077),(y+.014,.075,.077)],milk,15,x=a)
    if person=='clerk':
        profile([(.899,.066,.068),(.91,.071,.072),(.93,.071,.073),(.939,.066,.07)],outer,15,x=a)
    P=Part('fore'+side,(a,.88,0),None)
    if person in ('man','clerk'):
        profile([(.604,.035,.032),(.668,.041,.043),(.778,.056,.054),(.852,.054,.055),(.886,.054,.055),(.914,.029,.031)],skin,14,x=a)
        if person=='man':
            profile([(.764,.064,.065),(.784,.068,.07),(.83,.064,.065),(.884,.061,.064),(.907,.043,.044)],outer,14,x=a)
            profile([(.761,.061,.062),(.771,.071,.071),(.819,.071,.071),(.824,.059,.06)],mul(outer,1.22),14,x=a)
    else:
        profile([(.626,.039,.044),(.673,.057,.059),(.683,.055,.056),(.694,.06,.061),(.793,.064,.067),
            (.878,.061,.063),(.914,.046,.047),(.933,.019,.018)],c,15,x=a)
        profile([(.618,.045,.045),(.627,.049,.05),(.656,.05,.051),(.665,.045,.046)],mul(c,.74),14,x=a)
        if person=='student':profile([(.632,.051,.052),(.643,.051,.052)],milk,14,x=a)
    # Local -Y points forward across the cart's handle when hands rotate up.
    P=Part('hand'+side,(a,.56,0),None)
    ball((a,.589,.009),(.044,.055,.034),skin,13,8)
    ball((a,.554,.02),(.051,.046,.03),skin,12,8)
    for j in range(4):
        x=a+(.011-(j-1)*.021)*s
        ball((x,.527,.008),(.013,.021,.026),skin,8,6)
        ball((x,.533,-.016),(.012,.016,.014),skin,7,5)
    ball((a-.041*s,.567,-.01),(.02,.031,.022),skin,10,6,rot=-.7*s)
    if s==1 and person in ('mom','gran','man'):
        profile([(.59,.046,.042,.006),(.607,.046,.042,.006)],gold,13,x=a)
        ball((a,.601,.048),(.016,.015,.006),'5f4431',8,5)

def legs(s):
    global P
    x=.088*s
    side='L' if s==1 else 'R'
    P=Part('thigh'+side,(x,.746,0),None)
    profile([(.358,.026,.026),(.37,.052,.052),(.393,.068,.069),(.421,.07,.076),
        (.523,.077,.084),(.654,.085,.092),(.718,.084,.094),(.759,.078,.082),(.79,.055,.056)],pants,15,x=x)
    P=Part('shin'+side,(x,.412,0),None)
    profile([(.129,.054,.057),(.164,.063,.061),(.183,.059,.062),(.228,.063,.068,-.005),(.297,.074,.077,-.008),
        (.37,.069,.067),(.412,.069,.071),(.449,.05,.051),(.465,.021,.024)],pants,15,x=x)
    profile([(.071,.044,.05),(.144,.049,.05),(.159,.046,.048)],milk,12,x=x)
    profile([(.137,.061,.064),(.146,.066,.066),(.173,.065,.069),(.177,.061,.062)],mul(pants,1.32),14,x=x)
    P=Part('foot'+side,(x,.084,0),None)
    # Rubber soles, toe caps and heel pull loops
    profile([(.001,.059,.111,.042),(.006,.072,.122,.046),(.013,.073,.127,.048),
        (.034,.074,.126,.048),(.042,.068,.12,.048)],milk,18,x=x,k=.79)
    profile([(.031,.071,.122,.046),(.053,.072,.123,.047),(.069,.07,.118,.042),
        (.081,.068,.111,.035),(.094,.064,.09,.017),(.118,.057,.067,.001),(.124,.053,.062,-.001)],shoe,18,x=x,k=.8)
    if person=='gran':
        line([(x-.058,.085,.079),(x,.099,.084),(x+.058,.085,.079)],.009,'a64555')
        ball((x,.101,.085),(.022,.009,.014),gold,9,6,k=.5)
    else:
        for j in range(3):
            z=.061+.021*j; y=.114-.012*j
            line([(x-.036,y-.011,z),(x,y,z),(x+.036,y-.011,z)],.005,milk,6)
        curve([(x+.068*s,.078,.081),(x+.079*s,.048,.028),(x+.061*s,.086,-.034)],.009,trim,6,6)
        ball((x,.105,-.061),(.009,.026,.009),trim,7,5,k=.38)

for idx,(person,colors) in enumerate(swatch.items()):
    skin,blush,hair,iris,pants,shoe,outer,trim=colors
    parts=[]
    coll=bpy.data.collections.new(person)
    scene.collection.children.link(coll)
    root=bpy.data.objects.new(person,None)
    root.empty_display_size=.115
    root.location.x=(idx-2)*.84
    coll.objects.link(root)
    body=Part('body',(0,.746,0),None)
    torso()
    head=Part('head',(0,1.23,0),body)
    face(); hairdo()
    for s in [1,-1]:
        arms(s); legs(s)
    for part in parts:part.finish()
    # Blend shapes retain the garment's edge as each knee rises.
    body.obj.shape_key_add(name='Basis')
    for s in [-1,1]:
        key=body.obj.shape_key_add(name='KneeL' if s>0 else 'KneeR')
        for v in key.data:
            x,y,z=v.co.x,v.co.z+.746,-v.co.y
            if y>.866:continue
            side=min(1,max(0,(x*s+.06)/.115))
            front=min(1,max(0,(z+.09)/.19))
            weight=side*front*min(1,(.866-y)/.215)
            v.co.y-=weight*.082
            v.co.z+=weight*(.136 if person=='gran' else .096)

    print(person,sum(len(part.verts) for part in parts),'vertices')
scene.world=bpy.data.worlds.new('Warm gallery')
scene.world.color=(.76,.81,.83)
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        v=area.spaces.active
        v.shading.type='SOLID'
        v.shading.color_type='VERTEX'
        v.shading.show_cavity=True
        v.shading.show_object_outline=False
        v.shading.studio_light='paint.sl'
        v.region_3d.view_distance=5.1
        v.region_3d.view_location=(0,0,.93)
        from mathutils import Euler
        v.region_3d.view_rotation=Euler((pi*.48,0,.22)).to_quaternion()
        v.overlay.show_overlays=False
bpy.ops.wm.save_as_mainfile(filepath=str(here/'people.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(here.parent/'public/models/people.glb'),export_format='GLB',export_yup=True,
    export_vertex_color='ACTIVE',export_animations=False,export_tangents=False)
