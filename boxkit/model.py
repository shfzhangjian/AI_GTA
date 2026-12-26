import bpy,bmesh,math,os,json,struct
from math import sin,cos,pi
from mathutils import Vector
from pathlib import Path
out=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.unit_settings.system='METRIC'
materials={}
def srgb(x):
    v=int(x,16)/255
    return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
def mat(n):
    if n not in materials:
        c={'Stock':'daa565','Edge':'985025','Core':'754628','Flute':'cd995d','Paint':'ee5033','Eye':'291919','Ivory':'fff2ce','Bell':'fca51b','Pink':'ff948c','Ink':'4e2921','Blush':'f38374','Rust':'aa582b'}.get(n,n)
        rgb=tuple(srgb(c[j:j+2]) for j in [0,2,4])+(1,)
        m=bpy.data.materials.new('M_'+n)
        m.diffuse_color=rgb
        m.use_nodes=True
        b=m.node_tree.nodes.get('Principled BSDF')
        b.inputs['Base Color'].default_value=rgb
        b.inputs['Roughness'].default_value=.24 if n in ('Eye','Bell') else .81
        b.inputs['Metallic'].default_value=.69 if n=='Bell' else 0.
        materials[n]=m
    return materials[n]
def link(o,p):
    bpy.context.scene.collection.objects.link(o)
    o.parent=p
    return o
def empty(n,p=None):
    o=bpy.data.objects.new(n,None)
    o.empty_display_size=.1
    return link(o,p)
def cv(q):return (q[0],-q[2],q[1])
def mesh(p,name,verts,faces,color,bv=0,edge=None,smooth=False):
    me=bpy.data.meshes.new(name)
    me.from_pydata([cv(q) for q in verts],[],faces)
    me.update()
    if me.validate(): print('Repaired',name)
    o=link(bpy.data.objects.new('SM_'+name,me),p)
    me.materials.append(mat(color))
    if edge:
        me.materials.append(mat(edge))
        for f in me.polygons:
            if abs(f.normal.y)<.5:f.material_index=1
    if smooth:
        for f in me.polygons:f.use_smooth=True
    if bv:
        mod=o.modifiers.new('Soft cut edge','BEVEL')
        mod.width=bv;mod.segments=3;mod.limit_method='ANGLE';mod.angle_limit=.58;mod.harden_normals=True
        mod=o.modifiers.new('Board normals','WEIGHTED_NORMAL');mod.keep_sharp=True
    return o
def rect(w,h,r=0,n=5):
    x,y=w/2,h/2
    if not r:return [(-x,-y),(x,-y),(x,y),(-x,y)]
    return [(a+r*cos((j+i/n)*pi/2),b+r*sin((j+i/n)*pi/2)) for j,(a,b) in enumerate([(x-r,y-r),(-x+r,y-r),(-x+r,-y+r),(x-r,-y+r)]) for i in range(n+1)]
def oval(w,h,n=40):return [(w*.5*cos(2*pi*i/n),h*.5*sin(2*pi*i/n)) for i in range(n)]
def star(r,n=5):return [(r*sin(i*pi/n)*(.49 if i%2 else 1),r*cos(i*pi/n)*(.49 if i%2 else 1)) for i in range(n*2)]
def xy(points,x,y,ang=0,sx=1,sy=1):
    return [(x+sx*u*cos(ang)-sy*v*sin(ang),y+sx*u*sin(ang)+sy*v*cos(ang)) for u,v in points]
def flat(p,path,z,d,c,bv=.009,edge=None,n='Layer'):
    path=list(path);l=len(path)
    if sum(a[0]*b[1]-a[1]*b[0] for a,b in zip(path,path[1:]+[path[0]]))<0:path.reverse()
    verts=[(x,y,z+j*d/2) for j in (-1,1) for x,y in path]
    faces=[tuple(reversed(range(l))),tuple(range(l,l*2))]
    faces+=[(i,(i+1)%l,(i+1)%l+l,i+l) for i in range(l)]
    return mesh(p,n,verts,faces,c,bv,edge)
def box(p,x,y,z,w,h,d,c,r=.02,bv=.009,a=0,edge=None,n='Carton'):
    return flat(p,xy(rect(w,h,r),x,y,a),z,d,c,bv,edge,n)
def dot(p,x,y,z,w,h,d,c,a=0):
    return flat(p,xy(oval(w,h,28),x,y,a),z,d,c,min(.009,d*.35,.09*min(w,h)),None,'Cutout')
def ball(p,x,y,z,w,h,d,c,n='Bead'):
    bm=bmesh.new()
    bmesh.ops.create_uvsphere(bm,u_segments=28,v_segments=16,radius=.5)
    bm.verts.ensure_lookup_table();bm.verts.index_update()
    vv=[(x+v.co.x*w,y+v.co.y*h,z+v.co.z*d) for v in bm.verts]
    ff=[tuple(v.index for v in f.verts) for f in bm.faces];bm.free()
    return mesh(p,n,vv,ff,c,0,None,True)
def line(p,points,z,r,c,n='Stroke'):
    cu=bpy.data.curves.new(n,'CURVE');cu.dimensions='3D';cu.resolution_u=2;cu.bevel_depth=r;cu.bevel_resolution=2;cu.use_fill_caps=True
    sp=cu.splines.new('POLY');sp.points.add(len(points)-1)
    for pt,(x,y) in zip(sp.points,points):pt.co=(x,-z,y,1)
    cu.materials.append(mat(c))
    ob=link(bpy.data.objects.new('SM_'+n,cu),p)
    return ob
def corr(p,path,z,thick,col='Stock'):
    # Recessed flute ribbon between two cut liners, with a real air gap
    flat(p,path,z-thick*.5+.012,.024,'Flute',.006,'Edge','BackLiner')
    flat(p,path,z+thick*.5-.012,.024,col,.006,'Flute','FrontLiner')
    dist=0;vv=[];faces=[]
    cx=sum(x for x,y in path)/len(path);cy=sum(y for x,y in path)/len(path)
    for a,b in zip(path,path[1:]+[path[0]]):
        length=math.dist(a,b);num=max(1,math.ceil(length/.032))
        for i in range(num):
            f=i/num
            x=(1-f)*a[0]+f*b[0];y=(1-f)*a[1]+f*b[1]
            u=z+(.5*thick-.024)*sin((dist+length*f)*41.)
            vv.extend([(x+(cx-x)*.025,y+(cy-y)*.025,u),(x+(cx-x)*.31,y+(cy-y)*.31,u)])
        dist+=length
    for i in range(0,len(vv),2):faces.append((i,i+1,(i+3)%len(vv),(i+2)%len(vv)))
    o=mesh(p,'Corrugation',vv,faces,'Flute')
    sol=o.modifiers.new('Flute paper','SOLIDIFY');sol.thickness=.012
    flat(p,xy(path,cx*.101,cy*.101,0,.899,.899),z,thick-.04,'Core',.004)
def ribbon(p,x,y,z):
    for k in [-1,1]:
        path=xy([(0,.01),(.24,.165),(.3,.114),(.298,-.15),(.23,-.167)],x,y,-.07,k,1)
        flat(p,path,z,.081,'Paint',.021)
        line(p,[(x+.055*k,y),(x+.19*k,y+.011)],z+.04,.009,'ae4330')
    box(p,x,y,z+.05,.171,.191,.098,'Paint',.039,.019)
def ear(p,k,t):
    if t==0:
        path=[(-.493,-.268),(-.39,.161),(-.172,.644),(-.083,.789),(-.02,.825),(.059,.794),(.213,.568),(.46,.058),(.535,-.286)]
        x=.932*k
        corr(p,xy(path,x,3.505,-k*.219,k,1),.22,.212)
        flat(p,xy(path,x,3.521,-k*.219,.68*k,.7),.343,.034,'d67853')
        flat(p,xy(path,x,3.521,-k*.219,.57*k,.61),.371,.028,'Pink')
    if t==1:
        x=.686*k
        corr(p,xy(rect(.69,1.68,.34,10),x,4.029,-.17*k),.081,.193)
        dot(p,x,4.06,.195,.435,1.224,.04,'Pink',-.17*k)
        dot(p,x-.057,4.28,.22,.16,.523,.015,'ffcbc1',-.17*k)
    if t==2:
        x=1.122*k
        corr(p,xy(oval(1.071,1.047),x,3.576),.142,.23,'3a302e')
        dot(p,x,3.576,.276,.681,.661,.046,'6a4b40')
        dot(p,x,3.576,.305,.54,.54,.028,'ce8d7e')
    if t==3:
        x=k*1.49
        box(p,x,2.594,.116,.431,.898,1.02,'Core',.16,.071)
        box(p,x+k*.147,2.594,.116,.381,.729,.83,'Paint',.123,.075)
        dot(p,x+k*.12,2.604,.569,.197,.19,.07,'Ivory')
        if k==1:
            box(p,0,3.914,0,.068,.683,.069,'Core')
            ball(p,0,4.247,0,.361,.365,.367,'Paint')
            box(p,0,3.66,0,.59,.167,.485,'Flute',.058,.035)
def face(A,t):
    face=A['face'];eyes=A['eyes'];happy=A['happy']
    if t==3:
        box(face,0,2.58,.925,2.55,1.61,.123,'Ink',.25,.034)
        box(face,0,2.58,.994,2.412,1.474,.065,'244451',.211,.021)
    if t==0:
        for i in [-1,0,1]:
            path=[(-.116,.12),(-.072,-.063),(-.008,-.158),(.064,-.104),(.115,.121)]
            flat(face,xy(path,i*.319,3.404,i*.214,1,1.16 if not i else .865),.92,.04,'Rust')
        for k in [-1,1]:
            for j in range(2):
                dot(face,k*1.32,2.42-j*.208,.93,.251,.071,.036,'Rust',-.28*k)
    for k in [-1,1]:
        if t==2:dot(face,k*.707,2.693,.939,.884,.909,.06,'49332a',k*.47)
        z=1.058 if t==3 else (.985 if t==2 else .929)
        x=k*.712;y=2.68
        if t==3:
            box(eyes,x,y,z,.353,.493,.066,'81fcec',.135,.018)
            dot(eyes,x-.027,y+.098,z+.04,.151,.177,.014,'Ivory')
        else:
            dot(eyes,x,y-.017,z,.539,.572,.071,'Ink')
            ball(eyes,x,y,z+.029,.487,.533,.156,'Eye','Glass')
            ball(eyes,x-.077,y+.096,z+.102,.147,.143,.029,'fffdf3')
            ball(eyes,x+.080,y-.066,z+.108,.068,.062,.026,'fee4bc')
        line(happy,[(x+.183*cos(i*pi/20),y-.02+.157*sin(i*pi/20)) for i in range(21)],z+.088,.051,'Ivory' if t==3 else 'Ink')
        dot(face,k*.96,2.293,z+.003,.425,.201,.04,'Blush',k*.03)
        for j in [-1,0,1]:line(face,[(k*.958+.09*j-.02,2.253),(k*.958+.09*j+.012,2.333)],z+.027,.011,'ffc0a2')
        if t==0:
            for j in [-1,1]:line(face,[(k*1.081,2.206+.061*j),(k*1.59,2.164+.196*j)],.985,.019,'Ink')
    if t!=3:
        dot(face,0,2.237,.939,.984,.58,.069,'Ivory')
        nose=[(-.139,.042),(-.105,.084),(.092,.084),(.14,.041),(.094,-.033),(0,-.105),(-.083,-.043)]
        flat(face,xy(nose,0,2.403),.992,.072,'e96f65' if t==1 else 'Ink',.018)
        dot(face,-.036,2.438,1.032,.072,.027,.01,'f6b9a4')
        for k in [-1,1]:
            line(face,[(k*.199*i/16,2.297-.093*sin(i*pi/16)) for i in range(17)],.993,.021,'Ink')
            for j in range(3):dot(face,k*(.266+.043*j),2.263-.063*(j%2),.98,.029,.029,.011,'a86643')
        if t==1:box(face,0,2.13,.983,.186,.156,.028,'ffffff',.036)
    else:
        line(face,[(.238*cos(i*pi/24),2.39-.153*sin(i*pi/24)) for i in range(25)],1.074,.033,'8bfff3')

def toy(t):
    root=empty(f'Toy{t}')
    A={k:empty(f'T{t}_{k}',root) for k in ('shell','body','earL','earR','face','eyes','happy','charm')}
    shell=A['shell']
    box(shell,0,2.55,0,2.95,2.06,1.763,'Stock',.122,.068,n='Folded_head')
    box(shell,0,2.551,.881,2.924,2.018,.048,'Stock',.105,.013,edge='Flute',n='Front_panel')
    for k in (-1,1):
        box(shell,0,2.55+k*1.028,-.019,2.802,.041,1.61,'Stock',.014,.012,edge='Flute',n='Fold')
        box(shell,k*.717,2.55,-.886,1.421,1.927,.04,'Stock',.05,.01,edge='Edge',n='Tuck_flap')
        ear(A['earL' if k==-1 else 'earR'],k,t)
    box(shell,0,2.599,-.915,.4,1.947,.016,'bd8b56',.007,.004)
    box(shell,.565,2.3,-.925,.788,.448,.024,'Ivory',.017,.008)
    for j in range(16):
        box(shell,.243+.042*j,2.30,-.945,.012+.013*(j%3==0),.226 if j%4 else .28,.012,'Ink',0,0)
    # liner and a seam at each edge
    for k in [-1,1]:
        box(shell,k*1.471,2.53,-.46,.027,1.801,.648,'Stock',.011,.006)
        box(shell,k*1.478,2.53,-.123,.015,1.73,.015,'Edge',0,0)
        for j in range(2):
            box(shell,k*1.481,2.183-.088*j,.31,.018,.036,.235 if not j else .162,'Rust',.008,.004)
    face(A,t)
    p=A['body']
    box(p,0,.878,-.043,1.701,1.478,1.289,'Stock',.188,.08)
    dot(p,0,.699,.62,1.09,1.061,.06,'Ivory')
    dot(p,0,.411,.659,.093,.084,.044,'Flute')
    for k in (-1,1):
        c='403633' if t==2 else 'Stock'
        box(p,.984*k,.862,.184,.484,1.06,.614,c,.221,.055,.173*k)
        box(p,k*.751,.351,.397,.752,.702,.935,c,.231,.071)
        box(p,k*.748,.339,.884,.673,.588,.097,'Ivory' if t!=2 else '594c44',.237,.043)
        for j in [-1,0,1]:
            dot(p,.743*k+j*.151,.422-(.047 if j else 0),.942,.098,.109,.026,'Blush')
        dot(p,.748*k,.236,.944,.281,.182,.032,'Blush')
    if t==0:
        tail=[(.412,.222),(1.37,.126),(1.688,.152),(1.925,.352),(2.032,.917),(2.176,1.142),(2.113,1.39),(1.867,1.502),(1.656,1.363),(1.544,1.145),(1.481,.649),(.543,.618)]
        corr(p,tail,-.325,.267)
        for i in range(3):
            box(p,1.765+.065*i,.764+.211*i,-.176,.457,.104,.052,'Rust',.043,.011,-.211)
        dot(p,1.945,1.259,-.164,.438,.412,.049,'Ivory')
    if t in (1,2):ball(p,0,.56,-.92,.882,.822,.822,'Ivory' if t==1 else 'Ink')
    pc=A['charm']
    box(pc,0,1.428,.01,1.927,.299,1.485,'Paint',.132,.055)
    box(pc,0,1.31,.007,1.901,.085,1.468,'Paint',.025,.021)
    if t==0:
        dot(pc,0,1.259,.791,.242,.272,.093,'663628')
        ball(pc,0,1.103,.919,.476,.466,.476,'Bell')
        line(pc,[(-.167,1.09),(.16,1.09)],1.136,.022,'Ink')
        dot(pc,0,1.115,1.157,.092,.096,.024,'Ink')
        for k in (-1,1):dot(pc,k*.411,1.41,.768,.055,.052,.021,'Ivory')
        flat(pc,xy(star(.213),1.127,3.262,.28),.982,.068,'ffca39',.014)
    if t==1:
        with_scale=ribbon(pc,-.91,3.592,1.021)
        flat(pc,xy([(-.22,.24),(.216,.24),(.242,.141),(.05,-.271),(-.057,-.239),(-.272,.124)],0,1.03),.886,.126,'f27825',.023)
        for i in range(-1,2):dot(pc,.12*i,1.299,.916,.122,.26,.09,'609b42',-.5*i)
    if t==2:
        flat(pc,xy(star(.302),0,1.214),.874,.144,'ffd24d',.019)
        for i in range(2):dot(pc,-1.051+.241*i,3.459,.983,.237,.494,.071,'669f41',.612-1.04*i)
    if t==3:
        box(pc,0,.868,.729,.882,.435,.14,'Ink',.06,.02)
        for j in range(3):dot(pc,(j-1)*.247,.873,.825,.152,.158,.054,['ff4b35','ffce49','61dbb3'][j])
    root.location.x=5.2*(t-1.5)
    return root
roots=[toy(i) for i in range(4)]
bpy.context.view_layer.update()
deps=bpy.context.evaluated_depsgraph_get()
# Only generate tiling UVs; the game supplies stock textures at runtime.
for o in list(bpy.context.scene.objects):
    if o.type!='MESH':continue
    me=o.data;uv=me.uv_layers.new(name='StockUV')
    for f in me.polygons:
        ax=max(range(3),key=lambda j:abs(f.normal[j]))
        for j in f.loop_indices:
            co=me.vertices[me.loops[j].vertex_index].co
            u,v=(co.y,co.z) if ax==0 else ((co.x,co.z) if ax==1 else (co.x,co.y))
            uv.data[j].uv=(u*.43+.5,v*.43)
for root in roots:
    tris=0;bad=0;open_edges=0
    for o in root.children_recursive:
        if o.type not in {'CURVE','MESH'}:continue
        ob=o.evaluated_get(deps);me=ob.to_mesh()
        tris+=len(me.loop_triangles)
        bm=bmesh.new();bm.from_mesh(me)
        bad+=sum(f.calc_area()<1e-10 for f in bm.faces)
        open_edges+=sum(not e.is_manifold for e in bm.edges) if o.type=='MESH' else 0
        bm.free();ob.to_mesh_clear()
    print('QA',root.name,tris,'triangles',bad,'degenerate faces',open_edges,'nonmanifold edges')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'BoxKit.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(out/'toys.glb'),export_format='GLB',export_yup=True,export_apply=True,export_animations=False,export_cameras=False,export_lights=False)
d=(out/'toys.glb').read_bytes()
assert d[:4]==b'glTF';g=json.loads(d[20:20+int.from_bytes(d[12:16],'little')])
print('Verified GLB',len(g['meshes']),len(g['materials']),len(d))
