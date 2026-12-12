"""Generate the original FROSTLINE skier in the neutral downhill stance.

Blender 5.x: blender --background --factory-startup --python build.py [-- render]
All dimensions in metres. Authored in the Three.js (Y up) game coordinate system.
Each object's origin is the articulation point used by the live rig in skier.js.
"""
import bpy
import sys, math
from pathlib import Path
from math import sin, cos, pi
from mathutils import Vector as V, Matrix

BASE = Path(__file__).resolve().parent
ASSETS = BASE.parent.parent / 'assets'
ASSETS.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.render.engine = 'CYCLES'
scene.cycles.samples = 8
scene.cycles.use_denoising = True
scene.render.resolution_x = 750
scene.render.resolution_y = 860
scene.render.resolution_percentage = 100
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.render.image_settings.file_format = 'PNG'
scene.world = bpy.data.worlds.new('Alpine sky')
scene.world.use_nodes = True
bg = scene.world.node_tree.nodes['Background']
bg.inputs['Color'].default_value = (.59, .76, 1., 1.)
bg.inputs['Strength'].default_value = .9
mat = bpy.data.materials.new('Alpine shell fabric')
mat.use_nodes = True
nodes,links = mat.node_tree.nodes,mat.node_tree.links
color_node = nodes.new('ShaderNodeVertexColor')
color_node.layer_name = 'Col'
color_node.location = (-500,200)
pbr = nodes['Principled BSDF']
pbr.inputs['Roughness'].default_value = .69
links.new(color_node.outputs[0],pbr.inputs['Base Color'])
mat.use_backface_culling = True

# Textile and hardgoods swatches in sRGB.
INK='0b111c'; GRAPH='172332'; PETROL='253950'; MID='384e68'; EDGE='617b94'
RUBBER='111927'; BLUE='193452'; PANTS='122642'; PANEL='102038'; SEAM='2b4460'
RED='ff4816'; LIGHT='ff682a'; DARK='c92c0c'; SHADOW='992009'
WHITE='f4fcff'; SILVER='b5d7f2'; ICE='81e9ff'; LIME='d6ff42'
X=V((1,0,0)); Y=V((0,1,0)); Z=V((0,0,1)); O=V((0,0,0)); I=Matrix.Identity(3)
def rx(angle):return Matrix.Rotation(angle,3,'X')
def ry(angle):return Matrix.Rotation(angle,3,'Y')
def rz(angle):return Matrix.Rotation(angle,3,'Z')
def bxyz(v): return v[0],-v[2],v[1]
def axis(d):
    y = d.normalized()
    x = (X if abs(y.x)<.97 else Z).cross(y)
    return Matrix((y.cross(x).normalized(), y, x.normalized())).transposed()
def rgb(s):
    return tuple(int(s[i:i+2],16)/255 for i in (0,2,4))
def tint(s,m):
    return tuple(min(1.,v*m) for v in (rgb(s) if isinstance(s,str) else s))
def square(x,e):return math.copysign(abs(x)**e,x)

class Mesh:
    def __init__(self,name,origin,rotation=I):
        self.name, self.origin, self.rot = name,V(origin),rotation
        self.vertices=[];self.faces=[];self.colors=[];self.smoothing=[]
    def add(self,v,c):
        self.vertices.append(bxyz(self.rot @ V(v)))
        self.colors.append((rgb(c) if isinstance(c,str) else c)+(1.,))
        return len(self.vertices)-1
    def face(self,idx,smooth=True):
        self.faces.append(tuple(idx));self.smoothing.append(smooth)
    def done(self):
        mesh=bpy.data.meshes.new(self.name)
        mesh.from_pydata(self.vertices,[],self.faces)
        mesh.update()
        color=mesh.color_attributes.new(name='Col',type='BYTE_COLOR',domain='POINT')
        for point,rgba in zip(color.data,self.colors): point.color_srgb=rgba
        mesh.color_attributes.active_color=color
        for face,smooth in zip(mesh.polygons,self.smoothing):face.use_smooth=smooth
        mesh.materials.append(mat)
        obj=bpy.data.objects.new(self.name,mesh)
        bpy.context.collection.objects.link(obj)
        obj.location=bxyz(self.origin)
        return obj

    def span(self,rings,caps=True,smooth=True,reverse=False):
        for a,b in zip(rings,rings[1:]):
            for i in range(len(a)):
                j=(i+1)%len(a)
                vs=[a[i],b[i],b[j],a[j]]
                self.face(vs[::-1] if reverse else vs,smooth)
        if caps:
            self.face(rings[0][::-1] if reverse else rings[0],False)
            self.face(rings[-1] if reverse else rings[-1][::-1],False)

    def loft(self,profiles,col,n=12,base=O,rot=I,power=1,wrinkle=0,shade=True):
        """Each section is (height, xRadius, zRadius[, color[, centerX[, centerZ]]])."""
        rings=[]
        for i,profile in enumerate(profiles):
            h,xr,zr,*extra=profile
            c,ox,oz = (extra+[col,0,0][len(extra):])
            ring=[]
            for j in range(n):
                a=2*pi*j/n
                w=wrinkle*(sin(3*a+i*.8)+.4*cos(5*a-1.7*i)+.4*sin(2*a-2*i))
                x=square(cos(a),power)*xr*(1+w)+ox
                y=h+w*.13
                z=square(sin(a),power)*zr*(1+w)+oz
                ring.append(self.add(V(base)+rot@V((x,y,z)),tint(c,1+w*1.25 if shade else 1)))
            rings.append(ring)
        self.span(rings)
    def egg(self,center,r,col,rot=I,n=12,k=7,power=1):
        sections=[]
        for i in range(k):
            a=(i/(k-1)-.5)*(pi-.14)
            sections.append((r[1]*square(sin(a),power),r[0]*cos(a)**power,r[2]*cos(a)**power))
        self.loft(sections,col,n,center,rot,power)
    def rod(self,p,q,r,c,n=7,r2=None):
        d=V(q)-V(p)
        self.loft([(0,r,r),(d.length,r2 or r,r2 or r)],c,n,p,axis(d))
    def cord(self,points,r,c,n=6):
        for p,q in zip(points,points[1:]):self.rod(p,q,r,c,n)
    def box(self,center,size,col,rot=I):
        # Rounded rectangular sections
        w,h,d=(x*.5 for x in size)
        f=min(w,h,d)*.5
        self.loft([(-h,w-f,d-f),(-h+f,w,d),(h-f,w,d),(h,w-f,d-f)],col,8,center,rot,.3)
    def patch(self,points,col):
        ids=[self.add(p,col) for p in points]
        normal=(V(points[1])-V(points[0])).cross(V(points[2])-V(points[1]))
        self.face(ids if normal.dot(Y if self.name.startswith("Ski") else Z)>0 else ids[::-1],False)
    def peaks(self,center,k,color):
        # Twin peaks, cut out on the descent side
        for coords in [
              [(-1,-.34),(-.31,.53),(.05,.08),(-.11,-.12),(-.31,.12),(-.68,-.34)],
              [(-.3,-.34),(.27,.41),(.9,-.34),(.53,-.34),(.27,.006),(.017,-.34)]]:
            self.patch([V(center)+V((x*k,y*k,0)) for x,y in coords],color)

lean=rx(-.47)
pelvis=V((0,.858,.151))
shoulder=pelvis+lean@V((0,.425,0))
neck=pelvis+lean@V((0,.535,-.008))
# Anatomical volumes overlap under the clothing at all articulation points.
m=Mesh('Hips',pelvis)
m.egg((0,0,.005),(.217,.133,.144),PANTS,n=16,power=.83)
m.loft([(-.016,.203,.149),(.044,.202,.132)],RUBBER,n=16)
m.done()
m=Mesh('Shell',pelvis,lean)
m.loft([
    (-.078,.234,.174,DARK),(-.066,.249,.185,RED),
    (-.034,.247,.185),(-.012,.244,.18),(.032,.242,.18),
    (.052,.238,.173),(.064,.227,.165),(.094,.213,.159),
    (.132,.215,.161),(.163,.214,.157),(.19,.225,.156),
    (.260,.222,.163),(.32,.235,.174),(.366,.235,.17),
    (.414,.239,.161),(.45,.233,.159),(.477,.206,.149,LIGHT),
    (.498,.153,.126),(.512,.115,.109)
],RED,n=18,power=.94,wrinkle=.024)
# Gaiter, high weather collar and folded storm hood
m.egg((0,.52,0),(.106,.15,.101),RUBBER,n=14)
m.loft([(.439,.143,.138),(.467,.147,.155),(.522,.143,.147),(.536,.134,.14,LIGHT),(.542,.121,.128,DARK)],RED,16,base=(0,0,-.016),wrinkle=.015)
m.loft([(.352,.046,.038,DARK,0,.18),(.379,.107,.064,RED,0,.169),(.441,.167,.102,RED,0,.134),
        (.480,.174,.108,LIGHT,0,.113),(.51,.167,.103,RED,0,.092),(.531,.142,.094,DARK,0,.082),(.533,.135,.088,SHADOW,0,.081)],RED,16,wrinkle=.03)
m.cord([(0,-.06,-.179),(0,.13,-.166),(0,.34,-.18),(0,.46,-.166),(0,.53,-.165)],.0058,GRAPH)
m.box((0,.476,-.168),(.012,.044,.01),WHITE)
for s in [-1,1]:
    m.cord([(s*.084,.314,-.159),(s*.09,.406,-.145)],.006,SHADOW)
    m.cord([(s*.105,.015,-.162),(s*.162,.119,-.109)],.006,SHADOW)
    # Load-bearing straps over each shoulder
    m.cord([(s*.106,.29,.146),(s*.148,.445,.116),(s*.143,.478,.086),
            (s*.133,.49,0),(s*.137,.465,-.085),(s*.141,.393,-.125),
            (s*.134,.275,-.154),(s*.18,.193,-.096),(s*.203,.123,.006),
            (s*.184,.09,.092),(s*.106,.12,.157)],.023,GRAPH,8)
    m.box((s*.134,.31,-.17),(.043,.034,.018),EDGE)
    m.box((s*.137,.355,-.161),(.036,.032,.013),MID)
m.rod((-.14,.27,-.164),(.14,.27,-.164),.011,PETROL)
m.box((.022,.27,-.172),(.05,.027,.025),RUBBER)
# Sculpted compact technical pack with visible lacing and appliqué
m.loft([(.048,.088,.044),(.065,.122,.065),(.102,.135,.077),(.19,.143,.081),(.305,.138,.074),
        (.358,.125,.063),(.383,.102,.05),(.387,.074,.037)],GRAPH,14,(0,0,.193),power=.57)
m.loft([(.127,.083,.021),(.153,.103,.034),(.225,.107,.036),(.299,.107,.032),(.336,.088,.026),(.344,.072,.018)],
       PETROL,12,(0,0,.247),power=.55)
for s in [-1,1]:
    m.cord([(s*.11,.117,.25),(s*.118,.2,.246),(s*.115,.298,.243),(s*.097,.341,.247)],.005,INK)
    m.box((s*.108,.136,.256),(.019,.036,.017),EDGE)
    m.rod((s*.104,.154,.251),(s*.03,.091,.274),.004,EDGE)
    m.rod((s*.082,.098,.261),(s*.045,.146,.275),.004,EDGE)
    m.box((s*.115,.284,.25),(.012,.061,.012),LIGHT)
    m.rod((s*.105,.21,.269),(s*.105,.243,.270),.005,SILVER)
m.peaks((0,.269,.284),.075,WHITE)
m.box((0,.189,.286),(.049,.012,.009),LIGHT)
m.done()

m=Mesh('Head',neck)
m.egg((0,.075,-.026),(.124,.163,.141),GRAPH,power=.85,n=16)
# Helmet shell with lower rim, rear occipital adjuster & vents
m.loft([(-.005,.113,.122),(.001,.139,.143),(.024,.147,.159),(.085,.15,.17),(.134,.151,.177),
        (.172,.145,.166),(.208,.13,.151),(.232,.103,.126),(.253,.06,.08),(.259,.025,.035)],
        RUBBER,n=20,base=(0,0,-.005))
m.loft([(.016,.145,.153),(.024,.15,.165),(.037,.151,.167)],MID,18,(0,0,-.005))
m.loft([(.076,.153,.173),(.121,.154,.178)],INK,20,(0,0,-.005))
m.loft([(.115,.155,.18),(.122,.155,.181)],LIGHT,20,(0,0,-.005))
m.box((0,.091,.169),(.047,.07,.018),GRAPH)
m.box((0,.094,.179),(.03,.044,.008),EDGE)
m.box((0,.061,.182),(.042,.011,.008),LIGHT)
for s in (-1,1):
    m.egg((s*.125,.034,-.013),(.026,.072,.069),INK,n=10,k=6,power=.78)
    m.box((s*.154,.091,.007),(.011,.024,.058),SILVER)
    m.egg((s*.045,.243,.035),(.013,.012,.051),INK,rx(.33),n=8,k=5)
    m.egg((s*.082,.194,.101),(.01,.01,.036),INK,rx(.77)@ry(.38*s),n=8,k=5)
# Wraparound ski goggles. Lens has a cold sky gleam and warm reflected snowline.
for frame in [True,False]:
    grid=[]
    for j in range(7):
        ids=[]
        v=[-1,-.8,-.33,-.13,.18,.79,1][j]
        for i in range(17):
            u=(i-8)/8
            t=u*1.3
            x=.158*sin(t)
            z=-.197+.133*(1-cos(t))+.011*v*v
            y=.092+.057*v*(1-.25*abs(u)**4)+.022*max(0,1-abs(u)*5)*max(-v,0)
            if frame: x*=1.055; y=(y-.092)*1.19+.092;z+=.007
            c=INK if frame else ['bd2c0d','ff5612','ffa11a','ffe685','fff6cd','ffbc32','fd7016'][j]
            if not frame and abs(i-6)<2 and j>=3:c='fffceb'
            ids.append(m.add((x,y,z),c))
        grid.append(ids)
    for a,b in zip(grid,grid[1:]):
        for i in range(16):m.face((a[i],b[i],b[i+1],a[i+1]))
m.done()

for s in (-1,1):
    suffix='L' if s<0 else 'R'
    ski=V((s*.19,0,0))
    ankle=ski+V((0,.145,.016))
    hip=pelvis+V((s*.123,0,0))
    knee=V((s*.19,.546,-.185))
    # Shaped skis with rising noses and twin tails
    m=Mesh('Ski'+suffix,ski)
    sections=[(-1.04,.033,.115,LIGHT),(-1.024,.061,.107,RED),(-.984,.073,.074,RED),(-.938,.075,.053,RED),
              (-.88,.076,.036,RED),(-.864,.076,.032,WHITE),(-.845,.075,.03,WHITE),
              (-.826,.074,.027,INK),(-.736,.072,.023,GRAPH),(-.532,.067,.021,INK),
              (-.16,.057,.024,INK),(.13,.057,.024,INK),(.39,.062,.021,GRAPH),
              (.625,.069,.022,INK),(.664,.07,.023,INK),(.669,.07,.023,LIGHT),(.699,.07,.024,RED),
              (.705,.07,.025,GRAPH),(.733,.07,.027,INK),(.738,.07,.028,WHITE),(.75,.07,.03,WHITE),
              (.759,.07,.032,RED),(.813,.069,.052,RED),(.855,.058,.073,RED),(.861,.047,.077,RED)]
    rings=[]
    for z,w,h,c in sections:
        rings.append([m.add((x*w,h-d,z),col) for x,d,col in [
            (-1,.015,SILVER),(-1,.004,RUBBER),(-.95,0,c),(.95,0,c),(1,.004,RUBBER),(1,.015,SILVER),
            (.93,.018,RUBBER),(-.93,.018,RUBBER)]])
    m.span(rings,smooth=False)
    for sign in (-1,1):
        m.patch([(sign*.037,.027,.19),(sign*.051,.027,.192),(sign*.055,.025,.595),(sign*.05,.025,.595)],LIGHT)
        m.patch([(sign*.04,.027,-.2),(sign*.049,.027,-.2),(sign*.062,.027,-.736)],LIGHT)
    m.patch([(-.034,.026,.508),(.035,.026,.549),(.035,.026,.569),(-.034,.026,.528)],WHITE)
    m.patch([(-.034,.026,.544),(.035,.026,.585),(.035,.026,.605),(-.034,.026,.564)],WHITE)
    # Bindings, boot shell, cuff, instep buckles
    m.box((0,.036,0),(.108,.027,.426),EDGE)
    m.box((0,.066,-.014),(.155,.044,.35),INK)
    m.box((0,.097,-.064),(.139,.119,.25),GRAPH)
    m.loft([(.066,.068,.122),(.127,.081,.106),(.154,.077,.08),(.186,.084,.09),
            (.208,.091,.094),(.258,.096,.099),(.276,.089,.092)],RUBBER,n=12,base=(0,0,.018),rot=rx(-.19),power=.75)
    m.box((0,.079,.164),(.118,.059,.088),PETROL)
    m.box((0,.123,.171),(.094,.048,.045),RED,rx(.32))
    m.box((0,.069,-.19),(.116,.062,.055),DARK)
    m.box((0,.099,-.189),(.095,.02,.038),SILVER)
    for y,z in [(.129,-.119),(.154,-.073)]:
        m.box((0,y,z),(.14,.024,.025),EDGE,rx(-.24))
        m.box((s*.064,y+.003,z),(.024,.023,.034),LIGHT)
    m.loft([(.184,.089,.098),(.21,.095,.102)],LIGHT,n=12,base=(0,0,.018),rot=rx(-.19),power=.78)
    m.loft([(.227,.095,.104),(.252,.1,.104)],MID,n=12,base=(0,0,.018),rot=rx(-.19),power=.78)
    m.box((s*.094,.212,-.022),(.019,.079,.04),SILVER)
    m.done()
    m=Mesh('Calf'+suffix,ankle,axis(knee-ankle))
    l=(knee-ankle).length
    m.loft([(.113,.102,.103,PANEL),(.126,.106,.105,PANEL),(.143,.107,.106),(.162,.115,.119),
            (.178,.104,.116),(.197,.109,.124),(.239,.105,.12),(.307,.098,.119),(.352,.098,.115),
            (.387,.099,.108),(.406,.095,.117),(l,.102,.12),(l+.048,.09,.098),(l+.078,.057,.055)],
           PANTS,12,power=.92,wrinkle=.036)
    m.loft([(.134,.111,.11),(.146,.114,.116)],SEAM,12)
    m.cord([(s*.11,.142,.004),(s*.11,.223,.002),(s*.101,.329,-.01),(s*.098,.427,-.008)],.004,SEAM)
    m.box((s*.11,.19,.01),(.01,.042,.019),EDGE)
    m.done()
    m=Mesh('Thigh'+suffix,hip,axis(hip-knee))
    l=(knee-hip).length
    m.loft([(-l-.087,.039,.052),(-l-.058,.08,.101),(-l-.022,.096,.116),(-l+.026,.102,.114),
            (-l+.054,.098,.119),(-l+.091,.106,.121),(-l+.113,.103,.122),(-l+.155,.115,.129),
            (-.19,.116,.138),(-.109,.119,.14),(-.043,.109,.122),(.008,.09,.098),(.038,.073,.078),(.06,.046,.056)],
           BLUE,12,power=.93,wrinkle=.031)
    m.egg((0,-l+.015,-.067),(.091,.113,.068),PANEL,n=12,k=6,power=.75)
    m.box((s*.108,-.197,-.013),(.032,.159,.136),PANTS)
    m.box((s*.127,-.142,-.012),(.01,.018,.113),SEAM)
    m.box((s*.135,-.158,.031),(.008,.027,.011),LIGHT)
    m.done()

    sh=shoulder+V((s*.215,0,0))
    elbow=V((s*.344,.959,.049))
    grip=V((s*.41,.867,-.259))
    m=Mesh('Sleeve'+suffix,sh,axis(sh-elbow))
    l=(sh-elbow).length
    m.loft([(-l-.066,.032,.039,DARK),(-l-.044,.065,.065),(-l-.013,.077,.086),(-l+.023,.089,.091),
            (-l+.049,.084,.085),(-l+.077,.094,.089),(-.214,.088,.094),(-.165,.093,.101),(-.11,.099,.106),
            (-.05,.107,.116),(.009,.106,.111),(.047,.098,.1,LIGHT),(.079,.075,.08,LIGHT),(.101,.035,.04,LIGHT)],
            RED,12,power=.93,wrinkle=.037)
    m.loft([(-.137,.099,.109),(-.113,.104,.112)],WHITE,n=12)
    m.loft([(-.109,.103,.115),(-.088,.107,.119)],GRAPH,n=12)
    m.box((s*.092,-.038,.012),(.029,.069,.092),RUBBER)
    m.box((s*.11,-.039,.015),(.01,.02,.067),WHITE)
    m.done()
    m=Mesh('Forearm'+suffix,grip,axis(elbow-grip))
    l=(elbow-grip).length
    m.loft([(.059,.065,.057,RUBBER),(.082,.072,.068,INK),(.093,.082,.073,DARK),(.114,.08,.08),
            (.132,.078,.071),(.156,.09,.077),(.191,.087,.077),(.215,.09,.078),(.237,.081,.072),
            (l-.049,.088,.084),(l-.02,.087,.082),(l+.017,.085,.083),(l+.055,.061,.06),(l+.069,.037,.04)],
           RED,12,wrinkle=.036)
    m.loft([(.093,.086,.078),(.108,.086,.083)],GRAPH)
    m.egg((0,l-.014,.037),(.082,.082,.059),DARK,n=10,k=6,power=.89)
    m.done()
    m=Mesh('Glove'+suffix,grip)
    m.egg((0,0,0),(.065,.067,.092),GRAPH,rx(.18),n=10,power=.72)
    m.egg((s*.041,.01,.009),(.032,.054,.074),RUBBER,rx(.18),n=10,power=.7)
    m.egg((-s*.046,.028,-.021),(.029,.035,.055),INK,rx(-.36),n=9,power=.79)
    for i in range(3):
        m.egg((s*.006,.026-.026*i,-.064),(.054,.017,.025),RUBBER,n=8,k=5)
    m.box((s*.072,.002,-.012),(.008,.019,.052),LIGHT)
    m.done()
    pole=V((s*.203,-.678,.707)).normalized()
    m=Mesh('Pole'+suffix,grip,axis(pole))
    m.loft([(-.122,.015,.015),(-.11,.025,.025),(-.084,.023,.023),(-.074,.018,.018),(.089,.017,.017),
            (.109,.025,.025),(.122,.022,.022)],RUBBER,n=9)
    m.loft([(-.117,.023,.023),(-.103,.026,.026)],RED,n=9)
    m.loft([(.107,.011,.011),(.389,.011,.011)],RED,n=8)
    m.loft([(.389,.011,.011),(.414,.011,.011)],WHITE,n=8)
    m.loft([(.414,.011,.011),(.777,.01,.01)],GRAPH,n=8)
    m.loft([(.777,.01,.01),(1.096,.008,.008)],LIGHT,n=8)
    m.loft([(1.096,.012,.012),(1.11,.053,.053),(1.118,.049,.049),(1.12,.011,.011),(1.19,.005,.005)],INK,n=10)
    m.done()

bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=str(ASSETS/'skier.glb'),export_format='GLB',export_yup=True,
    export_vertex_color='ACTIVE',export_materials='EXPORT',export_animations=False,export_cameras=False,
    export_lights=False,export_skins=False,export_texcoords=False,export_normals=True,
    export_copyright='Frostline original skier')
print('Faces',sum(len(o.data.polygons) for o in bpy.context.scene.objects if o.type=='MESH'))
bpy.ops.object.select_all(action='DESELECT')
def point(obj,to):
    obj.rotation_euler=(V(bxyz(to))-obj.location).to_track_quat('-Z','Y').to_euler()
for loc,power,col,size in [((-2,4,2.8),440,(1,.9,.79),3),((2,3,-2),390,(.84,.9,1),2)]:
    bpy.ops.object.light_add(type='AREA',location=bxyz(loc))
    o=bpy.context.object;o.data.energy=power;o.data.color=col;o.data.size=size
    point(o,(0,.87,0))
bpy.ops.object.camera_add(location=bxyz((.58,1.81,3.7)))
camera=scene.camera=bpy.context.object
camera.data.lens=58
point(camera,(0,.78,0))
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(BASE/'skier.blend'),compress=True)
if '--' in sys.argv and 'render' in sys.argv:
    for name,pos in [('back',(.58,1.81,3.7)),('front',(-1.8,1.42,-3.11)),('side',(3.75,1.03,0))]:
        camera.location=bxyz(pos)
        point(camera,(0,.78,0))
        scene.render.filepath=str(BASE/(name+'.png'))
        bpy.ops.render.render(write_still=True)
