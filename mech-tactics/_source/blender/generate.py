"""Blender 5.2: rigid articulated mechs. Usage: blender -b -t 4 -P generate.py -- [bastion falcon lancer viper atlas mantis] [--preview]"""
import bpy, bmesh, sys, os, math, pathlib, json, struct
from math import pi, radians as rad, cos, sin
from mathutils import Vector, Euler
ROOT = pathlib.Path(__file__).resolve().parent
DEST = ROOT.parent / 'public' / 'models'
DEST.mkdir(parents=True, exist_ok=True)
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
frames=48
# Design space: horizontal, forward, up. Blender forward is -Y.
B,D,L,E,W,K,G,T,Y,A,R,V = 'TeamBlue','TeamDark','TeamLight','Glow','Porcelain','Carbon','Graphite','Titanium','Amber','Copper','Carmine','Canopy'
palette={B:'1761e6',D:'103796',L:'4095ff',E:'35f6ff',W:'eef7ff',K:'111828',G:'313f56',T:'8fa5bc',Y:'ffb119',A:'b86b23',R:'f44328',V:'123354'}
def linear(c):
    return tuple(((int(c[i:i+2],16)/255+0.055)/1.055)**2.4 for i in (0,2,4))+(1.,)
colors={m:linear(v) for m,v in palette.items()}
def start():
    global mats,scene
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    scene=bpy.context.scene
    scene.render.fps=30
    scene.frame_start=0
    scene.frame_end=frames
    scene.view_settings.view_transform='Standard'
    for f,txt in [(0,'01  Walk'),(8,'02  Release'),(22,'03  Rotate'),(38,'04  Dock'),(48,'05  Deploy')]:
        scene.timeline_markers.new(txt,frame=f)
    mats={}
    for name in [B,D,L,E,'Alloy']:
        m=bpy.data.materials.new(name)
        m.use_nodes=True
        m.use_backface_culling=True
        p=m.node_tree.nodes.get('Principled BSDF')
        if name=='Alloy':
            v=m.node_tree.nodes.new('ShaderNodeVertexColor')
            v.layer_name='Color'
            v.location=(-560,240)
            m.node_tree.links.new(v.outputs['Color'],p.inputs['Base Color'])
        else:
            p.inputs['Base Color'].default_value=colors[name]
            m.diffuse_color=colors[name]
        p.inputs['Metallic'].default_value=.16 if name!='Alloy' else .32
        p.inputs['Roughness'].default_value=.36
        if name==E:
            p.inputs['Emission Color'].default_value=colors[E]
            p.inputs['Emission Strength'].default_value=1.65
        mats[name]=m
def vec(v): return Vector((v[0],-v[1],v[2]))
def rot(v): return Euler(tuple(map(rad,v)),'XYZ')
def mirror(s,pts): return [(s*x,y) for x,y in pts]
def offset(x,y,pts): return [(x+a,y+b) for a,b in pts]
def pose(x,d,z,rx=0,ry=0,rz=0):return ((x,d,z),(rx,ry,rz))
class Part:
    def __init__(self,name):
        self.name=name
        self.v=[]; self.f=[]; self.c=[]
    def poly(self,m,pts,depth,c=(0,0,0),ax='f',be=.017,r=(0,0,0),taper=1,back=None):
        """Arbitrary inset prism. Face bevels are explicitly modelled to keep exports deterministic."""
        count=len(pts); cx=sum(x for x,y in pts)/count; cy=sum(y for x,y in pts)/count
        wx=max(x for x,y in pts)-min(x for x,y in pts); wy=max(y for x,y in pts)-min(y for x,y in pts)
        be=min(be,depth*.4,wx*.21,wy*.21); h=depth*.5
        layers=[(-h,be,1.),(-h+be,0,1.),(h-be,0,taper),(h,be,taper)] if be>0 else [(-h,0,1.),(h,0,taper)]
        c=vec(c); tr=rot(r).to_matrix()
        ix=len(self.v)
        for delta,b,q in layers:
            for a,v in pts:
                x=cx+(a-cx)*(1-2*b/wx)*q; y=cy+(v-cy)*(1-2*b/wy)*q
                p={'f':(x,delta,y),'x':(delta,x,y),'z':(x,y,delta)}[ax]
                self.v.append(c+tr@vec(p))
        self.f.append(tuple(ix+i for i in range(count)))
        self.c.append(back or m)
        for j in range(len(layers)-1):
            for i in range(count):
                a=ix+j*count+i; b=ix+j*count+(i+1)%count
                self.f.append((a,b,b+count,a+count));self.c.append(m)
        self.f.append(tuple(ix+(len(layers)-1)*count+i for i in range(count)))
        self.c.append(m)
    def box(self,m,x,d,z,w,l,h,k=.04,ax='f',be=.016,r=(0,0,0),taper=1):
        a,b,c={'f':(w,h,l),'x':(l,h,w),'z':(w,l,h)}[ax];a/=2;b/=2;k=min(k,a*.83,b*.83)
        pts=[(-a+k,-b),(a-k,-b),(a,-b+k),(a,b-k),(a-k,b),(-a+k,b),(-a,b-k),(-a,-b+k)] if k>0 else [(-a,-b),(a,-b),(a,b),(-a,b)]
        self.poly(m,pts,c,(x,d,z),ax,be,r,taper)
    def cyl(self,m,x,d,z,radius,length,ax='f',n=12,be=.012,taper=1,r=(0,0,0)):
        pts=[(radius*cos((i+.5)*2*pi/n),radius*sin((i+.5)*2*pi/n)) for i in range(n)]
        self.poly(m,pts,length,(x,d,z),ax,be,r,taper)
    def plate(self,m,s,pts,d,depth=.05,be=.01):
        self.poly(m,mirror(s,pts),depth,(0,d,0),be=be)
    def ring(self,x,d,z,r,ax='f',glow=True,direction=1):
        for m,size,pos,h in [(K,1,0,.04),(T,.81,.025,.025),(G,.62,.04,.02),(E if glow else K,.43,.054,.015)]:
            a=direction*pos
            self.cyl(m,x+(a if ax=='x' else 0),d+(a if ax=='f' else 0),z+(a if ax=='z' else 0),r*size,h,ax,be=.005)
    def finish(self,*keys):
        mesh=bpy.data.meshes.new(self.name+' / panels')
        # Recalculate face winding for mirrored pieces. Preserve independent paint via material slots until baked.
        mesh.from_pydata(self.v,[],self.f)
        names=list(colors)
        mesh.polygons.foreach_set('material_index',[names.index(c) for c in self.c])
        bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);bm.to_mesh(mesh);bm.free()
        attr=mesh.color_attributes.new('Color','BYTE_COLOR','CORNER')
        ids=[]
        for p in mesh.polygons:
            m=names[p.material_index]
            shade=m if m in mats else 'Alloy'
            if shade not in ids:
                ids.append(shade);mesh.materials.append(mats[shade])
            p.material_index=ids.index(shade)
            color=colors[m] if shade=='Alloy' else (1,1,1,1)
            for i in p.loop_indices: attr.data[i].color=color
        mesh.update()
        obj=bpy.data.objects.new(self.name,mesh)
        scene.collection.objects.link(obj)
        for frame,(p,r) in keys:
            obj.location=vec(p);obj.rotation_euler=rot(r)
            obj.keyframe_insert(data_path='location',frame=frame)
            obj.keyframe_insert(data_path='rotation_euler',frame=frame)
        return obj

def face(style,keys):
    a=Part('Head')
    # Armored crown, temple cameras and recessed optics.
    a.box(K,0,.02,-.055,.435,.45,.37,.09)
    a.box(B if style!=1 else W,0,-.04,.045,.535,.45,.42,.1,be=.038)
    a.box(G,0,.188,.024,.465,.174,.235,.066)
    a.box(K,0,.266,.028,.431,.07,.171,.041)
    if style==0:
        a.box(E,0,.305,.045,.37,.035,.065,.025,be=.004)
        a.box(W,0,.014,.213,.17,.55,.118,.03,ax='x')
        a.box(E,0,.296,.21,.102,.028,.05,.008,be=.003)
        a.box(G,0,.254,-.112,.316,.12,.148,.025)
        for i in range(-2,3): a.box(K,i*.046,.318,-.114,.022,.015,.091,.003,be=0)
    else:
        for s in (-1,1):
            a.plate(E,s,[(.018,.035),(.188,.088),(.16,.008),(.045,-.012)],.304,.019,.001)
        a.box(W,0,.282,-.068,.174,.112,.167,.04,be=.012,taper=.78)
        a.box(R,0,.28,-.167,.103,.123,.078,.02)
        a.box(D,0,.001,.201,.116,.49,.138,.023,ax='x')
        a.box(E,0,.258,.212,.072,.031,.05,.004)
    for s in (-1,1):
        a.box(W if style!=1 else B,s*.221,.154,-.058,.119,.232,.263,.04,ax='x',r=(0,-s*9,0))
        a.cyl(G,s*.268,-.013,.016,.129,.086,'x')
        a.cyl(Y,s*.312,-.013,.016,.078,.03,'x')
        a.plate(B if style!=1 else W,s,[(0,.083),(.255,.135),(.222,.21),(.06,.198),(0,.146)],.233,.147,.01)
        if style==1:
            a.plate(Y,s,[(.015,.117),(.348,.342),(.296,.222),(.086,.094)],.318,.044,.007)
        if style==2 or (style==0 and s==1):
            a.box(D,s*.238,-.067,.234,.061,.082,.401,.011,r=(-18,s*10,0))
            a.box(L,s*.266,-.117,.396,.045,.072,.097,.012,r=(-18,s*10,0))
    a.finish(*keys)

def torso(style):
    a=Part('Core')
    a.box(K,0,-.047,-.064,.831,.592,.78,.154)
    for z in (-.4,-.309,-.218): a.box(G,0,.124,z,.559,.44,.094,.022,ax='z')
    a.box(D,0,-.003,.119,1.038,.623,.467,.127,be=.04)
    a.cyl(T,0,-.044,.384,.19,.154,'z')
    a.box(B,0,.211,.032,.765,.356,.5,.154,be=.033,taper=.82)
    for s in (-1,1):
        a.plate(W,s,[(.113,.122),(.416,.359),(.557,.281),(.436,.068),(.179,-.068)],.261,.273,.028)
        a.plate(B if style!=2 else D,s,[(.061,.202),(.428,.375),(.596,.31),(.409,.186),(.146,.081)],.349,.183,.023)
        a.plate(L,s,[(.129,.167),(.423,.295),(.45,.264),(.173,.121)],.448,.024,.004)
        a.plate(K,s,[(.195,.03),(.409,.143),(.342,-.066),(.243,-.1)],.408,.058,.008)
        for j in range(3):
            a.box(Y,s*(.261+j*.023),.446,-.05+j*.056,.087,.027,.021,.005,r=(0,-s*19,0))
        a.box(B,s*.385,.022,-.216,.226,.487,.241,.06,r=(0,s*22,0))
        a.box(T,s*.295,-.314,.073,.258,.091,.446,.046)
        for j in range(4):a.box(K,s*.295,-.364,.186-j*.08,.188,.019,.047,.01,be=.002)
    if style==0: a.ring(0,.409,.087,.176)
    else:
        a.poly(K,[(-.194,.218),(.194,.218),(.112,-.047),(0,-.098),(-.112,-.047)],.151,(0,.383,0),be=.018)
        a.poly(E,[(-.111,.165),(.111,.165),(0,-.002)],.021,(0,.464,0),be=.004)
    return a
def pelvis():
    a=Part('Pelvis')
    a.box(G,0,-.04,.003,.877,.51,.275,.065,ax='z')
    a.box(K,0,.079,-.035,.343,.439,.292,.071)
    a.box(W,0,.275,-.031,.289,.125,.254,.042)
    a.box(Y,0,.342,.022,.178,.031,.103,.019)
    for s in (-1,1):
        a.plate(B,s,[(.145,.124),(.427,.154),(.53,-.159),(.432,-.216),(.208,-.159)],.25,.172,.036)
        a.plate(W,s,[(.218,-.03),(.449,-.059),(.461,-.117),(.237,-.089)],.337,.03,.004)
        a.box(D,s*.456,-.062,.004,.158,.363,.334,.043,ax='x',r=(0,-s*21,0))
    return a
def fist(a,z,d=0):
    a.box(K,0,d,z,.292,.334,.282,.075)
    for i in range(-1,2):a.box(G,.089*i,d+.131,z,.082,.106,.154,.023,be=.011)
    a.box(T,0,d+.19,z+.034,.228,.034,.031,.008,be=.004)

def track(a,s,z,side):
    x=s*side
    # Tungsten belts around five distinct hub assemblies.
    a.box(K,x,0,z,.16,.572,1.176,.192,'x',.019)
    a.box(G,x+s*.071,0,z,.059,.438,1.05,.144,'x',.012)
    for j in range(9):
        for q in (-1,1):
            a.box(G,x,.284*q,z+(j-4)*.097,.168,.036,.073,.012,be=.006)
    for q in (-1,1):
        a.box(G,x,q*.208,z+.493*q,.163,.043,.182,.014,be=.009,r=(45,0,0))
        a.box(G,x,q*.208,z-.493*q,.163,.043,.182,.014,be=.009,r=(-45,0,0))
    for j in (-1,0,1):
        a.cyl(K,x+s*.092,0,z+.328*j,.167,.05,'x')
        a.cyl(T,x+s*.12,0,z+.328*j,.122,.04,'x')
        a.cyl(G,x+s*.144,0,z+.328*j,.077,.028,'x',8)
        a.cyl(Y if j==0 else K,x+s*.16,0,z+.328*j,.041,.022,'x',8,.003)
    for j in (-1,1):
        a.cyl(T,x+s*.129,-.134,z+.158*j,.072,.026,'x',10,.005)
def bastion():
    torso(0).finish((0,pose(0,0,1.702)),(8,pose(0,0,1.825)),(24,pose(0,.186,1.198,-67)),(40,pose(0,.386,.565,-90)),(44,pose(0,.386,.612,-90)),(48,pose(0,.386,.589,-90)))
    face(0,[(0,pose(0,.061,2.302)),(9,pose(0,.111,2.214)),(20,pose(0,.421,1.452)),(39,pose(0,.889,.464)),(48,pose(0,.889,.496))])
    pelvis().finish((0,pose(0,0,1.227)),(8,pose(0,0,1.282)),(21,pose(0,-.109,.846,-71)),(40,pose(0,.076,.311,-90)),(48,pose(0,.076,.303,-90)))
    for s,side in ((1,'L'),(-1,'R')):
        a=Part('Leg'+side)
        a.box(G,0,-.052,-.459,.392,.387,.92,.081)
        a.box(T,0,.061,-.237,.403,.427,.347,.087)
        a.box(D,0,-.009,-.741,.516,.569,.632,.089,ax='x')
        a.box(B,0,.119,-.799,.53,.377,.481,.087)
        a.box(W,0,.252,-.492,.448,.239,.35,.069,be=.027)
        a.box(B,0,.365,-.443,.305,.091,.167,.035)
        a.box(Y,0,.417,-.456,.205,.031,.044,.004)
        for j in (-1,1): a.box(T,0,.314,-.786+j*.041,.313,.027,.031,.009,be=.004)
        a.box(G,0,.087,-1.173,.436,.366,.031,.058,ax='z',be=.008)
        a.box(K,0,.087,-1.191,.349,.287,.017,.041,ax='z',be=.005)
        for j in (-1,0,1):a.box(T,0,.087+.071*j,-1.205,.281,.035,.021,.008,'z',.004)
        a.box(K,0,.062,-1.102,.578,.699,.151,.112,'z')
        a.box(B,0,.124,-1.003,.569,.588,.151,.061,'x')
        a.box(W,0,.423,-1.011,.426,.055,.089,.021)
        track(a,s,-.587,.289)
        a.finish((0,pose(s*.399,0,1.178)),(8,pose(s*.48,.036,1.232,-4,0,6*s)),(18,pose(s*.664,.039,.984,-39,0,6*s)),(30,pose(s*.798,.017,.368,-90)),(38,pose(s*.703,.009,.303,-90)),(48,pose(s*.703,.009,.303,-90)))
        a=Part('Arm'+side)
        a.box(K,0,0,-.303,.373,.414,.946,.063)
        a.box(T,0,0,-.359,.439,.437,.269,.034)
        a.box(B,0,.061,-.634,.502,.513,.452,.087)
        a.box(D,0,.244,-.639,.371,.193,.344,.053)
        a.box(W,0,.332,-.646,.252,.072,.281,.051)
        a.box(Y,0,.374,-.597,.151,.021,.044,.008)
        fist(a,-.94,.099)
        track(a,s,-.466,.264)
        a.finish((0,pose(s*.762,0,1.839,-10,-s*3)),(10,pose(s*1.068,-.054,1.89,8,-s*6)),(20,pose(s*.977,-.633,1.471,3,-s*9)),(31,pose(s*.824,-1.049,.824,-63)),(39,pose(s*.703,-1.054,.303,-90)),(48,pose(s*.703,-1.054,.303,-90)))
        a=Part('Shoulder'+side)
        a.box(D,0,0,0,.636,.702,.566,.127)
        a.box(W,0,.013,.053,.698,.732,.521,.129,be=.03)
        a.box(B,0,-.028,.117,.727,.73,.492,.129,be=.043)
        a.box(B,0,.29,.042,.598,.271,.424,.089)
        a.box(K,0,.424,.071,.466,.066,.29,.052)
        for i in (-1,0,1):
            for j in (-1,1):
                a.cyl(G,i*.133,.463,.069+j*.067,.061,.041,'f',8,.006)
                a.cyl(Y if j==1 else R,i*.133,.487,.069+j*.067,.038,.022,'f',8,.004)
        a.box(T,-s*.132,-.02,.359,.171,.46,.052,.046,'z')
        for i in range(4):a.box(K,-s*.132,-.173+i*.093,.385,.122,.052,.014,.006,'z',.003)
        a.box(W,s*.123,-.022,.365,.094,.559,.038,.011,'z')
        a.box(Y,s*.22,-.022,.365,.046,.559,.037,.011,'z')
        a.box(G,0,-.388,.053,.477,.038,.32,.062)
        for j in range(5):a.box(T,-.158+j*.079,-.417,.051,.037,.031,.248,.008,be=.006)
        a.box(W,s*.354,-.022,.092,.052,.391,.181,.053,'x')
        a.box(B,s*.383,-.028,.091,.018,.282,.092,.021,'x',.004)
        a.finish((0,pose(s*.792,0,1.996,0,-s*6)),(10,pose(s*1.063,-.084,2.072,0,-s*17)),(24,pose(s*.928,-.66,1.537,-29)),(37,pose(s*.692,-.825,.757,-73)),(44,pose(s*.645,-.816,.722,-90)),(48,pose(s*.645,-.816,.749,-90)))
    a=Part('Turret')
    a.box(G,0,0,-.077,.949,.518,.453,.083)
    a.box(B,0,0,.117,.937,.586,.414,.106,be=.04)
    a.box(W,0,.141,.147,.823,.346,.213,.061)
    a.box(D,0,-.026,.297,.618,.497,.138,.069,'z')
    a.box(K,0,-.018,.371,.375,.256,.061,.04,'z')
    a.box(E,0,.003,.408,.274,.083,.023,.024,'z')
    for s in (-1,1):
        a.cyl(T,s*.477,0,.093,.145,.074,'x')
        a.cyl(K,s*.517,0,.093,.088,.041,'x')
    a.finish((0,pose(0,-.503,1.653)),(9,pose(0,-.64,1.814)),(23,pose(0,-.746,1.552)),(38,pose(0,-.182,.981)),(48,pose(0,-.152,.922)))
    for s,side in ((1,'L'),(-1,'R')):
        a=Part('Cannon'+side)
        a.cyl(G,0,.277,0,.148,.538,'f',10)
        a.cyl(B,0,.397,0,.156,.341,'f',8)
        a.cyl(T,0,.585,0,.115,.126)
        a.cyl(K,0,.808,0,.087,.418)
        a.cyl(Y,0,.756,0,.097,.068)
        a.cyl(G,0,1.086,0,.128,.369,'f',8)
        a.cyl(T,0,1.24,0,.139,.112,'f',8)
        a.cyl(K,0,1.302,0,.095,.035,'f',8)
        a.cyl(E,0,1.323,0,.061,.013,'f',8,.004)
        a.finish((0,pose(s*.299,-.473,1.714,-112,s*8)),(10,pose(s*.301,-.619,1.855,-110,s*9)),(23,pose(s*.264,-.692,1.648,-91)),(38,pose(s*.199,-.156,1.062,-31)),(46,pose(s*.188,-.117,1,-1)),(48,pose(s*.188,-.117,1,-4)))
def falcon():
    torso(1).finish((0,pose(0,0,1.663)),(7,pose(0,.044,1.59,8)),(16,pose(0,.034,1.886,36)),(28,pose(0,.029,1.481,88)),(40,pose(0,.025,.958,90)),(48,pose(0,.025,.89,90)))
    face(1,[(0,pose(0,.046,2.227)),(8,pose(0,.064,2.151,12)),(16,pose(0,.307,2.162,24)),(30,pose(0,.462,1.386,45)),(42,pose(0,.412,.768,60)),(48,pose(0,.412,.741,60))])
    pelvis().finish((0,pose(0,0,1.213)),(8,pose(0,0,1.149,5)),(16,pose(0,-.21,1.633,42)),(28,pose(0,-.316,1.444,83)),(40,pose(0,-.327,.905,90)),(48,pose(0,-.327,.831,90)))
    for s,side in ((1,'L'),(-1,'R')):
        a=Part('Leg'+side)
        a.box(G,0,-.041,-.316,.313,.312,.702,.058)
        a.box(W,0,.007,-.207,.366,.378,.381,.081,be=.023)
        a.box(T,0,.191,-.237,.182,.053,.176,.03)
        a.cyl(K,0,-.017,-.48,.168,.39,'x')
        a.cyl(T,s*.196,-.017,-.48,.103,.042,'x')
        a.cyl(B,0,-.031,-.793,.242,.556,'z',8,.026,taper=.84)
        a.box(D,0,-.114,-.78,.324,.411,.488,.079,ax='x')
        a.plate(W,s,[(-.157,-.537),(-.033,-.31),(.102,-.331),(.177,-.562),(.11,-.864),(.034,-.952),(-.136,-.799)],.155,.227,.019)
        a.plate(B,s,[(-.082,-.558),(-.032,-.382),(.083,-.361),(.113,-.624),(.035,-.769)],.256,.128,.011)
        a.box(Y,0,.326,-.477,.082,.02,.048,.01,be=.005)
        a.box(G,0,.032,-1.064,.392,.441,.123,.051,ax='x')
        a.cyl(K,0,-.066,-1.087,.19,.151,'z',10,.008)
        a.cyl(T,0,-.066,-1.144,.164,.046,'z',10,.008)
        a.cyl(E,0,-.066,-1.174,.124,.026,'z',10,.005)
        a.box(K,0,.251,-1.129,.343,.313,.103,.032,ax='z')
        a.box(B,0,.234,-1.054,.382,.412,.166,.06,ax='z',be=.028,taper=.87)
        a.box(W,0,.381,-1.031,.248,.128,.094,.031,ax='x')
        a.poly(B,[(-.061,-.534),(-.372,-.682),(-.664,-1.06),(-.579,-1.147),(-.149,-1.009)],.075,(s*.161,0,0),'x',.012)
        a.poly(W,[(-.487,-.839),(-.664,-1.06),(-.579,-1.147),(-.421,-1.093)],.081,(s*.161,0,0),'x',.006)
        a.poly(Y,[(-.35,-.908),(-.463,-.879),(-.492,-.929),(-.39,-.95)],.088,(s*.161,0,0),'x',.003)
        a.finish((0,pose(s*.296,.024,1.192,0,-s*5,s*7)),(7,pose(s*.339,.109,1.159,10,-s*5,s*9)),(15,pose(s*.359,-.12,1.654,36,-s*9,s*5)),(24,pose(s*.345,-.212,1.548,99,-s*6)),(34,pose(s*.262,-.286,1.183,90)),(46,pose(s*.227,-.205,.825,90)),(48,pose(s*.227,-.205,.833,90)))
        a=Part('Shoulder'+side)
        a.box(G,0,.018,-.052,.429,.469,.354,.082)
        a.plate(B,s,[(-.237,.055),(-.162,.192),(.217,.275),(.351,-.073),(.288,-.217),(-.146,-.118)],0,.594,.029)
        a.plate(W,s,[(-.235,.101),(.187,.289),(.327,.272),(.364,.131),(-.026,.038),(-.198,.03)],.097,.475,.022)
        a.plate(D,s,[(-.085,-.032),(.277,.039),(.31,-.052),(.239,-.151),(-.013,-.089)],.286,.088,.009)
        a.plate(E,s,[(-.016,-.024),(.238,.021),(.241,-.017),(.01,-.06)],.34,.018,.004)
        a.plate(B,s,[(.196,.112),(.379,.373),(.397,.097),(.353,-.231),(.222,-.122)],-.086,.326,.021)
        a.box(Y,s*.339,-.157,.134,.098,.271,.053,.015,r=(0,0,s*5))
        a.finish((0,pose(s*.656,.015,1.857,0,-s*9)),(10,pose(s*.795,.051,1.864,11,-s*22)),(24,pose(s*.835,.21,1.586,59,-s*17)),(36,pose(s*.665,.331,1.013,105)),(48,pose(s*.563,.318,.753,90)))
        a=Part('Arm'+side)
        a.box(K,0,0,-.193,.28,.317,.592,.079)
        a.box(W,0,.012,-.197,.302,.371,.27,.042)
        a.cyl(T,0,-.021,-.412,.132,.326,'x')
        a.box(D,0,.014,-.561,.367,.401,.356,.068)
        a.box(B,0,.142,-.587,.346,.244,.328,.079)
        a.box(W,0,.255,-.552,.225,.083,.176,.042)
        a.box(Y,0,.308,-.495,.161,.023,.046,.012)
        fist(a,-.83,.037)
        a.poly(B,[(-.203,-.317),(-.005,-.181),(.253,-.599),(.126,-1.087),(-.073,-.851)],.148,(s*.183,0,0),'x',.017)
        a.poly(W,[(-.143,-.331),(-.009,-.235),(.149,-.488),(.006,-.822)],.042,(s*.253,0,0),'x',.008)
        a.poly(E,[(.11,-.32),(.208,-.409),(.289,-.791),(.126,-1.153),(.097,-1.102),(.195,-.635)],.07,(s*.194,0,0),'x',.006)
        a.finish((0,pose(s*.688,.056,1.746,-25 if s==1 else -8,-s*9)),(8,pose(s*.804,.097,1.735,-27,-s*18)),(16,pose(s*.964,.191,1.898,19,-s*29)),(27,pose(s*.797,.162,1.379,81,-s*10)),(38,pose(s*.627,.084,.963,90)),(48,pose(s*.621,.029,.829,90)))
        a=Part('Wing'+side)
        a.cyl(G,0,0,0,.143,.27,'f')
        a.cyl(T,0,.147,0,.094,.058,'f')
        a.poly(D,mirror(s,[(-.09,.429),(.163,.446),(1.165,-.673),(1.145,-.917),(.483,-.633),(.069,-.671)]),.096,ax='z',be=.017)
        a.poly(B,mirror(s,[(-.084,.407),(.171,.445),(1.133,-.658),(1.148,-.831),(.519,-.571),(.04,-.634)]),.126,ax='z',be=.02)
        a.poly(W,mirror(s,[(.161,.456),(1.15,-.657),(1.153,-.807),(.094,.216)]),.142,ax='z',be=.008)
        a.poly(W,mirror(s,[(.93,-.481),(1.157,-.67),(1.152,-.874),(.788,-.693)]),.147,ax='z',be=.007)
        a.poly(Y,mirror(s,[(.943,-.463),(.994,-.532),(.872,-.754),(.806,-.721)]),.158,ax='z',be=.004)
        a.poly(L,mirror(s,[(.145,.025),(.689,-.514),(.597,-.551),(.35,-.358)]),.133,ax='z',be=.006)
        a.poly(G,mirror(s,[(.079,.176),(.368,-.352),(.346,-.637),(.101,-.742)]),.194,ax='z',be=.013)
        for j in range(4):
            a.box(T,s*.225,-.304-.077*j,0,.178,.033,.207,.005,'z',.004)
        a.cyl(B,s*1.083,-.641,0,.075,.661,'f',8,.011,taper=.61)
        a.cyl(E,s*1.083,-.966,0,.061,.071,'f',8,.009)
        a.finish((0,pose(s*.308,-.499,1.752,27,-s*51,-s*14)),(8,pose(s*.321,-.579,1.701,25,-s*45,-s*8)),(18,pose(s*.372,-.629,1.946,28,-s*50,-s*6)),(32,pose(s*.259,-.091,1.54,0,-s*16,0)),(41,pose(s*.22,.019,1.16,0,s*6)),(48,pose(s*.226,.056,1.087,0,-s*3)))
    a=Part('Nose')
    a.poly(D,[(-.298,.367),(.298,.367),(.364,-.325),(.055,-1.402),(-.055,-1.402),(-.364,-.325)],.231,be=.036)
    a.poly(B,[(-.287,.387),(.287,.387),(.32,-.396),(.038,-1.461),(-.038,-1.461),(-.32,-.396)],.229,(0,.071,0),be=.047)
    for s in (-1,1):
        a.plate(W,s,[(.229,.223),(.34,-.268),(.079,-1.324),(.063,-.994),(.194,-.318)],.177,.086,.013)
        a.plate(L,s,[(.237,-.717),(.468,-.292),(.24,-.349)],.04,.109,.008)
    a.box(W,0,.147,-1.166,.091,.168,.294,.041)
    a.poly(G,[(-.163,.206),(.163,.206),(.236,-.197),(.114,-.697),(0,-.794),(-.114,-.697),(-.236,-.197)],.185,(0,.181,0),be=.037,taper=.87)
    a.poly(V,[(-.103,.179),(.103,.179),(.202,-.203),(.084,-.639),(0,-.73),(-.084,-.639),(-.202,-.203)],.127,(0,.283,0),be=.049,taper=.77)
    a.plate(E,1,[(.059,.054),(.154,-.215),(.083,-.524),(.107,-.209)],.343,.016,.002)
    a.box(Y,0,.295,.228,.187,.052,.056,.011)
    a.finish((0,pose(0,-.517,1.821)),(8,pose(0,-.648,1.72,11)),(18,pose(0,-.732,2.123,-3)),(30,pose(0,-.329,1.728,-52)),(38,pose(0,.011,1.433,-91)),(48,pose(0,.051,1.053,-90)))

def lancer():
    core=torso(2)
    core.box(B,0,-.332,-.038,.88,.389,.679,.132)
    core.box(G,0,-.488,-.024,.762,.176,.46,.066)
    for s in (-1,1):
        core.cyl(T,s*.337,-.333,.282,.121,.443,'z',8)
        for i in range(3):
            core.box(D,s*.208,-.573,.149-i*.121,.312,.045,.074,.019)
    core.finish((0,pose(0,.015,1.675)),(9,pose(0,-.038,1.819,-5)),(19,pose(0,-.109,1.456,7)),(32,pose(0,-.105,.957,23)),(41,pose(0,-.075,.857,18)),(48,pose(0,-.07,.925,19)))
    face(2,[(0,pose(0,.076,2.224)),(10,pose(0,.122,2.323,7)),(24,pose(0,.415,1.457,10)),(32,pose(0,.41,.966)),(41,pose(0,.43,.811)),(48,pose(0,.431,.901))])
    pelvis().finish((0,pose(0,0,1.198)),(10,pose(0,-.048,1.277)),(21,pose(0,-.27,1.181,-21)),(34,pose(0,-.405,.758,-33)),(41,pose(0,-.416,.641,-29)),(48,pose(0,-.394,.718,-27)))
    for s,side in ((1,'L'),(-1,'R')):
        a=Part('Leg'+side)
        a.box(K,0,0,-.309,.319,.361,.747,.058)
        a.box(T,0,.028,-.234,.357,.369,.296,.055)
        a.box(W,0,.171,-.239,.309,.142,.279,.041)
        a.box(G,0,-.062,-.773,.329,.37,.629,.067)
        a.cyl(T,0,-.031,-.511,.154,.509,'x')
        a.cyl(G,s*.256,-.031,-.511,.111,.041,'x',8)
        a.cyl(Y,s*.278,-.031,-.511,.067,.022,'x',8)
        a.box(B,0,.07,-.716,.458,.445,.384,.096)
        a.plate(D,s,[(-.173,-.484),(-.098,-.329),(.228,-.42),(.199,-.671),(.092,-.814),(-.074,-.706)],.275,.173,.018)
        a.plate(W,s,[(-.137,-.462),(-.095,-.371),(.196,-.438),(.152,-.609),(.078,-.702),(-.056,-.623)],.368,.043,.008)
        a.box(B,0,.397,-.511,.213,.02,.067,.017,be=.004)
        a.box(G,0,.174,-.941,.285,.126,.326,.045)
        for i in range(3):a.box(T,0,.244,-.833-.069*i,.236,.042,.034,.01,be=.006)
        a.poly(B,[(-.14,-.883),(-.294,-.59),(-.343,-.436),(-.235,-.38),(-.06,-.579)],.388,ax='x')
        a.box(T,0,-.191,-1.04,.287,.256,.21,.071,'x')
        a.box(K,0,-.242,-1.074,.253,.211,.147,.046,'x')
        a.box(K,0,.077,-1.104,.411,.642,.132,.069,'z')
        for j in (-1,1):
            a.poly(B,[(-.113,-1.073),(.004,-.916),(.277,-.982),(.449,-1.123),(.399,-1.16),(-.14,-1.157)],.188,(j*.113,0,0),'x')
            a.box(W,j*.113,.322,-1.051,.139,.196,.079,.017,'x',r=(36,0,0))
        a.finish((0,pose(s*.339,.021,1.179,0,-s*6,s*5)),(12,pose(s*.397,-.034,1.274,5,-s*11)),(24,pose(s*.561,-.304,1.081,28,-s*18,s*12)),(34,pose(s*.555,-.425,.846,44,-s*35,s*22)),(41,pose(s*.531,-.464,.759,48,-s*35,s*25)),(48,pose(s*.511,-.389,.857,43,-s*33,s*10)))
        a=Part('Arm'+side)
        a.box(G,0,-.033,-.246,.328,.32,.65,.059)
        a.box(K,0,-.042,-.565,.329,.339,.406,.053)
        a.cyl(T,0,-.037,-.333,.124,.431,'x')
        a.box(W,0,.04,-.264,.358,.336,.259,.051)
        a.box(B,0,.039,-.577,.449,.424,.388,.076)
        fist(a,-.867,.091)
        # Folded ground spikes and composite guards.
        a.poly(D,[(-.218,-.361),(.139,-.249),(.389,-.404),(.317,-.708),(.118,-1.028),(-.149,-.741)],.209,(s*.183,0,0),'x',.019)
        a.poly(B,[(-.209,-.349),(.084,-.215),(.384,-.387),(.293,-.646),(.109,-.924),(-.121,-.692)],.283,(s*.212,0,0),'x',.019)
        a.poly(W,[(-.109,-.522),(.238,-.31),(.379,-.381),(.311,-.506),(-.09,-.665)],.294,(s*.212,0,0),'x',.017)
        a.poly(Y,[(-.049,-.76),(.301,-.519),(.26,-.607),(-.021,-.803)],.301,(s*.212,0,0),'x',.006)
        a.ring(s*.352,.059,-.413,.124,'x',True,s)
        a.box(G,s*.198,.048,-.832,.132,.236,.351,.029,'x',r=(11,0,0))
        a.box(T,s*.198,.021,-1.037,.168,.294,.09,.029,'x',r=(11,0,0))
        a.box(Y,-s*.043,.266,-.576,.141,.04,.159,.021)
        a.finish((0,pose(s*.701,.041,1.805,-10 if s==1 else -28,-s*7)),(9,pose(s*.894,.037,1.886,-28,-s*15)),(18,pose(s*.903,.061,1.596,-57,-s*24)),(30,pose(s*.644,.241,1.091,-41,-s*23,-s*19)),(41,pose(s*.537,.157,.786,-46,-s*28,-s*5)),(48,pose(s*.541,.149,.87,-39,-s*23,-s*5)))
        a=Part('Shoulder'+side)
        a.box(K,0,0,-.06,.61,.62,.442,.093)
        a.cyl(T,s*.291,.006,-.016,.211,.119,'x')
        a.cyl(D,s*.342,.006,-.016,.164,.087,'x')
        a.cyl(Y,s*.386,.006,-.016,.074,.027,'x',8)
        a.box(B,0,.013,.072,.623,.647,.339,.087,be=.032)
        a.box(W,0,.328,.034,.493,.226,.317,.063)
        a.box(D,0,.449,.019,.361,.053,.16,.041)
        for j in (-1,0,1):a.box(E,j*.096,.478,.019,.048,.029,.091,.012)
        a.box(L,0,-.057,.238,.512,.319,.044,.043,'z')
        a.finish((0,pose(s*.718,0,1.876)),(10,pose(s*.789,-.054,1.963,0,-s*15)),(24,pose(s*.79,-.014,1.423,0,-s*31)),(37,pose(s*.566,.124,.824,-6,-s*14)),(48,pose(s*.543,.157,.95,5,-s*17)))
    a=Part('Mortar')
    a.box(D,0,-.024,-.012,.549,.919,.471,.092,ax='x')
    a.box(B,0,-.047,.014,.581,.763,.507,.105)
    a.box(W,0,.101,.017,.596,.119,.522,.114)
    a.box(G,0,.349,.018,.523,.236,.439,.062)
    for i in (-1,0,1):
        for j in (-1,1):
            a.cyl(K,i*.147,.471,.099*j+.018,.079,.077,'f',8,.008)
            a.cyl(Y,i*.147,.516,.099*j+.018,.047,.048,'f',8,.007,taper=.59)
    a.box(K,0,-.141,.271,.342,.253,.023,.023,'z')
    for i in range(3):a.box(T,0,-.209+.068*i,.292,.281,.039,.027,.007,'z',.004)
    a.finish((0,pose(-.664,-.173,2.286,-14)),(12,pose(-.813,-.226,2.372,-26,0,-18)),(25,pose(-.767,-.45,1.731,-39,0,-18)),(37,pose(-.458,-.428,1.162,-27)),(48,pose(-.402,-.395,1.331,-37)))
    a=Part('Breech')
    a.box(G,0,.009,-.089,.509,.613,.593,.094)
    a.box(B,0,-.109,-.062,.537,.678,.508,.066)
    a.box(D,0,-.414,-.058,.459,.221,.372,.061)
    a.box(W,0,.113,-.001,.552,.172,.453,.054)
    for s in (-1,1):a.ring(s*.271,-.117,-.049,.149,'x',False,s)
    a.box(T,0,-.118,.203,.34,.403,.064,.032,'z')
    for j in range(4):a.box(K,0,-.252+j*.088,.242,.292,.044,.027,.007,'z',.004)
    a.finish((0,pose(.641,-.151,2.295,-18,0,8)),(9,pose(.68,-.24,2.432,-38)),(23,pose(.497,-.479,2.011,-44)),(37,pose(.184,-.484,1.35,-16)),(48,pose(.128,-.375,1.475,-12)))
    a=Part('Accelerator')
    a.box(K,0,.411,.003,.364,.611,.306,.058)
    a.box(B,0,.287,.003,.438,.377,.38,.056)
    a.box(T,0,.51,.003,.426,.098,.361,.064)
    a.box(G,0,.646,.003,.392,.225,.317,.046)
    for s in (-1,1):
        a.box(Y,s*.201,.643,0,.037,.116,.191,.017)
        a.box(W,s*.131,.229,.191,.087,.216,.043,.011,'z')
    a.box(K,0,.206,.213,.201,.388,.096,.027)
    a.box(E,0,.404,.214,.122,.034,.054,.016)
    a.finish((0,pose(.641,-.146,2.295,-18,0,8)),(9,pose(.68,-.233,2.432,-38)),(23,pose(.497,-.462,2.011,-44)),(37,pose(.184,-.32,1.396,-16)),(48,pose(.128,-.188,1.514,-12)))
    a=Part('Railgun')
    a.box(K,0,.424,0,.216,.826,.213,.044)
    a.cyl(E,0,.756,0,.124,.33,'f',8)
    for s in (-1,1):
        a.box(G,s*.144,.488,.002,.114,1.045,.302,.061,'x')
        a.box(B,s*.162,.806,.002,.112,.383,.314,.064,'x')
        a.box(W,s*.165,.874,.002,.119,.101,.325,.034,'x')
        a.box(E,s*.186,.385,.002,.042,.511,.073,.016,'x',.006)
        a.box(Y,s*.155,.584,.152,.052,.079,.033,.009,'z',.004)
        a.box(D,s*.155,.924,0,.131,.256,.193,.037,'x')
        a.box(T,s*.146,1.049,0,.133,.086,.229,.026)
    a.finish((0,pose(.679,.104,2.379,-18,0,8)),(9,pose(.68,-.026,2.59,-38)),(23,pose(.497,-.261,2.192,-44)),(37,pose(.184,.145,1.526,-16)),(43,pose(.136,.371,1.642,-12)),(48,pose(.128,.303,1.618,-12)))

def deploy(name):
    """Apply contact constraints to pads and bake telescoping hydraulic links between moving hardpoints."""
    units=scene.objects
    links=[]
    def link(label,a,b,pa=(0,0,0),pb=(0,0,0),radius=.085):
        rod=Part(label)
        rod.cyl(T,0,0,.5,radius*.74,1,'z',8,.01)
        rod.cyl(G,0,0,.239,radius,.478,'z',8,.018)
        rod.cyl(Y,0,0,.414,radius*1.015,.053,'z',8,.006)
        rod.cyl(K,0,0,.84,radius*.94,.29,'z',8,.011)
        rod.cyl(G,0,0,.707,radius*1.06,.066,'z',8,.008)
        obj=rod.finish()
        obj.rotation_mode='QUATERNION'
        links.append((obj,units[a],units[b],vec(pa),vec(pb)))
    for s,side in ((1,'L'),(-1,'R')):
        link('HipLink'+side,'Pelvis','Leg'+side,(s*.231,0,.015),(0,0,-.163),.096)
        link('Clavicle'+side,'Core','Shoulder'+side,(s*.309,-.012,.121),(0,0,.005),.1)
        link('Humerus'+side,'Shoulder'+side,'Arm'+side,(0,-.067,.008),(0,0,-.086),.086)
        if name=='mantis':
            link('RearSocket'+side,'Core','Spare'+side,(s*.207,-.13,0),(s*.101,.007,.063),.097)
            link('Wrist'+side,'Arm'+side,'Scythe'+side,(s*.039,.021,-.562),(0,0,0),.08)
        if name=='atlas':
            link('FrontAxle'+side,'Arm'+side,'RollerFront'+side,(0,0,-.724),(0,0,0),.13)
            link('RearAxle'+side,'Leg'+side,'RollerRear'+side,(0,0,-.681),(0,0,0),.13)
        if name=='viper':
            if s==1:link('Fork'+side,'Shoulder'+side,'WheelFront',(0,.013,-.042),(s*.233,0,0),.084)
            else:link('Swingarm'+side,'Core','WheelRear',(-.251,-.195,-.163),(s*.229,0,0),.092)
        if name=='falcon':
            link('Pylon'+side,'Core','Wing'+side,(s*.238,-.187,.094),(s*.159,0,0),.08)
    if name=='mantis':link('AbdominalHinge','Core','Abdomen',(0,-.152,-.095),(0,0,.143),.161)
    if name=='atlas':link('Driveshaft','Core','Motor',(0,-.071,.127),(0,-.047,0),.152)
    if name=='bastion':link('TurretLink','Core','Turret',(0,-.119,.134),(0,0,-.08),.161)
    if name=='lancer':
        link('MountR','Core','Mortar',(-.291,-.081,.141),(0,-.105,-.069),.111)
        link('MountL','Core','Breech',(.291,-.081,.141),(0,-.105,-.069),.129)
    if name=='falcon':link('CanopyLink','Core','Nose',(0,-.211,.006),(0,.019,.072),.15)
    link('Spine','Pelvis','Core',(0,-.154,.044),(0,-.162,-.184),.16)
    # First evaluate before adding keyframes so the original timing is preserved.
    adjusted={}
    for i in range(frames+1):
        scene.frame_set(i)
        for limb in (('TalonL','TalonR','LegL','LegR','ArmL','ArmR') if name=='mantis' else ('LegL','LegR','ArmL','ArmR')):
            if limb.startswith('Arm') and name not in ('lancer','mantis'):continue
            o=units[limb]
            h=min((o.matrix_world@v.co).z for v in o.data.vertices)
            if name=='mantis' and limb.startswith('Talon'):
                # Solve the ground constraint at the proximal joint, keeping the ankle pinned to its hinge.
                s=1 if limb.endswith('L') else -1
                outer=units['Spare'+limb[-1]]
                knee=outer.matrix_world@vec((s*.529,0,.21))
                height=h+knee.z-o.location.z
                u=max(0,min(1,(i-36)/6))
                shift=max(.001-height,(.001-height)*u*u*(3-2*u))
                correction=Vector((0,0,shift))
                adjusted[outer,i]=outer.location+correction
                adjusted[o,i]=knee+correction
                continue
            if name=='mantis' and limb.startswith('Arm'):
                u=max(0,min(1,(i-26)/15))
                lift=max(.001-h,(.001-h)*u*u*(3-2*u))
            elif name=='lancer' and limb.startswith('Arm'):
                u=max(0,min(1,(i-24)/13))
                lift=(.001-h)*u*u*(3-2*u)
            elif name in ('lancer','mantis'):
                lift=.001-h
            else:
                lift=max(0,.001-h)
            adjusted[o,i]=o.location+Vector((0,0,lift))
    for (o,i),p in adjusted.items():
        o.location=p
        o.keyframe_insert(data_path='location',frame=i)
    for i in range(frames+1):
        scene.frame_set(i)
        for obj,a,b,pa,pb in links:
            base=a.matrix_world@pa
            axis=b.matrix_world@pb-base
            obj.location=base
            obj.rotation_quaternion=axis.to_track_quat('Z','Y')
            obj.scale.z=axis.length
            for field in ('rotation_quaternion','location','scale'):obj.keyframe_insert(data_path=field,frame=i)

def studio(name):
    """Reusable Cycles rig, excluded from the game export and hidden in the work viewport."""
    studio=bpy.data.collections.new('Studio · Cycles')
    scene.collection.children.link(studio)
    cam=bpy.data.objects.new('Camera',bpy.data.cameras.new('Camera'))
    studio.objects.link(cam)
    cam.data.type='ORTHO';cam.data.ortho_scale=4.55
    scene.camera=cam
    scene.world=bpy.data.worlds.new('Hangar')
    scene.world.use_nodes=True
    scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.43,.51,.63,1)
    scene.world.node_tree.nodes.get('Background').inputs[1].default_value=.59
    scene.render.engine='CYCLES';scene.cycles.samples=24
    scene.cycles.max_bounces=3
    scene.cycles.use_denoising=True
    scene.render.resolution_x=960;scene.render.resolution_y=960;scene.render.resolution_percentage=100
    for pos,power in [((4,-5,8),879),((-4,2,4),500)]:
        lamp=bpy.data.objects.new('Light',bpy.data.lights.new('hangar','AREA'))
        studio.objects.link(lamp);lamp.location=pos
        lamp.rotation_euler=(-lamp.location).to_track_quat('-Z','Y').to_euler()
        lamp.data.energy=power*.58;lamp.data.size=4.5
    bpy.ops.mesh.primitive_plane_add(size=100,location=(0,0,-.014))
    floor=bpy.context.object
    floor.name='Studio ground'
    studio.objects.link(floor)
    scene.collection.objects.unlink(floor)
    t=Vector((0,0,1.32))
    cam.location=t+Vector((4.5,-7,5.8))
    cam.rotation_euler=(t-cam.location).to_track_quat('-Z','Y').to_euler()
    for obj in studio.objects:obj.hide_set(True)
    bpy.context.view_layer.objects.active=scene.objects['Core']
    scene.render.filepath='//frames/'+name+'-'
    scene.frame_set(0)

def preview(name):
    cam=scene.camera
    scene.cycles.samples=4
    scene.render.resolution_percentage=50
    for f in (0,48,23):
        scene.frame_set(f)
        t=Vector((0,0,1.412 if f==0 else (.94 if f==48 else 1.312)))
        cam.location=t+Vector((4.5,-7,5.4 if f==0 else 6.9))
        cam.rotation_euler=(t-cam.location).to_track_quat('-Z','Y').to_euler()
        scene.render.filepath=str(ROOT/f'{name}-{f}.png')
        bpy.ops.render.render(write_still=True)
def save(name):
    scene.frame_set(0)
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            sp=area.spaces.active
            sp.region_3d.view_distance=6.7
            sp.region_3d.view_rotation=Vector((4.5,-7,4.1)).to_track_quat('Z','Y')
            sp.region_3d.view_location=Vector((0,0,1.4))
            sp.shading.color_type='VERTEX'
            sp.shading.show_cavity=True
            sp.overlay.show_floor=False
            sp.overlay.show_axis_x=False
            sp.overlay.show_axis_y=False

    target=DEST/(name+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(target),export_format='GLB',export_yup=True,export_animation_mode='ACTIVE_ACTIONS',export_nla_strips_merged_animation_name='Transform',export_force_sampling=True,export_texcoords=False,export_optimize_animation_size=True)
    with open(target,'rb') as file:
        file.seek(12)
        ln,t=struct.unpack('<II',file.read(8))
        data=json.loads(file.read(ln))
        assert len(data.get('animations',[]))==1, data.keys()
        anim=data['animations'][0]
        print(name,anim['name'],len(anim['channels']),data['accessors'][anim['samplers'][0]['input']],len(data['meshes']),sum(len(m['primitives']) for m in data['meshes']))
        assert anim['name']=='Transform'
    for obj in scene.objects:
        mesh=obj.data
        swatch=mesh.color_attributes.new('Finish','BYTE_COLOR','CORNER')
        for p in mesh.polygons:
            label=mesh.materials[p.material_index].name
            for j in p.loop_indices:
                swatch.data[j].color=mesh.color_attributes['Color'].data[j].color if label=='Alloy' else colors[label]
        mesh.color_attributes.active_color=swatch
    studio(name)
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/(name+'.blend')),compress=True)
    if '--preview' in argv:preview(name)
if __name__=='__main__':
    sys.path.insert(0,str(ROOT))
    sys.dont_write_bytecode=True
    import extra
    requested=[v for v in argv if not v.startswith('--')] or ['bastion','falcon','lancer','viper','atlas','mantis']
    for name in requested:
        if name not in ('bastion','falcon','lancer','viper','atlas','mantis'):raise ValueError('Unknown model '+name)
        start()
        (globals().get(name) or getattr(extra,name))()
        deploy(name)
        save(name)
