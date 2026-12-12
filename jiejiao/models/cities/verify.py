"""Inspect the exported GLBs without a Blender installation."""
from pathlib import Path
import json,struct
OUT=Path(__file__).resolve().parents[2]/'assets'
for key in ('wh','bj','sh','cq','cd','gz','hrb','xa','hz','sy'):
    blob=(OUT/(key+'.glb')).read_bytes()
    magic,version,total,jlen,tag=struct.unpack_from('<4sIII4s',blob)
    assert magic==b'glTF' and version==2 and total==len(blob) and tag==b'JSON'
    scene=json.loads(blob[20:20+jlen])
    assert not scene.get('extensionsRequired')
    wheels=[node for node in scene['nodes'] if node.get('name','').startswith('Wheel')]
    assert len(wheels)=={'wh':3,'bj':3,'hrb':10}.get(key,4)
    assert all(.2<w['translation'][1]<.5 and 'rotation' not in w for w in wheels)
    assert all('bufferView' in i and i['mimeType']=='image/png' for i in scene['images'])
    assert len(scene['images'])==1
    assert all('uri' not in buf for buf in scene['buffers'])
    mins=[float('inf')]*3
    maxs=[-float('inf')]*3
    tris=draws=0
    for node in scene['nodes']:
        origin=node.get('translation',[0,0,0])
        for p in scene['meshes'][node['mesh']]['primitives']:
            attrs=p['attributes']
            assert 'NORMAL' in attrs
            assert 'COLOR_0' in attrs or 'TEXCOORD_0' in attrs
            pos=scene['accessors'][attrs['POSITION']]
            for j in range(3):
                mins[j]=min(mins[j],origin[j]+pos['min'][j])
                maxs[j]=max(maxs[j],origin[j]+pos['max'][j])
            tris+=scene['accessors'][p['indices']]['count']//3
            draws+=1
    assert abs(mins[1])<.001 and mins[2]<0<maxs[2]
    size=[round(b-a,3) for a,b in zip(mins,maxs)]
    print(key, size, len(wheels),'wheels,',tris,'tris,',draws,'draws,',total,'bytes')
