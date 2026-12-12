"""Design and logistics equipment for Silicon Tycoon. Rebuild with Blender 5:
blender --background --factory-startup --python model/support.py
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
def tray(x,y,z,nx,ny,pitch):
    box(x,y,z+.034,nx*pitch+.123,ny*pitch+.115,.068,navy)
    for i in range(nx):
        for j in range(ny):
            u=x+(i-(nx-1)*.5)*pitch;v=y+(j-(ny-1)*.5)*pitch
            box(u,v,z+.104,pitch*.86,pitch*.86,.072,'247f87')
            box(u,v,z+.158,pitch*.618,pitch*.618,.043,honey)
            box(u,v,z+.194,pitch*.435,pitch*.435,.031,'394563')
def station(x,y,w,d,z):
    for i in (-1,1):
        slab(x+i*(w/2-.407),y,.24,.756,d-.216,z-.411,.102,white)
        slab(x+i*(w/2-.407),y,.24,.791,d-.173,.091,.107,navy)
        for j in range(3):
            box(x+i*(w/2-.407),y-d*.5+.108,.488+j*.236,.637,.028,.211,concrete)
            box(x+i*(w/2-.407),y-d*.5+.072,.513+j*.236,.198,.064,.045,slate)
    slab(x,y,z-.178,w,d,.114,.141,slate)
    slab(x,y,z-.064,w+.038,d+.038,.063,.147,teal)
    slab(x,y,z,w+.019,d+.019,.094,.14,pearl)
def monitor(x,y,z,w,h,mode):
    box(x,y,z,w,.154,h,'182e47')
    box(x,y+.079,z,w*.821,.077,h*.714,steel)
    for i in range(4):box(x,y+.121,z+h*(.115+i*.066),w*.542,.019,.051,slate)
    box(x,y-.084,z,w-.137,.037,h-.128,'092033','Glass')
    box(x,y-.107,z+h*.389,w-.224,.017,.066,cyan)
    def render(a,b,r,t,c,layer=0):
        box(x+a*w,y-.12-layer*.012,z+b*h,r*w,.019,t*h,c)
    if mode=='plan':
        render(0,0,.634,.026,white)
        render(0,0,.016,.327,white)
        for i in (-1,1):
            render(i*.314,0,.014,.397,white)
            for j in (-1,1):
                render(i*.314,j*.198,.179,.217,[cyan,honey][(j+1)//2],1)
                render(i*.314,j*.198,.126,.159,navy,2)
                render(i*.314,j*.198,.092,.073,[green,orange][(j+1)//2],3)
        render(0,0,.233,.399,cyan,1)
        render(0,0,.198,.327,'2562a2',2)
        for i in (-1,1):
            for j in (-1,1):render(i*.044,j*.073,.061,.103,mint,3)
            for j in range(-2,3):
                render(.134*i,.07*j,.026,.029,cyan,2)
                render(.039*j,.231*i,.019,.046,cyan,2)
    elif mode=='logic':
        for i in range(7):
            d=.247+.07*(i%4);a=-.403+.049*(i%3)
            render(a+d*.5,.262-i*.088,d,.033,[cyan,white,lilac][i%3])
            render(a+d+.084,.262-i*.088,.127,.033,[orange,teal][i%2])
        for j in range(6):render(.351,.261-.099*j,.086,.041,steel)
    elif mode=='trace':
        for i in range(4):
            color=[teal,green,honey,lilac][i]
            for j in range(8):
                render((j-3.5)*.099,.226-.17*i+.043*((j+i)%2),.102,.018,color)
                if j<7:render((j-3)*.099,.248-.17*i,.012,.065,color)
    else:
        render(-.094,-.029,.62,.68,'2369b4')
        for i in range(4):
            for j in range(3):
                render(-.318+i*.147,-.241+.22*j,.127,.186,[teal,lilac,green,orange][(i+3*j)%4],1)
                for k in (-1,1):render(-.318+i*.147+.027*k,-.241+.22*j,.038,.123,'31578b',2)
        for i in range(8):
            render(.307,.268-i*.09,.117,.052,[green,honey,lilac][i%3])
def keyboard(x,y,z):
    slab(x,y,z,1.233,.478,.051,.044,navy,n=1)
    for i in range(4):
        for j in range(10):
            box(x+(j-4.5)*.116,y+(i-1.5)*.101,z+.063,.096,.083,.027,cyan if j==9 else concrete)
    slab(x+.871,y,z,.241,.346,.093,.102,pearl)
    box(x+.871,y+.075,z+.106,.028,.077,.031,slate)
def chair(x,y,c):
    disk(x,y,.316,.106,.535,steel,10)
    for j in range(5):
        u=x+.492*cos(j*tau/5);v=y+.492*sin(j*tau/5)
        bar((x,y,.492),(u,v,.35),.05,navy)
        disk(u,v,.24,.079,.133,black,8)
    slab(x,y,.768,1.046,.862,.144,.142,navy)
    slab(x,y,.912,1.011,.844,.169,.141,c)
    for i in (-1,1):
        box(x+.516*i,y,1.08,.067,.096,.498,slate)
        slab(x+.516*i,y,1.297,.119,.523,.087,.043,navy)
    slab(x,y-.396,1.017,.962,.211,.823,.097,c)
    slab(x,y-.472,1.071,.843,.113,.69,.051,navy)
    box(x,y-.534,1.363,.119,.055,.693,concrete)
    slab(x,y-.434,1.756,.667,.293,.197,.089,c)
def computer(x,y,z):
    slab(x,y,z,.691,1.042,1.157,.093,white)
    box(x,y-.52,z+.605,.522,.027,.927,navy)
    box(x-.185,y-.548,z+.565,.057,.028,.751,cyan)
    for i in range(5):box(x+.057,y-.552,z+.27+i*.113,.311,.037,.042,slate)
    valve(x+.056,y-.589,z+.932,.086)
    for j in range(5):box(x+.344,y,z+.371+.099*j,.031,.595,.045,slate)

# Architecture workstation and projected system block diagram.
machine('01 Architecture simulation')
station(0,.468,4.882,1.984,1.185)
box(-.32,1.086,1.813,.361,.334,1.054,slate)
slab(-.32,1.086,1.279,1.547,.608,.09,.087,steel)
monitor(-.317,1.066,2.711,3.785,2.135,'plan')
keyboard(-.462,-.051,1.279)
computer(1.957,.471,1.279)
chair(-.697,-.977,cobalt)
box(-1.736,.081,1.336,.686,.72,.091,white)
for j in range(4):box(-1.736,-.124+j*.116,1.388,.492,.035,.014,steel)
disk(.963,.083,1.279,.153,.307,orange,14)
disk(.963,.083,1.586,.126,.008,'59472b',14)
finish('arch')

# Logical design desk, digital timing display and logic analyzer.
machine('02 Logic design')
station(0,.499,5.135,1.997,1.137)
for x,mode in [(-1.229,'logic'),(1.229,'trace')]:
    box(x,.986,1.603,.264,.198,.754,slate)
    slab(x,.955,1.231,1.066,.519,.088,.086,steel)
    monitor(x,.934,2.37,2.369,1.601,mode)
keyboard(.265,-.056,1.231)
chair(.68,-1.013,'0c91a9')
slab(-1.589,.038,1.231,1.406,.942,.731,.089,pearl)
box(-1.595,-.442,1.624,1.303,.043,.558,navy)
box(-1.821,-.474,1.632,.711,.019,.422,'13698c')
for i in range(9):
    box(-2.12+.076*i,-.491,1.63+.108*sin(i*1.194),.086,.023,.048,mint)
for i in (-1,1):valve(-1.175,-.488,1.635+.121*i,.096)
for i in range(4):
    tube([(-2.193+.148*i,.421,1.886),(-2.213+.148*i,.454,2.092),(-2.441+.148*i,.217,2.187),(-2.431+.148*i,.154,1.881)],.028,[orange,cyan,honey,slate][i])
tray(1.898,-.056,1.231,3,2,.305)
finish('rtl')

# Verification compute cluster.
machine('03 Verification servers')
for i in range(3):
    x=-1.802+1.357*i; y=.281; h=3.417-.189*i
    slab(x,y,.24,1.306,1.87,h,.097,steel,n=1)
    slab(x,y,.318,1.242,1.945,h-.183,.081,navy,n=1)
    slab(x,y,h+.24,1.336,1.921,.094,.111,white,n=1)
    box(x,y-.983,h+.051,1.031,.039,.11,teal)
    for j in range(9):
        z=.564+j*(h-.785)/8
        box(x,y-1.021,z,1.096,.086,.232,slate)
        box(x-.125,y-1.073,z,.612,.034,.133,black)
        for k in range(4):
            box(x-.341+k*.144,y-1.094,z,.081,.022,.069,steel)
        box(x+.36,y-1.081,z,.137,.029,.085,[green,honey,cyan][(i+2*j)%3])
    for k in (-1,1):
        disk(x,y+k*.443,h+.334,.351,.054,slate,16)
        disk(x,y+k*.443,h+.389,.285,.021,black,16)
        for a in range(3):box(x,y+k*.443,h+.43,.547,.056,.022,concrete,rot=a*pi/3)
tower(2.02,.17,.899,1.646,2.187)
console(2.032,-.748,1.776,1.076)
for k in range(3):
    tube([(1.059,.086+k*.302,2.465),(1.302,.089+k*.302,2.483),(1.493,.089+k*.302,1.974),(1.777,.086+k*.302,1.945)],.057,[orange,cyan,lilac][k])
finish('verify')

# Physical layout review, high-density chip map and sample wafer.
machine('04 Layout signoff')
base(-.982,.176,2.678,2.331,1.055,2)
disk(-1.018,.126,1.091,1.068,.152,navy,28)
wafer(-1.018,.126,1.244,.968,True)
box(-1.026,1.233,1.989,.317,.172,1.81,steel)
monitor(-1.012,.956,2.986,2.811,2.296,'layout')
tower(1.677,.317,1.614,2.224,2.815,has_signal=False)
console(1.677,-.921,2.053,1.539,'map')
tray(1.676,.211,2.85,3,3,.358)
signal(2.254,1.146,2.85)
finish('layout')

# Logistics. Reusable labeled cartons, transportation belts and freight units.
def carton(x,y,z,w,d,h,c):
    box(x,y,z+h*.5,w,d,h,c)
    box(x,y,z+h+.005,w*.196,d,.019,'ffdc93')
    box(x,y-d*.5-.006,z+h*.789,w*.196,.018,h*.418,'f7cd85')
    box(x+w*.5+.006,y,z+h*.611,.018,d*.553,h*.389,ivory)
    box(x-w*.259,y-d*.5-.007,z+h*.426,w*.303,.021,h*.303,white)
    for k in range(4):
        box(x+w*.5+.019,y+d*(k-1.5)*.113,z+h*.659,.011,d*(.021+.021*(k%2)),h*.222,black)
def belt(x,y,z,w,d):
    slab(x,y,z-.36,w,d,.217,.134,white)
    slab(x,y,z-.143,w-.05,d-.065,.143,.13,navy)
    for i in range(18):
        u=x+(i-8.5)*(w-.232)/18
        box(u,y,z+.016,(w-.232)/18-.032,d-.162,.03,slate)
    for i in (-1,1):
        for j in (-1,1):
            box(x+i*(w*.5-.326),y+j*(d*.5-.20),z*.5-.047,.183,.157,z-.566,concrete)
            box(x+i*(w*.5-.326),y+j*(d*.5-.20),.286,.243,.251,.092,navy)
        box(x,y+i*(d*.5-.031),z-.079,w-.213,.063,.153,orange)
    box(x,y-d*.5,z-.22,w-.333,.026,.061,teal)
def motor(x,y,z,r):
    bar((x,y+.216,z),(x,y-.248,z),r,navy,16)
    bar((x,y-.248,z),(x,y-.284,z),r*.772,concrete,12)
    bar((x,y-.284,z),(x,y-.311,z),r*.433,teal,12)
machine('05 Optical sorter')
belt(-.084,-.693,1.023,5.078,1.238)
for j in range(3):
    carton(-1.912+j*1.676,-.644,1.055,.728,.69,.49,['c48744','e4a668','c48744'][j])
for k in (-1,1):
    slab(-1.126,-.618+k*.723,1.002,.42,.191,1.06,.047,pearl)
    box(-1.126,-.619+k*.723,1.929,.441,.216,.128,teal)
slab(-1.126,-.62,2.058,.677,1.758,.349,.132,pearl)
slab(-1.126,-.62,2.407,.631,1.719,.073,.119,cyan)
box(-1.126,-.62,2.039,.244,1.25,.113,navy)
box(-1.126,-.623,1.075,.045,1.253,.038,hot)
base(.26,.826,1.393,1.173,1.083,1)
disk(.26,.826,1.117,.465,.327,slate,16)
disk(.26,.826,1.444,.397,.22,yellow,14)
pts=[(.26,.826,1.652),(1.049,.708,2.879),(1.659,-.225,2.547)]
for a,b in zip(pts,pts[1:]):bar(a,b,.232,orange,8)
for x,y,z in pts:motor(x,y,z,.252)
tube([(.058,.827,1.511),(.147,.909,2.103),(.785,.941,3.129),(1.193,.698,3.215),(1.609,-.081,2.885),(1.659,-.225,2.642)],.048,slate)
bar((1.659,-.249,2.431),(1.659,-.548,2.123),.122,steel,8)
box(1.659,-.548,2.088,.873,.327,.192,white)
for i in (-1,1):box(1.659+i*.368,-.548,1.899,.104,.272,.368,slate)
tower(-2.033,.816,.984,1.336,2.619)
console(-2.028,.041,2.169,1.013,'status')
for k in range(2):carton(1.883,.751,.24+k*.525,1.103,.91,.518,['d59250','ecbf74'][k])
finish('sort')

machine('06 Automated storage')
for i in range(4):
    x=-2.497+i*1.266
    for y in (-.106,1.287):
        box(x,y,1.909,.108,.118,3.338,cobalt)
        box(x,y,.331,.191,.211,.181,slate)
        box(x,y,3.561,.147,.143,.177,cyan)
for i in range(3):
    z=.389+i*1.051
    box(-.599,.593,z,3.815,1.422,.141,steel)
    for y in (-.148,1.334):
        box(-.599,y,z,3.923,.127,.158,orange)
        for j in range(3):
            x=-1.868+j*1.266
            box(x,y-.069,z,.378,.019,.093,white)
    for j in range(3):
        x=-1.868+j*1.266
        if i==1 and j==1:continue
        if i+j==2 or i==j:
            carton(x,.594,z+.071,.987,.956,.762,'be854e')
        else:
            slab(x,.536,z+.071,1.033,1.143,.652,.054,teal if j<2 else cobalt,n=1)
            box(x,.536,z+.727,1.07,1.201,.096,white)
            box(x,-.053,z+.431,.381,.042,.169,navy)
            box(x,-.079,z+.433,.286,.015,.085,concrete)
box(-.594,.575,3.532,3.923,1.588,.105,pearl)
box(-.594,-.213,3.51,3.911,.071,.158,teal)
# Vertical shuttle moves parcels to and from the rack.
for z in (.367,3.443):
    box(-.588,-.387,z,3.867,.188,.145,slate)
for x in (-1.236,.019):
    box(x,-.449,1.928,.142,.208,3.221,white)
    box(x,-.559,1.93,.057,.026,3.099,slate)
    box(x,-.601,1.527,.199,.138,.299,orange)
box(-.613,-.944,1.491,1.394,1.065,.176,honey)
box(-.613,-1.477,1.489,1.329,.041,.155,navy)
for k in range(5):box(-1.127+k*.25,-1.51,1.489,.108,.029,.145,yellow,rot=(0,-.437,0))
carton(-.613,-.919,1.579,.926,.883,.712,'e4ae77')
tower(2.078,.154,.933,2.329,2.712)
console(2.061,-1.101,2.097,1.135)
finish('bin')

machine('07 Dispatch dock')
# Back office bay with an illuminated leveler and an electronic load manifest.
slab(-.028,.995,.24,4.935,1.096,2.117,.098,pearl)
slab(-.028,.995,2.357,5.003,1.241,.137,.097,teal)
slab(-.028,.995,2.494,5.089,1.268,.162,.091,white)
for j in range(2):
    x=-1.715+j*1.463
    box(x,.443,1.241,1.351,.16,1.929,navy)
    for i in range(7):
        box(x,.343,2.007-i*.223,1.167,.076,.193,steel)
    box(x,.292,2.137,1.377,.324,.139,honey)
    for i in (-1,1):
        box(x+i*.601,.227,.565,.128,.134,.584,orange)
        box(x+i*.601,.183,.606,.153,.063,.153,black)
console(1.204,.348,1.608,1.462,'status')
signal(2.183,1.019,2.656)
for i in range(2):
    carton(-2.038,-.809,.24+i*.554,.837,.819,.542,'c79051')
# Short-haul electric truck, side door, marker lights, and wheel hubs.
x=.491;y=-.851
box(x,y,.621,3.702,1.167,.241,navy)
for j,u in enumerate([-1.004,-.398,1.739]):
    for i in (-1,1):
        bar((u,y+i*.473,.521),(u,y+i*.724,.521),.281,'12263b',16)
        bar((u,y+i*.725,.521),(u,y+i*.745,.521),.163,concrete,12)
        bar((u,y+i*.749,.521),(u,y+i*.771,.521),.088,slate,12)
slab(-.163,y,.728,2.536,1.316,1.294,.096,white)
box(-.163,y-.667,1.059,2.378,.016,.231,teal)
for i in range(3):
    box(-.517+.32*i,y-.669,1.547,.193,.025,.422,[cobalt,teal,orange][i],rot=(0,.337,0))
slab(1.779,y,.793,1.118,1.299,.507,.113,cyan)
slab(1.756,y,1.30,1.012,1.269,.556,.132,'21597a','Glass')
slab(1.749,y,1.856,1.041,1.304,.116,.134,white)
for i in (-1,1):
    box(1.394,y+i*.637,1.578,.094,.039,.579,pearl)
    box(2.359,y+i*.455,.957,.065,.181,.161,honey)
    box(1.995,y+i*.712,1.416,.201,.166,.133,slate)
box(2.359,y,1.037,.053,.549,.222,navy)
box(2.363,y,.796,.111,1.16,.179,concrete)
finish('dispatch')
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
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'model/support.blend'),compress=True)
