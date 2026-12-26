"""Regenerate with Blender 5.3: blender -b --factory-startup -P tools/arsenal.py

Stylised game miniatures, matched to the photos in art/references. Coordinates
below are width, forward, height. Model length is normalised for RTS readability.
The three exported GLBs face Three.js +Z with ground at Y=0.
"""
import bpy
import bmesh
from math import sin, cos, atan2, pi
from mathutils import Vector, Matrix
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / 'art'
OUT = ROOT / 'public' / 'models'
OUT.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
scene.unit_settings.system = 'NONE'
scene['Scale'] = 'Game units, nominal hull length 4. See art/references/README.md.'

# One material per mesh. Linearised corner colours survive instancing and tinting.
mat = bpy.data.materials.new('Painted metal')
mat.use_nodes = True
bsdf = mat.node_tree.nodes.get('Principled BSDF')
bsdf.inputs['Roughness'].default_value = .56
bsdf.inputs['Metallic'].default_value = .17
color = mat.node_tree.nodes.new('ShaderNodeVertexColor')
color.layer_name = 'Color'
color.location = (-440, 300)
mat.node_tree.links.new(color.outputs['Color'], bsdf.inputs['Base Color'])

def rgb(code):
    return tuple(((int(code[k:k+2], 16)/255.0+.055)/1.055)**2.4 for k in (0, 2, 4)) + (1.,)

rubber, vent, pitch, steel = '292D32', '434747', '141A1F', '72787A'
glass, ice, lamp, amber, red = '1E4758', '80D9E7', 'FFF5CE', 'E1923D', 'CA493C'
tau = 2*pi

def world(v):
    x, y, z = v
    return Vector((x, -y, z))

class Part:
    def __init__(self, name, loc=(0,0,0)):
        global part
        self.name, self.loc = name, world(loc)
        self.v, self.f, self.c = [], [], []
        part = self

    def loft(self, rings, tint):
        count = len(rings[0])
        first = len(self.v)
        for ring in rings:
            assert count == len(ring)
            self.v.extend(world(p)-self.loc for p in ring)
        last = len(self.v)-count
        self.f.append(tuple(reversed(range(first, first+count))))
        self.f.append(tuple(range(last, last+count)))
        for i in range(first, last, count):
            for j in range(count):
                u, v = i+j, i+(j+1)%count
                self.f.append((u, v, v+count, u+count))
        self.c.extend([rgb(tint)]*(len(self.v)-first))

    def finish(self, col):
        data = bpy.data.meshes.new('SM_'+self.name)
        data.from_pydata(self.v, [], self.f)
        assert not data.validate(verbose=True), self.name
        attr = data.color_attributes.new(name='Color', type='BYTE_COLOR', domain='POINT')
        for item, rgba in zip(attr.data, self.c):
            item.color = rgba
        bm = bmesh.new()
        bm.from_mesh(data)
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
        assert all(e.is_manifold for e in bm.edges), self.name
        assert all(f.calc_area()>1e-9 for f in bm.faces), self.name
        bm.to_mesh(data)
        bm.free()
        data.materials.append(mat)
        data.update()
        data.calc_loop_triangles()
        ob = bpy.data.objects.new(self.name, data)
        ob.location = self.loc
        col.objects.link(ob)
        print(self.name, len(data.loop_triangles), 'tris', flush=True)
        return ob

def collection(name):
    c = bpy.data.collections.new(name)
    scene.collection.children.link(c)
    return c

def box(center, sizes, tint, tilt=0, turn=0, roll=0):
    x,y,z = [s/2 for s in sizes]
    R = Matrix.Rotation(turn,3,'Z') @ Matrix.Rotation(tilt,3,'X') @ Matrix.Rotation(roll,3,'Y')
    part.loft([[Vector(center)+R@Vector((a,b,h)) for a,b in ((-x,-y),(x,-y),(x,y),(-x,y))] for h in (-z,z)],tint)

def tube(a, b, r, tint, n=10, end=None):
    axis = (Vector(b)-Vector(a)).normalized()
    u = axis.orthogonal().normalized()
    v = axis.cross(u)
    part.loft([[Vector(p) + radius*(u*cos(tau*k/n)+v*sin(tau*k/n)) for k in range(n)]
               for p,radius in ((a,r),(b,end or r))], tint)

def disc(x,y,z,r,h,tint,n=12,end=None):
    tube((x,y,z-h/2),(x,y,z+h/2),r,tint,n,end)

def profile(planes, tint):
    # (height, plan-view polygon), ordered from the base to the top
    part.loft([[(x,y,h) for x,y in corners] for h,corners in planes],tint)

def ring(x, front, rear, cut=.1, taper=0):
    return [(-x+cut,rear),(x-cut,rear),(x,rear+cut),(x,front-cut),
            (x-taper-cut,front),(-x+taper+cut,front),(-x,front-cut),(-x,rear+cut)]

def side(x, width, outline, tint):
    part.loft([[(w,y,z) for y,z in outline] for w in (x-width/2,x+width/2)], tint)

def ball(pos, radii, tint, n=10):
    x,y,z = pos
    a,b,c = radii
    part.loft([[(x+a*cos(i*tau/n)*cos(t), y+b*sin(i*tau/n)*cos(t), z+c*sin(t)) for i in range(n)]
               for t in (-1.28,-.68,0,.68,1.28)], tint)

def mount_parts(col,hull,wheels,turret,gun):
    """One draw per moving assembly. Local axes after glTF conversion: +Z forward, Y up."""
    body=hull.finish(col)
    turret_ob=turret.finish(col)
    gun_ob=gun.finish(col)
    turret_ob.parent=body
    gun_ob.parent=turret_ob
    gun_ob.location -= turret_ob.location
    objects=[body,turret_ob,gun_ob]
    for wheel in wheels:
        ob=wheel.finish(col)
        ob.parent=body
        objects.append(ob)
    return objects

def tracks(n, x, top, base, dark, light, skirt=True, wheel_colors=None):
    global part
    hull=part
    wheels=[]
    radius = .21 if n==7 else .235
    for s in (-1,1):
        a = s*x
        outline = [(-1.53,.02),(1.53,.02),(1.93,.34),(1.93,.57),(1.78,.7),(-1.78,.7),(-1.93,.57),(-1.93,.34)]
        side(a,.358,outline,rubber)
        for k in range(22):
            box((a,-1.47+k*.14,.031),(.39,.093,.062),vent)
        # Inclined caterpillar tread blocks and exposed drive/idler wheels.
        for d in (-1,1):
            for j in range(4):
                box((a,d*(1.578+.10*j),.056+.081*j),(.39,.10,.05),steel if j==3 else vent,tilt=d*.68)
            for j in range(2):
                box((a,d*1.942,.4+.14*j),(.39,.10,.047),vent,tilt=pi/2)
            wheels.append(Part('Wheel%02d'%(len(wheels)+1),(a,d*1.74,.469)))
            tube((a+s*.16,d*1.74,.469),(a+s*.205,d*1.74,.469),.128,steel,10)
            tube((a+s*.205,d*1.74,.469),(a+s*.225,d*1.74,.469),.066,dark,8)
            box((a+s*.225,d*1.74,.556),(.017,.037,.051),light)
            part=hull
        for k in range(n):
            y = -1.345+2.69*k/(n-1)
            z = radius+.046
            wheels.append(Part('Wheel%02d'%(len(wheels)+1),(a,y,z)))
            paint = wheel_colors[k] if wheel_colors else base
            for i,j,r,c in ((.155,.19,radius,pitch),(.19,.21,radius*.81,dark),(.21,.214,radius*.66,paint),(.214,.232,radius*.26,light)):
                tube((a+s*i,y,z),(a+s*j,y,z),r,c,12 if i<.21 else 8)
            for h in range(5):
                theta=h*tau/5
                v,w=y+.105*sin(theta),z+.105*cos(theta)
                tube((a+s*.214,v,w),(a+s*.224,v,w),.018,vent,5)
            box((a+s*.231,y,z+radius*.54),(.022,.025,.048),light)
            part=hull
        if not skirt: continue
        side(a,.405,[(-1.97,top-.11),(1.98,top-.11),(1.89,top),(-1.9,top)],base)
        # Separated skirt plates with a recess and hinge detail for each panel.
        for j in range(6):
            b = -1.793+j*.60
            side(a+s*.192,.064,[(b,.405),(b+.585-(.182 if j==5 else 0),.405),
                 (b+.585,top-.025),(b,top-.025)],light if j in (1,4) else base)
            box((a+s*.231,b+.098,top-.088),(.023,.096,.036),dark)
            if n==6:
                box((a+s*.236,b+.259,.65),(.028,.452,.242),dark)
                box((a+s*.255,b+.259,.65),(.021,.418,.211),base)
        box((a,-1.977,top-.054),(.203,.025,.066),red)
        box((a,1.966,top-.081),(.402,.07,.137),rubber,tilt=.43)
    return wheels

def aerial(x,y,z,high,base):
    disc(x,y,z+.042,.052,.084,base,8)
    tube((x,y,z+.064),(x,y-.042,z+high),.016,vent,6,.006)

def hatch(x,y,z,r,dark,base,light):
    disc(x,y,z,r,.06,dark)
    disc(x,y,z+.04,r*.91,.04,light)
    box((x,y-.069,z+.067),(.126,.039,.027),dark)
    box((x,y+.76*r,z+.083),(.15,.074,.079),base)
    box((x,y+.76*r+.039,z+.083),(.12,.014,.05),glass)

def abrams(col):
    global part
    sand, olive, shade, sun = 'C7AE84','8B7C5D','695F50','D7C59D'
    body=Part('SM_M1A2')
    wheels=tracks(7,.772,.778,sand,olive,sun)
    side(0,1.42,[(-1.94,.286),(1.677,.286),(2.01,.607),(1.947,.69),(.83,.829),(-1.91,.829)],olive)
    side(0,1.50,[(.74,.78),(1.95,.654),(1.953,.71),(.745,.866)],sand)
    box((0,-1.426,.818),(1.882,1.013,.157),sand)
    box((0,-1.729,.901),(1.409,.366,.023),shade)
    for j in range(12):
        box((-.66+j*.12,-1.73,.922),(.066,.317,.028),olive)
    for s in (-1,1):
        box((s*.645,1.773,.765),(.214,.151,.108),shade,tilt=-.13)
        box((s*.645,1.853,.771),(.145,.019,.064),lamp)
        box((s*.814,1.19,.791),(.266,.808,.065),sand,tilt=-.036)
    turret=Part('Turret',(0,-.039,.88))
    disc(0,-.039,.88,.689,.13,vent,16)
    shape = lambda x,y,r,u: [(-x,r),(x,r),(x,.39),(x-.097,y-.119),(u,y),(-u,y),(-x+.097,y-.119),(-x,.39)]
    profile([(.908,shape(.799,1.024,-1.096,.25)),(.986,shape(.855,1.097,-1.154,.256)),
             (1.344,shape(.761,.86,-1.075,.176))],sand)
    # Deep central mantlet and the cylindrical barrel with its characteristic sleeve.
    gun=Part('Gun',(0,.974,1.176))
    box((0,.973,1.147),(.346,.35,.302),olive)
    for a,b,r,t in ((1.105,1.275,.123,shade),(1.275,1.974,.08,sand),(1.974,2.354,.101,vent),
                    (2.354,3.185,.066,sand),(3.185,3.304,.073,shade),(3.304,3.312,.049,pitch)):
        tube((0,a,1.14+.037*a),(0,b,1.14+.037*b),r,t,12)
    part=turret
    for s in (-1,1):
        # Rear stowage cage, canvas bags, side optics.
        for i in range(3):
            box((s*.818,-.96+i*.342,1.106),(.189,.318,.262),shade if i==1 else olive)
        for h in (.986,1.162,1.274):
            box((s*.931,-.681,h),(.031,1.44,.024),vent)
            box((0,-1.405,h),(1.861,.025,.023),vent)
        for i in range(4):
            box((s*.932,-1.397+i*.456,1.13),(.03,.028,.318),shade)
        box((s*.384,-1.203,1.126),(.699,.313,.274),olive)
        box((s*.33,-.704,1.349),(.599,.499,.028),sun)
        aerial(s*.633,-.914,1.35,.637,olive)
        for j in range(4):
            tube((s*.734,.181+j*.069,1.163),(s*.882,.231+j*.069,1.259),.037,shade,7)
    hatch(-.34,-.137,1.371,.217,shade,sand,sun)
    hatch(.331,-.128,1.392,.254,olive,sand,sun)
    disc(-.395,.378,1.47,.124,.241,olive)
    box((-.395,.487,1.511),(.167,.055,.083),glass)
    box((.365,.345,1.435),(.337,.308,.186),olive)
    box((.365,.506,1.44),(.264,.029,.118),glass)
    box((.365,.523,1.475),(.219,.009,.021),ice)
    disc(.281,.038,1.555,.118,.166,vent)
    box((.281,.141,1.649),(.128,.386,.127),shade)
    tube((.281,.331,1.653),(.281,.885,1.653),.026,vent,7)
    return mount_parts(col,body,wheels,turret,gun)

def bradley(col):
    global part
    base, light, dark = '8E987B','AFB196','5D6858'
    body=Part('SM_M2A3')
    wheels=tracks(6,.808,.907,base,dark,light)
    side(0,1.632,[(-1.98,.312),(1.75,.312),(2.032,.644),(1.961,.767),(.921,1.294),(-1.835,1.294)],base)
    for s in (-1,1):
        side(s*.873,.256,[(-1.873,.868),(1.702,.868),(.807,1.228),(-1.795,1.228)],dark)
        for j in range(5):
            box((s*1.006,-1.561+j*.556,1.052),(.064,.526,.325),light if j==2 else base)
        box((s*.848,1.538,1.062),(.304,.187,.211),dark)
        for d in (-1,1):
            x = s*(.848+d*.067)
            tube((x,1.62,1.061),(x,1.665,1.061),.06,vent)
            tube((x,1.664,1.061),(x,1.671,1.061),.044,amber if d==1 else lamp)
        box((s*.428,-1.516,1.314),(.627,.547,.051),light)
        box((s*.428,-1.516,1.345),(.575,.486,.024),base)
    # Frontal grid of bolted plates.
    for i in range(5):
        for j in range(3):
            x = -.512+i*.256
            box((x,1.219+j*.257,1.168-j*.13),(.242,.257,.042),light,tilt=-.466)
            box((x,1.235+j*.257,1.198-j*.13),(.192,.216,.029),base,tilt=-.466)
    side(0,1.163,[(-2.004,.459),(-1.941,.459),(-1.824,1.256),(-1.883,1.256)],dark)
    hatch(.508,.793,1.308,.216,dark,base,light)
    turret=Part('Turret',(0,-.181,1.342))
    disc(0,-.181,1.342,.588,.111,vent)
    profile([(1.381,ring(.704,.548,-.944,.22)),(1.492,ring(.71,.553,-.946,.219)),
             (1.825,ring(.543,.316,-.857,.141))],base)
    gun=Part('Gun',(-.044,.452,1.634))
    box((-.044,.452,1.634),(.324,.357,.303),dark)
    tube((-.044,.551,1.65),(-.044,.796,1.677),.094,light)
    tube((-.044,.797,1.677),(-.044,2.012,1.815),.045,vent)
    tube((-.044,1.907,1.803),(-.044,2.067,1.823),.057,steel)
    tube((-.044,2.066,1.823),(-.044,2.073,1.824),.036,pitch)
    part=turret
    box((.692,-.294,1.736),(.227,.436,.267),dark)
    box((.801,-.271,1.843),(.52,1.048,.269),light,tilt=.063)
    for x in (.687,.913):
        tube((x,.246,1.878),(x,.281,1.88),.105,dark)
        tube((x,.281,1.88),(x,.286,1.88),.087,pitch)
    hatch(-.14,-.388,1.852,.238,dark,base,light)
    for x in (-.397,.3):
        box((x,.107,1.87),(.239,.304,.26),light)
        box((x,.262,1.899),(.168,.026,.141),glass)
        box((x,.276,1.941),(.152,.012,.022),ice)
    for x in (-.433,.399):
        aerial(x,-.648,1.829,.69,dark)
    return mount_parts(col,body,wheels,turret,gun)

def apache(col):
    base, shade, light = '617268','424F4C','869388'
    Part('SM_AH64E')

    def section(y, w, bottom, top):
        return [(x,y,z) for x,z in [(-.64*w,bottom),(.64*w,bottom),(w,bottom+.056),(w,top-.055),
                                    (.65*w,top),(-.65*w,top),(-w,top-.055),(-w,bottom+.056)]]
    part.loft([section(*r) for r in [(-.661,.098,.529,.749),(-.163,.21,.347,.853),
                 (.354,.261,.238,.951),(.705,.23,.241,.795),(1.47,.203,.26,.562),
                 (1.855,.137,.317,.501)]],base)
    tube((0,-.384,.625),(0,-1.95,.692),.166,base,10,.063)
    side(0,.111,[(-1.74,.669),(-1.935,.605),(-2.129,1.21),(-1.897,1.237)],base)
    box((0,-1.737,.61),(1.012,.205,.048),light,turn=0)
    tube((0,-1.79,.61),(0,-1.983,.109),.026,shade)
    tube((-.038,-1.993,.078),(.038,-1.993,.078),.077,rubber)
    tube((-.041,-1.993,.078),(.041,-1.993,.078),.043,steel)

    # Tandem cockpit with individually framed slanted windows.
    canopy = [(.452,.183,.651,.943),(.857,.184,.524,.933),(1.098,.17,.49,.777),
              (1.396,.15,.456,.754),(1.776,.112,.414,.493)]
    def window(y,w,lower,top):
        return [(-w,y,lower),(w,y,lower),(.754*w,y,top),(-.754*w,y,top)]
    rows = [window(*sec) for sec in canopy]
    part.loft(rows,glass)
    for i, row in enumerate(rows):
        for j in range(4):
            tube(row[j],row[(j+1)%4],.014,light if i==2 else shade,6)
            if i>0:
                tube(row[j],rows[i-1][j],.015,base,6)
    for i in (1,3):
        p, q = Vector(rows[i][2]),Vector(rows[i][3])
        delta = .057*(Vector(rows[i+1][2])-p)
        tube(p+delta,q+delta,.012,ice,6)
    ball((0,1.891,.412),(.162,.155,.138),shade)
    ball((0,1.842,.527),(.123,.119,.08),vent)
    for s in (-1,1):
        ball((.117*s,1.963,.402),(.069,.066,.066),steel)
        tube((.105*s,1.979,.417),(.105*s,2.03,.417),.04,glass,8)
        # Angular avionics fairings, turboshaft housings, stub wings.
        side(.206*s,.163,[(.063,.381),(1.386,.327),(1.677,.444),(1.263,.57),(.392,.643)],light)
        tube((.297*s,-.401,.747),(.297*s,.506,.763),.148,base,10,.168)
        tube((.297*s,.495,.762),(.297*s,.557,.762),.144,shade,10,.133)
        tube((.297*s,.554,.762),(.297*s,.565,.762),.105,pitch)
        tube((.297*s,-.534,.794),(.297*s,-.374,.747),.115,vent,10,.128)
        tube((.297*s,-.54,.795),(.297*s,-.532,.794),.083,pitch)
        side(.573*s,.709,[(-.074,.536),(.281,.521),(.34,.552),(.176,.605),(-.079,.587)],base)
        box((.934*s,.127,.568),(.05,.42,.101),shade)
        box((.964*s,.269,.566),(.039,.081,.069),red if s==1 else ice)
        for x in (.549,.793):
            box((s*x,.177,.475),(.062,.169,.165),shade)
            tube((s*x,-.121,.353),(s*x,.506,.353),.101,light,10)
            tube((s*x,.505,.353),(s*x,.531,.353),.095,vent,10)
            for j in range(6):
                a,b = s*x+.057*cos(tau*j/6),.353+.057*sin(tau*j/6)
                tube((a,.53,b),(a,.54,b),.019,pitch,6)
        tube((s*.173,.668,.43),(s*.393,.734,.117),.025,steel,8)
        tube((s*.145,1.005,.312),(s*.396,.735,.117),.022,shade,8)
        tube((s*.349,.735,.116),(s*.437,.735,.116),.116,rubber,12)
        tube((s*.345,.735,.116),(s*.441,.735,.116),.063,base)
    disc(0,1.07,.231,.103,.128,vent)
    tube((0,1.069,.184),(0,1.575,.161),.024,shade)
    disc(0,.34,.967,.126,.137,shade)
    disc(0,.34,1.111,.046,.309,steel)
    ball((0,.34,1.293),(.188,.188,.077),base,12)
    body = part.finish(col)

    Part('Rotor',(0,.34,1.142))
    disc(0,.34,1.142,.125,.062,steel)
    for j in range(4):
        a = j*pi/2+.295
        def blade(start,end,width,tint):
            mid = (start+end)*.5
            box((mid*cos(a),.34+mid*sin(a),1.142),(end-start,width,.022),tint,turn=a)
        blade(.085,.293,.053,steel)
        blade(.272,1.915,.106,rubber)
        blade(1.915,1.98,.106,light)
    rotor = part.finish(col)
    Part('TailRotor',(.131,-1.999,1.089))
    tube((-.073,-1.999,1.089),(.163,-1.999,1.089),.044,steel)
    for a in (.69,1.716):
        box((.132,-1.999,1.089),(.024,.723,.057),rubber,tilt=a)
        for s in (-1,1):
            box((.132,-1.999+s*.355*cos(a),1.089+s*.355*sin(a)),(.025,.05,.057),light,tilt=a)
    return [body,rotor,part.finish(col)]

def export(label, build, offset):
    col = collection('COL_'+label)
    objects = build(col)
    bpy.ops.object.select_all(action='DESELECT')
    for ob in objects:
        ob.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.context.view_layer.update()
    bpy.ops.export_scene.gltf(filepath=str(OUT/(label+'.glb')), use_selection=True,
       export_format='GLB', export_yup=True, export_vertex_color='MATERIAL',
       export_animations=False, export_cameras=False, export_lights=False)
    # Translation is applied only in the .blend review scene, after GLB export.
    for ob in objects:
        if ob.parent is None: ob.location += Vector(offset)
        elif ob.name in ('Turret','Gun') or ob.name.startswith('Wheel'):
            ob.name = label+'_'+ob.name

def stage():
    col = collection('COL_Review_Studio')
    target = Vector((0,-.01,.756))
    cam = bpy.data.objects.new('Overview',bpy.data.cameras.new('Overview'))
    col.objects.link(cam)
    cam.data.type = 'ORTHO'
    cam.data.ortho_scale = 12.12
    cam.location = Vector((6,-10.3,6.8))
    cam.rotation_euler = (target-cam.location).to_track_quat('-Z','Y').to_euler()
    scene.camera = cam
    world_data = bpy.data.worlds.new('Overcast sky')
    scene.world = world_data
    world_data.use_nodes = True
    bg = world_data.node_tree.nodes.get('Background')
    bg.inputs['Color'].default_value = (.296,.371,.54,1)
    bg.inputs['Strength'].default_value = .87
    for name,loc,energy,size,tint in [('Key',(3,-4,8),1200,5,(1,.91,.76)),('Edge',(-2,6,7),1440,6,(.76,.87,1))]:
        src = bpy.data.lights.new(name,'AREA')
        ob = bpy.data.objects.new(name,src)
        col.objects.link(ob)
        ob.location = loc
        ob.rotation_euler = (target-ob.location).to_track_quat('-Z','Y').to_euler()
        src.energy,src.size,src.color = energy,size,tint
    Part('SM_ReviewFloor')
    box((0,0,-.133),(36,36,.26),'34465A')
    part.finish(col)
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 8
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 3
    scene.render.resolution_percentage = 100
    scene.render.resolution_x = 1600
    scene.render.resolution_y = 788
    scene.render.filepath = '//arsenal-preview.png'
    scene.render.image_settings.file_format = 'PNG'
    bpy.ops.object.select_all(action='DESELECT')
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == 'VIEW_3D':
                area.spaces.active.region_3d.view_perspective = 'CAMERA'
                area.spaces.active.shading.color_type = 'VERTEX'
                area.spaces.active.overlay.show_overlays = False

if __name__=='__main__':
    export('tank', abrams, (-3.19,-1.22,0))
    export('ifv', bradley, (0,.22,0))
    export('heli', apache, (3.32,1.16,.598))
    stage()
    bpy.ops.wm.save_as_mainfile(filepath=str(ART/'arsenal.blend'), compress=True)
    if '--no-preview' not in __import__('sys').argv:
        bpy.ops.render.render(write_still=True)
