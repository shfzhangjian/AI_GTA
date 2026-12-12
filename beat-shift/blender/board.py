"""BEATSHIFT · Sidewinder / Blender 5.2
Build from project root: blender -b --factory-startup --python blender/board.py
Blender +Y is the nose. The axles sit at wheel radius above the floor.
"""
from math import sin,cos,pi,sqrt,radians
from pathlib import Path
import bpy,bmesh
from mathutils import Vector as V, Euler

bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
root=Path(__file__).resolve().parent
bpy.context.preferences.filepaths.save_version=0
tau=2*pi
deck_z=.168
materials=[]
def paint(name,hexcode,rough=.5,metal=0,light=0):
    def lin(c):return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
    c=tuple(lin(int(hexcode[i:i+2],16)/255) for i in (0,2,4))+(1,)
    m=bpy.data.materials.new(name)
    m.diffuse_color=c
    if m.node_tree is None:m.use_nodes=True
    s=m.node_tree.nodes['Principled BSDF'].inputs
    s['Base Color'].default_value=c
    s['Metallic'].default_value=metal
    s['Roughness'].default_value=rough
    if light:
        s['Emission Color'].default_value=c
        s['Emission Strength'].default_value=light
    m.use_backface_culling=True
    materials.append(m)
    return len(materials)-1
grip=paint('Basalt grip','181f37',.83)
steel=paint('Brushed axle','9aa8b7',.31,.76)
rubber=paint('Carbon','081024',.59)
orange=paint('Vermilion','ff4a0c',.39,.07,.25)
cyan=paint('Cool EL','21eaff',.34,.07,2.2)
white=paint('Ivory','fff1c6',.39)
gold=paint('Mango','ff9a1e',.29,.12,.7)
navy=paint('Ultramarine','2e4190',.36,.12)
class Part:
    def __init__(self,name,pos=(0,0,0)):
        self.name,self.origin=name,V(pos)
        self.verts,self.faces,self.mats=[],[],[]
    def add(self,v,f,m):
        start=len(self.verts)
        self.verts.extend(V(p)-self.origin for p in v)
        self.faces.extend(tuple(start+i for i in face) for face in f)
        self.mats.extend(m if isinstance(m,list) else [m]*len(f))
    def make(self):
        mesh=bpy.data.meshes.new(self.name)
        colors=sorted(set(self.mats))
        for i in colors:mesh.materials.append(materials[i])
        mesh.from_pydata(self.verts,[],self.faces)
        mesh.polygons.foreach_set('material_index',[colors.index(i) for i in self.mats])
        mesh.polygons.foreach_set('use_smooth',[True]*len(self.faces))
        mesh.update()
        obj=bpy.data.objects.new(self.name,mesh)
        scene.collection.objects.link(obj)
        obj.location=self.origin
        return obj
    def box(self,m,pos,dims,bevel=.003):
        bm=bmesh.new()
        bmesh.ops.create_cube(bm,size=1.)
        for v in bm.verts:
            v.co=V(v.co[i]*dims[i] for i in range(3))
        bmesh.ops.bevel(bm,geom=list(bm.edges),offset=min(bevel,min(dims)*.47),segments=2,profile=.5,affect='EDGES')
        bm.verts.index_update()
        self.add([v.co+V(pos) for v in bm.verts],[[v.index for v in f.verts] for f in bm.faces],m)
        bm.free()
    def lathe(self,pos,profile,colors,n=20,vertical=False):
        # A profile of axial offset and radius, running negative to positive.
        def point(a,r,t):
            p=(a,r*cos(t),r*sin(t))
            return V(pos)+V((p[1],p[2],p[0]) if vertical else p)
        v=[point(a,r,t*tau/n) for a,r in profile for t in range(n)]
        f=[];m=[]
        for i,c in enumerate(colors):
            for j in range(n):
                x=i*n+j;y=i*n+(j+1)%n
                f.append((x,y,y+n,x+n));m.append(c)
        f.extend([tuple(reversed(range(n))),tuple(range(len(v)-n,len(v)))])
        self.add(v,f,m+[colors[0],colors[-1]])

deck=Part('Sidewinder')
def shape(y):
    # Half-round kicktail, concave rails, rising in a smooth nose rocker.
    t=max(0,(abs(y)-.508)/.205)
    return .184*(1-.13*t)*sqrt(max(.0002,1-t*t))
def rocker(y):return deck_z+.104*max(0,(abs(y)-.427)/.286)**1.63
def top(x,y):return rocker(y)+.012*(x/.184)**2
def underside(x,y):return top(x,y)-.043
steps=[.0,.105,.228,.336,.398,.427,.458,.49,.518,.537,.556,.578,.60,.62,.639,.655,.67,.683,.693,.701,.707,.711,.713]
ys=[-y for y in reversed(steps[1:])]+steps
rows=[];colors=[]
for y in ys:
    w=shape(y)
    cross=[]
    cols=[]
    def pt(f,z,m):
        cross.append((w*f,y,top(w*f,y)+z))
        cols.append(m)
    for f in [-.961,-.886,-.852,-.701,-.42,0,.42,.701,.852,.886,.961]:
        pt(f,0,grip if abs(f)<.85 or f==-.852 or f==.886 else cyan)
    for f,z,m in [(1,-.004,orange),(1,-.011,orange),(1,-.015,white),(1,-.023,cyan),(1,-.032,orange),(1,-.038,orange),(.961,-.043,orange)]:
        pt(f,z,m)
    for f in [.701,.52,.28,0,-.28,-.52,-.701,-.961]:pt(f,-.043,navy)
    for f,z,m in [(-1,-.038,orange),(-1,-.032,orange),(-1,-.023,cyan),(-1,-.015,white),(-1,-.011,orange),(-1,-.004,orange)]:
        pt(f,z,m)
    rows.append(cross);colors=cols
n=len(rows[0])
faces=[];mats=[]
for i in range(len(rows)-1):
    for j in range(n):
        a=i*n+j;b=i*n+(j+1)%n
        faces.append((a,b,b+n,a+n))
        mats.append(colors[j] if j!=10 else orange)
k=n*(len(rows)-1)
faces.extend([tuple(reversed(range(n))),tuple(range(k,k+n))])
deck.add([v for row in rows for v in row],faces,mats+[orange,orange])
# Thin applied graphics follow the rocker and concave top.
def stripe(m,x0,x1,y0,y1,slant=0,side=1):
    v=[];f=[]
    for j in range(10):
        x=x0+(x1-x0)*j/9
        for y in (y0+slant*x,y1+slant*x):
            v.append((x,y,top(x,y)+.001 if side==1 else underside(x,y)-.001))
        if j:
            a=2*j
            f.append((a-2,a,a+1,a-1) if side==1 else (a-1,a+1,a,a-2))
    deck.add(v,f,m)
for sign in (-1,1):
    for j,m in enumerate((white,orange,gold)):
        y=sign*(.50+j*.047)
        stripe(m,-.133,.133,y-.014,y+.014,.14*sign)
    for j,m in enumerate((orange,white,cyan)):
        y=sign*(.166+j*.058)
        stripe(m,-.166,.166,y-.023,y+.023,.12,-1)
for j,h in enumerate((.068,.104,.14,.10,.067)):
    x=(j-2)*.047
    stripe(cyan if j==2 else white,x-.014,x+.014,-h-.02,h-.02,-.3,-1)
    stripe(orange if j==2 else white,x-.012,x+.012,-h*.62,h*.62,-.30)
for i,y in enumerate((-.403,.403)):
    deck.box(steel,(0,y,.119),(.113,.147,.015))
    deck.box(rubber,(0,y,.129),(.125,.158,.01))
    deck.lathe((0,y,.095),[(-.027,.027),(-.013,.042),(.002,.036),(.019,.04)],[steel,orange,steel],16,True)
    deck.lathe((0,y,.064),[(-.204,.009),(-.134,.013),(-.094,.018),(-.024,.029),(.024,.029),(.094,.018),(.134,.013),(.204,.009)],[steel]*7,14)
    for sign in (-1,1):
        for dy in (-.045,.045):
            deck.lathe((sign*.054,y+dy,top(.054,y+dy)),[(-.002,.01),(.002,.009),(.003,.006)],[steel,rubber],8,True)
        wheel=Part('Wheel'+str(2*i+(sign+1)//2),(sign*.169,y,.064))
        wheel.lathe(wheel.origin,[(-.038,.012),(-.038,.033),(-.036,.049),(-.032,.06),(-.025,.064),(.025,.064),(.032,.06),(.036,.049),(.038,.033),(.038,.012)],[steel,cyan,orange,gold,gold,gold,orange,cyan,steel],24)
        wheel.make()
deck.make()
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        s=area.spaces.active
        s.overlay.show_overlays=False
        s.shading.color_type='MATERIAL'
        s.region_3d.view_distance=2.0
        s.region_3d.view_location=(0,0,.12)
        s.region_3d.view_rotation=Euler((radians(73),0,radians(61))).to_quaternion()
        s.clip_start=.01
scene.render.fps=60
(root.parent/'public').mkdir(exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Board.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(root.parent/'public'/'board.glb'),export_format='GLB',export_yup=True,export_animations=False,export_texcoords=False,export_shared_accessors=True)
