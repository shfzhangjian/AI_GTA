"""Run with Blender in background on Arenas.blend. Use -- --report for JSON."""
import bpy
from mathutils import Vector
import math,sys,json
from pathlib import Path

scenes=sorted(bpy.data.scenes,key=lambda sc: sc['game_map_id'])
assert [sc['game_map_id'] for sc in scenes]==list(range(6))
report={'packedImages':sum(bool(m.packed_file) for m in bpy.data.images),
        'notes':['Static game geometry by mesh. Sky and dynamic effects are rendered separately.',
                 'Layered trim, repeated UVs and overlapping decorative surfaces are intentional.',
                 'Collision boxes describe solid gameplay volumes. Awnings, roofs and canopies can project beyond them.'],
        'scenes':[]}
assert all(m.packed_file for m in bpy.data.images if m.source=='FILE')
for sc,expected in zip(scenes,[37,31,30,37,43,42]):
    bpy.context.window.scene=sc
    bpy.context.view_layer.update()
    meshes=[m for m in sc.objects if m.type=='MESH']
    roots=[o for o in sc.objects if 'kind' in o]
    markers=[o for o in sc.objects if 'team' in o]
    cols=[o for o in sc.objects if o.name.startswith('Collider_')]
    assert len(roots)==len(cols)==expected
    assert [sum(m['team']==i for m in markers) for i in range(2)]==[6,6]
    assert sc.camera and len(meshes)>80
    tris={}
    for m in meshes:
        assert all(math.isfinite(x) for v in m.data.vertices for x in v.co),m.name
        assert len(m.data.materials)>0,m.name
        tris[m.name]=len(m.data.loop_triangles)
        assert tris[m.name]>0
    for r in roots:
        c,=[o for o in r.children if o.name.startswith('Collider_')]
        assert (Vector((r['width'],r['depth'],r['height']))-c.scale).length<.001,r.name
        assert (c.location-Vector((0,0,r['height']/2))).length<.001,r.name
        vectors=[m.matrix_world @ Vector(v) for m in r.children if m.type=='MESH' for v in m.bound_box]
        lo=Vector(min(v[i] for v in vectors) for i in range(3))
        hi=Vector(max(v[i] for v in vectors) for i in range(3))
        assert abs(lo.z)<.13,(r.name,lo,hi)
        # Projecting facades and tree crowns move the visible bounds off center.
        tolerance=1.1 if sc['game_map_id']==3 and r['kind'] in ('riadh','house','palm') else .44
        for axis in (0,1):
            assert lo[axis]<r.location[axis]<hi[axis],r.name
            assert abs((lo[axis]+hi[axis])*.5-r.location[axis])<tolerance,(r.name,lo,hi,r.location)
    for p in markers:
        assert abs(p.location.x)<sc['arena_width']/2 and abs(p.location.y)<sc['arena_depth']/2
        for r in roots:
            d=p.location-r.location
            assert abs(d.x)>=r['width']/2+.36 or abs(d.y)>=r['depth']/2+.36,(r.name,p.name)
    row={'scene':sc.name,'meshes':len(meshes),'triangles':sum(tris.values()),'colliders':len(cols),
         'spawns':len(markers),'trianglesPerMesh':tris}
    report['scenes'].append(row)
    print(sc.name,len(meshes),'meshes',sum(tris.values()),'triangles',len(cols),'colliders',len(markers),'spawns')
print(report['packedImages'],'packed images')
if '--report' in sys.argv:
    Path(bpy.data.filepath).with_name('ArenaQA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print('SCENE CHECKS PASSED')
