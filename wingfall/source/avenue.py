"""Rebuild the two game monuments for editing in Blender 5.3."""
from pathlib import Path
import json, math
import bpy
from mathutils import Vector
import numpy as np

root = Path(__file__).resolve().parent.parent
cache = root / 'work' / 'avenue'
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = 'WINGFALL IV | La traversée'
scene.unit_settings.system = 'METRIC'
scene.render.resolution_x = 1920
scene.render.resolution_y = 1080
scene.render.resolution_percentage = 100
scene.world = bpy.data.worlds.new('Daylight')
scene.world.color = (.48,.62,.79)
scene.render.engine = 'CYCLES'
scene.cycles.samples = 12
scene.cycles.use_denoising = True
scene.render.fps = 24
scene.frame_end = 240

for j,record in enumerate(json.loads((cache/'shapes.json').read_text())):
    n = record['count']
    # Weld coincident face corners within each independent architectural part.
    v, reverse = np.unique(np.array(record['vertices']).reshape((-1,3)).round(6),axis=0,return_inverse=True)
    f = reverse.reshape(-1)[record['faces']].reshape((-1,3))
    matrices = np.fromfile(cache/f'{j}.bin',dtype='<f4').reshape((n,4,4))
    colours = np.fromfile(cache/f'{j}.rgb',dtype='<f4').reshape((n,3))
    pts = np.matmul(v, matrices[:,:3,:3]) + matrices[:,3:4,:3]
    pts = pts[:,:,[0,2,1]]
    pts[:,:,1] *= -1
    faces = np.arange(n)[:,None,None]*len(v)+f[None,:,:]
    name = ('Ironwork','Masonry','Sculptures')[j]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(pts.reshape((-1,3)).tolist(),[],faces.reshape((-1,3)).tolist())
    mesh.update()
    assert not mesh.validate(verbose=False)
    channel = mesh.color_attributes.new(name='Finish', type='FLOAT_COLOR', domain='POINT')
    rgba = np.ones((n,len(v),4),dtype=np.float32)
    rgba[:,:,:3] = colours[:,None,:]
    channel.data.foreach_set('color',rgba.reshape(-1))
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.diffuse_color = tuple(colours.mean(axis=0))+(1,)
    nodes = mat.node_tree.nodes
    shader = nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value = .62 if record['metal'] else .85
    shader.inputs['Metallic'].default_value = .32 if record['metal'] else .02
    colour = nodes.new('ShaderNodeVertexColor')
    colour.layer_name = channel.name
    colour.location = (-510,320)
    mat.node_tree.links.new(colour.outputs[0],shader.inputs['Base Color'])
    mesh.materials.append(mat)
    obj = bpy.data.objects.new(record['name']+' | '+name,mesh)
    scene.collection.objects.link(obj)
    obj.location.y = record['offset']
    obj['part_count'] = n
    print(obj.name,n,len(mesh.vertices),len(mesh.polygons))

bpy.ops.mesh.primitive_plane_add(size=2,location=(0,110,-.032))
floor=bpy.context.object
floor.name='Plaza | datum'
floor.scale=(171,315,1)
mat=bpy.data.materials.new('Limestone paving')
mat.diffuse_color=(.51,.49,.46,1)
floor.data.materials.append(mat)
bpy.ops.object.light_add(type='SUN',location=(-95,45,105))
sun=bpy.context.object
sun.data.energy=3.4
sun.data.angle=.036
sun.rotation_euler=Vector((1,-.49,-.91)).to_track_quat('-Z','Y').to_euler()
sun.data.color=(1,.85,.68)
def camera(name,where,target,lens):
    bpy.ops.object.camera_add(location=where)
    obj=bpy.context.object
    obj.name=name
    obj.data.lens=lens
    obj.data.clip_end=2500
    obj.rotation_euler=(Vector(target)-Vector(where)).to_track_quat('-Z','Y').to_euler()
    return obj
tower=camera('01 | Tour Eiffel',(248,-325,156),(0,0,151),21)
arc=camera('02 | Arc de Triomphe',(-34,139,19),(0,220,24),26)
fly=camera('03 | Avenue',(0,-152,48),(0,20,13),16)
for frame,y,z,pitch in [(1,-152,48,73),(62,-60,25,81),(107,1,16,88),(154,77,6,92),(204,158,12,92),(240,227,14,88)]:
    fly.location=(0,y,z)
    fly.rotation_euler=(math.radians(pitch),0,0)
    fly.keyframe_insert(data_path='location',frame=frame)
    fly.keyframe_insert(data_path='rotation_euler',frame=frame)
scene.camera=fly
scene.frame_set(96)
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        sp=area.spaces.active
        sp.clip_end=2800
        sp.shading.color_type='VERTEX'
        sp.shading.show_cavity=True
        sp.region_3d.view_perspective='CAMERA'
        sp.region_3d.view_distance=120
        sp.overlay.show_overlays=False
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.wm.save_as_mainfile(filepath=str(root/'source'/'avenue.blend'),compress=True)
