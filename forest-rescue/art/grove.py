"""Forest floor dioramas. Blender 5.x, run with -- <level> [preview/final] [save]."""
import bpy, os, sys, json, math, random, time
import numpy as np
from math import sin,cos,pi,sqrt,atan2,hypot
from mathutils import Vector, Matrix, Euler
from collections import defaultdict
starttime=time.time()
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args=sys.argv[sys.argv.index('--')+1:]
index=int(args[0])
quality=args[1] if len(args)>1 else 'preview'
out=os.path.join(root,'work',str(index)+quality)
level=json.load(open(root+'/src/levels.json'))[index]
seed=237+index*13
random.seed(seed)
rng=random.uniform
pick=random.choice
tau=pi*2
def log(*items):
    print('GROVE %.1f'%(time.time()-starttime),*items, flush=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES'
prefs=bpy.context.preferences.addons['cycles'].preferences
try:
    prefs.compute_device_type='METAL'
    prefs.refresh_devices()
    for d in prefs.devices: d.use=d.type=='METAL'
    sc.cycles.device='GPU'
except: pass
sc.cycles.samples={'draft':3,'preview':8,'final':28}[quality]
sc.cycles.max_bounces=6
sc.cycles.diffuse_bounces=2
sc.cycles.glossy_bounces=3
sc.cycles.use_denoising=True
sc.cycles.sample_clamp_indirect=3
sc.cycles.adaptive_threshold=.04 if quality=='final' else .14
sc.render.resolution_percentage=100
ppu={'draft':40,'preview':64,'final':120}[quality]
sc.render.resolution_x,sc.render.resolution_y=38*ppu,28*ppu
sc.render.image_settings.media_type='MULTI_LAYER_IMAGE'
sc.render.image_settings.file_format='OPEN_EXR_MULTILAYER'
sc.render.image_settings.exr_codec='ZIP'
sc.render.image_settings.color_depth='32'
sc.render.filepath=out+'.exr'
sc.view_layers[0].use_pass_z=True
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.view_settings.exposure=0
S=.65
C=sqrt(1-S*S)
def add(data,name):
    ob=bpy.data.objects.new(name,data)
    sc.collection.objects.link(ob)
    return ob
cam=add(bpy.data.cameras.new('Macro lens'),'Camera')
cam.data.type='ORTHO'
cam.data.ortho_scale=38
cam.location=(0,-50*C,50*S)
cam.rotation_euler=(math.acos(S),0,0)
sc.camera=cam
def rgb(c):
    if type(c) not in (str,): return c
    return tuple((int(c[i:i+2],16)/255)**2.2 for i in (0,2,4))
world=bpy.data.worlds.new('Skylight')
sc.world=world
world.use_nodes=True
background=world.node_tree.nodes.get('Background')
background.inputs[0].default_value=(*rgb(['d5eaff','d2eaff','ffe9d6'][index]),1)
background.inputs[1].default_value=[.86,1.12,.71][index]
def light(pos,energy,color,angle=.12,kind='SUN'):
    sun=add(bpy.data.lights.new('Sun',kind),'Sun')
    sun.location=pos
    sun.rotation_euler=Vector(pos).to_track_quat('Z','Y').to_euler()
    sun.data.energy=energy
    sun.data.color=rgb(color)
    if kind=='SUN': sun.data.angle=angle
    else: sun.data.shape='DISK'; sun.data.size=angle
    return sun
sun=light((-4.35,3.03,10),[6.1,2.6,5.6][index],['fff0c9','e3f4ff','ffce8e'][index],[.086,.4,.103][index])
light((3,-9,12),[820,410,590][index],'ffebcf',13,'AREA')
mats={}
def mat(color,rough=.72,bump=0,glow=0,metal=0,paint=False):
    if type(color)==bpy.types.Material: return color
    key=(color,rough,bump,glow,metal,paint)
    if key in mats: return mats[key]
    m=bpy.data.materials.new(str(color))
    m.use_nodes=True
    nodes=m.node_tree.nodes
    wire=m.node_tree.links.new
    b=nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*rgb(color),1)
    b.inputs['Roughness'].default_value=rough
    b.inputs['Metallic'].default_value=metal
    if glow:
        b.inputs['Emission Color'].default_value=(*rgb(color),1)
        b.inputs['Emission Strength'].default_value=glow
    if paint:
        vc=nodes.new('ShaderNodeVertexColor')
        vc.layer_name='Paint'
        wire(vc.outputs[0],b.inputs['Base Color'])
    if bump:
        tex=nodes.new('ShaderNodeTexNoise')
        tex.inputs['Scale'].default_value=bump
        tex.inputs['Detail'].default_value=3.
        coord=nodes.new('ShaderNodeTexCoord')
        wire(coord.outputs['Object'],tex.inputs['Vector'])
        bu=nodes.new('ShaderNodeBump')
        bu.inputs['Strength'].default_value=.32 if bump>8 else .21
        bu.inputs['Distance'].default_value=.19/bump
        wire(tex.outputs['Fac'],bu.inputs['Height'])
        wire(bu.outputs[0],b.inputs['Normal'])
    mats[key]=m
    return m
# Model with positive Y towards the player. All meshes use the same local frame.
basis=Matrix.Identity(4)
reflect=Matrix.Diagonal(Vector((1,-1,1,1)))
class at:
    def __init__(self,p,a=0,s=1):
        self.last=basis
        self.cur=basis@Matrix.Translation(Vector(p))@Matrix.Rotation(a,4,'Z')@Matrix.Scale(s,4)
    def __enter__(self):
        global basis
        basis=self.cur
    def __exit__(self,*e):
        global basis
        basis=self.last
batches=defaultdict(lambda:[[],[]])
def mesh(name,vs,fs,material,smooth=True,colors=None,bev=0,shadow=True):
    me=bpy.data.meshes.new(name)
    me.from_pydata(vs,[],fs)
    me.materials.append(mat(material))
    me.update()
    if smooth: me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),dtype=bool))
    if colors is not None:
        ca=me.color_attributes.new(name='Paint',type='FLOAT_COLOR',domain='POINT')
        rgba=np.ones((len(vs),4),dtype=np.float32)
        rgba[:,:3]=colors
        ca.data.foreach_set('color',rgba.ravel())
    ob=add(me,name)
    ob.matrix_world=reflect
    if bev:
        md=ob.modifiers.new('Soft corners','BEVEL')
        md.width=bev; md.segments=4; md.harden_normals=True
        wn=ob.modifiers.new('Normals','WEIGHTED_NORMAL')
        wn.keep_sharp=True
    if not shadow: ob.visible_shadow=False
    return ob
def put(vs,fs,m,smooth=True,bev=0):
    if bev: return mesh('Joinery',[basis@Vector(v) for v in vs],fs,m,False,bev=bev)
    vertices,faces=batches[(m,smooth)]
    k=len(vertices)
    vertices.extend(basis@Vector(v) for v in vs)
    faces.extend(tuple(j+k for j in f) for f in fs)
def flush():
    for (m,smooth),(verts,faces) in batches.items():
        mesh('Model',verts,faces,m,smooth)
    batches.clear()
def block(p,d,m,r=.04,rot=(0,0,0)):
    x,y,z=[w/2 for w in d]
    rm=Euler(rot).to_matrix()
    vs=[Vector(p)+rm@Vector((i*x,j*y,k*z)) for k in [-1,1] for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    put(vs,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m,False,min(r,min(d)*.47))
def rings(vs,n,m,smooth=True,closed=False):
    k=len(vs)//n
    fs=[(i*n+j,i*n+(j+1)%n,((i+1)%k)*n+(j+1)%n,((i+1)%k)*n+j) for i in range(k-1+int(closed)) for j in range(n)]
    if not closed: fs+=[tuple(reversed(range(n))),tuple(range(n*(k-1),n*k))]
    put(vs,fs,m,smooth)
def lathe(pos,profile,m,n=20,rot=None,wobble=0,smooth=True):
    pos=Vector(pos)
    rm=Euler(rot).to_matrix() if isinstance(rot,tuple) else rot
    pts=[]
    for z,r in profile:
        for i in range(n):
            a=tau*i/n
            w=r*(1+wobble*(.5*sin(3*a+.4)+.42*sin(5*a+z)+.25*cos(8*a-.6)))
            p=Vector((w*cos(a),w*sin(a),z))
            pts.append(pos+(rm@p if rm else p))
    rings(pts,n,m,smooth)
def rod(a,b,r,m,r2=None,n=12,bevel=.015):
    v=Vector(b)-Vector(a)
    length=v.length
    if length<1e-5: return
    if r2 is None: r2=r
    u=min(bevel,length*.32,r*.8,r2*.8)
    profile=[(0,r-u),(u,r),(length-u,r2),(length,r2-u)] if u>.001 else [(0,r),(length,r2)]
    lathe(a,profile,m,n,v.to_track_quat('Z','Y').to_matrix())
def path(pts,r,m,n=8):
    for a,b in zip(pts,pts[1:]): rod(a,b,r,m,n=n,bevel=0)
    for p in pts[1:-1]: ball(p,(r,r,r),m,n=n)
def hoop(pos,r,t,m,rot=(0,0,0),n=32):
    rm=Euler(rot).to_matrix()
    pts=[]
    for i in range(9):
        a=tau*i/9
        for j in range(n):
            b=tau*j/n
            pts.append(Vector(pos)+rm@Vector(((r+t*cos(a))*cos(b),(r+t*cos(a))*sin(b),t*sin(a))))
    rings(pts,n,m,True,True)
_unit={}
def ball(p,d,m,rot=(0,0,0),n=12):
    if n not in _unit:
        _unit[n]=[(cos(a)*cos(b),cos(a)*sin(b),sin(a)) for i in range(n//2+1) for a in [(i/(n//2)-.5)*3.10] for j in range(n) for b in [tau*j/n]]
    x,y,z=p; w,l,h=d
    if rot==(0,0,0):
        pts=[(x+w*i,y+l*j,z+h*k) for i,j,k in _unit[n]]
    else:
        rm=Euler(rot).to_matrix()
        pts=[Vector(p)+rm@Vector((w*i,l*j,h*k)) for i,j,k in _unit[n]]
    rings(pts,n,m)
def nearest(px,py,points,closed=False):
    dist=1e5
    for (x,y),(x1,y1) in zip(points,points[1:]):
        dx=x1-x; dy=y1-y
        t=np.clip(((px-x)*dx+(py-y)*dy)/(dx*dx+dy*dy+1.e-7),0,1)
        dist=np.minimum(dist,(px-x-t*dx)**2+(py-y-t*dy)**2)
    return np.sqrt(dist)
def spline(points,steps=10):
    a=np.array([points[0],*points,points[-1]])
    return [(.5*(2*q+(r-p)*t+(2*p-5*q+4*r-s)*t*t+(-p+3*q-3*r+s)*t**3)).tolist() for p,q,r,s in zip(a,a[1:],a[2:],a[3:]) for t in np.arange(steps)/steps]+[points[-1]]
roadways=[spline(p) for p in level['paths']]
rx,ry,slope,rw=level['river']
hx,hy,ha=level['home']
def river(y):
    d=y-ry
    if index==1:d=np.minimum(d,2.1)+.12*np.maximum(d-2.1,0.)
    if index==2:d=np.maximum(d,-2.54)+.185*np.minimum(d+2.54,0.)
    return rx+slope*d+np.sin(d*.77)*np.minimum(1,np.maximum(0,np.abs(d)-2.5)*.6)*.81
def hill(x,y):
    if index!=2:return x*0.
    w=np.clip((y-.18)/3.1,0.,1.)
    w=w*w*(3-2*w)
    t=np.clip((x-3.13-.38*w)/(3.2+2.96*w),0.,1.)
    return 1.74*(t*.72+(t*t*(3-2*t))*.28)
def waterdist(x,y):
    return np.abs(x-river(y))/sqrt(1+slope*slope)
def pointheight(x,y):
    return hill(x,y)-.62*max(0,min(1,(rw+.11-waterdist(x,y))/.32))
def clip(v): return np.clip(v,0,1)
def blend(a,b,t):
    return np.asarray(a)+(np.asarray(b)-np.asarray(a))*t[...,None]
def color(c):return np.array(rgb(c))
def noise(x,y,scale):
    return (.38*np.sin(x*scale+2*np.sin(y*scale*.79))+.32*np.sin((y*2+x*1.23)*scale+np.sin(y*scale*3))+.2*np.sin((x-y*1.9)*scale*2.17+2*np.cos(x*scale))+.22*np.cos(1.8*y*scale-x*scale))
N=802
M=995
X,Y=np.meshgrid(np.linspace(-19.2,19.2,N),np.linspace(-23,23,M))
def sample(A,x,y):
    return A[max(0,min(M-1,round((y+23)/46*(M-1)))),max(0,min(N-1,round((x+19.2)/38.4*(N-1))))]
# local raster of the swept Catmull-Rom centre lines
D=np.full_like(X,80.)
for line in roadways:
    for (x0,y0),(x1,y1) in zip(line,line[1:]):
        i=max(0,int((x0+19.2-5.5)*N/38.4)); j=max(0,int((y0+23-5.5)*M/46))
        k=i+237;l=j+245
        D[j:l,i:k]=np.minimum(D[j:l,i:k],nearest(X[j:l,i:k],Y[j:l,i:k],[(x0,y0),(x1,y1)]))
dx,dy=level['droppoint']
D=np.minimum(D,np.hypot(X-dx,Y-dy)*.86)
W=waterdist(X,Y)
meadow=noise(X,Y,1.03)
rough=noise(X+.27,Y,6.2)
grain=noise(X,Y,16.03)
finer=np.random.default_rng(seed).random(X.shape)-.5
edge=D-(1.52+.23*meadow+.11*rough+.072*grain+.076*finer)
soil=clip(.5-edge*4.9)
green=blend(color(['53932f','358655','94a134'][index]),color(['b9da52','92c961','d6c143'][index]),clip(.49+.42*meadow+.27*rough+.16*grain+.17*finer))
green=blend(green,color(['286c42','246647','787628'][index]),.64*clip((edge-1)*.56+.57*noise(Y,X,.54)))
dirt=blend(color(['cb8337','895429','d48035'][index]),color(['f0b96b','c99554','feb55b'][index]),clip(.88-.42*D+.26*meadow+.18*rough+.11*grain+.09*finer))
paint=blend(green,dirt,soil)
paint=blend(paint,color('836038'),clip((rw+.12-W)*4.5))
H=hill(X,Y)+.015*meadow+.009*rough+.006*grain+.008*finer
H+=clip(edge*1.8)*(.07+.04*rough+.021*grain+.018*finer)+clip((edge-.48)*.56)*(.16+.17*meadow)
H-=.69*clip((rw+.12+.046*rough-W)/.31)
H+=.025*np.sin((D-.62)*6)*clip(1-edge)*soil
H-=.038*soil
def ground(x,y):return float(sample(H,x,y))
def dist(x,y):return float(sample(D,x,y))
def grid(X,Y,H,paint,m,name):
    M,N=X.shape
    v=np.stack([X,Y,H],axis=2).reshape((-1,3))
    idx=np.arange(M*N).reshape(M,N)[:-1,:-1].reshape(-1)
    faces=np.column_stack([idx,idx+1,idx+N+1,idx+N])
    me=bpy.data.meshes.new(name)
    me.vertices.add(len(v)); me.vertices.foreach_set('co',v.flatten().astype('f'))
    me.loops.add(faces.size); me.loops.foreach_set('vertex_index',faces.flatten().astype('i'))
    me.polygons.add(len(faces)); me.polygons.foreach_set('loop_start',np.arange(0,faces.size,4,dtype='i'))
    me.polygons.foreach_set('use_smooth',np.ones(len(faces),dtype=bool))
    me.materials.append(m)
    ca=me.color_attributes.new(name='Paint',type='FLOAT_COLOR',domain='POINT')
    rgba=np.ones((len(v),4),dtype=np.float32)
    rgba[:,:3]=paint.reshape((-1,3))
    ca.data.foreach_set('color',rgba.ravel())
    me.update()
    ob=add(me,name)
    ob.matrix_world=reflect
grid(X,Y,H,paint,mat('88b13d',.86,20,paint=True),'Flocked grass and sand')
# Blue stream, calm centre and brighter shallow banks
wave=-.28+.009*noise(X,Y,7.8)+.011*noise(X,Y,4.)
lake=blend(color(['168b9e','158594','219196'][index]),color('72e5cc'),clip(.12+W*.41+rough*.15+meadow*.11))
grid(X[::3,::3],Y[::3,::3],wave[::3,::3],lake[::3,::3],mat('4399af',.2,9,paint=True),'Brook')
log('ground ready')
cream='fff0c9'; ivory='fffbdf'; cherry=mat('ed3925',.37,12)
wood=mat('a8562e',.65,10); honey=mat('db9450',.63,14)
endgrain=mat('efb667',.59,12); dark='6f341c'; deep='462522'
gold=mat('ffc043',.27,metal=.5)
glass=mat('ffbd48',.25,glow=1.4)
jade=mat('23938a',.45,6)
def cross(p,d,c):
    x,y,z=p
    block(p,(d,.091,d*.34),c,.038)
    block((x,y+.001,z),(d*.34,.092,d),c,.038)
def window(x,y,z,r):
    rot=(pi/2,0,0)
    rod((x,y-.09,z),(x,y+.07,z),r*1.22,wood,n=32)
    rod((x,y+.06,z),(x,y+.085,z),r,glass,n=32)
    hoop((x,y+.107,z),r,.052,ivory,rot)
    block((x,y+.114,z),(1.98*r,.064,.064),cream,.025)
    block((x,y+.114,z),(.064,.064,1.98*r),cream,.025)
def fence(p,a,n):
    with at(p,a):
        for i in range(n):
            h=.70+rng(-.12,.12)
            block((.63*i,0,.28),(.22,.18,h+.17),honey,.055,(0,rng(-.09,.09),0))
            for j in (.19,.48):ball((i*.63,.097,j),(.032,.009,.032),dark,n=8)
        for z in [.19,.48]:block(((n-1)*.315,-.131,z),(.63*n,.133,.16),wood,.034)
def hospital():
    with at((hx,hy,hill(hx,hy)-.06),ha):
        block((0,0,1.05),(4.27,3.34,2.15),mat('ffe6a8',.7,12),.28)
        block((0,0,.24),(4.44,3.48,.53),wood,.14)
        block((0,0,.53),(4.43,3.45,.15),honey,.064)
        # Gable, timber eaves and curved red clay roof tiles
        v=[(x,y,z) for y in [-1.68,1.68] for x,z in [(-2.09,1.88),(2.09,1.88),(0,3.68)]]
        put(v,[(0,1,2),(5,4,3),(0,3,4,1),(1,4,5,2),(0,2,5,3)],cream,False)
        for side in (-1,1):
            block((side*1.88,1.56,1.16),(.22,.255,1.91),wood,.085)
            block((side*1.11,0,2.783),(3.17,4.12,.22),dark,.1,(0,side*.665,0))
            block((side*1.12,2.02,2.78),(3.19,.24,.22),ivory,.09,(0,side*.665,0))
            for i in range(5):
                for j in range(8):
                    x=2.256-i*.495
                    y=(j-3.5)*.522+.02*(i%2)
                    z=3.816-x*.782+.026*i
                    block((side*x,y,z),(.796,.543,.22),pick(['bd271b','d63120','e23924','e74625','d62c1d']),.105,(0,side*.587,0))
            with at((2.14*side,0,0),-side*pi/2):
                window(.02,.01,1.26,.426)
                block((0,.074,.71),(1.16,.36,.136),honey,.06)
        rod((0,-2.073,3.94),(0,2.156,3.94),.195,cherry,n=24,bevel=.07)
        block((1.15,-.98,3.63),(.65,.64,1.91),wood,.105)
        for z in [3.9,4.16]:block((1.15,-.98,z),(.652,.65,.048),honey,.03)
        block((1.15,-.98,4.61),(.8,.77,.256),cream,.08)
        block((1.15,-.98,4.731),(.51,.51,.062),deep,.03)
        # Boarded arched entrance and round windows
        for x in [-1.25,1.25]:
            window(x,1.7,1.28,.33)
            block((x,1.82,.825),(.96,.4,.17),honey,.06)
            block((x,1.82,.718),(.83,.338,.15),wood,.045)
            for i in range(7):
                xx=x+rng(-.37,.37)
                ball((xx,1.94,.965),(.115,.096,.144),pick(['80b22d','4c8d3c']),n=10)
                ball((xx,1.95,rng(1,1.14)),(.074,.073,.081),pick(['ffe14a','ff694d','fbfaf0']),n=10)
        for y,r,z,m in [(1.7,.72,1.27,wood),(1.81,.605,1.237,jade)]:
            block((0,y,z*.5),(2*r,.172,z+.063),m,.032)
            rod((0,y-.087,z),(0,y+.086,z),r,m,n=40,bevel=.02)
        for x in [-.39,-.20,0,.2,.39]:
            block((x,1.904,.55),(.018,.021,.76),'166962',.007)
        window(0,1.91,1.298,.242)
        ball((-.39,1.98,.725),(.101,.112,.101),gold,n=16)
        for j in range(2):block((0,2.27-j*.279,.055+j*.13),(1.81-j*.097,.67,.184),honey if j else wood,.066)
        # Enamel medical medallion
        rod((0,1.66,2.789),(0,2.12,2.789),.773,wood,n=48,bevel=.08)
        rod((0,2.11,2.789),(0,2.23,2.789),.684,ivory,n=48,bevel=.04)
        hoop((0,2.24,2.789),.681,.05,honey,(pi/2,0,0),40)
        cross((0,2.26,2.789),1.01,cherry)
        # Old fashioned lantern
        block((-.78,1.921,1.97),(.08,.43,.077),deep,.02)
        rod((-.78,2.096,1.557),(-.78,2.096,1.951),.132,deep)
        rod((-.78,2.096,1.607),(-.78,2.096,1.862),.158,glass)
        # Side garden railings
        for i in [-1,1]:
            fence((2.8*i,1.4,.16),-pi/2,6)
        # Pill-shaped letter box
        rod((2.15,2.3,.12),(2.15,2.3,.96),.103,wood)
        block((2.15,2.3,1.1),(.57,.57,.496),cherry,.16)
        block((2.15,2.591,1.15),(.337,.038,.061),deep,.018)
        block((2.481,2.36,1.36),(.055,.062,.51),cream,.02)
        block((2.481,2.269,1.565),(.082,.231,.159),cherry,.031)
hospital()
def bridge():
    ln=rw+.732
    angle=atan2(-slope,1)
    with at((rx,ry,0),angle):
        for y in (-1.08,1.08):block((0,y,-.125),(2*ln,.32,.28),dark,.08)
        for i in range(11):
            t=(i-5)*2/11
            x=t*ln; z=.16*(1-t*t)-.072
            block((x,rng(-.04,.04),z),(2*ln/11-.013,2.94+rng(-.05,.05),.21),pick(['c98547','d8964c','d99348','e5a457']),.048,(0,t*.147,rng(-.02,.02)))
            for j in [-1,1]:
                ball((x,1.14*j,z+.105),(.046,.046,.021),dark,n=8)
            for j in range(3):
                block((x+rng(-.1,.1),rng(-1,1),z+.106),(.014,rng(.3,.73),.003),'b0713c',0)
        for side in [-1,1]:
            y=1.409*side
            for u in [-.92,0,.92]:
                x=ln*u
                h=.738-.16*u*u
                lathe((x,y,0),[(-.38,.17),(h-.073,.17),(h-.024,.153),(h,.123)],wood,16)
                rod((x,y,h-.01),(x,y,h+.012),.125,endgrain)
                for j in range(2):hoop((x,y,h-.151-j*.052),.167,.032,'f4d78c',n=16)
            for j in [-1,1]:
                pts=[(ln*j*.92*u,y,.557-.14*u-.16*sin(u*pi)) for u in np.linspace(0,1,10)]
                path(pts,.041,'e6bd76')
bridge()
for x,y,a,b,angle in level.get('puddles',[]):
    with at((x,y,-.01),angle):
        vs=[]
        for z,r in [(-.08,.93),(-.015,1),(.012,.968),(.03,.66),(.032,.13)]:
            for j in range(48):
                t=tau*j/48
                u=r*(1+.093*sin(3*t)+.15*sin(5*t+.2)+.061*cos(7*t-.2))
                vs.append((u*a*cos(t),u*b*sin(t),z))
        rings(vs,48,mat('669eaa',.201,12,metal=.19))
    for i in range(3):
        u=rng(-a*.6,a*.6)
        ball((x+u*cos(angle),y+u*sin(angle),.055),(.25,.031,.006),'bdddeb',n=12)
flush()
log('village')
leafsets=[['2b793f','51a033','71b52c','99ca34','80b932','a4d441'],['116453','358b48','35934a','78bf38','40a658','83cd46'],['787022','bac02a','ee9c14','ffd33c','ea5f0e','f9b519']]
leaves=leafsets[index]
mosses=['579321','6faf28','86b82d','9aca2a','629f2d'] if index<2 else ['78932a','b39e1a','91902a','d6b034']
barks=[mat(h,.83,8) for h in ['844321','8f4a25','6a361f','a1582f','69371c','542b1c']]
rocks=[mat(c,.74,17) for c in ['897961','7c735d','a79372','b7aa85','94775e','7a8268']]
def branchleaf(p,a,r,b,l,w,m,bend=.18,n=6):
    # A cupped leaf with a raised midrib, round tip and rolled edge
    x,y,z=p
    pts=[]
    for i in range(n+1):
        t=i/n
        width=(.01+sin(t*3.1))**.69*w
        u=l*t*cos(b)+.17*l*sin(t*1.57)
        h=l*t*sin(b)+bend*l*sin(t*pi)
        for j in [-1,0,1]:
            pts.append((x+u*cos(a)-width*j*sin(a),y+u*sin(a)+width*j*cos(a),z+h+width*(.1*j-.36*abs(j))+r*t**2))
    fs=[(i*3+j,i*3+j+3,i*3+j+4,i*3+j+1) for i in range(n) for j in range(2)]
    put(pts,fs,m)
def bush(x,y,z,r,full=False):
    if full: ball((x,y,z+.07*r),(.63*r,.61*r,.34*r),leaves[0],n=12)
    a=rng(0,tau)
    for i in range(16 if full else 8):
        t=a+i*2.4; u=rng(.18,1.12)
        w=rng(.17,.31)*r
        m=leaves[random.randint(0,3) if u<.55 else random.randint(1,5)]
        branchleaf((x+.11*r*cos(t),y+.11*r*sin(t),z),t,-.1*r,u,rng(.72,1.22)*r,w,m,.23,5)
def daisy(x,y,z,r,m):
    a=rng(0,tau)
    h=rng(1.5,2.92)*r
    rod((x,y,z-.02),(x,y,z+h),.098*r,leaves[1],n=5,bevel=0)
    b=rng(.21,1.)
    for i in range(6):
        t=a+i*tau/6
        ball((x+r*.63*cos(t),y+r*.63*sin(t)*cos(b),z+h-r*.63*sin(t)*sin(b)),(.56*r,.353*r,.196*r),m,(-b,0,t),n=8)
    ball((x,y+.09*r,z+h+.06*r),(.45*r,.419*r,.32*r),mat('ffb219',.36,glow=.18),n=8)
def fern(x,y,z,r):
    for i in range(6):
        a=i*2.4+.14
        l=r*rng(.78,1.32)
        b=rng(.26,.98)
        for k in range(1,10):
            t=k/10
            p=(x+l*t*cos(a),y+l*t*sin(a),z+l*(sin(t*2.65)*.4+t*b))
            for j in [-1,1]:
                branchleaf(p,a+j*(1.34-.82*t),0,.18,l*.227*(1.15-.6*t),l*.046,leaves[(i%2)+2],.14,3)
            if k>1:rod(last,p,l*.014,leaves[2],n=5,bevel=0)
            last=p
def toad(x,y,z,s,orange=False):
    with at((x,y,z),rng(-.2,.2),s):
        cap=mat('f58a17' if orange else 'ed3020',.38,19)
        lathe((0,0,0),[(-.16,.14),(0,.274),(.114,.278),(.395,.211),(.68,.212),(.82,.31)],cream,18,wobble=.046)
        lathe((0,0,.48),[(0,.15),(.047,.23),(.11,.18)],ivory,16,wobble=.07)
        ball((0,0,.717),(.611,.616,.135),cream,n=22)
        # Red domed cap and ivory spots
        lathe((0,0,.741),[(-.081,.58),(-.05,.64),(.017,.669),(.145,.628),(.292,.536),(.438,.399),(.527,.236),(.565,.06),(.568,.01)],cap,28,wobble=.034)
        for k in range(9):
            a=tau*k/9+.14
            h=.19+(.151 if k%2 else 0)+rng(-.051,.06)
            d=.655*sqrt(1-(h/.575)**2)
            r=rng(.056,.118)
            ball((d*cos(a),d*sin(a),.733+h),(r,r*.9,r*.46),ivory,(0,atan2(d,h*1.3),a),n=10)
        ball((.035,.072,1.297),(.135,.103,.037),ivory,n=12)
def rock(x,y,z,s,m=None):
    p=rng(0,3)
    ball((x,y,z),(s,.78*s,.67*s),m or pick(rocks),(rng(-.2,.2),rng(-.21,.18),p),n=10)
    if s>.42 and rng(0,1)>.3:
        ball((x-.12*s,y+.024*s,z+.48*s),(.764*s,.71*s,.26*s),pick(mosses),(.13,.12,p),n=10)
def trunk(x,y,z,s,stump=False):
    with at((x,y,z),rng(-.36,.36),s):
        h=1.24 if stump else 7.1
        profile=[(-.6,1.49),(.22,1.25),(.73,1.05),(1.1,.972),(h,.961 if stump else .76)]
        lathe((0,0,0),profile,barks[1],28,wobble=.106)
        for i in range(15):
            a=i*tau/15
            c=rng(.91,1.02)
            w=rng(.116,.221)
            vs=[]
            for l,r in profile:
                for f in np.linspace(-1,1,6):
                    ang=a+w*f+.051*sin(l+a*4)
                    rad=(r-.07+.122*cos(f*pi/2))*c
                    vs.append((rad*cos(ang),rad*sin(ang),l))
            put(vs,[(i,i+1,i+7,i+6) for i in range(len(vs)-6) if i%6!=5],pick(barks))
        for i in range(7):
            a=2.399*i
            ball((1.09*cos(a),1.09*sin(a),.16),(.946,.288,.33),pick(barks[:3]),(0,.44,a))
            for j in range(3):
                t=a+rng(-.35,.35)
                k=rng(1.01,1.43)
                ball((k*cos(t),k*sin(t),rng(.16,.43)),(.417,.341,.233),pick(mosses),(.04,.27,t))
        if stump:
            lathe((0,0,h-.021),[(0,.89),(.05,.902),(.066,.866)],endgrain,36,wobble=.068)
            for i,r in enumerate([.13,.31,.48,.66,.805]):
                hoop((.036,-.019,h+.045),r,.015 if i<3 else .022,wood if i==0 else 'c87a3d',n=26)
            for i in range(6):
                a=i*.43+2.62
                ball((.89*cos(a),.89*sin(a),1.15),(.19,.196,.177),pick(mosses))
            toad(-.51,-.29,h,.37)
            toad(-.73,-.04,h,.236,True)
            bush(.25,-.79,h-.145,.48)
        else:
            for j in range(4):
                a=.5+j*.32
                ball((.89*cos(a),.89*sin(a),1.05+1.33*abs(sin(a*2.9))),(.249,.356,.093),honey,(0,.09,a))
            for i in range(9):
                a=tau*i/9
                if index==0 and -11<x<-7 and y<0 and cos(a)>.1: continue
                ball((.88*cos(a),.88*sin(a),rng(5.9,7.6)),(1.9,1.64,1.4),pick(leaves[:4]),n=12)
def logwood(x,y,z,s):
    with at((x,y,z),.318,s):
        rod((-1.57,0,.404),(1.6,0,.404),.483,barks[0],n=16,bevel=.06)
        rod((1.58,0,.404),(1.61,0,.404),.376,endgrain,n=18)
        for r in [.13,.29]:hoop((1.617,0,.404),r,.016,wood,(0,pi/2,0),n=18)
        rod((-.28,0,.67),(-.59,.19,1.244),.138,barks[0],.094)
        for i in range(8):
            ball((rng(-1.41,1.14),rng(-.21,.3),.773),(.372,.241,.174),pick(mosses))
def sign(x,y,z,s):
    with at((x,y,z),.092 if index!=1 else -.16,s):
        rod((0,0,-.16),(0,0,1.39),.084,wood)
        k=-1 if index==1 else 1
        block((0,0,1.04),(1.256,.147,.62),honey,.072)
        block((0,.082,1.04),(1.15,.06,.541),cream,.042)
        cross((-.279*k,.121,1.04),.406,cherry)
        block((.247*k,.148,1.04),(.384,.089,.084),dark,.024)
        for j in [-1,1]:
            block((.373*k,.154,1.04+j*.062),(.234,.086,.086),dark,.018,(0,j*k*.762,0))
        bush(0,.1,0,.43)
for kind,x,y,r in level['props']:
    z=ground(x,y)
    if kind in ('tree','stump'):
        if kind=='tree' and (y>6 or (index==1 and x>0 and y>-3) or (index==2 and y>-3)):
            if y>6:
                rock(x,y,z,r*1.22)
                for i in range(3): fern(x+rng(-1,1),y+rng(-1,1),z,r*.9)
            else: trunk(x,y,z-.132,r*.88,True)
        else:trunk(x,y,z-.112,r,kind=='stump')
    elif kind=='sign':sign(x,y,z,r)
    elif kind=='log':logwood(x,y,z,r)
    else:
        toad(x,y,z-.03,r)
        toad(x-.62*r,y+.36*r,z-.03,r*.52,True)
        toad(x+.54*r,y+.34*r,z-.03,r*.48)
        bush(x+.32,y+.48,z-.06,.51*r)
        fern(x-.42,y,z,.71*r)
for tries in range(130):
    x=rng(-19,19); y=rng(-17,14)
    if dist(x,y)<3.24 or waterdist(x,y)<rw+1.37 or hypot(x-hx,y-hy)<4.5:continue
    if abs(x)<13.95 and y>-8.55:continue
    if y>2 and abs(x)<17.8: continue
    trunk(x,y,ground(x,y)-.12,rng(.85,1.86))
    if tries%10==0: flush()
flush()
log('trunks')
for side in [-1,1]:
    for y in np.arange(-16,17,.39):
        x=river(y)+side*(rw+.037)*sqrt(1+slope*slope)
        if abs(y-ry)<1.98:continue
        if rng(0,1)<.75:rock(x,y,-.14+hill(x,y),rng(.18,.57))
        if rng(0,1)<.69:bush(x+.38*side,y,ground(x+.38*side,y)-.032,rng(.25,.64))
        if rng(0,1)<.27:
            for j in range(4):
                k=x+rng(-.26,.26)
                h=rng(.21,.74)
                rod((k,y,-.35),(k,y,h),.018,leaves[0],n=6)
                rod((k,y,h-.18),(k,y,h+.102),.061,wood,n=10,bevel=.043)
        if rng(0,1)<.28:
            for j in range(3):
                s=rng(.114,.29); k=x-side*rng(.28,.77)
                ball((k,y+rng(-.26,.3),-.264),(.91*s,s,.036),'90c747',n=12)
        if rng(0,1)<.4:ball((x-side*rng(.42,1.46),y,-.263),(.19,.034,.008),'c7f8e5',n=10)
for i in range(380):
    x=rng(-18,18);y=rng(-14,16);e=dist(x,y)
    if e<2.02 or waterdist(x,y)<rw+.36 or hypot(x-hx,y-hy)<2.6:continue
    s=rng(.46,min(1.42,e-.93))
    if i%5==0:rock(x,y,ground(x,y),s*.74)
    elif i%11==0 and s>.58:
        toad(x,y,ground(x,y),s*.67,i%3==0)
    else:bush(x,y,ground(x,y)-.033,s,s>.86)
    if i%50==0:flush()
for i in range(34):
    x=rng(-14.8,14.8);y=rng(-10,13)
    if dist(x,y)>2.2 and waterdist(x,y)>rw+.32: fern(x,y,ground(x,y)-.02,rng(.54,1.21))
flush()
log('plants')
# Low grass, meadow flowers and gravel along the winding trail
for i in range(4700):
    x=rng(-17,17);y=rng(-14,15)
    e=dist(x,y)
    if waterdist(x,y)<rw+.05 or hypot(x-hx,y-hy)<2.16:continue
    if e>1.35:
        s=rng(.114,.364)
        z=ground(x,y)-.036
        for j in range(5):
            a=j*2.4
            branchleaf((x+.045*cos(a),y+.045*sin(a),z),a,0,rng(.3,1.43),rng(.5,1)*s,s*.169,pick(mosses+leaves[2:4]),.14,3)
        if i%11==0 and e<4.53:
            c=pick(['fffbdb','fffbdb','fffbee','ffca24','ffc424','ff9843','ff9267','fff1bc','d8b3ff'])
            for j in range(random.randint(3,9)):
                a=x+rng(-.48,.48);b=y+rng(-.42,.42)
                daisy(a,b,ground(a,b)-.03,rng(.07,.173),c)
    elif e<1.4 and (rng(0,2.15)<e+.27):
        for j in range(random.randint(1,4)):
            p=x+rng(-.19,.19);q=y+rng(-.19,.19)
            s=rng(.027,.106)
            ball((p,q,ground(p,q)+.004),(s,s*.69,.46*s),pick(['ebba77','f8d79b','bd884e','e5a561','e9ba82']),(.1,.1,rng(0,6)),n=8)
        if i%6==0:
            w=rng(.12,.24)
            branchleaf((x,y,ground(x,y)+.027),rng(0,6),-.011,.14,w*1.51,w*.47,pick(leaves[2:]+['ea9338','f8b845']),.16)
    if i%380==0:flush()
if index==0:
    for x,y in [(-5.9,3.72),(-7.68,-2.91),(-2.55,4.53),(-5.51,-2.48),(-2.26,-.41),(2.24,4.58),(-.295,-5.72),(8.58,2.56),(-1.75,-2.11),(-6.82,4.86),(-8.67,1.86),(8.78,-.87)]:
        for j in range(7):
            p=x+rng(-.55,.55);q=y+rng(-.44,.41)
            daisy(p,q,ground(p,q)-.015,rng(.094,.183),pick([ivory,ivory,'ffcf11']))
flush()
log('details')
# A perforated canopy outside the shot shapes the soft patches of sunlight.
random.seed(index+9)
for i in range(596):
    x=rng(-17,17);y=rng(-15,15)
    if abs(x)<7 and abs(y)<4 and random.random()<.5:continue
    r=rng(.22,.81)
    for j in range(5):
        ball((x-6.09+rng(-r,r),y-4.242+rng(-r,r),14),(r*.63,r*.54,.061),'435127',n=8)
for k,(vs,fs) in batches.items():
    oc=mesh('Sun flecks',vs,fs,k[0]);oc.visible_camera=False;oc.visible_diffuse=False;oc.visible_glossy=False
batches.clear()
exec(open(root+'/art/finish.py').read())
