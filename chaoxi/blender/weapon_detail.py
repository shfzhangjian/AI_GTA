"""Run blender -b --factory-startup -P blender/weapon_detail.py (metres, +Y bow)."""
import bpy, bmesh, os, math, random
from mathutils import Vector
from math import pi,sin,cos
root=os.path.abspath(os.path.join(os.path.dirname(__file__),'../assets'))
bpy.ops.wm.read_factory_settings(use_empty=True)
mats={}
def mat(c):
    if c not in mats:
        m=bpy.data.materials.new('MAT_'+c)
        m.diffuse_color=tuple((int(c[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
        m.metallic=.42 if c in (steel,black,grey,ochre) else .025
        m.roughness=.42 if c in (steel,black,grey,ochre) else .69
        m.use_nodes=True
        bs=m.node_tree.nodes.get('Principled BSDF')
        bs.inputs['Base Color'].default_value=m.diffuse_color
        bs.inputs['Metallic'].default_value=m.metallic
        bs.inputs['Roughness'].default_value=m.roughness
        mats[c]=m
    return mats[c]
steel,black,grey,white,ochre,teak,red,glass='44505a','22282e','798389','eee4ca','d49c4d','a37f55','993f2e','29393f'
def begin():
    global verts,polys,colors
    verts=[];polys=[];colors=[]
def mesh(v,f,c):
    n=len(verts);verts.extend(v)
    for face in f:
        polys.append([n+i for i in face]);colors.append(c)
def finish(name,loc):
    m=bpy.data.meshes.new(name)
    m.from_pydata(verts,[],polys);m.update()
    bm=bmesh.new();bm.from_mesh(m);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(m);bm.free()
    pal=list(dict.fromkeys(colors))
    for c in pal:m.materials.append(mat(c))
    for p,c in zip(m.polygons,colors):p.material_index=pal.index(c)
    obj=bpy.data.objects.new('SM_'+name,m)
    col=bpy.data.collections.new('COL_'+name);bpy.context.scene.collection.children.link(col);col.objects.link(obj)
    bpy.ops.object.select_all(action='DESELECT');obj.select_set(True);bpy.context.view_layer.objects.active=obj
    bpy.ops.export_scene.gltf(filepath=os.path.join(root,name+'.glb'),export_format='GLB',use_selection=True,export_yup=True,export_animations=False)
    obj.location=loc
    print(name, len(verts),sum(len(p.vertices)-2 for p in m.polygons))
    begin()
def loft(rings,c):
    n=len(rings[0]);l=len(rings)
    mesh(sum(rings,[]),[list(range(n)),list(range((l-1)*n,l*n))]+[[i+j*n,(i+1)%n+j*n,(i+1)%n+(j+1)*n,i+(j+1)*n] for j in range(l-1) for i in range(n)],c)
def box(x,y,z,w,d,h,c,top=1):
    loft([[(x+w*i*s/2,y+d*j*s/2,z+k*h/2) for i,j in ((1,1),(-1,1),(-1,-1),(1,-1))] for k,s in [(-1,1),(1,top)]],c)
def rod(a,b,r,c,n=10,t=1):
    u=(Vector(b)-Vector(a)).normalized();v=u.orthogonal().normalized();w=v.cross(u)
    loft([[Vector(p)+(v*cos(i*2*pi/n)+w*sin(i*2*pi/n))*r*s for i in range(n)]for p,s in [(a,1),(b,t)]],c)
def pole(x,y,b,h,r,c,n=12,t=1):rod((x,y,b),(x,y,b+h),r,c,n,t)
begin()
# Nonfunctional display assets. All surfaces are closed solids. No moving firearm mechanism.
from math import copysign
walnut, cherry, antique, iron, leather='7a4830','98522d','b18046','333b42','60422a'
def profile(sections,c,expo=.74,n=20):
    def shape(k):return copysign(abs(k)**expo,k)
    loft([[(w*shape(cos(2*pi*i/n)),y,z+h*shape(sin(2*pi*i/n))) for i in range(n)] for y,z,w,h in sections],c)

def ball(x,y,z,r,c):
    loft([[(x+r*cos(b)*cos(2*pi*i/14),y+r*cos(b)*sin(2*pi*i/14),z+r*sin(b)) for i in range(14)] for b in (-1.49,-1.2,-.73,-.39,0,.39,.73,1.2,1.49)],c)

def axial(x,z,a,b,r,c,t=1,n=24):
    rod((x,a,z),(x,b,z),r,c,n,t)

def panel(x,y,z,w,d,h,c,bevel=.003):
    a=min(bevel,w*.24,d*.24,h*.24)
    def frame(Z,w,d):
        return [(x+i,y+j,Z) for i,j in [(w-a,d),(w,d-a),(w,-d+a),(w-a,-d),(-w+a,-d),(-w,-d+a),(-w,d-a),(-w+a,d)]]
    loft([frame(z+k*h*.5-offset*k,w*.5-margin,d*.5-margin) for k,offset,margin in [(-1,0,a*.6),(-1,a,0),(1,a,0),(1,0,a*.6)]],c)

def stud(x,y,z,r=.004,c=grey):
    s=.0015 if r<.02 else .023
    sign=1 if x>0 else -1
    rod((x,y,z),(x+s*sign,y,z),r,c,12,.91)
    box(x+s*sign,y,z,s*.45,r*1.49,r*.21,black)

def guard(y,z):
    panel(0,y,z,.014,.077,.005,black)
    panel(0,y,z-.032,.012,.053,.004,iron)
    for s in (-1,1):
        rod((0,y+.033*s,z),(0,y+.027*s,z-.032),.0032,black,10)
    rod((0,y+.012,z),(0,y+.002,z-.021),.0033,steel,8)

def sight(y,z):
    panel(0,y,z,.027,.097,.014,black)
    panel(0,y,z+.008,.019,.076,.003,steel)
    for s in [-1,1]:
        panel(s*.009,y-.018,z+.014,.008,.037,.011,iron)
        for i in range(6):
            box(s*.006,y-.01+i*.007,z+.011,.006,.001,.002,grey)
        panel(s*.008,y-.036,z+.021,.009,.006,.005,black)

def rifle(japanese):
    end=.842 if japanese else .813
    top=end-.119
    wood=cherry if japanese else walnut
    profile([(-.431,-.068,.019,.064),(-.411,-.068,.022,.064),(-.298,-.060,.021,.054),(-.204,-.049,.019,.044),(-.164,-.056,.018,.031),(-.121,-.043,.019,.025),(-.086,-.027,.019,.026),(-.04,-.02,.024,.027),(.059,-.021,.025,.03),(.134,-.02,.024,.029),(.155,-.02,.023,.024),(.203,-.015,.022,.023),(.324,-.015,.021,.022),(.45,-.012,.02,.022),(top,-.011,.017,.019)],wood)
    profile([(-.437,-.068,.02,.063),(-.429,-.068,.02,.065)],black)
    # The two silhouettes differ mainly in the handguard, bolt hood, magazine housing and nose cap.
    axial(0,.003,.092,end,.014,iron,.71)
    axial(0,.003,end-.007,end,.0109,steel)
    axial(0,.003,end,end+.0003,.006,black)
    axial(0,.009,-.049,.154,.017,steel)
    axial(0,.009,-.075,.039,.012,grey)
    axial(0,.009,-.071,-.057,.015,black)
    axial(0,.009,.073,.114,.019,black)
    if japanese:
        axial(0,.008,-.067,.083,.021,iron)
        axial(0,.008,-.087,-.064,.018,steel)
        for s in (-1,1):
            box(s*.021,.007,.003,.003,.147,.011,steel)
            panel(s*.019,-.316,-.071,.004,.178,.002,leather)
        panel(0,.052,-.049,.034,.143,.009,iron)
        profile([(.22,.006,.021,.011),(.24,.007,.02,.013),(.51,.006,.018,.01),(.55,.005,.017,.01)],wood)
        panel(0,top-.019,-.005,.04,.067,.05,iron)
        panel(0,top+.012,-.025,.018,.029,.015,steel)
    else:
        profile([(.245,.008,.02,.011),(.27,.008,.021,.012),(.43,.007,.02,.012),(.51,.005,.019,.011)],wood)
        panel(0,.043,-.052,.028,.109,.034,iron)
        panel(0,.041,-.069,.03,.105,.006,black)
        panel(0,.043,-.072,.01,.067,.003,grey)
        panel(0,top-.016,-.009,.037,.039,.048,iron)
        box(0,top-.021,-.033,.013,.036,.018,black)
    sight(.175,.019)
    rod((.012,-.038,.01),(.066,-.04,-.003),.007,steel,12,.74)
    ball(.068,-.04,-.004,.0125,steel)
    guard(-.049,-.048)
    panel(0,.414,-.008,.044,.022,.057,black)
    panel(0,.42,-.009,.046,.003,.059,steel)
    panel(0,end-.034,.014,.014,.036,.014,steel)
    panel(0,end-.035,.026,.004,.01,.015,black)
    if japanese:
        for s in (-1,1):
            box(s*.009,end-.034,.026,.002,.016,.019,steel)
    axial(0,-.027,.43,top+.044,.0025,grey)
    for s in (-1,1):
        for y in [-.07,.08,.117,.411,top-.016]:
            stud(s*(.025 if y<.3 else .021),y,-.014)
        # Shallow carved finger groove accented with a warm lower edge.
        panel(.021*s,.262,-.014,.003,.127,.009,leather)
        box(.022*s,.26,-.018,.002,.111,.001,antique)
    for y,z in [(-.32,-.115),(.414,-.037)]:
        panel(0,y,z,.011,.013,.018,black)
        for s in (-1,1):
            pole(.012*s,y,z-.022,.018,.002,steel)
        rod((-.012,y,z-.023),(.012,y,z-.023),.002,steel)
        rod((-.012,y,z-.006),(.012,y,z-.006),.002,steel)
    finish('arisaka' if japanese else 'hanyang',(1.02 if japanese else 1.42,0,.2))

def zb26():
    profile([(-.452,-.045,.022,.065),(-.393,-.045,.024,.063),(-.315,-.044,.023,.051),(-.258,-.045,.021,.039),(-.21,-.021,.018,.029),(-.188,-.019,.021,.033)],walnut)
    panel(0,-.453,-.045,.049,.014,.132,iron)
    panel(0,-.192,-.015,.049,.047,.072,black)
    panel(0,-.035,-.006,.067,.334,.086,steel,.008)
    panel(0,-.035,.039,.065,.31,.008,iron)
    panel(0,.055,.005,.078,.132,.071,black)
    panel(0,.06,.101,.031,.097,.171,iron)
    panel(0,.06,.188,.034,.101,.007,black)
    for s in [-1,1]:
        for j in range(5):
            panel(.0159*s,.028+j*.016,.111,.003,.006,.125,black,.0008)
        for y in [-.154,-.079,.118]:
            stud(s*.034,y,.009,.006)
        panel(s*.032,-.089,-.014,.009,.187,.016,black)
        panel(s*.034,-.109,-.006,.007,.046,.027,steel)
    rod((0,-.114,-.031),(0,-.149,-.154),.023,walnut,12,1.12)
    rod((0,-.149,-.151),(0,-.15,-.159),.026,black,12)
    guard(-.071,-.05)
    rod((-.03,-.147,.021),(-.058,-.147,.021),.032,black,24,.9)
    stud(-.058,-.147,.021,.019)
    axial(0,.008,.113,.665,.018,iron,.84)
    axial(0,-.034,.103,.565,.014,steel,.79)
    for i in range(45):
        y=.132+i*.009
        axial(0,.008,y,y+.004,.023,steel,1,18)
    for y in [.125,.242,.489,.548]:
        panel(0,y,-.01,.04,.022,.081,black)
    axial(0,.008,.588,.672,.015,black,1.64)
    axial(0,.008,.669,.674,.026,steel)
    axial(0,.008,.674,.6744,.019,black)
    # Offset sight, carry handle, magazine and deployed legs.
    panel(-.022,.554,.037,.034,.039,.022,steel)
    panel(-.037,.555,.053,.007,.014,.019,black)
    rod((.012,.238,.006),(.045,.238,.093),.008,steel)
    axial(.045,.093,.134,.249,.015,walnut)
    axial(.045,.093,.129,.14,.015,black)
    for s in [-1,1]:
        rod((s*.009,.49,-.05),(s*.152,.514,-.294),.009,iron,12,.83)
        rod((s*.009,.49,-.05),(s*.074,.501,-.164),.012,steel,12)
        panel(s*.15,.514,-.294,.042,.043,.012,black)
    finish('zb26',(.53,0,.32))

def krupp():
    for z,h,r,c in [(0,.37,3.66,black),(.36,.15,3.75,steel),(.48,.56,3.63,white),(1.04,.1,3.68,iron),(1.14,.09,3.55,antique),(1.23,.08,3.41,steel)]:
        pole(0,0,z,h,r,c,72)
    for j in range(48):
        a=2*pi*j/48
        x,y=cos(a),sin(a)
        pole(x*3.32,y*3.32,1.29,.082,.057,black,6)
        for h in [.59,.945]:
            rod((3.58*x,3.58*y,h),(3.67*x,3.67*y,h),.051,grey,8,.8)
        if j%4==0:
            rod((3.63*x,3.63*y,.543),(3.63*x,3.63*y,1.03),.016,grey,6)
    for s in [-1,1]:
        x=s*1.17
        panel(x,.04,1.48,1.95,4.65,.34,iron,.068)
        panel(x,-.204,1.71,1.72,3.66,.27,steel,.043)
        panel(x,-1.37,2.16,1.32,1.23,1.09,black,.068)
        for d in [-1,1]:
            a=x+d*.732
            panel(a,.05,2.025,.185,3.42,.712,iron,.04)
            panel(a,.079,2.319,.213,2.69,.131,grey,.018)
            rod((a-.14,.51,2.31),(a+.14,.51,2.31),.296,steel,24)
            stud(a+d*.14,.51,2.31,.193,antique)
            for j in range(8):
                pole(a,-1.113+j*.33,2.368,.06,.049,black,6)
        z=2.39
        for y,end,r,t,col in [(-2.02,-1.88,.52,.98,steel),(-1.88,.93,.549,.96,iron),(.93,2.45,.483,.9,steel),(2.45,3.12,.419,.88,iron),(3.12,5.6,.34,.82,steel)]:
            axial(x,z,y,end,r,col,t,40)
        for y,r in [(-1.758,.57),(-1.59,.567),(-.284,.554),(.851,.548),(1.07,.49),(2.365,.454),(3.014,.393),(5.418,.311)]:
            axial(x,z,y,y+.097,r,black,1,36)
            axial(x,z,y+.011,y+.028,r+.003,grey,1,36)
        axial(x,z,5.55,5.62,.296,iron,1,42)
        axial(x,z,5.62,5.623,.158,'090b0d',1,32)
        axial(x,z,-2.141,-2.01,.344,iron,1,32)
        panel(x,-2.16,z,.36,.06,.117,antique,.02)
    finish('krupp',(-5,0,0))

rifle(False)
rifle(True)
zb26()
krupp()
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(root,'collection.blend'),compress=True)
