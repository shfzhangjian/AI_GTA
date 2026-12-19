"""Run with blender --background --factory-startup --python art/forge.py"""
import bpy, bmesh, os, json, struct, math
from math import sin, cos, pi
from mathutils import Vector
from pathlib import Path
root=Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
C=bpy.context
C.preferences.filepaths.save_version=0
C.scene.render.fps=30
C.scene.frame_end=37
materials={}
def mat(name,color,metal=0,rough=.38):
    m=bpy.data.materials.new(name)
    m.diffuse_color=tuple((i/255)**2.2 for i in bytes.fromhex(color))+(1,)
    m.metallic=metal
    m.roughness=rough
    m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF').inputs
    p['Base Color'].default_value=m.diffuse_color
    p['Metallic'].default_value=metal
    p['Roughness'].default_value=rough
    materials[name]=m
for n,col,m in [('Wood','662d19',0),('Map','e0ae69',0),('Face','ffdda0',0),('Ivory','df9c54',0),('Band','943c19',.2),('Gold','fbc66b',.56),('Cloak','be1e10',.08),('Black','181720',.26),('Steel','434957',.44),('Bronze','bd8039',.6),('Edge','fcf7dd',.48),('Eyes','ffa329',0)]:mat(n,col,m)
class Mesh:
    def __init__(self):
        self.v=[];self.f=[];self.m=[];self.weights={}
    def rings(self,levels,mats,bone=''):
        k=len(self.v);n=len(levels[0])
        for row in levels:self.v.extend(row)
        if bone:self.weights.setdefault(bone,[]).extend(range(k,len(self.v)))
        self.f.append(list(reversed(range(k,k+n))));self.m.append(mats[0])
        for a in range(len(levels)-1):
            j=k+a*n
            for i in range(n):
                u=j+i;v=j+(i+1)%n
                self.f.append([u,v,v+n,u+n]);self.m.append(mats[min(a,len(mats)-1)])
        self.f.append(list(range(len(self.v)-n,len(self.v))));self.m.append(mats[-1])
    def build(self,name,uv=None):
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata(self.v,[],self.f)
        o=bpy.data.objects.new(name,mesh);C.collection.objects.link(o)
        keys=list(dict.fromkeys(self.m))
        for x in keys:mesh.materials.append(materials[x])
        for f,m in zip(mesh.polygons,self.m):f.material_index=keys.index(m)
        b=bmesh.new();b.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(b,faces=list(b.faces))
        bmesh.ops.triangulate(b,faces=list(b.faces))
        assert all(e.is_manifold for e in b.edges) and min(f.calc_area() for f in b.faces)>1e-9
        b.to_mesh(mesh);b.free()
        if uv:
            layer=mesh.uv_layers.new()
            for i,l in enumerate(mesh.loops):
                x,y,z=mesh.vertices[l.vertex_index].co
                layer.data[i].uv=(.5+x/uv[0],.5+y/uv[1])
        for k,ids in self.weights.items():o.vertex_groups.new(name=k).add(ids,1,'REPLACE')
        print('Mesh',name,'tris',len(mesh.polygons))
        return o
    def part(self,bone,m,levels,n=10,offset=0):
        self.rings([[(x+rx*cos(2*pi*i/n+offset),y+ry*sin(2*pi*i/n+offset),z) for i in range(n)] for x,y,z,rx,ry in levels],[m],bone)
    def cone(self,b,m,x,y,z,r,h,s=None,depth=1,n=12):
        if s is None:s=r
        self.part(b,m,[(x,y,z,r,r*depth),(x,y,z+h,s,s*depth)],n)
    def box(self,b,m,x,y,z,w,d,h,dx=0,dy=0):
        self.part(b,m,[(x,y,z,w*.7071,d*.7071),(x+dx,y+dy,z+h,w*.7071,d*.7071)],4,pi/4)
def export(name,objects):
    path=str(root/'assets'/(name+'.glb'))
    bpy.ops.object.select_all(action='DESELECT')
    for o in objects:o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',use_selection=True,export_animation_mode='ACTIVE_ACTIONS',export_animations=name.startswith('guard'),export_frame_range=True,export_force_sampling=True)
    with open(path,'rb') as f:
        f.seek(12);size=struct.unpack('<I',f.read(4))[0];f.read(4);j=json.loads(f.read(size))
        print('verified',name,len(j['meshes']),len(j.get('skins',[])),len(j.get('animations',[])))
        if name.startswith('guard'):assert j['animations'] and j['skins']
s=Mesh()
profile=[(.361,.001),(.386,.009),(.403,.027),(.41,.047),(.41,.061),(.403,.069),(.403,.087),(.41,.094),(.41,.154),(.406,.179),(.396,.195),(.380,.207),(.361,.212),(.35,.211),(.343,.203),(.335,.203),(.330,.211),(.318,.212),(.311,.208),(.306,.206)]
s.rings([[(r*cos(i*pi/40),r*sin(i*pi/40),z) for i in range(80)] for r,z in profile],['Band','Ivory','Ivory','Gold','Band','Band','Gold','Ivory','Ivory','Ivory','Face','Face','Face','Band','Band','Gold','Face','Face','Face','Face'])
stone=s.build('Stone',(.82,.82))
s=Mesh()
profile=[(.17,-.38),(.08,-.36),(.015,-.302),(0,-.265),(.008,-.24),(.05,-.224),(.05,-.18),(.003,-.158),(0,-.09),(.02,-.043),(.058,-.012),(.088,0),(.109,0),(.125,-.008),(.236,-.008),(.255,-.014),(.272,-.034)]
def rect(d,z):
    x=4.87-d;y=5.37-d;t=.08
    return [(-x+t,-y,z),(x-t,-y,z),(x,-y+t,z),(x,y-t,z),(x-t,y,z),(-x+t,y,z),(-x,y-t,z),(-x,-y+t,z)]
s.rings([rect(d,z) for d,z in profile],['Wood','Wood','Wood','Gold','Wood','Wood','Gold','Wood','Wood','Wood','Gold','Gold','Wood','Wood','Gold','Wood','Map'])
board=s.build('Board',(9.196,10.196))
mat('Ink','26160d')
mat('Vermilion','aa1408')
words={}
for i,(key,(verts,faces)) in enumerate(json.load(open(root/'art'/'outlines.json')).items()):
    s=Mesh();s.v=verts;s.f=faces;s.m=['Ink']*len(faces)
    words[key]=s.build('Letter'+str(i))
export('table',[stone,board,*words.values()])
for index in range(3):
    data=bpy.data.armatures.new('Marshal')
    arm=bpy.data.objects.new('General'+str(index),data)
    C.collection.objects.link(arm);C.view_layer.objects.active=arm
    bpy.ops.object.mode_set(mode='EDIT')
    for name,parent,x,y,z in [('Root','',0,0,0),('Torso','Root',0,0,.77),('Head','Torso',0,0,1.42),('SwordArm','Torso',-.36,0,1.32),('ShieldArm','Torso',.36,0,1.32),('Cape','Torso',0,.18,1.35),('Blade','SwordArm',-.49,-.36,1.06)]:
        bone=data.edit_bones.new(name);bone.head=(x,y,z);bone.tail=(x,y,z+.22)
        if parent:bone.parent=data.edit_bones[parent]
    bpy.ops.object.mode_set(mode='OBJECT')
    s=Mesh();c=s.cone;p=s.part;box=s.box
    for a in [-1,1]:
        x=.24*a
        box('Root','Black',x,-.06,0,.23,.43,.154)
        p('Root','Steel',[(x,0,.11,.108,.15),(x,-.04,.45,.13,.15),(.154*a,0,.85,.14,.14)])
        c('Root','Gold',x,-.03,.31,.126,.036,depth=1.17)
    for i in range(5):
        z=.41+.082*i;r=.448-.036*i
        c('Root','Steel',0,0,z,r,.105,r-.044,.69,16)
        c('Root','Bronze',0,0,z-.012,r+.004,.023,r,.69,16)
    p('Torso','Black',[(0,0,.73,.234,.188),(0,0,1.25,.379,.24),(0,0,1.41,.245,.18)],16)
    for i in range(5):
        z=.862+i*.087;r=.295+i*.022
        c('Torso','Steel',0,0,z,r,.094,r+.01,.71,16)
        for x in [-.168,0,.168]:box('Torso','Bronze',x,-r*.68+abs(x)*.21,z+.023,.034,.049,.04)
    c('Torso','Cloak',0,0,.743,.307,.131,depth=.77)
    box('Torso','Gold',0,-.243,.761,.17,.05,.104)
    c('Torso','Cloak',0,0,1.298,.32,.154,.215,.85)
    for a in [-1,1]:
        b='SwordArm' if a<0 else 'ShieldArm'
        p(b,'Black',[(a*.48,-.04,1,.117,.14),(a*.369,0,1.345,.144,.16)])
        p(b,'Steel',[(a*.49,-.357,.99,.11,.127),(a*.474,-.083,1.08,.134,.155)])
        c(b,'Black',a*.49,-.362,.957,.104,.188)
        for i in range(3):
            r=.216-i*.025;z=1.176+.089*i
            c(b,'Bronze',a*(.43-.032*i),0,z,r,.103,r-.036,1.09)
            c(b,'Gold',a*(.43-.032*i),0,z-.006,r+.003,.026,depth=1.09)
    # Shield, mounted on the left forearm
    shield='ShieldArm'
    n=[12,16,8][index]
    def boss(levels,colors):
        s.rings([[ (.49+cos(i*2*pi/n)*r,-.42-d,1.063+sin(i*2*pi/n)*r*1.16) for i in range(n)] for r,d in levels],colors,shield)
    boss([(.265,0),(.295,.045),(.277,.083),(.249,.087),(.128,.121),(.084,.139),(.04,.193)],['Steel','Bronze','Gold','Cloak','Gold','Bronze','Gold'])
    p('Cape','Cloak',[(0,.55,.21,.674,.055),(0,.33,.65,.547,.066),(0,.18,1.36,.36,.076)],12)
    c('Head','Black',0,0,1.39,.184,.307,.234,.918)
    c('Head','Eyes',0,0,1.592,.211,.028,.211,1.035)
    c('Head','Steel',0,0,1.434,.175,.156,.223,1.04,8)
    c('Head','Bronze',0,0,1.629,.275,.159,.175,.98,16)
    c('Head','Gold',0,0,1.625,.279,.041,.277,1,16)
    box('Head','Gold',0,-.219,1.548,.06,.052,.169)
    for a in [-1,1]:box('Head','Bronze',a*.216,0,1.381,.069,.3,.267,-.025*a)
    if index==0:
        for a in [-1,1]:
            box('Head','Gold',a*.23,0,1.66,.073,.152,.255,a*.116,.105)
            box('Head','Bronze',a*.25,0,1.655,.061,.1,.181,a*.147,.122)
    if index==1:
        c('Head','Black',0,0,1.65,.234,.26,.173,1,8)
        c('Head','Gold',0,0,1.863,.197,.043,.18)
        box('Head','Bronze',0,0,1.87,.66,.054,.058)
    if index==2:
        for a in [-1,1]:
            for j in range(4):
                box('Head','Steel',a*(.258-j*.008),.042,1.36+j*.065,.073,.316,.068)
        box('Head','Gold',0,0,1.68,.079,.51,.115)
    c('Head','Gold',0,0,1.767,.16,.089,.072)
    if index!=1:
        p('Head','Cloak',[(0,0,1.83,.055,.06),(0,.089,2.045,.061,.177),(0,.26,2.09,.03,.241)])
    b='Blade';x=-.49;y=-.36
    c(b,'Black',x,y,.18 if index==2 else .788,.043,1.24 if index==2 else .61)
    c(b,'Gold',x,y,1.267,.151,.065,.127,.58)
    p(b,'Edge',[(x,y,1.32,.068,.038),(x,y,2.19,.103,.034),(x,y+.045*index,2.53,.005,.004)],4)
    if index==2:box(b,'Bronze',x,y,1.68,.078,.598,.09,0,-.14)
    if index==1:box(b,'Gold',x,y+.04,1.328,.044,.052,.838)
    body=s.build('Armor'+str(index))
    assert all(len(v.groups)==1 for v in body.data.vertices)
    body.parent=arm;body.modifiers.new('Skin','ARMATURE').object=arm
    for f,t,w,l,k in [(1,-.19,.22,-.18,0),(9,-.83,-.79,-.48,0),(13,-.59,-.59,-.51,.12),(18,.69,1.54,.25,.29),(22,.88,1.83,.3,.21),(30,.33,1.12,0,.081),(37,-.19,.22,-.18,0)]:
        for bone,angles in {'Torso':(-k,t,0),'SwordArm':(w,-w*.22,-.23),'Blade':(.22*w,0,.13),'Head':(.1,-t*.66,0),'ShieldArm':(-.37,l,.21),'Cape':(.31*sin(f*.15),-.29*t,0)}.items():
            pb=arm.pose.bones[bone];pb.rotation_mode='XYZ';pb.rotation_euler=angles
            pb.keyframe_insert(data_path='rotation_euler',frame=f)
    arm.animation_data.action.name='Cleave'+str(index)
    C.scene.frame_set(1)
    export('guard'+str(index),[arm,body])
    arm.location=(6,index*2,0)
for row,cols in [(0,range(9)),(2,[1,7]),(3,range(0,9,2)),(6,range(0,9,2)),(7,[1,7]),(9,range(9))]:
    for x in cols:
        o=stone if row==0 and x==0 else stone.copy()
        if o!=stone:C.collection.objects.link(o)
        o.location=(x-4,4.5-row,-.034)
        char=('炮' if row in [2,7] else ('卒' if row==3 else '兵') if row in [3,6] else ('车马象士将士象马车' if row==0 else '车马相仕帅仕相马车')[x])
        label=words[char].copy()
        C.collection.objects.link(label)
        label.parent=o
        label.material_slots[0].link='OBJECT'
        label.material_slots[0].material=materials['Ink' if row<5 else 'Vermilion']
for o in words.values():bpy.data.objects.remove(o,do_unlink=True)
bpy.ops.wm.save_as_mainfile(filepath=str(root/'art'/'ShanHe.blend'))



