"""Run with Blender 5.3 -b --factory-startup -P figures.py. Units in metres.
Local design coordinates are anatomical left, forward and up. The Blender mesh
faces -Y so the exported glTF faces +Z. Clothing is built directly in carry pose.
"""
import bpy, bmesh, json, struct, sys
from math import sin, cos, pi, radians, sqrt, acos, atan2
from mathutils import Vector as V, Quaternion, Matrix as M
from pathlib import Path
from functools import lru_cache

OUT = Path(__file__).resolve().parents[1] / 'assets'
ARCHIVIST_ONLY = '--archivist' in sys.argv
OUT.mkdir(exist_ok=True)
scene = bpy.context.scene
for obj in list(scene.objects):
    bpy.data.objects.remove(obj, do_unlink=True)
scene.render.fps = 24
scene.frame_start, scene.frame_end = 0, 48
bpy.context.preferences.filepaths.save_version = 0

@lru_cache(None)
def col(h):
    return tuple(((int(h[i:i+2],16)/255.+.055)/1.055)**2.4 for i in (0,2,4))
def blender(p):
    return V((p[0],-p[1],p[2]))

def build(name):
    navy = name == 'sailor'
    civil = name == 'archivist'
    jp = name == 'japanese'
    qing = name == 'qing'
    meiji = name == 'meiji'
    cloth,lit,shade,wrap,leather,skin = {
        'sailor':('6592aa','90b7c5','254d67','274354','43302b','b97d5c'),
        'archivist':('547d7d','a6bbac','273e45','3f5254','795339','cc9676'),
        'qing':('294369','6e83a1','922d25','493d36','50342b','bf8262'),
        'meiji':('212e46','465778','142034','4e5351','432d24','bc8964'),
        'chinese':('5a7384','7c9298','3f525e','556060','644329','c48f6e'),
        'japanese':('9e8651','b5a373','75613e','7a714c','613923','bd8764')}[name]
    metal='303436'
    brass='bd9350'
    hair='251e1a'
    eye='201d1b'
    vertices, faces, weights, colors = [], [], [], []
    bones = {}
    def bone(id,head,tail,parent=None):
        bones[id] = (blender(head),blender(tail),parent)
        return id
    root=bone('Root',(0,0,0),(0,.16,0))
    hips=bone('Hips',(0,0,.895),(0,0,1.035),root)
    spine=bone('Spine',(0,0,1.035),(0,.008,1.18),hips)
    chest=bone('Chest',(0,.008,1.18),(0,.018,1.42),spine)
    neck=bone('Neck',(0,.018,1.42),(0,.03,1.52),chest)
    head=bone('Head',(0,.03,1.52),(0,.03,1.72),neck)

    def rings(b,c,rows,shadows=None):
        n = len(rows[0])
        start=len(vertices)
        for k,row in enumerate(rows):
            for p in row:
                vertices.append(blender(p))
                t = (shadows[k] if shadows else 1.) * (1.0+.024*sin(p[0]*170+p[1]*251+p[2]*132))
                colors.append(tuple(x*t for x in col(c))+(1.,))
                w=b(p) if callable(b) else b
                weights.append({w:1.0} if isinstance(w,str) else w)
            if k:
                for i in range(n):
                    a=start+(k-1)*n+i
                    d=start+(k-1)*n+(i+1)%n
                    faces.append((a,d,d+n,a+n))
        faces.append(tuple(range(start+n-1,start-1,-1)))
        faces.append(tuple(range(len(vertices)-n,len(vertices))))

    def loft(b,c,profile,x=0,y=0,n=14,square=1,warp=None,shadows=None):
        # Each ring specifies height, radii, optional relative depth and x shift.
        def power(t): return (-1 if t<0 else 1)*abs(t)**square
        rows=[]
        for z,rx,ry,*off in profile:
            row=[]
            for j in range(n):
                a=j*2*pi/n
                p=(x+rx*power(cos(a))+(off[1] if len(off)>1 else 0),
                   y+ry*power(sin(a))+(off[0] if off else 0), z)
                row.append(warp(p,a) if warp else p)
            rows.append(row)
        rings(b,c,rows,shadows)

    def oval(b,c,p,r,n=10,m=6):
        x,y,z=p
        rx,ry,rz=r
        angles=[(i/m-.5)*(pi-.08) for i in range(m+1)]
        loft(b,c,[(z+rz*sin(a),rx*cos(a),ry*cos(a)) for a in angles],x,y,n)
    def box(b,c,p,d,bevel=.003):
        x,y,z=p
        u,v,w=[m/2 for m in d]
        a=min(bevel,u*.4,v*.4,w*.4)
        loft(b,c,[(z-w,u-a,v-a),(z-w+a,u,v),(z+w-a,u,v),(z+w,u-a,v-a)],x,y,8,.14)
    def path(b,c,pts,r=.004,n=6,reference=None):
        pts=[V(p) for p in pts]
        ref = V((1,0,0)) if abs((pts[-1]-pts[0]).normalized().x)<.88 else V((0,1,0))
        if reference: ref=V(reference)
        rows=[]
        for k,p in enumerate(pts):
            d=(pts[min(k+1,len(pts)-1)]-pts[max(k-1,0)]).normalized()
            a=(ref-ref.dot(d)*d).normalized()
            v=d.cross(a)
            w=r[k] if isinstance(r,list) else r
            rx,ry=w if isinstance(w,tuple) else (w,w)
            rows.append([p+a*(rx*cos(2*pi*i/n))+v*(ry*sin(2*pi*i/n)) for i in range(n)])
        rings(b,c,rows)
    def band(b,c,a,d,r=.004,n=6):
        path(b,c,[a,d],r,n)
    def blend(a,b,t):
        return a if t<=.01 else b if t>=.99 else {a:1-t,b:t}
    def trunk(p):
        z=p[2]
        return blend(hips,spine,(z-.96)/.12) if z<1.1 else blend(spine,chest,(z-1.1)/.13)

    # Tailored tunic with hem, pleats and shoulders.
    def folds(p,a):
        x,y,z=p
        f=.004*cos(9*a+z*14)*max(0,1-abs(z-1.06)*5)
        return (x+f*cos(a),y+f*sin(a),z+.004*sin(3*a+z*30))
    loft(trunk,cloth,[(.823,.184,.132),(.84,.187,.136),(.903,.174,.126),(.966,.16,.115),
        (1.005,.165,.121),(1.026,.154,.11),(1.061,.152,.11),(1.085,.172,.122),
        (1.105,.16,.113),(1.145,.17,.117),(1.245,.191,.135,.005),(1.315,.202,.132,.01),
        (1.363,.208,.115,.012),(1.403,.168,.089,.012),(1.437,.089,.076,.016)],n=20,square=.86,warp=folds,
        shadows=[.7,.94,1,.86,.97,.7,.7,1,.79,.97,1.05,1.03,.96,.95,.82])
    loft(neck,skin,[(1.389,.069,.069),(1.505,.059,.059),(1.555,.059,.063)],y=.019)
    loft(chest,shade,[(1.407,.097,.093),(1.455,.084,.082),(1.46,.081,.081)],y=.017)
    loft(chest,'ac2c23' if meiji or qing else cloth,[(1.418,.095,.094),(1.453,.085,.084)],y=.017)
    if not civil:
        path(trunk,shade,[(0,.136,.83),(0,.124,.92),(0,.114,1.035),(0,.123,1.086),(0,.119,1.145),
                         (0,.145,1.25),(0,.145,1.315),(0,.118,1.39),(0,.111,1.451)],(.006,.003))
    for j,(y,z) in enumerate([(.117,1.411),(.142,1.328),(.145,1.243),(.125,1.155),(.126,1.082),(.128,.936)]):
        if civil: continue
        if navy or qing: band(trunk,shade,(-.023,y,z),(.023,y,z),.003)
        oval(trunk,shade if navy or qing else brass,(0,y+.002,z),(.008,.005,.008),8,4)

    if civil:
        # High-collared blouse with soft fabric frog closures, wide trousers.
        path(trunk,shade,[(0,.109,1.447),(.026,.12,1.39),(.115,.126,1.325),
              (.167,.082,1.273),(.162,.059,1.163),(.141,.069,1.039),(.16,.072,.85)],.004)
        for x,y,z in [(.026,.125,1.392),(.103,.13,1.339),(.151,.092,1.269)]:
            band(chest,shade,(x-.023,y,z),(x+.02,y-.005,z),.004)
            oval(chest,lit,(x,y+.004,z),(.006,.005,.006),8,4)
        loft(hips,cloth,[(.76,.213,.142),(.8,.206,.144),(.922,.181,.129),(1.044,.16,.121)],n=18,square=.85)
        loft(hips,shade,[(.756,.214,.143),(.77,.216,.144)],n=18,square=.85)
        loft(chest,lit,[(1.449,.088,.087),(1.461,.084,.083)],y=.016)
        # Leather crossbody satchel and its shoulder strap.
        path(trunk,leather,[(-.223,.056,.974),(-.152,.099,1.106),(-.021,.155,1.24),
              (.093,.144,1.335),(.124,.088,1.404),(.135,.016,1.433),(.122,-.099,1.381),
              (.009,-.134,1.233),(-.113,-.111,1.13),(-.224,-.063,.953)],(.016,.006),8)
        box(hips,leather,(-.217,-.006,.868),(.116,.289,.219),.015)
        box(hips,'8b613d',(-.252,-.006,.908),(.062,.294,.129),.012)
        for y in (-.091,.077):
            box(hips,'553323',(-.284,y,.87),(.013,.033,.111))
            box(hips,brass,(-.291,y,.859),(.019,.045,.03))
    elif qing:
        # Padded jacket and circular unit badges of a Huai army volunteer.
        loft(hips,shade,[(.81,.19,.14),(.837,.191,.144)],n=20,square=.85)
        loft(hips,leather,[(1.019,.174,.132),(1.066,.174,.131)])
        for s in (-1,1):
            y=.139 if s>0 else -.116
            oval(chest,shade,(0,y,1.268),(.118,.018,.118),24,10)
            oval(chest,'ddc897',(0,y+s*.006,1.268),(.108,.018,.108),24,10)
            # Stylised 勇 glyph on a round badge, independent of installed fonts.
            for line in [
                [(-3,5),(3,5),(.1,3.4),(-1,4.25)],
                [(-3,.08),(-3,3),(3,3),(3,0),(-3.1,0)],
                [(-3,1.5),(3,1.5)],[(.1,3),(.1,0)],
                [(-4,-1.6),(3.5,-1.6),(3,-5),(.9,-4.8)],
                [(-.4,.3),(-.9,-2.7),(-2,-4.3),(-4,-5.2)]]:
                path(chest,'342622',[(s*x*.013,y+s*(.025-.00016*(x*x+z*z)),1.268+z*.013)
                                     for x,z in line],.005,6,reference=(0,1,0))
        box(hips,leather,(-.144,.105,1.01),(.089,.068,.109))
        box(hips,'7a5238',(-.144,.13,1.037),(.093,.041,.048))
        oval(hips,brass,(-.144,.151,1.026),(.006,.005,.006),8,4)
        path(chest,hair,[(0,-.06,1.579),(.005,-.094,1.455),(.021,-.139,1.368),
             (.044,-.154,1.195),(.078,-.13,1.098)],[.022,.019,.016,.012,.007],8)
    elif navy:
        for s in (-1,1):
            box(chest,'d6d3bc',(s*.036,.142,1.293),(.059,.009,.086))
            for k in range(4):
                box(chest,shade,(s*.036,.148,1.319-k*.017),(.01,.003,.011))
        loft(hips,shade,[(1.015,.17,.126),(1.068,.17,.123)])
    else:
        loft(hips,leather,[(1.013,.17,.126),(1.018,.173,.129),(1.06,.173,.13),(1.065,.17,.127)])
        box(hips,brass,(0,.13,1.04),(.073,.013,.052))
        box(hips,leather,(0,.136,1.04),(.054,.007,.037))
        band(hips,brass,(-.031,.144,1.04),(.009,.144,1.04),.004)
        box(chest,wrap,(0,-.157,1.226),(.286,.157,.316),.02)
        box(chest,shade,(0,-.222,1.303),(.298,.056,.119),.016)
        band(chest,lit,(-.174,-.158,1.402),(.174,-.158,1.402),.061,12)
        for s in (-1,1):
            # Breast patch pockets and leather equipment.
            bx=s*.081
            if meiji:
                band(chest,'a72c26',(s*.09,.025,1.428),(s*.194,.025,1.391),(.025,.009),8)
            else:
                box(chest,cloth,(bx,.132,1.235),(.105,.034,.111),.009)
                box(chest,shade,(bx,.148,1.267),(.109,.012,.039))
                box(chest,lit,(bx,.153,1.268),(.104,.013,.033))
                oval(chest,brass,(bx,.158,1.262),(.006,.004,.006),8,4)
                box(hips,cloth,(s*.123,.083,.931),(.106,.045,.109),.01)
            path(trunk,leather,[(s*.094,.129,1.032),(s*.128,.132,1.207),(s*.126,.134,1.327),
                (s*.136,.087,1.39),(s*.136,.007,1.431),(s*.117,-.087,1.402),(s*.099,-.204,1.316)],(.019,.005),8)
            box(chest,brass,(s*.128,.14,1.304),(.041,.012,.023))
            box(chest,leather,(s*.128,.147,1.304),(.031,.006,.011))
            box(chest,leather,(s*.093,-.247,1.233),(.022,.012,.27))
            band(chest,leather,(s*.093,-.15,1.336),(s*.093,-.15,1.464),.011)
            for j in range(2):
                x=s*(.066+j*.069)
                y=.13-j*.03
                box(hips,leather,(x,y,1.019),(.066,.066,.108),.009)
                box(hips,'815336',(x,y+.024,1.05),(.068,.029,.047))
                oval(hips,brass,(x,y+.04,1.039),(.005,.004,.005),8,4)
    # Lower body, trouser volume, gaiters and shaped footwear.
    loft(hips,shade,[(.797,.146,.088),(.84,.169,.122),(.94,.164,.115)])
    for s,side in [(1,'.L'),(-1,'.R')]:
        x=s*.099
        thigh=bone('Thigh'+side,(x,0,.895),(x,.02,.475),hips)
        shin=bone('Shin'+side,(x,.02,.475),(x,0,.104),thigh)
        foot=bone('Foot'+side,(x,0,.104),(x,.142,.038),shin)
        def leg(p):
            return blend(shin,thigh,(p[2]-.412)/.125) if p[2]<.82 else blend(thigh,hips,(p[2]-.82)/.118)
        loft(leg,shade if civil else cloth,[(.371,.064,.07),(.392,.079,.083),(.41,.072,.072),(.425,.086,.086,.014),(.442,.074,.076,.02),
            (.477,.079,.079,.021),(.507,.075,.082,.016),(.531,.084,.081,.009),(.56,.076,.082,.006),
            (.637,.087,.09),(.758,.093,.104),(.819,.09,.107),(.883,.085,.094)],x=x,n=12,
            shadows=[.8,.9,.67,.92,.86,1,.92,1,.86,1,.98,.78,.63])
        if meiji:
            path(leg,'a72c26',[(x+s*.09,0,.847),(x+s*.092,0,.718),(x+s*.08,.012,.526),
                (x+s*.08,.021,.475),(x+s*.078,.006,.389)],(.004,.006))
        if navy or civil:
            loft(shin,shade if civil else cloth,[(.118,.081,.076),(.133,.082,.077),(.211,.074,.073),(.324,.073,.072),(.387,.069,.073)],x)
        else:
            loft(shin,wrap,[(.102,.052,.059),(.195,.048,.055),(.331,.067,.073),(.385,.067,.068),(.393,.069,.073)],x)
            for j in range(7):
                z=.134+.038*j
                r=[.054,.053,.056,.061,.066,.071,.072][j]
                loft(shin,'393532' if qing else shade,[(z,r,r+.007),(z+.008,r+.001,r+.008)],x,n=12,warp=lambda p,a:(p[0],p[1],p[2]+.013*sin(a)))
        shoe='35302a' if not jp else '543926'
        loft(foot,'24201c',[(0,.055,.135,.052),(.011,.06,.141,.052),(.026,.061,.143,.052)],x,n=12,square=.62)
        loft(foot,shoe,[(.023,.06,.141,.052),(.061,.06,.137,.049),(.076,.057,.11,.035),(.103,.052,.071,.009),(.146,.055,.064)],x,n=12,square=.76)
        for j in range(3):
            band(foot,'876c50',(x-.029,.108-.014*j,.086+.009*j),(x+.029,.108-.014*j,.086+.009*j),.0025)

    # Head. Horizontal loops define the jaw, cheekbones, sockets and cranium.
    hx=.026 if not jp else .03
    def face(p,a):
        x,y,z=p
        # Orbital hollows, temples and malar volume.
        eyezone=max(0,1-abs(z-1.602)*45)*max(0,1-abs(abs(x)-.032)*37)
        return (x,y+max(0,sin(a))*(.003-.01*eyezone),z)
    loft(head,skin,[
        (1.493,.026,.028,.05),(1.498,.043,.043,.039),(1.512,.06,.059,.022),
        (1.539,.071,.076,.008),(1.559,.077,.084,.001),(1.584,.081,.089,-.003),
        (1.598,.079,.089,-.003),(1.607,.078,.089,-.002),(1.619,.08,.093,-.003),
        (1.639,.082,.096,-.006),(1.67,.08,.09,-.008),(1.694,.063,.071,-.011),(1.714,.032,.04,-.011)],
        y=hx,n=24,square=.82,warp=face,shadows=[.61,.78,.9,.94,1,1.06,.85,.85,.99,.95,.94,.94,.82])
    oval(head,hair,(0,hx-.036,1.635),(.085,.081,.089),18,10)
    # Nose and nostril wings.
    loft(head,skin,[(1.553,.012,.009,.09),(1.561,.017,.014,.092),(1.567,.015,.018,.095),
                    (1.593,.011,.013,.088),(1.617,.01,.007,.087)],y=hx,n=10,
                    shadows=[.64,.95,1.03,1.,1.])
    for s in (-1,1):
        oval(head,skin,(s*.012,hx+.095,1.56),(.01,.009,.007),8,5)
        oval(head,'734939',(s*.011,hx+.101,1.557),(.004,.003,.002),8,4)
        oval(head,skin,(s*.08,hx-.002,1.577),(.013,.019,.032),10,6)
        oval(head,'945942',(s*.091,hx-.001,1.579),(.004,.012,.022),8,5)
        oval(head,hair,(s*.076,hx-.001,1.628),(.011,.044,.036),10,6)
        # Tapered lids and eyebrows.
        def eyept(x,y,z):return (s*x,y+hx,1.6+z)
        path(head,'d4ba9d',[eyept(.015,.084,.001),eyept(.026,.083,.001),
             eyept(.036,.08,.002),eyept(.049,.073,.003)],[.001,(.0045,.005),(.005,.005),.001],8)
        oval(head,eye,eyept(.031,.085,.002),(.0051,.0027,.0047),8,5)
        path(head,hair,[eyept(.014,.0865,.001),eyept(.024,.087,.0055),
            eyept(.036,.084,.006),eyept(.051,.075,.004)],[.0008,.0016,.0019,.0009],6)
        path(head,hair,[eyept(.011,.094,.013),eyept(.022,.093,.017),
            eyept(.04,.087,.02),eyept(.056,.076,.018)],[.0018,.0041,.0037,.001],6)
    path(head,'995644',[(-.025,hx+.083,1.534),(-.009,hx+.089,1.536),
            (0,hx+.09,1.534),(.009,hx+.089,1.536),(.025,hx+.083,1.534)],[.001,.003,.0035,.003,.001])
    path(head,'7f4538',[(-.022,hx+.084,1.533),(0,hx+.09,1.532),(.022,hx+.084,1.533)],.0016)

    # Period silhouettes. The two chest labels on the sailor are blank proxies.
    if civil:
        # Side-parted hair gathered into a low bun.
        oval(head,hair,(0,hx-.041,1.649),(.091,.091,.092),20,12)
        oval(head,hair,(0,hx-.123,1.552),(.068,.06,.064),18,10)
        oval(head,hair,(0,hx-.074,1.597),(.079,.057,.075),14,9)
        for s in (-1,1):
            path(head,hair,[(.024+s*.004,hx+.038,1.697+s*.002),(s*.057,hx+.055,1.68),
                (s*.074,hx+.041,1.646),(s*.079,hx+.005,1.627),(s*.067,hx-.061,1.598),
                (s*.021,hx-.123,1.56)],[.035,.039,.023,.021,.031,.037],12)
            path(head,hair,[(s*.071,hx+.048,1.644),(s*.079,hx+.037,1.604),
               (s*.081,hx+.023,1.578)],[.013,.007,.001],8)
        path(head,'8a4342',[(-.022,hx+.085,1.533),(0,hx+.091,1.532),(.022,hx+.085,1.533)],[.001,.004,.001],8)
    elif qing:
        loft(head,'231f21',[(1.639,.094,.115),(1.665,.097,.115),(1.702,.089,.106),
             (1.721,.073,.086),(1.736,.035,.046),(1.74,.013,.016)],y=hx-.01,n=18)
        loft(head,'373033',[(1.635,.098,.117),(1.66,.099,.118)],y=hx-.01,n=18)
        oval(head,'9b2920',(0,hx-.01,1.743),(.014,.015,.012))
    elif meiji:
        loft(head,cloth,[(1.639,.093,.111),(1.684,.097,.115),(1.72,.106,.133,.012),
             (1.733,.104,.13,.012),(1.743,.091,.116,.012)],y=hx-.012,n=22)
        loft(head,'d6a136',[(1.643,.096,.116),(1.683,.101,.12)],y=hx-.012,n=22)
        loft(head,'d6a136',[(1.724,.107,.134),(1.73,.107,.134)],y=hx,n=22)
        oval(head,'221c19',(0,hx+.102,1.639),(.092,.071,.01),16,6)
        band(head,leather,(-.065,hx+.089,1.652),(.065,hx+.089,1.652),.006)
        rows=[]
        for off in (.112,.118):
            rows.append([(sin(a*pi/5)*(.016 if a%2==0 else .007),hx+off,
                1.701+cos(a*pi/5)*(.016 if a%2==0 else .007)) for a in range(10)])
        rings(head,'e7b743',rows)
    elif navy:
        loft(head,'bd975a',[(1.64,.158,.165),(1.647,.159,.166),(1.659,.103,.116),
                            (1.724,.096,.112),(1.739,.09,.101),(1.748,.077,.086)],y=hx-.005,n=24)
        loft(head,shade,[(1.659,.106,.12),(1.688,.104,.119)],y=hx-.005,n=24)
        for s in (-1,1):
            path(head,shade,[(s*.014,hx-.116,1.674),(s*.04,hx-.128,1.586),(s*.074,hx-.151,1.479)],(.011,.003))
    elif jp:
        loft(head,'5a5438',[(1.619,.112,.139),(1.624,.123,.144),(1.629,.12,.138),(1.656,.109,.126),
            (1.699,.101,.118),(1.731,.078,.093),(1.751,.045,.054),(1.756,.017,.02)],y=hx-.007,n=24,
            warp=lambda p,a:(p[0],p[1],p[2]+.011*sin(a)*max(0,1-(p[2]-1.62)/.12)))
        for s in (-1,1):
            path(head,'79623e',[(s*.102,hx+.031,1.643),(s*.079,hx+.035,1.561),
                                (s*.051,hx+.047,1.507),(0,hx+.048,1.487)],(.0025,.009))
        # Shallow relief five-pointed star, set into the front wall.
        rows=[]
        for off in (.117,.123):
            rows.append([(sin(a*pi/5)*(.018 if a%2==0 else .008),hx+off,
                1.682+cos(a*pi/5)*(.018 if a%2==0 else .008)) for a in range(10)])
        rings(head,brass,rows)
    else:
        loft(head,cloth,[(1.635,.093,.109),(1.646,.094,.114),(1.695,.093,.115),
            (1.725,.096,.115,.007),(1.739,.086,.102,.009),(1.744,.056,.067,.006)],y=hx-.008,n=20)
        loft(head,shade,[(1.637,.094,.117),(1.646,.096,.118),(1.681,.095,.117)],y=hx-.008,n=20)
        loft(head,cloth,[(1.64,.098,.121),(1.679,.1,.122)],y=hx-.008,n=20)
        oval(head,cloth,(0,hx+.104,1.638),(.085,.069,.009),16,6)
        for z in (1.65,1.667):
            oval(head,'574936',(0,hx+.116,z),(.007,.004,.007),8,4)
        oval(head,'223f6e',(0,hx+.114,1.703),(.018,.005,.018),16,6)
        oval(head,'ecebdd',(0,hx+.119,1.703),(.008,.002,.008),10,5)
        for i in range(12):
            a=i*pi/6
            band(head,'ecebdd',(.008*cos(a),hx+.118,1.703+.008*sin(a)),(.013*cos(a),hx+.118,1.703+.013*sin(a)),.0014,4)

    # Wood-stock service rifle in a two-handed carry, including the metal bands,
    # front sight, bolt and hanging sling. Not a mechanical / functional model.
    start=V((-.384,.129,.914))
    aim=V((.81,.348,.528)).normalized()
    cross=V((-aim.y,aim.x,0)).normalized()
    up=aim.cross(cross)
    def g(t,z=0,q=0):return start+aim*t+up*z+cross*q
    if civil:
        # Clothbound notebook with page block, spine, blank label and ribbon.
        box(chest,'7a4431',(0,.203,1.158),(.238,.036,.297),.005)
        box(chest,'e0ceaa',(0,.217,1.159),(.23,.016,.288),.003)
        box(chest,'714632',(0,.229,1.159),(.237,.009,.296),.003)
        box(chest,'452e27',(-.106,.21,1.159),(.022,.056,.302))
        box(chest,'d4c399',(.015,.235,1.238),(.107,.005,.049))
        for offset in (.008,-.006):
            box(chest,'765b49',(.015,.239,1.238+offset),(.068,.003,.004))
        box(chest,'963927',(.067,.211,1.004),(.013,.006,.054))
    else:
        rifle=bone('Rifle',g(.3),g(.86),chest)
        stock='814931' if jp else '75432b'
        # Elliptical stock section aligned to the weapon, sloped comb and fore-end.
        def timber(t,z,d,h):
            return [g(t,z+sin(a*pi/6)*h,cos(a*pi/6)*d) for a in range(12)]
        rings(rifle,stock,[timber(*row) for row in [(0,-.049,.021,.056),(.023,-.047,.023,.057),(.194,-.032,.022,.042),
              (.236,-.025,.021,.026),(.291,-.015,.019,.023),(.375,-.016,.023,.031),(.49,-.019,.022,.028),
              (.63,-.009,.022,.023),(.793,-.007,.019,.022),(.866,-.007,.018,.019)]])
        rings(rifle,metal,[timber(-.009,-.049,.023,.057),timber(.004,-.049,.023,.057)])
        length=1.255 if jp else 1.27 if meiji or qing else 1.115
        band(rifle,metal,g(.31,.012),g(length,.012),.0108,10)
        band(rifle,metal,g(.298,.012),g(.519,.012),.018,10)
        band(rifle,metal,g(.318,.01,-.009),g(.318,-.02,-.051),.006)
        oval(rifle,metal,g(.318,-.02,-.051),(.013,.013,.013),8,5)
        for t in (.512,.684,.838):
            rings(rifle,metal,[timber(t,-.003,.024,.033),timber(t+.016,-.003,.024,.033)])
        band(rifle,metal,g(length-.045),g(length-.045,.043),.005)
        band(rifle,metal,g(.491,.025),g(.541,.035),.006)
        path(rifle,metal,[g(.311,-.029),g(.319,-.067),g(.36,-.066),g(.378,-.035)],.005)
        path(rifle,leather,[g(.094,-.086),g(.309,-.167),g(.496,-.157),g(.863,-.029)],(.013,.004))
    for s,side in [(1,'.L'),(-1,'.R')]:
        a=V((s*.192,.007,1.346))
        e=V((.303 if s==1 else -.265,.105 if s==1 else .071,1.067 if s==1 else 1.068))
        palm=g(.657,-.04) if s==1 else g(.317,-.042)
        if civil:
            e=V((s*.252,.048,1.048))
            palm=V((s*.117,.227,1.146 if s>0 else 1.086))
        w=palm+(e-palm).normalized()*.072
        clavicle=bone('Clavicle'+side,(s*.04,0,1.376),a,chest)
        upper=bone('UpperArm'+side,a,e,clavicle)
        lower=bone('Forearm'+side,e,w,upper)
        hand=bone('Hand'+side,w,palm,lower)
        def arm(p):
            t=(V(p)-e).length
            return blend(upper,lower,.5*max(0,1-t/.09))
        # Sleeve rings, seams and cuffs. Both sides of the elbow share weights.
        path(arm,cloth,[a.lerp(e,t) for t in [-.14,-.074,.079,.36,.67,.73,.9,1.,1.09]],
            [.037,.065,.081,.074,.067,.072,.065,.064,.038],12)
        def sleeve(p):
            return blend(upper,lower,.5+min(.5,(V(p)-e).length*5))
        path(sleeve,cloth,[e.lerp(w,t) for t in [-.08,0,.26,.41,.48,.74,.89,.964]],
            [.034,.063,.065,.055,.061,.049,.052,.045],12)
        band(lower,shade,e.lerp(w,.86),w,.05,12)
        band(lower,lit if navy or civil else shade if qing else cloth,e.lerp(w,.88),e.lerp(w,.975),.0525,12)
        if meiji:
            band(lower,'dfa940',e.lerp(w,.745),e.lerp(w,.788),.053,12)
        path(hand,skin,[w,w.lerp(palm,.8),palm],[.031,.039,.036],10)
        if civil:
            for j in range(4):
                z=palm.z+.015*(j-1.5)
                path(hand,skin,[(s*.122,.238,z),(s*.108,.252,z+.005),
                   (s*(.055+abs(j-1)*.008),.24,z+.013)],[.01,.008,.006],8)
            path(hand,skin,[palm,(s*.123,.215,palm.z+.043),
                (s*.112,.2,palm.z+.056)],[.022,.012,.009],8)
            continue
        t=.657 if s==1 else .317
        for j in range(4):
            d=t+(j-1.5)*.016
            path(hand,skin,[g(d,-.049,s*.012),g(d,-.046,-s*.019),g(d,-.024,-s*.028),
                           g(d,-.011,-s*.022)],[.009,.009,.008,.006],6)
        path(hand,skin,[palm,g(t-.031,-.023,.022*s),g(t-.006,-.003,s*.023)],[.021,.014,.01],8)

    # One skinned game mesh and one vertex-colour material per character.
    if civil:
        def fit(p):
            z=p.z
            width=.94 if z>1.475 else .82+.06*max(0,min(1,(1.17-z)/.2))
            if 1.49<z<1.564: width*=.80+.2*(z-1.49)/.074
            return V((p.x*width,p.y*.91,z*.935))
        vertices=[fit(p) for p in vertices]
        bones={k:(fit(p),fit(q),parent) for k,(p,q,parent) in bones.items()}
    armdata=bpy.data.armatures.new(name+'_skeleton')
    rig=bpy.data.objects.new(name+'_rig',armdata)
    scene.collection.objects.link(rig)
    bpy.context.view_layer.objects.active=rig
    rig.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    for key,(p,q,parent) in bones.items():
        b=armdata.edit_bones.new(key)
        b.head,b.tail=p,q
        if parent:
            b.parent=armdata.edit_bones[parent]
            b.use_connect=(b.parent.tail-b.head).length<1e-5
    bpy.ops.object.mode_set(mode='OBJECT')
    armdata.display_type='STICK'
    rig.show_in_front=False
    mesh=bpy.data.meshes.new(name+'_geometry')
    mesh.from_pydata(vertices,[],faces)
    mesh.update()
    bm=bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4])
    bm.to_mesh(mesh)
    bm.free()
    assert not mesh.validate()
    mesh.polygons.foreach_set('use_smooth',[True]*len(mesh.polygons))
    attr=mesh.color_attributes.new('Dye','BYTE_COLOR','POINT')
    attr.data.foreach_set('color',[v for c in colors for v in c])
    mesh.color_attributes.active_color=attr
    obj=bpy.data.objects.new(name,mesh)
    scene.collection.objects.link(obj)
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active=obj
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=radians(56),island_margin=.001,scale_to_bounds=True)
    bpy.ops.object.mode_set(mode='OBJECT')
    mat=bpy.data.materials.new(name+'_dyed_canvas')
    mat.use_backface_culling=True
    tree=mat.node_tree
    shader=next(n for n in tree.nodes if n.type=='BSDF_PRINCIPLED')
    shader.inputs['Roughness'].default_value=.79
    node=tree.nodes.new('ShaderNodeVertexColor')
    node.layer_name='Dye'
    node.location=(-550,350)
    tree.links.new(node.outputs['Color'],shader.inputs['Base Color'])
    mesh.materials.append(mat)
    groups={k:obj.vertex_groups.new(name=k) for k in bones}
    for i,w in enumerate(weights):
        assert abs(sum(w.values())-1)<1e-4 and 1<=len(w)<=4
        for k,t in w.items(): groups[k].add([i],t,'REPLACE')
    obj.parent=rig
    obj.modifiers.new('Skin','ARMATURE').object=rig
    print(name,len(mesh.vertices),'vertices',sum(len(p.vertices)-2 for p in mesh.polygons),'triangles',len(bones),'bones',flush=True)
    # Local rotation keys are computed from the armature-space hinge axes.
    anim=rig.animation_data_create()
    pb=rig.pose.bones
    def local(k,v):
        return pb[k].bone.matrix_local.to_quaternion().inverted() @ V(v)
    def rotate(k,frame,x=0,y=0,z=0):
        q=Quaternion(local(k,(1,0,0)),x) @ Quaternion(local(k,(0,1,0)),y) @ Quaternion(local(k,(0,0,1)),z)
        pb[k].rotation_mode='QUATERNION'
        pb[k].rotation_quaternion=q
        pb[k].keyframe_insert('rotation_quaternion',frame=frame,group=k)

    def shoulder_weapon(f):
        # The shoulder, the gun and the wrists are the pose constraints.
        # Elbows are solved analytically, with an outward/downward pole.
        kick=[0,.96,.62,.29,.085,-.014,0][f//2]
        trans=M.Translation
        def turn(center,rx=0,ry=0,rz=0):
            return trans(center) @ M.Rotation(rx,4,'X') @ M.Rotation(ry,4,'Y') @ M.Rotation(rz,4,'Z') @ trans(-center)
        posed={root:M.Identity(4),hips:M.Identity(4),spine:M.Identity(4)}
        posed[chest]=turn(bones[chest][0],.097-.047*kick,0,-.62)
        posed[neck]=posed[chest] @ turn(bones[neck][0],.14,-.34,.47)
        posed[head]=posed[neck] @ turn(bones[head][0],.022,.13,.144)
        def basis(a,b,c):
            return M((blender(a),blender(b),blender(c))).transposed().to_4x4()
        target=basis((0,1,0),(-1,0,0),(0,0,1))
        gun=trans((-.099,.054+.041*kick,1.478+.011*kick)) @ M.Rotation(-.053*kick,4,'X') @ target @ basis(aim,cross,up).inverted() @ trans(-blender(start))
        posed[rifle]=gun
        for s,side in [(1,'.L'),(-1,'.R')]:
            posed['Clavicle'+side]=posed[chest]
            upperName='UpperArm'+side
            lowerName='Forearm'+side
            a,e,_=bones[upperName]
            w=bones[lowerName][1]
            shoulder=posed[chest] @ a
            wrist=gun @ w
            d=(wrist-shoulder).normalized()
            dist=(wrist-shoulder).length
            l1,l2=(e-a).length,(w-e).length
            reach=(l1*l1-l2*l2+dist*dist)/(2*dist)
            assert reach <= l1+.002, (side,dist,l1+l2)
            pole=V((.45*s,.08,-1))
            pole=(pole-d*pole.dot(d)).normalized()
            elbow=shoulder+d*reach+pole*sqrt(max(0,l1*l1-reach*reach))
            def segment(a,b,c,d):
                q=(b-a).rotation_difference(d-c)
                return trans(c) @ q.to_matrix().to_4x4() @ trans(-a)
            posed[upperName]=segment(a,e,shoulder,elbow)
            posed[lowerName]=segment(e,w,elbow,wrist)
            posed['Hand'+side]=gun
        for k,t in posed.items():
            parent=bones[k][2]
            if not parent: continue
            rest=pb[k].bone.matrix_local
            delta=rest.inverted() @ posed[parent].inverted() @ t @ rest
            pb[k].rotation_mode='QUATERNION'
            pb[k].rotation_quaternion=delta.to_quaternion()
            pb[k].location=delta.translation
            pb[k].keyframe_insert('rotation_quaternion',frame=f,group=k)
            pb[k].keyframe_insert('location',frame=f,group=k)

    clips=[('Idle',48),('Walk',24)]
    if not civil: clips.append(('Fire',12))
    for clip,duration in clips:
        walking=clip=='Walk'
        action=bpy.data.actions.new(name+'_'+clip)
        anim.action=action
        for p in pb:
            p.rotation_mode='QUATERNION'
            p.matrix_basis=M.Identity(4)
            p.keyframe_insert('location',frame=0,group=p.name)
            p.keyframe_insert('rotation_quaternion',frame=0,group=p.name)
        for i in range(0,duration+1,2):
            f=i
            if clip=='Fire':
                shoulder_weapon(f)
                continue
            phase=2*pi*i/duration
            rise= -.044+.023*sin(phase)**2 if walking else 0
            pb[hips].location=local(hips,(.019*sin(phase) if walking else 0,0,rise))
            pb[hips].keyframe_insert('location',frame=f,group=hips)
            rotate(spine,f,.074 if walking else .009*sin(phase),.026*sin(phase) if walking else 0)
            rotate(chest,f,.014*sin(2*phase) if walking else .009*sin(phase),0,.059*cos(phase) if walking else .011*sin(phase))
            rotate(head,f,-.052 if walking else .011*cos(phase),0,-.041*cos(phase) if walking else -.075*sin(phase))
            for s,side in [(1,'.L'),(-1,'.R')]:
                l,k=sqrt(.42**2+.02**2),sqrt(.371**2+.02**2)
                a0=-atan2(.02,.42)
                b0=atan2(.02,.371)-a0
                a=b=toe=0.
                if walking:
                    advance=.247*s*cos(phase)
                    lift=max(-s*sin(phase),0)
                    drop=.791+rise-.11*lift**2
                    reach=sqrt(advance**2+drop**2)
                    a=-atan2(advance,drop)-acos(min(1,(l*l+reach*reach-k*k)/(2*l*reach)))-a0
                    b=acos(min(1,(reach*reach-l*l-k*k)/(2*l*k)))-b0
                    toe=.28*lift*max(0,-s*cos(phase))
                rotate('Thigh'+side,f,a)
                rotate('Shin'+side,f,b)
                rotate('Foot'+side,f,-a-b+toe)
        anim.action=None
        track=anim.nla_tracks.new()
        track.name=clip
        track.strips.new(clip,0,action)
        track.mute=True
    anim.nla_tracks['Idle'].mute=False
    for p in pb:
        p.matrix_basis=M.Identity(4)
    scene.frame_set(0)
    bpy.ops.object.select_all(action='DESELECT')
    rig.select_set(True)
    obj.select_set(True)
    bpy.context.view_layer.objects.active=rig
    dest=OUT/(name+'.glb')
    # NLA track names are the clip names agreed upon with the game.
    result=bpy.ops.export_scene.gltf(filepath=str(dest),export_format='GLB',use_selection=True,
        export_yup=True,export_vertex_color='ACTIVE',export_texcoords=False,export_animations=True,export_animation_mode='NLA_TRACKS',
        export_skins=True,export_influence_nb=4,export_anim_single_armature=False,export_force_sampling=True,
        export_frame_range=False,export_rest_position_armature=True)
    assert 'FINISHED' in result
    data=dest.read_bytes()
    meta=json.loads(data[20:20+struct.unpack_from('<I',data,12)[0]])
    print(dest,len(data),'bytes',[a['name'] for a in meta.get('animations',[])],flush=True)
    assert len(meta['skins'][0]['joints'])>=20
    attrs=meta['meshes'][0]['primitives'][0]['attributes']
    assert {'COLOR_0','JOINTS_0','WEIGHTS_0'}<=attrs.keys()
    assert {a['name'] for a in meta['animations']}=={c[0] for c in clips}
    return rig

rigs=[build('archivist')] if ARCHIVIST_ONLY else [build(n) for n in ('qing','sailor','meiji','chinese','japanese')]
for i,rig in enumerate(rigs):
    rig.location.x=0 if ARCHIVIST_ONLY else (i-2)*1.15
bpy.ops.object.select_all(action='DESELECT')
scene.frame_set(0)
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        view=area.spaces.active
        view.overlay.show_overlays=False
        view.shading.color_type='VERTEX'
        view.region_3d.view_distance=2.45 if ARCHIVIST_ONLY else 5.98
        view.region_3d.view_location=(0,0,.914)
        view.region_3d.view_rotation=V((.8,5,-.88)).to_track_quat('-Z','Y')
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/('archivist.blend' if ARCHIVIST_ONLY else 'soldiers.blend')),compress=True)

