"""Run blender --factory-startup -b art/market.blend --python-exit-code 1 --python tests/market-blender.py"""
import bpy, json, subprocess, shutil
from pathlib import Path
src=Path(bpy.data.filepath).parent
node=shutil.which('node') or str(Path.home()/'.local/bin/node')
data=json.loads(subprocess.check_output([node,str(src/'market-layout.mjs')],cwd=src.parent))
scenes=sorted(bpy.data.scenes,key=lambda s:s.name)
assert len(scenes)==4
for i,level in enumerate(data['levels']):
    scene=scenes[i]
    assert level['name'] in scene.name
    shelves=sorted((o for o in scene.objects if o.get('product')),key=lambda o:o.name)
    fixtures=[s for s in level['fixtures'] if s['type']=='shelf']
    assert len(shelves)==len(fixtures)
    for rack,fixture in zip(shelves,fixtures):
        assert rack['product']==fixture['s']['id']
        assert abs(rack['unit_price']-fixture['s']['price'])<.001
        assert abs(rack['sale_price']-fixture['s']['sale'])<.001
        assert abs(rack.location.x-fixture['x'])<.001 and abs(rack.location.y+fixture['z'])<.001
        assert abs(rack.parent.location.z-i*5.24)<.001
        assert len(rack.children)>30
        assert scenes[2].objects.get(rack.name)==rack
    print(scene.name,len(shelves),'loaded shelves',len(scene.objects),'objects')
for s in scenes:
    assert s.camera and s.camera.name in s.objects
assert all(i.packed_file for i in bpy.data.images if i.source=='FILE')
assert not [f for f in bpy.data.fonts if f.filepath!='<builtin>' and f.users]
print('Blender scene, embedded resources, linked shelves, signage and prices verified')
