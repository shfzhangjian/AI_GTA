"""Read-only geometry diagnostics for the evaluated BoxKit scene."""
import bpy, bmesh
from collections import Counter

def report(mesh, count=1e-10, verbose=False):
    bm=bmesh.new()
    bm.from_mesh(mesh)
    fails=[f for f in bm.faces if f.calc_area() < count]
    if verbose:
        for f in fails[:8]:
            print('  face',f.index,'area',f.calc_area(),'v',len(f.verts),
                  'coords',[tuple(round(x,8) for x in v.co) for v in f.verts][:8])
    result=(len(fails),sum(not e.is_manifold for e in bm.edges),sum(e.calc_length()<1e-7 for e in bm.edges))
    bm.free()
    return result

dg=bpy.context.evaluated_depsgraph_get()
for root in bpy.context.scene.objects:
    if not root.name.startswith("Toy"):continue
    stats=Counter()
    for o in root.children_recursive:
        if o.type not in {'CURVE','MESH'}:continue
        ob=o.evaluated_get(dg)
        me=ob.to_mesh()
        nbad,opens,short=report(me)
        if nbad or short:
            print(root.name,o.parent.name,o.name,o.type,'material',me.materials[0].name,
                'input',report(o.data) if o.type=='MESH' else 'curve',
                'after',(nbad,opens,short),'size',tuple(round(x,5) for x in o.dimensions),
                'modifiers',[(m.name,getattr(m,'width',None)) for m in o.modifiers])
            report(me,verbose=True)
        stats.update(bad=nbad,short=short,opens=opens if o.type=='MESH' else 0)
        ob.to_mesh_clear()
    print(root.name,stats)

def check_capped_bevel():
    clones=[]
    for o in list(bpy.context.scene.objects):
        if o.type!='MESH' or not o.name.startswith('SM_Cutout'):continue
        test=o.copy()
        bpy.context.scene.collection.objects.link(test)
        coords=[v.co for v in test.data.vertices[:28]]
        diameter=min((coords[i]-coords[i+14]).length for i in range(14))
        test.modifiers[0].width=min(test.modifiers[0].width,.09*diameter)
        clones.append(test)
    bpy.context.view_layer.update()
    dg=bpy.context.evaluated_depsgraph_get()
    total=Counter()
    for test in clones:
        ob=test.evaluated_get(dg)
        me=ob.to_mesh()
        nbad,opens,short=report(me)
        total.update(bad=nbad,short=short,opens=opens)
        if nbad or opens or short:print('test failure',test.name)
        ob.to_mesh_clear()
    print('Testing capped bevel on',len(clones),'clones',total)
check_capped_bevel()
