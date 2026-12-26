"""Build the Beijing and Shanghai landmark studies. Run after node source/china.mjs."""
from pathlib import Path
import json, math
import bpy
from mathutils import Vector
import numpy as np

root=Path(__file__).resolve().parent.parent
cache=root/'work'/'china5'/'transfer'
scene_file=root/'source'/'china.blend'
bpy.ops.wm.read_factory_settings(use_empty=True)
def collection(sc,name):
    c=bpy.data.collections.new(name)
    sc.collection.children.link(c)
    return c

def setup(sc,name,night):
    sc.name=name
    sc.unit_settings.system='METRIC'
    sc.render.resolution_x=1920
    sc.render.resolution_y=1080
    sc.render.resolution_percentage=100
    sc.render.engine='CYCLES'
    sc.cycles.samples=16
    sc.cycles.use_denoising=True
    sc.render.fps=24
    sc.frame_end=300
    sc.world=bpy.data.worlds.new(name+' | sky')
    sc.world.color=(.025,.04,.11) if night else (.32,.42,.61)
    sc.render.image_settings.file_format='PNG'
    rig=collection(sc,'LGT | '+name)
    for key,energy,colour,direction in [
      ('Key',.62 if night else 4.32,(.2,.48,1.) if night else (1.,.56,.31),(1,-.86,-.35)),
      ('Rim',.35 if night else .87,(.32,.53,1.),(-1,.55,-.46))]:
        light=bpy.data.lights.new(key,'SUN')
        obj=bpy.data.objects.new(key,light)
        rig.objects.link(obj)
        obj.location=(0,0,500)
        light.energy=energy
        light.angle=.036
        obj.rotation_euler=Vector(direction).to_track_quat('-Z','Y').to_euler()
        light.color=colour
    mesh=bpy.data.meshes.new('Datum')
    mesh.from_pydata([(-560,-950,-.04),(560,-950,-.04),(560,600,-.04),(-560,600,-.04)],[],[(0,1,2,3)])
    floor=bpy.data.objects.new('Plaza | datum',mesh)
    rig.objects.link(floor)
    mat=bpy.data.materials.new(name+' stone')
    mat.use_nodes=True
    shader=mat.node_tree.nodes.get('Principled BSDF')
    mat.diffuse_color=(.032,.054,.072,1) if night else (.39,.32,.27,1)
    shader.inputs['Base Color'].default_value=mat.diffuse_color
    shader.inputs['Roughness'].default_value=.144 if night else .49
    mesh.materials.append(mat)
    cams=collection(sc,'CAM | '+name)
    def camera(label,position,target,lens):
        data=bpy.data.cameras.new(label)
        obj=bpy.data.objects.new(label,data)
        cams.objects.link(obj)
        obj.location=position
        obj.rotation_euler=(Vector(target)-Vector(position)).to_track_quat('-Z','Y').to_euler()
        data.lens=lens
        data.clip_end=3900
        return obj
    camera('01 | Skyline',(100,-635,208),(0,0,280),18)
    if night:
        camera('02 | Pearl',(-29,-213,162),(74,0,197),24)
    else:
        camera('02 | Pailou',(-8,159,13),(0,220,18),24)
    fly=camera('03 | Glide',(0,-645,285),(0,0,241),16)
    path=[(1,-645,285,93),(75,-416,203,78),(158,-167,57,87),(209,-12,21,88),(246,96,7,92),(288,201,13,95)]
    if night:
        path=[(1,-695,305,92),(75,-460,169,86),(155,-214,96,96),(210,-119,66,103),(253,-78,32,121),(300,-30,21,139)]
    for frame,y,z,pitch in path:
        fly.location=(0,y,z)
        fly.rotation_euler=(math.radians(pitch),0,-math.radians(63*(frame/300)**3) if night else 0)
        fly.keyframe_insert(data_path='location',frame=frame)
        fly.keyframe_insert(data_path='rotation_euler',frame=frame)
    sc.camera=fly
    sc.frame_set(20)
    return collection(sc,name+' | Architecture')

def atlas():
    dim=512
    rng=np.random.default_rng(590)
    im=bpy.data.images.new('Glazing | lit office bays',width=dim,height=dim,alpha=True)
    y,x=np.indices((dim,dim))
    u=x%32
    v=y%32
    dark=(u<2)|(v<2)|(v>26)
    light=rng.random((16,16))[y//32,x//32]>.57
    cool=rng.random((16,16))[y//32,x//32]>.5
    rgba=np.empty((dim,dim,4),np.float32)
    rgba[:]=(.22,.32,.47,1.)
    rgba[light]=(.95,.69,.41,1.)
    rgba[light&cool]=(.43,.64,.89,1.)
    rgba[dark]=(.14,.19,.23,1.)
    im.pixels.foreach_set(rgba.reshape(-1))
    im.pack()
    return im
image=atlas()
def materials(night):
    mats=[]
    for k,label in enumerate(['Metal','Glazing','Zun','LED','Twist','Cornice','Rose glass','Stone','Lantern','Lacquer']):
        mat=bpy.data.materials.new(('SH | ' if night else 'BJ | ')+label)
        mat.use_nodes=True
        nodes=mat.node_tree.nodes
        link=mat.node_tree.links.new
        shader=nodes.get('Principled BSDF')
        colour=nodes.new('ShaderNodeVertexColor')
        colour.layer_name='Paint'
        colour.location=(-780,220)
        link(colour.outputs[0],shader.inputs['Base Color'])
        shader.inputs['Roughness'].default_value=.19 if 0<k<5 or k==6 else .48
        shader.inputs['Metallic'].default_value=.4 if k==0 or 0<k<5 else .13
        if 0<k<5:
            offices=nodes.new('ShaderNodeTexImage')
            offices.image=image
            offices.location=(-780,-20)
            mult=nodes.new('ShaderNodeMixRGB')
            mult.blend_type='MULTIPLY'
            mult.inputs[0].default_value=.79
            mult.location=(-445,215)
            link(colour.outputs[0],mult.inputs[1])
            link(offices.outputs[0],mult.inputs[2])
            link(mult.outputs[0],shader.inputs['Base Color'])
            link(offices.outputs[0],shader.inputs['Emission Color'])
            shader.inputs['Emission Strength'].default_value=.88 if night else .18
        elif k in [5,6,8,9]:
            link(colour.outputs[0],shader.inputs['Emission Color'])
            glow={5:2.7,6:.86,8:1.66,9:.35}
            shader.inputs['Emission Strength'].default_value=glow[k]*(1. if night else .48)
        mats.append(mat)
    return mats

scenes={'beijing':bpy.context.scene,'shanghai':bpy.data.scenes.new('SH')}
layers={city:setup(sc,('上海 | Rain' if city=='shanghai' else '北京 | Dusk'),city=='shanghai') for city,sc in scenes.items()}
finishes={city:materials(city=='shanghai') for city in scenes}
for m in json.loads((cache/'shapes.json').read_text(encoding='utf8')):
    def read(ext,dtype='<f4'):
        return np.fromfile(cache/(str(m['key'])+'.'+ext),dtype=dtype)
    raw=read('xyz').reshape(-1,3)
    pts=raw[:,[0,2,1]].copy()
    pts[:,1]=-pts[:,1]-5620
    rgb=read('rgb').reshape(-1,3)
    uv=read('uv').reshape(-1,2)/16
    ids=read('id').astype(np.int32)
    # Merge the coincident corners inside each finish, preserving UV seams.
    key=np.column_stack([pts.round(5),rgb.round(5)])
    _,ind,rev=np.unique(key,axis=0,return_index=True,return_inverse=True)
    idx=read('idx','<u4').reshape(-1,3)
    tris=rev.reshape(-1)[idx]
    keep=(tris[:,0]!=tris[:,1])&(tris[:,0]!=tris[:,2])&(tris[:,1]!=tris[:,2])
    idx=idx[keep]
    tris=tris[keep]
    _,unique=np.unique(np.sort(tris,axis=1),axis=0,return_index=True)
    tris=tris[unique]
    idx=idx[unique]
    mesh=bpy.data.meshes.new(m['name'])
    centre=(pts.min(0)+pts.max(0))*.5
    centre[2]=0
    mesh.from_pydata((pts[ind]-centre).tolist(),[],tris.tolist())
    mesh.update()
    assert not mesh.validate(verbose=False)
    layer=mesh.color_attributes.new(name='Paint',type='FLOAT_COLOR',domain='POINT')
    rgba=np.ones((len(ind),4),np.float32)
    rgba[:,:3]=rgb[ind]
    layer.data.foreach_set('color',rgba.reshape(-1))
    layer=mesh.uv_layers.new(name='Bay')
    layer.data.foreach_set('uv',uv[idx].reshape(-1))
    for mat in finishes[m['city']]:
        mesh.materials.append(mat)
    mesh.polygons.foreach_set('material_index',ids[idx[:,0]].reshape(-1))
    obj=bpy.data.objects.new(m['name'],mesh)
    obj.location=tuple(centre)
    layers[m['city']].objects.link(obj)
    print(m['name'],len(mesh.vertices),len(mesh.polygons))
font=Path('C:/Windows/Fonts/simkai.ttf')
if font.exists():
    text=bpy.data.curves.new('Plaque','FONT')
    text.body='正 阳 桥'
    text.font=bpy.data.fonts.load(str(font))
    text.align_x='CENTER'
    text.align_y='CENTER'
    text.size=2.51
    text.extrude=.018
    plaque=bpy.data.objects.new('Plaque',text)
    layers['beijing'].objects.link(plaque)
    plaque.rotation_euler=(math.pi/2,0,0)
    plaque.location=(0,218.29,25.49)
    bpy.context.window.scene=scenes['beijing']
    bpy.context.view_layer.objects.active=plaque
    plaque.select_set(True)
    bpy.ops.object.convert(target='MESH')
    obj=bpy.context.active_object
    obj.select_set(False)
    gild=bpy.data.materials.new('Plaque gold')
    gild.diffuse_color=(1.,.77,.18,1.)
    obj.data.materials.append(gild)
    # The plaque consists of mesh outlines, requiring no font at playback.
    bpy.data.orphans_purge(do_recursive=True)
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        sp=area.spaces.active
        sp.clip_end=4000
        sp.shading.color_type='VERTEX'
        sp.shading.show_cavity=True
        sp.region_3d.view_perspective='CAMERA'
        sp.region_3d.view_distance=200
        sp.overlay.show_overlays=False
bpy.context.window.scene=scenes['beijing']
bpy.ops.wm.save_as_mainfile(filepath=str(scene_file),compress=True)
