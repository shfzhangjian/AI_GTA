import bpy,json
from pathlib import Path
from mathutils import Vector
scene=bpy.context.scene
clips=json.loads((Path(__file__).resolve().parent/'checks'/'poses.json').read_text())
for i,name in enumerate(['Ember','Milu','Bamboo','Astra']):
 obj=bpy.data.objects[name]
 obj.hide_set(False)
 model=bpy.data.objects[name+' athlete']
 assert len(obj.pose.bones)==25
 assert all(abs(sum(g.weight for g in v.groups)-1)<.0001 for v in model.data.vertices)
 for label,frames in clips[i]['clips'].items():
  obj.animation_data.action=bpy.data.actions[name+' '+label]
  err=0
  for n in [1,12,19,24,32,37]:
   scene.frame_set(n)
   for j,(bone,parent) in enumerate(clips[i]['skeleton']):
    m=frames[n-1][j]
    err=max(err,(obj.pose.bones[bone].head-Vector((m[12],-m[14],m[13]))).length)
  print(name,label,round(err,5))
  assert err<.001
