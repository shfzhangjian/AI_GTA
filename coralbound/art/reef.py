"""Coralbound / reef life. Run with Blender --background --factory-startup --python reef.py"""
import bpy
from pathlib import Path
from math import pi, sin, cos, sqrt
from mathutils import Vector as V
from random import Random
rng=Random(804)
out=Path(__file__).resolve().parents[1]/'models'/'reef.glb'
out.parent.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
def srgb(h):
    vals=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in vals)+(1.,)
colors={}
def material(h):
    if h not in colors:
        m=bpy.data.materials.new('Reef '+h)
        m.diffuse_color=srgb(h)
        if not m.use_nodes:m.use_nodes=True
        p=m.node_tree.nodes.get('Principled BSDF')
        p.inputs['Base Color'].default_value=srgb(h)
        p.inputs['Roughness'].default_value=.62
        if h in ['FFFFEA','ADFFEF']:
            p.inputs['Emission Color'].default_value=srgb(h)
            p.inputs['Emission Strength'].default_value=.32
        colors[h]=m
    return colors[h]
pts=[]; faces=[]; cols=[]
def vert(p):
    pts.append(tuple(p))
    return len(pts)-1
def face(f,h):
    faces.append(tuple(f)); cols.append(h)
def save(name,length=None):
    s=length/(max(v[0] for v in pts)-min(v[0] for v in pts)) if length else 1
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata([V(v)*s for v in pts],[],faces)
    mats=list(dict.fromkeys(cols))
    for h in mats:mesh.materials.append(material(h))
    for f,h in zip(mesh.polygons,cols):f.material_index=mats.index(h)
    mesh.validate();mesh.update()
    ob=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(ob)
    print(name,len(mesh.loop_triangles),tuple(round(d,3) for d in ob.dimensions))
    pts.clear(); faces.clear(); cols.clear()
def A(i,n):return 2*pi*i/n
def loft(rings,h):
    n=len(rings[0])
    ids=[[vert(v) for v in r] for r in rings]
    def color(j,i):
        return h(j,i,A(i+.5,n)) if callable(h) else h
    face(ids[0][::-1],color(0,0))
    face(ids[-1],color(len(ids)-2,0))
    for j,(a,b) in enumerate(zip(ids,ids[1:])):
        for i in range(n):
            k=(i+1)%n
            face([a[i],a[k],b[k],b[i]],color(j,i))
def torso(rows,h,n=10):
    # x,z center,y radius,z radius
    loft([[(x,cos(A(i,n))*w,z+sin(A(i,n))*r) for i in range(n)] for x,z,w,r in rows],h)
def ball(p,r,h,n=7,m=4):
    x,y,z=p; a,b,c=r
    rings=[]
    for j in range(m+1):
        t=((j/m)-.5)*3.02
        rings.append([(x+a*cos(t)*cos(A(i,n)),y+b*cos(t)*sin(A(i,n)),z+c*sin(t)) for i in range(n)])
    loft(rings,h)
def tube(path,h,n=6):
    # x,y,z,r
    P=[V(p[:3]) for p in path];rings=[];u=None
    for j,(p,(_,_,_,r)) in enumerate(zip(P,path)):
        t=(P[min(len(P)-1,j+1)]-P[max(0,j-1)]).normalized()
        if u is None:u=t.orthogonal()
        v=t.cross(u).normalized();u=v.cross(t).normalized()
        rings.append([p+r*(cos(A(i,n))*u+sin(A(i,n))*v) for i in range(n)])
    loft(rings,h)
def fin(loop,col,edge,thick=.02,normal=(0,1,0)):
    # two-sided volume with colored outer rim
    center=sum((V(p) for p in loop),V((0,0,0)))/len(loop)
    a,b,c=map(V,loop[:3])
    if (b-a).cross(center-a).dot(V(normal))<0:loop=loop[::-1]
    outer=[vert(p) for p in loop]
    for side in [1,-1]:
        mid=center+V(normal)*side*thick
        inner=[vert(V(p)*.76+mid*.24) for p in loop]
        ix=vert(mid)
        for i in range(len(loop)):
            face([outer[i-1],outer[i],inner[i],inner[i-1]][::side],edge)
            face([inner[i-1],inner[i],ix][::side],col)
black='122638';milk='F8F8E5';cyan='93DEDD'
def eyes(x,y,z,r,rim=milk):
    for s in [-1,1]:
        ball((x,y*s,z),(r,r*.51,r),rim,7,3)
        ball((x+r*.07,(y+r*.26)*s,z),(r*.72,r*.47,r*.74),black,7,3)
        ball((x+r*.24,(y+r*.70)*s,z+r*.29),(r*.2,)*3,'FFFFEA',5,2)
# Hawksbill turtle: tiled scutes, mottled limbs and pale plastron
skin='75A74E'; light='C1D665'; dark='447242'
torso([(-.76,.05,.014,.015),(-.52,0,.19,.09),(-.15,-.065,.4,.13),(.42,-.05,.25,.12),(.61,-.01,.107,.105),(.7,.032,.144,.129),(.814,.02,.11,.09),(.862,.005,.044,.036)],lambda j,i,t: 'FFE49A' if sin(t)<-.4 else skin,12)
eyes(.778,.114,.05,.035,'E6E883')
for s in [-1,1]:
    for x,y,z,r in [(.69,.124,.088,.024),(.644,.13,.04,.016),(.72,.091,.125,.015),(.595,.097,.025,.018)]:
        ball((x,s*y,z),(r,.008,r*.85),dark,5,2)
    for loop in [[(.29,.186,-.057),(.47,.229,.04),(.549,.407,.055),(.5,.717,-.019),(.395,.956,-.156),(.287,1.035,-.242),(.29,.74,-.167),(.23,.54,-.088)],
                 [(-.574,.1,-.06),(-.338,.26,-.012),(-.536,.506,-.068),(-.69,.53,-.102),(-.638,.302,-.077)]]:
        fin([(x,s*y,z) for x,y,z in loop],skin,light,.058,(0,0,1))
    for x,y,z,r in [(.467,.52,.048,.033),(.382,.644,.009,.049),(.46,.7,-.015,.028),(.35,.812,-.087,.04),(.409,.382,.075,.04),(-.519,.414,-.01,.05),(-.578,.35,-.012,.032)]:
        ball((x,s*y,z),(r,r*1.2,.009),dark,6,2)
def shell(t,a,dz=0):
    return (-.065+.612*t*cos(a),.445*t*sin(a)*(1+.12*cos(a)),.025+.265*(1-t*t)**.68+dz)
loft([[shell(t,A(i,18),dz) for i in range(18)] for t,dz in [(.82,-.247),(1,-.055),(1,0),(.85,0),(.55,0),(.3,0),(.02,0)]],lambda j,i,a:'E8BC61' if j<2 else 'DFAB4C')
for r0,r1,n,off in [(.0,.33,4,0),(.33,.74,9,.18),(.74,.985,16,0)]:
    for i in range(n):
        a=A(i,n)+off;b=pi/n*.93
        loop=[(r0+.013,a-b),(r1-.015,a-b),(r1-.015,a),(r1-.015,a+b),(r0+.013,a+b),(r0+.013,a)]
        center=V(shell((r0+r1)/2,a,.031))
        ring=[V(shell(t,c,.008)) for t,c in loop]
        h=rng.choice(['995435','A65E32','805133','AF6939','98472D'])
        loft([ring,[v*.57+center*.43 for v in ring]],lambda j,k,t:h)
save('Turtle',1.6)
# Oceanic manta. Spanwise wing sections taper towards upswept tips.
navy='153453'; pale='D2F2F1'
wings=[(0,.675,-.678,.159,.012),(.24,.587,-.52,.13,.036),(.42,.463,-.38,.087,.016),(.75,.299,-.256,.055,-.06),(1.08,.095,-.233,.041,-.073),(1.3,-.047,-.257,.028,.025),(1.51,-.238,-.261,.009,.175)]
loft([[((a+b)*.5+(a-b)*.5*cos(A(i,10)),y,z-w*sin(A(i,10))) for i in range(10)] for y,a,b,w,z in [(-y,a,b,w,z) for y,a,b,w,z in wings[:0:-1]]+wings],lambda j,i,t:pale if sin(t)>.16 else ('286482' if i in [5,9] else navy))
tube([(-.43,0,0,.069),(-.89,0,-.035,.024),(-1.32,.046,-.066,.014),(-1.72,.146,-.005,.006)],navy)
for s in [-1,1]:
    tube([(.395,s*.218,.063,.081),(.649,s*.211,.064,.07),(.79,s*.188,-.026,.048),(.825,s*.121,-.048,.017)],lambda j,i,t:cyan if i<2 else navy)
    ball((.519,s*.283,.07),(.043,.031,.038),black)
    ball((.545,s*.299,.086),(.014,)*3,cyan,5,2)
    for x,y,z,r in [(.312,.32,.125,.068),(.246,.425,.09,.055),(.226,.525,.051,.033),(.116,.501,.08,.027),(.154,.267,.164,.033),(-.33,.237,.14,.02),(-.01,.334,.147,.021),(-.132,.421,.095,.032),(-.061,.551,.041,.017),(.043,.611,.03,.039),(.079,.733,-.003,.024),(-.092,.795,-.021,.018),(-.041,.892,-.038,.028),(-.045,1.021,-.036,.021),(-.094,1.137,-.018,.027)]:
        ball((x,s*y,z),(r,r*.9,.009),cyan,6,2)
fin([(-.28,0,.099),(-.482,0,.224),(-.564,0,.029)],navy,navy,.02)
save('Manta')
# Blacktip reef shark
steel='55798F';top='41667C'
torso([(-1.21,.054,.019,.041),(-.932,.002,.059,.069),(-.66,-.03,.085,.127),(-.26,0,.178,.206),(.183,.01,.217,.248),(.628,.001,.191,.209),(.88,0,.148,.139),(1.127,.01,.063,.059),(1.16,.014,.018,.018)],lambda j,i,t: pale if sin(t)<-.35 else steel if sin(t)<.7 else top,14)
for coords in [[(-.991,.045),(-1.487,.645),(-1.411,.349),(-1.255,.033),(-1.48,-.279),(-1.312,-.24),(-1.011,-.057)],[(.273,.215),(.087,.45),(-.122,.578),(-.089,.328),(-.193,.164)],[(-.606,.079),(-.759,.187),(-.785,.026)]]:
    fin([(x,0,z) for x,z in coords],steel,navy,.038)
for s in [-1,1]:
    for x,y,z in [(.374,.148,-.09),(-.478,.069,-.102)]:
        w=1 if x>0 else .45
        fin([(x+u*w,s*(y+v*w),z+t*w) for u,v,t in [(.154,0,0),(-.155,.46,-.13),(-.459,.7,-.198),(-.377,.365,-.105),(-.274,.014,-.03)]],steel,navy,.041,(0,0,1))
    for k in range(4):
        x=.48+k*.046
        tube([(x,s*.168,-.118,.006),(x-.028,s*(.207-k*.004),-.026,.009),(x,s*.18,.069,.004)],top,4)
    tube([(.789,s*.146,-.058,.006),(.956,s*.08,-.069,.008),(1.034,s*.007,-.062,.006)],navy,4)
eyes(.855,.146,.038,.03,'9EBECD')
save('Shark',3.0)
# Three distinct reef fish silhouettes and markings
orange='FF7322'; sun='FFD02C';blue='208BFF'
for name,h,trim,L,R in [('Clownfish',orange,black,.45,.203),('Tang',blue,navy,.55,.267),('Butterflyfish',sun,milk,.5,.34)]:
    t=name=='Tang';b=name=='Butterflyfish'
    def stripe(j,i,a):
        if t:
            if j<2:return sun
            if (i in [0,4] and j<=5) or (i in [1,3] and j<4) or i==2:return navy
            return h
        if b:
            if j in [1,8]:return black
            if j in [3,5,7]:return milk
            return h
        if j in [1,4,8]:return milk
        return h
    X=[-.349,-.311,-.275,-.211,-.129,-.007,.065,.133,.182,.252,.337,.415 if b else .369]
    S=[.21,.285,.427,.712,.903,.99,1,.932,.838,.697,.382,.11]
    torso([(x,-.047 if (j>9 and b) else 0,.115*k,R*k) for j,(x,k) in enumerate(zip(X,S))],stripe)
    fin([(-.294,0,0),(-.519,0,.161),(-.48 if t else -.543,0,0),(-.519,0,-.161)],sun if t else h,trim,.023)
    fin([(-.302,0,.039),(-.273,0,R*.955),(-.15,0,R*1.16),(.076,0,R*1.23),(.187,0,R*.674)],h,trim,.028)
    fin([(-.294,0,-.053),(-.243,0,-R*1.056),(.02,0,-R*1.11),(.139,0,-.134)],h,trim,.02)
    for s in [-1,1]:
        fin([(.13,s*.095,.009),(-.042,s*.22,-.024),(-.047,s*.215,-.089),(.093,s*.109,-.06)],sun if t else h,trim,.014)
    eyes(.224 if b else .259,.081 if b else .073,R*.211,.041)
    save(name,L)
# Moon jelly with bioluminescent scalloped bell
loft([[((r+.004*cos(A(i,14)*7))*cos(A(i,14)),(r+.004*cos(A(i,14)*7))*sin(A(i,14)),z+(.025*(-1)**i if j==0 else 0)) for i in range(14)] for j,(r,z) in enumerate([(.321,-.007),(.342,.055),(.309,.166),(.201,.264),(.084,.298)])],lambda j,i,t:'ADFFEF' if j==0 else ('AFA8FA' if i%2 else 'E4CCFF'))
for i in range(10):
    a=A(i,10)
    tube([(.22*cos(a)+.042*sin(j*1.17+i),.22*sin(a)+.029*cos(j*1.23+i),.051-j*(.048+.014*cos(a*3)),.018-.0014*j) for j in range(10)],'ADFFEF' if i%2 else 'AF94F0',4)
for i in range(4):
    a=A(i,4)
    tube([(.119*cos(a)+.031*sin(j*2+i),.119*sin(a)+.021*cos(j*1.18+i),.01-j*.075,.048+.019*sin(j*3+i)) for j in range(7)],'DC94E6',5)
save('Jellyfish')
# Staghorn: antler-shaped branches with rose and champagne-colored new growth
ball((0,0,-.047),(.421,.391,.203),lambda j,i,t:'AE5251' if j<3 else 'E8624C',8,4)
for i in range(7):
    a=A(i,7); r=.63+.14*cos(3*a); h=1.01+.19*sin(a*2)
    if not i:r=.101;h=1.411
    def branch(t,d=0):
        return V((r*cos(a)*t-d*sin(a)+.041*sin(t*9+i),r*sin(a)*t+d*cos(a)+.033*cos(t*11+i),h*t**1.34))
    def trunk(j,k,t):
        return ('C53645','ED4346','FF5953','FF7D67','FFAF80')[j]
    tube([(*branch(j*.2),rad) for j,rad in enumerate([.105,.086,.075,.058,.042,.024])],trunk,6)
    for k in range(3):
        u=.33+k*.183
        s=1 if (k+i)%2 else -1
        p=branch(u)
        q=branch(u+.13,s*.135)
        w=branch(u+.258,s*.207)
        v=branch(u+.39,s*.196)
        tube([(*p,.054),(*q,.047),(*w,.039),(*v,.025),(*(v+V((0,0,.033))),.012)],lambda j,k,t:['ED4346','FF5953','FF7D67','FFB489'][j],5)
        leaf=w+V((cos(a)*.105,sin(a)*.105,.05))
        if k==1:
            tube([(*q,.033),(*leaf,.028),(*(leaf+V((0,0,.076))),.014)],lambda j,k,t:['FF5953','FFB489'][j],5)
save('Coral')
# Gorgonian: hand-radiating lace of purple branches
ball((0,0,-.023),(.282,.169,.145),'754997',8,3)
def fanpoint(t,r):
    return V((r*sin(t),.067*sin(3*t+r*8)*r,.042+r*cos(t)))
for i in range(11):
    a=-1.24+i*.248
    r=1.158-.143*abs(a)+.119*sin(a*8+1.9)
    def g(j,k,t):return ['703796','8F4EB3','AB53C6','D072E3','EF95ED'][j]
    tube([(*fanpoint(a+.042*sin(i+j*3),r*t),w) for j,(t,w) in enumerate([(.0,.053),(.22,.044),(.45,.035),(.66,.026),(.88,.021),(1,.01)])],g,5)
    for j in range(3):
        u=.28+j*.21
        t=1 if (i+j)%2 else -1
        tube([(*fanpoint(a,u*r),.021),(*fanpoint(a+t*.147,(u+.11)*r),.016),(*fanpoint(a+t*.132,(u+.26)*r),.009)],lambda k,i,t:g(k+j+1,i,t),4)
        if j==1 and i<10:
            tube([(*fanpoint(a,.66*r),.016),(*fanpoint(a+.136,.603*r),.013),(*fanpoint(a+.248,.696*r),.014)],'C75ADC',4)
save('Fan')
# Tube sponge, flared ridges and modeled dark throats
for j in range(6):
    a=A(j,5)
    h=.534+.154*cos(a*2.17) if j<5 else 1.039
    r=.101+.028*sin(a*2) if j<5 else .167
    offset=.326 if j<5 else 0
    def sponge(t,w,i):
        p=A(i,8)
        d=offset*(.439+.807*t)
        return (d*cos(a)+r*w*cos(p),d*sin(a)+r*w*sin(p),h*t-.033*cos(p-a)*t)
    loft([[sponge(t,w,i) for i in range(8)] for t,w in [(-.201,.883),(.24,1),(.52,.855),(.74,.971),(.96,1.116),(1,1.053),(1,.729),(.924,.695),(.67,.531)]],lambda k,i,t:['AC5A29','DC7629','E89223','F4AA32','FFC134','FFE581','DA7020','8E3E19'][k])
save('Tube')
# Ribbon kelp, folded around a golden central vein
for j in range(8):
    a=A(j,8);h=1.15+.43*sin(a*2+.66)
    w=.149+.041*cos(a*2.4)
    if not j:h=1.84
    def ribbon(t,b):
        d=(.471+.184*sin(7*t+j))*t+.081*sin(6*t+j)
        ph=a+.98*sin(5*t+j)
        k=w*(.12+.88*sin(pi*t)**.65)
        return (d*cos(a)+k*(b*sin(ph)-.4*abs(b)*cos(ph)),d*sin(a)-k*(b*cos(ph)+.4*abs(b)*sin(ph)),h*t-.071)
    loft([[ribbon(j/7,b) for b in [-1,0,1]] for j in range(8)],lambda k,i,t:['10625E','167765','1A9374','24B473','46C379','77D772','B4E879'][k] if i else ['1A705B','2F9061','38B571','58C969','83D261','A8E45A','D1F774'][k])
save('Kelp')
# Cushion star, ridges with pale raised bumps
def polar(a,r,z):return (r*cos(a),r*sin(a),z)
loft([[polar(A(i,10),(.258 if i%2==0 else .086)*s,z*(.36 if i%2==0 else 1)) for i in range(10)] for z,s in [(-.057,.86),(.016,1),(.062,.81),(.086,.284)]],lambda j,i,t:['CB4030','FF7444','FF9E47'][j])
for k in range(5):
    for j in range(3):
        r=.016-.003*j
        ball(polar(A(k,5),.071+.055*j,.061-.017*j),(r,r,r),'FFDA87',5,2)
save('Starfish')
# Fluted pearl oyster. Paired shells open towards +X.
for top in [True,False]:
    theta=1.12 if top else 0
    def valve(i,s,z):
        a=A(i,32)
        r=s*(1.0 if i%2 else .947)
        x=.295*(1+cos(a)*r)
        y=.344*sin(a)*r*(1+.276*cos(a))
        h=(z+.029*(i%2)*s)*(-1 if top else 1)
        return x*cos(theta)-h*sin(theta)-.283,y,.144+x*sin(theta)+h*cos(theta)
    rings=[[valve(i,s,z) for i in range(32)] for s,z in [(.09,-.201),(.52,-.144),(.91,-.052),(1,0),(.929,.011),(.6,-.042),(.1,-.066)]]
    if top:rings=[r[::-1] for r in rings]
    loft(rings,lambda j,i,t:['552458','714B91','9866B4','D8AED0','FFDBC5','FBAA9B'][j])
ball((.013,0,.205),(.129,)*3,lambda j,i,t:['86CECF','B1EEEE','D6FFF7','FFFFEA','FFFFEA','FFFFEA'][j],12,6)
ball((.077,-.073,.297),(.019,)*3,'FFFFEA',6,3)
save('Oyster')
bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',export_yup=True,export_materials='EXPORT',export_cameras=False,export_lights=False,export_animations=False,export_texcoords=False)
