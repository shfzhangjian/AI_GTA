"""Market Day • shopping equipment. Run in Blender's Python interpreter.

    Blender -b --factory-startup -t 4 --python art/carts.py

Meshes are authored in metres, using the game's Y-up coordinates. Each mesh
stores its own pigments in Color. Four shared finishes keep the GLB compact.
"""
import bpy, sys, math
from mathutils import Matrix, Vector as V
from math import pi, sin, cos, sqrt
from pathlib import Path

DIR = Path(__file__).resolve().parent
OUT = DIR.parent / "public/models/carts.glb"
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
bpy.context.preferences.filepaths.save_version = 0

X,Y,Z = V((1,0,0)), V((0,1,0)), V((0,0,1))
def xyz(p):
    return p[0], -p[2], p[1]

def linear(code):
    def srgb(c):
        c /= 255
        return c / 12.92 if c < .04045 else ((c+.055)/1.055)**2.4
    return tuple(srgb(v) for v in bytes.fromhex(code)) + (1.0,)

def finish(name, rough, metal=0, glow=0):
    m = bpy.data.materials.new(name)
    if not m.use_nodes: m.use_nodes = True
    tree = m.node_tree
    shader = tree.nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value = rough
    shader.inputs['Metallic'].default_value = metal
    vertex = tree.nodes.new('ShaderNodeVertexColor')
    vertex.layer_name = 'Color'
    vertex.location = (-320,280)
    tree.links.new(vertex.outputs['Color'],shader.inputs['Base Color'])
    if glow:
        shader.inputs['Emission Color'].default_value=(.5, .98, 1, 1)
        shader.inputs['Emission Strength'].default_value=glow
    return m

ENAMEL = finish('Satin enamel',.36,.03)
STEEL = finish('Brushed steel',.26,.44)
MATTE = finish('Soft touch',.67,.0)
LED = finish('Backlit',.24,0,.32)
SILVER='D2DFE5'
STEEL_BLUE='879BA9'
RUBBER='263041'
SLATE='3B5060'
CREAM='FFF7DF'
PAPER='FFFFF5'
MINT='40DEC1'
TEAL='009E90'
DARK_TEAL='007770'
GOLD='FFBA32'
ORANGE='F0741D'
RED='E73346'
BERRY='A01434'

parts={}
def begin(name):
    global root
    root = bpy.data.objects.new(name,None)
    scene.collection.objects.link(root)
    root.empty_display_size=.2
    parts[name] = root
    newmesh()

def newmesh():
    global verts,normals,colors,faces,mats,used
    verts,normals,colors,faces,mats,used=[],[],[],[],[],[]

def finish_mesh(name,pivot=(0,0,0)):
    data = bpy.data.meshes.new(name)
    obj=bpy.data.objects.new(name,data)
    obj.parent=root
    obj.location=xyz(pivot)
    scene.collection.objects.link(obj)
    data.from_pydata([xyz(v-V(pivot)) for v in verts],[],faces)
    for mat in used: data.materials.append(mat)
    data.polygons.foreach_set('material_index',mats)
    data.polygons.foreach_set('use_smooth',[True]*len(mats))
    attr=data.color_attributes.new(name='Color', type='BYTE_COLOR', domain='POINT')
    attr.data.foreach_set('color',[v for c in colors for v in c])
    data.update()
    data.normals_split_custom_set_from_vertices([xyz(v) for v in normals])
    data.calc_loop_triangles()
    print(f"{name}: {len(verts)} vertices, {len(data.loop_triangles)} tris, {len(used)} batches")
    newmesh()
    return obj

def paint(c,m):
    global pigment,index
    pigment=linear(c)
    if m not in used: used.append(m)
    index=used.index(m)
def vertex(p,n):
    verts.append(p)
    normals.append(n.normalized())
    colors.append(pigment)
    return len(verts)-1
def face(f):
    faces.append(tuple(f))
    mats.append(index)
def bridge(a,b,closed=True):
    for i in range(len(a) if closed else len(a)-1):
        j = (i+1)%len(a)
        face((a[i],a[j],b[j],b[i]))
def cap(vertices,normal):
    face([vertex(verts[i],normal) for i in vertices])

def basis(axis,hint=None):
    d=V(axis).normalized()
    if hint is None: hint = X if abs(d.x)<.95 else Y
    b = d.cross(hint).normalized()
    return b.cross(d),b,d

def contour(w,h,r,steps):
    r=min(w*.4999,h*.4999,r)
    for k,(sx,sy) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))):
        for j in range(steps+1):
            angle=(k+j/steps)*pi/2
            cx,cy=cos(angle),sin(angle)
            yield sx*(w/2-r)+r*cx,sy*(h/2-r)+r*cy,cx,cy

def plate(p,size,c,r=.008,b=.002,m=ENAMEL,axis=Z,hint=None,steps=3):
    """Rounded rectangular solid. Size in local axes, z is thickness."""
    a,t,d=basis(axis,hint)
    p=V(p)
    w,h,l=size
    r=min(r,w*.498,h*.498)
    b=min(b,r*.98,l*.495)
    paint(c,m)
    prev=None
    for sign in (-1,1):
        for flat in ([True,False] if sign==-1 else [False,True]) if b else [False]:
            inset = b if flat else 0
            center=p+sign*(l/2-b+inset)*d
            ring=[]
            for x,y,nx,ny in contour(w-2*inset,h-2*inset,r-inset,steps):
                normal=a*nx+t*ny
                if b: normal=(normal*(.16 if flat else 1)+sign*d*(1 if flat else .16))
                ring.append(vertex(center+a*x+t*y,normal))
            if prev is None: cap(reversed(ring),-d)
            else: bridge(prev,ring)
            prev=ring
    cap(prev,d)

def slab(p,w,depth,height,c,r=.018,b=.005,m=ENAMEL,steps=3):
    plate(p,(w,depth,height),c,r,b,m,Y,steps=steps)

def rod(a,b,r,c,m=STEEL,n=8,r2=None,closed=True):
    if r2 is None: r2=r
    a,b=V(a),V(b)
    u,v,d=basis(b-a)
    paint(c,m)
    dirs=[u*cos(i*2*pi/n)+v*sin(i*2*pi/n) for i in range(n)]
    lo=[vertex(a+k*r,k) for k in dirs]
    hi=[vertex(b+k*r2,k) for k in dirs]
    bridge(lo,hi)
    if closed:
        cap(lo[::-1],-d)
        cap(hi,d)

def disc(p,r,l,c,m=ENAMEL,axis=Z,n=16):
    rod(V(p)-axis*l*.5,V(p)+axis*l*.5,r,c,m,n)

def pipe(points,r,c,m=STEEL,n=8,loop=False):
    paint(c,m)
    path=list(map(V,points))
    prev=None
    u=None
    for i,P in enumerate(path):
        v0=(P-path[i-1]).normalized() if loop or i>0 else V((0,0,0))
        v1=(path[(i+1)%len(path)]-P).normalized() if loop or i+1<len(path) else V((0,0,0))
        u,v,d=basis(v0+v1,u)
        directions=[u*cos(j*2*pi/n)+v*sin(j*2*pi/n) for j in range(n)]
        ring=[vertex(P+k*r,k) for k in directions]
        if prev is not None: bridge(prev,ring)
        else:
            first=ring
            if not loop: cap(first[::-1],-d)
        prev=ring
    if loop: bridge(prev,first)
    else: cap(prev,d)

def hoop(y,z,w,depth,r,c,m=STEEL,corner=.058,n=8,slope=0):
    pipe([(x,y+t*slope,z+t) for x,t,_,_ in contour(w,depth,corner,4)],r,c,m,n,True)

def oval(p,r,c,m=ENAMEL,axis=Y,hint=None,n=12,lats=8):
    paint(c,m)
    u,v,d=basis(axis,hint)
    p=V(p)
    a,b,h=r
    last=None
    for j in range(1,lats):
        angle=(j/lats-.5)*pi
        x,y=cos(angle),sin(angle)
        ring=[]
        for i in range(n):
            u1,v1=x*cos(2*pi*i/n),x*sin(2*pi*i/n)
            ring.append(vertex(p+d*(h*y)+u*(a*u1)+v*(b*v1),d*(y/h)+u*(u1/a)+v*(v1/b)))
        if last is not None: bridge(last,ring)
        else:
            pole=vertex(p-d*h,-d)
            for k in range(n): face((pole,ring[k],ring[k-1]))
        last=ring
    pole=vertex(p+d*h,d)
    for k in range(n): face((pole,last[k-1],last[k]))

def leaf(p,scale,normal=Z,c=PAPER):
    a,b,d=basis(normal,Y.cross(normal))
    for sign in (-1,1):
        direction=a*.68+b*(sign*.73)
        pos=V(p)+(a*sign*.235+b*(.03 if sign>0 else -.04))*scale
        oval(pos,(scale*.29,scale*.145,scale*.028),c,ENAMEL,d,direction,10,6)

def arrow(p,size,c,up=True,normal=Z,m=ENAMEL):
    u,v,d=basis(normal)
    s=1 if up else -1
    for k in (-1,1):
        plate(V(p)+u*(size*k*.204)+d*(k*.00055),(size*.67,size*.19,.013),c,size*.068,.001,m,d,u-k*s*v,2)

# Carts share a commercial tubular chassis with a tapered, cantilevered basket.
def wheels(wheel_x,rear,front,R,accent):
    for side in [-1,1]:
        for row,z in enumerate((rear,front)):
            x=wheel_x*side
            # Swivelling stem, cup and trailing axle forks.
            disc((x,R*2+.044,z+.022),R*.53,.054,SLATE,ENAMEL,Y,12)
            disc((x,R*2+.014,z+.022),R*.62,.018,SILVER,STEEL,Y,12)
            for k in (-1,1):
                xx=x+.029*k
                plate((xx,R*1.51,z+.010),(.041,R*1.44,.009),STEEL_BLUE,.019,.002,STEEL,X,Z-.25*Y,3)
                disc((x+.034*k,R,z),R*.165,.008,SILVER,STEEL,X,8)
    finish_mesh(root.name+'Shell')
    for side in [-1,1]:
        for row,z in enumerate((rear,front)):
            x=wheel_x*side
            center=V((x,R,z))
            # Rolled shoulder and deep tyre wall.
            paint(RUBBER,ENAMEL)
            prev=None
            for dx,r,nx,dr in ((-.021,.68,-1,0),(-.021,.89,-.86,.51),(-.014,1,-.25,1),
                                (.014,1,.25,1),(.021,.89,.86,.51),(.021,.68,1,0)):
                ring=[]
                for i in range(16):
                    a=i*pi/8
                    radial=Y*cos(a)+Z*sin(a)
                    ring.append(vertex(center+X*dx+radial*(R*r),X*nx+radial*dr))
                if prev is not None: bridge(prev,ring)
                prev=ring
            disc(center,R*.705,.039,CREAM,ENAMEL,X)
            for k in (-1,1):
                disc(center+X*(.020*k),R*.515,.004,accent,ENAMEL,X,12)
                for i in range(3):
                    normal=Y*sin(i*2*pi/3)+Z*cos(i*2*pi/3)
                    disc(center+X*(.022*k)+normal*(.364*R),R*.09,.004,SLATE,ENAMEL,X,6)
            finish_mesh(f"{root.name}Roller{row}{int(side>0)}",center)

def cart(kind,w,depth,y0,accent,shadow,highlight):
    begin(kind)
    swift=kind=='swift'
    classic=kind=='classic'
    maxi=kind=='max'
    R=.057 if swift else .079 if maxi else .068
    wheel_x = w*.415
    level=R*2+.073
    y1=.981 if maxi else .967 if classic else .935
    z=.964 if not maxi else 1.012
    front,rear=z+depth*.404,z-depth*.423
    # A slotted bottom rack extends forward under the basket.
    hoop(level,(front+rear)/2,wheel_x*2,front-rear+.075,.025 if maxi else .020,SILVER)
    for j in range(-2,3):
        x=j*wheel_x*.372
        rod((x,level,rear),(x,level,front+.037),.009,STEEL_BLUE,closed=False)
    rod((-wheel_x,level,rear+.12),(wheel_x,level,rear+.12),.014,STEEL_BLUE)
    for side in (-1,1):
        x=wheel_x*side
        pipe([(x,level,front-.02),(x,level+.02,front+.045),(x,level+.07,front+.04),
            (x,y0-.060,rear+.22),(x,y0-.028,rear+.036)],.021 if maxi else .017,STEEL_BLUE)
        pipe([(x,level,rear+.064),(x,level+.038,rear),(x,y0-.05,rear-.008),
              (x,y0-.015,rear-.012),(side*.267,.97,.497),(side*.267,1.01,.48)],.024 if maxi else .019,SILVER)
        pipe([(x,y0-.058,rear-.012),(x,y0-.024,rear+.05),(x,y0-.024,front-.025),
              (x,y0-.006,front+.002)],.019,SILVER)
        pipe([(x,level+.009,rear+.064),(x,level+.01,rear+.003),
              (x,level+.053,rear-.007),(x,level+.111,rear-.007)],.024,accent,ENAMEL)
        disc((x,y0-.03,rear+.025),.033,.062,shadow,ENAMEL,X,12)
        disc((x+side*.034,y0-.03,rear+.025),.015,.009,SILVER,STEEL,X,8)
    # Grip stays at the same height and depth on all variants.
    rod((-.277,1.01,.48),(.277,1.01,.48),.025,accent,ENAMEL,12)
    for side in (-1,1):
        disc((side*.268,1.01,.48),.032,.046,shadow,ENAMEL,X)
        disc((side*.292,1.01,.48),.021,.006,highlight,ENAMEL,X,12)
        for j in range(3):
            disc((side*(.140+j*.017),1.01,.48),.0265,.006,shadow,ENAMEL,X,10)
        pipe([(side*.267,1.01,.48),(side*.267,1.01,.518),
              (side*w*.387,y1,z-depth/2+.017)],.019,accent,ENAMEL)
    plate((0,1.009,.477),(.151,.061,.056),shadow,.023,.007)
    plate((0,1.009,.447),(.117,.032,.006),highlight,.012,.001)
    leaf((0,1.009,.442),.049,-Z,shadow)
    # Tapered basket with perforated walls and a thick, rolled lip.
    lower_w=w-(.068 if classic else .055)
    lower_d=depth-.066
    slab((0,y0,z),lower_w+.025,lower_d+.019,.036 if not classic else .021,
          (STEEL_BLUE if classic else shadow),.055,.005,STEEL if classic else ENAMEL)
    if not classic:
        slab((0,y0+.014,z),lower_w-.01,lower_d-.018,.026,accent,.05,.005)
    for j in range(-2,3):
        rod((j*lower_w*.16,y0+.017 if classic else y0+.026,z-lower_d*.43),
             (j*lower_w*.16,y0+.017 if classic else y0+.026,z+lower_d*.43),
            .006,SILVER if classic else highlight,STEEL if classic else ENAMEL,6)
    steel=STEEL if classic else ENAMEL
    edge=.011 if classic else .018
    hoop(y0+.019,z,lower_w,lower_d,edge,SILVER if classic else accent,steel)
    hoop(y1,z,w,depth,.019 if classic else .025,accent,ENAMEL)
    hoop(y1-.029,z,w-.004,depth-.004,.009 if classic else .018,SILVER if classic else shadow,steel)
    levels=([.20,.50,.8] if classic else [.18,.49,.78] if maxi else [.16,.76])
    for t in levels:
        hoop(y0+(y1-y0)*t,z,lower_w+(w-lower_w)*t,lower_d+(depth-lower_d)*t,
             .0065 if classic else .018,SILVER if classic else accent,steel,n=6)
    for side in [-1,1]:
        for end in [-1,1]:
            pipe([(side*(lower_w*.5-.016),y0+.012,z+end*(lower_d*.5-.015)),
                  (side*(w*.5-.016),y1-.025,z+end*(depth*.5-.015))],
                 .013 if classic else .024,accent if classic else shadow,ENAMEL)
            # Corner protectors
            v = [(side*(w*.5), y1+.001,z+end*(depth/2-.09))]
            for j in range(5):
                angle=j*pi/8
                v.append((side*(w*.5-.058+.058*cos(angle)),y1+.001,z+end*(depth/2-.058+.058*sin(angle))))
            v.append((side*(w*.5-.10),y1+.001,z+end*depth/2))
            pipe(v,.022 if classic else .029,shadow,ENAMEL,8)
        for along_x in [True,False]:
            extent = (w if along_x else depth)-.14
            lower_extent=(lower_w if along_x else lower_d)-.12
            count=round(extent/(.052 if classic else .072))
            for j in range(count+1):
                t=j/count-.5
                start=(lower_extent*t,y0+.018,side*lower_d/2) if along_x else (side*lower_w/2,y0+.018,lower_extent*t)
                stop=(extent*t,y1-.018,side*depth/2) if along_x else (side*w/2,y1-.018,extent*t)
                start,stop=V(start)+Z*z,V(stop)+Z*z
                if classic:
                    rod(start,stop,.0054,SILVER,STEEL,6,closed=False)
                else:
                    rod(start,stop,.0178 if maxi else .016,accent,ENAMEL,7,closed=False)
        # Product-line badge on the flanks.
        normal=(X*side-Y*.085).normalized()
        center=V((side*((w+lower_w)/4+.013),y0+(y1-y0)*.56,z+.03))
        plate(center,(.195,.135,.024),shadow,.035,.005,ENAMEL,normal,Z*side)
        plate(center+normal*.0135,(.173,.113,.006),accent if classic else highlight,.027,.002,ENAMEL,normal,Z*side)
        if swift:
            for j in range(3):
                plate(center+normal*.019+Z*(.041*(j-1)),(.016,.069,.007),
                      shadow,.007,.002,ENAMEL,normal,Y*.5-Z,2)
        elif classic:
            leaf(center+normal*.022,.146,normal)
        else:
            disc(center+normal*.016,.046,.008,shadow,ENAMEL,normal)
            for i in [0,1]:
                plate(center+normal*(.021+.001*i),(.019,.066,.005),PAPER,.006,.001,ENAMEL,normal,(Z,Y)[i],1)
    # Frontal badge, rear seat panel or moulded carry rail.
    normal=(Z-Y*.09).normalized()
    center=V((0,y0+(y1-y0)*.57,z+(depth+lower_d)/4+.016))
    plate(center,(.288,.114,.026),accent if classic else shadow,.03,.006,ENAMEL,normal)
    leaf(center+normal*.016,.150,normal,CREAM)
    for s in [-1,1]:
        disc(center+normal*.015+s*X*.112,.008,.004,SILVER,STEEL,normal,8)
    if not swift:
        a=(Y*.095-Z).normalized()
        plate((0,y1-.095,z-depth/2+.016),(.34,.146,.021),accent,.019,.004,ENAMEL,a)
        for i in range(-3,4):
            for sign in (-1,1):
                plate((i*.041,y1-.097,z-depth/2+.016+sign*.011),(.023,.071,.006),shadow,.01,.001,ENAMEL,a,steps=2)
        rod((-.186,y1-.16,z-depth/2+.015),(.186,y1-.16,z-depth/2+.015),.014,shadow,ENAMEL)
    else:
        pipe([(-.135,y1-.017,z-depth/2+.03),(-.135,y1-.079,z-depth/2-.006),
              (-.106,y1-.105,z-depth/2-.01),(.106,y1-.105,z-depth/2-.01),
              (.135,y1-.079,z-depth/2-.006),(.135,y1-.017,z-depth/2+.03)],.014,shadow,ENAMEL)
    wheels(wheel_x,rear,front,R,accent)

cart('classic',.611,.815,.526,TEAL,DARK_TEAL,MINT)
cart('swift',.497,.620,.601,'FFAC1A','E5671E','FFDB64')
cart('max',.708,.912,.464,RED,BERRY,'FFC53F')

def payment_kiosk():
    begin('checkout')
    # Continuous toe-kick, twin enamel casings, trims around the spill tray.
    slab((0,.061,0),2.40,1.082,.122,RUBBER,.106,.015)
    slab((0,.126,0),2.479,1.13,.051,DARK_TEAL,.121,.012)
    slab((0,.476,0),2.442,1.135,.693,TEAL,.1,.025)
    slab((0,.812,0),2.454,1.138,.077,DARK_TEAL,.105,.017)
    slab((0,.84,0),2.541,1.227,.066,STEEL_BLUE,.106,.015,STEEL)
    slab((0,.90,0),2.56,1.26,.092,CREAM,.102,.017)
    # Customer side. A small logo behind the brushed and cream bump rail.
    for s in [-1,1]:
        plate((s*.735,.488,-.568),(.84,.5,.017),'008E80',.053,.005)
        plate((s*.735,.488,-.576),(.817,.472,.014),'10AB96',.046,.003)
        plate((s*.735,.505,.57),(.8,.482,.019),DARK_TEAL,.05,.005)
        plate((s*.735,.505,.584),(.776,.459,.012),TEAL,.046,.005)
        plate((s*.735,.658,.605),(.242,.042,.032),SLATE,.018,.007)
    disc((0,.514,-.568),.22,.035,DARK_TEAL,ENAMEL,-Z,36)
    disc((0,.514,-.59),.190,.023,CREAM,ENAMEL,-Z,36)
    leaf((0,.514,-.608),.316,-Z,TEAL)
    pipe([(-1.233,.178,-.29),(-1.233,.178,-.522),(-1.198,.178,-.59),
          (-1.126,.178,-.612),(1.126,.178,-.612),(1.198,.178,-.59),
          (1.233,.178,-.522),(1.233,.178,-.29)],.033,GOLD,ENAMEL)
    for s in [-1,1]:
        plate((s*1.218,.454,0),(.808,.463,.03),DARK_TEAL,.047,.005,ENAMEL,X,Z)
        for j in range(6):
            plate((s*1.237,.341+j*.045,0),(.481,.022,.014),SLATE,.01,.002,ENAMEL,X,Z,2)
        plate((s*1.264,.874,0),(.85,.078,.045),GOLD,.035,.009,ENAMEL,X,Z)
    # Rubber slat conveyor. Raised rails and cylindrical terminal rollers.
    slab((-.627,.946,-.018),1.188,1.034,.038,SLATE,.071,.005)
    slab((-.627,.966,-.018),1.153,.851,.030,RUBBER,.036,.004,MATTE)
    for j in range(9):
        slab((-1.107+.121*j,.981,-.018),.115,.827,.013,'344253',.006,.002,MATTE,1)
    for s in [-1,1]:
        rod((-.627+s*.548,.970,-.434),(-.627+s*.548,.970,.4),.026,SILVER,STEEL,12)
        slab((-.627,.985,-.018+s*.464),1.157,.075,.079,SILVER,.033,.008,STEEL)
        slab((-.627,1.018,-.018+s*.464),1.138,.059,.027,TEAL,.025,.006)
    # Barcode reader housings and safety marks on the scan pad.
    slab((.174,.956,-.067),.485,.769,.045,STEEL_BLUE,.034,.006,STEEL)
    slab((.174,.978,-.094),.394,.484,.029,RUBBER,.028,.006)
    slab((.174,.996,-.094),.327,.395,.015,'364D66',.019,.003)
    slab((.174,1.004,-.094),.018,.352,.004,'FF4661',.004,.001)
    for s in [-1,1]:
        for t in [-1,1]:
            slab((.174+s*.16,.997,-.094+t*.213),.038,.009,.008,CREAM,.003,.001)
    plate((.169,1.094,.213),(.426,.319,.118),SLATE,.05,.012)
    plate((.169,1.118,.151),(.371,.186,.022),RUBBER,.022,.006)
    plate((.169,1.118,.139),(.289,.105,.008),'651D36',.02,.002)
    plate((.169,1.12,.131),(.234,.013,.008),'FF5A57',.004,.001)
    disc((.338,1.207,.148),.011,.024,MINT,LED)
    # Till, cashier's screen, card reader facing the queue.
    slab((.287,.975,.412),.606,.35,.077,SLATE,.043,.009)
    slab((.287,1.016,.412),.478,.258,.044,'5A7180',.035,.007)
    disc((.286,1.183,.433),.042,.35,SLATE,ENAMEL,Y,12)
    plate((.286,1.333,.411),(.574,.358,.072),RUBBER,.039,.012)
    plate((.286,1.333,.450),(.513,.296,.012),'CCE7DD',.019,.003)
    plate((.286,1.446,.457),(.49,.046,.005),TEAL,.009,.001)
    for j in range(4):
        plate((.214,1.378-.049*j,.458),(.274-.031*j,.02,.005),'538785',.006,.001,steps=2)
        plate((.466,1.378-.049*j,.458),(.075,.029,.006),GOLD if j==3 else MINT,.007,.002,steps=2)
    plate((.286,1.333,.371),(.532,.31,.019),TEAL,.035,.007)
    leaf((.286,1.333,.358),.253,-Z,CREAM)
    # A small illuminated side panel and a payment terminal.
    disc((.407,1.001,-.528),.050,.145,STEEL_BLUE,STEEL,Y)
    angled=(Y*.81-Z*.58).normalized()
    plane=(Y*.58+Z*.81).normalized()
    center=V((.407,1.103,-.51))
    plate(center,(.167,.284,.048),SLATE,.025,.006,ENAMEL,angled)
    plate(center+plane*.063+angled*.026,(.128,.096,.009),MINT,.012,.002,LED,angled)
    for i in range(3):
        for j in range(3):
            plate(center+plane*(-.027-j*.035)+X*(i-1)*.041+angled*.027,(.03,.024,.01),
                [RED,GOLD,MINT][i] if j==2 else CREAM,.007,.001,ENAMEL,angled,steps=1)
    # Wrapped paper grocery bag with folded lip and twin loop handles.
    slab((.855,.958,-.064),.717,.951,.03,'DACDB5',.059,.006)
    for j in range(6): slab((.595+.106*j,.974,-.064),.02,.74,.012,CREAM,.008,.002)
    x,z=.881,-.055
    for sign in [-1,1]:
        plate((x,1.198,z+sign*.156),(.435,.453,.017),'DBA567',.009,.003,MATTE)
        plate((x,1.413,z+sign*.161),(.448,.049,.024),'EABA72',.01,.002,MATTE)
        plate((x+sign*.207,1.189,z),(.312,.436,.015),'BB8049',.008,.003,MATTE,X,Z)
        pipe([(x-.107,1.372,z+sign*.171),(x-.102,1.521,z+sign*.164),(x-.07,1.559,z+sign*.162),
              (x+.07,1.559,z+sign*.162),(x+.102,1.521,z+sign*.164),(x+.107,1.372,z+sign*.171)],
              .01,'9F653A',MATTE)
    slab((x,1.363,z),.418,.311,.023,'996033',.014,.003,MATTE)
    disc((x,1.212,z-.17),.113,.012,TEAL,ENAMEL,Z,20)
    leaf((x,1.212,z-.178),.184,-Z,CREAM)
    # Baguette and salad leaves peeking out.
    loaf=(X*.351+Y*.936).normalized()
    oval((x+.054,1.492,z-.02),(.080,.075,.322),'E9A043',MATTE,loaf,n=16,lats=12)
    for j in range(3):
        oval((x+.045+.032*j,1.545+.067*j,z-.089+.006*j),(.061-.004*j,.014,.012),
            'FFDA86',MATTE,-Z,X-.33*Y,n=10,lats=6)
    for j in range(5):
        oval((x-.107+.044*sin(j*3),1.476,j*.026-.064),(.071,.041,.105+.04*cos(j)),
             ['6BB24B','A8CA43','559E43','B6DB5B','69B947'][j],MATTE,
             (-X*.4+Y+Z*(j-2)*.46).normalized(),n=10,lats=6)
    # Lit lane beacon with a two-sided ready mark.
    disc((-1.136,1.388,.504),.026,.89,SILVER,STEEL,Y)
    disc((-1.136,1.801,.504),.063,.058,DARK_TEAL,ENAMEL,Y)
    for sign in [-1,1]:
        dz=.504+.052*sign
        plate((-1.136,1.924,dz),(.25,.219,.022),MINT,.057,.006,LED)
        plate((-1.136-.038*sign,1.907,dz+.012*sign),(.078,.025,.012),DARK_TEAL,.011,.001,ENAMEL,Z,X-Y*sign)
        plate((-1.136+.033*sign,1.928,dz+.013*sign),(.134,.025,.012),DARK_TEAL,.011,.001,ENAMEL,Z,X+Y*sign)
    plate((-1.136,1.924,.504),(.278,.247,.108),DARK_TEAL,.061,.009)
    finish_mesh('Register')

def elevator():
    begin('lift')
    # Closed sliding doors. Smoked glass, aqua inset lights, steel reveal.
    slab((0,.052,0),3.374,1.19,.104,STEEL_BLUE,.084,.014,STEEL)
    slab((0,.099,.023),3.321,1.132,.073,SILVER,.068,.016,STEEL)
    # Shallow lift car, with a central handrail and mirrored rear panels.
    slab((0,1.52,-.477),3.308,.212,2.858,'CADCDC',.09,.034)
    slab((0,2.707,-.121),3.308,.928,.481,'CADCDC',.091,.034)
    slab((0,.137,-.048),2.173,.966,.05,SLATE,.037,.006)
    for j in (-1,0,1):
        plate((j*.699,1.306,-.345),(.688,2.298,.053),'95BABB',.032,.006,STEEL)
        plate((j*.699,1.662,-.311),(.572,1.297,.025),'80A0A5',.042,.006)
        plate((j*.699,1.66,-.292),(.508,1.23,.02),'B2DADE',.035,.006,STEEL)
    rod((-1.06,.952,-.158),(1.06,.952,-.158),.032,SILVER,STEEL,12)
    for s in [-1,1]:
        rod((s*.88,.952,-.321),(s*.88,.952,-.158),.023,STEEL_BLUE)
        slab((s*1.352,1.326,-.082),.6,.801,2.411,'CADCDC',.056,.015)
        plate((s*1.061,1.285,-.05),(.626,2.222,.043),'88A6B4',.038,.005,STEEL,X,Z)
    plate((0,2.781,.338),(3.27,.418,.188),CREAM,.113,.022)
    plate((0,2.511,.444),(2.525,.197,.095),TEAL,.061,.014)
    plate((0,2.467,.467),(2.415,.123,.125),SLATE,.046,.016,STEEL)
    plate((0,2.461,.534),(1.99,.031,.018),MINT,.015,.003,LED)
    finish_mesh('Cabin')
    for sign in (-1,1):
        # Glass door with layered specular highlights.
        x=.553*sign
        plate((x,1.309,.526),(1.086,2.303,.055),'85A2B2',.023,.005,STEEL)
        plate((x,1.389,.559),(.957,1.972,.021),'2C5567',.097,.008)
        plate((x,1.39,.568),(.902,1.914,.014),'548D9D',.077,.006)
        # Diagonal polygon bands clipped into the window.
        for cy,thick,col in [(1.929,.224,'87BCCA'),(1.727,.052,'74AAB7'),(.831,.173,'6BA0AC')]:
            paint(col,ENAMEL)
            face([vertex(V((x+u,cy+u*.563+t*.5*thick,.576)),Z)
                  for u,t in [(-.449,-1),(.449,-1),(.449,1),(-.449,1)]])
        plate((x,1.303,.58),(.956,.131,.016),DARK_TEAL,.014,.003)
        plate((x,1.302,.589),(.955,.092,.009),TEAL,.014,.003)
        for k in range(5):
            plate((x+(k-2)*.157,1.302,.596),(.086,.019,.004),CREAM,.008,.001)
        plate((x, .276,.554),(.995,.193,.039),SILVER,.017,.005,STEEL)
        plate((sign*.029,1.303,.56),(.04,2.287,.06),SILVER,.015,.005,STEEL)
        # Each panel travels in the pocket between the lining and the jamb.
        door=finish_mesh('DoorLeft' if sign<0 else 'DoorRight')
        door.location.y=.195
    for sign in (-1,1):
        plate((sign*1.363,1.351,.456),(.553,2.607,.085),CREAM,.047,.014)
        plate((sign*1.178,1.352,.478),(.178,2.506,.072),TEAL,.049,.012)
        plate((sign*1.135,1.309,.497),(.136,2.405,.077),SLATE,.042,.008,STEEL)
        plate((sign*1.142,1.347,.549),(.043,2.231,.034),MINT,.02,.005,LED)
        # Protective steel corner guard and vertical illuminated strip.
        plate((sign*1.416,.275,.49),(.375,.266,.096),STEEL_BLUE,.043,.008,STEEL)
        plate((sign*1.419,2.23,.508),(.247,.444,.064),TEAL,.054,.012)
        plate((sign*1.419,2.23,.551),(.187,.343,.027),'BCFFF0',.049,.006,LED)
        plate((sign*1.635,1.534,-.106),(.638,2.657,.052),TEAL,.084,.015,ENAMEL,X,Z)
        plate((sign*1.651,1.535,-.106),(.498,2.448,.033),DARK_TEAL,.079,.012,ENAMEL,X,Z)
        for h in [.38,2.639]:
            plate((sign*1.667,h,-.106),(.347,.048,.014),MINT,.015,.004,LED,X,Z)
        # Header wings.
        plate((sign*.999,2.783,.447),(.714,.091,.044),GOLD,.044,.007)
    # Hall direction indicators.
    plate((0,2.777,.446),(1.012,.36,.116),DARK_TEAL,.106,.019)
    plate((0,2.777,.505),(.921,.282,.029),RUBBER,.08,.007)
    arrow((-.204,2.777,.527),.248,MINT,True,m=LED)
    arrow((.204,2.777,.527),.248,GOLD,False)
    plate((0,2.778,.527),(.016,.176,.014),STEEL_BLUE,.007,.002)
    # Button station and metal grille.
    plate((1.422,1.31,.489),(.266,.594,.067),SILVER,.056,.009,STEEL)
    plate((1.422,1.31,.532),(.202,.506,.036),SLATE,.042,.008)
    for sign in [-1,1]:
        p=V((1.422,1.311+sign*.118,.552))
        disc(p,.079,.029,MINT if sign>0 else GOLD,ENAMEL,Z,24)
        disc(p+Z*.019,.064,.024,CREAM,ENAMEL,Z,24)
        arrow(p+Z*.034,.084,DARK_TEAL,sign>0)
    plate((-1.414,1.365,.491),(.253,.364,.056),'CCE0DE',.043,.007,STEEL)
    for j in range(5):
        plate((-1.414,1.258+j*.055,.518),(.163,.023,.016),SLATE,.01,.003)
    # Yellow threshold and back shell detail.
    slab((0,.151,.421),2.395,.03,.022,SLATE,.008,.003)
    slab((0,.141,.556),2.399,.083,.019,GOLD,.013,.005)
    plate((0,1.463,-.58),(2.999,2.63,.034),'A7C6C9',.13,.012)
    for sign in [-1,1]:
        plate((sign*1.216,1.466,-.594),(.153,2.38,.01),'7795A1',.055,.005)
    finish_mesh('Landing')

payment_kiosk()
elevator()

# Editable project laid out as a showroom. Offset only the five roots so
# the game can restore them to the local floor origin after cloning.
for name,x in [('classic',-1.565),('swift',0),('max',1.56)]:
    obj=parts[name]
    obj.rotation_euler.z=.664
    obj.location=V((x,-1.323,0))-obj.rotation_euler.to_matrix() @ V((0,-1,0))
parts['checkout'].location=(-1.844,1.37,0)
parts['checkout'].rotation_euler.z=pi
parts['lift'].location=(1.511,1.37,0)

# An artist opening the file sees the same per-vertex palette as the GLB.
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == 'VIEW_3D':
            space=area.spaces.active
            space.shading.type='SOLID'
            space.shading.color_type='VERTEX'
            space.shading.show_cavity=True
            space.overlay.show_overlays=False
            view=space.region_3d
            view.view_distance=8
            view.view_location=(0,0,1.25)
            view.view_rotation=V((0,9,-4.7)).to_track_quat('-Z','Y')
            view.view_perspective='ORTHO'

bpy.ops.wm.save_as_mainfile(filepath=str(DIR/'carts.blend'),compress=True)
for obj in parts.values():
    obj.location=(0,0,0)
    obj.rotation_euler.z=0
bpy.context.view_layer.update()
bpy.ops.export_scene.gltf(filepath=str(OUT),export_format='GLB',
     export_animations=False,export_texcoords=False,export_vertex_color='MATERIAL',
     export_normals=True,export_yup=True,export_apply=False)
