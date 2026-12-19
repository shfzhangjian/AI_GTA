import bpy, os, math
from mathutils import Vector
sc=bpy.context.scene
rig=next(o for o in sc.objects if o.type=='ARMATURE')
rig.animation_data.action=bpy.data.actions['OneTwo']
sc.render.resolution_x=864
sc.render.resolution_y=864
sc.render.resolution_percentage=100
sc.cycles.samples=4
sc.cycles.max_bounces=2
sc.cycles.use_denoising=True
sc.world.color=(.018,.022,.042)
def surface(c):
    m=bpy.data.materials.new("Canvas")
    m.diffuse_color=(*c,1)
    bpy.context.object.data.materials.append(m)
bpy.ops.mesh.primitive_plane_add(size=180,location=(0,0,-.002))
surface((.035,.047,.09))
for r in (1.24,1.30):
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=.009,major_segments=96,location=(0,0,-.002))
    surface((.55,.33,.12))
sc.camera.data.lens=78
for i in range(216):
    sc.frame_set(i%72+1)
    a=math.radians((11,64,-65)[i//72]+(i%72-36)*.19)
    dist=4.95
    sc.camera.location=(dist*math.sin(a),dist*-math.cos(a)-.2,1.32)
    sc.camera.rotation_euler=(Vector((0,-.20,.89))-sc.camera.location).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath='/tmp/kai-reel/frame_%04d.png'%(i+1)
    bpy.ops.render.render(write_still=True)
