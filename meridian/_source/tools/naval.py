"""Blender 5.3 navy miniatures. Run blender -b --factory-startup -P tools/naval.py.

Reference provenance: docs/naval.md. Fictional game scale: each length is four
units, irrespective of the actual dimensions. The waterline is z=0 in Blender.
Logical authoring coordinates are right/forward/up. GLB is +Z forward, +Y up.
"""
from pathlib import Path
from math import sin, cos, pi, atan2, sqrt
import bpy, bmesh
from mathutils import Vector, Matrix

root = Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
scene.unit_settings.system = 'NONE'
scene['Scale reference'] = '4 stylized units bow to stern; local waterline at zero'
mat = bpy.data.materials.new('Maritime paint')
mat.use_nodes = True
pbr = mat.node_tree.nodes.get('Principled BSDF')
pbr.inputs['Metallic'].default_value = .12
pbr.inputs['Roughness'].default_value = .60
cnode = mat.node_tree.nodes.new('ShaderNodeVertexColor')
cnode.layer_name = 'Color'
cnode.location = (-460,230)
mat.node_tree.links.new(cnode.outputs['Color'], pbr.inputs['Base Color'])

def rgb(c):
    return tuple(((int(c[k:k+2],16)/255+.055)/1.055)**2.4 for k in (0,2,4))+(1.,)
def world(p):
    x,y,z=p
    return Vector((x,-y,z))
def new_col(name):
    col=bpy.data.collections.new('COL_'+name)
    scene.collection.children.link(col)
    return col
def begin(name,origin=(0,0,0)):
    global vertices, faces, colors, pivot, node
    vertices,faces,colors=[],[],[]
    pivot=world(origin)
    node=name
def loft(rings,c):
    n=len(rings[0]); i=len(vertices)
    for ring in rings:
        assert n==len(ring)
        vertices.extend(world(p)-pivot for p in ring)
    colors.extend([rgb(c)]*(n*len(rings)))
    k=len(vertices)-n
    faces.extend([tuple(reversed(range(i,i+n))),tuple(range(k,k+n))])
    for a in range(i,k,n):
        for j in range(n):
            u=a+j;v=a+(j+1)%n
            faces.append((u,v,v+n,u+n))
def finish():
    mesh=bpy.data.meshes.new('SM_'+label+'_'+node)
    mesh.from_pydata(vertices,[],faces)
    assert not mesh.validate(verbose=True),node
    attr=mesh.color_attributes.new(name='Color',type='BYTE_COLOR',domain='POINT')
    for item,color in zip(attr.data,colors):item.color=color
    bm=bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    assert all(e.is_manifold for e in bm.edges),node
    assert all(f.calc_area()>1e-10 for f in bm.faces),node
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.append(mat)
    mesh.update()
    mesh.calc_loop_triangles()
    ob=bpy.data.objects.new(node,mesh)
    ob.location=pivot
    col.objects.link(ob)
    print(label,node,len(mesh.loop_triangles),'triangles',flush=True)
    return ob

def box(x,y,z,w,d,h,c,turn=0,tilt=0,roll=0):
    m=Matrix.Rotation(turn,3,'Z') @ Matrix.Rotation(tilt,3,'X') @ Matrix.Rotation(roll,3,'Y')
    loft([[Vector((x,y,z))+m@Vector((a*w/2,b*d/2,t*h/2)) for a,b in ((1,-1),(1,1),(-1,1),(-1,-1))] for t in (-1,1)],c)
def cap(x,y,z,w,d,cut):
    cut=min(w*.44,d*.44,max(.0005,cut))
    return [(x+a,y+b,z) for a,b in [(w/2,-d/2+cut),(w/2,d/2-cut),(w/2-cut,d/2),(-w/2+cut,d/2),(-w/2,d/2-cut),(-w/2,-d/2+cut),(-w/2+cut,-d/2),(w/2-cut,-d/2)]]
def block(y,z,w,d,h,c,cut=.02,w2=None,d2=None,shift=0,x=0):
    loft([cap(x,y,z,w,d,cut),cap(x,y+shift,z+h,w2 or w,d2 or d,cut)],c)
def pipe(a,b,r,c,n=8,r2=None):
    ax=(Vector(b)-Vector(a)).normalized()
    u=ax.orthogonal().normalized()
    v=ax.cross(u)
    loft([[Vector(p)+radius*(u*cos(k*pi*2/n)+v*sin(k*pi*2/n)) for k in range(n)] for p,radius in [(a,r),(b,r2 or r)]],c)
def cyl(x,y,z,r,h,c,n=12,r2=None):
    pipe((x,y,z),(x,y,z+h),r,c,n,r2)
def ball(x,y,z,r,c):
    loft([[(x+r*sin(j)*cos(i*pi/6),y+r*sin(j)*sin(i*pi/6),z+r*cos(j)) for i in range(12)] for j in [.13,.6,1.06,1.57,2.07,2.55,3.01]],c)
def oval(x,y,z,rx,ry,h,c,n=24):
    loft([[(x+rx*cos(i*2*pi/n),y+ry*sin(i*2*pi/n),zz) for i in range(n)] for zz in (z,z+h)],c)

black='172332';strip='263341';grey='647686';silver='D9E4E7'
white='F3F4EB';glass='183D57';blue='4989AB';warning='DA9B45'
red='CF4B3C';green='36AB8D';bronze='AC8855';rubber='141C24'
navy='233444';dark='344353';metal='8598A6';steel='B0BFCA'
sides=(-1,1)
def hatch(x,y,z,w,d,c):
    box(x,y,z+.002,w,d,.004,strip)
    box(x,y,z+.005,w*.85,d*.88,.003,c)
def band(x,y,z,r,width,c):
    cyl(x,y,z,r,.002,c,32)
    cyl(x,y,z+.002,r-width,.002,deck,32)
def stack(x,y,z,r):
    cyl(x,y,z,r,.024,grey)
    cyl(x,y,z+.023,r*.73,.034,steel)
    ball(x,y,z+.068,r*1.06,white)
def rail(a,b,z,n,c):
    aa=Vector((a[0],a[1],z));bb=Vector((b[0],b[1],z))
    up=Vector((0,0,.028))
    pipe(aa+up,bb+up,.0024,c,5)
    for k in range(n+1):
        p=aa.lerp(bb,k/n)
        pipe(p,p+up,.0023,c,5)
def grill(x,y,z,n,dx,side=True):
    for k in range(n):
        if side:box(x,y,z+k*dx,.005,.094,.005,strip)
        else:box(x+k*dx,y,z,.006,.13,.004,strip)
def deck_grid(x,y,z,n,m,step=.036):
    box(x,y,z+.003,n*step+.014,m*step+.014,.006,strip)
    for k in range(n):
        for j in range(m):
            box(x+(k-(n-1)/2)*step,y+(j-(m-1)/2)*step,z+.007,step*.87,step*.88,.005,metal if (j+k)%5 else steel)
def cabin(y,z,w,d,h,c):
    block(y,z,w,d,h,c,.04,w*.88,d*.91)
    block(y,z+h,w*.94,d*.97,.032,glass,.034,w,d)
    block(y,z+h+.032,w+.012,d+.008,.011,steel,.035)
    for i in range(-4,5):
        box(i*w*.096,y+d*.5-.002,z+h+.015,.005,.012,.031,steel,tilt=-.22)
    for s in sides:
        box(s*w*.47,y,z+h+.051,.019,.034,.013,red if s>0 else green)
        for k in range(-1,2):
            box(s*w*.489,y+k*d*.207,z+h+.012,.012,.006,.034,steel)
def mast(x,y,z,h):
    cyl(x,y,z,.008,h*.48,steel,8,.006)
    cyl(x,y,z+h*.48,.004,h*.52,grey,6,.002)
    ball(x,y,z+h,.005,red)
def landing(y,z,w):
    block(y,z,w,w,.005,deck,.024)
    band(0,y,z+.005,.342*w,.011,silver)
    for s in sides:
        box(s*.092*w,y,z+.011,.012,w*.246,.004,silver)
        box(s*.45*w,y,z+.007,.009,w*.86,.003,silver)
        box(0,y+s*.43*w,z+.007,w*.89,.011,.003,silver)
        for k in [-1,1]:
            box(s*.442*w,y+k*w*.337,z+.012,.016,.036,.005,warning)
    box(0,y,z+.011,w*.18,.011,.004,silver)
def digits(string,py,pz,scale,c,lower,upper):
    def side_x(y,z):
        k=(z-lower[0][2])/(upper[0][2]-lower[0][2])
        section=[(a*(1-k)+d*k,b*(1-k)+e*k) for (a,b,_),(d,e,_) in zip(lower,upper)]
        for (x0,y0),(x1,y1) in zip(section,section[1:]):
            if y0<=y<=y1:
                return x0+(x1-x0)*(y-y0)/(y1-y0)
        raise ValueError(y)
    digits={'1':'bc','0':'abcdef','7':'abc','4':'fgbc','9':'abfgcd','5':'afgcd','2':'abged','3':'abgcd','6':'afgcde','8':'abcdefg'}
    for s in sides:
        for j,num in enumerate(string):
            k=-(j-(len(string)-1)/2)*.76*scale*s
            for ch in digits[num]:
                u,v={'a':(0,.5),'b':(.277,.25),'c':(.277,-.25),'d':(0,-.5),'e':(-.277,-.25),'f':(-.277,.25),'g':(0,0)}[ch]
                horiz=ch in 'adg'
                y=py+k-u*scale*s
                z=pz+v*scale
                w,h=(.59 if horiz else .127)*scale/2,(.125 if horiz else .52)*scale/2
                corners=[(y-w,z-h),(y+w,z-h),(y+w,z+h),(y-w,z+h)]
                loft([[(s*(side_x(q,r)+dx),q,r) for q,r in corners] for dx in (-.002,.004)],c)
def shape_ship():
    global width,deck,shell,bow
    width=[.50,.55,.48][variant]
    shell=['9DB3C7','7B92A6','8899A6'][variant]
    deck=['5D7182','4D6072','965344'][variant]
    bow=1.78 if variant==1 else 2.
    # Several bends in the prow and in the stern give each hull a different rake.
    coords=[(-2,.70),(-1.76,.85),(-1.32,.97),(-.76,1),(.52,1),(1.05,.93),(1.42,.70),(1.72,.41),(2,.016)]
    def ring_at(z,fac,front,back):
        return [(s*k*width*.5*fac,back+(front-back)*(y+2)/4,z) for s,seq in [(1,coords),(-1,coords[::-1])] for y,k in seq]
    bottom='803B32' if variant!=1 else '693835'
    wf=1.86 if variant!=1 else 2
    stretch=1.08 if variant==1 else .94
    top=.945 if variant==1 else 1
    loft([ring_at(-.179,.50,1.67,-1.60),ring_at(-.148,.76,1.79,-1.84),ring_at(-.062,stretch*.965,wf-.033,-1.933),ring_at(-.025,stretch,wf-.007,-1.97)],bottom)
    loft([ring_at(-.025,stretch,wf-.007,-1.97),ring_at(.023,stretch,wf,-1.98)],black)
    loft([ring_at(.022,stretch,wf,-1.98),ring_at(.166,top,bow,-2)],shell)
    loft([ring_at(.166,top,bow,-2),ring_at(.172,top,bow,-2)],deck)
    for s in sides:
        # Stern gear, kept schematic for the dry-dock viewer.
        box(s*.085,-1.752,-.133,.024,.13,.115,strip,tilt=.19)
        pipe((s*.116,-1.38,-.141),(s*.116,-1.763,-.192),.012,steel)
        for i in range(4):
            a=pi*i/2
            box(s*.116+sin(a)*.022,-1.763,-.192+cos(a)*.022,.018,.018,.05,bronze,roll=a)
        for j in range(7):
            box(s*(width/2)*(.963 if variant!=1 else 1.018),-.78+.206*j,.113,.012,.018,.014,strip)
        if variant!=1:
            rail((s*width*.47,.52),(s*width*.44,1.025),.171,8,steel)
            rail((s*width*.44,1.025),(s*width*.33,1.412),.171,6,steel)
            rail((s*width*.33,1.412),(s*width*.19,1.717),.171,6,steel)
            rail((s*width*.19,1.717),(s*.005,1.954),.171,3,steel)
            rail((s*width*.36,-1.952),(s*width*.418,-1.524),.171,8,steel)
            pipe((s*.022,1.63,.183),(s*.032,1.836,.183),.007,strip)
            cyl(s*.033,1.637,.17,.019,.022,metal)
            cyl(s*width*.29,-1.936,.17,.014,.027,steel)
        else:
            for yy in [-.64,-.34,-.04,.26,.56]:
                box(s*width*.502,yy,.105,.005,.19,.008,metal)
    surf=[ring_at(.022,stretch,wf,-1.98),ring_at(.166,top,bow,-2)]
    if variant==0:digits('101',1.338,.100,.09,white,*surf)
    if variant==1:digits('1000',1.06,.10,.089,dark,*surf)
    if variant==2:digits('011',.387,.10,.093,white,*surf)
    for yy in [-1.52,1.52]:
        if variant!=1:
            for s in sides:
                cyl(s*.076,yy,.172,.013,.016,black)
                cyl(s*.076,yy,.188,.015,.005,steel)

def cannon(y):
    cyl(0,y,.17,.113,.019,strip,20)
    cyl(0,y,.189,.11,.012,steel,20)
    if variant==1:
        # Closed facets seen in the 2016 photo, flush over the barrel.
        block(y+.028,.193,.18,.39,.029,shell,.018)
        block(y+.029,.221,.179,.382,.087,steel,.018,.145,.214,-.072)
        block(y-.042,.307,.146,.212,.007,shell,.012)
        box(0,y+.143,.263,.020,.172,.004,grey,tilt=-.51)
        for s in sides:box(s*.089,y+.103,.224,.008,.059,.014,dark)
        return
    if variant==0:
        block(y-.018,.195,.209,.212,.106,steel,.039,.181,.154,-.009)
        block(y-.027,.298,.182,.154,.012,shell,.036,.15,.14)
        box(0,y+.068,.251,.056,.038,.071,strip)
        pipe((0,y+.056,.251),(0,y+.146,.264),.023,grey,10,.019)
        pipe((0,y+.137,.263),(0,y+.302,.286),.014,steel,10,.009)
        pipe((0,y+.3,.286),(0,y+.322,.289),.012,grey)
        pipe((0,y+.321,.289),(0,y+.324,.289),.007,black)
        for s in sides:
            box(s*.088,y-.029,.246,.025,.064,.037,metal,roll=-s*.12)
        cyl(0,y-.038,.31,.026,.005,metal)
    else:
        cyl(0,y,.197,.104,.077,shell,14,.116)
        cyl(0,y,.274,.116,.065,steel,14,.074)
        cyl(0,y,.339,.074,.008,metal,14,.063)
        for s in sides:
            x=s*.029
            box(x,y+.095,.269,.052,.041,.074,black)
            pipe((x,y+.09,.27),(x,y+.158,.278),.023,metal)
            pipe((x,y+.153,.277),(x,y+.325,.299),.014,steel,10,.010)
            pipe((x,y+.321,.299),(x,y+.34,.301),.012,grey)
            pipe((x,y+.34,.301),(x,y+.343,.302),.007,black)
            box(s*.112,y-.006,.253,.01,.05,.042,grey)

def nanchang():
    block(.315,.17,.49,.712,.245,shell,.067,.417,.63)
    cabin(.47,.406,.40,.397,.048,steel)
    block(.298,.45,.28,.34,.094,shell,.038,.237,.281,-.021)
    block(.217,.54,.22,.264,.186,steel,.037,.152,.198)
    block(.217,.724,.191,.24,.012,shell,.022)
    cyl(0,.223,.734,.031,.071,silver,10,.018)
    mast(0,.223,.795,.102)
    box(0,.222,.817,.133,.011,.008,metal)
    for s in sides:
        for xx in [.021,.073]:mast(s*xx,.298,.543,.062)
        for yy in [.155,.376]:
            box(s*.226,yy,.342,.011,.137,.108,metal,roll=-s*.145)
            box(s*.231,yy,.342,.005,.124,.094,'7D96AF',roll=-s*.145)
        box(s*.092,.63,.371,.148,.023,.112,metal,tilt=.16)
        box(s*.092,.64,.372,.132,.018,.10,'9AAFC2',tilt=.16)
        box(s*.094,.218,.627,.008,.119,.092,grey,roll=-s*.18)
        ball(s*.116,.331,.541,.024,white)
    block(.758,.17,.303,.159,.111,steel,.034,.262,.151)
    cyl(0,.759,.275,.049,.046,grey)
    block(.758,.314,.086,.075,.05,silver)
    ball(0,.751,.369,.028,white)
    pipe((0,.779,.342),(0,.877,.359),.012,dark)
    deck_grid(0,1.038,.172,6,7)
    block(-.295,.169,.499,.642,.233,shell,.025,.412,.623)
    for s in sides:
        for y in [-.163,-.415]:
            block(y,.40,.146,.209,.036,metal,.014,.132,.194,x=s*.095)
            hatch(s*.095,y,.435,.108,.176,dark)
            grill(s*.095-.042,y,.444,6,.016,False)
            grill(s*.223,y,.303,6,.013)
        stack(s*.135,-.53,.4,.023)
    block(-.822,.166,.378,.46,.073,metal)
    deck_grid(0,-.842,.239,7,6)
    block(-1.264,.171,.461,.513,.172,shell,.036,.398,.471)
    block(-1.099,.337,.329,.19,.095,steel,.015,.273,.149)
    stack(0,-1.107,.432,.046)
    for s in sides:
        box(s*.095,-1.518,.247,.161,.012,.115,grey)
        for k in range(5):box(s*.095,-1.526,.211+k*.018,.149,.005,.006,metal)
        mast(s*.158,-1.389,.339,.121)
        cyl(s*.086,-1.315,.34,.033,.05,silver)
    landing(-1.749,.172,.409)

def zumwalt():
    block(-.177,.168,.508,1.189,.162,shell,.102,.453,1.109)
    block(-.177,.33,.451,1.109,.348,steel,.106,.31,.904)
    block(-.177,.678,.313,.91,.011,metal,.10)
    block(-.177,.689,.302,.89,.005,shell,.099)
    for s in sides:
        for i in range(5):
            box(s*.13,.668+i*.201,.175,.025,.156,.004,grey,turn=s*.13)
        for k in range(5):box(s*.207,-.51+k*.153,.43,.007,.059,.021,dark,roll=-s*.201)
        for y,z,w in [(-.37,.58,.086),(-.18,.489,.078),(.092,.548,.072)]:
            box(s*(.228-(z-.33)*.201),y,z,.007,w,.03,strip,roll=-s*.20)
        box(s*.188,-.061,.51,.011,.121,.114,metal,roll=-s*.201)
        box(s*.188,-.063,.51,.014,.099,.102,steel,roll=-s*.201)
        box(s*.135,.211,.52,.081,.011,.146,metal,turn=-s*.8,tilt=.24)
        box(s*.24,.118,.296,.011,.146,.018,glass,roll=-s*.17)
        box(s*.188,.311,.295,.131,.01,.018,glass,turn=-s*.78,tilt=.22)
        mast(s*.061,.119,.695,.08)
        box(s*.074,-.983,.192,.112,.369,.052,shell,tilt=.15)
        for dy in [.69,1.177]:cyl(s*.107,dy,.173,.012,.003,warning)
    box(0,.395,.293,.254,.014,.02,glass,tilt=.25)
    for j in range(-3,4):box(j*.031,.403,.292,.003,.009,.021,steel)
    hatch(0,.059,.692,.165,.22,grey)
    for n in range(3):
        box(0,-.185-n*.131,.695,.19,.092,.012,strip)
        for j in range(5):box(0,-.214-n*.131+j*.015,.702,.18,.004,.006,grey)
    block(-.904,.172,.467,.422,.103,shell,.035,.433,.37)
    for s in sides:
        block(-.861,.274,.106,.18,.047,steel,.016,.083,.114,x=s*.12)
        for k in range(5):box(s*.136,-1.11,.195+k*.012,.11,.012,.005,metal)
    landing(-1.523,.172,.401)
    for s in sides:
        for i in range(8):box(s*.171,-1.856+i*.081,.182,.009,.046,.003,silver)
    for yy in [.73,1.236]:
        band(0,yy,.173,.14,.005,'A25349')

def lattice(x,y,z,angle):
    for s in sides:
        pipe((x+s*.049,y,z),(x+s*.124,y,z+.205),.006,metal)
    for j in range(-4,5):
        t=j*.023
        box(x+t,y+.028*(t/.097)**2,z+.158,.004,.007,.176,dark,tilt=.26,roll=angle)
    for k in range(4):
        for s in sides:
            pipe((x,y+.016-k*.013,z+.078+k*.05),(x+s*.102,y+.04-k*.013,z+.078+k*.05),.004,metal,5)

def varyag():
    block(.135,.169,.294,1.736,.098,shell,.024,.29,1.678)
    block(.272,.26,.252,.574,.176,metal,.022)
    cabin(.336,.431,.388,.39,.058,shell)
    block(.241,.522,.31,.169,.029,deck)
    block(.161,.531,.162,.188,.274,shell,.025,.104,.113)
    cyl(0,.156,.802,.034,.036,dark)
    mast(0,.166,.823,.124)
    box(0,.16,.766,.252,.01,.008,dark)
    for s in sides:
        pipe((s*.062,.159,.702),(s*.11,.159,.769),.006,steel)
        stack(s*.115,.159,.749,.017)
        ball(s*.081,.132,.641,.021,silver)
        cyl(s*.077,.382,.532,.03,.026,grey)
        for k in range(4):
            y=.083+k*.25
            for x in [s*.171,s*.236]:
                pipe((x,y-.08,.232),(x,y+.178,.331),.031,steel,10)
                pipe((x,y+.155,.322),(x,y+.177,.332),.034,grey,10)
                pipe((x,y+.178,.331),(x,y+.185,.334),.029,metal,10)
                pipe((x,y-.032,.25),(x,y-.008,.259),.033,grey,10)
                box(x,y+.103,.227,.039,.038,.132,metal)
        for y in [-.925,-.651,-.561]:
            block(y,.176,.055,.09,.045,silver,x=s*.171)
        rail((s*.194,-1.323),(s*.205,-.577),.171,10,steel)
    block(-.279,.249,.346,.302,.182,metal,.028,.33,.26)
    for s in sides:
        block(-.323,.426,.139,.218,.129,shell,.019,.119,.22,-.027,x=s*.093)
        block(-.358,.555,.13,.227,.023,black,.014,x=s*.093)
        for j in range(3):grill(s*.167,-.373+j*.105,.344,5,.014)
    block(-.562,.241,.238,.242,.144,shell)
    block(-.554,.38,.17,.139,.205,metal,.027,.097,.09)
    cyl(0,-.551,.584,.033,.044,strip)
    lattice(0,-.55,.593,.16)
    mast(0,-.543,.714,.132)
    for x in [-.079,.079]:stack(x,-.509,.395,.021)
    for j in range(4):
        for s in sides:
            x=s*.069;y=-.775-j*.111
            cyl(x,y,.17,.05,.016,metal,12)
            for k in range(6):cyl(x+.026*cos(k*pi/3),y+.026*sin(k*pi/3),.185,.011,.005,strip,6)
    block(-1.32,.17,.31,.362,.14,metal,.029)
    block(-1.32,.31,.341,.393,.009,deck,.018)
    cyl(0,-1.235,.319,.041,.042,silver)
    ball(0,-1.235,.371,.044,white)
    for s in sides:
        mast(s*.109,-1.38,.32,.133)
        pipe((s*.116,-1.179,.322),(s*.116,-1.117,.441),.005,silver)
    landing(-1.739,.172,.385)
    for s in sides:
        cyl(s*.073,1.132,.17,.032,.031,shell)
        ball(s*.073,1.132,.214,.028,steel)

def submarine():
    global deck
    r=[.227,.205,.292][variant]
    c=[-.084,-.076,-.141][variant]
    high=r+c
    deck=['354758','2E4050','414852'][variant]
    hull=['263341','273847','333D49'][variant]
    light=['465868','415463','515D66'][variant]
    fwd=[.74,.81,.36][variant]
    if variant==0:
        dims=[(-1.937,.106),(-1.783,.33),(-1.624,.546),(-1.40,.76),(-1.16,.932),(-.992,1),(.985,1),(1.35,.967),(1.625,.893),(1.84,.691),(1.94,.44),(1.985,.215),(2,.039)]
    elif variant==1:
        dims=[(-1.87,.262),(-1.71,.398),(-1.39,.633),(-1.137,.831),(-.83,.967),(-.479,1),(1.281,1),(1.49,.956),(1.665,.86),(1.826,.687),(1.929,.452),(1.98,.244),(2,.041)]
    else:
        dims=[(-1.925,.113),(-1.73,.362),(-1.526,.569),(-1.188,.808),(-.829,.96),(-.6,1),(.857,1),(1.029,.974),(1.282,.897),(1.583,.806),(1.785,.68),(1.915,.487),(1.977,.271),(2,.036)]
    def shellring(y,k):
        return [(r*k*cos(i*pi/14),y,c+r*k*sin(i*pi/14)) for i in range(28)]
    loft([shellring(y,k) for y,k in dims],hull)
    for j in [2,5,6,9]:
        y,k=dims[j];y2,k2=dims[j+1]
        loft([shellring(y,k+.005),shellring(y+.012,k+.005+.012*(k2-k)/(y2-y))],dark if j%2 else strip)
    # Exposed casing, stern control surfaces and shaft fairings.
    block(.011,high-.074,.183,2.76,.08,deck,.069,.173,2.649)
    yaw=1 if variant==2 else .86
    for s in sides:
        fin= [(yy,c+zz*s*yaw) for yy,zz in [(-1.777,.029),(-1.794,.292),(-1.663,.301),(-1.506,.044)]]
        loft([[(w,yy,zz) for yy,zz in fin] for w in [-.013,.013]],metal if variant==0 else light)
        fin=[(-1.756,.021),(-1.803,.289),(-1.676,.289),(-1.514,.021)]
        loft([[(x*s,y,c+z) for y,x in fin] for z in [-.013,.013]],deck)
        if variant==2:
            fin=[(1.174,.123),(1.125,.344),(1.18,.352),(1.306,.171)]
            loft([[(x*s,y,c+z+.009) for y,x in fin] for z in [-.011,.011]],light)
        for j in range(11):
            yy=-1.02+j*.215
            box(s*.085,yy,high,.011,.063,.004,metal if j%4 else warning)
    if variant==1:
        pipe((0,-1.802,c),(0,-1.998,c),.086,dark,18,.097)
        pipe((0,-1.996,c),(0,-2,c),.083,rubber,18)
        pipe((0,-1.989,c),(0,-2,c),.034,grey,12)
    else:
        pipe((0,-1.869,c),(0,-2,c),.032,metal,10,.015)
        for i in range(6):
            a=i*pi/3
            box(sin(a)*.056,-1.965,c+cos(a)*.056,.036,.012,.085,bronze,turn=.24,roll=a)
    l=[.575,.463,.795][variant]
    h=[.365,.296,.352][variant]
    w=[.13,.102,.161][variant]
    top=high+h
    block(fwd,high-.035,w,l,h+.036,deck,.047,w*.884,l*.956)
    block(fwd,top,w*.9,l*.96,.008,light,.041)
    for s in sides:
        for k in range(3):
            box(s*w*.45,fwd+l*.31-k*.045,top-.033,.006,.028,.024,metal)
            box(s*w*.45+s*.002,fwd+l*.31-k*.045,top-.034,.007,.022,.014,black)
        for k in range(3):
            box(s*w*.46,fwd-l*.23-k*.025,top-.092,.006,.009,.074,dark if variant!=2 else black)
        if variant==1:
            # Swept transition at the front of Virginia's sail.
            loft([cap(0,fwd+.226,high-.04,.142,.28,.056),
                  cap(0,fwd+.201,high+.027,.112,.156,.049),
                  cap(0,fwd+.186,high+.07,.089,.112,.032),
                  cap(0,fwd+.18,high+.127,.076,.099,.032)],deck)
            break
    oval(0,fwd+.066,top+.009,w*.29,.072,.004,black)
    for k in range([3,5,4][variant]):
        x=.019*(-1 if k%2 else 1)
        yy=fwd+l*.30-k*.066
        mh=[.17,.117,.196,.14,.104][k]
        cyl(x,yy,top+.006,.009,mh,grey if k%2 else light)
        cyl(x,yy,top+mh,.011,.024,black)
        if k==0:box(x,yy+.005,top+mh+.025,.018,.026,.008,metal)
    if variant==0:
        for s in sides:
            loft([[(x*s,y,z) for x,y in [(.035,.658),(.335,.663),(.342,.736),(.042,.819)]] for z in [high+.199,high+.22]],dark)
        # Raised afterdeck, side vents, closed covers on the back.
        block(-.33,high-.082,.414,1.792,.20,deck,.137,.314,1.423,.072)
        block(-.258,high+.118,.316,1.423,.01,light,.1)
        for s in sides:
            for j in range(6):
                oval(s*.079,.309-j*.22,high+.127,.061,.081,.01,black,14)
                oval(s*.079,.309-j*.22,high+.136,.056,.076,.009,deck,14)
            for j in range(28):
                box(s*.177,.265-j*.046,high+.049,.016,.027,.039,black,roll=-s*.238)
            for j in range(3):box(s*.052,.939-j*.034,high+.319,.008,.019,.012,steel)
    elif variant==1:
        for j in range(4):
            for s in sides:
                oval(s*.035,1.143+j*.066,high-.002,.024,.026,.011,light,10)
        for s in sides:
            box(s*.037,-.22,high+.008,.02,1.081,.005,grey)
            for k in range(5):box(s*.057,fwd+.06-k*.05,high+.028,.006,.023,.015,black)
    else:
        for s in sides:
            for k in range(14):box(s*.107,-1.041+k*.153,high-.017,.012,.065,.006,black,roll=s*.31)
        band(0,1.126,high+.007,.063,.009,silver)
        block(-.675,high+.001,.154,1.165,.014,light,.041)
    for yy in [.05 if variant!=0 else 1.206,-1.15]:
        cyl(0,yy,high+.008,.04,.011,black)
        cyl(0,yy,high+.019,.032,.004,grey if variant==2 else metal)
        cyl(0,yy,high+.023,.022,.004,deck)

def export(flag,idx,under):
    global variant,col,label
    variant=idx
    label=flag+'-'+('sub' if under else 'ship')
    col=new_col(label)
    begin('SM_'+label)
    objects=[]
    if under:
        submarine()
        objects.append(finish())
    else:
        shape_ship()
        [nanchang,zumwalt,varyag][idx]()
        objects.append(finish())
        for k,yy in enumerate([[1.326],[1.231,.724],[1.32]][idx]):
            begin('Turret' if k==0 else 'Turret2',(0,yy,.172))
            cannon(yy)
            objects.append(finish())
    bpy.ops.object.select_all(action='DESELECT')
    for ob in objects:ob.select_set(True)
    bpy.context.view_layer.objects.active=objects[0]
    bpy.context.view_layer.update()
    assert abs(objects[0].dimensions.y-4)<.0002
    assert abs(objects[0].location.z)<1e-7
    bpy.ops.export_scene.gltf(filepath=str(root/'public/models'/(label+'.glb')),use_selection=True,
        export_yup=True, export_format='GLB', export_vertex_color='MATERIAL',export_animations=False,
        export_cameras=False,export_lights=False)
    # Arrange an inspection stage only after export.
    for ob in objects:
        if ob.name.startswith('Turret'):ob.name='SM_'+label+'_'+ob.name
        ob.location+=Vector(((idx-1)*1.72,-2.17 if under else 2.17,0))
        ob['Photo reference']='../public/photos/'+label+'.jpg'

for idx,flag in enumerate(['chn','usa','rus']):
    export(flag,idx,False)
    export(flag,idx,True)

col=new_col('Review')
target=Vector((0,0,.06))
cam=bpy.data.objects.new('Review',bpy.data.cameras.new('Review'))
col.objects.link(cam)
cam.data.type='ORTHO'
cam.data.ortho_scale=10.75
cam.location=Vector((10.5,-3.4,7.8))
cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
scene.camera=cam
scene.world=bpy.data.worlds.new('Dawn')
scene.world.use_nodes=True
bg=scene.world.node_tree.nodes.get('Background')
bg.inputs['Color'].default_value=(.22,.31,.47,1)
bg.inputs['Strength'].default_value=.91
for name,loc,power,k,c in [('Key',(4,-3,8),1320,6,(1,.93,.81)),('Rim',(-3,4,5),1120,5,(.65,.79,1))]:
    src=bpy.data.lights.new(name,'AREA')
    ob=bpy.data.objects.new(name,src)
    col.objects.link(ob)
    ob.location=loc
    ob.rotation_euler=(target-ob.location).to_track_quat('-Z','Y').to_euler()
    src.energy,src.size,src.color=power,k,c
scene.render.engine='CYCLES'
scene.cycles.samples=6
scene.cycles.use_denoising=True
scene.cycles.max_bounces=3
scene.render.resolution_percentage=100
scene.render.resolution_x=1900
scene.render.resolution_y=1070
scene.render.image_settings.file_format='PNG'
scene.render.filepath='//naval-review.png'
bpy.ops.object.select_all(action='DESELECT')
for sc in bpy.data.screens:
    for area in sc.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.region_3d.view_perspective='CAMERA'
            area.spaces.active.shading.color_type='VERTEX'
            area.spaces.active.overlay.show_overlays=False
bpy.ops.wm.save_as_mainfile(filepath=str(root/'art/naval.blend'),compress=True)
