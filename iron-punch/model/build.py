"""Blender 5.2. Run from the game directory. Authoring units are centimetres."""
import bpy, random, math, os, sys
from math import sin,cos,pi,radians as rad,sqrt,exp
from mathutils import Vector as V, Matrix as M,Quaternion
sys.path.insert(0,os.path.abspath('model'))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.fps=30
sc.frame_start=1
random.seed(12)
mats={}
def mat(name,code,r=.52,metal=0):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    col=tuple(((int(code[j:j+2],16)/255+.055)/1.055)**2.4 for j in (0,2,4))+(1,)
    m.diffuse_color=col
    n=m.node_tree.nodes.get("Principled BSDF")
    n.inputs['Base Color'].default_value=col
    n.inputs['Roughness'].default_value=r
    n.inputs['Metallic'].default_value=metal
    mats[name]=m
    return name
skin=mat('Burnished skin','af6243',.48)
shadow=mat('Skin shadow','89432f')
lip=mat('Lips','854035')
hair=mat('Black curls','1e151b',.83)
beard=mat('Stubble','35201f',.77)
dark=mat('Crease','35191d')
white=mat('Ivory','f1dfcb')
eye=mat('Iris','2c1716')
black=mat('Satin midnight','141725',.38)
line=mat('Satin piping','343348',.47)
gold=mat('Championship gold','ffc156',.29,.55)
red=mat('Ox-blood leather','da172e',.32)
red2=mat('Gussets','800c20',.39)
tape=mat('Wrist tape','fff5dc',.71)
sole=mat('Rubber','17121a',.7)
bones={}
def bone(name,a,b,parent=None):
    bones[name]=(V(a),V(b),parent)
bone('Pelvis',(0,0,94),(0,0,104))
bone('Spine',(0,0,104),(0,0,122),'Pelvis')
bone('Chest',(0,0,122),(0,0,149),'Spine')
bone('Neck',(0,0,149),(0,0,160),'Chest')
bone('Head',(0,0,160),(0,0,182),'Neck')
sides=[(1,'.L'),(-1,'.R')]
for s,k in sides:
    bone('Clavicle'+k,(0,0,149),(20*s,0,149),'Chest')
    bone('UpperArm'+k,(20*s,0,149),(20*s,0,117),'Clavicle'+k)
    bone('Forearm'+k,(20*s,0,117),(20*s,0,90),'UpperArm'+k)
    bone('Hand'+k,(20*s,0,90),(20*s,0,74),'Forearm'+k)
    bone('Thigh'+k,(9*s,0,94),(9*s,0,51),'Pelvis')
    bone('Shin'+k,(9*s,0,51),(9*s,0,9),'Thigh'+k)
    bone('Foot'+k,(9*s,0,9),(9*s,-15,0),'Shin'+k)
    bone('Toe'+k,(9*s,-15,0),(9*s,-21,0),'Foot'+k)
arm=bpy.data.armatures.new('Boxer • 21 deform bones')
rig=bpy.data.objects.new('KAI | Orthodox',arm)
sc.collection.objects.link(rig)
bpy.context.view_layer.objects.active=rig
rig.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
for name,(a,b,parent) in bones.items():
    e=arm.edit_bones.new(name);e.head=a*.01;e.tail=b*.01
    if parent:
        e.parent=arm.edit_bones[parent]
        e.use_connect=(bones[parent][1]-a).length<.001
bpy.ops.object.mode_set(mode='OBJECT')
arm.display_type='OCTAHEDRAL'
rig.show_in_front=False
objects=[]
def begin():
    global vs,fs,indices,weights
    vs=[];fs=[];indices=[];weights=[]
def finish(name):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(vs,[],fs)
    mesh.update()
    ob=bpy.data.objects.new(name,mesh)
    sc.collection.objects.link(ob)
    ob.parent=rig
    materials=list(dict.fromkeys(indices))
    for m in materials:mesh.materials.append(mats[m])
    for f,i in zip(mesh.polygons,indices):
        f.material_index=materials.index(i)
        f.use_smooth=True
    groups={}
    for i,w in enumerate(weights):
        for b,v in w.items():
            if v<.00001:continue
            if b not in groups:groups[b]=ob.vertex_groups.new(name=b)
            groups[b].add([i],v,'REPLACE')
    ob.modifiers.new('Weighted skeleton','ARMATURE').object=rig
    objects.append(ob)
    print(name,len(vs),'vertices')
    begin()
begin()
def blend(a,b,t):
    t=min(1,max(0,t))
    return {a:1-t,b:t}
def vert(v,w):
    v=V(v)
    vs.append(v*.01)
    weights.append({w:1} if type(w)==str else w(v) if callable(w) else w)
    return len(vs)-1
def face(ids,col):fs.append(ids);indices.append(col)
# Each layer: z, half width, half depth, y offset, x offset.
def loft(col,w,rows,n=24,form=None,expo=1):
    loops=[]
    for row in rows:
        z,rx,ry,y,x=(*row,0,0)[:5]
        def sp(t):return math.copysign(abs(t)**expo,t)
        ring=[]
        for i in range(n):
            t=i*2*pi/n
            v=V((x+rx*sp(sin(t)),y-ry*sp(cos(t)),z))
            if form:v=form(v,t)
            ring.append(vert(v,w))
        if loops:
            prev=loops[-1]
            for i in range(n):
                a=(i+1)%n
                face([prev[i],prev[a],ring[a],ring[i]],col)
        loops.append(ring)
    face(loops[0][::-1],col);face(loops[-1],col)
def orb(col,w,pos,size,n=16,m=9,rot=(0,0,0)):
    R=M.Rotation(rad(rot[2]),3,'Z')@M.Rotation(rad(rot[1]),3,'Y')@M.Rotation(rad(rot[0]),3,'X')
    def form(v,t):return V(pos)+R@v
    x,y,z=size
    loft(col,w,[(z*sin(a),x*cos(a),y*cos(a)) for a in [-1.55+3.1*j/m for j in range(m+1)]],n,form)
def cord(col,w,points,r=.15,n=8):
    last=None
    for j,p in enumerate(points):
        d=(V(points[min(j+1,len(points)-1)])-V(points[max(j-1,0)])).normalized()
        a=d.cross(V((0,1,0)) if abs(d.y)<.97 else V((1,0,0))).normalized()
        b=d.cross(a)
        ring=[vert(V(p)+r*(a*cos(i*2*pi/n)+b*sin(i*2*pi/n)),w) for i in range(n)]
        if last:
            for i in range(n):face([last[i-1],last[i],ring[i],ring[i-1]],col)
        last=ring
def trunk(v):
    x,y,z=v
    if z<111:return blend('Pelvis','Spine',(z-100)/11)
    if z<130:return blend('Spine','Chest',(z-113)/17)
    if z>142 and abs(x)>13:return blend('Chest','Clavicle'+('.L' if x>0 else '.R'),min(.8,(abs(x)-13)/8))
    return {'Chest':1}
def torso(v,t):
    x,y,z=v;u=abs(x)
    if cos(t)>0:
        # Smooth pectoral, sternal and abdominal planes on a continuous skin.
        pec=exp(-((z-138)/6.2)**4-((u-8.4)/7.9)**4)
        ab=sum(exp(-((z-a)/3.1)**4-((u-3.75)/3.35)**4) for a in (111,118.4,125.8))
        serratus=exp(-((z-122)/12)**2-((u-11)/3)**2)
        v.y-=cos(t)**.5*(2.15*pec+1.05*ab+serratus*.8-.4*exp(-(x/1.25)**2))
    else:v.y-=.8*exp(-(x/2.2)**2)
    return v
def sample(rows,steps):
    out=[]
    for a,b in zip(rows,rows[1:]):
        for i in range(steps):out.append(tuple(x+(y-x)*i/steps for x,y in zip(a,b)))
    return out+[rows[-1]]
loft(skin,trunk,sample([(96,14,10,0),(104,14.8,10,0),(110,13.6,9.6,0),(117,14.4,10,0),(124,16.5,10.8,0),(131,18.4,11.6,0),(137,19,11.7,0),(144,19.7,11,0),(149,19,9.3,0),(152,16,7,0),(155,7,6,0)],5),56,torso,.9)
loft(skin,lambda v:blend('Neck','Head',(v.z-155)/7),[(148,7.9,7.1,0),(154,6.8,6.8,.2),(160,6.25,6.1,.6),(166,6.2,6.3,.3)])
for s,k in sides:
    armw='UpperArm'+k
    def shoulder(v):return blend('Clavicle'+k,armw,.52+(146-v.z)/18)
    orb(skin,shoulder,(s*20,.3,146.6),(7.45,8.3,8.9),24,14,(0,s*12,0))
    def armweight(v):return blend('Forearm'+k,armw,(v.z-113)/8)
    loft(skin,armweight,[(z,x,y,d,20*s) for z,x,y,d in [(89,3.25,3.25,0),(94,3.6,3.5,0),(99,4,4.25,-.4),(105,4.8,5,-.65),(110,5.25,5.6,-.55),(114,5,5.1,0),(117,4.65,4.65,.35),(120,4.45,4.8,0),(123,4.65,5.65,-.35),(128,5.35,6.8,-.3),(133,5.75,7.2,0),(138,5.55,6.6,.25),(143,5.7,6.5,0),(148,5.3,6,0)]])
    orb(skin,armw,(20*s,-3.45,131.5),(4.4,4.25,9.3),20,13,(-6,0,0))
    orb(skin,armw,(20*s,3.2,133),(4.7,4.5,10),20,12,(5,0,0))
    orb(shadow,'Chest',(10.9*s,-12.65,135.6),(.88,.2,.53),14,6,(0,0,10*s))
    cord(skin,'Chest',[(s*1.2,-9.0,148.1),(s*6,-9.3,149.2),(s*13,-7.4,149.5),(s*18,-4.9,149)],.56)
    def leg(v):return blend('Shin'+k,'Thigh'+k,(v.z-46)/10)
    loft(skin,leg,[(z,x,y,d,s*9)for z,x,y,d in [(8,3.6,4,0),(18,3.75,4.2,.4),(27,4.7,5.5,1.2),(35,5.9,6.6,1.2),(40,5.85,6.3,1),(47,5.1,5.3,0),(51,5.45,6.2,-.35),(56,5.6,6.8,-.15),(61,6.75,8.1,0),(71,7.84,8.8,0),(74,7.9,8.8,0)]])
    orb(skin,leg,(9*s,-4.72,51),(3.3,1.29,4.55))
finish('01 • Anatomy')
# Face with orbital recesses, cheekbones, shaped bridge and angular jaw.
H='Head'
def faceform(v,t):
    x,y,z=v;u=abs(x)
    if cos(t)>0:
        v.y+=cos(t)*(.94*exp(-((u-3.4)/2.05)**2-((z-171.5)/1.3)**2)-.55*exp(-((u-4.5)/2.8)**2-((z-169.2)/1.3)**2))
    return v
loft(skin,H,sample([(159.2,2,2.3,-6.2),(160.3,4.5,4.8,-4.3),(162.5,6.42,6.85,-2.32),(165,7.05,8.3,-.7),(169,7.7,9.45,.23),(171.5,7.56,9.55,.35),(173.4,7.7,9.93,.33),(177,7.5,9.6,.6),(180,6.83,8.35,.77),(182,5.6,6,1.05),(183.6,2,2,1)],4),42,faceform,.83)
loft(skin,H,[(166,1,.6,-9.25),(166.7,1.65,1.36,-10.23),(167.45,1.45,1.65,-10.4),(169,1.14,1.29,-9.82),(172.8,.87,.76,-9),(174,1,.5,-8.8)],18)
for s,k in sides:
    orb(skin,H,(s*7.6,.3,168.6),(1.58,1.18,3.1),18,12,(-13,0,0))
    orb(shadow,H,(s*8.22,-.45,168.6),(.8,.7,1.9))
    orb(skin,H,(s*1.48,-10,166.85),(.91,1.02,.74))
    orb(dark,H,(s*1.32,-10.92,166.4),(.53,.32,.25))
    orb(white,H,(s*3.39,-8.38,171.2),(1.87,.64,.64),22,12,(0,-6*s,17*s))
    orb(eye,H,(s*3.19,-8.96,171.35),(.615,.22,.62))
    orb(tape,H,(s*3.1,-9.18,171.54),(.13,.04,.11),8,6)
    cord(dark,H,[(1.64*s,-9.01,171.19),(2.4*s,-9.18,171.56),(3.86*s,-8.9,171.79),(5.1*s,-8.03,171.4)],.13)
    orb(skin,H,(s*3.52,-8.6,172.8),(3.05,1.32,1.02),22,10,(0,-12*s,19*s))
    cord(hair,H,[(1.09*s,-10.38,172.35),(2.5*s,-10.26,172.7),(4.56*s,-9.59,173.36),(6.24*s,-8.23,173.0)],.43)
    cord(beard,H,[(s*.2,-9.47,165.04),(s*1.88,-9.41,164.92),(s*3.18,-8.88,164.18),(s*3.89,-8.34,163.2)],.43)
    orb(lip,H,(s*1.43,-9.25,164.1),(1.83,.48,.37),16,8,(0,s*6,10*s))
orb(lip,H,(0,-9.11,163.28),(2.92,.69,.54))
cord(dark,H,[(-3.23,-9.15,163.6),(-1,-9.85,163.83),(1,-9.85,163.83),(3.23,-9.15,163.6)],.14)
def beardform(v,t):
    v.z+=(1-cos(t))*2.75+max(0,v.z-160.2)*(1-cos(t))*.83
    return v
loft(beard,H,[(158.2,1.7,2,-6.36),(158.88,4,5,-4.3),(160.2,6.66,7.68,-1.99),(162,7.45,9.27,-.23),(162.52,7.59,9.16,-.2)],32,beardform,.83)
for s,k in sides:
    cord(beard,H,[(s*6.8,-4,165),(s*7.11,-4.1,169.5),(s*7.37,-3.2,174)],.62)
def fade(v,t):
    v.z-=max(0,1-cos(t))*max(0,182-v.z)*.8
    return v
loft(hair,H,[(176.1,7.66,9.98,.55),(177.5,7.95,10.16,.62),(181.6,7.81,9.17,.8),(184.3,6.54,7.42,.43),(185.6,3.4,4,0),(185.7,.6,1,0)],32,fade,.8)
for j in range(116):
    a=j*2.4;d=sqrt((j+.2)/116)
    orb(hair,H,(7.21*d*cos(a),8.85*d*sin(a),184.92-3.85*d**3+random.random()*.58),(1.4,1.58,1.42),9,6)
finish('02 • Kai | Face and fade')
P='Pelvis'
loft(black,P,[(86,18.4,12.7),(94,18.21,12.18),(100,16.68,11.3),(105,15.54,10.9)],32,expo=.85)
loft(gold,P,[(97,17.91,12.14),(98,17.96,12.14),(104.6,16.08,11.4),(105,16.03,11.35)],32,expo=.85)
for z in [98.5,103.4]:
    loft(black,P,[(a,18.25-(a-97)*.28,12.39-(a-97)*.113) for a in [z,z+.62]],32,expo=.85)
def badge(w,x,y,z,scale,col=gold):
    pts=[(-.25,.6),(.42,.6),(-.07,.06),(.33,.06),(-.53,-.67),(-.19,-.12),(-.57,-.12)]
    ids=[vert((x+a*scale,y,z+b*scale),w) for a,b in pts]
    face(ids[::-1],col)
loft(black,P,[(97,5,.9,-12.2),(105,5,.9,-11.54)],16,expo=.3)
badge(P,0,-13.24,101,5)
for s,k in sides:
    def shorts(v):return blend('Thigh'+k,P,(v.z-76)/19)
    def seam(v,t):
        v.y+=.30*sin(11*t+.12*v.z)
        v.z+=.9*sin(t*3)
        return v
    loft(black,shorts,[(z,w,d,0,x*s) for z,w,d,x in [(68,10.1,11.55,9.92),(71,10.5,11.95,9.74),(78,10.83,12.3,9.2),(87,11,12.82,8.33),(93,10.25,12.17,8.23),(97.5,9.47,11.53,7.99)]],32,seam,.83)
    loft(gold,shorts,[(67,10.4,11.9,0,9.93*s),(69.2,10.62,12.08,0,9.9*s)],32,seam,.83)
    cord(gold,shorts,[(s*17.5,-2,97),(s*19.3,-2,89),(s*20.2,-2,78),(s*20.55,-2,68)],1.12)
    cord(red,shorts,[(s*17.28,-3.84,97),(s*19.06,-3.84,89),(s*20.01,-3.84,78),(s*20.25,-3.84,68)],.5)
    F='Foot'+k
    x=s*9
    loft(tape,'Shin'+k,[(15,4.55,5,0,x),(26,5.12,6.19,1,x),(26.4,5.09,6.12,1,x)])
    for z in [23,24.5]:loft(red,'Shin'+k,[(z,5.2,6.32,1,x),(z+.82,5.2,6.32,1,x)])
    def shoes(v):
        if v.y<-13:return blend(F,'Toe'+k,(-v.y-13)/2)
        return blend(F,'Shin'+k,(v.z-9)/10)
    loft(black,shoes,[(z,rx,ry,y,x)for z,rx,ry,y in [(1,5.55,13.76,-6.72),(4,5.61,13.65,-6.74),(6,5.52,12.5,-5.7),(9,5.09,8,-1.55),(13,5.04,6,-.5),(19,4.88,5.52,0),(21,4.84,5.5,0)]],24,expo=.81)
    loft(sole,shoes,[(0,5.62,13.7,-6.65,x),(2,5.89,14.18,-6.78,x)],24,expo=.81)
    loft(gold,shoes,[(1.7,5.9,14.22,-6.78,x),(2.56,5.91,14.21,-6.78,x)],24,expo=.81)
    for z,y in [(7,-15),(8,-12.47),(9,-9.51),(10.6,-8.44),(12,-7.4),(14,-6.29),(16,-6.02),(18,-5.86)]:
        cord(tape,shoes,[(x-2.15,y+.32,z),(x,y-.2,z),(x+2.15,y+.32,z)],.33)
finish('03 • Championship kit')
for s,k in sides:
    x=s*20;G='Hand'+k
    def cuff(v):return blend(G,'Forearm'+k,(v.z-89)/4)
    loft(tape,'Forearm'+k,[(95,4.18,4.5,-.2,x),(99,4.46,4.94,-.41,x)])
    for z in [96.5,98]:loft(white,'Forearm'+k,[(z,4.49,4.93,-.37,x),(z+.4,4.52,4.98,-.36,x)])
    loft(red,G,[(z,rx,ry,y,x) for z,rx,ry,y in [(70,2.5,3,-.4),(70.6,5.6,5.47,-.17),(72.86,7.78,7.47,-.35),(76,8.31,8.28,-.41),(80,8.14,7.34,-.95),(84,7.35,6.07,-1.41),(87,6.57,5.53,-.52),(90,5.57,5,0)]],26,expo=.83)
    orb(red2,G,(x,4.35,82.2),(6.6,3.18,5.6),22,13)
    orb(red,G,(x-s*6.3,3.86,81.74),(3.63,4.22,6.61),20,12,(14,-s*14,0))
    cord(red2,G,[(x-s*7.1,-.24,85),(x-s*8,.32,82),(x-s*8.22,.32,79),(x-s*7.95,1.43,77)],.28)
    loft(red2,cuff,[(86,6.36,6.44,0,x),(88.7,6.25,6.25,0,x),(97,5.9,5.96,0,x)])
    loft(black,cuff,[(87,6.84,6.63,0,x),(96,6.16,6.3,0,x)])
    for z,r in [(86.9,6.87),(95.1,6.37)]:
        loft(gold,cuff,[(z,r,r,0,x),(z+.94,r,r,0,x)])
    badge(cuff,x,-6.89,91.7,4.73)
    finish('Glove'+k)
from animate import actions
actions(rig,sc,bones,sides)
# Standalone rigged asset with actions, without cameras or lights.
bpy.ops.export_scene.gltf(filepath=os.path.abspath('assets/Kai.glb'),export_format='GLB',export_animations=True,export_animation_mode='ACTIONS',export_force_sampling=True,export_anim_single_armature=True,export_optimize_animation_size=True)
sc.frame_set(1)
sc.world=bpy.data.worlds.new('Night')
sc.world.color=(.014,.016,.038)
def point(ob,p):ob.rotation_euler=(V(p)-ob.location).to_track_quat('-Z','Y').to_euler()
for x,y,z,pwr,col in [(-2,-3,3.9,265,(1,.8,.64)),(2,-2,2.8,150,(.6,.76,1)),(-1,1,2.6,365,(.4,.56,1)),(1.6,.8,2.4,290,(1,.16,.12))]:
    bpy.ops.object.light_add(type='AREA',location=(x,y,z))
    o=bpy.context.object;o.data.energy=pwr;o.data.color=col;o.data.shape='DISK';o.data.size=2.1;point(o,(0,0,1.2))
bpy.ops.object.camera_add(location=(.96,-4.4,1.18))
cam=bpy.context.object;point(cam,(0,0,.92));cam.data.lens=77;sc.camera=cam
sc.render.resolution_x=850;sc.render.resolution_y=1000;sc.render.resolution_percentage=100
for ob in bpy.context.selected_objects:ob.select_set(False)
rig.select_set(True)
bpy.context.view_layer.objects.active=rig
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active;space.overlay.show_floor=False
            space.overlay.show_extras=False;space.overlay.show_relationship_lines=False
            space.shading.color_type='MATERIAL'
            space.region_3d.view_location=V((0,0,.96))
            space.region_3d.view_distance=3.25
            space.region_3d.view_rotation=cam.rotation_euler.to_quaternion()
sc.render.engine='CYCLES'
sc.cycles.samples=12
sc.render.filepath='//Kai.png'
# Set playback to the 1-2 combination for the editable scene.
rig.animation_data.action=bpy.data.actions['OneTwo']
sc.frame_end=73
for f,n in [(1,'Guard'),(18,'Jab'),(32,'Cross'),(54,'Cover'),(73,'Guard')]:
    sc.timeline_markers.new(n,frame=f)
sc.frame_set(1)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('model/Kai.blend'))
