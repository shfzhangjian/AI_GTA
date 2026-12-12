"""Blender -b --factory-startup --python-exit-code 1 -P blender/src/build.py -- save 72"""
import os,sys,time,math
from pathlib import Path
root=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(root/'src'))
from studio import *
import studio
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
mode=args[0] if args else 'preview'
frame=int(args[1]) if len(args)>1 else 72
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
for cl in list(bpy.data.collections):bpy.data.collections.remove(cl)
scene.view_settings.view_transform='Standard'
scene.view_settings.look='None'
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGB'
scene.render.fps=24;scene.frame_start=1;scene.frame_end=144
scene.render.resolution_x=3840;scene.render.resolution_y=2160
scene.render.resolution_percentage=100
scene.render.film_transparent=False
scene.render.use_persistent_data=True
scene.eevee.taa_render_samples=42;scene.eevee.taa_samples=12
scene.eevee.shadow_pool_size='1024'
scene.eevee.shadow_ray_count=2
scene.eevee.shadow_step_count=6
scene.render.filepath='//frames/Wind_'
scene.render.image_settings.compression=20
lighting()
compositing()
cam=bpy.data.cameras.new('27 mm • The Windward Isle')
cam.lens=27;cam.clip_end=1200;cam.clip_start=.045
camera=scene.camera=obj('Aster / The Windward Isle',cam)
for f,x,y,z,az,tilt in [(1,-.52,-9.7,1.93,.006,-.035),(145,.29,-8.28,2.2,-.006,-.051)]:
    key(camera,'location',f,(x,y,z))
    key(camera,'rotation_euler',f,(pi/2+tilt,0,az))
scene.frame_set(frame)
modules=['sky','highlands','sanctuary','lake','meadow','traveler','tree','flight']
for name in modules:
    print('Building',name,flush=True)
    random.seed(1438+modules.index(name))
    module=__import__(name)
    if name=='traveler':
        ob=module.build(mat);ob.location=(-2.12,0,.028)
    elif name=='sanctuary':
        ob=module.build(mat);ob.location=(24.5,102,-1.5)
    elif name=='tree':
        ob=module.build(mat);ob.location=(-5.18,-.15,.035)
    else:module.build()
scene.frame_set(frame)
scene.name='风栖之屿  /  Asterwind'
about=bpy.data.texts.new('00 • 工程说明.txt')
about.write((root/'src/guide.txt').read_text())
if (root/'ambience.wav').exists():
    audio=scene.sequence_editor_create().strips.new_sound('风、鸟鸣与水声',str(root/'ambience.wav'),1,1)
    audio.sound.pack()
    audio.sound.filepath='//ambience.wav'
    scene.render.use_sequencer=False
scene.timeline_markers.new('出发 • Opening',frame=1)
scene.timeline_markers.new('风栖之屿 • Key art',frame=72)
scene.timeline_markers.new('抵达 • Landing',frame=144)
for screen in bpy.data.screens:
    if screen.name=='Scripting':
        for area in screen.areas:
            if area.type=='TEXT_EDITOR':area.spaces.active.text=about
    if screen.name!='Layout':continue
    for area in screen.areas:
        if area.type=='VIEW_3D':
            view=area.spaces.active
            view.region_3d.view_perspective='CAMERA'
            view.region_3d.view_camera_zoom=11
            view.overlay.show_overlays=False
            view.clip_end=1200
            view.shading.color_type='MATERIAL'
            view.shading.show_cavity=True
            view.shading.cavity_type='WORLD'
            view.shading.type='MATERIAL'
            view.shading.use_scene_lights=True
            view.shading.use_scene_world=True
            view.shading.studiolight_background_alpha=1
            view.shading.use_scene_world_render=True
            view.shading.use_scene_lights_render=True
            view.shading.use_compositor='DISABLED'
            view.region_3d.view_distance=10
            view.region_3d.view_location=(-1,0,1)
print('Objects:',len(scene.objects),'materials:',len(bpy.data.materials),flush=True)
if mode in ('final','save'):
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(root/'Asterwind.blend'),compress=True)
    if mode=='save':sys.exit(0)
    scene.render.filepath=str(root/'Asterwind.png')
else:
    scene.render.resolution_percentage=30 if mode=='preview' else 50
    scene.eevee.taa_render_samples=4 if mode=='preview' else 10
    scene.render.filepath=str(root/'work'/f'{mode}{frame}.png')
bpy.ops.render.render(write_still=True)
