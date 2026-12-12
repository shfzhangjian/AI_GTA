"""Production tools for Silicon Tycoon. Rebuild with Blender 5:
blender --background --factory-startup --python model/tools.py
Each asset sits on an ESD base 5.8 x 3.8. Z up in Blender, Y up on export.
"""
import bpy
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
def finish(name):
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
    assert max(max(xx),-min(xx))<=2.902 and max(max(yy),-min(yy))<=1.902 and min(zz)>=-.0001
    bpy.ops.export_scene.gltf(filepath=str(ROOT/'public/models'/('st-'+name+'.glb')),export_format='GLB',use_selection=True,export_yup=True,export_vertex_color='ACTIVE',export_texcoords=False,export_cameras=False,export_lights=False)
    index=len(bpy.data.collections)-1
    for obj in lot.objects:
        obj.location.x=7*((index%4)-1.5)
        obj.location.y=3 if index<4 else -3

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
def outline(x,y,w,d,r,n=2):
    return [(x+sx*(w/2-r)+r*cos(a*pi*.5+i*pi/(2*n)),y+sy*(d/2-r)+r*sin(a*pi*.5+i*pi/(2*n))) for a,(sx,sy) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))) for i in range(n+1)]
def solid(pts,z1,z2,c,m='Enamel',bottom=True):
    lo=[(x,y,z1) for x,y in pts];hi=[(x,y,z2) for x,y in pts]
    face(hi,c,m)
    if bottom:face(lo[::-1],c,m)
    for i in range(len(pts)):
        face([lo[i-1],lo[i],hi[i],hi[i-1]],c,m)
def slab(x,y,z,w,d,h,r,c,m='Enamel',n=2):
    solid(outline(x,y,w,d,r,n),z,z+h,c,m)
def circle(x,y,r,n=20):
    return [(x+r*cos(i*tau/n),y+r*sin(i*tau/n)) for i in range(n)]
def disk(x,y,z,r,h,c,n=20,m='Enamel'):
    solid(circle(x,y,r,n),z,z+h,c,m)
def loop(x,y,z,rin,rout,h,c,n=24,m='Enamel'):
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
yellow='ffc236'; hot='ff5c35'; teal='10d1e9'; cobalt='176da7'; green='4ff4a0'
def machine(title,accent=teal):
    begin(title)
    slab(0,0,0,5.65,3.65,.084,.205,'17283c',n=1)
    slab(0,0,.084,5.765,3.765,.041,.227,accent,n=1)
    slab(0,0,.125,5.8,3.8,.115,.248,'38526a',n=1)
    for s in (-1,1):
        for i in (-1,1):
            box(s*2.59,i*1.483,.244,.034,.325,.008,steel)
            box(s*2.394,i*1.628,.244,.406,.035,.008,steel)
            disk(s*2.697,i*1.69,.24,.054,.018,navy,8)
            box(s*2.697,i*1.69,.263,.065,.018,.012,concrete,rot=.52)
        box(2.901,s*1.05,.174,.002,.619,.042,teal)
    for j in range(6):
        box(-1.82+j*.157,-1.633,.247,.082,.223,.014,accent,rot=-.52)
    for j in range(3):box(1.174+j*.228,-1.633,.248,.154,.083,.016,[steel,white,teal][j])
    box(-.08,-1.633,.246,1.48,.031,.012,steel)
def tube(pts,r,c,n=8):
    for a,b in zip(pts,pts[1:]):
        bar(a,b,r,c,n)
def valve(x,y,z,r):
    bar((x,y+.065,z),(x,y-.042,z),r,navy,12)
    bar((x,y-.045,z),(x,y-.069,z),r*.726,white,12)
    box(x,y-.072,z,.032,.011,r*.9,hot,rot=(0,.509,0))
def signal(x,y,z):
    disk(x,y,z,.073,.231,slate,8)
    for i,c in enumerate([hot,orange,green]):
        disk(x,y,z+.23+i*.099,.089,.098,c,10)
    disk(x,y,z+.522,.091,.043,black,10)
def console(x,y,z,w=1.09,mode='run'):
    h=w*.702
    box(x,y,z,w,.131,h,navy)
    box(x,y+.069,z,w*.838,.019,h*.757,slate)
    for j in range(3):
        box(x,y+.082,z+h*(.125+j*.065),w*.494,.013,h*.03,black)
    box(x,y-.071,z,w*.89,.026,h*.838,'092139','Glass')
    box(x,y-.092,z+h*.302,w*.817,.009,h*.076,teal)
    for i in range(4):
        box(x+.243*w,y-.092,z+h*(.102-i*.122),w*[.223,.283,.152,.242][i],.011,h*.054,[mint,steel,steel,green][i])
    if mode=='run':
        for j,k in enumerate([.23,.30,.13,.186,.43,.31,.39]):
            box(x+(-.372+j*.059)*w,y-.091,z+h*(-.31+k*.5),w*.036,.01,h*k,teal if j!=4 else honey)
    elif mode=='map':
        for i in range(-2,3):
            for j in range(-2,3):
                if i*i+j*j<=6:
                    box(x+(-.188+.074*i)*w,y-.091,z+(-.049+.074*j)*w,.065*w,.012,.065*w,orange if (i+3*j)%5==1 else cyan)
    else:
        for i in range(3):
            box(x-.19*w,y-.093,z+(.087-.109*i)*w,w*.394,.013,w*.078,[cyan,honey,green][i])
    box(x,y-.16,z-h*.60,w*.91,.334,.062,steel)
    box(x-.066,y-.185,z-h*.525,w*.601,.169,.022,navy)
    disk(x+w*.336,y-.196,z-h*.56,.058,.049,hot,8)
def base(x,y,w,d,z,n=3,c=teal):
    slab(x,y,.24,w-.054,d-.052,.121,.104,black,n=1)
    slab(x,y,.36,w,d,z-.459,.089,pearl,n=1)
    box(x,y-d*.5-.003,z-.224,w-.19,.024,.085,c)
    slab(x,y,z-.105,w+.043,d+.043,.106,.123,slate,n=1)
    slab(x,y,z+.001,w-.056,d-.054,.034,.091,concrete,n=1)
    box(x+w*.5+.004,y,z-.224,.022,d-.18,.086,c)
    for j in range(n):
        u=x+(w-.16)*((j+.5)/n-.5)
        box(u,y-d*.5-.017,(z+.127)*.5,(w-.16)/n-.037,.034,z-.667,white)
        box(u+.229*(w-.16)/n,y-d*.5-.049,z-.392,.151,.05,.038,navy)
    for i in range(3):
        box(x+w*.5+.001,y,.504+i*.102,.013,d*.536,.049,slate)
def tower(x,y,w,d,z,c=teal,has_signal=True):
    base(x,y,w,d,z,1,c)
    for i in range(5):
        box(x,y-d*.5-.036,.552+i*.098,w*.60,.032,.062,slate)
    for i in range(3):
        box(x+w*(i-1)*.188,y-d*.5-.047,1.101,.084,.062,.075,[teal,honey,green][i])
    box(x+w*.5+.003,y,z*.59,.015,d*.72,z*.407,white)
    for j in range(4):
        box(x+w*.5+.025,y,z*.647+j*.098,.041,d*.515,.042,navy)
    if has_signal:signal(x+w*.229,y+.182,z+.034)
    box(x,y+d*.5+.008,z*.59,w*.712,.023,z*.517,white)
    for i in range(4):
        box(x,y+d*.5+.038,z*.601+i*.101,w*.541,.028,.043,slate)
def wafer(x,y,z,r,grid=False):
    disk(x,y,z,r,.034,'304472',32,'Glass')
    palette=['4dc9ff','2db4d1','56ded1','83f196','ffe592','ed99a5','b68aff','7664ec','4959ce','544aaa','995fea','fd95c5','f2cd80','78e6b2','52eccf','419be8']
    for i in range(32):
        a=i*tau/32;b=(i+1)*tau/32
        face([(x,y,z+.035),(x+r*cos(a),y+r*sin(a),z+.035),(x+r*cos(b),y+r*sin(b),z+.035)],['3c6ba6',palette[(i//2)%16],palette[((i+1)//2)%16]],'Glass')
    for j in range(-4,5):
        w=.016 if grid else .009
        p=j*r*.206
        q=2*sqrt(r*r-p*p)*.984
        box(x+p,y,z+.038,w,q,.005,navy if grid else lilac)
        box(x,y+p,z+.041,q,w,.005,navy if grid else lilac)
def roller(a,b,r,c,detail=True):
    bar(a,b,r,c,20)
    if detail:
        a,b=Vector(a),Vector(b)
        unit=(b-a).normalized()
        for end,v in [(a,-unit),(b,unit)]:
            bar(end,end+v*.034,r*1.058,steel,16)
            bar(end+v*.034,end+v*.071,r*.65,black,16)
            bar(end+v*.071,end+v*.091,r*.328,cyan,12)
def cone(x,y,z,r1,r2,h,c,n=20):
    p=circle(x,y,r1,n);q=circle(x,y,r2,n)
    for i in range(n):
        face([(*p[i-1],z),(*p[i],z),(*q[i],z+h),(*q[i-1],z+h)],c,'Alloy')
    face([(*v,z+h) for v in q],c,'Alloy')
def pod(x,y,z,w=.86):
    slab(x,y,z,w,.77,.127,.072,navy,n=1)
    slab(x,y,z+.127,w-.106,.68,.624,.13,'da6d1b','Glass')
    slab(x,y,z+.751,w-.092,.712,.085,.15,honey)
    box(x,y,z+.864,w*.364,.264,.059,black)
    for i in range(6):box(x,y-.349,z+.226+.085*i,w-.286,.04,.041,honey)
    for k in (-1,1):
        box(x+k*(w*.5-.04),y,z+.472,.052,.229,.27,slate)
def tray(x,y,z,nx,ny,pitch):
    box(x,y,z+.034,nx*pitch+.123,ny*pitch+.115,.068,navy)
    for i in range(nx):
        for j in range(ny):
            u=x+(i-(nx-1)*.5)*pitch;v=y+(j-(ny-1)*.5)*pitch
            box(u,v,z+.104,pitch*.86,pitch*.86,.072,'247f87')
            box(u,v,z+.158,pitch*.618,pitch*.618,.043,honey)
            box(u,v,z+.194,pitch*.435,pitch*.435,.031,'394563')
# Upstream 01. Sectioned melt chamber and pull rod.
machine('01 Crystal puller')
x,y=-.888,.045
disk(x,y,.24,1.217,.122,navy,24)
disk(x,y,.362,1.148,.629,pearl,24)
disk(x,y,.594,1.165,.112,teal,24)
disk(x,y,.991,1.234,.134,steel,24)
disk(x,y,1.125,1.137,.143,black,24)
loop(x,y,1.265,.949,1.171,.134,white,24)
disk(x,y,1.344,.941,.024,hot,24)
disk(x,y,1.369,.764,.014,orange,24)
disk(x,y,1.383,.548,.017,'fff173',24)
cone(x,y,1.395,.137,.405,.245,orange)
disk(x,y,1.64,.405,.993,'4582a9',24,'Alloy')
cone(x,y,2.633,.405,.116,.243,steel)
disk(x,y,2.876,.103,.51,slate,12)
for i in range(14):
    a=(i/14)*pi+.45;b=((i+1)/14)*pi+.45
    def q(r,t,z):return x+r*cos(t),y+r*sin(t),z
    face([q(1.163,a,1.395),q(1.163,b,1.395),q(1.163,b,3.153),q(1.163,a,3.153)],white)
    face([q(1.098,b,1.395),q(1.098,a,1.395),q(1.098,a,3.153),q(1.098,b,3.153)],navy)
    for t in [1.519,1.752,1.985]:
        face([q(1.085,b,t),q(1.085,a,t),q(1.085,a,t+.085),q(1.085,b,t+.085)],orange)
    face([q(1.172,a,2.616),q(1.172,b,2.616),q(1.172,b,2.707),q(1.172,a,2.707)],teal)
for a in (.45,pi+.45):
    u,v=x+1.127*cos(a),y+1.127*sin(a)
    disk(u,v,1.35,.114,1.807,concrete,12)
    disk(u,v,1.47,.124,.176,orange,12)
    disk(u,v,2.835,.124,.176,orange,12)
disk(x,y,3.1,1.199,.13,slate,24)
disk(x,y,3.23,1.167,.221,white,24)
disk(x,y,3.451,1.182,.064,cyan,24)
cone(x,y,3.515,1.125,.595,.391,concrete,24)
disk(x,y,3.906,.482,.319,white,20)
disk(x,y,4.224,.538,.123,slate)
disk(x,y,4.347,.314,.318,steel,16)
disk(x,y,4.665,.351,.096,teal,16)
for xx in (-2.301,.525):
    disk(xx,.198,.24,.192,.411,slate,12)
    disk(xx,.198,.651,.097,3.36,steel,12)
    disk(xx,.198,3.71,.134,.331,pearl,12)
    bar((xx,.198,3.749),(x,.198,3.749),.081,steel)
for i in range(2):
    u=1.32+i*.75
    disk(u,.681,.24,.383,.091,navy,12)
    disk(u,.681,.331,.342,2.226,concrete,16)
    disk(u,.681,1.594,.349,.174,cyan if i else cobalt,16)
    cone(u,.681,2.557,.342,.197,.149,steel,16)
    disk(u,.681,2.706,.148,.207,navy,10)
    tube([(u,.681,2.831),(u,.688,3.03+i*.314),(u-.229,.689,3.263+i*.314),(-.286,.689,3.263+i*.314)],.079,pearl if i else cyan)
base(1.578,-.587,1.498,1.184,1.136,2)
box(1.578,-.561,1.659,.177,.18,1.137,slate)
console(1.578,-.69,1.997,1.382)
for i in range(2):valve(1.303+.496*i,-1.259,.719,.142)
finish('pull')

# Upstream 02. Ingot on a wire-saw feed and a rack of thin slices.
machine('02 Multi-wire saw')
base(-.372,.017,4.126,2.748,1.12,4)
for i in (-1,1):
    x=-.488+i*1.39
    slab(x,.503,1.155,.639,1.629,1.275,.116,white)
    slab(x,.503,2.43,.653,1.651,.141,.113,teal)
    slab(x,.503,2.571,.617,1.547,.251,.102,concrete)
    roller((x,-.337,1.992),(x,-.706,1.992),.311,orange)
    box(x,1.061,2.995,.292,.298,.491,slate)
box(-.489,1.064,3.263,3.44,.555,.257,white)
box(-.489,.768,3.249,3.032,.035,.088,cyan)
for i in (-1,1):
    box(-.489+.86*i,.754,2.757,.149,.523,.823,steel)
roller((-1.66,.194,1.921),(.663,.194,1.921),.51,'4787a9',False)
for i in range(12):
    x=-1.375+i*.173
    bar((x,.194,1.921),(x+.039,.194,1.921),.523,lilac if i%3==0 else concrete,20)
    bar((x,-.641,2.292),(x,1.079,2.292),.012,honey,5)
for z in (2.301,1.702):bar((-1.912,-.652,z),(.927,-.652,z),.018,orange,6)
box(-.317,-.861,1.325,1.657,.602,.24,navy)
for i in range(9):
    x=-.945+i*.148
    bar((x,-.833,1.604),(x+.056,-.833,1.604),.413,[teal,lilac,'5984da'][i%3],20)
box(-.324,-1.276,1.446,1.621,.137,.261,pearl)
tower(2.054,.46,1.037,1.574,2.435)
console(2.014,-.469,1.94,.974)
pod(2.026,-1.001,.24)
finish('slice')

# Upstream 03. Twin rotating baths and articulated polishing head.
machine('03 Polish and rinse')
base(-.485,-.091,4.062,2.672,1.003,3)
for i in (-1,1):
    x=-.485+.971*i;y=-.281
    disk(x,y,1.039,.915,.202,slate,24)
    loop(x,y,1.241,.799,.927,.163,white,24)
    loop(x,y,1.404,.762,.938,.095,teal,24)
    disk(x,y,1.242,.797,.168,'12bced',24,'Glass')
    wafer(x,y,1.427,.672)
    disk(x,.929,1.036,.224,.316,navy,12)
    disk(x,.929,1.35,.156,.896,steel,12)
    if i==-1:
        slab(x,.381,2.181,.625,1.741,.302,.171,white)
        slab(x,.381,2.483,.651,1.714,.066,.161,cyan)
        slab(x,.381,2.549,.523,1.601,.138,.173,pearl)
        disk(x,-.281,1.849,.272,.365,slate,14)
        disk(x,-.281,1.768,.54,.141,white)
        disk(x,-.281,1.692,.526,.076,honey)
    else:
        for j in (-1,1):
            tube([(x,.929,2.205),(x+j*.305,.934,2.475),(x+j*.365,.179,2.475),(x+j*.365,-.164,2.14)],.067,cyan if j==1 else concrete)
            disk(x+j*.365,-.164,1.968,.094,.193,navy,10)
            cone(x+j*.365,-.164,1.51,.157,.043,.458,'79f6ff',10)
tower(2.046,.143,.982,2.147,2.775)
console(2.04,-1.067,2.036,1.143,'status')
finish('polish')

# Upstream 04. Wafer scanner with objective lenses and defect map.
machine('04 Optical metrology')
base(.068,.014,4.908,2.77,1.039,4)
slab(-.941,1.064,1.074,.823,.839,2.214,.11,white)
box(-.941,.61,2.192,.535,.093,1.655,slate)
slab(-.94,.402,3.109,1.17,1.897,.419,.199,pearl)
slab(-.94,.402,3.516,1.174,1.897,.093,.201,teal)
slab(-.94,.402,3.609,1.085,1.826,.165,.197,white)
for k in (-1,1):
    bar((-.941+k*.205,.017,3.747),(-.941+k*.314,-.278,4.159),.148,steel,12)
    bar((-.941+k*.314,-.278,4.159),(-.941+k*.349,-.372,4.286),.176,navy,12)
disk(-.943,-.253,2.831,.395,.295,slate)
disk(-.943,-.253,2.739,.521,.121,navy)
disk(-.943,-.253,2.682,.468,.064,lilac)
for i in range(3):
    a=tau*i/3-.927
    u,v=cos(a)*.294-.943,sin(a)*.294-.253
    disk(u,v,2.363,.141,.332,concrete,12)
    disk(u,v,2.246,.119,.147,black,12)
    disk(u,v,2.227,.095,.032,mint,12)
disk(-.846,-.304,1.077,1.171,.106,slate,32)
disk(-.846,-.304,1.183,1.104,.131,navy,32)
wafer(-.846,-.304,1.316,.993,True)
box(1.509,.379,1.987,.171,.234,1.904,steel)
console(1.442,.186,2.537,1.718,'map')
for i in range(2):pod(.987+i*.978,-.823,1.074,.827)
signal(2.236,1.094,1.076)
finish('inspect')
# Backend 01. Dicing spindle above indexed wafer chuck.
machine('05 Dicing saw')
base(-.518,.016,3.937,2.722,1.115,3)
x=-.587
slab(x,.969,1.149,3.347,.621,1.774,.143,white)
slab(x,.969,2.923,3.394,.664,.123,.154,teal)
slab(x,.969,3.046,3.342,.594,.223,.129,pearl)
for z in (1.884,2.699):
    bar((-2.153,.448,z),(.994,.448,z),.082,slate,12)
    for u in (-2.118,.913):
        box(u,.561,z,.189,.439,.372,steel)
box(x,.541,2.35,1.127,.564,1.568,concrete)
disk(x,-.339,1.149,1.117,.099,slate,28)
loop(x,-.339,1.248,.955,1.096,.068,white,28)
wafer(x,-.339,1.26,.963,True)
roller((x,.57,2.252),(x,-.426,2.252),.48,'455f7a',False)
bar((x,-.352,2.252),(x,-.417,2.252),.954,steel,32)
bar((x,-.417,2.252),(x,-.455,2.252),.91,white,32)
bar((x,-.455,2.252),(x,-.525,2.252),.433,navy,24)
bar((x,-.525,2.252),(x,-.583,2.252),.307,steel,20)
bar((x,-.583,2.252),(x,-.612,2.252),.149,cyan,12)
for j in range(12):
    a=tau*j/12
    u=x+.734*cos(a);v=2.252+.734*sin(a)
    bar((u,-.454,v),(u,-.463,v),.066,slate,8)
for i in range(18):
    a=i*pi/18;b=(i+1)*pi/18
    def pt(t,v,r):return (x+r*cos(t),v,2.252+r*sin(t))
    face([pt(a,-.549,.773),pt(a,-.549,1.022),pt(b,-.549,1.022),pt(b,-.549,.773)],orange)
    face([pt(a,-.549,1.022),pt(a,-.132,1.022),pt(b,-.132,1.022),pt(b,-.549,1.022)],honey)
    face([pt(a,-.132,.773),pt(b,-.132,.773),pt(b,-.132,1.022),pt(a,-.132,1.022)],orange)
for k in (-1,1):
    tube([(x+k*1.354,.582,2.374),(x+k*1.326,-.418,2.36),(x+k*1.114,-.599,1.958),(x+k*.779,-.603,1.776)],.064,teal)
    bar((x+k*.779,-.603,1.776),(x+k*.622,-.603,1.696),.095,navy)
tower(2.016,.108,.988,2.305,2.649)
console(2.001,-1.186,1.999,1.094,'map')
finish('dice')

# Backend 02. Wire bonding arm and leadframe feed.
machine('06 Die and wire bonder')
base(.062,.027,4.963,2.674,1.037,4)
disk(-1.494,.064,1.071,.875,.116,navy)
wafer(-1.494,.064,1.193,.797,True)
for k in (-1,1):
    box(.285+k*.512,.006,1.215,.132,2.408,.283,slate)
    box(.285+k*.512,.006,1.377,.156,2.39,.051,white)
tray(.285,.001,1.126,2,5,.421)
for i in (-1,1):
    roller((-.21,i*1.107,1.226),(.768,i*1.107,1.226),.091,concrete,False)
# articulated arm, visible pivots, and cable chain
disk(1.81,.435,1.071,.566,.199,slate,20)
disk(1.81,.435,1.27,.46,.339,orange,16)
disk(1.81,.435,1.609,.402,.11,black,16)
box(1.81,.435,1.839,.582,.451,.359,honey)
joints=[(1.81,.435,1.901),(1.384,.33,3.134),(.276,-.136,2.842)]
for a,b in zip(joints,joints[1:]):
    bar(a,b,.258,orange,8)
for i,(u,v,z) in enumerate(joints):
    r=.307 if i==1 else .276
    roller((u,v+.254,z),(u,v-.233,z),r,honey)
tube([(2.026,.465,1.719),(2.184,.401,2.283),(1.813,.409,3.149),(1.437,.318,3.56),(.573,.063,3.404),(.276,-.136,3.068)],.057,navy)
box(.276,-.136,2.518,.36,.339,.417,pearl)
disk(.276,-.136,2.075,.106,.237,slate,12)
cone(.276,-.136,1.894,.069,.148,.231,navy,12)
disk(.276,-.136,1.421,.023,.511,honey,8)
# Overhead wire reel
box(-1.62,1.006,1.824,.182,.252,1.5,steel)
roller((-1.621,1.101,2.675),(-1.621,.724,2.675),.641,honey)
bar((-1.621,.69,2.675),(-1.621,.664,2.675),.558,orange,20)
bar((-1.621,.655,2.675),(-1.621,.605,2.675),.176,navy,12)
for i in range(6):
    a=tau*i/6
    u,v=-1.621+.405*cos(a),2.675+.405*sin(a)
    bar((u,.659,v),(u,.647,v),.092,honey,10)
tube([(-1.515,.656,3.254),(-.872,.248,3.563),(-.296,-.024,3.434),(.178,-.139,2.931)],.021,honey,6)
box(1.925,-.786,1.471,.17,.13,.829,slate)
console(1.925,-.847,1.859,1.056)
finish('bond')

# Backend 03. Four-column encapsulation press, resin dosing tower and mold.
machine('07 Molding press')
base(-.586,.017,3.743,2.767,1.109,3)
x=-.606
for i in (-1,1):
    for j in (-1,1):
        u,v=x+1.357*i,.904*j
        disk(u,v,1.144,.177,.219,navy,12)
        disk(u,v,1.363,.119,1.748,concrete,12)
        disk(u,v,3.105,.164,.168,slate,12)
        disk(u,v,3.399,.156,.121,steel,8)
slab(x,0,1.144,2.466,1.96,.174,.143,slate,n=1)
slab(x,0,1.318,2.103,1.678,.149,.093,black,n=1)
tray(x,0,1.467,4,3,.467)
slab(x,0,2.284,2.133,1.679,.197,.093,navy,n=1)
slab(x,0,2.481,3.12,2.169,.246,.128,yellow,n=1)
for i in range(12):
    box(x-1.294+i*.235,-1.091,2.602,.127,.016,.23,black,rot=(0,-.509,0))
for i in (-1,1):
    disk(x+.596*i,0,2.727,.247,.406,steel,16)
    disk(x+.596*i,0,3.399,.412,.279,slate,16)
    disk(x+.596*i,0,3.678,.362,.095,white,16)
slab(x,0,3.084,3.412,2.546,.316,.165,white,n=1)
box(x,-1.283,3.231,2.85,.036,.117,teal)
for j in range(2):
    tube([(x-.596,.06+.207*j,3.672),(x-.596,.072+.205*j,3.918),(x-.372,.072+.205*j,4.104),(x+.42,.072+.205*j,4.104),(x+.596,.072+.205*j,3.918),(x+.596,.072+.205*j,3.66)],.057,[teal,navy][j])
tower(1.973,.072,1.055,2.263,2.436,has_signal=False)
console(1.967,-1.177,1.832,1.116,'status')
disk(1.973,.241,2.471,.217,.323,slate,12)
cone(1.973,.241,2.794,.203,.522,.453,concrete,16)
disk(1.973,.241,3.246,.521,.337,white,16)
disk(1.973,.241,3.583,.537,.102,cyan,16)
disk(1.973,.241,3.685,.264,.115,steel,12)
bar((.94,.28,2.167),(1.799,.28,2.167),.136,slate,12)
finish('mold')

# Backend 04. Automated final tester with probe bank, meters and output trays.
machine('08 Test handler')
base(-.85,.075,3.218,2.675,1.065,3)
tray(-1.116,-.20,1.099,5,4,.489)
for i in range(2):
    u=-2.227+i*2.607
    box(u,.835,2.104,.271,.504,2.023,steel)
    box(u,.573,2.252,.142,.099,1.588,navy)
    disk(u*.447-.441,.596,2.923,.119,.202,steel,10)
slab(-.895,.815,3.063,3.209,.881,.329,.11,white)
box(-.895,.367,3.232,2.939,.044,.145,cyan)
x=-.847
slab(x,.101,2.416,1.991,1.752,.525,.129,pearl)
slab(x,.101,2.307,2.032,1.797,.121,.125,teal)
slab(x,.101,2.152,1.752,1.491,.156,.099,navy)
for i in range(4):
    for j in range(3):
        u=x+(i-1.5)*.39;v=.101+(j-1)*.411
        box(u,v,2.031,.249,.247,.242,steel)
        disk(u,v,1.676,.068,.256,honey,8)
for k in range(5):
    y=-.161+.15*k
    tube([(-.578,y,2.94),(-.465,y,3.31),(-.073,y,3.718),(.699,y,3.718),(1.064,y,3.405),(1.238,y,3.19)],.057,[cyan,slate,hot,honey,cyan][k])
for j in range(4):
    box(x-.565+j*.316,-.789,2.639,.19,.05,.101,[green,cyan,green,honey][j])
tower(1.729,.274,1.627,2.143,3.635)
console(1.739,-.916,2.916,1.366,'map')
console(1.739,-.916,1.758,1.362,'status')
for i in range(2):
    tray(1.729,-1.191,.243+i*.207,4,2,.329)
finish('test')

for ar in bpy.context.screen.areas:
    if ar.type=='VIEW_3D':
        ar.spaces.active.shading.type='SOLID'
        ar.spaces.active.shading.color_type='VERTEX'
        ar.spaces.active.shading.show_cavity=True
        reg=ar.spaces.active.region_3d
        reg.view_location=(0,0,1.78)
        reg.view_distance=27
        reg.view_perspective='ORTHO'
        reg.view_rotation=Vector((-.18,.89,-.74)).to_track_quat('-Z','Y')
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'model/tools.blend'),compress=True)
