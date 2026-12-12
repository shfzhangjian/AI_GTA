"""Blender 5.2 | Build the navigable Earth, preview rig and runtime geometry.
Run Blender -b -P blender/earth.py from the project root.
"""
import bpy, math, pathlib, numpy as np
from mathutils import Vector
root=pathlib.Path(__file__).resolve().parent.parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine="CYCLES"
scene.cycles.samples=16
scene.render.resolution_x=1200
scene.render.resolution_y=960
scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX'
scene.world=bpy.data.worlds.new("Starlit ocean")
scene.world.color=(.002,.005,.018)
scene.world.use_nodes=True
sky=scene.world.node_tree
pattern=sky.nodes.new('ShaderNodeTexVoronoi')
pattern.location=(-540,280)
pattern.inputs['Scale'].default_value=158.
coords_node=sky.nodes.new('ShaderNodeTexCoord')
coords_node.location=(-830,280)
sky.links.new(coords_node.outputs['Normal'],pattern.inputs['Vector'])
stars=sky.nodes.new('ShaderNodeValToRGB')
stars.location=(-250,300)
stars.color_ramp.elements[0].color=(1.45,1.75,2.1,1.)
stars.color_ramp.elements[1].position=.061
stars.color_ramp.elements[1].color=(.002,.006,.016,1.)
sky.links.new(pattern.outputs['Distance'],stars.inputs['Fac'])
sky.links.new(stars.outputs[0],sky.nodes.get('Background').inputs['Color'])
def pic(name):
    return bpy.data.images.load(str(root/'public'/'earth'/name))
dem=pic('elevation.jpg')
dem.colorspace_settings.name='Non-Color'
w,h=dem.size
buf=np.empty(w*h*4,dtype=np.float32)
dem.pixels.foreach_get(buf)
height=buf.reshape(h,w,4)[:,:,0]
nx,ny=480,240
def coords(u,v,r,terrain):
    a=(u-.5)*math.tau
    b=(v-.5)*math.pi
    if terrain:
        ht=float(height[min(h-1,int(v*h)), int(u*w)%w])
        r += 6400./6378137.*7.*ht
    return (r*math.cos(b)*math.sin(a),-r*math.cos(b)*math.cos(a),r*math.sin(b)*(1.-1./298.257223563))
def globe(name,r,tex,terrain=True):
    mesh=bpy.data.meshes.new(name)
    obj=bpy.data.objects.new(name,mesh)
    scene.collection.objects.link(obj)
    a,b=(nx,ny) if terrain else (200,100)
    uv=[(i/a,j/b) for j in range(b+1) for i in range(a+1)]
    faces=[]
    for j in range(b):
        for i in range(a):
            k=j*(a+1)+i
            faces.append((k,k+1,k+a+2,k+a+1))
    mesh.from_pydata([coords(u,v,r,terrain) for u,v in uv],[],faces)
    mesh.update()
    layer=mesh.uv_layers.new()
    for poly in mesh.polygons:
        poly.use_smooth=True
    vals=np.array([uv[k] for f in faces for k in f],np.float32).flatten()
    layer.data.foreach_set("uv",vals)
    mat=bpy.data.materials.new(name)
    mat.use_nodes=True
    nt=mat.node_tree
    bs=nt.nodes.get("Principled BSDF")
    bs.inputs["Roughness"].default_value=.64
    img=nt.nodes.new('ShaderNodeTexImage')
    img.image=pic(tex)
    img.location=(-690,320)
    if terrain:
        nt.links.new(img.outputs[0],bs.inputs["Base Color"])
        el=nt.nodes.new('ShaderNodeTexImage')
        el.image=dem
        el.location=(-680,-100)
        bump=nt.nodes.new('ShaderNodeBump')
        bump.location=(-330,-130)
        bump.inputs['Strength'].default_value=.45
        bump.inputs['Distance'].default_value=.012
        nt.links.new(el.outputs[0],bump.inputs['Height'])
        nt.links.new(bump.outputs[0],bs.inputs['Normal'])
        grazing=nt.nodes.new('ShaderNodeLayerWeight')
        grazing.location=(-670,-530)
        edge=nt.nodes.new('ShaderNodeMath')
        edge.operation='POWER'
        edge.location=(-455,-520)
        edge.inputs[1].default_value=3.2
        nt.links.new(grazing.outputs['Facing'],edge.inputs[0])
        bs.inputs['Emission Color'].default_value=(.055,.5,1.95,1.)
        nt.links.new(edge.outputs[0],bs.inputs['Emission Strength'])
        obj["Elevation exaggeration"]=7.
        obj["Geodesy"]="WGS84 ellipsoid, equatorial radius normalized to 1"
    else:
        alpha=nt.nodes.new("ShaderNodeMath")
        alpha.location=(-300,50)
        alpha.operation='MULTIPLY'
        alpha.inputs[1].default_value=.35
        nt.links.new(img.outputs[0],alpha.inputs[0])
        nt.links.new(alpha.outputs[0],bs.inputs["Alpha"])
    mesh.materials.append(mat)
    return obj
earth=globe("Terra • NASA Blue Marble / GEBCO",1.,'blue-marble.jpg')
earth.select_set(True)
bpy.context.view_layer.objects.active=earth
bpy.ops.export_scene.gltf(filepath=str(root/'public/models/earth.glb'),export_format='GLB',use_selection=True,export_materials='NONE',export_texcoords=True,export_normals=False,export_cameras=False,export_animations=False)
cloud=globe('Cloud deck',1.008,'clouds.webp',False)
cloud.keyframe_insert(data_path='rotation_euler',frame=1)
cloud.rotation_euler[2]=.24
cloud.keyframe_insert(data_path='rotation_euler',frame=480)
cloud.hide_set(True) # Keep the solid modeling viewport clear. Clouds render normally.
scene.frame_end=480
scene.frame_set(1)
def aim(obj,position):
    obj.location=position
    obj.rotation_euler=(-Vector(position)).to_track_quat('-Z','Y').to_euler()
sun=bpy.data.lights.new("Pacific morning",'SUN')
sun.energy=4.35
sun.angle=.06
light=bpy.data.objects.new("Pacific morning",sun)
scene.collection.objects.link(light)
aim(light,(4.2,.15,2.3))
cam=bpy.data.cameras.new("Chart")
camera=bpy.data.objects.new("Chart",cam)
scene.collection.objects.link(camera)
aim(camera,coords(.822,.59,3.85,False))
scene.camera=camera
bpy.ops.file.pack_all()
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.region_3d.view_perspective='CAMERA'
        area.spaces.active.overlay.show_overlays=False
        area.spaces.active.shading.color_type='TEXTURE'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'blender/Earth.blend'),compress=True)
