"""Blender source for Frostline's instanced alpine props.
Run: blender --factory-startup --background --python build_alpine.py
Include -- --preview to render a contact sheet with the saved scene camera.
"""
import bpy
from mathutils import Vector, Euler
import math
from math import cos, sin, pi, tau, radians
import random
import sys
from pathlib import Path

OUT = Path(__file__).resolve().parent
GLB = OUT.parent.parent / 'assets' / 'alpine.glb'
GLB.parent.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
bpy.context.preferences.filepaths.save_version = 0
rng = random.Random(0)
pick, choice = rng.uniform, rng.choice
X,Y,Z = Vector((1,0,0)), Vector((0,1,0)), Vector((0,0,1))

def rgb(value, multiplier=1):
    if isinstance(value,str):
        def linear(i):
            v=int(value[i:i+2],16)/255
            return v / 12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
        return Vector([linear(i) for i in (0,2,4)])*multiplier
    return value*multiplier

shader = bpy.data.materials.new("Alpine • snow, spruce & timber")
shader.use_nodes = True
shader.use_backface_culling = True
bsdf = shader.node_tree.nodes.get("Principled BSDF")
colors = shader.node_tree.nodes.new('ShaderNodeVertexColor')
colors.layer_name = "Albedo"
colors.location = (-355,270)
shader.node_tree.links.new(colors.outputs['Color'], bsdf.inputs['Base Color'])
bsdf.inputs["Roughness"].default_value = .87
bsdf.inputs["Metallic"].default_value = 0.
assets = []

class Mesh:
    """Model, tint and orient each facet, authoring all parts directly in one mesh."""
    def __init__(self,name):
        self.name=name
        self.verts=[]
        self.faces=[]
        self.colors=[]

    def poly(self,points,col,center=None,normal=None,ao=None):
        a,b,c=points[:3]
        n=(b-a).cross(c-a)
        if n.length < .0000005:
            return
        expected=normal if normal is not None else (sum(points,Vector())/len(points))-center
        ao=ao or [1]*len(points)
        if n.dot(expected)<0:
            points=points[::-1]
            ao=ao[::-1]
            n=-n
        n.normalize()
        tint=rgb(col)
        for j,p in enumerate(points):
            self.verts.append(p)
            self.colors.append(tuple(min(1,max(0,v)) for v in tint*ao[j])+(1.,))
        self.faces.append(tuple(range(len(self.verts)-len(points),len(self.verts))))

    def box(self,at,dim,col,ang=(0.,0.,0.),ao=1.0):
        bx,by,bz=[v*.5 for v in dim]
        m=Euler(ang).to_matrix()
        center=Vector(at)
        v=[center + m @ Vector((sx*bx,sy*by,sz*bz)) for sz in (-1,1) for sy in (-1,1) for sx in (-1,1)]
        for face,shade in (((0,1,3,2),.52), ((4,5,7,6),1),((0,4,6,2),.89),((1,5,7,3),.89),((0,4,5,1),1.),((2,6,7,3),1.)):
            self.poly([v[i] for i in face], rgb(col,shade),center,ao=[ao if i<4 else 1 for i in face])

    def rod(self,base,top,r0,r1,col,ns=6):
        base=Vector(base)
        top=Vector(top)
        axis=(top-base).normalized()
        right=axis.orthogonal().normalized()
        forward=axis.cross(right).normalized()
        offsets=[right*cos(i*tau/ns)+forward*sin(i*tau/ns) for i in range(ns)]
        a=[base+r0*d for d in offsets]
        b=[top+r1*d for d in offsets]
        if r0>0: self.poly(a,rgb(col,.7),normal=-axis)
        if r1>0: self.poly(b,col,normal=axis)
        for i,d in enumerate(offsets):
            j=(i+1)%ns
            points=([a[i],a[j]] if r0 else [base])+([b[j],b[i]] if r1 else [top])
            self.poly(points, rgb(col,pick(.9,1.08)), normal=d)

    def finish(self):
        data=bpy.data.meshes.new(self.name)
        data.from_pydata(self.verts,[],self.faces)
        color=data.color_attributes.new(name="Albedo",type='BYTE_COLOR',domain='POINT')
        color.data.foreach_set("color",[k for c in self.colors for k in c])
        data.update()
        obj=bpy.data.objects.new(self.name,data)
        obj.data.materials.append(shader)
        scene.collection.objects.link(obj)
        assets.append(obj)
        print(self.name, tuple(round(a,2) for a in obj.dimensions),len(data.loop_triangles),'triangles')
        return obj


def fir(name,seed,thin):
    rng.seed(seed)
    plant=Mesh(name)
    height=8.65 if thin else 7.95
    pine=['204955','183d45','225155','1d4546'] if thin else ['173d44','103440','1b454c','204955']
    plant.rod((0,0,0), (0,0,height-.43), .175,.038,'634337',8)
    plant.rod((0,0,.84),(0,0,height-.33),.79 if thin else .93,.12,pine[0],8)
    plant.rod((0,0,height-1.12),(.04,.03,height),.31,0,'dceaf6',7)
    rings=[7,7,6,5,5,5,5,4,4,3,3] if thin else [8,8,7,6,6,5,4,4,3,3]
    rotation=0
    for level,count in enumerate(rings):
        t=level/(len(rings)-1)
        z=1.84+(height-2.40)*t
        reach=(1.35 if thin else 1.62)*(1.-t)**.82+.35
        rotation+=pi/count + pick(-.11,.15)
        for b in range(count):
            angle=tau*b/count+rotation+pick(-.11,.11)
            radial=Vector((cos(angle),sin(angle),0))
            cross=Z.cross(radial)
            length=reach*pick(.80,1.11)
            width=length*pi/count*pick(.76,1.1)
            fulcrum=Z*(z+pick(-.19,.19))
            drop=(.41 if thin else .30)+pick(.26,.48)*length
            thick=(.27 if thin else .31)+.14*length
            twist=pick(-.23,.23)*length
            green=rgb(choice(pine),pick(.78,1.18))
            white=rgb(choice(['eaf5ff','ddecfb','eff8ff','e2f0fc']),pick(.87,1.))
            if thin and b%4==1 and level<8:
                white=green*1.45
            # Cross-section of a heavy bough. The angular snow cornice
            # overhangs the tapered spray of needles underneath.
            def section(f,fall,w,h):
                mid=fulcrum+radial*(f*length)+cross*(f*twist)-Z*(drop*fall)
                return [mid+Z*h*.56+cross*pick(-.17,.17)*w,
                        mid+cross*(w*pick(.70,.91))+Z*(h*pick(.20,.37)),
                        mid+cross*(w*pick(.84,1.08))-Z*(h*pick(.07,.44)),
                        mid-Z*(h*pick(.65,.92)),
                        mid-cross*(w*pick(.85,1.09))-Z*(h*pick(.10,.38)),
                        mid-cross*(w*pick(.70,.93))+Z*h*pick(.19,.39)]
            inner=section(.41,.15,.89*width,thick)
            outer=section(pick(.79,.87),.61,width*pick(.56,.77),thick*.88)
            base=fulcrum-radial*.05
            tip=fulcrum+radial*length+cross*twist-Z*drop*.89
            spray=tip+radial*pick(.06,.28)*length-Z*pick(.26,.55)*thick+cross*pick(-.19,.19)*width
            for i in range(6):
                j=(i+1)%6
                color=green if i in (2,3) else white
                if i in (1,4): color=color*.84
                # The deepest parts of the canopy receive less skylight.
                ao=.57 if level<len(rings)-2 else .72
                c=(inner[0]+inner[3]+outer[0]+outer[3])*.25
                plant.poly([base,inner[i],inner[j]],color,c,ao=[.35,ao,ao])
                plant.poly([inner[i],inner[j],outer[j]],color,c,ao=[ao,ao,.95])
                plant.poly([inner[i],outer[i],outer[j]],color,c,ao=[ao,.95,.95])
                plant.poly([outer[i],outer[j],spray if i in (2,3) else tip],color,c,ao=[.95,.95,1])
            plant.poly([outer[2],spray,tip],green,normal=cross+Z*.2)
            plant.poly([outer[4],spray,tip],green,normal=-cross+Z*.2)
            if length>.65:
                # Ragged needle fringes extending from either side of the snow skirt.
                for side in [1,-1]:
                    i=2 if side==1 else 4
                    v=(inner[i]+outer[i])*.5+cross*(side*.21*width)+radial*.22-Z*(thick*pick(.49,1.03))
                    plant.poly([inner[i],outer[i],v],rgb(green,.86),normal=cross*side)
    plant.finish()


def rock(name,seed,high):
    rng.seed(seed)
    stone=Mesh(name)
    def crag(x,y,dx,dy,dz,segments):
        offset=pick(-1.,1.)
        irregular=[pick(.80,1.13) for i in range(segments)]
        angles=[(i+pick(-.2,.2))*tau/segments+offset for i in range(segments)]
        drift=pick(-.21,.20)
        shear=pick(-.18,.12)
        def ring(radius,f,rough,tilt=0):
            row=[]
            for k,a in enumerate(angles):
                u=cos(a)*irregular[k]*radius*pick(.94,1.07)
                v=sin(a)*irregular[k]*radius*pick(.92,1.11)
                h=f+tilt*shear*v+pick(-rough,rough)
                row.append(Vector((x+dx*(u+drift*f),y+dy*v,dz*h)))
            return row
        bottom=ring(.94,0,0)
        foot=ring(1.08,.22,.09)
        rock=ring(.80,.56,.095,.85)
        shelf=ring(.58,.78,.035,.8)
        cornice=ring(.94,.62,.086,.76)
        snow=ring(.90,.76,.048,.8)
        cap=ring(.71,.90,.05,.72)
        apex=Vector((x+drift*dx,y,dz))
        center=Vector((x,y,dz*.46))
        stone.poly(bottom,'33404b',normal=-Z)
        for i in range(segments):
            j=(i+1)%segments
            color=rgb(choice(['526377','425364','384c5c','5a6777','4a5968','4e5b68']),pick(.84,1.12))
            frost=rgb(choice(['d6e8f8','e6f1ff','deeefe','e1effb']))
            for a,b,c,ambient,sky in [(bottom,foot,color,.47,.75),(foot,rock,color,.75,1.),(rock,shelf,color,1.,.75),(cornice,snow,frost,.66,.9),(snow,cap,frost,.9,1.)]:
                stone.poly([a[i],b[i],a[j]],rgb(c,pick(.84,1.)),center,ao=[ambient,sky,ambient])
                stone.poly([b[j],b[i],a[j]],c,center,ao=[sky,sky,ambient])
            stone.poly([cap[i],cap[j],apex],frost,normal=Z)
            stone.poly([cornice[i],cornice[j],center],rgb(frost,.73),normal=-Z)
    if high:
        crag(-.1,.15,1.32,1.06,2.04,10)
        crag(.8,-.55,.72,.82,1.21,8)
        crag(-1.,-.42,.56,.56,.66,7)
    else:
        crag(.08,.05,1.56,1.04,1.56,11)
        crag(-.66,-.54,.99,.77,1.13,9)
        crag(.54,-.74,.68,.47,.61,7)
    stone.finish()


def chalet():
    rng.seed(77)
    house=Mesh('Chalet')
    box=house.box
    beams='562d21'
    trim='c88a5f'
    plank='895335'
    shutter='b53021'
    sill='ffe1ae'
    frost='f0f8ff'
    # Stone plinth, notched corner joints, sun-bleached horizontal boards.
    box((0,0,.28),(7.38,5.89,.56),'756862',ao=.66)
    box((0,0,2.74),(7.24,5.72,4.59),'4e3027')
    for k in range(23):
        z=.55+k*.20
        variation=.80 if k in (0,9,10,11) or k>19 else 1.
        box((0,0,z),(7.30,5.80,.193),rgb(plank,pick(.8,1.3)*variation),ao=.89)
        for side in [-1,1]:
            for end in [-1,1]:
                if k%2:
                    box((side*3.68,end*2.80,z),(.23,.19,.195),rgb(trim,.63))
                else:
                    box((side*3.55,end*2.94,z),(.19,.22,.195),rgb(trim,.68))
    for z in (.50,2.68,4.98):
        box((0,0,z),(7.58,6.08,.135),beams)
    # Front & rear gables with structural struts.
    for side in [-1,1]:
        house.poly([Vector((x,2.899*side,z)) for x,z in [(-3.65,4.96),(3.65,4.96),(0,7.10)]],plank,normal=Y*side)
        for k in range(1,10):
            box((0,2.905*side,4.95+k*.2),(7.36-.72*k,.034,.166),rgb(plank,pick(.9,1.22)))
        box((0,side*2.96,5.93),(.15,.18,1.97),beams)
        for k in [-1,1]:
            box((k*1.7,side*2.96,5.51),(.15,.18,1.05),beams)
            box((k*2.26,side*2.96,5.44),(.14,.16,1.26),beams,(0,k*.86,0))
    # A trim carpenter's local axes (x along the wall, negative y outwards).
    def window(wall,x,z,w,h,rot=0,shutters=True,door=False):
        u=Vector((cos(rot),sin(rot),0))
        v=Vector((-sin(rot),cos(rot),0))
        center=x*u-wall*v+z*Z
        def trimbox(dx,depth,dz,sx,sy,sz,color,turn=0,ao=1):
            box(center+u*dx-v*depth+Z*dz,(sx,sy,sz),color,(0,turn,rot),ao)
        trimbox(0,.03,0,w+.22,.11,h+.19,beams)
        trimbox(0,.094,0,w,.04,h,'e79d58' if door else 'ffdc82',ao=.63 if not door else .35)
        trimbox(0,.12,0,.048,.06,h,beams)
        trimbox(0,.12,h*.13,w,.06,.043,beams)
        if door:
            trimbox(0,.122,-h*.263,w,.056,.474*h,'8a4a31')
            trimbox(0,.155,-h*.263,w-.19,.029,.474*h-.18,beams)
            trimbox(.40*w,.18,-h*.02,.085,.10,.085,'fdbf69')
        for side in [-1,1]:
            trimbox(side*(.5*w+.049),.101,0,.095,.10,h+.14,trim)
            if shutters:
                trimbox(side*(.5*w+.268),.048,0,.307,.092,h+.05,rgb(shutter,pick(.83,1.02)))
                for dz in (-1,1):
                    trimbox(side*(.5*w+.268),.095,h*.354*dz,.31,.031,.065,'782719')
                trimbox(side*(.5*w+.268),.099,0,.29,.036,.043,sill,.82*side)
        for side in [-1,1]:
            trimbox(0,.134,side*(.5*h+.075),w+.35,.17,.12,trim)
        if not door: trimbox(0,.172,-.5*h-.001,w+.32,.20,.066,frost)
    for k in [-1,1]:
        for z in [1.49,3.91]:
            window(2.9,k*2.27,z,1.08,1.14)
            window(2.9,k*2.06,z,1.08,1.14,pi)
            for side in (-1,1):
                window(3.65,k*1.29,z,1.13,1.12,side*pi/2)
    window(2.9,0,1.44,1.20,1.94,door=True,shutters=False)
    window(2.9,0,3.77,1.11,1.76,door=True,shutters=False)
    for angle in (0,pi):
        window(2.94,0,5.69,.90,.79,angle,shutters=False)
    # Deep covered porch with balcony, railings, corbels and a pair of lanterns.
    box((0,-3.53,2.67),(7.71,1.43,.26),beams)
    box((0,-3.53,2.818),(7.75,1.47,.084),trim)
    box((0,-3.56,.186),(7.59,1.48,.372),'735243',ao=.67)
    box((0,-3.56,.402),(7.63,1.53,.09),frost)
    box((0,-4.43,.099),(2.1,.52,.198),beams)
    box((0,-4.43,.217),(2.13,.56,.052),frost)
    for x in [-3.52,-1.095,1.095,3.52]:
        box((x,-3.91,1.49),(.21,.25,2.24),beams,ao=.64)
        box((x,-3.91,.54),(.32,.32,.23),trim)
        box((x,-3.91,2.42),(.32,.32,.16),trim)
        box((x,-4.05,3.30),(.17,.16,1.03),beams)
        box((x,-4.05,3.80),(.22,.21,.115),trim)
        box((x,-4.05,3.885),(.23,.22,.08),frost)
        for side in (-1,1):
            if abs(x+side*.35)<3.6:
                box((x+side*.261,-3.91,2.28),(.141,.14,.77),beams,(0,side*.79,0))
    for k in (-1,1):
        p=Vector((k*1.09,-4.155,1.81))
        box(p,(.20,.20,.34),'ffd97c',ao=.64)
        house.rod(p+Z*.17,p+Z*.29,.202,.082,beams,4)
        house.rod(p-Z*.17,p-Z*.24,.17,.08,beams,4)
    for k in range(-15,16):
        x=k*.238
        if abs(abs(x)-1.09)<.099 or abs(x)>3.38: continue
        box((x,-4.061,3.25),(.125,.107,.84),rgb(plank,pick(.87,1.40)))
        box((x,-4.126,3.30),(.156,.041,.156),trim,(0,pi*.25,0))
    for z in (3.009,3.67):
        box((0,-4.06,z),(7.22,.184,.124),beams)
    box((0,-4.06,3.755),(7.26,.189,.066),frost)
    for side in (-1,1):
        box((side*3.52,-3.53,3.67),(.18,1.17,.126),beams)
        box((side*3.52,-3.53,3.753),(.19,1.18,.065),frost)
        for j in range(4):
            box((side*3.52,-3.19-.209*j,3.249),(.11,.135,.82),plank)
    # Paired gable rafters, red rolled roof, undulating cap of windblown snow.
    slope=.54
    pitch=math.atan(slope)
    for k in (-1,1):
        for u in (0,1.68,3.36):
            box((k*u,-.39,6.85-slope*u),(.189,7.72,.276),beams)
        half=4.37
        h=7.12-half*.50*slope
        span=half/cos(pitch)
        rot=(0,k*pitch,0)
        box((k*half*.5,-.38,h-.083),(span,7.82,.233),beams,rot)
        box((k*half*.5,-.38,h+.067),(span+.06,7.87,.164),shutter,rot)
        for end in (-4.30,3.54):
            box((k*half*.5,end,h-.081),(span,.108,.318),shutter,rot)
            box((k*half*.5,end+math.copysign(.058,end),h-.196),(span,.027,.037),sill,rot)
        box((k*4.36,-.38,4.64),(.125,7.89,.342),shutter)
        box((k*4.36,-.38,4.50),(.126,7.91,.045),sill)
        rows=[]
        for i in range(7):
            row=[]
            for j in range(13):
                u=i/6*4.39
                v=-4.323+j/12*7.915
                if i==0:
                    ripple=sin(j*1.56)*.04
                else:
                    ripple=pick(-.043,.071)
                    if i==6:
                        u+=pick(.06,.095)
                        ripple-=.056
                    else:
                        u+=pick(-.15,.15)
                row.append(Vector((k*u,v,7.56-slope*u+ripple)))
            rows.append(row)
        for i in range(6):
            for j in range(12):
                a,b,c,d=rows[i][j],rows[i+1][j],rows[i+1][j+1],rows[i][j+1]
                house.poly([a,b,c],frost,normal=Z)
                house.poly([a,c,d],rgb(frost,pick(.965,1.02)),normal=Z)
        for edge,normal in ((rows[-1],X*k),([row[0] for row in rows],-Y),([row[-1] for row in rows],Y)):
            drop=[]
            for p in edge:
                shift=Vector((k*4.43-p.x,0,0)) if abs(normal.x)>.5 else Vector()
                drop.append(p+shift-Z*pick(.34,.465)+normal*.055)
            for j in range(len(edge)-1):
                a,b=edge[j:j+2]
                c,d=drop[j:j+2]
                house.poly([a,b,c],'e5eff9',normal=normal,ao=[1,1,.82])
                house.poly([c,d,b],'e4eff8',normal=normal,ao=[.82,.82,1])
                house.poly([c,d,d-.21*normal,c-.21*normal],'afc6dd',normal=-Z)
                if pick(0,1)>.58:
                    pos=c.lerp(d,pick(.18,.79))
                    house.rod(pos-Z*pick(.16,.45),pos+Z*.10,0,.05,'c4dff4',5)
    # Ridge board and its painted diamond end caps.
    box((0,-.38,7.067),(.32,7.95,.33),shutter)
    for v in (-4.39,3.63):
        box((0,v,7.014),(.298,.102,.298),beams,(0,pi*.25,0))
        box((0,v+math.copysign(.052,v),7.014),(.163,.05,.163),sill,(0,pi*.25,0))
    # Stone chimney and snow-dusted hood.
    box((2.36,.75,6.65),(.72,.81,2.37),'775345',ao=.64)
    for j in range(8):
        box((2.36,.75,6.07+j*.219),(.76,.84,.204),choice(['916551','9c7460','93634a']))
    box((2.36,.75,7.79),(.90,.97,.15),'4e4140')
    box((2.36,.75,7.912),(.93,1.,.115),frost)
    box((2.36,.75,7.99),(.55,.61,.155),'352d2b')
    house.finish()


fir('FirA',235,False)
fir('FirB',57,True)
rock('RockA',201,True)
rock('RockB',652,False)
chalet()
for asset in assets: asset.select_set(True)
bpy.context.view_layer.objects.active=assets[0]
bpy.ops.export_scene.gltf(filepath=str(GLB), use_selection=True, export_format='GLB',
    export_apply=True, export_normals=True, export_texcoords=False,
    export_materials='EXPORT', export_vertex_color='ACTIVE', export_yup=True,
    export_animations=False, export_cameras=False, export_lights=False)
# Arrange the exported models for convenient inspection in Blender.
for obj,pos in zip(assets,[(-8.8,0,0),(-4.23,1.55,0),(-6.5,-2,0),(-3.,-2.5,0),(4,1,0)]):
    obj.location=pos
world=scene.world=bpy.data.worlds.new('Winter morning')
world.use_nodes=True
world.node_tree.nodes['Background'].inputs[0].default_value=(.54,.73,1.,1.)
world.node_tree.nodes['Background'].inputs[1].default_value=.85
bpy.ops.object.light_add(type='SUN',location=(-4,-7,12))
sun=bpy.context.object
sun.data.energy=2.15
sun.data.color=(1,.88,.78)
sun.rotation_euler=(radians(35),radians(-28),radians(-12))
sun.data.angle=.07
bpy.ops.mesh.primitive_plane_add(size=90,location=(0,0,-.001))
floor=bpy.context.object
floor.name='Gallery • snow'
floor.data.materials.append(bpy.data.materials.new('Gallery • neutral'))
floor.data.materials[0].diffuse_color=(.88,.93,1.,1.)
bpy.ops.object.camera_add(location=(10,-29,11))
cam=scene.camera=bpy.context.object
cam.data.type='ORTHO'
cam.data.ortho_scale=22.3
cam.rotation_euler=(Vector((-.27,0,3.6))-cam.location).to_track_quat('-Z','Y').to_euler()
scene.render.engine='CYCLES'
scene.cycles.samples=8
scene.cycles.max_bounces=3
scene.cycles.use_denoising=True
scene.render.resolution_x=1620
scene.render.resolution_y=950
scene.render.resolution_percentage=100
scene.view_settings.view_transform='Standard'
scene.render.image_settings.file_format='PNG'
scene.render.filepath='//alpine.png'
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.region_3d.view_perspective='CAMERA'
        area.spaces.active.shading.color_type='VERTEX'
        area.spaces.active.overlay.show_overlays=False
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'alpine.blend'))
if '--preview' in sys.argv:
    bpy.ops.render.render(write_still=True)
