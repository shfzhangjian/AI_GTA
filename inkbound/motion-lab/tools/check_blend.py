import bpy, math
from mathutils import Vector
from pathlib import Path
import json
scene=bpy.context.scene
rig=next(o for o in scene.objects if o.type=='ARMATURE')
objects=[o for o in scene.objects if o.parent_type=='BONE']
assert len(objects)==78
for o in objects:
    assert o.parent == rig and o.parent_bone in rig.pose.bones
    m=o.data
    assert m.uv_layers.keys()==['UVMap','UV1']
    assert m.has_custom_normals
    assert m.color_attributes['Paint']
    assert all(f.material_index<len(m.materials) for f in m.polygons)
    assert not m.validate(verbose=False,clean_customdata=False)
n=0
for bag in rig.animation_data.action.layers[0].strips[0].channelbags:
    for fc in bag.fcurves:
        n+=1
        assert len(fc.keyframe_points)==385
assert n==49*4+3
print('Export rig validation:',len(objects),'parts',len(rig.data.bones),'bones',n*385,'animation values')
min_xy=[(1.e5,-1)]*4
for f in range(scene.frame_start,scene.frame_end+1):
    scene.frame_set(f)
    cam=scene.camera
    rows=cam.matrix_world.inverted()
    w=cam.data.ortho_scale
    h=w*scene.render.resolution_y/scene.render.resolution_x
    for o in objects:
        mtx=rows@o.matrix_world
        for corner in o.bound_box:
            x,y,z=mtx@Vector(corner)
            for j,d in enumerate((.5+x/w,.5-x/w,.5+y/h,.5-y/h)):
                if d<min_xy[j][0]:min_xy[j]=(round(d,6),f)
assert min(v[0] for v in min_xy)>0
print('Rig camera margin (left,right,bottom,top):',min_xy)
print('Missing files:',bpy.utils.blend_paths(absolute=True))
