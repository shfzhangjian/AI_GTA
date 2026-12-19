"""Run in an empty background Blender session. Models face -Y."""
import bpy, bmesh, math, sys, os, json
from mathutils import Matrix, Vector
from math import sin, cos, pi
root=os.path.dirname(os.path.abspath(__file__))
os.chdir(root)
bpy.ops.wm.read_factory_settings(use_empty=True)
colors=dict(orange='ff7519',sun='ffad24',cream='ffefcd',white='fffefa',red='fa4128',ink='291833',ear='7c3031',blush='ff7560',sea='04babe',mint='55ffda',purple='9040e3',grape='57209b',pink='ef67cf',gold='ffbf23')
mats={}
for name,h in colors.items():
    m=bpy.data.materials.new('M_'+name)
    c=tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))+(1,)
    m.diffuse_color=c
    shader=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    shader.inputs['Base Color'].default_value=c
    shader.inputs['Roughness'].default_value=.32 if name=='ink' else .62
    mats[name]=m
def blob(c,x,z,d,a,b,r,angle=0,taper=0,s=1,n=16):
    # x, height, forward depth. Angle in the image plane.
    rot=Matrix.Rotation(math.radians(angle),3,'Y')
    def pw(v):return math.copysign(abs(v)**s,v)
    def vert(u,v):
        k=pw(sin(v)); w=pw(cos(v))*(1-k*taper)
        p=rot@Vector((a*w*pw(cos(u)),-r*w*pw(sin(u)),b*k))
        return bm.verts.new(p+Vector((x,-d,z)))
    rings=[[vert(0,-pi/2)]*n]
    for j in range(1,n//2):
        rings.append([vert(i*2*pi/n,(j*2/n-.5)*pi) for i in range(n)])
    rings.append([vert(0,pi/2)]*n)
    for lo,hi in zip(rings,rings[1:]):
        for i in range(n):
            face=bm.faces.new(list(dict.fromkeys([lo[i],hi[i],hi[i-1],lo[i-1]])))
            face.smooth=True
            face.material_index=list(mats).index(c)
def finish(name,x):
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bmesh.ops.triangulate(bm,faces=list(bm.faces))
    bottom=min(v.co.z for v in bm.verts)
    bm.transform(Matrix.Translation((0,0,-bottom)))
    mesh=bpy.data.meshes.new(name)
    used=sorted(set(f.material_index for f in bm.faces))
    for i in used:mesh.materials.append(list(mats.values())[i])
    for f in bm.faces:f.material_index=used.index(f.material_index)
    bm.to_mesh(mesh); bm.free()
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj);obj.location.x=x
    bpy.context.view_layer.objects.active=obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(island_margin=.002)
    bpy.ops.object.mode_set(mode='OBJECT')
    obj.select_set(False)
    bpy.context.view_layer.update()
    print(name,len(mesh.polygons),tuple(obj.dimensions))
bm=bmesh.new()
blob('orange',0,.01,0,.52,.446,.455,taper=-.01,s=.93,n=32)
blob('cream',0,-.195,.296,.43,.22,.155,s=.88,n=24)
# scarf and flowing ends
blob('sea',0,-.35,.015,.426,.098,.37,s=.83,n=24)
blob('sea',-.53,-.289,-.12,.29,.088,.09, -22,.0,.77)
blob('mint',-.5,-.404,-.118,.21,.066,.06,13)
blob('gold',-.13,-.356,.367,.078,.078,.032)
for k in [-1,1]:
    blob('orange',k*.316,.343,.0,.181,.27,.147,k*23,.48,.85,24)
    blob('ear',k*.34,.38,.089,.102,.174,.063,k*23,.49,.86)
    blob('cream',k*.317,-.119,.258,.233,.124,.118,-k*22,.09,.91)
    blob('orange',k*.458,-.016,.09,.12,.09,.107,k*66,.53)
    blob('ink',k*.203,.034,.424,.058,.093,.031,k*8,0,.9)
    blob('white',k*.203-.013,.063,.451,.021,.024,.012,n=12)
    blob('ear',k*.208,.159,.398,.092,.029,.028,-k*20)
    blob('blush',k*.319,-.074,.377,.054,.028,.016,-k*7)
    blob('ink',k*.043,-.145,.457,.055,.014,.014,-k*12,n=12)
    blob('ear',k*.222,-.436,.145,.107,.068,.12)
blob('cream',0,-.092,.429,.15,.09,.053)
blob('ink',0,-.067,.482,.063,.04,.027,taper=-.25)
blob('sun',-.045,.417,.135,.078,.136,.074,-47,.38)
finish('Kitsu',-1)
bm=bmesh.new()
blob('purple',0,0,0,.505,.418,.416,s=.79,taper=.075,n=32)
for k in [-1,1]:
    blob('grape',k*.303,-.368,.108,.154,.094,.18,s=.81)
    blob('grape',k*.478,-.15,.075,.117,.145,.135,k*35)
    blob('gold',k*.319,.36,-.03,.117,.205,.105,k*26,.5,.87)
    blob('white',k*.171,.03,.392,.135,.136,.063,n=24)
    blob('ink',k*.138,.026,.448,.051,.078,.019)
    blob('white',k*.138-.015,.049,.466,.016,.021,.009,n=12)
    blob('ink',k*.17,.138,.425,.167,.039,.046,-k*22,0,.78)
    blob('pink',k*.32,-.099,.367,.051,.024,.016)
blob('ink',0,-.172,.401,.152,.062,.024,s=.75)
for k in [-1,1]:blob('white',k*.077,-.156,.425,.031,.049,.017,taper=-.42,n=12)
finish('Imp',1)
sys.path.insert(0,os.environ.get('BLENDER_QA',''))
if os.path.exists(sys.path[0]):
    import qa_check
    reports=[qa_check.run(objects=[name],profile='game') for name in ['Kitsu','Imp']]
    for result in reports:print(result['pass'],result['errors'],result['warnings'])
    json.dump(reports,open('mesh-report.json','w'),indent=2)
bpy.context.preferences.filepaths.save_version=0
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.shading.color_type='MATERIAL'
        area.spaces.active.region_3d.view_distance=4.6
        area.spaces.active.region_3d.view_rotation=(.766,.643,0,0)
        area.spaces.active.overlay.show_overlays=False
assert bpy.ops.wm.save_as_mainfile(filepath=os.path.join(root,'Island.blend'))=={'FINISHED'}
assert bpy.ops.export_scene.gltf(filepath=os.path.join(root,'cast.glb'),export_format='GLB',export_yup=True)=={'FINISHED'}
