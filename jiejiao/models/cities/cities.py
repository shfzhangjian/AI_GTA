"""街坊飞车 · 十城车队。Blender 5.3 后台执行 cities.py。
- 原车队脚本用于读取公共曲面、车轮和材质函数，不执行其中的建模或保存操作。
- 坐标单位米，Blender Y 向前 Z 向上，GLB -Z 向前 Y 向上。
"""
from pathlib import Path
import bpy,ast
BASE=Path(__file__).resolve().parent
OUT=BASE.parents[1]/'assets'
OUT.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
shared=BASE.parent/'build_fleet.py'
tree=ast.parse(shared.read_text(encoding='utf-8-sig'))
def shared_node(n):
    if isinstance(n,(ast.Import,ast.ImportFrom,ast.ClassDef)):return True
    if isinstance(n,ast.Assign):return ast.unparse(n.targets[0]) not in ('BASE','OUT')
    if isinstance(n,ast.FunctionDef):return n.name not in ('begin','trike','micro','sedan','medic','tow','van')
    return False
tree.body=[n for n in tree.body if shared_node(n)]
exec(compile(tree,str(shared),'exec'))
fleet=('wh','bj','sh','cq','cd','gz','hrb','xa','hz','sy')
def begin(key):
    global index,name,collection,parts,active
    name=key
    index=fleet.index(key)
    collection=bpy.data.collections.new(name)
    scene.collection.children.link(collection)
    mats['Signs']=make_material('Vinyl '+key,.04,.41,key+'.png')
    parts={}
    active=None
def finish():
    end()
    root=bpy.data.objects['Garage_'+name]
    root.location=((index%5-2)*3.38,3.17 if index<5 else -3.17,0)
gold='ffbc39'
brass='e4a34c'
wood='b1672e'
silk='ffeed1'
chili='e53a22'
pine='10594f'
jade='2db196'
aqua='59ded6'
onyx='182531'
ink='173059'
def lathe(x,y,rows,c,m='Paint',segments=28):
    p=get(m)
    for i,(z,r) in enumerate(rows):
        row=[]
        a,b=rows[max(0,i-1)],rows[min(i+1,len(rows)-1)]
        for j in range(segments):
            t=tau*j/segments
            d=X*cos(t)+Y*sin(t)
            n=(d*(b[0]-a[0])+Z*(a[1]-b[1])).normalized()
            row.append(p.vert(V((x,y,z))+r*d,n,c))
        if i:
            for j in range(segments):p.face(last[j-1],last[j],row[j],row[j-1])
        last=row
    for (z,r),axis in ((rows[0],-Z),(rows[-1],Z)):
        p.poly([V((x+r*cos(tau*j/segments),y+r*sin(tau*j/segments),z)) for j in range(segments)],c,axis)
def pipe(points,r,c,m='Paint',n=7):
    p=get(m)
    pts=[V(q) for q in points]
    u=None
    for i,q in enumerate(pts):
        tangent=(pts[min(i+1,len(pts)-1)]-pts[max(0,i-1)]).normalized()
        if u is None:u=tangent.orthogonal().normalized()
        v=tangent.cross(u).normalized()
        u=v.cross(tangent).normalized()
        row=[]
        for j in range(n):
            d=u*cos(j*tau/n)+v*sin(j*tau/n)
            row.append(p.vert(q+d*r,d,c))
        if i:
            for j in range(n):p.face(last[j-1],last[j],row[j],row[j-1])
        last=row
def ring(o,u,v,r,t,c,m='Paint',n=28):
    pipe([V(o)+r*(u*cos(i*tau/n)+v*sin(i*tau/n)) for i in range(n+1)],t,c,m,7)
def leaf(a,b,width,c):
    a,b=V(a),V(b)
    axis=b-a
    side=axis.cross(Y).normalized()
    if side.length<.03:side=X
    mid=a.lerp(b,.55)
    center=mid+Y*.067
    vs=[a,mid+side*width,b,mid-side*width]
    for s in (-1,1):
        for i in range(4):
            quad([vs[i-1],center,vs[i]],c if i<2 else '81c939',s*Y,'Trim')
    rod(a.lerp(b,.1),center,.012,'ddeb88','Trim',6)
    rod(center,a.lerp(b,.94),.009,'ddeb88','Trim',6)
def tail(y,z,w,base,txt=1,height=.184):
    box((0,y,z),(w+.056,.039,height+.039),base,.016)
    sign(txt,(0,y-.022,z),w,height)
def bumper(y,z,w,c=silver):
    box((0,y,z),(w,.133,.129),c,.054,'Alloy',steps=2)
    for s in (-1,1):
        box((s*w*.37,y,z+.022),(.083,.156,.228),dark,.03,'Trim')
        box((s*w*.235,y-.117*(1 if y>0 else -1),z),(.071,.283,.067),dark,.011,'Trim')
def vent(o,x,w,h,n=4):
    box(o,(w,.052,h),black,.021,'Trim')
    for i in range(n):
        box((o[0],o[1]+x*.027,o[2]+h*((i+.5)/n-.5)),(w*.912,.032,h*.09),silver,.008,'Alloy')
def offset_parts(delta):
    for key,p in parts.items():
        if key.startswith('Wheel'):p.origin+=V(delta)
        else:p.vertices=[tuple(V(v)+V(delta)) for v in p.vertices]
def driver(sun,orange):
    pants='25446c'
    skin='f3a566'
    ball((0,.32,.962),(.256,.19,.154),pants)
    box((0,.315,1.201),(.493,.338,.515),sun,.156,'Trim',rot=(-.162,0,0),steps=3)
    box((0,.306,1.106),(.505,.353,.047),cream,.018,'Trim',rot=(-.162,0,0))
    box((0,.418,1.277),(.022,.151,.314),dark,.008,'Trim',rot=(-.162,0,0))
    for s in (-1,1):
        rod((s*.15,.275,.968),(s*.263,.661,.87),.104,pants,'Trim',12)
        ball((s*.263,.661,.87),.104,pants,'Trim',10,6)
        rod((s*.263,.661,.87),(s*.332,.592,.563),.092,pants,'Trim',12,.068)
        box((s*.336,.659,.531),(.161,.297,.135),dark,.055,'Trim',steps=2)
        box((s*.336,.658,.48),(.166,.302,.036),cream,.013,'Trim')
        arm=V((s*.181,.359,1.347))
        elbow=V((s*.338,.582,1.176))
        hand=V((s*.351,.963,1.211))
        ball(arm,.107,sun,'Trim',12,6)
        rod(arm,elbow,.106,sun,'Trim',12,.086)
        ball(elbow,.088,sun,'Trim',12,6)
        rod(elbow,hand,.086,sun,'Trim',12,.065)
        rod(elbow.lerp(hand,.35),elbow.lerp(hand,.53),.084,cream,'Trim',12)
        rod(elbow.lerp(hand,.76),elbow.lerp(hand,.88),.078,black,'Trim',12)
        ball(hand,(.079,.085,.083),dark,'Trim',12,8)
    ball((0,.357,1.444),(.223,.203,.088),red,'Trim')
    ball((0,.427,1.623),(.22,.204,.211),skin,'Trim')
    ball((0,.622,1.586),(.052,.042,.043),skin,'Trim',10,6)
    line([(-.05,.612,1.536),(0,.615,1.525),(.05,.612,1.55)],.008,'683721','Trim',5)
    ball((0,.398,1.739),(.256,.266,.243),orange,'Paint',24,14)
    # Ivory racing stripe
    for i in range(13):
        t=-.13+i*.23
        q=[(.038*s,.398+.267*cos(t),1.739+.245*sin(t)) for s in (-1,1)]
        if i:quad([prev[0],prev[1],q[1],q[0]],cream,(0,cos(t),sin(t)))
        prev=q
    for s in (-1,1):
        disc((s*.221,.424,1.656),X,.057,.103,orange,'Paint',18)
        disc((s*.254,.424,1.656),X,.014,.068,silver,'Alloy',18)
        disc((s*.266,.424,1.656),X,.018,.045,dark,'Trim',16)
    box((0,.591,1.681),(.449,.153,.174),dark,.072,'Trim',steps=3)
    box((0,.615,1.681),(.422,.138,.133),'203e58',.062,'Glass',steps=3)
    for s in (-1,1):
        box((s*.097,.687,1.702),(.036,.008,.064),'9edfeb',0,'Glass',rot=(0,.59,0))
def fork(body,deep):
    wheel(0,1.386,.322,.145,silver,8)
    for s in (-1,1):
        line([(.284*s,.59,.419),(.232*s,1.024,.466),(.109*s,1.042,1.05)],.041,deep,'Paint')
        rod((s*.122,1.416,.287),(s*.122,1.216,.754),.04,silver)
        rod((s*.122,1.255,.65),(s*.122,1.046,1.147),.033,black)
        disc((s*.132,1.386,.322),X,.068,.052,silver)
        line([(.236*s,.668,.401),(.238*s,1.259,.458),(.238*s,1.35,.788),(.178*s,1.335,.841)],.021,silver)
        for i in range(8):
            a=pi*.119+i*pi*.10
            point=(s*.106,1.386+.366*cos(a),.322+.366*sin(a))
            if i:rod(pr,point,.014,silver)
            pr=point
        disc((s*.212,1.26,1.026),X,.147,.029,black)
        disc((s*.264,1.279,1.026),Y,.08,.062,amber,'Paint')
        line([(.073*s,1.068,1.127),(.234*s,1.032,1.205),(.443*s,.913,1.188)],.019,silver)
        rod((.304*s,.994,1.195),(.437*s,.915,1.187),.034,black,'Trim')
        line([(.268*s,1,1.196),(.367*s,1.048,1.395),(.455*s,1.033,1.416)],.013,silver)
        ball((.468*s,1.039,1.421),(.096,.045,.066),dark,'Trim',12,6)
        ball((.468*s,1.017,1.421),(.084,.035,.056),silver,'Alloy',12,6)
    for i in range(9):
        t=.41+i*pi*.103
        box((0,1.386+.352*cos(t),.322+.352*sin(t)),(.217,.127,.039),body,0,rot=(t-pi/2,0,0))
    box((0,.927,.768),(.352,.32,.663),body,.111,rot=(.31,0,0),steps=3)
    box((0,1.11,.722),(.202,.066,.344),deep,.026,rot=(.31,0,0))
    for i in range(3):box((0,1.132+i*.015,.657+i*.056),(.167,.052,.02),silver,0,'Alloy')
    ball((0,1.191,1.025),(.202,.189,.193),body,'Paint')
    lamp(0,1.332,1.035,.144)
def wh():
    begin('wh')
    fork(chili,'9c1a18')
    driver(cream,chili)
    c='c4251f'
    for s in (-1,1):
        box((s*.312,-.304,.403),(.094,2.647,.127),dark,.015,'Trim')
        box((s*.325,.616,.447),(.243,.578,.047),grey,.011,'Trim')
        wheel(s*.629,-.966,.318,.191,cream)
        box((s*.632,-1.371,.439),(.212,.047,.398),dark,.014,'Trim',rot=(-.11,0,0))
        box((s*.618,-.972,.684),(.259,.801,.063),gold,.014)
    disc((0,-.965,.318),X,1.24,.071,dark)
    box((0,.233,.611),(.686,.547,.381),chili,.041)
    box((0,.244,.813),(.711,.47,.11),'7e4b32',.052,'Trim',steps=2)
    box((0,-.865,.611),(1.049,1.644,.18),dark,.028,'Trim')
    box((0,-.859,.888),(1.447,1.607,.385),c,.044,steps=2)
    box((0,-.855,.724),(1.483,1.632,.045),gold,.02)
    box((0,-.849,1.097),(1.505,1.652,.069),gold,.028)
    for s in (-1,1):
        sign(1,(s*.73,-.841,.904),1.095,.252,s*X)
        for y in (-1.499,-.199):box((s*.731,y,.895),(.027,.071,.322),brass,.01,'Alloy')
    tail(-1.681,.909,.931,gold,2,.236)
    plate(0,-1.674,.559,.465)
    rearlights(.51,-1.605,.544,.286)
    bumper(-1.633,.409,1.392)
    # Glazed blue and white porcelain, scallion, chopped peppers, sesame noodles
    y=-.883
    lathe(0,y,[(1.12,.332),(1.228,.318),(1.315,.521),(1.454,.633),(1.611,.675),(1.667,.679)],white)
    for z,r in [(1.173,.336),(1.399,.599),(1.476,.644),(1.664,.686)]:
        ring((0,y,z),X,Y,r,.02,'21569d')
    disc((0,y,1.658),Z,.033,.617,'bd6723','Trim',36)
    for i in range(21):
        a=tau*i/21
        v=V((cos(a),sin(a),0))
        o=V((0,y,1.571))+v*.667
        box(o,(.023,.079,.09),'28639d',.008,rot=(0,.083,a))
    for j in range(4):
        pts=[]
        for i in range(80):
            t=i*.218+j*.827
            r=.546-.00457*i-.029*j
            pts.append((r*cos(t),y+r*sin(t),1.686+.00171*i-.014*j+.042*sin(4*t+j*1.173)))
        pipe(pts,.039,('f7bf44','fcd270','d69235','f8c451')[j],'Trim',6)
    for i in range(27):
        t=2.421*i
        r=.219+.254*(i%7)/6
        box((r*cos(t),y+r*sin(t),1.863-.157*r+.028*sin(i*1.16)),(.072,.077,.068),('6bab26','ef4625','3b9034','dd542b')[i%4],.009,'Trim',rot=(.37,.54,i))
    for s in (-1,1):
        a=V((.057+s*.046,y,1.661))
        b=V((.594+s*.116,y-.405+s*.104,2.509))
        rod(a,b,.022,'cc4921','Paint',10,.036)
        rod(a.lerp(b,.856),b,.037,'821e15','Paint')
        rod(a.lerp(b,.843),a.lerp(b,.861),.039,gold,'Paint')
    for i in range(4):
        t=i*.027
        pipe([(-.206+t,y,1.85),(-.271+t,y-.087,2.04),(-.134+t,y-.173,2.151),(.321+t,y-.21,2.122)],.018,'ffce65','Trim')
    finish()
def bj():
    begin('bj')
    green='436656'
    tank='446552'
    fork(green,'273b32')
    driver('87522d','374736')
    offset_parts((-.377,-.465,0))
    x=-.377
    wheel(x,-.781,.325,.171,silver,10)
    box((x,-.388,.788),(.409,.684,.129),'84472b',.058,'Trim',steps=3)
    ball((x,.219,.755),(.176,.232,.145),green,'Paint')
    box((x,-.081,.571),(.34,.506,.316),grey,.071,'Alloy',steps=2)
    for s in (-1,1):
        line([(x+s*.151,.224,.327),(x+s*.161,-.422,.348),(x+s*.135,-.775,.324),(x+s*.151,-.412,.69),(x+s*.151,.122,.74)],.031,dark)
        box((x+s*.34,.186,.433),(.204,.302,.032),dark,.01,'Trim')
        for j in range(4):
            box((x+s*.162,.039,.59+j*.039),(.079,.211,.024),silver,.008,'Alloy')
        rod((x+s*.221,.085,.319),(x+s*.221,-1.121,.268),.043,silver)
        disc((x+s*.221,-1.117,.268),Y,.029,.036,black,'Trim')
    for i in range(10):
        t=.247+i*.308
        box((x,-.779+.365*cos(t),.325+.365*sin(t)),(.203,.131,.031),green,rot=(t-pi/2,0,0))
    box((x,-.913,.807),(.509,.449,.213),'bb7545',.038,'Trim',steps=2)
    for s in (-1,1):box((x+s*.159,-.913,.807),(.041,.466,.224),'593125',.011,'Trim')
    disc((x,-1.132,.558),Y,.109,.084,red,'Paint')
    box((x,-1.159,.455),(.376,.039,.124),dark,.009)
    rod((x,-1.131,.549),(x,-1.157,.453),.025,grey)
    sign(0,(x,-1.183,.457),.344,.107)
    # Separate leaf-sprung sidecar, rounded nose, contrasting red cockpit
    for y in (-.579,.197):
        rod((x,y,.335),(.874,y,.335),.044,dark)
    wheel(.836,-.438,.295,.139,cream,9)
    box((.837,-.438,.619),(.219,.692,.085),green,.034)
    for i in (-1,1):
        rod((.822,-.439,.299),(.788,-.439+i*.262,.609),.027,grey)
    box((.376,-.179,.562),(.718,1.575,.435),green,.196,steps=4)
    ball((.375,.457,.576),(.343,.407,.221),green,'Paint')
    box((.372,-.242,.768),(.601,.818,.116),brass,.055,steps=3)
    box((.371,-.242,.797),(.54,.764,.124),'572c23',.059,'Trim',steps=2)
    box((.371,-.617,.936),(.536,.117,.392),'88482a',.051,'Trim',rot=(.166,0,0),steps=2)
    box((.374,.143,.943),(.588,.046,.332),glass,.019,'Glass',rot=(.356,0,0))
    rod((.063,.085,1.096),(.684,.085,1.096),.018,silver)
    lamp(.369,.817,.609,.084)
    disc((.373,-.832,.875),Z,.158,.302,dark,'Trim',22)
    disc((.373,-.832,.958),Z,.016,.216,silver,'Alloy',20)
    disc((.373,-.832,.974),Z,.029,.153,green,'Paint',18)
    sign(1,(.369,-.976,.567),.483,.139)
    sign(2,(.741,.164,.566),.444,.131,X)
    # A duck passenger wearing a pilot's cap
    ball((.383,-.253,1.033),(.209,.217,.238),'ffca27','Paint')
    ball((.383,-.224,1.343),(.241,.226,.221),'ffca27','Paint')
    ball((.383,-.003,1.297),(.16,.131,.058),'f17617','Paint')
    ball((.383,-.232,1.479),(.231,.218,.117),green,'Paint')
    for s in (-1,1):
        disc((.383+s*.111,-.026,1.372),Y,.042,.089,black,'Trim')
        disc((.383+s*.111,-.002,1.372),Y,.017,.071,glass,'Glass')
        ball((.383+s*.117,.009,1.391),.018,white,'Paint',8,5)
    finish()
def sh():
    begin('sh')
    wine='78152b'
    plum='401528'
    base='fff0cf'
    chassis(.824,-1.389,1.41,.388,.215,cream,11)
    deck([(.333,-2.07,2.098,.63,.198),(.509,-2.147,2.154,.731,.19),(.851,-2.067,2.131,.744,.206),(.996,-1.889,2.107,.681,.207)],wine)
    # The raised hood, separate sculpted fenders and chromed running boards
    box((0,1.302,1.037),(1.018,1.684,.367),base,.165,steps=4)
    for s in (-1,1):
        box((s*.795,-.03,.393),(.376,2.313,.092),plum,.039,steps=2)
        for i in range(2):box((s*(.816+i*.091),-.045,.439),(.022,1.99,.013),silver,0,'Alloy')
        for y in (-1.395,1.409):
            p=get('Paint')
            for j in range(21):
                a=pi*(j/20)
                d=Y*cos(a)+Z*sin(a)
                center=V((s*.752,y,.387))
                row=[]
                for xx,rr,nx,nr in [(-.226,.401,-1,0),(-.216,.443,-.8,.45),(-.159,.493,-.25,.94),(.119,.495,.174,.949),(.196,.451,.72,.411),(.21,.393,1,0)]:
                    row.append(p.vert(center+X*s*xx+d*rr,X*s*nx+d*nr,plum))
                if j:
                    for k in range(5):p.face(last[k],last[k+1],row[k+1],row[k])
                last=row
            disc((s*.944,y,.385),X,.026,.212,silver,'Alloy',24)
            disc((s*.958,y,.385),X,.018,.169,wine,'Paint',24)
            disc((s*.968,y,.385),X,.02,.07,brass,'Alloy',20)
        box((s*.729,-.396,.743),(.06,1.615,.493),base,.027,steps=2)
        box((s*.751,-.391,.945),(.049,1.612,.032),gold,.011)
        for y in (-.876,-.162,.443):
            box((s*.763,y,.715),(.014,.014,.376),wine)
        for y in (-.738,-.019):
            box((s*.779,y,.883),(.043,.183,.043),brass,.013,'Alloy')
        box((s*.671,-.271,1.341),(.093,.066,.678),wine,.026)
        rod((s*.701,.511,1.068),(s*.621,.29,1.657),.037,wine,'Paint')
        rod((s*.676,-1.467,1.055),(s*.611,-1.273,1.671),.065,wine,'Paint')
        for i in range(8):
            box((s*.524,1.083+i*.074,1.061),(.025,.037,.163),plum,.011,rot=(.188,0,0))
        ball((s*.646,1.891,.961),(.162,.181,.152),wine,'Paint')
        lamp(s*.646,2.024,.961,.146)
        disc((s*.682,-2.049,.754),Y,.187,.094,plum,'Paint')
        disc((s*.682,-2.148,.754),Y,.049,.078,red,'Paint')
        rod((s*.059,.524,1.17),(s*.439,.524,1.17),.012,black,'Trim')
        rod((s*.55,.553,1.194),(s*.928,.597,1.27),.018,silver)
        disc((s*.915,.594,1.27),Y,.044,.093,silver)
        sign(1,(s*.777,.136,.704),.491,.137,s*X)
    deck([(.964,-1.61,.595,.715,.15),(1.084,-1.542,.564,.703,.151),(1.602,-1.337,.344,.648,.153),(1.673,-1.269,.286,.615,.167)],glass,'Glass')
    deck([(1.625,-1.403,.399,.717,.156),(1.718,-1.373,.339,.692,.177),(1.78,-1.257,.247,.596,.176)],wine)
    rod((0,.557,1.047),(0,.325,1.663),.016,silver)
    box((0,2.124,.833),(.911,.122,.771),brass,.056,'Alloy',steps=3)
    box((0,2.174,.833),(.828,.074,.681),black,.034,'Trim')
    for i in range(-8,9):box((i*.043,2.216,.835),(.015,.021,.614),silver,.006,'Alloy')
    rod((0,.523,1.224),(0,2.106,1.224),.016,silver)
    rod((0,2.057,1.201),(0,2.057,1.341),.019,brass)
    ball((0,2.084,1.335),(.037,.079,.047),brass,'Alloy',12,7)
    box((0,-1.876,1.037),(1.198,.613,.401),wine,.103,steps=3)
    disc((0,-2.215,.935),Y,.181,.392,black,'Trim',32)
    disc((0,-2.313,.935),Y,.032,.316,base,'Paint',28)
    disc((0,-2.337,.935),Y,.032,.251,wine,'Paint',28)
    disc((0,-2.368,.935),Y,.038,.118,brass,'Alloy',24)
    bumper(2.201,.441,1.898)
    bumper(-2.219,.416,1.891)
    plate(0,2.248,.452,.406)
    plate(0,-2.266,.431,.443)
    finish()
def cq():
    begin('cq')
    c='ffb807'
    chassis(.816,-1.311,1.298,.328,.205,silver,7)
    deck([(.214,-2.034,2.093,.844,.172),(.294,-2.156,2.14,.885,.195),(.58,-2.162,2.148,.891,.207),(.792,-2.137,2.074,.885,.211),(.866,-2.032,1.373,.855,.217),(.889,-1.645,1.065,.841,.229)],c)
    deck([(.868,-1.66,1.069,.854,.179),(1.318,-1.111,.403,.732,.201),(1.409,-.985,.249,.701,.19)],glass,'Glass')
    deck([(1.353,-1.072,.346,.735,.192),(1.424,-.987,.248,.691,.186),(1.466,-.833,.106,.58,.161)],c)
    for s in (-1,1):
        line([(s*.804,.972,.859),(s*.671,.271,1.37)],.036,c,'Paint')
        line([(s*.791,-1.569,.867),(s*.682,-1.017,1.382)],.061,c,'Paint')
        line([(s*.854,-.313,.87),(s*.729,-.382,1.382)],.04,dark,'Trim')
        rod((s*.861,-1.364,.862),(s*.861,.911,.862),.019,dark)
        box((s*.886,0,.354),(.048,2.057,.074),dark,.012,'Trim')
        for y in (-.918,-.094,.812):
            rod((s*.89,y,.382),(s*.894,y,.822),.007,'875309','Trim',6)
        for y in (-.806,.049):
            box((s*.896,y,.766),(.029,.174,.043),dark,.013,'Trim')
        for j in range(21):
            box((s*.896,-.871+j*.087,.432+.065*(j%2)),(.017,.087,.065),dark)
        sign(1,(s*.905,.394,.648),.633,.133,s*X)
        box((s*.591,2.097,.641),(.457,.133,.196),black,.037,'Trim',rot=(.012,-s*.088,-s*.139))
        box((s*.586,2.157,.629),(.364,.071,.149),ice,.022,rot=(.012,-s*.088,-s*.139))
        box((s*.811,2.098,.667),(.065,.118,.137),amber,.018)
        rod((s*.072,.985,.941),(s*.55,.988,.946),.009,black,'Trim')
    box((0,2.123,.369),(1.653,.117,.168),dark,.054,'Trim',steps=2)
    box((0,-2.113,.311),(1.704,.146,.176),dark,.064,'Trim',steps=2)
    box((0,-2.072,.869),(1.471,.147,.036),c,.012)
    rearlights(.582,-2.157,.689,.433,.149)
    vent((0,2.151,.662),1,.792,.182,4)
    mirrors(.833,.591,.983,c)
    plate(0,-2.174,.595,.471)
    plate(0,2.184,.387,.468)
    box((0,-.226,1.461),(.803,.384,.047),dark,.021,'Trim')
    box((0,-.224,1.559),(.751,.335,.188),white,.049,steps=2)
    for s in (-1,1):
        sign(2,(0,-.224+s*.172,1.559),.477,.146,s*Y)
        for i in (-1,1):
            disc((i*.307,-.223+s*.165,1.556),Y,.026,.039,'16ce79','Paint')
    finish()
def panda(o,r,s=1):
    o=V(o)
    def b(d,scale,c):
        ball(o+V((d[0],d[1]*s,d[2]))*r,V(scale)*r,c,'Paint',14,9)
    b((0,0,0),(1,.77,.89),white)
    for k in (-1,1):
        b((k*.706,-.043,.614),(.348,.281,.346),black)
        b((k*.406,.624,.133),(.247,.195,.318),black)
        b((k*.362,.792,.182),(.094,.056,.107),ice)
        b((k*.361,.841,.153),(.059,.041,.062),black)
        b((k*.619,.584,-.205),(.135,.038,.074),'ffaca0')
    b((0,.784,-.158),(.142,.096,.084),black)
    pipe([o+V((a,s*b,c))*r for a,b,c in ((-.167,.737,-.24),(0,.751,-.348),(.167,.737,-.24))],.029*r,black,'Trim')
def cd():
    begin('cd')
    c='36ba8a'
    chassis(.784,-1.183,1.199,.311,.204,white)
    deck([(.267,-1.754,1.786,.784,.224),(.367,-1.857,1.847,.845,.222),(.653,-1.814,1.854,.847,.232),(.728,-1.798,1.831,.831,.241)],white)
    box((0,0,.723),(1.691,3.38,.116),c,.046,steps=2)
    box((0,1.51,.981),(1.616,.601,.663),white,.18,steps=4)
    box((0,1.356,1.556),(1.484,.099,.787),glass,.048,'Glass',rot=(.278,0,0),steps=2)
    for s in (-1,1):
        box((s*.832,0,.43),(.092,1.86,.16),dark,.021,'Trim')
        box((s*.863,0,.324),(.174,1.764,.053),silver,.016,'Alloy')
        for y in (-1.529,-.444,1.348):
            rod((s*.739,y,.666),(s*.739,y-.141,1.994),.042,black)
            rod((s*.739,y-.034,.979),(s*.739,y-.07,1.347),.048,c,'Paint')
        for y in (-.496,.583):
            rod((s*.751,y-.416,1.074),(s*.751,y+.467,1.062),.025,silver)
        for i in range(5):
            y=-1.327+i*.556
            box((s*.856,y,.647),(.027,.211,.083),c,.01,rot=(.4,0,0))
        disc((s*.482,1.776,1.039),Y,.153,.212,black,'Trim',24)
        disc((s*.482,1.861,1.051),Y,.052,.134,ice,'Paint',24)
        disc((s*.482,1.891,1.057),Y,.024,.078,glass,'Glass',20)
        disc((s*.507,1.909,1.092),Y,.012,.026,white,'Paint',12)
        disc((s*.668,1.809,.808),Y,.031,.062,'ffa49f','Paint',18)
        ball((s*.598,.744,2.119),(.259,.248,.239),black,'Paint')
    ball((0,1.831,.944),(.129,.071,.082),black,'Trim')
    pipe([(-.176,1.826,.847),(0,1.843,.772),(.176,1.826,.847)],.016,black,'Trim')
    plate(0,1.86,.487,.442)
    deck([(1.906,-1.712,1.293,.907,.216),(1.993,-1.726,1.312,.92,.223),(2.092,-1.591,1.19,.809,.226),(2.157,-1.339,.924,.601,.221)],white)
    box((0,-1.669,1.991),(1.304,.177,.19),pine,.047,steps=2)
    sign(2,(0,-1.761,1.991),.769,.143)
    for y in (-.893,.424):
        box((0,y,.876),(1.39,.426,.144),pine,.056,'Trim',steps=2)
        box((0,y-.232,1.055),(1.376,.127,.447),c,.045,'Trim',rot=(.1,0,0))
    # Two on-board panda passengers, facing opposite ends
    for x,y,s in [(.291,.504,1),(.167,-1.373,-1)]:
        ball((x,y,1.132),(.243,.223,.256),black,'Trim',12,7)
        panda((x,y+s*.018,1.456),.296,s)
        for dx in (-1,1):
            ball((x+dx*.209,y+s*.079,1.136),(.107,.11,.163),black,'Trim',10,7)
    box((.164,-1.395,.915),(.699,.475,.145),pine,.044,'Trim')
    # Bamboo beside the rear bench
    for i in range(3):
        a=V((-.611+i*.116,-1.409,.793))
        b=V((a.x-.167,-1.544,1.742+i*.059))
        rod(a,b,.046,'78ac40','Trim')
        for f in (.342,.623,.832):
            rod(a.lerp(b,f-.021),a.lerp(b,f+.021),.051,'cee259','Trim')
        leaf(a.lerp(b,.826),b+X*(.235*(-1)**i),.078,'258746')
    box((0,-1.765,.935),(1.48,.161,.469),white,.057,steps=2)
    tail(-1.865,.942,.932,pine,1,.223)
    rearlights(.571,-1.861,.591,.266)
    plate(0,-1.872,.556,.425)
    bumper(-1.845,.355,1.676)
    finish()
def gz():
    begin('gz')
    c='ae2719'
    body='f9e5b1'
    chassis(.831,-1.285,1.279,.321,.218,silver)
    deck([(.254,-2.001,2.016,.807,.193),(.336,-2.074,2.081,.912,.172),(.866,-2.052,2.07,.911,.176),(1.045,-2.042,1.999,.895,.169)],c)
    deck([(1.019,.411,2.014,.889,.139),(1.829,.453,1.677,.821,.154)],glass,'Glass')
    deck([(1.811,-2.046,1.718,.943,.173),(1.953,-2.034,1.702,.913,.209),(2.001,-1.928,1.567,.818,.171)],body)
    box((0,-.823,1.417),(1.791,2.414,.846),body,.041,steps=2)
    for s in (-1,1):
        rod((s*.854,1.918,1.026),(s*.781,1.632,1.855),.053,body,'Paint')
        rod((s*.878,.489,.981),(s*.827,.502,1.852),.055,c,'Paint')
        rod((s*.903,.487,.464),(s*.904,.487,.978),.009,'66261a','Trim')
        box((s*.904,.702,.912),(.048,.233,.046),brass,.015,'Alloy')
        for y in (-1.886,.255):box((s*.895,y,1.427),(.091,.089,.844),c,.029)
        box((s*.901,-.811,1.397),(.106,1.972,.67),'4d2c22',.026,'Trim')
        # Takeaway hatch, scalloped awning, shelves with buns and tea jars
        box((s*.972,-.811,1.033),(.253,2.18,.064),brass,.019)
        box((s*.973,-.811,1.321),(.159,1.872,.041),wood,.012)
        for j in range(11):
            y=-1.776+j*.193
            cc=c if j%2 else body
            box((s*.977,y,1.746),(.334,.196,.057),cc,.012,rot=(0,.328*s,0))
            box((s*1.128,y,1.649),(.044,.193,.12),cc,.017)
        for j in range(6):
            y=-1.59+j*.305
            disc((s*.997,y,1.128),Z,.133,.115,'d69241','Trim',12)
            ball((s*.99,y,1.208),(.091,.091,.059),cream,'Trim',10,6)
            box((s*.984,y,1.432),(.086,.191,.169),['2e846e','dd6334','ead690'][j%3],.027,'Trim')
        box((s*.949,-.779,1.969),(.081,1.434,.204),c,.027)
        sign(1,(s*.992,-.779,1.969),1.211,.174,s*X)
        for j in range(5):
            box((s*.918,-.396+j*.127,.673),(.028,.054,.186),brass,.01,rot=(.21,0,0))
        lamp(s*.608,2.049,.788,.126)
        disc((s*.611,2.077,.561),Y,.061,.059,amber,'Paint')
        box((s*.452,-2.049,1.448),(.72,.057,.598),'633b2d',.026)
        for j in range(4):
            box((s*(.179+j*.181),-2.082,1.446),(.017,.017,.572),brass)
        box((s*.449,-2.082,1.462),(.719,.022,.039),brass)
        box((s*.721,-2.095,1.86),(.14,.118,.166),chili,.048)
    mirrors(.863,1.382,1.219,body)
    vent((0,2.081,.722),1,.767,.235)
    plate(0,2.086,.419,.44)
    tail(-2.081,.92,1.063,gold,2,.246)
    tail(-2.078,1.804,1.097,c,1,.193)
    rearlights(.61,-2.09,.519,.272)
    plate(0,-2.083,.498,.455)
    bumper(-2.075,.332,1.817)
    # Two tiers of bamboo steamers and hand-pleated dumplings
    for z in (2.107,2.327):
        disc((0,-.321,z),Z,.218,.816,'db9e57','Trim',36)
        for i in range(24):
            t=tau*i/24
            box((.818*cos(t),-.321+.818*sin(t),z),(.012,.024,.184),'b56e3c',rot=(0,0,t))
        for h in (-.087,.087):
            ring((0,-.321,z+h),X,Y,.818,.023,'a9622a','Trim')
    disc((0,-.321,2.446),Z,.019,.751,'754523','Trim',32)
    for j in range(7):
        t=tau*j/6
        x=.526*cos(t) if j else 0
        y=-.321+(.526*sin(t) if j else 0)
        lathe(x,y,[(2.44,.164),(2.501,.225),(2.579,.207),(2.648,.099),(2.68,.067)],cream,'Trim',14)
        for i in range(6):
            a=tau*i/6
            rod((x+.138*cos(a),y+.138*sin(a),2.616),(x+.042*cos(a+.38),y+.042*sin(a+.38),2.68),.027,white,'Trim',6,.016)
    finish()
def hrb():
    begin('hrb')
    c='0295ca'
    f='ff7516'
    box((0,-.149,.597),(1.527,3.332,.467),dark,.042,'Trim')
    for s in (-1,1):
        x=s*.865
        for y in (-1.559,-.824,-.113,.608,1.309):
            wheel(x,y,.293,.312,'f4a239',5)
        # Continuous belt with individual rubber grousers
        for i in range(18):
            y=-1.569+i*.169
            for z in (.023,.584):
                box((x,y,z),(.431,.161,.046),black,.009,'Trim')
                box((x,y,.602 if z>.3 else .039),(.454,.062,.041),grey,.008,'Trim')
        for k in (-1,1):
            y=-1.555 if k<0 else 1.306
            for j in range(7):
                a=pi*(j+.5)/7
                box((x,y+k*.281*sin(a),.311+.281*cos(a)),(.444,.143,.043),black,.008,'Trim',rot=(-k*a,0,0))
        box((x,-.121,.702),(.473,3.634,.129),c,.032,steps=2)
        box((x,-.121,.769),(.478,3.629,.035),white,.011)
        rod((x,-1.682,.705),(x,1.584,.705),.046,silver)
        for y in (-1.668,-.574,.478,1.601):
            box((s*1.106,y,.71),(.032,.189,.069),amber,.012)
    deck([(.727,-1.934,1.693,.876,.196),(1.102,-1.897,1.679,.891,.172),(1.278,-1.849,1.469,.856,.163)],c)
    deck([(1.233,-1.194,1.482,.832,.106),(1.893,-1.02,.99,.791,.121)],glass,'Glass')
    deck([(1.868,-1.113,1.083,.869,.161),(1.988,-1.067,1.046,.831,.155),(2.037,-.95,.927,.722,.123)],white)
    for s in (-1,1):
        rod((s*.773,1.42,1.241),(s*.739,.969,1.907),.046,white,'Paint')
        rod((s*.799,-1.117,1.269),(s*.754,-.982,1.926),.052,white,'Paint')
        rod((s*.836,-.076,1.255),(s*.801,-.081,1.913),.044,white,'Paint')
        box((s*.891,-.083,1.034),(.042,3.203,.078),f,.012)
        box((s*.863,.267,1.131),(.055,.194,.059),black,.022,'Trim')
        sign(1,(s*.919,-.628,.965),1.016,.226,s*X)
        box((s*.565,1.667,1.013),(.446,.096,.17),black,.037,'Trim')
        for k in (-1,1):disc((s*.565+k*.092,1.728,1.013),Y,.042,.067,ice,'Paint')
        rod((s*.519,1.404,.671),(s*.767,1.989,.383),.057,silver)
        box((s*.542,-1.521,1.394),(.38,.471,.266),f,.049)
    rod((0,1.474,1.263),(0,1.004,1.911),.026,white,'Paint')
    vent((0,1.692,1.046),1,.554,.222)
    lightbar(.631,2.06,f,1.345)
    # Side-by-side cross-country skis and raised shovel
    for x in (-.439,-.146,.146,.439):
        box((x,-.28,2.103),(.116,1.963,.049),f,.018)
        box((x,.691,2.144),(.113,.241,.042),f,.017,rot=(.388,0,0))
        for y in (-.898,.392):box((x,y,2.085),(.069,.071,.119),dark,.009,'Trim')
    box((0,1.947,.324),(2.213,.174,.548),f,.046,rot=(.178,0,0),steps=2)
    box((0,2.024,.109),(2.237,.106,.094),black,.018,'Trim')
    for i in range(-5,6):
        box((i*.187,2.043,.337),(.078,.023,.272),white,0,rot=(.178,.462,0))
    plate(0,2.083,.361,.461)
    box((0,-1.584,1.214),(1.563,.634,.173),c,.061)
    tail(-1.907,1.059,1.079,white,2,.234)
    rearlights(.679,-1.925,.866,.26,.094)
    plate(0,-1.955,.776,.456)
    bumper(-1.921,.56,1.705)
    finish()
def minitruck(c,accent,l,w,low=False):
    chassis(w-.076,-l+.625,l-.667,.318,.203,cream,6)
    deck([(.252,-l+.111,l-.131,w-.041,.151),(.343,-l,l,w,.173),(.712,-l+.006,l-.048,w,.184),(.781,-l+.036,l-.105,w-.011,.152)],c)
    deck([(.735,.006,l-.104,w-.013,.148),(.948,.009,l-.112,w-.027,.172),(1.083,.031,l-.373,w-.056,.152)],accent)
    deck([(1.069,.042,l-.346,w-.053,.171),(1.728,.159,l-.791,w-.115,.192)],glass,'Glass')
    deck([(1.688,.067,l-.707,w-.056,.129),(1.791,.109,l-.751,w-.098,.149),(1.824,.219,l-.864,w-.184,.139)],c)
    for s in (-1,1):
        rod((s*(w-.103),l-.418,1.052),(s*(w-.161),l-.822,1.733),.04,c,'Paint')
        rod((s*(w-.106),.094,1.042),(s*(w-.148),.205,1.726),.057,c,'Paint')
        box((s*(w-.064),.36,.925),(.132,.191,.047),brass,.021,'Alloy')
        rod((s*w,.117,.379),(s*(w-.065),.117,1.068),.009,dark,'Trim')
        box((s*(w-.011),-.917,.608),(.053,1.829,.076),accent,.019)
        box((s*(w-.055),-.93,.806),(.111,1.914,.071),accent,.021)
        for y in (-1.799,-.952,-.083):
            box((s*(w-.049),y,.913),(.068,.068,.278),brass,.019)
        box((s*(w-.044),-.945,1.026),(.074,1.786,.062),accent,.019)
        box((s*(w+.015),-.517,.59),(.034,.912,.196),accent,.011)
        sign(1,(s*(w+.034),-.517,.59),.881,.167,s*X)
        lamp(s*(w-.247),l-.038,.686,.102)
        disc((s*(w-.136),l-.038,.511),Y,.051,.046,amber,'Paint')
        box((s*(w-.092),l-.592,1.162),(.146,.096,.116),c,.03)
    vent((0,l-.023,.591),1,.526,.149)
    plate(0,l+.032,.399,.45)
    plate(0,-l-.027,.423,.449)
    rearlights(w-.21,-l,.498,.294,.136)
    bumper(-l-.008,.271,2*w-.052)
    tail(-l-.015,.723,.807,accent,2,.169)
def xa():
    begin('xa')
    lacquer='ac1821'
    jadeRoof='0c695c'
    minitruck(lacquer,brass,2.016,.87)
    box((0,-1.036,.819),(1.549,1.72,.153),jadeRoof,.019)
    # Jade-glazed canopy with upswept corners and hanging lanterns
    box((0,.775,1.818),(1.707,1.337,.117),brass,.032)
    for i in range(13):
        y=.123+i*.109
        pts=[]
        for j in range(-8,9):
            t=j/8
            pts.append((.983*t,y,1.883+.091*abs(t)**6+.204*(1-abs(t))**2))
        pipe(pts,.064,jadeRoof,'Paint',7)
    rod((0,.054,2.133),(0,1.497,2.133),.053,gold,'Paint')
    for s in (-1,1):
        rod((s*.972,.062,2.003),(s*.972,1.499,2.003),.044,brass)
        for y in (.169,1.387):
            x=s*.911
            rod((x,y,1.669),(x,y,1.981),.031,gold,'Paint')
            ball((x,y,1.621),(.116,.106,.148),'ee3423','Paint',13,8)
            for z in (1.499,1.747):disc((x,y,z),Z,.036,.076,gold,'Alloy')
            rod((x,y,1.493),(x,y,1.327),.018,gold,'Paint')
            for j in range(3):
                a=pi*j/3
                rod((x,y,1.409),(x+.019*cos(a),y+.027*sin(a),1.289),.011,chili,'Paint',6)
        line([(s*.634,-1.671,.931),(s*.421,-1.546,1.339),(s*.024,-1.314,1.51)],.093,brass)
        for j in range(3):
            y=-1.661+j*.535
            rod((s*.851,y,.82),(s*.851,y,1.191),.033,gold,'Paint')
            ball((s*.851,y,1.201),.058,brass,'Alloy',10,6)
        rod((s*.851,-1.746,1.112),(s*.851,-.249,1.112),.032,brass)
    # Barrel drum, tacked skins, crossed mallets and a cloud motif on each face
    z=1.674
    disc((0,-.991,z),Y,1.151,.69,'ce2325','Paint',36)
    disc((0,-.991,z),Y,.559,.743,lacquer,'Paint',36)
    for s in (-1,1):
        y=-.991+s*.593
        disc((0,y,z),Y,.105,.704,brass,'Alloy',36)
        disc((0,y+s*.052,z),Y,.057,.646,'f5cc84','Trim',36)
        ring((0,y+s*.085,z),X,Z,.546,.022,lacquer,'Paint')
        ring((0,y+s*.089,z),X,Z,.437,.013,'bb6430','Paint')
        for j in range(18):
            a=tau*j/18
            ball((.666*cos(a),y+s*.059,z+.666*sin(a)),.038,gold,'Alloy',8,5)
        ring((0,-.991+s*.273,z),X,Z,.746,.027,brass,'Alloy')
        if s<0:
            for j in range(3):
                points=[]
                for i in range(21):
                    t=tau*j/3+i*.284
                    r=.074+i*.016
                    points.append((r*cos(t),y-.094,z+r*sin(t)))
                pipe(points,.028,lacquer,'Paint',7)
        box((s*.386,-1.709,.982),(.147,.149,.315),jadeRoof,.022)
        box((s*.376,-1.726,1.129),(.151,.21,.096),gold,.027)
        a=V((-.402*s,-1.762,1.111))
        b=V((.623*s,-1.836,2.468))
        rod(a,b,.036,wood,'Trim',10,.047)
        rod(a,a.lerp(b,.217),.042,black,'Trim',10)
        ball(b,.132,chili,'Paint')
        ring(b,X,Z,.133,.014,gold)
    finish()
def hz():
    begin('hz')
    c='317865'
    pottery='a2dbc0'
    minitruck(c,'e4c280',1.913,.805,True)
    # Lacquered bamboo cab, tea baskets and fresh tips
    for i in range(9):
        x=-.644+i*.161
        rod((x,.081,1.803),(x,1.127,1.813),.051,'9eab4b','Trim',9)
    for y in (.171,1.053):
        rod((-.771,y,1.836),(.771,y,1.835),.036,brass)
    for s in (-1,1):
        for j in range(3):
            y=-1.493+j*.504
            x=s*.681
            lathe(x,y,[(.864,.128),(1.137,.183),(1.169,.178)],'c49549','Trim',12)
            for h in (.981,1.144):disc((x,y,h),Z,.034,.179,wood,'Trim',12)
            for k in range(5):
                a=tau*k/5
                leaf((x,y,1.117),(x+.177*cos(a),y+.171*sin(a),1.279+.06*cos(a*3)),.054,'4a9747')
    # A jade pot with one continuous loop handle and curved pouring spout
    y=-.961
    lathe(0,y,[(.875,.303),(.994,.373),(1.148,.523),(1.343,.579),(1.539,.568),(1.733,.491),(1.827,.341),(1.905,.329)],pottery,'Paint',32)
    ring((0,y,1.371),X,Y,.578,.024,pine)
    ring((0,y,1.568),X,Y,.566,.017,pine)
    lathe(0,y,[(1.887,.364),(1.932,.421),(1.983,.351),(2.031,.177),(2.058,.088)],pottery)
    ring((0,y,1.921),X,Y,.415,.018,'d4a052')
    ball((0,y,2.086),(.132,.132,.096),pine,'Paint')
    pipe([(-.445,y,1.703),(-.639,y,1.849),(-.789,y,1.827),(-.881,y,1.676),(-.817,y,1.498),(-.649,y,1.364),(-.445,y,1.33)],.063,pine,'Paint',10)
    pipe([(.445,y,1.362),(.587,y,1.452),(.674,y,1.679),(.729,y,1.819),(.868,y,1.93)],.091,pottery,'Paint',12)
    tip=V((.868,y,1.93))
    axis=V((.81,0,.62))
    disc(tip,axis,.061,.128,pine,'Paint',16)
    disc(tip+axis*.033,axis,.018,.072,black,'Trim',16)
    for s in (-1,1):
        leaf((0,y,2.148),(s*.39,y+s*.063,2.389),.099,'237942')
        leaf((0,y-.579,1.383),(s*.204,y-.572,1.538),.054,'237942')
        leaf((0,1.591,1.053),(s*.097,1.63,1.153),.036,'2e8551')
    leaf((0,y,2.131),(.024,y-.117,2.469),.079,'5cae46')
    finish()
def sy():
    begin('sy')
    c='f65827'
    b='138fbd'
    driver('20baca','ffcf24')
    for p in parts.values():
        p.vertices=[(x*.84,y,z) for x,y,z in p.vertices]
    offset_parts((-.302,-.36,-.072))
    hub=V((-.302,.603,1.138))
    tangent=V((0,-.634,.773))
    ring(hub,X,tangent,.293,.022,black,'Trim',24)
    for j in range(3):
        a=tau*j/3
        rod(hub,hub+.282*(X*cos(a)+tangent*sin(a)),.02,silver)
    rod((-.304,.868,.856),hub,.048,dark)
    ball(hub,.073,c,'Paint',10,7)
    for y in (-1.174,1.174):
        disc((0,y,.389),X,1.73,.075,grey)
        for s in (-1,1):
            wheel(s*.826,y,.391,.361,cream,6)
            for i in range(3):
                rod((s*.45,y-.211+i*.197,.644),(s*.843,y,.396),.036,grey)
            box((s*.724,y,.832),(.51,1.046,.108),c,.044,steps=2)
            for a in (-1,1):
                box((s*.746,y+a*.508,.749),(.447,.316,.121),c,.048,rot=(-a*.513,0,0),steps=2)
    box((0,-.018,.456),(1.357,2.985,.223),dark,.046,'Trim')
    box((0,-1.017,.713),(1.442,1.134,.426),c,.102,steps=3)
    box((0,1.077,.721),(1.382,1.122,.425),c,.112,steps=3)
    box((0,1.146,.929),(.432,.917,.023),b,.011)
    for s in (-1,1):
        x=s*.619
        line([(x,-1.51,.715),(x,-.729,1.824),(x,-.606,1.929),(x,.352,1.93),(x,.471,1.829),(x,.906,.831)],.053,dark,'Alloy')
        rod((x,-.718,1.782),(x,-.694,.623),.047,dark)
        for h in (.514,.643):
            rod((s*.712,-1.049,h),(s*.711,1.227,h),.047,b,'Paint')
        box((s*.327,-.036,.661),(.551,.612,.152),dark,.064,'Trim',steps=2)
        box((s*.327,-.358,.912),(.568,.165,.693),dark,.074,'Trim',rot=(.183,0,0),steps=2)
        box((s*.327,-.411,1.329),(.298,.144,.145),b,.058,steps=2)
        rod((s*.841,-.446,.686),(s*.841,.447,.684),.036,silver)
        lamp(s*.476,1.614,.786,.119)
        line([(s*.796,1.415,.407),(s*.716,1.711,.422),(s*.557,1.789,.438),(0,1.789,.438)],.052,dark)
        rears=V((s*.594,-1.541,.682))
        disc(rears,Y,.173,.108,dark,'Trim')
        disc(rears-Y*.102,Y,.039,.078,red,'Paint')
        disc((s*.58,-1.676,.458),Y,.263,.062,silver,'Alloy',18)
        disc((s*.58,-1.806,.458),Y,.033,.05,black,'Trim',16)
    for y in (-.616,.336):
        rod((-.681,y,1.928),(.683,y,1.928),.047,black)
    for x in (-.457,-.179,.119,.422):
        disc((x,.445,1.911),Y,.171,.111,black,'Trim',16)
        disc((x,.539,1.911),Y,.035,.083,ice,'Paint',16)
    box((0,.841,1.118),(1.186,.033,.398),glass,.016,'Glass',rot=(.419,0,0))
    rod((-.612,.763,1.314),(.617,.763,1.314),.024,silver)
    vent((0,1.643,.708),1,.659,.244,5)
    plate(0,1.789,.478,.436)
    plate(0,-1.633,.443,.395)
    disc((0,-1.527,.986),Y,.332,.412,black,'Trim',28)
    disc((0,-1.708,.986),Y,.045,.285,silver,'Alloy',24)
    disc((0,-1.737,.986),Y,.034,.212,b,'Paint',24)
    sign(1,(0,-1.758,.985),.356,.11)
    # Lagoon and sunset surfboards, longitudinal racing lines and roof ties
    for i in range(2):
        x=(-.278,.278)[i]
        ball((x,-.109,2.054),(.265,1.453,.074),('ff4672','1de2d5')[i],'Paint',22,11)
        ball((x,-.105,2.076),(.049,1.353,.059),cream,'Paint',16,8)
        quad([(x,-1.29,2.081),(x,-1.322,2.227),(x,-1.004,2.087)],b,X)
        quad([(x,-1.29,2.081),(x,-1.322,2.227),(x,-1.004,2.087)],b,-X)
        for y in (-.616,.336):
            pipe([(x-.253,y,1.933),(x-.267,y,2.074),(x-.208,y,2.154),(x+.217,y,2.154),(x+.252,y,2.081),(x+.252,y,1.933)],.017,'ffcf36','Trim',6)
    finish()
for fn in (wh,bj,sh,cq,cd,gz,hrb,xa,hz,sy):fn()
bpy.ops.object.select_all(action='DESELECT')
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        v=area.spaces.active
        v.overlay.show_overlays=False
        v.shading.color_type='VERTEX'
        v.region_3d.view_distance=18.6
        v.region_3d.view_location=(0,0,1.136)
        v.region_3d.view_rotation=V((-3,16,-13)).to_track_quat('-Z','Y')
assert len([o for o in bpy.data.objects if o.name.startswith('Garage_')])==10
assert all(img.packed_file for img in bpy.data.images)
bpy.ops.wm.save_as_mainfile(filepath=str(BASE/'城市车队.blend'),compress=True)
