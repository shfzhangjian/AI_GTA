"""Frostlight • Snow keeper and two emperor penguin chicks.
blender -b --factory-startup -P art/mascot.py -- --render
"""
import bpy, bmesh
from mathutils import Vector, Euler
from math import pi, tau, sin, cos, sqrt, atan2, radians
from pathlib import Path
import numpy as np
import json, struct, sys
from functools import lru_cache
if not bpy.app.background:
    raise RuntimeError("Use a fresh background instance of Blender")
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
root=Path(__file__).resolve().parents[1]
model=root/'public/models/mascot.glb'
model.parent.mkdir(exist_ok=True,parents=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'

def knit_texture():
    """Generate a seamless stockinette fabric swatch in Blender."""
    n=384
    y,x=np.mgrid[:n,:n]*8/n
    def stitch(x,y,s):
        X=x+.18*s+s*.175*y
        cord=np.exp(-(X/.127)**2-(y/.65)**4)
        twist=(.91+.09*np.sin((X*3-y*6)*tau))
        return cord*twist
    swatch=np.zeros_like(x)
    for i in (-1,0,1):
        for j in (-1,0,1):
            for s in [-1,1]:
                swatch=np.maximum(swatch,stitch((x%1)-.5+i,(y%1)-.5+j,s))
    value=np.clip(.596+.394*swatch+.025*np.random.default_rng(81).standard_normal(x.shape),0,1)
    rgba=np.stack([value]*3+[np.ones_like(x)],2)
    image=bpy.data.images.new('T_Stockinette',width=n,height=n,alpha=False)
    image.pixels.foreach_set(np.float32(rgba.ravel()))
    image.update()
    image.pack()
    return image

mats=[]
def material(name, roughness, emission, texture=None):
    m=bpy.data.materials.new('M_'+name)
    m.use_backface_culling=True
    nt=m.node_tree
    bs=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
    bs.inputs['Roughness'].default_value=roughness
    bs.inputs['Emission Color'].default_value=(*emission,1)
    bs.inputs['Emission Strength'].default_value=1
    paint=nt.nodes.new('ShaderNodeVertexColor')
    paint.layer_name='Color'
    paint.location=(-880,186)
    color=paint.outputs['Color']
    if texture:
        tex=nt.nodes.new('ShaderNodeTexImage')
        tex.image=texture
        tex.location=(-880,-58)
        mix=nt.nodes.new('ShaderNodeMixRGB')
        mix.blend_type='MULTIPLY'
        mix.inputs[0].default_value=1
        mix.location=(-468,136)
        nt.links.new(color,mix.inputs[2])
        nt.links.new(tex.outputs['Color'],mix.inputs[1])
        color=mix.outputs[0]
    nt.links.new(color,bs.inputs['Base Color'])
    mats.append(m)
    return len(mats)-1

SNOW=material('FreshSnow',.76,(.108,.138,.195))
SATIN=material('Enamel',.28,(.006,.006,.012))
WOOL=material('ChunkyKnit',.91,(.071,.004,.009),knit_texture())
GLOW=material('Stars',.38,(.64,.38,.091))
WHITE,CREAM,ICE,SHADOW='fbffff','fff3d5','d6ebfb','82b6e7'
BLUE,NAVY,EYE='25478b','112240','090f27'
RED,CHERRY,ROSE,PINK='ff2542','af0e35','f55a65','ff8993'
YELLOW,ORANGE,BRONZE='ffb728','ff6c1c','ca4817'
OCEAN,TURQ='166283','1ed7c9'
BARK,WOOD='522637','904132'
V=Vector

@lru_cache(None)
def rgb(c):
    return tuple((int(c[i:i+2],16)/255)**2.2 for i in (0,2,4))
def blend(a,b,t):
    if isinstance(a,str): a=rgb(a)
    if isinstance(b,str): b=rgb(b)
    return tuple(s+(q-s)*t for s,q in zip(a,b))

verts,faces,colors,material_ids,uvs=[],[],[],[],[]
def shell(n,steps,point,mat=SATIN,tiles=1,wrap=False):
    # Horizontal loops, with an optional return to the base for tubular knits.
    def out(ids,uv):
        faces.append(ids)
        material_ids.append(mat)
        uvs.extend(uv)
    base=len(verts)
    for k in range(steps):
        for j in range(n):
            p,c,t=point(tau*j/n,k)
            verts.append(tuple(p))
            colors.append((*(rgb(c) if isinstance(c,str) else c),1))
        if k==0 and not wrap:
            out(tuple(base+j for j in reversed(range(n))),[(.5+.5*sin(tau*j/n),.5-.5*cos(tau*j/n)) for j in reversed(range(n))])
        if k==steps-1 and not wrap:
            out(tuple(base+k*n+j for j in range(n)),[(.5+.5*sin(tau*j/n),.5-.5*cos(tau*j/n)) for j in range(n)])
            break
        for j in range(n):
            m=base+k*n
            h=base+(k+1)%steps*n
            v0,v1=t,point(tau*j/n,(k+1)%steps)[2]
            u0,u1=tiles*j/n,tiles*(j+1)/n
            out((m+j,m+(j+1)%n,h+(j+1)%n,h+j),[(u0,v0),(u1,v0),(u1,v1),(u0,v1)])

def ell(center,xyz,color,mat=SATIN,n=12,m=8,angle=(0,0,0),low=None,tiling=2):
    if isinstance(xyz,(float,int)): xyz=(xyz,)*3
    p=V(center)
    R=Euler(angle).to_matrix()
    def point(a,k):
        b=(k/m-.5)*3.065
        c=blend(low,color,(1+sin(b))*.5) if low else color
        q=V((xyz[0]*cos(b)*sin(a),-xyz[1]*cos(b)*cos(a),xyz[2]*sin(b)))
        return p+R@q,c,tiling*.5*k/m
    shell(n,m+1,point,mat,tiling)

def spindle(p,q,rings,n=10,mat=SATIN,tiles=2):
    p,q=V(p),V(q)
    d=(q-p).normalized()
    e=d.orthogonal().normalized()
    f=d.cross(e)
    def point(a,k):
        t,r,c=rings[k]
        return p.lerp(q,t)+r*(e*sin(a)-f*cos(a)),c,t*tiles
    shell(n,len(rings),point,mat,tiles)
def stick(p,q,r,c,r2=None,c2=None,n=7,mat=SATIN):
    spindle(p,q,[(0,r,c),(1,r2 or r,c2 or c)],n,mat)
def arc(coords,width,c,n=6,mat=SATIN):
    ps=list(map(V,coords))
    def point(a,k):
        vec=(ps[min(k+1,len(ps)-1)]-ps[max(k-1,0)]).normalized()
        rad=V((0,-1,0)).cross(vec).normalized()
        yaw=vec.cross(rad)
        return ps[k]+width*(rad*sin(a)-yaw*cos(a)),c,k/len(ps)
    shell(n,len(ps),point,mat)

def medallion(p,r,turn=0):
    """Tiny gold enamel snowflake with a six-point outline."""
    x,y,z=p
    def pt(a,u,v,depth):
        off=r*(sin(a)*u+cos(a)*v)
        return x+cos(turn)*off+sin(turn)*r*depth,y+sin(turn)*off-cos(turn)*r*depth,z+r*(cos(a)*u-sin(a)*v)
    ell((x,y,z),(r*.194,r*.149,r*.194),CREAM,GLOW,n=8,m=4)
    for j in range(6):
        a=j*pi/3
        stick(pt(a,.052,0,.015),pt(a,.943,0,.036),r*.087,CREAM,r*.056,n=5,mat=GLOW)
        for t in (-1,1):
            stick(pt(a,.485,0,.024+.018*t),pt(a,.709,.214*t,.036+.018*t),r*.058,CREAM,n=5,mat=GLOW)

def drifts():
    # The lowest ring of the snow sculpture is level with the plaza.
    shape=[(0,1.0,SHADOW),(.061,1.042,ICE),(.193,1.02,WHITE),(.348,.896,ICE),(.48,.761,WHITE),(.578,.31,ICE)]
    def point(a,k):
        z,r,c=shape[k]
        q=r*(1+.04*sin(9*a)+.018*cos(a*6))
        return (4.138*q*sin(a),-.347-3.54*q*cos(a),z*(1+.18*cos(7*a))),c,k
    shell(52,len(shape),point,SNOW)
    for x,y,r in [(-3.429,-1.64,.47),(-3.63,-1.13,.319),(3.62,-.956,.446),(3.333,-1.817,.333),(3.39,.96,.421),(3.04,1.486,.369),(-2.922,1.904,.458),(-1.843,2.136,.269),(-1.21,-2.762,.349),(1.227,-2.768,.238),(1.512,-2.58,.358)]:
        ell((x,y,r*1.008),r,WHITE,SNOW,n=10,m=6,low=SHADOW)

def body():
    ell((0,0,2.261),(2.771,2.572,2.261),WHITE,SNOW,32,17,low=SHADOW)
    ell((0,-.023,4.624),(2.14,2.044,1.967),WHITE,SNOW,32,16,low=ICE)
    ell((0,-.071,7.391),(2.059,1.996,1.921),WHITE,SNOW,32,18,low=ICE)
    for i,(z,y) in enumerate([(3.989,-1.957),(4.992,-2.019),(2.924,-2.445)]):
        ang=[-.271,.153,.274][i]
        ell((.081,y,z),(.237,.129,.237),NAVY,SATIN,14,7,(ang,0,0),BLUE)
        ell((.081,y-.087,z+.08*ang),(.187,.079,.187),BLUE,SATIN,12,6,(ang,0,0))
        for s in (-1,1):
            ell((.081+s*.055,y-.151,z+.139*ang),(.029,.019,.034),EYE,SATIN,6,4)
    for s in (-1,1):
        a=s*.418
        # Coal eyes have enamel glints and tiny lower highlights.
        ell((s*.768,-1.881,7.558),(.264,.162,.327),EYE,SATIN,18,10,angle=(0,0,a),low=BLUE)
        ell((s*.768-.041+s*.039,-2.002-.027*s,7.649),.074,WHITE,SNOW,n=9,m=5)
        ell((s*.768+.047+s*.038,-2.005+.024*s,7.437),.034,ICE,SNOW,n=7,m=4)
        ell((s*1.255,-1.57,7.121),(.349,.084,.206),PINK,SATIN,15,7,(0,0,s*.654),ROSE)
        for j in (-1,0,1):
            ell((s*(1.269+j*.09),-1.642+j*.075,7.151),.034,CREAM,SNOW,6,4)
        arc([(s*(.571+.1*i),-1.846+.034*i,7.998+.08*sin(i*pi/4)) for i in range(5)],.041,NAVY)
    # Hand-carved tapered carrot with irregular ridges.
    spindle((0,-1.949,7.372),(.628,-3.119,7.146),[
        (0,.294,BRONZE),(.132,.284,ORANGE),(.155,.255,BRONZE),(.172,.269,ORANGE),
        (.416,.222,ORANGE),(.441,.206,BRONZE),(.463,.214,ORANGE),(.674,.161,ORANGE),
        (.706,.139,BRONZE),(.733,.144,ORANGE),(.962,.073,YELLOW),(1,.026,ORANGE)],13)
    for j in range(-4,5):
        t=j/4
        x=t*.953
        z=6.618+.408*t*t
        y=-.078-1.996*sqrt(1-(x/2.059)**2-((z-7.391)/1.921)**2)
        ell((x,y,z),(.085,.094,.107-.023*abs(t)),NAVY,SATIN,9,5)

def cap():
    rows=[
        (8.017,1.905,.0,CHERRY),(8.093,2.049,0,RED),(8.174,2.104,0,RED),
        (8.536,2.115,-.02,ROSE),(8.619,2.083,-.038,RED),(8.662,1.887,-.049,CHERRY),
        (8.703,1.928,-.06,CHERRY),(8.926,1.883,-.108,RED),
        (8.956,1.878,-.111,CREAM),(9.057,1.843,-.129,CREAM),(9.08,1.833,-.136,RED),
        (9.466,1.634,-.236,RED),(9.478,1.625,-.237,CREAM),
        (9.554,1.552,-.252,CREAM),(9.574,1.53,-.267,RED),(9.846,1.26,-.374,RED),
        (10.051,.849,-.517,CHERRY),(10.119,.426,-.598,RED),(10.139,.11,-.673,CHERRY)]
    def point(a,k):
        z,r,x,c=rows[k]
        taper=.015 if k<6 else .007
        q=r*(1+taper*cos(a*(36 if k<6 else 18)))
        return (x+q*sin(a),-.047-q*cos(a),z+q*.033*sin(a)+.084),c,2.312*(z-8.017)
    shell(108,len(rows),point,WOOL,18)
    # Nordic colourwork diamonds between two ivory bands.
    for j in range(22):
        a=j*tau/22
        def tile(v,k):
            angle=a+sin(v)*.105
            h=cos(v)*.163
            r=1.748-.446*h+(.026 if k else -.052)
            x=-.182-h*.249
            return (x+r*sin(angle),-.047-r*cos(angle),9.362+h+r*.033*sin(angle)),CREAM,k
        shell(4,2,tile,SNOW)
    p=V((-.659,-.063,10.471))
    ell(p,.561,CREAM,SNOW,19,11,low=ICE)
    for j in range(20):
        v=(j+.5)/10-1
        a=j*2.39996
        t=sqrt(1-v*v)
        ell(p+V((t*cos(a),t*sin(a),v))*.402,.208,WHITE,SNOW,8,5,low=CREAM)
    # Little enamel pin in a woven hat band.
    ell((-.961,-1.919,8.391),(.364,.119,.365),NAVY,SATIN,16,8,(0,0,-.48))
    medallion((-1.018,-2.024,8.39),.312,-.48)

def scarf():
    # A double-wrapped woollen collar with a downhill fold and two striped tails.
    rows=[(5.511,1.871,CHERRY),(5.597,2.061,RED),(5.781,2.083,ROSE),
          (5.908,2.024,CHERRY),(5.988,2.102,RED),(6.174,2.069,RED),
          (6.287,1.949,ROSE),(6.298,1.69,RED),(6.154,1.367,CHERRY)]
    def collar(a,k):
        z,r,c=rows[k]
        return (r*sin(a),-.063-r*.946*cos(a),z+.129*sin(a)+.073*cos(a*2+k*.256)),c,k*.225
    shell(46,len(rows),collar,WOOL,19)
    for j,path in enumerate([
      [(-1.299,-1.837,3.36,RED),(-1.272,-1.881,3.519,RED),(-1.266,-1.896,3.542,CREAM),
       (-1.233,-1.895,3.641,CREAM),(-1.229,-1.894,3.652,RED),(-1.208,-1.882,3.758,RED),
       (-1.2,-1.879,3.771,CREAM),(-1.182,-1.88,3.874,CREAM),(-1.18,-1.88,3.889,RED),
       (-1.108,-1.931,4.459,RED),(-1.012,-1.916,4.904,ROSE),(-.913,-1.839,5.444,RED),(-.916,-1.777,5.831,CHERRY)],
      [(-1.963,-1.254,4.172,RED),(-1.933,-1.276,4.298,RED),(-1.926,-1.278,4.309,CREAM),
       (-1.893,-1.279,4.406,CREAM),(-1.887,-1.281,4.419,RED),(-1.842,-1.291,4.546,RED),
       (-1.832,-1.294,4.564,CREAM),(-1.812,-1.298,4.663,CREAM),(-1.806,-1.303,4.678,RED),
       (-1.688,-1.427,5.069,RED),(-1.358,-1.533,5.588,CHERRY),(-1.318,-1.541,5.891,RED)]
    ]):
        def tail(a,k):
            x,y,z,c=path[k]
            return (x+.31*sin(a),y-.131*cos(a)-.162*sin(a),z),c,z*1.71
        shell(12,len(path),tail,WOOL,2)
        x,y,z,_=path[0]
        for i in range(-3,4):
            stick((x+.081*i,y-.043*i,z+.044),(x+.089*i-.05,y-.046*i-.018,z-.192-.024*cos(2*i)),.036,RED,n=6,mat=WOOL)
    ell((-1.109,-1.736,5.87),(.494,.371,.453),ROSE,WOOL,16,10,(0,0,-.5),CHERRY)
    ell((.92,-1.849,5.966),(.331,.124,.36),NAVY,SATIN,16,8,(0,0,.417))
    medallion((.968,-1.963,5.981),.306,.417)

def wave():
    # The viewer's right mitten waves, the other is stretched out to greet visitors.
    for s in (-1,1):
        elbow=V((3.047,-.31,5.231) if s>0 else (-2.867,-.319,4.887))
        wrist=V((3.69,-.477,6.437) if s>0 else (-3.712,-.699,5.349))
        stick((s*1.567,-.064,4.838),elbow,.283,BARK,.207,WOOD,11)
        ell(elbow,.217,WOOD,n=10,m=6,low=BARK)
        dv=(wrist-elbow).normalized()
        stick(elbow,wrist+dv*.131,.208,WOOD,.157,BARK,10)
        side=V((dv.z,0,-dv.x)).normalized()
        forward=side.cross(dv)
        spindle(wrist-dv*.192,wrist+dv*.29,[
            (0,.229,CHERRY),(.09,.367,RED),(.264,.374,RED),(.33,.383,CREAM),
            (.61,.399,CREAM),(.66,.391,RED),(.908,.409,RED),(1,.319,CHERRY)],20,WOOL,4)
        profile=[(.113,.258,CHERRY),(.248,.417,CHERRY),(.478,.543,RED),(.872,.572,RED),
                 (1.129,.514,RED),(1.289,.411,ROSE),(1.409,.241,RED),(1.451,.077,CHERRY)]
        def palm(a,k):
            t,r,c=profile[k]
            return wrist+t*dv+side*(r*sin(a))+forward*(.78*r*cos(a)),c,t*2
        shell(20,len(profile),palm,WOOL,5)
        thumb=wrist+.611*dv-s*side*.519
        ell(thumb,(.237,.272,.391),RED,WOOL,15,9,(0,-s*.74,0),CHERRY)
        medallion(wrist+.853*dv+.42*forward,.444)

def chick(pos,size,heading,hat):
    # A tilted head, bright beak, pear-shaped belly and posed tapered flippers.
    p=V(pos)
    rot=Euler((0,0,heading)).to_matrix()
    def local(x,y,z):
        return p+rot@V((x,y,z))*size
    def blob(x,y,z,rx,ry,rz,c,mat=SATIN,n=12,m=7,angle=0,low=None):
        ell(local(x,y,z),(rx*size,ry*size,rz*size),c,mat,n,m,(0,angle,heading),low)
    for s in (-1,1):
        blob(.284*s,-.189,.14,.347,.509,.137,YELLOW,n=10,m=5,low=ORANGE)
        for j in (-1,0,1):
            blob(.282*s+.186*j,-.586+.049*abs(j),.132,.126,.172,.082,YELLOW,n=7,m=4,low=ORANGE)
    blob(.0,0,.814,.694,.566,.807,'1e3753',n=18,m=11,low=NAVY)
    blob(.0,-.174,.806,.574,.49,.709,WHITE,SNOW,n=18,m=10,low=ICE)
    for s in (-1,1):
        a=.371 if s<0 else -.836
        if not hat: a=-a
        if s>0 and not hat:
            a=1.927
        if s<0 and hat:
            a=-2.151
        x=.534*s+.464*sin(a)
        z=1.176-.464*cos(a)
        blob(x,-.189 if z>1 else -.011,z,.189,.163,.558,'18304e',n=12,m=8,angle=-a,low=NAVY)
    blob(.0,-.032,1.666,.675,.558,.634,'273d56',n=20,m=12,low=NAVY)
    for s in (-1,1):
        blob(s*.197,-.241,1.583,.352,.384,.418,WHITE,SNOW,14,9,low=ICE)
        blob(s*.241,-.606,1.698,.084,.049,.108,EYE,n=10,m=6)
        blob(s*.241-.023,-.647,1.731,.025,.026,.025,WHITE,SNOW,n=6,m=4)
        blob(s*.391,-.529,1.509,.087,.06,.054,PINK,n=9,m=5)
    spindle(local(0,-.56,1.534),local(0,-.834,1.472),[
        (0,size*.128,ORANGE),(.24,size*.132,YELLOW),(1,size*.023,ORANGE)],9)
    if hat:
        blob(0,-.022,2.163,.623,.541,.448,YELLOW,WOOL,17,8,angle=.196,low=ORANGE)
        blob(.081,-.017,2.567,.171,.177,.189,CREAM,SNOW,n=10,m=6)
        spindle(local(0,-.016,1.923),local(0,-.016,2.09),[
            (0,size*.571,ORANGE),(.23,size*.676,YELLOW),(.81,size*.658,YELLOW),(1,size*.554,ORANGE)],20,WOOL,8)
        medallion(local(.038,-.687,2.021),.155*size)
    else:
        arc([local(.656*cos(i*pi/12),.004,1.714+.724*sin(i*pi/12)) for i in range(13)],.054*size,TURQ,n=8)
        for s in [-1,1]:
            blob(s*.669,-.023,1.729,.143,.249,.323,TURQ,WOOL,13,7,low=OCEAN)
            blob(s*.777,-.021,1.753,.064,.167,.217,CREAM,SNOW,9,6)
        spindle(local(0,-.022,1.121),local(0,-.022,1.373),[
            (0,size*.526,OCEAN),(.211,size*.662,TURQ),(.692,size*.651,TURQ),(1,size*.562,OCEAN)],21,WOOL,6)
        blob(-.294,-.569,.993,.143,.079,.372,TURQ,WOOL,11,6,angle=.277,low=OCEAN)

drifts()
body()
cap()
scarf()
wave()
chick((-2.631,-2.159,.294),.934,.207,False)
chick((2.549,-2.318,.256),.871,-.246,True)

mesh=bpy.data.meshes.new("Snowkeeper")
mesh.from_pydata(verts,[],faces)
for m in mats:
    mesh.materials.append(m)
mesh.polygons.foreach_set('material_index',np.int32(material_ids))
mesh.polygons.foreach_set('use_smooth',np.ones(len(faces),dtype=bool))
palette=mesh.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
palette.data.foreach_set('color',np.float32(colors).ravel())
mesh.color_attributes.active_color=palette
uv=mesh.uv_layers.new(name='WoolTile')
uv.data.foreach_set("uv",np.float32(uvs).ravel())
bm=bmesh.new()
bm.from_mesh(mesh)
bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4])
bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
bm.to_mesh(mesh)
bm.free()
mesh.update()
ob=bpy.data.objects.new('SM_Snowkeeper',mesh)
scene.collection.objects.link(ob)
bpy.context.view_layer.update()
print('Dimensions',tuple(ob.dimensions),'Radius',max(sqrt(x*x+y*y) for x,y,z in verts),
      'tris',sum(len(f.vertices)-2 for f in mesh.polygons))
scene.world=bpy.data.worlds.new('Winter night')
scene.world.use_nodes=True
bg=next(n for n in scene.world.node_tree.nodes if n.type=='BACKGROUND')
bg.inputs[0].default_value=(.046,.081,.201,1)
bg.inputs[1].default_value=.95
for i,(loc,power,color) in enumerate([((-7,-11,14),3.24,(1,.861,.783)),((9,-6,5),1.855,(.73,.79,1)),((3,12,9),5.1,(.59,.917,1))]):
    sun=bpy.data.lights.new('Key_'+str(i),type='SUN')
    sun.energy,sun.color,sun.angle=power,color,.261
    obj=bpy.data.objects.new(sun.name,sun)
    obj.location=loc
    obj.rotation_euler=(-V(loc)).to_track_quat('-Z','Y').to_euler()
    scene.collection.objects.link(obj)
cam=bpy.data.cameras.new('Plaza')
scene.camera=bpy.data.objects.new(cam.name,cam)
scene.collection.objects.link(scene.camera)
scene.camera.location=(3.019,-18.93,5.898)
scene.camera.rotation_euler=(V((0,-.1,5.412))-scene.camera.location).to_track_quat('-Z','Y').to_euler()
cam.lens=48
scene.render.engine='CYCLES'
scene.cycles.samples=5
scene.cycles.use_denoising=True
scene.render.resolution_x=860
scene.render.resolution_y=980
scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX'
scene.render.filepath=str(root/'qa/mascot.png')
(root/'qa').mkdir(exist_ok=True)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            sp=area.spaces.active
            sp.region_3d.view_distance=17
            sp.region_3d.view_location=(0,0,5)
            sp.region_3d.view_rotation=scene.camera.rotation_euler.to_quaternion()
            sp.shading.color_type='VERTEX'
if '--qa' in sys.argv:
    import qa_check
    print('QA',str(qa_check.run(objects=[ob.name],uv=False))[:4000])
assert bpy.ops.wm.save_as_mainfile(filepath=str(root/'art/mascot.blend'),compress=True)=={'FINISHED'}
assert bpy.ops.export_scene.gltf(filepath=str(model),export_format='GLB',export_vertex_color='ACTIVE',
    export_animations=False,export_cameras=False,export_lights=False,export_yup=True)=={'FINISHED'}
with model.open('rb') as f:
    f.seek(12)
    length,kind=struct.unpack('<II',f.read(8))
    spec=json.loads(f.read(length))
    prim=spec['meshes'][0]['primitives']
    print('GLB',model.stat().st_size,'bytes',len(prim),'primitives',len(spec.get('images',[])),'images')
    assert len(spec.get('images',[]))==1 and all('COLOR_0' in p['attributes'] for p in prim)
if '--render' in sys.argv:
    bpy.ops.render.render(write_still=True)
