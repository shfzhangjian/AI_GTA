"""The painterly EEVEE shaders and common mesh brushes of Asterwind."""
import bpy, math, random
from mathutils import Vector, noise
from math import sin, cos, pi, tau, sqrt, exp
from random import uniform as U, random as R, choice as pick
from functools import lru_cache
scene=bpy.context.scene
sunvec=Vector((.82,-.30,.65)).normalized()
def layer(name):
    global col
    col=bpy.data.collections.new(name)
    scene.collection.children.link(col)
    return col
def obj(name,data=None,at=(0,0,0)):
    o=bpy.data.objects.new(name,data)
    col.objects.link(o)
    o.location=at
    return o
def group(name,things):
    p=obj(name)
    for o in things:o.parent=p
    return p
@lru_cache(None)
def C(h):
    h=h.strip('#')
    return tuple(q/12.92 if q<.04045 else ((q+.055)/1.055)**2.4 for q in (int(h[i:i+2],16)/255 for i in (0,2,4)))+(1.,)
def tint(c,light):
    return c[0]*light,c[1]*light,c[2]*light,1.
def blend(c,d,t):
    return tuple(x+(y-x)*t for x,y in zip(c,d))
def val(n): return C(n) if isinstance(n,str) else n
def key(o,prop,f,value):
    setattr(o,prop,value)
    o.keyframe_insert(data_path=prop,frame=f)
def N(t,name,x,y,*args,**kwargs):
    n=t.nodes.new('ShaderNode'+name if not name.startswith('Node') else name)
    n.location=x,y
    for k,v in kwargs.items():setattr(n,k,v)
    for i,v in enumerate(args):
        if v is None:continue
        if isinstance(v,bpy.types.NodeSocket):t.links.new(v,n.inputs[i])
        else:n.inputs[i].default_value=val(v)
    return n
def ramp(t,x,y,fac,pts,interp='LINEAR'):
    n=N(t,'ValToRGB',x,y,fac)
    a=n.color_ramp;a.interpolation=interp;a.elements.remove(a.elements[1])
    for i,(p,c) in enumerate(pts):
        e=a.elements.new(p) if i else a.elements[0]
        e.position=p;e.color=val(c)
    return n.outputs[0]
def mix(t,x,y,f,a,b,mode='MIX'):
    return N(t,'MixRGB',x,y,f,a,b,blend_type=mode).outputs[0]
def scale(t,x,y,f,a,b,c=0,d=1):
    return N(t,'MapRange',x,y,f,a,b,c,d,clamp=True).outputs[0]
def calc(t,x,y,op,a,b=0):
    return N(t,'Math',x,y,a,b,operation=op).outputs[0]
def material(name,h):
    m=bpy.data.materials.new(name)
    m.use_nodes=True;m.node_tree.nodes.clear();m.diffuse_color=val(h)
    return m,m.node_tree
def finish(t,color,strength=1,x=600,y=0):
    out=N(t,'Emission',x,y,color,strength)
    N(t,'OutputMaterial',x+220,y,out.outputs[0])
def lighting():
    global wash,paint
    bpy.context.scene.render.engine='BLENDER_EEVEE'
    layer('01  /  Light & lens')
    d=bpy.data.lights.new('Saffron · early afternoon','SUN')
    d.energy=4.55;d.color=(1.,.95,.858);d.angle=.035
    d.shadow_filter_radius=1.6
    sun=obj('Sun • hillside',d,(10,4,22))
    sun.rotation_euler=(-sunvec).to_track_quat('-Z','Y').to_euler()
    scene.world=bpy.data.worlds.new('Sky • bergamot')
    w=scene.world;w.use_nodes=True;t=w.node_tree;t.nodes.clear()
    g=N(t,'NewGeometry',-1140,150)
    z=N(t,'SeparateXYZ',-940,150,g.outputs['Incoming']).outputs[2]
    f=scale(t,-730,110,z,.12,-.382)
    sky=ramp(t,-510,110,f,[(0,'fff6d7'),(.215,'fff8db'),(.33,'b7ecf0'),(.54,'76d6f4'),(.76,'3aaceb'),(1,'206dd3')])
    light=N(t,'LightPath',-550,-240)
    c=mix(t,-190,130,light.outputs[0],(.125,.158,.22,1),sky)
    bg=N(t,'Background',40,90,c,1.)
    N(t,'OutputWorld',250,90,bg.outputs[0])
    # Atmospheric perspective, shared among all shaders.
    wash=bpy.data.node_groups.new('01 • Lake air / aerial perspective','ShaderNodeTree')
    def io(tree):
        for dr in ('INPUT','OUTPUT'):tree.interface.new_socket(name='Pigment',in_out=dr,socket_type='NodeSocketColor')
        return N(tree,'NodeGroupInput',-920,210).outputs[0]
    t=wash;src=io(t)
    depth=N(t,'CameraData',-910,-90).outputs[1]
    near=scale(t,-700,-80,depth,10,195,0,.43)
    far=scale(t,-470,-230,depth,115,405,0,.66)
    haze=mix(t,-480,210,near,src,'7dc5ed')
    haze=mix(t,-220,210,far,haze,'d2f3f1')
    N(t,'NodeGroupOutput',20,210,haze)
    paint=bpy.data.node_groups.new('02 • Split sunlight / cel shading','ShaderNodeTree')
    t=paint;src=io(t)
    lit=N(t,'BsdfDiffuse',-960,-60,'ffffff',0.)
    l=N(t,'ShaderToRGB',-745,-60,lit.outputs[0]).outputs[0]
    light=ramp(t,-530,-50,l,[(0,(.27,.385,.585,1)),(.215,(.31,.455,.61,1)),(.26,(.47,.62,.73,1)),(.49,(.585,.68,.785,1)),(.527,(.90,.889,.831,1)),(.83,(1.,.97,.94,1)),(1.,(1.15,1.08,1.,1))])
    sh=mix(t,-220,210,1.,src,light,'MULTIPLY')
    sh=mix(t,0,210,1.,sh,(.006,.013,.029,1),'ADD')
    pigment=sh
    sh=N(t,'Group',235,210,node_tree=wash)
    t.links.new(pigment,sh.inputs[0])
    N(t,'NodeGroupOutput',475,210,sh.outputs[0])
def paint_color(t,color,x,y,haze=False):
    a=N(t,'Group',x,y,node_tree=wash if haze else paint)
    if isinstance(color,bpy.types.NodeSocket):t.links.new(color,a.inputs[0])
    else:a.inputs[0].default_value=val(color)
    return a.outputs[0]
@lru_cache(None)
def mat(name,hexstr,glow=0):
    m,t=material(name,hexstr)
    c=paint_color(t,hexstr,-20,0,haze=bool(glow))
    finish(t,c,glow or 1,230)
    return m
@lru_cache(None)
def palette(name='Wind • local pigment',base='86bb56',flat=False):
    m,t=material(name,base)
    vc=N(t,'VertexColor',-260,0,layer_name='Wash')
    c=paint_color(t,vc.outputs[0],-20,0,haze=flat)
    finish(t,c,1,230)
    return m
def mesh(name,verts,faces,m=None,colors=None,smooth=False,at=(0,0,0)):
    me=bpy.data.meshes.new(name)
    me.from_pydata(verts,[],faces)
    if m:me.materials.append(m)
    if colors:
        c=me.color_attributes.new(name='Wash',type='FLOAT_COLOR',domain='POINT')
        c.data.foreach_set('color',[z for a in colors for z in a])
    if smooth:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    me.update()
    return obj(name,me,at)
def path(name,pts,thick,m,closed=False,radii=None):
    cu=bpy.data.curves.new(name,'CURVE')
    cu.dimensions='3D';cu.bevel_depth=thick;cu.bevel_resolution=1
    sp=cu.splines.new('POLY');sp.points.add(len(pts)-1);sp.use_cyclic_u=closed
    for i,p in enumerate(pts):
        sp.points[i].co=(*p,1)
        if radii:sp.points[i].radius=radii[i]
    cu.materials.append(m)
    return obj(name,cu)
def fb(x,y=0,z=0,oct=4):
    return noise.fractal(Vector((x,y,z)),.93,2.05,oct,noise_basis='PERLIN_ORIGINAL')
class Brush:
    def __init__(self):self.v=[];self.f=[];self.c=[]
    def vert(self,p,c):
        self.v.append(p);self.c.append(val(c));return len(self.v)-1
    def face(self,*idx):self.f.append(idx)
    def surf(self,start,w,h,wrap=False,flip=False):
        for j in range(h-1):
            for i in range(w if wrap else w-1):
                a=start+j*w+i;b=start+j*w+(i+1)%w
                self.face(*((b,a,a+w,b+w) if flip else (a,b,b+w,a+w)))
    def done(self,name,m=None,smooth=False):
        return mesh(name,self.v,self.f,m or palette(),self.c,smooth)
def lerp(a,b,t):return a+(b-a)*t
def sat(v):return min(1,max(0,v))

def compositing():
    t=bpy.data.node_groups.new('Asterwind • noon light','CompositorNodeTree')
    scene.compositing_node_group=t
    t.interface.new_socket(name='Image',in_out='OUTPUT',socket_type='NodeSocketColor')
    def effect(kind,x,source=None,**values):
        n=t.nodes.new('CompositorNode'+kind if kind else 'NodeGroupOutput')
        n.location=(x,0)
        if source:t.links.new(source.outputs[0],n.inputs[0])
        for k,v in values.items():n.inputs[k].default_value=v
        return n
    rl=effect('RLayers',-760)
    gl=effect('Glare',-470,rl,Type='Fog Glow',Quality='High',Threshold=.95,Smoothness=.17,Strength=.24,Size=.56,Tint=(1.,.93,.78,1))
    cs=effect('BrightContrast',-175,gl,Brightness=.55,Contrast=3.4)
    effect('',90,cs)
