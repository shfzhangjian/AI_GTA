"""Nami, a traveler of the wind archipelago. All measurements in metres."""
import bpy, math, random
from math import sin, cos, pi, tau
from mathutils import Vector


def build(mat):
    rng = random.Random(3122)
    group = bpy.data.collections.new('NAMI  •  风之旅人')
    bpy.context.scene.collection.children.link(group)

    def link(o, parent):
        group.objects.link(o)
        o.parent = parent
        return o

    root = link(bpy.data.objects.new('Nami | placement', None), None)
    root.empty_display_size = .15
    pivot = link(bpy.data.objects.new('Nami | stance', None), root)
    pivot.empty_display_size = .1
    pivot.rotation_euler.z = math.radians(-15)
    head = link(bpy.data.objects.new('Nami | gaze', None), pivot)
    head.location = (-.03, .014, 1.529)
    head.rotation_euler = (.035, -.048, -.28)
    head.empty_display_size = .04

    def dye(label, code):
        return mat('Nami • ' + label, code)

    ink = dye('Midnight','162236')
    teal = dye('Petrol cloth','225467')
    sea = dye('Malachite','1a888c')
    jade = dye('Turquoise enamel','5cffe6')
    blue = dye('Prussian blue','223857')
    shoes = dye('Burnished leather','562f30')
    leather = dye('Cognac','a54d2a')
    saddle = dye('Hide','d5823f')
    wax = dye('Edge paint','592836')
    gold = dye('Brass','fdb347')
    gilt = dye('Polished brass','ffe98d')
    oat = dye('Canvas','ffe3a3')
    cream = dye('Silk','fff5ce')
    ochre = dye('Ocher','f19636')
    rust = dye('Clay','bc472d')
    scarlet = dye('Vermilion','fd321a')
    coral = dye('Sunset','ff6636')
    claret = dye('Lacquer red','ac1528')
    skin = dye('Caramel','c16a47')
    blush = dye('Almond','ef9961')
    hair = dye('Sable','191629')
    mid = dye('Raven','26203b')
    hi = dye('Indigo sheen','40304a')
    low = dye('Loose strands','0c1224')

    def mesh(label, vs, fs, paint, smooth=True, parent=pivot, ids=None):
        data = bpy.data.meshes.new('Nami • '+label)
        data.from_pydata(vs, [], fs)
        data.update()
        o = link(bpy.data.objects.new(label, data),parent)
        for m in (paint if isinstance(paint,(list,tuple)) else [paint]):
            data.materials.append(m)
        if smooth:
            data.polygons.foreach_set('use_smooth', [True]*len(fs))
        if ids:
            data.polygons.foreach_set('material_index', ids)
        return o

    def bevel(o, w):
        mod = o.modifiers.new('Soft edge','BEVEL')
        mod.width = w
        mod.segments = 2
        mod.limit_method='ANGLE'
        mod.harden_normals = True
        return o

    def lathe(label, rings, paint, n=16, smooth=True, parent=pivot, tilt=None, cap=True):
        # Rings as (x,y,z,rx,ry), ordered from the foot towards the crown.
        vs, fs = [], []
        for i, (x,y,z,w,d) in enumerate(rings):
            for j in range(n):
                a = tau*j/n
                vs.append((x+w*sin(a), y-d*cos(a), z+(tilt(a,i) if tilt else 0)))
                if i:
                    k = i*n+j
                    l = i*n+(j+1)%n
                    fs.append((k-n,l-n,l,k))
        if cap:
            fs += [tuple(range(n-1,-1,-1)),tuple(range((len(rings)-1)*n,len(rings)*n))]
        return mesh(label,vs,fs,paint,smooth,parent)

    def oval(label, p, r, paint, parent=pivot, rot=None, n=16):
        x,y,z = p
        rx,ry,rz = r
        rings = []
        for i in range(11):
            a = pi*(i-5)/10
            rings.append((0,0,rz*sin(a),rx*max(.005,cos(a)),ry*max(.005,cos(a))))
        obj = lathe(label,rings,paint,n,True,parent)
        obj.location = p
        if rot:
            obj.rotation_euler = rot
        return obj

    def tuft(label, pts, paint, n=10, parent=pivot, axis=(1,0,0), smooth=True):
        # A sweep supports free orientation, taper, and elliptical cross sections.
        vs,fs = [],[]
        ps = [Vector(p[:3]) for p in pts]
        u = Vector(axis).normalized()
        for i,p in enumerate(ps):
            t = (ps[min(i+1,len(ps)-1)]-ps[max(i-1,0)]).normalized()
            if abs(u.dot(t))>.995:
                u = t.orthogonal()
            u = (u - t*u.dot(t)).normalized()
            v = t.cross(u)
            for j in range(n):
                a = tau*j/n
                vs.append(tuple(p+u*(cos(a)*pts[i][3])+v*(sin(a)*pts[i][-1])))
                if i:
                    k = i*n+j
                    l = i*n+(j+1)%n
                    fs.append((k-n,l-n,l,k))
        fs += [tuple(range(n-1,-1,-1)),tuple(range((len(pts)-1)*n,len(pts)*n))]
        return mesh(label,vs,fs,paint,smooth,parent)

    def wire(label, points, r, paint, parent=pivot, loop=False):
        crv = bpy.data.curves.new(label,'CURVE')
        crv.dimensions='3D'
        crv.bevel_depth=r
        crv.bevel_resolution=1
        crv.resolution_u=2
        line=crv.splines.new('POLY')
        line.points.add(len(points)-1)
        for point,p in zip(line.points,points):
            point.co=(*p,1)
        line.use_cyclic_u=loop
        crv.materials.append(paint)
        return link(bpy.data.objects.new(label,crv),parent)

    def stock(label, p, r, paint, width, parent=pivot, ry=0):
        w,d,h = (v/2 for v in r)
        vs=[(w*x,d*y,h*z) for z in (-1,1) for x,y in ((-1,-1),(1,-1),(1,1),(-1,1))]
        fs=[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
        obj = bevel(mesh(label,vs,fs,paint,False,parent),width)
        obj.location=p
        obj.rotation_euler.y = ry
        return obj

    # Weight is settled over the straight left leg. The other foot rests behind.
    for s in (-1,1):
        x = -.171 if s<0 else .25
        y = .051 if s<0 else -.085
        knee = -.134 if s<0 else .187
        ky = .023 if s<0 else .018
        hip = -.108 if s<0 else .049
        lathe('Trousers',[(x,y,.272,.058,.057),(x,y+.012,.35,.061,.059),
              (knee,ky-.009,.47,.067,.067),(knee,ky,.505,.074,.074),
              (knee,ky,.53,.077,.079),(knee,ky,.566,.073,.071),
              (knee*.81+hip*.19,ky*.6,.623,.092,.086),
              (knee*.37+hip*.63,0,.772,.103,.111),(hip,.003,.909,.099,.115),
              (hip,0,.975,.083,.087)], blue)
        tuft('Knee fold',[(knee-.067,ky-.013,.525,.015),(knee-.03,ky-.069,.53,.014),
             (knee+.03,ky-.069,.517,.009),(knee+.068,ky-.025,.506,.001)],ink,axis=(0,0,1))
        boot = link(bpy.data.objects.new('Hiking boot',None),pivot)
        boot.location=(x,y,0)
        boot.rotation_euler.z = .18 if s<0 else -.49
        boot.empty_display_size=.02
        def B(label,rings,m,tip=0):
            return lathe(label,[(0,cy,z,w,d) for z,w,d,cy in rings],m,16,True,boot,
                        (lambda a,i: tip*(.7*cos(a)+.5*sin(a))*i/(len(rings)-1)) if tip else None)
        B('Sole',[(.002,.063,.131,.049),(.014,.072,.145,.051),(.043,.073,.145,.051),(.05,.069,.139,.05)], ink)
        B('Welt',[(.036,.074,.146,.05),(.05,.074,.146,.05),(.054,.072,.144,.049)], saddle)
        B('Boot',[(.051,.071,.144,.05),(.077,.071,.137,.048),(.094,.069,.119,.039),
          (.11,.066,.098,.023),(.152,.055,.064,0),(.19,.059,.06,.002),
          (.27,.07,.068,.007),(.319,.071,.072,.011),(.337,.071,.074,.011)], shoes,.012*s)
        B('Heel guard',[(.059,.053,.042,-.054),(.094,.056,.04,-.051),(.134,.049,.028,-.048)],leather)
        B('Gaiter',[(.187,.061,.065,.003),(.223,.069,.072,.006),(.337,.077,.077,.011),(.37,.071,.071,.014)],leather,.018*s)
        B('Fur lining',[(.347,.078,.08,.012),(.377,.083,.083,.015),(.387,.079,.079,.014)],oat,.012*s)
        B('Boot cuff',[(.299,.079,.079,.012),(.309,.085,.084,.013),(.351,.088,.088,.015),(.364,.087,.086,.014)],shoes,.019*s)
        B('Embossing',[(.331,.09,.09,.014),(.341,.09,.09,.014)],gold,.003*s)
        B('Ankle strap',[(.135,.062,.073,.003),(.164,.066,.073,.003),(.17,.063,.069,.003)],leather,.005)
        wire('Boot seam',[(0,-.057,.20),(0,-.065,.233),(0,-.067,.315)],.004,saddle,boot)
        for z in (.152,.323):
            stock('Brass stud',(.046*s,-.057,z),(.022,.016,.021),gold,.003,boot,.78)
    lathe('Doublet',[(-.031,0,.867,.125,.088),(-.03,.004,.895,.141,.095),
          (-.028,.004,.92,.158,.105),(-.025,0,1.05,.144,.103),(-.025,.007,1.21,.172,.12),
          (-.028,.012,1.35,.204,.109),(-.031,.012,1.421,.149,.089)],ink,24)
    def coattail(a,i):
        return -(.044*cos(a*4+.19)+.051*sin(a))*max(0,(1-i*.26))
    lathe('Split tunic',[(.007,-.028,.797,.226,.168),(-.009,-.019,.899,.20,.149),
          (-.027,-.003,1.015,.165,.132),(-.024,0,1.11,.146,.11)],ink,40,True,tilt=coattail,cap=False)
    lathe('Tunic hem',[(.007,-.028,.797,.228,.171),(.005,-.028,.815,.227,.169)],sea,40,True,
          tilt=lambda a,i: coattail(a,0),cap=False)
    lathe('Belt',[(-.022,0,.952,.193,.158),(-.022,0,1.027,.175,.144)],wax,24)
    stock('Belt clasp',(-.02,.151,.99),(.071,.012,.062),gold,.005)
    stock('Belt clasp',(-.02,.159,.99),(.058,.008,.048),shoes,.003)
    stock('Belt inlay',(-.02,.166,.99),(.027,.006,.027),jade,.003,ry=.785)
    for s in (-1,1):
        shoulder = -.026+.169*s
        elbow = -.021+.263*s
        ey = -.008 if s>0 else -.053
        wrist = -.02+.287*s
        wy = .054 if s>0 else .008
        hand = -.021+.29*s
        tuft('Shirt sleeve',[(shoulder,.015,1.37,.073),(shoulder+.022*s,.009,1.292,.091),
                (elbow,ey,1.147,.074),(elbow,ey,1.096,.067),(elbow,ey+.011,1.08,.06)], teal)
        tuft('Gathered linen',[(elbow,ey,1.107,.074),(elbow,ey+.011,1.073,.078),(wrist,wy-.033,1.029,.059)],oat)
        tuft('Wrist guard',[(wrist-.008*s,wy-.034,1.029,.061),
              (wrist,wy-.022,.96,.049),(wrist,wy-.008,.904,.039)],shoes)
        for i in range(2):
            z=1.018-i*.087
            tuft('Gilded binding',[(wrist-.005*s,wy-.031+.022*i,z,.065-.013*i),
                    (wrist-.005*s,wy-.027+.022*i,z-.015,.064-.013*i)],gold)
        oval('Glove',(hand,wy+.005,.87),(.04,.046,.058),ink)
        for k in range(4):
            h=.86-.009*(1-abs(k-1.4))
            tuft('Finger',[(hand+.022*s,wy-.024+k*.019,h,.012),
                        (hand+.018*s,wy-.026+k*.017,h-.039,.011),
                        (hand-.007*s,wy-.027+k*.017,h-.059,.008)],blush,7)
        oval('Thumb',(hand-.019*s,wy+.042,.868),(.016,.021,.03),skin,rot=(.15,.1*s,0))
    # Short traveling mantle. The finishing bands and sun motif follow the drape.
    def cloth(a,t,pad=0):
        wr = (.011*sin(a*9+t*1.6)+.009*cos(a*13-t*1.44))*(.25+.75*t)
        flare = 1-(1-t)**2.7
        x = -.03 + .055*t**3 + sin(a)*(.144+.218*flare+.036*flare*max(0,-sin(a))+wr+pad)
        y = .008 - .036*t*t - cos(a)*(.121+.094*flare+wr+pad)
        z = 1.426 - .089*t - .33*t*t + t*t*(.103*(sin(a)**2)+.038*sin(a)+.036*sin(3*a)+.011*sin(8*a))
        return (x,y,z)
    def patch(label,fun,m,sx,sy,rev=False,parent=pivot,smooth=True):
        vs,fs=[],[]
        for i in range(sy+1):
            for j in range(sx+1):
                vs.append(fun(j/sx,i/sy))
                if i*j>0:
                    k=i*(sx+1)+j
                    q=(k-sx-2,k-1,k,k-sx-1)
                    fs.append(q[::-1] if rev else q)
        return mesh(label,vs,fs,m,smooth,parent)
    cape=patch('Sun cloak',lambda u,v: cloth(tau*u,v),oat,96,28)
    hem=cape.modifiers.new('Lining','SOLIDIFY')
    hem.thickness=.008
    hem.offset=-1
    for start,end,m in ((.785,.806,ochre),(.823,.947,rust),(.946,.967,ochre),(.98,1,cream)):
        patch('Ribbon',lambda u,v: cloth(tau*u,start+(end-start)*v,.003),m,96,5)
    for i in range(28):
        a=tau*i/28
        patch('Woven diamond',lambda u,v:cloth(a+(u-.5)*.154*(1-abs(v*2-1)),.842+v*.085,.005),gold,4,4)
    def sun(x,z):
        return cloth(x-.283,.56+z,.006)
    for i in range(8):
        a=tau*i/8
        patch('Sun rays',lambda u,v:sun(.128*(.61+v*.86)*sin(a)+.028*(2*u-1)*cos(a)*(1-abs(2*v-1)),
             .124*(.61+v*.81)*cos(a)-.026*(2*u-1)*sin(a)*(1-abs(2*v-1))),ochre,3,4)
    patch('Sun medallion',lambda u,v:sun((.023+.048*v)*cos(u*tau),(.021+.043*v)*sin(u*tau)),rust,24,4)
    # Sling bag is offset from center, clear of the long flowing scarf.
    def strap(u,v):
        return cloth(.72-1.255*v+(u-.5)*.156,v,.014)
    patch('Shoulder strap',strap,shoes,8,48)
    for i in (.08,.92):
        wire('Saddle stitch',[strap(i,v/48) for v in range(49)],.0016,saddle)
    px,py,pz=strap(.49,.57)
    stock('Strap clasp',(px,py-.01,pz),(.064,.015,.055),gold,.005,ry=.795)
    stock('Strap clasp',(px,py-.02,pz),(.041,.009,.034),leather,.003,ry=.795)
    bag=link(bpy.data.objects.new('Nami | map case',None),pivot)
    bag.empty_display_size=.03
    bag.location=(-.155,-.236,.938)
    bag.rotation_euler=(.03,-.12,-.19)
    stock('Map case',(0,0,0),(.222,.115,.173),shoes,.035,bag)
    stock('Map case sides',(0,-.011,.018),(.229,.096,.137),leather,.024,bag)
    stock('Flap',(0,-.047,.037),(.223,.051,.111),saddle,.024,bag)
    stock('Buckle',(0,-.075,.003),(.037,.013,.092),wax,.008,bag)
    stock('Buckle',(0,-.084,-.013),(.036,.009,.036),gold,.005,bag,.78)
    for s in (-1,1):
        oval('Stud',(.082*s,-.073,.027),(.007,.004,.007),gilt,bag)
    wire('Cord',[(.077,-.04,.04),(.116,-.058,-.032),(.114,-.07,-.107)],.004,wax,bag)
    oval('Tassel cap',(.114,-.07,-.107),(.016,.014,.015),gold,bag)
    tuft('Tassel',[(.114,-.07,-.115,.01),(.12,-.07,-.152,.019),(.135,-.064,-.184,.023)],sea,10,bag)
    oval('Travel flask',(.209,-.111,.911),(.071,.05,.088),teal)
    oval('Flask ornament',(.209,-.154,.91),(.047,.014,.048),gold)
    oval('Flask enamel',(.209,-.161,.91),(.039,.011,.04),sea)
    stock('Compass rose',(.209,-.17,.91),(.033,.007,.033),jade,.003,ry=.785)
    wire('Flask cord',[(.17,-.093,1.143),(.219,-.109,1),(.208,-.11,.97)],.008,leather)

    lathe('Neck',[(-.031,.015,1.392,.077,.069),(-.031,.016,1.553,.065,.062)],skin)
    lathe('Face',[(0,.051,-.019,.037,.053),(0,.051,-.006,.067,.077),
        (0,.036,.031,.099,.095),(0,.021,.072,.116,.121),(0,.011,.164,.122,.126),
        (0,.007,.221,.096,.099),(0,.008,.254,.051,.054)],blush,32,True,head)
    for s in (-1,1):
        oval('Ear',(.118*s,.011,.073),(.019,.026,.035),blush,head)
        oval('Ear',(.131*s,.011,.075),(.009,.018,.019),skin,head)
        oval('Eye',(.057*s,.131,.082),(.012,.007,.017),ink,head,rot=(0,0,-.39*s))
        oval('Catchlight',(.058*s,.137,.088),(.004,.003,.004),cream,head)
        wire('Brow',[(.036*s,.14,.104),(.059*s,.131,.111),(.08*s,.116,.111)],.004,hair,head)
    wire('Smile',[(-.02,.128,.021),(0,.131,.018),(.02,.128,.022)],.002,shoes,head)
    oval('Nose',(0,.14,.057),(.009,.009,.012),blush,head)
    oval('Crown',(0,-.016,.157),(.148,.152,.144),hair,head)
    oval('Nape',(0,-.045,.096),(.133,.124,.105),hair,head)
    # Individually swept locks create the irregular silhouette at the nape.
    for tier,count in enumerate((13,13,11)):
        for k in range(count):
            a=(k/(count-1)-.5)*(pi*1.12+.16*tier)+.12*rng.uniform(-.53,.53)
            if tier==2 and k%2==0: a+=.07
            h=.003+.059*tier+rng.uniform(-.023,.018)
            w=.034+.007*tier+rng.uniform(-.006,.004)
            f=.014+rng.random()*.038
            locks=[]
            for t,r,scale in ((0,.05,.47),(.25,.116,.94),(.61,.145,1),(.83,.159,.52),(1,.161+f,.018)):
                angle=a-.42*(1-t)
                x=sin(angle)*r+.041*t**4
                y=-cos(angle)*r-.02
                z=(.182+.051*tier)*(1-t)+h*t+.027*sin(pi*t)+.045*abs(sin(a))**5
                locks.append((x,y,z,w*scale,w*.58*scale))
            tuft('Tousled lock',locks,rng.choice([mid,mid,hair,hair,hi if tier==2 else low]),9,head,
                 axis=(cos(a),sin(a),0))
    for s in (-1,1):
        tuft('Sideburn',[(s*.085,.069,.233,.04),(s*.113,.07,.17,.038),
            (s*.116,.065,.097,.028),(s*.126,.077,.032,.001)],mid,10,head)
    for i in range(7):
        a=(i-3)*.032
        tuft('Forelock',[(a-.04,.05,.234,.036),(a,.107,.21,.041),
            (a+.018,.123-abs(a)*.22,.16,.03),(a+.034,.146-abs(a)*.28,.11+rng.random()*.024,.001)],
            mid if i%2 else hair,10,head)
    tuft('Flyaway', [(-.061,-.014,.267,.024),(-.024,-.059,.31,.019),(.017,-.079,.336,.012),(.073,-.096,.331,.001)],mid,9,head)
    tuft('Flyaway', [(-.056,-.025,.274,.016),(-.007,-.032,.311,.013),(.038,-.026,.301,.001)],mid,9,head)
    # A cord and one feather on the near side.
    wire('Hair cord',[((.176+.021*sin(a))*sin(a),-.195*cos(a)-.02,.137+.025*sin(a)) for a in [i*.08 for i in range(-20,21)]],.006,gold,head)
    oval('Enamel clasp',(.196,-.061,.161),(.019,.023,.025),gold,head)
    oval('Enamel clasp',(.206,-.071,.163),(.013,.016,.018),jade,head)
    tuft('Feather',[(.193,-.067,.166,.005),(.209,-.119,.208,.023),(.222,-.172,.249,.018),
            (.247,-.213,.282,.001)],ochre,8,head,axis=(0,.5,.8))
    tuft('Feather',[(.194,-.07,.165,.003),(.206,-.12,.192,.013),(.241,-.211,.216,.001)],
             cream,8,head,axis=(0,.5,.8))
    # Folded wool scarf.
    def pleat(a,i): return .008*sin(3*a+i*.37)+.016*cos(a-.19*i)
    lathe('Cowl',[(-.034,.004,1.38,.139,.12),(-.032,.004,1.417,.177,.141),
            (-.031,.005,1.485,.151,.139),(-.03,.007,1.519,.128,.117),(-.031,.012,1.499,.079,.081)],claret,48,True,tilt=pleat)
    for i in range(3):
        z=1.407+i*.041
        w=.203-i*.012
        d=.185-i*.008
        lathe('Scarf fold',[(-.03,.005,z-.021,w-.012,d-.012),(-.03,.005,z-.012,w+.009,d+.009),
            (-.03,.005,z+.014,w+.001,d+.003),(-.03,.005,z+.031,w-.014,d-.01)],
            scarlet if i!=2 else coral,48,True,tilt=lambda a,j:pleat(a,i*3+j)-.016*cos(a+.55))
    oval('Knot',(.063,-.157,1.444),(.072,.068,.064),scarlet)
    wire('Cinch',[(.099+.031*sin(i*tau/32),-.163+.059*sin(i*tau/32),1.447+.054*cos(i*tau/32)) for i in range(32)],.007,claret,loop=True)

    def streamer(large=True):
        # Closed periodic motion across six seconds. Alternating bands are part of the same mesh.
        rows=[0,.045,.076,.118,.235,.36,.5,.64,.765,.882,.924,.955,1]
        cols=[i/80 for i in range(69)] + [.861,.87,.885,.897,.91,.923,.945,.96,.966,.975,.99,1]
        def positions(phase):
            out=[]
            for t in cols:
                p=tau*t*1.28-phase*3
                q=tau*t*.77-phase*2
                if not large: p+=1.4
                for v in rows:
                    a=(v-.5)*2
                    u=t-.055*(1-abs(a))*t**14
                    x=.074+(1.47 if large else 1.01)*u
                    y=-.177-.112*sin(3*u)-.092*u + u*(.069*sin(p)+.027*sin(q))
                    z=1.453-.093*sin(u*5.4) + u*(.158 if large else -.075)+.081*u*sin(p)+.045*u*sin(q)
                    if not large:
                        y+=.065*u
                        z-=.129*sin(t*pi*.86)
                    w=(.045+.058*min(t*4,1))*(1-.23*t)*(1 if large else .67)
                    ang=.46+.38*sin(tau*t-phase*2+.3)
                    out.append((x+.008*a*sin(q),y+w*a*sin(ang)+.012*sin(a*pi+p)*t,z+w*a*cos(ang)))
            return out
        fs,ids=[],[]
        for i,t in enumerate(cols[1:],1):
            for j,v in enumerate(rows[1:],1):
                k=i*len(rows)+j
                fs.append((k-len(rows)-1,k-1,k,k-len(rows)))
                m=0
                if j in (1,12):m=1
                elif j in (2,11):m=2
                elif j==3:m=3
                if .861<t<=.87 or .885<t<=.91 or .96<t<=.966:m=4
                if .923<t<=.945 and 5<=j<=8:m=4
                ids.append(m)
        o=mesh('Scarf | '+('windward' if large else 'leeward'),positions(0),fs,
               [scarlet if large else claret,claret,ochre,coral,gilt],ids=ids)
        o.shape_key_add(name='Rest')
        # Sample a complete periodic cycle.
        steps=24
        for i in range(steps):
            k=o.shape_key_add(name='Wind %02d'%i)
            for pt,p in zip(k.data,positions(tau*i/steps)): pt.co=p
            # Uniform cubic B-splines blend four nearby poses at each integral frame.
            for f in range(145):
                d=abs((f/6-i+12)%24-12)
                if d>2 and f not in (0,144): continue
                k.value=(4-6*d*d+3*d**3)/6 if d<1 else (max(0,2-d)**3)/6
                k.keyframe_insert('value',frame=1+f)
        sol=o.modifiers.new('Selvage','SOLIDIFY')
        sol.thickness=.003
        sol.offset=0
    streamer(False)
    streamer(True)
    return root
