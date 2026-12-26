"""Fractured granite library. Run with Blender --background --factory-startup -P."""
import bpy,bmesh,math,random
from mathutils import Vector,noise
from pathlib import Path
root=Path(__file__).resolve().parents[1]
scene=bpy.context.scene
for obj in list(scene.objects):
    bpy.data.objects.remove(obj,do_unlink=True)
bpy.context.preferences.filepaths.save_version=0
scene.unit_settings.system='METRIC'
slate=bpy.data.materials.new('Gneiss • Alpine')
slate.diffuse_color=(.18,.195,.21,1)
rng=random.Random(417)
for i in range(12):
    small=i>=6
    bm=bmesh.new()
    bmesh.ops.create_icosphere(bm,subdivisions=2 if small else 4,radius=1)
    planes=[]
    # Intersect sets of differently tilted joints, then break fresh surfaces.
    for j in range(14):
        yaw=j*2.399
        nz=rng.uniform(-.6,.6)
        if j==0:nz=4.2
        if j==1:nz=-4.2
        n=Vector((math.cos(yaw),math.sin(yaw),nz)).normalized()
        planes.append((n,rng.uniform(.61,.94)))
    shift=Vector([rng.uniform(3,20) for _ in range(3)])
    fault=rng.uniform(1,4)
    for v in bm.verts:
        p=v.co.normalized()
        plane=max(n.dot(p)/d for n,d in planes)
        p=p/max(.95,plane)
        fold=p.z+.18*p.x+.125*p.y
        vein=abs(math.sin(fold*9.7+fault+noise.noise(p*2.8+shift)*.51))
        f=noise.noise(shift+p*2.7)*.147+noise.noise(shift+p*7.5)*.065
        p*=1+f-(1-vein)**3*.096
        p.x+=p.z*.14
        v.co=p
    for q in range(3):
        lo=min(v.co[q] for v in bm.verts)
        hi=max(v.co[q] for v in bm.verts)
        for v in bm.verts:v.co[q]=(v.co[q]-lo)*2/(hi-lo)-1
    bm.normal_update()
    for f in bm.faces:f.smooth=True
    assert all(e.is_manifold for e in bm.edges)
    assert bm.calc_volume(signed=True)>0
    mesh=bpy.data.meshes.new('Granite%02d'%i)
    bm.to_mesh(mesh);bm.free()
    mesh.materials.append(slate)
    ob=bpy.data.objects.new(mesh.name,mesh)
    scene.collection.objects.link(ob)
    ob.location=(i%4*2.8-4.2,i//4*3-3,0)
    print(ob.name,len(mesh.vertices),len(mesh.polygons),mesh.validate())
for ar in bpy.context.screen.areas:
    if ar.type=='VIEW_3D':
        ar.spaces.active.region_3d.view_distance=14
        ar.spaces.active.shading.show_cavity=True
bpy.ops.wm.save_as_mainfile(filepath=str(root/'source'/'granite.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(root/'assets'/'granite.glb'),export_format='GLB',export_yup=True,export_animations=False)
