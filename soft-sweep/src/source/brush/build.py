"""Blender 5.3, headless. Capture independent editable strands from the live game pose."""
import bpy, bmesh, json
from pathlib import Path
from mathutils import Vector
root=Path(__file__).resolve().parent
data=json.loads((root/'pose.json').read_text(encoding='utf8'))
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.unit_settings.scale_length=.001
scene.unit_settings.length_unit='MILLIMETERS'
def collection(name,parent):
    c=bpy.data.collections.new(name)
    parent.children.link(c)
    return c
handle=collection('Handle and ferrule',scene.collection)
base=collection('1050 individual bristles',scene.collection)
rows=[collection(f'Row {j+1}  -  210 strands',base) for j in range(5)]
def material(name,rgb,rough=.57,metal=0):
    m=bpy.data.materials.new(name)
    m.diffuse_color=(*rgb,1)
    m.metallic=metal
    m.roughness=rough
    m.use_nodes=True
    node=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    node.inputs['Base Color'].default_value=(*rgb,1)
    node.inputs['Roughness'].default_value=rough
    node.inputs['Metallic'].default_value=metal
    return m
for k,v in enumerate(data['parts']):
    name=['Seal','Ferrule','Ridge A','Ridge B','Shoulder','Grip','Pin A','Pin B'][k]
    geo=bpy.data.meshes.new(name)
    geo.from_pydata(v['verts'],[],[v['faces'][i:i+3] for i in range(0,len(v['faces']),3)])
    bm=bmesh.new()
    bm.from_mesh(geo)
    bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=.0001)
    bm.to_mesh(geo)
    bm.free()
    geo.update()
    ob=bpy.data.objects.new(name,geo)
    handle.objects.link(ob)
    geo.materials.append(material(name,v['rgb'],v['rough'],v['metal']))
palette={}
for i,v in enumerate(data['curves']):
    name=f'Bristle_{i+1:04d}'
    curve=bpy.data.curves.new(name,'CURVE')
    curve.dimensions='3D'
    curve.resolution_u=3
    curve.bevel_depth=1
    curve.bevel_resolution=2
    curve.use_fill_caps=True
    spline=curve.splines.new('BEZIER')
    spline.bezier_points.add(len(v['points'])-1)
    origin=Vector(v['points'][0][:3])
    for pt,pos in zip(spline.bezier_points,v['points']):
        pt.co=Vector(pos[:3])-origin
        pt.radius=pos[3]
        pt.handle_left_type=pt.handle_right_type='AUTO'
    tone=tuple(round(x*12)/12 for x in v['rgb'])
    if tone not in palette:palette[tone]=material(f'Fibre {len(palette)+1:03d}',v['rgb'])
    curve.materials.append(palette[tone])
    ob=bpy.data.objects.new(name,curve)
    ob.location=origin
    rows[i//210].objects.link(ob)
    ob['contact_pressure']=v['pressure']
    ob['flex']=v['flex']
target=Vector((3,15,20))
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type!='VIEW_3D':continue
        sp=area.spaces.active
        sp.overlay.show_floor=False
        sp.overlay.show_extras=False
        sp.shading.color_type='MATERIAL'
        sp.region_3d.view_rotation=Vector((.48,-1,-.46)).to_track_quat('-Z','Y')
        sp.region_3d.view_distance=79
        sp.region_3d.view_location=target
bpy.context.view_layer.update()
assert sum(o.type=='CURVE' for o in scene.objects)==1050
dest=root/'SoftBristles.blend'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(dest),compress=True)
bpy.ops.wm.open_mainfile(filepath=str(dest))
fibres=[o for o in bpy.context.scene.objects if o.type=='CURVE']
assert len(set(o.data.name for o in fibres))==1050
assert all(len(o.data.splines[0].bezier_points)==11 for o in fibres)
print('Verified 1050 editable curves and 11550 control points in saved file')
