"""Manufacture seven additional hulls using the shared Blender component library."""
from pathlib import Path
root=Path(__file__).resolve().parent
src=(root/'build.py').read_text(encoding='utf8')
exec(src[:src.index("group=collection('01")]+src[src.index('def export(name)'):src.index("export('Falcon07')")])
import json
ships=[
 ['Falcon07','猎隼 07','后掠翼 · 双涡轮','ff6615',[[-1.17,.05,.39],[1.17,.05,.39]]],
 ['Needle','蓝针','双叉机鼻 · 单主炉','00b7e8',[[0,.05,.61]]],
 ['Bulldog','赤焰','短轴重装 · 双侧舱','e70a2e',[[-2.05,.05,.51],[2.05,.05,.51]]],
 ['Manta','金鳐','无尾飞翼 · 三喷口','ffc21a',[[-1.05,0,.32],[0,.08,.39],[1.05,0,.32]]],
 ['Halo','紫环','环形升力扇 · 双推进','8d52ed',[[-.84,0,.32],[.84,0,.32]]],
 ['Specter','幽灵','折角隐身翼 · 单主炉','00efb0',[[0,.12,.52]]],
 ['Trident','海王','分体浮筒 · 双远置引擎','1747ee',[[-2.32,.03,.36],[2.32,.03,.36]]],
 ['Atlas','擎天','四臂机架 · 四喷口','fb7530',[[-1.94,.5,.31],[1.94,.5,.31],[-1.94,-.44,.31],[1.94,-.44,.31]]]
]
(root.parent/'public'/'fleet.mjs').write_text('export const fleet='+json.dumps(ships,ensure_ascii=False),encoding='utf8')
def port(x,z,r):
    q=r/.4
    for y,a,b,len_,m in [(-2.68,.9,1.54,1.69,dark),(-2.80,1,1.48,.36,metal),(-2.9,1,1.32,.14,chrome),(-2.91,.86,1.015,.11,blue),(-2.86,.01,.92,.23,hot),(-2.29,.96,1.64,.1,accent),(-1.99,.93,1.6,.13,metal)]:
        nozzle('Thruster',x,y,z,a*r,b*r,len_,m,24)
    for j in range(14):
        a=j*2*pi/14
        box('Vector vane',(x+sin(a)*1.49*r,-2.54,z+cos(a)*1.49*r),(.19*q,.52,.065*q),dark,.009,a,'Y')
def panel(tag,path,z,thick,m,bank=0):
    v=[(x,y,z+k*thick+abs(x)*bank) for k in [-.5,.5] for x,y in path]
    n=len(path)
    return create(tag,v,[tuple(range(n)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n)for i in range(n)],m,.025)
def sides(tag,path,z,t,m,bank=0):
    for d in [-1,1]:panel(tag,[(x*d,y) for x,y in path],z,t,m,bank)
def cab(y,z,w,length):
    for m,h in [(dark,-.083),(glass,0)]:
        o=loft('Bubble',[(y+i*length,0,z+h,w*a,b*w) for i,a,b in [(-1,.44,.17),(-.61,.96,.68),(0,1,.71),(.7,.81,.41),(1,.19,.07)]],m,0,True)
        o.modifiers.new('Contour','SUBSURF').levels=2
def vents(x,y,z,w,n=6):
    box('Inlet',(x,y,z),(w+.07,n*.13,.077),dark)
    for j in range(n):box('Grille',(x,y+(j-(n-1)/2)*.13,z+.068),(w,.058,.079),metal,.008,.28)
for idx,(name,title,style,col,ports) in enumerate(ships):
    if not idx:continue
    for obj in list(bpy.data.objects):bpy.data.objects.remove(obj,do_unlink=True)
    parts.clear()
    group=collection(name+' | Airframe')
    base=paint(name+' paint',col,.28)
    accent=white
    if idx in [5,7]:base,accent=dark,base
    if idx==3:accent=dark
    if idx==1:
        loft('Dart',[(-2.38,0,.05,.84,.74),(-.77,0,.06,1.03,.74),(2.82,0,.08,.29,.25)],base,.08)
        cab(.08,.62,.7,1.74)
        sides('Boom',[(.5,-1),(2.72,-1.7),(2.39,-.38),(.67,.64)],0,.46,metal)
        for d in [-1,1]:
            loft('Split blade',[(-2.8,d*2.56,.1,.11,.17),(-.59,d*2.13,.05,.57,.5),(2.77,d*1.33,.1,.34,.32),(4.65,d*1.08,.07,.045,.084)],base,.034)
            fin('Stabilizer',d*2.33,[(-2.66,0),(-2.97,1.53),(-2.44,1.37),(-.46,.12)],.105,white,.03,d*.18)
            vents(d*2.07,-.4,.545,.46)
            box('Light',(d*1.655,1.86,.444),(.116,2.28,.045),blue,.01,d*.226,'Z')
    elif idx==2:
        loft('Block',[(-2.18,0,0,1.51,.53),(.86,0,.17,1.9,.59),(2.91,0,.04,1.36,.32),(3.26,0,.01,1.15,.12)],dark,.085)
        loft('Cab fairing',[(-1.95,0,.3,.98,.32),(.2,0,.41,1.51,.46),(2.96,0,.13,1.21,.23)],base,.075)
        cab(.91,.77,1.09,1.27)
        for d in [-1,1]:
            x=d*2.05
            loft('Armored pod',[(-2.11,x,0,.88,.84),(1.58,x,.02,1,.91),(3.17,x,.03,.56,.43)],base,.093)
            vents(x,-.39,.904,.88,10)
            box('Shoulder stripe',(x,1.41,.938),(1.15,.32,.059),white)
            box('Wing support',(d*1.46,-2,.77),(.125,.5,1.17),metal)
            box('Rear flare',(d*1.16,-2.325,.16),(.83,.148,.087),amber)
        box('Rear wing',(0,-2.16,1.45),(4.92,.79,.154),dark,.039,-.19)
        box('Wing edge',(0,-2.53,1.53),(4.91,.052,.058),base)
    elif idx==3:
        sides('Manta wing',[(0,4.35),(1.38,3.02),(3.2,-1.44),(3.08,-2.57),(2.1,-1.58),(.3,-2.28),(0,-2.02)],0,.46,base,.066)
        sides('Ring stripe',[(1.17,2.81),(2.91,-1.19),(2.69,-1.51),(1.16,1.89)],.263,.042,dark,.066)
        loft('Center', [(-2,0,.13,1.63,.53),(.11,0,.14,1.38,.59),(4.39,0,.1,.097,.18)],base)
        cab(.68,.68,.89,1.64)
        for d in [-1,1]:
            vents(d*1.79,.04,.39,.47)
            box('Footlight',(d*2.56,-1.67,.404),(.57,.091,.09),blue)
    elif idx==4:
        loft('Orbiter',[(-2.21,0,0,1.48,.55),(.71,0,.11,1.12,.59),(3.93,0,.19,.27,.15)],base,.09)
        cab(.18,.61,.77,1.63)
        for d in [-1,1]:
            box('Arm',(1.32*d,0,0),(1.32,2.42,.31),metal,.084)
            for R,r,y,m in [(1.13,.82,0,base),(.89,.84,.25,blue),(.27,.04,.03,white)]:
                o=nozzle('Lift fan',2.09*d,y,0,r,R,.38 if not y else .069,m,48)
                o.rotation_euler.x=pi/2
            for j in range(16):
                a=j*pi/8
                box('Impeller',(2.09*d+sin(a)*.57,cos(a)*.57,.15),(.13,.623,.065),dark,.01,-a+.26,'Z')
            fin('Antenna',d*.67,[(-2.33,.26),(-2.77,1.44),(-1.99,1.1),(-1,.33)],.121,white,.031,d*.32)
        loft('Keel',[(-1.6,0,.62,.17,.088),(.01,0,1.11,.111,.071),(3.8,0,.34,.076,.062)],white)
    elif idx==5:
        sides('Scythe',[(0,4.6),(3.13,-1.68),(3.1,-3.18),(2.15,-1.37),(1.64,-2.15),(.69,-.88),(0,-1.71)],.19,.25,base,-.08)
        sides('Sweep',[(.41,3.22),(2.83,-1.56),(3.02,-2.66),(2.68,-1.75)],.335,.039,accent,-.08)
        loft('Stealth',[(-2.47,0,.07,.92,.69),(.12,0,.07,1.16,.54),(4.68,0,.16,.06,.06)],base,.027)
        cab(.72,.52,.61,1.8)
        for d in [-1,1]:
            fin('Sawtooth',d*1.07,[(-2.17,.13),(-2.54,1.13),(-1.92,1.2),(1.04,.21)],.124,metal,.011,d*.7)
            fin('Tip',d*1.07,[(-2.53,1.13),(-2.56,1.21),(-1.85,1.27),(-1.94,1.14)],.135,accent,.008,d*.7)
            vents(1.79*d,-.46,.196,.31)
    elif idx==6:
        loft('Trident bow',[(-2.22,0,.09,.33,.28),(-.4,0,.17,.92,.67),(1.08,0,.18,.68,.49),(4.86,0,.04,.12,.14)],white)
        cab(-.02,.73,.63,1.35)
        for d in [-1,1]:
            for y in [-1.63,.46]:
                box('Bridge',(d*1.35,y,.14),(2.24,.6,.26),metal,.045,-d*.24,'Z')
                box('Guide',(d*1.35,y,.29),(2.24,.135,.055),blue,.012,-d*.24,'Z')
            loft('Outrigger',[(-2.21,2.32*d,.04,.62,.6),(.65,2.44*d,.07,.74,.56),(2.62,2.12*d,.08,.59,.34),(4.06,1.87*d,.11,.06,.1)],base,.044)
            vents(d*2.37,-.75,.64,.62)
            fin('Foil',2.45*d,[(-1.85,.29),(-2.41,1.86),(-1.84,1.67),(.6,.24)],.155,white,.03,d*.23)
            box('Fairing mark',(2.35*d,1.08,.566),(.23,.96,.08),white,.014,-.08)
    else:
        loft('Carrier',[(-2.56,0,.03,1.07,.62),(.7,0,.14,1.26,.74),(3.66,0,0,.81,.39)],base,.09)
        cab(1.43,.77,.92,1.54)
        for d in [-1,1]:
            box('Beams',(1.72*d,-.3,0),(2.34,1.38,.56),metal,.083)
            for z in [-.44,.5]:
                loft('X pod',[(-2.36,d*1.94,z,.52,.47),(-.2,d*2.41,z,.61,.57),(1.6,d*2.74,z,.38,.26)],accent,.057)
            box('Armor',(d*1.99,-.85,1.006),(.71,1.27,.12),dark,.043)
            vents(d*1.99,-.82,1.091,.49)
        vents(0,-1.31,.75,1.18,10)
        for i in range(3):box('Bumper',(0,-2.57,i*.25-.19),(1.63,.18,.128),accent)
    group=collection(name+' | Docking hardware')
    for d in [-1,1]:
        box('Rail mount',(.57*d,-1.57,.59),(.22,1.35,.24),dark,.022)
        for k in range(4):
            box('Catch',(.57*d,-1.98+k*.25,.745),(.26,.132,.091),chrome,.009)
        box('Docking LED',(.57*d,-2.264,.65),(.15,.048,.089),amber,.009)
    group=collection(name+' | Propulsion')
    for x,z,r in ports:port(x,z,r)
    export(name)
    studio(name,(0,.32,.26),(8.5,-10.7,7.7))
    print('FINISHED',name,flush=True)
