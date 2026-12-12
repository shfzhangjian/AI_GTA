"""Assemble the editable Coralbound world, offline, from the original GLB assets.
Run "node art/scene.mjs" then "blender -b --factory-startup -P art/assemble.py".
Blender 5.2. Pass "-- preview" to render a small test frame under /tmp.
"""
import bpy
from math import sin, cos, pi, tau, radians, tan
from mathutils import Vector as V, Euler
from pathlib import Path
from random import Random
import json, sys

ART = Path(__file__).resolve().parent
ROOT = ART.parent
L = json.loads((ART / 'layout.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
scene.name = '潮生岛 · Coralbound'
scene.unit_settings.system = 'METRIC'
scene.render.engine = 'CYCLES'
scene.cycles.samples = 24
scene.cycles.max_bounces = 4
scene.cycles.use_denoising = True
scene.render.resolution_x = 1920
scene.render.resolution_y = 1080
scene.render.resolution_percentage = 100
scene.render.filepath = '//renders/Coralbound'
scene.view_settings.view_transform = 'Standard'
scene.view_settings.exposure = -.22

def collection(name, parent=None, tag=None):
    out = bpy.data.collections.new(name)
    (parent or scene.collection).children.link(out)
    if tag: out.color_tag = 'COLOR_%02d' % tag
    return out

def obj(name, data, col):
    ob = bpy.data.objects.new(name, data)
    col.objects.link(ob)
    return ob

cams = collection('01 · 镜头与日光', tag=3)
player = collection('02 · 探险者', tag=2)
ground = collection('03 · 群岛地形', tag=4)
ocean = collection('04 · 海面与浪花', tag=5)
grove = collection('05 · 热带森林', tag=4)
rocks = collection('06 · 岩壁与礁石', tag=8)
camp = collection('07 · 营地示例', tag=2)
loot = collection('08 · 采集物', tag=3)
wreck = collection('09 · 搁浅帆船', tag=1)
reefs = collection('10 · 珊瑚礁', tag=7)
shoals = collection('11 · 海洋生物', tag=5)
sky = collection('12 · 天空与云层', tag=5)
voyage = collection('13 · 竹筏出航', tag=3)

def rgb(s):
    def linear(c):
        c /= 255
        return c / 12.92 if c <= .04045 else ((c+.055)/1.055)**2.4
    return tuple(linear(c) for c in bytes.fromhex(s))

def blend(c, d, k):
    k = min(1.,max(0.,k))
    return tuple(x+(y-x)*k for x,y in zip(c,d))

def pos(a):
    return V((a['x'], -a['z'], a['y']))

def vertex_colors(mesh, colors, domain='POINT'):
    attr = mesh.color_attributes.new(name='Palette', type='BYTE_COLOR', domain=domain)
    attr.data.foreach_set('color',colors)
    mesh.color_attributes.active_color = attr

# Each duplicate in the Outliner remains individually movable. Copies of the
# same species share mesh data, with the original Blender material slots intact.
sources = {}
for file in ('flora', 'camp', 'hero', 'reef', 'diver', 'voyage'):
    bpy.ops.import_scene.gltf(filepath=str(ROOT / 'models' / (file+'.glb')), merge_vertices=True)
    for ob in list(bpy.context.selected_objects):
        mesh = ob.data
        sources[ob.name] = (mesh, ob.location.copy())
        palette = [tuple(m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value) for m in mesh.materials]
        flat = []
        for poly in mesh.polygons:
            flat.extend(palette[poly.material_index]*poly.loop_total)
        vertex_colors(mesh, flat, 'CORNER')
        bpy.data.objects.remove(ob, do_unlink=True)

families = {}
def instance(a, group, split=True):
    name = a['name']
    if split:
        key = (group.name, name)
        if key not in families:
            families[key] = collection(name+' · '+group.name[:2], group)
        group = families[key]
    ob = obj(name, sources[name][0], group)
    ob.location = pos(a)
    ob.rotation_euler = Euler((0.,-a.get('tilt',0),a.get('r',0)),'XYZ')
    ob.scale = (a.get('s',1.),)*3
    return ob

for a in L['scenery']:
    name = a['name']
    if name == 'Wreck': group = wreck
    elif name in ('Cliff','Rock','Pebbles'): group = rocks
    elif name in ('Starfish','Kelp','Fan','Coral','Tube'): group = reefs
    else: group = grove
    instance(a,group,group != wreck)
instance(L['salvage'],loot,False)
for a in L['resources']: instance(a,loot)
for a in L['animals']: instance(a,shoals)
for a in L['camp']: instance(a,camp,False)
# Moor the demo raft clear of the shallow reef and inside the beach camera frame.
instance(dict(name='Raft', x=9, y=0, z=-4.5, r=-.86),voyage,False)

# The parent-child pivots mirror the real-time character hierarchy.
hero = obj('探险者 · 总控',None,player)
hero.empty_display_size = .3
hero.location = pos(L['hero'])
hero.rotation_euler.z = L['hero']['r']
parts = {None:hero}
for name in ('Chest','Head','ArmL','ArmR','ForearmL','ForearmR','ThighL','ThighR','ShinL','ShinR'):
    parent = None
    if name == 'Head' or name.startswith('Arm'): parent = 'Chest'
    if name.startswith('Forearm'): parent = 'Arm'+name[-1]
    if name.startswith('Shin'): parent = 'Thigh'+name[-1]
    data, offset = sources[name]
    part = parts[name] = obj(name,data,player)
    part.parent = parts[parent]
    part.location = offset - (sources[parent][1] if parent else V((0,0,0)))
    if name.startswith('Forearm'): part.rotation_euler.x = .105
    if name.startswith('Shin'): part.rotation_euler.x = -.065
    if name.startswith('Arm'): part.rotation_euler.y = .038 if name.endswith('L') else -.038

kit = collection('潜水装备 · 展开后开启可见性',player,5)
for name,joint in [('Mask','Head'),('FlipperL','ShinL'),('FlipperR','ShinR')]:
    data,offset=sources[name]
    wearable=obj(name,data,kit)
    wearable.parent=parts[joint]
    wearable.location=offset-sources[joint][1]
shell = obj('BubbleShell',sources['BubbleShell'][0],kit)
shell.parent = parts['ForearmR']
shell.location = (.025,.058,-.31)
kit.hide_viewport=True
kit.hide_render=True

def painted(name,verts,faces,colors,group,kind=None):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    vertex_colors(mesh,colors)
    material = bpy.data.materials.new(name)
    nt = material.node_tree
    node = nt.nodes.new('ShaderNodeVertexColor')
    node.layer_name = 'Palette'
    node.location = (-490,240)
    bsdf = nt.nodes.get('Principled BSDF')
    nt.links.new(node.outputs['Color'],bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = .87
    if kind == 'water':
        bsdf.inputs['Roughness'].default_value = .21
        bsdf.inputs['IOR'].default_value = 1.333
        back = nt.nodes.new('ShaderNodeNewGeometry')
        back.location = (-790,300)
        opacity = nt.nodes.new('ShaderNodeMath')
        opacity.operation = 'MAXIMUM'
        opacity.location = (-275,150)
        nt.links.new(node.outputs['Alpha'],opacity.inputs[0])
        nt.links.new(back.outputs['Backfacing'],opacity.inputs[1])
        nt.links.new(opacity.outputs[0],bsdf.inputs['Alpha'])
        material.surface_render_method = 'BLENDED'
        tex = nt.nodes.new('ShaderNodeTexNoise')
        tex.location = (-750,-90)
        tex.inputs['Scale'].default_value = 1.42
        tex.inputs['Detail'].default_value = 3
        coords = nt.nodes.new('ShaderNodeTexCoord')
        coords.location = (-960,-100)
        nt.links.new(coords.outputs['Object'],tex.inputs['Vector'])
        bump = nt.nodes.new('ShaderNodeBump')
        bump.location = (-460,-90)
        bump.inputs['Strength'].default_value = .28
        bump.inputs['Distance'].default_value = .094
        nt.links.new(tex.outputs['Fac'],bump.inputs['Height'])
        nt.links.new(bump.outputs['Normal'],bsdf.inputs['Normal'])
    if kind in ('sky','cloud'):
        nt.links.new(node.outputs['Color'],bsdf.inputs['Emission Color'])
        bsdf.inputs['Emission Strength'].default_value = 1.14 if kind=='sky' else .43
        bsdf.inputs['Specular IOR Level'].default_value = 0.
        if kind=='sky':
            nt.links.remove(bsdf.inputs['Base Color'].links[0])
            bsdf.inputs['Base Color'].default_value = (0,0,0,1)
    mesh.materials.append(material)
    ob = obj(name,mesh,group)
    if kind in ('water','cloud','sky'): ob.visible_shadow = False
    if kind in ('cloud','sky'):
        ob.visible_diffuse = ob.visible_glossy = ob.visible_transmission = False
    return ob

# Terrain and sea share exactly the same sampling grid. Sea opacity, foam
# and hue are stored per vertex, so the shore follows the original coastline.
n, step, extent = L['side'],L['step'],L['extent']
sand = rgb('FFE0A1')
wet = rgb('DDA66F')
turf = rgb('91B941')
shade = rgb('49924A')
deep = rgb('19698F')
pool = rgb('16BED1')
surf = rgb('89EDDC')
white = rgb('EBFFFA')
land_v,sea_v,land_c,sea_c = [],[],[],[]
for i,h in enumerate(L['ground']):
    x,z = (i%n)*step-extent,(i//n)*step-extent
    land_v.append((x,-z,h))
    noise = .5*sin(1.36*x+z*.96)+.5*sin(x*.48-z*1.62)
    tint = blend(wet,sand,(h+.13)*2.8)
    if h<0:
        tint = blend(tint,(.23,.58,.48),-h*.24)
        tint = blend(tint,deep,(-h-2.9)*.108)
    else:
        leaf = blend(turf,shade,(h-1)*.15+noise*.35)
        tint = blend(tint,leaf,(h-1.03+noise*.24)*2.4)
    land_c.extend((*[v*(.98+.044*noise+.04*sin(4*x)*sin(3*z)) for v in tint],1.))
    attenuation = min(1.,(extent-max(abs(x),abs(z)))/8.)
    swell = (.041*sin(2.3*x+.8*z+noise)+.017*sin(4.04*z-.85*x+2*noise)+.013*cos(3.5*x+1.3*z))*attenuation
    sea_v.append((x,-z,swell))
    depth = swell-h
    color = blend(surf,pool,depth*.48)
    color = blend(color,deep,(depth-1.64)*.114)
    color = blend(color,white,(.078-abs(depth-.045))/.083)
    color = blend(color,white,(swell-.047)*9*min(1.,max(0.,1.+h*.10)))
    color = blend(deep,color,attenuation)
    opacity = min(1.,.37+.24*max(0,depth)+max(0,.11-abs(depth-.04))*4.6)
    sea_c.extend((*color,opacity))
faces = [(i,i+n,i+n+1,i+1) for i in range(n*(n-1)) if i%n != n-1]
land = painted('主岛与海床',land_v,faces,land_c,ground)
# Extend the ocean surface to the horizon without high-resolution far geometry.
for j in range(4):
    border = [i for i in range(n)] if j==0 else (
        [(n-1)+n*i for i in range(n)] if j==1 else (
        [n*n-1-i for i in range(n)] if j==2 else [n*(n-1)-n*i for i in range(n)]))
    start = len(sea_v)
    for idx in border:
        x,y,h = sea_v[idx]
        sea_v.append((x*4,y*4,0))
        sea_c.extend((*deep,1.))
    for i in range(n-1):
        faces.append((border[i],border[i+1],start+i+1,start+i))
sea = painted('海水 · 深度与潮线',sea_v,faces,sea_c,ocean,'water')
del land_v,sea_v,land_c,sea_c,faces

# Transparent scattering medium adds depth cues in the dive view.
bpy.ops.mesh.primitive_cube_add(size=2,location=(0,0,-10.13))
volume = bpy.context.object
volume.name = '海水 · 水下散射'
volume.scale = (85,85,10)
volume.display_type = 'WIRE'
volume.hide_select = True
for group in list(volume.users_collection):
    group.objects.unlink(volume)
ocean.objects.link(volume)
mat = bpy.data.materials.new('水下散射')
nt = mat.node_tree
nt.nodes.remove(nt.nodes.get('Principled BSDF'))
scatter = nt.nodes.new('ShaderNodeVolumeScatter')
scatter.inputs['Color'].default_value = (.018,.74,.98,1)
scatter.inputs['Density'].default_value = .063
scatter.inputs['Anisotropy'].default_value = .02
scatter.location = (-420,180)
absorb = nt.nodes.new('ShaderNodeVolumeAbsorption')
absorb.location = (-420,-40)
absorb.inputs['Color'].default_value = (.013,.86,.995,1)
absorb.inputs['Density'].default_value = .116
mix = nt.nodes.new('ShaderNodeAddShader')
mix.location = (-120,130)
nt.links.new(scatter.outputs['Volume'],mix.inputs[0])
nt.links.new(absorb.outputs['Volume'],mix.inputs[1])
nt.links.new(mix.outputs[0],nt.nodes.get('Material Output').inputs['Volume'])
volume.data.materials.append(mat)

# Vertex-coloured sky dome. The separate World supplies the soft fill light.
scene.world = bpy.data.worlds.new('海风')
bg = scene.world.node_tree.nodes.get('Background')
bg.inputs[0].default_value = (.51,.69,.92,1)
bg.inputs[1].default_value = .85
sun = obj('午前阳光',bpy.data.lights.new('阳光','SUN'),cams)
sun.data.energy = 3.25
sun.data.color = (1,.935,.786)
sun.data.angle = .046
sun.location = (8,-5,15)
sun.rotation_euler = V((-.57,.42,-1)).to_track_quat('-Z','Y').to_euler()
sv,sf,sc=[],[],[]
bands = [(-.6,'6BC5E0'),(0,'B9EDFD'),(.089,'95DEFA'),(.27,'5DC0F4'),(.68,'328FE0'),(1.2,'2479CE'),(pi/2,'2479CE')]
for j,(a,hue) in enumerate(bands):
    for k in range(60):
        t = k*tau/60
        sv.append((450*cos(a)*cos(t),450*cos(a)*sin(t),450*sin(a)))
        sc.extend((*rgb(hue),1))
        if j:
            i = 60*j+k
            u = 60*j+(k+1)%60
            sf.append((i,u,u-60,i-60))
dome = painted('天空渐层',sv,sf,sc,sky,'sky')
dome.hide_select = True
rng = Random(9217)
cv,cf,cc=[],[],[]
for a,H,width in [(-.56,35,19),(.18,24,17),(.81,39,19),(1.15,14,17),(1.31,38,11),(2.25,32,19),(3.3,32,20),(4.4,34,33)]:
    center = V((sin(a)*180,cos(a)*180,H))
    side = V((cos(a),-sin(a),0))
    for k in range(-3,4):
        offset = k/3
        origin = center+side*width*offset
        r = width*(.58-.35*abs(offset))*rng.uniform(.75,1.25)
        height = r*rng.uniform(.52,1.24)
        start = len(cv)
        for j,(z,rad,hue) in enumerate([(-.06,.67,'A3CDEB'),(.09,1,'D5E9EF'),(.55,.82,'FFFFFF'),(.9,.48,'FFFFFF'),(1,.05,'FFFFFF')]):
            for m in range(9):
                t = m*tau/9
                cv.append(origin+V((r*rad*cos(t),r*rad*sin(t),z*height)))
                cc.extend((*rgb(hue),1))
                if j:
                    i = start+j*9+m
                    b = start+j*9+(m+1)%9
                    cf.append((i-9,b-9,b,i))
        cf.append(tuple(reversed(range(start,start+9))))
        cf.append(tuple(range(start+36,start+45)))
painted('积云',cv,cf,cc,sky,'cloud')

# A line of atmospheric silhouettes sits well beyond the playable islands.
hills,facets,colors = [],[],[]
for j in range(35):
    a = tau*j/35
    for k in range(3):
        t = a + rng.uniform(-.11,.11)
        d = rng.uniform(152,190)
        x,y = sin(t)*d,cos(t)*d
        h = rng.uniform(5,15)*(.42 if .46<t<.74 else .81)
        offset = rng.uniform(-4,4)
        base = len(hills)
        for m,(z,r,hue) in enumerate([(-4,17,'82B5D0'),(.47,11,'75ABCC'),(1.,3,'76A9C9')]):
            for b in range(8):
                u = tau*b/8
                radius = r*rng.uniform(.7,1.3)
                hills.append((x+cos(u)*radius+offset*m/2,y+sin(u)*radius,h*z if m else z))
                colors.extend((*rgb(hue),1))
                if m:
                    i = base+m*8+b
                    v = base+m*8+(b+1)%8
                    facets.append((i-8,v-8,v,i))
        facets.append(tuple(range(base+16,base+24)))
painted('海上远山',hills,facets,colors,sky,'cloud')

# Stylised seabirds gliding in the sea breeze.
wings,edges,colors = [],[],[]
for x,y,z,tilt in [(12,29,8.8,.23),(15,34,9.9,-.16),(17,30,8.1,.41),(19,37,10.6,.1),(21,33,9.9,-.19)]:
    for sign in (-1,1):
        b = len(wings)
        for u,v,w in [(0,-.12,0),(.44,.07,.19),(.94,.16,.074),(.46,-.145,.14),(0,.21,0)]:
            wings.append((x+u*sign,y+v,z+w+tilt*u*sign))
            colors.extend((*rgb('36566B'),1))
        edges.extend([(b,b+1,b+3),(b+1,b+2,b+3),(b,b+4,b+1)])
painted('掠海的鸟群',wings,edges,colors,sky)

# Ember-coloured flame tongues above the firepit.
fire = next(a for a in L['camp'] if a['name']=='Firepit')
fv,ff,fc = [],[],[]
for k in range(9):
    p = pos(fire)+V((sin(k*2.4),cos(k*2.4),0))*(.18 if k else .01)
    b = len(fv)
    top = 1.03 if not k else rng.uniform(.56,.84)
    for m,(h,r,hue) in enumerate([(.23,.1,'FFC03B'),(.42,.095,'FF8C1D'),(top*.75,.055,'FF4C16'),(top,.002,'FC4514')]):
        for j in range(5):
            a = j*tau/5
            fv.append(p+V((r*cos(a)+.038*sin(m*2+k),r*sin(a),h)))
            fc.extend((*rgb(hue),1))
            if m:
                i=b+m*5+j
                v=b+m*5+(j+1)%5
                ff.append((i-5,v-5,v,i))
flame = painted('篝火',fv,ff,fc,camp,'cloud')
flame.data.materials[0].node_tree.nodes.get('Principled BSDF').inputs['Emission Strength'].default_value = 2.5
firelight = obj('火光',bpy.data.lights.new('火光','POINT'),camp)
firelight.location = pos(fire)+V((0,0,.74))
firelight.data.energy = 42
firelight.data.color = (1,.27,.06)
firelight.data.shadow_soft_size = .21

# Fill for the reef close-up, just outside the underwater frame.
fill = obj('珊瑚礁 · 水下补光',bpy.data.lights.new('水下补光','POINT'),cams)
fill.location = (11.8,-.44,-.6)
fill.data.energy = 63
fill.data.color = (.94,1,.91)
fill.data.shadow_soft_size = .62

def camera(name,position,direction,fov):
    ob = obj(name,bpy.data.cameras.new(name),cams)
    ob.location = position
    ob.rotation_euler = V(direction).to_track_quat('-Z','Y').to_euler()
    cam = ob.data
    cam.sensor_fit = 'VERTICAL'
    cam.sensor_height = 24
    cam.lens = 12/tan(radians(fov)*.5)
    cam.clip_end = 800
    cam.passepartout_alpha = 1.
    cam.display_size = .36
    return ob

view = L['camera']
y,p = view['yaw'],view['pitch']
camera('02 · 礁湖潜水',(11.30,-1.6,-1.70),(.12,1,-.23),54)
camera('03 · 营地',(6,-5,3.86),(-7,-5,-2.12),46)
atlas = camera('04 · 群岛鸟瞰',(1,-2,128),(0,0,-1),48)
atlas.data.type = 'ORTHO'
atlas.data.ortho_scale = 132.
scene.camera = camera('01 · 白沙滩',pos(view),(sin(y)*cos(p),cos(y)*cos(p),sin(p)),view['fov'])
for screen in bpy.data.screens:
    if screen.name != 'Layout': continue
    for area in screen.areas:
        if area.type != 'VIEW_3D': continue
        space = area.spaces.active
        space.clip_end = 800
        space.overlay.show_overlays = False
        space.shading.type = 'SOLID'
        space.shading.light = 'STUDIO'
        space.shading.studio_light = 'outdoor.sl'
        space.shading.color_type = 'VERTEX'
        space.shading.show_specular_highlight = False
        space.shading.show_object_outline = False
        space.shading.show_cavity = True
        space.shading.cavity_type = 'WORLD'
        space.shading.cavity_ridge_factor = .32
        space.shading.cavity_valley_factor = 1.18
        space.shading.show_shadows = True
        space.shading.shadow_intensity = .43
        space.region_3d.view_location = (0,0,1.4)
        space.region_3d.view_distance = 6
        space.region_3d.view_perspective = 'CAMERA'
        space.region_3d.view_camera_zoom = 21
bpy.context.view_layer.update()
bpy.ops.object.select_all(action='DESELECT')
bpy.context.view_layer.objects.active = hero
# Store a portable project-relative directory in Blender's file browser.
for screen in bpy.data.screens:
    for area in screen.areas:
        for space in area.spaces:
            if space.type == 'FILE_BROWSER' and space.params:
                space.params.directory = b'//'
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'潮生岛.blend'),compress=True)
print('Scene',len(scene.objects),'objects;',len(bpy.data.meshes),'unique meshes.')
if 'preview' in sys.argv:
    scene.render.resolution_percentage = 55
    scene.cycles.samples = 4
    scene.render.filepath = '/tmp/coralbeach.png'
    bpy.ops.render.render(write_still=True)
