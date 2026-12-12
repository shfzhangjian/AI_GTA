"""Beat Shift • 01 — Procedural stage outfit and articulated dancer.
Build with blender -b --factory-startup --python dancer.py
Pass -- preview to also render a studio fitting sheet in /tmp.
Distances in m. Design space is (right on screen, forward, up).
"""
from collections import defaultdict
from math import pi, cos, sin, radians, copysign
from pathlib import Path
import sys
import bpy, bmesh
from mathutils import Vector as V, Euler

bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
BASE=Path(__file__).resolve().parent
rig={}
geo=defaultdict(lambda:defaultdict(lambda:[[],[]]))
def color(hexcode):
    def decode(t):
        return t / 12.92 if t <= 0.04045 else ((t+.055)/1.055)**2.4
    return tuple(decode(int(hexcode[i:i+2],16)/255) for i in [0,2,4])+(1,)
def paint(name,tint,rough=.54,metal=.02,light=0):
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=color(tint)
    if mat.node_tree is None: mat.use_nodes=True
    mat.use_backface_culling=True
    p=mat.node_tree.nodes['Principled BSDF'].inputs
    p['Base Color'].default_value=color(tint)
    p['Roughness'].default_value=rough
    p['Metallic'].default_value=metal
    if light:
        p['Emission Color'].default_value=color(tint)
        p['Emission Strength'].default_value=light
    return mat
orange=paint('01 • Tangerine nylon','ff6714',.43)
warm=paint('02 • Apricot trim','ff982b',.44)
burn=paint('03 • Burnt sienna','b32d09',.53)
coal=paint('04 • Black neoprene','101221',.58)
navy=paint('05 • Carbon twill','23283b',.65)
slate=paint('06 • Piping','393e53',.51)
pearl=paint('07 • Chalk leather','f6f6f0',.42)
metal=paint('08 • Nickel','a4b3c6',.33,.48)
rubber=paint('09 • Graphite rubber','090d19',.46)
mask=paint('10 • Obsidian visor','060e20',.17,.39)
cyan=paint('11 • Glacier LEDs','48faff',.27,.16,2.35)
ice=paint('12 • White LED','caffff',.25,.1,2.1)
def axis(v): return V((v[0],-v[1],v[2]))
def pivot(name,pos,parent=None):
    global part
    obj=bpy.data.objects.new(name,None)
    scene.collection.objects.link(obj)
    obj.empty_display_type='PLAIN_AXES'
    obj.empty_display_size=.066
    obj.rotation_mode='XYZ'
    loc=axis(pos)
    if parent: obj.parent=rig[parent][0]
    obj.location=loc-(rig[parent][1] if parent else V((0,0,0)))
    rig[name]=(obj,loc)
    part=name
def add(mat,verts,faces):
    vs,fs=geo[part][mat]
    start=len(vs)
    origin=rig[part][1]
    vs.extend(axis(p)-origin for p in verts)
    fs.extend(tuple(start+i for i in face[::-1]) for face in faces)
def box(mat,pos,size,bevel=.003,angle=(0,0,0),steps=2):
    bm=bmesh.new()
    bmesh.ops.create_cube(bm,size=1.)
    for v in bm.verts:
        v.co=V([v.co[i]*size[i] for i in range(3)])
    if bevel>0:
        bmesh.ops.bevel(bm,geom=list(bm.edges),offset=min(bevel,.48*min(size)),segments=steps,profile=.5,affect='EDGES')
    bm.verts.index_update()
    rot=Euler(tuple(radians(t) for t in angle)).to_matrix()
    add(mat,[rot@v.co+V(pos) for v in bm.verts],[[v.index for v in f.verts] for f in bm.faces])
    bm.free()
def curve(t,p):return copysign(abs(t)**p,t)
def strip(mat,rings,loop=False,cap=True):
    n=len(rings[0])
    verts=[v for ring in rings for v in ring]
    faces=[]
    for start in range(0,len(verts)-(0 if loop else n),n):
        for i in range(n):
            a=start+i
            b=start+(i+1)%n
            faces.append((a,b,(b+n)%len(verts),(a+n)%len(verts)))
    if not loop and cap:
        faces.extend((tuple(reversed(range(n))),tuple(range(len(verts)-n,len(verts)))))
    add(mat,verts,faces)
def loft(mat,x,profile,n=24,p=.86,folds=.0):
    rings=[]
    for j,row in enumerate(profile):
        z,rx,ry,dx,dy,tilt=(list(row)+[0]*3)[:6]
        line=[]
        for i in range(n):
            a=i*2*pi/n
            f=1+folds*(sin(5*a+j*.71)+.5*sin(8*a-j*1.4))
            line.append((x+dx+rx*curve(cos(a),p)*f,dy+ry*curve(sin(a),p)*f,z+tilt*sin(a+.61*j)))
        rings.append(line)
    strip(mat,rings)
def bulb(mat,pos,size,p=1.,n=24,k=12,angle=(0,0,0)):
    rot=Euler(tuple(radians(t) for t in angle)).to_matrix()
    rings=[]
    for j in range(k+1):
        a=(j/k-.5)*(pi-.006)
        c=curve(cos(a),p)
        rings.append([rot@V((size[0]*c*curve(cos(t*2*pi/n),p),size[1]*c*curve(sin(t*2*pi/n),p),size[2]*curve(sin(a),p)))+V(pos) for t in range(n)])
    strip(mat,rings)
def tube(mat,coords,r=.005,n=8,loop=False):
    points=list(map(V,coords))
    rings=[]
    right=None
    for j,o in enumerate(points):
        d=(points[(j+1)%len(points) if loop else min(j+1,len(points)-1)]-points[j-1 if loop else max(0,j-1)]).normalized()
        if right is None: right=d.orthogonal()
        up=d.cross(right).normalized()
        right=up.cross(d).normalized()
        rad=r[j] if isinstance(r,list) else r
        rings.append([o+rad*(cos(i*2*pi/n)*right+sin(i*2*pi/n)*up) for i in range(n)])
    strip(mat,rings,loop)
def disk(mat,pos,r,height,normal,edge=.002,n=28):
    d=V(normal).normalized()
    right=d.orthogonal().normalized()
    up=d.cross(right).normalized()
    h=height/2
    b=min(edge,h*.85)
    strip(mat,[[V(pos)+z*d+a*(cos(i*2*pi/n)*right+sin(i*2*pi/n)*up) for i in range(n)]
           for z,a in [(-h,r-b),(-h+b,r),(h-b,r),(h,r-b)]])
def badge(x,y,z,scale,ink,slope=0):
    # Three offset slashes, the reflective sound-wave insignia.
    for j,h in enumerate((.038,.056,.038)):
        box(ink,(x+(j-1)*.019*scale,y-(j-1)*slope,z),(.011*scale,.005,h*scale),.001,(0,-25,0),1)

pivot("Hips",(0,0,.96))
loft(navy,0,[(.859,.116,.082),(.89,.199,.124),(.94,.231,.139),(1.016,.227,.148),(1.098,.194,.134),(1.144,.166,.113)],28,.76,.016)
loft(coal,0,[(1.013,.203,.135),(1.018,.217,.15),(1.067,.215,.15),(1.085,.206,.136)],28,.78)
box(metal,(0,.154,1.041),(.084,.014,.04),.005)
box(rubber,(0,.163,1.041),(.071,.008,.031),.002)
badge(0,.168,1.041,.38,warm)
for s in (-1,1):
    box(navy,(s*.135,.135,1.04),(.031,.022,.081),.004,(0,0,-s*25))
pivot('Chest',(0,0,1.10),'Hips')
loft(coal,0,[(1.011,.173,.121),(1.03,.205,.145),(1.095,.206,.15,0,0,.01),(1.158,.18,.14),(1.383,.214,.14),(1.5,.187,.132),(1.57,.103,.089),(1.7,.092,.09)],28,.88,.016)
# Ribbing, quilted bomber body and folded collar.
loft(burn,0,[(1.069,.174,.12),(1.073,.206,.151),(1.125,.222,.163),(1.13,.185,.132)],28,.8)
loft(orange,0,[(1.096,.187,.14),(1.11,.223,.163),(1.133,.239,.169),(1.15,.235,.176,0,0,.01),(1.174,.241,.172,0,0,.009),(1.21,.222,.16,0,0,.023),(1.268,.227,.16,0,0,.017),(1.359,.246,.175),(1.44,.264,.165),(1.504,.264,.151),(1.533,.232,.142),(1.561,.174,.129),(1.565,.125,.102)],32,.85,.018)
loft(coal,0,[(1.50,.133,.124),(1.536,.174,.154),(1.565,.168,.153),(1.639,.13,.133),(1.68,.095,.091)],28,.81)
loft(burn,0,[(1.528,.154,.134,0,-.023),(1.56,.196,.166,0,-.027),(1.604,.21,.17,0,-.03),(1.634,.186,.153,0,-.031),(1.667,.159,.142,0,-.031)],28,.84)
for s in (-1,1):
    # Slant pocket with welded zipper and two-tone shoulder tape.
    tube(burn,[(s*.198,.106,1.154),(s*.156,.145,1.216),(s*.123,.149,1.267)],.012)
    tube(coal,[(s*.198,.115,1.158),(s*.156,.15,1.216),(s*.123,.156,1.266)],.005)
    box(metal,(s*.123,.159,1.25),(.013,.01,.033),.002,(0,-s*10,0))
    line=[(s*.005,.181,1.327),(s*.094,.17,1.331),(s*.165,.146,1.369),(s*.213,.112,1.42),(s*.243,.094,1.466)]
    tube(burn,line,.009)
    tube(warm,[(x,y+.003,z+.008) for x,y,z in line],.004)
    disk(metal,(s*.084,.164,1.5),.015,.006,(0,1,0),.002,12)
    coords=[(s*.088,.137,1.557),(s*.084,.164,1.5),(s*.071,.177,1.434),(s*.065,.188,1.385),(s*.072,.191,1.345+s*.027)]
    tube(coal,coords,.006)
    box(metal,(s*.072,.191,1.331+s*.027),(.014,.014,.033),.003)
    box(pearl,(s*.202,.121,1.466),(.025,.013,.091),.003,(0,-s*29,-s*34))
badge(.14,.156,1.435,.96,pearl,.008)
box(coal,(-.139,.156,1.428),(.079,.01,.037),.003,(0,0,25))
for j in (-1,1): box(warm,(-.139+j*.014,.164+j*.006,1.428),(.018,.006,.017),.002,(0,-19,25))
zipper=[(0,.156,1.074),(0,.179,1.146),(0,.165,1.225),(0,.18,1.363),(0,.171,1.44),(0,.157,1.535),(0,.16,1.565)]
tube(coal,zipper,.015,10)
tube(metal,[(x,y+.013,z) for x,y,z in zipper],.004)
box(metal,(0,.182,1.517),(.022,.013,.062),.004)
box(coal,(0,.19,1.512),(.012,.003,.026),.001)
# Modular back panel.
box(coal,(0,-.16,1.343),(.34,.086,.333),.04,steps=4)
box(navy,(0,-.201,1.35),(.304,.046,.281),.022,steps=3)
badge(0,-.226,1.35,2.5,orange)

pivot('Head',(0,0,1.63),'Chest')
# Structured hood with a curved bill and recessed visor.
bulb(orange,(0,-.043,1.851),(.234,.224,.249),.91,36,20)
for s in (-1,1):
    tube(warm,[(s*.106,-.236,1.813),(s*.111,-.222,1.94),(s*.108,-.17,2.03),(s*.094,-.099,2.078),(s*.086,-.005,2.086),(s*.093,.079,2.053),(s*.108,.153,1.986)],.005)
bulb(rubber,(0,.046,1.822),(.217,.201,.211),.84,36,18)
bulb(mask,(0,.077,1.83),(.2,.186,.18),.77,40,20)
def rim(w,h,forward,bias=0):
    return [(w*curve(cos(a),.84),forward-.115*abs(cos(a))**1.75+bias*sin(a),1.84+h*curve(sin(a),.93)) for a in (2*pi*j/48 for j in range(48))]
tube(burn,rim(.206,.201,.191,.014),.034,10,True)
tube(orange,rim(.221,.213,.16,.02),.039,12,True)
tube(warm,rim(.216,.209,.192,.02),.013,8,True)
tube(coal,rim(.201,.187,.196,.016),.012,8,True)
for s in (-1,1):
    bulb(cyan,(s*.073,.259,1.833),(.023,.012,.056),.71,16,9,(0,-s*11,-s*12))
    bulb(ice,(s*.073,.267,1.833),(.012,.006,.043),.71,14,8,(0,-s*11,-s*12))
    for j in range(2):
        box(metal,(s*(.117+.015*j),.24-.008*j,1.772),(.007,.006,.021),.002,(0,-s*24,-s*32))
    # Ear cups built around a soft black cushion and aluminium shells.
    for off,rad,height,mat in [(.224,.131,.064,rubber),(.258,.126,.036,metal),(.277,.116,.025,coal),(.29,.099,.011,cyan),(.3,.089,.017,navy),(.31,.064,.009,rubber),(.316,.037,.008,metal),(.321,.024,.006,cyan)]:
        disk(mat,(s*off,.003,1.829),rad,height,(s,0,0),.006,32)
    box(coal,(s*.261,.008,1.946),(.048,.081,.098),.018,(0,-s*14,0),3)
    box(metal,(s*.265,.051,1.951),(.031,.016,.07),.006,(0,-s*14,0))
    box(cyan,(s*.259,.132,1.831),(.022,.009,.055),.004)
    box(rubber,(s*.288,.117,1.805),(.021,.02,.052),.006)
for s,label in [(-1,'R'),(1,'L')]:
    x=.278*s
    pivot('Arm'+label,(x,0,1.48),'Chest')
    loft(orange,x,[(1.116,.061,.066),(1.127,.087,.086),(1.155,.104,.114),(1.18,.117,.121,0,0,.007),(1.206,.11,.114,0,0,.017),(1.229,.111,.113,0,0,.011),(1.245,.114,.118),(1.277,.107,.121),(1.34,.112,.125),(1.408,.117,.134), (1.464,.122,.135),(1.498,.113,.129),(1.534,.092,.109,-.009*s),(1.56,.06,.07,-.017*s),(1.573,.017,.023,-.025*s)],24,.92,.022)
    # Reflective armband flanked by contrasting welts.
    loft(coal,x,[(1.277,.107,.113),(1.281,.117,.123),(1.337,.118,.131),(1.342,.106,.119)],24,.92)
    loft(pearl,x,[(1.296,.116,.125),(1.298,.119,.129),(1.324,.119,.13),(1.326,.115,.125)],24,.92)
    tube(warm,[(x+s*.04,.117,1.336),(x+s*.051,.124,1.408),(x+s*.052,.13,1.46),(x+s*.051,.124,1.5),(x+s*.042,.085,1.545),(x+s*.028,.005,1.566)],.006)
    box(burn,(x+s*.112,0,1.418),(.024,.122,.129),.012)
    box(coal,(x+s*.124,0,1.42),(.012,.108,.115),.006)
    for j in range(3):
        box(warm,(x+s*.132,(j-1)*.022,1.417),(.006,.012,.074 if j==1 else .05),.002,(21,0,0))
    pivot('Forearm'+label,(x,0,1.177),'Arm'+label)
    loft(orange,x,[(.922,.053,.071),(.934,.083,.086),(.961,.102,.103,0,0,.009),(.981,.094,.096,0,0,.011),(1.004,.108,.104,0,0,.013),(1.032,.103,.102,0,0,.014),(1.07,.108,.108,0,0,.008),(1.117,.113,.116),(1.143,.106,.103),(1.173,.105,.107),(1.215,.088,.081),(1.228,.071,.066)],24,.9,.03)
    loft(coal,x,[(.878,.063,.067),(.882,.074,.077),(.936,.083,.086),(.944,.071,.068)],20,.83)
    loft(warm,x,[(.918,.079,.083),(.921,.084,.089),(.929,.084,.089),(.932,.08,.08)],20,.83)
    # A stitched gauntlet on the outer forearm.
    box(burn,(x+s*.097,0,1.047),(.034,.118,.138),.016,(0,s*5,0))
    box(coal,(x+s*.114,0,1.047),(.017,.098,.119),.008,(0,s*5,0))
    box(pearl,(x+s*.125,0,1.045),(.006,.017,.081),.002,(15,s*5,0))
    box(slate,(x+s*.035,.079,.902),(.054,.018,.027),.005,(0,0,-s*24))
    box(cyan,(x+s*.035,.09,.902),(.026,.007,.01),.002,(0,0,-s*24))
    pivot('Hand'+label,(x,0,.896),'Forearm'+label)
    bulb(rubber,(x,0,.84),(.062,.067,.083),.78,18,10)
    box(navy,(x+s*.048,0,.83),(.038,.106,.086),.018)
    for j in range(4):
        y=(1.5-j)*.032
        bulb(coal,(x,y,.784+.004*j),(.056-.002*j,.02,.033),.67,12,6)
        box(slate,(x+s*(.05-.002*j),y,.791+.004*j),(.019,.026,.036),.008)
    bulb(navy,(x-s*.029,.063,.821),(.031,.027,.046),.78,14,8,(19,s*24,0))
    box(orange,(x+s*.067,.005,.844),(.006,.061,.016),.002)
    x=.124*s
    pivot('Thigh'+label,(x,0,.96),'Hips')
    loft(navy,x,[(.46,.067,.086),(.473,.093,.106),(.51,.119,.118),(.548,.128,.134),(.587,.123,.135,0,0,.007),(.626,.133,.139,0,0,.013),(.661,.124,.133,0,0,.016),(.717,.129,.139,0,0,.02),(.795,.129,.153),(.852,.133,.154),(.946,.125,.135),(.984,.108,.113),(1.015,.066,.095)],24,.78,.021)
    loft(coal,x,[(.602,.124,.133),(.606,.132,.142),(.643,.139,.147),(.647,.124,.132)],24,.78)
    box(slate,(x+s*.052,.138,.625),(.047,.023,.042),.005,(0,0,-s*12))
    box(coal,(x+s*.052,.15,.625),(.034,.006,.023),.002,(0,0,-s*12))
    # Large folded cargo pocket wrapping around the side of the leg.
    box(coal,(x+s*.106,.063,.764),(.106,.18,.202),.026,(0,-s*3,-s*21),3)
    box(slate,(x+s*.122,.074,.771),(.092,.17,.176),.025,(0,-s*3,-s*21),3)
    box(navy,(x+s*.13,.073,.752),(.09,.155,.15),.023,(0,-s*3,-s*21),3)
    box(coal,(x+s*.137,.082,.824),(.099,.18,.06),.011,(0,-s*3,-s*21))
    box(orange,(x+s*.103,.17,.826),(.05,.011,.02),.003,(0,0,-s*21))
    box(coal,(x+s*.093,.158,.728),(.078,.023,.055),.009,(0,0,-s*21))
    for j in range(3):
        box(pearl,(x+s*(.078+j*.015),.177-j*.0058,.728),(.009,.005,.038),.002,(0,-s*24,-s*21))
    tube(slate,[(x-s*.056,.132,.65),(x-s*.071,.132,.713),(x-s*.065,.145,.774),(x-s*.037,.158,.829)],.005)
    if s < 0:
        # Webbing strap tucked under the belt and secured to the pant leg.
        box(coal,(x+.016,.158,.848),(.044,.018,.219),.005,(7,7,0))
        box(slate,(x+.026,.143,.934),(.061,.028,.039),.005,(7,7,0))
        box(coal,(x+.026,.16,.934),(.045,.008,.021),.002,(7,7,0))
        box(orange,(x+.005,.18,.765),(.044,.009,.048),.003,(7,7,0))
        for i in range(3):
            box(pearl,(x+.01,.175-i*.0017,.803+i*.014),(.039,.005,.006),.001,(7,-9,0),1)
    pivot('Shin'+label,(x,0,.54),'Thigh'+label)
    loft(navy,x,[(.18,.069,.071),(.215,.096,.102),(.236,.105,.115,0,0,.008),(.25,.096,.106,0,0,.015),(.277,.114,.122,0,0,.013),(.303,.108,.116,0,0,.016),(.335,.116,.117,0,0,.014),(.41,.116,.122,0,-.006,.013),(.449,.12,.122,0,-.005,.006),(.468,.115,.12,0,0,.014),(.503,.128,.133,0,0,.011),(.53,.124,.125),(.564,.12,.123),(.61,.097,.116),(.631,.082,.105)],24,.83,.03)
    # Low-profile knee panel with diagonal quilting on both sides.
    bulb(navy,(x,.099,.486),(.099,.051,.093),.72,16,10)
    for m in (-1,1):
        tube(slate,[(x+m*.026,.148,.472),(x+m*.056,.146,.478),(x+m*.086,.13,.498)],.003)
    tube(slate,[(x+s*.073,.096,.289),(x+s*.077,.092,.339),(x+s*.081,.092,.407),(x+s*.103,.077,.472)],.005)
    box(coal,(x+s*.111,0,.392),(.036,.071,.161),.013,(0,0,-s*9))
    box(orange,(x+s*.13,0,.377),(.009,.035,.114),.003,(0,0,-s*9))
    # Retro-reflective calf tag.
    for j in [0,1]:
        box(pearl,(x+s*.039,.118,.322+j*.018),(.065,.006,.009),.002,(0,-s*16,-s*20),1)
    loft(rubber,x,[(.151,.057,.066),(.16,.085,.09),(.218,.096,.104),(.223,.089,.094)],20,.79)
    loft(pearl,x,[(.186,.087,.095),(.19,.093,.099),(.205,.096,.105),(.21,.088,.096)],20,.79)

    # High-top dance sneaker. Segmented outsole, wedge midsole and offset toe box.
    pivot('Foot'+label,(x,0,.135),'Shin'+label)
    loft(rubber,x,[(.004,.093,.172,0,.074),(.009,.105,.188,0,.077),(.026,.111,.192,0,.079),(.042,.107,.188,0,.077)],28,.62)
    for j in range(7):
        box(orange if j in (0,4,5) else rubber,(x,-.068+j*.047,.004),(.144 if j in (0,6) else .166,.027,.008),.002,(0,0,-s*6),1)
    loft(pearl,x,[(.02,.105,.189,0,.078),(.028,.114,.195,0,.078),(.044,.116,.196,0,.078),(.064,.114,.194,0,.078),(.074,.105,.19,0,.078)],28,.62)
    loft(orange,x,[(.055,.105,.187,0,.078),(.062,.114,.196,0,.078),(.074,.113,.194,0,.078),(.081,.105,.184,0,.076)],28,.62)
    loft(pearl,x,[(.064,.103,.189,0,.078),(.083,.109,.189,0,.078),(.106,.106,.183,0,.078),(.126,.102,.16,0,.058),(.153,.096,.135,0,.035),(.182,.095,.112,0,.011),(.19,.093,.11,0,.004),(.2,.08,.096,0,.004)],28,.69)
    loft(coal,x,[(.165,.093,.107,0,.005),(.173,.099,.112,0,.008),(.206,.098,.103,0,.005),(.22,.092,.098,0,.002),(.226,.078,.086,0,.001)],24,.72)
    box(coal,(x,.147,.161),(.128,.157,.046),.022,(-33,0,0),3)
    for j in range(4):
        box(pearl,(x,.199-j*.026,.151+j*.016),(.13,.019,.015),.007,(-26,0,(-1)**j*6))
    box(orange,(x,.103,.213),(.147,.032,.038),.012,(-29,0,0))
    badge(x,.124,.213,.46,coal)
    for k in (-1,1):
        box(orange,(x+k*.095,.011,.127),(.027,.158,.055),.013,(-15,0,0))
        box(coal,(x+k*.108,.059,.112),(.014,.158,.029),.006,(-28,0,0))
        box(rubber,(x+k*.112,-.014,.046),(.013,.116,.026),.006)
        box(cyan,(x+k*.119,-.015,.046),(.006,.077,.009),.002)
    for j in range(3):
        box(coal,(x+(j-1)*.035,.273,.038),(.017,.007,.01),.002)

# All disconnected trim pieces sharing a finish are joined within each articulated part.
for name,materials in geo.items():
    mesh=bpy.data.meshes.new(name+' • garment')
    vertices,faces,indices=[],[],[]
    for i,(mat,(vs,fs)) in enumerate(materials.items()):
        mesh.materials.append(mat)
        start=len(vertices)
        vertices.extend(vs)
        faces.extend([tuple(start+k for k in f) for f in fs])
        indices.extend([i]*len(fs))
    mesh.from_pydata(vertices,[],faces)
    mesh.polygons.foreach_set("material_index",indices)
    mesh.polygons.foreach_set("use_smooth",[True]*len(indices))
    mesh.update()
    obj=bpy.data.objects.new(name+' • form',mesh)
    scene.collection.objects.link(obj)
    obj.parent=rig[name][0]
    obj.select_set(True)
bpy.context.view_layer.objects.active=obj
scene.render.fps=60
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        space=area.spaces.active
        space.overlay.show_overlays=False
        space.shading.color_type='MATERIAL'
        space.region_3d.view_distance=3.44
        space.region_3d.view_location=(0,0,1.05)
        space.region_3d.view_rotation=Euler((radians(82),0,radians(15))).to_quaternion()
        space.clip_start=.01
bpy.ops.object.select_all(action='DESELECT')
bpy.context.preferences.filepaths.save_version=0
(BASE.parent/'public').mkdir(exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(BASE/'Dancer.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(BASE.parent/'public'/'dancer.glb'),export_format='GLB',export_yup=True,export_animations=False,export_texcoords=False,export_shared_accessors=True)

if 'preview' in sys.argv:
    scene.render.engine='CYCLES'
    scene.cycles.samples=6
    scene.cycles.use_denoising=True
    scene.render.resolution_x=810
    scene.render.resolution_y=1080
    scene.render.resolution_percentage=100
    scene.view_settings.view_transform='Khronos PBR Neutral'
    scene.world=bpy.data.worlds.new('Stage')
    scene.world.color=(.062,.081,.136)
    def aim(o,pt):
        o.rotation_euler=(V(pt)-o.location).to_track_quat('-Z','Y').to_euler()
    for pos,col,energy,size in [((-3,-4,5),(1,.85,.74),406,3),((3,-2,2),(.53,.82,1.),156,2),((-2,1,3),(.2,.76,1.),262,1.3),((2,1,3),(1,.62,.25),196,1.3)]:
        bpy.ops.object.light_add(type='AREA',location=pos)
        o=bpy.context.object
        o.data.energy=energy
        o.data.color=col
        o.data.shape='DISK'
        o.data.size=size
        aim(o,(0,0,1.2))
    bpy.ops.object.camera_add(location=(1.94,-6.8,1.93))
    o=bpy.context.object
    scene.camera=o
    aim(o,(0,0,1.04))
    o.data.lens=109
    for s,label in [(-1,'R'),(1,'L')]:
        rig['Arm'+label][0].rotation_euler=(.043,s*-.296,0)
        rig['Forearm'+label][0].rotation_euler=(-.57,0,0)
        rig['Thigh'+label][0].rotation_euler=(-.19,s*-.19,0)
        rig['Shin'+label][0].rotation_euler=(.36,0,0)
        rig['Foot'+label][0].rotation_euler=(-.17,s*.18,s*.19)
    scene.render.filepath='/tmp/bs-fit.png'
    bpy.ops.render.render(write_still=True)
