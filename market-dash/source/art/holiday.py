# Blender | original seasonal window displays for Market Dash
import bpy, bmesh, math, random
from math import sin,cos,pi
from mathutils import Vector
from pathlib import Path
random.seed(32)
C=2*pi
bpy.ops.wm.read_factory_settings(use_empty=True)
out=Path(__file__).resolve().parents[1]
def linear(t):
    a=t/255
    return a/12.92 if a<0.04045 else ((a+0.055)/1.055)**2.4
def col(h):return tuple(linear(int(h[i:i+2],16)) for i in (0,2,4))+(1,)
def place(o,c,p,scale=(1,1,1),rot=(0,0,0)):
    o.location=p
    o.rotation_euler=rot
    o.scale=scale
    colors=o.data.color_attributes.new(name='color',domain='POINT',type='FLOAT_COLOR')
    for v in colors.data:v.color=col(c)
    parts.append(o)
    return o
def ball(c,p,r,rot=(0,0,0),n=12):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=n,ring_count=8,radius=1)
    o=bpy.context.object
    for f in o.data.polygons:f.use_smooth=True
    return place(o,c,p,(r,r,r) if type(r)!=tuple else r,rot)
def box(c,p,scale,angle=0,b=.02):
    bpy.ops.mesh.primitive_cube_add(size=1)
    o=bpy.context.object
    for v in o.data.vertices:v.co=Vector(i*j for i,j in zip(v.co,scale))
    if b:
        bm=bmesh.new();bm.from_mesh(o.data)
        bmesh.ops.bevel(bm,geom=list(bm.edges),offset=b,segments=2,affect='EDGES')
        bm.to_mesh(o.data);bm.free()
    place(o,c,p,rot=(0,0,angle))
def cone(c,p,r,r2,h,n=16):
    bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r2,depth=h)
    return place(bpy.context.object,c,p)
def ring(c,p,r,w,rot=(0,0,0),sx=1):
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=w,major_segments=20,minor_segments=6)
    place(bpy.context.object,c,p,(sx,1,1),rot)
def star(p,r,c):
    verts=[]
    for y in [-.064,.064]:
        for i in range(10):
            a=pi/2+i*pi/5;d=r*(1 if i%2==0 else .52)
            verts.append((cos(a)*d,y,sin(a)*d))
    verts.extend([(0,-.145,0),(0,.145,0)])
    faces=[]
    for i in range(10):
        j=(i+1)%10
        faces.extend([(20,i,j),(21,10+j,10+i),(i,10+i,10+j,j)])
    me=bpy.data.meshes.new('Stella');me.from_pydata(verts,[],faces)
    o=bpy.data.objects.new('Stella',me);bpy.context.collection.objects.link(o);place(o,c,p)
def merge(name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts:o.select_set(True)
    bpy.context.view_layer.objects.active=parts[0]
    if len(parts)>1:bpy.ops.object.join()
    o=bpy.context.object;o.name=name
    bpy.ops.object.transform_apply(location=True,scale=True,rotation=True)
    m=bpy.data.materials.new(name);m.use_nodes=True
    tree=m.node_tree;v=tree.nodes.new('ShaderNodeVertexColor');v.layer_name='color'
    shader=tree.nodes.get('Principled BSDF');tree.links.new(v.outputs[0],shader.inputs['Base Color'])
    shader.inputs['Roughness'].default_value=.42
    o.data.materials.append(m)
    parts.clear()
    return o
parts=[]
red='E93530';yellow='FFBC29';gold='FFE37B';white='FFF1DB'
cone('90553D',(0,0,.46),.19,.15,.92)
for k,(z,r,h) in enumerate([(.53,1.04,1.38),(1.14,.89,1.34),(1.78,.7,1.18),(2.34,.5,1.13)]):
    # gently curling boughs
    m=56
    verts=[]
    for j,(rise,pr,wave) in enumerate([(0,.88,.12),(.05,1,.105),(.19,.92,.09),(.54,.48,.029),(.95,.055,0)]):
        for i in range(m):
            a=C*i/m;t=sin(a*14+k)
            R=r*(pr+wave*t*.46)
            verts.append((R*cos(a),R*sin(a),z+rise*h-wave*t*.57))
    faces=[list(reversed(range(m)))]
    for j in range(4):
        for i in range(m):
            n=j*m+i;b=j*m+(i+1)%m
            faces.append((n,b,b+m,n+m))
    faces.append(list(range(m*4,m*5)))
    me=bpy.data.meshes.new('pine');me.from_pydata(verts,[],faces)
    for f in me.polygons:f.use_smooth=True
    o=bpy.data.objects.new('pine',me);bpy.context.collection.objects.link(o)
    place(o,['126044','147757','14855C','229460'][k],(0,0,0))
    for i in range(12-k):
        a=C*i/(12-k)+k*.36;R=.89*r
        pos=(R*cos(a),R*sin(a),z+.31+.055*cos(a*4))
        ball([red,'FDD550','F87430',white][(i+k)%4],pos,.107 if k<2 else .088)
        cone(yellow,(pos[0],pos[1],pos[2]+.091),.04,.036,.05)
    for i in range(32-4*k):
        a=C*i/(32-4*k);dd=.11+.07*sin(a*5+k)
        ball(gold,(r*(1.034-dd*.4)*cos(a),r*(1.034-dd*.4)*sin(a),z+dd),.034,n=8)
star((0,0,3.46),.345,yellow)
for i in range(8):
    a=i*C/8;h=random.uniform(.26,.5);d=random.uniform(.28,.46)
    x=cos(a)*.86;y=sin(a)*.86
    box([red,'28ABA1','F8D382','F07040'][i%4],(x,y,h*.5),(d,d,h),a)
    for l,w in [(.069,d+.012),(d+.012,.069)]:box(gold,(x,y,h*.5+.008),(l,w,h+.012),a,.008)
    for f in [-1,1]:ring(white if i%2 else yellow,(x+cos(a)*.064*f,y+sin(a)*.064*f,h+.038),.046,.015,(0,f*.4,a),1.6)
pine=merge('Evergreen')
cone('B12819',(0,0,.31),.36,.49,.62)
for z in [.04,.49,.61]:ring(yellow,(0,0,z),.357+z*.22,.032)
cone('8E4826',(0,0,1),.09,.07,1.1)
for j in range(3):
    z=1.27+.5*j;R=.69-.099*j
    ball('418039',(0,0,z),(R,R,.49))
    for i in range(19):
        a=i*C/19+j
        x=R*cos(a);y=R*sin(a)
        ball(['4A9B42','227545','639F30'][i%3],(x*.89,y*.89,z+.08*sin(i*4)),(.26,.115,.245),(0,-.6,a))
        if i%2==0:ball(['FF992A','FF7A10'][j%2],(x*1.12,y*1.12,z+.18*cos(i*4)),.116)
        elif i%3==0:
            box(red,(1.24*x,1.24*y,z-.138),(.028,.18,.264),a)
            box(yellow,(1.27*x,1.27*y,z-.076),(.026,.14,.052),a)
kumquat=merge('Kumquat')
for a in range(12):
    ball(red,(.21*cos(C*a/12),.21*sin(C*a/12),.0),(.22,.116,.361),(0,0,C*a/12))
for z in [-.35,.35]:cone(yellow,(0,0,z),.174,.174,.08)
cone('BC2F1F',(0,0,-.555),.091,.029,.31)
for z in [-.51,-.46]:ring(yellow,(0,0,z),.056,.014)
lamp=merge('Lantern')
ring('126047',(0,0,0),.46,.14,(pi/2,0,0))
for i in range(32):
    a=i*C/32
    ball(['2C8657','13694F'][i%2],(.46*cos(a),-.09,.46*sin(a)),(.105,.106,.148),(0,-a+.5,0))
    if i%3==0:ball(yellow if i%2 else red,(.46*cos(a),-.17,.46*sin(a)),.072)
for f in [-1,1]:
    ball(red,(f*.137,-.16,-.396),(.173,.101,.12),(0,-.39*f,0))
ball('F84E37',(0,-.25,-.405),.109)
wreath=merge('Wreath')
bpy.ops.export_scene.gltf(filepath=str(out/'public/models/holiday.glb'),export_format='GLB',export_yup=True)
for i,o in enumerate([pine,kumquat,lamp,wreath]):o.location.x=i*2.65
bpy.ops.wm.save_as_mainfile(filepath=str(out/'art/holiday.blend'),compress=True)
