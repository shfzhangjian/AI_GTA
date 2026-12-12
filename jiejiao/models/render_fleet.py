"""Render the six original models in a starting-grid studio.
blender -b fleet.blend -P render_fleet.py
Append -- quick to check composition in a few seconds.
"""
from pathlib import Path
from math import radians
import sys, bpy
from mathutils import Vector
quick='quick' in sys.argv
base=Path(__file__).resolve().parent
s=bpy.context.scene
s.render.engine='CYCLES'
s.cycles.samples=4 if quick else 22
s.cycles.use_denoising=True
s.cycles.max_bounces=4
s.render.resolution_x=1920
s.render.resolution_y=1080
s.render.resolution_percentage=50 if quick else 100
s.view_settings.view_transform='Khronos PBR Neutral'
s.view_settings.exposure=-.71
s.world=bpy.data.worlds.new('Open sky')
s.world.color=(.49,.63,.85)
for name,x,y,ang in [
    ('van',-5.33,3.41,229),
    ('medic',-.29,3.53,223),
    ('tow',5.00,3.71,229),
    ('sedan',-4.97,-3.64,229),
    ('trike',.34,-4.378,229),
    ('micro',4.91,-4.11,229),
]:
    car=bpy.data.objects['Garage_'+name]
    car.location=(x,y,0)
    car.rotation_euler.z=radians(ang)
def mat(name,c,rough=.62):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    p=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    p.inputs['Base Color'].default_value=(*c,1)
    p.inputs['Roughness'].default_value=rough
    return m
road=mat('Asphalt',(.061,.088,.139),.63)
lane=mat('Marking',(.45,.555,.631))
safety=mat('Yellow',(.918,.442,.057))
blank=mat('Patch',(.033,.044,.081))
def strip(x,y,w,h,m,z=-.002,ang=0):
    bpy.ops.mesh.primitive_plane_add(size=1,location=(x,y,z))
    o=bpy.context.object
    o.scale=(w,h,1)
    o.rotation_euler.z=radians(ang)
    o.data.materials.append(m)
strip(0,0,180,180,road,-.009)
for y in (-6.26,9.96):
    strip(0,y,40,.13,safety,-.001)
    strip(0,y+.23,40,.04,safety,-.001)
for x in range(-26,26):
    for j in range(2):
        for y in (-7.37,10.36):
            strip(x*.433,y+j*.433,.433,.433,lane if (x+j)%2 else blank)
for x in (-8.05,-2.51,2.596,7.897):
    for y in (-4.8,2.49):
        strip(x,y,3.21,.082,lane,-.004,ang=44)
        strip(x-1.13,y-1.124,.711,.082,lane,-.003,ang=-46)
        strip(x+1.13,y+1.124,.711,.082,lane,-.003,ang=-46)
def light(p,aim,power,size,color):
    bpy.ops.object.light_add(type='AREA',location=p)
    o=bpy.context.object
    o.data.energy=power
    o.data.shape='DISK'
    o.data.size=size
    o.data.color=color
    o.rotation_euler=(Vector(aim)-Vector(p)).to_track_quat('-Z','Y').to_euler()
light((-4,-6,11),(0,-2,0),1600,8,(1,.86,.76))
light((2,8,9),(1,1,0),2250,6,(.75,.874,1))
light((6,-5,5),(-2,-3,1),786,5,(.982,.895,.787))
bpy.ops.object.light_add(type='SUN')
key=bpy.context.object
key.rotation_euler=(.55,-.44,.33)
key.data.angle=.193
key.data.energy=1.63
key.data.color=(1,.878,.716)
bpy.ops.object.camera_add(location=(0,-20,12.65))
cam=s.camera=bpy.context.object
cam.data.type='ORTHO'
cam.data.ortho_scale=16.95
cam.rotation_euler=(Vector((0,0,1.121))-cam.location).to_track_quat('-Z','Y').to_euler()
s.render.filepath=str(base/'fleet.png')
bpy.ops.render.render(write_still=True)
