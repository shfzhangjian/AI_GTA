import bpy,sys
from pathlib import Path
from mathutils import Vector as V
root=Path(__file__).resolve().parent
for name in sys.argv[sys.argv.index('--')+1:]:
    bpy.ops.wm.open_mainfile(filepath=str(root/(name+'.blend')))
    print('Inspect',name)

    sc=bpy.context.scene
    sc.render.use_stamp_filename=False
    sc.render.engine='CYCLES'
    sc.cycles.samples=6;sc.cycles.use_denoising=True
    sc.world=bpy.data.worlds.new('Overcast')
    next(n for n in sc.world.node_tree.nodes if n.type=='BACKGROUND').inputs['Color'].default_value=(.66,.77,.90,1)
    bpy.ops.object.light_add(type='SUN',location=(0,2,5),rotation=(.43,-.72,1.1))
    bpy.context.object.data.energy=2.35
    bpy.context.object.data.color=(1,.85,.69)
    bpy.context.object.data.angle=.11
    bpy.ops.object.camera_add()
    sc.camera=bpy.context.object
    sc.render.resolution_x=1200;sc.render.resolution_y=740;sc.render.resolution_percentage=100
    sc.camera.data.lens=43 if name=="howitzer" else 36 if name=="legacy" else 47 if name=="rocket" else 38
    bpy.ops.mesh.primitive_plane_add(size=4000)
    mat=bpy.data.materials.new('Ground')
    next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs['Base Color'].default_value=(.128,.114,.101,1)
    bpy.context.object.data.materials.append(mat)
    p={'howitzer':(11.2,8.6,5.6),'rocket':(10.4,-9.8,6.4),'mortar':(2.6,2.11,1.8),'legacy':(-2.3,-2.2,1.7)}
    target={'howitzer':(0,-.17,1.56),'rocket':(0,0,1.8),'mortar':(0,-.3,.74),'legacy':(0,-.37,.51)}
    sc.camera.location=V(p[name])
    sc.camera.rotation_euler=(V(target[name])-sc.camera.location).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=str(root/(name+'_check.png'))
    bpy.ops.render.render(write_still=True)
