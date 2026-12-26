"""Create and skin a stylized volleyball athlete, in metres.
Run through Blender in background. Coordinates in this script are game-space
(+Y up, +Z forward); conversion to Blender is made at the data API boundary.
"""
import bpy, bmesh, json, math
from math import pi, sin, cos, sqrt, exp
from mathutils import Vector as V
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
roster=json.loads((ROOT/'art/roster.json').read_text(encoding='utf8'))
assert bpy.app.background
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
sc=bpy.context.scene
sc.unit_settings.system='METRIC'
sc.view_settings.view_transform='Standard'
def b(p): return (p[0],-p[2],p[1])
def link(o): sc.collection.objects.link(o);return o
def mix(x,y,t):return x*(1-t)+y*t
def clamp(t):return min(1,max(0,t))
def smooth(t):
    t=clamp(t)
    return t*t*(3-2*t)
def blend(a,c,t):
    if t>=.99:return c
    if t<=.01:return a
    return {a:1-t,c:t}
def mat(name,color,rough=.65):
    m=bpy.data.materials.new(name)
    c=tuple(((int(color[i:i+2],16)/255+.055)/1.055)**2.4 for i in [0,2,4])+(1,)
    m.diffuse_color=c
    n=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    n.inputs['Base Color'].default_value=c
    n.inputs['Roughness'].default_value=rough
    return m
Skin=mat('Skin','E99D72')
Blush=mat('Blush','DE755B')
Lip=mat('Lip','913F3D')
Ink=mat('Ink','301F2D')
Iris=mat('Iris','975843',.40)
Caramel=mat('Caramel','E7A361',.49)
Petal=mat('Petal','F48475',.63)
Hair=mat('Hair','4D2932',.56)
Sheen=mat('Sheen','763D36',.55)
Top=mat('Top','FFBF11')
Short=mat('Short','112F52')
White=mat('White','FFFAF3')
Trim=mat('Trim','F76E27')
Jewel=mat('Jewel','20CCD6',.32)
Lens=mat('Lens','17406E',.18)
BrowInk=mat('BrowInk','392537',.58)
Accent=mat('Accent','16D5F8',.35)
Gem=mat('Gem','FFB927',.31)

# The segments share the same aligned local axes in the bind pose.
arm=bpy.data.armatures.new('Reef rig')
rig=link(bpy.data.objects.new('Reef',arm))
bpy.context.view_layer.objects.active=rig
bpy.ops.object.mode_set(mode='EDIT')
def bone(name,parent,p,ln=.08):
    o=arm.edit_bones.new(name)
    o.head=b(p)
    o.tail=o.head+V((0,0,ln))
    if parent:o.parent=arm.edit_bones[parent]
    return o
bone('Root',None,(0,0,0))
bone('Pelvis','Root',(0,.99,0),.11)
bone('Spine','Pelvis',(0,1.1,0),.39)
bone('Head','Spine',(0,1.579,.005),.22)
bone('Eyes','Head',(0,1.696,.122),.022)
bone('Brow','Head',(0,1.689,.101),.037)
bone('Mouth','Head',(0,1.631,.131),.012)
# Joint-based controls export to both the editable animation curves and
# GLB. The roster shape keys remain independent of facial animation.
bone('Lid','Head',(0,1.696,.122),.014)
for s,r in [(-1,'R'),(1,'L')]:
    bone('Gaze'+r,'Eyes',(s*.049,1.695,.125),.013)
    bone('Arc'+r,'Brow',(s*.051,1.735,.12),.015)
for label in ('LipCorners','Jaw','Enamel'):
    bone(label,'Mouth',(0,1.631,.131),.013)
bone('Tail','Head',(0,1.807,-.107))
for s,r in [(-1,'R'),(1,'L')]:
    bone('Thigh'+r,'Pelvis',(s*.107,.99,0))
    bone('Shin'+r,'Thigh'+r,(s*.111,.52,.026))
    bone('Foot'+r,'Shin'+r,(s*.111,.086,0))
    bone('Arm'+r,'Spine',(s*.205,1.49,0))
    bone('Fore'+r,'Arm'+r,(s*.32,1.198,0))
    bone('Hand'+r,'Fore'+r,(s*.40,.931,.037))
    # MCP, proximal and distal joints curl separately. The hand stays fully
    # open for a block, cups the ball for a set, and closes for a knuckle shot.
    bone('Knuckle'+r,'Hand'+r,(s*.407,.844,.05),.033)
    bone('Digits'+r,'Knuckle'+r,(s*.403,.805,.05),.026)
    bone('Tips'+r,'Digits'+r,(s*.399,.782,.05),.018)
    bone('Thumb'+r,'Hand'+r,(s*.398,.892,.076),.025)
bpy.ops.object.mode_set(mode='OBJECT')
arm.display_type='STICK'
rig.show_in_front=False

# Per-corner tint is a mask. The runtime multiplies it with each kit's
# swappable palette, retaining warmth, sun flush and local contact shadows.
def mask(position,m,weights):
    x,z,y=position
    x=abs(x);z=-z
    def bell(d,w):return exp(-((d/w)**2))
    if m==Skin:
        if 'Head' in weights and y>1.57:
            # Sun flush on cheekbones and nose, subtle eyelid shadow.
            blush=(.27*bell(x-.073,.035)*bell(y-1.661,.019)+.19*bell(x,.013)*bell(y-1.66,.011))*smooth((z-.046)/.043)
            ao=1-.18*bell(y-1.734,.021)-.18*bell(y-1.59,.013)
            return ao,ao*(1-blush),ao*(1-.72*blush)
        if y>=1.35 and x<.166:
            ao=1-.17*bell(y-1.578,.045)-.075*bell(x-.114,.038)*bell(y-1.501,.076)
        elif x<.155 and y>1.11:
            ao=1-.14*bell(y-1.245,.021)-.08*bell(y-1.108,.017)
        elif x<.195:
            ao=1-.16*bell(y-.836,.043)-.075*bell(y-.034,.018)
        else:
            ao=1-.095*bell(y-.975,.026)
        blush=.18*bell(y-.515,.058)+.14*bell(y-1.2,.061)+.12*bell(y-.055,.053)
        if y<.12:
            # The plantar pads and the two ankle prominences catch the sun.
            blush+=.12*bell(y-.016,.015)*smooth((z-.123)/.035)+.055*bell(y-.085,.018)
            ao*=.93+.07*smooth(y/.05)
        if x>.32 and y<.939:
            # Colour defines the softer palm heel, knuckles and fingertips.
            # Do not displace the hand contact profile used by the ball.
            blush+=.105*bell(y-.839,.014)+.11*bell(y-.808,.008)+.18*smooth((.797-y)/.03)
            blush+=.083*smooth((.405-x)/.019)*bell(y-.879,.052)
            ao*=1-.085*bell(y-.845,.012)
        return ao,ao*(1-blush),ao*(1-.65*blush)
    if m==Iris:
        # Saturated rim with a bright lower reflecting band.
        v=smooth((1.708-y)/.029)
        return .26+.74*v,.28+.72*v,.52+.48*v
    if m==White and 'Eyes' in weights and z<.131:
        # A narrow cool contact shadow under the upper lashes.
        k=smooth((y-1.697)/.021)
        return 1-.22*k,1-.23*k,1-.133*k
    if m==Top:
        if y>1.67:return (1,1,.95)
        if 1.23<y<1.54:
            t=smooth((1.408-y)/.155)
            return 1-.08*t,1-.21*t,1-.15*t
    if m==Short and .77<y<1.11:
        t=smooth((y-.80)/.27)
        return .71+.29*t,.72+.28*t,.81+.19*t
    if m==Hair:
        t=smooth((y-1.57)/.27)
        # A subtle band of skylight follows the curve of the crown.
        arc=.061*bell(y-1.815+.32*x,.017)
        return .56+.44*t,.62+.38*t+arc,.79+.21*t+arc
    if m==Sheen:
        lift=smooth((y-1.61)/.225)
        return .91+.09*lift,.72+.28*lift,.81+.19*lift
    return (1,1,1)

# Sculpt on a shared skeleton. A single continuous field across skin, seams,
# logos and cloth keeps all interchangeable garments fitted. The resting hand, forearm,
# knee, floor contact and bone pivots are fixed across the roster.
def figure(profile,co,weights,material):
    x,nz,y=co
    z=-nz
    a=abs(x)
    s=1 if x>0 else -1
    j=profile-1
    def bell(center,width):return exp(-((y-center)/width)**2)
    bname=max(weights,key=weights.get)
    if y>1.57 and bname in ('Eyes','Brow','Mouth','Head','Tail','Lid','GazeL','GazeR','ArcL','ArcR','LipCorners','Jaw','Enamel'):
        if 'Lid' in weights or bname in ('Eyes','GazeL','GazeR'):
            # Individual eye apertures and tilt, including the lash and iris.
            dx=a-.05
            y=1.696+(y-1.696)*(.82,1.04,.84,.85,.79,1.06,.94)[j]+dx*(.15,-.05,.11,.18,.08,-.08,.085)[j]
            ka=(1.06,.98,1.08,1.04,1.03,1.013,1.08)[j]
            z-=.4*dx*(ka-1)
            x=s*(.05+ka*dx)
        elif material==BrowInk:
            y+=(-.002,.002,-.001,-.0015,.0004,.0012,.0019)[j]+(a-.05)*(.17,-.03,.12,.17,.1,-.06,.18)[j]
            y+=((1.739-y)*(-.17,.1,.31,-.11,.19,.19,-.15)[j])
        elif bname in ('Mouth','Jaw','Enamel','LipCorners'):
            x*=(1.08,.97,.88,1.06,.90,1.03,1.11)[j]
            y=1.631+(y-1.631)*(.94,1.03,.86,.91,.875,1.08,1.04)[j]+(.001,.002,.001,.0037,-.0011,-.001,.0005)[j]*s*(a/.036)**2
            z+=(-.001,0,.002,-.0009,.0009,-.0004,-.0014)[j]*(a/.036)**2
        elif material in (Skin,Blush):
            # Strong mandibular angle, full cheekbones, and a tapered oval.
            x*=1+(.127,.026,-.065,.084,-.055,.013,.085)[j]*bell(1.613,.037)+(.024,.022,-.008,.009,-.012,.041,.028)[j]*bell(1.656,.024)
            y+=(.001,.004,-.004,-.003,-.006,.005,-.002)[j]*bell(1.60,.018)
            if z>.129:
                x*= (1.20,.89,.93,1.06,.97,.871,1.27)[j]
                z+= (.001,-.002,.0006,.0015,.002,-.0023,.0002)[j]
    elif bname.startswith('Arm') or bname.startswith('Fore'):
        if y>1.232:
            value=(.23,-.128,-.057,.183,.145,-.094,.096)[j]*smooth((y-1.232)/.074)
            center=.205+.39*(1.49-y)
            # Independent outward deltoid and anterior biceps contours.
            x+=s*value*((a-center)*(.72+.35*bell(1.46,.07))+.017*bell(1.47,.1))
            z+=value*z*(.82+.41*bell(1.327,.05)+.32*bell(1.472,.049))
    elif y>1.07 and a<.255:
        waist=bell(1.167,.13)
        chest=bell(1.417,.145)
        neck=bell(1.548,.064)
        w=waist*(.115,-.085,-.069,.053,.091,-.075,.022)[j]+chest*(.087,-.067,-.035,.063,.079,-.057,.022)[j]+neck*(.054,-.037,0,.028,.047,-.027,.035)[j]
        conserve=1-smooth((y-1.515)/.068)
        x*=1+w*conserve
        z*=1+w*conserve*.79
    elif .54<y<=1.07 and a<.25:
        t=smooth((y-.56)/.142)
        q=(.092,-.063,-.025,.073,.062,-.047,.038)[j]*t
        x*=1+q*(.77+.26*bell(.693,.121))
        z*=1+q*(1.42+.37*bell(.667,.077)-.87*smooth((y-.87)/.2))
    elif .16<y<.484:
        q=(.16,-.10,-.048,.121,.073,-.085,.038)[j]*bell(.329,.085)
        x+=q*(x-.111*s)
        z+=q*(z+.017)
    return (x,-z,y)

def sculpt(mesh,o):
    for k,hero in enumerate(roster[1:],1):
        if mesh.name==hero['key']:
            for i,point in enumerate(mesh.verts):
                if 'Spine' in mesh.w[i]:
                    o.data.vertices[i].co=figure(k,point,mesh.w[i],Top)
            o.data.update()
            return
    if mesh.name not in ('Body','Seven','Three','LongJersey','TrainingShort','Band','Visor'):return
    materials=[None]*len(mesh.verts)
    for face,idx in zip(mesh.polys,mesh.indices):
        for vi in face:materials[vi]=mesh.slots[idx]
    o.shape_key_add(name='Basis')
    for k,hero in enumerate(roster[1:],1):
        key=o.shape_key_add(name=hero['key'],from_mix=False)
        key.value=0
        for i,pt in enumerate(mesh.verts):
            if mesh.name in ('Band','Visor'):
                x,nz,y=pt
                # Allow clearance over the raised cornrows. The other
                # haircuts tuck their side locks over the band.
                if k==1:
                    x*=1.132
                    nz+=.026 if nz>.005 else -.028
                key.data[i].co=(x,nz,y)
            else:
                key.data[i].co=figure(k,pt,mesh.w[i],materials[i])
    o.active_shape_key_index=0

# Each object contains an independent garment or a single surface family.
class Mesh:
    def __init__(self,name):
        self.name=name
        self.verts=[]; self.polys=[]; self.indices=[]; self.slots=[];self.w=[];self.detail={}
    def vert(self,p,w):
        self.w.append(w if isinstance(w,dict) else {w:1.0})
        self.verts.append(b(p))
        return len(self.w)-1
    def slot(self,mat):
        if mat not in self.slots:self.slots.append(mat)
        return self.slots.index(mat)
    def face(self,poly,mat):
        self.indices.append(self.slot(mat));self.polys.append(poly)
    def finish(self):
        data=bpy.data.meshes.new(self.name)
        data.from_pydata(self.verts,[],self.polys)
        for m in self.slots:data.materials.append(m)
        for poly,i in zip(data.polygons,self.indices):
            poly.material_index=i
            poly.use_smooth=self.name not in ('Seven','Three')
        bm=bmesh.new();bm.from_mesh(data)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        bm.to_mesh(data);bm.free()
        data.update()
        shades=data.color_attributes.new(name='Sunlight',type='FLOAT_COLOR',domain='CORNER')
        for poly in data.polygons:
            tint=self.slots[poly.material_index]
            for li in poly.loop_indices:
                vi=data.loops[li].vertex_index
                shades.data[li].color=(*self.detail.get(vi,mask(self.verts[vi],tint,self.w[vi])),1)
        o=link(bpy.data.objects.new(self.name,data));o.parent=rig
        for n in arm.bones:o.vertex_groups.new(name=n.name)
        for i,weights in enumerate(self.w):
            assert 0 < len(weights) <= 4 and abs(sum(weights.values())-1) < 1e-5
            for name,v in weights.items():o.vertex_groups[name].add([i],v,'REPLACE')
        sculpt(self,o)
        mod=o.modifiers.new('Sport skin','ARMATURE');mod.object=rig
        print(self.name, len(data.vertices), sum(len(f.vertices)-2 for f in data.polygons))
        return o

def tube(rows,material,w,n=16,closed=False):
    # rows can be pre-built ring coordinates, w and material may vary by ring.
    prev=None;M=material; rows=list(rows)
    for i,row in enumerate(rows):
        M=material(i) if callable(material) else material
        idx=[mesh.vert(p,w(i,p) if callable(w) else w) for p in row]
        if i==0:first=idx
        if prev:
            for j in range(n):mesh.face((prev[j-1],prev[j],idx[j],idx[j-1]),M)
        prev=idx
    if closed:
        for j in range(n):mesh.face((prev[j-1],prev[j],first[j],first[j-1]),M)
    else:
        for ids,m in [(first,material(0) if callable(material) else material),(idx,M)]:
            for j in range(1,n-1):mesh.face((ids[0],ids[j],ids[j+1]),m)
def loft(profile,m,w,n=20,warp=None):
    rings=[]
    for i,(y,rx,rz,x,z) in enumerate(profile):
        ring=[]
        for j in range(n):
            a=2*pi*j/n
            p=(x+rx*sin(a),y,z+rz*cos(a))
            ring.append(warp(p,i,a) if warp else p)
        rings.append(ring)
    tube(rings,m,w,n)
def egg(p,rad,m,w,n=12,k=8,angle=0):
    x,y,z=p;rx,ry,rz=rad
    rings=[]
    for i in range(k+1):
        q=mix(-1.48,1.48,i/k)
        ring=[]
        for j in range(n):
            a=j*2*pi/n;u=rx*cos(q)*sin(a);v=rz*cos(q)*cos(a)
            ring.append((x+u*cos(angle)+v*sin(angle),y+ry*sin(q),z+v*cos(angle)-u*sin(angle)))
        rings.append(ring)
    tube(rings,m,w,n)
def stroke(items,m,w,n=8,aspect=1,guide=(1,0,0),curve=False):

    if len(items)>4 and (curve or m in (Hair, Sheen, Top, Ink)):
        # Interpolating splines retain the sculpted locks and their variable taper.
        keys=[V(k) for k in items]
        out=[]
        for j in range(len(keys)-1):
            a,b,c,d=keys[max(j-1,0)],keys[j],keys[j+1],keys[min(j+2,len(keys)-1)]
            out.extend((b,(-a+9*b+9*c-d)/16))
        items=out+[keys[-1]]
    cp=[V(t[:3]) for t in items]
    rows=[];right=V(guide)
    for j,p in enumerate(cp):
        axis=(cp[min(j+1,len(cp)-1)]-cp[max(j-1,0)]).normalized()
        u=axis.cross(right)
        if u.length<.001:u=axis.cross(V((0,0,1)))
        u.normalize(); right=u.cross(axis)
        r=items[j][3]
        rows.append([p+r*(right*cos(k*2*pi/n)+aspect*u*sin(k*2*pi/n)) for k in range(n)])
    tube(rows,m,w,n)

def back(i,p):return blend('Pelvis','Spine',smooth((p[1]-1.01)/.19))
def legW(r,y,z=0):
    if y>.88:return blend('Thigh'+r,'Pelvis',smooth((y-.88)/.15))
    if y>.38:
        # Keep the kneecap broad through compression. The back of the knee
        # folds on a narrower band than the front.
        half=.041+.067*smooth((z+.04)/.12)
        return blend('Shin'+r,'Thigh'+r,smooth(.5+(y-.52)/(2*half)))
    return blend('Foot'+r,'Shin'+r,smooth((y-.05)/.09))
def armW(r,y,x=.205,z=0):
    if y>1.35:
        # The exterior deltoid follows the humerus, while its inner edge
        # shares rotation with the shoulder socket.
        pull=smooth((y-1.415)/.128)
        return blend('Arm'+r,'Spine',(.07+.24*smooth((.244-abs(x))/.106))*pull)
    if y>1.04:
        half=.052+.046*smooth((.045-z)/.085)
        return blend('Fore'+r,'Arm'+r,smooth(.5+(y-1.198)/(2*half)))
    return blend('Hand'+r,'Fore'+r,smooth((y-.894)/.076))
mesh=Mesh('Body')
# Tailored bodice, independent shoulder straps, contoured waist.
loft([(1.012,.167,.119,0,-.008),(1.066,.169,.12,0,-.006),(1.114,.154,.111,0,0),
      (1.172,.136,.101,0,0),(1.211,.137,.097,0,0),(1.251,.143,.102,0,0),(1.29,.154,.108,0,0),
      (1.32,.153,.095,0,0)],Skin,back,28)
# Jersey body with a contoured neckline. The top piping is part of the
# same surface, so it cannot float away when the spine twists.
def neckline(p,i,a):
    y=p[1]
    lower=(.054*max(0,cos(a))**4+.014*max(0,-cos(a))**3+.027*sin(a)**8)
    return p[0],y-lower*smooth((i-7)/3),p[2]
loft([(1.247,.147,.105,0,0),(1.251,.15,.107,0,0),(1.266,.155,.109,0,0),(1.271,.156,.11,0,0),
      (1.31,.168,.121,0,.009),(1.339,.176,.135,0,.016),(1.376,.178,.14,0,.019),
      (1.409,.178,.136,0,.016),(1.444,.174,.124,0,.012),(1.478,.175,.111,0,.005),
      (1.493,.169,.102,0,.003),(1.498,.168,.101,0,.003),(1.499,.163,.097,0,.003)],
     lambda i: Short if i<3 else White if i in (3,11,12) else Top,'Spine',40,neckline)
loft([(1.356,.15,.095,0,0),(1.433,.158,.094,0,.004),(1.457,.183,.094,0,.001),
      (1.477,.209,.094,0,0),(1.496,.228,.092,0,0),(1.513,.227,.086,0,0),
      (1.525,.209,.08,0,0),(1.536,.182,.077,0,0),(1.546,.129,.071,0,0),
      (1.554,.091,.066,0,0),(1.568,.064,.061,0,0),(1.584,.056,.056,0,0),
      (1.609,.055,.053,0,.006),(1.641,.059,.058,0,.012)],
      Skin,lambda i,p:blend('Spine','Head',smooth((p[1]-1.55)/.077)),36)
for s in (-1,1):
    # Racer-back straps with knitted inlay. The material break follows
    # the same curve over the whole shoulder.
    path=[
      (.101,1.405,.095,.037),(.102,1.44,.112,.037),(.103,1.46,.109,.037),
      (.105,1.483,.098,.035),(.106,1.508,.084,.034),(.109,1.533,.064,.034),
      (.112,1.547,.04,.033),(.112,1.554,.019,.033),(.111,1.556,-.009,.033),
      (.108,1.552,-.034,.033),(.102,1.537,-.062,.033),(.093,1.507,-.087,.035),
      (.084,1.475,-.10,.038),(.078,1.442,-.092,.039)]
    rings=[]
    for i,(x,y,z,d) in enumerate(path):
        prev=path[max(0,i-1)]
        following=path[min(len(path)-1,i+1)]
        normal=V((0,prev[2]-following[2],following[1]-prev[1])).normalized()
        rings.append([V((s*(x+a*d),y,z))+normal*(depth-.003*a*a+.014*max(-a,0)*smooth((i-1)/4)*smooth((13-i)/3))
                     for a,depth in [(-1,-.007),(-1,.001),(-.90,.004),(-.73,.005),
                                     (.66,.005),(.79,.005),(.93,.004),(1,.001),(1,-.007)]])
    base=len(mesh.indices)
    tube(rings,Top,'Spine',9)
    for i in range(len(rings)-1):
        for j,material in [(2,White),(3,White),(5,Trim),(6,White),(7,White)]:
            mesh.indices[base+9*i+j]=mesh.slot(material)
    # Diagonal contrast panel along each side seam.
    rows=[]
    for y,rx,rz,z,a,width in [
         (1.269,.155,.11,0,.47,.005),(1.296,.165,.117,.006,.75,.153),
         (1.314,.170,.123,.01,.93,.256),(1.339,.176,.135,.016,1.133,.31),
         (1.376,.178,.14,.019,1.31,.266),(1.41,.178,.136,.016,1.39,.192),
         (1.454,.174,.121,.012,1.445,.054),(1.46,.173,.119,.011,1.48,.01)]:
        rows.append([(s*(rx+.003*depth)*sin(a+width*u),y,z+(rz+.003*depth)*cos(a+width*u))
                     for u,depth in [(-1,1),(-.66,1),(-.51,1),(.11,1.22),(.54,1.22),(1,1),(1,-2.6),(.1,-2.6),(-1,-2.6)]])
    base=len(mesh.indices)
    tube(rows,Trim,'Spine',9)
    for i in range(len(rows)-1):
        mesh.indices[base+9*i+1]=mesh.slot(White)
        mesh.indices[base+9*i+2]=mesh.slot(Top)
# Screen-printed seven. The surface hugs the ribcage through every profile loop.
def badge(rows):
    frames=[]
    for y,z,x0,x1 in rows:
        row=[]
        for x,d in ((x0,0),((x0+x1)/2,0),(x1,0),(x1,.011),((x0+x1)/2,.011),(x0,.011)):
            row.append((x,y,z+.39*x*x+d-.005*smooth((1.344-y)/.038)))
        frames.append(row)
    tube(frames,Short,'Spine',6)
# One continuous shorts shell. Separate leg loops meet at a shared crotch seam.
def shorts():
    last={};seam={}
    for s,r in [(-1,'R'),(1,'L')]:
        prev=None
        for i,(y,u,v,x,z) in enumerate([
                (.813,.107,.122,.109,.002),(.82,.108,.124,.109,.002),(.837,.11,.126,.109,-.001),
                (.847,.112,.13,.107,-.004),(.888,.114,.138,.103,-.01),(.923,.114,.137,.101,-.015)]):
            row=[]
            for j in range(24):
                a=-pi/3+j*pi/12
                x0=s*(x+u*sin(a))
                z0=z+v*cos(a)
                y0=y+.041*max(0,sin(a))**4*clamp(1-i/5)
                if i==5:
                    if j==0 or j>=20:
                        if j not in seam:
                            seam[j]=mesh.vert((0,y+(.006 if j==0 or j==20 else 0),z+{0:.097,20:-.11,21:-.055,22:0,23:.05}[j]),'Pelvis')
                        row.append(seam[j]);continue
                    a2=pi*j/20
                    x0=mix(x0,s*.213*sin(a2),.4)
                    z0=mix(z0,z+.135*cos(a2),.38)
                row.append(mesh.vert((x0,y0,z0),legW(r,y0)))
            if prev:
                for j in range(24):mesh.face((prev[j-1],prev[j],row[j],row[j-1]),White if i==2 else Top if i==3 else Short)
            else:
                for j in range(1,23):mesh.face((row[0],row[j],row[j+1]),Short)
            prev=row
        last[s]=prev
    prev=last[1][:21]+last[-1][19:0:-1]
    for y,u,v,z,m in [(.954,.213,.145,-.018,Short),(.99,.208,.143,-.018,Short),(1.046,.191,.134,-.011,Short),
                  (1.079,.177,.125,-.004,Short),(1.085,.175,.124,-.004,White),(1.106,.165,.12,0,Top),(1.114,.16,.115,0,Top)]:
        row=[]
        for j in range(40):
            a=j*pi/20
            p=(u*sin(a),y,z+v*cos(a))
            row.append(mesh.vert(p,back(0,p)))
        for j in range(40):
            stripe=Trim if m==Top and y==1.106 and j in (2,39) else m
            # Two narrow reflective inlays ascend the outside hip.
            seam=min((j-.5)%20,20-(j-.5)%20)
            if .954<=y<=1.079 and seam==9.5: stripe=Trim
            mesh.face((prev[j-1],prev[j],row[j],row[j-1]),stripe)
        prev=row
    for j in range(1,39):mesh.face((row[0],row[j],row[j+1]),Top)
shorts()

# Surface samples shared by the deltoid and all short sleeves. The sleeve
# uses the exact skin weights and an outward displacement, giving arm
# rotation the same distribution as its underlying surface.
upper=[
  (1.354,.059,.065,.257,.005),(1.362,.059,.065,.254,.005),
  (1.371,.059,.065,.25,.004),(1.39,.06,.064,.242,.001),(1.409,.063,.067,.236,.001),
  (1.433,.07,.071,.227,.001),(1.454,.076,.075,.216,.001),
  (1.482,.079,.077,.205,0),(1.504,.073,.072,.198,0),
  (1.522,.066,.065,.192,0),(1.536,.054,.054,.187,0),
  (1.548,.037,.041,.187,0),(1.554,.014,.024,.184,0)]
for s,r in [(-1,'R'),(1,'L')]:
    w=lambda i,p:legW(r,p[1],p[2])
    # One surface runs from the heel pad and medial arch through the heel
    # cord, ankle bones, and both heads of the calf. Coordinates are relative
    # to the same ankle joint used to probe the sand in the runtime.
    N=24
    sections=[]
    for h,backZ,frontZ,heel,waist,ball in [
       (.000,-.046,.149,.031,.031,.046),(.003,-.054,.155,.037,.033,.052),
       (.009,-.059,.161,.041,.036,.058),(.018,-.064,.163,.043,.038,.061),
       (.026,-.065,.161,.044,.039,.059),(.033,-.065,.151,.045,.041,.056),
       (.043,-.064,.13,.044,.042,.05),(.051,-.061,.105,.042,.043,.047),
       (.062,-.058,.082,.041,.043,.042),(.075,-.054,.057,.038,.041,.039),
       (.086,-.051,.046,.037,.041,.038),(.099,-.047,.041,.036,.038,.037),
       (.112,-.044,.038,.036,.035,.036),(.127,-.043,.037,.036,.035,.036),
       (.141,-.042,.038,.037,.037,.037)]:
        rim=[]
        for j in range(N):
            a=j*2*pi/N
            v=sin(a)*s
            fore=smooth((.078-h)/.05)
            t=(cos(a)+1)/2
            front=smooth((t-.52)/.31)
            # Stockier on the lateral edge, curved in under the navicular.
            z=mix(backZ,frontZ,t)-.012*fore*front*max(v,0)
            w0=mix(heel,waist,smooth((t-.14)/.33))
            width=mix(w0,ball,front)
            arch=exp(-((z-.043)/.043)**2)*fore
            x=.111+width*math.copysign(abs(v)**(1-.42*fore),v)
            x+=fore*(.005*(1-front)-.0085*front)+arch*.008*max(0,-v)
            x+=.005*exp(-((h-(.081 if v>0 else .091))/.013)**2)*v**5
            y=h+arch*(.015-.008*v)*smooth((.046-h)/.036)
            # Broad Achilles tendon tapers toward the heel.
            z-=.003*max(0,-cos(a))**9*exp(-((h-.109)/.042)**2)
            rim.append((s*x,y,z))
        sections.append(rim)
    for y,u,v,x,z in [
       (.155,.038,.040,.111,-.002),(.207,.042,.052,.111,-.007),(.257,.053,.068,.114,-.011),(.299,.062,.079,.118,-.013),
       (.336,.068,.081,.119,-.012),(.38,.07,.08,.119,-.003),(.433,.063,.067,.116,.012),
       (.458,.059,.062,.114,.018),(.482,.058,.062,.112,.022),(.497,.061,.066,.111,.026),
       (.507,.063,.069,.111,.026),(.52,.065,.071,.111,.027),(.534,.065,.069,.111,.027),
       (.552,.064,.066,.112,.026),(.576,.068,.071,.112,.025),(.608,.076,.081,.112,.023),
       (.644,.082,.088,.112,.023),(.698,.091,.099,.112,.017),
       (.742,.097,.106,.112,.012),(.816,.104,.115,.109,.002),(.864,.094,.096,.107,-.01),(.89,.08,.074,.107,-.01)]:
        row=[]
        for j in range(N):
            a=2*pi*j/N
            # Lateral gastrocnemius peaks slightly higher than the medial.
            t=sin(a)*s
            fullness=exp(-((y-.344-.022*t)/.072)**2)
            ridge=max(0,-cos(a))**3
            b0=(.006*fullness*(.55+abs(t))+.002*exp(-((y-.204)/.071)**2))*ridge
            row.append((x*s+u*sin(a),y,z+v*cos(a)-b0))
        sections.append(row)
    # Connect matching lateral and medial samples under the arch instead
    # of triangulating the entire sole from the toes to the heel.
    base=len(mesh.verts)
    first=len(mesh.polys)
    tube(sections,Skin,w,N)
    cap=first+N*(len(sections)-1)
    del mesh.polys[cap:cap+N-2]
    del mesh.indices[cap:cap+N-2]
    for j in range(N//2):
        mesh.face(tuple(dict.fromkeys(base+i%N for i in (j,j+1,-j-1,-j))),Skin)
    stroke([(s*.216,.864,.001,.003),(s*.219,.89,-.006,.008),(s*.215,.94,-.017,.01),
            (s*.207,.993,-.02,.011),(s*.189,1.04,-.02,.009),(s*.172,1.079,-.01,.004)],Top,w,8,1,(0,0,1))
    # Low-profile woven anklet on the take-off leg.
    if s<0:
        loft([(.139,.0395,.044,-.111,-.003),(.143,.041,.045,-.111,-.003),
              (.149,.041,.045,-.111,-.003),(.153,.04,.044,-.111,-.003)],
            lambda i:Top if i==2 else Jewel,w,16)
    # Five independent pads with tapered metatarsal roots, joint creases
    # and subtly tinted nail beds. The longest toe remains 204 mm ahead
    # of the ankle centre, preserving the diving and launch clearance.
    for j,(x,radius,start,end,height) in enumerate([
        (.065,.0146,.132,.204,.0155),(.09,.0118,.135,.202,.014),
        (.112,.0105,.133,.193,.0128),(.132,.0096,.13,.182,.0118),
        (.15,.0092,.126,.168,.0102)]):
        rows=[]
        for t,r0,pad in [(0,.64,.003),(.22,1.06,.002),(.37,1.01,.001),
                         (.50,.9,.002),(.63,.90,.0003),(.76,.97,0),
                         (.86,.93,.0007),(.93,.76,.001),(.985,.4,.002),(1,.15,.002)]:
            loop=[]
            for a in [k*pi/6 for k in range(12)]:
                dx=mix((.106-x)*.19,0,smooth(t/.56))+(j-2)*.0007*t
                y=height*(1+r0*sin(a))+pad
                loop.append((s*(x+dx+radius*r0*cos(a)),y,mix(start,end,t)))
            rows.append(loop)
        startVertex=len(mesh.verts)
        tube(rows,Skin,'Foot'+r,12)
        for k in [5,6,7]:
            for m in [2,3,4]:
                mesh.detail[startVertex+12*k+m]=(1,.838,.95)
    # One uninterrupted surface from the knuckle bed across the wrist
    # up to the deltoid. Paired rings around the elbow keep the point of the
    # olecranon visible while the inner forearm closes against the biceps.
    w=lambda i,p:armW(r,p[1],p[0],p[2])
    loft([(y,u,v,x*s,z) for y,u,v,x,z in [
      (.839,.015,.038,.405,.050),(.850,.020,.044,.408,.05),(.877,.023,.046,.410,.050),
      (.891,.024,.043,.407,.047),(.907,.025,.038,.405,.044),(.92,.026,.034,.403,.04),
      (.931,.028,.033,.4,.037),(.944,.030,.034,.397,.035),(.976,.033,.037,.387,.031),
      (1.015,.040,.044,.375,.026),(1.043,.046,.047,.367,.023),(1.087,.053,.054,.353,.016),
      (1.116,.054,.056,.346,.011),(1.144,.052,.054,.337,.006),
      (1.165,.048,.051,.33,.003),(1.181,.045,.049,.325,.000),
      (1.19,.045,.048,.322,-.001),(1.198,.045,.049,.32,-.003),
      (1.209,.045,.047,.316,-.002),(1.226,.046,.048,.309,-.001),
      (1.252,.051,.055,.298,.001),(1.296,.058,.061,.28,.005),
      (1.323,.059,.064,.269,.007),*upper]],Skin,w,20)
    loft([(y,xr,zr,s*x,z) for y,xr,zr,x,z in [(.948,.034,.039,.396,.035),(.955,.036,.041,.394,.034),
          (.964,.037,.042,.391,.033),(.969,.038,.042,.389,.032),(.985,.04,.044,.384,.03),
          (.992,.041,.045,.382,.028)]],lambda i:White if i in (1,5) else Short if i==3 else Top,w,18)
    H='Hand'+r
    # Each player's four fingers share joint controls, leaving the thumb
    # independent. Slightly offset flexion creases avoid a uniform hinge.
    K,D,T,A=(n+r for n in ['Knuckle','Digits','Tips','Thumb'])
    for j in range(4):
        z=.085-.022*j
        d=[.014,.003,-.007,-.018][j]
        tip=[.765,.758,.764,.777][j]
        crease=.805+max(0,tip-.764)*.53
        distal=.782+max(0,tip-.764)*.75
        finger=[
            (.409,.86,0,.012,H),(.407,.850,.035,.012,blend(H,K,.18)),
            (.406,.844,.06,.0116,blend(H,K,.55)),(.405,.835,.15,.0113,K),
            (.404,crease+.009,.37,.0108,K),(.403,crease,.48,.0111,blend(K,D,.5)),
            (.402,crease-.008,.60,.0102,D),(.4,distal+.005,.73,.0097,D),
            (.399,distal,.79,.0096,blend(D,T,.5)),(.397,distal-.005,.85,.0095,T),
            (.394,tip+.007,1,.009,T),(.392,tip+.003,1.05,.006,T),(.391,tip,1.08,.003,T)]
        stroke([(s*x,y,z+f*d,width) for x,y,f,width,_ in finger],
               Skin,lambda i,p:finger[i][-1],8,1,(0,0,1))
    stroke([(s*.409,.898,.057,.016),(s*.395,.888,.079,.017),(s*.388,.872,.099,.015),
            (s*.382,.860,.116,.013),(s*.382,.841,.128,.011),(s*.382,.837,.129,.006)],
           Skin,lambda i,p:blend(H,A,[0,.45,.92,1,1,1][i]),9)
# Shallow domes for the white, limbal ring, iris, pupil and catchlights.
# All layers share a curved facial surface. Iris travel is tangent to it.
def eye_z(x,y):
    a=(abs(x)-.05)/.034
    b=(y-1.695)/.023
    return .012+.121*sqrt(1-(x/.119)**2)+.0057*(1-a*a-b*b)

def lens(s,bone,tint,x0,y0,rx,ry,depth,n=22,almond=False,glint=False):
    def point(u,v):
        x=s*x0+rx*u
        if almond:v*=max(.001,1-u*u)**.19*(1 if v>0 else .88)
        y=y0+ry*v-.0017*((abs(x)-.05)/.034)
        z=eye_z(x,y)+depth
        if glint:z+=.24*(.049-abs(x))
        return (x,y,z)
    rows=[]
    for fraction,h in [(.05,-.002),(1,-.0012),(1,0),(.881,.00029),(.576,.0006),(.11,.00074)]:
        row=[]
        for j in range(n):
            a=2*pi*j/n
            x,y,z=point(fraction*cos(a),fraction*sin(a))
            row.append((x,y,z+h))
        rows.append(row)
    start=len(mesh.verts)
    tube(rows,tint,bone,n)
    if tint==Iris:
        for idx in range(start,len(mesh.verts)):
            y=mesh.verts[idx][2]
            k=smooth((1.707-y)/.026)
            rim=(.6,.42,.44,.81,1,.74)[(idx-start)//n]
            mesh.detail[idx]=(rim*(.33+.67*k),rim*(.24+.76*k),rim*(.38+.62*k))

def eyes(s):
    r='L' if s>0 else 'R'
    gaze='Gaze'+r
    lens(s,'Eyes',White,.05,1.695,.033,.0217,0,28,True)
    lens(s,gaze,Ink,.049,1.695,.0168,.0188,.00165)
    lens(s,gaze,Iris,.049,1.694,.0151,.0169,.00308)
    lens(s,gaze,Ink,.049,1.697,.0097,.0126,.00431,20)
    # The key light moves with the iris but slides slightly across the
    # cornea. A cooler lower reflection keeps the pupils dark and legible.
    glint={gaze:.81,'Eyes':.19}
    lens(s,glint,White,.049-s*.0057,1.703,.0044,.0048,.0062,12,False,True)
    lens(s,gaze,White,.049+s*.0045,1.688,.002,.0022,.0058,10)
    line=[]
    for i in range(9):
        a=3.94+i*.196
        x=s*(.049+.011*cos(a))
        y=1.694+.0144*sin(a)
        line.append((x,y,eye_z(x,y)+.00462,.0002+.0013*sin(pi*i/8)))
    stroke(line,Caramel,gaze,6,.6,(0,1,0))
    # Upper lash has fixed outer canthi. Its centre follows the moving lid
    # even when the eye is completely closed, preserving the lash thickness.
    def lid(i,p):
        u=min(1,abs((abs(p[0])-.05)/.033))
        weight=(1-u*u)**.69
        return {'Lid':.003+.994*weight,'Head':.997-.994*weight}
    arc=[]
    for i in range(17):
        u=-cos(pi*i/16)
        x=s*(.05+.033*u)
        y=1.695+.0214*(1-u*u)**.69-.0017*u
        arc.append((x,y,eye_z(x,1.695)+.002,.0004+(.0031+.00108*u)*sin(pi*i/16)**.39))
    stroke(arc,Ink,lid,7,.86,(0,1,0))
    for j in range(2):
        stroke([(s*.072,1.707+.003*j,.118,.0032),(s*.081,1.708+.004*j,.11,.0027),
                (s*(.091-.005*j),1.713+.001*j,.102,.0004)],Ink,
               {'Lid':.666,'Head':.334},7,.86,(0,1,0))
    stroke([(s*.084,1.696,.101,.0014),(s*.08,1.689,.106,.0012),
            (s*.074,1.683,.111,.0003)],BrowInk,'Eyes',5,.81,(0,1,0))
    # The full arch follows its own pivot. The heavier inside edge moves
    # upward for worry and down toward the bridge on a hard strike.
    stroke([(s*.022,1.732,.134,.001),(s*.029,1.734,.133,.0044),
            (s*.048,1.739,.125,.0053),(s*.064,1.74,.118,.0045),
            (s*.074,1.737,.11,.0033),(s*.089,1.728,.096,.0005)],BrowInk,
           'Arc'+r,9,.65,(0,1,0),curve=True)

# Sculpted cheeks, brow ridge and tapered chin. Face details follow the ellipsoid.
H='Head'
loft([(1.585,.019,.027,0,.055),(1.594,.043,.05,0,.052),(1.61,.065,.074,0,.044),
      (1.63,.087,.094,0,.031),(1.663,.111,.114,0,.016),(1.69,.119,.121,0,.01),
      (1.721,.121,.124,0,.008),(1.759,.12,.122,0,.006),(1.792,.113,.115,0,.004),
      (1.826,.092,.101,0,0),(1.848,.057,.063,0,0),(1.86,.02,.024,0,0)],Skin,H,32)
for s in (-1,1):
    egg((s*.117,1.68,.005),(.023,.037,.022),Skin,H)
    egg((s*.128,1.679,.021),(.01,.02,.005),Blush,H,8,6,s*.43)
    egg((s*.128,1.65,.014),(.011,.012,.011),Jewel,H,10,6)
    eyes(s)
    # Subtle sun-kissed cheek marks
    for j in range(3):
        x=.064+j*.008
        z=.016+.114*sqrt(1-(x/.111)**2)
        egg((s*x,1.663-.002*(j%2),z+.001),(.0022,.002,.0016),Blush,H,7,5,s*.65)
loft([(1.655,.004,.005,0,.129),(1.658,.010,.011,0,.131),(1.662,.011,.013,0,.132),
      (1.665,.01,.013,0,.132),(1.67,.008,.01,0,.131),(1.691,.005,.005,0,.128)],Skin,H,14)
# Mouth strips are laid on a common curved surface. Blending between the
# centre of the upper lip, jaw and corners permits a closed frown as well
# as a full open laugh. Enamel retracts behind the lips during closure.
def lip_patch(tint,width,edges,advance,visible=False):
    rows=[]
    for j in range(25):
        t=j/12-1
        u=t*width
        c=u*u
        v0,v1=edges(t)
        ring=[]
        for v,h in [(v0,-.0017),(v0,0),(.5*(v0+v1),.00018),(v1,0),(v1,-.0017)]:
            y=1.631+.009*c+(.006-.016*v)*(1-c)+.00146*(1-2*v)
            z=.130+.0007*(1-c)-.00765*c-.00258*v*(1-c)+advance+h
            ring.append((u*.0345,y,z))
        rows.append(ring)
    def lip_weight(i,p):
        c=(p[0]/.0345)**2
        v=(1.631+.009*c+.006*(1-c)+.00146-p[1])/(.016*(1-c)+.00292)
        v=clamp(v)
        weights={'LipCorners':c,'Jaw':v*(1-c),'Enamel' if visible else 'Mouth':(1-v)*(1-c)}
        return {k:w for k,w in weights.items() if w>1e-8}
    tube(rows,tint,lip_weight,5)
lip_patch(Lip,1,lambda t:(0,1),0)
lip_patch(Ink,.946,lambda t:(.119+.14*t*t,.92-.23*t*t),.00055)
lip_patch(White,.905,lambda t:(.073+.04*t*t,.486-.19*t*t),.00145,True)
lip_patch(Petal,.597,lambda t:(.682+.158*t*t,.922-.072*t*t),.00147,True)
lip_patch(Petal,.55,lambda t:(1.015,1.157-.137*t*t),-.00032)

# Hairline rises at front and dips to the nape at the back.
rings=[]
for i in range(15):
    row=[]
    for j in range(40):
        a=2*pi*j/40
        low=1.706+.078*cos(a)-.012*sin(3*a)+.009*cos(4*a)
        theta=mix(math.asin((low-1.718)/.157),1.50,i/14)
        row.append((.136*sin(a)*cos(theta),1.718+.157*sin(theta),-.009+.157*cos(a)*cos(theta)))
    rings.append(row)
tube(rings,Hair,H,40)
mesh.finish()
mesh=Mesh('Wave')
# Wave crest on the front
for dy,c in [(0,Short),(.011,White)]:
    stroke([(-.035,1.365+dy,.156,.0006),(-.016,1.377+dy,.158,.006),(.0,1.373+dy,.16,.0055),(.018,1.37+dy,.158,.005),(.036,1.383+dy,.155,.001)],c,'Spine',7,1,(0,1,0))
egg((.004,1.398,.158),(.009,.008,.002),White,'Spine',12,6)

for s in (-1,1):
    # Temple wisps, asymmetric fringe, highlights swept back to ponytail.
    stroke([(s*.085,1.778,.055,.018),(s*.104,1.749,.051,.023),
            (s*.119,1.719,.044,.016),(s*.114,1.677,.052,.01),(s*.108,1.651,.064,.002)],Hair,H,10,.68)
    stroke([(s*.116,1.747,.058,.002),(s*.127,1.722,.054,.004),(s*.121,1.697,.057,.002)],Sheen,H,6)
    # Thin tapered hair lights follow the surface of the scalp.
    for layer,tint,radius in [(0,Sheen,.005),(1,Sheen,.003),(2,Hair,.01)]:
        points=[]
        for j in range(9):
            k=j/8
            a=mix(.47+.29*layer,2.75,k)
            q=.68+.27*cos(1.7*k)-.17*layer+.16*sin(1.34*pi*k)
            q+=.02*s+.04*sin(2*k+s)
            points.append((s*.1365*sin(a)*cos(q),1.718+.1575*sin(q),-.009+.1575*cos(a)*cos(q),
                           .0005+radius*sin(pi*k)))
        stroke(points,tint,H,6,.56,(0,1,0))
stroke([(-.078,1.798,.068,.019),(-.036,1.794,.098,.025),(.012,1.789,.11,.022),
        (.064,1.768,.106,.016),(.093,1.748,.083,.002)],Hair,H,12,.65,(0,1,0))
stroke([(-.071,1.777,.069,.023),(-.086,1.755,.078,.015),(-.104,1.732,.078,.009),
        (-.092,1.706,.09,.002)],Hair,H,10)
mesh.finish()

mesh=Mesh('Seven')
badge([(1.455,-.114,-.049,.049),(1.431,-.118,-.049,.049),(1.424,-.12,-.049,.049)])
badge([(1.433,-.119,-.047,-.017),(1.408,-.125,-.035,-.004),(1.376,-.126,-.019,.013),
       (1.339,-.124,.001,.033),(1.307,-.115,.018,.05)])

mesh.finish()
mesh=Mesh('Three')
badge([(1.455,-.114,-.044,.047),(1.429,-.12,-.044,.047)])
badge([(1.434,-.121,-.041,-.014),(1.408,-.127,-.041,-.014),(1.376,-.129,-.041,-.014),
       (1.339,-.126,-.041,-.014),(1.319,-.122,-.041,-.014)])
badge([(1.393,-.1265,-.017,.035),(1.367,-.1265,-.017,.035)])
badge([(1.331,-.1235,-.044,.047),(1.306,-.115,-.044,.047)])
mesh.finish()

mesh=Mesh('Ponytail')
T='Tail'
egg((0,1.807,-.133),(.067,.066,.05),Top,H,16,8)
# A lifted ponytail fans out and curls away from the upper-back number.
# Side strands and specular ribbons follow the centreline in the same frame.
tail=[
    (0,1.809,-.137,.046),(.003,1.838,-.19,.064),(.008,1.848,-.249,.074),
    (.012,1.821,-.305,.081),(.023,1.753,-.344,.071),(.045,1.68,-.362,.063),
    (.080,1.612,-.374,.052),(.12,1.573,-.401,.036),(.164,1.591,-.451,.002)]
stroke(tail,Hair,T,18,.85)
for s in (-1,1):
    lock=[(x+s*r*.79,y-.005,z+.017,.001+r*.34) for x,y,z,r in tail[1:-1]]
    x,y,z,r=lock[-1]
    lock[-1]=(x,y,z,.004)
    stroke(lock,Hair,T,10,.83)
    glints=[]
    for i,(x,y,z,r) in enumerate(tail):
        d=V(tail[min(i+1,len(tail)-1)][:3])-V(tail[max(i-1,0)][:3])
        n=V((0,-d.z,d.y)).normalized()
        p=V((x+r*.41*s,y,z))+n*(r*.781)
        glints.append((*p,.0007+(.005 if s<0 else .008)*sin(pi*i/8)))
    stroke(glints,Sheen,T,7,.5)
    stroke([(s*.057,1.835,-.21,.003),(.012+s*.077,1.811,-.285,.004),
            (.026+s*.072,1.747,-.33,.001)],Sheen,T,6)
stroke([(-.035,1.787,-.336,.023),(-.032,1.695,-.359,.028),(-.008,1.628,-.37,.024),
        (.022,1.558,-.388,.017),(.086,1.531,-.417,.001)],Hair,T,9)
mesh.finish()

mesh=Mesh('Bun')
egg((0,1.804,-.128),(.081,.075,.065),White,H)
egg((0,1.837,-.187),(.101,.103,.092),Hair,H,16,10)
for i in range(3):
    x=(i-1)*.036
    stroke([(x+.012,1.893,-.133,.004),(x-.014,1.935,-.184,.007),(x-.008,1.905,-.245,.009),
            (x+.016,1.857,-.27,.008),(x+.031,1.785,-.24,.001)],Sheen,H,8,.7)
mesh.finish()

mesh=Mesh('Visor')
loft([(1.752,.133,.148,0,-.003),(1.757,.139,.154,0,-.003),(1.765,.14,.155,0,-.003),
      (1.797,.135,.144,0,-.003),(1.805,.13,.139,0,-.003)],
     lambda i:Short if i<2 else White if i==2 else Top,H,32,lambda p,i,a:(p[0],p[1]-.024*(1-cos(a)),p[2]))
rows=[]
for j in range(21):
    t=j/10-1
    z=.056+.09*(1-t*t)
    y=1.759-.032*t*t
    L=.099*(1-.75*t**4)
    x=t*.126
    rows.append([(x,y+dy,z+dz*L) for dy,dz in [(-.006,-.28),(-.008,.7),(-.007,1),(.0,1),(.003,.74),(.004,-.28)]])
tube(rows,Top,H,6)
stroke([(t*.126,1.752-.032*t*t,.056+.09*(1-t*t)+.099*(1-.75*t**4),.004) for t in [j/10-1 for j in range(21)]],White,H,8,1,(0,1,0))
for i in range(2):
    stroke([(-.018+i*.017,1.773,.151,.003),(-.005+i*.017,1.791,.145,.0038)],Short,H,7,1,(0,0,1))
mesh.finish()

mesh=Mesh('Band')
loft([(1.752,.133,.148,0,-.003),(1.757,.139,.154,0,-.003),(1.764,.14,.155,0,-.003),
      (1.792,.136,.146,0,-.003),(1.797,.133,.142,0,-.003)],
     lambda i:White if i<3 or i==4 else Top,H,32,lambda p,i,a:(p[0],p[1]-.024*(1-cos(a)),p[2]))
stroke([(.107,1.723,-.084,.021),(.15,1.707,-.132,.021),(.159,1.646,-.155,.02),
        (.183,1.593,-.167,.003)],Top,H,8,.34)
mesh.finish()

mesh=Mesh('Sunglasses')
for s in (-1,1):
    egg((s*.056,1.699,.136),(.059,.037,.014),White,H,20,8,s*.38)
    egg((s*.058,1.699,.143),(.054,.033,.011),Lens,H,20,8,s*.38)
    stroke([(s*.04,1.715,.154,.001),(s*.047,1.718,.155,.003),
            (s*.061,1.717,.151,.002),(s*.069,1.713,.145,.001)],Jewel,H,6,1,(0,1,0))
    stroke([(s*.11,1.708,.119,.006),(s*.127,1.718,.041,.005),(s*.124,1.701,.006,.004)],White,H)
stroke([(-.018,1.707,.15,.004),(.018,1.707,.15,.004)],White,H,8,1,(0,1,0))
mesh.finish()

# Helpers for tapered rope twists, swept locks and fitted ornaments.
# Use a continuously transported local frame for the helical ridges.
def rope(keys,tint,bone,twists=3,n=8,glint=None,clasp=None):
    keys=[V(k) for k in keys]
    points=[]
    for i in range(len(keys)-1):
        a,b0,c,d=keys[max(i-1,0)],keys[i],keys[i+1],keys[min(i+2,len(keys)-1)]
        for j in range(3):
            t=j/3
            points.append(b0+(t*.5)*((c-a)+t*((2*a-5*b0+4*c-d)+t*(-a+3*b0-3*c+d))))
    points.append(keys[-1])
    rows=[]
    guide=V((1,0,0))
    for j,k in enumerate(points):
        center=V(k[:3])
        tangent=(V(points[min(j+1,len(points)-1)][:3])-V(points[max(j-1,0)][:3])).normalized()
        u=tangent.cross(guide).normalized()
        guide=u.cross(tangent)
        phase=j/(len(points)-1)*pi*twists
        row=[]
        for i in range(n):
            a=2*pi*i/n+phase
            row.append(center+(guide*cos(a)+u*sin(a))*(k[3]*(1+.12*cos(2*a-2*phase))))
        rows.append(row)
    first=len(mesh.indices)
    tube(rows,tint,bone,n)
    if glint:
        for j in range(len(rows)-1):
            for i in [0,n//2]:
                mesh.indices[first+n*j+i]=mesh.slot(glint)
    if clasp is not None:
        j=min(len(rows)-3,round(clasp*(len(rows)-1)))
        a,b0,c=points[j-1:j+2]
        axis=V(c[:3])-V(a[:3]);axis.normalize()
        mid=V(b0[:3])
        stroke([(*(mid+axis*dy),b0[3]*sc) for dy,sc in [(-.009,1.13),(-.007,1.23),(.007,1.23),(.009,1.13)]],Gem,bone,9)

def crownlight(x,t,width,fall,material,sign=1):
    # Streaks follow the elliptical crown.
    path=[]
    for j in range(9):
        u=j/8
        q=t+u*1.97
        k=x+sign*.014*sin(pi*u)
        r=sqrt(max(0,1-(k/.14)**2))
        path.append((k,1.718+.16*r*sin(q)-fall*u*u,-.009+.161*r*cos(q),.0004+width*sin(pi*u)))
    stroke(path,material,H,7,.64)

def cheek(s,clr,h,dx=0):
    path=[]
    for j in range(4):
        a=j/3
        x=.064+.026*a+dx
        z=.019+.116*sqrt(1-(x/.113)**2)
        path.append((x*s,h+.005*a,z,.0015+.00086*sin(pi*a)))
    stroke(path,clr,H,7,.62,(0,1,0))

# Electric-gold fabric loops and an aqua streamer woven into the original ponytail.
mesh=Mesh('ReefTie')
# Player-specific elastic cuff on the off arm. The striking arm and the
# forearm passing surface retain their exact collision profiles.
loft([(1.284,.060,.063,.285,.004),(1.289,.061,.064,.283,.004),
      (1.294,.062,.065,.281,.004),(1.314,.063,.066,.273,.004),
      (1.319,.063,.067,.271,.004),(1.322,.062,.066,.269,.004)],
     lambda i:Short if i in (0,1,5) else White if i==2 else Accent,'ArmL',20)
# A lightning-shaped miniature of the crest on the cheek.
stroke([(-.087,1.671,.092,.001),(-.076,1.661,.103,.003),
        (-.084,1.66,.097,.0028),(-.067,1.65,.111,.0007)],Accent,H,7,.68,(0,1,0))
for i in range(2):
    stroke([(.044,1.829,-.157,.016),(.069+.002*i,1.841,-.176,.018),(.084+.01*i,1.829,-.204,.019),
            (.112+.021*i,1.782,-.217,.017),(.144+.02*i,1.742,-.246,.011),
            (.136+.03*i,1.705,-.261,.001)],White if i else Accent,T,8,.39,(0,1,0))
mesh.finish()

# Solar · layered cornrows converge into a copper high crest. Each tuft has
# two counterlit ridges and individual gold cuffs. The moving ends follow Tail.
mesh=Mesh('Solar')
for j in range(-4,5):
    k=abs(j)/4
    path=[]
    for i in range(9):
        u=i/8
        q=.447-.33*k+u*(1.75+.33*k)
        x=.029*j*(1-.68*smooth((u-.34)/.66))
        r=sqrt(1-(x/.143)**2)
        depth=.164*r*cos(q)
        path.append((x,1.718+.158*r*sin(q),-.009+depth-(.007 if i==0 else 0),
                     (.006 if i==0 else .011)+.005*sin(pi*u)))
    rope(path,Hair,H,2,8,Sheen if j%2 else None)
for s in (-1,1):
    for j in range(3):
        path=[(s*.124,1.727+j*.027,.059,.010),(s*.138,1.755+j*.027,.016,.012),
              (s*.133,1.781+j*.025,-.054,.013),(s*.097,1.821+j*.015,-.098,.014),
              (s*.026,1.857,-.108,.008)]
        rope(path,Hair,H,2,8,Sheen if j==1 else None, .46 if j==0 else None)
    rope([(s*.109,1.749,.065,.011),(s*.113,1.701,.071,.011),(s*.119,1.663,.068,.008),
          (s*.117,1.638,.081,.002)],Hair,H,1.3,8,Sheen,.61)
    cheek(s,White,1.659)
    cheek(s,Jewel,1.650)
    egg((s*.13,1.671,.028),(.005,.006,.004),Gem,H,8,5)
    # Low-profile golden ear hoops.
    stroke([(s*(.129+.012*cos(t)),1.631+.017*sin(t),.018,.0036)
            for t in [2*pi*j/16 for j in range(17)]],Gem,H,7,1,(0,0,1))
egg((0,1.858,-.089),(.082,.061,.074),Gem,H,16,9)
def crestW(i,p):return blend(H,T,.82*smooth((-p[2]-.104)/.135))
for j in range(13):
    a=j*2*pi/13
    x=sin(a)*.104
    y=cos(a)*.08
    d=.025*sin(3*a)
    tint=Sheen if j in (1,5,8,10) else Hair
    p=[(x*.55,1.85+y*.23,-.075,.026),(x*.70,1.918+y*.41,-.107,.03),
       (x*.98,1.959+y*.75,-.168,.032),(x*1.21,1.953+y,-.233,.035),
       (x*1.29,1.909+y,-.295+d,.03),(x*1.18,1.824+y*.9,-.336+d,.026),
       (x*1.29,1.753+y+d,-.334+d,.020),(x*1.50,1.705+y+2*d,-.369+d,.007)]
    rope(p,tint,crestW,2.85,10,Hair if tint==Sheen else Sheen,.81 if j%3==0 else None)
# Solar badge with rays following the top's curvature.
egg((0,1.384,.16),(.016,.016,.003),Jewel,'Spine',12,7)
for j in range(8):
    a=j*pi/4
    stroke([(cos(a)*u,1.384+sin(a)*u,.16-.45*u*u,.004 if u<.025 else .001)
            for u in (.02,.034)],White,'Spine',6)
mesh.finish()

# Racing sunglasses tucked into the crest for the solar athlete.
mesh=Mesh('CrownShades')
for s in (-1,1):
    egg((s*.056,1.804,.139),(.06,.033,.013),Gem,H,18,8,s*.45)
    egg((s*.057,1.805,.145),(.056,.029,.011),Lens,H,18,8,s*.45)
    stroke([(s*.027,1.815,.169,.001),(s*.052,1.821,.155,.003),
            (s*.069,1.821,.146,.001)],Sheen,H,6)
    stroke([(s*.103,1.808,.118,.007),(s*.146,1.803,.063,.006),
            (s*.148,1.802,-.004,.004)],Gem,H,8)
stroke([(-.018,1.809,.153,.005),(.018,1.809,.153,.005)],Gem,H,8,1,(0,1,0))
mesh.finish()

# Breeze · the hem of the bob rises towards the left temple. Alternating
# lengths and leaf-shaped mint streaks give it a forward-swept profile.
mesh=Mesh('Breeze')
def bobW(i,p):
    return blend(H,T,.21*smooth((1.73-p[1])/.131)*smooth((.026-p[2])/.13))
for j in range(15):
    a=1.08+(2*pi-2.19)*j/14
    tailY=1.625+.025*sin(3*a)+.042*sin(a)
    bend=-.052+.018*cos(2*a)
    p=[]
    for v,w,y,u in [(.107,.124,1.806,.016),(.126,.145,1.768,.028),(.136,.16,1.728,.034),
                    (.141,.17,1.684,.036),(.143,.17,tailY+.029,.029),
                    (.15,.168,tailY,.019),(.158,.177,tailY-.019,.001)]:
        k=smooth((1.723-y)/max(.06,1.744-tailY))
        p.append((v*sin(a)+k*(bend*.32+.009*sin(a*3)),y,-.004+w*cos(a)+k*bend,u))
    stroke(p,Hair,bobW,10,.78,(sin(a),0,cos(a)))
    if j%2==0:
        light=[(x+r*sin(a)*.98,y+.002,z+r*cos(a)*.98,.0003+.006*sin(pi*i/5))
               for i,(x,y,z,r) in enumerate(p[1:])]
        stroke(light,Sheen,bobW,6,.49)
# Layer the ends of the centre back over the deep part at the nape.
for j in range(-3,4):
    a=pi+.263*j
    x=sin(a)
    z=cos(a)
    y=1.613+.04*x+.014*sin(3*a)
    path=[(.119*x,1.802,.135*z,.02),(.146*x,1.733,.179*z,.026),
          (.158*x-.005,1.686,.193*z-.014,.024),
          (.164*x-.02,y+.029,.188*z-.04,.021),
          (.165*x-.028,y,.183*z-.048,.001)]
    stroke(path,Hair,bobW,8,.85,(x,0,z))
    if j%2:
        glossline=[(px+r*x,py,pz+r*z,.0004+.003*sin(i*pi/4)) for i,(px,py,pz,r) in enumerate(path)]
        stroke(glossline,Sheen,bobW,6,.6)
# Asymmetric face framing, windblown tips, and a split crown swirl.
stroke([(-.091,1.801,.074,.014),(-.098,1.746,.082,.025),(-.109,1.683,.084,.02),
        (-.112,1.63,.08,.016),(-.095,1.59,.105,.0005)],Hair,H,10,.87)
stroke([(-.09,1.726,.105,.002),(-.098,1.688,.1,.004),
        (-.105,1.64,.098,.003),(-.095,1.591,.105,.0005)],Sheen,H,7)
stroke([(.029,1.811,.106,.022),(.067,1.777,.106,.032),(.102,1.739,.078,.027),
        (.128,1.692,.047,.016),(.122,1.647,.043,.001)],Hair,H,10,.7)
for i in range(2):
    stroke([(-.035,1.842,-.058,.006),(-.005,1.871,-.047,.01),(.028+.019*i,1.907-.019*i,-.043,.013),
            (.068+.019*i,1.916-.022*i,-.048,.008),(.132,1.886-.012*i,-.056,.0004)],Sheen if i else Hair,H,8,.69)
for j in range(-2,3):
    crownlight(.034*j,.5+.16*j,.004 if j%2 else .007,.012,Sheen if j%2 else Hair)
# Mint wing clips on the windward side.
for j in range(2):
    stroke([(-.122,1.7+j*.011,.073,.004),(-.137,1.715+j*.012,.064,.007),
            (-.154,1.723+j*.015,.051,.001)],Accent,H,8,.46)
cheek(1,White,1.66)
for j in range(3):
    stroke([(-.04+.011*j,1.366+.01*j,.158,.001),(-.004,1.374+.009*j,.161,.005),
            (.035-.012*j,1.403+.004*j,.157,.001)],White if j==0 else Accent,'Spine',7,.47,(0,1,0))
mesh.finish()

# Lunar · two coiled silver knots with purple scrunchies, an open crescent
# pinned to the hairline and short plaits following the tail spring.
mesh=Mesh('Lunar')
for s in (-1,1):
    def braidW(i,p):return blend(H,T,.39*smooth((1.792-p[1])/.175))
    rope([(s*.116,1.865,-.065,.033),(s*.132,1.795,-.118,.027),
          (s*.143,1.724,-.15,.023),(s*.135,1.651,-.168,.02),
          (s*.118,1.585,-.205,.018),(s*.135,1.527,-.225,.016),
          (s*.158,1.513,-.232,.01),(s*.179,1.524,-.243,.001)],
         Hair,braidW,3,10,Sheen,.73)
    for side in (-1,1):
        # Two winding strands join the central cord above the gold cuff.
        strands=[]
        for j in range(24):
            t=j/23
            a=5*pi*t
            x=.115+.024*sin(pi*t)+side*.014*cos(a)
            y=1.824-.278*t
            z=-.109-.107*t+.01*sin(3*t)+side*.017*sin(a)
            strands.append((s*x,y,z,.009+.0025*(1-t)))
        stroke(strands,Sheen if side>0 else Hair,braidW,7)
    egg((s*.106,1.826,-.071),(.076,.059,.075),Accent,H,16,9)
    egg((s*.139,1.869,-.080),(.081,.084,.081),Hair,H,20,12)
    for j in range(5):
        a=2*pi*j/5
        knots=[]
        for i in range(10):
            t=i/9
            q=.24+2.8*t
            k=a+t*1.8
            knots.append((s*(.139+.078*cos(q)),1.869+.08*sin(q)*cos(k),
                          -.08+.08*sin(q)*sin(k),.002+.012*sin(pi*t)))
        stroke(knots,Sheen if j%2 else Hair,H,8,.7)
    # Layered tendrils at the temples.
    stroke([(s*.046,1.826,.077,.014),(s*.078,1.783,.102,.026),
            (s*.106,1.742,.081,.023),(s*.119,1.692,.06,.018),
            (s*.114,1.646,.071,.011),(s*.091,1.626,.084,.0006)],Hair,H,10,.71)
    stroke([(s*.088,1.762,.109,.0004),(s*.107,1.734,.101,.005),
            (s*.118,1.698,.078,.003),(s*.113,1.659,.079,.0004)],Sheen,H,7)
    egg((s*.142,1.637,.012),(.009,.013,.009),Accent,H,8,5)
    # A round cut stud with an open moon beneath it.
    stroke([(s*(.144+.012*cos(t)),1.621+.013*sin(t),.014,
             .001+.0035*sin(pi*i/10)) for i,t in enumerate([.38*pi+1.22*pi*k/10 for k in range(11)])],
           Gem,H,7,1,(0,0,1))
for i in (-2,-1,0,1,2):
    crownlight(.034*i,.29+.035*i,.004 if i%2 else .007,0,Sheen)
# Pointed, layered fringe swept out of the eyes.
stroke([(-.08,1.827,.05,.012),(-.037,1.813,.089,.026),(.014,1.79,.117,.025),
        (.052,1.766,.117,.021),(.084,1.749,.105,.013),(.099,1.722,.094,.001)],Hair,H,12,.72,(0,1,0))
stroke([(-.053,1.806,.107,.008),(-.025,1.788,.12,.021),(-.015,1.764,.131,.012),
        (-.031,1.737,.133,.001)],Hair,H,9,.57)
egg((.071,1.661,.107),(.002,.002,.0018),BrowInk,H,7,5)
# Large pale crescent and a four-ray sparkle stitched on the chest.
stroke([(.017+.023*cos(t),1.385+.022*sin(t),.161,.0007+.007*sin(pi*i/12))
        for i,t in enumerate([.36*pi+1.30*pi*k/12 for k in range(13)])],White,'Spine',8,.42,(1,0,0))
for a in [0,pi/2]:
    stroke([(.018+d*cos(a),1.390+d*sin(a),.161,.004 if d==0 else .001) for d in (-.01,0,.01)],
           Trim,'Spine',6)
mesh.finish()

mesh=Mesh('MoonBand')
# Narrow competition hairband kept clear of the dual knots.
loft([(1.756,.142,.158,0,-.003),(1.76,.146,.161,0,-.003),
      (1.78,.146,.158,0,-.003),(1.784,.143,.154,0,-.003)],
     lambda i:Trim if i==3 else Accent,H,36,
     lambda p,i,a:(p[0],p[1]-.031*(1-cos(a)),p[2]-.014*max(0,-cos(a))))
stroke([(-.066+.019*cos(t),1.769+.019*sin(t),.148+.007*cos(t),.0007+.005*sin(pi*i/12))
        for i,t in enumerate([.18*pi+1.38*pi*k/12 for k in range(13)])],Gem,H,8,.56)
mesh.finish()


# Flat enamel emblems and flexible heat-transfer badges. Each perimeter point
# is expressed in a local 2-D plane with a small depth for a bright bevel.
def crest(points,center,width,material,weight=H,radial=(1,0,0),axis=(0,1,0),thickness=.0018):
    P=V(center)
    u=V(radial).normalized()
    v=V(axis).normalized()
    n=u.cross(v).normalized()
    # Triangulation is necessary for the concave lightning bolt and stars.
    from mathutils.geometry import tessellate_polygon
    verts=[P+width*(u*x+v*y) for x,y in points]
    front=[mesh.vert(p+n*thickness,weight) for p in verts]
    back=[mesh.vert(p-n*thickness,weight) for p in verts]
    for i in range(len(verts)):
        mesh.face([front[i-1],front[i],back[i],back[i-1]],material)
    for a,b0,c in tessellate_polygon([[V((x,y,0)) for x,y in points]]):
        mesh.face([front[a],front[b0],front[c]],material)
        mesh.face([back[c],back[b0],back[a]],material)

def star(n,ratio=.47,start=0):
    return [(sin(i*pi/n+start)*(ratio if i%2 else 1),
             cos(i*pi/n+start)*(ratio if i%2 else 1)) for i in range(2*n)]

def gloss(points,shift,tint=Sheen,bone=H,width=.004):
    # A narrow band of light across a curved lock of hair.
    path=[(x+shift[0]*w,y+shift[1]*w,z+shift[2]*w,.00045+width*sin(pi*i/(len(points)-1)))
          for i,(x,y,z,w) in enumerate(points)]
    stroke(path,tint,bone,6,.65,curve=True)

# Volt · a broad swept crest over a close undercut. The tips sweep off-axis
# in two fans. Each lock carries either a lemon or a champagne edge.
mesh=Mesh('Volt')
for j in range(-4,5):
    u=j/4
    x=u*.096
    y=1.918-.058*abs(u)**1.7
    z=-.036-.04*abs(u)
    tip=.034*cos(3*j)
    r=.031-.007*abs(u)
    p=[(x*.85,1.794,.076,.024),(x*.95,1.824-.034*u*u,.105-.039*u*u,r*1.1),
       (x+.008,y-.047,.078-.02*u*u,r*1.34),(x+.019,y+.009,.005,r*1.303),
       (x+.014,y+.019,z-.035,r*1.19),(x-.013,y+.016+tip*.35,z-.106,r*.77),
       (x-.034,y+.029+tip,z-.168+.058*u*u,.001)]
    stroke(p,Sheen if j not in (-3,3) else Hair,H,11,1.03)
    if j in (-4,-2,0,1,3):
        gloss(p,(0,.78,.51),Jewel if j!=-2 else White,H,.006)
# Swept-up bangs give the cut a distinct silhouette in front view.
for j in range(3):
    x=.044*j
    p=[(.09-x,1.784,.088+.026*j*.5,.014),(.087-x,1.838,.092,.028),
       (.052-x,1.886,.066,.034),(.009-x,1.928-.009*j,.021,.025),
       (-.049-x,1.929-.015*j,-.063,.012),(-.074-x,1.95-.019*j,-.107,.0004)]
    stroke(p,Sheen,H,10,.79)
    gloss(p,(.04,.58,.76),Jewel if j!=1 else White,H,.005)
for s in (-1,1):
    for j in range(3):
        h=1.73+.034*j
        x=s*(.126-.007*j)
        line=[(x*.82,h,.044,.016),(x,h+.023,.012,.022),
              (x*1.028,h+.046,-.065,.026),(x*1.02,h+.051,-.114,.019),
              (x*.84,h+.094,-.176-.021*j,.001)]
        stroke(line,Hair if j==0 else Sheen,H,8,.73,(0,1,0))
        if j==0:gloss(line,(s*.72,.03,.18),Jewel,H,.0029)
    stroke([(s*.101,1.765,.052,.014),(s*.125,1.725,.045,.012),
            (s*.124,1.687,.054,.001)],Hair,H)
    # Dark ear cuffs set off two small gold studs.
    stroke([(s*.121,1.667,.02,.007),(s*.137,1.681,.018,.006),
            (s*.138,1.699,.01,.006),(s*.117,1.71,.009,.004)],Hair,H,8)
    egg((s*.132,1.672,.026),(.004,.004,.004),Gem,H,6,4)
    cheek(s,Accent,1.657)
bolt=[(.024,1),(.74,1),(.075,.205),(.626,.205),(-.57,-1.075),(-.207,-.079),(-.73,-.079)]
crest(bolt,(0,1.382,.162),.033,Short,'Spine')
crest(bolt,(-.002,1.385,.166),.024,White,'Spine')
# Two shaved lines along the dark undercut on the nape.
for j in (-1,0,1):
    p=[(.053*j,1.866,-.04,.019),(.062*j,1.898,-.08,.028),
       (.068*j,1.893,-.141,.034),(.054*j,1.872,-.193,.026),(.037*j,1.831,-.23,.0005)]
    stroke(p,Sheen,H,10,.82)
    gloss(p,(0,.15,-.78),Jewel,H,.003)
for j in range(2):
    path=[]
    for i in range(14):
        t=i/13
        a=1.69+2.97*t
        q=-.136-.145*j+.081*cos(4*pi*t)
        path.append((.136*sin(a)*cos(q),1.718+.157*sin(q),-.009+.157*cos(a)*cos(q),.00045+.003*sin(pi*t)))
    stroke(path,Sheen if j==0 else Accent,H,6,.66,(0,1,0))
# A cut-out bolt at the right temple follows the side plane of the face.
crest(bolt,(-.134,1.648,.023),.021,Accent,H,(.73,0,.69))
mesh.finish()

mesh=Mesh('VoltBand')
loft([(1.747,.13,.146,0,-.001),(1.751,.138,.155,0,-.001),(1.756,.14,.157,0,-.001),
      (1.792,.138,.15,0,-.001),(1.798,.134,.144,0,-.001),(1.801,.132,.141,0,-.001)],
     lambda i:White if i==1 else Short if i==3 else Top,H,36,lambda p,i,a:(p[0],p[1]-.017*(1-cos(a)),p[2]))
crest(bolt,(0,1.775,.158),.018,Top,H)
for s in (-1,1):
    for j in range(2):
        x=s*(.031+.013*j)
        stroke([(x,1.763,.156-.51*x*x/.138,.0019),(x+.009,1.782,.154-.48*(x+.009)**2/.138,.0022)],White,H,6,.75)
mesh.finish()

# Frost · an icy centre part combed into an offset plait. The hanging end
# stays beyond the shoulder and swings about the original ponytail control.
mesh=Mesh('Frost')
for s in (-1,1):
    for j in range(5):
        q=.11+.35*j
        pts=[]
        for i in range(9):
            u=i/8
            a=q+(2.86-q)*u
            h=1.36-.89*u-.69*u*u+.09*sin(a*1.3)-.087*j
            pts.append((s*.136*sin(a)*cos(h),1.718+.158*sin(h),-.009+.158*cos(a)*cos(h),
                        .006+.016*sin(pi*u)))
        stroke(pts,Hair,H,8,.76,(0,1,0))
        if j%2==0:
            gleam=[(1.09*x,y+.012,(z+.009)*1.09-.009,.0003+.004*sin(pi*i/8))
                   for i,(x,y,z,w) in enumerate(pts)]
            stroke(gleam,Sheen,H,6,.74)
    x=s*.105
    p=[(s*.036,1.837,.064,.025),(s*.075,1.803,.093,.027),
       (x,1.758,.083,.024),(s*.117,1.712,.072,.016),
       (s*.117,1.675,.082,.011),(x,1.644-.012*s,.107,.001)]
    stroke(p,Sheen if s==-1 else Hair,H,10,.85)
    gloss(p,(s*.23,.06,.81),Accent if s==-1 else Sheen,H,.0026)
    # Frosted diamond studs with suspended faceted crystals.
    crest(star(4,.52),(s*.13,1.649,.027),.012,White,H,(.925,0,-.38*s))
    loft([(1.601,.0004,.0004,s*.132,.019),(1.624,.01,.009,s*.132,.019),
          (1.635,.005,.005,s*.132,.019),(1.643,.001,.001,s*.132,.019)],
          lambda i:Jewel if i==1 else White,H,6)
# A looped wave across the part remains visible above the visor.
p=[(.081,1.806,.038,.018),(.044,1.864,.067,.028),
   (0,1.88,.068,.032),(-.056,1.86,.078,.031),(-.099,1.81,.086,.028),
   (-.13,1.756,.055,.018),(-.134,1.72,.03,.001)]
stroke(p,Sheen,H,11,.74,(0,1,0))
# Paint the highlight as a tapered, curved accent on the exposed wave.
stroke([(.032,1.872,.085,.0005),(.011,1.879,.092,.0028),(-.014,1.875,.096,.0034),
        (-.042,1.863,.101,.003),(-.074,1.84,.108,.002),
        (-.091,1.82,.108,.0003)],Accent,H,7,.69,curve=True)
for s in (-1,1):
    crownlight(s*.046,.78,.005,0,Sheen,s)
# An interlaced three-strand braid. Front and back strands alternate at
# half cycles, pinched under an ice-silver wrap at the base.
egg((-.055,1.707,-.141),(.081,.071,.055),Hair,H,13,8)
egg((-.092,1.701,-.17),(.07,.059,.059),Jewel,H,15,8)
crest(star(4,.45),(-.076,1.703,-.229),.022,White,H,(-1,0,0))
def frostW(i,p):return blend(H,T,.67*smooth((1.709-p[1])/.241))
for j in range(3):
    path=[]
    for i in range(24):
        u=i/23
        a=u*4.16*pi+j*2*pi/3
        w=(.043-.019*u)*(.17+.83*smooth(u/.17))
        path.append((-.098-.11*sin(u*1.41)-w*sin(a),1.719-.331*u,
                     -.176-.059*sin(u*2.96)-.024*u+.68*w*sin(2*a),
                     (.034-.016*u)*(.63+.37*smooth(u/.104))))
    stroke(path,Sheen if j==2 else Hair,frostW,9,.98)
    if j==2:gloss(path,(0,0,-.96),Accent,frostW,.003)
egg((-.206,1.394,-.211),(.041,.025,.034),Accent,frostW,12,6)
for j in (-1,0,1):
    p=[(-.208+j*.008,1.39,-.215,.019),(-.215+j*.016,1.356,-.218,.024),
       (-.257+j*.014,1.312,-.254,.023),(-.277,1.303-j*.014,-.304,.014),
       (-.294-j*.016,1.326-j*.024,-.348,.001)]
    stroke(p,Hair if j==0 else Sheen,frostW,8,.76)
crest(star(4,.27),(.078,1.66,.106),.010,Jewel,H,(.72,0,-.69))
# Six radial embroidered branches.
for j in range(6):
    a=j*pi/3
    def ice(dx,dy):return (dx*cos(a)+dy*sin(a),1.383+dy*cos(a)-dx*sin(a),.162,.0025)
    stroke([ice(0,.004),ice(0,.032)],White,'Spine',6)
    stroke([ice(-.008,.026),ice(0,.018),ice(.008,.026)],Trim,'Spine',6)
crest(star(6,.54),(0,1.383,.163),.014,White,'Spine')
mesh.finish()

mesh=Mesh('IceVisor')
# Flared split peak in pale silver with a double blue edge.
loft([(1.747,.132,.149,0,0),(1.753,.14,.154,0,0),(1.762,.143,.153,0,0),
      (1.779,.144,.149,0,0),(1.789,.14,.148,0,0)],
     lambda i:White if i>=3 else Top,H,36,lambda p,i,a:(p[0],p[1]-.023*(1-cos(a)),p[2]))
rows=[]
for j in range(25):
    t=j/12-1
    k=abs(t)
    z=.045+.106*(1-t*t)
    h=1.758-.025*t*t
    L=.079*(1-.74*k**3)*(.95+.04*sin(pi*k))
    rows.append([(.133*t,h+dy,z+dz*L) for dy,dz in [(-.008,-.27),(-.01,.89),(-.008,1),(-.003,1),(.001,.94),(.004,-.27)]])
start=len(mesh.indices)
tube(rows,White,H,6)
for i in range(24):
    mesh.indices[start+6*i+1]=mesh.slot(Hair)
    mesh.indices[start+6*i+3]=mesh.slot(Sheen)
for s in (-1,1):
    for j in range(2):
        stroke([(s*.116,1.749-.011*j,.085,.013),(s*.144,1.765-.021*j,.066,.011),
                (s*.154,1.787-.023*j,.005,.0003)],White if j else Accent,H,7,.38,(0,1,0))
crest(star(4,.42),(0,1.774,.156),.017,Sheen,H)
mesh.finish()

# Bloom · twin ribbon curls are tied high behind the ears and spring
# upwards in opposite arcs. The flowers use broad overlapping cut petals.
mesh=Mesh('Bloom')
def flower(origin,size,bone,material,centre,tilt=0,count=5):
    x,y,z=origin
    for j in range(count):
        a=(j+.5)*2*pi/count
        points=[]
        for d,r in [(0,.13),(.37,.305),(.74,.40),(.93,.27),(1.,.074)]:
            u=sin(a)*d*size
            v=cos(a)*d*size
            points.append((x+cos(tilt)*u,y+v,z-sin(tilt)*u+.11*d*size,r*size))
        stroke(points,material,bone,8,.38,(cos(a)*cos(tilt),-sin(a),-sin(tilt)*cos(a)))
    egg((x,y,z+.15*size),(.29*size,.29*size,.17*size),centre,bone,9,6)
for j in range(-3,4):
    crownlight(j*.027,.575+.055*j,.003 if j%2 else .008,.007,Sheen if j%2 else Hair)
for s in (-1,1):
    for j in range(2):
        p=[(s*.049,1.815+j*.016,.076,.012),(s*.079,1.771,.09,.023),
           (s*(.104+.007*j),1.716,.073-.019*j,.018),
           (s*(.119+.003*j),1.674,.064-.029*j,.012),
           (s*(.108+.029*j),1.649-.013*j,.09-.034*j,.001)]
        stroke(p,Hair,H,10,.75)
        if j==0:gloss(p,(s*.29,0,.77),Sheen,H,.003)
    # Chignon and a pink twisted satin scrunchie.
    egg((s*.122,1.809,-.07),(.064,.063,.049),Hair,H,14,8)
    egg((s*.147,1.82,-.059),(.041,.056,.05),Accent,H,14,8)
    egg((s*.131,1.82,-.075),(.028,.062,.062),Gem,H,14,8)
    for k in range(3):
        path=[]
        for i in range(9):
            t=i/8
            a=pi-(.029+1.19*t)
            q=.124+.232*k+.41*t
            path.append((s*.137*sin(a)*cos(q),1.718+.159*sin(q),-.009+.159*cos(a)*cos(q),.0006+.0028*sin(pi*t)))
        stroke(path,Sheen,H,6,.51,(0,1,0))
    def bloomW(i,p):return blend(H,T,.59*smooth((-p[2]-.109)/.177)*smooth((1.913-p[1])/.164))
    for j in (-1,0,1):
        u=j*.035
        q=1.922-.012*abs(j)
        path=[(s*.137,1.803,-.063,.028),
              (s*(.157+u*.56),1.874,-.093,.036),
              (s*(.192+u*.93),q,-.144,.042),
              (s*(.224+u),q-.027,-.217,.053),
              (s*(.227+u),q-.102,-.253+.014*j,.05),
              (s*(.212+u),q-.17,-.259+.019*j,.041),
              (s*(.215+u),q-.229,-.289+.021*j,.031),
              (s*(.25+u),q-.246,-.317+.022*j,.022),
              (s*(.284+u),q-.215,-.367+.032*j,.001)]
        stroke(path,Hair if j!=0 else Sheen,bloomW,10,.95)
        if j!=0:
            ray=[(x+s*j*r*.88,y+r*.38*cos(i*pi/6),z+r*.54*cos(i*pi/7),.0006+.0048*sin(pi*i/8))
                 for i,(x,y,z,r) in enumerate(path)]
            stroke(ray,Sheen,bloomW,6,.61)
    stroke([(s*.155,1.87,-.063,.0004),(s*.171,1.923,-.112,.004),
            (s*.196,1.945,-.133,.0055),(s*.212,1.949,-.147,.0023),
            (s*.225,1.944,-.16,.0005)],Accent,bloomW,7,.63,curve=True)
    # A loose corkscrew inside the thick curl, lighter at the ends.
    path=[(s*.161,1.835,-.104,.019),(s*.176,1.749,-.152,.029),
          (s*.201,1.69,-.174,.022),(s*.183,1.629,-.203,.016),
          (s*.141,1.629,-.229,.012),(s*.132,1.655,-.243,.0004)]
    stroke(path,Sheen,bloomW,9,.73)
    for j in range(2):
        stroke([(s*.142,1.815,-.052,.015),(s*(.17+.021*j),1.782,-.034,.024),
                (s*(.183+.031*j),1.729,-.071,.019),(s*(.211+.039*j),1.705-.024*j,-.073,.016),
                (s*(.202+.066*j),1.671-.027*j,-.096,.001)],White if j==0 else Jewel,H,8,.22,(1,0,0))
    flower((s*.158,1.822,-.006),.054,H,Accent,Gem,.25*s)
    egg((s*.128,1.667,.022),(.006,.005,.005),White,H,8,4)
    cheek(s,White,1.654)
# The little hooked forelock is tucked behind the visor.
stroke([(-.077,1.79,.064,.015),(-.03,1.81,.114,.029),(.029,1.79,.112,.026),
        (.066,1.767,.094,.018),(.057,1.754,.102,.006),(.044,1.74,.112,.001)],Hair,H,9,.57,(0,1,0))
flower((0,1.381,.16),.035,'Spine',White,Jewel)
mesh.finish()

# Dusk · a halo of tight curls gathered beneath a dyed silk scarf. A few
# glints on the ridge and at the temples make the profile legible from afar.
mesh=Mesh('Dusk')
def duskW(i,p):return blend(H,T,.23*smooth((-p[2]-.096)/.166))
egg((0,1.819,-.112),(.195,.169,.161),Hair,duskW,18,12)
for row,(h,z,r,depth,n,sz) in enumerate([
    (1.724,-.123,.156,.12,11,.059),(1.795,-.101,.184,.152,13,.062),
    (1.868,-.083,.165,.142,13,.063),(1.93,-.078,.114,.101,10,.061),
    (1.959,-.079,.047,.052,5,.052)]):
    for j in range(n):
        a=(j+row*.47)*2*pi/n
        # Keep the forehead and band open in front.
        if row<2 and cos(a)>.21:continue
        u=sz*(.947+.125*sin(8*j+row))
        x=r*sin(a)
        y=h+.016*cos(9*a+row*.3)
        d=z+depth*cos(a)
        light=sin(j*9+row)> .49
        # Irregular scalloped lobes overlap. Slightly varied warmth distinguishes
        # the curls from a regular field of identical round clumps.
        start=len(mesh.verts)
        curl=[]
        for v in range(7):
            q=mix(-1.46,1.46,v/6)
            ring=[]
            for e in range(10):
                k=2*pi*e/10
                w=u*(1+cos(4*k-1.32*q+j)*.094*cos(q)+sin(2*k+2*q)*.087)
                ring.append((x+w*sin(k)*cos(q),y+u*sin(q)+w*.089*cos(k),d+w*cos(q)*cos(k)))
            curl.append(ring)
        tube(curl,Hair,duskW,10)
        for idx in range(start,len(mesh.verts)):
            t=(idx-start)//10/6
            warmth=.74+.24*t+.087*sin(j*1.41+row)
            mesh.detail[idx]=(warmth,warmth-.06,warmth+.034)
        if light or (row==3 and j%2):
            # A short open curl on the surface with its own warm glint.
            path=[]
            for i in range(10):
                t=i/9
                q=.59*j+t*(5.85+.76*cos(j))
                dr=(.84-.61*t)*u
                side=dr*cos(q)
                dist=.991*u*sqrt(1-(dr/u)**2)
                path.append((x+side*cos(a)+sin(a)*dist,y+dr*sin(q),
                             d-side*sin(a)+cos(a)*dist,.001+.0055*sin(pi*t)))
            stroke(path,Sheen if light else Hair,duskW,6,.78)
# Silk cinch threaded through the front curls.
loft([(1.768,.134,.134,0,-.007),(1.78,.137,.148,0,-.006),
      (1.804,.137,.143,0,-.006),(1.813,.127,.135,0,-.006)],
     lambda i:Jewel if i==2 else Gem,H,32,lambda p,i,a:(p[0],p[1]-.026*(1-cos(a)),p[2]))
for s in (-1,1):
    for j in range(2):
        path=[]
        for i in range(18):
            t=i/17
            a=t*4.35*pi+j*1.5
            path.append((s*(.127+.017*j+.012*sin(a)),1.83-(.19+.03*j)*t,
                         .061-.044*j+.011*cos(a)-.035*(1-t),.014-.009*t))
        stroke(path,Hair,H,7)
        x,y,z,w=path[-3]
        egg((x,y,z),(.008,.011,.008),Gem,H,7,5)
    # A shorter curl set above each of the longer face-framing twists.
    for j in range(2):
        egg((s*(.133+.023*j),1.837+.022*j,.043-.01*j),(.03,.034,.032),Hair,H,8,5)
    # Thin hoops with suspended star studs.
    loop=[(s*(.135+.017*cos(q)),1.628+.021*sin(q),.021-.005*cos(q),.0026)
          for q in [2*pi*j/15 for j in range(16)]]
    stroke(loop,Gem,H,6)
    crest(star(5),(.135*s,1.627,.024),.012,Jewel,H)
    cheek(s,Jewel,1.655)
    # Constellation of sunlit freckles.
    for i in range(3):
        x=.055+i*.011
        egg((s*x,1.667-.005*(i%2),.022+.116*sqrt(1-(x/.116)**2)),(.002,.002,.002),Gem,H,6,4)
crest(star(5,.47,-.19),(0,1.382,.162),.033,Trim,'Spine')
stroke([(.042*cos(a),1.382+.011*sin(a)+.013*cos(a),.166,.0004+.0029*sin(i*pi/12))
        for i,a in enumerate([.91*pi+j*pi*.99/12 for j in range(13)])],White,'Spine',6,.75,(0,1,0))
mesh.finish()

mesh=Mesh('DuskShades')
# A raised amber frame sits above the eyes so gaze tracking stays visible.
for s in (-1,1):
    egg((s*.059,1.804,.137),(.063,.038,.014),Gem,H,18,7,s*.4)
    egg((s*.059,1.804,.143),(.056,.033,.012),Lens,H,16,7,s*.4)
    for j in range(2):
        a=.047+j*.016
        stroke([(s*(a-.016),1.795+.009*j,.156-.39*(a-.075),.0028),
                (s*(a+.003),1.819+.009*j,.156-.39*(a-.055),.0034)],Jewel if j else Accent,H,7,.59)
    stroke([(s*.112,1.81,.114,.006),(s*.147,1.801,.041,.006),
            (s*.142,1.778,-.026,.004)],Gem,H,8)
stroke([(-.018,1.811,.154,.004),(.018,1.811,.154,.004)],Gem,H,7)
crest(star(5,.43,.3),(-.134,1.795,.095),.028,White,H,(.57,0,.81))
mesh.finish()
# Optional lightweight jersey extension and higher-cut training warmers.
mesh=Mesh('LongJersey')
loft([(1.086,.181,.134,0,0),(1.098,.179,.134,0,0),(1.135,.159,.121,0,0),
      (1.182,.145,.112,0,0),(1.232,.15,.111,0,0),(1.275,.158,.115,0,0),(1.289,.163,.115,0,0),(1.294,.161,.112,0,0),(1.296,.155,.102,0,0)],
     lambda i:White if i<2 else Top,back,28)
for s,r in [(-1,'R'),(1,'L')]:
    def shirtW(i,p):
        y,u,v,x,z=upper[i]
        k=(p[0]-s*x)*u/(u+.007)+s*x
        h=(p[2]-z)*v/(v+.007)+z
        return armW(r,y,k,h)
    loft([(y+.008*smooth((y-1.535)/.02),u+.007,v+.007,s*x,z) for y,u,v,x,z in upper],
         lambda i:White if i in (1,3) else Trim if i==2 else Top,shirtW,20)
    # Underarm gusset meets the sleeve underneath the shoulder cap.
    loft([(1.397,.019,.044,s*.149,.005),(1.431,.049,.075,s*.157,.001),
          (1.466,.066,.082,s*.167,0),(1.491,.073,.086,s*.17,0),
          (1.52,.064,.072,s*.16,0),(1.539,.054,.057,s*.148,0),
          (1.549,.037,.042,s*.138,0),(1.555,.023,.016,s*.136,0)],Top,'Spine',18)
mesh.finish()
mesh=Mesh('TrainingShort')
for s,r in [(-1,'R'),(1,'L')]:
    loft([(y,u,v,s*x,z) for y,u,v,x,z in [
        (.708,.098,.11,.112,.014),(.718,.10,.111,.112,.014),(.73,.101,.111,.112,.013),
        (.78,.106,.117,.111,.006),(.839,.108,.122,.11,-.001),(.863,.108,.125,.11,-.006)]],
        lambda i:White if i==1 else Top if i==2 else Short,lambda i,p:legW(r,p[1]),18)
mesh.finish()
# Save the editable master with alternate pieces hidden, but export the full wardrobe.
bpy.context.view_layer.update()
assert bpy.ops.export_scene.gltf(filepath=str(ROOT/'assets/athlete.glb'),export_format='GLB',
        export_vertex_color='ACTIVE',export_active_vertex_color_when_no_material=True,
        export_try_sparse_sk=True,export_try_omit_sparse_sk=True,
        export_morph=True,export_morph_normal=True,export_animations=False,export_yup=True,export_cameras=False,export_lights=False)=={'FINISHED'}
# Match the runtime's palette multiplication when previewing or rendering
# the editable master in Blender. Keep the interchange material simple.
for m in bpy.data.materials:
    if not m.node_tree: continue
    nodes=m.node_tree.nodes
    shader=next((n for n in nodes if n.type=='BSDF_PRINCIPLED'),None)
    if not shader: continue
    tint=nodes.new('ShaderNodeVertexColor')
    tint.layer_name='Sunlight'
    tint.location=(-750,280)
    mult=nodes.new('ShaderNodeMixRGB')
    mult.location=(-490,280)
    mult.name='Kit tint'
    mult.blend_type='MULTIPLY'
    mult.inputs[0].default_value=1
    mult.inputs[1].default_value=m.diffuse_color
    m.node_tree.links.new(tint.outputs['Color'],mult.inputs[2])
    m.node_tree.links.new(mult.outputs[0],shader.inputs['Base Color'])
# Retain paintable UVs in the source master. The game uses vertex-tinted
# materials, so these extra seams are unnecessary in the runtime GLB.
bpy.ops.object.select_all(action='DESELECT')
for o in sc.objects:
    if o.type=='MESH':
        o.select_set(True)
        bpy.context.view_layer.objects.active=o
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=.95,island_margin=.001)
bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.object.select_all(action='DESELECT')
# Editable, individually colored previews. The GLB uses one set of fit
# morphs. Copies for Blender are made only after exporting that shared mesh.
base={o.name:o for o in sc.objects if o.type=='MESH'}
def swatch(color):
    return tuple(((int(color[i:i+2],16)/255+.055)/1.055)**2.4 for i in (1,3,5))+(1,)
def kit_material(src,k,color):
    if not color:return src
    name=roster[k]['key']+' '+src.name
    if name in bpy.data.materials:return bpy.data.materials[name]
    m=src.copy()
    m.name=name
    m.diffuse_color=swatch(color)
    m.node_tree.nodes['Kit tint'].inputs[1].default_value=m.diffuse_color
    return m
def group(title):
    collection=bpy.data.collections.new(title)
    sc.collection.children.link(collection)
    return collection
preview=group('01  '+roster[0]['name'])
unused=group('Wardrobe  ·  Extras')
lead={'Body','Seven',*roster[0]['wear'][roster[0]['default']]}
for name,o in base.items():
    (preview if name in lead else unused).objects.link(o)
    sc.collection.objects.unlink(o)
def paint_look(k,profile):
    idx=profile['default']
    palette=dict(profile['tints'])
    palette.update(zip(('Top','Short','Trim'),profile['kits'][idx]))
    collection=group(f"{k+1:02d}  "+profile['name']) if k else preview
    for name in ['Body','Seven',*profile['wear'][idx]]:
        o=base[name]
        if k:
            o=o.copy()
            o.data=o.data.copy()
            o.name=profile['key']+' '+name
            collection.objects.link(o)
            if o.data.shape_keys:
                assert o.data.shape_keys!=base[name].data.shape_keys
                o.data.shape_keys.key_blocks[profile['key']].value=1.0
        for i,m in enumerate(o.data.materials):
            o.data.materials[i]=kit_material(m,k,palette.get(m.name))
    return collection
# Tint the original last so it can also supply clean source materials.
hidden=[paint_look(k,roster[k]) for k in range(1,len(roster))]
paint_look(0,roster[0])
for coll in [*hidden,unused]:
    coll.hide_render=True
    bpy.context.view_layer.layer_collection.children[coll.name].hide_viewport=True
bpy.context.view_layer.update()
for o in base.values():
    if o.data.shape_keys:
        for key in o.data.shape_keys.key_blocks:key.value=0.0
print('Active look:',[o.name for o in sc.objects if o.type=='MESH' and o.visible_get()])
notes=bpy.data.texts.new('Roster')
notes.write('''盛夏排球  /  球员造型
在大纲视图中切换 01–08 系列的眼睛图标，每次仅显示一组球员。
渲染时也需切换相应的相机图标。八组模型共用 Reef 骨架。
Body 与队服保留 七种体型的形态键，默认的澜夏使用 Basis。
其余服装和号码在 Wardrobe 中，自动换装由游戏运行时完成。''')
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        space=area.spaces.active
        space.shading.color_type='MATERIAL'
        space.region_3d.view_location=(0,0,1)
        space.region_3d.view_distance=3
        space.overlay.show_overlays=False
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'art/athlete.blend'))
