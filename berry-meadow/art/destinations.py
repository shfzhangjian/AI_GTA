"""海滨和冬季小镇造型，复用 make.py 的网格与调色板。"""
def make_destinations():
    winter='F6FEFF'
    gold='FFBD2D'
    coral='FF5459'
    lagoon='21BCCD'
    evergreen='268575'
    topaz='FFE37A'

    def starfish(x,y,z,size,c,tilt=0,turn=0):
        # 两次切角保留海星的圆角轮廓
        key='cushioned star'
        if key not in cache:
            p=[]
            for i in range(10):
                a=i*tau/10
                rr=.43 if i%2 else 1.25
                p.append((rr*sin(a),rr*cos(a)))
            for _ in range(2):
                p=[(u*t+x*(1-t),v*t+y*(1-t)) for (x,y),(u,v) in zip(p,p[1:]+p[:1]) for t in (.20,.8)]
            n=len(p);vs=[(0,0,-.3)];fs=[]
            for s,h in ((.68,-.208),(.946,-.124),(1,0),(.946,.124),(.68,.208)):
                vs.extend((u*s,v*s,h) for u,v in p)
            vs.append((0,0,.3))
            for i in range(n):
                j=(i+1)%n
                fs.extend([(0,1+i,1+j),(len(vs)-1,1+j+4*n,1+i+4*n)])
                for k in range(4):
                    a=1+i+k*n;b=1+j+k*n
                    fs.append((a,a+n,b+n,b))
            shape(key,vs,fs)
        start=len(objects)
        place(cache[key],c,x,y,z,size,size,size,rz=turn)
        rotate(start,tilt,(x,y,z),'X')

    # 曲线棕榈叶的中脉与两侧小缺口
    def frond(length,height,drop,width,c):
        key=('leaf',length,height,drop,width)
        if key not in cache:
            vs=[]; fs=[]
            cross=[(-1,0),(-.64,.068),(0,.127),(.64,.068),(1,0),(.82,-.052),(0,-.098),(-.82,-.052)]
            for j,t in enumerate([0,.12,.29,.42,.48,.51,.64,.722,.767,.84,.91,.976,1]):
                h=height*(1-(1-t)**2)-drop*t*t
                w=width*(.095+.95*sin(pi*t)**.68)
                for u,v in cross:
                    notch=(.58 if j==4 and u<0 or j==8 and u>0 else 1)
                    vs.append((u*w*notch,h+v*(w/width)**.665,length*t))
                if j:
                    for k in range(8):
                        a=8*(j-1)+k;b=8*(j-1)+(k+1)%8
                        fs.append((a,a+8,b+8,b))
            fs.extend([tuple(range(8)),tuple(range(len(vs)-1,len(vs)-9,-1))])
            shape(key,vs,fs)
        place(cache[key],c,.04,3.247,0)
    def trunk(t):return (-.38*sin(pi*t)+.04*t,3.26*t,0)
    for i in range(10):
        u=trunk(i/10)
        v=trunk(i/10+.107)
        bar(('BB7041','C88347')[i%2],u,v,.264-i*.009,.258-i*.009,N=12)
        bar('E79952',trunk(i/10+.044),trunk(i/10+.089),.278-i*.009,.269-i*.009,N=12)
    for i in range(5):
        a=tau*i/5
        orb('C78348',.17*sin(a),.12,.17*cos(a),.151,.119,.254,ry=a,N=8)
    for i in range(7):
        start=len(objects)
        frond(1.711,.73,.97+.21*(i%2),.449,('46C079','23B373','39B16C')[i%3])
        rotate(start,tau*i/7+.53,(.04,0,0))
    for i in range(5):
        start=len(objects)
        frond(1.388,1.31,.68+.18*(i%2),.378,('9CD942','69CE52','51CD67')[i%3])
        rotate(start,tau*i/5+.084,(.04,0,0))
    for i in range(5):
        a=i*tau/5+.67
        x=.04+sin(a)*.493;z=cos(a)*.484
        bar('B6AD35',(.04,3.31,0),(x,2.914,z),.061,.044)
        orb(('976145','9A5334','A66334')[i%3],x,2.854,z,.28,.328,.282,rx=.329,ry=a)
        for j in [-1,1]:orb('633F32',x+sin(a+.21*j)*.272,2.879,z+cos(a+.21*j)*.273,.036,N=6)
    finish('palm')

    # 奶油糖条纹灯塔与舷窗
    cyl('458CA7',0,.101,0,1.299,.202,1.256,N=32)
    cyl('96E1DE',0,.26,0,1.234,.152,1.221,N=32)
    for i in range(5):
        cyl([milk,coral,milk,coral,milk][i],0,.59+i*.531,0,1.154-i*.087,.571,1.067-i*.087,N=32)
    for i in range(4):
        start=len(objects)
        if i in (1,3):
            pane(0,1.117,1.024,.292)
        elif i==2:
            continue
        else:
            for z,w,c in [(1.139,.463,'2E8496'),(1.217,.385,'41C7C0')]:
                box(c,0,.714,z,w*2,.921,.192,.078)
                cyl(c,0,1.153,z,w,.19,rx=pi/2,N=18)
            heart(0,1.147,1.33,.191,white)
            orb(gold,.233,.712,1.347,.067)
            for j in range(2):
                box('E4B475',0,.276-j*.148,1.212+j*.212,1.113+j*.142,.16,.434,.052)
        pane(0,2.273,.853,.245)
        rotate(start,i*pi/2)
    cyl('328CA9',0,3.025,0,.781,.257,1.162,N=28)
    cyl(white,0,3.178,0,1.186,.12,N=28)
    for j in range(12):
        a=tau*j/12
        cyl('55BCCA',1.056*sin(a),3.399,1.056*cos(a),.041,.381,N=8)
    ring('1789A9',0,3.588,0,1.058,.051)
    cyl('F1983F',0,3.311,0,.717,.176,N=24)
    cyl('FFE975',0,3.703,0,.61,.74,N=24)
    for i in range(6):
        a=tau*i/6+pi/6
        cyl('298DA6',.617*sin(a),3.765,.617*cos(a),.064,.836,N=10)
    for i in (3.445,3.985):ring('FFFAC6',0,i,0,.614,.046)
    place(revolve([(4.055,0),(4.055,.901),(4.122,.941),(4.221,.898),(4.529,.42),(4.689,.111),(4.72,0)],28),coral,0,0,0)
    ring(white,0,4.108,0,.898,.075)
    orb(gold,0,4.728,0,.171)
    cyl(honey,0,4.954,0,.038,.463,N=10)
    for i in range(4):
        box(lagoon,.091+i*.146,5.063+sin(i*1.744)*.054,0,.18,.248-.035*i,.062,.028)
    finish('beacon')

    # 左右两侧带圆边的弧形篷布
    for i in range(12):
        key='canopy sector'
        if key not in cache:
            vs=[];fs=[]
            radii=[(.019,2.018),(.293,1.983),(.67,1.846),(.931,1.653),(1.081,1.469)]
            for side in range(2):
                for rr,h in radii:
                    for j in range(5):
                        a=(j/4-.5)*pi/6
                        vs.append((rr*sin(a),h+.039*(1-((j-2)/2)**2)*rr-side*.085,rr*cos(a)))
            for j in range(4):
                for m in range(4):
                    n=m*5+j
                    fs.extend([(n,n+5,n+6,n+1),(n+25,n+26,n+31,n+30)])
                n=20+j
                fs.extend([(n,n+25,n+26,n+1),(j,j+1,j+26,j+25)])
            shape(key,vs,fs)
        color=(lagoon,milk,'FF826B',milk)[i%4]
        a=i*tau/12
        place(cache[key],color,0,0,0,ry=a)
        orb(color,1.048*sin(a),1.415,1.048*cos(a),.295,.18,.071,ry=a)
    orb(gold,0,2.02,0,.128)
    cyl(honey,0,1.017,0,.064,2.034)
    cyl('FFDE9A',0,.081,0,.217,.157)
    start=len(objects)
    box('FF777B',-.329,.04,.766,1.634,.073,.957,.035)
    for j in range(6):box(milk,-1.009+j*.272,.081,.766,.135,.022,.943,.008)
    box('FFD46A',-.932,.156,.738,.354,.171,.722,.082)
    rotate(start,-.199,(0,0,.75))
    # 游泳圈
    for i in range(8):
        vs=[];fs=[]
        for j in range(6):
            a=(i+j/5)*pi/4
            for k in range(12):
                b=k*tau/12
                vs.append((.873+(.352+.163*cos(b))*sin(a),.171+.163*sin(b),.546+(.352+.163*cos(b))*cos(a)))
                if j:
                    p=12*j+k;q=12*j+(k+1)%12
                    fs.append((p-12,p,q,q-12))
        place(shape(('swim ring',i),vs,fs),milk if i%2 else coral,0,0,0)
    finish('parasol')

    def clam(x,y,z,size,angle,color):
        start=len(objects)
        for j in range(-3,4):
            a=j*.32
            orb([color,'FFDFE3'][j%2],x+sin(a)*size*.39,y,z-cos(a)*size*.39,.137*size,.119*size,.451*size,ry=-a,N=10)
        orb('FFFFED',x,y+.097*size,z-.048*size,.12*size)
        rotate(start,angle,(x,y,z))
    clam(-.209,.068,.145,.512,.58,pink)
    clam(.222,.05,-.131,.373,-.55,'AC9DEF')
    starfish(.217,.091,.133,.297,'FF8248',-pi/2,.196)
    for i in range(5):
        a=tau*i/5-.196
        orb('FFE598',.217+.152*sin(a),.151,.133-.152*cos(a),.023,N=6)
    finish('shells')

    # 积雪层叠的冷杉，雪沿边缘自然下垂
    cyl(wood,0,.435,0,.242,.87,.187,N=10)
    for i,(y,h,radius) in enumerate([(.52,1.587,1.336),(1.289,1.579,1.069),(2.043,1.534,.788)]):
        profile=[(0,.27),(.044,.84),(.098,.98),(.163,.978),(.316,.754),(.603,.453),(.89,.148),(.96,.078),(1,0)]
        place(revolve([(0,0)]+profile,24),['247969','30987B','4AA78C'][i],0,y,0,radius,h,radius)
        # 可辨认的起伏白雪边
        key=('snowy fir',i)
        vs=[];fs=[]
        for j,(v,w) in enumerate([(.138,.651),(.156,.87),(.213,.963),(.285,.874),(.459,.642),(.768,.336),(.963,.143),(1.045,.058)]):
            for m in range(40):
                a=tau*m/40
                drip=(.5+.5*cos(a*8+1.4*i))*(.052+.026*cos(3*a+i))
                tail=(1 if j<4 else .28 if j==4 else 0)*drip
                vs.append(((w+tail*.56)*cos(a),v-tail,(w+tail*.56)*sin(a)))
                if j:
                    p=j*40+m;q=j*40+(m+1)%40
                    fs.append((p-40,p,q,q-40))
        vs.append((0,1.065,0))
        for j in range(40):fs.append((280+j,320,280+(j+1)%40))
        place(shape(key,vs,fs),winter,0,y,0,radius,h,radius)
        for j in range(10-2*i):
            a=tau*j/(10-2*i)+i*.77
            rr=.971*radius
            x=rr*sin(a);z=rr*cos(a)
            c=[gold,coral,topaz,'E74C87','FFB84F'][j%5]
            orb(c,x,y+.205*h,z,.114-.011*i,N=10)
            orb(white,x-.042,y+.205*h+.057,z+.064,.025,N=6)
    starfish(0,3.69,0,.27,'FFC21D',-.293,.083)
    finish('fir')

    # 雪人和针织帽
    orb(winter,0,.462,0,.54,.463,.503,N=18)
    orb(winter,0,1.077,0,.444,.41,.424,N=18)
    ring(coral,0,.818,0,.392,.101)
    for i in range(11):
        a=tau*i/11
        orb('FFB132',.397*sin(a),.82,.397*cos(a),.056,.107,.103,ry=a,N=10)
    box(coral,-.235,.58,.436,.19,.501,.129,.057,rz=-.277)
    for i in range(3):
        box(topaz,-.281+i*.028,.408+i*.107,.438,.199,.045,.136,.018,rz=-.277)
    for s in [-1,1]:
        x=.169*s
        orb(brown,x,1.109,.39,.041,.052,.032,N=10)
        orb(milk,x-.009,1.124,.418,.013,N=6)
        orb('FF98A0',x*1.55,1.027,.331,.071,.047,.033,ry=s*.651,N=10)
        bar(wood,(s*.344,.52,0),(s*.791,.845,0),.049,.035)
        bar(wood,(s*.627,.731,0),(s*.651,.916,0),.034)
        orb('CE935A',s*.791,.845,0,.04,N=8)
    cyl('FF862A',0,1.058,.534,.084,.272,.019,rx=pi/2,ry=.354,N=10)
    for i in range(-2,3):
        orb(dark,i*.046,.948+.009*i*i,.404,.021,N=6)
    for i in range(2):orb(evergreen,.04,.287+.214*i,.496,.054,N=10)
    start=len(objects)
    orb('FA4660',0,1.392,0,.405,.326,.398,N=16)
    ring('FF8293',0,1.314,0,.368,.091)
    ring(milk,0,1.493,0,.37,.038)
    orb(milk,0,1.733,0,.134)
    starfish(.093,1.411,.399,.118,gold,-.32,.142)
    rotate(start,.175,(0,1.305,0),'Z')
    finish('snowman')

    # 螺旋双色糖果手杖
    spine=[]
    for j in range(25):spine.append((-.238,j*.073,0.))
    for j in range(1,23):
        a=pi*j/22
        spine.append((.115-.353*cos(a),1.752+.353*sin(a),a))
    for j in range(1,4):spine.append((.468,1.752-.075*j,pi))
    for sector in range(6):
        vs=[];fs=[]
        for j,(x,y,a) in enumerate(spine):
            for k in range(6):
                t=(sector+k/5)*tau/6+j*.467
                u=.137*cos(t)
                vs.append((x+u*cos(a),y-u*sin(a),.137*sin(t)))
                if k and j:
                    p=j*6+k
                    fs.append((p-7,p-1,p,p-6))
        place(shape(('peppermint',sector),vs,fs),coral if sector%2 else milk,0,0,0)
    orb(coral,.468,1.531,0,.137,.121,.137,N=14)
    for i in range(6):
        a=tau*i/6
        orb(winter,.272*sin(a)-.16,.104,.176*cos(a),.226,.103,.203,N=10)
    for s in [-1,1]:
        orb('149778',-.225+s*.203,1.237,.17,.257,.165,.089,rz=s*.349)
        orb('39BA86',-.225+s*.203,1.171,.238,.179,.086,.051,rz=-s*.259,N=10)
        box('2BA567',-.225+s*.125,.962,.128,.137,.481,.073,.034,rz=s*.415)
    orb(gold,-.225,1.198,.244,.136)
    heart(-.225,1.193,.372,.082,red)
    finish('candy')

    for i,(x,y,z,s) in enumerate([(-.401,.217,-.036,.311),(-.02,.266,-.116,.393),(.348,.224,.047,.324),(-.187,.169,.173,.245)]):
        orb(evergreen,x,y,z,s,y,s*.938)
        orb(winter,x-.026,y+.625*y,z-.012,s*1.041,y*.766,s*.991)
        orb(winter,x+.113,y+.377*y,z+.165,.126,.129,.119,N=10)
        if i!=1:
            for k in range(3):
                orb(('EC4455','FF6259')[k%2],x-.115+.103*k,y*1.636+.062*(k%2),z+s*.857,.067,N=10)
    finish('snowbush')
make_destinations()
