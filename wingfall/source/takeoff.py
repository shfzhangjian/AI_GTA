"""Blender 5.3. Run node source/takeoff.mjs, then blender -b --factory-startup -P source/takeoff.py."""
from pathlib import Path
from math import sin, cos, radians, pi
import json, sys
import bpy
import numpy as np
from mathutils import Vector

root = Path(__file__).resolve().parents[1]
cache = root / 'work' / 'takeoff'
meta = json.loads((cache / 'scene.json').read_text(encoding='utf8'))
keys = meta['keys']
frames, size = len(keys), meta['count']
xyz = np.memmap(cache / 'xyz.bin', dtype='<f4', mode='r', shape=(frames, size, 3))
tris = np.fromfile(cache / 'triangles.bin', dtype='<i4').reshape(-1,3)
colors = np.fromfile(cache / 'colors.bin', dtype='<f4')
assert len(colors) == size*4 and len(keys)==115
preview = '--preview' in sys.argv

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
bpy.context.preferences.edit.keyframe_new_interpolation_type='LINEAR'
sc = bpy.context.scene
sc.name = 'WINGFALL V  /  Ramp to freeflight'
sc.unit_settings.system='METRIC'
sc.frame_start,sc.frame_end=1,frames
sc.render.fps = meta['fps']
sc.render.resolution_x, sc.render.resolution_y = 1920,1080
sc.render.resolution_percentage=100
sc.render.image_settings.file_format='PNG'
sc.render.filepath='//../work/takeoff/render/'
sc.render.engine='CYCLES'
sc.cycles.samples=32
sc.cycles.use_denoising=True
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'

def group(name):
    col=bpy.data.collections.new(name)
    sc.collection.children.link(col)
    return col

def add(name, data, collection):
    o=bpy.data.objects.new(name,data)
    collection.objects.link(o)
    return o

def attributes(mesh,values,domain):
    col=mesh.color_attributes.new(name='Color',type='FLOAT_COLOR',domain=domain)
    col.data.foreach_set('color',values.ravel())
    mesh.color_attributes.active_color=col
    mesh.update()

# One topology for all 115 deformations. Each face retains the original
# ripstop, carbon, alloy or visor finish, with linear vertex colors.
cast=group('01  /  Athlete')
mesh=bpy.data.meshes.new('Falcon  /  Pressure cells and suit')
mesh.from_pydata(xyz[0].tolist(), [], tris.tolist())
mesh.update()
actor=add('Falcon  /  Exit performance',mesh,cast)
for info in meta['materials']:
    m=bpy.data.materials.new(info['name'])
    m.use_nodes=True
    node=m.node_tree.nodes.get('Principled BSDF')
    node.inputs['Metallic'].default_value=info['metallic']
    node.inputs['Roughness'].default_value=info['roughness']
    paint=m.node_tree.nodes.new('ShaderNodeVertexColor')
    paint.layer_name='Color'
    paint.location=(-420,240)
    m.node_tree.links.new(paint.outputs['Color'],node.inputs['Base Color'])
    mesh.materials.append(m)
parts=np.empty(len(tris),dtype=np.int32)
start=0
for item in meta['groups']:
    grp=actor.vertex_groups.new(name=item['name'])
    grp.add(list(range(item['first'],item['first']+item['length'])),1.0,'REPLACE')
    parts[start:start+item['faces']]=item['material']
    start+=item['faces']
assert start==len(tris)
mesh.polygons.foreach_set('material_index',parts)
mesh.polygons.foreach_set('use_smooth',np.ones(len(tris),dtype=np.bool_))
attributes(mesh,colors,'POINT')
for index,key in enumerate(keys):
    pose=actor.shape_key_add(name='Frame %03d  /  %+.3f s'%(index+1,key['time']),from_mix=False)
    if not index:
        shape=mesh.shape_keys
        shape.use_relative=False
        shape.name='Aircraft exit  /  24 fps'
    pose.data.foreach_set('co',xyz[index].ravel())
    pose.interpolation='KEY_LINEAR'
    actor.location=key['position']
    actor.keyframe_insert('location',frame=index+1)
for i in [0,frames-1]:
    shape.eval_time=shape.key_blocks[i].frame
    shape.keyframe_insert('eval_time',frame=i+1)
shape.animation_data.action.name='Falcon  /  Cloth and joint deformation'
actor.animation_data.action.name='Falcon  /  Motion relative to aircraft'
assert abs(shape.key_blocks[-1].frame-10*(frames-1))<.01
actor['Notes']='Absolute shape keys, sampled directly from the game. Location is relative to the plane.'
actor['Time of toe release']=46.6

# The GLB importer converts the game's Y-up coordinate system to Blender.
# Parent all pieces to the 180-degree aircraft heading, with the ramp lip at zero.
ship=group('02  /  WF-07')
plane=add('WF-07  /  Aircraft origin',None,ship)
plane.rotation_euler.z=pi
bpy.ops.import_scene.gltf(filepath=str(root/'assets'/'plane.glb'))
for obj in list(bpy.context.selected_objects):
    if obj.type!='MESH' or obj==actor: continue
    for col in list(obj.users_collection):
        col.objects.unlink(obj)
    ship.objects.link(obj)
    obj.parent=plane
    # Keep the aircraft colors visible even in the fast solid viewport.
    matcols=np.array([list(m.diffuse_color) for m in obj.data.materials],dtype=np.float32)
    paint=np.ones((len(obj.data.loops),4),dtype=np.float32)
    for face in obj.data.polygons:
        paint[face.loop_start:face.loop_start+face.loop_total]=matcols[face.material_index]
    attributes(obj.data,paint,'CORNER')
    if obj.name in ['RotorL','RotorR']:
        obj.rotation_mode='XYZ'
        for i in [0,frames-1]:
            t=keys[i]['time']
            obj.rotation_euler.y=94.1*t if obj.name=='RotorL' else -93.8*t-.24
            obj.keyframe_insert('rotation_euler',index=1,frame=i+1)
assert len(ship.objects)>=5

light_group=group('03  /  Cabin and daylight')
def lamp(name,kind,power,color,location,radius):
    data=bpy.data.lights.new(name,kind)
    data.energy=power
    data.color=color
    obj=add(name,data,light_group)
    obj.location=location
    if kind=='SUN':
        obj.rotation_euler=(-obj.location).to_track_quat('-Z','Y').to_euler()
        data.angle=radius
    else:
        data.shadow_soft_size=radius

lamp('Sun  /  Above cloud', 'SUN',3.8,(1,.83,.67),(-8,4,11),.055)
lamp('Cabin  /  Cold','POINT',88,(.50,.83,1),(.62,4.64,2.27),.35)
lamp('Ramp  /  Hot','POINT',71,(1,.25,.06),(-1.08,2.87,2.11),.21)
world=bpy.data.worlds.new('Alpine daylight')
sc.world=world
world.use_nodes=True
ns=world.node_tree.nodes
bg=ns.get('Background')
bg.inputs['Strength'].default_value=.8
env=ns.new('ShaderNodeTexEnvironment')
env.image=bpy.data.images.load(str(root/'assets'/'kloofendal_48d_partly_cloudy_puresky_hdri.hdr'))
env.image.pack()
env.location=(-430,210)
world.node_tree.links.new(env.outputs[0],bg.inputs['Color'])

# Three cameras stay relative to the aircraft. The camera on the starboard
# side clears the near hydraulic strut just before final toe release.
cams=group('04  /  Editorial cameras')
def shot(label,first,last,pose):
    data=bpy.data.cameras.new(label)
    data.sensor_width=36
    data.clip_start=.025
    data.passepartout_alpha=1
    ob=add('CAM_'+label,data,cams)
    ob.rotation_mode='QUATERNION'
    last_q=None
    for i in range(first,last+1):
        key=keys[i-1]
        p=Vector(key['position'])
        u=(i-first)/(last-first)
        eye,focus,lens=pose(u)
        ob.location=p+Vector(eye)
        q=(p+Vector(focus)-ob.location).to_track_quat('-Z','Y')
        if last_q is not None and last_q.dot(q)<0:q.negate()
        ob.rotation_quaternion=q
        last_q=q
        ob.keyframe_insert('location',frame=i)
        ob.keyframe_insert('rotation_quaternion',frame=i)
        data.lens=lens
        data.keyframe_insert('lens',frame=i)
    marker=sc.timeline_markers.new(label,frame=first)
    marker.camera=ob
    return ob

def cabin(u):
    return ((.32-.51*u,2.65-.14*u,.46-.32*u),(0,-.13,.018-.08*u),22.6)
def ramp(u):
    return ((3.29,.054-.71*u,.074-1.15*u),(.0,.0,-.056+.36*u*u),25.1)
def air(u):
    # The view crests as the leg wing fills. Keep the near arm from
    # eclipsing the trailing arm and show the staggered knee extension.
    f=min(1,u/.695)
    overhead=f*f*(3-2*f)
    a=1.28-2.33*u
    d=3.73+.21*sin(u*pi)-.35*u
    return ((sin(a)*d,-cos(a)*d,-1.0+3.59*overhead),(.0,.0,.14*(1-u)),29.+5*u)
sc.camera=shot('01_Cabin',1,43,cabin)
shot('02_Push',44,61,ramp)
shot('03_Twist',62,frames,air)
for frame,label in [(16,'Stride'),(37,'Plant'),(47,'Airborne'),(59,'Gather'),(67,'Inversion'),(74,'Arms'),(84,'Extension'),(93,'Inflated')]:
    sc.timeline_markers.new(label,frame=frame)

def shade(shading):
    shading.light='STUDIO'
    shading.studio_light='outdoor.sl'
    shading.color_type='VERTEX'
    shading.show_cavity=True
    shading.cavity_type='WORLD'
    shading.cavity_ridge_factor=.6
    shading.cavity_valley_factor=1.2
    shading.show_specular_highlight=True
    shading.background_type='VIEWPORT'
    shading.background_color=(.34,.52,.78)
shade(sc.display.shading)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type!='VIEW_3D': continue
        space=area.spaces.active
        space.shading.type='SOLID'
        shade(space.shading)
        space.overlay.show_overlays=False
        space.region_3d.view_perspective='CAMERA'
        space.region_3d.view_camera_zoom=7
        space.region_3d.view_distance=5.7
        space.region_3d.view_location=(0,1,1)
        space.use_local_camera=False

bpy.ops.object.select_all(action='DESELECT')
actor.select_set(True)
bpy.context.view_layer.objects.active=actor
for action in bpy.data.actions:
    for layer in action.layers:
        for strip in layer.strips:
            for bag in strip.channelbags:
                for curve in bag.fcurves:
                    for key in curve.keyframe_points:
                        key.interpolation='LINEAR'
                    curve.update()
for frame in [1,20,44,47,61,62,80,95,115]:
    sc.frame_set(frame)
    print('Rig check',frame,shape.eval_time,sc.camera.name)
    assert abs(shape.eval_time-10*(frame-1))<.1
    assert sc.camera.name.startswith('CAM_0'+str(1 if frame<44 else 2 if frame<62 else 3))
    evaluated=actor.evaluated_get(bpy.context.evaluated_depsgraph_get())
    data=np.empty(size*3,dtype=np.float32)
    evaluated.data.vertices.foreach_get('co',data)
    assert np.max(np.abs(data-xyz[frame-1].ravel()))<.0001
    if max(abs(actor.location[k]-keys[frame-1]['position'][k]) for k in range(3))>.0001:
        raise ValueError('Location mismatch')
sc.frame_set(1)
if preview:
    sc.render.engine='BLENDER_WORKBENCH'
    sc.render.resolution_percentage=30
    for i in [1,23,42,44,48,52,61,62,72,80,98,115]:
        sc.frame_set(i)
        sc.render.filepath=str(cache/('check%03d.png'%i))
        bpy.ops.render.render(write_still=True)
else:
    bpy.ops.wm.save_as_mainfile(filepath=str(root/'source'/'takeoff.blend'),compress=True)
