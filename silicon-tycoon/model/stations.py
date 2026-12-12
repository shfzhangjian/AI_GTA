"""Eight front-end workstation models for the Silicon Tycoon production view.
Rebuild the GLBs and the editable library with Blender -b -P model/stations.py.
"""
import runpy
from pathlib import Path
from contextlib import contextmanager
from mathutils import Matrix
library=runpy.run_path(str(Path(__file__).with_name('fab.py')))
globals().update({k:v for k,v in library.items() if not k.startswith('_')})

for key,h in {
    'slate':'38526A','trim':'10D1E9','black':'0B2138','bright':'18E4FA',
    'led':'CCFFFF','mint':'4FFBA9','bulk':'D8EAF4','gold':'FFF38D',
    'violet':'7955EC','violetD':'433790','lilac':'B780EE','pink':'FB62C8',
    'coral':'FF7551','amber':'FF9B32','copper':'AE4727','orangeD':'DF560E',
    'cyanD':'006979','cyan':'04BBD0','rf':'26B2FA','foam':'8FF3FD',
    'red':'DB3035','lava':'FF6435','hot':'FFD449','amberD':'B15312'
}.items():
    m=materials['white'].copy()
    m.name=key
    m.diffuse_color=(*(linear(h[i:i+2]) for i in (0,2,4)),1)
    m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=m.diffuse_color
    materials[key]=m

@contextmanager
def local(x,y,z,rx=0,ry=0,rz=0,scale=1):
    """Apply an isolated local transform to generated triangles."""
    starts={key:len(v[0]) for key,v in meshdata.items()}
    yield
    r=Matrix.Rotation(rz,3,'Z')@Matrix.Rotation(ry,3,'Y')@Matrix.Rotation(rx,3,'X')
    offset=Vector((x,y,z))
    for key,(vs,*_) in meshdata.items():
        for i in range(starts.get(key,0),len(vs)):
            vs[i]=offset+r@(Vector(vs[i])*scale)

def ring(m,x,y,z,r,ri,h,n=28):
    a=tau/n
    sections=[[(x+cos(i*a)*d,y+sin(i*a)*d,k) for i in range(n)] for d,k in [(r,z-h*.5),(r,z+h*.5),(ri,z+h*.5),(ri,z-h*.5)]]
    for i in range(4):
        add(m,sections[i]+sections[(i+1)%4],[(j,(j+1)%n,(j+1)%n+n,j+n) for j in range(n)],i%2==0)
def bolts(x,y,z,r,n=8,d=.041,m='steel'):
    for j in range(n):
        a=tau*j/n+.19
        cyl(m,x+cos(a)*r,y+sin(a)*r,z,d,.049,6)

def beveled(m,x,y,z,w,d,h,b=.15):
    rings=[]
    for k in (-1,1):
        rings+=[[(x+w/2-b,y-d/2,z+h*k/2),(x+w/2,y-d/2+b,z+h*k/2),
            (x+w/2,y+d/2-b,z+h*k/2),(x+w/2-b,y+d/2,z+h*k/2),
            (x-w/2+b,y+d/2,z+h*k/2),(x-w/2,y+d/2-b,z+h*k/2),
            (x-w/2,y-d/2+b,z+h*k/2),(x-w/2+b,y-d/2,z+h*k/2)]]
    add(m,rings[0]+rings[1],[tuple(range(7,-1,-1)),tuple(range(8,16))]+[(i,(i+1)%8,(i+1)%8+8,i+8) for i in range(8)])

def slab():
    beveled('black',0,0,.101,5.776,3.78,.202,.27)
    beveled('trim',0,0,.131,5.80,3.80,.052,.273)
    beveled('slate',0,0,.199,5.794,3.795,.082,.273)
    for i in (-1,1):
        B('zinc',2.69*i,.01,.243,.041,2.981,.006)
        B('zinc',2.446*i,1.49,.243,.529,.041,.006)
        B('zinc',2.46*i,-1.49,.243,.499,.041,.006)
        B('black',2.148*i,-1.89,.067,.576,.019,.063)
        for j in range(5):
            B('yellow',2.02*i+(j-2)*.174,-1.675,.246,.087,.211,.012,0,-.55)
    for i in range(4):
        B('aqua',-.304+i*.203,-1.699,.249,.079,.153,.015,0,-.528)
    for t in (-1,1):
        for v in (-1,1):
            cyl('silver',2.513*t,1.613*v,.247,.071,.014,12)
            cyl('steel',2.513*t,1.613*v,.262,.034,.017,6)

def lamp(x,y,z):
    cyl('dark',x,y,z+.021,.115,.072,12)
    cyl('steel',x,y,z+.124,.04,.211,10)
    cyl('black',x,y,z+.324,.079,.288,12)
    for i,m in enumerate(['red','hot','mint']):cyl(m,x,y,z+.239+i*.12,.081,.102,12)
    cyl('white',x,y,z+.549,.079,.035,12)

def display(x,y,z,s=1,color='bright',keys=True):
    with local(x,y,z,scale=s):
        B('black',0,0,0,.888,.112,.647,.034)
        B('pane',0,-.054,.011,.786,.033,.513,.011)
        B('ink',0,-.074,-.033,.743,.018,.382)
        B(color,0,-.076,.201,.737,.021,.068)
        for i in range(4):
            B('sky',-.177,-.088,.083-i*.077,.276,.012,.037)
            B(color,.058+i*.076,-.091,-.084+i*.018,.051,.016,.131+i*.036)
        B('mint',.311,-.066,-.282,.069,.021,.016)
        if keys:
            B('grey',0,-.118,-.37,.784,.357,.08,.015)
            B('ink',0,-.14,-.324,.597,.229,.024,.005)
            for i in range(3):
                B('steel',0,-.208+i*.068,-.311,.574,.025,.009)

def cassette(x,y,z,s=1,m='amber'):
    with local(x,y,z,scale=s):
        B('dark',0,0,.056,.802,.702,.115,.023)
        B(m,0,0,.361,.707,.59,.613,.078)
        B('orangeD',0,-.287,.354,.599,.108,.543,.043)
        B('amber',0,-.342,.348,.426,.034,.404,.014)
        B('white',0,-.362,.392,.334,.027,.136)
        B('ink',0,-.379,.399,.243,.016,.071)
        B('black',0,0,.697,.431,.291,.081,.021)
        for t in (-1,1):
            B('yellow',.348*t,0,.412,.075,.28,.162,.021)
            for i in range(3):B('orangeD',.353*t,0,.139+i*.064,.025,.353,.026)

def wafer(x,y,z,r):
    cyl('steel',x,y,z-.023,r,.041,32)
    cyl('silver',x,y,z,r,.014,32)
    cyl('pv',x,y,z+.013,r*.972,.018,32)
    colors=['sky','bright','aqua','rf','blue','cobalt','violetD','violet','lilac','pink','coral','amber','hot','mint']
    for i in range(-6,7):
        for j in range(-6,7):
            if (abs(i)+.43)**2+(abs(j)+.43)**2>6.45**2:continue
            k=round(i*.475+j*.911)+6
            v=.149*r
            c=colors[k%len(colors)]
            quad=[(x+v*(i+u*.446),y+v*(j+w*.446),z+.024) for u,w in ((-1,-1),(1,-1),(1,1),(-1,1))]
            add(c,quad,[(0,1,2,3)])

def panel_door(x,y,z,w,h,side=False,vent=True):
    with local(x,y,z,rz=pi*.5 if side else 0):
        B('grey',0,0,0,w,.042,h,.014)
        B('white',0,-.017,0,w-.056,.049,h-.055,.021)
        B('steel',0,-.052,h*.321,.388*w,.029,.064)
        if vent:
            for k in range(3):B('grey',0,-.049,h*(-.314+.101*k),.656*w,.017,h*.045)
def grille(x,y,z,w,h,side=False):
    with local(x,y,z,rz=pi*.5 if side else 0):
        B('steel',0,0,0,w,.051,h,.022)
        n=max(3,int(h/.096))
        for k in range(n):
            B('bone',0,-.024,(k+.5-n*.5)*h/n,w-.092,.038,.485*h/n)
def rear_module(x,y,z,w,h,angle=pi):
    with local(x,y,z,rz=angle):
        panel_door(0,0,0,w,h,False,False)
        grille(.012,-.052,-h*.118,.837*w,.471*h)

def coupling(x,y,z,m='amber'):
    with local(x,y,z,rx=-pi*.5):
        cyl('dark',0,0,.036,.092,.071,12)
        cyl(m,0,0,.081,.074,.039,12)
        cyl('black',0,0,.116,.045,.037,12)

def base(x,y,w,d,h,n=3,m='teal'):
    # Cabinet below the work plane at height h.
    B('black',x,y,.36,w-.147,d-.147,.237,.045)
    B('bone',x,y,.5*(h+.275),w-.081,d-.081,h-.56,.049)
    B(m,x,y,h-.172,w-.019,d-.024,.173,.034)
    B('pearl',x,y,h-.048,w,d,.092,.021)
    for j in range(n):
        u=x+(j+.5-n/2)*(w-.133)/n
        panel_door(u,y-.5*d+.039,.5*(.202+h),(w-.158)/n-.028,h-.751,False,j%2==0)
    grille(x+w/2-.03,y,.5*(.218+h),d*.617,h-.833,True)
    rear=y+.5*d-.047
    z=.5*(.207+h)
    with local(x,rear,z,rz=pi):
        if w>2:
            for i in range(2):
                grille(.166*w+.278*i,-.015,0,.239,h-.83)
            B('steel',-.288*w,-.013,0,w*.256,.043,h-.842,.016)
        else:grille(0,-.014,0,w*.69,h-.833)
    if w>2:
        for j in range(3): coupling(x+.284*w+(j-1)*.241,rear+.04,z,['orange','aqua','silver'][j])
    with local(x-w*.5+.043,y,z,rz=-pi*.5):
        grille(0,0,0,d*.693,h-.811)
def spout(x,y,z,w,d,h):
    pipe('zinc',.064,[(x,y,z),(x,y,z+h),(x+w,y+d,z+h),(x+w,y+d,z+h-.195)],.173,10)
    cyl('aqua',x+w,y+d,z+h-.163,.079,.121,10)
    cyl('dark',x,y,z+.068,.124,.138,12)

def wash():
    # Wet bench, DI-water baths, cassette lift and overhead transfer rail.
    base(-.116,.05,4.735,2.684,1.26,4,'blue')
    B('ink',-.154,.343,1.265,4.539,1.941,.046,.022)
    for i in range(3):
        x=-1.672+1.498*i
        B('grey',x,-.133,1.343,1.447,1.934,.139,.049)
        B('glass',x,-.133,1.405,1.276,1.788,.042,.018)
        B('rf',x,-.133,1.431,1.15,1.64,.031,.011)
        for s in (-1,1):
            B('white',x+s*.667,-.128,1.461,.103,1.952,.104,.031)
            B('pearl',x,-.128+s*.931,1.461,1.304,.096,.104,.031)
        for k in range(2):
            B('foam',x-.356+k*.311,-.785+k*.113,1.452,.318,.052,.009,0,.474)
        spout(x-.309,.983,1.253,.387,-.827,.856)
        if i<2:
            h=1.548+.556*i
            for j in range(5):
                with local(x,-.509+j*.194,h,rx=pi/2):
                    if j==0:wafer(0,0,0,.453)
                    else:
                        cyl('silver',0,0,0,.452,.043,24)
                        cyl('pane',0,0,.023,.434,.021,24)
            for t in (-1,1):
                B('amber',x+t*.415,-.13,h-.194,.104,1.131,.201,.021)
                B('tangerine',x,-.13+t*.513,h-.225,.935,.097,.101,.021)
    # Gantry with two separately guided rails.
    for s in (-1,1):
        x=-.125+2.143*s
        B('blue',x,1.105,2.228,.372,.539,1.883,.054)
        B('white',x,1.036,2.198,.275,.593,1.734,.041)
        B('dark',x,.716,2.348,.153,.067,1.321)
    B('pearl',-.116,.943,3.072,4.683,.634,.411,.052)
    B('ink',-.116,.601,3.088,4.411,.071,.237,.031)
    B('bright',-.116,.561,3.091,4.22,.034,.085)
    for x in (-.595,.252):
        B('zinc',x,.258,3.157,.108,1.341,.18,.021)
        B('teal',x,-.1,2.608,.062,.183,1.331,.023)
        B('silver',x,-.099,2.144,.081,.205,.452,.024)
    B('blue',-.172,.312,3.223,1.197,1.429,.278,.05)
    B('white',-.172,.303,3.363,1.086,1.224,.112,.031)
    for t in range(6): B('grey',-.168,-.091+t*.13,3.431,.742,.04,.029)
    B('white',2.305,-.516,.872,.509,1.359,1.154,.071)
    B('blue',2.303,-.511,1.418,.512,1.377,.221,.035)
    B('steel',2.281,-1.096,1.918,.129,.149,.864)
    B('zinc',2.281,-1.103,2.124,.251,.256,.189,.02)
    display(2.159,-1.196,2.124,.895)
    lamp(1.966,1.034,3.282)
    # Return lines on the service aisle.
    for i in range(2):
        x=-2.302+.202*i
        z=3.012+.134*i
        pipe('zinc' if i==0 else 'aqua',.057,[(x,1.239,1.11),(x,1.583,1.11),(x,1.583,z),(1.164,1.583,z),(1.164,1.231,z)],.136)
        for u in (-1.413,.695): B('steel',u,1.575,z,.087,.151,.158,.022)
    for u in (-1.676,-.166,1.335):
        pipe('silver',.064,[(u,1.127,1.491),(u,1.595,1.491),(u,1.595,1.021),(u,1.244,1.021)],.098)
    grille(2.564,-.517,.862,.876,.54,True)

def film():
    # Compact deposition reactor, manifold skid and load lock.
    base(-.665,.09,3.523,2.798,1.118,3)
    x=-.229
    y=.128
    cyl('steel',x,y,1.211,1.209,.183,28)
    turn('silver',x,y,[(1.292,1.128),(1.443,1.126),(1.571,.983),(2.397,.983),(2.504,1.053),(2.619,1.053)],32)
    cyl('cyanD',x,y,1.793,1.006,.371,32)
    cyl('aqua',x,y,2.055,1.006,.101,32)
    cyl('dark',x,y,2.637,1.085,.084,32)
    cyl('pearl',x,y,2.737,1.129,.142,32)
    bolts(x,y,2.836,1.025,12,.049)
    turn('white',x,y,[(2.793,.894),(2.93,.851),(3.042,.723),(3.134,.515),(3.199,.219)],32)
    cyl('steel',x,y,3.227,.263,.125)
    for i in (-1,0,1):
        pipe('zinc' if i!=0 else 'teal',.087,[(x,y+i*.163,3.284),(x,y+i*.163,3.597),(-1.885,y+i*.163,3.597),(-1.885,y+i*.163,2.105)],.171)
    for i in (-1,1):
        t=-.733+i*.761
        with local(x+.984*cos(t),y+.984*sin(t),2.12,rx=pi/2,rz=t+pi/2):
            cyl('steel',0,0,.044,.31,.199,20)
            cyl('bone',0,0,.158,.347,.091,24)
            ring('dark',0,0,.226,.249,.192,.045)
            cyl('amber',0,0,.22,.204,.029)
            cyl('yellow',0,0,.237,.128,.018)
            bolts(0,0,.213,.285,6,.023)
    # Gas cabinet, insulated service pipes, external gauges.
    B('teal',-1.883,.203,1.994,.936,2.297,1.758,.056)
    B('white',-1.883,.217,2.817,.996,2.334,.185,.046)
    B('glass',-1.883,-.951,2.177,.776,.079,.921,.035)
    for i in range(3):
        u=-2.136+i*.247
        B('bright',u,-.998,2.003,.096,.038,.403)
        with local(u,-.972,2.391,rx=pi/2):
            cyl('white',0,0,.055,.097,.063,12)
            B('dark',0,0,.096,.142,.027,.029,0,i*.513)
    grille(-1.876,-.963,1.427,.736,.392)
    base(1.821,.111,1.37,2.225,1.357,1,'cyan')
    B('steel',1.336,.258,1.827,1.31,1.304,.725,.123)
    B('white',1.879,.302,1.931,1.199,1.099,1.204,.064)
    B('glass',1.879,-.247,1.819,1.02,.091,.744,.038)
    B('teal',1.879,.302,2.395,1.211,1.118,.159,.036)
    B('dark',1.879,-.641,1.424,1.005,1.214,.161,.035)
    cassette(1.886,-.821,1.509)
    lamp(2.292,.633,2.51)
    rear_module(-2.335,.192,1.98,1.899,1.184,-pi/2)
    rear_module(1.849,.851,1.981,.928,.697)
    for i in range(2):
        z=1.772+i*.39
        pipe('zinc' if i==0 else 'aqua',.078,[(-2.031,1.212,z),(-2.031,1.595,z),(-.221,1.595,z),(-.221,1.018,z)],.157)
    B('grey',-1.59,1.596,1.961,.097,.228,.661,.016)
    B('steel',.949,-1.004,1.087,.1,.136,1.401)
    B('steel',.924,-.976,1.668,.157,.387,.127,.018)
    display(.853,-1.166,1.625,.911)
    for i in range(2):
        z=.699+i*.171
        pipe('silver',.061,[(.686,-.638,z),(.954,-.636,z),(.954,.761,z),(1.267,.761,z)],.099)

def litho():
    # Two-stage scanner housing with high-contrast service stripe.
    x=-.585
    B('dark',x,.279,.407,3.786,2.55,.331,.063)
    B('bone',x,.279,1.061,3.894,2.662,1.063,.082)
    B('ink',x,.279,1.912,3.755,2.562,.835,.049)
    B('teal',x,.279,2.347,3.905,2.689,.21,.036)
    B('white',x,.279,2.886,3.909,2.704,.973,.077)
    B('pearl',x,.279,3.354,3.977,2.768,.212,.041)
    B('bright',x,-1.078,2.477,3.807,.063,.084)
    for i in range(3):
        u=x-1.236+i*1.236
        panel_door(u,-1.047,.983,1.157,.845)
        B('glass',u,-1.033,1.916,1.127,.077,.641,.039)
        B('pane',u,-1.082,1.951,.968,.064,.409,.029)
        B('amber',u,-1.124,2.066,.921,.054,.073)
        B('teal',u,-1.245,1.388,1.083,.713,.174,.038)
        B('steel',u,-1.269,1.481,1.115,.764,.109,.031)
        if i==1:wafer(u,-1.335,1.578,.391)
        else:cassette(u,-1.307,1.536,.891)
    B('aqua',-2.019,-1.091,2.903,.122,.059,.518)
    label('LITHO','ink',-.554,-1.107,2.899,2.373,.406)
    for u in (-1.539,.267):
        B('zinc',u,.304,3.479,1.718,2.277,.074,.021)
        B('white',u,.301,3.521,1.621,2.203,.061,.024)
        for i in range(5):
            B('steel',u,-.549+i*.119,3.562,1.229,.057,.02)
        fan(u,.674,3.55,1.042)
    # Developer cabinet, control screen and two linked vent hoses.
    B('dark',1.935,.183,.39,1.261,2.611,.301,.041)
    B('white',1.941,.183,1.612,1.237,2.531,2.318,.067)
    B('teal',1.94,.183,2.395,1.263,2.546,.292,.049)
    B('bone',1.94,.182,2.735,1.307,2.606,.165,.024)
    B('dark',1.934,-1.091,1.623,.893,.067,1.288,.027)
    B('steel',1.936,-1.084,1.778,.227,.288,.145,.017)
    display(1.933,-1.185,1.776,1.117)
    panel_door(1.935,-1.086,.834,.97,.608)
    for i in range(2):
        grille(2.557,-.427+i*1.205,1.442,1.035,1.404,True)
        y=.37+i*.474
        pipe('silver',.122,[(1.204,y,3.038),(1.935,y,3.038),(1.935,y,2.705)],.181)
    lamp(2.274,-.773,2.802)
    for i in range(3):
        u=x+(i-1)*1.216
        rear_module(u,1.603,1.079,1.152,.843)
        with local(u,1.632,2.896,rz=pi):grille(0,0,0,1.012,.452)
        B('steel',u,1.576,1.916,.069,.104,.659)
    rear_module(1.948,1.449,1.505,1.003,1.33)
    for y in (-.325,.939):
        rear_module(-2.53,y,1.034,1.053,.847,-pi/2)
        rear_module(-2.54,y,2.911,1.042,.568,-pi/2)
    for i in range(2):
        z=1.777+i*.225
        pipe('teal' if i==0 else 'silver',.063,[(-2.18,1.415,z),(-2.18,1.724,z),(1.722,1.724,z),(1.722,1.309,z)],.116)

def etch():
    # Plasma cluster tool with a central transfer hub, three process modules
    # and front load locks.
    base(.012,.518,4.866,1.726,1.256,4,'violetD')
    base(-.017,-.766,3.068,1.367,1.206,3,'teal')
    cyl('steel',0,0,1.627,.962,.826,8)
    cyl('teal',0,0,1.538,.976,.224,8)
    cyl('white',0,0,2.063,.997,.127,8)
    cyl('silver',0,0,2.149,.772,.072,8)
    ring('dark',0,0,2.217,.634,.552,.089)
    wafer(0,0,2.23,.529)
    for x,y,h in ((-1.743,.202,2.771),(1.735,.204,2.771),(0,1.039,3.164)):
        B('bone',x*.672,y*.696,1.694,1.127,1.063,.581,.061)
        cyl('dark',x,y,1.455,.748,.394,24)
        turn('silver',x,y,[(1.636,.763),(1.769,.715),(1.924,.649),(h-.241,.639),(h-.13,.771),(h-.04,.771)],28)
        cyl('violetD',x,y,(h+1.68)/2,.67,.263,28)
        cyl('lilac',x,y,(h+1.68)/2+.154,.669,.056,28)
        cyl('ink',x,y,h,.8,.081,28)
        cyl('pearl',x,y,h+.103,.783,.161,28)
        ring('silver',x,y,h+.211,.677,.543,.09,28)
        ring('steel',x,y,h+.232,.544,.468,.055)
        cyl('violetD',x,y,h+.228,.468,.026,28)
        ring('lilac',x,y,h+.256,.429,.356,.018)
        ring('violet',x,y,h+.245,.36,.284,.027)
        ring('pink',x,y,h+.251,.287,.221,.024)
        cyl('lilac',x,y,h+.246,.223,.021,28)
        cyl('pearl',x,y,h+.259,.144,.029,20)
        bolts(x,y,h+.221,.727,10,.036)
    for s in (-1,1):
        for i in range(2):
            u=s*(1.37+i*.343)
            pipe('zinc' if i==0 else 'violet',.082,[(s*.278,.993,2.917),(u,1.252,2.917),(u,1.252,1.842),(u,.579,1.842)],.167)
        B('steel',s*1.019,-.794,1.541,.937,.824,.773,.058)
        B('white',s*1.019,-.875,1.886,1.024,.981,.116,.031)
        B('dark',s*1.019,-1.215,1.608,.79,.077,.271,.021)
        B('bright',s*1.019,-1.265,1.612,.609,.021,.051)
    B('dark',-.133,-1.277,1.724,.133,.127,.924,.011)
    B('grey',-.134,-1.096,1.884,.113,.625,.12,.014)
    display(-.088,-1.386,1.803,1.071,'lilac',False)
    for s in (-1,1):
        for k in range(2):
            x=(2.032+k*.263)*s
            pipe('aqua' if k==0 else 'silver',.067,[(x,-.188,1.834),(x,-.863,1.834),(x,-.863,.818),(x,-.167,.818)],.122)

def implant():
    # Beamline with exposed copper coil segments and end station.
    base(0,.013,4.972,2.407,1.14,4,'cyanD')
    B('teal',-1.972,.258,1.999,1.144,2.036,1.966,.071)
    B('white',-1.958,.252,2.25,1.219,2.13,1.642,.072)
    B('dark',-1.979,.254,3.074,1.166,2.025,.13,.034)
    B('pearl',-1.988,.247,3.168,1.133,1.972,.095,.019)
    fan(-1.982,.697,3.226,.795)
    for i in range(4):
        B('zinc',-1.99,-.483+i*.115,3.222,.767,.048,.025)
    B('yellow',-1.981,-.851,2.586,1.053,.106,.363,.025)
    for i in range(4):
        B('dark',-2.284+i*.199,-.918,2.591,.104,.034,.267,0)
    grille(-1.967,-.822,1.926,.981,.837)
    # Vacuum chamber, distinctive coil and magnets.
    with local(-.031,.139,2.171,ry=pi/2):
        cyl('silver',0,0,-.092,.352,3.342,28)
        for s in (-1,1):
            cyl('dark',0,0,.916*s,.524,.137,24)
            cyl('zinc',0,0,1.147*s,.454,.388,24)
            for i in range(4):
                cyl('steel',0,0,(1.017+i*.079)*s,.48,.038,24)
        cyl('dark',0,0,0,.73,1.557,24)
        for j in range(6):
            z=-.622+.237*j
            cyl('copper',0,0,z,.766,.187,24)
            cyl('orange',0,0,z,.777,.091,24)
            cyl('amber',0,0,z+.054,.776,.029,24)
        for s in (-1,1):
            cyl('steel',0,0,.828*s,.773,.15,24)
            cyl('silver',0,0,.776*s,.803,.059,24)
    for s in (-1,1):
        B('bone',s*.852,.14,1.474,.259,1.059,.668,.044)
        B('teal',s*.852,.14,1.194,.357,1.309,.187,.027)
        pipe('dark',.084,[(s*.61,.749,2.434),(s*.61,1.117,2.434),(s*1.302,1.117,2.434),(s*1.302,1.117,1.094)],.16)
    for i in range(2):
        z=1.278+i*.19
        pipe('aqua' if i==0 else 'zinc',.067,[(-1.721,-.689,z),(-1.721,-1.076,z),(.993,-1.076,z),(.993,-.429,z)],.122)
        B('grey',-.418,-1.076,z,.083,.188,.177,.02)
    # Offset target carousel, sight glass and lower pump.
    x=1.735
    y=.01
    B('steel',x,y,1.39,1.345,1.682,.503,.063)
    cyl('white',x,y,2.119,.733,1.405,28)
    cyl('aqua',x,y,1.597,.752,.205,28)
    cyl('steel',x,y,2.787,.813,.139,28)
    cyl('bone',x,y,2.922,.737,.139,28)
    ring('zinc',x,y,3.039,.677,.494,.111)
    cyl('ink',x,y,3.024,.497,.091,28)
    cyl('cyanD',x,y,3.085,.406,.051,28)
    bolts(x,y,3.118,.586,8,.046)
    with local(x,-.608,2.19,rx=pi/2):
        cyl('silver',0,0,.037,.476,.291,24)
        ring('dark',0,0,.199,.464,.359,.101)
        wafer(0,0,.239,.345)
        bolts(0,0,.266,.41,8,.026,'white')
    B('steel',-.945,-1.187,1.459,.091,.144,.877)
    B('zinc',-.935,-1.228,1.944,.176,.16,.144,.014)
    display(-.951,-1.268,1.938,.916,'hot')
    lamp(-2.346,-.54,3.209)
    rear_module(-2.568,.234,2.239,1.695,1.23,-pi/2)
    rear_module(-1.956,1.306,2.267,.929,1.252)
    for i in range(2):
        z=1.589+.278*i
        pipe('zinc' if i==0 else 'aqua',.065,[(1.955,.434,z),(1.955,.975,z),(-1.681,.975,z),(-1.681,.76,z)],.126)

def anneal():
    # Twin tube furnace with a visible orange hot zone and extended boat.
    base(-.072,.124,4.728,2.523,1.149,4,'orangeD')
    x=-1.194
    B('grey',x,.294,2.043,2.643,2.438,1.799,.106)
    B('white',x,.271,2.216,2.716,2.564,1.617,.104)
    B('orange',x,.285,2.889,2.751,2.592,.191,.039)
    B('pearl',x,.285,3.058,2.784,2.613,.191,.044)
    for i in range(2):
        y=-.536+i*1.631
        with local(-.173,y,2.07,ry=pi/2):
            turn('white',0,0,[(.131,.752),(.804,.752),(.87,.7),(.957,.7)],32)
            cyl('steel',0,0,.348,.777,.142,28)
            cyl('red',0,0,.593,.756,.238,32)
            cyl('orange',0,0,.761,.762,.091,32)
            cyl('dark',0,0,.933,.791,.137,32)
            ring('silver',0,0,1.035,.781,.665,.091,32)
            bolts(0,0,1.092,.712,12,.033)
            ring('copper',0,0,1.015,.677,.564,.098)
            ring('lava',0,0,1.026,.586,.46,.091)
            ring('orange',0,0,1.018,.471,.398,.065)
            cyl('yellow',0,0,1.013,.418,.079,28)
            cyl('gold',0,0,1.066,.322,.046,24)
        B('steel',.601,y,1.25,.412,.994,.185,.03)
        # Heat-resistant wafer carrier.
        for s in (-1,1):
            B('zinc',1.621,y+.287*s,1.546,1.764,.101,.203,.038)
            B('pearl',1.621,y+.287*s,1.682,1.761,.051,.086,.015)
            B('grey',2.309,y+.287*s,1.367,.136,.107,.418,.017)
        n=6 if i==0 else 2
        for k in range(n):
            with local(1.061+k*.216,y,2.044,ry=pi/2):
                cyl('silver',0,0,0,.449,.066,28)
                if k!=n-1:
                    cyl('copper' if k==0 else 'pane',0,0,.036,.417,.027,24)
                else:wafer(0,0,.077,.434)
    for i in range(2):
        u=x-.711+i*1.394
        for y in (-.296,.831):
            hatch(u,y,3.162)
    B('ink',x,-1.039,2.146,2.426,.091,1.087,.071)
    for i in range(7):
        B(['red','lava','amber','hot','amber','lava','red'][i],x-.923+i*.307,-1.099,2.143,.184,.079,.847,.034)
    B('steel',-2.111,-1.26,1.341,.121,.107,.951)
    B('steel',-2.111,-1.153,1.178,.133,.327,.092)
    B('steel',-2.111,-1.244,1.725,.174,.323,.112,.019)
    display(-2.097,-1.374,1.73,1.031,'amber',False)
    lamp(-2.383,-.739,3.136)
    for i in range(2):
        rear_module(-2.547,-.294+i*1.143,2.138,1.052,1.098,-pi/2)
        z=1.694+.825*i
        pipe('silver' if i==0 else 'zinc',.079,[(-2.216,1.454,z),(-2.216,1.743,z),(-.288,1.743,z),(-.288,1.478,z)],.146)
    with local(-1.243,1.554,2.095,rz=pi):
        grille(0,0,0,1.984,.595)

def cmp():
    # Twin polished platens, dosing lines and swing-arm polishing carrier.
    base(-.051,.052,4.992,2.751,1.186,4,'aqua')
    for x in (-1.285,1.199):
        y=-.17
        cyl('steel',x,y,1.25,1.172,.125,36)
        cyl('teal',x,y,1.373,1.149,.137,36)
        cyl('silver',x,y,1.476,1.103,.079,36)
        ring('white',x,y,1.574,1.088,.948,.157,40)
        cyl('dark',x,y,1.526,.938,.063,36)
        ring('aqua',x,y,1.568,.902,.811,.054,36)
        cyl('pane',x,y,1.595,.821,.11,32)
        if x>0:wafer(x,y,1.681,.781)
        else:
            for i in range(4):ring('sky',x,y,1.663,.397+.099*i,.377+.099*i,.019,32)
        spout(x-.718,1.034,1.172,.107,-.784,1.105)
    # Robot drive, cranked arm, work head and cable loom.
    cyl('steel',-.094,.898,1.358,.53,.363)
    cyl('white',-.094,.898,1.824,.432,.644,24)
    cyl('aqua',-.094,.898,2.031,.454,.131,24)
    joints=[(-.094,.898,2.221),(.621,.558,2.969),(-1.285,-.17,2.777)]
    for i,(a,b) in enumerate(zip(joints,joints[1:])):
        pipe('white',.267-i*.041,[a,b],n=16)
        pipe('cyan',.083,[(a[0],a[1]-.22+i*.041,a[2]),(b[0],b[1]-.22+i*.041,b[2])],n=12)
    for i,(u,v,z) in enumerate(joints):
        r=.343-.041*i
        pipe('steel',r,[(u,v-.305,z),(u,v+.284,z)],n=18)
        pipe('white',r*.814,[(u,v-.356,z),(u,v-.29,z)],n=18)
        pipe('teal',r*.577,[(u,v-.382,z),(u,v-.351,z)],n=18)
    pipe('dark',.065,[(.637,.584,3.04),(.436,.493,3.525),(-.921,.035,3.271),(-1.296,-.107,2.785)],.228)
    x=-1.285
    y=-.17
    cyl('zinc',x,y,2.491,.192,.616,20)
    cyl('white',x,y,2.153,.46,.252,24)
    cyl('ink',x,y,2.026,.523,.089,24)
    cyl('yellow',x,y,1.929,.569,.121,24)
    cyl('white',x,y,1.811,.544,.135,24)
    for s in (-1,1):
        B('steel',2.194*s,1.064,1.646,.109,.099,1.032)
    display(2.098,1.037,2.276,.991,keys=False)
    lamp(-2.217,1.044,2.05)

def probe():
    # Optical alignment bridge and electrical probe station.
    base(-.493,.066,3.848,2.667,1.136,3,'teal')
    x=-.659
    y=-.314
    cyl('steel',x,y,1.214,1.145,.183,36)
    cyl('white',x,y,1.342,1.08,.133,36)
    ring('dark',x,y,1.431,1.015,.946,.085,36)
    wafer(x,y,1.452,.932)
    bolts(x,y,1.464,1.061,12,.036)
    # Probe ring, actuator columns and narrow needles.
    for a in (-.891,.355,2.718,3.783):
        u,v=cos(a),sin(a)
        cyl('grey',x+u*1.303,y+v*1.303,1.461,.115,.654,12)
        cyl('aqua',x+u*1.303,y+v*1.303,1.806,.127,.152,12)
        B('dark',x+.937*u,y+.937*v,1.94,.956,.18,.161,.027,a)
        B('white',x+.986*u,y+.986*v,2.039,.588,.217,.109,.024,a)
        pipe('yellow',.039,[(x+.528*u,y+.528*v,1.914),(x+.191*u,y+.191*v,1.52)],n=8)
    ring('steel',x,y,1.959,.614,.376,.159,28)
    ring('amber',x,y,1.893,.397,.333,.103,28)
    # Gantry and objective.
    for s in (-1,1):
        u=x+1.391*s
        B('teal',u,1.015,1.987,.38,.519,1.754,.053)
        B('bone',u,.789,2.057,.298,.196,1.629,.022)
        B('dark',u,.664,2.053,.149,.081,1.082)
    B('white',x,.972,2.958,3.21,.705,.46,.069)
    B('teal',x,.61,2.944,2.987,.07,.217,.022)
    B('bone',x,.266,3.083,.741,1.764,.426,.059)
    B('ink',x,.181,3.299,.586,1.331,.042,.018)
    B('aqua',x,.213,3.328,.451,.711,.032,.011)
    cyl('steel',x,y,2.776,.422,.419,24)
    cyl('white',x,y,2.566,.356,.177,24)
    cyl('aqua',x,y,2.433,.367,.113,24)
    cyl('black',x,y,2.314,.232,.163,20)
    cyl('bright',x,y,2.225,.192,.071,20)
    # Test electronics in a separate cabinet with rack modules.
    B('dark',2.004,.487,.423,1.097,1.803,.374,.072)
    B('white',2.004,.487,1.889,1.134,1.865,2.662,.054)
    B('cyanD',2.005,.487,2.731,1.158,1.899,.255,.044)
    B('bone',2.006,.482,3.211,1.184,1.948,.161,.043)
    B('ink',2.02,-.478,1.603,.989,.075,1.853,.034)
    for i in range(6):
        z=.886+i*.253
        B('grey',2.023,-.537,z,.858,.073,.203,.018)
        B('mint',1.731,-.582,z,.121,.026,.099)
        for j in range(4):
            B('black',1.972+j*.099,-.568,z,.047,.037,.133)
    grille(2.579,.512,1.577,1.428,1.589,True)
    pipe('dark',.113,[(-.084,1.204,3.06),(-.084,1.204,3.617),(1.67,1.204,3.617),(1.67,1.204,3.232)],.259,12)
    pipe('teal',.066,[(.183,.997,3.063),(.183,.997,3.449),(1.989,.997,3.449),(1.989,.997,3.282)],.229,10)
    lamp(2.295,-.207,3.282)
    rear_module(1.992,1.408,1.611,.949,1.652)
    with local(-.601,1.309,2.968,rz=pi):
        B('steel',0,0,0,2.634,.064,.224,.013)
        for j in range(6): B('zinc',-.939+.383*j,-.035,0,.234,.051,.137,.011)
    B('steel',1.167,-.946,1.529,.112,.138,.811)
    B('grey',1.166,-1.048,1.976,.125,.338,.152,.021)
    display(1.329,-1.134,2.217,1.157)

def build():
    stages=[wash,film,litho,etch,implant,anneal,cmp,probe]
    scene=bpy.context.scene
    for i,stage in enumerate(stages):
        slab()
        stage()
        for verts,_,_ in meshdata.values():
            assert all(abs(x)<=2.901 and abs(y)<=1.901 and -.00001<=z<=4.011 for x,y,z in verts),stage.__name__
        name='st-'+stage.__name__
        export(name,7.32*(i%4-1.5))
        for ob in bpy.data.collections[name.upper()].objects:
            ob.location.y=3.171-(i//4)*6.342
    bpy.ops.object.select_all(action='DESELECT')
    scene.view_settings.view_transform='Standard'
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            vp=area.spaces.active
            vp.shading.color_type='MATERIAL'
            vp.shading.show_cavity=True
            vp.shading.cavity_type='BOTH'
            vp.overlay.show_overlays=False
            vp.region_3d.view_rotation=Vector((.287,-.911,.806)).to_track_quat('Z','Y')
            vp.region_3d.view_location=(0,0,1.61)
            vp.region_3d.view_distance=23.88
            vp.region_3d.view_perspective='ORTHO'
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'stations.blend'),compress=True)

if __name__=='__main__': build()
