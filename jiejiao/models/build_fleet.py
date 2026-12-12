"""街角车队 · procedural Blender 5.3 models
Run: blender -b --factory-startup -t 4 -P build_fleet.py
Coordinates: metres, Blender Y forward, Z up. GLTF -Z forward.
Every primitive remains a disconnected editable island, grouped by finish.
"""
from math import *
from itertools import product
from pathlib import Path
import bpy, os, sys
from mathutils import Vector as V, Euler
BASE=Path(__file__).resolve().parent
OUT=BASE.parent/"assets"
OUT.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene
X,Y,Z=[V(v) for v in ((1,0,0),(0,1,0),(0,0,1))]
def rgb(h):
    return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))+(1,)
def make_material(name,metal,rough,tex=None):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    tree=m.node_tree
    p=next(n for n in tree.nodes if n.type=='BSDF_PRINCIPLED')
    p.inputs['Metallic'].default_value=metal
    p.inputs['Roughness'].default_value=rough
    if tex:
        n=tree.nodes.new('ShaderNodeTexImage')
        n.image=bpy.data.images.load(str(BASE/tex))
        n.image.pack()
    else:
        n=tree.nodes.new('ShaderNodeVertexColor')
        n.layer_name="Color"
    n.location=(-450,240)
    tree.links.new(n.outputs[0],p.inputs['Base Color'])
    m.use_backface_culling=True
    return m
mats={
    "Paint":make_material('Pearl lacquer',.25,.26),
    "Trim":make_material('Interior and rubber',.04,.64),
    "Glass":make_material('Tinted glazing',.34,.145),
    "Alloy":make_material('Brightwork',.73,.21),
    "Wheel":make_material('Tire and rim',.16,.47)
}
class Part:
    def __init__(self,name,mat,origin):
        self.name,self.mat,self.origin=name,mat,V(origin)
        self.vertices,self.faces,self.colors,self.norm,self.uv=[],[],[],[],[]
    def vert(self,p,n,c):
        self.vertices.append(tuple(V(p)-self.origin))
        self.norm.append(tuple(V(n).normalized()))
        self.colors.extend(rgb(c) if isinstance(c,str) else c)
        return len(self.vertices)-1
    def face(self,*ix):
        a,b,c=[V(self.vertices[i]) for i in ix[:3]]
        norm=(b-a).cross(c-a)
        if norm.length<1e-10:return
        if norm.dot(sum((V(self.norm[i]) for i in ix),V()))<0:ix=ix[::-1]
        self.faces.append(ix)
    def poly(self,points,c,n):
        self.face(*(self.vert(p,n,c) for p in points))
    def finish(self):
        mesh=bpy.data.meshes.new(self.name)
        mesh.from_pydata(self.vertices,[],self.faces)
        mesh.materials.append(self.mat)
        if self.uv:
            layer=mesh.uv_layers.new()
            for loop in mesh.loops:layer.data[loop.index].uv=self.uv[loop.vertex_index]
        else:
            colors=mesh.color_attributes.new("Color",'BYTE_COLOR','POINT')
            colors.data.foreach_set("color",self.colors)
        mesh.polygons.foreach_set("use_smooth",[True]*len(self.faces))
        mesh.normals_split_custom_set_from_vertices(self.norm)
        mesh.update()
        obj=bpy.data.objects.new(self.name,mesh)
        collection.objects.link(obj)
        obj.location=self.origin
        return obj
def get(m):
    if active:return active
    if m not in parts:parts[m]=Part(name+'_'+m,mats[m],(0,0,0))
    return parts[m]
def begin(i):
    global parts,name,collection,active,index
    index=i
    name=('trike','micro','sedan','medic','tow','van')[i]
    collection=bpy.data.collections.new(name)
    scene.collection.children.link(collection)
    mats['Signs']=make_material('Vinyl '+name,.04,.44,'marks%d.png'%i)
    parts={}
    active=None
def end():
    bpy.ops.object.select_all(action='DESELECT')
    objs=[p.finish() for p in parts.values() if p.vertices]
    for obj in objs:obj.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
    bpy.context.view_layer.update()
    bpy.ops.export_scene.gltf(filepath=str(OUT/(name+'.glb')),export_format='GLB',use_selection=True,export_yup=True,export_materials='EXPORT',export_vertex_color='MATERIAL',export_all_vertex_colors=False,export_texcoords=True,export_normals=True,export_cameras=False,export_lights=False,export_animations=False)
    points=[V(c)+obj.location for obj in objs for c in obj.bound_box]
    print('FLEET',name,'xyz bounds:',[(round(min(p[i] for p in points),3),round(max(p[i] for p in points),3)) for i in range(3)],'tris',sum(len(f.vertices)-2 for obj in objs for f in obj.data.polygons))
    root=bpy.data.objects.new('Garage_'+name,None)
    collection.objects.link(root)
    for obj in objs:obj.parent=root
    root.location=((index-2.5)*3.55,0,0)
def quad(points,c,normal,m='Paint'):
    get(m).poly(points,c,normal)
def sign(i,center,width,height,normal=(0,-1,0)):
    n=V(normal).normalized()
    x=Z.cross(n).normalized()*width*.5
    z=n.cross(x).normalized()*height*.5
    o=V(center)
    part=get("Signs")
    part.poly([o-x-z,o+x-z,o+x+z,o-x+z],"ffffff",n)
    top=1-i*.25-.004
    bot=1-(i+1)*.25+.004
    part.uv.extend([(.006,bot),(.994,bot),(.994,top),(.006,top)])
def box(center,dims,c,r=0,m='Paint',rot=(0,0,0),steps=1):
    """Rounded cuboid, including true circular edge fillets and spherical corners."""
    p=get(m)
    ctr=V(center)
    half=V(dims)*.5
    r=min(r,min(half)*.98)
    axes=[Euler(rot).to_matrix()@v for v in (X,Y,Z)]
    sides=(-1,1)
    for i in range(3):
        j,k=(i+1)%3,(i+2)%3
        a,b,d=axes[i],axes[j],axes[k]
        for s in sides:
            o=ctr+s*a*half[i]
            p.poly([o+b*u*(half[j]-r)+d*v*(half[k]-r) for u,v in ((-1,-1),(1,-1),(1,1),(-1,1))],c,a*s)
        if not r:continue
        for u,v in product(sides,repeat=2):
            o=ctr+u*b*(half[j]-r)+v*d*(half[k]-r)
            for q in range(steps+1):
                t=pi*q/2/steps
                n=u*b*cos(t)+v*d*sin(t)
                cur=[p.vert(o+n*r+a*s*(half[i]-r),n,c) for s in sides]
                if q:p.face(prev[0],cur[0],cur[1],prev[1])
                prev=cur
    if not r:return
    for signs in product(sides,repeat=3):
        a,b,d=[axes[i]*s for i,s in enumerate(signs)]
        o=ctr+sum((axes[i]*signs[i]*(half[i]-r) for i in range(3)),V())
        for l in range(steps+1):
            row=[]
            for j in range(steps-l+1):
                coeff=[sin(i*pi/(2*steps)) for i in (l,j,steps-l-j)]
                n=(a*coeff[0]+b*coeff[1]+d*coeff[2]).normalized()
                row.append(p.vert(o+n*r,n,c))
                if l and j:p.face(last[j],row[j-1],row[j])
                if l:p.face(last[j],last[j+1],row[j])
            last=row
def rod(a,b,r,c,m='Alloy',n=10,r2=None,caps=True):
    p=get(m)
    a,b=V(a),V(b)
    axis=(b-a).normalized()
    u=axis.orthogonal().normalized()
    v=axis.cross(u)
    if r2 is None:r2=r
    ns=[u*cos(t*tau/n)+v*sin(t*tau/n) for t in range(n)]
    aa=[p.vert(a+w*r,w,c) for w in ns]
    bb=[p.vert(b+w*r2,w,c) for w in ns]
    for i in range(n):p.face(aa[i-1],aa[i],bb[i],bb[i-1])
    if caps:
        p.poly([a+w*r for w in ns],c,-axis)
        p.poly([b+w*r2 for w in ns],c,axis)
def line(points,r,c,m='Alloy',n=8):
    for a,b in zip(points,points[1:]):rod(a,b,r,c,m,n)
def disc(o,axis,length,r,c,m='Alloy',n=16):
    o=V(o)
    rod(o-axis*length*.5,o+axis*length*.5,r,c,m,n)
def ball(o,r,c,m='Trim',lon=16,lat=10):
    p=get(m)
    o=V(o)
    if isinstance(r,(int,float)):r=(r,r,r)
    r=V(r)
    for i in range(lat+1):
        a=pi*(i/lat-.5)
        row=[]
        for j in range(lon):
            b=j*tau/lon
            d=V((cos(a)*cos(b),cos(a)*sin(b),sin(a)))
            n=V([d[k]/r[k] for k in range(3)]).normalized()
            row.append(p.vert(o+d*r,n,c))
        if i:
            for j in range(lon):
                if i==1:p.face(prev[j],row[j],row[j-1])
                elif i==lat:p.face(prev[j],prev[j-1],row[j])
                else:p.face(prev[j-1],prev[j],row[j],row[j-1])
        prev=row
def deck(rows,c,m='Paint',k=4):
    """Stack rounded XY sections (z, minY, maxY, half width, corner radius)."""
    p=get(m)
    rings=[]
    for z,a,b,x,r in rows:
        points=[]
        for j,(u,v) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))):
            for i in range(k+1):
                t=(j+i/k)*pi/2
                points.append(V((u*(x-r)+r*cos(t),(b if v>0 else a)-v*r+r*sin(t),z)))
        rings.append(points)
    n=len(rings[0])
    for h,row in enumerate(rings):
        ids=[]
        for j,pt in enumerate(row):
            along=(row[(j+1)%n]-pt).normalized()+(pt-row[j-1]).normalized()
            up=(rings[min(h+1,len(rows)-1)][j]-pt).normalized()+(pt-rings[max(h-1,0)][j]).normalized()
            normal=along.cross(up).normalized()
            ids.append(p.vert(pt,normal,c))
        if h:
            for j in range(n):p.face(prev[j-1],prev[j],ids[j],ids[j-1])
        prev=ids
    p.poly(rings[0],c,-Z)
    p.poly(rings[-1],c,Z)

silver='c3cbd1'
dark='232836'
black='141923'
grey='56616e'
white='f7f7ee'
cream='fff2ce'
blue='144fc1'
red='ed2529'
amber='ff9815'
lemon='ffe876'
ice='e8fcff'
glass='203952'
def wheel(x,y,r,w,accent=silver,spokes=6):
    global active
    key='Wheel_%s_%02d'%(name,len([i for i in parts if i.startswith('Wheel')]))
    active=parts[key]=Part(key,mats['Wheel'],(x,y,r))
    p=active
    # Rounded tyre sections and machined metal lips
    o=V((x,y,r))
    n=28
    pairs=[(-.51,.63),(-.51,.84),(-.46,.95),(-.31,1),(.31,1),(.46,.95),(.51,.84),(.51,.63)]
    for i,(xx,rr) in enumerate(pairs):
        sx,sr=pairs[max(i-1,0)]
        tx,tr=pairs[min(i+1,len(pairs)-1)]
        row=[]
        for j in range(n):
            d=Y*cos(tau*j/n)+Z*sin(tau*j/n)
            normal=d*((tx-sx)*w)-X*((tr-sr)*r)
            row.append(p.vert(o+X*xx*w+d*rr*r,normal,black if i in (3,4) else dark))
        if i:
            for j in range(n):p.face(row[j],prev[j],prev[j-1],row[j-1])
        prev=row
    disc(o,X,w,.661*r,silver,n=24)
    for s in ((1,-1) if x==0 else (1 if x>0 else -1,)):
        a=o+s*X*w*.5
        disc(a,X,.015,.57*r,black,n=24)
        disc(a+s*X*.009,X,.009,.455*r,grey,n=16)
        for j in range(spokes):
            t=j*tau/spokes
            b=Y*cos(t)+Z*sin(t)
            box(a+X*s*.018+b*.356*r,(.019,.46*r,.155*r),accent,0,rot=(t,0,0))
        disc(a+s*X*.025,X,.031,.241*r,silver,n=12)
        disc(a+s*X*.046,X,.013,.143*r,black,n=10)
        disc(a+s*X*.055,X,.009,.078*r,accent,n=8)
    active=None
def arch(x,y,r,width,c=dark):
    for s in (-1,1):
        a=V((x*s,y,r))
        p=get("Trim")
        for i in range(17):
            t=pi*i/16
            d=Y*cos(t)+Z*sin(t)
            ids=[p.vert(a+d*rr+X*s*xx,nn,cc) for rr,xx,nn,cc in [(r*.84,.001,s*X,black),(r+.035,.005,s*X,black),(r+width,.012,s*X,c),(r+width,.012,d,c),(r+width,-.09,d,c)]]
            if i:
                for j in (0,1,3):p.face(prev[j],ids[j],ids[j+1],prev[j+1])
            prev=ids
def chassis(x,y1,y2,r,w,c,spokes=6):
    box((0,(y1+y2)*.5,r*.87),(x*1.85,y2-y1+.28,r*.8),dark,.03,'Trim')
    for y in (y1,y2):
        disc((0,y,r),X,x*2,.074,grey)
        for s in (-1,1):wheel(x*s,y,r,w,c,spokes)
        arch(x+w*.39,y,r,.073)
def plate(i,y,z,w=.53):
    s=1 if y>0 else -1
    box((0,y,z),(w+.027,.045,w*.27+.025),black,.011,'Trim')
    sign(i,(0,y+s*.024,z),w,w*.27,(0,s,0))
def lamp(x,y,z,r=.12):
    for l,rr,c,m in [(0,1.2,black,'Trim'),(.016,1.09,silver,'Alloy'),(.031,.91,ice,'Paint'),(.039,.53,'a9d9ed','Glass'),(.041,.36,white,'Paint')]:
        disc((x,y+l,z),Y,.022,r*rr,c,m,24)
def mirrors(x,y,z,c):
    for s in (-1,1):
        rod((s*(x-.15),y,z-.085),(s*(x+.04),y,z),.031,dark,'Trim')
        box((s*(x+.087),y,z),(.223,.117,.135),c,.055,rot=(0,0,s*.21),steps=2)
        box((s*(x+.091),y-.055,z),(.174,.021,.097),grey,.009,'Alloy',rot=(0,0,s*.21))
def rearlights(x,y,z,w=.25,h=.111):
    for s in (-1,1):
        box((s*x,y,z),(w+.04,.06,h+.04),black,.024,'Trim')
        for i,c in enumerate((white,red,red,amber)):
            box((s*(x+(i-1.5)*w*.25),y-.026,z),(w*.24,.03,h),c,.012)

def melon(center,size,seed=0):
    p=get("Trim")
    origin=V(center)
    for i in range(9):
        a=pi*(i/8-.5)
        row=[]
        for j in range(24):
            t=j*pi/12 + seed + .08*sin(a*8+seed)
            d=V((cos(a)*cos(t),cos(a)*sin(t),sin(a)))
            c=('277342','85c53d','65b538')[j%3]
            row.append(p.vert(origin+size*d,d,c))
        if i:
            for j in range(24):
                if i==1:p.face(prev[j],row[j],row[j-1])
                elif i==8:p.face(prev[j],prev[j-1],row[j])
                else:p.face(prev[j-1],prev[j],row[j],row[j-1])
        prev=row
    rod(origin+Z*(size-.013),origin+Z*(size+.028)+X*.014,.009,'6d7730','Trim',6)
def trike():
    begin(0)
    body='00babc'
    deep='007a83'
    sun='ffac16'
    orange='ff4d1d'
    # Backbone and suspension
    for s in (-1,1):
        box((s*.375,-.22,.414),(.091,2.63,.12),dark,.014,'Trim')
        box((s*.337,.629,.447),(.244,.58,.048),grey,.011,'Trim')
        wheel(s*.616,-.961,.318,.195,silver)
        box((s*.644,-1.365,.42),(.218,.048,.42),dark,.014,'Trim',rot=(-.104,0,0))
        box((s*.61,-.967,.673),(.274,.819,.066),deep,.014)
    disc((0,-.961,.318),X,1.25,.07,dark)
    ball((0,-.961,.318),(.164,.168,.129),dark,'Alloy',10,6)
    box((0,-.683,.59),(1.06,1.842,.114),grey,.01,'Trim')
    box((0,.231,.605),(.688,.557,.381),body,.033)
    box((0,.243,.817),(.713,.468,.112),'6d4532',.051,'Trim',steps=2)
    box((0,.243,.854),(.716,.459,.015),'cc8140',.006,'Trim')
    # The motorcycle fork, fender, headlamp and raised mirrors
    wheel(0,1.386,.322,.145,silver,8)
    for s in (-1,1):
        line([(.284*s,.59,.419),(.232*s,1.024,.466),(.109*s,1.042,1.05)],.041,deep,'Paint')
        rod((s*.122,1.416,.287),(s*.122,1.216,.754),.04,silver)
        rod((s*.122,1.255,.65),(s*.122,1.046,1.147),.033,black)
        disc((s*.132,1.386,.322),X,.068,.052,silver)
        line([(.236*s,.668,.401),(.238*s,1.259,.458),(.238*s,1.35,.788),(.178*s,1.335,.841)],.021,silver)
        for i in range(8):
            a=pi*.119+i*pi*.10
            point=(s*.106,1.386+.366*cos(a),.322+.366*sin(a))
            if i:rod(pr,point,.014,silver)
            pr=point
        disc((s*.212,1.26,1.026),X,.147,.029,black)
        disc((s*.264,1.279,1.026),Y,.08,.062,amber,'Paint')
        line([(.073*s,1.068,1.127),(.234*s,1.032,1.205),(.443*s,.913,1.188)],.019,silver)
        rod((.304*s,.994,1.195),(.437*s,.915,1.187),.034,black,'Trim')
        line([(.268*s,1,1.196),(.367*s,1.048,1.395),(.455*s,1.033,1.416)],.013,silver)
        ball((.468*s,1.039,1.421),(.096,.045,.066),dark,'Trim',12,6)
        ball((.468*s,1.017,1.421),(.084,.035,.056),silver,'Alloy',12,6)
    for i in range(9):
        t=.41+i*pi*.103
        box((0,1.386+.352*cos(t),.322+.352*sin(t)),(.217,.127,.039),body,0,rot=(t-pi/2,0,0))
    box((0,.927,.768),(.352,.32,.663),body,.111,rot=(.31,0,0),steps=3)
    box((0,1.11,.722),(.202,.066,.344),deep,.026,rot=(.31,0,0))
    for i in range(3):box((0,1.132+i*.015,.657+i*.056),(.167,.052,.02),silver,0,'Alloy')
    ball((0,1.191,1.025),(.202,.189,.193),body,'Paint')
    lamp(0,1.332,1.035,.144)
    # Driver in a tangerine work jacket, racing goggles and striped helmet
    pants='25446c'
    skin='f3a566'
    ball((0,.32,.962),(.256,.19,.154),pants)
    box((0,.315,1.201),(.493,.338,.515),sun,.156,'Trim',rot=(-.162,0,0),steps=3)
    box((0,.306,1.106),(.505,.353,.047),cream,.018,'Trim',rot=(-.162,0,0))
    box((0,.418,1.277),(.022,.151,.314),dark,.008,'Trim',rot=(-.162,0,0))
    for s in (-1,1):
        rod((s*.15,.275,.968),(s*.263,.661,.87),.104,pants,'Trim',12)
        ball((s*.263,.661,.87),.104,pants,'Trim',10,6)
        rod((s*.263,.661,.87),(s*.332,.592,.563),.092,pants,'Trim',12,.068)
        box((s*.336,.659,.531),(.161,.297,.135),dark,.055,'Trim',steps=2)
        box((s*.336,.658,.48),(.166,.302,.036),cream,.013,'Trim')
        arm=V((s*.181,.359,1.347))
        elbow=V((s*.338,.582,1.176))
        hand=V((s*.351,.963,1.211))
        ball(arm,.107,sun,'Trim',12,6)
        rod(arm,elbow,.106,sun,'Trim',12,.086)
        ball(elbow,.088,sun,'Trim',12,6)
        rod(elbow,hand,.086,sun,'Trim',12,.065)
        rod(elbow.lerp(hand,.35),elbow.lerp(hand,.53),.084,cream,'Trim',12)
        rod(elbow.lerp(hand,.76),elbow.lerp(hand,.88),.078,black,'Trim',12)
        ball(hand,(.079,.085,.083),dark,'Trim',12,8)
    ball((0,.357,1.444),(.223,.203,.088),red,'Trim')
    ball((0,.427,1.623),(.22,.204,.211),skin,'Trim')
    ball((0,.622,1.586),(.052,.042,.043),skin,'Trim',10,6)
    line([(-.05,.612,1.536),(0,.615,1.525),(.05,.612,1.55)],.008,'683721','Trim',5)
    ball((0,.398,1.739),(.256,.266,.243),orange,'Paint',24,14)
    # Ivory racing stripe
    for i in range(13):
        t=-.13+i*.23
        q=[(.038*s,.398+.267*cos(t),1.739+.245*sin(t)) for s in (-1,1)]
        if i:quad([prev[0],prev[1],q[1],q[0]],cream,(0,cos(t),sin(t)))
        prev=q
    for s in (-1,1):
        disc((s*.221,.424,1.656),X,.057,.103,orange,'Paint',18)
        disc((s*.254,.424,1.656),X,.014,.068,silver,'Alloy',18)
        disc((s*.266,.424,1.656),X,.018,.045,dark,'Trim',16)
    box((0,.591,1.681),(.449,.153,.174),dark,.072,'Trim',steps=3)
    box((0,.615,1.681),(.422,.138,.133),'203e58',.062,'Glass',steps=3)
    for s in (-1,1):
        box((s*.097,.687,1.702),(.036,.008,.064),'9edfeb',0,'Glass',rot=(0,.59,0))
    # Ribbed cargo bed with a signboard tailgate, load restraints and produce
    box((0,-.829,.733),(1.463,1.703,.088),deep,.018)
    for s in (-1,1):
        box((s*.7,-.831,.935),(.05,1.687,.378),body,.019)
        box((s*.733,-.838,.94),(.023,1.516,.226),deep,.009)
        for i in range(4):
            box((s*.751,-1.56+i*.477,.935),(.042,.055,.359),body,.011)
        box((s*.768,-.838,.94),(.019,.862,.222),deep)
        sign(1,(s*.78,-.838,.94),.841,.2,(s,0,0))
        box((s*.707,-.831,1.126),(.073,1.715,.052),body,.014)
        for y in (-1.615,-.066):
            box((s*.707,y,.947),(.09,.08,.411),silver,.014,'Alloy')
        line([(s*.61,-.039,1.113),(s*.611,-.039,1.303),(s*.556,-.039,1.364),(0,-.039,1.364)],.023,silver)
        for j in range(3):
            box((s*(.478+.072*j),-1.68,.949),(.047,.027,.187),red if j%2==0 else cream,rot=(0,-.22,0))
        box((s*.435,-1.703,.739),(.15,.036,.049),silver,.009,'Alloy')
    box((0,-.031,.943),(1.389,.041,.366),body,.016)
    box((0,-1.65,.943),(1.388,.05,.373),body,.017)
    box((0,-1.668,1.126),(1.455,.058,.05),deep,.017)
    box((0,-1.681,.948),(.835,.028,.243),cream,.011)
    sign(1,(0,-1.697,.948),.809,.216)
    plate(0,-1.609,.562,.481)
    rearlights(.51,-1.621,.564,.27,.114)
    box((0,-1.63,.421),(1.442,.104,.063),silver,.016,'Alloy')
    for y in (-1.279,-.532):
        box((0,y,.91),(1.328,.73,.26),'a86d32',.018,'Trim')
    for iy in range(4):
        for ix in range(3):
            melon((-.416+ix*.419,-1.408+iy*.367,1.129+.013*sin(ix*6+iy*2)),.199,iy*1.4+ix)
    for ix in range(2):
        for iy in range(2):
            melon((-.212+ix*.426,-1.148+iy*.458,1.404),.217,ix*.66+iy)
    for s in (-1,1):
        line([(s*.692,-1.601,1.052),(s*.612,-1.483,1.263),(s*.408,-1.234,1.58),(s*.201,-.979,1.639),(s*.18,-.649,1.633),(s*.146,-.233,1.359),(s*.137,-.016,1.135)],.017,'ffb735','Trim')
    box((-.443,-1.559,1.379),(.384,.021,.209),cream,.008)
    sign(2,(-.443,-1.575,1.379),.345,.159)
    end()
trike()

def micro():
    begin(1)
    c='ffc219'
    body='ffbe0c'
    chassis(.613,-.828,.827,.263,.164,cream,5)
    deck([(.188,-1.106,1.176,.597,.195),(.245,-1.228,1.255,.659,.194),(.305,-1.259,1.269,.672,.209),(.57,-1.24,1.268,.674,.237),(.709,-1.261,1.252,.669,.231),(.792,-1.222,1.143,.651,.238),(.87,-1.208,.775,.633,.229)],body)
    deck([(.828,-1.196,.847,.64,.202),(.894,-1.199,.745,.642,.204),(1.327,-1.082,.407,.598,.211),(1.425,-1.005,.331,.562,.216)],glass,'Glass')
    deck([(1.381,-1.067,.383,.599,.207),(1.455,-1.025,.352,.593,.24),(1.49,-.95,.302,.551,.232),(1.518,-.81,.203,.46,.218)],cream)
    for s in (-1,1):
        # Windshield frames and door cutlines
        line([(s*.579,.752,.803),(s*.54,.341,1.402)],.032,black,'Trim')
        line([(s*.607,-1.094,.821),(s*.55,-.978,1.402)],.049,cream,'Paint')
        line([(s*.647,-.499,.854),(s*.591,-.508,1.41)],.039,black,'Trim')
        line([(s*.647,-.958,.86),(s*.649,.552,.86)],.018,silver)
        box((s*.663,-.272,.76),(.045,.221,.05),black,.016,'Trim')
        box((s*.686,-.273,.763),(.023,.158,.031),silver,.008,'Alloy')
        for y in (-.462,.524):
            line([(s*.649,y,.841),(s*.679,y,.572),(s*.672,y,.297)],.007,'b17316','Trim',5)
        box((s*.669,0,.265),(.043,1.087,.088),black,.012,'Trim')
        for a in range(10):
            box((s*.678,.462-a*.106,.379+.063*(a%2)),(.012,.107,.063),dark,0,'Trim')
        rod((s*.075,.706,.952),(s*.433,.707,.949),.012,black,'Trim')
        rod((s*.174,.777,.856),(s*.269,.706,.954),.01,dark,'Trim')
        lamp(s*.394,1.262,.645,.135)
        disc((s*.552,1.219,.49),Y,.048,.046,amber,'Paint',16)
        box((s*.461,-1.205,.607),(.248,.126,.262),dark,.044,'Trim',steps=2)
        disc((s*.472,-1.27,.63),Y,.036,.105,red,'Paint',24)
        disc((s*.472,-1.296,.63),Y,.018,.053,amber,'Paint',18)
        box((s*.435,-1.222,.314),(.155,.06,.037),red,.016)
        for y in (-.754,.075):
            rod((s*.348,y,1.444),(s*.348,y,1.56),.021,grey)
        line([(s*.348,-.824,1.561),(s*.348,.145,1.561)],.018,dark)
        disc((s*.511,-.836,.734),X,.034,.065,silver)
    mirrors(.621,.448,.912,cream)
    box((0,1.233,.342),(1.112,.111,.169),dark,.062,'Trim',steps=3)
    box((0,1.273,.36),(.925,.062,.103),black,.031,'Trim',steps=2)
    box((0,1.266,.583),(.515,.016,.046),black,.007,'Trim')
    disc((0,1.285,.583),Y,.026,.053,silver)
    disc((0,1.302,.583),Y,.02,.036,amber,'Paint')
    box((0,-1.213,.239),(1.091,.116,.107),dark,.044,'Trim',steps=2)
    box((0,-1.229,.645),(1.01,.099,.251),dark,.027,'Trim',steps=2)
    sign(1,(0,-1.281,.647),.57,.149)
    line([(-.263,-1.202,.915),(.095,-1.204,.905)],.012,black)
    plate(0,-1.268,.409,.445)
    plate(0,1.297,.349,.406)
    end()
def sedan():
    begin(2)
    c='f02823'
    deep='9e1621'
    chassis(.831,-1.378,1.356,.341,.223,'d4d7da',9)
    deck([(.166,-2.11,2.11,.82,.224),(.203,-2.214,2.21,.907,.24),(.287,-2.218,2.215,.918,.282),(.452,-2.212,2.184,.918,.282),(.591,-2.245,2.167,.919,.258),(.698,-2.209,2.107,.906,.242),(.743,-2.212,1.915,.897,.267),(.813,-2.169,1.068,.866,.192),(.828,-1.722,.878,.826,.203)],c)
    deck([(.78,-1.728,1.014,.849,.257),(.882,-1.598,.85,.825,.281),(1.253,-.943,.204,.705,.241),(1.296,-.804,.111,.682,.244)],glass,'Glass',6)
    deck([(1.266,-.917,.168,.715,.216),(1.307,-.826,.115,.688,.219),(1.342,-.661,-.034,.588,.212)],c)
    for s in (-1,1):
        line([(s*.786,.899,.807),(s*.642,.124,1.266)],.034,c,'Paint')
        line([(s*.835,-1.48,.795),(s*.658,-.842,1.258)],.05,c,'Paint')
        quad([(s*.832,-1.498,.82),(s*.834,-1.044,.823),(s*.693,-.689,1.28),(s*.67,-.826,1.284)],c,(s,0,.22))
        line([(s*.843,-.324,.825),(s*.701,-.38,1.29)],.041,black,'Trim')
        line([(s*.855,-1.453,.824),(s*.859,.695,.824)],.016,silver)
        box((s*.901,0,.193),(.103,2.045,.101),dark,.019,'Trim')
        box((s*.938,0,.215),(.038,2.008,.038),deep,.011)
        for y in (-.77,-.137,.76):
            line([(s*.869,y,.794),(s*.925,y-.028,.574),(s*.924,y-.052,.261)],.007,'891125','Trim',6)
        for y in (-.693,-.021):
            box((s*.912,y,.689),(.024,.171,.038),dark,.011,'Trim')
            box((s*.926,y,.695),(.022,.134,.019),silver,0,'Alloy')
        line([(s*.057,.817,.91),(s*.53,.818,.908)],.009,black,'Trim')
        line([(s*.114,.94,.835),(s*.281,.816,.911)],.008,dark,'Trim')
        # Thin twin blade lamps
        box((s*.534,2.147,.599),(.484,.104,.124),dark,.037,'Trim',rot=(-.132,-s*.126,-s*.206),steps=2)
        for z in (.578,.618):
            box((s*.543,2.198,z),(.403,.021,.017),ice,.007,'Paint',rot=(-.132,-s*.126,-s*.206))
        box((s*.657,2.131,.344),(.31,.163,.186),black,.037,'Trim',rot=(0,0,-s*.263),steps=2)
        for i in range(3):
            box((s*.666,2.221,.29+i*.048),(.215,.023,.024),grey,.008,'Alloy',rot=(0,0,-s*.263))
        box((s*.62,-2.209,.647),(.456,.076,.108),dark,.023,'Trim',rot=(0,0,s*.24))
        box((s*.582,-2.261,.649),(.502,.023,.048),red,.01,rot=(0,0,s*.19))
        box((s*.582,-2.275,.655),(.395,.012,.009),'ffada3',0,rot=(0,0,s*.19))
        box((s*.563,-1.99,.881),(.038,.21,.217),black,.014,'Trim',rot=(.27,0,0))
        box((s*.879,-2.04,1.003),(.036,.324,.121),black,.015,'Trim',rot=(-.12,0,0))
        for x in (.562,.725):
            disc((s*x,-2.221,.269),Y,.172,.071,silver,'Alloy',18)
            disc((s*x,-2.311,.269),Y,.017,.056,black,'Trim',18)
        for y in (1.31,1.38,1.45):
            box((s*.548,y,.799),(.263,.048,.014),black,.006,'Trim',rot=(-.079,0,.08*s))
        sign(1,(s*.928,.33,.491),.66,.178,(s,0,0))
        # Pinstripes across hood
        for a,b,y1,z1,y2,z2 in [(.044,.136,1.077,.817,1.916,.747),(.044,.136,1.916,.747,2.108,.702),(.044,.136,2.108,.702,2.169,.594)]:
            quad([(a*s,y1,z1),(b*s,y1,z1),(b*s,y2,z2),(a*s,y2,z2)],cream,Z)
    mirrors(.837,.552,.89,c)
    box((0,2.182,.375),(.987,.131,.331),dark,.055,'Trim',steps=2)
    for i in range(6):
        box((0,2.249,.249+i*.045),(.911,.014,.014),grey,0,'Alloy')
    box((0,2.154,.168),(1.753,.266,.057),black,.021,'Trim')
    box((0,-2.214,.639),(1.334,.086,.143),black,.038,'Trim')
    box((0,-2.264,.657),(1.303,.017,.026),red,.007)
    box((0,-2.057,1.012),(1.773,.217,.052),black,.022,'Trim',rot=(-.093,0,0))
    box((0,-2.203,.22),(1.715,.137,.21),dark,.057,'Trim',steps=2)
    for i in range(-3,4):
        box((i*.135,-2.241,.208),(.032,.14,.141),black,.011,'Trim')
    plate(0,-2.228,.458,.488)
    plate(0,2.253,.371,.46)
    end()
micro()
sedan()
def lightbar(y,z,c,width):
    box((0,y,z),(width,.294,.073),dark,.021,'Trim')
    for s in (-1,1):
        box((s*width*.304,y,z+.081),(width*.385,.258,.136),c,.04,steps=2)
        for i in range(5):
            for a in (-1,1):
                box((s*(width*.174+i*width*.069),y+a*.129,z+.084),(.056,.017,.042),ice,.007)
    box((0,y,z+.089),(width*.219,.241,.103),white,.029)
def rescue_mark(o,n,r):
    u=Z.cross(n).normalized()
    for t in (0,pi/3,2*pi/3):
        d=Z*cos(t)+u*sin(t)
        v=n.cross(d)
        quad([V(o)+s*r*d+a*r*.238*v for s,a in ((-1,-1),(1,-1),(1,1),(-1,1))],blue,n)
    rod(V(o)-Z*r*.71+n*.008,V(o)+Z*r*.71+n*.008,r*.081,white,'Paint',6)
    for i in range(11):
        p=V(o)+Z*r*(i*.105-.51)+u*r*.162*sin(i*1.12)+n*.02
        if i:rod(prev,p,r*.04,white,'Paint',6)
        prev=p
def medic():
    begin(3)
    b='0961de'
    chassis(.86,-1.537,1.66,.354,.229,silver)
    deck([(.287,-2.389,2.393,.899,.193),(.372,-2.486,2.478,.942,.189),(.943,-2.467,2.477,.94,.192),(1.06,-2.472,2.398,.934,.171),(1.211,-2.476,2.084,.915,.182),(1.295,-2.471,1.876,.896,.162)],white)
    deck([(1.201,-2.448,1.921,.912,.189),(2.019,-2.413,1.384,.855,.201),(2.168,-2.381,1.244,.814,.211)],glass,'Glass')
    deck([(2.063,-2.439,1.384,.864,.198),(2.272,-2.379,1.298,.832,.192),(2.369,-2.293,1.211,.701,.174)],white)
    box((0,-.59,2.418),(1.206,1.063,.162),white,.064,steps=2)
    for i in range(6):
        box((0,-.971+i*.092,2.496),(.856,.042,.019),grey,.007,'Trim')
    for y in (.953,-1.933):lightbar(y,2.394,'1653e4',1.435)
    for s in (-1,1):
        # Emergency service livery, door seams and markers
        box((s*.932,-.143,1.038),(.038,4.208,.227),b,.012)
        box((s*.933,-.024,.876),(.036,4.367,.039),red,.011)
        box((s*.944,-.128,.433),(.029,2.6,.111),dark,.008,'Trim')
        box((s*.937,-.139,.318),(.128,2.528,.044),grey,.012,'Alloy')
        for i in range(7):
            box((s*.963,-1.075+i*.351,.476),(.021,.189,.045),red if i%2 else white)
        for y in (-1.557,-.185,.613):
            box((s*.892,y,1.677),(.076,.091,.844),white,.019,rot=(0,-.08*s,0))
        box((s*.883,-1.972,1.67),(.108,.787,.876),white,.044,rot=(0,-.075*s,0))
        rescue_mark((s*.965,-1.983,1.651),X*s,.309)
        line([(s*.85,1.786,1.221),(s*.799,1.334,2.091)],.062,white,'Paint')
        line([(s*.949,.571,.434),(s*.949,.571,1.211)],.009,grey,'Trim')
        box((s*.941,.833,1.161),(.059,.238,.046),dark,.015,'Trim')
        box((s*.921,-.53,1.696),(.067,.911,.386),b,.017)
        sign(3,(s*.961,-.53,1.696),.751,.31,(s,0,0))
        sign(1,(s*.957,-.389,1.038),1.232,.205,(s,0,0))
        # Rear doors
        box((s*.436,-2.444,1.703),(.861,.041,.886),white,.018)
        box((s*.433,-2.464,1.699),(.716,.041,.674),glass,.019,'Glass')
        box((s*.398,-2.48,1.04),(.78,.052,.232),b,.012)
        box((s*.398,-2.48,.877),(.781,.051,.038),red,.011)
        box((s*.828,-2.441,1.027),(.144,.099,.756),dark,.033,'Trim')
        for j,c in enumerate((red,white,amber,red)):
            box((s*.828,-2.501,.766+j*.17),(.111,.041,.141),c,.016)
        for i in range(5):
            box((s*(.293+i*.105),-2.485,.611),(.061,.036,.255),red,0,rot=(0,-s*.436,0))
        # Cab nose
        box((s*.669,2.426,.876),(.491,.143,.224),dark,.04,'Trim',rot=(-.195,-s*.17,-s*.182))
        box((s*.636,2.493,.871),(.344,.069,.139),ice,.031,rot=(-.195,-s*.17,-s*.182))
        box((s*.856,2.437,.907),(.065,.082,.124),amber,.021)
        box((s*.636,2.475,.477),(.19,.103,.077),white,.022)
        box((s*.261,2.507,.898),(.166,.034,.062),b,.016)
        box((s*.299,1.89,1.285),(.547,.037,.026),dark,.009,'Trim',rot=(0,s*.044,0))
    box((0,2.444,.804),(.939,.139,.383),dark,.049,'Trim',steps=2)
    for i in range(4):
        box((0,2.514,.699+i*.059),(.849,.029,.021),silver,.009,'Alloy')
    box((0,2.449,.47),(1.784,.159,.206),dark,.067,'Trim',steps=2)
    box((0,-2.464,.377),(1.829,.163,.165),dark,.054,'Trim',steps=2)
    box((0,-2.506,1.574),(.025,.029,1.018),grey,.009)
    sign(2,(0,-2.409,2.182),1.087,.139,(0,-1,.288))
    sign(1,(0,-2.527,1.039),1.228,.209)
    sign(2,(0,2.266,1.14),1.092,.24,(0,.451,.891))
    sign(3,(.438,-2.493,1.668),.533,.227)
    rescue_mark((-.419,-2.499,1.679),-Y,.261)
    plate(0,-2.512,.61,.448)
    plate(0,2.523,.487,.446)
    mirrors(.922,1.397,1.441,black)
    end()
def tow():
    begin(4)
    c='ff9612'
    chassis(.877,-1.661,1.883,.371,.209,silver,6)
    for s in (-1,1):
        box((s*.616,-.439,.499),(.299,4.183,.234),dark,.019,'Trim')
        box((s*.783,-.104,.482),(.364,1.076,.426),grey,.044,'Alloy')
        for y in (-.523,.315):
            box((s*.964,y,.479),(.043,.068,.397),dark,.01,'Trim')
    deck([(.354,.821,2.684,.874,.145),(.408,.769,2.774,.939,.214),(1.13,.786,2.774,.946,.183),(1.292,.78,2.672,.919,.158)],c)
    deck([(1.214,.788,2.716,.926,.144),(2.037,.816,2.378,.873,.164)],glass,'Glass')
    deck([(2.017,.768,2.435,.903,.172),(2.152,.822,2.384,.858,.182),(2.196,.884,2.321,.699,.19)],c)
    lightbar(1.546,2.225,amber,1.477)
    box((0,2.755,.79),(1.141,.125,.414),black,.036,'Trim')
    for i in range(4):
        box((0,2.833,.661+i*.073),(1.019,.032,.044),silver,.012,'Alloy')
    box((0,2.754,.481),(1.849,.169,.229),dark,.073,'Trim',steps=2)
    box((0,2.769,1.113),(.939,.04,.206),dark,.017,'Trim')
    sign(1,(0,2.792,1.11),.91,.185,Y)
    plate(0,2.835,.488,.46)
    for s in (-1,1):
        box((s*.745,2.723,.788),(.346,.146,.276),black,.052,'Trim')
        box((s*.722,2.794,.817),(.239,.048,.144),ice,.019)
        box((s*.722,2.794,.697),(.239,.047,.057),amber,.015)
        box((s*.901,1.019,1.656),(.113,.469,.784),c,.045,rot=(0,-s*.063,0))
        rod((s*.862,2.62,1.218),(s*.829,2.334,2.068),.046,c,'Paint')
        rod((s*.917,1.313,1.222),(s*.874,1.313,2.069),.036,dark,'Trim')
        line([(s*.109,2.659,1.391),(s*.662,2.657,1.398)],.017,black,'Trim')
        line([(s*.231,2.702,1.251),(s*.367,2.66,1.39)],.012,grey)
        line([(s*.936,1.077,1.226),(s*.951,1.067,.556),(s*.95,1.491,.54)],.007,'ad580d','Trim',5)
        box((s*.942,1.29,1.119),(.061,.267,.045),black,.017,'Trim')
        line([(s*.908,2.217,1.286),(s*1.087,2.351,1.331),(s*1.087,2.351,1.938),(s*.859,2.142,1.908)],.02,dark,'Trim')
        box((s*1.077,2.328,1.627),(.158,.129,.35),dark,.046,'Trim',steps=2)
        box((s*1.077,2.262,1.623),(.133,.028,.314),silver,.012,'Alloy')
        # Sloped recovery deck with chocks, reflective rails and twin ramps
        box((s*.968,-1.096,.787),(.111,3.489,.177),c,.016,rot=(.054,0,0))
        for i in range(8):
            box((s*1.02,-2.588+i*.413,.715+i*.0223),(.016,.27,.066),red if i%2 else white)
        box((s*.62,-1.089,.85),(.44,3.508,.061),grey,.01,'Alloy',rot=(.054,0,0))
        for i in range(18):
            box((s*.62,-2.792+i*.182,.802+i*.00984),(.373,.06,.021),dark,0,'Trim',rot=(.054,0,0))
        box((s*.766,.426,1.355),(.143,.118,1.149),c,.023)
        rod((s*.765,.424,1.57),(s*.823,-.285,.938),.043,silver)
        for i in range(4):
            box((s*(.316+i*.168),-2.852,.66),(.087,.023,.18),black,0,'Trim',rot=(0,-s*.485,0))
        for x in (.297,.803):
            rod((s*x,-2.74,.733),(s*x,-.482,.855),.018,silver)
    box((0,-1.109,.758),(1.915,3.498,.172),grey,.031,'Alloy',rot=(.054,0,0))
    box((0,-2.824,.668),(1.978,.064,.206),c,.019)
    box((0,-2.651,.469),(1.889,.17,.152),black,.025,'Trim')
    box((0,-2.683,.309),(1.923,.137,.064),silver,.017,'Alloy')
    rearlights(.718,-2.75,.466,.365,.121)
    plate(0,-2.81,.452,.457)
    box((0,.431,1.857),(1.609,.122,.258),c,.035)
    sign(1,(0,.363,1.85),1.274,.213)
    for i in range(-3,4):
        box((i*.199,.441,1.348),(.038,.087,.774),dark,.012,'Trim')
    box((0,.147,.989),(.91,.486,.159),dark,.037,'Trim')
    disc((0,.124,1.209),X,.844,.151,black,'Trim')
    for i in range(-8,9):
        disc((i*.031,.124,1.209),X,.027,.189,silver,'Alloy',12)
    for s in (-1,1):
        box((s*.346,.123,1.155),(.071,.451,.419),c,.032)
    # Amber tow hook
    rod((0,.124,1.389),(0,-1.376,.886),.016,black,'Trim')
    for i in range(14):
        t=.482+i*.377
        pt=(.103*sin(t),-1.477+.103*cos(t),.876)
        if i:rod(prev,pt,.027,c,'Paint',8)
        prev=pt
    end()
medic()
tow()
def van():
    begin(5)
    c='15c6ab'
    body='16b598'
    chassis(.762,-1.275,1.232,.314,.186,cream,7)
    deck([(.257,-1.891,1.912,.766,.255),(.345,-1.986,1.995,.831,.268),(.811,-1.993,1.993,.839,.224),(.961,-2.002,1.96,.835,.277),(1.102,-1.983,1.927,.841,.271)],c)
    deck([(1.049,-2.011,1.983,.853,.231),(1.182,-2.004,1.964,.856,.253),(1.744,-1.963,1.744,.807,.266),(1.862,-1.852,1.608,.79,.288)],cream)
    deck([(1.812,-1.954,1.748,.878,.259),(1.908,-1.924,1.717,.879,.284),(1.975,-1.801,1.608,.811,.274),(2.014,-1.567,1.438,.666,.265)],cream)
    box((0,-1.972,1.475),(1.333,.103,.524),glass,.05,'Glass',rot=(-.079,0,0),steps=3)
    box((0,-1.994,1.129),(1.306,.061,.025),silver,.011,'Alloy')
    box((0,-1.991,.861),(.986,.069,.237),body,.033)
    sign(1,(0,-2.031,.861),.855,.196)
    for a in (-1,1):
        box((0,a*1.992,.345),(1.63,.184,.154),cream,.062,steps=3)
        box((0,a*2.078,.352),(1.519,.023,.043),silver,.009,'Alloy')
        for b in (-1,1):
            box((b*.513,a*2.071,.413),(.079,.111,.302),silver,.033,'Alloy',steps=2)
    for s in (-1,1):
        # Split screens and a softly sculpted broad nose
        box((s*.371,1.863,1.475),(.681,.103,.621),glass,.049,'Glass',rot=(.371,0,-s*.061),steps=3)
        line([(s*.642,1.995,1.194),(s*.141,2.016,1.201)],.014,dark)
        rod((s*.301,2.011,1.212),(s*.166,2.032,1.092),.013,silver)
        for y,w in [(-1.309,.649),(-.555,.693),(.245,.776),(1.161,.908)]:
            box((s*.833,y,1.489),(.089,w,.536),glass,.043,'Glass',rot=(0,-s*.084,0),steps=3)
        box((s*.839,-.077,1.068),(.046,3.524,.036),silver,.014,'Alloy')
        for y in (-.934,.674,1.613):
            rod((s*.842,y,.655),(s*.842,y,1.065),.008,body,'Trim')
        box((s*.854,.848,.931),(.041,.198,.044),silver,.013,'Alloy')
        for i in range(5):
            box((s*.843,-1.723+i*.071,.876),(.017,.037,.192),body,.008,'Trim',rot=(.292,0,0))
        # V and circular badge are brand-neutral
        quad([(0,2.016,.546),(s*.647,1.989,1.062),(0,1.995,1.062)],cream,Y)
        rod((0,2.019,.542),(s*.66,1.99,1.062),.014,silver)
        lamp(s*.558,1.993,.761,.135)
        disc((s*.562,1.997,1.004),Y,.047,.061,amber,'Paint',18)
        box((s*.666,-1.979,.702),(.173,.114,.431),silver,.05,'Alloy',steps=2)
        box((s*.666,-2.021,.66),(.141,.076,.26),red,.034,steps=2)
        box((s*.666,-2.02,.839),(.137,.064,.085),amber,.031)
        # Chrome luggage rack
        for y in (-1.309,.067,.912):
            rod((s*.644,y,1.95),(s*.644,y,2.191),.022,silver)
        rod((s*.644,-1.31,2.191),(s*.644,.912,2.191),.023,silver)
    disc((0,2.029,.851),Y,.043,.146,silver,'Alloy',24)
    disc((0,2.057,.851),Y,.021,.122,body,'Paint',24)
    disc((0,2.077,.851),Y,.023,.081,cream,'Paint',24)
    plate(0,-2.018,.586,.46)
    plate(0,2.026,.523,.435)
    mirrors(.843,1.465,1.335,cream)
    for i in range(6):
        rod((-.651,-1.293+i*.431,2.058),(.651,-1.293+i*.431,2.058),.02,silver)
    # Vintage hard suitcases
    for x,y,w,d,h,c2 in ((-.172,-.727,.762,.717,.265,'c26933'),(.369,.177,.428,.919,.27,'f79918'),(-.24,.334,.651,.703,.19,'276581')):
        box((x,y,2.072+h*.5),(w,d,h),c2,.068,'Trim',steps=3)
        for s in (-1,1):
            box((x+s*w*.271,y,2.072+h*.5),(.054,d+.014,h+.018),'5c3a2a',.021,'Trim')
            box((x+s*w*.271,y-d*.51,2.072+h*.53),(.071,.02,.051),silver,.008,'Alloy')
        line([(x-.09,y-d*.488,2.208),(x-.09,y-d*.56,2.208),(x+.09,y-d*.56,2.208),(x+.09,y-d*.488,2.208)],.015,dark)
    end()
van()

# Keep a model library, with consistent framing when opened in a new Blender UI.
bpy.ops.object.select_all(action='DESELECT')
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        view=area.spaces.active
        view.overlay.show_overlays=False
        view.shading.color_type='VERTEX'
        view.region_3d.view_distance=16
        view.region_3d.view_location=(0,0,1.13)
        view.region_3d.view_rotation=V((-3,16,-9)).to_track_quat('-Z','Y')
bpy.ops.wm.save_as_mainfile(filepath=str(BASE/'fleet.blend'),compress=True)
