"""Optional editing assets. Run with Blender --background --factory-startup --python export_fbx.py."""
import bpy
from pathlib import Path
folder=Path(__file__).resolve().parent
target=folder/'FBX'
target.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.fps=60
bpy.ops.import_scene.gltf(filepath=str(folder/'WindSprintFox.glb'))
rig=next(o for o in scene.objects if o.type=='ARMATURE')
mesh=next(o for o in scene.objects if o.type=='MESH' and o.vertex_groups)
assert len(rig.data.bones)==23 and len(mesh.vertex_groups)==23
rig.name='Armature'
mesh.name='WindSprintFox'
assert len(mesh.data.color_attributes)>0
rig.animation_data.use_nla=False
rig.animation_data.action=None
for b in rig.pose.bones:
    b.matrix_basis.identity()
bpy.ops.object.select_all(action='DESELECT')
rig.select_set(True)
mesh.select_set(True)
bpy.context.view_layer.objects.active=rig
def export(name,animated):
    result=bpy.ops.export_scene.fbx(filepath=str(target/(name+'.fbx')),use_selection=True,
        add_leaf_bones=False,object_types={'ARMATURE','MESH'},mesh_smooth_type='FACE',
        bake_anim=animated,bake_anim_use_all_actions=False,bake_anim_use_nla_strips=False,
        bake_anim_step=1,bake_anim_simplify_factor=0,use_custom_props=False,
        axis_forward='-Z',axis_up='Y',colors_type='SRGB',apply_unit_scale=True)
    assert 'FINISHED' in result
rig.data.pose_position='REST'
export('SK_WindSprintFox',False)
rig.data.pose_position='POSE'
mesh.select_set(False)
scene.frame_start=0
for action in list(bpy.data.actions):
    rig.animation_data.action=action
    rig.animation_data.action_slot=action.slots[0]
    # Preserve the endpoints at integer FBX frames. Time is in 60 fps samples.
    end=round(action.frame_range[1])
    factor=end/action.frame_range[1]
    for layer in action.layers:
        for strip in layer.strips:
            for bag in strip.channelbags:
                for channel in bag.fcurves:
                    for key in channel.keyframe_points:
                        key.co.x*=factor
                        key.handle_left.x*=factor
                        key.handle_right.x*=factor
    scene.frame_end=end
    scene.frame_set(0)
    export('AS_'+action.name,True)
