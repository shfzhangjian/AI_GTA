"""渲染城市车队在封闭起跑区的全体合照。支持 -- quick 和 -- rear。"""
from pathlib import Path
from math import radians
import sys,bpy
from mathutils import Vector
base=Path(__file__).resolve().parent
quick='quick' in sys.argv
rear='rear' in sys.argv
s=bpy.context.scene
s.render.engine='CYCLES'
s.cycles.samples=5 if quick else 28
s.cycles.use_denoising=True
s.cycles.max_bounces=4
s.render.resolution_x=2560
s.render.resolution_y=1320
s.render.resolution_percentage=50 if quick else 100
s.view_settings.view_transform='Khronos PBR Neutral'
s.view_settings.exposure=-.61
s.world=bpy.data.worlds.new('Open sky')
s.world.color=(.51,.621,.779)
for key,row,x,ang in [
    ('hrb',1,-9.13,228),('xa',1,-4.51,231),('gz',1,.12,228),('sh',1,4.89,226),('cd',1,9.48,223),
    ('cq',0,-9.25,227),('wh',0,-4.29,231),('bj',0,-.09,229),('hz',0,4.26,232),('sy',0,8.99,227)
]:
    o=bpy.data.objects.get('Garage_'+key)
    if o:
        o.location=(x,4.37 if row else -4.03,0)
        o.rotation_euler.z=radians(ang-180 if rear else ang)
def mat(name,c):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    p=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    p.inputs['Base Color'].default_value=(*c,1)
    p.inputs['Roughness'].default_value=.548
    return m
road=mat('Slate',(.053,.08,.129))
lane=mat('Porcelain',(.414,.5,.614))
safety=mat('Tangerine',(.978,.436,.048))
blank=mat('Ink',(.017,.031,.058))
def strip(x,y,w,h,m,z=-.002,ang=0):
    bpy.ops.mesh.primitive_plane_add(size=1,location=(x,y,z))
    o=bpy.context.object
    o.scale=(w,h,1)
    o.rotation_euler.z=radians(ang)
    o.data.materials.append(m)
strip(0,0,180,180,road,-.009)
for y in (-8.37,12.17):
    strip(0,y,40,.13,safety,-.001)
    strip(0,y+.23,40,.04,safety,-.001)
for x in range(-27,27):
    for j in range(2):
        for y in (-9.58,12.58):
            strip(x*.481,y+j*.481,.481,.481,lane if (x+j)%2 else blank)
for x in (-11.72,-7,-2.191,2.192,6.951,11.72):
    for y in (-4.1,4.3):
        strip(x,y,4.251,.079,lane,-.004,ang=44)
        strip(x-1.531,y-1.47,.749,.079,lane,-.003,ang=-46)
        strip(x+1.531,y+1.47,.749,.079,lane,-.003,ang=-46)
def light(p,aim,power,size,col):
    bpy.ops.object.light_add(type='AREA',location=p)
    o=bpy.context.object
    o.data.energy=power
    o.data.shape='DISK'
    o.data.size=size
    o.data.color=col
    o.rotation_euler=(Vector(aim)-Vector(p)).to_track_quat('-Z','Y').to_euler()
light((-8,-7,12),(-6,-1,0),2280,9,(1,.866,.714))
light((2,12,10),(2,1,0),2640,9,(.735,.866,1))
light((10,-6,9),(6,-2,1),1975,8,(.958,.866,.77))
bpy.ops.object.light_add(type='SUN')
key=bpy.context.object
key.rotation_euler=(.55,-.44,.33)
key.data.angle=.193
key.data.energy=1.83
key.data.color=(1,.878,.716)
bpy.ops.object.camera_add(location=(0,-20,13.051))
cam=s.camera=bpy.context.object
cam.data.type='ORTHO'
cam.data.ortho_scale=24.17
cam.rotation_euler=(Vector((0,0,1.156))-cam.location).to_track_quat('-Z','Y').to_euler()
s.render.filepath=str(base/('rear.png' if rear else 'fleet.png'))
bpy.ops.render.render(write_still=True)
