"""Blender 5.2. Run blender --background --factory-startup --python art/goods.py
The game instances one mesh per shelf + one mesh per stock type. All props
share a packed 2048² atlas. In Blender, linked preview stock uses a separate
collection, excluded from GLB export.
"""
from pathlib import Path
from math import radians,pi,sin,cos,atan2
from mathutils import Vector,Matrix,Euler
import bpy, random, math
from functools import lru_cache
from contextlib import contextmanager
bpy.ops.wm.read_factory_settings(use_empty=True)
art=Path(__file__).resolve().parent
random.seed(239)
scene=bpy.context.scene
master=bpy.data.collections.new('Supermarket • props');scene.collection.children.link(master)
material=bpy.data.materials.new('Enamel • Labels & natural dyes')
material.use_nodes=True
nodes=material.node_tree.nodes
links=material.node_tree.links
p=nodes.get('Principled BSDF');p.inputs['Roughness'].default_value=.55
tex=nodes.new('ShaderNodeTexImage')
tex.image=bpy.data.images.load(str(art/'goods-atlas.png'));tex.image.pack()
tex.location=(-520,250)
colors=nodes.new('ShaderNodeVertexColor');colors.layer_name='Col';colors.location=(-520,0)
mul=nodes.new('ShaderNodeMixRGB');mul.blend_type='MULTIPLY';mul.inputs[0].default_value=1;mul.location=(-220,100)
links.new(tex.outputs[0],mul.inputs[1]);links.new(colors.outputs[0],mul.inputs[2]);links.new(mul.outputs[0],p.inputs['Base Color'])
@lru_cache(maxsize=1024)
def rgb(c):
    c=c.lstrip('#');return tuple((int(c[i:i+2],16)/255)**2.2 for i in (0,2,4))
white='ffffff';cream='ffedc4';wood='e8a069';oak='b86936';nut='763322';emerald='157555';gold='ffb939';lime='8bb627';dark='3f3832'
def col(c,k=1):
    return tuple(min(1,x*k) for x in (rgb(c) if type(c)==str else c))
def atlas(i,u,v):
    if i==0:return (.1,.9)
    x=9+408*(i%5);y=9+408*(i//5)
    return ((x+1+396*u)/2048,1-(y+1+396*(1-v))/2048)
def start():
    global points,faces,inks,mats,trans,smooth
    points=[];faces=[];inks=[];mats=[];smooth=[];trans=Matrix.Identity(4)
def addpt(v):
    points.append(tuple(trans@Vector(v)));return len(points)-1
def face(ids,c,uv=None,t=0,s=False):
    faces.append(tuple(ids));mats.extend([atlas(t,*q) for q in (uv or [(0,0)]*len(ids))]);smooth.append(s)
    if isinstance(c,list):inks.extend([(*col(i),1) for i in c])
    else:inks.extend([(*col(c),1)]*len(ids))
def poly(vs,c,uv=None,t=0):face([addpt(v) for v in vs],c,uv,t)
def end(name,pos,center=False):
    mesh=bpy.data.meshes.new(name+'.Mesh');mesh.from_pydata(points,[],faces);mesh.update()
    for f,b in zip(mesh.polygons,smooth):f.use_smooth=b
    obj=bpy.data.objects.new(name,mesh);master.objects.link(obj)
    obj.location=pos
    uv=mesh.uv_layers.new(name='UVMap')
    for i,k in enumerate(mats):uv.data[i].uv=k
    ca=mesh.color_attributes.new(name='Col',type='BYTE_COLOR',domain='CORNER')
    for i,c in enumerate(inks):ca.data[i].color=c
    mesh.materials.append(material)
    if center:
        center_pt=sum((Vector(v) for v in obj.bound_box),Vector())/8
        mesh.transform(Matrix.Translation(-center_pt))
    mesh.update()
    print(name,len(mesh.vertices),'vertices,',sum(len(f.vertices)-2 for f in mesh.polygons),'triangles')
    return obj
@contextmanager
def at(x=0,y=0,z=0,rx=0,ry=0,rz=0,scale=(1,1,1)):
    global trans
    old=trans
    trans=trans @ Matrix.Translation(Vector((x,y,z))) @ Euler((rx,ry,rz)).to_matrix().to_4x4() @ Matrix.Diagonal((*scale,1))
    yield
    trans=old
def box(x,y,z,w,d,h,c,b=0,pat=0,ao=1):
    # Cross-section rings form chamfers on all twelve edges.
    X=w/2;Y=d/2;Z=h/2;b=min(X*.85,Y*.85,Z*.85,b)
    height=[-Z,-Z+b,Z-b,Z] if b else [-Z,Z]
    rings=[]
    for i,v in enumerate(height):
        if b:
            B=b if i in (0,3) else 0
            l=X-B;r=Y-B;cut=b*.72 if B else b*1.5
            vs=[(-l+cut,-r),(l-cut,-r),(l,-r+cut),(l,r-cut),(l-cut,r),(-l+cut,r),(-l,r-cut),(-l,-r+cut)]
        else:vs=[(-X,-Y),(X,-Y),(X,Y),(-X,Y)]
        ring=[addpt((x+a,y+u,z+v)) for a,u in vs]
        if rings:
            prev=rings[-1]
            for j in range(len(ring)):
                l=(j+1)%len(ring);a=(height[i-1]+Z)/h;k=(height[i]+Z)/h
                face([prev[j],prev[l],ring[l],ring[j]],[col(c,ao+(1-ao)*a)]*2+[col(c,ao+(1-ao)*k)]*2,[(0,a),(1,a),(1,k),(0,k)],pat if not b or j%2==0 else 0)
        else:face(ring[::-1],col(c,ao*.86))
        rings.append(ring)
    face(ring,c,[((v+X)/w,(a+Y)/d) for v,a in vs],pat)
def decal(x,y,z,w,h,idx,c=white):
    poly([(x-w/2,y,z-h/2),(x+w/2,y,z-h/2),(x+w/2,y,z+h/2),(x-w/2,y,z+h/2)],c,[(0,0),(1,0),(1,1),(0,1)],idx)
def lathe(profile,c,n=10,cover=None,shade=.7,lock=True,bump=0):
    # profile = (z, radius[, y radius]). 'cover' maps horizontal
    # bands to solid colours or to a section of a wrapped label.
    rings=[];h0=profile[0][0];dh=max(.00001,profile[-1][0]-h0)
    for i,p in enumerate(profile):
        z,x=p[:2];y=x if len(p)<3 else p[2]
        ring=[]
        for j in range(n):
            a=(j-n/2)*2*pi/n;f=1+bump*cos(5*a)
            ring.append(addpt((x*sin(a)*f,-y*cos(a)*f,z)))
        if i:
            prev=rings[-1];coverid=(cover or {}).get(i-1,c)
            lo=shade+(1-shade)*(profile[i-1][0]-h0)/dh;hi=shade+(1-shade)*(z-h0)/dh
            for j in range(n):
                k=(j+1)%n;ids=[prev[j],prev[k],ring[k],ring[j]]
                uv=None;pat=0;ink=coverid
                if isinstance(coverid,tuple) and type(coverid[0])==int:
                    pat,v0,v1,reps=coverid
                    u=(j*reps/n-reps/2+.5+2)%1
                    if u>.9999:u=0
                    uv=[(u,v0),(u+reps/n,v0),(u+reps/n,v1),(u,v1)]
                    ink=white
                face(ids,[col(ink,lo)]*2+[col(ink,hi)]*2,uv,pat,s=True)
        rings.append(ring)
    if lock:
        face(rings[0][::-1],col(c,shade));face(rings[-1],c)
def ball(x,y,z,w,d,h,c,n=8,r=5):
    with at(x,y,z):lathe([(h*sin(a),w*cos(a),d*cos(a)) for a in [pi*(-.46+.92*j/r) for j in range(r+1)]],c,n,shade=.62)
def leaf(x,y,z,w=.07,h=.039,c='7eb939',tilt=-.25,spin=-.4):
    with at(x,y,z,rx=.1,ry=tilt,rz=spin):
        a=addpt((0,0,0));b=addpt((w*.47,-h*.5,h*.22));d=addpt((w*.48,h*.5,h*.22));e=addpt((w,0,h*.12));m=addpt((w*.5,0,h*.38))
        for ps,cl in [([a,b,m],c),([b,e,m],c),([a,m,d],col(c,.73)),([m,e,d],col(c,.73))]:
            face(ps,cl)
def lid(z,r,h,c,n=12):
    lathe([(z,.96*r),(z+.12*h,r),(z+.84*h,r),(z+h,.86*r)],c,n)
def seal(z,c='804223'):
    with at(z=z,ry=-.19):
        lathe([(0,.006),(.036,.005)],c,n=6)
    leaf(0,0,z+.021,.076,.043)
def product(i):
    if i==0:
        lathe([(-.095,.03),(-.082,.067),(-.036,.093),(.02,.106),(.06,.10),(.086,.074),(.092,.045),(.073,.01)],'f62a1d',12,shade=.48,bump=.028)
        seal(.072)
    if i==1:
        ball(0,0,0,.102,.102,.095,'ff9509',12,6)
        seal(.089,'537d24');leaf(0,0,.106,.053,.032,'559f32',-.29,3.7)
    if i==2:
        lathe([(-.147,.035),(-.135,.082),(-.1,.128),(-.055,.148),(0,.154),(.055,.148),(.1,.128),(.135,.082),(.147,.035)],'479733',16,{j:(23,j/8,(j+1)/8,1) for j in range(8)},shade=.6)
        seal(.146)
    if i==3:
        lathe([(-.15,.004),(-.121,.02),(.013,.049),(.075,.054),(.088,.037),(.09,.012)],'ff7223',9,shade=.65)
        for a,c in [(.0,'5e972a'),(2,'86b031'),(4,'449033')]:
            with at(z=.08,ry=.35,rz=a):
                lathe([(0,.008),(.049,.02,.008),(.09,.008,.003)],c,5)
        for j in range(3):
            box(-.009+.013*(j%2),-.048+.006*j,.047-j*.032,.045,.006,.007,'e95c12')
    if i==4:
        box(0,0,0,.172,.154,.247,'e1f7ff',.006)
        for a in [0,pi]:
            with at(rz=a):decal(0,-.0778,0,.164,.238,4)
        with at(z=.123):
            for s in [-1,1]:
                poly([(-.084*s,-.075*s,0),(.084*s,-.075*s,0),(.084*s,-.005*s,.053),(-.084*s,-.005*s,.053)],'278ce8')
                poly([(.083*s,-.076*s,0),(.083*s,.076*s,0),(.083*s,0,.053)],'ccedff')
            box(0,0,.062,.167,.013,.024,'1368c9',.002)
    if i==5:
        lathe([(-.087,.066),(-.078,.078),(.052,.105),(.067,.103),(.073,.092)],'ffecf1',12,{1:(5,0,1,3)},shade=.69)
        lid(.064,.11,.024,'9332a5',8)
        with at(z=.0889,rx=-pi*.5):decal(0,0,0,.119,.119,5)
    if i in (6,7,15):
        oil=i==15; r=.089 if oil else .079
        main,cap={6:('ff9b08','358f35'),7:('4a231d','dc231b'),15:('ffb815','c62b0d')}[i]
        lathe([(-.166,r*.81),(-.159,r*.96),(-.135,r),(-.104,r),(.067,r),(.086,r),(.098,r*.92),(.13,r*.46),(.15,r*.42)],main,12,{3:(i,0,1,3)},shade=.62)
        lid(.146,r*.5,.035,cap,10)
    if i==8:
        lathe([(-.195,.021),(-.175,.047),(-.114,.056),(-.041,.063),(.11,.06),(.17,.049),(.19,.025)],"e98a29",8,shade=.76)
        for z in [-.004,.063,.128]:
            with at(0,-.053 if z>.12 else -.06,z,ry=-.38):ball(0,0,0,.043,.011,.012,'ffdf8b',6,2)
        lathe([(-.185,.053),(-.164,.061),(-.048,.067),(-.04,.066)],'e4c38a',12,{1:(8,0,1,3)})
    if i==9:
        lathe([(-.073,.117),(-.065,.125),(-.034,.125),(-.025,.125),(.013,.125),(.049,.125),(.055,.116)],'ffedcb',12,{1:'e59047',2:'f44354',3:'f4bc78'},shade=.8)
        for j in range(3):
            with at(.066*sin(j*pi*2/3),.066*cos(j*pi*2/3),.053):
                leaf(0,0,.049,.03,.016,'5d8e21',-.55,j*2.4)
                lathe([(0,.026),(.022,.034),(.058,.014)],'f12828',7)
    if i==10:
        n=13;m=7;rings=[]
        for j in range(n):
            row=[]
            for k in range(m):
                a=2*pi*j/n;b=2*pi*k/m
                r=.084+.044*cos(b);z=.044*sin(b)
                row.append(addpt((r*sin(a),-r*cos(a),z)))
            rings.append(row)
        for j in range(n):
            for k in range(m):
                f=(j+1)%n;g=(k+1)%m
                face([rings[j][k],rings[f][k],rings[f][g],rings[j][g]],'ff7998' if k<3 else 'dc792e',s=True)
        for j in range(12):
            a=j*pi/6;r=.085+.012*sin(j*2.1)
            with at(r*cos(a),r*sin(a),.044,rz=j*1.8):box(0,0,0,.029,.008,.006,[cream,'5e2918','a2efea',gold][j%4])
    if i in (11,14):
        base='f9ae1a' if i==11 else '0c784b';h=.239 if i==11 else .272
        box(0,0,0,.203,.13,h,base,.009)
        for a in [0,pi]:
            with at(rz=a):decal(0,-.0658,0,.191,h-.013,i)
        for a in [-1,1]:
            with at(rz=pi*.5*a):decal(0,-.102,0,.108,h-.021,i)
    if i in (12,13):
        c='f9e7be' if i==12 else 'dd2617'
        rings=[]
        for z,w,d in [(-.148,.116,.008),(-.134,.117,.011),(-.101,.105,.068),(.082,.107,.066),(.14,.115,.01),(.156,.116,.008)]:
            rings.append([addpt((x,y,z)) for x,y in [(-w,0),(-.86*w,-d*.8),(0,-d),(.86*w,-d*.8),(w,0),(.86*w,d*.8),(0,d),(-.86*w,d*.8)]])
        for j in range(5):
            for k in range(8):
                q=(k+1)%8;idx=[rings[j][k],rings[j][q],rings[j+1][q],rings[j+1][k]]
                if j in [1,2,3] and k%4 in [1,2]:
                    u=(k%4-1)*.5;lo=[0,.09,.89][j-1];hi=[.09,.89,1][j-1]
                    face(idx,white,[(u,lo),(u+.5,lo),(u+.5,hi),(u,hi)],i,True)
                else:face(idx,c,s=True)
        face(rings[0][::-1],c);face(rings[-1],c)
ids='apple orange melon carrot milk yogurt juice cola bread cake donut biscuit rice chips tea oil'.split()
products=[]
for i,name in enumerate(ids):
    start();product(i)
    products.append(end('Item_'+name,((i%4-1.5)*4.25-1.03+(i%4)*.02,2.7-(i//4)*2,.25),True))
def tags(y,z):
    for x in [-1.08,0,1.08]:
        box(x,y,z,.237,.015,.081,'f29f19')
        decal(x,y-.009,z,.221,.067,3)
def base(c):
    box(0,0,.082,3.23,1.21,.154,'493e35',.017)
    box(0,0,.174,3.38,1.321,.152,c,.022)
    box(0,0,.253,3.395,1.332,.042,cream,.008)
def poster(t,c,z=.925,w=.79):
    for s in [-1,1]:
        with at(s*1.664,0,z,rz=s*pi*.5):
            box(0,0,0,w+.081,.049,w+.08,c,.017)
            decal(0,-.026,0,w,w,t)
def fixture(i):
    if i==0:
        base(emerald)
        box(0,0,.523,3.291,1.261,.55,nut,0,1)
        box(0,0,.767,3.39,1.344,.076,oak,.01,1)
        for a in [0,pi]:
            with at(rz=a):
                # Two inclined fruit trays, each divided into three bins.
                for j in range(3):
                    box(0,-.64,.347+.147*j,3.27,.043,.128,[wood,'eaa76b',wood][j],.007,1)
                for x in [-1.59,-.535,.535,1.59]:
                    box(x,-.665,.498,.073,.027,.489,oak,0,1)
                    for z in [.333,.661]:box(x,-.68,z,.028,.004,.021,dark)
                for x in [-1.068,0,1.068]:
                    box(x,-.666,.486,.379,.023,.185,cream,.009,1)
                    decal(x,-.68,.486,.29,.161,20)
                with at(0,-.644,.779,rx=.51):
                    box(0,.364,.009,3.25,.752,.053,nut,0,1)
                    for x in [-1.634,-.541,.541,1.634]:
                        box(x,.363,.083,.048,.744,.148,wood,.006,1)
                box(0,-.627,.855,3.39,.071,.161,'e9964b',.009,1)
                box(0,-.655,.849,3.35,.035,.104,emerald)
                tags(-.672,.849)
                # Narrow end planking
                for j in range(3):
                    box(1.629,0,.347+.147*j,.056,1.282,.13,wood,0,1)
                box(1.642,0,.873,.057,.94,.181,oak,0,1)
        box(0,0,1.171,3.314,.073,.152,emerald,.012)
        poster(16,cream,.567,.551)
        return
    body=['', '27b6bf','b84c27','f27436'][i]
    edge=['', '146580',nut,'b74125'][i]
    pan=['','f8ffff',wood,'ffe9c5'][i]
    panels=['','91c7d4','a55929','e1b693'][i]
    base(edge)
    box(0,0,.982,3.27,.127,1.416,panels,0,1 if i==2 else 2)
    for s in [-1,1]:
        box(s*1.603,0,.961,.116,1.286,1.419,pan,.022,1 if i==2 else 0)
        if i==1:
            with at(s*1.666,0,.436,rz=s*pi*.5):decal(0,-.002,0,.851,.153,21)
        with at(rz=0 if s>0 else pi):
            for x in [-1.597,1.597]:
                box(x,-.625,.961,.117,.068,1.42,body,.011)
            for j in range(3):
                z=.305+.447*j
                box(0,-.356,z,3.127,.601,.057,pan,.006,1 if i==2 else 0)
                box(0,-.646,z+.013,3.13,.033,.081,body)
                box(0,-.66,z-.023,3.135,.018,.018,edge)
                tags(-.668,z+.005)
                # Subtle inner trim & contact stripe
                box(0,-.303,z+.03,3.09,.446,.005,col(pan,.57))
                box(0,-.362,z+.035,3.09,.173,.005,col(pan,.49))
                if i==2:
                    for x in [-1.021,0,1.021]:
                        box(x,-.569,z+.078,.971,.035,.074,wood,0,1)
                    for x in [-.51,.51]:
                        box(x,-.325,z+.08,.027,.53,.097,wood,0,1)
                if i==1:
                    box(0,-.419,z-.034,2.99,.041,.015,'dcffff')
            if i==2:
                with at(0,-.358,1.723,rx=.169):
                    for k in range(17):
                        hue=cream if k%2 else 'dc4120'
                        box((k-8)*.199,-.002,.031,.2,.655,.052,hue)
                        # Awning with scalloped valance
                        x=(k-8)*.199
                        poly([(x-.1,-.33,.051),(x-.1,-.33,-.033),(x-.073,-.33,-.078),(x-.03,-.33,-.095),(x+.03,-.33,-.095),(x+.073,-.33,-.078),(x+.1,-.33,-.033),(x+.1,-.33,.051)],hue)
            elif i==1:
                box(0,-.646,1.719,3.176,.047,.073,'b0f6f4',.011)
                for x in [-1.453,1.453]:
                    decal(x,-.673,1.719,.179,.06,21)
            else:
                box(0,-.661,1.719,3.226,.022,.061,gold)
                for x in [-1.11,0,1.11]:box(x,-.677,1.719,.93,.021,.021,cream)
    box(0,0,1.679 if i==2 else 1.717,3.394,1.322,.071 if i==2 else .145,body,.025)
    if i!=2:
        box(0,0,1.794,3.278,1.18,.049,edge,.017)
        box(0,0,1.813,3.186,1.088,.031,pan,.012)
        if i==1:
            for x in [-1.05,0,1.05]:
                box(x,0,1.829,.975,.827,.014,'c9e6e5')
                for j in range(11):
                    box(x,(j-5)*.052,1.838,.801,.024,.006,'458095')
        else:
            for x in [-.52,.52]:
                box(x,0,1.831,.011,1.046,.007,'ebb68c')
    poster(16+i,edge)
rack=[]
for i,name in enumerate(['fresh','cool','bake','pantry']):
    start();fixture(i);rack.append(end('Rack_'+name,((i-1.5)*4.25,5,0)))
# Shelf positions use Blender convention. Runtime uses the same dataset.
import json
def stock(i):
    for side in [-1,1]:
        def put(x,y,z,s=1,rx=0,ry=0,rz=0):
            return [round(u,4) for u in (x,y*side,z,s,rx,ry,(pi if side>0 else 0)+rz)]
        if i<4:
            for b in [-1.087,0,1.087]:
                n=[4,4,3,6][i];depth=2 if i in [2,3] else 3
                for row in range(depth):
                    for j in range(n):
                        x=b+(.983/n)*(j-(n-1)/2)
                        y=[.49,.292,.094][row] if depth==3 else [.453,.151][row]
                        z=.834+.556*(.644-y)
                        z+=.148 if i==2 else (.074 if i==3 else .115)
                        yield put(x+random.uniform(-.009,.009),y,z,([1.088,1.105,.995,1.035][i])*random.uniform(.97,1.03),(-.941 if i==3 else random.uniform(-.219,.219)),random.uniform(-.13,.13),random.uniform(-.15,.15))
                if i in (0,1):
                    for j in [-1,0,1]:
                        yield put(b+j*.236,.344,1.26,1.03,-.138,0,random.uniform(-.6,.6))
            continue
        for row in range(3):
            z=.343+.447*row
            if i==8:
                for b in [-1.021,0,1.021]:
                    for j in range(4):
                        yield put(b+(j-1.5)*.21,.415,z+.199,1.061,-.333,(j-1.5)*.136,random.uniform(-.075,.075))
            elif i in [9,10]:
                for b in [-1.021,0,1.021]:
                    for j in range(3):
                        yield put(b+(j-1)*.314,.36,z+(.113 if i==9 else .136),1.14,.26 if i==9 else 1.03)
            else:
                n={4:14,5:12,6:12,7:12,11:12,12:12,13:12,14:12,15:12}[i]
                s={4:1.135,5:1.047,6:1.10,7:1.10,11:1.139,12:1.022,13:1.018,14:1.125,15:1.111}[i]
                h=products[i].dimensions.z*s
                for j in range(n):
                    x=(3.035/n)*(j-(n-1)*.5)
                    yield put(x,.439,z+h*.5,s,0,0,random.uniform(-.059,.059))
                    if i in [4,11,12,13,14]:
                        yield put(x,.182,z+h*.5,s)
                    if i==5 and 3<=j<=8:
                        yield put(x,.439,z+h*1.49,s)
bpy.context.view_layer.update()
for i,o in enumerate(products):o['slots']=json.dumps(list(stock(i)),separators=(',',':'))
bpy.ops.export_scene.gltf(filepath=str(art.parent/'public'/'models'/'goods.glb'),export_format='GLB',export_apply=True,export_extras=True,export_yup=True,export_attributes=True,export_vertex_color='ACTIVE',export_all_vertex_colors=True)
# Linked duplicates for all 16 combinations. Library meshes remain editable.
master.hide_viewport=True;master.hide_render=True
for i,o in enumerate(products):
    group=bpy.data.collections.new('%02d • %s'%(i+1,ids[i]));scene.collection.children.link(group)
    x=((i%4)-1.5)*4.12;y=(1.5-i//4)*2.52
    stand=rack[i//4].copy();stand.location=(x,y,0);group.objects.link(stand)
    for index,(xx,yy,zz,s,rx,ry,rz) in enumerate(json.loads(o['slots'])):
        obj=bpy.data.objects.new(ids[i]+' • '+str(index+1),o.data)
        obj.rotation_euler=(rx,ry,rz);obj.location=(x+xx,y+yy,zz);obj.scale=(s,s,s)
        group.objects.link(obj)
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.shading.type='MATERIAL'
        area.spaces.active.overlay.show_overlays=False
        area.spaces.active.region_3d.view_distance=15
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(art/'goods.blend'),compress=True)
