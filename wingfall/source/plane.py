"""WF-07 'Peregrine' jump aircraft. Build using Blender 5.3 in a clean session.
blender -b --factory-startup -P source/plane.py
Design coordinates are the game's (starboard as seen toward tail, height, forward),
in metres relative to the aft edge of the open jump ramp.
"""
import bpy, bmesh, os, math, sys, json
from mathutils import Vector as V
from pathlib import Path
from math import cos, sin, sqrt, pi, tau, copysign

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT/'source'
ASSETS = ROOT/'assets'
QA = ROOT/'work'/'plane'
for folder in (SOURCE, ASSETS, QA):
    folder.mkdir(exist_ok=True,parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
sc = bpy.context.scene
sc.unit_settings.system = 'METRIC'
sc.unit_settings.length_unit = 'METERS'
X=V((1,0,0)); Y=V((0,1,0)); Z=V((0,0,1))
def toB(pt):
    return (pt[0],-pt[2],pt[1])
def rgb(h):
    return [((int(h[k:k+2],16)/255 + .055)/1.055)**2.4 for k in (0,2,4)] + [1]
def paint(name,h,metal=.06,rough=.5,glow=0):
    m=bpy.data.materials.new('WF_'+name)
    c=rgb(h)
    m.diffuse_color=c
    m.use_backface_culling=True
    b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    for n,val in [('Base Color',c), ('Roughness',rough), ('Metallic',metal),('Emission Color',c),('Emission Strength',glow)]:
        b.inputs[n].default_value=val
    return m
white=paint('Ceramic','E9E7D9',.18,.33)
navy=paint('Graphite','192433',.23,.39)
red=paint('Signal','FF4519',.14,.34)
glass=paint('Smoke','173550',.63,.11)
black=paint('Rubber','10141A',.01,.76)
steel=paint('Titanium','9BA6B0',.7,.35)
dark=paint('Deck','35434E',.36,.68)
rib=paint('Spar','657582',.46,.46)
panel=paint('Liner','445561',.1,.68)
yellow=paint('Warning','FFC145',.08,.56)
cloth=paint('Harness','A3291C',0,.81)
go=paint('Go','38FF92',0,.22,4.2)
redlamp=paint('Red','FF3212',0,.25,5.7)
light=paint('Fixture','C6E7FF',0,.25,3.2)
objects=[]
class Assembly:
    def __init__(self,name,pivot=(0,0,0)):
        self.name=name; self.p=V(pivot)
        self.v=[]; self.f=[]; self.m=[]; self.fi=[]; self.sm=[]
    def raw(self,pts,faces,m,smooth=False):
        base=len(self.v)
        self.v.extend(toB(V(p)-self.p) for p in pts)
        mt= m if isinstance(m,list) else [m]*len(faces)
        for i,f in enumerate(faces):
            m=mt[i]
            if m not in self.m:self.m.append(m)
            self.fi.append(self.m.index(m))
            self.f.append([base+k for k in f])
            self.sm.append(smooth if not isinstance(smooth,list) else smooth[i])
    def finish(self):
        me=bpy.data.meshes.new(self.name)
        me.from_pydata(self.v,[],self.f)
        me.update()
        for m in self.m:me.materials.append(m)
        me.polygons.foreach_set('material_index',self.fi)
        me.polygons.foreach_set('use_smooth',self.sm)
        bm=bmesh.new()
        bm.from_mesh(me)
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
        bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4])
        bm.to_mesh(me)
        bm.free()
        # Repeating triplanar coordinates in metres for the in-game wear map.
        me.update()
        uv=me.uv_layers.new(name='Footprint')
        for f in me.polygons:
            n=f.normal
            a,b=max([(0,1),(1,2),(2,0)],key=lambda p:abs(n[3-sum(p)]))
            for k in f.loop_indices:
                v=me.vertices[me.loops[k].vertex_index].co
                uv.data[k].uv=(v[a],v[b])
        ob=bpy.data.objects.new(self.name,me)
        ob.location=toB(self.p)
        sc.collection.objects.link(ob); objects.append(ob)
def loft(m,rings,sm=True,cap=True):
    n=len(rings[0]); last=(len(rings)-1)*n
    faces=[]; mats=[]; smooth=[]
    for i in range(len(rings)-1):
        for j in range(n):
            k=(j+1)%n
            faces.append((i*n+j,i*n+k,(i+1)*n+k,(i+1)*n+j))
            mats.append(m(i,j) if callable(m) else m)
            smooth.append(sm)
    if cap:
        faces.extend([list(range(n))[::-1],list(range(last,last+n))])
        mats.extend([m(0,0),m(len(rings)-2,0)] if callable(m) else [m,m])
        smooth.extend([False,False])
    A.raw([p for r in rings for p in r],faces,mats,smooth)
def box(m,c,d,b=X,u=Y,v=Z):
    x,y,z=[k*.5 for k in d]
    loft(m,[[V(c)+b*dx+u*dy+v*dz for dx,dy in [(-x,-y),(x,-y),(x,y),(-x,y)]] for dz in (-z,z)],False)
def tube(m,a,b,r,n=10,r2=None):
    a,b=V(a),V(b)
    z=(b-a).normalized(); x=z.orthogonal().normalized(); y=z.cross(x)
    loft(m,[[c+rad*(x*cos(t*tau/n)+y*sin(t*tau/n)) for t in range(n)] for c,rad in [(a,r),(b,r if r2 is None else r2)]])
def beam(m,a,b,w,h,up=Y):
    a,b=V(a),V(b)
    z=(b-a).normalized(); x=up.cross(z).normalized(); y=z.cross(x)
    box(m,(a+b)/2,(w,h,(b-a).length),x,y,z)
def pwr(a,p=.72):return copysign(abs(a)**p,a)
def hull(m,slices,n=32,power=.72,offset=0):
    loft(m,[[(x+w*pwr(cos(j*tau/n+offset),power),y+h*pwr(sin(j*tau/n+offset),power),z) for j in range(n)] for z,x,y,w,h in slices])
def mark(m,txt,c,w,h,axis=X,up=Y):
    # Bfont is included in Blender. Outline geometry keeps all markings offline.
    crv=bpy.data.curves.new('Mark','FONT')
    crv.body=txt; crv.align_x='CENTER'; crv.align_y='CENTER'
    crv.resolution_u=2;crv.offset=.008
    ob=bpy.data.objects.new('Mark',crv);sc.collection.objects.link(ob)
    dg=bpy.context.evaluated_depsgraph_get()
    eo=ob.evaluated_get(dg);me=eo.to_mesh()
    pts=[v.co for v in me.vertices]
    x0=min(v.x for v in pts);y0=min(v.y for v in pts)
    x1=max(v.x for v in pts);y1=max(v.y for v in pts)
    pts=[V(c)+axis*(w*((p.x-x0)/(x1-x0)-.5))+up*(h*((p.y-y0)/(y1-y0)-.5)) for p in pts]
    A.raw(pts,[f.vertices[:] for f in me.polygons],m)
    eo.to_mesh_clear();bpy.data.objects.remove(ob,do_unlink=True);bpy.data.curves.remove(crv)

A=Assembly('Airframe')
# Continuously changing fuselage section from door to cockpit and nose.
sections=[(2.5,1.42,1.91,1.84),(2.76,1.405,1.95,1.87),
 (3.05,1.392,1.97,1.9),(3.2,1.39,1.974,1.904),(3.42,1.39,1.978,1.908),
 (4.25,1.39,1.986,1.91),(9.8,1.39,1.99,1.92),(12.3,1.39,1.96,1.91),
 (13.48,1.34,1.87,1.82),(14.28,1.24,1.73,1.63),
 (15.07,1.04,1.52,1.32),(15.45,.94,1.37,1.15),(16.23,.87,.94,.85),
 (16.72,.82,.5,.48),(16.89,.81,.19,.19),(16.91,.81,.042,.043)]
def skin(i,j):
    a=(j+.5)*tau/48
    if i>=13:return navy
    if i in [0,2]:return red
    if sin(a)<-.39:return navy
    if sin(a)<-.25:return red
    if i==9 and .22<sin(a) and j not in (5,18):return glass
    if i==8 and .22<sin(a)<.56:return glass
    return white
hull(skin,[(z,0,y,w,h) for z,y,w,h in sections],48,power=.74)
# Forward glazing mullions.
for s in (-1,1):
    pairs=[(s*.04,2.881,14.268),(s*.04,2.36,15.071)]
    beam(navy,*pairs,.056,.052)
    # Emergency egress panel and window sill under the cockpit.
    tube(rib,(1.57*s,1.44,13.571),(1.865*s,1.44,13.571),.196,16)
    tube(glass,(1.852*s,1.44,13.571),(1.879*s,1.44,13.571),.139,16)
# The planar end cap on the departure side is removed after building the cabin.
# Recessed tail boom above the open ramp.
hull(lambda i,j:red if i<2 else navy if sin((j+.5)*tau/32)<-.25 else white,
    [(-5.32,0,3.73,.08,.08),(-5.04,0,3.64,.25,.29),(-4.39,0,3.59,.44,.48),(-3.95,0,3.56,.51,.55),
     (-2.32,0,3.43,.82,.66),(-1.04,0,3.31,1.12,.72),(.37,0,3.285,1.41,.586),(1.67,0,3.203,1.67,.497),
     (2.48,0,3.162,1.77,.464),(3.38,0,3.06,1.67,.343),(4.25,0,3.021,1.29,.205)])
def foil(t):
    return 5*(.2969*sqrt(t)-.126*t-.3516*t*t+.2843*t**3-.1015*t**4)
sample=[.001,.015,.045,.1,.18,.36,.53,.76,.9,.994]
def wing(table,s,mat,thick=.115):
    rings=[]
    for x,y,front,chord in table:
        rings.append([(x*s,y+chord*thick*k*foil(t)+.02*chord*t*(1-t),front-t*chord) for k in (1,-1) for t in (sample if k==1 else sample[::-1])])
    loft(mat,rings)
for s in (-1,1):
    wing([(.012,3.1,10.84,4.11),(2.1,3.13,10.83,4.07),(4.81,3.14,10.72,3.82),(6.31,3.16,10.64,3.58),(11.72,3.58,9.99,2.14),
          (12.11,3.615,9.95,2.04),(12.44,3.64,9.9,1.93),(13.36,3.7,9.79,1.63),(13.48,3.75,9.66,1.39)],s,
         lambda i,j: red if i in (4,6,7) else navy if j in (0,1,7,8,9,10,11,18,19) else white,.137)
    wing([(.011,3.84,-.45,2.62),(1,3.94,-.93,2.33),(4.45,4.29,-2.1,1.55),(5.53,4.43,-2.52,1.27)],s,
         lambda i,j:red if i==2 else navy if j in (0,8,9,10,11,18,19) else white)
    tube(go if s==1 else redlamp,(s*13.32,3.736,9.44),(s*13.51,3.749,9.44),.085)
    # Fairings enclosing retracted main gear.
    hull(lambda i,j:navy if sin((j+.5)*tau/24)<.1 else red if i<2 else white,
        [(z,s*1.785,y,w,h) for z,y,w,h in ((4.74,.35,.16,.14),(5.23,.25,.43,.32),(6.79,.17,.65,.64),
        (8.9,.17,.66,.7),(9.7,.18,.56,.57),(10.58,.28,.29,.33),(10.75,.31,.13,.16))],24)
    for z in [5.8,7.1,8.4,9.7,11.02,12.34]:
        tube(navy,(1.83*s,1.65,z),(2.003*s,1.65,z),.315,20)
        tube(glass,(1.987*s,1.65,z),(2.015*s,1.65,z),.25,20)
    # Large tail numbers on flat registration plates.
    box(navy,(s*1.976,1.46,4.483),(.065,.72,1.646))
    mark(white,'WF-07',(2.014*s,1.46,4.48),1.43,.388,-s*Z)
    for z in (6.35,10.41,13.1):
        tube(steel,(s*.5,3.01,z),(s*.5,3.67,z-.24),.031,8,.014)
    # Turboprop nacelles, exhausts, annular intakes, and spinners.
    xx=s*4.61
    hull(lambda i,j: red if i in (0,1,4) else navy if i==6 or sin((j+.5)*tau/32)<-.32 else white,
        [(z,xx,y,w,h) for z,y,w,h in ((5.62,2.69,.21,.28),(6.09,2.7,.46,.53),(7.36,2.68,.7,.82),(10.64,2.64,.765,.87),
         (11.94,2.63,.748,.861),(12.31,2.63,.705,.81),(12.45,2.63,.67,.785),(12.55,2.62,.57,.7))],32,power=.89)
    for l in (-1,1):
        x=xx+l*.455
        tube(steel,(x,2.32,8.84),(x+l*.19,2.12,7.81),.184,16,.228)
        tube(black,(x+l*.186,2.124,7.84),(x+l*.2,2.11,7.78),.183,16)
    tube(steel,(xx,2.8,12.49),(xx,2.8,12.91),.29,24)
    tube(navy,(xx,2.8,12.85),(xx,2.8,13.19),.356,24,.303)
    tube(red,(xx,2.8,13.17),(xx,2.8,13.47),.302,24,.086)
    tube(light,(xx,2.22,12.494),(xx,2.22,12.573),.111,12)
# Swept dorsal fin and fin cap
loft(lambda i,j:red if i in (2,4,5) else navy if j in (0,1,8,9,10,11,18,19) else white,
 [[(th*k*foil(t),y,front-t*c) for k in (1,-1) for t in (sample if k==1 else sample[::-1])]
    for y,front,c,th in ((3.68,1.04,5.31,.55),(4.27,-.65,3.7,.43),(6.48,-2.44,2.31,.31),
    (6.94,-2.76,2.07,.25),(7.28,-3.02,1.84,.22),(7.89,-3.54,1.44,.18),(7.96,-3.61,1.32,.157))])
tube(redlamp,(0,7.89,-4.08),(0,8.067,-4.08),.079)
tube(light,(0,3.726,-5.27),(0,3.726,-5.42),.061)
# Cabin bulkhead
box(dark,(0,1.416,11.15),(3.67,2.88,.112))
box(navy,(0,1.32,11.079),(1.049,2.24,.075))
mark(white,'FLIGHT CREW',(0,1.789,11.037),.743,.084,-X)
# Cut only the station 2.5 cap to open the rear for the player.
for i,p in enumerate(A.f):
    if len(p)==48 and abs(A.v[p[0]][1]+2.5)<1e-4:
        for attr in (A.f,A.fi,A.sm):attr.pop(i)
        break
A.finish()
for s,name in [(-1,'RotorL'),(1,'RotorR')]:
    center=V((s*4.61,2.8,12.955))
    A=Assembly(name,center)
    for i in range(6):
        a=tau*i/6
        u=X*cos(a)+Y*sin(a);v=X*sin(a)-Y*cos(a)
        rings=[]
        for r,shift,w,pitch in ((.267,0,.174,.75),(.76,.019,.28,.52),(1.49,.105,.26,.32),
                                (1.9,.24,.19,.22),(2.04,.306,.139,.19),(2.175,.417,.05,.17)):
            c=center+u*r+v*shift
            rings.append([c+v*(w*dx)+Z*(w*dx*pitch+dz) for dx,dz in ((-.5,-.014),(.5,-.014),(.5,.014),(-.5,.014))])
        loft(lambda i,j:navy if i<3 else white if i==3 else red,rings,False)
    A.finish()

# Articulated cargo door and numbered anti-slip track.
A=Assembly('RampAndCabin')
slope=V((0,.08,1)); normal=V((0,1,-.08)).normalized()
def ramp(m,x,z,dx,dz,y,dy):
    box(m,slope*z+X*x+normal*y,(dx,dy,dz),X,normal,slope)
ramp(navy,0,1.265,3.086,2.53,-.089,.16)
ramp(dark,0,1.262,2.94,2.506,-.011,.018)
ramp(steel,0,.052,3.078,.107,-.075,.15)
for s in (-1,1):
    ramp(rib,s*1.475,1.32,.154,2.506,-.008,.07)
    ramp(black,s*1.448,1.34,.092,2.422,.028,.007)
    ramp(yellow,s*1.291,1.331,.056,2.443,.001,.008)
    ramp(black,s*.935,1.337,.339,2.437,.001,.008)
    ramp(steel,s*.935,1.338,.285,2.422,.006,.008)
    ramp(navy,s*.935,1.339,.221,2.405,.011,.008)
    for i in range(17):
        z=.204+i*.141
        ramp(rib,s*.935,z,.188,.119,.016,.008)
        ramp(dark,s*.935,z,.149,.095,.021,.006)
        ramp(black,s*1.171,z,.091,.076,.001,.008)
    for i in range(12):
        z=.19+i*.202
        tube(steel,(s*1.45,z*.08+.026,z),(s*1.45,z*.08+.04,z),.017,6)
    # Hydraulic pistons extending diagonally with separate chrome rods.
    p=V((s*1.522,.064,.436));q=V((s*1.562,2.013,2.61))
    tube(steel,p.lerp(q,.423),q,.033,12)
    tube(navy,p,p.lerp(q,.635),.061,12)
    tube(yellow,p.lerp(q,.593),p.lerp(q,.64),.065,12)
    tube(steel,(s*1.415,.064,.436),(s*1.597,.064,.436),.083,12)
    tube(navy,(s*1.475,.064,.436),(s*1.466,.064,.436),.032,8)
    tube(dark,(s*1.414,1.994,2.593),(s*1.776,1.994,2.593),.091,12)
    for z in (.335,1.193,2.064):
        ramp(navy,s*.55,z,.128,.251,.002,.006)
        ramp(go,s*.55,z,.043,.184,.007,.008)
    for z in (.76,1.437,2.177):
        ramp(white,s*.622,z,.02,.491,.002,.006)
    for z in (.627,1.009):
        beam(white,slope*z+normal*.003,slope*(z+.131)+X*(s*.25)+normal*.003,.078,.009,normal)
# Thin grip grooves in central walkway.
for i in range(20):
    ramp(panel if i%3 else dark,0,.273+i*.112,.913,.041,-.001,.004)
ramp(black,0,.163,2.5,.127,.005,.008)
for i in range(19):
    beam(yellow,X*(-1.181+i*.127)+slope*.107+normal*.011,
                 X*(-1.132+i*.127)+slope*.219+normal*.011,.063,.007,normal)
ramp(navy,0,1.818,.895,.279,.004,.008)
mark(white,'JUMP ZONE',slope*1.819+normal*.014,.757,.112,X,-slope)
box(dark,(0,.097,6.832),(3.402,.197,8.69))
for s in (-1,1):
    for z in (2.816,3.624,4.432,5.24,6.048,6.856,7.664,8.472,9.28,10.088,10.896):
        box(navy,(s*1.191,.19,z),(.539,.023,.787))
        box(rib,(s*.873,.195,z),(.362,.029,.794))
        box(black,(s*.873,.207,z),(.236,.015,.78))
        for j in range(4):
            box(panel,(s*.873,.216,z-.31+j*.202),(.202,.011,.167))
            box(dark,(s*.873,.221,z-.31+j*.202),(.163,.007,.116))
        box(panel,(s*.34,.196,z),(.667,.016,.791))
    box(yellow,(s*.598,.204,6.84),(.042,.009,8.69))
    for z in (2.863,3.567,4.271,4.975,5.679,6.383):
        box(black,(s*.497,.212,z),(.099,.024,.38))
        box(go,(s*.497,.224,z),(.029,.008,.285))
    for k in range(7):
        box(yellow,(s*(1.318+.036*k),.211,2.566),(.018,.01,.154))
    tube(rib,(.65*s,.173,2.482),(1.323*s,.173,2.482),.062,10)
# Layered liners, closely fitted ring frames and exposed pipework.
for s in (-1,1):
    box(navy,(s*1.761,1.375,6.819),(.137,2.438,8.542))
    box(panel,(s*1.527,2.534,6.823),(.731,.063,8.529),X*.663-Y*(s*.749),X*(s*.749)+Y*.663)
    box(navy,(s*.674,2.805,6.82),(1.358,.088,8.592))
    for i in range(9):
        z=2.63+i*.984
        box(rib,(s*1.644,1.21,z),(.133,2.008,.113))
        box(steel,(s*1.577,1.20,z),(.025,1.979,.171))
        beam(rib,(s*1.636,2.177,z),(s*1.156,2.72,z),.114,.133)
        beam(steel,(s*1.57,2.119,z),(s*1.094,2.668,z),.17,.026)
        box(rib,(s*.584,2.72,z),(1.172,.119,.135))
        if i==8:break
        for j in range(3):
            box(panel,(s*1.688,.601+j*.64,z+.495),(.046,.627,.820))
        for y in (.435,.763,1.057,1.54,1.826):
            tube(navy,(1.571*s,y,z),(1.551*s,y,z),.028,8)
        box(navy,(s*.845,2.722,z+.491),(.288,.122,.76))
        box(rib,(s*.845,2.656,z+.491),(.237,.038,.651))
        box(light,(s*.845,2.631,z+.491),(.151,.028,.58))
        for j in (0,1,2):
            box(dark,(s*.845,2.613,z+.493+.189*(j-1)),(.197,.018,.017))
        # Webbing seats mounted to the interior frame.
        if i>=2:
            box(navy,(s*1.373,.632,z+.492),(.479,.104,.836))
            box(cloth,(s*1.37,.696,z+.492),(.469,.057,.817))
            tube(rib,(s*1.13,.612,z+.072),(s*1.13,.612,z+.908),.038,8)
            beam(cloth,(s*1.537,.691,z+.492),(s*1.55,1.564,z+.492),.797,.074,X)
            for k in (-1,1):
                z0=z+.49+k*.197
                beam(black,(s*1.488,.74,z0),(s*1.505,1.562,z0),.079,.028,X)
                box(steel,(s*1.473,1.267,z0),(.042,.065,.103))
                beam(navy,(s*1.193,.617,z0),(s*1.553,.211,z0),.048,.053,X)
            box(black,(s*1.358,.74,z+.492),(.347,.03,.071))
            box(steel,(s*1.18,.753,z+.49),(.079,.044,.083))
    for k,mat in enumerate((yellow,rib,red)):
        x=1.22-k*.09
        tube(mat,(x*s,2.477,2.558),(x*s,2.477,10.621),.035,8)
        tube(navy,(x*s,2.477,2.518),(x*s,2.477,2.613),.043,8)
    for z in (2.718,3.6,4.554,5.59,6.526,7.562,8.536,9.512,10.512):
        box(navy,(s*1.134,2.56,z),(.299,.228,.052))
    # Wall-mounted quick release hardware, extinguishers, oxygen kit & first aid.
    tube(yellow,(s*1.485,.871,3.147),(s*1.485,1.792,3.147),.034,12)
    for y in (.868,1.788):
        tube(yellow,(s*1.495,y,3.147),(s*1.693,y,3.147),.039,10)
        tube(navy,(s*1.656,y,3.147),(s*1.687,y,3.147),.082,12)
    box(dark,(s*1.607,1.36,3.927),(.176,1.638,.489))
    tube(red,(s*1.421,.561,3.917),(s*1.421,1.479,3.917),.133,16)
    tube(red,(s*1.421,1.47,3.917),(s*1.421,1.577,3.917),.132,16,.049)
    tube(steel,(s*1.421,1.562,3.917),(s*1.421,1.663,3.917),.042)
    for y in (.644,1.315):
        tube(black,(s*1.421,y,3.917),(s*1.421,y+.091,3.917),.139,16)
    box(black,(s*1.419,1.653,3.978),(.094,.03,.217))
    box(white,(s*1.295,1.011,3.917),(.031,.372,.175))
    box(red,(s*1.274,.921,3.917),(.034,.093,.136))
    box(black,(s*1.274,1.139,3.917),(.037,.041,.129))
    for yy in (1.062,1.039,1.016):
        box(black,(s*1.274,yy,3.917),(.036,.012,.127))
    # Flexible hose and safety pin.
    hose=[(s*1.422,1.631,3.831),(s*1.418,1.661,3.723),(s*1.43,1.589,3.683),(s*1.427,1.045,3.738)]
    for a,b in zip(hose,hose[1:]):tube(black,a,b,.022,8)
    tube(yellow,(s*1.353,1.603,3.917),(s*1.476,1.603,3.917),.015,8)
    tube(black,(s*1.427,1.051,3.738),(s*1.427,.881,3.75),.025,8,.047)
    # Exit post and pylon framing
    box(navy,(s*1.638,1.285,2.575),(.242,2.266,.331))
    box(rib,(s*1.638,1.245,2.737),(.255,2.084,.08))
    box(black,(s*1.559,1.694,2.804),(.205,.681,.096))
    box(dark,(s*1.56,1.692,2.857),(.168,.648,.032))
    for k in range(5):
        box(go,(s*1.561,1.443+.122*k,2.882),(.105,.08,.034))
    for yy in (1.33,2.056):
        box(steel,(s*1.554,yy,2.81),(.191,.032,.062))
    box(yellow,(s*1.552,.828,2.791),(.129,.934,.054))
    for k in range(7):
        beam(navy,(s*1.491,.37+.135*k,2.821),(s*1.615,.434+.135*k,2.821),.041,.02,Z)
    box(red,(s*1.69,1.218,2.406),(.114,1.982,.055))
    box(navy,(s*1.41,.364,2.582),(.216,.273,.299))
    tube(steel,(s*1.403,.354,2.69),(s*1.403,.354,2.758),.069,8)
    box(navy,(s*1.344,2.392,2.616),(.411,.22,.328))
    tube(rib,(s*1.343,2.373,2.75),(s*1.343,2.373,2.837),.13,16)
    tube(go,(s*1.343,2.373,2.825),(s*1.343,2.373,2.86),.092,16)
# Lower and upper cuff panels around the door.
box(navy,(0,2.659,2.591),(2.84,.261,.399))
box(navy,(0,2.816,3.73),(2.84,.121,2.008))
box(steel,(0,2.568,2.805),(2.307,.251,.052))
box(black,(0,2.564,2.844),(2.249,.219,.041))
mark(light,'W F   -   0 7',(0,2.552,2.87),.623,.101)
for s in (-1,1):
    box(go,(s*.709,2.551,2.872),(.519,.05,.031))
    for k in range(2):
        tube(rib,(s*(1.024+k*.061),2.554,2.842),(s*(1.024+k*.061),2.554,2.879),.019,8)
    box(dark,(s*.209,2.708,6.834),(.211,.105,8.454))
    tube(steel,(s*.209,2.647,2.866),(s*.209,2.647,10.817),.039,10)
    for z in (3.004,4.375,5.746,7.117,8.488,9.859):
        tube(yellow,(s*.209,2.647,z),(s*.209,2.647,z+.104),.052,10)
A.finish()

bpy.context.view_layer.update()
# Named studio setup remains in the .blend only.
def camera(name,eye,target,fov):
    cam=bpy.data.cameras.new(name);ob=bpy.data.objects.new(name,cam)
    sc.collection.objects.link(ob)
    ob.location=toB(eye); ob.rotation_euler=(V(toB(target))-ob.location).to_track_quat('-Z','Y').to_euler()
    cam.sensor_fit='VERTICAL'; cam.angle_y=math.radians(fov)
    return ob
cams=[camera('Ready',(.22,1.62,5.35),(0,1.18,0),58),
      camera('Cabin',(.34,1.61,6.36),(0,1.42,0),53),
      camera('AirToAir',(-21,11,-17),(0,2.7,5.83),36),
      camera('Pass',(18,7,30),(0,2.81,6.73),42)]
sc.camera=cams[0]
sc.world=bpy.data.worlds.new('Overcast')
back=next(n for n in sc.world.node_tree.nodes if n.type=='BACKGROUND')
back.inputs[0].default_value=(.67,.839,1,1)
back.inputs[1].default_value=1.23
def lamp(label,kind,pos,power,color,size):
    l=bpy.data.lights.new(label,kind)
    l.energy=power;l.color=color
    if kind=='POINT':l.shadow_soft_size=size
    if kind=='SUN':l.angle=size
    ob=bpy.data.objects.new(label,l);ob.location=toB(pos)
    sc.collection.objects.link(ob);ob.rotation_euler=(-ob.location).to_track_quat('-Z','Y').to_euler()
lamp('Morning','SUN',(-12,16,-8),2.13,(1,.834,.72),.033)
lamp('CabinCool','POINT',(0,2.36,4.54),68,(.57,.76,1),.19)
lamp('ReadyWarm','POINT',(-1.17,2.22,3.417),39,(1,.335,.138),.174)
sc.render.resolution_x=1104;sc.render.resolution_y=621;sc.render.resolution_percentage=100
sc.render.engine='CYCLES';sc.cycles.samples=4;sc.cycles.use_denoising=True
sc.cycles.max_bounces=3
for ob in objects:ob.select_set(True)
bpy.context.view_layer.objects.active=objects[0]
bpy.ops.wm.save_as_mainfile(filepath=str(SOURCE/'plane.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(ASSETS/'plane.glb'),export_format='GLB',
    use_selection=True,export_yup=True,export_animations=False,export_lights=False,export_cameras=False)
if '--preview' in sys.argv:
    for cam in cams:
        sc.camera=cam;sc.render.filepath=str(QA/(cam.name+'.png'))
        bpy.ops.render.render(write_still=True)
