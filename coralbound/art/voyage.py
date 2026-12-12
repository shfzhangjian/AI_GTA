"""Blender 5.x • Coralbound sailing expansion.
Blender +Y is glTF -Z forward. All assets share identity transforms.
Usage: blender -b --factory-startup --python art/voyage.py [-- preview]
"""
import bpy, math, sys, random
from math import pi, tau, cos, sin, copysign
from mathutils import Vector as V, Matrix
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
OUT=Path(__file__).resolve().parents[1]/'models'/'voyage.glb'
def lin(n):
    a=n/255.
    return a/12.92 if a<.04045 else ((a+.055)/1.055)**2.4
def mat(s):
    if s not in palette:
        m=bpy.data.materials.new('Voyage_'+s)
        m.diffuse_color=tuple(lin(int(s[i:i+2],16)) for i in (0,2,4))+(1.,)
        m.roughness=.82
        shader=m.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Base Color'].default_value=m.diffuse_color
        shader.inputs['Roughness'].default_value=.82
        palette[s]=m
    return palette[s]
palette={}
navy='102437'
black='071927'
rubber='22506A'
teal='00A6B1'
aqua='1FE0DD'
sun='FFD331'
gold='F98D17'
burn='FC5422'
white='D9FFF4'
parts=[]
def begin(name,loc):
    global tag,org,verts,polys,colors,slots
    tag,org,verts,polys,colors,slots=name,V(loc),[],[],[],{}
def end():
    global verts
    mesh=bpy.data.meshes.new(tag)
    mesh.from_pydata([p-org for p in verts],[],polys)
    for s in slots: mesh.materials.append(mat(s))
    mesh.polygons.foreach_set('material_index',colors)
    mesh.validate()
    mesh.update()
    ob=bpy.data.objects.new(tag,mesh)
    scene.collection.objects.link(ob)
    ob.location=org
    parts.append(ob)
    print(tag, list(round(q,3) for q in ob.location),len(mesh.vertices),'verts')
def face(indices,c):
    polys.append(tuple(indices))
    colors.append(slots.setdefault(c,len(slots)))
def append(ring):
    i=len(verts); verts.extend(ring)
    return list(range(i,len(verts)))
def joinrows(rows,c,cap=True):
    iv=[append(r) for r in rows]
    n=len(iv[0])
    def color(k):
        return c[min(k,len(c)-1)] if isinstance(c,(list,tuple)) else c
    if cap: face(reversed(iv[0]),color(0))
    for k,(a,b) in enumerate(zip(iv,iv[1:])):
        for i in range(n):
            j=(i+1)%n
            face([a[i],a[j],b[j],b[i]],color(k))
    if cap: face(iv[-1],color(len(rows)-2))
def pwr(a,b):return copysign(abs(a)**b,a)
def xy(n,p):
    return [(pwr(cos((i+.5)*tau/n),p),pwr(sin((i+.5)*tau/n),p)) for i in range(n)]
def form(c,rows,n=10,p=.9):
    # z, x, y, x radius, y radius
    shape=xy(n,p)
    joinrows([[V((x+r*a,y+t*b,z)) for a,b in shape] for z,x,y,r,t in rows],c)
def block(c,center,dims,b=.003,rot=None):
    ctr=V(center)
    X,Y,Z=(a*.5 for a in dims)
    b=min(X*.75,Y*.75,Z*.75,b)
    sq=[(X-b,Y),(-X+b,Y),(-X,Y-b),(-X,-Y+b),(-X+b,-Y),(X-b,-Y),(X,-Y+b),(X,Y-b)]
    def pt(x,y,z,d):
        v=V((x*(1-d/X),y*(1-d/Y),z))
        return ctr+(rot@v if rot else v)
    caps=[(-Z,b*.75),(-Z+b,0),(Z-b,0),(Z,b*.75)] if b>0.002 else [(-Z,0),(Z,0)]
    joinrows([[pt(x,y,z,d) for x,y in sq] for z,d in caps],c)
def oval(c,center,radii,n=8,k=5):
    x,y,z=center; w,d,h=radii
    form(c,[(z+h*sin(t),x,y,w*cos(t),d*cos(t)) for t in [pi*((i+.3)/(k+.6)-.5) for i in range(k+1)]],n,1)
def tube(c,pts,rad,n=7,axis=None,ratio=1.,p=1.):
    P=[V(q) for q in pts]
    u=V(axis) if axis else None
    rings=[]
    for i,center in enumerate(P):
        tangent=(P[min(len(P)-1,i+1)]-P[max(0,i-1)]).normalized()
        if u is None: u=V((1,0,0)) if abs(tangent.x)<.9 else V((0,1,0))
        v=tangent.cross(u).normalized()
        u=v.cross(tangent).normalized()
        r=rad[i] if isinstance(rad,(tuple,list)) else rad
        rings.append([center+u*(x*r)+v*(y*r*ratio) for x,y in xy(n,p)])
    joinrows(rings,c)
def turn(axis,a):return Matrix.Rotation(a,3,axis)
rng=random.Random(21775)
pick=rng.choice
R=rng.uniform
ochre='D4913C'
bark='9A5029'
warm='BC6B31'
dark='673322'
cream='FFEDBD'
flax='EAC285'
rope='FFE1A1'
shadow='A46937'
red='D4301A'
coral='FF6328'
wood='CF7738'
leaf='70A540'
bud='ABD845'
pine='246A43'

def cord(c,a,b,r,n=6):
    tube(c,[a,b],r,n)
def hoop(c,x,y,z,r,t,n=18,ax=0):
    pts=[]
    for k in range(n+1):
        a=k*tau/n
        pts.append((x+r*cos(a),y+r*sin(a)*cos(ax),z+r*sin(a)*sin(ax)))
    tube(c,pts,t,6)
def joint(x,y,z,r,c=rope,ax='Y',width=.038):
    vec=V((0,width,0) if ax=='Y' else (width,0,0) if ax=='X' else (0,0,width))
    ctr=V((x,y,z))
    tube(c,[ctr-vec*.5,ctr+vec*.5],r,10)
def nodepole(a,b,c,r,n,dec=ochre,cut=True,ri=8):
    p=V(a);q=V(b);d=(q-p).normalized()
    tube(c,[p,q],r,ri)
    for k in range(n):
        v=p.lerp(q,(k+.45)/n)
        tube(dec,[v-d*r*.13,v+d*r*.13],r*1.07,ri)
    if cut:
        for v,s in [(p,-1),(q,1)]:
            tube(flax,[v,v+d*(s*.008)],r*.94,ri)
            tube(shadow,[v+d*(s*.008),v+d*(s*.009)],r*.615,ri)

begin('Raft',(0,0,0))
# Double layer of honey-colored culms lashed to submerged crossbeams.
for x in [-1.04,-.56,0,.56,1.04]:
    tube(shadow,[(x,-1.92,-.029),(x,1.92,-.029)],.139,9)
for i in range(12):
    x=(i-5.5)*.216
    y0=R(-2.04,-1.937);y1=R(1.94,2.039)
    nodepole((x,y0,.139),(x,y1,.139),pick(['DCA443','E6B258','D79C42','DDA24A','CC883C']),.111,
             5,pick(['C28232','B67432','C99243']),ri=10)
    for y in [-1.59,1.59]:
        for k in [-1,0,1]:
            joint(x,y+.051*k,.139,.122,rope if k else flax,width=.044)
        if i%2==0:
            cord(shadow,(x-.014,y-.12,.25),(x+.23,y+.12,.25),.011,5)
    if i in [0,11]:
        for y in [-1.89,-.92,.44,1.89]:
            joint(x,y,.139,.119,red,width=.093)
            joint(x,y,.14,.122,coral,width=.034)
# End rails, cedar trim, lashings
for s in [-1,1]:
    y=s*1.79
    block(bark,(0,y,.266),(2.65,.124,.112),.02)
    block(warm,(0,y,.312),(2.63,.118,.042),.014)
    for x in [-1.136,-.542,.542,1.136]:
        for dx in [-.029,.029]:
            tube(rope,[(x+dx,y-.112,.142),(x+dx,y-.053,.335),
                       (x+dx,y+.053,.335),(x+dx,y+.112,.142)],.023,5)
        cord(red,(x-.076,y-.077,.359),(x+.076,y+.077,.359),.015)
        cord(coral,(x+.076,y-.077,.357),(x-.076,y+.077,.357),.015)
    x=s*1.251
    block(dark,(x,0,.249),(.112,3.53,.09),.018)
    block(wood,(x,0,.291),(.103,3.54,.036),.009)
    for y in [-1.22,-.54,.02,.52,1.34]:
        joint(x,y,.268,.077,red,width=.085)
        joint(x,y,.268,.082,rope,width=.035)
# Mast, foot, stays to edge of hull
mx=-1.0;my=.8
block(bark,(mx,my,.333),(.36,.33,.175),.02)
tube([dark,warm,bark,wood],[(mx,my,.32),(mx,my,.57),(mx,my,1.06),(mx,my,2.68),(mx,my,3.92)],[.096,.08,.071,.062,.044],10)
for z in [.46,.52,.58,1.09,1.16,2.22,3.61,3.66,3.75,3.89]:
    joint(mx,my,z,.094 if z<1.2 else .075 if z<2.6 else .064,
          rope if z in [.46,.58,1.16,2.22,3.66] else red,'Z',.049)
oval(sun,(mx,my,3.936),(.065,.065,.065),8,4)
for dy,ht in [(-1.4,3.66),(1.82,3.8)]:
    cord(flax,(mx,my,ht),(-1.18,dy,.322),.014,5)
    cord(cream,(-1.18,dy,.322),(-1.24,dy,.247),.022,6)
# Boom slopes gently upwards and aft. Parametric wind-filled canvas.
def sail(u,v,s=0):
    return V((-1.043-2.158*u,.802-.687*u+.282*math.sin(pi*u)*math.sin(pi*(1-v))+.235*u*(1-v-u)+s,1.203+.272*u+2.36*v))
cord(wood,(-.86,.852,1.141),(-3.291,.078,1.444),.047,9)
for t in [.07,.18,.33,.48,.63,.8,.94]:
    a=sail(t,0);tube(rope,[a+V((0,-.038,-.077)),a+V((0,-.021,.062)),a+V((0,.036,-.078))],.018,6)
cord(rope,(-3.271,.078,1.445),(-1.245,-1.49,.328),.014,6)
cord(rope,(-3.25,.084,1.446),(-1,.8,3.69),.013,6)
def canvas(coords,col,offset=0):
    # double-sided material for the cloth
    ids=append([sail(u,v,offset) for u,v in coords])
    face(ids,col)
N=32
for i in range(N):
    for j in range(N-i):
        shade='FFE8B0' if (j//4)%2 else 'FFF2CC'
        def band(d):
            if d<1 or i==0 or j==0:return red
            if d<3 or j==1:return coral
            if d==4 or j==3:return gold
            return shade
        u,v=i/N,j/N
        h=1/N
        canvas([(u,v),(u+h,v),(u,v+h)],band(N-i-j-1))
        if i+j<N-1:
            canvas([(u+h,v),(u+h,v+h),(u,v+h)],band(N-i-j-2))
# Custom sun-and-wave crest painted on both sides, following the sail camber.
def motif(coords,col):
    for s in [-1,1]:
        for i in range(1,len(coords)-1):
            uv=[coords[0],coords[i],coords[i+1]]
            ids=append([sail(u,v,.016*s) for u,v in uv])
            face(ids,col)
for i in range(20):
    a=tau*i/20; b=a+tau/20
    uv=lambda t,r:(.292+r*cos(t),.326+r*.953*sin(t))
    motif([(.292,.326),uv(a,.093),uv(b,.093)],coral)
    if i%2==0 and i not in [14,16]:
        motif([uv(a-.15,.109),uv(a,.15),uv(a+.15,.109)],gold)
for k,col in [(0,teal),(1,'087D86')]:
    for i in range(18):
        u=.108+i*.02
        z=lambda x: .251-.047*k+.015*sin((x-.1)*31.42)
        motif([(u,z(u)),(u+.02,z(u+.02)),(u+.02,z(u+.02)-.032),(u,z(u)-.032)],col)
# Windblown split pennants
for dz,c,L in [(0,red,1.22),(-.115,coral,.95)]:
    p=[]
    for k in range(9):
        t=k/8
        p.append((-1-L*t,.8-.246*t+.111*sin(7*t),3.829+dz+.074*sin(6*t)-.052*t))
    tube(c,p,[.083*(1-k/8)**.7+.003 for k in range(9)],5,(0,0,1),.137)
# Dry stowage, rope coil and rolled sleeping mat
for x,y,w,d,h in [(.794,1.264,.535,.43,.354),(-.874,-1.241,.46,.418,.285)]:
    block(bark,(x,y,.245+h/2),(w,d,h),.045)
    block(wood,(x,y,.232+h),(w+.012,d+.015,.095),.023)
    for a in [-1,1]:
        block(dark,(x+a*w*.286,y,.251+h/2),(.062,d+.04,h+.086),.009)
        block(gold,(x+a*w*.286,y-d*.5-.024,.211+h),(.076,.016,.061),.004)
        block(dark,(x+a*w*.286,y-d*.5-.036,.211+h),(.042,.014,.029),.003)
    z=.412+h
    cord(teal if x>0 else coral,(x-.297,y,z),(x+.297,y,z),.103,10)
    for dx in [-.183,.183]:
        joint(x+dx,y,z,.11,cream,'X',.052)
for i in range(4):hoop(rope if i%2 else flax,-.86,-.653,.274+.037*i,.179,.025,16)
tube(rope,[(-1,-.56,.385),(-.86,-.455,.409),(-.656,-.527,.275),(-.587,-.602,.272)],.019)
# mounted steering oar to starboard
block(bark,(1.23,-.58,.407),(.137,.132,.302),.014)
cord(warm,(1.51,-1.839,-.013),(1.011,.25,.782),.034,8)
tube([wood,coral,cream,red],[(1.41,-1.24,.206),(1.51,-1.806,.002),(1.55,-2.017,-.075),(1.56,-2.087,-.103),(1.58,-2.16,-.131)],[.047,.134,.132,.128,.092],8,(1,0,0),.22,.69)
cord(dark,(.922,.249,.782),(1.111,.249,.782),.039,8)
for i in [-1,0,1]:joint(1.218,-.58+.044*i,.474+.013*i,.081,rope,width=.037)
# Lifebuoy lying on starboard, visible from above and astern
bx=.85;by=-1.13
rimrows=[]
for j in range(25):
    a=tau*j/24
    rimrows.append([V((bx+(.238+.076*cos(t))*cos(a),by+(.238+.076*cos(t))*sin(a),.329+.076*sin(t)))
                    for t in [-tau*k/8 for k in range(8)]])
joinrows(rimrows,[cream if j%6<2 else coral for j in range(24)],False)
hoop(flax,bx,by,.324,.328,.0095,24)
for j in range(4):
    a=tau*(6*j+1)/24
    cord(rope,(bx+.239*cos(a),by+.239*sin(a),.407),(bx+.336*cos(a),by+.336*sin(a),.312),.014)
end()

# Segmented bamboo, with paired narrow leaves and slightly arched stalks
def blade(P,a,L,rise,col):
    p=V(P)
    u=V((cos(a),sin(a),0))*L
    v=V((-sin(a),cos(a),0))*L*.109
    z=V((0,0,1))
    q=p+u*.42+z*(.072+rise*.61)
    f=p+u+z*rise
    ridge=q+z*(L*.074)
    ids=append([p,q-v,ridge,q+v,f])
    face([ids[i] for i in [0,1,4,2]],col)
    face([ids[i] for i in [0,2,4,3]],pick([bud,leaf,'95BB32']))
begin('Bamboo',(0,0,0))
for i in range(6):
    a=i*tau/6
    p=V((.189*cos(a),.189*sin(a),-.124))
    q=V((.44*cos(a),.44*sin(a),[2.94,2.38,3.26,2.73,2.51,3.04][i]))
    r=R(.047,.067)
    nodepole(p,q,pick([leaf,'92BF3F','649135','4C953D']),r,8,'B8CF5A',False,7)
    for k in [2,4,6,7]:
        base=p.lerp(q,(k+.45)/8.)
        yaw=a+R(-1,1);l=R(.36,.65)
        tip=base+V((l*cos(yaw),l*sin(yaw),.275))
        tube(leaf,[base,tip],[.021,.007],5)
        for j in range(6):
            origin=base.lerp(tip,.21+j*.151)
            blade(origin,yaw+(-1)**j*R(.3,1.08),R(.315,.536),R(-.178,.106),pick([leaf,pine,'489738']))
    for j in range(6):
        blade(q,a+tau*j/6,R(.29,.441),R(-.061,.135),leaf)
    blade(q,a,.134,.157,bud)
end()

begin('BambooBundle',(0,0,0))
for j,(y,z,L,col) in enumerate([(-.084,.078,.635,leaf),(.067,.074,.689,'4E9D46'),(.003,.193,.593,'8DBB43')]):
    nodepole((-L,y,z),(L,y,z),col,.077,4,'CFDD5C',True)
for x in [-.366,.39]:
    for dx in [-.031,0,.031]:
        joint(x+dx,-.01,.113,.158,flax if dx else rope,'X',.031)
    joint(x+.012,-.01,.113,.162,red,'X',.018)
for a in [1.85,2.27,2.88]:
    blade((-.364,.026,.218),a,.337,.047,leaf)
end()

# Spiral nautilus charm, fantasy shell with a pearly fluted opening at +Y
begin('BubbleShell',(0,0,0))
blue='1087B3';sky='63F6E2';pearl='FDFBD8';amber='FFB336'
oval(blue,(0,.087,.018),(.087,.099,.086),13,8)
oval(teal,(0,.073,.054),(.093,.101,.095),13,8)
# Studded spiral on either cheek
for sign in [-1,1]:
    spiral=[]
    for i in range(33):
        a=i*.313;rad=.003+.00292*i
        spiral.append((sign*(.103-.035*(rad/.098)**2),.071+rad*cos(a),.054+rad*sin(a)))
    tube([pearl]*10+[amber]*16+[coral]*6,spiral,[.006+.00032*i for i in range(33)],6)
    oval(white,(.105*sign,.071,.055),(.017,.017,.017),8,5)
    for j in [0,1,2]:
        p=V((sign*.056,.032+j*.047,.106))
        tube(coral,[p,p+V((sign*.056,-.049,.052+(j%2)*.021))],[.023,.001],7)
# Scalloped lip and glowing inside
def shellring(y,z,r,flute):
    return [V((cos(a)*(r+flute*cos(a*8)),y+flute*cos(a*8),z+sin(a)*(r+flute*cos(a*8)))) for a in [-tau*k/32 for k in range(32)]]
rings=[shellring(*row) for row in [
    (.129,.04,.071,.003),(.172,.035,.052,.004),(.214,.04,.054,.005),
    (.245,.045,.067,.006),(.283,.049,.088,.01),(.313,.052,.117,.013),
    (.322,.052,.119,.013),(.327,.052,.106,.013),(.305,.052,.087,.011),
    (.279,.049,.068,.008),(.253,.045,.048,.004)]]
joinrows(rings,[blue,amber,teal,aqua,sky,coral,amber,cream,aqua,blue])
for j in range(8):
    tube(pearl,[rings[k][j*4] for k in range(3,6)],[.002,.005,.003],5)
oval(pearl,(0,.309,.052),(.055,.055,.055),12,7)
oval(white,(-.032,.347,.066),(.016,.016,.016),8,4)
# Braided beaded loop for carrying the conch
hoop(amber,0,-.007,-.012,.057,.008,15,pi*.5)
for a in [-.56,-1,-1.4,-1.82,-2.24,-2.64]:
    oval(pick([coral,pearl,aqua]),(.057*cos(a),-.007,-.012+.057*sin(a)),(.012,.012,.012),7,4)
end()

OUT.parent.mkdir(exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(OUT),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False,export_yup=True)
print('voyage written',OUT)
if 'preview' in sys.argv:
    scene.render.engine='CYCLES';scene.cycles.samples=6
    scene.cycles.use_denoising=True
    scene.render.resolution_x=810
    scene.render.resolution_y=720
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='PNG'
    scene.view_settings.view_transform='Standard'
    scene.world=bpy.data.worlds.new('Sky')
    scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.168,.422,.52,1)
    scene.world.node_tree.nodes.get('Background').inputs[1].default_value=.86
    for x,y,z,power in [(-3,-3,5,395),(3,4,4,450)]:
        bpy.ops.object.light_add(type='AREA',location=(x,y,z))
        light=bpy.context.object
        light.data.energy=power
        light.data.shape='DISK';light.data.size=3.
        light.rotation_euler=(V((0,0,.9))-light.location).to_track_quat('-Z','Y').to_euler()
    bpy.ops.object.camera_add()
    cam=bpy.context.object;scene.camera=cam
    cam.data.type='ORTHO'
    for j,(name,pos,target,scale) in enumerate([
           ('Raft',(3,-10,6.5),(-.72,0,1.5),6.4),
           ('Raft',(-4,-10,5.2),(-.9,0,1.5),6.05),
           ('Bamboo',(1,6,3),(0,0,1.62),4.35),
           ('BambooBundle',(1.4,1.7,1),(0,0,.105),1.79),
           ('BubbleShell',(1,.873,.6),(0,.16,.041),.55)
        ]):
        for part in parts:part.hide_render=(part.name!=name)
        cam.data.ortho_scale=scale
        cam.location=pos
        cam.rotation_euler=(V(target)-cam.location).to_track_quat('-Z','Y').to_euler()
        scene.render.filepath='/tmp/coralvoyage%d.png'%j
        bpy.ops.render.render(write_still=True)
