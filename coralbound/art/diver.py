"""Blender 5.x, detachable Coralbound dive equipment.
Neutral standing space, metres, Blender +Y forward / glTF -Z forward.
All object transforms are identity. Attach to the head and shins in rest pose.
Use -- preview to check the wearables on hero.glb after export.
"""
import bpy, math, sys, os
from math import pi, tau, cos, sin, copysign
from mathutils import Vector as V, Matrix
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
OUT=Path(__file__).resolve().parents[1]/'models'/'diver.glb'
def lin(n):
    a=n/255.
    return a/12.92 if a<.04045 else ((a+.055)/1.055)**2.4
def mat(s):
    if s not in palette:
        m=bpy.data.materials.new('Divekit_'+s)
        m.diffuse_color=tuple(lin(int(s[i:i+2],16)) for i in (0,2,4))+(1.,)
        m.roughness=.82
        shader=m.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Base Color'].default_value=m.diffuse_color
        shader.inputs['Roughness'].default_value=.82
        palette[s]=m
    return palette[s]
palette={}
navy='102437'
black='071927'
rubber='22506A'
teal='00A6B1'
aqua='1FE0DD'
sun='FFD331'
gold='F98D17'
burn='FC5422'
white='D9FFF4'
parts=[]
def begin(name,loc):
    global tag,org,verts,polys,colors,slots
    tag,org,verts,polys,colors,slots=name,V(loc),[],[],[],{}
def end():
    global verts
    mesh=bpy.data.meshes.new(tag)
    mesh.from_pydata([p-org for p in verts],[],polys)
    for s in slots: mesh.materials.append(mat(s))
    mesh.polygons.foreach_set('material_index',colors)
    mesh.validate()
    mesh.update()
    ob=bpy.data.objects.new(tag,mesh)
    scene.collection.objects.link(ob)
    ob.location=org
    parts.append(ob)
    print(tag, list(round(q,3) for q in ob.location),len(mesh.vertices),'verts')
def face(indices,c):
    polys.append(tuple(indices))
    colors.append(slots.setdefault(c,len(slots)))
def append(ring):
    i=len(verts); verts.extend(ring)
    return list(range(i,len(verts)))
def joinrows(rows,c,cap=True):
    iv=[append(r) for r in rows]
    n=len(iv[0])
    def color(k):
        return c[min(k,len(c)-1)] if isinstance(c,(list,tuple)) else c
    if cap: face(reversed(iv[0]),color(0))
    for k,(a,b) in enumerate(zip(iv,iv[1:])):
        for i in range(n):
            j=(i+1)%n
            face([a[i],a[j],b[j],b[i]],color(k))
    if cap: face(iv[-1],color(len(rows)-2))
def pwr(a,b):return copysign(abs(a)**b,a)
def xy(n,p):
    return [(pwr(cos((i+.5)*tau/n),p),pwr(sin((i+.5)*tau/n),p)) for i in range(n)]
def form(c,rows,n=10,p=.9):
    # z, x, y, x radius, y radius
    shape=xy(n,p)
    joinrows([[V((x+r*a,y+t*b,z)) for a,b in shape] for z,x,y,r,t in rows],c)
def block(c,center,dims,b=.003,rot=None):
    ctr=V(center)
    X,Y,Z=(a*.5 for a in dims)
    b=min(X*.75,Y*.75,Z*.75,b)
    sq=[(X-b,Y),(-X+b,Y),(-X,Y-b),(-X,-Y+b),(-X+b,-Y),(X-b,-Y),(X,-Y+b),(X,Y-b)]
    def pt(x,y,z,d):
        v=V((x*(1-d/X),y*(1-d/Y),z))
        return ctr+(rot@v if rot else v)
    caps=[(-Z,b*.75),(-Z+b,0),(Z-b,0),(Z,b*.75)] if b>0.002 else [(-Z,0),(Z,0)]
    joinrows([[pt(x,y,z,d) for x,y in sq] for z,d in caps],c)
def oval(c,center,radii,n=8,k=5):
    x,y,z=center; w,d,h=radii
    form(c,[(z+h*sin(t),x,y,w*cos(t),d*cos(t)) for t in [pi*((i+.3)/(k+.6)-.5) for i in range(k+1)]],n,1)
def tube(c,pts,rad,n=7,axis=None,ratio=1.,p=1.):
    P=[V(q) for q in pts]
    u=V(axis) if axis else None
    rings=[]
    for i,center in enumerate(P):
        tangent=(P[min(len(P)-1,i+1)]-P[max(0,i-1)]).normalized()
        if u is None: u=V((1,0,0)) if abs(tangent.x)<.9 else V((0,1,0))
        v=tangent.cross(u).normalized()
        u=v.cross(tangent).normalized()
        r=rad[i] if isinstance(rad,(tuple,list)) else rad
        rings.append([center+u*(x*r)+v*(y*r*ratio) for x,y in xy(n,p)])
    joinrows(rings,c)
def turn(axis,a):return Matrix.Rotation(a,3,axis)
begin('Mask',(0,0,0))
# Twin-lens diving mask and compression seal. The rims are tilted around the face.
form(black,[(1.558,0,.073,.128,.083),(1.577,0,.072,.133,.091),(1.610,0,.072,.132,.083)],12,.58)
block(navy,(0,.153,1.591),(.069,.036,.041),.008)
block(gold,(0,.172,1.6),(.062,.01,.014),.004)
form([black,navy,rubber],[(1.517,0,.146,.029,.034),(1.531,0,.149,.034,.041),(1.558,0,.15,.024,.029),(1.582,0,.147,.017,.018)],8,.63)
for sign in [-1,1]:
    rot=turn('Z',-sign*.21)
    center=V((sign*.066,.145,1.576))
    def lens(c,p,d,b=.004,r=0):
        block(c,center+rot@V(p),d,b,rot@turn('Y',r))
    lens(navy,(0,.0,0),(.137,.053,.106),.02)
    lens(sun,(0,.022,0),(.127,.029,.096),.018)
    lens(black,(0,.033,0),(.114,.016,.086),.014)
    lens('075B89',(0,.04,0),(.103,.009,.073),.013)
    lens('10ADC3',(0,.0435,.004),(.098,.006,.059),.011)
    lens('5AE5E1',(0,.0465,.019),(.091,.002,.024),.01)
    lens(white,(-.014,.048,.006),(.013,.002,.061),.001,.52)
    lens(white,(.003,.048,.005),(.005,.002,.06),.001,.52)
    # flexible retention strap around hair, metal clips
    tube(navy,[(sign*.119,.13,1.58),(sign*.146,.074,1.58),(sign*.155,-.02,1.58),
               (sign*.137,-.106,1.587),(sign*.072,-.156,1.59),(0,-.164,1.59)],
         .019,8,(0,0,1),.42,.3)
    block(gold,(sign*.151,.055,1.58),(.018,.054,.051),.005)
    block(navy,(sign*.16,.055,1.58),(.009,.033,.026),.002)
    block(sun,(sign*.165,.048,1.58),(.006,.009,.022),.002)
# breathing tube on the character's left
tube(navy,[(0,.126,1.505),(0,.169,1.505),(-.028,.184,1.488),(-.103,.172,1.478),
           (-.154,.126,1.487),(-.175,.069,1.543),(-.175,.034,1.596)],.016,9)
tube(black,[(0,.142,1.504),(0,.175,1.504),(0,.193,1.504)],[.019,.024,.018],9)
tube(gold,[(0,.191,1.504),(0,.196,1.504)],.014,9)
tube(navy,[(-.175,.059,1.559),(-.174,.039,1.596)],.0165,10)
tube([teal,aqua,teal],[(-.174,.042,1.588),(-.174,.034,1.605),
                 (-.18,-.036,1.714),(-.187,-.11,1.791)],.0177,10)
tube([black,burn,sun,burn,black],[(-.185,-.089,1.768),(-.186,-.096,1.776),
                   (-.188,-.124,1.805),(-.189,-.132,1.813),(-.19,-.145,1.826),
                   (-.19,-.15,1.831)],[.02,.021,.021,.021,.022,.022],10)
block(gold,(-.174,.05,1.58),(.046,.048,.033),.007)
end()

for sign,name in [(-1,'FlipperL'),(1,'FlipperR')]:
    begin(name,(0,0,0))
    x=sign*.112
    # Neoprene foot pocket directly over the original hiking boot.
    form([black,rubber,teal,navy],[
        (-.031,x,.046,.073,.136),(-.013,x,.045,.089,.161),(.038,x,.047,.088,.161),
        (.078,x,.042,.084,.162),(.105,x,.044,.078,.147)
    ],12,.53)
    form([black,teal,navy],[
        (.065,x,.113,.083,.101),(.091,x,.11,.084,.1),
        (.124,x,.093,.068,.08),(.142,x,.064,.054,.055)
    ],10,.62)
    tube(sun,[(x+.079,.084,.023),(x+.08,.086,.096),(x+.061,.086,.13),
         (x,.085,.143),(x-.061,.086,.13),(x-.08,.086,.096),(x-.079,.084,.023)],
         .017,8,(0,1,0),.46,.34)
    form([navy,sun,navy],[(.102,x,-.016,.079,.089),(.113,x,-.016,.084,.094),
                   (.144,x,-.017,.084,.093),(.152,x,-.017,.08,.086)],12,.64)
    for j in [-1,1]:
        tube(navy,[(x+j*.081,.086,.047),(x+j*.085,-.014,.131)],
             .017,6,(0,1,0),.58,.43)
        block(gold,(x+j*.088,.045,.079),(.014,.047,.041),.006)
        block(black,(x+j*.095,.045,.079),(.006,.026,.021),.002)
    # Cambered swimming blade, curved root below the sole, flared forked end.
    # Blender -Z maps to glTF -Y. A prone swimmer's fins then trail along +Z.
    sections=[
        (-.406,.143,.102,.055,.006),
        (-.375,.141,.108,.052,.009),
        (-.285,.135,.103,.044,.012),
        (-.158,.124,.091,.036,.015),
        (-.069,.118,.079,.033,.021),
        (-.019,.113,.077,.037,.063),
        (.015,.112,.08,.049,.125),
    ]
    def section(z,off,w,y,h,i):
        # centerline recessed along the scalloped tip
        return V((off*sign+i*w,y+.014*(i*i),z+max(0,-z-.343)*.53*(1-abs(i)) ))
    rows=[]
    for z,off,w,y,h in sections:
        ring=[]
        for side in [-1,1]:
            for i in [-1,-.68,-.25,0,.25,.68,1][::(-side)]:
                ring.append(section(z,off,w,y,h,i)+V((0,h*side,0)))
        rows.append(ring)
    joinrows(rows,[sun,teal,teal,teal,navy,black])
    for j in [-1,1]:
        pts=[section(*s,j*.955) for s in sections]
        tube([gold,sun,sun,sun,navy,navy],pts,[.009,.014,.015,.016,.018,.018,.015],7)
        for dy in [-1,1]:
            pts=[]
            for k,s in enumerate(sections[:6]):
                pts.append(section(*s,j*[.52,.53,.49,.42,.33,.29][k])+V((0,dy*s[4],0)))
            tube([sun,aqua,aqua,teal,teal],pts,[.003,.006,.007,.008,.009,.005],6,(1,0,0),.62)
    # Three short grip marks visible from above and below.
    for direction in [-1,1]:
        for k in range(3):
            z=-.086-.024*k
            block(sun,(sign*(.12+.001*k),.034+direction*(.02-.0015*k),z),
                  (.046-.009*k,.006,.011),.002,turn('X',direction*-.075))
    end()

OUT.parent.mkdir(exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(OUT),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False,export_yup=True)
print('diver written',OUT)
if 'preview' in sys.argv:
    bpy.ops.import_scene.gltf(filepath=str(OUT.with_name('hero.glb')))
    scene.render.engine='CYCLES';scene.cycles.samples=6
    scene.cycles.use_denoising=True
    scene.render.resolution_x=610
    scene.render.resolution_y=810
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='PNG'
    scene.view_settings.view_transform='Standard'
    scene.world=bpy.data.worlds.new('Sky')
    scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.28,.47,.68,1)
    scene.world.node_tree.nodes.get('Background').inputs[1].default_value=.85
    for x,y,z,power in [(-3,-3,5,375),(3,4,4,340)]:
        bpy.ops.object.light_add(type='AREA',location=(x,y,z))
        light=bpy.context.object
        light.data.energy=power
        light.data.shape='DISK';light.data.size=3.
        light.rotation_euler=(V((0,0,.9))-light.location).to_track_quat('-Z','Y').to_euler()
    bpy.ops.object.camera_add()
    cam=bpy.context.object;scene.camera=cam
    cam.data.type='ORTHO'
    for j,(pos,target,scale) in enumerate([
           ((-1.35,4,2.65),(0,0,1.56),.73),
           ((4,-7,2.1),(0,0,-.08),1.01),
           ((1,6,1.3),(0,0,.7),2.5)
        ]):
        cam.data.ortho_scale=scale
        cam.location=pos
        cam.rotation_euler=(V(target)-cam.location).to_track_quat('-Z','Y').to_euler()
        scene.render.filepath='/tmp/coraldiver%d.png'%j
        bpy.ops.render.render(write_still=True)
