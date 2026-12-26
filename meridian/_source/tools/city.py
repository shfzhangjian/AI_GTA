"""Blender 5: blender --background --factory-startup --python tools/city.py"""
import bpy, math, random
from pathlib import Path
from math import sin, cos, pi, sqrt, exp
root=Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.unit_settings.system='METRIC'
bpy.context.preferences.filepaths.save_version=0
M={}
def material(s):
    if s not in M:
        mat=bpy.data.materials.new('Finish_'+s)
        c=bytes.fromhex(s)
        rgb=[(v/255)**2.2 for v in c]+[1.]
        mat.diffuse_color=rgb
        mat.metallic=.35 if s in ('a2c0cd','c79b4a','657b88') else .04
        mat.roughness=.35 if s=='335372' else .72
        mat.use_nodes=True
        bsdf=next(node for node in mat.node_tree.nodes if node.type=='BSDF_PRINCIPLED')
        bsdf.inputs['Base Color'].default_value=rgb
        bsdf.inputs['Roughness'].default_value=mat.roughness
        bsdf.inputs['Metallic'].default_value=mat.metallic
        M[s]=mat
    return M[s]
def group(name):
    global col,pool
    pool={}
    col=bpy.data.collections.new('COL_'+name)
    bpy.context.scene.collection.children.link(col)
def shape(vertices,faces,c):
    vs,fs=pool.setdefault(c,([],[]))
    n=len(vs)
    vs.extend(vertices)
    fs.extend([tuple(i+n for i in f) for f in faces])
def finish(name):
    for c,(vs,fs) in pool.items():
        mesh=bpy.data.meshes.new('SM_'+name+'_'+c)
        mesh.from_pydata(vs,[],fs)
        mesh.validate()
        mesh.update()
        obj=bpy.data.objects.new(mesh.name,mesh)
        col.objects.link(obj)
        obj.data.materials.append(material(c))
    pool.clear()
def box(x,y,z,w,d,h,c,a=0):
    P=[(x+u*w*cos(a)-v*d*sin(a),y+u*w*sin(a)+v*d*cos(a),z+t*h) for t in (0,1) for u,v in ((-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5))]
    shape(P,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],c)
def cyl(x,y,z,r,h,c,n=10,r2=None):
    if r2 is None:r2=r
    P=[(x+q*cos(2*pi*i/n),y+q*sin(2*pi*i/n),t) for q,t in ((r,z),(r2,z+h)) for i in range(n)]
    shape(P,[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],c)
def export(file):
    bpy.ops.object.select_all(action='SELECT')
    print(file, sum(len(m.polygons) for m in bpy.data.meshes if m.users))
    bpy.ops.export_scene.gltf(filepath=str(root/'public/models'/(file+'.glb')),use_selection=True,export_format='GLB',export_yup=True,export_cameras=False)
    bpy.ops.object.select_all(action='DESELECT')

# Orbital imaging platform. Solar arrays alternate dark cells and exposed bus bars.
group('Orbiter')
steel='a2c0cd'; gold='c79b4a'; ice='e1ecf0'; dark='182838'
box(0,0,-.5,1.22,1.28,1,gold)
for i in [-1,1]:
    box(0,i*.645,-.51,1.26,.08,1.02,ice)
    box(i*.62,0,-.46,.04,1.28,.92,steel)
    box(i*.97,0,-.05,.8,.11,.11,gold)
    for j in range(3):
        x=(1.78+j*1.1)*i
        box(x,0,-.05,1.08,1.58,.095,steel)
        for k in range(5):
            for l in range(8):
                v=x+.207*(k-2);t=.19*(l-3.5)
                box(v,t,-.06,.195,.18,.12,['102e68','1d4795','122b61'][(k+l)%3])
    for k in range(4):
        box(i*.42,0,-.3+.17*k,.09,1.48,.04,dark)
    cyl(i*.5,.5,.5,.015,.86,steel)
    cyl(i*.5,.5,1.32,.04,.06,gold)
for z,r,h,c in [(.5,.51,.21,steel),(.71,.44,.49,ice),(1.2,.45,.07,dark),(1.27,.39,.02,'0d2237'),(-.9,.45,.4,dark)]:
    cyl(0,0,z,r,h,c,24)
cyl(0,-.77,.1,.14,.28,steel,20,.48)
cyl(0,-.77,.38,.48,.04,ice,20)
cyl(0,-.77,.41,.03,.3,gold)
finish('Satellite')
export('satellite')
sat=col
sat.hide_select=True
sat.hide_viewport=True

random.seed(38)
R=random.uniform
pick=random.choice
group('Highlands')
def terrain(x,y):
    radius=math.hypot(x,y*.97)
    if radius<36 or (-36<y<36 and -42<x<42): return -1
    f=min(1,max(0,(radius-34)/16))
    return f*(5.4+4*sin(x*.12+y*.004)+2.6*cos(y*.15)+2.5*sin(x*.08+y*.13)+R(-1,2))-2
grid={(x,y):terrain(x,y) for x in range(-114,117,3) for y in range(-114,117,3)}
for (x,y),z in grid.items():
    if (x+3,y+3) not in grid: continue
    a,b,c,d=[(u,v,grid[u,v]) for u,v in [(x,y),(x+3,y),(x+3,y+3),(x,y+3)]]
    if max(k[2] for k in [a,b,c,d])<-.7:continue
    for tri in [[a,b,c],[a,c,d]]:
        level=sum(k[2] for k in tri)/3
        shade=pick(['647f62','52745a','5c7c5b'] if level<4 else ['758572','7c8b7b','687d71'] if level<8 else ['90978e','a4a699','c4c5b1'])
        shape(tri,[(0,1,2)],shade)
finish('Foothills')
group('Waterfront')
road='485461'
def tree(x,y,s):
    cyl(x,y,.16,.035*s,.43*s,'655842',5)
    cyl(x,y,.16+.28*s,.28*s,.69*s,pick(['366650','38825f','68944d','638151']),6,.05*s)
def tower(x,y,w,d,h):
    wall=pick(['456a84','557e97','aac2c6','eee0c7','98abb3','325675'])
    frame=pick(['d9e1df','afbabe','dbcfc5','778f9a'])
    box(x,y,.27,w,d,h,wall)
    for t in range(1,int(h/.42)):
        box(x,y,.27+t*.42,w+.035,d+.035,.065,frame)
    for u in [-1,1]:
        for v in [-1,1]:
            box(x+u*(w/2-.025),y+v*(d/2-.025),.27,.084,.084,h,frame)
    box(x,y,h+.25,w+.05,d+.05,.11,frame)
    box(x,y,h+.36,w*.46,d*.42,.22,wall)
    if h>6:
        box(x,y,h+.58,w*.24,d*.26,.42,frame)
        cyl(x,y,h+1,.036,1.06,steel,6)
def district(i,j):
    x=i*6;y=j*6
    box(x,y,-.96,6.01,6.01,1.12,road)
    box(x,y,.16,5.16,5.16,.11,'a4acaa')
    for l in range(5):
        box(x-2.65+l*1.2,y+2.98,.163,.65,.047,.01,'efe4b7')
        box(x-2.98,y-2.65+l*1.2,.163,.047,.65,.01,'efe4b7')
    if (i,j) in [(0,-1),(1,1),(-2,1),(2,0),(3,2),(-3,-2),(0,3)]:
        box(x,y,.27,4.9,4.9,.015,'729f63')
        for l in range(18):
            tree(x+R(-2,2),y+R(-2,2),R(.7,1.42))
        cyl(x,y,.32,1,.06,'67bace',18)
        return
    for k in [-1,1]:
        for l in [-1,1]:
            r=math.hypot(i+k*.2,j+l*.2)
            h=(1.4+9*exp(-r*r*.24))*R(.62,1.54)
            tower(x+k*1.13,y+l*1.13,R(1.22,1.96),R(1.35,1.96),h)
        for m in range(3):
            tree(x+k*2.32,y+m*1.5-1.5,R(.64,1.12))
    if R(0,1)>.37:
        box(x+R(-1.6,1.6),y+2.8,.18,.46,.19,.14,pick([ice,'c77940','192531']))
for i in range(-5,5):
    for j in range(-4,5):
        if j==-2 and i>1 or i>=3 and j<0 or j==-3 and i>0 or j==-4 and i>-2 or i==-5 and j<-1:continue
        district(i,j)
finish('Metropolis')
group('Harbour')
for i in range(-3,4):
    x=-9+i*3.6
    box(x,-15,-.78,1.8,10,.86,'9a9285')
    for l in [-1,1]:
        for j in range(3):
            y=-15.6-j*1.81
            if R(0,1)>.62 or x<0: continue
            box(x+l*1.3,y,-.61,.38,1.23,.24,ice)
            box(x+l*1.3,y,-.37,.34,.64,.12,pick(['344d65',steel]))
            cyl(x+l*1.3,y,-.25,.016,.92,ice,5)
for i in range(16):
    x=14+i*1.54
    box(x,-3,-.95,.33,.7,1.91,steel)
    box(x,-3,.95,1.54,1.4,.14,road)
    for l in [-1,1]:
        box(x,-3+l*.67,1.07,1.54,.06,.1,ice)
        if i in (4,11):box(x,-3+l*.67,1.12,.18,.21,3.4,ice)
        q=min(abs(i-4),abs(i-11))
        box(x,-3+l*.67,1.12,.05,.05,3.3/(q+1),steel)
finish('Marina')
group('RidgeForest')
for (x,y),z in grid.items():
    if z<.5 or z>7 or abs(x)>72 or abs(y)>72:continue
    for n in range(4):
        q=R(.66,1.68)
        cyl(x+R(-.85,.85),y+R(-.85,.85),z-.72,q*.51,q*1.78,pick(['295646','296947','578350','376e4b']),6,.025)
finish('Pines')
export('city')
sat.hide_viewport=False
sat.hide_select=False
bpy.ops.wm.save_as_mainfile(filepath=str(root/'art/city-and-satellite.blend'),compress=True)
