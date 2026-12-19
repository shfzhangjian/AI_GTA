import bpy
from pathlib import Path
files=sorted((Path(__file__).resolve().parents[1]/'Motion'/'FBX').glob('*.fbx'))

import json,math
takes=json.loads((Path(__file__).resolve().parents[1]/'Motion'/'clips.json').read_text())
assert {f.stem for f in files}=={'SK_WindSprintFox'}|{'AS_'+v['name'] for v in takes}

skeleton=None
for f in files:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene
    s.render.fps=60
    bpy.ops.import_scene.fbx(filepath=str(f.absolute()))
    rig=next(o for o in s.objects if o.type=='ARMATURE')
    print(f.name,len(rig.data.bones),'bones')
    assert len(rig.data.bones)==23
    links={b.name:b.parent.name if b.parent else None for b in rig.data.bones}
    if skeleton is None:skeleton=links
    assert skeleton==links and links['Root'] is None
    if f.name.startswith('SK'):
        m=next(o for o in s.objects if o.type=='MESH')
        print('mesh',len(m.vertex_groups),len(m.data.color_attributes),m.dimensions[:])
        assert len(m.data.color_attributes)>0
        # The transform-only root has no direct skin weights.
        assert set(rig.data.bones.keys()) - set(m.vertex_groups.keys()) <= {'Root'}
        assert all(abs(sum(g.weight for g in v.groups)-1)<1e-4 for v in m.data.vertices)
        assert all(len(v.groups)>0 for v in m.data.vertices) and m.dimensions.z>2 and m.dimensions.z<2.6
    else:
        action=rig.animation_data.action
        points=[]; heights=[]
        for frame in range(int(action.frame_range[0]),int(action.frame_range[1])):
            s.frame_set(frame)
            points.append((rig.matrix_world@rig.pose.bones['LeftFoot'].matrix).translation.y)
            heights.append((rig.matrix_world@rig.pose.bones['Hips'].matrix).translation.z)
        print('samples',len(points),'stride extent',max(points)-min(points),'hip vertical range',max(heights)-min(heights))
        assert len(points)>30 and all(math.isfinite(n) for n in points+heights)
        if f.stem not in ('AS_Idle','AS_Hang'):assert max(points)-min(points)>.11 or max(heights)-min(heights)>.12
        if f.stem=='AS_Climb':assert max(heights)-min(heights)>.7
print('Verified',len(takes),'motion captures')
