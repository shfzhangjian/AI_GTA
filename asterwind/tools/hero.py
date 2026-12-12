"""Run Blender -b blender/Asterwind.blend -P tools/hero.py
Compact indexed triangle meshes in game coordinates. Each part has a bind pivot
in source coordinates. Positions are quantized to one tenth of a millimeter.
"""
import bpy, struct, json, math
from pathlib import Path
from mathutils import Vector
from math import sin, cos, pi, tau

out=Path(__file__).resolve().parent.parent / 'assets' / 'hero.bin'
out.parent.mkdir(exist_ok=True)
c=next(c for c in bpy.data.collections if c.name.startswith('NAMI'))
bpy.context.scene.frame_set(1)
deps=bpy.context.evaluated_depsgraph_get()
base=bpy.data.objects['Nami | stance'].matrix_world.inverted()
parts={}

def color(m):
    return tuple(round(255*(12.92*x if x<=.0031308 else 1.055*x**(1/2.4)-.055)) for x in m.diffuse_color[:3])
def tri(name,ps,cs,ns=None):
    verts,faces=parts.setdefault(name,({},[]))
    if ns is None:
        n=(Vector(ps[1])-Vector(ps[0])).cross(Vector(ps[2])-Vector(ps[0])).normalized()
        ns=(n,n,n)
    for p,n in zip(ps,ns):
        key=struct.pack('<3h3b3B',*(round(v*10000) for v in p),*(round(v*127) for v in n),*cs)
        faces.append(verts.setdefault(key,len(verts)))

def game(p):return (p.x,p.z,-p.y)
def pos(p):
    x,y,z=game(p)
    return (x+.025,y,z)

for ob in c.objects:
    if ob.type=='EMPTY':continue
    o=ob.evaluated_get(deps)
    data=o.to_mesh()
    M=base@o.matrix_world
    name=ob.name.split('.')[0]
    parent=ob.parent.name
    rot=M.to_3x3()
    part='body'
    points=[pos(M@v.co) for v in data.vertices]
    side=1 if sum(p[0] for p in points)>0 else -1
    suffix='R' if side==1 else 'L'
    if name in ('Trousers','Knee fold') or parent.startswith('Hiking boot'):
        # Narrow the original resting stance to a neutral walking stance.
        old=.275 if side==1 else -.146
        kz=-.018 if side==1 else -.023
        kx=.212 if side==1 else -.109
        hx=.074 if side==1 else -.083
        oz=.085 if side==1 else -.051
        def leg(p):
            x,y,z=p
            if parent.startswith('Hiking boot'):
                a=.405 if side==1 else -.119
                u,v=x-old,z-oz
                return (.116*side+u*cos(a)+v*sin(a),y,-u*sin(a)+v*cos(a))
            if y<.51:
                t=max(0,(y-.34)/.17)
                return (x+(.116*side-old)*(1-t)+(.106*side-kx)*t, y, z-oz*(1-t))
            t=min(1,max(0,(y-.54)/.37))
            return (x+(.106*side-kx)*(1-t)+(.09*side-hx)*t, y, z)
        points=list(map(leg,points))
        part=('shin' if name in ('Trousers','Knee fold') else 'boot')+suffix
    elif name in ('Shirt sleeve','Gathered linen','Wrist guard','Gilded binding','Glove','Finger','Thumb'):
        part=('arm' if name=='Shirt sleeve' else 'forearm')+suffix
    elif parent=='Nami | gaze':part='head'
    elif name.startswith('Scarf |'):part='scarf' if 'windward' in name else 'tail'
    elif name in ('Sun cloak','Ribbon','Woven diamond','Sun rays','Sun medallion','Shoulder strap','Saddle stitch','Strap clasp'):
        part='cape'
    elif 'map case' in parent:part='bag'
    mats=[color(m) for m in data.materials]
    normals=[game(rot@v.normal) for v in data.vertices]
    data.calc_loop_triangles()
    for face in data.loop_triangles:
        indices=tuple(face.vertices)
        ps=[points[i] for i in indices]
        ns=[normals[i] for i in indices] if face.use_smooth else None
        node=part
        if name=='Trousers' and min(i for i in indices)>=64:node='thigh'+suffix
        tri(node,ps,mats[face.material_index],ns)
    o.to_mesh_clear()

def tint(h):return bytes.fromhex(h)
def ball(part,c,r,col):
    def p(i,j):
        a=tau*i/12;b=pi*j/8-pi/2
        return (c[0]+r[0]*sin(a)*cos(b),c[1]+r[1]*sin(b),c[2]+r[2]*cos(a)*cos(b))
    for j in range(8):
        for i in range(12):
            a,b,d,e=p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)
            for q in [(a,b,d),(a,d,e)]:
                tri(part,q,tint(col),[(Vector(v)-Vector(c)).normalized() for v in q])
def spar(part,a,b,w,col):
    p=Vector(a);q=Vector(b);t=(q-p).normalized();u=t.orthogonal().normalized()*w;v=t.cross(u)
    for i in range(8):
        f=tau*i/8;g=f+tau/8
        m=u*cos(f)+v*sin(f);n=u*cos(g)+v*sin(g)
        tri(part,[p+m,p+n,q+n],tint(col))
        tri(part,[q+n,q+m,p+m],tint(col))
for s,d in [(-1,'L'),(1,'R')]:
    ball('shin'+d,(s*.106,.53,-.02),(.076,.079,.073),'223857')
    ball('forearm'+d,(s*.263,1.098,.053 if s<0 else .008),(.073,.076,.073),'ffe3a3')

# The sunbird kite is new to the playable version. Use a single draw call
# per folding half, including the curved seams, cable stays and grip.
for s,d in [(-1,'L'),(1,'R')]:
    wing='wing'+d
    def fabric(u,v,lift=0):
        # swept-back planform and raised ribs
        bow=.12*sin(pi*u)
        toe=-.69+.93*u**1.45-.14*sin(pi*u)
        tip=1.04-.48*u**.8-.25*u**5-.093*abs(sin(5*pi*u))
        return (s*(2.06*u+.115*v*sin(pi*u)),2.405+.13*sin(pi*v)-.282*v**2-.23*u**2+bow+.038*abs(sin(5*pi*u))*sin(pi*v)+lift, toe+(tip-toe)*v)
    def panel(fun,u0,u1,v0,v1,nu,nv,col):
        for i in range(nu):
            for j in range(nv):
                def xy(x,y):return fun(u0+(u1-u0)*x/nu,v0+(v1-v0)*y/nv)
                a,b,c,d=xy(i,j),xy(i+1,j),xy(i+1,j+1),xy(i,j+1)
                for f in ((a,d,c),(a,c,b)):tri(wing,f if s>0 else f[::-1],tint(col))
    for i in range(5):
        a=i/5;b=(i+1)/5
        for l,r,col in [(0,.064,'182843'),(.064,.091,'ffc460'),(.091,.13,'034b61'),
                        (.13,.62,['148a97','28b8b6','148a97','28b8b6','fb794a'][i]),
                        (.62,.66,'ffde7a'),(.66,.81,'fff2be'),(.81,.91,'ef6c39'),(.91,.95,'ffd46e'),(.95,1,'18365a')]:
            panel(fabric,a,b,l,r,8,max(1,round((r-l)*20)),col)
        for offset,width,col in [(.009,.076,'ffe8a0'),(.016,.05,'185367'),(.022,.024,'ffc453')]:
            def diamond(u,v):
                return fabric(a+.1+u*width*(1-abs(v)),.38+v*width*2.87,offset)
            panel(diamond,-1,1,-1,1,4,8,col)
        for j in range(12):
            spar(wing,fabric(a,j/12,-.017),fabric(a,(j+1)/12,-.017),.014,'633039')
        for j in range(8):
            spar(wing,fabric(a+j/40,0),fabric(a+(j+1)/40,0),.022,'643234')
    grip=(s*.47,1.879,-.073)
    spar(wing,(0,1.879,-.073),(s*.579,1.879,-.073),.022,'643034')
    spar(wing,(s*.338,1.879,-.073),(s*.555,1.879,-.073),.027,'c97339')
    ball(wing,(s*.581,1.879,-.073),(.046,.046,.046),'ffbd4b')
    for t,v,w in ((.2,.1,.014),(.8,0,.009),(.4,.81,.008)):
        spar(wing,(s*.579,1.879,-.073),fabric(t,v,-.01),w,'633139')
    for t in (.2,.4,.6,.8):
        ball(wing,fabric(t,.01),(.035,.034,.036),'ffbb56')
    spar(wing,(0,1.879,-.073),fabric(0,.11),.025,'7d4635')
    ball(wing,fabric(0,.81),(.064,.041,.066),'ffbb49')

meta={};body=bytearray()
for k,(vertices,indices) in parts.items():
    meta[k]=[len(vertices),len(indices),len(body)]
    body.extend(b''.join(vertices))
    body.extend(struct.pack('<%dH'%len(indices),*indices))
header=json.dumps(meta,separators=(',',':')).encode()
header+=b' ' * (-len(header)%4)
out.write_bytes(struct.pack('<I',len(header))+header+body)
print('Exported',meta,'bytes',out.stat().st_size)
