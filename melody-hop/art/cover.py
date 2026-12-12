"""Build an editable Blender title shot in the same world as the game.

Run animals.py and props.py first. Then run
  blender --background --factory-startup --python cover.py
Use DRAFT_COVER=1 for a reduced preview render in /tmp.
"""
import os
from pathlib import Path
import random
from math import sin, cos, radians, pi
import bpy
from mathutils import Vector as V, Matrix as M, Euler
from mathutils.geometry import interpolate_bezier

ART = Path(__file__).resolve().parent
draft = os.getenv("DRAFT_COVER")
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene
scene.render.engine="CYCLES"
scene.cycles.samples=6 if draft else 32
scene.cycles.max_bounces=5
scene.cycles.diffuse_bounces=2
scene.cycles.glossy_bounces=2
scene.cycles.use_denoising=True
scene.cycles.sample_clamp_indirect=3
scene.view_settings.view_transform="Khronos PBR Neutral"
scene.render.resolution_x=1600
scene.render.resolution_y=900
scene.render.resolution_percentage=55 if draft else 100
scene.render.image_settings.file_format="JPEG"
scene.render.image_settings.quality=95
scene.render.threads_mode="FIXED"
scene.render.threads=8

def collection(name):
    col=bpy.data.collections.new(name)
    scene.collection.children.link(col)
    return col
def rot(*v):
    return Euler(tuple(map(radians,v)))
def add(col,name,data=None,p=(0,0,0)):
    o=bpy.data.objects.new(name,data)
    col.objects.link(o)
    o.location=p
    if not data: o.empty_display_size=.06
    return o

with bpy.data.libraries.load(str(ART/"animals.blend"),link=False) as (src,dst):
    dst.collections=['Bunny']
hero=dst.collections[0]
scene.collection.children.link(hero)
hero.name="01   ·   Bunny"
def pose(part,angles):
    ob=bpy.data.objects[part+"_Bunny" if part else "Bunny"]
    ob.rotation_euler=rot(*angles)
    return ob
bunny=pose("",(7,-10,14))
bunny.location=(-.417,0,.245)
pose("ArmL",(28,-29,6))
pose("ArmR",(-63,38,16))
pose("LegL",(-68,-17,0))
pose("LegR",(50,23,-10))
pose("EarL",(-14,8,0))
pose("EarR",(-19,8,0))
pose("Head",(-18,3,-15))
pose("Tail",(21,0,5))
keys=collection("02   ·   Piano road")
trim=collection("03   ·   Candy rails")
props=collection("04   ·   Melodies")
clouds=collection("05   ·   Cloud banks")
sky=collection("06   ·   Rainbow sky")
stars=collection("07   ·   Sparkles")
lights=collection("08   ·   Studio lights")

def face(o,destination):
    o.rotation_euler=(V(destination)-o.location).to_track_quat('-Z','Y').to_euler()
camera=add(lights,"Cover",bpy.data.cameras.new("Cover"),(0,-5.1,2.33))
face(camera,(0,0,1.358))
camera.rotation_euler=(camera.rotation_euler.to_matrix() @ M.Rotation(radians(3),3,"Z")).to_euler()
scene.camera=camera
camera.data.lens=31.
camera.data.sensor_width=36.
camera.data.dof.use_dof=True
camera.data.dof.focus_distance=5.01
camera.data.dof.aperture_fstop=1.14
bpy.context.view_layer.update()
def screen(u,v,dist):
    width=dist*36/31.
    return camera.matrix_world@V((width*(u-.5),width*.5625*(.5-v),-dist))
def srgb(h):
    def convert(v):
        v=v/255
        return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
    return tuple(convert(v) for v in bytes.fromhex(h))+(1.,)

def paint(name,h,roughness=.4,glow=0.):
    o=bpy.data.materials.new(name)
    o.use_nodes=True
    p=o.node_tree.nodes['Principled BSDF']
    p.inputs["Base Color"].default_value=o.diffuse_color=srgb(h)
    p.inputs["Roughness"].default_value=o.roughness=roughness
    p.inputs["Emission Color"].default_value=o.diffuse_color
    p.inputs["Emission Strength"].default_value=glow
    return o

# Soft, luminous backplate set to camera coordinates.
world=scene.world=bpy.data.worlds.new('Blue hour')
world.use_nodes=True
world.node_tree.nodes['Background'].inputs[0].default_value=(.48,.6,1,1)
world.node_tree.nodes['Background'].inputs[1].default_value=.67
def planar(col,name,verts,faces,mat):
    data=bpy.data.meshes.new(name)
    data.from_pydata(verts,[],faces)
    data.materials.append(mat)
    ob=add(col,name,data)
    return ob
gradient=paint('Sky gradient','49d1ff')
tree=gradient.node_tree
nodes=tree.nodes
nodes.clear()
uv=nodes.new('ShaderNodeTexCoord')
split=nodes.new('ShaderNodeSeparateXYZ')
ramp=nodes.new('ShaderNodeValToRGB')
ramp.color_ramp.elements.remove(ramp.color_ramp.elements[1])
for i,(at,h) in enumerate([(0.,'b995ff'),(.24,'ffbdeb'),(.40,'fff2c5'),(.63,'8debff'),(.98,'32b9ff')]):
    e=ramp.color_ramp.elements.new(at) if i else ramp.color_ramp.elements[0]
    e.color=srgb(h)
emit=nodes.new('ShaderNodeEmission')
output=nodes.new('ShaderNodeOutputMaterial')
for a,b,left,right in [(uv,split,'Generated',0),(split,ramp,'Z',0),(ramp,emit,0,0),(emit,output,0,0)]:
    tree.links.new(a.outputs[left],b.inputs[right])
for i,n in enumerate([uv,split,ramp,emit,output]): n.location=(i*270,0)
plate=planar(sky,'Sky',[screen(x,y,80) for x,y in [(-.05,1.06),(1.05,1.06),(1.05,-.06),(-.05,-.06)]],[(0,1,2,3)],gradient)
plate.visible_diffuse=plate.visible_shadow=plate.visible_glossy=False
for name,p,power,size,h in [('Sunshine',(-3.05,-3.57,7),537,2.19,'fff4db'),('Fill',(3,-3,5),122,4.1,'d6f6ff'),('Pink rim',(2,4,6),710,3,'ffe0e6')]:
    area=bpy.data.lights.new(name,'AREA')
    area.energy,area.size,area.color=power,size,srgb(h)[:3]
    area.shape='DISK'
    lamp=add(lights,name,area,p)
    face(lamp,(0,0,1))

# A continuous curved arc, parameterized by accumulated distance, so every key
# has the same width down the center of the road.
path=[]
for a,b,c,d in [
    ((-3.48,-3.2,-.09),(-1.13,.49,.09),(2.51,1.25,-.08),(4.24,5.55,.27)),
    ((4.24,5.55,.27),(5.97,9.62,.62),(2.4,11.3,.43),(-2.6,12.3,.33)),
    ((-2.6,12.3,.33),(-7.6,13.3,.23),(-9.4,18.2,.85),(-3.3,22.45,1.35)),
    ((-3.3,22.45,1.35),(2.8,26.7,1.85),(11.4,21.5,1.4),(13.4,30.2,1.8))]:
    path.extend(interpolate_bezier(V(a),V(b),V(c),V(d),161)[:-1])
arcs=[0]
for a,b in zip(path,path[1:]): arcs.append(arcs[-1]+(b-a).length)
from bisect import bisect_right
def road(s,x,z):
    i=max(0,min(bisect_right(arcs,s)-1,len(path)-2))
    h=path[i+1]-path[i]
    d=(s-arcs[i])/(arcs[i+1]-arcs[i])
    p=path[i]+h*d
    right=V((h.y,-h.x,0)).normalized()
    return p+right*x+V((0,0,z))

def ribbon(col,name,mat,s0,s1,x0,x1,z0,z1,bevel=.035,steps=1):
    v=[]
    f=[(0,1,2,3)]
    for j in range(steps+1):
        s=s0+(s1-s0)*j/steps
        for k,(x,z) in enumerate([(x0,z0),(x1,z0),(x1,z1),(x0,z1)]):
            v.append(road(s,x,z))
            if j:
                a=(j-1)*4+k
                b=a+1 if k<3 else a-3
                f.append((a,a+4,b+4,b))
    f.append(tuple(range(4*steps+3,4*steps-1,-1)))
    o=planar(col,name,v,f,mat)
    mod=o.modifiers.new("Soft edges","BEVEL")
    mod.segments=3
    mod.width=bevel
    mod.harden_normals=True
    mod=o.modifiers.new("Polished","WEIGHTED_NORMAL")
    mod.keep_sharp=True
    return o
white=paint("Ivory","e6eeff",.22)
black=paint("Indigo","332764",.26)
berry=paint("Pink lacquer","ff5294",.31)
gold=paint("Caramel lacquer","ffc73e",.23)
aqua=paint("Mint lacquer","29e0de",.24)
purple=paint("Violet lacquer","824cff",.28)
length=min(arcs[-1],24.8)
pitch=.671
width=1.77
for j in range(int(length/pitch)):
    s=j*pitch
    ribbon(keys,"Ivory",white,s+.012,s+pitch-.012,-width,width,-.239,0,.044)
    if j%7 in (0,1,3,4,5):
        ribbon(keys,"Indigo",black,s-.165,s+.165,-width-.03,-.519,-.046,.119,.031)
ribbon(trim,"Underside",purple,0,length,-width-.043,width+.043,-.584,-.237,.045,300)
for side in (-1,1):
    for nm,mat,offset,w,z0,z1 in [('Sugar',berry,.078,.116,-.304,-.026),('Gold',gold,.125,.086,-.39,-.29),('Mint',aqua,.024,.115,-.516,-.392)]:
        mid=side*(width+offset)
        ribbon(trim,nm,mat,0,length,mid-w,mid+w,z0,z1,.037,300)

# Use the game collectibles exactly as exported, all duplicates share mesh data.
bpy.ops.import_scene.gltf(filepath=str(ART.parent/"public"/"props.glb"))
templates={name:bpy.data.objects[name] for name in ['Balloon','Candy','Note','Star','Cake','Boss']}
def prop(kind,where,scale,r):
    root=add(props,kind+"_pickup",p=where)
    root.scale=(scale,)*3
    root.rotation_euler=rot(*r)
    for src in templates[kind].children:
        ob=src.copy()
        props.objects.link(ob)
        ob.parent=root
    return root
def place(kind,u,v,depth,size,r):
    return prop(kind,screen(u,v,depth),size*depth/5,r)
place("Balloon",.113,.194,14.1,.244,(1,-9,-12))
place("Balloon",.921,.159,16.4,.170,(1,12,12))
place("Candy",.071,.643,6.5,.358,(-10,16,14))
place("Candy",.936,.538,5.09,.324,(-5,-18,-21))
place("Star",.674,.501,4.21,.360,(-14,17,-17))
place("Star",.215,.658,4.43,.234,(-9,-18,20))
place("Star",.795,.213,7.2,.163,(1,18,-15))
place("Note",.599,.136,7.3,.193,(-6,21,-14))
place("Note",.198,.34,5.8,.154,(12,-20,10))
place("Note",.857,.767,4.1,.238,(-31,7,-24))
for s in (10.08,12.53,15.65):
    prop("Star",road(s,-.009,.423),.253,(-4,12,-15))
for ob in templates.values():
    for o in list(ob.children)+[ob]:
        bpy.data.objects.remove(o,do_unlink=True)

# Broad luminous arcs rise from behind the clouds.
def pipe(col,name,coords,radius,mat):
    data=bpy.data.curves.new(name,'CURVE')
    data.dimensions='3D'
    data.bevel_depth=radius
    data.bevel_resolution=4
    spline=data.splines.new('POLY')
    spline.points.add(len(coords)-1)
    for p,v in zip(spline.points,coords):
        p.co=(*v,1)
    ob=add(col,name,data)
    data.materials.append(mat)
    return ob
for j,h in enumerate(['ff4e89','ff9843','ffe95f','37e89e','4dcffb','ac77fc']):
    mat=paint('Rainbow '+str(j),h,.35,.33)
    rr=9.35-j*.409
    pts=[(.22+rr*cos(i*pi/112),19,-4.24+.72*rr*sin(i*pi/112)) for i in range(113)]
    pipe(sky,'Rainbow',pts,.247,mat)
# Layered pearl and lavender cloud banks.
random.seed(29)
bpy.ops.mesh.primitive_uv_sphere_add(segments=26,ring_count=16,radius=1)
orb=bpy.context.object.data
orb.polygons.foreach_set('use_smooth',[True]*len(orb.polygons))
bpy.data.objects.remove(bpy.context.object,do_unlink=True)
balls={}
def sphere(col,name,mat,p,s):
    if mat not in balls:
        data=orb.copy()
        data.name=name
        data.materials.append(mat)
        balls[mat]=data
    o=add(col,name,balls[mat],p)
    o.scale=s
    return o
cloud=paint("Milk","e8f7ff",.95,.17)
lav=paint("Lilac","d59cff",.92,.27)
rose=paint("Rosebud","ffb2dd",.95,.31)
def bank(x,y,z,r,mat):
    for xn,yn,zn,a,b,c in [(-.82,.1,.01,.51,.51,.38),(.79,-.05,.075,.61,.56,.4),(.12,.3,.22,.8,.64,.68),(-.36,-.18,.17,.65,.46,.51),(-.15,-.51,.05,.59,.47,.32)]:
        p=(x+r*xn,y+r*yn,z+r*zn)
        dim=(r*a,r*b,r*c*random.uniform(.83,1.21))
        sphere(clouds,'Puff',mat,p,dim)
for j in range(19):
    bank(-15+j*1.65,random.uniform(17,24),-1.74+random.uniform(-.2,.4),random.uniform(1.72,3.54),cloud)
for j in range(14):
    bank(-16+j*2.35,random.uniform(14,20),-3.19,random.uniform(2.5,4),lav)
for j in range(12):
    bank(-7+j*1.5,random.uniform(5,9),random.uniform(-2.8,-1.99),random.uniform(1.2,2.4),cloud)
for x,y,z,r,m in [(-4.,1.7,-.73,1.61,rose),(-4.6,2.3,.22,1.21,cloud),(-5.3,6,-.29,1.98,cloud),(7,6,.29,1.38,cloud),(6,2,.02,1.53,rose),(4,1,-1.82,1.71,cloud),(3.3,-.32,-1.11,1.25,lav),(-4.,-.51,-.55,1.25,lav),(-5.94,10.5,-.49,2.41,cloud),(-4.69,13,-.31,2.72,cloud),(-9.1,12,-.23,2.62,cloud),(-8.5,10,-.01,2.10,cloud),(10,10,-.69,1.52,cloud)]:
    bank(x,y,z,r,m)

# Bright glints and drifting confectionery confetti.
shine=paint("Dazzle","fffde0",.48,2.1)
for u,v,a in [(.24,.215,.07),(.264,.567,.065),(.579,.36,.067),(.584,.62,.053),(.749,.528,.054),(.738,.391,.048),(.851,.112,.082),(.183,.591,.05),(.873,.543,.052),(.233,.775,.051),(.691,.125,.055),(.176,.098,.046)]:
    dist=4.85
    mid=screen(u,v,dist)
    r=a*dist/5
    o=sphere(stars,'Sparkle',shine,mid,(.18*r,.13*r,r))
    sphere(stars,'Sparkle',shine,mid,(r*.74,.13*r,r*.18))
for j in range(71):
    u=random.random()
    v=random.uniform(.025,.889)
    if .258<u<.585 and v<.86: continue
    h=random.uniform(.008,.028)
    m=random.choice((shine,shine,white,gold,aqua,berry,purple))
    d=random.uniform(3.4,9.5)
    ob=sphere(stars,'Sugar',m,screen(u,v,d),(h,h,h if m==shine else h*2.4))
    ob.rotation_euler=rot(0,random.uniform(-65,65),0)
    if (u<.23 and v>.693) or (.233<u<.27 and .28<v<.54) or (.12<u<.171 and v<.21) or (.865<u and v<.259):
        bpy.data.objects.remove(ob,do_unlink=True)

for screen_area in bpy.data.screens:
    for area in screen_area.areas:
        if area.type=='VIEW_3D':
            sp=area.spaces.active
            sp.region_3d.view_perspective='CAMERA'
            sp.region_3d.view_camera_zoom=13
            sp.shading.type='SOLID'
            sp.shading.color_type='MATERIAL'
            sp.shading.show_cavity=True
            sp.shading.cavity_type='BOTH'
            sp.overlay.show_overlays=False
bpy.ops.object.select_all(action='DESELECT')
bpy.context.view_layer.objects.active=bunny
bpy.context.view_layer.update()
if not draft:
    scene.render.threads_mode='AUTO'
    bpy.ops.wm.save_as_mainfile(filepath=str(ART/'StarCandy.blend'),compress=True)
scene.render.filepath='/tmp/draft-cover.jpg' if draft else str(ART/'Cover.jpg')
bpy.ops.render.render(write_still=True)
