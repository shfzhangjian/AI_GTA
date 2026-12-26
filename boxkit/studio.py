import bpy,math
from mathutils import Vector
from pathlib import Path
folder=Path(__file__).resolve().parent
bpy.ops.wm.open_mainfile(filepath=str(folder/'BoxKit.blend'))
s=bpy.context.scene
bpy.context.preferences.filepaths.save_version=0
s.render.engine='CYCLES'
s.cycles.samples=14
s.cycles.use_denoising=True
s.cycles.max_bounces=4
s.render.resolution_x=1680
s.render.resolution_y=708
s.render.resolution_percentage=100
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.world=bpy.data.worlds.new('Studio air')
s.world.use_nodes=True
s.world.node_tree.nodes.get('Background').inputs[0].default_value=(.44,.45,.59,1)
def aim(o,point=(0,0,1.9)):o.rotation_euler=(Vector(point)-o.location).to_track_quat('-Z','Y').to_euler()
def lamp(name,loc,size,energy,c):
    l=bpy.data.lights.new(name,'AREA');l.shape='DISK';l.energy=energy;l.size=size;l.color=c
    o=bpy.data.objects.new(name,l);s.collection.objects.link(o);o.location=loc;aim(o)
lamp('Diffused key',(-6,-6,10),7.4,1710,(1,.87,.71))
lamp('Window',(6,4,9),6,2060,(1,.87,.72))
lamp('Bounce',(4,-7,6),6,800,(.81,.89,1))
cam=bpy.data.objects.new('Toy shelf',bpy.data.cameras.new('Toy shelf'))
s.collection.objects.link(cam);cam.location=(0,-20,7.2);aim(cam,(0,0,2.28));cam.data.type='ORTHO';cam.data.ortho_scale=17.71;s.camera=cam
bpy.ops.mesh.primitive_plane_add(size=220)
floor=bpy.context.object;floor.name='Studio floor';floor.location.z=-.012
def shade(name,rgb):
    m=bpy.data.materials.new(name);m.use_nodes=True
    m.diffuse_color=(*rgb,1);sh=m.node_tree.nodes.get('Principled BSDF')
    sh.inputs['Base Color'].default_value=m.diffuse_color
    sh.inputs['Roughness'].default_value=.84
    return m
floor.data.materials.append(shade('Matte teal',(.17,.47,.421)))
for i,col in enumerate([(.71,.385,.146),(.98,.45,.52),(.239,.611,.475),(.25,.505,.906)]):
    root=bpy.data.objects['Toy'+str(i)]
    root.location.x=(i-1.5)*4.03
    root.rotation_euler[2]=[-.32,-.16,.12,.32][i]
    material=shade('Paper '+str(i),col)
    nodes=material.node_tree.nodes;links=material.node_tree.links
    tex=nodes.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=132;tex.inputs['Detail'].default_value=4
    bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.27;bump.inputs['Distance'].default_value=.012
    links.new(tex.outputs['Fac'],bump.inputs['Height']);links.new(bump.outputs['Normal'],nodes.get('Principled BSDF').inputs['Normal'])
    for ob in root.children_recursive:
        if ob.parent.name.endswith('_happy'):
            ob.hide_render=True;ob.hide_set(True)
        if ob.type!='MESH':continue
        for j,m in enumerate(ob.data.materials):
            if m.name=='M_Stock':ob.data.materials[j]=material
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        v=area.spaces.active;v.region_3d.view_perspective='CAMERA';v.region_3d.view_camera_zoom=6;v.overlay.show_overlays=False
        v.shading.type='SOLID';v.shading.color_type='MATERIAL';v.shading.show_cavity=True;v.shading.show_shadows=True
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.wm.save_as_mainfile(filepath=str(folder/'纸盒玩具屋.blend'),compress=True)
s.render.filepath=str(folder/'纸盒玩具屋-模型.jpg');s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=94
bpy.ops.render.render(write_still=True)
