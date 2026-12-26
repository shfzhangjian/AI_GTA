"""Run blender -b --factory-startup -P blender/arsenal.py (metres, +Y bow)."""
import bpy, bmesh, os, math, random
from mathutils import Vector
from math import pi,sin,cos
root=os.path.abspath(os.path.join(os.path.dirname(__file__),'../assets'))
bpy.ops.wm.read_factory_settings(use_empty=True)
mats={}
def mat(c):
    if c not in mats:
        m=bpy.data.materials.new('MAT_'+c)
        m.diffuse_color=tuple((int(c[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
        m.metallic=.26 if c in (steel,black) else .05
        m.roughness=.66
        m.use_nodes=True
        bs=m.node_tree.nodes.get('Principled BSDF')
        bs.inputs['Base Color'].default_value=m.diffuse_color
        bs.inputs['Metallic'].default_value=m.metallic
        bs.inputs['Roughness'].default_value=m.roughness
        mats[c]=m
    return mats[c]
steel,black,grey,white,ochre,teak,red,glass='44505a','22282e','798389','eee4ca','d49c4d','a37f55','993f2e','29393f'
def begin():
    global verts,polys,colors
    verts=[];polys=[];colors=[]
def mesh(v,f,c):
    n=len(verts);verts.extend(v)
    for face in f:
        polys.append([n+i for i in face]);colors.append(c)
def finish(name,loc):
    m=bpy.data.meshes.new(name)
    m.from_pydata(verts,[],polys);m.update()
    bm=bmesh.new();bm.from_mesh(m);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(m);bm.free()
    pal=list(dict.fromkeys(colors))
    for c in pal:m.materials.append(mat(c))
    for p,c in zip(m.polygons,colors):p.material_index=pal.index(c)
    obj=bpy.data.objects.new('SM_'+name,m)
    col=bpy.data.collections.new('COL_'+name);bpy.context.scene.collection.children.link(col);col.objects.link(obj)
    bpy.ops.object.select_all(action='DESELECT');obj.select_set(True);bpy.context.view_layer.objects.active=obj
    bpy.ops.export_scene.gltf(filepath=os.path.join(root,name+'.glb'),export_format='GLB',use_selection=True,export_yup=True,export_animations=False)
    obj.location=loc
    print(name, len(verts),sum(len(p.vertices)-2 for p in m.polygons))
    begin()
def loft(rings,c):
    n=len(rings[0]);l=len(rings)
    mesh(sum(rings,[]),[list(range(n)),list(range((l-1)*n,l*n))]+[[i+j*n,(i+1)%n+j*n,(i+1)%n+(j+1)*n,i+(j+1)*n] for j in range(l-1) for i in range(n)],c)
def box(x,y,z,w,d,h,c,top=1):
    loft([[(x+w*i*s/2,y+d*j*s/2,z+k*h/2) for i,j in ((1,1),(-1,1),(-1,-1),(1,-1))] for k,s in [(-1,1),(1,top)]],c)
def rod(a,b,r,c,n=10,t=1):
    u=(Vector(b)-Vector(a)).normalized();v=u.orthogonal().normalized();w=v.cross(u)
    loft([[Vector(p)+(v*cos(i*2*pi/n)+w*sin(i*2*pi/n))*r*s for i in range(n)]for p,s in [(a,1),(b,t)]],c)
def pole(x,y,b,h,r,c,n=12,t=1):rod((x,y,b),(x,y,b+h),r,c,n,t)
begin()
def ship(cruiser=False):
    # Layered tumblehome shell, planked deck, angled fore and aft frames
    B=7.1 if cruiser else 9
    profile=[(-46,.17),(-44,.45),(-39,.7),(-28,.94),(-18,1),(12,1),(26,.88),(37,.57),(46,.1),(48.5,.006)]
    rim=[(w*B,y) for y,w in profile]+[(-w*B,y) for y,w in reversed(profile)]
    for z,h,c,s,t in [(-2,2.55,red,.94,.992),(.55,3.65,grey if cruiser else black,.992,1),(4.2,.32,white,1,1),(4.52,.2,teak,1,.996)]:
        loft([[(x*k,y,z+q) for x,y in rim] for k,q in [(s,0),(t,h)]],c)
    for i,(x,y) in enumerate(rim):
        X,Y=rim[(i+1)%len(rim)]
        for h in [5.28,5.74]:rod((x,y,h),(X,Y,h),.044,steel,5)
        n=max(1,int(abs(Y-y)/2.3))
        for k in range(n):
            a=x+(X-x)*k/n;b=y+(Y-y)*k/n
            pole(a,b,4.65,1.1,.059,white,5)
            if abs(b)<42:
                rod((a*.975,b,3.42),(a*1.015,b,3.42),.25,ochre,8)
                rod((a,b,3.42),(a*1.02,b,3.42),.19,glass,8)
    box(0,-6,6.1,B*1.35,27,2.85,white)
    box(0,-6,7.62,B*1.48,28,.24,teak)
    for i in (-1,1):
        for y in range(-18,7,2):box(i*B*.68,y,6.3,.2,1,.76,glass)
        for y in (-12,-4):
            pole(i*B*.61,y,7.7,.45,.6,steel)
            rod((i*B*.61,y,8.2),(i*(B+2),y,8.6),.2,black)
        for y in (-22,22):
            pole(0,y,4.7,14,.62,ochre,12,.57);pole(0,y,18.6,11,.28,black,10,.35)
            pole(0,y,17.9,1.35,2.12,steel,18,1.12);pole(0,y,19.15,.35,2.42,white,18)
            for z,l in [(16,7),(23,5.4),(27,3.75)]:
                rod((-l,y,z),(l,y,z),.102,black,6)
                rod((i*l,y,z),(0,y,z+2.4),.045,black,5)
                rod((i*l,y,z),(i*B*.83,y*.86,5),.05,steel,4)
            for k in [-1,0,1]:
                rod((i*B*.86,y+k*4,5),(0,y,18),.064,steel,4)
            rod((0,y,28.9),(0,y*2,5),.055,black,5)
        ty=i*35
        pole(0,ty,4.7,2,2.6,white,22,.91);pole(0,ty,6.68,.25,2.37,steel,22)
        rod((0,ty,6),(0,ty+i*7,6.4),.34,steel,14,.59)
    rod((0,22,29),(0,-22,29),.05,black,5)
    for y in ([-12,-3,6] if cruiser else [-14,-6]):
        pole(0,y,7.7,10.6,2.16,ochre,24,.91)
        pole(0,y,17.2,1.44,2.02,black,24)
        for z in [9,11,13,15]:pole(0,y,z,.13,2.17,steel,20)
    if not cruiser:
        for i,y in [(-1,15),(1,6)]:
            x=i*4.35
            pole(x,y,4.7,1.83,4.5,steel,24);pole(x,y,6.5,1.82,4.24,white,24,.9)
            pole(x,y,8.3,.25,3.87,grey,24)
            for j in (-1,1):
                a=x+j*1.02
                rod((a,y+2,7.3),(a+i*2,y+9,7.85),.6,black,16,.59)
                rod((a,y+2,7.3),(a+i*1.3,y+6.55,7.65),.66,steel,16,.88)
    for i in (-1,1):
        box(i*1.65,12,7.2,.48,3.2,5.2,white)
    box(0,12,9.9,13,4,.38,teak)
    box(0,12,11.15,7,3.8,2.25,white)
    for i in range(-3,4):box(i*.92,13.96,11.35,.68,.12,1.22,glass)
    box(0,12,12.34,8,4.2,.27,steel)
    pole(0,-43,4.7,8,.145,black)
    mesh([(0,-43,12.56),(0,-43,9.9),(1.5,-50,11.22)],[(0,1,2)],white if cruiser else ochre)
    finish('cruiser' if cruiser else 'dingyuan',(30*cruiser,0,0))
ship();ship(True)
green,sand,brown='6c744b','af915a','704f35'
box(0,0,.86,1.82,4.2,.75,green,.91)
box(0,.14,1.29,1.99,3.35,.63,brown,.81)
box(0,.48,1.59,1.55,1.94,.34,green,.83)
pole(-.14,.29,1.68,.62,.72,green,14,.86)
pole(-.14,.29,2.3,.08,.65,black,16)
pole(-.14,.19,2.38,.12,.38,green)
box(-.14,.96,1.99,.47,.32,.4,sand)
rod((-.14,1,2),(-.14,2.29,2),.07,steel,12,.79)
for i in [-1,1]:
    x=i*.92
    box(x,0,1.03,.46,4.3,.07,green)
    box(x,0,.81,.35,3.94,.155,black)
    box(x,0,.08,.35,2.75,.15,black)
    for y in (-1.84,-1.04,-.34,.34,1.04,1.84):
        z=.57 if abs(y)>1.7 else .4
        for r,l,c in [(.35,.18,black),(.28,.2,green),(.093,.22,brown)]:rod((x-i*.15,y,z),(x+i*l,y,z),r,c,14)
    for j in range(20):box(x,-1.31+j*.14,.07,.385,.086,.145,steel)
    for j in (-1,1):
        for k in range(6):box(x,j*(1.4+.14*k),.11+.093*k,.38,.15,.13,black)
        rod((x,j*.21,.92),(x,j*.68,.43),.083,sand)
        pole(i*.66,j*.41,1.25,.17,.32,sand,7,.64)
    for j in range(10):box(x*.91,j*.27-1.32,1.28,.12,.05,.06,steel)
    for j in range(4):box(.03,i*1.42+j*.07,1.54,.7,.036,.09,black)
finish('hago',(5,-55,0))
# 1930s stake-bed truck with canvas
box(0,0,.72,1.81,5.5,.32,black)
box(0,-1,1.1,2.19,3.6,.4,brown)
box(0,-1,1.89,2.05,3.53,1.35,green,.92)
box(0,-1,2.68,1.9,3.28,.24,green,.74)
for j in range(5):
    y=.65-j*.82
    box(0,y,2.54,1.95,.04,.085,sand)
    for i in [-1,1]:rod((i*1.04,y,1.14),(i*.966,y,2.55),.035,sand,6)
box(0,1.27,1.33,1.99,1.2,1.23,green)
box(0,1.27,2.04,1.92,1.12,.65,glass)
box(0,1.27,2.41,2,1.27,.15,green)
box(0,2.37,1.15,1.3,1.06,.81,green,.85)
for i in range(10):box(-.46+i*.1,2.93,1.15,.065,.1,.71,black)
for i in [-1,1]:
    for y in (-1.82,-.82,2.14):
        for l,r,c in [(.25,.51,black),(.285,.26,steel),(.311,.14,green)]:rod((i*.74,y,.51),(i*(.93+l),y,.51),r,c,18)
    for y in (.76,1.78):box(i*.96,y,2.02,.11,.1,.81,green)
    rod((i*.8,2.53,1.18),(i*.8,2.83,1.18),.18,white)
finish('truck',(-6,-55,0))
# Rifle stock, receiver and iron sights
wood='7b4222'
loft([[ (x*w,y,z+h*k) for x,k in [(-.75,1),(.75,1),(1,.71),(1,-.7),(.64,-1),(-.64,-1),(-1,-.7),(-1,.71)] ]for y,w,h,z in [(-.38,.022,.065,-.064),(-.18,.018,.043,-.052),(-.105,.019,.027,-.042),(-.05,.025,.033,-.03),(.13,.026,.032,-.026),(.49,.022,.023,-.019),(.61,.018,.023,-.014)]],wood)
rod((0,-.1,0),(0,.73,0),.018,black,20,.6)
rod((0,-.105,.005),(0,.12,.005),.023,steel,18)
rod((0,.11,0),(0,.58,0),.019,'a45a2d',14,.83)
for y in [-.07,.145,.405,.60]:box(0,y,-.014,.052,.021,.068,black)
rod((.01,-.059,.015),(.083,-.066,.011),.007,grey)
pole(.084,-.067,0,.023,.016,steel)
box(0,.193,.027,.029,.079,.015,steel)
for i in [-1,1]:box(.01*i,.169,.037,.008,.012,.01,black)
box(0,.688,.021,.007,.016,.027,black)
box(0,0,-.061,.043,.1,.018,black)
finish('rifle',(0,-55,1))
# Warehouse facades, six floors and parapet
stone,trim='9e9283','bcb09b'
box(0,0,12.6,66,34,25.2,stone)
for i in range(7):box(0,0,i*4.15+.25,66.7,34.6,.47,trim)
for i in range(17):
    x=(i-8)*4
    box(x,-17.2,12.6,.47,.6,25.6,trim)
    if i==16:break
    for k in range(6):
        y=-17.07;z=k*4.15+2.3
        box(x+2,y,z,2.7,.2,2.5,glass)
        box(x+2,y-.14,z+.42,2.81,.09,.085,black)
        box(x+2,y-.12,z,.13,.11,2.61,black)
        box(x+2,y-.15,z-1.26,3.01,.53,.2,trim)
for x in [-32.7,32.7]:
    for y in range(-16,17,4):box(x,y,12.6,1,.73,25.6,trim)
for y in [-16.8,16.8]:box(0,y,25.8,66.6,.48,1.51,stone)
for x in [-32.98,32.98]:box(x,0,25.8,.48,34,1.5,stone)
rng=random.Random(22)
for k in range(80):
    y=rng.uniform(-16,16); z=rng.uniform(1,24)
    rod((-32.98,y,z),(-33.07,y,z),rng.uniform(.067,.56),'544c43',7)
finish('warehouse',(-62,0,0))
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(root,'arsenal.blend'))
