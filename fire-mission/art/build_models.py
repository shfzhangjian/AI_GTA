"""Firewatch • generate original real-time meshes with Blender (see REFERENCES.md)."""
import bpy, bmesh, numpy as np
import os, sys, random, math, json, struct
from math import cos,sin,pi,radians as rad
from mathutils import Vector as V, Matrix as M
from pathlib import Path

ROOT = Path(__file__).resolve().parent
MODELS = ROOT.parent/'public'/'models'
MODELS.mkdir(exist_ok=True,parents=True)
# Optional validation scripts are not required for the Blender or GLB export.
qa_dir = os.environ.get('BLENDER_QA')
qa_check = review_shots = None
if qa_dir:
    qa_dir = Path(qa_dir).expanduser().resolve()
    sys.path.insert(0, str(qa_dir))
    if (qa_dir / 'qa_check.py').is_file():
        import qa_check
    if '--review' in sys.argv and (qa_dir / 'review_shots.py').is_file():
        import review_shots
X,Y,Z = V((1,0,0)),V((0,1,0)),V((0,0,1))
I=M.Identity(3)
rx=lambda a:M.Rotation(rad(a),3,'X')
ry=lambda a:M.Rotation(rad(a),3,'Y')
rz=lambda a:M.Rotation(rad(a),3,'Z')
sides = [-1,1]

# paint, backing primer, polished edges, iron, steel, rubber, ceramic, oxide, warning paint
P='767953'; G='555e43'; L='959474'; K='393e35'; D='262923'; B='131716'
S='9d9b89'; T='535850'; H='cebb8b'; R='363633'; U='493c2e'; O='aa4825'; A='dea744'
def setup():
    global MAT
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    # Blender saves file-browser state in the .blend, including the user's directory.
    for screen in bpy.data.screens:
        for area in screen.areas:
            for space in area.spaces:
                if space.type == 'FILE_BROWSER' and space.params:
                    # Clear the old path from the fixed-size buffer before shortening it.
                    space.params.directory = b'/' * len(space.params.directory)
                    space.params.directory = b'//'
    bpy.context.scene.render.use_stamp_filename = False
    random.seed(45)
    n=512
    rng=np.random.default_rng(612)
    def noise(size):
        f=rng.normal(0,1,(size,size))
        x=np.arange(n)*size/n
        a=x.astype(int)
        t=x-a
        for _ in range(2):
            f=(f[:,a]*(1-t)+f[:,(a+1)%size]*t).T
        return f
    coarse, flakes, grain=noise(8), noise(92), noise(n)
    chip=np.clip((flakes+.5*grain-1.38)*.7,0,.7)
    gray=np.clip(.785+.12*coarse+.1*noise(32)+.06*grain-.53*chip,.18,1.)
    buff=np.stack((gray,gray**1.03,gray**1.11,np.ones_like(gray)),axis=2)
    img=bpy.data.images.new('T_Dust_Chips',n,n,alpha=False)
    img.pixels.foreach_set(buff.astype('f').ravel())
    img.pack()
    MAT=bpy.data.materials.new('M_FieldPaint')
    tree=MAT.node_tree
    bs=next(n for n in tree.nodes if n.type=='BSDF_PRINCIPLED')
    bs.inputs['Metallic'].default_value=.32
    bs.inputs['Roughness'].default_value=.66
    tex=tree.nodes.new('ShaderNodeTexImage');tex.image=img
    vc=tree.nodes.new('ShaderNodeVertexColor');vc.layer_name='Paint'
    mul=tree.nodes.new('ShaderNodeMixRGB');mul.blend_type='MULTIPLY';mul.inputs[0].default_value=1.
    tex.location=(-870,460);vc.location=(-870,90);mul.location=(-480,270)
    tree.links.new(tex.outputs[0],mul.inputs[1]);tree.links.new(vc.outputs[0],mul.inputs[2])
    tree.links.new(mul.outputs[0],bs.inputs['Base Color'])
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            sh=area.spaces.active.shading
            sh.color_type='VERTEX'; sh.show_cavity=True
            area.spaces.active.overlay.show_overlays=False
            area.spaces.active.region_3d.view_distance=10

def begin():
    global vv,ff,cc,ss
    vv,ff,cc,ss=[],[],[],[]
def mesh(pts,faces,c,smooth=()):
    i=len(vv)
    vv.extend(pts)
    for j,f in enumerate(faces):
        ff.append([k+i for k in f])
        cc.append(c if type(c)==str else c[j])
        ss.append(j in smooth)
def finish(name):
    me=bpy.data.meshes.new(name)
    me.from_pydata(vv,[],ff);me.update()
    bm=bmesh.new();bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.to_mesh(me);bm.free()
    me.update()
    me.polygons.foreach_set('use_smooth',np.array(ss,dtype=bool))
    ob=bpy.data.objects.new(name,me)
    bpy.context.collection.objects.link(ob)
    me.materials.append(MAT)
    me.uv_layers.new(name='FieldUV')
    me.color_attributes.new(name='Paint',type='BYTE_COLOR',domain='CORNER')
    count=len(me.loops)
    vi=np.empty(count,np.int32)
    me.loops.foreach_get('vertex_index',vi)
    xyz=np.asarray(vv,dtype=np.float32)[vi]
    uv=np.zeros((count,2),np.float32)
    ns=np.empty(len(ff)*3,np.float32)
    me.polygons.foreach_get('normal',ns)
    ns=np.repeat(ns.reshape(-1,3),list(map(len,ff)),axis=0)
    ax=abs(ns).argmax(axis=1)
    for j in range(3):
        mask=ax==j
        uv[mask]=xyz[mask][:,[(j+1)%3,(j+2)%3]]
    me.uv_layers[0].data.foreach_set('uv',(uv*.98).ravel())
    pal={c:[int(c[i:i+2],16)/255 for i in (0,2,4)]+[1] for c in set(cc)}
    rgb=np.repeat(np.array([pal[c] for c in cc]),list(map(len,ff)),axis=0)
    # Dust near ground, contact shadow on undersides and soot on recesses.
    wt=np.clip(1-xyz[:,2]*1.45,0,1)[:,None]**1.5
    rgb[:,:3]=rgb[:,:3]*(1-.25*wt)+wt*np.array([.155,.122,.08])
    rgb[:,:3]*=(.935+.08*ns[:,2:3])
    me.color_attributes['Paint'].data.foreach_set('color_srgb',rgb.astype('f').ravel())
    me.update()
    return ob

def box(center,size,c=P,rot=I,b=0):
    p=V(center);x,y,z=V(size)*.5
    b=min(b,min(x,y,z)*.55)
    if not b:
        ring=[(-x,-y),(x,-y),(x,y),(-x,y)]
        levels=[(-z,ring),(z,ring)]
    else:
        # Faceted edge strips and corner chamfers.
        def octag(a,d,w):
            return [(-a+w,-d),(a-w,-d),(a,-d+w),(a,d-w),(a-w,d),(-a+w,d),(-a,d-w),(-a,-d+w)]
        r1=octag(x,y,b*1.35)
        r0=octag(x-b,y-b,b*.60)
        levels=[(-z,r0),(-z+b,r1),(z-b,r1),(z,r0)]
    m=len(levels[0][1])
    pts=[p+rot@V((u,v,w)) for w,ring in levels for u,v in ring]
    faces=[list(reversed(range(m))),list(range(len(pts)-m,len(pts)))]
    cols=[c,c]
    for l in range(len(levels)-1):
        for i in range(m):
            a=l*m+i;d=l*m+(i+1)%m
            faces.append([a,d,d+m,a+m])
            cols.append(L if b and c in (P,G) and l==2 and random.random()<.55 else c)
    mesh(pts,faces,cols)
def beam(a,b,w,h,c=P,edge=0):
    a,b=V(a),V(b)
    box((a+b)*.5,(w,(b-a).length,h),c,(b-a).to_track_quat('Y','Z').to_matrix(),edge)
def turn(base,axis,profile,c,n=16,hole=False):
    # profile is a series of axial offsets, radii and optional band colours
    z=V(axis).normalized()
    u=z.orthogonal().normalized();v=z.cross(u);o=V(base)
    ring=[u*cos(2*pi*i/n)+v*sin(2*pi*i/n) for i in range(n)]
    pts=[o+z*p[0]+r*p[1] for p in profile for r in ring]
    faces=[];cols=[];sm=set()
    for j in range(len(profile)-(not hole)):
        a=j*n;b=((j+1)%len(profile))*n
        p=profile[j]
        for k in range(n):
            t=(k+1)%n
            if n>=12 and p[0]!=profile[b//n][0]:
                sm.add(len(faces))
            faces.append((a+k,a+t,b+t,b+k))
            cols.append(p[2] if len(p)>2 else c)
    if not hole:
        faces.extend((list(reversed(range(n))),list(range(len(pts)-n,len(pts)))))
        cols.extend((c,c))
    mesh(pts,faces,cols,sm)
def cyl(a,b,r,c=P,n=12,r2=None):
    a,b=V(a),V(b)
    turn(a,b-a,[(0,r),((b-a).length,r if r2 is None else r2)],c,n)
def hoop(p,d,r,w,c=P,n=20):
    turn(p,d,[(-w,r-w),(-w,r+w),(w,r+w),(w,r-w)],c,n,True)
def wire(pts,r=.014,c=D,n=8):
    for a,b in zip(pts,pts[1:]):
        cyl(a,b,r,c,n)
def pin(p,d,r=.026,c=T):
    cyl(V(p)-V(d)*r*.5,V(p)+V(d)*r*.75,r,c,6)
def wheel(p,s,detail=1):
    # layered hub and staggered tyre lugs
    p=V(p);d=X*s;N=32 if detail else 24
    turn(p,d,[(-.164,.27),(-.205,.36,R),(-.198,.484),(-.155,.561),(.155,.561),(.198,.484,R),(.205,.36),(.164,.27)],D,N,True)
    for i in range(N):
        for q in sides:
            a=360*(i+(q+1)*.18)/N
            rot=rx(a)
            box(p+rot@V((.089*q,0,.565)),(.202,.071 if detail else .09,.060),R if i%4 else K,rot@rz(q*22))
    turn(p,d,[(-.174,.292),(.17,.292,L),(.182,.305,G),(.208,.303,L),(.206,.265,K),(.154,.243,P),(.144,.205),(.186,.17,G),(.192,.12,K),(.232,.115),(.254,.09)],G,N)
    hoop(p+.198*d,d,.394,.009,R,N)
    for j in range(10):
        a=rx(36*j)
        pin(p+.2*d+a@Y*.143,d,.018,S)
        if detail:
            cyl(p+.145*d+a@Y*.228,p+.171*d+a@Y*.228,.027,D,8)
    cyl(p+.249*d,p+.265*d,.059,P,8)
def generate(name,muzzle,parent):
    marker=bpy.data.objects.new('Muzzle',None)
    marker.empty_display_type='PLAIN_AXES';marker.empty_display_size=.15
    bpy.context.collection.objects.link(marker)
    marker.parent=parent;marker.location=muzzle
    bpy.context.view_layer.update()
    if qa_check is not None:
        qa=qa_check.run(eps=.0004,tol=.006)
        print('QA',name,qa['pass'],qa['errors'][:12],qa['warnings'][:6],flush=True)
        (ROOT/(name+'.qa.json')).write_text(json.dumps(qa,indent=2))
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/(name+'.blend')),compress=True)
    out=MODELS/(name+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',export_yup=True,export_vertex_color='ACTIVE',export_image_format='JPEG', export_jpeg_quality=91, export_cameras=False,export_lights=False)
    data=out.read_bytes()
    assert data[:4]==b'glTF'
    doc=json.loads(data[20:20+struct.unpack_from('<I',data,12)[0]])
    prim=[p for m in doc['meshes'] for p in m['primitives']]
    assert all('COLOR_0' in p['attributes'] and 'TEXCOORD_0' in p['attributes'] for p in prim)
    print('Asset',name, len(data),'bytes',len(prim),'calls',len(doc.get('images',[])),'img',sum(doc['accessors'][p['indices']]['count']//3 for p in prim),'triangles',flush=True)
    if review_shots is not None:
        for mode in ['random','wire']:
            review_shots.run(out=str(ROOT/(name+'_'+mode+'.png')),mode=mode,res=330)

def howitzer():
    begin()
    # Swivel base, walking axle and recoil spades.
    turn((0,0,.01),Z,[(0,.75),(.056,.737,L),(.082,.655),(.124,.565,K),(.217,.538,G),(.254,.63),(.31,.63,K),(.34,.52),(.492,.45)],P,32)
    for j in range(18):
        pin(rz(20*j)@Y*.582+Z*.315,Z,.035,S)
    box((0,0,.565),(1.78,1.08,.365),G,b=.068)
    cyl((-1.24,0,.595),(1.24,0,.595),.168,K,24)
    for s in sides:
        wheel((1.25*s,0,.595),s)
        for y in [-.22,.21]:
            beam((s*.58,y,.69),(s*1.17,y*.3,.58),.17,.21,P,.018)
        a=V((s*.588,.34,.568));b=V((s*1.91,3.48,.277))
        v=(b-a).normalized();u=V((v.y,-v.x,0)).normalized()*s
        turn(a,Z,[(-.265,.228),(-.178,.235,G),(-.132,.211),(.134,.212),(.174,.247,G),(.241,.228,T),(.264,.145)],P,20)
        pin(a+Z*.27,Z,.092,L)
        beam(a,b,.358,.296,P,.038)
        for q in sides:
            beam(a+.05*v+.145*q*Z,b+.13*q*Z,.396,.043,G,.006)
            beam(a+.27*v+.11*q*u+.178*Z,b-.15*v+.11*q*u+.18*Z,.035,.039,L)
        for i in range(7):
            o=a+v*(.41+i*.443)
            beam(o-.025*v,o+.025*v,.389,.337,G)
            for z in [-.087,.087]:
                pin(o+.194*u+z*Z,u,.024,T)
        wire([a+.5*v+.161*Z,a+.5*v+.34*Z,a+1.12*v+.34*Z,a+1.12*v+.12*Z],.021,K)
        wire([a+.8*v+.16*u,a+.9*v+.251*u,a+2.44*v+.251*u,a+2.58*v+.16*u],.026,K)
        for i in range(2):
            p=a+2.0*v+u*(.09-.18*i)
            cyl(p+Z*.208,p+1.15*v+Z*.21,.057,G)
            cyl(p+Z*.208+v*.04,p+v*.114+Z*.208,.064,H)
            cyl(p+Z*.208+v*.85,p+v*.92+Z*.208,.064,K)
        beam(a+.48*v-.126*u+Z*.132,a+1.57*v-.126*u+Z*.133,.156,.218,G,.016)
        cyl(b-u*.43,b+u*.43,.098,K)
        box(b+v*.15-Z*.013,(.898,.129,.492),G,rz(-s*23)@rx(-12),.018)
        for j in [-1,0,1]:
            beam(b-v*.35+u*j*.281+Z*.151,b+u*j*.281+v*.175-Z*.21,.07,.112,P)
        # cheek plates
        for y in [-.4,.405]:
            beam((s*(.425+y*.16),y,.668),(s*.418,-.15,1.55),.158,.27,P,.025)
        box((.427*s,-.02,1.169),(.148,.73,.726),G,b=.053)
        cyl((s*.36,-.15,1.55),(s*.577,-.15,1.55),.214,K,24)
        cyl((s*.56,-.15,1.55),(s*.592,-.15,1.55),.177,P,24)
        for j in range(8):
            pin((s*.595,-.15+.132*cos(j*pi/4),1.55+.132*sin(j*pi/4)),X*s,.022,S)
        # handwheels and folding controls
        pt=V((s*.773,.31,1.063))
        cyl(pt-X*s*.39,pt+X*s*.04,.079,K,16)
        hoop(pt,X*s,.219,.019,D,24)
        for j in range(4):
            cyl(pt,pt+rx(90*j)@Z*.216,.014,G,8)
        cyl(pt-Z*.213,pt-Z*.213+X*.111*s,.025,S,8)
        wire([(s*.461,.324,.9),(s*.52,.462,1.486),(s*.57,.394,1.843),(s*.803,.394,1.843),(s*.89,.374,1.385),(s*.704,.21,1.081)],.018,K)
        box((s*.667,-.437,1.141),(.377,.356,.396),P,b=.02)
        box((s*.667,-.437,1.343),(.398,.372,.061),G,b=.008)
        for y in [-.516,-.374]:
            box((s*.858,y,1.301),(.04,.064,.155),K)
            pin((s*.882,y,1.266),s*X,.018,H)
        # hydropneumatic balancers
        a=V((.617*s,-.5,.766))
        d=V((.267*s,-1.46,1.805))-a
        turn(a,d,[(-.04,.11),(.11,.128,K),(.14,.129),(.76,.117,G),(.811,.149),(.862,.143,S),(1.30,.078)],P,16)
        cyl(a+.79*d,a+d,.075,S)
    # indirect sight and level unit
    cyl((-.681,.01,1.163),(-.681,.01,2.103),.076,K,16)
    box((-.705,.01,1.761),(.271,.296,.288),P,b=.035)
    for i in range(4):
        cyl((-.68,0,1.938+.041*i),(-.68,0,1.972+.041*i),.122,G if i%2 else D,20)
    box((-.68,0,2.123),(.175,.257,.139),G,b=.012)
    cyl((-.68,.1,2.12),(-.68,.231,2.12),.069,D)
    cyl((-.68,.213,2.12),(-.68,.235,2.12),.047,'536b71')
    # cradle
    origin=V((0,-.15,1.55));rot=rx(-25)
    pt=lambda s,x=0,h=0:origin+rot@V((x,-s,h))
    box(pt(.384,0,-.211),(.708,2.28,.301),G,rot,.038)
    for j in [-.65,.58,1.42]:
        box(pt(j),(.682,.162,.646),G,rot,.058)
    for s in sides:
        for z,r in [(-.189,.119),(.157,.093)]:
            cyl(pt(-.862,s*.25,z),pt(1.721,s*.25,z),r,P,20)
            for q in [-.83,-.695,.21,1.43,1.63]:
                cyl(pt(q,s*.25,z),pt(q+.083,s*.25,z),r+.018,G,20)
            cyl(pt(-.94,s*.25,z),pt(-.847,s*.25,z),r*.825,T,12)
            cyl(pt(1.70,s*.25,z),pt(1.774,s*.25,z),r*.796,T,12)
        wire([pt(-.792,s*.221,.268),pt(-.902,s*.226,.434),pt(-.329,s*.252,.434),pt(-.205,s*.25,.254)],.023,G)
        wire([pt(-.786,s*.312,.165),pt(-.636,s*.42,.128),pt(.994,s*.42,.089),pt(1.16,s*.335,.114)],.021,D)
    cyl(pt(-.84,0,.274),pt(1.53,0,.274),.086,G,18)
    for s in [-.604,.61,1.392]:
        cyl(pt(s,0,.274),pt(s+.143,0,.274),.104,L)
    finish('Carriage')
    begin()
    turn(origin,rot@(-Y),[(-1.323,.299),(-.872,.287,T),(-.831,.248),(.91,.201),(1.56,.195),(1.91,.176,K),(2.06,.176,S),(2.08,.157),(3.36,.143),(4.662,.126,G),(4.692,.139),(4.913,.136,K),(4.95,.151)],P,32)
    for a,b,r,c in [(2.29,2.34,.165,G),(3.701,3.76,.146,G),(4.365,4.404,.14,H),(4.81,4.881,.159,T)]:
        cyl(pt(a),pt(b),r,c,32)
    # long muzzle brake with open side ports
    for d in [4.921,5.158,5.350]:
        turn(pt(d),rot@(-Y),[(-.039,.166),(-.028,.196),(.028,.196,S),(.047,.181,T),(.047,.083,B),(-.04,.083)],K,32,True)
    for s in sides:
        box(pt(5.147,0,s*.147),(.218,.399,.082),K,rot,.021)
    box(pt(-1.275),(.565,.445,.505),G,rot,.048)
    cyl(pt(-1.443),pt(-1.531),.228,T,28)
    cyl(pt(-1.51),pt(-1.557),.184,D,24)
    cyl(pt(-1.551),pt(-1.575),.159,K,24)
    box(pt(-1.582),(.223,.04,.183),G,rot,.011)
    for s in sides:
        for h in [-.171,.171]:
            pin(pt(-1.501,s*.221,h),rot@Y,.028,L)
        wire([pt(-1.2,s*.257,.152),pt(-1.37,s*.391,.149),pt(-1.389,s*.39,-.116),pt(-1.2,s*.243,-.14)],.026,K)
    wire([pt(-1.578,0,0),pt(-1.622,.152,.152),pt(-1.627,.308,.386)],.026,S)
    cyl(pt(-1.627,.308,.386),pt(-1.627,.39,.512),.043,D)
    ob=finish('Recoil')
    generate('howitzer',pt(5.397),ob)
if 'howitzer' in sys.argv:
    setup();howitzer()



def mortar(old):
    begin()
    tube='585744' if old else '535848'
    paint='726e52' if old else G
    elev=62 if old else 63
    length=1.277 if old else 1.55
    origin=V((0,0,.07 if old else .134))
    tilt=rx(-elev)
    axis=tilt@(-Y)
    def p(t,x=0,h=0):
        return origin+tilt@V((x,-t,h))
    if old:
        box((0,0,.022),(.496,.43,.044),paint,b=.009)
        for s in sides:
            for i in [-1,0,1]:
                beam((s*.063,i*.106,.082),(s*.208,i*.161,.046),.021,.032,paint)
                pin((s*.224,i*.161,.044),Z,.014,T)
            box((0,s*.189,.048),(.45,.032,.034),G)
        hoop((0,.216,.068),Y,.048,.007,T,16)
        box((0,0,.061),(.149,.318,.078),G,b=.016)
        cyl(p(0),p(.12),.076,K,20)
        turn(origin,axis,[(.019,.064),(.12,.063),(.145,.054),(.85,.052),(1.192,.051),(1.216,.056),(1.27,.056,T),(length,.053,S),(length,.041,B),(.019,.041)],tube,32,True)
        for t in [.068,.096,.142,1.222,1.238]:
            hoop(p(t),axis,.062 if t<.112 else .053,.006,K,24)
        # Chalk band and plain iron muzzle rim
        cyl(p(.973),p(.985),.053,'aea780',32)
    else:
        turn((0,0,0),Z,[(0,.337),(.037,.34,L),(.055,.314),(.067,.192),(.083,.15,G),(.146,.138),(.166,.08)],G,28)
        for i in range(8):
            q=rz(i*45)
            beam(q@V((0,.13,.107)),q@V((0,.3,.061)),.027,.026,paint)
            pin(q@V((0,.32,.049)),Z,.013,T)
        wire([(-.09,.282,.046),(-.09,.312,.114),(.09,.312,.114),(.09,.282,.046)],.013,T)
        turn(origin,axis,[(-.045,.071),(.152,.068),(.22,.057),(.51,.056),(.56,.064),(1.34,.059,K),(1.364,.07),(1.43,.076),(1.47,.102),(1.536,.103,L),(length,.088,K),(length,.044,B),(-.045,.042)],tube,32,True)
        for i in range(15):
            t=.208+i*.024
            cyl(p(t),p(t+.012),.077,G,24)
        for t,r,c in [(.647,.071,H),(1.336,.074,K),(1.371,.081,L),(1.45,.097,G)]:
            cyl(p(t),p(t+.016),r,c,28)
        for s in sides:
            wire([p(.575,.053*s),p(.601,.097*s),p(.767,.097*s),p(.795,.05*s)],.01,D)
    # Cast crosshead, twin dampers, traversing wheel.
    t=.778 if old else 1.052
    top=p(t,0,-.152)
    joint=top+V((0,-.07,-.263))
    box(top,(.346,.088,.079),paint,tilt,.012)
    cyl(p(t-.054),p(t+.055),.076 if old else .091,paint,28)
    for i in sides:
        x=i*.082
        cyl(p(t-.11,x,-.065),p(t+.174,x,-.065),.031,paint,16)
        for b in [-.117,.111,.156]:
            cyl(p(t+b,x,-.065),p(t+b+.027,x,-.065),.036,T,12)
        box(p(t,x,-.091),(.055,.072,.145),G,tilt,.007)
        pin(p(t,.116*i,-.066),X*i,.02,S)
        pin(top+V((i*.135,.032,0)),Y,.016,T)
    cyl(top-X*.236,top+X*.266,.019,K)
    hoop(top+X*.237,X,.074,.008,paint)
    for a in [0,120,240]:
        cyl(top+X*.237,top+X*.237+rx(a)@Y*.073,.007,paint,8)
    cyl(top+X*.231+.073*Y,top+X*.31+.073*Y,.012,U)
    d=top-joint
    turn(joint,d,[(-.081,.034),(.112,.035),(.122,.047),(.15,.047,S),(.16,.022),(.265,.022)],paint,16)
    for i in range(6):
        cyl(joint+d*(.62+i*.053),joint+d*(.645+i*.053),.025,T,12)
    box(joint,(.202,.089,.101),G,tilt,.013)
    cyl(joint-Y*.126,joint+Y*.082,.032,T)
    cyl(joint+Y*.076,joint+Y*.081-Z*.099,.012,K)
    cyl(joint+Y*.082-Z*.094,joint+Y*.146-Z*.094,.016,U)
    links=[]
    for s in sides:
        a=joint+s*.061*X
        b=V((s*(.399 if old else .514),-.861 if old else -1.065,.038))
        d=b-a
        cyl(a+d*.034,b-d*.019,.023 if old else .031,paint,16)
        for t0,t1,r,c in [(0,.098,.033,T),(.54,.597,.041,G),(.87,.92,.035,T),(.965,1,.034,G)]:
            cyl(a+d*t0,a+d*t1,r,c)
        pin(a+Y*.045,Y,.022,S)
        box((b.x,b.y,.018),(.102,.128,.036),G,rz(-s*23),.006)
        if s==1:
            cyl(a+.3*d,a+.72*d,.037,G)
            wire([a+.33*d,a+.33*d+.078*X,a+.54*d+.078*X,a+.55*d],.009,T)
        links.append(a+.56*d)
    # Sagging steel chain between the legs.
    steps=25 if old else 28
    for i in range(steps+1):
        f=i/steps
        q=links[0].lerp(links[1],f)-Z*.061*4*f*(1-f)
        hoop(q,Y if i%2 else Z,.014,.0035,T,8)
    # Sight and controls.
    c=top-X*.17
    cyl(c,c+Z*.163,.026,K)
    cyl(c+Z*.068,c+Z*.111,.046,paint,18)
    cyl(c+Z*.094,c+Z*.102,.048,H,18)
    box(c+Z*.164,(.077,.074,.087),paint,b=.008)
    cyl(c+Z*.17-Y*.078,c+Z*.17+Y*.083,.027,D)
    cyl(c+Z*.17+Y*.082,c+Z*.17+Y*.085,.021,'4c7379')
    cyl(c+Z*.17-.022*X,c+Z*.17-.065*X,.021,T)
    ob=finish('Type20' if old else 'Mortar')
    generate('legacy' if old else 'mortar',p(length),ob)
if 'legacy' in sys.argv:
    setup();mortar(True)
if 'mortar' in sys.argv:
    setup();mortar(False)



def rocket():
    begin()
    # Truck chassis, leaf springs and driveshafts.
    body='697452'
    glass='30454a'
    for s in sides:
        box((.486*s,.01,.852),(.146,7.146,.279),K,b=.02)
        for y in [-2.614,1.204,2.766]:
            wheel((.979*s,y,.595),s,0)
            for j in range(3):
                box((.517*s,y,.523+j*.048),(.087,1.344-j*.221,.037),T)
            beam((.486*s,y-.34,.934),(.781*s,y,.576),.108,.113,K)
        box((.887*s,2.014,1.267),(.65,3.244,.079),G,b=.015)
        for y in [.392,3.622]:
            box((s*.96,y,.918),(.495,.057,.747),R)
        box((s*.809,-.071,.944),(.497,1.04,.642),G,b=.068)
        for y in [-.383,.272]:
            box((s*.822,y,.944),(.508,.061,.669),K)
        box((s*.882,-1.251,.632),(.386,1.11,.09),K,b=.017)
        for y in [-1.706,-.788]:
            box((s*.942,y,.82),(.067,.08,.335),G)
        # Separate edge moulding and fender over front tyres.
        box((s*.969,-2.691,1.32),(.553,1.638,.126),body,b=.024)
        beam((s*.969,-3.435,1.335),(s*.969,-3.638,1.101),.539,.091,body)
        beam((s*.969,-1.994,1.295),(s*.969,-1.795,.755),.513,.094,body)
        # Hinges and rear navigation lights.
        box((s*.846,3.672,1.054),(.459,.225,.156),K,b=.015)
        for j in range(3):
            box((s*(.717+.128*j),3.792,1.054),(.121,.034,.091),O if j<2 else A,b=.006)
        hoop((s*.709,3.745,.802),X,.102,.022,G,10)
    for y in [-2.614,1.204,2.766]:
        cyl((-.995,y,.595),(.995,y,.595),.138,K,16)
        cyl((0,y-.193,.595),(0,y+.193,.595),.211,K,14)
    cyl((0,-2.619,.596),(0,2.808,.596),.083,K)
    box((0,1.623,1.399),(2.214,4.232,.17),body,b=.028)
    box((0,3.667,.782),(2.312,.227,.243),G,b=.022)
    # Cab and long nose with louvred radiator and two-part windscreen.
    box((0,-1.304,1.428),(2.09,1.452,1.031),body,b=.087)
    box((0,-2.781,1.441),(1.422,1.741,.892),body,b=.116)
    box((0,-2.852,1.903),(1.501,1.748,.122),G,b=.026)
    box((0,-3.673,1.447),(1.226,.059,.713),D,b=.01)
    for j in range(13):
        box(((j-6)*.091,-3.711,1.447),(.035,.042,.711),body)
    box((0,-3.767,.945),(2.409,.235,.293),G,b=.023)
    box((0,-3.897,.978),(.56,.032,.153),B)
    for i in range(6):
        box((-.202+i*.079,-3.917,.978),(.042,.011,.085),H if i!=1 else S)
    box((0,-1.271,2.255),(1.981,1.268,.773),glass,b=.032)
    box((0,-1.292,2.683),(2.156,1.458,.141),body,b=.029)
    box((0,-1.919,2.271),(.053,.087,.715),G)
    box((0,-1.902,2.569),(1.962,.112,.097),G)
    box((0,-1.938,1.973),(1.976,.086,.099),G)
    for s in sides:
        box((s*1.053,-1.299,1.516),(.048,1.141,.788),G,b=.012)
        box((s*1.088,-1.299,1.512),(.034,1.048,.718),body,b=.009)
        box((s*1.079,-1.322,1.937),(.056,1.244,.066),K)
        box((s*1.114,-.966,1.778),(.051,.209,.046),S)
        for y in [-1.866,-1.174,-.692]:
            box((s*.99,y,2.263),(.108,.091,.797),body)
        for j in range(7):
            box((s*.719,-2.623+j*.071,1.617),(.038,.038,.289),K,rx(8))
        wire([(s*1.026,-1.758,2.535),(s*1.251,-1.819,2.451),(s*1.269,-1.819,2.121),(s*1.028,-1.791,2.051)],.017,T)
        box((s*1.278,-1.818,2.294),(.171,.062,.301),K,rz(s*13),.017)
        # Headlight housings and guards.
        ct=V((s*.952,-3.569,1.224))
        cyl(ct+.165*Y,ct-Y*.123,.173,K,16)
        cyl(ct-.112*Y,ct-.142*Y,.141,'f2ddaa',16)
        for j in [-.076,.076]:
            wire([ct+X*j-.09*Y-.145*Z,ct+X*j-.157*Y-.107*Z,ct+X*j-.157*Y+.107*Z,ct+X*j-.09*Y+.145*Z],.009,G,6)
        box((s*.998,-3.429,1.434),(.133,.124,.119),A,b=.018)
        cyl((s*.583,-1.981,2.018),(s*.391,-1.996,2.327),.013,D,8)
        cyl((s*.261,-1.997,2.106),(s*.501,-1.997,2.493),.013,D,8)
        # rear tool lockers and side boards
        box((.881*s,.049,1.809),(.437,.877,.718),G,b=.015)
        box((1.109*s,.049,1.809),(.043,.797,.602),body,b=.009)
        for y in [-.183,.258]:
            box((1.14*s,y,2.009),(.059,.073,.164),K)
        box((.987*s,2.059,1.537),(.081,3.183,.195),G,b=.008)
        for j in range(6):
            pin((1.035*s,.696+j*.541,1.548),X*s,.032,L)
    box((0,-.678,2.203),(2.003,.144,.793),body,b=.032)
    for i in range(3):
        box(((i-1)*.212,-1.895,2.762),(.132,.181,.091),K,b=.019)
        box(((i-1)*.212,-1.989,2.767),(.107,.031,.06),A)
    cyl((-.773,-.545,1.736),(-.773,-.545,2.894),.081,K,16)
    cyl((-.773,-.545,2.884),(-.773,-.366,2.976),.076,D,16)
    # pedestal and roller base
    turn((0,1,1.431),Z,[(0,.793),(.167,.762,K),(.246,.706),(.403,.601),(.428,.72),(.484,.721)],G,24)
    box((0,1,1.989),(1.492,1.387,.258),body,b=.043)
    for s in sides:
        beam((.38*s,.269,1.69),(.38*s,.031,2.871),.144,.162,K)
        cyl((s*.38,.288,1.642),(s*.38,.13,2.372),.118,G)
        beam((s*.588,1.338,2.09),(s*.588,.618,2.471),.257,.226,G)
    finish('Truck')
    begin()
    # Array of launch tubes, dark bores and locking collars
    tilt=rx(-24)
    ori=V((0,1,2.6))
    pt=lambda t,x=0,h=0:ori+tilt@V((x,-t,h))
    for i in range(10):
        for j in range(4):
            x,z=(i-4.5)*.18,(j-1.5)*.18
            cc=[body,G,paintGreen,body][(i+3*j)%4]
            turn(pt(0,x,z),tilt@(-Y),[(-1.812,.08),(-1.766,.087),(-1.697,.079),(2.032,.079,G),(2.063,.088),(2.189,.088,L),(2.201,.083,T),(2.201,.065,B),(1.955,.065)],cc,12)
            cyl(pt(-1.805,x,z),pt(-1.825,x,z),.062,D,10)
    for i,t in enumerate([-1.553,-.437,.906,1.882]):
        for s in sides:
            box(pt(t,s*.905),(.054,.112,.782),body,tilt)
            box(pt(t,0,s*.355),(1.825,.118,.048),body,tilt)
            for h in [-.312,0,.312]:
                pin(pt(t,s*.933,h),s*X,.023,S)
    for s in sides:
        box(pt(.19,s*.589,-.389),(.144,3.715,.137),G,tilt,.013)
        box(pt(.162,s*.94,-.123),(.056,3.267,.111),G,tilt,.01)
        wire([pt(-1.733,s*.875,-.304),pt(-1.53,s*.951,-.263),pt(-.701,s*.988,-.258),pt(-.531,s*.934,-.07)],.023,K)
    ob=finish('Rack')
    generate('rocket',pt(2.201),ob)
paintGreen='5d634a'
if 'rocket' in sys.argv:
    setup();rocket()
