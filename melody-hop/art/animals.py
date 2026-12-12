"""
Sugar Beat runners. In Blender, run this script to rebuild the three articulated
toys, save an editable studio scene and export the web-ready GLB.
Headless: blender --background --factory-startup --python animals.py
Set RENDER_ANIMALS to a PNG filename to make a turntable proof.
"""
from pathlib import Path
from math import pi, sin, cos, copysign, radians, sqrt
import os
import bpy
from mathutils import Vector as V, Matrix as M

BASE = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = 12
scene.cycles.use_denoising = True
scene.view_settings.view_transform = 'Khronos PBR Neutral'
scene.render.resolution_x = 1560
scene.render.resolution_y = 700
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.world = bpy.data.worlds.new('Pastel Studio')
scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs[0].default_value = (.85,.88,1,1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value = .7

def lin(v):
    return v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4

def paint(name,h,rough=.49,metal=.0,glow=.0):
    mat=bpy.data.materials.new(name)
    mat.use_nodes=True
    color=tuple(lin(int(h[i:i+2],16)/255.) for i in (0,2,4))+(1,)
    mat.diffuse_color=color
    mat.roughness=rough
    mat.metallic=metal
    mat.use_backface_culling=True
    n=mat.node_tree.nodes.get("Principled BSDF")
    n.inputs["Base Color"].default_value=color
    n.inputs["Roughness"].default_value=rough
    n.inputs["Metallic"].default_value=metal
    if glow:
        n.inputs["Emission Color"].default_value=color
        n.inputs["Emission Strength"].default_value=glow
    return mat

cream=paint("Cream","fff9e8")
white=paint("Pearl","fffdff",.3,0,.12)
dark=paint("Espresso","421e38",.49)
eye=paint("Grape","27152d",.25)
iris=paint("Iris","6e3955",.46)
rose=paint("Rose","ff7895",.43)
pink=paint("Peach","ff9caf",.55)
tongue=paint("Tongue","ff667a")
custard=paint("Golden","ffbc31",.32,.05)
gold=paint("Honey","ffdf48",.28,0,.09)
amber=paint("Apricot","ff8836",.41)
violet=paint("Felt","5d3cb3",.56)
lilac=paint("Candy","dfc9ff",.37)
cyan=paint("Pulse","64fff1",.3,0,.08)
strawberry=paint("Cherry","fc527d",.35)
def rot(ax,angle):
    return M.Rotation(radians(angle),3,ax)
def power(v,n):
    return copysign(abs(v)**n,v)
id3=M.Identity(3)
tau=2*pi
# Model in Blender world coordinates, then shift each part back into its pivot.
class Part:
    def __init__(self,name,center=(0,0,0),parent=None):
        self.pivot=V(center)
        self.obj=bpy.data.objects.new(name+"_"+kind if parent else name,None)
        self.obj.empty_display_size=.06
        self.obj.empty_display_type='SPHERE'
        col.objects.link(self.obj)
        if parent:
            self.obj.parent=parent.obj
            self.obj.location=self.pivot-parent.pivot
        self.bins={}
        parts.append(self)
    def geom(self,mat,verts,faces):
        if mat not in self.bins: self.bins[mat]=[[],[]]
        v,f=self.bins[mat]
        off=len(v)
        v.extend([p-self.pivot for p in verts])
        f.extend([tuple(x+off for x in poly) for poly in faces])
    def bake(self):
        # One buffer per material in each pivot; same-color details share draw calls.
        tris=0
        for mat,(v,f) in self.bins.items():
            nm="Vinyl_"+self.obj.name+"_"+mat.name
            me=bpy.data.meshes.new(nm)
            me.from_pydata(v,[],f)
            me.materials.append(mat)
            me.update()
            me.polygons.foreach_set("use_smooth",[True]*len(f))
            obj=bpy.data.objects.new(nm,me)
            col.objects.link(obj)
            obj.parent=self.obj
            tris+=sum(len(face)-2 for face in f)
        return tris

def rings(o,mat,sections):
    v=[]
    f=[]
    prev=[]
    for r in sections:
        off=len(v)
        v.extend(r)
        cur=list(range(off,len(v)))
        if prev:
            n=max(len(prev),len(cur))
            for i in range(n):
                j=(i+1)%n
                if len(prev)==1: f.append((prev[0],cur[j],cur[i]))
                elif len(cur)==1: f.append((prev[i],prev[j],cur[0]))
                else: f.append((prev[i],prev[j],cur[j],cur[i]))
        prev=cur
    o.geom(mat,v,f)

def ball(o,mat,p,s,r=id3,n=16,m=10,shape=(1,1),bend=None):
    if isinstance(s,(int,float)): s=(s,s,s)
    p=V(p)
    g=[]
    for j in range(m+1):
        theta=pi*(j/m-.5)
        rad=power(cos(theta),shape[0]) if j and j<m else 0.
        z=power(sin(theta),shape[0])
        row=[]
        for i in range(n if rad else 1):
            a=i*tau/n
            x=power(cos(a),shape[1])*rad
            y=power(sin(a),shape[1])*rad
            xyz=bend(x,y,z) if bend else (x,y,z)
            row.append(p + r @ V([xyz[k]*s[k] for k in range(3)]))
        g.append(row)
    rings(o,mat,g)

def tube(o,mat,path,radius=.01,n=8,caps=True):
    ps=[V(v) for v in path]
    sections=[]
    for k,p in enumerate(ps):
        w=(ps[min(k+1,len(ps)-1)]-ps[max(k-1,0)]).normalized()
        d=V((0,1,0)) if not k else u
        u=(d-(w.dot(d))*w).normalized()
        if u.length<.5: u=w.orthogonal().normalized()
        v=w.cross(u)
        sections.append([p+radius*(u*cos(tau*i/n)+v*sin(tau*i/n)) for i in range(n)])
    if caps:
        sections=[[ps[0]]] + sections + [[ps[-1]]]
    rings(o,mat,sections)
    if caps:
        for p in (ps[0],ps[-1]): ball(o,mat,p,radius,n=8,m=5)

def bez(a,b,c,l=9):
    return [(1-t/l)**2*V(a)+2*(t/l)*(1-t/l)*V(b)+(t/l)**2*V(c) for t in range(l+1)]

def star(o,mat,p,size,rotation=id3):
    # Rounded points, beveled sides & a softly domed front.
    ps=[]
    for i in range(10):
        a=pi/2+tau*i/10
        k=1.135 if not i%2 else .594
        ps.append(V((k*cos(a),0,k*sin(a))))
    outline=[]
    for i,b in enumerate(ps):
        k=.31 if not i%2 else .19
        outline.extend(bez(b.lerp(ps[i-1],k),b,b.lerp(ps[(i+1)%10],k),4 if not i%2 else 2))
    rings(o,mat,[[V(p)+rotation@ (size*(x*q+V((0,-z,0)))) for q in (outline if x else outline[:1])]
         for x,z in ((0,-.22),(.82,-.16),(.98,-.08),(1,.01),(.95,.14),(.79,.235),(.48,.299),(0,.34))])

def arch(o,mat,c,ra,rb,angle,rad,n=30):
    pts=[]
    for j in range(n+1):
        a=radians(angle+(180-2*angle)*j/n)
        pts.append((c[0]+ra*cos(a),c[1],c[2]+rb*sin(a)))
    tube(o,mat,pts,rad,10)

# Positive X is the animal's own left.
palette={
 "Bunny": ("fff9f5", "27d9cd", "ff91af", "9470ff", "0998ab", "fffaf6"),
 "Kitty": ("ffb567", "ff668b", "ff8598", "5f9cff", "df3765", "d9683c"),
 "Bear":  ("d9915c", "a688ff", "ffac85", "35d6bd", "7946c4", "9d512b")
}
for index,kind in enumerate(palette):
    bunny=kind=="Bunny"
    cat=kind=="Kitty"
    bear=kind=="Bear"
    mats=palette[kind]
    fur=paint("Fur_"+kind,mats[0],.56)
    cloth=paint("Cloth_"+kind,mats[1],.55)
    inner=paint("Inner_"+kind,mats[2],.51)
    phones=paint("Phones_"+kind,mats[3],.33)
    rib=paint("Rib_"+kind,mats[4],.59)
    markings=paint("Stripes_"+kind,mats[5],.51)
    parts=[]
    col=bpy.data.collections.new(kind)
    scene.collection.children.link(col)
    root=Part(kind)
    root.obj.location.x=(index-1)*2.32
    body=Part("Body",(0,0,.52),root)
    head=Part("Head",(0,0,.88),root)
    eyes=Part("Eyes",(0,-.534,1.308),head)
    music=Part("Headphones",(0,0,1.30),head)
    tail=Part("Tail",(0,.27,.34),root)
    bag=Part("Bag",(0,.29,.55),root)
    # Tapered plush head with wider cheeks.
    def chew(x,y,z):
        return (x*(1-z*.067),y*(1-z*.035),z)
    hz=1.33
    def face(x,z):
        t=(z-hz)/.56
        w=max(.0001,1-abs(t)**(2/.876))**(.876/2)
        return -.556*w*(1-t*.035)*max(.0001,1-abs(x/(.683*w*(1-t*.067)))**(2/.9))**(.9/2)
    ball(head,fur,(0,0,hz),(.683,.556,.56),n=48,m=30,shape=(.876,.9),bend=chew)
    if cat:
        # Three hand-placed cinnamon tabby markings.
        for x in (0.,-.128,.128):
            z=1.739 if x==0 else 1.756
            r=rot("Z",x*83)@rot("X",-46)@rot("Y",x*77)
            ball(head,markings,(x,face(x,z)+.008,z),(.055,.032,.149 if x==0 else .117),r,16,12,shape=(.84,.91))
        for s in (-1,1):
            for j in range(2):
                x=s*(.542-.016*j)
                z=1.266-.088*j
                ball(head,markings,(x,face(x,z)+.009,z),(.100,.03,.025),rot("Z",s*46)@rot('Y',s*(-17+16*j)),12,8)
    # Headband
    arch(music,violet,(0,.016,1.277),.70,.616,1,.083)
    arch(music,phones,(0,.015,1.277),.725,.652,3,.079)
    arch(music,lilac,(0,-.059,1.277),.729,.654,2,.012)
    arch(music,cream,(0,.090,1.277),.73,.659,2,.014)
    for s in (-1,1):
        side="L" if s>0 else "R"
        ear=Part("Ear"+side,(s*.294,0,1.684),head)
        if bunny:
            r=rot('Y',s*13)@rot('X',-4)
            base=V((s*.269,-.087,1.695))
            c=base+r@V((0,0,.346))
            ball(ear,fur,c,(.164,.13,.44),r,26,18,shape=(.82,.88),bend=lambda x,y,z:(x*(1+.105*z),y,z))
            ball(ear,inner,c+r@V((0,-.107,.047)),(.105,.034,.31),r,20,16,shape=(.82,.91))
            ball(ear,pink,c+r@V((0,-.130,-.033)),(.075,.019,.211),r,16,12)
        if cat:
            r=rot('Y',s*24)@rot('X',4)
            c=V((s*.388,-.067,1.796))
            def point(x,y,z):
                return x*(1-z*.55),y*(1-.24*z),z
            ball(ear,fur,c,(.216,.146,.29),r,24,18,shape=(.92,.87),bend=point)
            ball(ear,inner,c+r@V((0,-.126,.032)),(.137,.042,.187),r,20,12,bend=point)
        if bear:
            r=rot('Z',s*16)
            c=V((s*.423,-.061,1.787))
            ball(ear,fur,c,(.234,.145,.226),r,24,16)
            ball(ear,inner,c+r@V((0,-.103,0)),(.151,.062,.149),r,20,14)
        # On-ear monitor, mounted on angled pads.
        pad=V((s*.637,-.096,1.326))
        r=rot("Z",s*63)
        def cup(mat,h,rad,d):
            ball(music,mat,pad+r@V((0,-h,0)),(rad,d,rad*1.045),r,24,14,shape=(.87,.73))
        cup(violet,.008,.244,.099)
        cup(phones,.104,.222,.082)
        cup(lilac,.145,.198,.058)
        cup(phones,.16,.176,.064)
        star(music,gold,pad+r@V((0,-.231,0)),.146,r@rot("Y",s*9))
        for j in range(2):
            ball(music,cyan,pad+r@V((-.059+j*.118,-.176,-.148)),.016,n=8,m=6)
        # Eyes and candy freckles
        x=s*.255
        z=1.307
        r=rot("Z",s*14)
        p=V((x,face(x,z)-.001,z))
        ball(eyes,eye,p,(.091,.053,.119),r,24,16)
        ball(eyes,iris,p+r@V((0,-.035,-.063)),(.060,.012,.037),r,16,10)
        ball(eyes,white,p+r@V((-.028,-.047,.043)),.031,r,12,8)
        ball(eyes,white,p+r@V((.032,-.047,-.034)),.013,r,10,7)
        x=s*.375
        z=1.159
        r=rot('Z',s*22)@rot('X',13)
        p=V((x,face(x,z)+.002,z))
        ball(head,pink,p,(.103,.02,.056),r,18,10)
        for j in range(2):
            ball(head,cream,p+r@V((s*(.011+j*.037),-.019,.01+j*.009)),(.011,.006,.013),r,8,6)
        if bear:
            x=s*.245
            z=1.493
            ball(head,markings,(x,face(x,z),z),(.052,.013,.022),rot('Z',s*11)@rot('Y',s*11),12,8)
    # Snout and open smile.
    if not bunny:
        if cat:
            for s in (-1,1):
                ball(head,cream,(s*.067,-.521,1.18),(.134,.069,.104),n=20,m=12)
        else:
            ball(head,cream,(0,-.524,1.182),(.192,.073,.142),n=24,m=14)
    d=-.558 if bunny else (-.589 if cat else -.600)
    nose=rose if not bear else dark
    ball(head,nose,(0,d-.007,1.26 if bear else 1.245),(.063 if bear else .035,.022,.036 if bear else .024),n=16,m=10,shape=(.9,.83),bend=lambda x,y,z:(x*(1+.21*z),y,z))
    if bear:
        ball(head,cream,(-.017,d-.028,1.271),(.015,.006,.007),n=8,m=5)
    y=d+.004
    ball(head,dark,(0,y,1.161),(.073,.026,.065),n=20,m=14,shape=(.86,.9),bend=lambda x,y,z:(x*(1+z*.28),y,z))
    ball(head,tongue,(0,y-.018,1.138),(.05,.011,.029),n=16,m=10)
    for s in (-1,1):
        tube(head,dark,bez((0,d-.016,1.225),(s*.052,d-.019,1.176),(s*.104,d-.009,1.223),9),.012,8)
    # Soft sweater, collar, hood and drawstrings.
    ball(body,fur,(0,.013,.342),(.328,.277,.177),n=22,m=14)
    ball(body,rib,(0,-.008,.337),(.349,.317,.084),n=24,m=11,shape=(.76,.91))
    ball(body,cloth,(0,-.01,.554),(.364,.32,.323),n=28,m=18,shape=(.79,.92),bend=lambda x,y,z:(x*(1-.118*z),y*(1-.09*z),z))
    ball(body,cloth,(0,.174,.765),(.435,.253,.204),n=24,m=14,shape=(.84,.85))
    ball(body,rib,(0,.194,.81),(.402,.189,.108),n=24,m=12)
    ball(body,cloth,(0,-.024,.755),(.412,.343,.125),n=28,m=14)
    ball(body,cream,(0,-.079,.792),(.349,.305,.091),n=24,m=12)
    for s in (-1,1):
        tube(body,cream,bez((s*.101,-.335,.758),(s*.159,-.326,.678),(s*.142,-.329,.564-.025*s),7),.014,7)
        ball(body,custard,(s*.142,-.329,.552-.025*s),(.024,.024,.038),n=10,m=8)
    star(body,gold,(0,-.349,.483),.111,rot('Y',-7))
    # Backpack faces camera while running
    for s in (-1,1):
        tube(bag,violet,bez((s*.186,.315,.661),(s*.423,.197,.753),(s*.248,.173,.359),12),.036,9)
    ball(bag,phones,(0,.33,.559),(.258,.131,.234),n=22,m=14,shape=(.66,.74))
    ball(bag,lilac,(0,.394,.551),(.251,.094,.22),n=22,m=14,shape=(.66,.74))
    ball(bag,phones,(0,.427,.553),(.232,.081,.201),n=22,m=14,shape=(.66,.74))
    star(bag,gold,(0,.503,.567),.192,rot("Z",180)@rot("Y",8))
    # Plush limbs, side seam, white toes and pink paw pads.
    for s in (-1,1):
        side="L" if s>0 else "R"
        arm=Part("Arm"+side,(s*.308,-.018,.677),root)
        r=rot("Y",-s*28)@rot("X",-17)
        def place(h): return arm.pivot+r@V((0,0,-h))
        ball(arm,cloth,place(.094),(.135,.139,.211),r,18,12,shape=(.86,.88))
        ball(arm,rib,place(.216),(.125,.126,.055),r,16,10,shape=(.76,.9))
        ball(arm,cream,place(.216),(.128,.13,.009),r,16,8,shape=(.76,.9))
        ball(arm,fur if not cat else cream,place(.294),(.106,.113,.125),r,16,12)
        ball(arm,fur if not cat else cream,place(.298)+V((-.064*s,-.067,0)),(.053,.055,.063),r,12,8)
        leg=Part("Leg"+side,(s*.165,-.011,.277),root)
        r=rot("Z",s*9)
        ball(leg,fur,(s*.166,-.01,.199),(.127,.136,.168),r,16,12)
        ball(leg,fur if not cat else cream,(s*.177,-.064,.113),(.147,.203,.113),r,20,14,shape=(.797,.829))
        ball(leg,inner,(s*.177,-.105,.015),(.081,.073,.014),r,12,8)
        for j in range(-1,2):
            p=V((s*.177,-.064,.011))+r@V((j*.054,-.127+abs(j)*.019,.006))
            ball(leg,inner,p,(.022,.027,.014),r,8,5)
    if cat:
        ps=bez((0,.269,.318),(.224,.672,.141),(.306,.593,.464),13)
        ps+=bez((.306,.593,.464),(.387,.518,.772),(.47,.514,.669),10)[1:]
        # Bake the stripes into the topology so the curled tail has no coplanar faces.
        sections=[]
        for i,p in enumerate(ps):
            w=(ps[min(i+1,len(ps)-1)]-ps[max(i-1,0)]).normalized()
            d=V((0,0,1)) if i==0 else u
            u=(d-w.dot(d)*w).normalized()
            v=w.cross(u)
            sections.append([p+.068*(u*cos(tau*j/12)+v*sin(tau*j/12)) for j in range(12)])
        for a,b,mat in [(0,7,fur),(7,8,markings),(8,11,fur),(11,12,markings),
                        (12,15,fur),(15,16,markings),(16,18,fur),(18,len(ps)-1,cream)]:
            rings(tail,mat,sections[a:b+1])
        ball(tail,cream,ps[-1],.068,n=12,m=8)
    else:
        ball(tail,fur,(0,.353,.293),.151 if bunny else .103,n=22,m=14)
    tot=sum(p.bake() for p in parts)
    print(f"{kind} {tot} triangles")

# Pick a sensible opening view in Blender.
def facepoint(obj,point):
    obj.rotation_euler=(V(point)-obj.location).to_track_quat('-Z','Y').to_euler()
def area(name,location,energy,radius,color=(1,1,1)):
    source=bpy.data.lights.new(name,'AREA')
    source.energy,source.shape,source.size,source.color=energy,'DISK',radius,color
    obj=bpy.data.objects.new(name,source)
    scene.collection.objects.link(obj)
    obj.location=location
    facepoint(obj,(0,0,1))
area('Key',(-4,-5,7),530,4.2,(1,.96,.90))
area('Skylight',(3,-3,4),200,5,(.84,.95,1))
area('Rim',(2,3,5),540,3.5,(1,.90,.91))
camera=bpy.data.objects.new('Lineup',bpy.data.cameras.new('Lineup'))
scene.collection.objects.link(camera)
camera.location=(0,-12,2.3)
facepoint(camera,(0,0,1.19))
scene.camera=camera
camera.data.type='ORTHO'
camera.data.ortho_scale=6.96
for screen in bpy.data.screens:
    for a in screen.areas:
        if a.type=='VIEW_3D':
            sp=a.spaces.active
            sp.region_3d.view_perspective='CAMERA'
            sp.shading.type='SOLID'
            sp.shading.color_type='MATERIAL'
            sp.shading.show_cavity=True
            sp.shading.cavity_type='BOTH'
            sp.overlay.show_overlays=False

bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(BASE / 'animals.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(BASE.parent/'public'/'animals.glb'),export_format='GLB',export_yup=True,export_texcoords=False,export_animations=False,export_lights=False,export_cameras=False)
if path:=os.getenv("RENDER_ANIMALS"):
    scene.render.filepath=path
    scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.70,.77,.94,1)
    bpy.ops.render.render(write_still=True)
