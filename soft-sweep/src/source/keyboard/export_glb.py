"""Export the pre-built parametric Willow keyboard into five WebGL batches.
Run inside Blender with the original Willow.blend open. Does not save that file.
"""
from pathlib import Path
import sys, bpy, json, numpy as np, math, struct
from mathutils import Vector
from mathutils.bvhtree import BVHTree

here=Path(__file__).resolve().parent
sys.path.insert(0,str(here))
from key_layout import keyboard_map, out_dir
layout=keyboard_map()
objs=[o for o in bpy.context.scene.objects if o.type=='MESH']

def v3(v,scale=1.):
    return (v[0]*scale,v[2]*scale,-v[1]*scale)

def material(name,roughness,metal=0):
    return dict(name='Willow_'+name,pbrMetallicRoughness=dict(
        metallicFactor=metal,roughnessFactor=roughness,baseColorFactor=[1,1,1,1]))

materials=[material('PBT',.44),material('Ink',.83),material('Brass',.245,.78),
           material('Dial',.365,.76),material('LED',.28)]
materials[4]['emissiveFactor']=[.21,.84,.58]
materials[3]['extensions']={'KHR_materials_anisotropy':{'anisotropyStrength':.94}}

def category(name):
    if name.startswith('Dye'):return 1
    if name.startswith('Warm machined') or name.startswith('Brass'):return 2
    if name.startswith('Face, turned'):return 3
    if name.startswith('Power LED'):return 4
    return 0

class Batch:
    def __init__(self):
        self.p=[]
        self.n=[]
        self.c=[]
        self.f=[]
        self.tags=[]
        self.tangents=[]

    def vertex(self,point,normal,color,name,t=None):
        self.p.append(tuple(point))
        self.n.append(tuple(normal))
        self.c.append(tuple(color))
        self.tags.append(name)
        if t:
            self.tangents.append(t)
        return len(self.p)-1

batches=[Batch() for _ in materials]

def corners(step,keep):
    return [step*k+i for k in range(4) for i in keep]

def optimal_sections(name):
    # Select complete longitudinal strips. Removing loops this way preserves
    # the original vertex normals, engraved profiles, and all bevel boundaries.
    if name.startswith('Cap '):
        return 56,[0,3,4,6,7,8,9,10,11,13,15,17,19],corners(14,[0,2,5,7,9]),False
    if name=='Rolled case':
        return 56,[0,2,3,4,5,6,7,8,9,11,12,14,16,17,18,19],corners(14,[0,2,4,6,8,10,12]),True
    if name in ['Lower case','Shock strip','Switch plate','LED rail','Encoder index'] or name.startswith('Homing bar'):
        return 56,[0,2,4,5,6,7,9,11],corners(14,[0,2,4,6,8,10,12] if name=='Lower case' else [0,4,8,12]),False
    if name.startswith('Indicator well'):
        return 48,range(3),range(0,48,3),False
    if name.startswith('Indicator lens'):
        return 48,range(4),range(0,48,3),False
    if name=='Encoder base':
        return 96,range(3),range(0,96,2),False
    if name=='Encoder ring':
        return 144,range(5),range(0,144,3),True
    if name=='Encoder barrel':
        return 192,range(6),range(192),False
    if name=='Encoder face':
        return 192,range(6),range(0,192,2),False
    if name=='Mirror edge':
        return 192,range(6),range(0,192,3),True
    raise RuntimeError('Unknown part '+name)

for ob in objs:
    name=ob.name
    me=ob.data
    mat=me.materials[0]
    group=category(mat.name)
    b=batches[group]
    rgb=mat.diffuse_color[:3]
    def add(index):
        src=me.vertices[index]
        p=ob.matrix_world @ src.co
        normal=src.normal.copy()
        tint=rgb
        tangent=None
        if group==3:
            tangent=(*v3(Vector((src.co.x,src.co.y,0)).normalized()),1.)
            radial=Vector(tangent[:3])
            n=Vector(v3(normal))
            tangent=(*(radial-n*n.dot(radial)).normalized(),1.)
        if name=='Encoder barrel':
            if index//192 in [2,3]:
                ang=math.atan2(src.co.y,src.co.x)+(.28 if index%2==0 else -.28)
                normal=Vector((math.cos(ang),math.sin(ang),normal.z)).normalized()
                if index%2==0:tint=[v*.8 for v in tint]
        if name.startswith('Printed '):
            # The thin graphic on each crown remains legible at glancing angles.
            normal=Vector((0,0,1))
        return b.vertex(v3(p,1000),v3(normal),tint,name,tangent)
    if name.startswith('Printed '):
        ids=[add(i) for i in range(len(me.vertices))]
        for tri in me.loop_triangles:
            a,c,d=[ids[i] for i in tri.vertices]
            b.f.append((a,c,d) if tri.normal.z>=0 else (a,d,c))
        continue
    stride,sections,columns,closed=optimal_sections(name)
    rings=[[add(stride*k+i) for i in columns] for k in sections]
    n=len(columns)
    for j,ring in enumerate(rings):
        if j==0 and not closed:continue
        last=rings[j-1]
        for i in range(n):
            f=(i+1)%n
            b.f.append((last[i],last[f],ring[f]))
            b.f.append((last[i],ring[f],ring[i]))
    if not closed:
        for bottom in [True,False]:
            # The plate covers cap bottoms. No need for 1,340 hidden triangles.
            if bottom and name.startswith('Cap '):continue
            ring=rings[0 if bottom else -1]
            center=np.mean([b.p[i] for i in ring],axis=0)
            tng=(1.,0.,0.,1.) if group==3 else None
            cc=b.vertex(center,(0.,-1. if bottom else 1.,0.),rgb,name,tng)
            for i in range(n):
                a,d=ring[i],ring[(i+1)%n]
                b.f.append((cc,d,a) if bottom else (cc,a,d))

# Integrate diffuse visibility over a cosine hemisphere in millimetres.
# The print is flush with the plastic and therefore skipped as an occluder.
b=batches[0]
tree=BVHTree.FromPolygons(b.p,b.f,all_triangles=True)
directions=[]
for a in range(64):
    r=math.sqrt((a+.5)/64)
    theta=2.39996323*a
    directions.append((r*math.cos(theta),r*math.sin(theta),math.sqrt(1-r*r)))
axis=Vector((1.,0.,0.))
for i,(p,n,tag) in enumerate(zip(b.p,b.n,b.tags)):
    point=Vector(p)
    normal=Vector(n).normalized()
    if tag.startswith('Cap ') and point.y>19.2 and normal.y>.75:
        continue
    if tag.startswith('Homing') or tag.startswith('Indicator'):continue
    if tag=='Switch plate':
        visible=.43
    else:
        right=normal.cross(axis if abs(n[0])<.94 else Vector((0,0,1))).normalized()
        up=normal.cross(right)
        origin=point+normal*.035
        total=0
        for x,y,z in directions:
            d=tree.ray_cast(origin,right*x+up*y+normal*z,26.)[3]
            if d is not None: total+=max(0.,1.-d/26.)
        visible=1.-.87*total/len(directions)
    b.c[i]=tuple(t*visible for t in b.c[i])

# Write an ordinary GLB with a single mesh and no decoder dependencies.
doc={'asset':{'version':'2.0','generator':'Blender 5.3 / Willow WebGL export'},
     'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0,'name':'Willow'}],
     'extensionsUsed':['KHR_materials_anisotropy'],
     'meshes':[{'name':'Mechanical_keyboard','primitives':[]}],
     'materials':materials,'bufferViews':[],'accessors':[]}
blob=bytearray()
def align():
    blob.extend(b'\0'*(-len(blob)%4))
def add_grain():
    """Bake a continuous tile of PBT normals on a periodic 2D domain."""
    size=128
    rng=np.random.default_rng(78152)
    heights=rng.normal(0.,1.,(size,size))
    # Adjacent samples share a small portion of their height, as on an etched mould.
    def blur(a):
        return .45*a + .1375*(np.roll(a,1,0)+np.roll(a,-1,0)+np.roll(a,1,1)+np.roll(a,-1,1))
    h=blur(heights)
    h=(h+.5*blur(h))/h.std()
    d=np.stack([(np.roll(h,-1,ax)-np.roll(h,1,ax))*.27 for ax in (1,0)]+[np.ones_like(h)],axis=2)
    normal=(d/np.linalg.norm(d,axis=2)[:,:,None] + 1.)*.5
    tex=bpy.data.images.new('PBT_Grain',width=size,height=size,alpha=False)
    tex.colorspace_settings.name='Non-Color'
    tex.file_format='PNG'
    rgba=np.ones((size,size,4),dtype=np.float32)
    rgba[:,:,:3]=normal
    tex.pixels.foreach_set(rgba.ravel())
    tex.filepath_raw=str(here/'grain.png')
    tex.save()
    baked=Path(tex.filepath_raw).read_bytes()
    doc['images']=[dict(name='Mould_texture',bufferView=len(doc['bufferViews']),mimeType='image/png')]
    doc['bufferViews'].append(dict(buffer=0,byteLength=len(baked),byteOffset=len(blob)))
    blob.extend(baked)
    doc['textures']=[{'source':0}]
    doc['extensionsUsed'].append('KHR_texture_transform')
    materials[0]['normalTexture']={'index':0,'scale':.145,
        'extensions':{'KHR_texture_transform':{'scale':[12.,4.04]}}}

add_grain()
def append(data,dtype,kind,normalized=False,bounds=False):
    align()
    a=np.ascontiguousarray(data,dtype=dtype)
    view={'buffer':0,'byteOffset':len(blob),'byteLength':a.nbytes,
          'target':34963 if kind=='SCALAR' else 34962}
    acc=dict(bufferView=len(doc['bufferViews']),count=a.size if kind=='SCALAR' else len(a),
             componentType={'<f4':5126,'<u2':5123,'u1':5121}[dtype],type=kind)
    if normalized:acc['normalized']=True
    if bounds:acc.update(min=a.min(axis=0).tolist(),max=a.max(axis=0).tolist())
    doc['bufferViews'].append(view)
    doc['accessors'].append(acc)
    blob.extend(a.tobytes())
    return len(doc['accessors'])-1
allverts=[]
for i,b in enumerate(batches):
    p=np.array(b.p)
    n=np.array(b.n)
    assert len(p)<65535
    assert np.min(np.linalg.norm(n,axis=1))>.99
    allverts.append(p)
    uv=p[:,[0,2]]/[328,110.35]+.5
    c=np.ones((len(p),4))
    c[:,:3]=b.c
    attr={'POSITION':append(p,'<f4','VEC3',bounds=True),
          'NORMAL':append(n,'<f4','VEC3'),
          'TEXCOORD_0':append(np.rint(np.clip(uv,0,1)*65535),'<u2','VEC2',True),
          'COLOR_0':append(np.rint(np.clip(c,0,1)*255),'u1','VEC4',True)}
    if b.tangents:
        assert len(b.tangents)==len(p)
        attr['TANGENT']=append(b.tangents,'<f4','VEC4')
    doc['meshes'][0]['primitives'].append(dict(attributes=attr,indices=append(b.f,'<u2','SCALAR'),material=i))
    print(materials[i]['name'],len(b.p),'vertices',len(b.f),'triangles')
align()
doc['buffers']=[{'byteLength':len(blob)}]
header=json.dumps(doc,separators=(',',':')).encode('utf-8')
header+=b' '*(-len(header)%4)
out=here/'candidate.glb' if 'candidate' in sys.argv else out_dir/'keyboard.glb'
binary=struct.pack('<4sIIII',b'glTF',2,len(header)+len(blob)+28,len(header),0x4e4f534a)+header+struct.pack('<II',len(blob),0x004e4942)+blob
out.write_bytes(binary)
print(out,len(binary),'bytes')
points=np.concatenate(allverts,axis=0)
print('bounds',points.min(axis=0),points.max(axis=0))
print('triangle count',sum(len(b.f) for b in batches))
