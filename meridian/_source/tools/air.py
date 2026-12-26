"""Build with Blender 5.3. All five reference images are packed for review.
The mesh miniatures are stylized and have no physical or engineering scale.
"""
import bpy
import bmesh
from math import sin, cos, atan2, pi
from mathutils import Vector, Matrix
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / 'art'
OUT = ROOT / 'public' / 'models'
OUT.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
scene.unit_settings.system = 'NONE'
scene['Scale'] = 'Nominal fuselage length 4. Photo records: docs/air.md.'

# One material per mesh. Linearised corner colours survive instancing and tinting.
mat = bpy.data.materials.new('Painted metal')
mat.use_nodes = True
bsdf = mat.node_tree.nodes.get('Principled BSDF')
bsdf.inputs['Roughness'].default_value = .56
bsdf.inputs['Metallic'].default_value = .17
color = mat.node_tree.nodes.new('ShaderNodeVertexColor')
color.layer_name = 'Color'
color.location = (-440, 300)
mat.node_tree.links.new(color.outputs['Color'], bsdf.inputs['Base Color'])

def rgb(code):
    return tuple(((int(code[k:k+2], 16)/255.0+.055)/1.055)**2.4 for k in (0, 2, 4)) + (1.,)

rubber, vent, pitch, steel = '292D32', '434747', '141A1F', '72787A'
glass, ice, lamp, amber, red = '1E4758', '80D9E7', 'FFF5CE', 'E1923D', 'CA493C'
tau = 2*pi

def world(v):
    x, y, z = v
    return Vector((x, -y, z))

class Part:
    def __init__(self, name, loc=(0,0,0)):
        global part
        self.name, self.loc = name, world(loc)
        self.v, self.f, self.c = [], [], []
        part = self

    def loft(self, rings, tint):
        count = len(rings[0])
        first = len(self.v)
        for ring in rings:
            assert count == len(ring)
            self.v.extend(world(p)-self.loc for p in ring)
        last = len(self.v)-count
        self.f.append(tuple(reversed(range(first, first+count))))
        self.f.append(tuple(range(last, last+count)))
        for i in range(first, last, count):
            for j in range(count):
                u, v = i+j, i+(j+1)%count
                self.f.append((u, v, v+count, u+count))
        self.c.extend([rgb(tint)]*(len(self.v)-first))

    def finish(self, col):
        data = bpy.data.meshes.new('SM_'+self.name)
        data.from_pydata(self.v, [], self.f)
        assert not data.validate(verbose=True), self.name
        attr = data.color_attributes.new(name='Color', type='BYTE_COLOR', domain='POINT')
        for item, rgba in zip(attr.data, self.c):
            item.color = rgba
        bm = bmesh.new()
        bm.from_mesh(data)
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
        assert all(e.is_manifold for e in bm.edges), self.name
        assert all(f.calc_area()>1e-9 for f in bm.faces), self.name
        bm.to_mesh(data)
        bm.free()
        data.materials.append(mat)
        data.update()
        data.calc_loop_triangles()
        ob = bpy.data.objects.new(self.name, data)
        ob.location = self.loc
        col.objects.link(ob)
        print(self.name, len(data.loop_triangles), 'tris', flush=True)
        return ob

def collection(name):
    c = bpy.data.collections.new(name)
    scene.collection.children.link(c)
    return c

def box(center, sizes, tint, tilt=0, turn=0, roll=0):
    x,y,z = [s/2 for s in sizes]
    R = Matrix.Rotation(turn,3,'Z') @ Matrix.Rotation(tilt,3,'X') @ Matrix.Rotation(roll,3,'Y')
    part.loft([[Vector(center)+R@Vector((a,b,h)) for a,b in ((-x,-y),(x,-y),(x,y),(-x,y))] for h in (-z,z)],tint)

def tube(a, b, r, tint, n=10, end=None):
    axis = (Vector(b)-Vector(a)).normalized()
    u = axis.orthogonal().normalized()
    v = axis.cross(u)
    part.loft([[Vector(p) + radius*(u*cos(tau*k/n)+v*sin(tau*k/n)) for k in range(n)]
               for p,radius in ((a,r),(b,end or r))], tint)

def disc(x,y,z,r,h,tint,n=12,end=None):
    tube((x,y,z-h/2),(x,y,z+h/2),r,tint,n,end)

def profile(planes, tint):
    # (height, plan-view polygon), ordered from the base to the top
    part.loft([[(x,y,h) for x,y in corners] for h,corners in planes],tint)

def ring(x, front, rear, cut=.1, taper=0):
    return [(-x+cut,rear),(x-cut,rear),(x,rear+cut),(x,front-cut),
            (x-taper-cut,front),(-x+taper+cut,front),(-x,front-cut),(-x,rear+cut)]

def side(x, width, outline, tint):
    part.loft([[(w,y,z) for y,z in outline] for w in (x-width/2,x+width/2)], tint)

def ball(pos, radii, tint, n=10):
    x,y,z = pos
    a,b,c = radii
    part.loft([[(x+a*cos(i*tau/n)*cos(t), y+b*sin(i*tau/n)*cos(t), z+c*sin(t)) for i in range(n)]
               for t in (-1.28,-.68,0,.68,1.28)], tint)

# Helpers above mirror the geometry conventions in arsenal.py. The aircraft
# below are original mesh designs. x = span, y = forward, z = height.
def fuselage(rows, tint, cx=0):
    # Rows: position, half breadth, bottom, top, optional upper cheek.
    rings=[]
    for y,w,b,t,*extra in rows:
        h=t-b
        q=extra[0] if extra else .53
        rings.append([(cx+u*w, y, b+v*h) for u,v in
           [(-.44,0),(.44,0),(.81,.24),(1,q),(.73,.78),(.35,.96),(0,1),
            (-.35,.96),(-.73,.78),(-1,q),(-.81,.24)]])
    part.loft(rings,tint)

def sheet(s,outline,z,d,col):
    p=[(s*x,y) for x,y in outline]
    profile([(z-d,p),(z,p)],col)

def fin(s,x,lean,outline,depth,col):
    part.loft([[(s*(x+z*lean+dw),y,z) for y,z in outline] for dw in (-.5*depth,.5*depth)],col)

def stripe(a,b,d,color):
    tube(a,b,d,color,6)

def emblem(x,y,z,r,a,b):
    # Simple painted recognition star and edging.
    for k,(scale,c) in enumerate(((1,a),(.72,b))):
        poly=[]
        for j in range(10):
            angle=pi/2+j*pi/5
            q=scale*r*(1 if j%2==0 else .45)
            poly.append((x+cos(angle)*q,y+sin(angle)*q))
        sheet(1,poly,z+.003*k,.004,c)

def fighter_canopy(pos, height, length, w, rim, hue, glint, split):
    def ring(i,s):
        y,hw,h,base=i
        return [(u*hw*w*s, pos+y*length, height+(base+v*h)*s) for u,v in
            [(-.72,-.14),(.72,-.14),(1,.22),(.92,.57),(.62,.86),(0,1),(-.62,.86),(-.92,.57),(-1,.22)]]
    shape=[(-.54,.31,.045,-.01),(-.39,.76,.113,0),(-.13,1,.158,.008),
           (.17,.94,.167,.004),(.36,.81,.126,-.015),(.5,.53,.063,-.036),(.56,.18,.023,-.047)]
    rings=[ring(r,1) for r in shape]
    part.loft(rings,hue)
    for i,(a,b) in enumerate(zip(rings,rings[1:])):
        for j in (2,8):
            stripe(a[j],b[j],.011,rim)
        if i in (1,2,3,4):
            stripe(a[4],b[4],.005,glint)
        if i in (1,2):
            stripe(a[6],b[6],.004,'9AB0C6')
    for k in ([1,4] if split else [1]):
        for i in range(2,8):
            stripe(rings[k][i],rings[k][i+1],.009,rim)

def inlet(s,x,y,w,z0,z1,clr,lip):
    p=[(-w*.95,z0),(.55*w,z0+.008),(w,z1),(-w*.64,z1+.012)]
    def row(shift,scale):
        cz=(z0+z1)/2
        return [(s*(x+u*scale), y+shift-.41*u, cz+(z-cz)*scale) for u,z in p]
    part.loft([row(-.55,1.04),row(-.04,1.02),row(0,1)],clr)
    part.loft([row(.002,.97),row(.009,.92)],lip)
    part.loft([row(.01,.84),row(.017,.82)],'121D2A')
    for i in (0,2):
        a,b=row(.015,.80)[i:i+2]
        stripe(a,b,.008,'545C61')

def burner(x,back,z,r):
    for i,(a,b,k1,k2,c) in enumerate([
        (.00,.055,.84,.86,'303940'),(.055,.16,.86,.99,'4E5764'),
        (.16,.19,.99,1,'9FA7B0'),(.19,.24,.99,.99,'49525B'),
        (.24,.29,.98,1.03,'858D95')]):
        tube((x,back+a,z),(x,back+b,z),k1*r,c,20,k2*r)
    tube((x,back-.006,z),(x,back+.003,z),r*.72,pitch,18)
    tube((x,back-.009,z),(x,back-.004,z),r*.48,'2D2827',16)
    for j in range(18):
        ang=j*tau/18
        a=(x+cos(ang)*.87*r,back+.045,z+sin(ang)*.87*r)
        b=(x+cos(ang)*1.01*r,back+.17,z+sin(ang)*1.01*r)
        stripe(a,b,.005,'8E9094')

def flat_nozzle(s):
    x=s*.237
    def row(y,w,h):
        return [(x+u*w,y,.183+v*h) for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    part.loft([row(-1.88,.18,.086),row(-1.56,.198,.12),row(-1.25,.212,.116)],'444A50')
    part.loft([row(-1.889,.156,.061),row(-1.879,.157,.061)],pitch)
    for j in (-1,1):
        p=[(.044,-1.55),(.429,-1.55),(.43,-1.76),(.324,-1.92),(.139,-1.92),(.043,-1.781)]
        sheet(s,p,.195+j*.106,.022,'565A61')
        for k in range(5):
            box((s*(.092+.071*k),-1.723,.19+j*.121),(.009,.265,.006),'868994')
    box((x,-1.882,.182),(.318,.01,.019),'5C5D5C')

def wing(s,p,z,outer,inner,accent):
    # Downward bevel, top skin and distinct flaperons.
    xmid=sum(x for x,y in p)/len(p)
    ymid=sum(y for x,y in p)/len(p)
    def scaled(k):return [(s*(xmid+(x-xmid)*k),ymid+(y-ymid)*k) for x,y in p]
    profile([(z-.064,scaled(.925)),(z-.028,scaled(1)),(z-.009,scaled(.997)),(z,scaled(.958))],outer)
    profile([(z-.002,scaled(.899)),(z+.006,scaled(.89))],inner)
    a,b=p[0],p[1]
    for i in range(2):
        f=.27+i*.31
        j=f+.26
        u=lambda t:(s*(a[0]*(1-t)+b[0]*t),a[1]*(1-t)+b[1]*t,z-.014)
        stripe(u(f),u(j),.009,accent)
    light=red if s>0 else '55C5AC'
    box((s*p[1][0],p[1][1]-.042,z-.02),(.025,.064,.027),light)

def fighter(kind,col):
    us=kind=='usa'
    cn=kind=='chn'
    ru=kind=='rus'
    base, dark, edge, nose, tint, shine={
      'chn':('89979F','566679','BEC9CA','46505F','172D44','7CBAD1'),
      'usa':('858982','606865','B6B8AD','A9AEA9','443722','E4CF87'),
      'rus':('89A8C5','405D86','D2E4F1','D6DFE7','254569','9AD8F0')
    }[kind]
    Part('SM_'+{'usa':'F22A','chn':'J20','rus':'Su57'}[kind])
    if cn:
        fuselage([(-1.76,.35,.08,.285),(-1.33,.476,.054,.331),(-.72,.489,.05,.365),
                  (-.16,.46,.045,.387),(.39,.411,.047,.378),(.87,.34,.064,.376),
                  (1.08,.20,.091,.391),(1.31,.187,.112,.382),(1.56,.15,.133,.336),
                  (1.719,.116,.165,.292)],base)
        fuselage([(1.716,.117,.165,.293),(1.844,.082,.171,.263),(2,.005,.216,.225)],nose)
        fighter_canopy(1.235,.355,.664,.131,edge,tint,shine,True)
        ball((0,1.51,.119),(.047,.111,.04),'223947')
    elif us:
        fuselage([(-1.67,.411,.083,.302),(-1.16,.512,.071,.334),(-.61,.534,.054,.361),
          (-.08,.527,.052,.392),(.58,.47,.057,.423),(.95,.318,.077,.431),
          (1.21,.228,.106,.407),(1.47,.183,.113,.354),(1.608,.155,.132,.313)],base)
        fuselage([(1.603,.156,.132,.314),(1.795,.108,.157,.275),(1.94,.046,.189,.242),(2,.006,.211,.218)],nose)
        fighter_canopy(1.105,.382,.771,.142,edge,tint,shine,False)
    else:
        fuselage([(-1.978,.067,.174,.231),(-1.633,.291,.164,.316),(-1.288,.555,.131,.35),
            (-.36,.618,.113,.36),(.22,.61,.118,.389),(.58,.558,.113,.391),
            (.922,.338,.103,.42),(1.113,.241,.091,.389),(1.434,.189,.114,.342),(1.58,.159,.138,.308)],base)
        fuselage([(1.574,.16,.138,.309),(1.821,.091,.175,.254),(2,.005,.201,.21)],nose)
        fighter_canopy(1.02,.375,.738,.136,'96BADA',tint,shine,True)
        ball((-.088,1.385,.341),(.04,.051,.046),'303C48')
    for s in (-1,1):
        if cn:
            wing(s,[(.286,.175),(1.246,-.801),(1.225,-1.08),(.443,-1.463),(.287,-1.408)],.259,edge,base,dark)
            sheet(s,[(.487,-1.405),(.674,-1.315),(1.196,-1.069),(1.196,-.94),(.481,-1.235)],.269,.011,'748697')
            wing(s,[(.195,1.03),(.704,.612),(.707,.422),(.246,.35)],.279,edge,'8391A3',base)
            inlet(s,.294,.899,.142,.06,.292,base,edge)
            tube((s*.214,-1.618,.194),(s*.214,.079,.209),.157,base,16,.155)
            burner(s*.214,-1.931,.194,.155)
            sheet(s,[(.307,-1.105),(.62,-1.236),(.627,-1.829),(.492,-1.98),(.342,-1.694)],.251,.049,'667682')
            fin(s,.283,.418,[(-1.729,.234),(-1.756,.767),(-1.56,.767),(-.983,.241)],.034,dark)
            fin(s,.306,.418,[(-1.726,.722),(-1.74,.758),(-1.569,.758),(-1.529,.722)],.015,edge)
            fin(s,.535,-.36,[(-1.827,.074),(-1.561,-.046),(-1.254,.239),(-1.759,.239)],.031,dark)
            emblem(s*.909,-.842,.275,.065,edge,base)
            sheet(s,[(.378,.541),(.388,.392),(.36,.393),(.362,.574)],.305,.012,'4A5864')
        elif us:
            wing(s,[(.363,.559),(1.439,-.47),(1.435,-.772),(.681,-1.166),(.427,-1.19),(.315,-.318)],.28,edge,base,dark)
            p=[(.634,-1.088),(.713,-1.114),(1.359,-.765),(1.358,-.635),(.741,-.928)]
            sheet(s,p,.29,.008,'777D7A')
            stripe((s*.815,-1.02,.293),(s*.917,-.847,.293),.008,edge)
            wing(s,[(.375,-1.099),(.605,-1.073),(1.013,-1.558),(1.012,-1.788),(.619,-1.99),(.416,-1.781)],.24,edge,'757B79',base)
            inlet(s,.324,.868,.174,.05,.322,base,edge)
            tube((s*.253,-1.421,.185),(s*.253,.192,.182),.189,base,12,.161)
            flat_nozzle(s)
            fin(s,.322,.404,[(-1.647,.277),(-1.778,.881),(-1.505,.927),(-.898,.287)],.044,'707976')
            fin(s,.355,.404,[(-1.746,.823),(-1.754,.867),(-1.51,.916),(-1.449,.854)],.018,'384240')
            fin(s,.354,.404,[(-1.58,.58),(-1.615,.722),(-1.419,.745),(-1.372,.603)],.012,dark)
            for off in [0,.045,.112]:
                fin(s,.366,.404,[(-1.528+off,.572),(-1.506+off,.629),(-1.489+off,.629),(-1.505+off,.571)],.009,edge)
            sheet(s,[(.591,.262),(.928,-.117),(.713,-.414),(.521,-.697),(.441,.299)],.291,.012,'757C79')
            stripe((s*.53,-.888,.293),(s*1.207,-.538,.293),.006,edge)
            sheet(s,[(.149,.798),(.192,.807),(.248,.259),(.176,.377)],.372,.018,'737976')
        else:
            wing(s,[(.357,.626),(1.41,-.419),(1.397,-.835),(.676,-1.124),(.288,-1.178)],.264,edge,base,dark)
            wing(s,[(.484,-1.026),(.778,-1.046),(1.102,-1.423),(1.084,-1.644),(.553,-1.938)],.249,edge,'708EB0',base)
            sheet(s,[(.3,.941),(.588,.66),(.64,.294),(.493,.298)],.287,.024,dark)
            inlet(s,.392,.55,.168,.013,.284,base,edge)
            tube((s*.398,-1.437,.187),(s*.414,.351,.175),.186,'8FA7BE',16,.16)
            burner(s*.398,-1.742,.187,.179)
            fin(s,.508,.428,[(-1.553,.217),(-1.56,.771),(-1.323,.754),(-.919,.281)],.032,dark)
            fin(s,.529,.428,[(-1.553,.58),(-1.559,.758),(-1.326,.74),(-1.234,.613),(-1.445,.626),(-1.44,.578)],.019,edge)
            # Sharply stepped patches, inspired by the MAKS demonstrators.
            sheet(s,[(.59,-1.04),(.947,-.964),(.947,-.815),(1.153,-.815),(1.153,-.733),(.988,-.733),
                     (.988,-.608),(.791,-.608),(.791,-.655),(.685,-.655),(.685,-.481),(.541,-.481)],.277,.008,dark)
            sheet(s,[(.619,.29),(.848,.043),(.848,-.208),(1.113,-.208),(1.113,-.268),(.905,-.268),(.905,-.485),(.811,-.485),
                    (.811,-.303),(.703,-.303),(.703,-.086),(.619,-.086)],.279,.009,'C2D8E3')
            sheet(s,[(.711,-1.193),(.852,-1.237),(.852,-1.422),(.965,-1.422),(.965,-1.508),(.702,-1.508)],.259,.008,dark)
            emblem(s*1.107,-.589,.29,.11,'F0E8E1','B4303C')
            box((s*1.404,-.615,.243),(.038,.368,.061),edge)
        # Access panel etching and dorsal hatches.
        for i in range(3):
            box((s*.169,-.564-i*.129,.367-(i+.5)*.008),(.111,.021,.009),dark)
        if not cn:
            box((s*.125,.312,.395),(.034,.205,.012),dark,tilt=.051)
    body=part.finish(col)
    return [body]
def chopper_canopy(planes, tint, frame, sideby):
    # Plane descriptions progress rear to front, narrowing at the windshield.
    def ring(y,w,z,t):
        return [(-w,y,z),(w,y,z),(.922*w,y,t-.068),(.731*w,y,t),
                (-.731*w,y,t),(-.922*w,y,t-.068)]
    rows=[ring(*i) for i in planes]
    part.loft(rows,tint)
    for j,a in enumerate(rows):
        if j in (0,1,2,len(rows)-1):
            for u in range(6):
                stripe(a[u],a[(u+1)%6],.014,frame)
        if j==0:continue
        prev=rows[j-1]
        for u in (0,1,3,4):
            stripe(prev[u],a[u],.014,frame)
        if sideby:
            stripe((Vector(prev[3])+Vector(prev[4]))*.5,(Vector(a[3])+Vector(a[4]))*.5,.009,frame)
        if j in (1,3):
            for u in (2,5):
                stripe(prev[u],a[u],.006,'80B0BC')

def wheel(x,y,r,c):
    for rad,thick,tint in ((r,.084,'20262D'),(.63*r,.09,'44484D'),(.505*r,.096,c),(.224*r,.102,'969CA3')):
        tube((x-thick/2,y,r),(x+thick/2,y,r),rad,tint,12)

def rotor(col, label, y, z, count, phase, radius, tipcolor):
    Part(label,(0,y,z))
    disc(0,y,z,.116,.077,steel,16)
    disc(0,y,z+.038,.068,.046,vent,16)
    for i in range(count):
        a=i*tau/count+phase
        at=lambda r,d=0,h=0:(r*cos(a)-d*sin(a),y+r*sin(a)+d*cos(a),z+h)
        tube(at(.067),at(.315),.026,'8F999B',8)
        tube(at(.094,0,-.089),at(.199,0,-.024),.012,'656E74',6)
        box(at(.28),(.149,.067,.047),'5C6974',turn=a)
        box(at((.312+radius)*.5),((radius-.312),.111,.017),'262E38',turn=a,tilt=.077)
        box(at(radius-.088),(.031,.111,.018),tipcolor,turn=a,tilt=.077)
        box(at(radius+.012,-.015),(.069,.091,.016),'323B46',turn=a-.29)
    return part.finish(col)

def helicopter(kind,col):
    ru=kind=='rus'
    if ru:
        base,low,edge,camo='66788F','37435B','91A0B3','444F65'
    else:
        base,low,edge,camo='49563E','303B32','808462','786A48'
    Part('SM_'+('Ka52' if ru else 'Z10'))
    if ru:
        fuselage([(-1.976,.064,.471,.586),(-1.682,.094,.413,.641),(-1.107,.162,.33,.745),
                  (-.865,.228,.243,.803),(-.42,.322,.221,.838),(.19,.351,.209,.913),
                  (.732,.345,.22,.914),(.904,.326,.219,.752),(1.304,.289,.249,.564),
                  (1.58,.211,.28,.571),(1.706,.172,.344,.526)],base)
        fuselage([(1.652,.193,.29,.554),(1.831,.151,.339,.52),(1.979,.064,.399,.465),(2,.02,.42,.45)],'36607F')
        chopper_canopy([(.666,.291,.506,.893),(1.094,.286,.479,.861),(1.395,.232,.492,.624),(1.462,.158,.467,.562)],'192F48',low,True)
        side(0,.074,[(-1.98,.421),(-1.643,.415),(-1.449,.629),(-1.787,1.144),(-1.981,1.144)],base)
        side(0,.08,[(-1.978,1.099),(-1.77,1.099),(-1.787,1.143),(-1.978,1.143)],'8BA5C2')
        ball((0,1.574,.262),(.099,.099,.099),low,12)
        tube((0,1.629,.245),(0,1.672,.238),.048,'234C5E')
        tube((0,1.672,.238),(0,1.681,.238),.028,ice)
        for s in (-1,1):
            wing(s,[(.028,-.957),(.623,-1.109),(.622,-1.274),(.027,-1.264)],.594,base,camo,low)
            side(s*.615,.04,[(-1.418,.333),(-1.222,.317),(-1.003,.691),(-1.154,.742)],camo)
            sheet(s,[(.056,-1.211),(.398,-1.219),(.451,-1.126),(.068,-1.076)],.601,.012,edge)
            # Yellow numerals on the engine fairing and star on the fin.
            for xoff in (0,.095):
                for h in (.641,.705,.767):
                    box((s*.564,.142+xoff,h),(.01,.075,.018),'E9BC57')
                box((s*.564,.176+xoff,.738),(.012,.015,.065),'E9BC57')
                box((s*.564,.107+xoff,.674),(.012,.015,.065),'E9BC57')
            for k,tint in enumerate(('FFF2E4','B32D39')):
                p=[]
                for j in range(10):
                    a=j*tau/10+pi/2
                    r=(.077 if j%2==0 else .034)*(1 if k==0 else .73)
                    p.append((-1.844+cos(a)*r,.914+sin(a)*r))
                side(s*(.039+k*.003),.006,p,tint)
            tube((s*.266,-.297,.382),(s*.339,-.31,.129),.034,steel)
            wheel(s*.358,-.316,.118,edge)
            tube((s*.028,1.054,.29),(s*.032,1.015,.07),.022,edge)
            wheel(.044*s,1.029,.07,edge)
            # Triangular camouflage on the aft body, with a dark undercut.
            side(s*.294,.021,[(-.776,.449),(-.5,.256),(-.418,.523),(-.665,.545)],camo)
        mast=.39
        disc(0,mast,1.135,.041,.612,steel,12)
        for z in (.966,1.048,1.146,1.295,1.377):
            disc(0,mast,z,.077,.041,low)
    else:
        fuselage([(-1.939,.082,.426,.574),(-1.697,.093,.366,.615),(-1.304,.13,.305,.678),
                  (-.839,.242,.22,.717),(-.378,.264,.234,.851),(.302,.289,.221,.906),
                  (.691,.266,.255,.834),(1.027,.213,.286,.637),(1.421,.188,.275,.526),(1.764,.163,.31,.513)],base)
        side(0,.095,[(-1.619,.437),(-1.293,.532),(-1.756,1.083),(-1.94,1.083),(-1.966,.944)],base)
        side(0,.112,[(-1.966,.948),(-1.903,1.07),(-1.741,1.059),(-1.64,.911)],camo)
        chopper_canopy([(.409,.189,.693,1.081),(.799,.183,.65,1.065),
                         (1.046,.167,.541,.889),(1.351,.161,.497,.839),(1.653,.127,.456,.609)],
                        '172D42',low,False)
        ball((0,1.819,.409),(.153,.149,.137),low)
        disc(0,1.849,.524,.133,.101,'26342C')
        ball((0,1.846,.59),(.097,.088,.052),edge)
        tube((0,1.95,.409),(0,1.985,.409),.065,'152732')
        tube((0,1.985,.409),(0,1.995,.409),.035,'5CAFBC')
        disc(0,1.661,.259,.092,.136,low)
        tube((0,1.661,.195),(0,2.103,.179),.019,'303A3B',8)
        wheel(0,-1.562,.068,edge)
        tube((0,-1.385,.381),(0,-1.562,.068),.026,low)
        for s in (-1,1):
            wing(s,[(.031,-1.266),(.556,-1.467),(.547,-1.568),(.043,-1.538)],.52,base,edge,low)
            side(s*.229,.081,[(-.779,.347),(-.226,.273),(.593,.245),(.742,.452),(.132,.614),(-.512,.543)],low)
            side(s*.27,.015,[(-.448,.342),(-.114,.312),(.236,.552),(-.05,.604),(-.341,.515)],camo)
            tube((s*.241,.782,.453),(s*.44,.57,.112),.029,low,8)
            tube((s*.176,1.041,.31),(s*.443,.57,.112),.021,steel,8)
            wheel(s*.451,.57,.114,edge)
            tube((s*.108,.674,1.057),(s*.125,.774,1.161),.008,steel,5)
        mast=.205
        disc(0,mast,1.049,.049,.295,steel)
        disc(0,mast,1.206,.064,.071,low)
        ball((0,mast,1.247),(.131,.131,.042),low)
    # Side engines and shortened wings, with fairings distinctly separated.
    for s in (-1,1):
        x=s*(.374 if ru else .312)
        h=.734 if ru else .758
        tube((x,-.544,h),(x,.579,h),.161,base,14,.186)
        tube((x,.381,h),(x,.538,h),.189,low,14)
        tube((x,.527,h),(x,.626,h),.181,edge,14,.155)
        tube((x,.626,h),(x,.638,h),.127,pitch,14)
        tube((x,.634,h),(x,.668,h),.05,steel,10,.022)
        tube((x,-.628,h+.01),(x,-.518,h),.122,'343F45',14,.155)
        tube((x,-.65,h+.014),(x,-.627,h+.012),.091,'1B2328',12)
        for i in range(5):
            box((x+s*.154,-.502+.038*i,h),(.026,.018,.125),low,tilt=-.38)
        wing(s,[(.189,.448),(.956,.189),(.964,-.095),(.208,-.098)],.538,edge,base,low)
        box((s*.956,.064,.521),(.078,.326,.091),low)
        tube((s*.95,.212,.519),(s*.95,.259,.519),.024,red if s>0 else '84DCC3',8)
        for v in (.563,.812):
            side(s*v,.052,[(-.039,.492),(.082,.387),(.271,.37),(.218,.49)],low)
            if ru:
                tube((s*v,-.084,.37),(s*v,.347,.37),.091,camo,12)
                tube((s*v,.345,.37),(s*v,.394,.37),.082,low,12)
                for j in range(6):
                    a=s*v+.049*cos(j*pi/3)
                    b=.37+.049*sin(j*pi/3)
                    tube((a,.39,b),(a,.401,b),.015,pitch,6)
            else:
                box((s*v,.117,.401),(.099,.298,.048),camo)
    body=part.finish(col)
    if ru:
        return [body,rotor(col,'Rotor',mast,1.125,3,.42,1.939,'8197B7'),
             rotor(col,'Rotor2',mast,1.406,3,1.467,1.939,'A6C9EA')]
    main=rotor(col,'Rotor',mast,1.189,5,.25,1.865,'CEAC70')
    Part('TailRotor',(.118,-1.86,1.02))
    tube((-.056,-1.86,1.02),(.154,-1.86,1.02),.043,steel)
    for a in (.892,2.214):
        box((.118,-1.86,1.02),(.024,.716,.051),low,tilt=a)
        for s in (-1,1):
            box((.118,-1.86+s*.36*cos(a),1.02+s*.36*sin(a)),(.025,.045,.051),'CAB081',tilt=a)
    return [body,main,part.finish(col)]
def aircraft(label,builder,offset,photo):
    col=collection('COL_'+label)
    objs=builder(label[:3],col)
    low=min(p.co.z+ob.location.z for ob in objs for p in ob.data.vertices)
    bpy.ops.object.select_all(action='DESELECT')
    for ob in objs:
        ob.select_set(True)
        ob.location.z-=low
    bpy.context.view_layer.objects.active=objs[0]
    bpy.context.view_layer.update()
    objs[0]['Reference']='Air_'+photo+'.jpg'
    image=bpy.data.images.load(str(ROOT/'public/photos'/objs[0]['Reference']))
    image.use_fake_user=True
    image.pack()
    bpy.ops.export_scene.gltf(filepath=str(OUT/(label+'.glb')),use_selection=True,
          export_format='GLB',export_yup=True,export_vertex_color='MATERIAL',
          export_animations=False,export_cameras=False,export_lights=False)
    for ob in objs:
        ob.name=label+'_'+ob.name
        ob.location+=Vector(offset)
aircraft('chn-jet',fighter,(-4,2.55,0),'J20')
aircraft('usa-jet',fighter,(0,2.55,0),'F22')
aircraft('rus-jet',fighter,(4,2.55,0),'Su57')
aircraft('chn-heli',helicopter,(-2.44,-2.4,0),'Z10')
aircraft('rus-heli',helicopter,(2.44,-2.4,0),'Ka52')
studio=collection('COL_Studio')
cam=bpy.data.objects.new('Camera_Overview',bpy.data.cameras.new('Overview'))
studio.objects.link(cam)
cam.data.type='ORTHO'
cam.data.ortho_scale=14.72
cam.location=(4,-9,15)
cam.rotation_euler=(-cam.location).to_track_quat('-Z','Y').to_euler()
scene.camera=cam
scene.world=bpy.data.worlds.new('Sky')
scene.world.use_nodes=True
sky=scene.world.node_tree.nodes['Background']
sky.inputs['Color'].default_value=(.277,.35,.46,1)
sky.inputs['Strength'].default_value=.7
for name,loc,energy,col in [('Warm key',(-3,-5,9),1850,(1,.9,.8)),('Cool rim',(3,5,7),1475,(.74,.86,1))]:
    src=bpy.data.lights.new(name,'AREA')
    lamp=bpy.data.objects.new(name,src)
    studio.objects.link(lamp)
    lamp.location=loc
    lamp.rotation_euler=(-lamp.location).to_track_quat('-Z','Y').to_euler()
    src.energy,src.size,src.color=energy,6,col
Part('SM_StudioFloor')
box((0,0,-.117),(36,36,.222),'3B4B5F')
part.finish(studio)
scene.render.engine='CYCLES'
scene.cycles.samples=5
scene.cycles.max_bounces=2
scene.cycles.use_denoising=True
scene.render.resolution_x=1600
scene.render.resolution_y=1230
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
bpy.ops.object.select_all(action='DESELECT')
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.region_3d.view_perspective='CAMERA'
            area.spaces.active.shading.color_type='VERTEX'
            area.spaces.active.overlay.show_overlays=False
bpy.ops.wm.save_as_mainfile(filepath=str(ART/'air.blend'),compress=True)
