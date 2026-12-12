"""Blender source for the Silicon Tycoon design, logistics and research lots.
Run Blender in background mode with --python model/office.py to rebuild.
Coordinates in site units, Z up, full lot footprint 11.6 x 8.4.
"""
import bpy, math, random, os, sys
from math import pi,sin,cos,tau,sqrt
from mathutils import Vector, Euler
from collections import defaultdict
from functools import lru_cache
from pathlib import Path

ROOT=Path(__file__).resolve().parent.parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.view_settings.view_transform='Standard'
bpy.context.preferences.filepaths.save_version=0
random.seed(420)
white='edf6ff'; ivory='fcfeff'; pearl='d8e6f3'; concrete='b6cce1'; steel='89a7c3'; slate='57748e'; navy='243e59'; black='122a43'
cyan='0ed4ee'; mint='82f9ff'; orange='ff9433'; honey='ffcc43'; violet='8669ec'; lilac='c6baff'
MATS={}
@lru_cache(None)
def rgb(h):
    if not isinstance(h,str): return h
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in (int(h[i:i+2],16)/255 for i in (0,2,4)))
def tint(c,s): return tuple(min(1.,v*s) for v in rgb(c))
def mix(a,b,t): return tuple(i*(1-t)+j*t for i,j in zip(rgb(a),rgb(b)))
for key,rough,metal in [('Enamel',.59,.035),('Glass',.28,.105),('Alloy',.48,.19)]:
    m=bpy.data.materials.new(key)
    m.use_nodes=True
    shader=m.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value=rough
    shader.inputs['Metallic'].default_value=metal
    vcol=m.node_tree.nodes.new('ShaderNodeVertexColor')
    vcol.layer_name='Color'
    vcol.location=(-420,330)
    m.node_tree.links.new(vcol.outputs[0],shader.inputs['Base Color'])
    MATS[key]=m
def begin(name):
    global meshes,lot
    lot=bpy.data.collections.new(name)
    scene.collection.children.link(lot)
    meshes=defaultdict(lambda:[[],[],[]])
def face(pts,c,m='Enamel'):
    verts,faces,colors=meshes[m]
    fs=len(verts)
    verts.extend(pts);faces.append(tuple(range(fs,fs+len(pts))))
    if isinstance(c,list):colors.extend([rgb(x)+(1.,) for x in c])
    else: colors.extend([rgb(c)+(1.,)]*len(pts))
def finish(name,x):
    bpy.ops.object.select_all(action='DESELECT')
    tris=0; xx=[]; yy=[]; zz=[]
    for mat,(vertices,faces,colors) in meshes.items():
        tris+=sum(len(f)-2 for f in faces)
        xx.extend(p[0] for p in vertices);yy.extend(p[1] for p in vertices);zz.extend(p[2] for p in vertices)
        me=bpy.data.meshes.new(lot.name+' '+mat)
        me.from_pydata(vertices,[],faces)
        me.materials.append(MATS[mat])
        col=me.color_attributes.new(name='Color',type='BYTE_COLOR',domain='POINT')
        col.data.foreach_set('color',[v for rgba in colors for v in rgba])
        me.color_attributes.active_color=col
        me.update()
        ob=bpy.data.objects.new(me.name,me)
        lot.objects.link(ob)
        ob.select_set(True)
        bpy.context.view_layer.objects.active=ob
    print(name,tris,'triangles',min(xx),max(xx),min(yy),max(yy),min(zz),max(zz),flush=True)
    assert max(max(xx),-min(xx))<=5.8 and max(max(yy),-min(yy))<=4.2 and min(zz)>=-.0001
    bpy.ops.export_scene.gltf(filepath=str(ROOT/'public/models'/(name+'.glb')),export_format='GLB',use_selection=True,export_yup=True,export_vertex_color='ACTIVE',export_texcoords=False,export_cameras=False,export_lights=False)
    for obj in lot.objects:obj.location.x=x

def box(x,y,z,w,d,h,c,m='Enamel',rot=None):
    verts=[(u*w*.5,v*d*.5,k*h*.5) for k in (-1,1) for u,v in ((-1,-1),(1,-1),(1,1),(-1,1))]
    if rot:
        matrix=Euler((0,0,rot) if type(rot)!=tuple else rot).to_matrix()
        verts=[matrix@Vector(pt) for pt in verts]
    vs=[(u+x,v+y,k+z) for u,v,k in verts]
    face(vs[3::-1],c,m); face(vs[4:],c,m)
    for i in range(4):
        j=(i+1)%4
        face((vs[i],vs[j],vs[j+4],vs[i+4]),c,m)
def outline(x,y,w,d,r,n=5):
    return [(x+sx*(w/2-r)+r*cos(a*pi*.5+i*pi/(2*n)),y+sy*(d/2-r)+r*sin(a*pi*.5+i*pi/(2*n))) for a,(sx,sy) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))) for i in range(n+1)]
def solid(pts,z1,z2,c,m='Enamel',bottom=True):
    lo=[(x,y,z1) for x,y in pts];hi=[(x,y,z2) for x,y in pts]
    face(hi,c,m)
    if bottom:face(lo[::-1],c,m)
    for i in range(len(pts)):
        face([lo[i-1],lo[i],hi[i],hi[i-1]],c,m)
def slab(x,y,z,w,d,h,r,c,m='Enamel',n=5):
    solid(outline(x,y,w,d,r,n),z,z+h,c,m)
def circle(x,y,r,n=40):
    return [(x+r*cos(i*tau/n),y+r*sin(i*tau/n)) for i in range(n)]
def disk(x,y,z,r,h,c,n=40,m='Enamel'):
    solid(circle(x,y,r,n),z,z+h,c,m)
def loop(x,y,z,rin,rout,h,c,n=48,m='Enamel'):
    sets=[[(u,v,k) for u,v in circle(x,y,r,n)] for r,k in ((rout,z),(rout,z+h),(rin,z+h),(rin,z))]
    for a,b in zip(sets,sets[1:]+sets[:1]):
        for j in range(n):face([a[j-1],a[j],b[j],b[j-1]],c,m)
def bar(a,b,r,c,n=8,m='Alloy'):
    a=Vector(a);b=Vector(b)
    unit=(b-a).normalized();u=unit.orthogonal().normalized()*r;v=unit.cross(u)
    offsets=[u*cos(tau*i/n)+v*sin(tau*i/n) for i in range(n)]
    A=[a+i for i in offsets];B=[b+i for i in offsets]
    face(A[::-1],c,m);face(B,c,m)
    for j in range(n):face([A[j-1],A[j],B[j],B[j-1]],c,m)
def wall(pts,z,h,width=.5,style=0,seed=0):
    """Continuous curtain wall, with a horizon reflection and an angled sky glint."""
    solid(pts,z,z+h,black,'Glass')
    cur=0
    for a,b in zip(pts,pts[1:]+[pts[0]]):
        lx,ly=b[0]-a[0],b[1]-a[1]; length=math.hypot(lx,ly)
        pieces=max(1,round(length/width))
        dx,dy=lx/length,ly/length
        def corner(t,bias):
            return (a[0]+dx*t+dy*.012,a[1]+dy*t-dx*.012,z+bias)
        for j in range(pieces):
            u=length*j/pieces+.010; v=length*(j+1)/pieces-.010
            if style==1:
                a1,b1='233978','829eef'
            elif style==2:
                a1,b1='102944','287297'
            else:
                a1,b1='163861','45b6ee'
            t=(cur+(u+v)*.5-z*.64+seed)%7.5
            intensity=.2+.66*(.5+.5*cos(t*.84))**3
            if 1.65<t<2.25 or 6.15<t<6.47:intensity+=.31
            c=mix(a1,b1,min(1,intensity+random.uniform(-.05,.08)))
            cc=tint(c,.48)
            face([corner(u,.018),corner(v,.018),corner(v,h-.03),corner(u,h-.03)],[cc,cc,c,c],'Glass')
            if j%3==0:
                face([corner(u,.018),corner(u+.012,.018),corner(u+.012,h-.03),corner(u,h-.03)],'7eb4c8','Alloy')
        cur+=length
def fan(x,y,z,r):
    disk(x,y,z,r,.05,navy,20)
    loop(x,y,z+.03,r*.85,r,.065,steel,20)
    for i in range(6):
        a=tau*i/6
        box(x+cos(a)*r*.45,y+sin(a)*r*.45,z+.064,r*.70,r*.21,.023,slate,'Alloy',a+.3)
    disk(x,y,z+.055,r*.21,.056,concrete,12)
    for i in (-1,0,1):
        box(x,y+r*.4*i,z+.102,1.65*r,.016,.017,concrete)
def hvac(x,y,z,w=1,d=1.7,h=.43,n=2):
    box(x,y,z+.035,w+.12,d+.12,.07,slate)
    box(x,y,z+h/2+.055,w,d,h,concrete,'Alloy')
    box(x+w/2+.002,y,z+h/2+.04,.012,d-.13,h*.72,navy)
    for j in range(4):box(x+w/2+.015,y,z+h*(.21+j*.15)+.04,.026,d-.13,h*.04,steel)
    box(x,y,z+h+.05,w+.04,d+.04,.055,pearl)
    for j in range(n):
        fan(x,y+(j-(n-1)/2)*d/n,z+h+.078,min(w,d/n)*.42)
def plinth(x,y,w,d,n=3):
    for i in range(n):
        box(x,y+.15*i,.04+i*.08,w-.24*i,d-.30*i,.08,mix(concrete,white,i/n))
def chip(x,y,z,w,roof=False):
    def part(u,v,d,a,b,h,c):
        if roof:box(x+w*u,y+w*v,z+w*d,w*a,w*b,w*h,c)
        else:box(x+w*u,y-w*d,z+w*v,w*a,w*h,w*b,c)
    part(0,0,.025,.744,.744,.05,cyan)
    part(0,0,.054,.59,.59,.04,navy)
    for k in [-.20,0,.2]:
        for s in [-1,1]:
            part(k,.44*s,.035,.075,.125,.052,mint)
            part(.44*s,k,.035,.125,.075,.052,mint)
    for k in [-.145,0,.145]:part(k,k*.36,.085,.097,[.23,.385,.23][round(k/.145)+1],.04,white)
def bollard(x,y):
    disk(x,y,0,.067,.06,navy,8);disk(x,y,.06,.046,.27,honey,8);disk(x,y,.22,.047,.067,black,8)

# 1. DESIGN — headquarters and design studios
begin('01 · Design studios')
x,y=-1.82,.55
slab(x,y,0,6.96,5.54,.22,.89,concrete)
wall(outline(x,y,6.57,5.2,.8),.21,1.03,.47,2)
slab(x,y,1.20,7.06,5.65,.22,1,white)
slab(x,y,1.42,6.85,5.43,.075,.95,cyan)
for i in range(7):
    z=1.495+i*.68
    wall(outline(x,y,6.59,5.14,.82),z,.614,.51,0,5)
    slab(x,y,z+.58,6.70,5.25,.055,.85,concrete)
    slab(x,y,z+.625,6.84,5.39,.055,.92,white)
# Asymmetric metallic ribs wrapped over both edges of the central mass.
for xx in (-4.34,-4.09, .42,.67):
    box(xx,-2.129,3.835,.13,.30,4.86,white)
for yy in (1.9,2.21):
    box(1.52,yy,4.3,.29,.15,3.95,white)
slab(x,y,6.23,6.91,5.5,.13,.97,navy)
slab(x,y,6.32,6.95,5.54,.071,.978,cyan)
slab(x,y,6.39,6.94,5.53,.2,.97,white)
slab(x,y,6.59,6.5,5.09,.006,.8,concrete)
slab(x,y,6.596,6.35,4.94,.008,.75,'adc2d7')
# Company monogram and facade robotics lab window.
box(-1.84,-2.119,5.34,2.04,.35,1.94,navy)
box(-1.84,-2.303,5.34,1.9,.031,1.80,'173d62')
chip(-1.84,-2.324,5.34,1.32)
for xx in (-2.835,-.845):
    box(xx,-2.306,5.34,.042,.03,1.94,cyan)
box(-1.84,-2.308,4.39,2.04,.032,.036,steel)
# Mechanical penthouse behind sky garden and rooftop exhausts.
slab(-2.47,1.54,6.604,4.46,1.78,.105,.27,slate)
slab(-2.55,1.56,6.709,4,1.41,.215,.20,pearl)
for i in range(9):
    box(-4.26+.415*i,1.56,6.93,.36,1.05,.022,steel,'Alloy')
for xx in (-3.99,-2.95,-1.91):
    box(xx,.844,6.788,.88,.025,.105,slate)
for xx in (.06,.742):
    hvac(xx,.91,6.604,.55,1.7,.205,3)
for yy in (.07,.29):
    bar((-4.18,yy,6.714),(.77,yy,6.714),.056,pearl)
    bar((-4.18,yy,6.714),(-4.18,.945,6.714),.056,pearl)
for xx in (-3.8,-2.95,-2.1):
    box(xx,-.85,6.704,.72,1.23,.20,pearl)
    box(xx,-.85,6.81,.58,1.06,.025,'4288af','Glass')
    for yy in (-1.115,-.85,-.585):
        box(xx,yy,6.83,.622,.037,.024,white)
for i in range(4):
    box(-.52+i*.335,-1.09,6.669,.23,.717,.13,steel)
# Entrance
plinth(-1.84,-2.89,5.05,2.40)
for i in (-1,1):
    box(-1.84+.434*i,-2.10,.765,.82,.11,1.045,steel)
    box(-1.84+.434*i,-2.166,.765,.75,.025,.925,'286588','Glass')
    box(-1.84+.104*i,-2.198,.745,.04,.032,.34,ivory)
    for xx in (1.78,1.93):
        disk(-1.84+i*xx,-3.197,.23,.052,1.05,slate,10)
slab(-1.84,-2.874,1.19,4.65,1.61,.088,.22,slate)
slab(-1.84,-2.874,1.278,4.71,1.67,.14,.25,white)
slab(-1.84,-2.874,1.418,4.31,1.34,.018,.17,'2a8cb4','Glass')
for xx in [-3.56,-2.7,-1.84,-.98,-.12]:box(xx,-2.904,1.46,.045,1.49,.055,white)
for xx in (-4.86,.91):bollard(xx,-3.60)
# East annex, fin shading, roof cooling.
slab(3.10,.81,0,4.64,5.80,.19,.49,slate)
for j in range(3):
    z=.19+j*.855
    wall(outline(3.10,.81,4.44,5.59,.43),z,.735,.54,0,-2)
    slab(3.10,.81,z+.71,4.83,6.0,.145,.62,white)
for i in range(7):
    box(5.4,-1.39+i*.322,1.49,.35,.068,2.57,pearl)
slab(3.10,.81,2.75,4.88,6.03,.082,.62,cyan)
slab(3.10,.81,2.832,4.81,5.96,.104,.59,white)
slab(3.10,.81,2.936,4.42,5.57,.013,.49,steel)
for xx in (2.36,3.61,4.64):
    hvac(xx,2.02,2.949,.84 if xx>3 else 1,1.94,.31,2)
for i in range(2):
    yy=.56+.209*i
    box(3.48,yy,3.09,2.64,.133,.14,concrete)
    box(2.23+i*.218,.919,3.099,.133,.70,.14,concrete)
    box(4.705-i*.218,.919,3.099,.133,.70,.14,concrete)
for i in range(7):
    box(2.05+.45*i,-.721,3.046,.41,1.43,.20,pearl)
    box(2.05+.45*i,-.721,3.153,.35,1.34,.029,'377096','Glass')
    box(2.05+.45*i,-.721,3.174,.36,.03,.017,white)
# Main campus sign pillar, accent and benches
slab(3.33,-2.88,0,4.05,.94,.12,.13,concrete)
box(3.20,-2.84,.52,3.07,.42,.84,pearl)
box(3.20,-3.065,.52,3.08,.05,.72,navy)
chip(2.224,-3.099,.52,.532)
for i in range(3):
    box(3.51,-3.103,.66-.139*i,[1.51,1.31,1.23][i],.034,.064,[cyan,white,white][i])
finish('design',-14)

# 2. STORAGE — dispatch docks and container depot
def pallet(x,y,z=0,w=.78,d=.70):
    for k in (-.4,0,.4):
        box(x+k*w,y,z+.043,.102,d,.086,'b08554')
    box(x,y,z+.089,w,d,.037,'f4cd92')
    for a in (-1,1):
        for b in (-1,1):
            h=.47
            u=x+w*.242*a;v=y+d*.242*b
            box(u,v,z+.107+h/2,w*.456,d*.465,h,random.choice(['d89d61','ddaf7c','edbb7b','ba854f']))
            box(u,v,z+.108+h,w*.098,d*.451,.009,'ffdc85')
            if b<0:box(u,v-d*.234,z+.138+h*.58,w*.19,.008,.087,white)
    for a in (-1,1):
        box(x+w*.232*a,y,z+.584,.021,d*.955,.022,slate)

def container(x,y,z,c):
    w=1.2;d=2.71;h=1.19
    box(x,y,z+h/2,w-.12,d-.04,h-.08,c)
    for a in (-1,1):
        for b in (-1,1):
            box(x+a*(w*.5-.04),y+b*(d*.5-.042),z+h/2,.09,.09,h,tint(c,1.2))
            box(x+a*(w*.5-.04),y,z+h/2+b*(h*.5-.051),.088,d,.092,tint(c,1.15))
            box(x,y+a*(d*.5-.04),z+h/2+b*(h*.5-.044),w,.08,.087,tint(c,1.2))
        box(x+a*.246,y-d*.5,z+h*.5,.458,.053,h-.229,tint(c,.72))
        for k in (.128,.371):
            box(x+k*a,y-d*.5-.052,z+h*.5,.029,.028,h-.155,concrete)
            box(x+k*a,y-d*.5-.069,z+h*.4,.080,.034,.038,white)
    for i in range(13):
        v=y+(i-6)*.19
        for u in (x-.56,x+.56):
            box(u,v,z+h/2,.067,.095,h-.177,tint(c,1.03))
        box(x,v,z+h-.025,w-.174,.092,.045,tint(c,1.03))
    box(x+.6,y-.718,z+.86,.014,.42,.23,white)
    box(x+.611,y-.718,z+.86,.011,.28,.083,navy)
def lift(x,y):
    slab(x,y, .104,.737,1.07,.364,.146,orange)
    slab(x,y+.278,.471,.743,.501,.19,.138,'ffad24')
    box(x,y+.502,.448,.519,.052,.085,navy)
    for i in (-1,1):
        for j in (-1,1):
            v=y+.319*j
            bar((x+i*.278,v,.196),(x+i*.429,v,.196),.196,black,16)
            bar((x+i*.417,v,.196),(x+i*.449,v,.196),.098,concrete,12)
            bar((x+i*.436,v,.196),(x+i*.462,v,.196),.041,slate,10)
            box(x+.293*i,y-.081+j*.334,.807,.046,.05,.764,black)
        box(x+i*.27,y-.562,.722,.070,.071,1.32,navy)
        box(x+i*.214,y-.673,.31,.059,.051,.55,slate)
        box(x+i*.214,y-.956,.065,.066,.635,.057,steel)
    for i in range(3):
        box(x,y-.573,.46+i*.3,.510,.065,.059,slate)
    box(x,y-.088,1.215,.694,.792,.082,orange)
    disk(x+.18,y+.13,1.262,.068,.106,honey,12)
    box(x,y-.063,.49,.33,.321,.17,navy)
    box(x,y+.064,.633,.333,.115,.28,black)
    bar((x,y-.337,.39),(x,y-.254,.74),.029,black)
    disk(x,y-.254,.726,.102,.038,navy,12)
begin('02 · Distribution hub')
x,y=-.799,1.395
w,d=9.46,4.91
box(x,y,.164,w+.055,d+.038,.328,slate)
box(x,y,1.244,w,d,1.846,pearl)
slab(x,y,2.131,w+.185,d+.185,.115,.058,white)
slab(x,y,2.246,w-.126,d-.126,.012,.035,concrete)
for i in range(56):
    box(-5.342+i*.165,y,2.268,.033,4.732,.025,pearl)
for i in range(29):
    box(3.944,-.94+i*.165,1.256,.031,.027,1.81,concrete)
for i in range(54):
    box(-5.413+i*.17,-1.068,1.255,.026,.03,1.797,white)
box(x,y,2.02,w+.112,d+.112,.18,navy)
box(x,y,1.887,w+.121,d+.121,.102,orange)
# Roof solar modules and air handling plant
for i in range(8):
    for j in range(3):
        u=-4.802+i*.832
        v=-.163+j*1.48
        box(u,v,2.35,.74,1.365,.133,steel)
        box(u,v,2.439,.801,1.412,.08,white,'Alloy',(.13,0,0))
        for a in (-1,1):
            for b in (-1,1):
                box(u+a*.189,v+b*.333,2.486+.043*b,.353,.643,.043,['25537c','33628b','2c598b'][(i+j)%3],'Glass',(.13,0,0))
for j in range(2):
    hvac(2.68,.211+2.337*j,2.28,1.303,1.948,.261,2)
for i in range(2):
    box(1.61+i*.188,1.39,2.397,.117,3.8,.151,slate)
# Three segmented bay shutters with seals and protective bollards
for j,u in enumerate([-2.47,-.593,1.284]):
    box(u,-1.136,.868,1.559,.165,1.706,navy)
    box(u,-1.228,.839,1.292,.044,1.436,black)
    for i in range(7):
        if j==1 and i<5:continue
        box(u,-1.275,1.428-i*.19,1.239,.076,.17,concrete)
        if i==2:
            for k in (-.39,0,.39):
                box(u+k,-1.322,1.044,.317,.027,.121,'2a5068','Glass')
    box(u,-1.352,1.683,1.709,.568,.092,slate)
    box(u,-1.635,1.683,1.728,.051,.092,honey)
    for a in (-1,1):
        box(u+a*.695,-1.251,.815,.103,.116,1.509,slate)
        box(u+a*.695,-1.336,.373,.117,.058,.462,orange)
        box(u+a*.695,-1.36,.323,.15,.073,.112,black)
    box(u,-1.38,.056,1.532,.415,.112,steel)
    if j==1:
        pallet(u,-1.57,.108,.85,.52)
for i in range(4):
    u=-3.408+i*1.876
    bollard(u,-1.45)
    box(u,-2.18,.012,.05,1.084,.024,honey)
box(-4.475,-1.136,1.129,1.543,.16,.815,navy)
for i in range(3):
    box(-4.94+i*.471,-1.229,1.127,.42,.033,.69,'2875a2','Glass')
box(2.99,-1.176,.803,.87,.233,1.46,slate)
box(2.99,-1.313,.799,.767,.082,1.415,'408db2','Glass')
box(2.99,-1.377,.799,.064,.073,1.405,pearl)
box(2.99,-1.41,1.581,1.248,.65,.096,white)
box(2.99,-1.382,.071,1.202,.535,.142,concrete)
# Stacked intermodal containers and palletized dispatch
container(4.834,2.486,0,'137ba9')
container(4.834,2.486,1.19,'ff7e39')
container(4.834,-.403,0,'1fb8b6')
for i in range(2):
    for j in range(2):
        pallet(-4.941+i*.884,-1.837-j*.878)
pallet(-4.941,-1.837,.603)
pallet(-2.577,-2.21)
for i in range(2):
    for j in range(2):pallet(4.052+i*.854,-2.343-j*.862)
lift(1.29,-2.78)
finish('storage',0)
# 3. RESEARCH — the wafer rotunda, advanced materials lab and enclosed skybridge
def dome(x,y,z,r,h,c,n=32):
    top=(x,y,z+h)
    for i in range(n):
        a,b=tau*i/n,tau*(i+1)/n
        tinting=tint(c,.65+.35*(sin(a*2)+1)/2)
        for k in range(4):
            p=k*pi/10;q=p+pi/10
            def point(u,v):return (x+r*cos(u)*cos(v),y+r*sin(u)*cos(v),z+h*sin(v))
            face([point(a,p),point(b,p),point(b,q),point(a,q)],[tint(tinting,.62+p*.24),tint(tinting,.62+p*.24),tint(tinting,.7+q*.4),tint(tinting,.7+q*.4)],'Glass')
            if i%2==0:bar(point(a,p),point(a,q),.028,pearl,6)
        face([point(a,q),point(b,q),top],tint(tinting,1.2),'Glass')
        if i%2==0:bar(point(a,q),top,.028,pearl,6)
    for k in (2,4):
        rr=r*cos(k*pi/10)
        loop(x,y,z+h*sin(k*pi/10),rr-.023,rr+.023,.021,white,n)
    disk(x,y,z+h,.143,.053,concrete,20)

def sphere(x,y,z,r,c,n=12):
    for i in range(n):
        a,b=tau*i/n,tau*(i+1)/n
        def point(u,v):return (x+r*cos(u)*cos(v),y+r*sin(u)*cos(v),z+r*sin(v))
        for j in range(-4,4):
            p=j*pi/8;q=p+pi/8
            pts=[point(a,p),point(b,p),point(b,q),point(a,q)]
            if j==-4:pts.pop(0)
            if j==3:pts.pop(2)
            face(pts,c,'Alloy')
def sculpture(x,y):
    disk(x,y,0,.711,.104,steel,24)
    disk(x,y,.104,.60,.083,white,24)
    disk(x,y,.187,.348,.173,violet,24)
    disk(x,y,.36,.128,.296,navy,16)
    sphere(x,y,1.087,.231,violet)
    for i in range(3):
        matrix=Euler((.77+i*.76,0,i*2.02)).to_matrix()
        def coord(a):
            return Vector((x,y,1.087))+matrix@Vector((.79*cos(a),.427*sin(a),0))
        for j in range(32):
            bar(coord(tau*j/32),coord(tau*(j+1)/32),.026,[cyan,lilac,white][i],6)
        sphere(*coord(i+1),.107,[white,violet,cyan][i])
def dish(x,y,z):
    disk(x,y,z,.535,.084,slate,24)
    disk(x,y,z+.084,.401,.18,pearl,24)
    disk(x,y,z+.264,.273,.141,navy,16)
    for i in (-1,1):
        bar((x+i*.211,y+.094,z+.268),(x+i*.166,y,z+.798),.067,pearl)
        bar((x+i*.211,y-.234,z+.268),(x+i*.166,y,z+.798),.067,pearl)
        bar((x+i*.179,y,z+.735),(x+i*.292,y,z+.735),.144,steel,12)
    matrix=Euler((.737,.195,-.27)).to_matrix()
    def p(a,r,dz=0):
        return Vector((x,y,z+.807))+matrix@Vector((r*cos(a),r*sin(a),r*r*.41+dz))
    n=24
    for i in range(n):
        a=tau*i/n;b=tau*(i+1)/n
        for j in range(4):
            r=.216*j;s=.216*(j+1)
            face([p(a,r),p(a,s),p(b,s),p(b,r)] if j else [p(a,r),p(a,s),p(b,s)],pearl if i%3 else white)
            face([p(b,r,-.068),p(b,s,-.068),p(a,s,-.068),p(a,r,-.068)] if j else [p(a,r,-.068),p(b,s,-.068),p(a,s,-.068)],steel)
        face([p(a,.864,-.068),p(b,.864,-.068),p(b,.864),p(a,.864)],lilac)
        if i%8==0:bar(p(a,.806),p(0,0,.846),.023,slate,6)
    bar(p(0,0,.786),p(0,0,.923),.097,navy)
    bar(p(0,0,.923),p(0,0,.98),.077,violet)

begin('03 · Wafer research')
x,y=-2.212,.466
disk(x,y,0,3.344,.195,concrete,64)
disk(x,y,.195,3.14,.09,violet,64)
for j in range(4):
    z=.285+j*1.027
    r=3.029 if j else 2.923
    wall(circle(x,y,r,44),z,.781,.529,1,1.285)
    disk(x,y,z+.766,3.094,.068,navy,64)
    disk(x,y,z+.834,3.24,.151,white,64)
    disk(x,y,z+.985,3.194,.045,lilac if j==2 else concrete,64)
for i in (-1,1,3,4,5,7,8,9,10,11,12,13):
    a=-pi/2+i*tau/16
    box(x+3.071*cos(a),y+3.071*sin(a),2.164,.259,.123,4.063,white,'Enamel',a)
for a in (-.793, .407,1.719,2.27,3.24):
    for s in (.023,-.023):
        box(x+3.064*cos(a+s),y+3.064*sin(a+s),2.16,.226,.064,4.03,pearl,'Enamel',a+s)
disk(x,y,4.33,3.278,.124,violet,64)
disk(x,y,4.454,3.357,.16,white,64)
disk(x,y,4.614,3.207,.012,concrete,64)
loop(x,y,4.626,2.028,3.122,.023,white,64)
loop(x,y,4.649,2.33,3.026,.012,navy,64)
for i in range(48):
    a=tau*i/48+pi/160;b=tau*(i+1)/48-pi/160
    def sector(a,b,r,rr,z,c):
        face([(x+r*cos(a),y+r*sin(a),z),(x+rr*cos(a),y+rr*sin(a),z),(x+rr*cos(b),y+rr*sin(b),z),(x+r*cos(b),y+r*sin(b),z)],c,'Glass')
    sector(a,b,2.377,2.973,4.667 if i%4 else 4.669,['395575','47649f','4882c4','4562a4'][i%4])
loop(x,y,4.649,1.914,2.074,.065,lilac,64)
disk(x,y,4.626,1.857,.067,navy,64)
disk(x,y,4.693,1.706,.065,pearl,64)
dome(x,y,4.745,1.63,.536,'448de2')
# Entrance pavilion
plinth(x,-3.132,3.71,2.0)
for i in (-1,1):
    box(x+i*.366,-2.492,.71,.717,.252,.966,steel)
    box(x+i*.366,-2.628,.71,.66,.054,.886,'274d9f','Glass')
    box(x+i*.075,-2.669,.683,.027,.052,.268,white)
    disk(x+i*1.274,-3.41,.24,.052,1.024,slate,10)
    disk(x+i*1.274,-3.41,.958,.059,.126,lilac,10)
slab(x,-2.952,1.182,3.413,1.67,.124,.38,violet)
slab(x,-2.952,1.306,3.512,1.75,.081,.425,white)
slab(x,-2.952,1.387,3.061,1.409,.023,.319,'456597','Glass')
for i in (-1,0,1):box(x+i*.81,-3.104,1.431,.044,1.39,.043,pearl)
# Enclosed bridge and bracing
box(1.43,.812,1.353,2.12,1.538,.178,slate)
box(1.43,.812,1.852,2.12,1.338,.82,'37538e','Glass')
box(1.43,.812,2.243,2.15,1.577,.131,white)
for i in range(3):
    u=1.012+i*.414
    for j in (-1,1):
        box(u,.813+j*.716,1.838,.063,.05,.897,pearl)
        box(u,.813+j*.712,1.838,.039,.05,.884,lilac,'Alloy',(0,.441,0))
# Secondary deposition laboratory and instrument roof
u,v=3.706,.858
slab(u,v,0,3.807,5.443,.256,.39,concrete)
for i in range(2):
    z=.256+i*1.19
    slab(u,v,z,3.646,5.103,.357,.32,pearl)
    wall(outline(u,v,3.447,5.026,.298),z+.357,.663,.559,1,-5)
    slab(u,v,z+1.015,3.779,5.386,.194,.368,white)
slab(u,v,2.635,3.84,5.457,.095,.45,violet)
slab(u,v,2.73,3.813,5.421,.111,.426,white)
slab(u,v,2.841,3.446,5.054,.013,.308,steel)
for i in range(9):
    box(5.489,.057+i*.338,1.343,.315,.076,2.592,pearl)
hvac(2.679,2.136,2.854,.902,1.984,.3,2)
hvac(3.747,2.136,2.854,.902,1.984,.3,2)
for i in range(5):
    box(4.849,1.316+.359*i,3.051,.744,.319,.393,concrete)
    box(4.849,1.316+.359*i,3.253,.656,.252,.026,slate)
dish(3.839,-.156,2.854)
for i in range(4):
    disk(2.384,-1.046+i*.456,2.854,.146,.194,navy,12)
    disk(2.384,-1.046+i*.456,3.048,.183,.113,pearl,12)
# Semiconductor sculpture and entrance bollards
sculpture(3.823,-2.923)
for i in (-1,1):bollard(x+i*2.016,-3.145)
finish('research',14)

# Deliver the three meshes laid out for easy editing with material colors in solid view.
for ar in bpy.context.screen.areas:
    if ar.type=='VIEW_3D':
        ar.spaces.active.shading.type='SOLID'
        ar.spaces.active.shading.color_type='VERTEX'
        ar.spaces.active.shading.show_cavity=True
        reg=ar.spaces.active.region_3d
        reg.view_location=(0,0,2)
        reg.view_distance=38
        reg.view_perspective='ORTHO'
        reg.view_rotation=Vector((-.2,.89,-.64)).to_track_quat('-Z','Y')
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'model/office.blend'),compress=True)
