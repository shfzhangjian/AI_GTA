"""Frostlight • Palace of the North Star.
Generate in Blender 5.3 with blender -b --factory-startup -P art/palace.py.
All measurements in metres. The Y-negative stairs face the plaza.
"""
import bpy, bmesh, numpy as np
from math import cos, sin, pi, sqrt, radians
from mathutils import Vector
from pathlib import Path
from functools import lru_cache
import json, struct, random, sys, os
root = Path(__file__).resolve().parents[1]
model = root / 'public/models/palace.glb'
model.parent.mkdir(parents=True, exist_ok=True)
if not bpy.app.background:
    raise RuntimeError("Build this asset with Blender in background mode.")
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
random.seed(78391)

# A single seamless, packed three-metre-high tile of cut ice.
# Both the brickwork and the mineral inclusions are generated from scratch.
def slab_texture(size=512):
    rng = np.random.default_rng(298)
    y, x = np.mgrid[:size, :size]/size
    def field(freq):
        u, v = x * freq, y * freq
        a, b = np.int32(u), np.int32(v)
        fx, fy = u-a, v-b
        fx, fy = fx*fx*(3-2*fx), fy*fy*(3-2*fy)
        vals = rng.uniform(-1, 1, (freq, freq))
        return (1-fy)*((1-fx)*vals[b,a]+fx*vals[b,(a+1)%freq])+fy*((1-fx)*vals[(b+1)%freq,a]+fx*vals[(b+1)%freq,(a+1)%freq])
    cloud = field(8)*.082 + field(16)*.058 + field(32)*.042 + field(64)*.029 + field(256)*.022
    row = np.floor(y*8).astype(int)
    dx = (x*3 + .5*(row%2) + cloud*.012) % 1
    dy = (y*8 + cloud*.04) % 1
    dist = np.minimum(np.minimum(dx, 1-dx)*2.67, np.minimum(dy, 1-dy))
    cracks = abs(field(12) + cloud*.5)
    glint = np.exp(-cracks*38)*.21
    fissure = .87 - .63*np.exp(-dist*28) + .32*np.exp(-((dist-.052)*38)**2)
    dim = rng.uniform(.86,1.03,(8,3))[row, np.int32((x*3+.5*(row%2))%3)]
    value = (cloud + fissure*dim + glint + .06*np.cos(dy*9+dx*2.3)).clip(.1,1)
    rgba = np.stack((value**1.5,value,value**.56,np.ones_like(x)),2)
    im = bpy.data.images.new("T_FrozenRiverSlabs",width=size,height=size,alpha=False)
    im.pixels.foreach_set(np.float32(rgba.ravel()))
    im.update()
    im.pack()
    return im

mats = []
def material(name, emission, rough, texture=None):
    mat = bpy.data.materials.new('M_'+name)
    mat.use_backface_culling = True
    node = mat.node_tree
    shader = next(n for n in node.nodes if n.type=='BSDF_PRINCIPLED')
    shader.inputs['Roughness'].default_value = rough
    shader.inputs['Emission Color'].default_value = (*emission,1)
    shader.inputs['Emission Strength'].default_value = 1
    source = node.nodes.new('ShaderNodeVertexColor')
    source.layer_name = 'PolarLight'
    source.location = -850,210
    color = source.outputs['Color']
    if texture:
        tex = node.nodes.new('ShaderNodeTexImage')
        tex.image = texture
        tex.location = -850,-45
        mix = node.nodes.new('ShaderNodeMixRGB')
        mix.blend_type='MULTIPLY'
        mix.inputs[0].default_value=1
        mix.location = -480,235
        node.links.new(tex.outputs['Color'],mix.inputs[1])
        node.links.new(color,mix.inputs[2])
        color = mix.outputs[0]
    node.links.new(color,shader.inputs['Base Color'])
    mats.append(mat)
    return len(mats)-1

ICE = material("CutIce", (.009,.027,.077), .24, slab_texture())
CRYSTAL = material("CarvedIce", (.011,.021,.053), .19)
LUX = material("Frost", (.23,.61,1.), .34)
AURORA = material("Orchid", (.65,.12,.61), .31)
HONEY = material("Lanterns", (1.,.41,.092), .39)
NIGHT, BLUE, SKY, TEAL, MINT = '102250','1953bc','43bdf9','14e9e6','b1ffff'
SNOW, GOLD, PEACH, VIOLET, LILAC = 'eaffff','ffb332','ffe8a3','6c3edc','f092ff'

@lru_cache(None)
def col(s):
    return tuple((int(s[i:i+2],16)/255)**2.2 for i in (0,2,4))
def tint(a, factor):
    return tuple(min(1,x*factor) for x in (col(a) if isinstance(a,str) else a))
def grad(a,b,t):
    return tuple(m*t+n*(1-t) for m,n in zip(col(b),col(a)))

verts, faces, colors, materials = [], [], [], []
def vertex(p,c):
    verts.append(tuple(p))
    colors.append((*(col(c) if isinstance(c,str) else c),1))
    return len(verts)-1
def face(idx,mat):
    faces.append(tuple(idx))
    materials.append(mat)
def bridge(a,b,mat):
    for i in range(len(a)):
        j = (i+1)%len(a)
        face((a[i],a[j],b[j],b[i]),mat)
def rings(profile, point, n, mat, sparkle=0):
    prev = None
    for k,(z,r,c,*opts) in enumerate(profile):
        row = [vertex(point(i,z,r),tint(c,1+sparkle*sin(i*13.67+k*1.814))) for i in range(n)]
        if prev is None:
            face(row[::-1],mat)
        else:
            bridge(prev,row,opts[0] if opts else mat)
        prev = row
    face(prev,opts[0] if opts else mat)

def lathe(x,y,profile,n=12,mat=CRYSTAL,phase=0,sparkle=.14):
    angles = [(i-.5)*2*pi/n+phase for i in range(n)]
    rings(profile,lambda i,z,r:(x+r*sin(angles[i]),y-r*cos(angles[i]),z),n,mat,sparkle)

def block(x,y,w,d,profile,mat=ICE,angle=0):
    # The extra radius at each height sets the corbel projection.
    def point(i,z,r):
        u = (-1 if i in (0,3) else 1)*(w/2+r)
        v = (-1 if i in (0,1) else 1)*(d/2+r)
        return x+u*cos(angle)-v*sin(angle),y+v*cos(angle)+u*sin(angle),z
    rings(profile,point,4,mat,.12)
def box(x,y,z,w,d,h,c,c2=None,mat=CRYSTAL,angle=0):
    block(x,y,w,d,[(z,0,c),(z+h,0,c2 or c)],mat,angle)
def radial(x,y,r,a):
    return x+r*sin(a),y-r*cos(a)
def wand(p,q,r,c,mat=CRYSTAL,r2=None,c2=None,n=5):
    p,q=Vector(p),Vector(q)
    direction=(q-p).normalized()
    e=direction.orthogonal().normalized()
    f=direction.cross(e)
    def point(i,z,rad):
        a=i*2*pi/n
        return p.lerp(q,z)+rad*(e*cos(a)+f*sin(a))
    rings([(0,r,c),(1,r2 or r,c2 or c)],point,n,mat)

def panel(x,y,z,shape,a,depth,mat,border,top):
    # Sculpted panels made in a local tangent plane, pointing outwards.
    s,c=sin(a),cos(a)
    def point(i,d,r):
        u,h=shape[i]
        return x+u*c+d*s,y+u*s-d*c,z+h
    rings([(-.039,0,border),(depth,0,top)],point,len(shape),mat)
def arch(x,y,z,a,w,h,depth,mat,low,high):
    hw = w/2
    rise = min(.84*w,h*.62)
    path = [(-hw,0),(hw,0),(hw,h-rise),(.89*hw,h-rise*.63),(.56*hw,h-rise*.31),(0,h),(-.56*hw,h-rise*.31),(-.89*hw,h-rise*.63),(-hw,h-rise)]
    panel(x,y,z,path,a,depth,mat,low,high)

def window(x,y,z,a,w,h,kind=0):
    # Stepped archivolt, luminous inset, central mullion, transom.
    def layer(dw,dz,dh,dist,mat,shade):
        arch(*radial(x,y,dist-.035,a),z+dz,a,w*dw,h*dh,.035,mat,NIGHT,shade)
    arch(x,y,z,a,w,h,.071,CRYSTAL,SKY,MINT if kind!=1 else LILAC)
    layer(.859,.036*h,.897,.131,CRYSTAL,NIGHT)
    if kind==0: glow,cc=HONEY,GOLD
    elif kind==1: glow,cc=AURORA,LILAC
    else: glow,cc=LUX,TEAL
    layer(.64,.088*h,.75,.194,glow,cc)
    if w > .73:
        box(*radial(x,y,.203,a),z+.061*h,.064,.073,.686*h,NIGHT,BLUE,angle=a)
        box(*radial(x,y,.213,a),z+.504*h,.656*w,.059,.06,BLUE,angle=a)
        box(*radial(x,y,.152,a),z-.035,w*1.15,.361,.14,SKY,SNOW,angle=a)

def star(x,y,z,scale,angle=0):
    # Carved northern star with six longer rays and six shorter ones.
    s,c=sin(angle),cos(angle)
    def pt(u,v,d):
        return x+scale*(u*c+d*s),y+scale*(u*s-d*c),z+scale*v
    top = vertex(pt(0,0,.28),SNOW)
    back = vertex(pt(0,0,-.24),BLUE)
    outer = []
    for i in range(24):
        a = i*pi/12
        r = (1,.29,.66,.29)[i%4]
        outer.append(vertex(pt(r*sin(a),r*cos(a),0),MINT if i%2 else PEACH))
    for i,p in enumerate(outer):
        q=outer[(i+1)%24]
        face((top,q,p),HONEY if i%2 else LUX)
        face((back,p,q),HONEY)

def cupola(x,y,z,r,h,kind=0,n=12):
    # Twelve-sided onion cap with raised ribs and a faceted lantern.
    low,mid,high = [(BLUE,'125eed',TEAL),(VIOLET,'aa58ef',LILAC),(BLUE,'24b1f1',MINT)][kind]
    shape = [(-.025,.64,NIGHT),(.046,.70,low),(.13,.95,mid),(.218,1,high),(.294,.934,mid),(.45,.54,low),(.59,.27,mid),(.73,.092,high),(.815,.059,SNOW)]
    lathe(x,y,[(z+t*h,r*f,color) for t,f,color in shape],n)
    # Follow the cap profile with a continuous raised arris at every edge.
    for i in range(n):
        a=(i-.5)*2*pi/n
        prev=None
        for j,(t,f,color) in enumerate(shape):
            width=r*(.022 if t<.45 else .013)
            row = []
            for off,extrude in ((-width,-.015),(width,-.015),(0,width*1.7)):
                xx,yy=radial(x,y,r*f+extrude,a)
                shift=.018 if j==0 else (-.018 if j==len(shape)-1 else 0)
                row.append(vertex((xx+off*cos(a),yy+off*sin(a),z+t*h+shift),SNOW if off==0 else SKY))
            if prev is not None: bridge(prev,row,LUX if i%3==0 else CRYSTAL)
            else: face(row[::-1],CRYSTAL)
            prev=row
        face(prev,CRYSTAL)
    lathe(x,y,[(z+.79*h,.061*r,TEAL),(z+.83*h,.114*r,SNOW),(z+.872*h,.053*r,GOLD,HONEY),(z+.982*h,.011,PEACH,HONEY)],8)
    if h>6:
        star(x,y,z+.974*h,r*.175)

def tower(x,y,r,z,h,roof,kind,n=12,grand=False):
    # The shaft, stepped gallery, snow lip and lantern drum share one shell.
    u = r/3
    band = AURORA if kind==1 else LUX
    light = LILAC if kind==1 else MINT
    dark = VIOLET if kind==1 else BLUE
    shaft = h-5.18*u-z
    lathe(x,y,[
        (z,r*1.062,NIGHT),(z+.32*u,r*1.062,BLUE),(z+.59*u,r,TEAL),
        (z+shaft*.32,r,dark),(z+shaft*.51,r,SKY),(z+shaft*.79,r,dark),
        (h-5.18*u,r,SKY),(h-5.07*u,r*1.034,MINT,CRYSTAL),
        (h-4.89*u,r*1.034,light,band),(h-4.71*u,r,BLUE,CRYSTAL),
        (h-3.36*u,r,light),(h-2.17*u,r,dark),
        (h-1.88*u,1.096*r,SKY,CRYSTAL),(h-1.72*u,1.096*r,light,band),
        (h-1.57*u,1.143*r,SKY,CRYSTAL),(h-1.44*u,1.143*r,SNOW,CRYSTAL),
        (h-1.39*u,.694*r,MINT,CRYSTAL),(h-.21*u,.694*r,GOLD,HONEY),
        (h-.174*u,.868*r,NIGHT,CRYSTAL),(h-.045*u,.868*r,light,band),
        (h,.804*r,SNOW,CRYSTAL)],n,ICE,sparkle=.37)
    for i in range(n):
        a = i*2*pi/n
        if i%2==0 or grand:
            window(*radial(x,y,r*cos(pi/n),a),h-4.553*u,a,r*.345,2.19*u,0 if i%3 else kind)
        a -= pi/n
        xx,yy=radial(x,y,.696*r,a)
        lathe(xx,yy,[(h-1.46*u,.151*u,BLUE),(h-1.28*u,.128*u,SKY),(h-.32*u,.088*u,light),(h-.16*u,.157*u,SNOW)],5)
        xx,yy=radial(x,y,.991*r,a)
        lathe(xx,yy,[(h-1.5*u,.24*u,TEAL),(h-1.11*u,.24*u,SKY),(h-.988*u,.222*u,SNOW),(h-(.26 if i%2 else .69)*u,.012,light)],5)
        # Vertical carved ribs taper toward the parapet.
        if i%2 or grand:
            xx,yy=radial(x,y,.98*r,a)
            lathe(xx,yy,[(z+.228*u,.19*u,BLUE),(z+.65*u,.157*u,light),(h-5.25*u,.079*u,BLUE),(h-4.99*u,.141*u,SKY),(h-2.16*u,.109*u,light),(h-1.84*u,.192*u,SNOW)],5)
        if not grand and h>14 and z<1 and r>1.85 and i%2==0:
            window(*radial(x,y,r*cos(pi/n),a+pi/n),2.28,a+pi/n,.451*r,3.96,2)
    cupola(x,y,h,r*.94,roof,kind,n)

def curtain():
    # Inner foundation slab supports the rear elevations and side turrets.
    block(0,1.03,46.98,11.44,[(0,.38,NIGHT),(.26,.38,SKY),(.43,.29,MINT),(.52,.051,SNOW)])
    for sign in [-1,1]:
        block(sign*14.32,1.25,17.33,10.4,[
            (.06,.04,BLUE),(.69,.04,TEAL),(.86,.12,SKY,CRYSTAL),(.98,.12,MINT,LUX),
            (1.21,0,BLUE),(2.78,0,SKY),(4.01,0,'316ace'),(5.46,0,VIOLET),(6.62,0,SKY),
            (6.76,.19,SNOW,CRYSTAL),(6.97,.222,MINT,LUX),(7.05,.37,SKY),(7.27,.37,TEAL),
            (7.54,.21,BLUE),(7.6,.286,SKY),(7.76,.286,SNOW,CRYSTAL)],ICE)
        for i in range(11):
            x=sign*(7.47+1.429*i)
            for s in (-1,1):
                y=1.25+4.99*s
                block(x,y,.921,.82,[(7.678,.028,SKY),(8.24,.024,BLUE),(8.36,.071,MINT),(8.441,-.014,SNOW)],CRYSTAL)
        for i,x in enumerate([9.12,11.46,13.8,16.14,18.48]):
            window(x*sign,-3.95,1.757,0,1.61,4.37,[0,2,1,2,0][i])
            if i in (1,2,3):
                window(x*sign,6.45,1.757,pi,1.61,4.37,[0,1,0,2,0][i])
        for x in [10.306,17.306]:
            block(x*sign,-4.08,.69,.92,[
                (.3,.18,NIGHT),(.731,.18,SKY),(1.11,0,TEAL),(5.66,-.11,BLUE),
                (6.27,.025,MINT),(6.54,.043,SKY),(6.661,.013,SNOW)],ICE)
            box(sign*x,-4.571,1.155,.108,.247,5.22,MINT,mat=LUX)
        for j in range(3):
            window(sign*22.985,1.28+j*1.88,1.79,sign*pi/2,1.26,4.16,j)
        # Sawn crystal pendants hang below the snow cornice.
        for j in range(46):
            xx=sign*(7.61+j*.281)
            length=random.uniform(.15,.79)
            lathe(xx,-4.191,[(6.964-length,.006,SKY),(6.829,.097,MINT),(7.097,.112,SNOW)],4)

def rosette(x,y,z,r,a):
    # Faceted, bossed rose window and a luminous snow crystal motif.
    s,c=sin(a),cos(a)
    def pt(u,v,d):
        return x+u*c+d*s,y+u*s-d*c,z+v
    def disc(d1,d2,radius,color,mat):
        wand(pt(0,0,d1),pt(0,0,d2),radius,color,mat,n=24)
    disc(-.094,.103,r,SKY,CRYSTAL)
    disc(.075,.152,r*.936,SNOW,LUX)
    disc(.108,.19,r*.859,VIOLET,CRYSTAL)
    disc(.156,.216,r*.805,NIGHT,CRYSTAL)
    for i in range(6):
        alpha=i*pi/3
        u,v=sin(alpha),cos(alpha)
        def ray(long,wide,depth):
            return pt((u*long+v*wide)*r,(v*long-u*wide)*r,depth)
        wand(ray(.09,0,.234),ray(.756,0,.231),r*.036,MINT,LUX)
        for sign in [-1,1]:
            wand(ray(.38,0,.246),ray(.594,sign*.188,.237),r*.031,SNOW,LUX)
        b=alpha+pi/6
        wand(pt(sin(b)*r*.64,cos(b)*r*.64,.194),pt(sin(b)*r*.64,cos(b)*r*.64,.264),r*.067,PEACH,HONEY,n=6)
    star(*radial(x,y,.283,a),z,r*.363,a)

def gateway():
    block(0,.73,12.82,11.86,[
        (.12,.159,SKY),(1.484,.159,TEAL),(1.731,0,BLUE),(4.42,0,VIOLET),(7.34,0,SKY),
        (9.27,0,BLUE),(11.33,0,'25bbdd'),(13.35,0,BLUE),
        (13.52,.224,SKY,CRYSTAL),(13.713,.224,MINT,LUX),(13.87,.378,SKY),(14.1,.378,MINT),
        (14.25,.348,SNOW,CRYSTAL)],ICE)
    # A carved portal flanked by freestanding ice shafts.
    layers=[
        (7.67,8.16,.287,SKY,ICE),(7.138,7.88,.375,SNOW,LUX),
        (6.774,7.641,.489,BLUE,CRYSTAL),(6.29,7.324,.568,LILAC,AURORA),
        (6.1,7.13,.637,'222962',CRYSTAL),(5.533,6.85,.719,SKY,CRYSTAL),
        (5.17,6.62,.774,MINT,LUX),(4.879,6.43,.833,NIGHT,CRYSTAL)]
    for i,(w,h,d,c,m) in enumerate(layers):
        arch(0,-5.207-.079*i,1.465+.006*i,0,w,h,d-.079*i,m,BLUE,c)
    for sign in (-1,1):
        x=sign*4.39
        block(x,-5.37,1,.739,[
            (.25,.34,NIGHT),(.85,.34,TEAL),(1.871,.24,SKY),(2.09,.105,MINT),
            (2.38,.018,BLUE),(8.94,.018,SKY),(10.813,.018,BLUE),
            (11,.143,TEAL),(11.21,.192,SNOW),(11.32,.192,MINT,LUX),
            (11.65,.028,BLUE),(12.19,.028,MINT),(12.36,.11,SNOW),(15.71,-.34,TEAL)],ICE)
        box(x,-5.758,2.184,.182,.216,8.861,TEAL,SNOW,LUX)
        lathe(x,-5.37,[(15.63,.11,MINT),(15.92,.192,PEACH),(16.296,.018,SNOW)],6,HONEY)
        xx=sign*3.498
        lathe(xx,-5.561,[(1.01,.569,BLUE),(1.86,.549,SKY),(2.104,.426,SNOW),
                             (2.403,.312,TEAL),(5.413,.309,BLUE),(5.74,.418,MINT),(5.902,.441,SNOW)],8)
        # Gilded door panels and latticework.
        xx=sign*1.121
        arch(xx,-5.999,1.689,0,2.048,4.844,.128,HONEY,NIGHT,GOLD)
        arch(xx,-6.099,1.791,0,1.863,4.512,.092,CRYSTAL,SKY,'313e87')
        arch(xx,-6.168,1.884,0,1.557,4.081,.087,HONEY,GOLD,PEACH)
        for i in (-1,0,1):
            box(xx+.381*i,-6.288,1.871,.082,.111,3.38-(.162 if i else 0),NIGHT,SKY)
        for j in range(3):
            box(xx,-6.279,1.869+j*1.097,1.672,.124,.094,BLUE,NIGHT)
        for i in (-1,1):
            wand((xx+i*.711,-6.301,4.04),(xx,-6.298,5.811),.055,BLUE)
        wand((xx-.65*sign,-6.411,2.697),(xx-.65*sign,-6.411,3.143),.067,PEACH,HONEY)
        for j in (2.692,3.15):
            wand((xx-.65*sign,-6.232,j),(xx-.65*sign,-6.421,j),.087,PEACH,HONEY)
    rosette(0,-6.022,6.736,.93,0)
    rosette(0,-5.2,11.622,1.831,0)
    rosette(0,6.66,8.938,2.18,pi)
    for sign in [-1,1]:
        for j in range(3):
            window(sign*(1.047+j*1.928),6.66,1.942,pi,1.37,4.01,1 if j==1 else 0)
        window(sign*4.399,6.66,7.159,pi,1.607,4.63,2)
    for i in range(-5,6):
        x=i*1.149
        for sign in [-1,1]:
            h=14.878+(5-abs(i))*.203
            block(x,.73+sign*5.689,.84,.884,[(14.16,.018,SKY),(h,0,BLUE),(h+.124,.066,MINT),(h+.238,.025,SNOW)],CRYSTAL)
            if abs(i)%2==0:
                lathe(x,.73+sign*5.689,[(h+.151,.321,TEAL),(h+.532,.218,MINT),(h+1.572,.011,SNOW)],5)

def steps():
    # Ten 165 mm rises, 345 mm treads, sloping ice handrails.
    for i in range(10):
        y=-9.984+i*.345
        d=(.36 if i<9 else 1.77)
        box(0,y+d/2,.001+i*.165 if i else 0,7.337-i*.08,d,.168,BLUE,TEAL,ICE)
        box(0,y+.043,.153+i*.165,7.359-i*.08,.111,.032,SNOW,mat=LUX)
    for sign in [-1,1]:
        def point(t,dz):
            return sign*(3.956-.466*t),-9.46+3.335*t,.762+t*1.604+dz
        for j in range(4):
            t=j/3
            x,y,z=point(t,0)
            lathe(x,y,[(.024+.41*t,.371,SKY),(z-.128,.293,BLUE),(z+.044,.386,SNOW)],8)
            if j in (0,3):
                lathe(x,y,[(z+.005,.278,BLUE),(z+.278,.377,GOLD,HONEY),(z+.71,.291,PEACH,HONEY),
                           (z+.782,.386,SKY),(z+.957,.097,TEAL),(z+1.169,.034,SNOW)],8)
        wand(point(0,0),point(1,0),.121,MINT,LUX)
        wand(point(0,-.283),point(1,-.283),.083,SKY)
    box(0,-6.056,.102,6.60,1.921,1.544,'1a55c8',MINT,ICE)

curtain()
gateway()
steps()
tower(0,1.24,4.613,13.74,25.52,12.87,0,16,True)
for s in (-1,1):
    tower(s*6.459,-3.994,1.896,.074,14.61,6.102,0,10)
    tower(s*9.237,5.667,2.169,.095,17.84,6.983,2,10)
    tower(s*14.038,.397,3.421,.135,18.794,9.476,1,12)
    tower(s*22.745,-2.216,2.712,.031,12.585,6.269,2,10)
    tower(s*19.926,5.221,2.161,.197,10.858,4.932,0,10)

mesh = bpy.data.meshes.new("Palace_Masonry")
mesh.from_pydata(verts,[],faces)
for mat in mats:
    mesh.materials.append(mat)
mesh.polygons.foreach_set('material_index',np.int32(materials))
palette=mesh.color_attributes.new(name='PolarLight',type='FLOAT_COLOR',domain='POINT')
palette.data.foreach_set('color',np.float32(colors).ravel())
mesh.color_attributes.active_color = palette
# Maintain flat-shaded ice facets. Only flat caps and wall panels need triangulation.
bm = bmesh.new()
bm.from_mesh(mesh)
bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4])
bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
bm.to_mesh(mesh)
bm.free()
mesh.update()
# World-space box UV projection, deliberately tiled through masonry and tower bands.
uv = mesh.uv_layers.new(name='IceBlockTiles')
uvs = np.zeros((len(mesh.loops),2),np.float32)
for p in mesh.polygons:
    axis = max(range(3),key=lambda i:abs(p.normal[i]))
    for i in p.loop_indices:
        v=mesh.vertices[mesh.loops[i].vertex_index].co
        uvs[i]=(v[1 if axis==0 else 0]/3.64,v[1 if axis==2 else 2]/3.64)
uv.data.foreach_set("uv",uvs.ravel())
ob=bpy.data.objects.new("SM_NorthStar",mesh)
scene.collection.objects.link(ob)
bpy.context.view_layer.update()
print("North Star dimensions in meters",tuple(ob.dimensions),"tris",sum(len(p.vertices)-2 for p in mesh.polygons))

# Studio lighting stays in the Blender source, excluded from the real-time model.
scene.world=bpy.data.worlds.new("Polar night")
scene.world.use_nodes=True
bg=next(n for n in scene.world.node_tree.nodes if n.type=='BACKGROUND')
bg.inputs[0].default_value=(.033,.061,.171,1)
bg.inputs[1].default_value=.92
for i,(loc,energy,color) in enumerate([((-14,-15,22),3.15,(.71,.9,1)),((17,-14,5),2.33,(.78,.51,.97)),((7,21,7),3.8,(.3,.8,1))]):
    sun=bpy.data.lights.new('Rim_'+str(i),type='SUN')
    sun.energy,sun.color,sun.angle=energy,color,.21
    obj=bpy.data.objects.new(sun.name,sun)
    obj.location=loc
    obj.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    scene.collection.objects.link(obj)
cam=bpy.data.cameras.new("Plaza")
scene.camera=bpy.data.objects.new(cam.name,cam)
scene.collection.objects.link(scene.camera)
scene.camera.location=(15,-66,10)
scene.camera.rotation_euler=(Vector((0,0,18))-scene.camera.location).to_track_quat('-Z','Y').to_euler()
cam.lens=38
scene.render.engine='CYCLES'
scene.cycles.samples=4
scene.cycles.use_denoising=True
scene.render.resolution_x=1080
scene.render.resolution_y=810
scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX'
scene.render.filepath=str(root/'qa/palace.png')
(root/'qa').mkdir(exist_ok=True)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            sp=area.spaces.active
            sp.region_3d.view_distance=65
            sp.region_3d.view_location=(0,0,16)
            sp.region_3d.view_rotation=scene.camera.rotation_euler.to_quaternion()
            sp.shading.color_type='VERTEX'

if '--qa' in sys.argv:
    import qa_check
    report=qa_check.run(objects=[ob.name],uv=False)
    print("QA",str(report)[:4000])
assert bpy.ops.wm.save_as_mainfile(filepath=str(root/'art/palace.blend'),compress=True)=={'FINISHED'}
assert bpy.ops.export_scene.gltf(filepath=str(model),export_format='GLB',export_vertex_color='ACTIVE',export_animations=False,
                                 export_lights=False,export_cameras=False,export_yup=True)=={'FINISHED'}
with model.open('rb') as f:
    f.seek(12)
    length,kind=struct.unpack('<II',f.read(8))
    spec=json.loads(f.read(length))
    prim=spec['meshes'][0]['primitives']
    print('GLB',model.stat().st_size,'bytes',len(prim),'primitives',len(spec.get('images',[])),'images')
    print(json.dumps(spec['materials'],indent=1))
    print('Attrs',[p['attributes'] for p in prim])
    assert len(spec.get('images',[]))==1 and all('COLOR_0' in p['attributes'] for p in prim)
if '--render' in sys.argv:
    bpy.ops.render.render(write_still=True)
