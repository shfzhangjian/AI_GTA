"""Build an editable, close-up version of the game board including the Three.js rig."""
import bpy,os,math
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.open_mainfile(filepath=root+'/art/woodland-1.blend')
scene=bpy.context.scene
def newgroup(name):
    group=bpy.data.collections.new(name)
    scene.collection.children.link(group)
    return group
def move(ob,group):
    for layer in list(ob.users_collection):layer.objects.unlink(ob)
    group.objects.link(ob)
trees=newgroup('林地 · 草木与溪流')
buildings=newgroup('医院与木桥 · 木构件')
lights=newgroup('光影与镜头')
for ob in list(scene.objects):
    if ob.type!='MESH' or ob.name.startswith('Sun flecks'):
        move(ob,lights)
        if ob.name.startswith('Sun flecks'):ob.hide_set(True)
    elif ob.name.startswith('Joinery'):move(ob,buildings)
    else:move(ob,trees)
bpy.ops.import_scene.gltf(filepath=root+'/art/actors.glb')
for name in ['发条救护车','小兔','小狐狸','小熊']:
    parent=scene.objects.get(name)
    if parent is None:raise ValueError(name)
    coll=newgroup(name)
    for obj in [parent]+list(parent.children_recursive):move(obj,coll)
    if name in ('小狐狸','小熊'):coll.hide_render=True;coll.hide_viewport=True
bpy.ops.object.select_all(action='DESELECT')
hero=scene.objects['发条救护车'];hero.select_set(True)
bpy.context.view_layer.objects.active=hero
camera=scene.camera
camera.data.ortho_scale=22.25
camera.location.y+=.32
camera.data.dof.use_dof=True
camera.data.dof.focus_distance=47.42
camera.data.dof.aperture_fstop=1.86
scene.render.image_settings.media_type='IMAGE'
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_depth='8'
scene.render.resolution_x=2400
scene.render.resolution_y=1500
scene.render.filepath='//森林发条救援.png'
scene.cycles.samples=44
scene.cycles.adaptive_threshold=.026
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            v=area.spaces.active
            v.region_3d.view_perspective='CAMERA'
            v.region_3d.view_camera_zoom=12
            v.overlay.show_overlays=False
            v.shading.color_type='MATERIAL'
            v.shading.show_cavity=True
for m in bpy.data.materials:
    if not m.use_nodes:continue
    bs=m.node_tree.nodes.get('Principled BSDF')
    if bs: m.diffuse_color=bs.inputs['Base Color'].default_value
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=root+'/森林发条救援.blend',compress=True)
scene.render.filepath=root+'/work/tableau.png'
prefs=bpy.context.preferences.addons['cycles'].preferences
try:
    prefs.compute_device_type='METAL'
    prefs.refresh_devices()
    for d in prefs.devices:d.use=d.type=='METAL'
    scene.cycles.device='GPU'
except:pass
bpy.ops.render.render(write_still=True)
