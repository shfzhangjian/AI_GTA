"""Validate game assets via a clean Blender round trip.
blender --background --factory-startup --python-exit-code 1 --python check_glb.py
"""
from pathlib import Path
from mathutils import Vector
import bpy, json, struct

assert bpy.app.background
root=Path(__file__).resolve().parent.parent / 'assets'
for name,maximum in [('ar',16000),('vx',11000),('sr',20000),('unit',12500),('awm',20000),('nova',10000),('volt',10000),('titan',10000)]:
    path=root/(name+'.glb')
    data=path.read_bytes()
    assert data[:4]==b'glTF'
    info=json.loads(data[20:20+struct.unpack_from('<I',data,12)[0]])
    assert len(info['images'])==1
    assert all('bufferView' in img for img in info['images'])
    primitives=[p for m in info['meshes'] for p in m['primitives']]
    assert len(primitives)<=12
    for p in primitives:
        assert {'COLOR_0','NORMAL','POSITION','TEXCOORD_0'} <= p['attributes'].keys()
    count=sum(info['accessors'][p['indices']]['count']//3 for p in primitives)
    assert count<=maximum
    if name=='unit':
        assert set(n['name'] for n in info['nodes'])=={'LegL','LegR','ArmL','ArmR','Body','Head'}
        assert any(m['name']=='Signal' for m in info['materials'])
    bpy.ops.wm.read_factory_settings(use_empty=True)
    assert bpy.ops.import_scene.gltf(filepath=str(path))=={'FINISHED'}
    bpy.context.view_layer.update()
    points=[o.matrix_world @ Vector(c) for o in bpy.context.scene.objects if o.type=='MESH' for c in o.bound_box]
    bounds=[(min(p[i] for p in points),max(p[i] for p in points)) for i in range(3)]
    dims=[round(hi-lo,3) for lo,hi in bounds]
    if name=='unit':
        assert abs(bounds[2][0])<.001 and 1.84<dims[2]<1.9
    else:
        assert .68 < dims[1] < 1.3
    print(name,'OK',count,'triangles',len(primitives),'primitives',len(info['materials']),'materials',dims,'m (XYZ)')
