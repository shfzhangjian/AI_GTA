"""Generate editable racing assets. Run in Blender background with --factory-startup."""
import bpy, bmesh, math, os
from mathutils import Vector, Matrix
from math import pi, sin, cos
from pathlib import Path
root=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
bpy.context.preferences.filepaths.save_version=0
def collection(name):
    c=bpy.data.collections.new(name)
    scene.collection.children.link(c)
    return c
def paint(name,hexcolor,met=.5,rough=.24,emit=0):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    col=tuple((int(hexcolor[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
    p.inputs['Base Color'].default_value=col
    p.inputs['Metallic'].default_value=met
    p.inputs['Roughness'].default_value=rough
    p.inputs['Coat Weight'].default_value=.38
    if emit:
        p.inputs['Emission Color'].default_value=col
        p.inputs['Emission Strength'].default_value=emit
    m.diffuse_color=col
    return m
white=paint('Ceramic','f5f6fc',.3)
orange=paint('Livery','ff560c',.29)
dark=paint('Graphite','1c2533',.52,.31)
metal=paint('Machined','687487',.81,.29)
chrome=paint('Titanium','bac1cf',.86,.18)
glass=paint('Polarized','0a2c44',.55,.09)
blue=paint('Ion','27ceff',.3,.2,3)
hot=paint('Burner','cbffff',.2,.15,4)
amber=paint('Marker','ff4605',.2,.22,3)
parts=[]
def create(name,v,f,mat,b=.014,smooth=False):
    me=bpy.data.meshes.new(name)
    me.from_pydata(v,[],f)
    bm=bmesh.new();bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    assert all(e.is_manifold for e in bm.edges),name
    bm.to_mesh(me);bm.free();me.update()
    o=bpy.data.objects.new('SM_'+name,me);group.objects.link(o);parts.append(o)
    me.materials.append(mat)
    for poly in me.polygons:poly.use_smooth=smooth or bool(b)
    if b:
        mod=o.modifiers.new('Edge radius','BEVEL');mod.segments=2;mod.width=b;mod.limit_method='ANGLE';mod.harden_normals=True
        mod=o.modifiers.new('Panel normals','WEIGHTED_NORMAL');mod.keep_sharp=True
    return o
def loft(name,rows,m,b=.025,smooth=False):
    # Sections run along the forward axis. Each tuple is y, x, z, half-width, half-height.
    v=[];faces=[]
    for y,x,z,w,h in rows:
        k=len(v)
        for i,j in [(-1,0),(-.85,.64),(-.48,1),(.48,1),(.85,.64),(1,0),(.77,-.77),(.42,-1),(-.42,-1),(-.77,-.77)]:
            v.append((x+i*w,y,z+j*h))
        if k:
            for i in range(10):
                a=k+i;d=k+(i+1)%10;faces.append((a,d,d-10,a-10))
    faces+= [tuple(range(10)),tuple(range(k,k+10))]
    return create(name,v,faces,m,b,smooth)
def box(name,center,size,m,b=.012,rot=0,axis='X'):
    matrix=Matrix.Rotation(rot,3,axis)
    v=[Vector(center)+matrix@Vector((i*size[0]/2,j*size[1]/2,k*size[2]/2)) for i in (-1,1) for j in(-1,1) for k in (-1,1)]
    return create(name,v,[(0,1,3,2),(4,5,7,6),(0,2,6,4),(1,5,7,3),(0,4,5,1),(2,3,7,6)],m,b)
def nozzle(name,x,y,z,r,R,depth,m,n=32):
    v=[];f=[]
    for d,a in [(0,R),(depth,R),(depth,r),(0,r)]:
        for i in range(n):
            t=2*pi*i/n;v.append((x+cos(t)*a,y+d,z+sin(t)*a))
    for j in range(4):
        for i in range(n):
            h=(j+1)%4;k=(i+1)%n
            f.append((i+j*n,k+j*n,k+h*n,i+h*n))
    return create(name,v,f,m,0)
def fin(name,x,yz,thick,m,b=.018,lean=0):
    v=[(x+d*thick+z*lean,y,z) for d in [-.5,.5] for y,z in yz];n=len(yz)
    faces=[tuple(range(n)),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    return create(name,v,faces,m,b)
group=collection('01 | Monocoque')
loft('Chassis',[(-2.84,0,0,.58,.22),(-2.28,0,.05,1.36,.45),(-.45,0,.11,1.61,.61),(2,0,.12,1.03,.42),(4.69,0,.05,.23,.1)],dark,.06)
loft('Pearl spine',[(-2,0,.36,.45,.21),(-.4,0,.44,.96,.41),(1.5,0,.35,1.02,.33),(3.83,0,.17,.56,.16),(4.81,0,.09,.19,.09)],white,.045)
loft('Nose stripe',[(2.46,0,.56,.22,.023),(3.8,0,.34,.18,.022),(4.82,0,.17,.13,.02)],orange,.009)
loft('Belly plate',[(-2.22,0,-.29,.76,.15),(.11,0,-.4,1.41,.19),(3.93,0,-.1,.48,.08)],metal)
group=collection('02 | Canopy')
for name,mat,offset in [('Canopy seal',metal,-.07),('Smoked glass',glass,0)]:
    o=loft(name,[(-1.52,0,.65+offset,.39,.12),(-.88,0,.79+offset,.66,.4),(-.05,0,.85+offset,.77,.53),(1.1,0,.69+offset,.74,.5),(2.39,0,.56+offset,.55,.12),(2.96,0,.45+offset,.19,.04)],mat,0,True)
    o.modifiers.new('Wind tunnel','SUBSURF').levels=2
fin('Tail keel',0,[(-2.61,.42),(-2.97,1.62),(-2.41,1.6),(-.74,.73)],.13,dark)
fin('Tail cap',0,[(-2.97,1.56),(-3.03,1.73),(-2.34,1.69),(-.81,.85)],.156,orange)
for i in range(4):box('Rudder detail',(0,-2.76-i*.03,1.03+i*.11),(.155,.11,.035),chrome,.004)
group=collection('03 | Swept aerofoils')
for d in (-1,1):
    def shell(name,rows,m,b=.024):
        return loft(name,[(y,x*d,z,w,h) for y,x,z,w,h in rows],m,b)
    shell('Wing spar',[(-2.9,2.17,-.15,.46,.06),(-1.63,1.97,0,1.02,.19),(.47,1.42,.1,1.1,.24),(2.81,1.04,.03,.13,.06)],dark)
    shell('Delta plate',[(-2.93,2.23,.02,.38,.055),(-1.7,2.18,.14,.75,.23),(.62,1.72,.28,.77,.22),(2.72,1.02,.18,.09,.08)],white)
    shell('Edge stripe',[(-3.18,2.67,-.04,.19,.06),(-1.77,2.68,.22,.31,.16),(.47,2.31,.32,.19,.14),(2.57,1.14,.21,.056,.08)],orange)
    shell('Keel tip',[(-3.29,2.79,-.133,.14,.042),(-1.69,2.83,.02,.26,.13),(.56,2.4,.13,.15,.06)],metal)
    shell('Wingtip lamp',[(-3.18,2.93,-.09,.017,.023),(-1.79,3.049,.09,.025,.044),(-.52,2.809,.19,.036,.025)],blue,.005)
    shell('Shroud',[(-1.72,1.19,.4,.49,.27),(-.6,1.24,.45,.73,.37),(.96,1.15,.43,.71,.32),(2.5,.97,.29,.36,.19),(3.28,.85,.18,.065,.063)],white)
    shell('Race line',[(-1.37,1.52,.676,.12,.027),(-.43,1.57,.807,.15,.04),(.99,1.42,.747,.142,.031),(2.48,1.11,.487,.087,.021)],orange,.009)
    shell('Outboard intake',[(-2.5,2.17,.17,.17,.13),(-1.58,2.16,.33,.325,.14),(-.43,2.02,.44,.264,.091)],dark)
    for j in range(7):
        box('Intake vane',(d*(2.16-.016*j),-1.79+j*.18,.46+j*.013),(.49,.066,.066),metal,.01,.18)
    fin('Canted stabilizer',d*2.5,[(-2.81,.05),(-3.32,1.12),(-2.84,1.04),(-1.31,.16)],.075,dark,.014,d*.42)
    fin('Winglet paint',d*2.5,[(-3.34,1.11),(-3.4,1.25),(-2.82,1.14),(-1.37,.25)],.082,orange,.009,d*.42)
    box('Tail marker',(d*2.24,-2.96,.024),(.54,.055,.06),amber,.01)
    for i in range(4):
        box('Panel hash',(d*(1.1+.09*i),.89,.761),(.043,.31,.025),dark,.003,-.16*d,'Z')
group=collection('04 | Ion drive')
for d in (-1,1):
    x=d*1.17
    for name,y,r,R,length,mat in [
        ('Turbine casing',-2.64,.44,.68,1.74,dark),('Thermal collar',-2.1,.46,.725,.16,metal),
        ('Conductive ring',-2.24,.43,.667,.07,blue),('Intake rim',-1.83,.52,.735,.155,chrome),
        ('Exhaust bell',-2.87,.44,.627,.41,metal),('Afterburner',-2.91,.398,.466,.09,blue),
        ('Nozzle interior',-2.84,.375,.405,.25,dark),('Plasma',-2.78,.005,.393,.15,hot),
        ('Front casing',.26,.3,.49,.71,metal)]:
        nozzle(name,x,y,.05,r,R,length,mat)
    for j in range(20):
        a=j*pi/10
        for y,r,m in [(-2.667,.63,chrome if j%4==0 else dark),(-2.295,.681,metal)]:
            box('Exhaust petal',(x+sin(a)*r,y,.05+cos(a)*r),(.155,.38,.075),m,.012,a,'Y')
    for j in range(3):
        box('Coolant return',(d*(.82+j*.215),-1.64,.735),(.126,.95,.088),metal,.023,.1)
for j in range(8):
    box('Diffuser blade',((j-3.5)*.128,-2.56,-.015),(.069,.93,.51),metal,.012,-.28)
box('Center light',(0,-2.919,.23),(.63,.12,.076),amber)
box('Spine grille',(0,-1.85,.589),(.8,1.42,.166),dark)
for j in range(8):box('Spine louver',(0,-2.48+j*.16,.692),(.78,.098,.069),metal,.009,.32)
def export(name):
    # Apply modifiers only on evaluated export meshes, consolidating draw calls by material.
    bpy.context.view_layer.update()
    graph=bpy.context.evaluated_depsgraph_get()
    merged={}
    for o in parts:
        evaluated=o.evaluated_get(graph)
        mesh=evaluated.to_mesh()
        mesh.transform(evaluated.matrix_world)
        mat=o.data.materials[0]
        if mat not in merged:merged[mat]=bmesh.new()
        merged[mat].from_mesh(mesh)
        evaluated.to_mesh_clear()
    bpy.ops.object.select_all(action='DESELECT')
    tmp=[];tris=0
    for m,bm in merged.items():
        mesh=bpy.data.meshes.new('export');bm.to_mesh(mesh);bm.free();mesh.update()
        tris+=len(mesh.loop_triangles)
        ob=bpy.data.objects.new(name+'_'+m.name,mesh)
        scene.collection.objects.link(ob);mesh.materials.append(m)
        ob.select_set(True);tmp.append(ob)
    print('ASSET',name,len(parts),'pieces',tris,'triangles')
    bpy.ops.export_scene.gltf(filepath=str(root.parent/'public'/(name+'.glb')),export_format='GLB',use_selection=True,export_yup=True,export_cameras=False,export_lights=False)
    for ob in tmp:bpy.data.objects.remove(ob,do_unlink=True)
def studio(name,target,position):
    group=collection('Studio | Cameras and lights')
    scene.world=bpy.data.worlds.new('Hangar');scene.world.color=(.075,.1,.15)
    for loc,power,size,col in [((3,2,8),1350,6,(1,.88,.71)),((-5,-3,4),1000,5,(.55,.77,1)),((2,-6,2),620,3,(1,.88,.8)),((0,6,2),1550,5,(.65,.87,1))]:
        l=bpy.data.lights.new('Softbox','AREA');l.energy=power;l.shape='DISK';l.size=size;l.color=col
        ob=bpy.data.objects.new('Softbox',l);group.objects.link(ob);ob.location=loc;ob.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    cam=bpy.data.objects.new('Camera',bpy.data.cameras.new('Camera'));group.objects.link(cam)
    cam.location=position;cam.rotation_euler=(Vector(target)-Vector(position)).to_track_quat('-Z','Y').to_euler()
    cam.data.lens=49;scene.camera=cam
    scene.render.engine='CYCLES';scene.cycles.samples=8;scene.cycles.use_denoising=True
    scene.render.resolution_x=1200;scene.render.resolution_y=750;scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='JPEG';scene.render.filepath=str(root/(name+'.jpg'))
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                area.spaces.active.shading.color_type='MATERIAL'
                area.spaces.active.overlay.show_overlays=False
    bpy.ops.wm.save_as_mainfile(filepath=str(root/(name+'.blend')))
    bpy.ops.render.render(write_still=True)
export('Falcon07')
studio('Falcon07',(0,.27,.25),(8.5,-10.7,6.8))

# Modular checkpoint truss, with a clear span of 21 m.
for obj in list(bpy.data.objects):bpy.data.objects.remove(obj,do_unlink=True)
parts.clear()
group=collection('05 | Timing gantry')
for side in [-1,1]:
    box('Plinth',(12*side,0,1.2),(2.15,3,3.6),dark,.14)
    for y in [-.82,.82]:
        box('Strut',(11.7*side,y,4.8),(1,.68,8),metal,.065)
        box('Gusset',(10.52*side,y,8.18),(1.06,.72,4.5),dark,.085,-side*.84,'Y')
        box('Beam',(0,y,10.16),(20,.75,1.05),metal,.064)
        box('Lamp',(0,y,9.59),(17,.48,.105),blue,.026)
        for j in range(8):
            box('Chevron',((1.25+j*1.1)*side,y-.422,10.18),(.45,.12,.82),orange,.032,side*.48,'Y')
    for i in range(5):
        box('Shield',(11.64*side,0,2.3+i*1.09),(1.38,2.6,.95),white if i%2 else orange,.077)
        box('LED',(10.929*side,0,2.31+i*1.09),(.18,2.22,.15),amber,.032)
    for j in range(6):
        box('Bracket',((j+1)*side*1.61,0,10.25),(.35,2.62,1.42),dark,.06)
    for j in range(5):
        box('Signal',(side*(1+j*.46),-1.3,10.18),(.29,.26,.57),blue,.024)
box('Sign',(0,0,10.19),(8,2.64,1.54),dark,.12)
export('Gantry')
studio('Gantry',(0,0,5),(11,-37,12))
import json
routes=json.loads((root/'paths.json').read_text())
for obj in list(bpy.data.objects):bpy.data.objects.remove(obj,do_unlink=True)
for idx,route in enumerate(routes):
    group=collection('06 | Circuit '+str(idx+1))
    points=route['frames']
    n=len(points)
    rails=[(-11,0,11,0,'Asphalt',dark),(11,-1.4,-11,-1.4,'Undertray',metal)]
    for d in [-1,1]:
        rails.extend([(11*d,-1.4,11*d,1.25,'Wall',metal),(10.95*d,.54,10.95*d,.84,'Red',amber),(10.9*d,.64,10.9*d,.72,'White',hot),(11*d,1.25,11.65*d,1.42,'Rim',chrome)])
    bpy.ops.object.select_all(action='DESELECT')
    for x,y,X,Y,name,m in rails:
        v=[];faces=[]
        for i,(p,r,u) in enumerate(points):
            for a,b in [(x,y),(X,Y)]:v.append(Vector(p)+Vector(r)*a+Vector(u)*b)
            j=2*i;k=(j+2)%(n*2)
            faces.append((j,j+1,k+1,k))
        me=bpy.data.meshes.new(name);me.from_pydata(v,[],faces);me.update()
        uv=me.uv_layers.new(name='Track UV')
        for i,poly in enumerate(me.polygons):
            a=i/n*round(route['length']/22);b=(i+1)/n*round(route['length']/22)
            for j,coord in zip(poly.loop_indices,[(0,a),(1,a),(1,b),(0,b)]):uv.data[j].uv=coord
        ob=bpy.data.objects.new('SM_'+name,me);group.objects.link(ob);ob.select_set(True);me.materials.append(m)
    bpy.ops.export_scene.gltf(filepath=str(root.parent/'public'/('Circuit'+str(idx)+'.glb')),export_format='GLB',use_selection=True,export_yup=True)
    for ob in group.objects:ob.hide_set(idx!=0)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.region_3d.view_distance=1150
            area.spaces.active.region_3d.view_location=(320,180,0)
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Circuits.blend'))
