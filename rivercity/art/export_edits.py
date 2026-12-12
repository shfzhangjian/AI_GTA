"""Re-export library meshes from the edited .blend without regenerating originals."""
import os,sys,bpy
root=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,root)
import kit
library=bpy.data.collections['01 • 建筑与街景资产库']
for obj in library.objects:
    if obj.type=='MESH':
        kit.assets[obj.name]=obj
target=os.path.join(root,'..','assets','city.bin')
import struct
expected=set()
with open(target,'rb') as source:
    count=struct.unpack('<I',source.read(4))[0]
    for _ in range(count):
        name,nv,nt=struct.unpack('<24sII',source.read(32))
        expected.add(name.decode().rstrip(chr(0)))
        source.seek(6*nv+19*nt,1)
if set(kit.assets)!=expected:
    raise ValueError('Library ids changed: '+str(expected.symmetric_difference(kit.assets.keys())))
print('City meshes:',len(bpy.data.collections['02 • 澜江市 / 建筑与街道'].objects))
print('Unique models:',len(kit.assets))
print('Camera:',bpy.context.scene.camera.name)
kit.export(target+'.tmp')
os.replace(target+'.tmp',target)
