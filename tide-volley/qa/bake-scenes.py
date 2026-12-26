"""Open both saved Blender scenes and check rig, visibility and cameras.
blender -b --factory-startup --python-exit-code 1 -P qa/bake-scenes.py
Append -- --preview to render the seven gesture finishes plus a loss.
"""
import json
import sys
from pathlib import Path
from bpy_extras import anim_utils
from bpy_extras.object_utils import world_to_camera_view
import bpy

root = Path(__file__).resolve().parents[1]
def load(name):
    bpy.ops.wm.open_mainfile(filepath=str(root/'art'/name))
    scene = bpy.context.scene
    assert scene.render.fps==scene['fps_baked']==60
    assert scene['max_surface_error_mm'] < .08
    for o in scene.objects:
        if o.type!='ARMATURE':
            continue
        assert scene['rig_joints']==len(o.data.bones)
        assert all(key in o.data.bones for key in ['Eyes','Mouth','Jaw','GazeL','GazeR','Lid'])
        anim = o.animation_data
        assert int(anim.action.frame_end)==scene.frame_end
        bag = anim_utils.action_ensure_channelbag_for_slot(anim.action,anim.action_slot)
        animated = {curve.data_path for curve in bag.fcurves if len(curve.keyframe_points)>1}
        for key in ['Lid','GazeL','GazeR','Jaw','ArcL','ArcR','LipCorners']:
            path = o.pose.bones[key].path_from_id()
            assert any(p.startswith(path+'.') for p in animated),(name,o.name,key)
    return scene

if '--partners-only' not in sys.argv:
    sc = load('ActionStudy.blend')
    assert sc['clips']==56 and len(bpy.data.actions)==57
    assert bpy.data.objects['Reef'].animation_data.action.name=='00  Summer Volley'
    print('Solo action reel verified',sc['rig_joints'],'joints',sc['clips'],'takes',sc.frame_end,'frames')

sc = load('Partners.blend')
takes = json.loads(sc['take_index'])
assert sc['win_clips']==28 and sc['loss_clips']==4
assert len({tuple(t['ids']) for t in takes if not t['loss']})==28
assert len({t['name'] for t in takes if t['loss']})==4
rigs = sorted((o for o in sc.objects if o.type=='ARMATURE'),key=lambda r:r.name)
assert len(rigs)==2 and rigs[0].data!=rigs[1].data
wide = next(o for o in sc.objects if o.type=='CAMERA' and o!=sc.camera)
roster = json.loads((root/'art'/'roster.json').read_text(encoding='utf8'))
events = 0
finished = set()
for take in takes:
    sc.frame_set(take['start'])
    for role,rig in enumerate(rigs):
        hero = roster[take['ids'][role]]['key']
        visible = [o for o in rig.children if o.visible_get()]
        assert all(not o.hide_render and o.name.split(' ')[1]==hero for o in visible)
        assert len(visible)>=3 and any(o.name.endswith('Body') for o in visible)
    for beat in take['moments']:
        events += 1
        frame = take['start']+beat['frame']
        sc.frame_set(frame)
        assert any(m.frame==frame for m in sc.timeline_markers)
        for rig in rigs:
            for cam in (wide,sc.camera):
                for bone in ['Eyes','Mouth','Head']+(['FootL','FootR'] if cam==wide else []):
                    p = rig.matrix_world @ rig.pose.bones[bone].head
                    x,y,z = world_to_camera_view(sc,cam,p)
                    assert z>0 and .015<x<.985 and .015<y<.985,(frame,rig.name,cam.name,bone,(x,y,z))
    key = 'loss' if take['loss'] else beat['kind']
    if key not in finished and '--preview' in sys.argv:
        sc.render.resolution_percentage = 46
        sc.render.filepath = str(root/'qa'/('bake-duet-'+key+'.png'))
        sc.eevee.taa_render_samples = 8
        bpy.ops.render.render(write_still=True)
    finished.add(key)
assert len(finished)==8
print('Dual reel verified',sc['rig_joints'],'joints per rig',len(takes),'takes',events,'beats',sc.frame_end,'frames')
