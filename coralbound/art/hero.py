"""Blender 5.x. Build the original Coralbound explorer in neutral pose.
Run 'blender -b -t 4 --factory-startup --python art/hero.py' to regenerate.
Add '-- preview' to render back and front turntable frames to /tmp.
"""
import bpy, math, sys, os
from math import pi, tau, cos, sin, copysign
from mathutils import Vector as V, Matrix
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
OUT=Path(__file__).resolve().parents[1]/'models'/'hero.glb'
def lin(n):
    a=n/255.
    return a/12.92 if a<.04045 else ((a+.055)/1.055)**2.4
def mat(s):
    if s not in palette:
        m=bpy.data.materials.new('Expedition_'+s)
        m.diffuse_color=tuple(lin(int(s[i:i+2],16)) for i in (0,2,4))+(1.,)
        m.roughness=.82
        shader=m.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Base Color'].default_value=m.diffuse_color
        shader.inputs['Roughness'].default_value=.82
        palette[s]=m
    return palette[s]
palette={}
skin,shad,lit='C77750','A45135','DF915E'
hair,dark,glints='38212B','241923','563233'
red,orange,rust='ED3824','FF7234','A72421'
shirt,deep,teal='118995','0C5162','34BCB7'
white,cream,straw='FFF0C9','EFC789','C69354'
boot,hide,umber,sad='48262A','783928','562A24','AA5228'
cloth,shade='674039','432732'
ochre,yellow,brass='D47B31','FFCC55','DB9334'
sea,indigo,ice='20648A','193C59','93DED8'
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
def buckle(x,y,z,w=.032,h=.035):
    block(brass,(x,y,z),(w,.01,h),.002)
    block(boot,(x,y-.0055,z),(w*.64,.006,h*.65),.001)
    block(yellow,(x,y-.01,z+h*.12),(.005,.005,h*.65),.001)
def rot(axis,a):return Matrix.Rotation(a,3,axis)

begin('Chest',(0,0,.877))
# pelvis, shirt folds, belt, collar
form([shade,cloth,cloth],[(.776,0,0,.12,.09),(.812,0,0,.17,.122),(.886,0,0,.184,.129),(.962,0,0,.156,.114)],12,.76)
form([deep,shirt,shirt,shirt,shirt,deep],[(.928,0,.002,.159,.104),(.974,0,.008,.175,.121),(1.039,0,.005,.152,.108),(1.14,0,.001,.17,.116),(1.27,0,.003,.207,.139),(1.352,0,.001,.222,.122),(1.395,0,0,.176,.099),(1.418,0,0,.098,.085)],12,.83)
form([boot,hide,boot],[(.895,0,0,.18,.128),(.905,0,0,.18,.128),(.94,0,0,.176,.123),(.949,0,0,.173,.116)],12,.8)
block(brass,(0,.129,.921),(.074,.015,.043))
block(boot,(0,.139,.921),(.051,.009,.027),.001)
block(yellow,(0,.145,.92),(.035,.006,.006),.001)
form(shad,[(1.352,0,0,.084,.083),(1.481,0,0,.073,.066),(1.544,0,.01,.079,.075)])
form([deep,teal],[(1.385,0,0,.118,.106),(1.425,0,0,.099,.087),(1.438,0,0,.088,.083)])
# draped neckerchief
form([rust,red,orange],[(1.37,0,.002,.121,.121),(1.384,0,0,.125,.128),(1.426,0,.002,.11,.107),(1.434,0,.002,.104,.101)],12)
tube(red,[(-.043,.09,1.402),(-.015,.139,1.34),(.025,.144,1.259)],[.059,.047,.002],5,(1,0,0),.36)
for s in (-1,1):
    # belt fixtures, ruck straps
    block(sad,(s*.091,.111,.922),(.024,.018,.063),.002)
    path=[(s*.144,-.168,1.045),(s*.161,-.105,1.052),(s*.183,.016,1.098),(s*.148,.108,1.177),(s*.142,.123,1.283),(s*.148,.112,1.362),(s*.147,.063,1.4),(s*.144,-.024,1.415),(s*.139,-.099,1.395),(s*.12,-.184,1.308)]
    tube(boot,path,.034,8,(1,0,0),.34,.4)
    tube(hide,[(x*1.01,y+(.009 if y>0 else -.009),z+.006) for x,y,z in path],.026,6,(1,0,0),.27,.35)
    block(brass,(s*.145,.135,1.222),(.057,.015,.032),.003)
    block(boot,(s*.145,.141,1.222),(.038,.01,.014),.002)
    oval(yellow,(s*.144,.14,1.32),(.008,.004,.008),6,3)
    block(umber,(s*.164,-.06,.89),(.079,.103,.121),.012)
    block(sad,(s*.17,-.067,.916),(.078,.11,.066),.01)
    block(brass,(s*.169,-.125,.903),(.021,.008,.02),.002)
# canvas and embossed leather
form([boot,hide,sad,hide],[(.937,0,-.201,.123,.072),(.976,0,-.209,.171,.102),(1.218,0,-.207,.176,.1),(1.303,0,-.208,.167,.081),(1.338,0,-.21,.13,.063)],12,.4)
block(umber,(0,-.304,1.074),(.309,.065,.191),.023)
block(sad,(0,-.328,1.079),(.288,.049,.167),.015)
block(hide,(0,-.351,1.112),(.285,.025,.04),.007)
for s in (-1,1):
    x=s*.105
    block(boot,(x,-.357,1.072),(.039,.023,.212),.006)
    block(hide,(x,-.369,1.088),(.027,.008,.179))
    buckle(x,-.376,1.095,.044,.048)
    oval(brass,(x,-.376,1.021),(.006,.004,.006),6,3)
# foldover flap
form([hide,ochre,sad],[(1.15,0,-.314,.126,.038),(1.162,0,-.314,.147,.047),(1.26,0,-.287,.176,.066),(1.301,0,-.244,.161,.073)],12,.34)
block(umber,(0,-.36,1.154),(.083,.022,.083),.007,rot('Y',pi/4))
tube(yellow,[(0,-.37,1.154),(0,-.381,1.154)],.039,8)
tube(boot,[(0,-.381,1.154),(0,-.383,1.154)],.027,8)
block(yellow,(0,-.384,1.154),(.019,.004,.032),.001,rot('Y',pi/4))
# canvas roll on top
tube([cream,white,cream,white,cream],[(-.239,-.229,1.356),(-.227,-.229,1.356),(-.215,-.229,1.356),(.215,-.229,1.356),(.227,-.229,1.356),(.239,-.229,1.356)],[.065,.073,.075,.075,.073,.065],12)
for s in (-1,1):
    x=s*.127
    tube(boot,[(x-.021,-.229,1.356),(x+.021,-.229,1.356)],.078,12)
    tube(hide,[(x-.014,-.229,1.356),(x+.014,-.229,1.356)],.079,12)
    pts=[]
    for i in range(27):
        a=i*.53; r=.008+.002*i
        pts.append((s*.24,-.229+r*cos(a),1.356+r*sin(a)))
    tube(straw,pts,.004,5)
# rope coil on left
for i in range(3):
    pts=[(-.188+.049*cos(a),-.298-.014*i+.014*cos(a),1.135+.097*sin(a)-i*.007) for a in [tau*k/14 for k in range(16)]]
    tube(cream if i%2==0 else straw,pts,.011,6)
block(boot,(-.19,-.31,1.22),(.039,.062,.05),.007)
# flask on right
form([indigo,sea,ice,indigo,brass],[(.996,.187,-.236,.028,.029),(1.025,.187,-.236,.047,.047),(1.153,.187,-.236,.048,.048),(1.172,.187,-.236,.026,.026),(1.186,.187,-.236,.024,.024),(1.215,.187,-.236,.029,.029)],10,1)
form(boot,[(1.054,.187,-.236,.05,.05),(1.091,.187,-.236,.05,.05)],10,1)
end()
begin('Head',(0,0,1.461))
# broad cheeks and jaw
form([shad,skin,skin,skin,skin],[(1.457,0,.044,.047,.059),(1.48,0,.031,.081,.094),(1.538,0,.022,.114,.108),(1.596,0,.012,.126,.122),(1.676,0,.002,.119,.118),(1.743,0,-.009,.084,.086)],12,.82)
for s in (-1,1):
    oval(skin,(s*.118,.002,1.546),(.029,.024,.041))
    oval(shad,(s*.134,.015,1.545),(.011,.013,.023))
    # eyes, sun stripe, brows
    oval('FFF2D1',(s*.051,.125,1.57),(.027,.01,.015))
    oval(boot,(s*.051,.132,1.57),(.013,.007,.016))
    oval(dark,(s*.051,.136,1.574),(.01,.006,.011))
    oval(white,(s*.051-.004,.142,1.578),(.0037,.002,.004),5,3)
    tube(hair,[(s*.019,.137,1.593),(s*.056,.133,1.603),(s*.083,.121,1.598)],[.006,.009,.003],5)
    tube(shad,[(s*.062,.126,1.543),(s*.091,.111,1.549)],.0024,5)
form([shad,lit],[(1.535,0,.132,.018,.009),(1.544,0,.141,.016,.016),(1.578,0,.127,.009,.006)],6)
tube('733337',[(-.031,.125,1.508),(0,.129,1.503),(.024,.128,1.505),(.035,.123,1.511)],[.001,.0026,.0026,.001],5)
# swept hair, collar length behind ears
form([dark,hair,hair,dark],[(1.458,0,-.052,.071,.046),(1.496,0,-.069,.104,.07),(1.577,0,-.059,.141,.095),(1.672,0,-.027,.141,.129),(1.747,0,-.026,.115,.118),(1.784,0,-.039,.041,.069)],12,.99)
for i in range(9):
    a=i*.396+.05
    x=.137*cos(a); y=-.143*sin(a)-.003
    tube(hair if i%3==0 else dark,[(x*.87,y*.87,1.621),(x,y,1.552),(x*1.09-.018,y*1.06,1.477+.044*abs(cos(a))+.015*sin(3*a))],[.042,.036,.002],5)
# band, knot and ribbons flying toward one side
form([rust,red,red,orange],[(1.61,0,-.012,.146,.155),(1.618,0,-.012,.151,.16),(1.647,0,-.012,.153,.162),(1.665,0,-.012,.151,.162),(1.675,0,-.012,.15,.161)],16)
oval(red,(-.071,-.151,1.64),(.052,.041,.039))
tube(red,[(-.07,-.166,1.646),(-.128,-.196,1.606),(-.186,-.228,1.59),(-.247,-.257,1.553),(-.335,-.296,1.531)],[.025,.032,.027,.031,.001],6,(0,0,1),.27,.65)
tube([rust,red,orange],[(-.083,-.16,1.636),(-.144,-.174,1.643),(-.215,-.192,1.632),(-.264,-.235,1.642)],[.02,.02,.021,.002],6,(0,0,1),.32)
# tufts
for i in range(12):
    a=tau*i/12.
    x=.12*cos(a); y=.124*sin(a)-.012
    top=1.697+.034*sin(a*3+.3)
    tube(glints if i in (1,7) else hair,[(x*.55,y*.64,1.734),(x,y,1.709),(x*1.34+.018,y*1.28-.023,top-.045)],[.066,.049,.001],6)
for i,(x,y,z,a,b,d) in enumerate([(-.06,-.025,1.729,-.138,-.086,1.807),(.032,.031,1.746,.095,-.036,1.816),(-.015,-.064,1.736,.056,-.167,1.787),(.059,-.089,1.702,.168,-.18,1.738),(-.056,.062,1.721,.021,.14,1.758)]):
    tube(hair if i!=3 else glints,[(x,y,z-.04),(x,y,z),((a+x)*.5,(b+y)*.5,(d+z)*.5+.011),(a,b,d)],[.058,.063,.043,.002],6)
tube(hair,[(-.047,.082,1.726),(-.005,.124,1.691),(.065,.152,1.64)],[.059,.045,.002],6)
end()

for s,side in [(-1,'L'),(1,'R')]:
    def limb(c,rs,n=10,p=.88):
        form(c,[(z,s*x,y,a,b) for z,x,y,a,b in rs],n,p)
    begin('Arm'+side,(s*.22,0,1.338))
    # biceps and rolled sleeves
    limb([skin,skin,skin],[(1.003,.279,-.016,.047,.045),(1.035,.278,-.014,.057,.057),(1.134,.264,-.008,.073,.071),(1.235,.247,.0,.062,.068)])
    limb([deep,shirt,shirt,shirt],[(1.146,.265,-.003,.081,.084),(1.19,.261,-.002,.084,.091),(1.303,.242,0,.094,.096),(1.36,.222,0,.082,.08),(1.399,.208,0,.039,.046)])
    limb([cream,white,teal],[(1.137,.264,-.003,.078,.08),(1.152,.265,-.003,.091,.089),(1.189,.262,-.003,.092,.094),(1.198,.259,-.003,.084,.09)])
    end()
    begin('Forearm'+side,(s*.278,-.014,1.032))
    limb([shad,skin,skin,skin],[(.798,.29,.031,.034,.033),(.898,.286,.006,.053,.049),(.961,.282,-.006,.064,.059),(1.024,.278,-.013,.059,.055),(1.062,.277,-.013,.038,.042)])
    # leather bracer with wraps
    limb([boot,hide,umber],[(.79,.29,.038,.046,.047),(.808,.291,.032,.051,.053),(.867,.289,.017,.055,.054),(.877,.288,.014,.052,.055)])
    if s==1:
        limb([white,cream,white],[(.833,.29,.026,.056,.056),(.847,.29,.023,.057,.057),(.861,.29,.022,.059,.058),(.88,.288,.014,.058,.059)])
    else:
        limb(red,[(.839,.29,.022,.056,.057),(.862,.289,.018,.056,.055)])
        tube(brass,[(-.332,.024,.843),(-.351,.024,.843)],.033,10)
        tube(indigo,[(-.352,.024,.843),(-.355,.024,.843)],.026,10)
    # half gloves, curled fingers
    limb([skin,boot,hide,boot],[(.699,.278,.064,.03,.043),(.73,.287,.058,.038,.054),(.756,.293,.053,.037,.056),(.789,.291,.047,.036,.052),(.817,.29,.036,.031,.033)],8)
    oval(skin,(s*.262,.091,.746),(.021,.029,.037),7,4)
    for i in range(4):
        oval(skin,(s*.275,.028+i*.023,.713-.006*sin(i)),(.029,.014,.028),6,3)
    for point in verts: point.x+=s*max(0,1.01-point.z)*.058
    end()

    begin('Thigh'+side,(s*.095,0,.877))
    limb([skin,skin,skin],[(.446,.107,.01,.052,.056),(.502,.107,.011,.077,.075),(.609,.105,0,.086,.092),(.79,.093,0,.094,.089)])
    limb([shade,cloth,cloth,cloth],[(.561,.107,.009,.084,.094),(.593,.107,.009,.099,.106),(.707,.1,0,.108,.12),(.826,.094,-.006,.11,.128),(.892,.087,-.005,.089,.106)],10,.75)
    limb([shade,'8C5640'],[(.546,.107,.009,.091,.095),(.558,.107,.009,.1,.105),(.596,.107,.009,.104,.108)],10,.74)
    block('774733',(s*.198,0,.701),(.053,.137,.128),.013)
    block('965637',(s*.205,0,.744),(.057,.149,.049),.008)
    tube(brass,[(s*.23,0,.732),(s*.238,0,.732)],.01,6)
    if s==1:
        limb(boot,[(.62,.105,.004,.112,.119),(.652,.104,.004,.114,.121)])
    end()
    begin('Shin'+side,(s*.107,.011,.488))
    limb([skin,skin,skin,skin],[(.168,.112,-.021,.044,.045),(.29,.11,-.022,.061,.073),(.363,.108,-.017,.075,.08),(.476,.107,.012,.066,.066),(.52,.107,.011,.049,.054)])
    # wrapped gaiter and split sole
    limb([cream,white,cream,white],[(.18,.111,-.017,.056,.063),(.229,.111,-.018,.063,.071),(.242,.11,-.019,.068,.074),(.263,.11,-.018,.064,.075),(.275,.11,-.018,.068,.076)])
    limb([hide,hide,umber,sad],[(.067,.112,-.008,.071,.088),(.128,.112,-.012,.071,.079),(.185,.112,-.017,.075,.082),(.2,.112,-.017,.079,.084),(.221,.112,-.017,.079,.083)],10,.74)
    limb([dark,straw,boot,hide,hide],[(.003,.112,.04,.074,.146),(.031,.112,.04,.079,.151),(.043,.112,.04,.077,.15),(.073,.112,.041,.075,.146),(.099,.112,.043,.072,.134),(.133,.112,.018,.066,.085)],12,.55)
    block(boot,(s*.112,-.094,.119),(.043,.017,.165),.007)
    block(brass,(s*.112,-.103,.176),(.033,.011,.019),.002)
    for i in range(3):
        tube(cream,[(s*.071,.115-i*.02,.109+i*.015),(s*.112,.117-i*.02,.117+i*.015),(s*.154,.115-i*.02,.109+i*.015)],.005,5)
    end()

bpy.context.view_layer.update()
for obj in parts:
    print('part',obj.name,'size',tuple(round(k,3) for k in obj.dimensions))
OUT.parent.mkdir(exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(OUT),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False,export_yup=True)
print('hero written',OUT)
if 'preview' in sys.argv:
    scene.render.engine='CYCLES';scene.cycles.samples=8
    scene.cycles.use_denoising=True
    scene.render.resolution_x=720
    scene.render.resolution_y=1080
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='PNG'
    scene.view_settings.view_transform='Standard'
    scene.world=bpy.data.worlds.new('Sky')
    scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.46,.62,.76,1)
    scene.world.node_tree.nodes.get('Background').inputs[1].default_value=.85
    for x,y,z,power in [(-3,-3,5,375),(3,4,4,340)]:
        bpy.ops.object.light_add(type='AREA',location=(x,y,z))
        light=bpy.context.object
        light.data.energy=power
        light.data.shape='DISK';light.data.size=3.
        light.rotation_euler=(V((0,0,.9))-light.location).to_track_quat('-Z','Y').to_euler()
    bpy.ops.object.camera_add()
    cam=bpy.context.object;scene.camera=cam
    cam.data.type='ORTHO';cam.data.ortho_scale=2.1
    for j,pos in enumerate([(-1.15,-5,2.65),(2,5,1.7),(5,-1.25,1.75)]):
        cam.location=pos
        cam.rotation_euler=(V((0,0,.91))-cam.location).to_track_quat('-Z','Y').to_euler()
        scene.render.filepath='/tmp/coralhero%d.png'%j
        bpy.ops.render.render(write_still=True)
