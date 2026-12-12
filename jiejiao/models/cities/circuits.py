"""Load a single exported street race, validate the game transforms and write
a self-contained Blender 5.3 scene. Called by tools/exportCities.mjs.
"""
from pathlib import Path
from mathutils import Vector
from math import tan,radians
import bpy,sys,struct,json,collections

tmp,out=[Path(a) for a in sys.argv[sys.argv.index('--')+1:]]
cfg=json.loads((tmp/'scene.json').read_text(encoding='utf8'))
model=tmp/'scene.glb'
sky=tmp/'sky.png'
title=cfg['name']+'·'+cfg['title']
assert out.name==title+'.blend'
def blender_coord(pos):return Vector((pos[0],-pos[2],pos[1]))
with model.open('rb') as f:
    magic,version,total,length,typ=struct.unpack('<4sIII4s',f.read(20))
    assert magic==b'glTF' and version==2 and total==model.stat().st_size
    gltf=json.loads(f.read(length))
    size,typ=struct.unpack('<I4s',f.read(8))
    assert typ==b'BIN\0'
    off=f.tell()
    sizes=[]
    for item in gltf['images']:
        view=gltf['bufferViews'][item['bufferView']]
        assert item['mimeType']=='image/png'
        f.seek(off+view.get('byteOffset',0)+16)
        sizes.append(struct.unpack('>II',f.read(8)))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
sc=bpy.context.scene
sc.name='街坊飞车 · '+title
sc.unit_settings.system='METRIC'
sc.unit_settings.length_unit='METERS'
bpy.ops.import_scene.gltf(filepath=str(model),import_scene_as_collection=False,
    import_pack_images=True,import_shading='NORMALS',merge_vertices=False,import_select_created_objects=False)
objects=bpy.data.objects
assert len(gltf['meshes'])==len(bpy.data.meshes)
assert len(gltf['nodes'])==len(objects)
assert collections.Counter(i.size[:] for i in bpy.data.images)==collections.Counter(sizes)
assert all(i.packed_file for i in bpy.data.images)
def collection(name,parent=None):
    data=bpy.data.collections.new(name)
    (parent or sc.collection).children.link(data)
    return data
def move(obj,coll):
    others=obj.users_collection
    coll.objects.link(obj)
    for c in others:c.objects.unlink(obj)
def grouped(empty,coll,origin=None):
    children=list(empty.children)
    move(empty,coll)
    empty.empty_display_size=.31
    for obj in children:
        move(obj,coll)
        if origin is not None:obj.location-=origin
    if origin is not None:empty.location=origin
    return children
rig=collection('01 · 照明与双机位')
vehicles=collection('02 · 起跑车队')
items=collection('03 · 盲盒、加速带与跳台')
hazard=collection('04 · 路面障碍 · '+cfg['obstacle'])
road=collection('05 · '+cfg['title'])
street=collection('06 · 商铺、绿化和观众')
city=collection('07 · 城市与地标')
terrain=collection('08 · 地形与水面')
grouped(objects['Course'],road)
grouped(objects['Street'],street)
grouped(objects['City'],city)
grouped(objects['Terrain'],terrain)
assert ('Water' in objects)==cfg['water']
assert 'Ground' in objects and 'Finish' in objects
surface=objects['Asphalt']
size=surface.dimensions
assert min(size.x,size.y)>240 and abs(size.z-cfg['maxGrade'])<.025,(size,cfg['maxGrade'])
# The ice track in the game multiplies its base texture by RGB values over
# 1.0, which ordinary glTF baseColorFactor cannot reliably carry.
if max(cfg['tint'])>1.0:
    nt=surface.active_material.node_tree
    bs=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
    tex=next(n for n in nt.nodes if n.type=='TEX_IMAGE')
    mix=nt.nodes.new('ShaderNodeVectorMath')
    mix.operation='MULTIPLY'
    mix.inputs[1].default_value=cfg['tint']
    mix.location=bs.location+Vector((-237,-44))
    nt.links.new(tex.outputs['Color'],mix.inputs[0])
    nt.links.new(mix.outputs[0],bs.inputs['Base Color'])
bonuses=grouped(objects['Bonuses'],items)
assert len(bonuses)>=2*cfg['boxes']+cfg['pads']
obstacles=grouped(objects['Hazards'],hazard)
assert len(obstacles)==len(cfg['hazards'])==5
for j,location in enumerate(cfg['hazards']):
    obj=objects['Obstacle_'+str(j)]
    delta=obj.location-blender_coord(location)
    assert abs(delta.length-1)<.003 and delta.z>.85,(j,delta)
    obj.name=cfg['obstacle']+' %02d'%(j+1)
assert cfg['racers'][0]['id']==cfg['id'] and len(cfg['racers'])==6
for j,entry in enumerate(cfg['racers']):
    key=entry['id']
    pivot=objects['Racer_'+key]
    origin=blender_coord(entry['position'])
    children=grouped(pivot,collection('%02d · %s'%(j+1,entry['title']),vehicles),origin)
    assert sum(o.name.startswith('Wheel') for o in children)==entry['wheels']
    bpy.context.view_layer.update()
    corners=[o.matrix_world@Vector(c) for o in children for c in o.bound_box]
    extent=Vector(max(v[a] for v in corners)-min(v[a] for v in corners) for a in range(3))
    expected=blender_coord(entry['size']);expected.y*=-1
    assert (extent-expected).length<.02,(key,extent,expected)
    assert abs(min(v[2] for v in corners)-origin.z)<.08
    pivot['车型']=entry['title']
    pivot['起跑位']=j+1
# The exact procedural panorama and light direction active when the race starts.
world=bpy.data.worlds.new(cfg['name']+' · 天空')
sc.world=world
world.use_nodes=True
nt=world.node_tree
nt.nodes.clear()
def node(kind,x,y):
    n=nt.nodes.new('ShaderNode'+kind)
    n.location=(x,y)
    return n
skytex=node('TexEnvironment',-680,240)
skytex.image=bpy.data.images.load(str(sky))
skytex.image.pack()
skytex.image.name=cfg['name']+' · 天空全景'
assert skytex.image.size[:]==(4096,1536)
bg=node('Background',-155,240)
sink=node('OutputWorld',90,240)
path=node('LightPath',-680,-85)
power=node('Math',-425,-18)
power.operation='MULTIPLY_ADD'
power.inputs[1].default_value=1.21*cfg['sky']-1.93
power.inputs[2].default_value=1.93
nt.links.new(path.outputs['Is Camera Ray'],power.inputs[0])
nt.links.new(power.outputs[0],bg.inputs['Strength'])
nt.links.new(skytex.outputs['Color'],bg.inputs['Color'])
nt.links.new(bg.outputs[0],sink.inputs['Surface'])
sun=bpy.data.lights.new('日光','SUN')
sun.energy=3.05
sun.color=cfg['color']
sun.angle=radians(2.75)
light=bpy.data.objects.new(cfg['name']+' · 日光',sun)
rig.objects.link(light)
light.location=blender_coord(cfg['sun'])
light.rotation_euler=(-light.location).to_track_quat('-Z','Y').to_euler()
def camera(name,eye,direction,frame,ortho=None):
    cam=bpy.data.cameras.new(name)
    obj=bpy.data.objects.new(name,cam)
    rig.objects.link(obj)
    obj.location=eye
    obj.rotation_euler=direction.to_track_quat('-Z','Y').to_euler()
    cam.clip_start=.1
    cam.clip_end=2600
    cam.display_size=1
    if ortho:
        cam.type='ORTHO'
        cam.ortho_scale=ortho
    else:
        cam.sensor_fit='VERTICAL'
        cam.lens=cam.sensor_height/(2*tan(radians(cfg['fov'])*.5))
    marker=sc.timeline_markers.new(name,frame=frame)
    marker.camera=obj
    return obj
eye=blender_coord(cfg['eye'])
direction=blender_coord(cfg['dir'])
chase=camera('01 · 起跑跟车',eye,direction,1)
center=surface.matrix_world@sum((Vector(c) for c in surface.bound_box),Vector())*.125
delta=Vector((77,0,816))
span=max(size.y+68,(size.x+65)*16/9)
above=camera('02 · 赛道鸟瞰',center+delta,-delta,2,span)
sc.frame_start=1
sc.frame_end=2
sc.frame_set(1)
sc.camera=chase
sc['视角']='第 1 帧跟车，第 2 帧鸟瞰'
sc['赛道']=title
sc['单圈长度（米）']=round(cfg['length'],3)
sc['路面高差（米）']=round(size.z,3)
sc['专车']=cfg['racers'][0]['title']
sc.render.engine='CYCLES'
sc.cycles.samples=28
sc.cycles.max_bounces=4
sc.cycles.use_denoising=True
sc.view_settings.view_transform='Khronos PBR Neutral'
sc.view_settings.exposure=-.38
sc.render.resolution_x=1920
sc.render.resolution_y=1080
sc.render.resolution_percentage=100
sc.render.filepath='//renders/'+title+'-'
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        view=area.spaces.active
        view.clip_start=.1
        view.clip_end=2600
        view.overlay.show_overlays=False
        view.shading.color_type='TEXTURE'
        view.shading.type='SOLID'
        view.region_3d.view_perspective='CAMERA'
        view.region_3d.view_camera_zoom=8.0
        view.region_3d.view_location=eye+direction*16
        view.region_3d.view_distance=18
bpy.context.view_layer.update()
assert len(bpy.data.images)==len(sizes)+1 and all(i.packed_file for i in bpy.data.images)
for i,img in enumerate(bpy.data.images):
    img.filepath_raw='//packed/'+cfg['id']+'-%03d.png'%i
assert all(i.packed_file for i in bpy.data.images)
bpy.ops.wm.save_as_mainfile(filepath=str(out),compress=True)
print('CIRCUIT',cfg['id'],title,'length',round(cfg['length'],1),'extent',tuple(round(d,2) for d in size),'objects',len(objects),'images',len(bpy.data.images),'water',cfg['water'])
