"""Build six editable, nine-row versions of the playable roads.

blender -b --factory-startup --python tracks.py
Gallery layout is for editing. Each named track has a parent empty at the
center of its running surface. Select the entire collection and duplicate
with Alt+D, then offset by 8.64 along Y to extend the road. Meshes share geometry and colors across repeated rows.
Set TRACK_PROOF to a PNG path to render a look-development preview.
"""
import bpy, bmesh, os
from pathlib import Path
from math import sin, cos, pi
from mathutils import Vector as V

ART = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=14
scene.cycles.use_denoising=True
scene.cycles.max_bounces=4
scene.view_settings.view_transform='Khronos PBR Neutral'
scene.render.resolution_x=1440
scene.render.resolution_y=990
scene.render.resolution_percentage=100
scene.world=bpy.data.worlds.new('Morning')
scene.world.use_nodes=True
bg=scene.world.node_tree.nodes['Background']
bg.inputs[0].default_value=(.79,.86,1.,1.)
bg.inputs[1].default_value=.72

def collection(name):
    col=bpy.data.collections.new(name)
    scene.collection.children.link(col)
    return col

def spawn(parent,name,data,p):
    ob=bpy.data.objects.new(name,data)
    col.objects.link(ob)
    if parent: ob.parent=parent
    ob.location=p
    if data is None:
        ob.empty_display_size=.11
        ob.empty_display_type='PLAIN_AXES'
    return ob

def srgb(h):
    def cv(v):
        v=v/255.
        return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
    return tuple(cv(k) for k in bytes.fromhex(h))+(1.,)

paints={}
def material(h):
    if h not in paints:
        mat=bpy.data.materials.new('#'+h.upper())
        mat.use_nodes=True
        mat.diffuse_color=srgb(h)
        p=mat.node_tree.nodes['Principled BSDF']
        p.inputs['Base Color'].default_value=mat.diffuse_color
        p.inputs['Roughness'].default_value=mat.roughness=.23 if h in gel else .38
        if h in gel:
            p.inputs['Coat Weight'].default_value=.52
            p.inputs['Coat Roughness'].default_value=.16
            p.inputs['Subsurface Weight'].default_value=.08
        paints[h]=mat
    return paints[h]

data_cache={}
def geometry(n,h,size,radius=0,tilt=0):
    key=(n,h,size,radius,tilt)
    if key in data_cache: return data_cache[key]
    bm=bmesh.new()
    if radius:
        bmesh.ops.create_cube(bm,size=1)
    else:
        bmesh.ops.create_uvsphere(bm,u_segments=16,v_segments=10,radius=1.)
    bmesh.ops.scale(bm,vec=size,verts=list(bm.verts))
    if tilt:
        for v in bm.verts: v.co.z+=v.co.y*tilt
    if radius:
        bmesh.ops.bevel(bm,geom=list(bm.edges),offset=radius,segments=4,affect='EDGES',profile=.5)
    for f in bm.faces: f.smooth=True
    me=bpy.data.meshes.new(n+' · '+h)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(material(h))
    me.update()
    data_cache[key]=me
    return me

def box(n,h,p,size,r=.04,tilt=0):
    ob=spawn(row,n,geometry(n,h,size,r,tilt),p)
    mod=ob.modifiers.new('Satin finish','WEIGHTED_NORMAL')
    mod.weight=75
    return ob

def bead(n,h,p,scale):
    return spawn(row,n,geometry(n,h,scale),p)

def legend(letter,x):
    key=('Legend',letter)
    if key not in data_cache:
        curve=bpy.data.curves.new('Letter '+letter,'FONT')
        curve.body=letter
        curve.size=.668
        curve.align_x='CENTER'
        curve.align_y='CENTER'
        curve.extrude=.004
        curve.bevel_depth=.009
        curve.bevel_resolution=2
        curve.resolution_u=6
        curve.materials.append(material('77669f'))
        data_cache[key]=curve
    return spawn(row,'Letter '+letter,data_cache[key],(x,0,.046))

W=5.52
half=W/2
U=.96
N=9
rainbow=['ff669f','ff9c65','ffe451','75e894','47d6ff','908dff','dd90ff']
caps=['d2f9ff','ffdcef','e4dcff']
bases=['79e4f6','ffafd8','b39cff']
gel=['43ecd2','71bcff','ee93ff']
themes=[('云端钢琴','Piano','8792ff'),('彩虹天路','Rainbow','fa73aa'),
        ('汽水键盘','Keyboard','656cee'),('风琴花园','Accordion','d83d68'),
        ('果冻海湾','Jelly','14c9bc'),('草莓蛋糕','Strawberry','f67695')]
for kind,(title,label,color) in enumerate(themes):
    col=collection(f'{kind+1:02} · {title} · {label}')
    pos=((kind%3-1)*7.04, (1 if kind<3 else -1)*5.07,0)
    root=spawn(None,label,None,pos)
    root['width']=W
    root['row_length']=U
    root['repeat_length']=N*U
    root['lanes']=3
    # For instancing this collection from the asset browser, center its pivot.
    col.instance_offset=pos
    col.asset_mark()
    col.asset_data.description=f'{title} | {label} · 5.52 × 8.64 · +Y'
    for i in range(N):
        row=spawn(root,f'{label} · {i+1:02}',None,(0,(i-(N-1)/2)*U,0))
        if kind==5:
            box('Strawberry glaze',color,(0,0,-.504),(W+.24,U,.18),.05)
        else:
            box('Frame',color,(0,0,-.404),(W+.24,U,.38),.055)
        if kind==5:
            box('Buttercream','fff9e1',(0,0,-.412),(W+.275,U+.032,.076),.021)
        else:
            box('Edge band','ffd04a',(0,0,-.382),(W+.275,U+.032,.067),.021)
        offbeat=i%7 not in (2,6)
        if kind==0:
            box('Ivory','dad9f2',(0,0,-.125),(W,U-.024,.25),.045)
            if offbeat and i<N-1:
                for s in (-1,1):
                    box('Accidental','333057',(s*(half-.439),U*.5,.076),(.88,U*.49,.21),.065)
        elif kind==1:
            for j,h in enumerate(rainbow):
                box('Band '+str(j+1),h,((j-3)*W/7,0,-.125),(W/7,U-.009,.25),.031)
        elif kind==2:
            for k in (-1,0,1):
                x=k*W/3
                m=(i+k+3)%3
                box('Switch',bases[m],(x,0,-.16),((W-.04)/3,U-.041,.33),.09)
                box('Keycap',caps[m],(x,0,.012),(W/3-.17,U-.24,.045),.018)
                legend('ZXCASDQWE'[(i%3)*3+k+1],x)
        elif kind==3:
            for s,h in [(-1,'ff9675'),(1,'e74f6d')]:
                box('Bellows',h,(0,s*U*.25,-.19),(W-.92,U*.5,.35),.038,s*.225)
            box('Treble','fff6ec',(-half+.27,0,-.1),(.64,U-.04,.42),.08)
            if offbeat and i<N-1:
                box('Accidental','4a2844',(-half+.133,U*.5,.13),(.435,.212,.135),.031)
            box('Bass','b62051',(half-.27,0,-.1),(.64,U-.04,.42),.08)
            for k in (-1,1):
                for j in (-1,1):
                    bead('Button','ffbe61' if k<0 else 'fff4ce',
                         (half-.27+k*.125,j*.217-k*.07,.109),(.086,.086,.089))
        elif kind==4:
            for k in (-1,0,1):
                x=k*W/3
                box('Jelly',gel[(i+k+3)%3],(x,0,-.29),((W-.012)/3,U-.024,.61),.178)
                bead('Glint','ffffff',(x-.50,.27,.008),(.143,.061,.03))
        else:
            box('Sponge','f8aa63',(0,0,-.292),(W+.243,U,.37),.055)
            box('Filling','fff5e5',(0,0,-.277),(W+.279,U+.036,.067),.023)
            box('Icing','ffe2ee' if i%3==0 else 'fff4db',(0,0,-.074),(W+.04,U,.28),.115)
            for s in (-1,1):
                x=s*(half-.29)
                bead('Berry','ff6187',(x,0,.074),(.19,.185,.196))
                for m in range(5):
                    a=2*pi*m/5
                    leaf=bead('Mint leaf','70e29d',(x+.067*cos(a),.067*sin(a),.238),(.088,.047,.032))
                    leaf.rotation_euler=(0,.36,a)
                for m in range(6):
                    a=2*pi*m/6
                    seed=bead('Seed','fff3b9',(x+.175*cos(a),.17*sin(a),.146),(.011,.012,.023))
                    seed.rotation_euler=(0,-.4,a)
        if kind!=5:
            for s in (-1,1):
                box('Border','ffffcd' if i%4==0 else 'f2e9ff',(s*(half+.055),0,-.092),(.135,U,.19),.06)
        if kind not in (2,4):
            for s in (-1,1):
                bead('Lane dot','9a87e3' if kind==0 else 'ffffff',
                     (s*.86,0,.081 if kind==5 else (-.019 if kind==3 else .014)),(.062,.145,.035))

col=collection('07 · Gallery lighting')
def aim(ob,p=(0,0,-.14)):
    ob.rotation_euler=(V(p)-ob.location).to_track_quat('-Z','Y').to_euler()
camera=spawn(None,"Six worlds",bpy.data.cameras.new('Six worlds'),(3.3,-29,23))
camera.data.type='ORTHO'
camera.data.ortho_scale=24.25
aim(camera)
scene.camera=camera
for name,p,energy,size,h in [('Sun',(-10,-9,17),3650,10,'fff2df'),
                            ('Fill',(10,-6,13),1710,10,'e2ffff'),
                            ('Rim',(5,11,12),2350,9,'ffd7f1')]:
    data=bpy.data.lights.new(name,'AREA')
    data.energy=energy
    data.color=srgb(h)[:3]
    data.shape='DISK'
    data.size=size
    ob=spawn(None,name,data,p)
    aim(ob)
# Render-only cyclorama, hidden in the modeling viewport.
floor=spawn(None,'Studio floor',geometry('Paper','e3eaff',(80,80,.06),.018),(0,0,-.74))
floor.hide_set(True)
bpy.context.view_layer.update()
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            sp=area.spaces.active
            sp.region_3d.view_perspective='CAMERA'
            sp.region_3d.view_camera_zoom=13
            sp.shading.type='SOLID'
            sp.shading.color_type='MATERIAL'
            sp.shading.show_cavity=True
            sp.shading.cavity_type='BOTH'
            sp.overlay.show_overlays=False

bpy.ops.wm.save_as_mainfile(filepath=str(ART/'tracks.blend'),compress=True)
if path:=os.getenv('TRACK_PROOF'):
    scene.render.filepath=path
    bpy.ops.render.render(write_still=True)
