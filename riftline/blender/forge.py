"""Riftline • original digital props. Blender 5.2+
blender --background --factory-startup --python-exit-code 1 --python forge.py
Pass -- review for a studio render, -- awm-only for Saker or -- expansion-only for Nova, Volt and Titan. All surfaces are decorative game art.
"""
import bpy, bmesh, os, sys, math, json, struct, random, numpy as np
from pathlib import Path
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
from math import sin, cos, pi, radians

assert bpy.app.background
base = Path(__file__).resolve().parent
output = base.parent/'assets'
output.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
rng=random.Random(1274)
npR=np.random.default_rng(1274)
def rgb(h):
    return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))
def scratches():
    n=384
    v=npR.normal(.925,.037,(n,n))
    for size,amt in [(3,.008),(8,.008),(24,.011),(96,.018)]:
        tmp=npR.normal(0,amt,(size,size)).repeat(n//size,axis=0).repeat(n//size,axis=1)
        for _ in range(max(1,n//(size*6))):
            tmp=(tmp+np.roll(tmp,1,axis=0)+np.roll(tmp,1,axis=1))/3
        v+=tmp
    for i in range(630):
        t=np.arange(rng.randint(2,28))
        th=rng.uniform(-pi,pi)
        a=(rng.uniform(0,n)+t*cos(th)).astype(int)%n
        b=(rng.uniform(0,n)+t*sin(th)).astype(int)%n
        v[a,b]-=rng.uniform(-.1,.21)*npR.uniform(.3,1,len(t))
    ar=np.clip(np.repeat(v[:,:,None],4,axis=2),.25,1).astype(np.float32)
    ar[:,:,3]=1
    im=bpy.data.images.new('T_Powdercoat',width=n,height=n,alpha=False)
    im.pixels.foreach_set(ar.reshape(-1))
    im.update(); im.pack()
    return im
grain=scratches()
mats={}
def material(name,metal=.2,rough=.45,light=None):
    m=bpy.data.materials.new(name);m.use_backface_culling=True
    tree=m.node_tree
    p=next(n for n in tree.nodes if n.type=='BSDF_PRINCIPLED')
    p.inputs['Roughness'].default_value=rough
    p.inputs['Metallic'].default_value=metal
    attr=tree.nodes.new('ShaderNodeVertexColor')
    attr.layer_name='Finish'; attr.location=(-850,380)
    if light:
        p.inputs['Emission Color'].default_value=(*rgb(light),1)
        p.inputs['Emission Strength'].default_value=2.6
        tree.links.new(attr.outputs[0],p.inputs['Base Color'])
    else:
        tex=tree.nodes.new('ShaderNodeTexImage'); tex.image=grain; tex.location=(-850,60)
        mix=tree.nodes.new('ShaderNodeMixRGB'); mix.blend_type='MULTIPLY'; mix.inputs[0].default_value=1;mix.location=(-470,260)
        tree.links.new(attr.outputs[0],mix.inputs[1]); tree.links.new(tex.outputs[0],mix.inputs[2])
        tree.links.new(mix.outputs[0],p.inputs['Base Color'])
    mats[name]=m
material('Ceramic',.19,.38)
material('Alloy',.65,.32)
material('Tread',.035,.69)
material('Signal',.09,.26,'ff280d')
material('Arc',.12,.23,'64f9ff')
material('Pulse',.15,.23,'ff8824')
material('Carbon',.3,.46)
B='1a2026'; K='0b0f14'; D='303941'; G='505a61'; A='9ea3a9'; T='69757b'; W='ebe8da'; L='c8ccca'; O='ff961f'; F='ff4c22'; CY='8ffbfa'
Z=(0,0,0)
V=Vector
assets={}
def begin(code):
    global group, active, codeid
    codeid=code
    group=bpy.data.collections.new('RIFT | '+code.upper())
    scene.collection.children.link(group);active=assets[code]=[]
def section(name,pivot=Z):
    global tag,origin,verts,faces,paints
    tag=name;origin=V(pivot)
    verts=[];faces=[];paints=[]
def part(v,f,c,b=0,m='Ceramic',seg=1):
    if codeid=='unit' and m not in ('Signal','Arc'): m='Carbon'
    if codeid in ('nova','volt','titan') and m not in ('Arc','Pulse'): m='Ceramic'
    off=len(verts)
    if b or len(f)>1:
        bm=bmesh.new()
        vs=[bm.verts.new(q) for q in v]
        for ids in f: bm.faces.new([vs[i] for i in ids])
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
        if b:
            bmesh.ops.bevel(bm,geom=bm.edges[:]+bm.verts[:],offset=b,segments=seg,affect='EDGES',clamp_overlap=True)
        bm.verts.index_update()
        v=[vv.co.copy() for vv in bm.verts]
        f=[tuple(x.index for x in p.verts) for p in bm.faces]
        bm.free()
    verts.extend([(V(q)-origin)*.001 for q in v])
    col=rgb(c)
    for ids in f:
        faces.append(tuple(off+i for i in ids)); paints.append((m,col))
def shell(yz,width,c,b=1.5,x=0,m='Ceramic',seg=1):
    n=len(yz)
    vs=[(x+side*width*.5,y,z) for side in (-1,1) for y,z in yz]
    fs=[tuple(range(n)),tuple(range(n,2*n))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]
    part(vs,fs,c,b,m,seg)
def box(p,d,c,b=1,m='Ceramic',rot=None,seg=1):
    a,h,w=[v*.5 for v in d]
    v=[(x,y,z) for x in (-a,a) for y,z in [(-h,-w),(h,-w),(h,w),(-h,w)]]
    if rot is not None: v=[rot@V(q) for q in v]
    f=[(0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    part([V(p)+V(q) for q in v],f,c,b,m,seg)
def cyl(p,r,d,c,b=.6,axis='Y',n=12,m='Alloy',r2=None,rot=None):
    vs=[]
    for s,ra in [(-1,r),(1,r2 if r2 is not None else r)]:
        for i in range(n):
            th=(i+.5)*2*pi/n
            a,bb,h=ra*cos(th),ra*sin(th),s*d*.5
            v=V({'X':(h,a,bb),'Y':(a,h,bb),'Z':(a,bb,h)}[axis])
            vs.append(V(p)+(rot@v if rot else v))
    part(vs,[tuple(range(n)),tuple(range(n,2*n))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)],c,b,m)
def band(p,r,ri,d,c,n=16,m='Alloy'):
    vs=[]
    for rad,sy in [(r,-1),(r,1),(ri,1),(ri,-1)]:
        for i in range(n):
            th=(i+.5)*2*pi/n
            vs.append(V(p)+V((rad*cos(th),sy*d*.5,rad*sin(th))))
    f=[]
    for j in range(4):
        for i in range(n):
            f.append([j*n+i,j*n+(i+1)%n,(j+1)%4*n+(i+1)%n,(j+1)%4*n+i])
    part(vs,f,c,0,m)
def beam(a,b,w,h,c,bevel=2,m='Ceramic'):
    d=V(b)-V(a)
    box((V(a)+V(b))*.5,(w,d.length,h),c,bevel,m,V((0,1,0)).rotation_difference(d).to_matrix())
def turn(a,axis='X'): return Matrix.Rotation(radians(a),3,axis)
def plate(x,y,z,d,h,c,tilt=0,depth=1.4):
    box((x,y,z),(depth,d,h),c,0,'Ceramic',turn(tilt))
def rivet(x,y,z,r=4):
    s=1 if x>0 else -1
    cyl((x,y,z),r+1.1,1.6,K,0,'X',10)
    cyl((x+.87*s,y,z),r,1.8,T,.24,'X',8)
    cyl((x+1.72*s,y,z),r*.52,.5,B,0,'X',6)
fontfile=Path('/System/Library/Fonts/Supplemental/Arial Bold.ttf')
font=bpy.data.fonts.load(str(fontfile)) if fontfile.exists() else bpy.data.fonts.get('Bfont Regular')
def label(x,y,z,txt,size,c,side=None):
    # Flat screen-printed vector decals, read from either side.
    s=side or (1 if x>0 else -1)
    cr=bpy.data.curves.new('Decal','FONT');cr.body=txt;cr.size=size;cr.align_x='CENTER';cr.align_y='CENTER'
    if font: cr.font=font
    cr.resolution_u=2;cr.space_character=1.06
    ob=bpy.data.objects.new('Decal',cr);group.objects.link(ob)
    dg=bpy.context.evaluated_depsgraph_get()
    mm=bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    bm=bmesh.new();bm.from_mesh(mm)
    bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=.001)
    bmesh.ops.dissolve_degenerate(bm,edges=bm.edges[:],dist=.007)
    bm.verts.index_update()
    off=len(verts)
    verts.extend([(V((x,y+v.co.x*s,z+v.co.y))-origin)*.001 for v in bm.verts])
    for p in bm.faces:
        if p.calc_area()<.001: continue
        ids=tuple(off+v.index for v in p.verts)
        if p.normal.z<0:ids=ids[::-1]
        faces.append(ids);paints.append(('Ceramic',rgb(c)))
    bm.free();bpy.data.objects.remove(ob,do_unlink=True);bpy.data.curves.remove(cr);bpy.data.meshes.remove(mm)
def finish():
    me=bpy.data.meshes.new('SM_'+tag)
    me.from_pydata(verts,[],faces);me.update()
    obj=bpy.data.objects.new(tag,me);group.objects.link(obj);active.append(obj)
    obj.location=origin*.001
    names=list(dict.fromkeys(m for m,c in paints))
    for name in names: me.materials.append(mats[name])
    uv=me.uv_layers.new(name='UVMap')
    vc=me.color_attributes.new(name='Finish',type='BYTE_COLOR',domain='CORNER')
    me.color_attributes.active_color=vc
    geo=BVHTree.FromPolygons(verts,faces)
    # Local occlusion adds depth to the panel seams even in unshadowed lighting.
    for f,(m,col) in zip(me.polygons,paints):
        f.material_index=names.index(m)
        n=f.normal;axis=max(range(3),key=lambda i:abs(n[i]))
        i=(axis+1)%3;j=(axis+2)%3
        ao=1
        if m not in ('Signal','Pulse','Arc'):
            t=n.orthogonal().normalized();b=n.cross(t);p=f.center+n*.00003
            for dv in (n,n+t,n-t,n+b,n-b):
                hit=geo.ray_cast(p,dv,.027)[3]
                if hit is not None: ao-=.085*(1-hit/.027)
        for l in f.loop_indices:
            p=verts[me.loops[l].vertex_index]
            uv.data[l].uv=(p[i]*6.5+.5,p[j]*6.5+.5)
            vc.data[l].color=(*(max(0,min(1,u*ao)) for u in col),1)
    return obj
def crest(x,y,z,col):
    s=1 if x>0 else -1
    for i in range(3):
        h=18-i*4.2
        plate(x,y+(i-1)*6*s,z-(18-h)*.42,4,h,col,-27*s,.8)

def shared(kind,skin,trim):
    compact=kind=='vx';long=kind=='sr'
    # Segmented contour under the raised central shell.
    delta=-15 if long else 9 if compact else 0
    shell([(-130,-42),(-130,-9),(-82,29),(146,29),(146,-31),(112,-68),(10,-68),(-14,-46)],56,D,4,m='Alloy')
    shell([(-107+delta,-37),(-125+delta,-146),(-112+delta,-158),(-68+delta,-150),(-74+delta,-126),(-60+delta,-51)],43,B,4,m='Tread',seg=2)
    shell([(-128+delta,-145),(-124+delta,-158),(-69+delta,-157),(-67+delta,-146)],48,G,2.2)
    for s in [-1,1]:
        shell([(-103+delta,-60),(-117+delta,-136),(-80+delta,-136),(-74+delta,-59)],3,D,.9,22*s,'Tread')
        for j in range(7):
            plate(s*23.6,-90+delta-j*1.5,-72-j*9,25,2,B,-5)
    shell([(-94,-98),(-94,-92),(-22,-89),(-4,-47),(5,-54),(-16,-98)],17,G,2.2)
    shell([(-72,-39),(-68,-69),(-55,-80),(-60,-64),(-58,-47)],13,trim,1.8)
    if not compact:
        # Angular opaque power pod, with inset identification bars.
        shell([(10,-38),(76,-46),(90,-112),(112,-155),(39,-176),(21,-127)],47,B,3.8,m='Tread')
        shell([(35,-167),(112,-148),(117,-163),(43,-181)],53,D,2)
        for s in [-1,1]:
            shell([(14,-67),(68,-58),(82,-113),(98,-150),(46,-161),(29,-123)],2.3,G,1,s*24)
            for j in range(4):
                shell([(22+j*11,-78),(29+j*11,-78),(38+j*11,-118),(49+j*11,-145),(42+j*11,-147),(32+j*11,-119)],2,D,.8,s*25.5)
            for k in range(3):plate(26.7*s,42+13*k,-88,7,3.5,trim if k<2 else K,0)
    else:
        shell([(54,-48),(102,-48),(114,-134),(65,-138)],49,B,4)
        box((0,88,-135),(53,58,14),G,2)
        for s in [-1,1]:
            for j in range(6):plate(24.8*s,80+j,-69-j*10,31,4,G,5)
    for s in [-1,1]:
        shell([(-123,-29),(-122,4),(130,3),(133,-35),(109,-63),(5,-63),(-20,-42),(-103,-42)],6,G,2,s*28,'Alloy')
        plate(31.5*s,50,-54,65,2,D)
        box((33*s,-72,-22),(8,34,15),B,2,'Alloy',turn(12))
        cyl((36*s,-82,-24),10,6,G,.7,'X',12)
        cyl((39*s,-82,-24),4.5,4,K,0,'X',8)
        rivet(s*31,-108,-17); rivet(s*31,97,-44)
        for j in range(3): plate(31.6*s,-55+5*j,-27,2,6,trim)
        plate(31.6*s,-19,-18,22,9,B)
        plate(32.5*s,-20,-18,15,4,T)
        shell([(5,-15),(68,-15),(58,-34),(11,-34)],2.1,D,.6,s*31.4)
        for j in range(4):plate(s*32.6,21+9*j,-24,5.8,7.8,CY if j<3 else K,-12,.95)
    # Layered top ridge
    end=288 if compact else 399 if long else 356
    box((0,(end-135)/2,54),(45,end+135,10),D,1.8,'Alloy')
    for j in range(0,end+117,15):
        if 84<j<200:continue
        box((0,-125+j,61),(46,10,6.8),G,.75,'Alloy')
    if not long:
        top=126 if compact else 133
        box((0,2,72),(59,108,23),D,4,'Alloy')
        box((0,-1,88),(75,93,26),B,4)
        box((0,-4,99),(67,77,10),G,2,'Alloy')
        if compact:
            band((0,-3,top),35,27,42,D,12)
            band((0,-24,top),34,28,5,T,12)
            band((0,-27,top),31,29,2,CY,12,'Arc')
        else:
            for s in (-1,1):
                box((36*s,-6,129),(10,47,64),D,2.4,'Alloy')
                beam((36*s,-6,156),(22*s,-6,173),10,47,D,1.9,'Alloy')
                box((36*s,16,130),(4,6,50),G,1)
                box((37*s,-30,130),(5,2,43),T,.6)
            box((0,-6,173),(52,46,10),G,2,'Alloy')
            box((0,-8,178),(35,28,1.5),B,.6)
            for j in [-1,0,1]:box((j*8,-8,179),(4,16,1),trim,0)
        for s in [-1,1]:
            cyl((s*39,11,89),13,11,G,1,'X',16)
            cyl((s*45,11,89),10,3,T,0,'X',12)
            box((s*46.9,11,89),(1,14,2),B,0,rot=turn(-26))
            rivet(s*37,-30,88,3)
        box((0,-49,89),(38,6,17),D,1)
        for j in range(3):box(((j-1)*9,-52.4,90),(5,2,3),CY,0,'Arc')
    box((0,-143,36),(83,25,20),B,3,'Alloy')
    for s in (-1,1):
        box((42*s,-143,36),(13,31,17),G,2,'Alloy')
        for k in range(4):box((s*48.6,-152+6*k,36),(1,2,9),K,0)
    box((0,-156,34),(47,3,9),G,1)
    for i in [0,1,2]:box(((i-1)*11,-158,34),(7,2,3),trim,0,'Pulse' if not compact else 'Arc')

def ar():
    begin('ar');section('Frostline')
    shared('ar',W,O)
    shell([(-358,-78),(-360,9),(-334,44),(-193,40),(-169,24),(-98,24),(-95,-18),(-254,-21),(-305,-74)],55,D,5,m='Tread',seg=2)
    shell([(-382,-88),(-380,27),(-354,37),(-345,10),(-347,-91)],65,B,4,m='Tread',seg=2)
    shell([(-344,7),(-313,50),(-182,47),(-141,21),(-153,5),(-242,1),(-300,-45),(-337,-49)],64,W,4.6,seg=2)
    for s in (-1,1):
        shell([(-328,-22),(-303,10),(-192,12),(-214,21),(-306,23),(-330,-8)],3,G,.8,s*32)
        plate(33*s,-308,-21,14,39,O,-42)
        rivet(s*32,-297,34); rivet(s*32,-183,23)
        label(32.5*s,-245,32,'AX   //   RL',15,D)
        for j in range(6): plate(32.9*s,-364,-68+j*14,16,3,G,7)
    # Interlocking, bevel-edged ceramic top shell.
    shell([(-153,9),(-140,49),(104,49),(147,12),(121,-12),(-126,-12)],77,W,4.8,seg=2)
    box((0,-1,48.8),(61,266,7),L,2)
    shell([(111,49),(285,49),(300,23),(300,-42),(163,-42),(135,-20),(146,9)],76,D,4,m='Alloy')
    shell([(240,50),(389,50),(404,30),(404,-38),(287,-38),(266,-8)],81,W,4.5,seg=2)
    shell([(401,43),(430,23),(430,-21),(400,-39)],71,G,3.2,m='Alloy')
    box((0,251,-44),(65,214,22),B,4,'Tread')
    for y in range(164,352,13):box((0,y,-55),(58,8,8),D,1.2,'Tread')
    for s in (-1,1):
        x=s*39
        shell([(-144,15),(-130,42),(-83,42),(-102,2),(-132,2)],2.1,D,.8,x)
        crest(40.2*s,-117,23,O)
        rivet(x,-126,-3,3);rivet(x,86,36);rivet(x,114,4)
        label(x,-34,24,'AR-27',34,B)
        label(x,-36,3.5,'RIFTLINE   //   R&D',10,G)
        plate(x,30,18,4,41,O,-24)
        plate(x,44,18,13,41,O,-24)
        plate(x,56,18,3,41,D,-24)
        box((40*s,88,13),(5,27,17),G,1.8,'Alloy')
        box((43*s,88,13),(3,22,10),B,1.3)
        for i in range(3):plate(44.6*s,81+7*i,13,4,5,O,0,.7)
        shell([(116,46),(233,46),(248,18),(244,4),(162,4)],4,W,1.2,39*s)
        for i in range(6):plate(41.4*s,155+i*14,31,8,20,B,28,1.1)
        shell([(145,-11),(245,-11),(264,-33),(167,-33)],6,G,1.5,40*s,'Alloy')
        for i in range(5):plate(43.5*s,168+i*16,-22,10,9,K,20)
        rivet(43*s,248,-25,3)
        shell([(252,44),(273,44),(313,-34),(290,-34)],2,O,.7,s*41)
        shell([(279,44),(285,44),(325,-34),(319,-34)],2,O,.4,s*41)
        box((s*41,352,19),(4,84,27),D,1.5)
        for j in range(5):plate(s*43.5,322+j*15,19,8,16,B,15)
        rivet(40.5*s,387,-21)
        label(41*s,348,-18,'27',28,G)
        rivet(35.5*s,414,3,4)
    for y in (296,310,324):box((0,y,50),(78,8,1.55),O,0)
    cyl((0,458,0),20,88,B,.7,n=20)
    cyl((0,428,0),28,19,G,1.2,n=12)
    for i in range(5):cyl((0,441+i*7,0),23,3,D,.45,n=16)
    cyl((0,484,0),23,8,O,.8,n=20)
    cyl((0,530,0),30,87,D,2,n=12)
    cyl((0,499,0),32,12,B,1,n=12)
    cyl((0,569,0),32,15,B,.8,n=12)
    for s in (-1,1):
        for j in range(3):plate(29.3*s,514+j*16,0,10,13,K,16)
        plate(29.6*s,536,10,35,2,O,0)
    cyl((0,576,0),21,6,T,.5,n=20)
    cyl((0,579,0),16,3,K,0,n=20)
    band((0,581,0),13,10,2,O,16,'Pulse')
    finish()
def vx():
    begin('vx');section('Kestrel')
    C='22636c';P='2c8189';V='9bf5dd'
    shared('vx',C,CY)
    # Negative-space rear arch and luminous inlays.
    shell([(-252,-77),(-263,-65),(-263,20),(-242,44),(-131,44),(-86,7),(-103,-19),(-197,-8),(-225,-30),(-226,-69)],49,B,5.5,seg=2)
    box((0,-258,-29),(60,25,101),D,6,'Tread',seg=2)
    shell([(-250,17),(-228,48),(-143,48),(-124,29),(-155,10)],61,C,3.5)
    for s in (-1,1):
        beam((19*s,-239,-61),(19*s,-123,-24),12,18,G,3,'Alloy')
        plate(31*s,-182,25,47,4,V)
        rivet(31*s,-221,29)
        for i in range(5):plate(30.5*s,-257,-66+i*13,12,4,B)
    shell([(-144,17),(-126,51),(111,51),(171,2),(142,-36),(87,-28),(-12,-8),(-110,-10)],78,C,6,seg=2)
    shell([(105,50),(272,50),(306,11),(293,-42),(151,-42),(163,-7)],85,B,6,m='Alloy',seg=2)
    shell([(183,51),(283,51),(322,32),(322,-28),(287,-49),(184,-49),(205,0)],92,C,5,seg=2)
    shell([(290,28),(357,28),(374,-19),(349,-35),(310,-35)],71.5,D,4)
    shell([(134,-34),(260,-34),(241,-86),(181,-87)],64,G,5,m='Tread')
    for s in [-1,1]:
        shell([(-114,-4),(-19,-4),(79,-21),(124,-18),(81,-34),(-104,-30)],11,P,2.7,34*s)
        box((39*s,-65,17),(5,106,39),D,1.8)
        label(42*s,-65,18,'VX-9',33,V)
        plate(39.4*s,1,21,6,42,V,23)
        plate(39.4*s,13,21,12,42,P,23)
        crest(s*39.6,43,22,B)
        rivet(s*39,83,27)
        rivet(s*39,-98,-19)
        shell([(115,42),(173,42),(189,7),(176,-25),(163,-25)],3,P,1,43*s)
        for j in range(3):plate(45*s,142+j*13,27,8,17,D,21)
        plate(46.5*s,218,1,9,83,V,0)
        box((46.5*s,260,22),(4,57,21),B,1.5)
        box((48*s,262,22),(3,43,8),CY,1,'Arc')
        label(46.5*s,260,-12,'SWIFT',12,W)
        rivet(46*s,297,-14)
        for j in range(4):plate(32.3*s,175+j*13,-66,5,23,B,-21)
        plate(36.8*s,336,-3,5,45,V,-12)
    for i in range(6):box((0,168+i*15,-49),(72,7,10),D,2)
    cyl((0,360,0),33,22,B,.7,n=14)
    cyl((0,377,0),29,12,P,.6,n=16)
    cyl((0,401,0),31,39,G,2.8,n=12)
    for i in range(3):cyl((0,390+10*i,0),32,6,B,.5,n=12)
    cyl((0,419,0),28,10,D,.7,n=12)
    cyl((0,424,0),22,3,K,0,n=12)
    band((0,425,0),17,14,2,CY,16,'Arc')
    finish()

def sr():
    begin('sr');section('Nocturne')
    P='605d69';M='3c424f';J='e36c3a';E='eacb99'
    shared('sr',M,J)
    shell([(-433,-92),(-421,2),(-299,19),(-254,-14),(-302,-35),(-342,-35),(-359,-55),(-380,-91)],53,B,5,seg=2)
    shell([(-449,-107),(-444,28),(-421,38),(-416,-109)],66,D,4,m='Tread',seg=2)
    shell([(-412,20),(-385,53),(-218,53),(-177,32),(-119,32),(-95,0),(-254,-8),(-365,-3)],63,G,4)
    shell([(-371,44),(-347,65),(-240,65),(-225,46)],70,B,3,m='Tread')
    for s in [-1,1]:
        beam((s*18,-385,-81),(s*18,-238,-15),18,22,G,2,'Alloy')
        shell([(-418,-65),(-400,14),(-346,12),(-384,-56)],6,M,2,s*27)
        for j in range(3):plate(31*s,-392+j*13,-25,6,40,J if j==0 else B,-21)
        rivet(31*s,-402,-52);rivet(31*s,-364,2)
        label(32*s,-297,25,'BLACK   //   ICE',16,L)
        for i in range(7):plate(33.5*s,-434,-89+15*i,13,5,B)
    shell([(-187,19),(-161,51),(245,51),(294,5),(273,-29),(152,-42),(130,-38),(-100,-14)],78,M,5,m='Alloy',seg=2)
    shell([(182,32),(249,51),(387,51),(447,13),(447,-29),(387,-40),(219,-40)],80,G,4.5,seg=2)
    shell([(383,36),(489,28),(489,-27),(387,-30)],64,M,3)
    box((0,270,-47),(69,228,26),D,3.2,'Tread')
    for i in range(11):box((0,180+i*18,-61),(56,8,10),B,1.5,'Tread')
    for s in [-1,1]:
        shell([(-163,13),(-148,42),(-61,42),(-33,11),(-115,2)],6,B,2,s*39)
        label(42.5*s,-101,24,'SR-82',24,E)
        rivet(39*s,-113,-4)
        shell([(-49,41),(144,41),(160,24),(145,-2),(0,-2)],3.3,B,1,s*40)
        box((s*42,56,24),(6,143,19),T,1.6,'Alloy')
        box((s*45,51,24),(3,128,9),K,.9)
        for j in range(9):plate(47*s,7+j*12,24,4,8,G,-16)
        plate(42*s,118,11,21,4,J)
        for j in range(3):plate(s*40,174+j*13,15,7,53,J,-22)
        shell([(222,38),(355,38),(375,5),(350,-27),(246,-27)],5,D,1.3,s*41.5)
        for j in range(7):plate(44.5*s,249+16*j,16,11,22,K,23)
        for j in range(6):plate(44.5*s,260+16*j,-9,10,14,K,-23)
        plate(40.5*s,383,3,9,67,J)
        rivet(40*s,414,-8)
        label(32.5*s,465,1,'82',24,W)
    # Oversized silhouette and concentric light channel.
    for y in [-78,74]:
        box((0,y,75),(68,53,28),B,3)
        box((0,y,104),(51,43,45),D,4)
        band((0,y,140),43,31,33,G)
        for s in [-1,1]:
            cyl((33*s,y,79),11,9,T,.9,'X',10)
            cyl((38*s,y,79),5,2,B,0,'X',6)
    band((0,0,140),37,31,328,D,24)
    for s in [-1,1]:
        band((0,s*151,140),49,30,85,B,24)
        band((0,s*137,140),51,48,18,G,24)
        for i in range(3):band((0,s*(154+i*8),140),52,48,5,T,24)
        band((0,s*182,140),50,48,7,J,24)
        band((0,s*193,140),46,33,9,D,24)
        band((0,s*198,140),40,32,3,K,24)
        band((0,s*200,140),35,31,2,'f8c598',24,'Pulse')
        cyl((44*s,3,140),24,28,B,.7,'X',16)
        cyl((60*s,3,140),21,9,P,.9,'X',16)
        cyl((65*s,3,140),16,2,T,.9,'X',12)
    cyl((0,2,181),26,31,B,1,'Z',20)
    cyl((0,2,195),27,8,G,.7,'Z',20)
    cyl((0,2,200),20,3,P,.8,'Z',20)
    cyl((0,577,0),18,216,B,.9,n=20)
    cyl((0,500,0),26,37,D,.9,n=14)
    for i in range(5):cyl((0,523+9*i,0),24,5,T,.6,n=12)
    cyl((0,579,0),20,14,J,.6,n=16)
    cyl((0,660,0),23,33,G,1.2,n=16)
    cyl((0,733,0),32,126,B,1.5,n=12)
    for y in (683,759,783):cyl((0,y,0),34,14,G,1,n=12)
    cyl((0,698,0),32,7,J,.8,n=16)
    for s in [-1,1]:
        for i in range(3):plate(31*s,715+12*i,0,6,16,G,-25)
    cyl((0,794,0),27,10,D,1,n=16)
    cyl((0,799,0),17,3,K,.4,n=16)
    finish()

def loft(rows,c,n=10,soft=.9):
    """Rows hold height, center, lateral and sagittal radii."""
    def fn(v):return math.copysign(abs(v)**soft,v)
    vs=[]
    for z,x,y,w,d in rows:
        for i in range(n):
            a=(i+.5)*2*pi/n
            vs.append((x+w*fn(cos(a)),y+d*fn(sin(a)),z))
    nn=len(rows)-1
    fs=[tuple(range(n)),tuple(range(n*nn,n*(nn+1)))]
    for j in range(nn):
        fs.extend([(i+j*n,(i+1)%n+j*n,(i+1)%n+(j+1)*n,i+(j+1)*n) for i in range(n)])
    part(vs,fs,c)
def limb(p,q,r,r2,c,n=10):
    d=V(q)-V(p)
    cyl((V(p)+V(q))*.5,r,d.length,c,0,'Z',n,r2=r2,rot=V((0,0,1)).rotation_difference(d).to_matrix())
def unit():
    begin('unit')
    cloth='393f3e';fold='474d4a';armor='646b60';edge='7f8577';strap='888674';leather='242622'
    section('Body')
    loft([(849,0,-15,143,92),(928,0,-23,184,110),(998,0,-21,161,103),(1085,0,-4,162,110),
          (1200,0,12,171,125),(1325,0,34,213,140),(1430,0,40,242,134),(1505,0,49,192,108),
          (1549,0,50,104,85)],cloth,12,.79)
    loft([(1030,0,-15,157,115),(1108,0,-3,175,132),(1198,0,18,183,140),(1260,0,25,203,142),
          (1434,0,38,219,150),(1490,0,43,197,140),(1513,0,40,166,111)],B,12,.7)
    loft([(1070,0,-5,181,136),(1180,0,9,194,158),(1360,0,42,206,154),(1437,0,43,211,158),
          (1488,0,52,174,131)],armor,12,.69)
    loft([(1470,0,53,146,109),(1517,0,54,159,126),(1540,0,53,130,117),(1565,0,61,113,107),(1615,0,64,92,94)],D,12,.73)
    loft([(1500,0,51,148,112),(1520,0,52,158,133),(1535,0,60,140,123)],fold,12,.73)
    loft([(969,0,-20,184,126),(998,0,-20,190,130),(1044,0,-16,184,121)],B,12,.67)
    box((0,114,1008),(108,28,61),T,10)
    box((0,126,1011),(84,14,38),B,5)
    # Offset upper panels, pouches and webbing.
    box((0,173,1320),(321,60,286),cloth,25,rot=turn(-6))
    box((0,195,1382),(238,45,135),armor,22,rot=turn(-6))
    box((0,213,1400),(142,24,54),B,6)
    for k in range(3):box((k*24-26,226,1400),(13,3,31-k*6),O,0,rot=turn(-25,'Y'))
    for i in range(3):
        box((0,216-i*2,1355-i*31),(230,16,14),strap,2)
    for i in [-1,0,1]:
        x=i*95
        box((x,211,1202),(92,88,188),cloth,12)
        box((x,237,1242),(94,48,79),edge,8)
        box((x,262,1219),(25,12,82),strap,1)
        box((x,267,1196),(31,12,27),B,3)
        box((x,251,1148),(85,14,24),armor,2)
    for s in [-1,1]:
        beam((116*s,183,1290),(151*s,163,1490),47,35,strap,6)
        beam((151*s,173,1488),(152*s,-67,1504),53,53,cloth,12)
        box((s*141,196,1414),(53,26,41),B,4,rot=turn(11*s,'Y'))
        box((s*142,210,1415),(30,9,15),O,1)
        box((s*179,123,1243),(63,103,126),D,9,rot=turn(23*s,'Z'))
        box((s*184,158,1283),(70,45,56),armor,6,rot=turn(23*s,'Z'))
        box((s*164,35,991),(84,103,120),cloth,9)
        box((s*197,33,1014),(31,105,49),armor,5)
        box((s*201,31,987),(16,22,49),B,2)
        box((s*130,-104,986),(87,82,96),fold,8,rot=turn(-25*s,'Z'))
        for j in range(3):
            box((s*185,15,1130+j*39),(22,147,22),D,2)
    box((0,-114,1305),(303,165,391),cloth,30,rot=turn(-6))
    box((0,-176,1330),(238,115,276),armor,23,rot=turn(-5))
    box((0,-233,1358),(160,23,113),B,9,rot=turn(-5))
    for i in range(3):box(((i-1)*35,-242,1362),(20,16,48),F,2,'Signal',turn(28,'Y'))
    for s in [-1,1]:
        box((s*124,-182,1256),(37,95,234),D,8,rot=turn(-6))
        box((s*101,-211,1237),(38,48,143),strap,5)
    beam((-139,-129,1439),(-164,-138,1655),11,12,B,1)
    finish()
    section('Head',(0,57,1568))
    loft([(1549,1,95,69,86),(1573,0,97,87,103),(1613,0,87,99,117),
          (1702,0,68,118,126),(1773,0,67,108,111),(1802,0,61,85,88)],B,12,.78)
    loft([(1581,0,89,69,122),(1615,0,100,84,119),(1662,0,97,94,108),
          (1709,0,85,98,116)],cloth,12,.82)
    for i in range(3):
        box((0,212,1602+14*i),(93-10*i,13,8),D,2)
    # Continuous wraparound visor with an angular lower edge.
    for s in [-1,1]:
        box((s*57,190,1708),(130,41,92),K,13,rot=turn(-19*s,'Z'))
        box((s*54,207,1703),(115,22,69),F,8,'Signal',turn(-19*s,'Z'))
        box((s*53,219,1724),(102,3,5),O,0,rot=turn(-19*s,'Z'))
        beam((81*s,174,1668),(53*s,174,1577),31,36,D,5)
        box((s*101,132,1677),(35,86,83),D,8)
        cyl((116*s,74,1677),63,41,cloth,3,'X',12)
        cyl((135*s,74,1677),49,28,B,3,'X',12)
        cyl((148*s,74,1677),33,8,armor,1,'X',10)
        cyl((152*s,74,1677),21,4,B,1,'X',10)
    loft([(1698,0,49,126,133),(1754,0,70,144,166),(1800,0,64,137,146),(1844,0,47,94,106),
          (1857,0,46,61,71)],D,16,.87)
    loft([(1737,0,63,145,167),(1757,0,67,147,175),(1774,0,68,141,161)],B,16,.82)
    box((0,220,1778),(87,58,66),cloth,8,rot=turn(12))
    box((0,246,1787),(56,32,58),K,6,rot=turn(12))
    box((0,259,1791),(37,17,31),G,4,rot=turn(12))
    box((0,59,1854),(57,106,13),B,4)
    for s in [-1,1]:
        box((s*132,79,1762),(41,167,38),G,6,rot=turn(-6))
        for k in range(4):box((s*153,29+k*30,1766-k*3),(6,19,14),B,2)
        box((s*71,40,1836),(43,101,22),cloth,4,rot=turn(27*s,'Y'))
    finish()
    for s,suffix in [(-1,'L'),(1,'R')]:
        hip=V((96*s,-16,919))
        knee=V((146*s,105-59*s,493))
        ankle=V((151*s,-25-74*s,139))
        section('Leg'+suffix,hip)
        x,y,z=knee
        ax,ay,az=ankle
        loft([(428,x,y-11,71,76),(520,x,y,87,95),(575,x,y-7,82,99),(625,137*s,y-24,99,106),
              (699,134*s,y-45,104,108),(740,132*s,y-53,96,101),(818,113*s,-7,112,117),(920,99*s,-16,93,108),(949,92*s,-20,63,70)],fold,10,.87)
        loft([(80,ax,ay,69,77),(203,ax,ay,65,74),(237,ax,ay+12,81,92),(275,ax,ay+27,77,88),
              (381,x,y-49,85,101),(442,x,y-15,78,77),(504,x,y,71,74)],cloth,10,.85)
        for k in [.19,.35,.69]:
            p=knee.lerp(hip,k)
            limb(p-V((0,0,16)),p+V((0,0,17)),94 if k<.2 else 103,98 if k<.2 else 112,D)
        box((s*209,y-18,717),(82,146,164),cloth,14,rot=turn(12))
        box((s*245,y-14,747),(32,138,67),armor,8,rot=turn(12))
        box((s*259,y-9,724),(15,24,62),strap,3,rot=turn(12))
        box((x,y+68,z),(149,88,178),B,28,rot=turn(-4))
        box((x,y+104,z),(120,61,130),armor,23,rot=turn(-4))
        box((x,y+133,z),(85,16,54),D,7,rot=turn(-4))
        for k in range(2):box((x,y+142,z-10+k*20),(64,7,6),G,1,rot=turn(-4))
        beam((x,y+45,431),(ax,ay+67,190),92,46,D,12)
        beam((x,y+72,395),(ax,ay+88,237),49,12,G,5)
        box((ax,ay,160),(147,163,106),B,21)
        box((ax,ay+52,81),(150,270,115),leather,25)
        box((ax,ay+52,30),(158,275,60),K,15)
        box((ax,ay+131,84),(153,113,82),D,17)
        for k in range(4):box((ax,ay+100-10*k,121+17*k),(83,17,13),fold,3)
        for k in range(5):box((ax,ay-46+45*k,23),(160,24,21),D,2)
        finish()
        shoulder=V((235*s,34,1441))
        elbow=V((-142,312,1245) if s<0 else (284,109,1171))
        hand=V((91,577,1312) if s<0 else (91,304,1282))
        section('Arm'+suffix,shoulder)
        limb(shoulder,elbow,101,69,cloth)
        for t0,t1,r,r2,c in [(.18,.37,103,91,armor),(.35,.45,94,97,D),(.49,.62,86,92,fold),(.66,.76,91,84,fold),(.8,.93,85,81,B)]:
            limb(shoulder.lerp(elbow,t0),shoulder.lerp(elbow,t1),r,r2,c)
        box((244*s,58,1401),(169,214,215),D,39,rot=turn(19*s,'Y'),seg=2)
        box((272*s,56,1426),(142,209,166),armor,29,rot=turn(17*s,'Y'))
        box((333*s,53,1410),(26,129,89),B,8,rot=turn(17*s,'Y'))
        for i in range(3):box(((344-4*i)*s,24+i*29,1407),(16,16,41),F,1,rot=turn(-22))
        box((257*s,151,1429),(109,34,37),F,6,'Signal',rot=turn(14*s,'Y'))
        box(elbow,(158,154,154),D,38,seg=2)
        limb(elbow.lerp(hand,.03),elbow.lerp(hand,.82),83,54,fold)
        for t0,t1,r,r2,c in [(.13,.29,84,85,B),(.31,.62,85,65,armor),(.63,.75,68,65,B),(.75,.88,62,58,cloth)]:
            limb(elbow.lerp(hand,t0),elbow.lerp(hand,t1),r,r2,c)
        box(hand,(93,108,108),B,21,seg=2)
        for i in range(4):
            box(hand+V((24*s,44,35-20*i)),(73,39,19),D,7)
        box(hand+V((-24*s,25,42)),(36,85,32),leather,7)
        finish()

def awm():
    """Saker | opaque fictional long-form skin for the Nocturne avatar pose."""
    begin('awm');section('Saker')
    moss='7b8865';loden='535f49';clay='b3b69b';shale='343e3c';night='1d2829';amber='ffac2d'
    shared('sr',moss,amber)

    # Swept silhouette and floating feather motif on the rear panels.
    shell([(-449,-117),(-448,41),(-427,43),(-414,-101),(-429,-119)],72,B,5,m='Tread',seg=2)
    shell([(-427,-95),(-427,41),(-351,50),(-222,39),(-147,22),(-95,-15),(-218,-17),(-323,-56),(-352,-103)],65,loden,5,seg=2)
    shell([(-411,37),(-383,66),(-215,66),(-165,32)],72,night,5,seg=2)
    shell([(-398,53),(-382,70),(-264,70),(-220,51)],74,moss,3)
    shell([(-379,-61),(-292,-78),(-160,-90),(-126,-55),(-111,-65),(-152,-124),(-352,-103)],47,shale,4)
    shell([(-249,-81),(-154,-90),(-131,-69),(-129,-87),(-152,-111),(-213,-103)],54,moss,2.8)
    for s in [-1,1]:
        x=33*s
        shell([(-415,-47),(-411,24),(-252,18),(-293,-10),(-355,-19),(-386,-60)],4.2,moss,1.5,x)
        shell([(-401,-14),(-371,12),(-304,8),(-341,-2),(-386,-2)],2,night,.55,s*35.5)
        shell([(-401,-34),(-377,-8),(-347,-8),(-376,-17)],2,amber,.55,s*35.5)
        rivet(s*35,-399,11);rivet(s*32.5,-367,-73)
        for j in range(6):plate(36.4*s,-438,-87+j*20,11,6,G,-6)
        for j in range(4):plate(33*s,-257+j*16,10,9,22,D,23)
        plate(s*27,-176,-99,32,6,amber,-4)
    # Staggered outer cladding. Inset geometric mark takes the full side panel.
    shell([(-190,19),(-161,51),(232,51),(293,23),(315,-41),(121,-37),(104,-9),(-103,-9),(-160,-34)],80,moss,4.4,seg=2)
    shell([(196,-15),(272,51),(398,51),(434,40),(505,38),(539,1),(458,-37),(228,-42)],75,shale,4.6,seg=2)
    shell([(355,43),(469,43),(527,28),(603,27),(571,-23),(421,-45)],68,loden,3.7)
    box((0,277,-45),(71,258,23),night,3.9,'Tread')
    for j in range(12):box((0,175+19*j,-56),(66,11,12),shale,2.8,'Tread')
    for s in [-1,1]:
        x=s*40.4
        shell([(-139,4),(-121,43),(15,43),(-11,-3),(-123,-3)],5,night,1.3,x)
        label(s*43.6,-63,19,'AWM',42,W)
        plate(x,22,20,9,49,amber,-29)
        plate(x,36,20,5,51,D,-29)
        label(s*40.6,99,28,'SAKER   //   04',14,W)
        box((x,100,9),(5,91,12),D,1.7)
        for j in range(6):
            box((s*43,65+j*14,9),(1,10,4),amber if j<4 else K,0,'Pulse' if j<4 else 'Ceramic')
        rivet(x,-160,-1);rivet(x,173,32)
        # Three stylized swept feathers.
        shell([(122,-30),(197,22),(249,25),(202,11)],2.4,night,.6,x)
        shell([(174,-29),(225,4),(262,8),(240,-7)],2.4,amber,.55,x)
        shell([(216,-29),(253,-9),(278,-8),(263,-23)],2.4,clay,.5,x)
        shell([(279,40),(401,40),(430,23),(377,4),(304,4)],8,moss,2.4,s*39)
        for j in range(6):plate(s*43.4,311+j*15,23,9,18,K,26)
        shell([(320,-9),(405,-9),(373,-32),(324,-32)],7,D,1.9,s*39)
        for j in range(4):plate(s*42.7,337+j*12,-20,7,10,clay,-29)
        shell([(434,31),(517,21),(485,-14),(411,-24)],5,moss,1.7,s*39)
        rivet(42*s,446,13);plate(s*42,476,5,8,36,amber,-27)
        label(34.6*s,545,7,'04',27,clay)
    # Camera-facing faceted halo with an open central window.
    box((0,9,76),(75,181,28),night,4.5)
    box((0,9,95),(59,118,25),shale,3.1)
    band((0,7,140),41,31,352,night,16)
    band((0,24,140),51,38,133,loden,8,'Ceramic')
    for s in [-1,1]:
        box((s*48,24,140),(7,124,32),D,3)
        label(52*s,24,140,'AWM',27,clay)
        for y in [-69,73]:
            cyl((39*s,y,79),11,9,G,1,'X',10)
            cyl((44*s,y,79),6,4,K,.5,'X',6)
        band((0,s*129,140),50,36,52,D,12)
        band((0,s*125,140),52,48,10,amber,12,'Ceramic')
        band((0,s*169,140),55,33,43,B,12)
        band((0,s*173,140),57,52,26,moss,12,'Ceramic')
        band((0,s*191,140),51,35,12,shale,12)
        band((0,s*197,140),48,33,6,B,12)
        band((0,s*200,140),38,33,2.5,amber,20,'Pulse')
        for j in [-1,0,1]:
            box((s*55,-172,140+j*8),(3,18,3.4),D,.6)
    box((0,12,189),(47,72,18),shale,3.5)
    box((0,5,198),(31,48,5),G,.9)
    for j in range(3):box((0,-9+j*12,201),(19,5,2),amber,.3)

    # Faceted accent on the leading edge.
    cyl((0,623,0),19,171,B,1.2,n=12)
    cyl((0,582,0),26,39,D,.7,n=12)
    cyl((0,602,0),25,13,amber,.9,n=12)
    for j in range(4):cyl((0,616+j*12,0),24,7,shale,.7,n=12)
    cyl((0,683,0),22,31,G,.7,n=12)
    shell([(685,-20),(705,27),(769,27),(796,7),(796,-18),(725,-31)],58,night,4.5,m='Alloy')
    for s in [-1,1]:
        shell([(698,-14),(714,21),(763,21),(788,4),(783,-9),(731,-22)],6,moss,1.6,s*29)
        for j in range(3):plate(32.3*s,722+j*16,1,9,22,B,19)
        plate(32.3*s,768,2,4,12,amber,20)
    cyl((0,794,0),23,10,D,1,n=10)
    cyl((0,799,0),15,2.5,K,0,n=12)
    finish()

def enamel(x,y,z,r=4,c=G):
    """Two-layer faceted ceramic stud."""
    s=1 if x>0 else -1
    cyl((x,y,z),r+1,2,K,0,'X',8)
    cyl((x+s,y,z),r*.72,2,c,0,'X',6)

def glyph(x,y,z,k,c):
    # Mini vector enamel graphic from the original Riftline emblem.
    s=1 if x>0 else -1
    for row in [[(15,2),(53,2),(45,13),(10,13)],[(8.5,16.5),(24,16.5),(11,42),(0,42)],[(27.5,16.5),(43,16.5),(36,26),(28,26),(39,42),(25,42),(19,31)]]:
        shell([(y+(u-26)*k*s,z+(22-v)*k) for u,v in row],.65,c,0,x)

def luminous(p,d,c,turnX=0):
    box(p,d,c,0,'Arc' if codeid=='volt' else 'Pulse',rot=turn(turnX))

def frame(color,trim,height,depth,r,n,shift=0):
    # Shared hand pose surface with a clear polygonal game reticle window.
    shell([(-118+shift,-30),(-128+shift,-139),(-112+shift,-154),(-65+shift,-145),(-75+shift,-116),(-61+shift,-51)],46,B,4)
    shell([(-132+shift,-138),(-126+shift,-157),(-66+shift,-153),(-62+shift,-142)],51,D,2)
    shell([(-91+shift,-104),(-90+shift,-93),(-24,-85),(-13,-39),(2,-47),(-13,-97)],18,G,1.9)
    shell([(-128,-28),(-78,-12),(97,-28),(89,-53),(6,-63),(-13,-49),(-126,-51)],57,D,2.7)
    box((0,0,height-r-5),(66,depth+21,23),D,3)
    band((0,0,height),r,r-7,depth,B,n)
    band((0,3-depth*.5,height),r+2.5,r-2,10,color,n)
    band((0,-3-depth*.5,height),r+.2,r-6,3,G,n)
    band((0,-5-depth*.5,height),r-2,r-4,2,trim,n,'Arc' if codeid=='volt' else 'Pulse')
    box((0,-10-depth*.5,height-r-7),(41,5,14),B,.8)
    for j in [-1,0,1]:luminous((j*10,-13-depth*.5,height-r-7),(6,1.5,4),trim)
    for s in [-1,1]:
        shell([(-112+shift,-57),(-119+shift,-127),(-84+shift,-128),(-78+shift,-60)],3,D,1,s*23)
        for j in range(5):plate(s*24.8,-96+shift-j*1.3,-72-j*12,27,4,B,-8)
        plate(s*24.9,shift-95,-63,19,4,trim)
        cyl((35*s,6,height-r-5),9,7,G,.8,'X',8)
        cyl((39*s,6,height-r-5),5,2,K,0,'X',6)
        enamel(28.5*s,-50,-42,4)
        plate(29*s,9,-44,32,4,trim)

def nova():
    begin('nova');section('Nova')
    ink='2a2026';red='c4322b';ember='f34232';burgundy='771f27';salmon='ffafa0'
    frame(red,F,126,55,42,8,9)
    # Truncated aft cowl. The dark gap frames the red top streak.
    shell([(-273,-66),(-262,28),(-230,46),(-62,47),(-91,-30),(-196,-22),(-226,-76)],65,ink,5)
    shell([(-275,-73),(-273,20),(-248,34),(-246,-66)],72,B,4)
    shell([(-254,16),(-219,59),(-83,59),(-58,29),(-131,3)],76,red,4)
    shell([(-173,27),(-143,69),(65,69),(74,6),(-28,-33),(-112,-30)],87,D,4)
    shell([(-132,8),(-102,74),(17,74),(17,25),(-42,-11)],96,ember,4.2)
    box((0,13,75),(72,101,16.5),ink,3)
    # Twin stacked facets around the luminous sun crest.
    shell([(-11,51),(44,68),(278,68),(354,37),(363,-36),(289,-57),(63,-57),(26,-24)],102,ink,6)
    shell([(26,-22),(84,-47),(109,-116),(67,-145),(20,-139),(7,-76)],85,burgundy,5)
    shell([(14,-122),(92,-124),(87,-153),(25,-153)],91,D,4)
    shell([(88,67),(135,81),(292,81),(350,26),(336,-48),(238,-55),(170,-35)],110,red,6,seg=2)
    box((0,183,-53),(87,155,23),D,4)
    for j in range(6):box((0,137+j*19,-63),(79,11,8),B,1)
    box((0,208,81),(47,143,9),ink,2)
    for j in range(5):box((0,162+j*23,86),(35,10,3),G,.6)
    for s in [-1,1]:
        plate(38.2*s,-190,34,69,7,B,-3)
        enamel(38*s,-225,26,3.5)
        for i in range(4):plate(36*s,-260,-48+i*16,12,5,G,3)
        glyph(44.2*s,-125,31,.67,W)
        label(48.6*s,-50,41,'NX-6',36,W)
        plate(48.4*s,-42,19,42,3,salmon)
        shell([(19,-111),(9,-68),(27,-51),(61,-64),(76,-111)],5,ink,1.5,43*s)
        for j in range(3):plate(s*46,42,-80-j*11,26,5,ember)
        enamel(s*55,303,-29)
        plate(s*55.6,281,21,13,84,ink,29)
        plate(s*55.6,299,21,6,75,W,29)
        for j in range(4):
            plate(55.4*s,201+j*13,32,8,38,burgundy,19)
            luminous((56.5*s,201+j*13,32),(1,3,24),O,19)
        label(55.5*s,231,-14,'06',30,W)
        # Sun motif reads from either side of the avatar.
        cyl((56*s,107,14),73,18,D,3,'X',12)
        cyl((67*s,107,14),62,10,B,1,'X',12)
        cyl((73*s,107,14),49,6,red,2,'X',12)
        cyl((77*s,107,14),32,8,ink,0,'X',12)
        cyl((81*s,107,14),24,3,O,0,'X',12,'Pulse')
        cyl((83*s,107,14),15,3,burgundy,0,'X',6)
        for j in range(8):
            a=j*pi*.25
            plate(72.5*s,107+55*cos(a),14+55*sin(a),5,17,ember,j*45)
    cyl((0,357,0),58,56,D,3,n=10)
    cyl((0,372,0),62,22,B,2,n=10)
    cyl((0,390,0),54,18,ember,.9,n=10)
    cyl((0,407,0),57,27,ink,2,n=10)
    cyl((0,421,0),41,7,K,.9,n=10)
    band((0,425,0),35,29,2,O,12,'Pulse')
    finish()

def volt():
    begin('volt');section('Volt')
    pearl='eeeffa';violet='9375ca';indigo='534c86';carbon='292941';haze='c3bae6'
    frame(haze,CY,133,68,39,16)
    # Split tail sweeping into a single light ribbon.
    shell([(-372,-60),(-367,12),(-312,45),(-165,47),(-107,17),(-173,6),(-301,7),(-340,-23),(-342,-72)],54,indigo,4)
    shell([(-367,9),(-289,55),(-119,54),(-91,29),(-215,18),(-336,23)],68,pearl,4)
    shell([(-369,-78),(-365,-38),(-316,-46),(-184,-7),(-100,-19),(-233,-40),(-322,-83)],43,violet,3)
    box((0,-363,-40),(58,21,90),carbon,4)
    shell([(-155,-34),(-176,17),(-122,58),(164,58),(205,-17),(111,-49),(-78,-26)],76,carbon,5)
    shell([(-129,32),(-116,69),(131,69),(192,49),(147,10),(-74,12)],86,pearl,4)
    shell([(-140,20),(-84,-4),(116,-8),(101,-32),(-26,-29),(-112,-18)],82,violet,3)
    shell([(32,-35),(107,-29),(86,-89),(56,-117),(-3,-116),(21,-88)],58,carbon,4)
    shell([(-4,-113),(64,-114),(46,-131),(-17,-130)],66,haze,2)
    box((0,-9,78),(58,114,29),violet,4)
    box((0,2,91),(42,96,12),carbon,2)
    shell([(128,55),(375,46),(489,14),(474,-17),(329,-32),(185,-50),(113,-47)],73,indigo,4)
    shell([(130,68),(318,68),(478,35),(426,14),(249,11),(182,38)],80,haze,4)
    shell([(115,-39),(180,-6),(327,-5),(403,-19),(274,-51),(181,-64)],86,pearl,4)
    box((0,227,-54),(65,119,18),carbon,3)
    shell([(384,37),(472,29),(521,18),(496,-28),(390,-26),(419,1)],84,pearl,4)
    for s in [-1,1]:
        plate(34.5*s,-260,39,81,8,violet)
        for j in range(3):plate(s*34.7,-191+j*11,39,7,19,indigo,-24)
        luminous((s*27.4,-270,14),(1.5,84,5),CY)
        enamel(34*s,-308,33)
        glyph(43.5*s,-97,41,.57,violet)
        label(43.6*s,-14,39,'VT-12',33,indigo)
        plate(43.4*s,66,40,13,43,violet,-22)
        plate(43.5*s,85,40,7,43,haze,-22)
        enamel(43*s,118,46)
        luminous((38.6*s,30,4),(2,186,4),CY)
        luminous((38.7*s,145,13),(2,48,4),CY,22)
        shell([(8,-107),(39,-57),(80,-55),(49,-104)],6,violet,1,30*s)
        for i in range(4):plate(33.6*s,32+i*9,-87+i*4,4,15,haze,-31)
        luminous((38*s,205,13),(3.2,78,5),CY,-12)
        luminous((37.5*s,322,5),(3,157,5),CY)
        plate(40.7*s,245,46,110,10,indigo)
        for j in range(6):plate(41.5*s,213+j*15,46,8,5,haze,-13)
        plate(s*43.6,208,-31,71,4,indigo)
        for j in range(3):plate(43.5*s,279+j*13,-25,7,25,violet,-24)
        label(42.6*s,458,3,'12',39,indigo)
        enamel(s*42,487,-13)
    box((0,230,68),(45,157,6),indigo,1)
    for j in range(7):box((0,173+j*19,72),(36,9,4),violet,.6)
    luminous((0,-66,80),(21,3,4),CY)
    cyl((0,515,0),29,75,carbon,1,n=12)
    for j in range(3):cyl((0,514+j*13,0),32,7,violet,.7,n=12)
    cyl((0,553,0),26,19,CY,0,n=12,m='Arc')
    cyl((0,566,0),30,25,indigo,1.8,n=10)
    cyl((0,579,0),21,2,K,0,n=12)
    band((0,580,0),17,13,1.5,CY,12,'Arc')
    finish()

def titan():
    begin('titan');section('Titan')
    sand='c6ab80';dark='303032';coal='212427';khaki='927958';yellow='ffbd1f';ash='686861'
    frame(sand,yellow,145,103,47,8)
    # Armored utility silhouette with a hanging energy block and yellow cage.
    shell([(-377,-105),(-376,28),(-318,57),(-213,53),(-179,1),(-257,-31),(-311,-101)],78,dark,5)
    shell([(-352,-70),(-358,14),(-304,49),(-229,41),(-199,4),(-284,-40),(-333,-74)],86,sand,5)
    shell([(-365,12),(-302,71),(-197,70),(-177,40),(-227,25),(-300,31)],90,khaki,4)
    box((0,-368,-45),(88,26,141),coal,4)
    shell([(-265,34),(-146,55),(-72,4),(-117,-32),(-232,-14)],67,ash,4)
    shell([(-154,27),(-120,67),(161,67),(217,35),(206,-44),(91,-60),(-115,-33)],100,coal,6)
    shell([(-129,46),(-91,73),(70,73),(117,42),(89,1),(-113,-5)],107,sand,4)
    box((0,-5,79),(75,177,26),dark,4)
    box((0,0,94),(70,134,13),khaki,2)
    shell([(4,-52),(172,-36),(176,-156),(148,-194),(22,-194),(1,-152)],134,khaki,6)
    box((0,92,-188),(142,144,24),coal,4)
    box((0,88,-67),(146,183,30),ash,4)
    shell([(144,53),(323,62),(521,49),(544,-6),(458,-52),(221,-58),(170,-35)],93,dark,5)
    shell([(155,47),(211,80),(334,80),(365,46),(333,2),(202,4)],106,khaki,5)
    shell([(328,57),(468,59),(515,31),(506,-26),(435,-53),(355,-28)],105,sand,4)
    box((0,264,-47),(78,148,32),coal,4)
    for j in range(8):box((0,211+j*16,-62),(72,10,10),ash,1.3)
    box((0,264,81),(61,120,9),coal,1.8)
    for j in range(7):box((0,220+j*15,86),(46,8,6),sand,.6)
    for s in [-1,1]:
        plate(43.4*s,-310,1,11,70,coal,-38)
        plate(43.4*s,-330,0,6,55,yellow,-38)
        for j in range(4):plate(s*44.3,-368,-89+j*25,15,10,G)
        enamel(s*43,-330,-46);enamel(s*43,-258,13)
        for j in range(5):plate(s*34,-222+j*15,8,8,26,dark,-6)
        label(s*54,-31,37,'TK-50',38,coal)
        plate(s*54,60,41,12,46,coal,32)
        box((s*51,142,18),(12,73,71),khaki,4)
        box((s*57,142,18),(5,60,55),coal,2)
        glyph(60*s,142,18,.85,yellow)
        box((s*68,93,-121),(8,135,91),dark,3)
        box((s*72,93,-116),(7,120,69),ash,2)
        for j in range(6):plate(76*s,48+18*j,-114,8,47,coal)
        plate(s*68.5,91,-173,104,8,yellow)
        plate(s*74,86,-66,151,17,yellow)
        for j in range(7):plate(s*75,24+20*j,-66,9,17,coal,30)
        box((54*s,262,40),(8,109,43),dark,3)
        for j in range(5):
            plate(s*58.5,224+j*19,40,12,27,K,15)
            luminous((s*59.6,224+j*19,40),(1.3,6,20),O,15)
        enamel(s*53,198,45)
        shell([(341,42),(370,43),(409,-34),(381,-26)],3.6,dark,.9,s*53)
        shell([(372,42),(391,43),(432,-39),(414,-34)],3.6,yellow,.9,s*53)
        label(53*s,449,8,'50',46,dark)
        enamel(s*53,485,32)
    cyl((0,530,0),44,74,coal,1.6,n=10)
    cyl((0,567,0),35,76,dark,.7,n=12)
    for i in range(4):cyl((0,542+i*16,0),47,10,sand if i<3 else yellow,.6,n=10)
    shell([(591,27),(615,46),(672,46),(694,19),(694,-36),(632,-43),(591,-30)],88,dark,4)
    for s in [-1,1]:
        plate(44.5*s,637,4,70,42,coal)
        for j in range(4):plate(45.5*s,615+15*j,4,8,29,khaki,20)
        plate(44.5*s,681,-6,6,44,yellow)
    cyl((0,694,0),34,10,ash,.7,n=10)
    cyl((0,699,0),26,2,K,0,n=12)
    band((0,700,0),20,14,2,yellow,12,'Pulse')
    finish()


def export():
    bpy.context.view_layer.update()
    for code,objs in assets.items():
        if 'awm-only' in sys.argv and code!='awm': continue
        slim=code in ('nova','volt','titan')
        if 'expansion-only' in sys.argv and not slim: continue
        bpy.ops.object.select_all(action='DESELECT')
        for o in objs:o.select_set(True)
        bpy.context.view_layer.objects.active=objs[0]
        out=output/(code+'.glb')
        assert bpy.ops.export_scene.gltf(filepath=str(out),use_selection=True,export_format='GLB',export_vertex_color='ACTIVE',export_animations=False,export_texcoords=True,export_normals=True,export_yup=True,export_image_format="JPEG" if slim else "AUTO",export_image_quality=87,export_jpeg_quality=87)=={'FINISHED'}
        data=out.read_bytes()
        info=json.loads(data[20:20+struct.unpack_from('<I',data,12)[0]])
        parts=[p for m in info['meshes'] for p in m['primitives']]
        print(code,len(data),'bytes |',sum(info['accessors'][p['indices']]['count']//3 for p in parts),'triangles |',len(parts),'draws |',len(info.get('images',[])),'images',parts[0]['attributes'])
        assert 'COLOR_0' in parts[0]['attributes']
def arrange():
    for code,objs in assets.items():
        for o in objs:
            if code!='unit':
                o.rotation_euler.z=-pi*.5
                px, pz={
                    'ar':(-1.19,1.62),'vx':(-1.19,1.18),'sr':(-1.26,.736),'awm':(-1.26,.272),
                    'nova':(.13,1.55),'volt':(.08,.97),'titan':(.035,.379)
                }[code]
                o.location+=V((px,0,pz))
            else:
                o.location+=V((1.47,0,0))
                o.rotation_euler.z=pi*.76
                o.location.xy=(V((1.47,0))+Matrix.Rotation(pi*.76,2)@(V(o.location.xy)-V((1.47,0))))
    # Linked prop in the Blender showroom; original GLBs stay modular.
    showcase=bpy.data.collections.new('Preview');scene.collection.children.link(showcase)
    held=assets['ar'][0].copy();held.name='Lineup - linked prop';showcase.objects.link(held)
    held.rotation_euler.z=.76*pi;held.scale=(.9,.9,.9)
    held.location=V((1.47,0,0))+Matrix.Rotation(.76*pi,3,'Z')@V((.091,.385,1.39))
    bpy.context.view_layer.update()
    def light(p,w,c,sz):
        typ=bpy.data.lights.new('Panel','AREA');typ.energy=w;typ.color=c;typ.shape='DISK';typ.size=sz
        ob=bpy.data.objects.new('Panel',typ);scene.collection.objects.link(ob);ob.location=p
        ob.rotation_euler=(V((0,0,1))-V(p)).to_track_quat('-Z','Y').to_euler()
    light((-2,-3,4),180,(.88,.94,1),3.1)
    light((1,1,1.8),140,(1,.83,.67),2)
    light((2,-1,2),60,(.78,.91,1),2)
    scene.world=bpy.data.worlds.new('Studio')
    scene.world.color=(.16,.2,.23)
    # Simple seamless studio cyclorama. Kept in the preview collection only.
    backdrop=bpy.data.meshes.new('Cyclorama')
    profile=[(-4,-.003),(.25,-.003)]+[(.25+.8*sin(a*pi/16),.8*(1-cos(a*pi/16))-.003) for a in range(1,9)]+[(1.05,4)]
    v=[(x,y,z) for y,z in profile for x in (-5,5)]
    backdrop.from_pydata(v,[],[(i,i+1,i+3,i+2) for i in range(0,len(v)-2,2)])
    for f in backdrop.polygons: f.use_smooth=True
    wall=bpy.data.objects.new('Cyclorama',backdrop);showcase.objects.link(wall)
    steel=bpy.data.materials.new('Backdrop')
    shader=next(n for n in steel.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    shader.inputs['Base Color'].default_value=(*rgb('23323e'),1)
    shader.inputs['Roughness'].default_value=.64
    backdrop.materials.append(steel);wall.hide_set(True)
    light((-.29,.57,1.63),23,(.36,.69,1),1.6)
    light((.98,-1.72,.55),38,(.85,.9,1),1.5)
    cd=bpy.data.cameras.new('Lineup');cd.type='ORTHO';cd.ortho_scale=4.1
    cam=bpy.data.objects.new('Lineup',cd);scene.collection.objects.link(cam);scene.camera=cam
    cam.location=(-.91,-5,1.90);cam.rotation_euler=(V((0,0,.92))-cam.location).to_track_quat('-Z','Y').to_euler()
    scene.render.engine='CYCLES';scene.cycles.samples=12;scene.cycles.use_denoising=True
    scene.render.resolution_percentage=100;scene.render.resolution_x=2400;scene.render.resolution_y=1280
    scene.render.filepath=str(base/'lineup.png')
    bpy.ops.object.select_all(action='DESELECT')
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                sp=area.spaces.active
                sp.overlay.show_overlays=False;sp.shading.type='SOLID';sp.shading.color_type='VERTEX'
                sp.region_3d.view_location=(0,0,.9);sp.region_3d.view_distance=3.55;sp.region_3d.view_rotation=cam.rotation_euler.to_quaternion()
                sp.region_3d.view_perspective='ORTHO'
    assert bpy.ops.wm.save_as_mainfile(filepath=str(base/'Riftline.blend'),compress=True)=={'FINISHED'}
    if 'review' in sys.argv:bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    ar()
    vx(); sr()
    unit(); awm()
    nova(); volt(); titan()
    export(); arrange()
