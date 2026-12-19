# Run in a new Blender background process with factory startup.
import bpy,bmesh,math,json
from pathlib import Path
from mathutils import Vector,Euler
root=Path(__file__).resolve().parents[1]
if not bpy.app.background or bpy.data.filepath:
    raise RuntimeError('Run in a fresh background process with --factory-startup')
(root/'qa').mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
materials={}
Y='ffbd0a';W='fff7da';D='202036';B='383d59';R='fa3a26';S='ffb67b';A='ffa329';O='dc621a';C='8adced';M='8a9bb4'
def mat(c):
    if c not in materials:
        m=bpy.data.materials.new('M_'+c)
        m.diffuse_color=tuple((v/255)**2.2 for v in bytes.fromhex(c))+(1,)
        n=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
        n.inputs['Base Color'].default_value=m.diffuse_color
        n.inputs['Roughness'].default_value=.68
        materials[c]=m
    return materials[c]
def group(name,origin=(0,0,0)):
    global mesh,geo,base
    geo=bmesh.new();mesh=bpy.data.meshes.new(name);base=Vector(origin)
    ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob);ob.location=origin
def finish():
    bmesh.ops.triangulate(geo,faces=list(geo.faces))
    geo.to_mesh(mesh);geo.free();mesh.update()
def shape(c,p,size,typ='ball',r=0,rot=(0,0,0),n=12):
    b=bmesh.new()
    if typ=='ball':bmesh.ops.create_uvsphere(b,u_segments=n,v_segments=n//2,radius=0.5)
    elif typ=='box':bmesh.ops.create_cube(b,size=1)
    else:bmesh.ops.create_cone(b,cap_ends=True,segments=n,radius1=.5,radius2=.08 if typ=='tip' else .5,depth=1)
    bmesh.ops.scale(b,vec=size,verts=list(b.verts))
    if r:bmesh.ops.bevel(b,geom=list(b.edges),offset=r,segments=2,affect='EDGES')
    q=Euler(rot).to_matrix() if isinstance(rot,tuple) else rot.to_matrix()
    idx=mesh.materials.find(mat(c).name)
    if idx<0:idx=len(mesh.materials);mesh.materials.append(mat(c))
    v={a:geo.verts.new(q@a.co+Vector(p)-base) for a in b.verts}
    for face in b.faces:
        f=geo.faces.new([v[a] for a in face.verts]);f.material_index=idx;f.smooth=typ=='ball'
    b.free()
def box(c,p,s,r=0,rot=(0,0,0)):shape(c,p,s,'box',r,rot)
def rod(c,a,b,d,n=10):
    v=Vector(b)-Vector(a)
    shape(c,(Vector(a)+Vector(b))*.5,(d,d,v.length),'rod',0,v.to_track_quat('Z','Y'),n)
for j in [-1,1]:
    y=.68*j
    group('WheelRear' if j<0 else 'WheelFront',(0,y,.33))
    for width,d,c in [(.21,.66,D),(.23,.49,M),(.25,.395,B),(.27,.185,Y)]:
        rod(c,(-width/2,y,.33),(width/2,y,.33),d,24)
    for i in range(6):
        a=math.pi*i/3
        box(M,(0,y+.133*math.sin(a),.33+.133*math.cos(a)),(.26,.044,.13),.01,(-a,0,0))
    finish()
group('Scooter')
box(B,(0,0,.335),(.65,1.15,.14),.06)
box(Y,(0,-.46,.56),(.78,1.18,.49),.20)
box(D,(0,-.27,.82),(.72,.91,.18),.087)
box(Y,(0,.52,.745),(.68,.29,.92),.13,(.21,0,0))
shape(Y,(0,.705,.623),(.45,.82,.27))
box(R,(0,-1.038,.585),(.45,.08,.135),.034)
box(W,(0,-1.012,.408),(.34,.058,.15),.016)
for k in [-1,1]:
    rod(B,(k*.16,.68,.32),(k*.16,.51,.88),.085)
    rod(B,(k*.17,-.68,.33),(k*.17,-.26,.44),.12)
    rod(M,(k*.37,.49,1.24),(k*.54,.54,1.54),.037)
    shape(D,(k*.55,.54,1.55),(.22,.09,.17))
    shape(C,(k*.55,.519,1.55),(.19,.07,.14))
    rod(B,(k*.29,-.79,.59),(k*.29,-.967,.59),.08)
    shape(A,(k*.29,-.975,.59),(.126,.102,.112))
rod(D,(-.56,.465,1.225),(.56,.465,1.225),.079)
shape(Y,(0,.49,1.23),(.69,.43,.34))
rod(B,(0,.64,1.23),(0,.719,1.23),.28,20)
rod(W,(0,.7,1.23),(0,.736,1.23),.226,20)
# Insulated box and reflective tape
box(D,(0,-.828,.83),(.925,.695,.12),.04)
box(Y,(0,-.83,1.097),(.9,.66,.48),.062)
box(D,(0,-.83,1.307),(.942,.69,.055),.02)
box(Y,(0,-.83,1.379),(.964,.71,.12),.047)
box(W,(0,-.83,.955),(.911,.674,.045),.018)
for k in [-1,1]:
    box(B,(k*.374,-1.16,1.17),(.05,.026,.25),.010)
    box(W,(k*.374,-1.179,1.188),(.068,.021,.066),.007)
finish()
group('Rider',(0,0,.8))
shape(B,(0,-.08,.99),(.64,.56,.36))
for k in [-1,1]:
    rod(B,(k*.2,-.14,1.01),(k*.33,.262,.812),.245)
    rod(D,(k*.33,.27,.87),(k*.345,.135,.486),.19)
    shape(B,(k*.33,.24,.826),(.24,.233,.237))
    box(W,(k*.35,.18,.464),(.224,.36,.128),.053)
    box(R,(k*.35,.18,.517),(.21,.319,.093),.04)
    rod(Y,(k*.216,.032,1.312),(k*.41,.11,1.145),.206)
    shape(Y,(k*.404,.113,1.15),(.22,.22,.22))
    rod(Y,(k*.41,.1,1.15),(k*.462,.41,1.23),.185)
    shape(D,(k*.46,.433,1.231),(.177,.2,.18))
shape(Y,(0,-.012,1.228),(.704,.58,.684),rot=(-.19,0,0),n=16)
shape(R,(0,.03,1.49),(.616,.59,.189))
shape(D,(0,.068,1.785),(.873,.825,.8),n=20)
shape(S,(0,.216,1.779),(.811,.739,.707),n=20)
for k in [-1,1]:
    shape(S,(k*.392,.155,1.74),(.146,.152,.174))
    shape(D,(k*.145,.555,1.805),(.08,.055,.138))
    shape(W,(k*.153,.58,1.833),(.029,.014,.034),n=8)
    shape('ff8063',(k*.233,.502,1.724),(.099,.061,.051))
    shape(D,(k*.255,.415,1.963),(.26,.17,.231))
shape(D,(0,.57,1.699),(.198,.046,.126))
shape(R,(0,.581,1.667),(.129,.031,.057))
shape(D,(0,.11,1.989),(1.003,1.034,.524),n=24)
shape(Y,(0,.108,2.092),(1.029,1.092,.658),n=24)
shape(Y,(0,.499,1.996),(.887,.485,.075),n=16)
for k in [-1,1]:
    for i in range(3):
        shape(W,(k*(.481+.037*i),-.078-.068*i,2.074+.044*i),(.113,.286,.108),rot=(-.49,0,0))
    shape(B,(k*.437,.124,1.934),(.092,.229,.24))
    shape(Y,(k*.468,.124,1.933),(.06,.16,.166))
finish()
group('Scarf',(-.236,-.13,1.508))
box(R,(-.394,-.335,1.543),(.17,.538,.083),.038,(-.16,0,-.68))
box(R,(-.628,-.666,1.67),(.173,.35,.08),.035,(-.54,0,-.509))
finish()
group('Mao',(.055,-.83,1.432))
shape(A,(.055,-.83,1.587),(.567,.444,.427),n=16)
shape(W,(.055,-.963,1.533),(.431,.204,.227))
for k in [-1,1]:
    x=.055+k*.18
    shape(A,(x,-.821,1.777),(.216,.183,.238),'tip',rot=(0,k*.27,0),n=8)
    shape('ff8e82',(x,-.87,1.797),(.115,.109,.138),'tip',rot=(0,k*.27,0),n=8)
    shape(D,(.055+k*.112,-1.035,1.613),(.048,.035,.066))
    shape(W,(x,-1.016,1.454),(.122,.165,.098))
    shape(O,(.055+k*.083,-.986,1.724),(.034,.043,.102),rot=(-.56,0,0))
    shape(D,(.055+k*.024,-1.065,1.546),(.054,.012,.014),rot=(0,-k*.45,0))
shape(D,(.055,-1.067,1.568),(.049,.021,.028))
finish()
bpy.context.view_layer.update()
bpy.context.scene.view_settings.view_transform='Standard'
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            sp=area.spaces.active
            sp.shading.color_type='MATERIAL';sp.overlay.show_overlays=False
            sp.region_3d.view_location=(0,0,1.2);sp.region_3d.view_distance=4.5
bpy.ops.wm.save_as_mainfile(filepath=str(root/'assets/Rider.blend'))
try:
    import qa_check,review_shots
    qa=qa_check.run(profile='game',uv=False,eps=.0002)
    (root/'qa/report.json').write_text(json.dumps(qa,indent=2))
    print(qa['errors'],qa['warnings'])
    for mode in ('material','wire','random'):
        review_shots.run(out=str(root/f'qa/{mode}.png'),views=['front','right','back','three_quarter'],mode=mode,res=360 if mode=='material' else 210)
except ImportError:pass
bpy.ops.export_scene.gltf(filepath=str(root/'assets/Rider.glb'),export_format='GLB',export_animations=False,export_yup=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(root/'assets/Rider.glb'))
pts=[o.matrix_world@Vector(p) for o in bpy.context.scene.objects if o.type=='MESH' for p in o.bound_box]
print('Round trip',len(bpy.context.scene.objects),len(bpy.data.materials),[round(max(p[i] for p in pts)-min(p[i] for p in pts),3) for i in range(3)],sum(len(o.data.polygons) for o in bpy.context.scene.objects if o.type=='MESH'))
