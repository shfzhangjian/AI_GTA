"""Reconstruct Blender-local action curves from sampled Three.js skin matrices.
Called by bake.mjs after loading the editable Blender source.
"""
import json
import sys
from pathlib import Path
from math import tau, sin, cos
import bpy
from mathutils import Vector

folder = Path(__file__).parent
sys.dont_write_bytecode = True
sys.path.insert(0,str(folder))
from bake_rig import RigBaker, bind_probes
data = json.loads(Path(sys.argv[sys.argv.index('--')+1]).read_text(encoding='utf-8'))
sc = bpy.context.scene
rig = bpy.data.objects['Reef']

bpy.context.preferences.filepaths.save_version = 0
sc.render.fps,sc.render.fps_base = data['fps'],1
sc.frame_start = 1
baker = RigBaker(rig,data['bones'])
bpy.context.view_layer.objects.active = rig
bpy.ops.object.select_all(action='DESELECT')
rig.select_set(True)
meshes = [o for o in rig.children if o.type=='MESH' and o.visible_get()]
probes = bind_probes(meshes,data['bind'])

labels = dict(spike='扣球',block='拦网',dive='鱼跃救球',pancake='贴地救球',softblock='软拦网',
              serve='跳发',float='飘球',under='下手发球',dig='垫球',lunge='跨步救球',
              tomahawk='上手防守',set='二传',bump='垫传',backset='背传',roll='轻扣',
              pokey='指关节吊球',sky='高发球',run='跑动',shuffle='滑步',retreat='后撤',
              ready='准备',cheer='庆祝',hold='持球')
reel = {}
markers,cuts = [],set()
stats = []
duration = 0
for idx,clip in enumerate(data['clips'],1):
    name = clip['name']
    curves = baker.channels(clip)
    contact = clip['at']
    label = clip.get("label") or labels.get(name,name)
    label_en = f'{idx:02d}  {name}'
    events = [(frame+1,label) for frame,label in clip.get('events',[])]
    if contact is not None:
        events.append((contact+1,'Contact'))
    action = baker.create_action(label_en,curves,sorted(events))
    action['clip'] = name
    action['seconds'] = clip['seconds']
    action['label'] = label
    action['tip'] = clip.get('tip','')
    if contact is not None:
        action['contact_frame'] = contact + 1
    baker.activate(action)
    error = baker.check_skin(clip,probes,meshes)
    print(f'{label_en}: {len(clip["keys"])} frames, max. skin error {error*1000:.5f} mm')
    start = duration + 1
    markers.append((start,f'{idx:02d} {label}'))
    if contact is not None:
        markers.append((start+contact,'击掌' if name.startswith('five') else '触球'))
    stats.append((clip,start,error))
    # A short held cut between takes avoids interpolating unrelated end poses.
    for key,vals in curves.items():
        reel.setdefault(key,[]).extend(vals+[vals[-1]]*8)
    duration += len(clip['keys'])+8
    cuts.add(duration)
editor = baker.create_action('00  Summer Volley',reel,markers,cuts)
baker.activate(editor)
sc.timeline_markers.clear()
for frame,label in markers:
    sc.timeline_markers.new(label,frame=frame)
err = max(baker.check_skin(clip,probes,meshes,offset) for clip,offset,_ in stats)
print('Reel verified:',len(stats),'clips,',duration,'frames,',len(probes),'probes, max. skin error',round(err*1000,6),'mm')

# Standalone study scene. The lights and floor are independent of the master
# asset. Hiding the collection leaves just the original editable rig and meshes.
studio = bpy.data.collections.new('Preview studio')
sc.collection.children.link(studio)
def obj(name,block):
    o = bpy.data.objects.new(name,block)
    studio.objects.link(o)
    o.hide_select = True
    return o
floor_mesh = bpy.data.meshes.new('Floor')
floor_mesh.from_pydata([(-30,-30,-.012),(30,-30,-.012),(30,30,-.012),(-30,30,-.012)],[],[(0,1,2,3)])
floor = obj('Floor',floor_mesh)
floor_mat = bpy.data.materials.new('Studio blue')
floor_mat.diffuse_color = (.15,.35,.43,1)
next(n for n in floor_mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs['Base Color'].default_value = floor_mat.diffuse_color
floor.data.materials.append(floor_mat)
floor_shader = next(n for n in floor_mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
floor_shader.inputs['Roughness'].default_value = .98
floor_shader.inputs['Emission Color'].default_value = (.045,.12,.195,1)
floor_shader.inputs['Emission Strength'].default_value = .8
# Concentric 0.5 m ground ticks give a scale for footwork and slide distance.
points,faces = [],[]
for rad in (.5,1,1.5):
    for i in range(96):
        ang = i*tau/96
        size = .023 if not i%12 else .057
        width = .003/rad if i%12 else .007/rad
        j = len(points)
        for a,d in [(ang-width,rad),(ang-width,rad+size),(ang+width,rad+size),(ang+width,rad)]:
            points.append((d*cos(a),d*sin(a),-.009))
        faces.append((j,j+1,j+2,j+3))
mark_geo=bpy.data.meshes.new('Scale markings')
mark_geo.from_pydata(points,[],faces)
marks=obj('Ground scale • 0.5 m',mark_geo)
ink=bpy.data.materials.new('Measurement ink')
ink.diffuse_color=(.53,.73,.76,1)
next(n for n in ink.node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs['Base Color'].default_value=ink.diffuse_color
marks.data.materials.append(ink)
target = Vector((0,-.18,1.39))
def point(o,position):
    o.location = position
    o.rotation_euler = (target-o.location).to_track_quat('-Z','Y').to_euler()
for name,position,power,size,tint in [
        ('Key',(-3.2,-4.5,6),275,3.7,(1,.90,.77)),
        ('Fill',(4.5,-2.1,3.3),175,4.4,(.74,.89,1)),
        ('Rim',(-1.7,3.1,4.9),385,3,(.93,.97,1))]:
    light = bpy.data.lights.new(name,'AREA')
    light.color = tint
    light.energy = power
    light.shape = 'DISK'
    light.size = size
    point(obj(name,light),position)
sun = bpy.data.lights.new('Sun','SUN')
sun.energy = 1.46
sun.angle = .11
sun.color = (1,.96,.86)
point(obj('Sun',sun),(-2.3,-2.7,8.7))
if not sc.world:
    sc.world = bpy.data.worlds.new('Studio sky')
sc.world.color = (.45,.58,.63)
camera = obj('Action camera',bpy.data.cameras.new('Action camera'))
sc.camera = camera
point(camera,(4.15,-6,2.67))
camera.data.type = 'ORTHO'
camera.data.ortho_scale = 5.05
sc.render.resolution_x = 1200
sc.render.resolution_y = 900
sc.render.resolution_percentage = 100
sc.render.image_settings.file_format = 'PNG'
sc.render.filepath = '//renders/volley_'
sc.render.fps = data['fps']
sc.frame_set(stats[0][1]+(stats[0][0]['at'] or 0))
overview = bpy.data.texts.new('动作说明')
overview.write('盛夏排球  /  Summer Volley\n\n')
overview.write('空格播放动作合集。按时间轴标记检查准备动作、击球与落地。\n')
overview.write('选中 Reef 骨架，在动画摄影表的动作编辑器中切换独立动作。\n')
overview.write('独立动作中可查看蹬地、触球和落地标记。救球还标有滑行、推地及收膝时刻。\n')
overview.write('动作以澜夏的姿态烘焙。切换大纲视图中 01–08 系列的眼睛图标可预览其他造型。\n')
overview.write('双人托举和双星合击按相同风格配对。请在 Partners.blend 中查看赛后双人动作。\n')
overview.write('每秒 60 帧。Root 保存角色位移和起跳。其余骨骼使用姿态空间关键帧。\n')
overview.write('场景为动作研究工程，球、对手和环境在游戏运行时模拟。\n\n')
overview.write('起始帧     触球帧     动作\n')
for clip,start,_ in stats:
    at = str(start+clip['at']) if clip['at'] is not None else '  —'
    overview.write(f"{start:4d}       {at:>4}      {clip['name']}   {clip.get('label','')}\n")
sc['fps_baked'] = data['fps']
sc['clips'] = len(stats)
sc['rig_joints'] = len(data['bones'])
sc['max_surface_error_mm'] = err*1000
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        v = area.spaces.active
        v.shading.type = 'SOLID'
        v.shading.color_type = 'MATERIAL'
        v.overlay.show_overlays = False
        v.region_3d.view_location = target
        v.region_3d.view_rotation = camera.rotation_euler.to_quaternion()
        v.region_3d.view_distance = 4.35
        v.region_3d.view_perspective = 'ORTHO'
bpy.ops.wm.save_as_mainfile(filepath=str(folder/'ActionStudy.blend'),compress=True)
