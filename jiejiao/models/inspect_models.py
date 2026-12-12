"""Optional low-sample inspection of the Blender file.
blender -b fleet.blend -P inspect_models.py -- trike micro sedan
"""
import bpy,sys
from mathutils import Vector as V
from pathlib import Path
path=Path(__file__).resolve().parent
path=path/'inspections'
path.mkdir(exist_ok=True)
sc=bpy.context.scene
sc.render.engine='CYCLES'
sc.cycles.samples=5
sc.cycles.use_denoising=True
sc.cycles.max_bounces=3
sc.render.resolution_x=640
sc.render.resolution_y=440
sc.render.resolution_percentage=100
sc.view_settings.view_transform='Standard'
sc.world=bpy.data.worlds.new("Studio")
sc.world.color=(.54,.62,.75)
bpy.ops.mesh.primitive_plane_add(size=120,location=(0,0,-.007))
bpy.ops.object.camera_add()
cam=sc.camera=bpy.context.object
cam.data.type='ORTHO'
bpy.ops.object.light_add(type='SUN')
key=bpy.context.object
key.rotation_euler=(.5,.52,.53)
key.data.angle=.18
key.data.energy=2.2
names=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['trike','micro','sedan','medic','tow','van']
for name in names:
    for coll in sc.collection.children:coll.hide_render=coll.name!=name
    root=bpy.data.objects['Garage_'+name]
    cam.data.ortho_scale={'trike':4.3,'micro':3.9,'sedan':5.4,'medic':6.4,'tow':6.8,'van':5.3}[name]
    center=root.location+V((0,0,{'trike':.96,'micro':.85,'sedan':.69,'medic':1.24,'tow':1.13,'van':1.12}[name]))
    for s in (-1,1):
        cam.location=center+V((6,s*8,3.56))
        cam.rotation_euler=(center-cam.location).to_track_quat('-Z','Y').to_euler()
        sc.render.filepath=str(path/(name+str(s)+'.png'))
        bpy.ops.render.render(write_still=True)
