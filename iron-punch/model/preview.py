import bpy,os,sys
from mathutils import Vector
sc=bpy.context.scene
rig=next(o for o in sc.objects if o.type=='ARMATURE')
sc.cycles.samples=5
sc.render.resolution_percentage=64
for action,frame,loc in [('Guard',1,(.13,-4.5,1.25)),('Jab',8,(4.5,-3.0,1.18)),('Cross',10,(-4.5,-3.0,1.18)),('Cover',8,(.6,-4.6,1.28)),('Knockdown',35,(2.6,-3,3.2))]:
    rig.animation_data.action=bpy.data.actions[action]
    sc.frame_set(frame)
    sc.camera.location=loc
    sc.camera.rotation_euler=(Vector((0,-.20,.9))-sc.camera.location).to_track_quat('-Z','Y').to_euler()
    print(action,'pose',[(b.name, [round(v,3) for v in b.tail]) for b in rig.pose.bones if 'Hand' in b.name or 'Toe' in b.name or b.name=='Head'])
    sc.render.filepath='/tmp/punch-'+action+'.png'
    bpy.ops.render.render(write_still=True)
