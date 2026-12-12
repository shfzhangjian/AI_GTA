"""Blender model construction primitives. Metric coordinates, Z up."""
import bpy, math, random, functools, struct, os
from math import sin, cos, pi
from mathutils import Vector
from mathutils.geometry import tessellate_polygon
import numpy as np

assets={}
materials={}
rng=random.Random(842)
library=None

def init():
    global library
    bpy.ops.wm.read_factory_settings(use_empty=True)
    library=bpy.data.collections.new("01 • 建筑与街景资产库")
    bpy.context.scene.collection.children.link(library)

def start(name):
    global verts, faces, colors, modelname
    verts=[];faces=[];colors=[];modelname=name
    rng.seed('lanjiang'+name)

def face(points,color):
    base=len(verts)
    verts.extend(points)
    faces.append(tuple(range(base,base+len(points))))
    colors.append(color)

def hull(points,loops,color):
    base=len(verts)
    verts.extend(points)
    for f in loops:
        faces.append(tuple(base+i for i in f))
        colors.append(color)

_cube=((3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7))
def box(x,y,z,w,d,h,color,a=0):
    c=cos(a);s=sin(a)
    xx=w*.5;yy=d*.5
    hull([(x+u*c-v*s,y+u*s+v*c,t) for t in (z-h*.5,z+h*.5) for u,v in ((-xx,-yy),(xx,-yy),(xx,yy),(-xx,yy))],_cube,color)

@functools.lru_cache(None)
def rings(n):
    return [tuple(reversed(range(n))),tuple(range(n,n*2))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]

def cyl(x,y,z,r,h,color,n=16,r2=None):
    top=r if r2 is None else max(r2,.002)
    hull([(x+cos(2*pi*i/n)*rr,y+sin(2*pi*i/n)*rr,t) for rr,t in ((r,z-h*.5),(top,z+h*.5)) for i in range(n)],rings(n),color)

def beam(p1,p2,r,color,n=8):
    start=Vector(p1); end=Vector(p2); D=(end-start).normalized()
    if D.length<.5:return
    X=D.orthogonal().normalized()*r;Y=D.cross(X)
    hull([tuple(o+cos(2*pi*i/n)*X+sin(2*pi*i/n)*Y) for o in (start,end) for i in range(n)],rings(n),color)

def lot(color='#c9c8bf'):
    box(0,0,.07,41.94,41.94,.22,color)

def tint(c,f):
    return '#'+''.join('%02x'%max(0,min(255,round(int(c[i:i+2],16)*f))) for i in (1,3,5))

def foliage(x,y,z,w,h,c,n=7):
    # Compact seven-step ramps run from cool, occluded leaves to fresh shoots.
    # Quantising here keeps Blender's per-mesh material tables small.
    ramps=(
        ('#214d35','#2d633e','#377447','#46864c','#589851','#74ac59','#9cc468'),
        ('#284f33','#356137','#46773b','#5a8a40','#719d45','#8ab052','#aec867'),
        ('#1e493a','#265941','#306d4a','#3a8153','#51955d','#6fa968','#96bf72'),
        ('#334e2e','#415e30','#577435','#6c8939','#839b40','#9eaf4e','#b8c465'),
        ('#254934','#305b3a','#3b703d','#508744','#659944','#7fac50','#a4c55c'))
    if isinstance(c,tuple):
        species,exposure=c
        ramp=ramps[species]
    else:
        exposure=0
        ramp=tuple(tint(c,.59+i*.1) for i in range(7))
    # Two offset rings with eccentric tips give each leaf cluster a
    # different outline while requiring only 4n triangles.
    rot=rng.uniform(-pi,pi)
    points=[(x+w*rng.uniform(-.24,.24),y+w*rng.uniform(-.24,.24),z-h),
            (x+w*rng.uniform(-.31,.31),y+w*rng.uniform(-.31,.31),z+h)]
    for layer in (0,1):
        for i in range(n):
            a=rot+2*pi*(i+layer*.5+rng.uniform(-.14,.14))/n
            r=w*rng.uniform(.75,1.14)
            points.append((x+r*cos(a),y+r*sin(a),z+h*(layer*.83-.43+rng.uniform(-.23,.23))))
    fs=[]
    for i in range(n):
        a,b=2+i,2+(i+1)%n
        fs.extend(((0,b,a),(a,b,a+n),(b,b+n,a+n),(1,a+n,b+n)))
    hull(points,fs,ramp[3])
    start=len(colors)-len(fs)
    for i in range(len(fs)):
        shade=round(.94+(i%4)*1.27+exposure+rng.uniform(-.84,.84))
        colors[start+i]=ramp[min(6,max(0,shade))]

green=['#62934a','#629343','#7f9e42','#518855','#52935c','#588448','#629a4d','#93ae47','#658f56','#3e7759','#94ab4c']
def tree(x,y,s=1,z=.18):
    species=rng.choice((0,0,1,1,2,2,3,4,4))
    # Narrow upright, open spreading and round crowns share one footprint.
    width,height=rng.choice(((.81,1.1),(.99,.94),(.97,1),(.93,1.04)))
    s*=rng.uniform(.93,1.06)
    u,v=s*width,s*height
    start=rng.uniform(-pi,pi)
    cyl(x,y,z+1.87*v,.179*s,3.74*v,'#6c5239',6,.081*s)
    foliage(x,y,z+4.37*v,1.58*u,1.63*v,(species,-.36),8)
    for i in range(5):
        a=start+i*2*pi/5+rng.uniform(-.19,.19)
        d=rng.uniform(1.21,1.53)
        t=rng.uniform(3.48,4.47)
        def pos(angle,dist,level):
            return x+u*cos(angle)*dist,y+u*sin(angle)*dist,z+v*level
        base=(x,y,z+v*rng.uniform(1.72,2.48))
        fork=pos(a,d*.64,t-.76)
        beam(base,fork,.096*s,'#644d37',3)
        beam(fork,pos(a,d+.13,t+.19),.059*s,'#634833',3)
        foliage(*pos(a,d,t),u*rng.uniform(.96,1.15),v*rng.uniform(1.03,1.32),(species,-.69),6)
        foliage(*pos(a+.52,d+.14,t+.4),u*.89,v*.98,(species,-.24),5)
        foliage(*pos(a-.19,d+.57,t-.29),u*.62,v*.69,(species,-.44),3)
        # Lifted terminal clusters overlap the main crown and catch warm light.
        top=rng.uniform(4.94,5.64)
        foliage(*pos(a+.26,d*.71,top),u*.98,v*rng.uniform(.89,1.16),(species,.52),5)
        foliage(*pos(a+.18,d+.37,top-.42),u*.51,v*.56,(species,.55),3)
        foliage(*pos(a-.11,d*.42,top+.52),u*.55,v*.55,(species,.79),3)

def bush(x,y,s=1,z=.18):
    species=rng.randrange(5)
    foliage(x,y,z+.58*s,.74*s,.67*s,(species,.13),6)
    rot=rng.uniform(-pi,pi)
    for i in range(3):
        a=rot+i*2*pi/3
        foliage(x+.54*s*cos(a),y+.54*s*sin(a),z+.49*s,.55*s,
                rng.uniform(.44,.64)*s,(species,-.38),4)

def car(x,y,a=0,color='#ededed',z=.18):
    def B(u,v,t,w,d,h,c):
        box(x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a),z+t,w,d,h,c,a)
    def points(t,w,v,f):
        return [(x+U*cos(a)-V*sin(a),y+U*sin(a)+V*cos(a),z+t) for U,V in ((-w,v),(w,v),(w,f),(-w,f))]
    B(0,0,.57,1.82,4.45,.64,color)
    B(0,0,.25,1.78,4.41,.13,'#2a3640')
    hull(points(.86,.868,-1.65,1.3)+points(1.43,.72,-1.05,.57),_cube,'g#29425a')
    B(0,-.24,1.44,1.46,1.65,.07,color)
    for k in (-1,1):
        B(k*.84,-.23,1.125,.082,.124,.53,'#252e37')
        B(k*.64,2.23,.64,.43,.04,.165,'#fff8cb')
        B(k*.67,-2.235,.64,.41,.04,.182,'#db3d2f')
    B(0,2.23,.48,.98,.042,.28,'#34404d')
    for v in (-1.42,1.42):
        def P(u):
            return (x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a),z+.322)
        beam(P(-.96),P(.96),.32,'#212a30',9)
        beam(P(-.968),P(.968),.167,'#85939d',7)

def rgb(c):
    c=c.lstrip('g#')
    return [int(c[i:i+2],16) for i in (0,2,4)]

def mat(c):
    if c not in materials:
        m=bpy.data.materials.new(('幕墙 ' if c.startswith('g') else '')+c)
        def linear(v):
            return v/3294.6 if v<=10 else ((v/255+.055)/1.055)**2.4
        m.diffuse_color=(*[linear(v) for v in rgb(c)],1)
        m.roughness=.2 if c.startswith('g') else .82
        m.metallic=.36 if c.startswith('g') else 0
        if not m.node_tree:m.use_nodes=True
        shader=m.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Base Color'].default_value=m.diffuse_color
        shader.inputs['Metallic'].default_value=m.metallic
        shader.inputs['Roughness'].default_value=m.roughness
        shader.inputs['Specular IOR Level'].default_value=.55 if c.startswith('g') else .27
        if c.startswith('g'):
            shader.inputs['Coat Weight'].default_value=.22
        materials[c]=m
    return materials[c]

def finish():
    mesh=bpy.data.meshes.new(modelname)
    mesh.from_pydata(verts,[],faces)
    palette={c:i for i,c in enumerate(dict.fromkeys(colors))}
    for c in palette:mesh.materials.append(mat(c))
    mesh.polygons.foreach_set('material_index',np.array([palette[c] for c in colors],dtype=np.int32))
    mesh.update()
    obj=bpy.data.objects.new(modelname,mesh)
    library.objects.link(obj)
    obj.asset_mark()
    assets[modelname]=obj
    print('Mesh',modelname,len(mesh.loop_triangles),'tris')

def export(path):
    """Compact color mesh stream for offline game. Convert to Y up and flatten normals."""
    with open(path,'wb') as out:
        out.write(struct.pack('<I',len(assets)))
        for key,obj in assets.items():
            mesh=obj.data
            tri=mesh.loop_triangles
            mesh.calc_loop_triangles()
            nv=len(mesh.vertices);nt=len(tri);nf=len(mesh.polygons)
            def read(collection,k,size,dtype=np.float32):
                arr=np.empty(len(collection)*size,dtype=dtype)
                collection.foreach_get(k,arr)
                return arr.reshape((-1,size))
            v=read(mesh.vertices,'co',3)
            n=read(mesh.polygons,'normal',3)
            t=read(tri,'vertices',3,np.int32)
            i=read(tri,'polygon_index',1,np.int32).reshape(-1)
            def srgb(v):
                v=max(0,min(1,v))
                return round(255*(12.92*v if v<=.0031308 else 1.055*v**(1/2.4)-.055))
            if not nv or not nt or np.max(np.abs(v))>=256:
                raise ValueError('Empty model or coordinate outside export range: '+key)
            pal=np.array([[srgb(v) for v in m.diffuse_color[:3]]+[255 if m.name.startswith('幕墙') else 0] for m in mesh.materials],dtype=np.uint8)
            m=read(mesh.polygons,'material_index',1,np.int32).reshape(-1)
            out.write(struct.pack('<24sII',key.encode(),nv,nt))
            out.write(np.round(v[:,[0,2,1]]*[128,128,-128]).astype('<i2').tobytes())
            out.write(np.round(n[i][:,[0,2,1]]*[127,127,-127]).astype('i1').tobytes())
            out.write(pal[m[i]].tobytes())
            out.write(t.astype('<u4').tobytes())
