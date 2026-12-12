"""Build the game's compact terrain, oak, and observatory from the source scene.
Blender -b blender/Asterwind.blend --python-exit-code 1 -P tools/world.py

World coordinates are right-handed X-east, Y-up, -Z-north. The oak is stored
in pivot space. Needle highlights and the cloud colour ramp are baked at noon.
"""
from pathlib import Path
from struct import pack
import bmesh
import bpy
import numpy as np

OUT=Path(__file__).resolve().parents[1]/'assets'/'world.bin'
AXIS=np.array([[1,0,0],[0,0,1],[0,-1,0]],np.float32)
NAMES=['sanctuary','tree','mountains','hills','cliffs','forest','clouds','falls']

def group(o):
    name=o.name
    if o.type not in ('MESH','CURVE'): return
    if any(c.name.startswith('Sunwell') for c in o.users_collection): return 'sanctuary'
    if any(c.name.startswith('Windswept oak') for c in o.users_collection):return 'tree'
    if name.startswith(('Cumulus','Cirrus')):return 'clouds'
    if name.startswith(('Blueglass','Cobalt','Juniper')):return 'mountains'
    if name.startswith('Basalt'):return 'cliffs'
    if name.startswith('Windbreak'):return 'hills'
    if name.startswith(('Foothills','Upland grove')):return 'forest'
    if name.startswith(('Falls •','Eddies')):return 'falls'

def sphere(level):
    bm=bmesh.new()
    bmesh.ops.create_icosphere(bm,subdivisions=level,radius=1.)
    bm.verts.index_update()
    v=np.array([q.co[:] for q in bm.verts])
    f=np.array([[q.index for q in p.verts] for p in bm.faces])
    bm.free()
    return v,f

# Retessellate clouds on their nested geodesic grids. This preserves the exact
# positions and normals of the larger billows while dropping subpixel detail.
small,tri=sphere(3)
full,_=sphere(4)
match=np.argmin(np.linalg.norm(small[:,None]-full[None,:],axis=-1),axis=1)
assert np.max(np.abs(small-full[match]))<1e-5
puff=match[tri]

def field(items,prop,size,kind=np.float32):
    arr=np.empty((len(items),size),kind)
    items.foreach_get(prop,arr.ravel())
    return arr

def illuminated_cloud(n,vc):
    stops=[0,.2,.35,.364,.53,.552,.855,.89]
    rgb=np.array([[132,199,235],[172,217,248],[183,221,244],[209,237,255],
                  [226,243,254],[255,251,239],[255,252,238]],np.float32)
    colors=np.vstack((np.power((rgb/255.+.055)/1.055,2.4),[1.19,1.13,1.015]))
    q=(vc[:,0]+n@np.array([.66,.75,.28])+1.03)/2.36
    return np.stack([np.interp(q,stops,c) for c in colors.T],axis=-1)

def surface(obj,key,dg):
    src=obj.evaluated_get(dg)
    mesh=src.to_mesh()
    try:
        mat=np.array(src.matrix_world,np.float32)
        if key=='tree':
            mat=np.array(obj.parent.matrix_world.inverted()@src.matrix_world,np.float32)
        rot=AXIS@mat[:3,:3]
        pos=field(mesh.vertices,'co',3)@rot.T+AXIS@mat[:3,3]
        wash=mesh.color_attributes.get('Wash')
        vc=field(wash.data,'color',4)[:,:3] if wash else None
        if obj.name.startswith('Cumulus'):
            assert len(pos)%642==0
            ids=(puff[None,:,:]+642*np.arange(len(pos)//642)[:,None,None]).ravel()
            normals=field(mesh.vertices,'normal',3)@np.linalg.inv(rot)
            colors=illuminated_cloud(normals,vc)
            return pos[ids],normals[ids],colors[ids]
        mesh.calc_loop_triangles()
        faces=field(mesh.loop_triangles,'loops',3,np.int32)
        if np.linalg.det(rot)<0:faces=faces[:,::-1]
        vid=field(mesh.loops,'vertex_index',1,np.int32).ravel()
        pid=field(mesh.loop_triangles,'polygon_index',1,np.int32).ravel()
        if key in ['mountains','forest','hills','cliffs']:
            keep=pos[vid[faces],1].max(axis=1)>-9.88
            faces,pid=faces[keep],pid[keep]
        if obj.name.startswith('04 • Leaf sprays'):
            # Retain an even sampling of each spray, keeping both triangles
            # of each leaf and enlarging it around its attachment point.
            keep=pid%3==0
            faces,pid=faces[keep],pid[keep]
            cards=pos.reshape(-1,4,3)
            cards[:,1:]=cards[:,:1]+1.24*(cards[:,1:]-cards[:,:1])
        if obj.name.startswith('Upland grove'):
            # The first ring of each shrub is buried under the hillside.
            keep=(vid[faces]%32>=8).all(axis=1)
            faces,pid=faces[keep],pid[keep]
        ids=vid[faces.ravel()]
        nor=field(mesh.corner_normals,'vector',3)[faces.ravel()]@np.linalg.inv(rot)
        nor/=np.maximum(np.linalg.norm(nor,axis=1,keepdims=True),1e-9)
        if vc is not None:
            colors=vc[ids if wash.domain=='POINT' else faces.ravel()]
        else:
            ms=field(mesh.polygons,'material_index',1,np.int32).ravel()
            palette=np.array([m.diffuse_color[:3] for m in mesh.materials],np.float32)
            colors=palette[ms[pid]].repeat(3,axis=0)
        return pos[ids],nor,colors
    finally:
        src.to_mesh_clear()

def octahedral(normals):
    # Fold the unit sphere onto a square, two bytes per corner normal.
    n=normals/np.maximum(np.abs(normals).sum(axis=1,keepdims=True),1e-12)
    xy=n[:,:2]
    uv=np.where(n[:,2:3]<0,(1-np.abs(xy[:,::-1]))*np.where(xy<0,-1,1),xy)
    return np.rint((uv+1)*127.5).astype('u1')

def deltas(ids):
    # Most neighboring triangle corners differ by only a few vertex indices.
    signed=np.diff(ids.astype(np.int32),prepend=np.int32(0))
    enc=((signed<<1)^(signed>>31)).astype('u4')
    out=bytearray()
    for d in enc.tolist():
        while d>=128:
            out.append(128|(d&127))
            d>>=7
        out.append(d)
    return out

def encode(key,surfaces):
    p,n,c=[np.concatenate(parts) for parts in zip(*surfaces)]
    lo=p.min(axis=0);span=np.maximum(p.max(axis=0)-lo,1e-6)
    xyz=np.rint((p-lo)/span*65535).astype('<u2')
    normal=octahedral(n)
    rgb=np.rint(np.minimum(np.sqrt(np.maximum(c,0))*204,255)).astype('u1')
    # Split only true hard edges and material boundaries, preserving the
    # original Blender loop normals even when positions coincide.
    records=np.column_stack((xyz.view('u1'),normal,rgb))
    record=np.ascontiguousarray(records).view('V11').ravel()
    uniq,first,back=np.unique(record,return_index=True,return_inverse=True)
    reorder=np.argsort(first)
    remap=np.empty(len(reorder),np.uint32)
    remap[reorder]=np.arange(len(reorder))
    ids=remap[back.ravel()]
    faces=ids.reshape(-1,3)
    faces=faces[np.all(faces!=np.roll(faces,1,axis=1),axis=1)]
    inds=deltas(faces.ravel())
    buf=pack('<12sIII6f',key.encode(),len(uniq),faces.size,len(inds),*lo,*span)
    buf+=uniq[reorder].tobytes()+inds
    print('%-12s %7d verts %7d tris %7d bytes '%(key,len(uniq),len(faces),len(buf)),
          np.round(lo,3),np.round(lo+span,3),flush=True)
    return buf

def main():
    scene=bpy.context.scene
    scene.frame_set(73)
    dg=bpy.context.evaluated_depsgraph_get()
    OUT.parent.mkdir(parents=True,exist_ok=True)
    tmp=OUT.with_suffix('.tmp')
    with tmp.open('wb') as f:
        f.write(pack('<4sI',b'ASW1',len(NAMES)))
        for key in NAMES:
            items=[surface(o,key,dg) for o in sorted(scene.objects,key=lambda ob:ob.name) if group(o)==key]
            f.write(encode(key,items))
    tmp.replace(OUT)
    print('World archive',OUT,OUT.stat().st_size,'bytes')

if __name__=='__main__':main()
