"""莓莓小农场 · 可复建的 Blender 场景与网格资源。运行 blender -b -t 6 -P art/make.py"""
import bpy, math, random, json, sys, os, struct, time
import numpy as np
from math import pi,sin,cos,sqrt,tau
from mathutils import Matrix,Vector,Euler
from mathutils.bvhtree import BVHTree
from pathlib import Path
root=Path(__file__).resolve().parent.parent
random.seed(12)
r=random.uniform
pick=random.choice
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
library=bpy.data.collections.new('造型库 • Toys')
scene.collection.children.link(library)
mats={}
def mat(hex):
    if hex in mats: return mats[hex]
    m=bpy.data.materials.new('#'+hex)
    m.diffuse_color=(*[(int(hex[i:i+2],16)/255)**2.2 for i in (0,2,4)],1)
    shader=m.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value=m.diffuse_color
    shader.inputs['Roughness'].default_value=.81
    shader.inputs['Specular IOR Level'].default_value=.26
    mats[hex]=m
    return m
assets={}
objects=[]
cache={}
def place(data,c,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0,M=None):
    ob=bpy.data.objects.new(c,data)
    library.objects.link(ob)
    if len(data.materials)==0:data.materials.append(mat(c))
    ob.material_slots[0].link='OBJECT'
    ob.material_slots[0].material=mat(c)
    ob.matrix_world=M if M is not None else Matrix.Translation((x,y,z)) @ Euler((rx,ry,rz)).to_matrix().to_4x4() @ Matrix.Diagonal((w,h,d,1))
    objects.append(ob)
    return ob
def shape(k,v,f,smooth=True):
    m=bpy.data.meshes.new(str(k)[:30])
    m.from_pydata(v,[],f)
    if smooth: m.polygons.foreach_set('use_smooth',np.ones(len(f),dtype=np.bool_))
    m.update()
    cache[k]=m
    return m
def revolve(points,n=12):
    k=tuple(points),n
    if k in cache:return cache[k]
    v=[]; f=[]; prev=None
    for y,rad in points:
        if rad<=0:
            row=[len(v)]*n
            v.append((0,y,0))
        else:
            row=[len(v)+i for i in range(n)]
            v.extend([(rad*cos(i*tau/n),y,rad*sin(i*tau/n)) for i in range(n)])
        if prev:
            for i in range(n):
                f.append(tuple(dict.fromkeys([prev[i-1],row[i-1],row[i],prev[i]])))
        prev=row
    return shape(k,v,f)
def orb(c,x,y,z,w,h=None,d=None,rx=0,ry=0,rz=0,N=12):
    p=[(-cos(i*tau/N),0 if i==0 or i==N//2 else sin(i*tau/N)) for i in range(N//2+1)]
    return place(revolve(p,N),c,x,y,z,w,h if h!=None else w,d if d!=None else w,rx,ry,rz)
def cyl(c,x,y,z,a,h,b=None,rx=0,ry=0,rz=0,N=16):
    b=a if b==None else b
    m=min(.04,h*.12,a*.18,b*.18)
    return place(revolve([(-h/2,0),(-h/2,a-m),(-h/2+m,a), (h/2-m,b),(h/2,b-m),(h/2,0)],N),c,x,y,z,1,1,1,rx,ry,rz)
def bar(c,u,v,rad,b=None,N=8):
    vec=Vector(v)-Vector(u)
    ob=cyl(c,*((Vector(u)+Vector(v))*.5),rad,vec.length,b,N=N)
    ob.rotation_euler=vec.to_track_quat('Y','Z').to_euler()
    return ob
def line(c,pts,rad):
    for i,p in enumerate(pts):
        if i:bar(c,pts[i-1],p,rad)
        orb(c,*p,rad,N=8)
def box(c,x,y,z,w,h,d,bevel=.04,rx=0,ry=0,rz=0):
    k='box',w,h,d,bevel
    if k not in cache:
        shape(k,[(a*w/2,b*h/2,e*d/2) for a in [-1,1] for b in [-1,1] for e in [-1,1]],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(1,5,7,3),(0,2,6,4)],False)
        if bevel>0:
            ob=bpy.data.objects.new('edge',cache[k]);library.objects.link(ob)
            mod=ob.modifiers.new('Soft','BEVEL');mod.width=min(bevel,min(w,h,d)*.49);mod.segments=3 if bevel>=.09 else 2
            mod.harden_normals=True
            deps=bpy.context.evaluated_depsgraph_get()
            cache[k]=bpy.data.meshes.new_from_object(ob.evaluated_get(deps))
            bpy.data.objects.remove(ob,do_unlink=True)
    return place(cache[k],c,x,y,z,1,1,1,rx,ry,rz)
def ring(c,x,y,z,rad,thick,rx=0,ry=0,rz=0):
    return place(revolve([(sin(i*tau/8)*thick,rad+cos(i*tau/8)*thick) for i in range(9)],24),c,x,y,z,1,1,1,rx,ry,rz)
def flip(u,v,w):return (u,-w,v)
def finish(name):
    global objects
    bpy.context.view_layer.update()
    verts=[];faces=[];ids=[];colors=[]
    for ob in objects:
        c=ob.material_slots[0].material.name
        if c not in colors:colors.append(c)
        m=ob.data
        offset=len(verts)
        verts.extend([flip(*(ob.matrix_world@v.co)) for v in m.vertices])
        faces.extend([tuple(offset+i for i in f.vertices) for f in m.polygons])
        ids.extend([colors.index(c)]*len(m.polygons))
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    for c in colors:mesh.materials.append(bpy.data.materials[c])
    mesh.polygons.foreach_set('material_index',np.array(ids,dtype=np.int32))
    mesh.polygons.foreach_set('use_smooth',np.ones(len(ids),dtype=np.bool_))
    mesh.update()
    ob=bpy.data.objects.new(name,mesh)
    library.objects.link(ob)
    ob.asset_mark()
    assets[name]=ob
    for o in objects:bpy.data.objects.remove(o,do_unlink=True)
    objects=[]
    print('造型',name,len(verts),flush=True)
def rotate(start,angle,origin=(0,0,0),axis='Y'):
    O=Vector(origin)
    M=Matrix.Translation(O)@Matrix.Rotation(angle,4,axis)@Matrix.Translation(-O)
    for o in objects[start:]:
        o.matrix_world=M@Matrix.LocRotScale(o.location,o.rotation_euler,o.scale)
white='FFF5D9'; milk='FFFBF0'; red='EF414C';pink='FF86A0'; dark='793F36'; wood='B66B40';honey='DD9052';butter='FFD972';green='74BD34';leaf='8BD544';pine='359656';cyan='60CBCC';glass='669399';brown='513035';rose='CF3652'
def heart(x,y,z,size,c=red):
    for a in [-1,1]:orb(c,x+a*.31*size,y,z,size*.49,size*.8,size*.29,rz=-a*.62)
def blossom(x,y,z,size,c=milk,tilt=-.5):
    start=len(objects)
    for i in range(5):
        a=i*tau/5
        orb(c,x+sin(a)*size*.56,y+cos(a)*size*.56,z,.41*size,.5*size,.26*size,rz=-a,N=8)
    orb('FFBB16',x,y,z+size*.23,size*.36,size*.36,size*.25,N=10)
    rotate(start,tilt,(x,y,z),'X')
def garden(x,y,z,c):
    for i in range(3):
        orb(pick([green,leaf,pine]),x+(i-1)*.098,y+.05,z+r(-.09,.09),.075,r(.1,.21),.068,rz=(1-i)*.65,N=8)
    blossom(x,y+.19,z+.05,.139,c,-.74)
def berry(x,y,z,s=1,c='FF3246',dotted=True):
    place(revolve([(-.42,0),(-.36,.115),(-.25,.21),(-.08,.31),(.078,.36),(.18,.34),(.26,.26),(.31,.115),(.30,0)],14),c,x,y,z,s,s,s)
    for i in range(5):
        a=tau*i/5
        orb(leaf,x+sin(a)*.152*s,y+.295*s,z+cos(a)*.152*s,.095*s,.051*s,.202*s,rx=.21,ry=a,N=8)
    if dotted:
        for j,rad in enumerate([.22,.319,.35]):
            for i in range(5):
                a=i*1.26+j*.58
                orb('FFEAA0',x+rad*s*sin(a),y+(j*.17-.235)*s,z+rad*s*cos(a),s*.025,s*.043,s*.024,ry=a,N=6)
def pane(x,y,z,s):
    cyl(wood,x,y,z,s,.18,rx=pi/2,N=24)
    cyl(glass,x,y,z+.055,s*.88,.13,rx=pi/2,N=24)
    ring(white,x,y,z+.115,s*.89,.055,pi/2)
    for i in range(2):box(white,x,y,z+.121,.058,s*1.74,.066,.018,rz=pi/2*i)
def house():
    # 奶油墙、木裙和草莓瓦
    box(wood,0,.18,0,3.91,.36,3.08,.17)
    box('FFE7A6',0,1.36,0,3.8,2.44,3,.18)
    box(white,0,.44,0,3.89,.15,3.09,.07)
    for s in [-1,1]:
        for k in [-1,1]:
            box('EAA463',s*1.785,1.36,k*1.41,.24,2.14,.24,.095)
        start=len(objects)
        pane(0,1.41,1.91,.51)
        rotate(start,s*pi/2)
        # 屋顶山墙
        for i in range(8):
            box('FFE7A6',0,2.48+i*.15,0,3.25-i*.38,.17,2.95,.05)
        a=s*.68
        box(wood,s*1.06,3.025,0,2.93,.29,3.93,.135,rz=-a)
        box(white,s*1.06,3.1,0,2.99,.29,4.02,.135,rz=-a)
        for i in range(4):
            t=.63*i+.47
            for j in range(8):
                box(pick(['FF6072','FA5165','F84560','FF6976']),s*(sin(.68)*(.23+i*.04)+t*cos(.68)),3.92+cos(.68)*(.23+i*.04)-t*sin(.68),j*.493-1.726,.89,.265,.521,.13,rz=-a)
        for i in range(13):
            t=.21*i+.17
            orb(white,s*t*cos(.68),3.9-t*sin(.68),2,.16,.165,.128,N=10)
    for j in range(8):cyl('FF7783',0,4.205,j*.5-1.75,.237,.525,rx=pi/2)
    box(wood,1.18,3.89,-.89,.59,1.34,.615,.075)
    for i in range(3):box('FFE3B5',1.18,3.74+i*.34,-.89,.61,.07,.64,.025)
    box(white,1.18,4.58,-.89,.79,.237,.82,.085)
    box(dark,1.18,4.70,-.89,.51,.053,.55,.02)
    # 门廊
    for z,w,c in [(1.526,.631,wood),(1.6,.56,white),(1.648,.475,'51C2B6')]:
        box(c,0,.83,z,w*2,1.23,.16,.075)
        cyl(c,0,1.42,z,w,.15,rx=pi/2,N=24)
    for j in range(5):box('75DDC5',(j-2)*.178,.837,1.736,.16,1.12,.072,.028)
    pane(0,1.414,1.747,.326)
    orb(butter,.325,.879,1.84,.092)
    box(honey,0,.19,1.806,1.43,.27,.57,.096)
    box('FFD59B',0,.091,2.058,1.72,.17,.58,.078)
    for s in [-1,1]:
        x=s*1.194
        box(wood,x,1.326,1.533,.89,.981,.178,.088)
        box(glass,x,1.326,1.636,.758,.83,.104,.048)
        for j in [-1,0,1]:
            box(white,x+j*.383,1.325,1.707,.069,.916,.08,.025)
            box(white,x,1.325+j*.415,1.71,.836,.078,.09,.025)
        for j in range(4):
            col=[pink,milk][j%2]
            box(col,x+(j-1.5)*.25,1.911,1.723,.275,.122,.5,.059,rx=.36)
            orb(col,x+(j-1.5)*.25,1.808,1.951,.134,.122,.085,N=10)
        box(honey,x,.818,1.737,1.08,.263,.427,.079)
        box('FFCB85',x,.897,1.734,1.14,.096,.464,.036)
        for j in range(4):garden(x+(j-1.5)*.244,.96,1.829,[red,milk,butter,pink][j])
        for j in range(3):
            orb(pick([green,leaf]),s*(1.51+.23*j),.33,1.77-j*.126,.42,r(.34,.57),.423)
            blossom(s*(1.51+.23*j),.586,2.03-j*.126,.143,[pink,white,butter][j])
    # 草莓招牌
    cyl(wood,0,2.883,1.842,.71,.38,rx=pi/2,N=24)
    ring('FFC674',0,2.883,2.039,.65,.08,pi/2)
    cyl(white,0,2.883,2.044,.586,.103,rx=pi/2,N=24)
    berry(0,2.902,2.189,1.255)
    for s in [-1,1]:
        blossom(.59*s,2.523,2.202,.164)
    finish('cottage')
house()
# 风车
cyl('FFE8B5',0,1.52,0,1.25,3.02,.84,N=24)
for i in [0,.25,2.79,3]:cyl(wood if i==0 else honey,0,i+.09,0,1.293-i*.124,.18,N=24)
for i in range(4):
    start=len(objects)
    pane(0,1.95,1.003,.31)
    if i:
        pane(0,.934,1.125,.355)
    rotate(start,i*pi/2)
box('A66844',0,.565,1.214,.84,1.154,.166,.083)
cyl('A66844',0,1.127,1.136,.441,.169,rx=pi/2)
heart(0,1.076,1.274,.205,pink)
orb(butter,.27,.531,1.337,.07)
place(revolve([(3,0),(3,1.314),(3.109,1.354),(3.296,1.296),(3.787,.756),(4.162,.32),(4.529,.123),(4.571,0)],24),'E85260',0,0,0)
ring(white,0,3.078,0,1.321,.081)
orb('FFCA42',0,4.578,0,.18)
bar(wood,(0,4.6,0),(0,5.153,0),.049)
for i in range(3):box(pink,.123+i*.201,4.95+sin(i*2)*.064,0,.239,.309-i*.055,.074)
finish('mill')
for i in range(4):
    start=len(objects)
    box(wood,0,1.1,0,.131,2.23,.108,.052)
    box(milk,.205,1.403,.022,.452,1.646,.068,.045)
    box(honey,.436,1.405,.013,.069,1.656,.08,.03)
    for j in range(5):box(honey,.214,.612+j*.398,.034,.542,.059,.087,.023)
    rotate(start,i*pi/2,axis='Z')
cyl(wood,0,0,.111,.371,.332,rx=pi/2)
cyl('FFD35F',0,0,.277,.29,.144,rx=pi/2)
heart(0,0,.382,.21,pink)
finish('sails')
# 草坪与树丛
for name,palette in [('apple',['83C83F','6FBB3D','A1D83F','90CD37']),('cherry',['FFA2BB','FFB0CC','FF8BAF','FFC8CE']),('lime',['AFCF38','CFDE49','BAD942','96C631'])]:
    cyl(wood,0,.997,0,.285,2.13,.14,N=10)
    for i in range(4):
        a=pi*.5*i+.4
        bar(wood,(0,.5+i*.091,0),(.738*sin(a),1.59,.738*cos(a)),.151,.105)
        orb(wood,.159*sin(a),.105,.159*cos(a),.157,.112,.345,ry=a,N=8)
    for j,(n,y,w,rad) in enumerate([(7,1.768,.767,.717),(6,2.472,.53,.736),(1,3.022,0,.756)]):
        for i in range(n):
            a=i*tau/n+j*.761
            x,z=w*sin(a),w*cos(a)
            s=rad*r(.857,1.131)
            orb(pick(palette[:3] if j<2 else palette[2:]),x,y+r(-.198,.164),z,s,s*r(.873,1.143),s,N=14)
            for k in range(2):
                b=a+k*.43
                orb(pick(palette),x+.607*s*sin(b),y+.48*s,z+.607*s*cos(b),.295,.287,.323,N=10)
            if name=='apple' and j==0 or name=='apple' and i%2==1:
                u=x+sin(a)*s;v=z+cos(a)*s
                orb('FF5042',u,y,v,.207,.217,.199)
                orb('468F32',u+.071,y+.215,v,.146,.053,.065,rz=.53)
                orb('FFF0A7',u-.071,y+.112,v+.13,.041,N=8)
            if name=='cherry':
                for k in range(2):
                    b=a+k*.55
                    center=(x+sin(b)*s*(1.02 if not k else .863),y+(k*.64+.022)*s,z+cos(b)*s*(1.02 if not k else .863))
                    start=len(objects)
                    blossom(*center,r(.139,.207),pick([milk,'FFE3E7','FFDEE1']),-.351 if not k else -.803)
                    rotate(start,b,center)
    finish(name)
for i in range(3):
    for j in range(6):
        x=r(-.46,.46);z=r(-.326,.331)
        orb(pick(['62B93E','7ACB45','94D545','76C635']),x,.247,z,r(.31,.492),r(.268,.574),.39,N=10)
    if i:
        for j in range(6):
            blossom(r(-.55,.55),r(.432,.642),r(-.34,.456),r(.1,.173),pick([pink,'FF778A',white] if i==1 else [milk,butter]),-.956)
    finish('bush'+str(i))
for j,c in enumerate([milk,'FFAB23','FF649A','A888FF']):
    for i in range(3):
        x,z=((-.147,-.07),(.03,.09),(.173,-.051))[i]
        y=r(.127,.29)
        bar('65AE32',(x,0,z),(x,y,z),.019,N=6)
        orb('72BC39',x-.056,.085,z,.091,.042,.056,rz=-.772,N=8)
        blossom(x,y,z,r(.095,.137),c,-.79)
    finish('flower'+str(j))
for i in range(-1,2):
    orb(['88C244','97CE40','73BF48'][i],i*.067,.084,.012*i,.036,.157 if not i else .119,.032,rz=-i*.58,N=6)
finish('grass')
for i in range(2):
    c=milk if not i else 'F8C67D'
    for x in [-.774,.774]:
        box(c,x,.448,0,.205,.905,.205,.046)
        box(c,x,.855,0,.251,.103,.245,.032)
        cyl(c,x,.953,0,.15,.165,.056,N=8)
    for j in range(2):
        box(c,0,.347+j*.315,0,1.543,.153,.137,.052)
    if i:heart(0,.567,.076,.193,red)
    finish(['fence','choco'][i])
# 桥梁
for i in range(-6,7):
    x=i*.311
    y=.064+.396*(1-(i/6)**2)
    box(['EBA966','EFA765','FBC17C'][i%3],x,y,0,.308,.164,1.949,.046,rz=-i*.069)
    for k in [-1,1]:
        if i%3==0:
            box(wood,x,y+.235,.846*k,.189,.767,.192,.041)
            orb('FFD580',x,y+.659,.846*k,.119,N=10)
        if i<6:
            box(honey,x+.166,y+.522-.012*i,.846*k,.376,.135,.141,.045,rz=-i*.067)
finish('bridge')
# 大地作物
box('97512D',0,.078,0,1.594,.277,1.594,.138)
box('B86839',0,.159,0,1.577,.198,1.575,.095)
for k in [-1,1]:
    box('C87B47',k*.369,.222,0,.665,.132,1.4,.064)
for i in range(13):
    orb(pick(['A75835','D88E4B','99522F']),r(-.68,.68),.291,r(-.66,.66),.047,.025,.045,N=6)
finish('soil')
cyl('589F32',0,.134,0,.04,.271,.034,N=7)
for i in [-1,1]:
    orb(leaf if i==1 else green,i*.126,.253,0,.191,.068,.111,rz=.58*i,N=10)
finish('sprout')
for kind in ['strawberry','carrot','pumpkin','daisy','blueberry','cabbage']:
    for i in range(6):
        a=tau*i/6+.44
        orb(pick([green,leaf,'53B03C']),.224*sin(a),.148,.224*cos(a),.136,.083,.239,rx=.27 if kind!='cabbage' else -.6,ry=a,N=10)
    if kind=='strawberry':
        berry(.012,.326,.042,.897)
        blossom(-.245,.339,-.011,.106,white)
    if kind=='carrot':
        place(revolve([(-.12,0),(.033,.18),(.213,.236),(.313,.178),(.357,0)]),'FF8519',0,0,0)
        for i in range(-1,2):
            orb([green,leaf,'59AC34'][i],i*.086,.486,0,.082,.226,.077,rz=-i*.454,N=10)
    if kind=='pumpkin':
        for i in range(8):
            a=tau*i/8
            orb('FF9215' if i%2 else 'FFAD21',sin(a)*.174,.241,cos(a)*.174,.171,.229,.191,N=10)
        cyl('7F9230',0,.46,0,.068,.197,.052,rz=.296,N=8)
    if kind=='daisy':
        cyl(pine,0,.346,0,.035,.615,N=8)
        blossom(0,.624,0,.325,'FFBC0F',-.751)
        orb('AF6128',0,.695,.087,.169,.168,.095,rx=-.751)
    if kind=='blueberry':
        for i in range(5):
            a=i*tau/4
            u,v,w=(sin(a)*.187,.252,cos(a)*.187) if i<4 else (0,.451,0)
            orb(['7360D9','7686EB'][i%2],u,v,w,.165)
            orb('C6C5FF',u-.047,v+.104,w+.094,.035,N=8)
    if kind=='cabbage':
        orb('BCE95D',0,.239,0,.314,.317,.307)
        for i in range(6):
            a=i*tau/6+.964
            orb(['90D936','9AE451'][i%2],sin(a)*.233,.243,cos(a)*.233,.204,.249,.113,rx=-.265,ry=a,N=10)
    finish(kind)
# 朋友
def face(x,y,z,w,s=1,beak=False):
    for i in [-1,1]:
        orb(brown,x+w*i,y,z,.053*s,.073*s,.047*s,N=10)
        orb(milk,x+w*i-.012*s,y+.029*s,z+.038*s,.014*s,N=6)
        orb('FF9DA5',x+(w+.091*s)*i,y-.076*s,z-.039*s,.076*s,.045*s,.032*s,N=10)
    if beak:orb('FF9534',x,y-.045*s,z+.052*s,.113*s,.057*s,.105*s)
    else:
        orb(brown,x,y-.043*s,z+.049*s,.047*s,.032*s,.028*s,N=8)
        for i in [-1,1]:
            line(brown,[(x,y-.052*s,z+.056*s),(x+.031*i*s,y-.097*s,z+.056*s),(x+.058*i*s,y-.083*s,z+.048*s)],.009*s)
for kind in ['bunny','peach']:
    c=milk if kind=='bunny' else 'FFA1A7'
    orb(c,0,.413,0,.385,.398,.353,N=18)
    orb(white,0,.14,-.356,.168)
    for i in [-1,1]:
        orb(c,.202*i,.134,.177,.17,.131,.178)
        orb(c,.329*i,.426,.175,.129,.211,.13,rz=i*.29)
        orb(c,.238*i,1.442,0,.151,.413,.131,rz=-i*.203,N=16)
        orb('FFB0B2',.238*i,1.442,.091,.091,.32,.058,rz=-i*.203)
    ring(pink,0,.633,0,.361,.062)
    orb('FFBA23',0,.583,.345,.097)
    orb(c,0,.972,.077,.563,.493,.474,N=20)
    face(0,1.002,.503,.204,1.08)
    blossom(.354,1.348,.297,.172,red)
    finish(kind)
for kind in ['chick','duck']:
    c='FFDE50' if kind=='chick' else milk
    orb(c,0,.306,0,.318,.309,.329,N=14)
    for i in [-1,1]:
        orb(c,i*.295,.297,0,.09,.148,.189,rx=-.27,N=10)
        orb('FF9223',i*.126,.064,.1,.103,.063,.139,N=10)
    orb(c,0,.546,.093,.376,.322,.338,N=16)
    orb(c,.069,.872,.067,.066,.136,.061,rz=-.67)
    orb(c,-.03,.865,.067,.05,.115,.066,rz=.27)
    face(0,.57,.397,.142,.801,True)
    finish(kind)
orb(white,0,.603,-.126,.602,.513,.711)
for i in range(10):
    a=i*tau/10
    for k in range(2):
        orb(milk,.421*sin(a),.483+k*.317,.517*cos(a)-.12,.238,.238,.249,N=10)
orb('FFCC9F',0,.791,.505,.438,.411,.352,N=18)
for i in [-1,1]:
    orb(wood,i*.471,.827,.47,.2,.116,.123,rz=.33*i)
    for j in [-1,1]:cyl(dark,.287*i,.179,-.097+j*.345,.126,.354,N=10)
for i in range(5):orb(milk,.155*(i-2),1.067+cos(i-2)*.083,.578,.173,.18,.207)
face(0,.797,.82,.154,.95)
finish('sheep')
# 家具
for x in [-.613,.613]:
    for z in [-.259,.279]:
        box(wood,x,.246,z,.121,.523,.13,.032)
    box(wood,x,.738,-.279,.11,.781,.11)
for i in range(3):box('FFAF70',0,.486,(i-1)*.256,1.62,.128,.244)
for i in range(2):box('FF987F',0,.785+i*.218,-.262,1.61,.192,.136)
heart(0,.932,-.15,.159,milk)
finish('bench')
cyl(wood,0,.25,0,.396,.483,.499)
ring(honey,0,.466,0,.488,.059)
for i in range(7):
    a=i*tau/7
    garden(.321*sin(a),.538,.321*cos(a),[pink,white,red][i%3])
blossom(0,.909,0,.256,'FF546D')
finish('pot')
cyl(honey,0,.298,0,.576,.593,.357)
for j in range(4):
    a=tau*j/4
    bar(wood,(.614*sin(a),.1,.614*cos(a)),(.614*sin(a),1.63,.614*cos(a)),.055)
cyl('7C9AA1',0,.489,0,.629,.322)
ring('FFE6AC',0,.683,0,.644,.096)
for i in range(12):
    start=len(objects)
    key='awning'
    if key not in cache:
        shape(key,[(-.234,1.362,.873),(.234,1.362,.873),(0,1.913,0),(-.234,1.27,.873),(.234,1.27,.873),(0,1.821,0)],[(0,1,2),(5,4,3),(3,4,1,0),(4,5,2,1),(5,3,0,2)])
    place(cache[key],pink if i%2==0 else milk,0,0,0)
    orb(pink if i%2==0 else milk,0,1.302,.861,.247,.17,.087)
    rotate(start,i*tau/12)
orb(butter,0,1.882,0,.222)
finish('well')
cyl('6B7B78',0,1,0,.07,1.95,.068)
cyl('6B7B78',0,.199,0,.225,.358,.129)
cyl('6B7B78',0,1.718,0,.254,.158)
orb('FFEFA3',0,2.018,0,.314,.381,.314)
cyl(rose,0,2.406,0,.435,.415,.102)
orb(butter,0,2.676,0,.083)
finish('lamp')
for i in [-1,1]:
    box(wood,.869*i,.906,0,.136,1.845,.151)
    box(honey,.867*i,1.791,0,.237,.129,.214)
    for j in range(5):orb(green,.884*i,j*.31+.219,0,.193,.248,.263)
line(wood,[(.85*cos(i*pi/12),1.72+.85*sin(i*pi/12),0) for i in range(13)],.077)
for i in range(13):
    a=i*pi/12
    orb(pick([green,leaf]),.85*cos(a),1.72+.85*sin(a),0,.23,.22,.226)
    blossom(.85*cos(a),1.72+.85*sin(a),.19,.189,[red,milk,pink][i%3])
for i in [-1,1]:
    for j in range(4):blossom(.884*i,j*.35+.354,.21,.135,[red,milk,pink][j%3])
finish('arch')
# 信箱
cyl(wood,0,.547,0,.103,1.09)
box('EF5461',0,1.22,0,.721,.565,.78,.139)
cyl('EF5461',0,1.447,0,.365,.782,rx=pi/2)
box('FFC390',0,1.22,.392,.59,.432,.061,.03)
cyl('FFC390',0,1.422,.391,.295,.067,rx=pi/2)
box(dark,0,1.49,.422,.426,.074,.055,.027)
heart(0,1.233,.435,.136,red)
box(wood,.373,1.577,0,.054,.702,.075)
box(butter,.374,1.852,.102,.075,.206,.304)
finish('mail')
for source in ['farmer.py','destinations.py']:
    exec(compile((root/'art'/source).read_text(),source,'exec'),globals())
# 为浏览器输出紧凑三角网格，按顶点烘焙柔和的环境遮蔽
def export():
    stream=bytearray()
    manifest={}
    for name,ob in assets.items():
        m=ob.data
        m.calc_loop_triangles()
        V=np.array([flip2(v.co) for v in m.vertices],np.float32)
        N=np.array([flip2(v.normal) for v in m.vertices],np.float32)
        indices=np.empty(len(m.loop_triangles)*3,np.int32)
        m.loop_triangles.foreach_get('vertices',indices)
        ids=np.empty(len(m.loop_triangles),np.int32)
        m.loop_triangles.foreach_get('material_index',ids)
        pal=np.array([[int(c.name[i:i+2],16) for i in (1,3,5)] for c in m.materials],np.uint8)
        col=np.zeros((len(V),4),np.uint8)
        col[indices,:3]=np.repeat(pal[ids],3,axis=0)
        col[:,3]=255
        if name not in ('grass','soil','flower0','flower1','flower2','flower3'):
            bvh=BVHTree.FromPolygons(V.tolist(),indices.reshape((-1,3)).tolist(),all_triangles=True)
            dist=.52 if name in ['cottage','mill','apple','cherry','lime','arch'] else .21
            for i in range(len(V)):
                n=Vector(N[i]); v=Vector(V[i])+n*.009
                right=n.orthogonal().normalized()
                up=n.cross(right)
                occlusion=0
                for j in range(12):
                    a=j*2.4; b=sqrt((j+.5)/12)
                    d=n*b+sqrt(1-b*b)*(right*cos(a)+up*sin(a))
                    hit=bvh.ray_cast(v,d,dist)[3]
                    if hit!=None:occlusion+=1-hit/dist
                col[i,3]=int(255*(1-.62*(occlusion/12)))
        manifest[name]=[len(stream),len(V),len(indices)]
        stream.extend(np.round(V*4096).astype('<i2').tobytes())
        stream.extend(np.round(N*127).astype('i1').tobytes())
        stream.extend(col.tobytes())
        if len(stream)%2:stream.append(0)
        stream.extend(indices.astype('<u2').tobytes())
    (root/'assets'/'toys.bin').write_bytes(stream)
    (root/'assets'/'toys.json').write_text(json.dumps(manifest))
def flip2(v):return (v.x,v.z,-v.y)
if 'scene-only' not in sys.argv:export()
# 农场总装，使用链接网格，保留各独立对象
def arrange():
    variant=next((v for v in ('beach','snow') if v in sys.argv),'')
    base=variant+'-' if variant else ''
    fname={'':'莓莓小农场','beach':'椰椰海湾','snow':'雪糖小镇'}[variant]+'.blend'
    items=json.loads((root/'art'/(base+'layout.json')).read_text())
    hero=None
    library.hide_render=True
    library.hide_viewport=True
    areas={}
    for key,x,y,z,angle,s,group in items:
        if group not in areas:
            areas[group]=bpy.data.collections.new(group)
            scene.collection.children.link(areas[group])
        ob=assets[key].copy()
        ob.asset_clear()
        ob.location=flip(x,y,z);ob.rotation_euler.z=angle;ob.scale=(s,s,s)
        areas[group].objects.link(ob)
        if key.startswith('farmer'):
            if hero is None:
                hero=bpy.data.objects.new('玩家 • 莓莓',None)
                areas[group].objects.link(hero)
                hero.location=ob.location;hero.rotation_euler.z=angle;hero.scale=(s,s,s)
            ob.parent=hero;ob.location=(0,0,0);ob.rotation_euler.z=0;ob.scale=(1,1,1)
        if variant and key=='cottage':
            for slot in ob.material_slots:
                if slot.material.name[1:] in ['FF6072','FA5165','F84560','FF6976','FF7783']:
                    slot.link='OBJECT'
                    slot.material=mat('38C9A4' if variant=='beach' else '8D87EB')
    land=bpy.data.collections.new('小溪和田园')
    scene.collection.children.link(land)
    dat=json.loads((root/'art'/(base+'land.json')).read_text())
    for key,verts,faces,c in dat:
        mesh=bpy.data.meshes.new(key)
        mesh.from_pydata([flip(*v) for v in verts],[],faces)
        mesh.materials.append(mat(c)); mesh.update()
        land.objects.link(bpy.data.objects.new(key,mesh))
    bpy.ops.object.camera_add(location=(6,-25,20))
    cam=scene.camera=bpy.context.object
    cam.rotation_euler=(Vector((0,0,1.025))-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.type='ORTHO';cam.data.ortho_scale=24.6
    bpy.ops.object.light_add(type='SUN',location=(-6,-4,9))
    sun=bpy.context.object
    sun.data.energy=2.38; sun.data.angle=.23
    sun.rotation_euler=(-sun.location).to_track_quat('-Z','Y').to_euler()
    scene.world=bpy.data.worlds.new("薄荷晴天")
    scene.world.color=(.8,.87,.96)
    if scene.world.node_tree:
        bg=scene.world.node_tree.nodes.get("Background")
        if bg:
            bg.inputs[0].default_value=(.8,.87,.96,1)
            bg.inputs[1].default_value=.92
    scene.render.engine='CYCLES'
    scene.cycles.samples=18
    scene.view_settings.view_transform='Standard'
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.region_3d.view_perspective='CAMERA'
            area.spaces.active.overlay.show_overlays=False
            area.spaces.active.shading.color_type='MATERIAL'
            area.spaces.active.shading.show_cavity=True
            area.spaces.active.shading.cavity_type='BOTH'
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(root/'art'/fname),compress=True)
if (root/'art'/'layout.json').exists():arrange()
