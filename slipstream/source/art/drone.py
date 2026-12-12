"""SL-01, original sports quad. Build with Blender -b -t 4 -P art/drone.py.
All dimensions below use an internal design grid. World front = +Y, glTF front = -Z.
"""
import bpy, bmesh, math
from pathlib import Path
from math import pi, sin, cos, atan2, radians
from mathutils import Matrix, Vector, Euler
from collections import defaultdict

base = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
mats, groups = {}, defaultdict(list)
part = "Airframe"
zero = (0,0,0)
rotors = {}
def material(name, color, metal=0, rough=.4, lux=0):
    m = bpy.data.materials.new(name)
    rgb = [int(color[i:i+2],16)/255 for i in (0,2,4)]
    rgb = [c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4 for c in rgb] + [1]
    m.diffuse_color = rgb
    m.metallic = metal
    m.roughness = rough
    if not m.use_nodes: m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF").inputs
    for k,v in [("Base Color",rgb), ("Metallic",metal), ("Roughness",rough)]:
        bsdf[k].default_value = v
    if lux:
        bsdf["Emission Color"].default_value = rgb
        bsdf["Emission Strength"].default_value = lux
    mats[name] = m

material("Livery","ff591e",.21,.27)
material("Carbon","414550",.43,.37)
material("Graphite","363c43",.47,.31)
material("Polymer","1d2025",.12,.48)
material("Rubber","0b0e13",.04,.6)
material("Titanium","7b838d",.78,.24)
material("Ivory","eff3f5",.08,.33)
material("Anodized","21232b",.67,.24)
material("Cu","b86327",.67,.27)
material("Glass","172651",.48,.11)
material("Cyan","91edff",.07,.2,3.)
material("Red","ff2718",.07,.23,2.2)
material("Prop","36393f",.36,.31)
material("MotorTrim","ff591e",.42,.27)
material("PowerCell","343941",.39,.31)
material("Tip","ff591e",.22,.32)
material("Band","cecbc4",.14,.45)

def mesh(name, verts, faces, mat, bevel=0, segments=2, smooth=False):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts,[],faces)
    data.materials.append(mats[mat])
    bm = bmesh.new()
    bm.from_mesh(data)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    for f in bm.faces: f.smooth = smooth or bool(bevel)
    for e in bm.edges: e.smooth = e.calc_face_angle(0)<radians(55)
    bm.to_mesh(data)
    bm.free()
    obj = bpy.data.objects.new(name,data)
    sc.collection.objects.link(obj)
    if bevel:
        b = obj.modifiers.new('Edge fillet', 'BEVEL')
        b.width = bevel
        b.segments = segments
        b.limit_method = 'ANGLE'
        b.angle_limit = radians(24)
        b.harden_normals = True
        w = obj.modifiers.new('Surface normals', 'WEIGHTED_NORMAL')
        w.keep_sharp = True
        w.weight = 40
    groups[part].append(obj)
    return obj

def rotate(rot):
    if isinstance(rot,(int,float)): return Matrix.Rotation(rot,3,'Z')
    return rot if isinstance(rot,Matrix) else Euler(rot).to_matrix()
def xform(verts,p,rot):
    R = rotate(rot)
    return [Vector(p) + R @ Vector(v) for v in verts]

def loft(name, sections, mat, bevel=0, n=2, smooth=False, closed=False):
    w = len(sections[0])
    l = len(sections)
    verts = [v for section in sections for v in section]
    faces = [] if closed else [list(range(w)),[w*(l-1)+j for j in range(w)]]
    for i in range(l if closed else l-1):
        for j in range(w):
            a,b,c,d = i*w, (i+1)%l*w, j, (j+1)%w
            faces.append([a+c,a+d,b+d,b+c])
    return mesh(name,verts,faces,mat,bevel,n,smooth)

def poly(name,ps,p,h,mat,b=0,rot=0,n=2):
    return loft(name,[xform([(x,y,z) for x,y in ps],p,rot) for z in [-h/2,h/2]],mat,b,n)

def box(name,p,size,mat,b=0,rot=0,n=2):
    x,y,z = [s/2 for s in size]
    return poly(name,[(-x,-y),(x,-y),(x,y),(-x,y)],p,z*2,mat,b,rot,n)

def lathe(name,p,profile,mat,rot=0,n=32,closed=False):
    loops = [xform([(r*cos(i*2*pi/n),r*sin(i*2*pi/n),z) for i in range(n)],p,rot) for r,z in profile]
    return loft(name,loops,mat,smooth=True,closed=closed)

def cyl(name,p,r,h,mat,b=0,rot=0,n=24):
    z=h/2
    return lathe(name,p,[(r-b,-z),(r,-z+b),(r,z-b),(r-b,z)] if b else [(r,-z),(r,z)],mat,rot,n)
def ring(name,p,r,t,h,mat,rot=0,n=32):
    z=h/2
    return lathe(name,p,[(r,-z),(r,z),(r-t,z),(r-t,-z)],mat,rot,n,True)

def wire(ps,r,mat,n=7,step=4):
    pts = list(map(Vector,ps))
    ends = [pts[0]] + pts + [pts[-1]]
    samples=[]
    for i in range(len(pts)-1):
        a,b,c,d = ends[i:i+4]
        for j in range(step):
            t=j/step
            samples.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    samples.append(pts[-1])
    loops=[]
    normal=(samples[1]-samples[0]).orthogonal().normalized()
    for i,s in enumerate(samples):
        v=(samples[min(i+1,len(samples)-1)]-samples[max(i-1,0)]).normalized()
        tangent=v.cross(normal).normalized()
        normal=tangent.cross(v).normalized()
        loops.append([s+r*(normal*cos(a*2*pi/n)+tangent*sin(a*2*pi/n)) for a in range(n)])
    return loft("Loom",loops,mat,smooth=True)

def bolt(p,r=2,rot=0):
    M=rotate(rot)
    lathe("Titanium stud",p,[(r,-.5*r),(r,.25*r),(.77*r,.46*r)],"Titanium",rot,n=12)
    cyl("Socket",Vector(p)+M@Vector((0,0,.46*r)),.53*r,.02*r,"Rubber",rot=rot,n=6)

# Hand-drawn glyphs, used as vector inlays
letters = {
 'S':[[(1,1),(.12,1),(0,.88),(0,.5),(.12,.38),(.77,.38),(.77,.22),(0,.22),(0,0),(.88,0),(1,.12),(1,.5),(.88,.61),(.23,.61),(.23,.78),(1,.78)]],
 'L':[[(0,1),(0,0),(1,0),(1,.23),(.24,.23),(.24,1)]],
 '0':[[(.12,0),(0,.12),(0,.88),(.12,1),(.88,1),(1,.88),(1,.12),(.88,0),(.12,0),(.24,.20),(.76,.20),(.76,.80),(.24,.80),(.24,.20)]],
 '1':[[(.26,.81),(.54,1),(.8,1),(.8,0),(.54,0),(.54,.76),(.26,.59)]],
 '-':[[(.1,.6),(.9,.6),(.9,.4),(.1,.4)]],
 '/':[[(0,0),(.31,0),(.87,1),(.56,1)]]
}
def word(str_,p,h,rot,mat):
    x=-len(str_)*h*.47
    for ch in str_:
        for shape in letters[ch]:
            if ch=='0':
                # mitre the seam
                shape=shape[:-1]+[(.238,.202)]
                shape[8]=(.118,.002)
            poly('Inlay',[(x+(a*.76+b*.15)*h,(b-.5)*h) for a,b in shape],p,.12,mat,rot=rot)
        x+=.94*h

# Sandwich of carbon composite plates with standoffs, landing skids and side electronics
base_outline=[(0,100),(29,98),(42,78),(42,43),(32,18),(28,-25),(36,-65),(26,-92),(0,-100)]
def mirror(outline):
    return outline + [(-x,y) for x,y in reversed(outline) if x!=0]
poly("Belly",mirror(base_outline),(0,0,-19),4.5,"Carbon",1.2)
poly("Rubber skid",mirror([(0,81),(27,77),(23,-70),(10,-84),(0,-84)]),(0,0,-22.8),5,"Polymer",1.2)
poly("Flight deck",mirror([(0,91),(35,89),(42,63),(36,38),(32,25),(29,-29),(38,-55),(30,-87),(0,-96)]),(0,0,-4.5),4,"Carbon",1.1)
box("Electronics",(0,-8,6),(50,141,18),"Rubber",4)
box("Thermal plate",(0,-27,16),(58,118,4),"Carbon",1)
for side in (-1,1):
    for y in (-74,-44,-17,9,48,78):
        x=(23 if y<20 else 30)*side
        cyl('Standoff',(x,y,-11),3.3,13,"Graphite",.6,n=12)
        bolt((x,y,-21.3),2.5,(pi,0,0))
    for y in (-65,-35,-6,21):
        x=(26 if y!=21 else 29)*side
        cyl("Standoff",(x,y,7),3.6,18,"Livery",.5,n=12)
        bolt((x,y,18),2.4)
    for k in range(3):
        box("Circuit",(side*24,-38,2+k*4),(7,73,1.5),"Graphite",.28)
        for j in range(5):
            box('Terminal',(side*27.7,-17-j*5,3+k*4),(1.5,2.6,1.3),"Cu")
    box("Channel",(side*28,1,8),(6,20,12),"Graphite",2.)
    box("Port",(side*31.2,2,8),(1,12,5),"Rubber",.45)
    box("Pin",(side*31.8,2,8),(.5,8,1),"Titanium")
    wire([(side*18,-69,6),(side*28,-59,6),(side*33,-31,8),(side*31,-12,10),(side*29,-7,14)],1.7,"Anodized")
    wire([(side*20,-67,8),(side*29,-58,12),(side*33,-31,12),(side*31,-14,14),(side*25,-7,14)],1,"Livery")
    for y in (-62,72):
        box("Feet",(side*19,y,-26),(10,21,6),"Rubber",2)
    box("Running light",(side*22,-89,-13),(16,6,6),"Red",2)
    box("Taillamp",(side*22,-88,-16),(22,8,3),"Polymer",1)

# Rear battery and sports band
box("Power cell",(0,-42,33),(54,108,31),"PowerCell",5.3,n=4)
for y in (-87,-79,-62,-15,-6):
    box("Rib",(0,y,33),(55.2,4.4,31.2),"Polymer",1.9)
box("Top panel",(0,-47,48.3),(45,89,1.4),"PowerCell",.6)
for side in (-1,1):
    box("Cell stripe",(side*19,-46,49),(3,86,.55),"Livery",.2)
    box("Case",(side*27,-46,32),(1.7,66,17),"PowerCell",.8)
    box("Cell stripe",(side*28,-46,33),(.6,66,2),"Titanium",.2)
    for j in range(3):
        box("Chevron",(side*27.9,-17-j*5,32),(1,2.7,13),"Ivory",.3,(.28,0,0))
    wire([(side*12,-93,37),(side*16,-107,31),(side*28,-105,16),(side*25,-82,9)],2.3,"Livery" if side<0 else "Rubber")
box("Strap",(0,-42,31),(59,23,42),"Rubber",4,n=3)
for y in (-52,-32):
    box("Seam",(0,y,52),(49,1.1,.4),"Titanium",.12)
    for side in (-1,1):
        box("Seam",(side*29.4,y,33),(1,.9,32),"Graphite",.1)
for side in (-1,1):
    box('Buckle',(side*29,-42,30),(5,27,14),"Titanium",1.5)
    box('Webbing',(side*31,-42,30),(2,22,9),"Rubber",.7)
word("SL-01",(0,-42,52.1),9.6,pi,"Ivory")
word("///",(0,-72,49.12),9.5,pi,"Livery")
# Indicator and wire strain relief.
box("Power socket",(0,-96.6,34),(39,5,20),"Polymer",2)
box("Battery status",(0,-99.3,36),(14,1.6,6),"Rubber",.6)
for j in range(4):
    box("Charge",(4.5-3*j,-100,36),(1.9,1,3.5),"Cyan",.38)
for side in (-1,1):
    cyl("Gland",(side*12.5,-99,36),4.2,4,"Graphite",.65,(pi/2,0,0),16)
    cyl("Gland",(side*12.5,-101,36),3.6,2,"Rubber",.4,(pi/2,0,0),16)
    box("Marker",(side*27.5,-76,31),(1.6,8,20),"Livery",.75)
    box("Marker",(side*27.5,-70,31),(1.6,2,20),"Ivory",.75)
    box("Marker",(side*23,-75,48),(8,8,1.5),"Livery",.65)
    box("Marker",(side*23,-70,48),(8,2,1.5),"Ivory",.65)
# Antenna
wire([(0,-83,-7),(0,-98,7),(0,-114,24),(0,-130,53)],3.5,"Rubber",10)
for z,rad,h,mat in [(41,4,8,'Graphite'),(46,4,2,'Livery'),(53,8.5,12,"Polymer"),(55,8.8,3,"Livery"),(59,7.6,3,"Graphite")]:
    cyl("Tail",(0,-130+(53-z)*.54,z),rad,h,mat,.6,(.49,0,0))
for side in (-1,1):
    wire([(side*8,-79,-9),(side*17,-105,-6),(side*47,-145,0)],1.25,"Polymer")
    wire([(side*38,-134,-2),(side*47,-145,0)],1.6,"Livery",step=1)

# Forward canopy with swept shoulders, overlaid markings and ventilation ducts
def fairing(name, sections, mat, b=1.4):
    return loft(name,[[(x,y,z) for x,z in [(-w+5,lo),(-w,lo+5),(-w,hi-8),(-w*.67,hi),(w*.67,hi),(w,hi-8),(w,lo+5),(w-5,lo)]] for y,w,lo,hi in sections],mat,b,3)
fairing("Crash frame",[(9,29,0,32),(24,36,-2,34),(61,40,-3,32),(93,36,-4,28),(100,31,0,25)],"Polymer")
fairing("Canopy",[(9,28,12,41),(28,38,6,41),(58,40,6,38),(91,37,8,34.7),(101,30,10,31)],"Livery",2.)
for side in (-1,1):
    for y in (33,84):
        bolt((side*21,y,41-(y-28)*.1),2.2,(-.10,0,0))
    for j in range(5):
        # Louvered cooling ducts
        y=40+j*7
        box("Vent",(side*39.2,y,19),(2.6,4,14),"Rubber",1.2,(-.36,0,0))
        box("Cooling fin",(side*40.3,y+1.3,19),(1,1.6,14),"Anodized",.35,(-.36,0,0))
    box("Side rail",(side*39,58,1),(4,69,6),"Livery",1.7,0)
    box("Fairing clamp",(side*37.7,84,5),(5.4,14,18),"Graphite",2.4,side*.10)
    bolt((side*40.4,84,4),3.5,(0,side*pi/2,0))
    for y in (18,74):
        box("Chevron",(side*(34 if y<50 else 38),y,20),(2,3,18),"Ivory",.7,(-.36,0,0))
    # Slim headlight at each upper corner
    box("Eye",(side*25.4,100.8,21),(15.5,4,7),"Anodized",1.75,(0,side*.22,side*-.22))
    box("Light pipe",(side*25.4,102.7,21),(12,2,2.8),"Cyan",.9,(0,side*.22,side*-.22))
    for y in (79,92):
        bolt((side*29,y,-2.4),2)
# top graphics
slant=(-math.atan(.1),0,0)
poly("Bonnet",[(-15,-30),(-9,30),(9,30),(15,-30)],(0,59,37.95),.55,"Carbon",.2,slant)
for j in range(4):
    y=35+j*6
    box("Intake",(0,y,41.8-(y-28)*.1),(22-j,3.9,1.8),"Rubber",.8,slant)
    box("Fin",(0,y-1,42.4-(y-28)*.1),(22-j,1.5,1.2),"Graphite",.55,slant)
word("SL",(0,71,37.27),10.2,rotate(slant)@rotate(pi),"Ivory")
for side in (-1,1):
    poly("Graphic",[(0,-27),(side*3,-27),(side*-2,27),(side*-5,27)],(side*16,59,38),.38,"Ivory",.1,slant)

# Camera module and multi-coat glass
box("Camera",(0,97,4),(47,25,45),"Anodized",7,n=4)
for side in (-1,1):
    box("Mount",(side*26.5,93,-2),(9,23,29),"Polymer",3.5)
    box("Guard",(side*30,99,-2),(8,18,35),"Livery",3)
    bolt((side*30,108,-3),3,(-pi/2,0,0))
    for d in (-1,1):
        bolt((side*18,109.5,d*17+4),1.6,(-pi/2,0,0))
eye=(0,108,4)
eRot=(-pi/2,0,0)
lathe("Barrel",eye,[(19,0),(20,1),(20,5),(18,6),(18,12),(18.8,13),(18.8,15),(18,16),(13,16),(11,14),(11,7)],"Polymer",eRot,48,True)
for r,w,y,depth,mat in [(20.2,1,111,1.1,"Titanium"),(18.6,1.3,115,2.1,"Livery"),(18.9,2,121,2,"Graphite"),(17.8,.45,124,.3,"Titanium"),(14.7,.8,124,.26,"Livery"),(12,.6,122,.34,"Titanium")]:
    ring("Lens ring",(0,y,4),r,w,depth,mat,eRot,48)
for j in range(24):
    a=j*pi/12
    box("Focus grip",(18.4*cos(a),118.6,4+18.4*sin(a)),(1.4,4.2,2),"Anodized",.4,(0,-a,0))
lathe("Lens",(0,119,4),[(11.3,-1),(11.3,1),(10,2.6),(7,4),(3,4.75),(.12,4.9)],"Glass",eRot,48)

# Composite outriggers, brushless motor bells and swept three-blade props
for sx in (-1,1):
    for sy in (-1,1):
        X,Y=sx*120,sy*100
        a=atan2(sy*80,sx*96)
        def out(x,y,z):
            return (X+x*cos(a)-y*sin(a),Y+x*sin(a)+y*cos(a),z)
        plan=[(-139,-10),(-107,-18),(-91,-15),(-51,-10),(-19,-10),(-6,-17),(6,-15),(14,-6),(14,6),(6,15),(-6,17),(-19,10),(-51,10),(-91,15),(-107,18),(-139,10)]
        for z,h,mat in [(-12,9,"Carbon"),(-7.6,1.35,"Graphite"),(-16.5,1,"Graphite")]:
            poly("Spar",plan,(X,Y,z),h,mat,.57,a)
        for y in (-4,0,4):
            wire([out(-131,y,-8),out(-110,y,-3),out(-88,y,-4.5),out(-75,y,-4.5),out(-39,y,-4.5),out(-23,y,-4.5),out(-10,y,2)],1.65,"Rubber" if y else "Livery",7,2)
        for x in (-36,-79):
            box("Clip",out(x,0,-8),(9,23 if x==-36 else 29,12),"Polymer",2,a)
            box("Grip",out(x,0,-2),(5,19 if x==-36 else 24,1),"Livery",.45,a)
        for y in (-8,8):
            bolt(out(-95,y,-6.9),2.4)
            bolt(out(-104,y,-17),3,(pi,0,a))
        box("Cable guide",out(-22,0,-3),(7,14,6),"Anodized",1.3,a)
        box("Guide stripe",out(-22,0,.05),(3,9,.55),"Titanium",.27,a)
        cyl("Motor guard",(X,Y,-12.4),20,11,"Polymer",2,n=32)
        cyl("Isolator",(X,Y,-19.5),16,6,"MotorTrim",1.2)
        cyl("Shoe",(X,Y,-24.5),12,6.5,"Rubber",1.6)
        cyl("Stator",(X,Y,-4),17.2,7,"Anodized",1.2)
        ring("Trim",(X,Y,-4),17.7,1.1,1.8,"MotorTrim")
        cyl("Core",(X,Y,4),14.4,11,"Cu",1.6)
        for j in range(12):
            ang=j*pi/6
            box("Vent",(X+14.3*cos(ang),Y+14.3*sin(ang),2),(2.4,2.3,6),"Polymer",.65,ang,1)
        lathe("Bell",(X,Y,0),[(16.6,3.7),(18.2,5.2),(18.2,14),(16,16.1),(9,16.1),(9,4)],"Anodized",n=36,closed=True)
        ring("Bell trim",(X,Y,6.3),18.3,1,2.1,"MotorTrim")
        ring("Bell accent",(X,Y,13.8),18.34,1,1.3,"Titanium")
        cyl("Vent base",(X,Y,16.1),15,.4,"Rubber")
        cyl("Axle",(X,Y,18),7.2,7,"Titanium",.7)
        for j in range(8):
            ang=j*pi/4
            box("Cooling vane",(X+10.2*cos(ang),Y+10.2*sin(ang),16.8),(11.3,3.4,2.6),"Graphite",.85,ang+.23,1)
            box("Bell cut",(X+18.2*cos(ang),Y+18.2*sin(ang),10),(1,5,4.8),"Graphite",.38,(.3,0,ang),1)
        cyl("Hub",(X,Y,23),10.5,7.8,"Anodized",1.2)
        ring("Bolt seat",(X,Y,27),9.8,4.4,1.2,"MotorTrim")
        cyl("Hex",(X,Y,29.5),6.6,5,"Titanium",.6,n=6)
        cyl("Lock",(X,Y,32),3.85,1.8,"Polymer",.2,n=16)
        cyl("Thread",(X,Y,33),2.7,.6,"Titanium",n=12)
        part=f'Rotor_{len(rotors)}'
        rotors[part]=(X,Y,23)
        # Shape each profile around a pitch axis following a swept blade.
        hand=sx*sy
        lengths = [
            (7,0,8,25),(13,0,14,26),(22,.5,19,25),(32,1,20,21),
            (47,.5,18,17),(58,-1,16.8,13),(62,-2,16,12),(64.5,-3,15.7,11),
            (66.5,-3.8,15.4,10),(72,-6,14,9),(75,-8,11,8),
            (76.6,-9,8,8),(77,-9,5,8)
        ]
        for j in range(3):
            angle=j*2*pi/3+{(-1,-1):.05,(-1,1):.72,(1,-1):.48,(1,1):.08}[sx,sy]
            rings=[]
            for d,pivot,span,tilt in lengths:
                points=[]
                for t,camber in [(-.49,0),(-.34,.92),(.08,1.2),(.37,.78),(.5,.21),(.47,-.27),(.16,-.56),(-.26,-.62),(-.47,-.45)]:
                    tv=t*span
                    y=(tv*cos(radians(tilt))+pivot)*hand
                    z=tv*sin(radians(tilt))+camber+max(d-70,0)*.15
                    points.append((X+d*cos(angle)-y*sin(angle),Y+y*cos(angle)+d*sin(angle),23+z))
                rings.append(points)
            for i0,i1,m in [(0,6,"Prop"),(6,7,"Band"),(7,8,"Prop"),(8,12,"Tip")]:
                loft("Airfoil",rings[i0:i1+1],m,smooth=True)
        part="Airframe"

# Keep each part editable in the .blend. Save a consolidated lightweight mesh for the game.
bpy.context.view_layer.update()
scale=1/197.85
for name,objects in groups.items():
    collection=bpy.data.collections.new(name)
    sc.collection.children.link(collection)
    for obj in objects:
        collection.objects.link(obj)
        sc.collection.objects.unlink(obj)
        obj.scale=(scale,)*3
bpy.context.view_layer.update()
bpy.context.preferences.filepaths.save_version=0

# Bake modifiers once. Assemble by material, with planar weave coordinates generated only on carbon plate surfaces.
graph=bpy.context.evaluated_depsgraph_get()
def occlusion(data,verts,faces,norms):
    """Bake short-range soft shadows to the static mesh, so mobile needs no SSAO."""
    from mathutils.bvhtree import BVHTree
    tree=BVHTree.FromPolygons(verts,faces)
    num=40
    dirs=[]
    for j in range(num):
        z=(j+.5)/num
        a=j*2.39996323
        dirs.append(Vector((math.sqrt(1-z)*cos(a),math.sqrt(1-z)*sin(a),math.sqrt(z))))
    lookup={}
    colors=[]
    for li,loop in enumerate(data.loops):
        n=norms[li]
        idx=loop.vertex_index
        key=(idx,n.to_tuple(3))
        if key not in lookup:
            location=verts[idx]+n*scale*.075
            T=n.orthogonal().normalized()
            B=n.cross(T)
            M=Matrix([T,B,n]).transposed()
            hits=0.
            for direction in dirs:
                hit=tree.ray_cast(location,M@direction,scale*22)[3]
                if hit is not None:
                    hits+=1-hit/(scale*22)
            factor=.15+.85*(1-hits/num)**1.5
            lookup[key]=factor
        colors.extend([lookup[key]]*3+[1.])
    ao=data.color_attributes.new(name="Shadow",domain="CORNER",type="BYTE_COLOR")
    ao.data.foreach_set("color",colors)
    data.color_attributes.active_color=ao

runtime=[]
for name,objects in groups.items():
    origin=Vector(rotors.get(name,zero))
    v,f,matlist,normals,uvs=[],[],[],[],[]
    used=[]
    for ob in objects:
        eval_ob=ob.evaluated_get(graph)
        data=eval_ob.data
        m=ob.data.materials[0]
        if m not in used: used.append(m)
        mid=used.index(m)
        offset=len(v)
        v.extend([(vtx.co-origin)*scale for vtx in data.vertices])
        for face in data.polygons:
            f.append([i+offset for i in face.vertices])
            matlist.append(mid)
            if m.name=="Carbon":
                axis=max(range(3),key=lambda a: abs(face.normal[a]))
                a,b=(axis+1)%3,(axis+2)%3
                for idx in face.vertices:
                    c=data.vertices[idx].co
                    uvs.append(((c[a]+c[b])/28,(c[a]-c[b])/28))
            else:
                uvs.extend([(0,0)]*len(face.vertices))
        normals.extend([n.vector.copy() for n in data.corner_normals])
    out=bpy.data.meshes.new(name)
    out.from_pydata(v,[],f)
    for m in used: out.materials.append(m)
    for p,i in zip(out.polygons,matlist):
        p.use_smooth=True
        p.material_index=i
    if name=="Airframe":
        tex=out.uv_layers.new(name='Weave')
        tex.data.foreach_set('uv',[v for pair in uvs for v in pair])
        occlusion(out,v,f,normals)
    out.normals_split_custom_set(normals)
    joined=bpy.data.objects.new(name,out)
    sc.collection.objects.link(joined)
    joined.location=origin*scale
    joined.select_set(True)
    runtime.append(joined)
    out.calc_loop_triangles()
    print(name,len(out.loop_triangles),'triangles')
(base.parent / 'public' / 'assets').mkdir(parents=True,exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(base.parent / "public" / "assets" / "drone.glb"),
    export_format="GLB",export_yup=True,export_vertex_color="ACTIVE",export_all_vertex_colors=False,use_selection=True,export_materials='EXPORT')

# Assemble the editable source scene separately from the merged game meshes.
for joined in runtime:
    bpy.data.objects.remove(joined,do_unlink=True)
for name,objects in groups.items():
    pivot=None
    origin=Vector(rotors.get(name,zero))
    if name in rotors:
        pivot=bpy.data.objects.new(name + ' pivot',None)
        pivot.location=origin*scale
        pivot.empty_display_size=.07
        bpy.data.collections[name].objects.link(pivot)
    for obj in objects:
        center=sum((Vector(c) for c in obj.bound_box),Vector())/8
        obj.data.transform(Matrix.Translation(-center))
        obj.parent=pivot
        obj.location=(center-origin)*scale

# Studio view, excluded from the GLB. Use F12 to inspect the model.
studio=bpy.data.collections.new("Studio")
sc.collection.children.link(studio)
def place(data,p):
    obj=bpy.data.objects.new(data.name,data)
    studio.objects.link(obj)
    obj.location=p
    obj.rotation_euler=(-Vector(p)).to_track_quat('-Z','Y').to_euler()
    obj.hide_set(True)
    return obj

sc.world=bpy.data.worlds.new('Softbox')
sc.world.color=(.10,.12,.15)
cam=place(bpy.data.cameras.new('Preview'),(-1.15,2.95,1.86))
cam.data.lens=48
sc.camera=cam
for name,p,watts,size,hue in [
    ('Key',(-1.5,2,3),155,2.,(1,.91,.82)),
    ('Fill',(2.,.9,1.5),81,1.8,(.68,.84,1.)),
    ('Rim',(.2,-2,1.4),178,2.,(1.,.69,.51)),
    ('Bounce',(-.7,1,-1.2),14,1.4,(.62,.76,1.))]:
    light=place(bpy.data.lights.new(name,type='AREA'),p)
    light.data.energy=watts
    light.data.shape='DISK'
    light.data.size=size
    light.data.color=hue

sc.render.engine='CYCLES'
sc.cycles.samples=24
sc.cycles.use_denoising=True
sc.render.resolution_x,sc.render.resolution_y=1600,1000
sc.render.resolution_percentage=100
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active
            space.region_3d.view_location=zero
            space.region_3d.view_distance=2.8
            space.region_3d.view_rotation=cam.rotation_euler.to_quaternion()
            space.overlay.show_overlays=False
            space.shading.color_type='MATERIAL'
            space.shading.show_cavity=True
bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=str(base / 'SL-01.blend'),compress=True)
