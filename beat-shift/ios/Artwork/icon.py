"""Run: blender -b blender/Dancer.blend --python ios/Artwork/icon.py"""
import bpy, sys
from pathlib import Path
from mathutils import Vector, Quaternion
from math import radians
scene=bpy.context.scene
preview='preview' in sys.argv
for obj in scene.objects:
    if obj.type=='MESH' and obj.parent.name!='Head':
        obj.hide_render=True
scene.render.engine='CYCLES'
scene.cycles.samples=4 if preview else 28
scene.cycles.max_bounces=5
scene.cycles.use_denoising=True
scene.render.resolution_x=scene.render.resolution_y=1024
scene.render.resolution_percentage=40 if preview else 100
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGB'
scene.render.image_settings.color_depth='8'
scene.render.film_transparent=False
scene.view_settings.view_transform='Khronos PBR Neutral'
scene.world=bpy.data.worlds.new('Stage')
scene.world.color=(.045,.065,.154)
target=Vector((.008,-.027,1.846))
def aim(o):
    o.rotation_euler=(target-o.location).to_track_quat('-Z','Y').to_euler()
for pos,col,energy,size in [((-.9,-1.3,3.55),(1.,.94,.84),92,1.15),((2,-1,2),(.25,.62,1.),22,1.4),((-1.25,.9,2.5),(.15,.81,1.),144,.55),((.9,.8,1.5),(1,.08,.31),86,.6),((.2,-1,1),(1.,.65,.33),11,.85)]:
    bpy.ops.object.light_add(type='AREA',location=pos)
    o=bpy.context.object
    o.data.energy=energy
    o.data.color=col
    o.data.shape='DISK'
    o.data.size=size
    if pos[2]==1: o.data.specular_factor=0; o.visible_glossy=False
    aim(o)
bpy.ops.object.camera_add(location=(-.72,-1.83,2.075))
camera=scene.camera=bpy.context.object
aim(camera)
rot=camera.rotation_euler.to_quaternion()@Quaternion((0,0,1),radians(-12))
camera.rotation_euler=rot.to_euler()
camera.data.lens=96
def backdrop(name,loc,w,h,colors,angle):
    bpy.ops.mesh.primitive_plane_add(size=1,location=target+rot@Vector(loc))
    o=bpy.context.object
    o.rotation_euler=(rot@Quaternion((0,0,1),radians(angle))).to_euler()
    o.scale=(w,h,1)
    o.visible_diffuse=o.visible_glossy=o.visible_shadow=False
    m=bpy.data.materials.new(name)
    o.data.materials.append(m)
    if not m.node_tree: m.use_nodes=True
    n=m.node_tree.nodes
    link=m.node_tree.links.new
    tex=n.new('ShaderNodeTexCoord')
    split=n.new('ShaderNodeSeparateXYZ')
    ramp=n.new('ShaderNodeValToRGB')
    emit=n.new('ShaderNodeEmission')
    elements=ramp.color_ramp.elements
    for index,(f,tint) in enumerate(colors):
        el=elements[index] if index<2 else elements.new(f)
        el.position=f
        el.color=(*tint,1)
    link(tex.outputs['UV'],split.inputs[0])
    link(split.outputs['Y'],ramp.inputs[0])
    link(ramp.outputs[0],emit.inputs['Color'])
    link(emit.outputs[0],next(o for o in n if o.type=='OUTPUT_MATERIAL').inputs['Surface'])
backdrop('Ultraviolet',(0,0,-.74),1.51,1.4,[(0,(.24,.014,.42)),(.25,(.079,.021,.34)),(.67,(.005,.012,.087)),(1,(.01,.034,.21))],26)
for y,h,col in [(.22,.082,(.028,.18,.93)),(.282,.008,(.35,.91,1.8)),(.309,.022,(.012,.39,1)),(-.299,.058,(.97,.08,.27)),(-.346,.011,(1.2,.32,.025)),(-.18,.008,(.11,.16,.87))]:
    backdrop('Beat',(0,y,-.52),1.6,h,[(0,tuple(x*.4 for x in col)),(1,col)],26)
dest=Path(__file__).resolve().parents[1]/'BeatShift/Assets.xcassets/AppIcon.appiconset/AppIcon.png'
scene.render.filepath='/tmp/beatshift-icon-view.png' if preview else str(dest)
bpy.ops.render.render(write_still=True)
