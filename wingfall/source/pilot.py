"""WINGFALL | character & ram-air suit. Run Blender in background with -P pilot.py.
Character is authored in the fully inflated pose; joint and cell controls live in src/pilot.js.
Coordinates in this script follow glTF (+X right, +Y up, +Z rear).
"""
from math import pi, sin, cos, copysign, sqrt
from pathlib import Path
from mathutils import Vector
import bpy,bmesh,sys
project=Path(__file__).resolve().parents[1]
assets=project/'assets'
assets.mkdir(exist_ok=True)
scene=bpy.context.scene
for ob in list(scene.objects): bpy.data.objects.remove(ob,do_unlink=True)
bpy.context.preferences.filepaths.save_version=0
def material(name,rough,metal):
    mat=bpy.data.materials.new(name)
    mat.use_backface_culling=True
    n=mat.node_tree.nodes
    bsdf=next(k for k in n if k.type=='BSDF_PRINCIPLED')
    bsdf.inputs['Roughness'].default_value=rough
    bsdf.inputs['Metallic'].default_value=metal
    attr=n.new('ShaderNodeVertexColor')
    attr.layer_name='Livery'
    mat.node_tree.links.new(attr.outputs['Color'],bsdf.inputs['Base Color'])
    return mat
mats=[material(*p) for p in [('Ripstop nylon',.6,.035),('Carbon resin',.235,.18),('Ion visor',.094,.84),('Anodized aluminum',.34,.69)]]
black='0b1019'; dark='1a222c'; soft='303944'; graphite='414b55'; orange='ff450d'; fire='ff6314'; red='bc1b09'; gold='ffbd30'; bone='fffbde'; white='f4f4ec'; silver='c2c9ce'; blue='214b6a'
def lin(c):
    return tuple((int(c[i:i+2],16)/255)**2.2 for i in [0,2,4])+(1,)
def powr(x,e): return copysign(abs(x)**e,x)
class Mesh:
    def __init__(self):
        self.v=[]; self.f=[]; self.c=[]; self.uv=[]; self.mat=[]; self.smooth=[]
    def point(self,p,uv=(0,0)):
        self.v.append((p[0],-p[2],p[1])); self.uv.append((uv[0],1-uv[1]))
        return len(self.v)-1
    def face(self,ids,color,material=0,smooth=True):
        self.f.append(ids);self.c.append(lin(color));self.mat.append(material);self.smooth.append(smooth)
    def emit(self,name):
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata(self.v,[],self.f)
        mesh.update()
        ob=bpy.data.objects.new(name,mesh);scene.collection.objects.link(ob)
        for m in sorted(set(self.mat)): mesh.materials.append(mats[m])
        shader_ids=sorted(set(self.mat))
        attr=mesh.color_attributes.new('Livery','FLOAT_COLOR','CORNER')
        mesh.color_attributes.active_color=attr
        uv=mesh.uv_layers.new(name='Cells')
        for p in mesh.polygons:
            i=p.index
            p.use_smooth=self.smooth[i]
            p.material_index=shader_ids.index(self.mat[i])
            for j in p.loop_indices:
                attr.data[j].color=self.c[i]
                uv.data[j].uv=self.uv[mesh.loops[j].vertex_index]
        bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        bm.to_mesh(mesh);bm.free();mesh.update()
        return ob
def shell(rings,color,n=24,ex=1,axis=1,mat=0):
    # Each ring specifies center x,y,z and the two transverse radii.
    rows=[]
    for i,(x,y,z,a,b) in enumerate(rings):
        row=[]
        for j in range(n):
            u=2*pi*j/n
            r=a*powr(cos(u),ex);s=b*powr(sin(u),ex)
            p=((x,y+r,z+s),(x+r,y,z+s),(x+r,y+s,z))[axis]
            row.append(g.point(p,(j/n,i/(len(rings)-1))))
        rows.append(row)
    for i,(row,nextrow) in enumerate(zip(rows,rows[1:])):
        for j in range(n):
            k=(j+1)%n
            c=color(i,j) if callable(color) else color
            g.face([row[j],row[k],nextrow[k],nextrow[j]],c,mat)
    for l,index in [(0,0),(-1,len(rows)-2)]:
        center=g.point(rings[l][:3])
        for j in range(n):
            c=color(index,j) if callable(color) else color
            g.face([rows[l][j],rows[l][(j+1)%n],center],c,mat,False)
def box(center,dims,color,b=.004,mat=0):
    x,y,z=center;w,h,d=(f*.5 for f in dims)
    b=min(w*.6,h*.6,d*.6,b)
    rows=[(x,y+h*a,z+b*0,w-b*c,d-b*c) for a,c in ((-1,1),(-1+b/h,0),(1-b/h,0),(1,1))]
    shell(rows,color,12,.19,1,mat)
def oval(center,r,color,n=20,m=11,mat=0):
    x,y,z=center;a,b,c=r
    shell([(x,y+sin(t)*b,z,a*cos(t),c*cos(t)) for t in [(-.497+.994*i/m)*pi for i in range(m+1)]],color,n,1,1,mat)
def cable(points,r,col,n=6,mat=0):
    v=[Vector(p) for p in points]; rows=[]
    for i,p in enumerate(v):
        t=(v[min(i+1,len(v)-1)]-v[max(i-1,0)]).normalized()
        if i==0: a=t.orthogonal().normalized()
        b=t.cross(a).normalized()
        a=b.cross(t).normalized()
        rows.append([g.point(p+(a*cos(2*pi*j/n)+b*sin(2*pi*j/n))*r) for j in range(n)])
    for l,h in zip(rows,rows[1:]):
        for j in range(n): g.face([l[j-1],l[j],h[j],h[j-1]],col,mat)
    for row in [rows[0],rows[-1]]:
        for j in range(2,n): g.face([row[0],row[j-1],row[j]],col,mat,False)
def decal(pts,z,depth,color,mat=0):
    rows=[[g.point((x,y,h)) for x,y in pts] for h in (z,z+depth)]
    for l in rows:
        for i in range(2,len(l)): g.face([l[0],l[i-1],l[i]],color,mat,False)
    for j in range(len(pts)):g.face([rows[0][j-1],rows[0][j],rows[1][j],rows[1][j-1]],color,mat,False)
def mark(x,y,z,w,c):
    for side in [-1,1]:
        for i,cc in enumerate([c,fire]):
            pts=[(x+side*a*w,y+b*w-i*w*.227) for a,b in ((.025,.40),(.495,-.07),(.345,-.07),(.025,.23))]
            decal(pts,z-.001,.0026,cc)
# Rib-cage, hip, articulated collar and shoulder yoke
g=Mesh()
shell([(0,y,z,w,d) for y,z,w,d in [(-.11,.008,.1,.065),(-.07,.008,.157,.1),(.005,.008,.186,.122),(.095,.004,.179,.111),(.145,-.001,.166,.096),(.22,-.01,.157,.097),(.28,-.012,.166,.106),(.41,-.013,.205,.127),(.50,-.008,.222,.115),(.545,-.005,.195,.096),(.583,-.008,.135,.078),(.605,-.009,.075,.06)]],lambda i,j: [black,dark,dark,soft,black,dark,orange,orange,orange,fire,black][i] if j%12 not in (0,1,10,11) else black,32,.81)
shell([(0,y,z,w,d) for y,z,w,d in [(.535,-.007,.093,.069),(.59,-.013,.095,.089),(.605,-.017,.091,.088),(.62,-.019,.082,.082),(.648,-.023,.082,.082),(.722,-.029,.078,.069)]],lambda i,j:[black,soft,orange,black,dark][i])
# Belt
shell([(0,y,0,w,d) for y,w,d in [(.053,.185,.119),(.064,.188,.124),(.103,.186,.12),(.115,.18,.114)]],lambda i,j:[black,soft,black][i],28,.8)
box((0,.083,-.119),(.105,.058,.021),black)
box((0,.084,-.130),(.067,.043,.011),silver,.004,3)
box((0,.084,-.137),(.046,.024,.005),black)
for s in [-1,1]:
    shell([(s*x,y,z,w,d) for x,y,z,w,d in [(.108,.074,-.076,.017,.014),(.124,.24,-.091,.022,.012),(.119,.365,-.125,.026,.013),(.131,.483,-.106,.026,.02),(.138,.547,-.076,.027,.026),(.141,.579,-.008,.028,.028),(.133,.573,.075,.024,.02),(.116,.522,.138,.022,.018)]],dark,12,.4)
    box((s*.119,.343,-.137),(.057,.072,.016),silver,.003,3)
    box((s*.119,.343,-.146),(.045,.05,.014),black)
    box((s*.119,.355,-.154),(.055,.009,.004),graphite,.002,3)
    box((s*.135,.466,-.121),(.031,.067,.032),red if s==1 else fire)
    cable([(s*.116,.282,-.134),(s*.123,.251,-.146),(s*.166,.256,-.138),(s*.162,.304,-.12),(s*.121,.301,-.123)],.007,red if s<0 else gold)
    cable([(s*.146,.527,.072),(s*.165,.47,.102),(s*.175,.347,.094),(s*.185,.248,.069),(s*.159,.14,.051),(s*.133,.056,.088)],.012,black,8)
    cable([(s*.169,.368,.089),(s*.187,.241,.078),(s*.164,.143,.061)],.003,bone)
box((0,.384,-.144),(.224,.026,.01),dark)
box((.052,.384,-.151),(.035,.032,.009),silver,.003,3)
g.emit('Body')
# Curved pilot container and flaps
g=Mesh()
shell([(0,y,z,w,d) for y,z,w,d in [(-.003,.117,.123,.055),(.01,.126,.151,.073),(.047,.139,.164,.078),(.116,.145,.168,.086),(.249,.146,.167,.081),(.36,.152,.168,.084),(.466,.145,.159,.081),(.517,.126,.142,.071),(.548,.112,.117,.052),(.559,.097,.071,.031)]],lambda i,j: black if i in (0,8) else (dark if 2<j<13 else soft),32,.52)
box((0,.132,.223),(.263,.16,.028),black,.012)
box((0,.335,.228),(.257,.224,.024),dark,.01)
for s in [-1,1]:
    shell([(s*x,y,z,w,d) for x,y,z,w,d in [(.126,.024,.188,.014,.011),(.145,.079,.189,.022,.035),(.143,.208,.187,.026,.04),(.141,.321,.186,.028,.04),(.139,.435,.178,.027,.037),(.124,.507,.16,.022,.03),(.097,.535,.144,.018,.02)]],lambda i,j: (orange if i==1 else graphite) if j in (2,3,4,5) else black,16,.55)
    cable([(s*.122,.057,.22),(s*.132,.166,.223),(s*.132,.354,.224),(s*.126,.439,.217),(s*.107,.507,.189),(s*.079,.53,.178)],.0035,silver)
    cable([(s*.13,.407,.223),(s*.105,.424,.242),(s*.026,.395,.246),(0,.392,.245)],.004,black)
    cable([(s*.138,.159,.219),(s*.12,.165,.237),(0,.123,.242)],.004,graphite)
    cable([(s*.136,.239,.225),(s*.109,.23,.243),(0,.219,.245)],.0035,black)
    decal([(s*x,y) for x,y in ((.135,.092),(.085,.078),(.085,.195),(.133,.214))],.228,.01,soft)
    decal([(s*x,y) for x,y in ((.128,.181),(.033,.14),(.033,.127),(.128,.163))],.235,.005,orange)
    box((s*.128,.276,.229),(.026,.05,.014),black)
    box((s*.128,.276,.237),(.03,.011,.005),silver,.002,3)
    for i in range(4):
        box((s*.105,.278+.011*i,.242),(.012,.004,.005),silver,.001)
box((0,.09,.235),(.077,.045,.014),graphite)
box((0,.09,.244),(.037,.022,.005),black)
box((0,.09,.247),(.021,.008,.003),silver,.001,3)
box((0,.463,.218),(.144,.035,.019),black)
box((0,.464,.229),(.091,.011,.005),orange,.001)
mark(0,.311,.2403,.161,white)
for i,w in enumerate([.017,.009,.005,.004,.008,.014,.006,.004,.006]):
    box((-.048+i*.011,.251,.241),(w*.62,.011,.003),silver,.0005)
cable([(.149,.018,.174),(.18,.014,.151),(.186,.022,.129),(.173,.06,.12),(.161,.074,.126)],.013,black,10)
cable([(.178,.017,.153),(.185,.024,.137),(.178,.046,.129)],.0145,fire,10)
g.emit('Pack')
# Helmet with enamel shell, vent gaskets, smoked curved visor and dual hinges
g=Mesh()
shell([(0,y,z,w,d) for y,z,w,d in [(.638,-.055,.079,.085),(.649,-.049,.098,.115),(.675,-.042,.108,.132),(.724,-.027,.122,.142),(.776,-.016,.127,.146),(.806,-.014,.126,.142),(.837,-.012,.116,.132),(.865,-.012,.103,.111),(.887,-.011,.08,.088),(.901,-.01,.054,.055),(.91,-.012,.017,.018)]],lambda i,j: black if i==0 else (orange if j in (8,9,14,15,32,33,38,39) else (dark if j in (7,16,31,40) else white)),48,.91,1,1)
for k in [0,1]:
    rows=[]
    for i in range(9):
        t=i/8; row=[]
        for j in range(35):
            a=(j/17-1)*(1.39-.043*k)
            r=1+.044*sin(t*pi)+.044*k
            xx=.132*sin(a)*r
            zz=-.025-.159*cos(a)*r
            yy=.698+.124*t + .027*sin(a)**2*(1-1.73*t) + k*(.009-.018*t)
            row.append(g.point((xx,yy,zz)))
        rows.append(row)
    for i in range(8):
        for j in range(34):
            # Front visor faces -Z
            g.face([rows[i][j],rows[i+1][j],rows[i+1][j+1],rows[i][j+1]],black if not k else ['a34b13','dd7225','e99439','ffad50','f99946','d46e23','93501e','683b1d'][i],1 if not k else 2)
for s in [-1,1]:
    for x,r,w,col,mat in [(.127,.036,.014,black,1),(.136,.026,.008,graphite,3),(.142,.014,.005,black,1),(.145,.006,.003,silver,3)]:
        shell([(s*(x+d*w),.762,-.044,r*a,r*a) for d,a in [(-.5,.91),(-.41,1),(.4,1),(.5,.91)]],col,20,1,0,mat)
    for i in range(3):
        x=.055+i*.012
        cable([(s*x,.752,.125-x*.16),(s*(x+.018),.772,.12-x*.17)],.0038,black)
    cable([(s*.021,.665,-.172),(s*.052,.678,-.163)],.004,black)
box((0,.776,.133),(.068,.031,.009),dark,.003)
mark(0,.776,.138,.045,bone)
box((0,.900,.01),(.05,.019,.046),black)
box((0,.913,.01),(.035,.013,.035),graphite)
box((0,.934,.008),(.061,.041,.033),black)
box((.008,.934,.026),(.036,.027,.005),blue,.002,2)
box((-.021,.942,.026),(.005,.005,.005),orange,.001)
shell([(.015,.933,z,r,r) for z,r in [(-.006,.017),(-.015,.017),(-.016,.014)]],blue,18,1,2,2)
g.emit('Helmet')
for s,tag in [(-1,'L'),(1,'R')]:
    # Outstretched arm and reinforced neoprene glove
    g=Mesh()
    arm=[(.132,.047,.038),(.181,.086,.084),(.236,.091,.091),(.263,.088,.092),(.283,.085,.09),(.293,.085,.089),(.319,.082,.085),(.381,.077,.077),(.415,.072,.071),(.426,.07,.07),(.451,.064,.065),(.465,.065,.068),(.474,.062,.065),(.486,.064,.066),(.507,.066,.068),(.56,.067,.068),(.594,.062,.063),(.623,.059,.06),(.642,.057,.058),(.691,.052,.054),(.743,.046,.048),(.765,.045,.046),(.78,.044,.046),(.791,.044,.045)]
    def armcol(i,j):
        if j in (10,11,12,13): return dark
        if i in (5,8,17,20): return bone
        if i in (3,4,7,9,10,11,12,13,14,18,19,21,22):return dark if j<3 or j>20 else black
        return orange if j%10 else fire
    shell([(s*x,.524-.37*(x-.178),.012*sin(x*5.2),w,d) for x,w,d in arm],armcol,24,.88,0)
    cable([(s*x,.524-.37*(x-.178)+w*.85,.012*sin(x*5.2)+.53*d) for x,w,d in arm[2:-1]],.0035,bone,5)
    for a,x in enumerate([.46,.49,.52]):
        cable([(s*x,.524-.37*(x-.178)+.03,.072),(s*(x+.019),.524-.37*(x-.178)-.03,.069)],.004,graphite)
    shell([(s*x,y,z,w,d) for x,y,z,w,d in [(.755,.312,-.006,.034,.036),(.783,.303,-.009,.046,.044),(.801,.297,-.013,.043,.041),(.826,.286,-.017,.052,.036),(.861,.275,-.017,.052,.036),(.875,.274,-.018,.047,.032)]],lambda i,j:graphite if i in (1,4) else black,16,.77,0)
    for i in range(4):
        y=.31-.023*i;x=.854-.005*i;l=[.081,.092,.088,.074][i]
        shell([(s*(x+l*t),y-dy,-.014-dz,w,d) for t,dy,dz,w,d in [(0,0,0,.014,.023),(.42,.01,0,.014,.021),(.52,.012,0,.013,.021),(.77,.017,.007,.012,.018),(.93,.022,.014,.011,.015),(1,.024,.018,.007,.009)]],lambda h,j:dark if h in (1,2) else black,10,.82,0)
        box((s*(x+.025),y-.005,.007),(.034,.017,.008),soft)
    cable([(s*.803,.303,-.027),(s*.845,.331,-.042),(s*.886,.325,-.053)],.015,dark,8)
    if s<0:
        box((s*.721,.322,.047),(.072,.056,.023),black)
        box((s*.721,.322,.06),(.058,.042,.006),silver,.002,3)
        box((s*.721,.322,.064),(.052,.037,.004),blue,.002,2)
        for k in range(3):
            box((s*.721,.333-.011*k,.0665),(.033-.007*k,.004,.002),bone,.0006)
    g.emit('Arm'+tag)
    g=Mesh()
    # Legs with articulated knee and split-color reinforcement
    legs=[(.084,.082,.061,.072,0),(.106,.02,.088,.098,.015),(.117,-.066,.095,.111,.006),(.132,-.117,.098,.108,.001),(.139,-.137,.096,.104,.0),(.147,-.165,.096,.103,.0),(.152,-.177,.095,.102,.0),(.173,-.26,.086,.09,-.002),(.184,-.314,.079,.084,-.006),(.196,-.364,.071,.077,-.011),(.204,-.393,.071,.073,-.014),(.21,-.411,.074,.075,-.013),(.216,-.433,.068,.071,-.012),(.222,-.45,.068,.074,-.007),(.232,-.482,.072,.078,0),(.246,-.542,.075,.083,.007),(.258,-.592,.071,.08,.011),(.274,-.65,.062,.068,.012),(.287,-.704,.054,.062,.013),(.292,-.717,.052,.059,.014),(.302,-.758,.049,.054,.015),(.311,-.795,.047,.052,.016),(.319,-.823,.046,.05,.017)]
    def legcol(i,j):
        if s==-1:j=(11-j)%24
        if i in [3,5,18,20]:return bone
        if i in [2,4,8,9,10,11,12,13,19,21]:return black if j<4 or j>9 else soft
        if j in (3,8):return bone
        if j in (4,5,6,7):return orange if i in (14,15,16) else dark
        return red if j%11==1 else orange
    shell([(s*x,y,z,w,d) for x,y,w,d,z in legs],legcol,24,.81)
    cable([(s*(x-.57*w),y,z+.88*d) for x,y,w,d,z in legs[6:-1]],.004,black)
    for i in range(4):
        cable([(s*(.171+.006*i),-.369-i*.02,.061),(s*(.205+.008*i),-.382-i*.02,.065),(s*(.234+.007*i),-.39-i*.02,.06)],.004,graphite,6)
    shell([(s*.21,y,z,w,d) for y,z,w,d in [(-.48,-.05,.038,.025),(-.444,-.064,.061,.03),(-.402,-.079,.065,.025),(-.385,-.076,.059,.024),(-.35,-.068,.045,.019)]],lambda i,j: soft if i==2 else dark,16,.67)
    # High-top boot, ankle gaiter, laces and molded outsole
    shell([(s*x,y,z,w,d) for x,y,z,w,d in [(.293,-.729,.01,.053,.052),(.298,-.754,.01,.061,.06),(.311,-.79,.012,.06,.064),(.315,-.803,.012,.058,.063),(.322,-.821,.015,.059,.064),(.325,-.855,.015,.061,.071),(.329,-.882,-.018,.064,.104),(.33,-.9,-.057,.067,.144),(.33,-.925,-.058,.068,.15),(.33,-.934,-.058,.068,.149),(.33,-.947,-.058,.069,.148),(.33,-.96,-.057,.067,.143)]],lambda i,j:[black,dark,orange,black,soft,black,dark,black,silver,red,black][i],20,.57)
    for i in range(6):
        box((s*.33,-.96,.046-i*.043),(.128-(.015 if i in (0,5) else 0),.012,.024),graphite,.003)
    for i in range(4):
        cable([(s*.285,-.835-i*.014,-.028-i*.019),(s*.316,-.842-i*.014,-.059-i*.023),(s*.365,-.854-i*.014,-.042-i*.02)],.004,silver)
    box((s*.326,-.87,.085),(.041,.067,.01),black)
    for i in range(3):
        box((s*.325,-.853-.011*i,.092),(.031,.005,.005),orange,.001)
    # Boot sole angle is corrected at runtime when the legs close.
    g.emit('Leg'+tag)
# Sealed, cambered ram-air cells. UV0 encodes normalized chord and span for real-time folding.
def membrane(side):
    rows=[0,.018,.043,.063,.082,.11,.143,.177,.217,.25,.272,.293,.316,.355,.4,.445,.472,.501,.518,.535,.56,.596,.633,.67,.703,.73,.75,.78,.806,.845,.876,.9,.916,.934,.95,.966,.98,1]
    n=(8 if side else 7)*6
    shells=[]
    for sign in [-1,1]:
        lines=[]
        for i,v in enumerate(rows):
            line=[]
            for j in range(n+1):
                # Keep the airfoil contour independent of the chevron seam.
                u=j/n
                if not side:
                    # Two nested, straight-edged chevrons over the tail baffles.
                    f=max(0,min(1,(v-.281)*13,(.74-v)*9))
                    chord=v+.098*(abs(2*u-1)-.38)*f
                else:
                    chord=v
                if side:
                    # Attach along the radius and ulna; trailing edge meets the calf.
                    x=.123+.704*u
                    y=.524-.37*(x-.178)
                    f=v+.116*sin(pi*v)*(u-.52)
                    x+=(.171+.167*u-x)*f+.09*u*sin(pi*v)
                    y+=(-.33-.37*u-y)*f
                    z=.012*sin((.123+.704*u)*5.2)*(1-v)+.005*v
                    w=.054-.018*u
                    x*=side
                else:
                    x=(.099+.226*chord)*(u*2-1);y=.012-.895*chord
                    z=.012*cos(2*pi*chord)
                    w=.055
                inflation=(.87+.13*abs(sin(pi*j/6))**.76) * (.15+.85*(sin((v*.77+.23)*pi)**.57))
                z+=sign*w*inflation*(1+.018*sin(v*69+u*5))
                line.append(g.point((x,y,z),(u,v)))
            lines.append(line)
        shells.append(lines)
        for i in range(len(rows)-1):
            for j in range(n):
                u=(j+.5)/n; v=rows[i]
                if side:
                    if i in (4,10,12,17,28,31,34,35):c=bone
                    elif i in (11,18,19,29,30,36) or u<.055 or u>.942:c=black
                    elif i in (13,14,15,16,20,21):c=dark if j%6 else soft
                    elif i in (3,22,32):c=fire
                    else:c=orange if j%6 not in (0,5) else 'f63906'
                    if j>=n-2:c=black
                    if i in (13,14,15,16) and j in (34,35,38,39):c=bone
                else:
                    if i in (4,10,12,28,31,34,35):c=bone
                    elif u<.042 or u>.958 or i in (11,29,30,36):c=black
                    elif i<4 or .355<=v<.634:c=dark
                    else:c=orange if j%6 not in (0,5) else 'f63906'
                    if i in (15,16,19,20) and .141<u<.859:c=bone if i<17 else fire
                g.face([lines[i][j],lines[i][j+1],lines[i+1][j+1],lines[i+1][j]],c)
    a,b=shells
    for i in [0,-1]:
        for j in range(n):g.face([a[i][j],b[i][j],b[i][j+1],a[i][j+1]],dark)
        for j in range(len(rows)-1):g.face([a[j][i],b[j][i],b[j+1][i],a[j+1][i]],black)
for s,tag in [(-1,'L'),(1,'R'),(0,'Tail')]:
    g=Mesh();membrane(s);g.emit('Wing'+tag)
bpy.context.view_layer.update()
scene.unit_settings.system='METRIC'
for ob in scene.objects:
    print(ob.name,tuple(round(v,4) for v in ob.dimensions),sum(len(p.vertices)-2 for p in ob.data.polygons))
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.region_3d.view_distance=3
        shade=area.spaces.active.shading
        shade.color_type='VERTEX';shade.show_cavity=True
bpy.ops.wm.save_as_mainfile(filepath=str(project/'source'/'pilot.blend'))
bpy.ops.export_scene.gltf(filepath=str(assets/'pilot.glb'),export_format='GLB',export_yup=True,export_animations=False,export_materials='EXPORT',export_vertex_color='ACTIVE')
