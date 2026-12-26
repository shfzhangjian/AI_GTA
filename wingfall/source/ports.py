"""Build three editable city studies after running node source/ports.mjs."""
from pathlib import Path
import json
import bpy
import numpy as np
from mathutils import Matrix, Vector

out = Path(__file__).resolve().parent
cache = out.parent / 'work' / 'ports6'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
basis = Matrix(((1,0,0,0), (0,0,-1,0), (0,1,0,0), (0,0,0,1)))
origin = Matrix.Translation((-36,-5500,-198))
box = np.array([(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),
                (-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)], dtype=np.float32) * .5
quads = np.array([(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])

def surface(part):
    kind = part['type']
    mat = bpy.data.materials.new(kind)
    mat.use_nodes = True
    tree = mat.node_tree
    shader = tree.nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value = dict(Water=.075, Facades=.19).get(kind,.42)
    shader.inputs['Metallic'].default_value = .4 if kind in ('Facades','Water') else .15
    if kind == 'Water':
        shader.inputs['Base Color'].default_value = (.005,.056,.11,1)
        return mat
    if kind == 'Signs':
        tex = tree.nodes.new('ShaderNodeTexImage')
        tex.image = bpy.data.images.load(str(cache / part['image']))
        tex.image.pack()
    else:
        tex = tree.nodes.new('ShaderNodeVertexColor')
        tex.layer_name = 'Paint'
    tex.location = (-460,100)
    tree.links.new(tex.outputs[0], shader.inputs['Base Color'])
    if kind in ('Lighting','Signs','Facades'):
        tree.links.new(tex.outputs[0], shader.inputs['Emission Color'])
        shader.inputs['Emission Strength'].default_value = part.get('strength', 1.3 if kind=='Signs' else .16)
    return mat

def make_mesh(part, parent, group):
    kind = part['type']
    colour = part.get('rgb')
    if 'matrices' in part:
        m = np.asarray(part['matrices']).reshape(-1,4,4).transpose(0,2,1)
        xyz = (box @ m[:,:3,:3].transpose(0,2,1) + m[:,None,:3,3]).reshape(-1,3)
        colour = np.repeat(np.asarray(colour).reshape(-1,3),8,axis=0)
        faces = (quads[None,:,:]+8*np.arange(len(m))[:,None,None]).reshape(-1,4)
    else:
        xyz = np.asarray(part['xyz']).reshape(-1,3)
        if part.get('matrix'):
            m = np.array(part['matrix']).reshape(4,4).T
            xyz = xyz @ m[:3,:3].T + m[:3,3]
        faces = np.asarray(part['indices']).reshape(-1,3)
        faces = faces[faces[:,1]!=faces[:,2]]
    xyz = xyz[:,[0,2,1]] * (1,-1,1)
    assert np.isfinite(xyz).all()
    mesh = bpy.data.meshes.new(kind)
    mesh.from_pydata(xyz.tolist(), [], faces.tolist())
    mesh.update()
    if colour is not None:
        paint = mesh.color_attributes.new(name='Paint', type='FLOAT_COLOR', domain='POINT')
        rgba = np.ones((len(xyz),4), dtype=np.float32)
        rgba[:,:3] = np.asarray(colour).reshape(-1,3)
        paint.data.foreach_set('color', rgba.ravel())
    if 'uv' in part:
        layer = mesh.uv_layers.new(name='UVMap')
        coords = np.asarray(part['uv'],dtype=np.float32).reshape(-1,2)
        layer.data.foreach_set('uv',coords[faces.ravel()].ravel())
    obj = bpy.data.objects.new(kind, mesh)
    group.objects.link(obj)
    obj.parent = parent
    mesh.materials.append(surface(part))

def study(scene, name, data):
    scene.name = name
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 16
    scene.render.fps = 24
    scene.frame_end = len(data['camera'])
    scene.unit_settings.system = 'METRIC'
    scene.world = bpy.data.worlds.new(name)
    gold = data['weather']=='dusk'
    scene.world.color = (.46,.23,.12) if gold else (.02,.038,.11)
    scene.render.resolution_x,scene.render.resolution_y = 1920,1080
    for record in data['list']:
        label = record['name']
        group = bpy.data.collections.new(label)
        scene.collection.children.link(group)
        parent = bpy.data.objects.new(label,None)
        group.objects.link(parent)
        parent.rotation_mode = 'QUATERNION'
        for i,values in enumerate(record['frames'],1):
            m = Matrix(np.array(values).reshape(4,4).T.tolist())
            parent.matrix_world = origin @ basis @ m @ basis.inverted()
            if len(record['frames'])>1:
                parent.keyframe_insert(data_path='location',frame=i)
                parent.keyframe_insert(data_path='rotation_quaternion',frame=i)
        for part in record['meshes']:
            make_mesh(part,parent,group)
    sun = bpy.data.lights.new('Key','SUN')
    sun.energy = 3.1 if gold else .61
    sun.color = (1,.66,.38) if gold else (.34,.59,1)
    light = bpy.data.objects.new('Key',sun)
    light.rotation_euler = Vector((.46,-.74,-.46)).to_track_quat('-Z','Y').to_euler()
    scene.collection.objects.link(light)
    def cam(title,position,focus,lens):
        obj = bpy.data.objects.new(title,bpy.data.cameras.new(title))
        scene.collection.objects.link(obj)
        obj.data.lens = lens
        obj.data.clip_end = 2600
        obj.location = position
        obj.rotation_euler = (Vector(focus)-Vector(position)).to_track_quat('-Z','Y').to_euler()
        return obj
    cam('01 | Skyline',(136,-209,136),(0,125,41),21)
    cam('02 | Approach',(-6,-68,46),(-9,16,35),18)
    track = [Vector(row) for row in data['camera']]
    fly = cam('03 | Fly through',track[0],track[1],14)
    scene.camera = fly
    for i,p in enumerate(track):
        fly.location = p
        direction = track[min(len(track)-1,i+20)]-p if i<len(track)-1 else p-track[i-1]
        fly.rotation_euler = direction.to_track_quat('-Z','Y').to_euler()
        fly.keyframe_insert(data_path='location',frame=i+1)
        fly.keyframe_insert(data_path='rotation_euler',frame=i+1)
    scene.frame_set(1)
    print(name,'objects',len(scene.objects),'vertices',sum(len(o.data.vertices) for o in scene.objects if o.type=='MESH'))

for i, (place, label) in enumerate([('chongqing','01 | Chongqing'),('hongkong','02 | Hong Kong'),('shenzhen','03 | Shenzhen')]):
    study(bpy.context.scene if not i else bpy.data.scenes.new(label),label,json.loads((cache/(place+'.json')).read_text('utf8')))
bpy.ops.wm.save_as_mainfile(filepath=str(out/'ports.blend'),compress=True)
