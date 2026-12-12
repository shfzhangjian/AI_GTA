"""Coralbound • strandline salvage, shipwreck and camp kit. Blender 5."""
import bpy, math, random, os
from mathutils import Vector as V
from math import sin,cos,pi,tau
random.seed(217)
R=random.uniform
bpy.ops.wm.read_factory_settings(use_empty=True)
materials={}
def mat(h):
    if h in materials:return materials[h]
    m=bpy.data.materials.new(h)
    c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    m.diffuse_color=[((k+.055)/1.055)**2.4 if k>.04045 else k/12.92 for k in c]+[1]
    m.roughness=.88
    m.use_nodes=True
    b=m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value=m.diffuse_color
    b.inputs['Roughness'].default_value=.87
    materials[h]=m
    return m
v=[]; f=[]; cols=[]
def poly(verts,faces,c):
    a=len(v)
    v.extend(verts)
    for i,face in enumerate(faces):
        f.append([j+a for j in face])
        cols.append(c if isinstance(c,str) else c[i%len(c)])
def finish(name):
    me=bpy.data.meshes.new(name)
    me.from_pydata(v,[],f)
    palette=list(dict.fromkeys(cols))
    for h in palette:me.materials.append(mat(h))
    for p,c in zip(me.polygons,cols):p.material_index=palette.index(c)
    me.update()
    obj=bpy.data.objects.new(name,me)
    bpy.context.collection.objects.link(obj)
    v.clear();f.clear();cols.clear()
def rod(a,b,r,c,r2=None,n=8,cap=None):
    z=(V(b)-V(a)).normalized()
    x=z.orthogonal().normalized();y=z.cross(x)
    d=[x*cos(i*tau/n)+y*sin(i*tau/n) for i in range(n)]
    faces=[(j,(j+1)%n,(j+1)%n+n,j+n) for j in range(n)]
    poly([V(a)+p*r for p in d]+[V(b)+p*(r if r2==None else r2) for p in d],faces+[tuple(reversed(range(n))),tuple(range(n,2*n))],c)
    if cap:cols[-1]=cols[-2]=cap
def blob(o,s,c,noise=0,n=9,k=6):
    pts=[];faces=[]
    for i in range(k+1):
        t=i*pi/k
        for j in range(n):
            a=j*tau/n+(i%2)*pi/n
            q=R(1-noise,1+noise)
            pts.append((o[0]+s[0]*sin(t)*cos(a)*q,o[1]+s[1]*sin(t)*sin(a)*q,o[2]+s[2]*cos(t)*q))
            if i:
                p=(i-1)*n+j;u=(i-1)*n+(j+1)%n
                faces.append((p,p+n,u+n,u))
    poly(pts,faces,c)
def cord(path,r,c):
    for i in range(len(path)-1):rod(path[i],path[i+1],r,c,n=5)
log=['845033','995935','9a5934','733f2a','b37143','8d4a29']
plank=['b37949','9f5932','c78750','9f6742','b46f3e']
gold='e7bb71'
cloth='e74d2a'
dark='48342b'
rope='ddae66'
for x,y,z,t,h in [(0,0,.084,.3,.73),(-.03,.17,.073,-.34,.51),(.06,.025,.175,.09,.55)]:
    a=V((cos(t),sin(t),.045))
    m=V((x,y,z))
    rod(m-a*h,m+a*h,.09,plank,.06,8,'ffd498')
    rod(m,m+V((.12,.15,.17)),.056,log,.026,6,gold)
finish('Wood')
for x,y,s in [(-.12,0,.22),(.17,-.06,.18),(.06,.17,.19)]:
    blob((x,y,.082),(s,s*.94,s*.7),random.choice(['7b8087','9c9891','86898c']),.17,7,4)
finish('Stone')
for x,y,z,r in [(0,0,.18,.21),(.3,.1,.132,.16)]:
    blob((x,y,z),(r*.92,r,r*1.04),['91522c','9f602a','bc7834','865026','aa6b34'],.035)
    for j in range(3):blob((x+.04*cos(j*tau/3),y+.04*sin(j*tau/3),z+r),(r*.1,r*.1,.009),dark,n=6,k=3)
finish('Coconut')
for i in range(11):
    a=tau*i/11
    blob((.66*cos(a),.66*sin(a),.075),(.205,.2,R(.17,.255)),random.choice(['514958','807476','706369','9a8a83']),.15,7,4)
for j in range(6):
    a=tau*j/6
    rod((.5*cos(a),.5*sin(a),.15),(-.14*cos(a),-.14*sin(a),.45),.098,log,.084,8,'d07932')
for j in range(15):
    blob((R(-.31,.31),R(-.27,.27),.17),(.07,.08,.05),random.choice(['ff5e24','862c1b','ff981b']),.1,6,3)
finish('Firepit')
# An open palm-thatch bivouac, front faces -Y
for d in [-1,1]:
    for e in [-1,1]:
        rod((d*1.7,e*1.65,-.5),(-d*.22,e*1.65,2.61),.085,log,.065,9,gold)
        rod((d*1.63,e*1.55,-.5),(d*1.63,e*1.55,.59),.095,log,.062,8,gold)
    for i in range(6):
        h=i*.43
        x=d*(2.25-h)*.666
        rod((x,-1.92,h),(x,1.92,h),.063,log,n=8,cap=gold)
    for j in range(7):
        for i in range(22):
            y=-1.97+i*.185+R(-.04,.04)
            top=2.34-.29*j
            bottom=top-R(.52,.74)
            x=d*((2.27-top)*.65+.13);u=d*((2.27-bottom)*.65+.28)
            z=bottom+.23
            verts=[(x,y-.18,top),(x,y+.16,top),(u,y+.125,bottom+.07),(u+d*.085,y+.02,bottom),(u,y-.12,bottom+.12),((x+u)*.5+d*.08,y,z)]
            c=random.choice(['db982f','dc9a36','e4a93e','c9892f','ecb74c','cc822a','f4c05c']) if j>1 else random.choice(['c6952d','cca12b','afa12b'])
            poly(verts,[(k,(k+1)%5,5) for k in range(5)],c)
    for j in range(7):
        h=.15+j*.31
        rod((-1.51+h*.64,1.67,h),(1.51-h*.64,1.67,h),.17,plank,n=6)
    for j in range(5):
        rod((0,d*1.65,2.14+.054*j),(0,d*1.65,2.19+.054*j),.185,rope,n=12)
rod((0,-2.24,2.39),(0,2.24,2.39),.118,plank,.106,10,gold)
for j in range(15):
    x=(j-7)*.17
    rod((x,-1.61,.095),(x,1.62,.095),.105,plank,n=8,cap='e0ac62')
for j in range(10):
    y=(j-4)*.245
    poly([(-.63,y,.217),(.63,y,.217),(.63,y+.25,.217),(-.63,y+.25,.217)],[(0,1,2,3)],'df5426' if j in [0,2,8] else 'edc07d')
rod((-.57,.97,.33),(.57,.97,.33),.168,'167575',n=10,cap='b5d4b0')
for j in range(5):
    x=.32*j
    poly([(x,-1.98,2.26-1.42*x),(x+.31,-1.98,1.82-1.42*x),(x+.16,-2.07,1.63-1.42*x)],[(0,1,2)],['da4323','f5e5bd','219a98'][j%3])
finish('Hut')
for i in range(4):
    a=i*pi/2+pi*.25;x=cos(a);y=sin(a)
    rod((x,y,-.44),(x,y,1.72),.055,plank,n=7,cap=gold)
    for j in range(3):rod((x,y,1.39+j*.045),(x,y,1.43+j*.045),.078,rope)
    poly([(x,y,1.46),(-y,x,1.46),(0,0,.69)],[(0,1,2)],'39a4a6' if i%2 else 'e5dec1')
rod((0,0,-.27),(0,0,.54),.38,plank,.48,16)
for h in [.18,.47]:rod((0,0,h),(0,0,h+.065),.486,dark,n=16)
rod((0,0,.53),(0,0,.56),.43,'39cbcc',n=16)
finish('Still')
for j in range(3):
    a=j*2*pi/3
    rod((1.03*sin(a),1.03*cos(a),-.42),(.4*sin(a),.4*cos(a),3.05),.129,log,.09,8,gold)
    for h in [.32,1.38,2.45]:
        r=1.03-.63*(h+.42)/3.47
        rod((r*sin(a),r*cos(a),h),(r*sin(a+tau/3),r*cos(a+tau/3),h),.06,plank)
rod((0,0,2.47),(0,0,2.81),.5,log,.8,15)
rod((0,0,2.78),(0,0,2.89),.84,dark,n=16)
rod((-.78,0,-.48),(-.78,0,4.65),.065,log,.048,8,gold)
poly([(-.78,0,4.56),(-1.5,.14,4.5),(-2.55,0,4.44),(-2.14,.1,4.08),(-2.4,0,3.77),(-1.5,.14,3.85),(-.78,0,3.94)],[(0,1,5,6),(1,2,3,5),(5,3,4)],cloth)
finish('Beacon')
# Sunken trader, weathered timbers and a torn red lateen sail
for d in [-1,1]:
    for j in range(8):
        z=-1.75+j*.35
        for i in range(10):
            if i in (3,4) and j>4 and d==-1:continue
            def edge(t,h):
                x=t-5
                return (x*1.15,d*(1-x*x*.037)*(.84+.17*j+h*.17),z+.348*h+.046*x*x)
            poly([edge(i,0),edge(i+1,0),edge(i+1,1),edge(i,1)],[(0,1,2,3)],('db9c48' if j==7 else random.choice(['6c3421','773d27','884329','915033'])))
    for i in range(-4,5):
        y=d*(1-i*i*.037)
        rod((1.15*i,y*.73,-1.76+.046*i*i),(1.15*i,y*2.24,R(1.05,1.92)+.046*i*i),.105,log,.087,7,gold)
    rod((-5.73*d,0,-.6),(-6*d,0,2.52),.22,log,.162,9,gold)
for i in range(-9,10):
    y=.183*i;x=5.7*math.sqrt(1-abs(y)/2.01)
    rod((-x,y,.47),(x,y,.47),.115,plank,n=6)
rod((0,0,-1),(.08,.14,10.6),.21,log,.098,10,gold)
rod((-3.72,.12,8.41),(3.52,.12,8.41),.084,log,n=8,cap=rope)
for d in [-1,1]:
    cord([(d*5.79,0,2.22),(d*3.1,0,5.07),(0,0,10.34)],.031,rope)
    cord([(d*3.55,.12,8.41),(0,0,9.96)],.031,rope)
    cord([(d*3.55,.12,8.41),(d*4.4,0,1.88)],.028,rope)
for j in range(16):
    if j in [2,13]:continue
    length=R(3.38,4.9) if j not in [3,4,10,12] else R(1.18,2.31)
    def pt(i,l):return ((i-8)*.408*(1-.04*l),.03-.255*l-.64*sin(.62*l),8.36-l)
    for k in range(5):
        h=length*k/5;h2=h+length/5
        poly([pt(j,h),pt(j+1,h),pt(j+1,h2),pt(j,h2)],[(0,1,2,3)],('fcdfaa' if j in (0,5,6,15) else ['e64b24','d13919','e85627'][j%3]))
poly([(0,.1,10.47),(1,.4,10.46),(2.9,.17,10.21),(1,.4,9.84),(0,.1,9.64)],[(0,1,3,4),(1,2,3)],'d82920')
finish('Wreck')
# Floating, banded supply crate. Local zero sits close to its waterline.
def board(x,y,z,w,d,h,c):
    corners=[(x+dx*w/2,y+dy*d/2,z+dz*h/2) for dz in [-1,1] for dx,dy in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    poly(corners,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],c)
board(0,0,0,1.37,1.0,.86,'824324')
for j in range(4):
    board(0,0,-.314+j*.216,1.39,1.04,.204,['c1672a','cb6921','e88628','ed922d'][j])
for s in (-1,1):
    board(0,0,.412*s,1.49,1.09,.104,'eb821f')
    board(.46*s,0,0,.136,1.14,.966,'fff4cc')
    for d in (-1,1):
        board(.46*s,.58*d,.18,.185,.057,.162,'233e4c')
        board(.46*s,.611*d,.18,.112,.02,.079,'e6b06a')
        board(.724*s,.42*d,0,.08,.13,.89,'ad5121')
    board(0,.57*s,.323,.282,.092,.31,'2c4141')
    board(0,.631*s,.27,.143,.033,.124,'ffa935')
board(0,0,.48,.53,.48,.042,'213740')
board(0,0,.516,.42,.34,.035,'80ebfc')
finish('Cargo')
bpy.ops.export_scene.gltf(filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../models/camp.glb'),export_format='GLB',export_yup=True,export_texcoords=False)
