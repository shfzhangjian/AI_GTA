import os,sys,json,random
from math import radians,pi
import bpy
from mathutils import Vector
ROOT=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,ROOT)
import kit, streets
kit.init()
streets.generate()
if '--streets' not in sys.argv:
    import skyline,civic
    skyline.generate()
    civic.generate()
kit.export(os.path.join(ROOT,'..','assets','city.bin'))
if '--streets' in sys.argv:
    sys.exit(0)
for i,obj in enumerate(kit.assets.values()):
    obj.location=((i%9-4)*100,(i//9+10)*100,0)
kit.library.hide_render=True
kit.library.hide_viewport=True
scene=bpy.context.scene
city=bpy.data.collections.new("02 • 澜江市 / 建筑与街道")
scene.collection.children.link(city)
land=bpy.data.collections.new("03 • 澜江与市郊")
scene.collection.children.link(land)

def add(name,x,y,a=0,scale=1,target=city):
    ref=kit.assets[name]
    ob=bpy.data.objects.new(name,ref.data)
    ob.location=(x,y,0)
    ob.rotation_euler.z=a
    ob.scale=(1,1,scale)
    target.objects.link(ob)
    return ob
def solid(name,x,y,z,w,d,h,c):
    bpy.ops.mesh.primitive_cube_add(location=(x,y,z))
    ob=bpy.context.object
    ob.name=name
    ob.dimensions=(w,d,h)
    ob.data.materials.append(kit.mat(c))
    return ob

data=json.load(open(os.path.join(ROOT,'layout.json'),encoding='utf-8-sig'))
random.seed(20)
for i,o in enumerate(data):
    x=(i%28-13.5)*42
    y=(13.5-i//28)*42
    if o:
        add(o['name'],x,y,o['angle']*pi/2,o['scale'])
        if o['stays']:add('stays',x,y)
        if o['name'] in ('rd10','rd5') and random.random()<.65:
            r=o['name']=='rd10'
            add('car'+str(i%8),x+(0 if r else 2.7),y+(2.7 if r else 0),r*pi/2)
    elif i//28 not in (18,19,20):
        if random.random()<.52:
            for k in range(random.randint(2,9)):
                s=random.uniform(1,2.2)
                tree=add('oak'+str(k%9),x+random.uniform(-18,18),y+random.uniform(-18,18),random.random()*pi,1,land)
                tree.scale=(s,s,s)

solid('江北',0,1431,-6,3600,3198,11.97,'#8dad60')
solid('江南',0,-1793,-6,3600,2998,11.97,'#92b467')
solid('澜江',0,-231,-5.6,3600,126,1.3,'g#358597')
for y in [-169,-293]:
    solid('滨江堤岸',0,y,-3,3600,2.1,6.21,'#c4bba4')

for x,y,d in [(92,-245,pi/2),(-156,-215,-pi/2),(372,-216,-pi/2)]:
    boat=add('ferry',x,y,d)
    boat.location.z=-4.95

def surface(code,scale,bump,accent):
    mat=kit.mat(code)
    nodes=mat.node_tree.nodes
    link=mat.node_tree.links.new
    shader=nodes.get('Principled BSDF')
    pos=nodes.new('ShaderNodeNewGeometry')
    pos.location=(-1130,150)
    noise=nodes.new('ShaderNodeTexNoise')
    noise.location=(-870,150)
    noise.inputs['Scale'].default_value=scale
    noise.inputs['Detail'].default_value=6.
    link(pos.outputs['Position'],noise.inputs['Vector'])
    relief=nodes.new('ShaderNodeBump')
    relief.location=(-470,-215)
    relief.inputs['Distance'].default_value=bump
    relief.inputs['Strength'].default_value=.51
    link(noise.outputs['Fac'],relief.inputs['Height'])
    link(relief.outputs['Normal'],shader.inputs['Normal'])
    gradient=nodes.new('ShaderNodeValToRGB')
    gradient.location=(-580,170)
    gradient.color_ramp.elements[0].color=kit.mat(accent).diffuse_color
    gradient.color_ramp.elements[1].color=mat.diffuse_color
    gradient.color_ramp.elements[0].position=.19
    gradient.color_ramp.elements[1].position=.75
    link(noise.outputs['Fac'],gradient.inputs['Fac'])
    link(gradient.outputs['Color'],shader.inputs['Base Color'])
surface('g#358597',.84,.34,'#146575')
surface('#8dad60',.027,.58,'#577841')
surface('#92b467',.027,.58,'#63834c')
world=bpy.data.worlds.new('晴空')
world.color=(.37,.55,.74)
if not world.node_tree:world.use_nodes=True
world.node_tree.nodes.get('Background').inputs['Color'].default_value=(.55,.7,.87,1)
scene.world=world
bpy.ops.object.light_add(type='SUN',location=(-230,-500,500))
light=bpy.context.object
light.rotation_euler=(radians(25),radians(-34),radians(-15))
light.data.energy=3.25
light.data.angle=radians(4)
bpy.ops.object.camera_add(location=(255,-480,312))
cam=bpy.context.object
cam.rotation_euler=(Vector((0,-33,15))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.clip_end=4000
cam.data.lens=32
scene.camera=cam
scene.render.engine='CYCLES'
scene.cycles.samples=12
scene.render.resolution_x=1920
scene.render.resolution_y=1080
scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX'
scene.view_settings.exposure=.18
scene.view_settings.look='AgX - Medium High Contrast'
for ob in bpy.context.selected_objects:ob.select_set(False)
bpy.context.view_layer.objects.active=None
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            s=area.spaces.active
            s.clip_end=5000
            s.clip_start=.35
            s.region_3d.view_perspective='CAMERA'
            s.region_3d.view_camera_zoom=11
            s.region_3d.view_distance=580
            s.shading.type='SOLID'
            s.shading.color_type='MATERIAL'
            s.shading.light='STUDIO'
            s.shading.show_cavity=True
            s.shading.cavity_ridge_factor=.42
            s.shading.cavity_valley_factor=.35
            s.shading.curvature_ridge_factor=.5
            s.shading.curvature_valley_factor=.36
            s.shading.cavity_type='BOTH'
            s.shading.show_shadows=True
            s.shading.shadow_intensity=.32
            s.overlay.show_overlays=False
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(os.path.join(ROOT,'..','澜江市.blend')),compress=True)
