"""Render the same hard-surface vehicle as transparent orthographic sprites."""
import bpy, math, os
from mathutils import Vector, Matrix
from pathlib import Path
root=Path(__file__).resolve().parent
bpy.ops.wm.open_mainfile(filepath=str(root/'Falcon07.blend'))
s=bpy.context.scene
s.camera.data.type='ORTHO'
s.camera.data.ortho_scale=9.25
s.camera.location=(0,-6.3,13)
s.camera.rotation_euler=(Vector((0,.6,.3))-s.camera.location).to_track_quat('-Z','Y').to_euler()
s.render.resolution_x=384;s.render.resolution_y=480
s.render.use_stamp_note=False;s.render.use_stamp_filename=False;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
s.render.film_transparent=True
s.render.use_persistent_data=True
s.cycles.samples=5
s.cycles.use_denoising=True
s.view_settings.exposure=-.35
def color(m,hexcolor):
    p=bpy.data.materials[m].node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=tuple((int(hexcolor[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
for i,c in enumerate(['f5f6fc','00b9ff','ff1550','ffcd00','7525ff','09e48a','1a49ea','bbbbbe']):
    color('Ceramic',c)
    color('Livery','ff560c' if i==0 else 'fafafa' if i!=7 else '0b3247')
    for j in [0,-1,1]:
        for obj in s.objects:
            if obj.type=='MESH':obj.rotation_euler.y=math.radians(j*22)
        s.render.filepath=str(root.parent/'public'/('falcon%d-%d.png'%(i,j+1)))
        bpy.ops.render.render(write_still=True)
