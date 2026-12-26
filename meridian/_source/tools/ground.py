"""Blender 5.3 modelling script for Meridian. Run in a fresh background session.

These are stylised gaming miniatures. Width, forward, height are in arbitrary
units and each hull is 4 units long. Source photographs and credits: docs/ground.md.
The unchanged rendering primitives and mesh integrity checks live in arsenal.py.
"""
from pathlib import Path
import sys
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
import arsenal as a
from arsenal import Part,box,disc,tube,profile,ring,side,tracks,hatch,aerial,mount_parts,pi,tau,sin,cos,Vector
from arsenal import rubber,steel,pitch,vent,lamp,glass,ice,red,amber
import bpy

a.scene['Scale']='Non-engineering game scale, 4 units per hull. References in docs/ground.md.'
cn=('828942','364D40','AAB26A','DAB280')
ru=('657157','404938','909977','7A8567')
ir=('748175','424F4C','A7AF9F','B9B7A4')
both=(-1,1)

def camo_plate(x,y,z,width,height,flip=False):
    # Stepped digital camouflage panels, as seen in the two museum photographs.
    b,d,l,t=cn
    w=width*.5
    shape=[(-.98,-.45),(-.27,-.45),(-.27,-.17),(.31,-.17),(.31,.18),(.97,.18),
           (.97,.46),(-.08,.46),(-.08,.25),(-.61,.25),(-.61,.07),(-.98,.07)]
    side(x,.009,[(y+p*w,z+q*height*(-1 if flip else 1)) for p,q in shape],t if flip else d)
    box((x,y+.33*width,z+(.29 if flip else -.29)*height),(.01,.19*width,.24*height),d if flip else l)

def marking(x,y,z,r):
    # A simple bordered star as a period paint detail, no unit identifiers.
    s=1 if x>=0 else -1
    for rr,t,dx in [(r,'FFD567',0),(r*.76,'CF3028',.008)]:
        outline=[]
        for i in range(10):
            q=rr*(.415 if i%2 else 1)
            outline.append((y+q*sin(i*pi/5),z+q*cos(i*pi/5)))
        side(x+s*dx,.009,outline,t)

def light_pair(x,y,z,paint):
    for s in both:
        box((x*s,y,z),(.18,.105,.13),paint)
        tube((x*s,y+.043,z),(x*s,y+.085,z),.059,vent,10)
        tube((x*s,y+.083,z),(x*s,y+.09,z),.047,lamp,10)
        box((s*x,y+.041,z+.092),(.207,.139,.022),paint)
        for d in both:
            box((s*x+d*.092,y+.07,z),(.016,.028,.178),paint)

def grills(x,y,z,w,h,base,dark,tilt=0):
    box((x,y,z),(w,h,.033),dark,tilt=tilt)
    for i in range(8):
        t=(i-3.5)*h/8
        box((x,y+t,z+.024+t*sin(tilt)),(w-.04,h/16,.022),base,tilt=tilt)

def sight(x,y,z,w,h,base):
    box((x,y,z+h/2),(w,w*.83,h),base)
    box((x,y+w*.43,z+h*.58),(w*.77,.022,h*.57),pitch)
    box((x,y+w*.45+.01,z+h*.58),(w*.64,.018,h*.4),glass)
    box((x,y+w*.45+.022,z+h*.69),(w*.6,.011,h*.088),ice)
    box((x,y+w*.15,z+h),(w*1.04,w*1.04,.032),base)

def round_tubes(x,y,z,tint,n=4):
    for s in both:
        for j in range(n):
            p=Vector((s*x,y+.11*j,z))
            q=p+Vector((.137*s,.102,.089))
            tube(p,q,.044,tint,8)
            tube(q,q+Vector((.017*s,.013,.012)),.049,vent,8)

def barrel(x,y,z,rows,slope=.045):
    yy=y
    for stop,r,c in rows:
        tube((x,yy,z+(yy-y)*slope),(x,stop,z+(stop-y)*slope),r,c,12)
        yy=stop
    tube((x,yy,z+(yy-y)*slope),(x,yy+.008,z+(yy-y+.008)*slope),rows[-1][1]*.7,pitch,12)

def bumper(paint,rear_y=-1.991,top=.77):
    for s in both:
        box((.738*s,rear_y,top),(.245,.031,.101),paint)
        box((.749*s,rear_y-.022,top),(.173,.045,.066),red)
        box((.827*s,rear_y-.026,top),(.049,.049,.067),amber)

def ztz99a(col):
    b,d,l,t=cn
    body=Part('SM_ZTZ99A')
    wheels=tracks(6,.765,.8,b,d,l,False,[b,t,d,b,t,b])
    side(0,1.4,[(-1.91,.25),(1.68,.25),(2.,.59),(1.94,.677),(.94,.851),(-1.94,.851)],d)
    box((0,-.36,.775),(1.872,3.076,.176),b)
    side(0,1.226,[(.75,.807),(1.974,.599),(2.038,.672),(.881,.902)],b)
    for j,c in enumerate((d,b,t,b,d,d,b)):
        box((-.517+j*.172,1.55,.783),(.166,.904,.033),c,tilt=-.195)
    for s in both:
        grills(s*.43,-1.596,.881,.69,.455,b,d)
        box((s*.828,.027,.852),(.305,3.53,.083),b)
        for j in range(6):
            y=-1.829+j*.608
            side(.992*s,.076,[(y,.47),(y+.284,.354),(y+.597,.487),(y+.597,.843),(y,.843)],b)
            camo_plate(1.033*s,y+.298,.657,.595,.363,j%3==1)
            box((1.039*s,y+.089,.785),(.024,.055,.046),d)
            box((.845*s,y+.232,.904),(.219,.446,.03),[t,b,d,b,t,b][j])
        side(.798*s,.436,[(1.515,.74),(1.83,.592),(1.981,.51),(2.004,.628),(1.93,.784),(1.844,.854),(1.604,.887)],b)
        box((.798*s,1.94,.543),(.417,.04,.16),rubber,tilt=.26)
        for j in range(3):box((s*(.624+j*.126),2.009,.62),(.041,.037,.104),d)
    light_pair(.618,1.812,.822,d)
    bumper(d,top=.728)
    hatch(0,1.118,.876,.183,d,b,l)
    turret=Part('Turret',(0,-.114,.902))
    disc(0,-.114,.918,.62,.124,vent,18)
    # Low cheek modules with pointed glacis, vertical rear storage and elevated optics.
    profile([(.936,ring(.665,.767,-1.029,.156,.087)),(1.106,ring(.746,.839,-1.029,.165,.129)),
             (1.393,ring(.669,.438,-.93,.135,.13))],b)
    box((0,-1.064,1.204),(1.633,.442,.397),d)
    for s in both:
        side(.511*s,.58,[(.118,.969),(.768,.995),(1.06,1.242),(.658,1.314),(.263,1.406),(.097,1.405)],b)
        for j,c in enumerate((b,d,b,t)):
            box((s*(.298+.141*j),.881,1.096),(.133,.386,.037),c,tilt=.70)
            box((s*(.298+.141*j),.652,1.338),(.135,.734,.024),[d,b,t,b][j],tilt=-.205)
        box((.769*s,-.823,1.205),(.247,1.086,.394),b)
        for k in range(3):
            y=-1.183+.355*k
            box((.886*s,y,1.205),(.061,.346,.38),b)
            camo_plate(.92*s,y,1.204,.346,.37,k==1)
            box((.769*s,y,1.411),(.29,.346,.021),[t,d,b][k])
        marking(.808*s,.465,1.205,.165)
        aerial(s*.615,-1.119,1.405,.529,d)
        disc(.67*s,-.016,1.42,.071,.098,d,8)
    round_tubes(.722,-.238,1.106,d,4)
    hatch(.315,-.193,1.432,.213,d,b,l)
    hatch(-.31,-.219,1.421,.206,d,b,t)
    sight(-.371,.253,1.412,.19,.147,d)
    sight(.246,.17,1.402,.214,.199,b)
    disc(-.462,-.756,1.521,.121,.225,d,10,.093)
    sight(-.462,-.756,1.598,.224,.231,b)
    for j in range(2):box((.273,-.713+j*.127,1.433),(.31,.111,.054),d)
    gun=Part('Gun',(0,.724,1.203))
    box((0,.729,1.215),(.368,.301,.244),d)
    barrel(0,.829,1.202,[(.972,.139,vent),(1.091,.104,b),(1.497,.076,d),(1.74,.076,t),
       (1.985,.076,b),(2.024,.101,d),(2.347,.094,b),(2.381,.101,d),(2.602,.065,d),
       (2.847,.065,b),(3.073,.065,t),(3.321,.065,b),(3.38,.072,vent)])
    return mount_parts(col,body,wheels,turret,gun)

def zbd04a(col):
    b,d,l,t=cn
    body=Part('SM_ZBD04A')
    wheels=tracks(6,.692,.82,b,d,l,False,[b,t,t,d,t,b])
    side(0,1.407,[(-1.953,.249),(1.583,.249),(2.082,.828),(.407,1.138),(-1.958,1.138)],d)
    side(0,1.792,[(-1.974,.736),(1.932,.736),(2.053,.871),(.472,1.173),(-1.974,1.173)],b)
    for j,c in enumerate((b,d,b,t,b,d,b,t)):
        x=-.683+.194*j
        box((x,1.815,.567),(.188,.759,.034),c,tilt=.861)
        box((x,1.238,1.042),(.188,1.518,.027),[d,b,t,b,b,d,b,t][j],tilt=-.186)
    for s in both:
        for j in range(6):
            y=-1.803+j*.602
            side(.911*s,.074,[(y,.426),(y+.083,.481),(y+.199,.523),(y+.392,.523),(y+.5,.481),
                 (y+.594,.426),(y+.594,.769),(y,.769)],b)
            box((.955*s,y+.245,.656),(.022,.037,.142),l,tilt=-.95)
            if j<4:
                box((.906*s,y+.294,.973),(.069,.579,.391),b)
                camo_plate(.944*s,y+.294,.976,.566,.373,(j+int(s))%3==0)
                for dy in (.054,.526):
                    for dz in (.838,1.116):
                        tube((.948*s,y+dy,dz),(.963*s,y+dy,dz),.025,d,6)
        marking(.967*s,-.285,.98,.173)
        box((s*.401,-1.554,1.199),(.67,.57,.064),l)
        box((s*.401,-1.554,1.237),(.619,.52,.032),b)
        box((s*.401,-1.694,1.265),(.187,.035,.035),d)
        for dy in (.927,1.325):
            z=1.299-dy*.182
            box((s*.763,dy,z),(.131,.054,.067),d)
        tube((s*.804,1.742,.993),(s*.967,1.578,1.243),.016,d,6)
        box((s*.966,1.578,1.251),(.131,.047,.155),b)
        box((s*.966,1.609,1.251),(.105,.022,.129),glass)
        box((s*.29,-1.989,.719),(.469,.045,.73),d)
        box((s*.29,-2.019,.719),(.424,.033,.678),b)
    grills(-.37,.985,1.095,.504,.732,b,d,-.19)
    hatch(.348,.85,1.133,.193,d,b,t)
    bumper(d,top=.897)
    for i in range(4):
        box((-.532+i*.352,1.884,.931),(.297,.259,.04),'6A8389',tilt=-.184)
    turret=Part('Turret',(0,-.336,1.191))
    disc(0,-.336,1.199,.558,.127,d,18)
    profile([(1.224,ring(.592,.319,-.949,.185,.046)),(1.275,ring(.646,.367,-1.055,.179,.11)),
             (1.567,ring(.541,.217,-.959,.171,.117))],b)
    for s in both:
        side(.34*s,.292,[(.122,1.263),(.476,1.252),(.201,1.568),(.064,1.568)],b)
        # Basket wraps the aft corners with exposed vertical stays.
        rail=[(s*x,y) for x,y in ((.568,-.481),(.731,-.609),(.734,-1.012),(.511,-1.222),(.094,-1.222))]
        for k,(x,y) in enumerate(rail):
            box((x,y,1.405),(.022,.022,.327),d)
            if k>0:
                for z in (1.263,1.423,1.559):tube((*rail[k-1],z),(x,y,z),.015,d,6)
        box((.54*s,-.791,1.376),(.238,.46,.203),t if s>0 else d)
        aerial(s*.454,-.877,1.565,.718,d)
    round_tubes(.544,-.433,1.355,d,4)
    hatch(-.265,-.535,1.589,.165,d,b,l)
    hatch(.252,-.53,1.588,.167,d,b,t)
    sight(-.347,-.089,1.561,.173,.205,d)
    sight(.295,-.055,1.561,.192,.174,b)
    gun=Part('Gun',(0,.242,1.404))
    box((0,.28,1.407),(.344,.251,.239),d)
    barrel(-.051,.345,1.41,[(.52,.097,b),(.783,.068,d),(1.03,.068,b),(1.279,.068,t),(1.813,.068,b),(2.092,.068,t),(2.145,.077,vent)],.115)
    barrel(.112,.361,1.404,[(.551,.049,d),(1.819,.032,vent),(1.992,.043,d)],.115)
    box((.02,1.813,1.574),(.227,.038,.133),b,tilt=.12)
    return mount_parts(col,body,wheels,turret,gun)

def t90m(col):
    b,d,l,t=ru
    body=Part('SM_T90M')
    wheels=tracks(6,.743,.791,b,d,l,False)
    side(0,1.449,[(-1.894,.271),(1.631,.271),(1.973,.578),(1.972,.655),(.914,.864),(-1.928,.864)],b)
    for s in both:
        box((s*.815,.122,.732),(.393,3.464,.197),d)
        side(.796*s,.466,[(1.559,.574),(2.024,.491),(2.05,.642),(1.832,.811),(1.57,.811)],b)
        for k in range(6):
            y=-1.29+k*.497
            side(.977*s,.046,[(y,.521),(y+.252,.359),(y+.483,.521),(y+.483,.718),(y,.718)],t)
            for z in (.609,.777):
                box((s*1.009,y+.241,z),(.072,.475,.153),b if z>.65 else d)
            box((s*1.049,y+.092,.81),(.017,.048,.049),steel)
        box((s*.791,-1.61,.736),(.316,.62,.197),d)
        for j in range(4):box((s*.946,-1.925+j*.204,.638),(.021,.026,.515),vent)
        for j in range(6):box((s*.976,-1.641,.395+j*.088),(.023,.71,.026),b)
        grills(.412*s,-1.484,.882,.659,.597,d,vent)
    for k in range(6):
        x=-.522+.209*k
        box((x,1.441,.794),(.196,.994,.065),b,tilt=-.203)
        box((x,1.772,.751),(.173,.025,.023),d,tilt=-.2)
    light_pair(.53,1.678,.829,d)
    bumper(d,top=.695)
    turret=Part('Turret',(0,.047,.898))
    disc(0,.047,.898,.646,.151,d,18)
    disc(0,.047,1.127,.806,.366,b,12,.649)
    box((0,-.798,1.119),(1.295,.699,.313),b)
    # Each face is an independent wedge. The shadow line stays continuous around the turret.
    for s in both:
        for j in range(5):
            ang=.372+j*.291
            x,y=.822*s*sin(ang),.036+.822*cos(ang)
            box((x,y,1.167),(.277,.401,.115),t if j==0 else b,tilt=-.403,turn=-s*ang)
            box((x,y,1.043),(.276,.349,.089),d,tilt=.427,turn=-s*ang)
        box((s*.744,-.612,1.125),(.224,.64,.273),t)
        for j in range(5):box((s*.774,-.87+j*.156,1.262),(.19,.13,.038),b)
        for j in range(4):box((s*.823,-.809-j*.16,1.149),(.027,.028,.338),vent)
        for j in range(5):
            z=.987+j*.08
            box((s*.843,-1.066,z),(.021,.522,.026),d)
            box((s*.415,-1.326,z),(.834,.021,.026),d)
        for x in (.408,.058):box((s*x,-1.33,1.146),(.027,.027,.342),d)
        aerial(s*.488,-.921,1.287,.478,d)
    round_tubes(.68,-.4,1.28,d,3)
    hatch(-.267,-.183,1.335,.213,d,b,l)
    disc(.308,-.217,1.388,.192,.201,b,12)
    sight(.295,-.22,1.485,.215,.175,d)
    sight(-.381,.289,1.301,.219,.156,b)
    box((.261,.192,1.415),(.221,.348,.133),d,tilt=-.226)
    tube((.261,.169,1.485),(.261,.601,1.564),.022,vent,7)
    box((-.054,-.737,1.313),(.41,.335,.106),d)
    gun=Part('Gun',(0,.766,1.103))
    box((0,.794,1.1),(.293,.263,.241),vent)
    barrel(0,.871,1.113,[(1.123,.093,d),(1.847,.074,b),(1.886,.103,vent),(2.223,.095,d),
        (2.261,.101,vent),(2.811,.066,b),(2.853,.078,d),(3.304,.063,b),(3.364,.074,vent)],.046)
    return mount_parts(col,body,wheels,turret,gun)

def bmp3(col):
    b,d,l,t=ir
    body=Part('SM_BMP3')
    wheels=tracks(6,.694,.766,b,d,l,False,[b,d,t,b,d,t])
    side(0,1.415,[(-1.925,.271),(1.756,.271),(2.079,.837),(1.003,1.057),(-1.939,1.057)],b)
    side(0,1.762,[(-1.964,.711),(1.855,.711),(2.067,.847),(1.042,1.071),(-1.945,1.071)],b)
    # Canvas rolls, fenders and recessed crew doors distinguish the amphibious silhouette.
    for s in both:
        side(.782*s,.368,[(-1.964,.609),(1.962,.609),(1.961,.698),(1.692,.769),(-1.705,.769),(-1.981,.68)],l)
        for j in range(11):box((.943*s,-1.655+j*.335,.695),(.048,.051,.162),b)
        for k in range(4):
            y=-1.858+.792*k
            side(.886*s,.018,[(y,.763),(y+.245,.763),(y+.461,1.052),(y+.227,1.052)],d if k%2 else t)
            box((s*.894,y+.63,1.046),(.023,.069,.078),d)
        for dy in (-1.498,-.655):
            box((s*.71,dy,1.142),(.132,.052,.139),vent)
        for y,c in [(-1.839,d),(-1.605,t),(-.946,d),(-.697,l),(-.436,b)]:
            tube((s*.693,y,1.222),(s*.693,y+(.673 if y==-1.605 else .261),1.222),.089,c,10)
        for dy in (-1.691,-.688):
            tube((s*.693,dy,1.222),(s*.693,dy+.054,1.222),.094,vent,10)
        hatch(s*.433,.989,1.078,.173,d,b,l)
        box((s*.677,1.546,1.001),(.226,.359,.075),d,tilt=-.204)
        tube((s*.676,1.577,1.014),(s*.676,1.983,.955),.036,vent,8)
        box((s*.308,-1.625,1.093),(.542,.59,.059),l)
        box((s*.308,-1.625,1.131),(.491,.55,.04),b)
        box((s*.308,-1.978,.729),(.525,.074,.694),d)
        box((s*.308,-2.018,.729),(.457,.049,.621),b)
    for i,x in enumerate((-.372,.205)):
        box((x,1.544,.991),(.289,.963,.031),t if i==1 else d,tilt=-.201,turn=.072)
    hatch(0,.989,1.082,.197,d,b,l)
    light_pair(.39,1.962,.979,d)
    bumper(vent,top=.824)
    turret=Part('Turret',(0,-.193,1.087))
    disc(0,-.193,1.103,.592,.128,d,18)
    disc(0,-.193,1.267,.626,.279,b,16,.453)
    for s in both:
        aerial(.475*s,-.407,1.302,.733,d)
        hatch(s*.196,-.267,1.414,.177,d,b,l)
    round_tubes(.489,-.39,1.257,d,3)
    tube((-.235,.169,1.471),(-.235,.302,1.489),.129,d,12)
    tube((-.235,.299,1.489),(-.235,.322,1.493),.081,glass,12)
    tube((-.235,.321,1.493),(-.235,.33,1.495),.058,ice,12)
    sight(.25,.092,1.411,.177,.13,d)
    gun=Part('Gun',(0,.264,1.275))
    box((0,.313,1.277),(.377,.239,.208),d)
    barrel(-.045,.39,1.277,[(.665,.091,vent),(1.356,.07,b),(1.49,.072,d),(1.938,.068,b),(2.039,.071,vent)],.088)
    barrel(.101,.392,1.282,[(.566,.054,d),(1.724,.032,vent),(1.831,.038,d)],.088)
    box((.036,1.734,1.394),(.216,.042,.144),d,tilt=.088)
    return mount_parts(col,body,wheels,turret,gun)

for key,builder,position in [
  ('chn-tank',ztz99a,(-3.3,1.51,0)),('chn-ifv',zbd04a,(-.06,3.09,0)),
  ('rus-tank',t90m,(-.11,-3.14,0)),('rus-ifv',bmp3,(3.08,-1.49,0))]:
    a.export(key,builder,position)
a.stage()
a.scene.camera.data.ortho_scale=12.8
a.scene.render.resolution_x=1320
a.scene.render.resolution_y=1030
a.scene.render.filepath='//ground-preview.png'
bpy.ops.wm.save_as_mainfile(filepath=str(a.ART/'ground.blend'),compress=True)
if '--preview' in sys.argv:
    a.scene.render.filepath=str(Path(sys.argv[sys.argv.index('--preview')+1]).resolve())
    bpy.ops.render.render(write_still=True)
