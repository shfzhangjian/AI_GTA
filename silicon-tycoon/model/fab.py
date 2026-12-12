"""Rebuild the process plants. Run Blender in background with --python fab.py.
One Blender unit is one campus unit. The south wall has negative Y.
All objects are batched into a single mesh per finish per building.
"""
from math import sin, cos, pi, tau
from mathutils import Vector
from pathlib import Path
from collections import defaultdict
import bpy

OUT = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0

# Enamel, powder coating, zinc, photovoltaics and glass
def linear(h):
    u=int(h,16)/255.
    return u/12.92 if u <=.04045 else ((u+.055)/1.055)**2.4

finishes={
 'pearl':'F6F9FF','white':'DFEBF7','bone':'C5D8E8','roof':'9BAFC1','grey':'7E96AC',
 'concrete':'99AEB9','steel':'56738D','dark':'314B67','ink':'142F4F',
 'glass':'1A577F','pane':'2776A0','aqua':'00C8D9','sky':'79EBED','teal':'0793B1',
 'blue':'1766C9','cobalt':'124CA9','lightblue':'309CE4','pv':'174777',
 'orange':'F77721','tangerine':'FFB020','yellow':'FFD243','scarlet':'EA493C',
 'silver':'C2D1DE','zinc':'93ACBC','oak':'BB8152','honey':'E9AC6C'}
materials={}
for code,h in finishes.items():
    m=bpy.data.materials.new(code)
    rgba=(*(linear(h[i:i+2]) for i in (0,2,4)),1)
    m.diffuse_color=rgba
    m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=rgba
    p.inputs['Roughness'].default_value=.32 if code in ('glass','pane','pv') else .65
    p.inputs['Metallic'].default_value=.23 if code in ('silver','zinc') else .06
    materials[code]=m

meshdata=defaultdict(lambda:([],[],[]))
def add(m,verts,faces,smooth=False):
    v,f,s=meshdata[m]
    i=len(v)
    v.extend(verts)
    f.extend(tuple(i+x for x in face) for face in faces)
    s.extend([smooth]*len(faces))

# 2.5D beveled extrusions with flat normals and actual corner chamfers.
def box(m,x,y,z,w,d,h,b=0,r=0):
    if min(w,d,h)<=0: raise ValueError((m,x,y,z,w,d,h))
    a,c,e=w*.5,d*.5,h*.5
    b=min(b,.45*min(w,d,h))
    def point(u,v,k): return (x+u*cos(r)-v*sin(r),y+v*cos(r)+u*sin(r),z+k)
    def quad(A,B,k): return [point(u*A,v*B,k) for u,v in ((-1,-1),(1,-1),(1,1),(-1,1))]
    if b==0:
        vs=quad(a,c,-e)+quad(a,c,e)
        fs=[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)]
    else:
        ring=[(-a+b,-c),(a-b,-c),(a,-c+b),(a,c-b),(a-b,c),(-a+b,c),(-a,c-b),(-a,-c+b)]
        vs=quad(a-b,c-b,-e)+[point(u,v,k) for k in (-e+b,e-b) for u,v in ring]+quad(a-b,c-b,e)
        fs=[(3,2,1,0),(20,21,22,23)]
        for i in range(4):
            j=(i+1)%4
            a1=4+i*2
            a2=4+j*2
            fs += [(i,j,a1+1,a1),(j,a2,a1+1),(a1+8,a1+9,20+j,20+i),(a1+9,a2+8,20+j)]
        fs.extend((i+4,(i+1)%8+4,(i+1)%8+12,i+12) for i in range(8))
    add(m,vs,fs)
B=box
def turn(m,x,y,profile,n=20,smooth=True):
    rings=[[(x+cos(i*tau/n)*r,y+sin(i*tau/n)*r,z) for i in range(n)] for z,r in profile]
    for a,b in zip(rings,rings[1:]):
        add(m,a+b,[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],smooth)
    add(m,rings[0][::-1]+rings[-1],[range(n),range(n,2*n)])
def cyl(m,x,y,z,r,h,n=20):
    turn(m,x,y,[(z-h/2,r),(z+h/2,r)],n)

def pipe(m,r,points,fillet=.14,n=8):
    """Tubes with true radial normals and rounded bends."""
    ps=[Vector(pt) for pt in points]
    curve=[ps[0]]
    for a,b,c in zip(ps,ps[1:],ps[2:]):
        radius=min(fillet,(a-b).length*.45,(b-c).length*.45)
        g=(a-b).normalized()*radius
        f=(c-b).normalized()*radius
        for u in range(5):
            t=u*pi/8
            curve.append(b+g*(1-sin(t))+f*(1-cos(t)))
    curve.append(ps[-1])
    side=None
    vs=[]
    fs=[]
    for i,x in enumerate(curve):
        t=(curve[min(len(curve)-1,i+1)]-curve[max(0,i-1)]).normalized()
        if side is None: side=t.orthogonal().normalized()
        up=t.cross(side).normalized()
        side=up.cross(t).normalized()
        vs.extend(x+side*r*cos(j*tau/n)+up*r*sin(j*tau/n) for j in range(n))
        if i:
            fs.extend(tuple(k+(i-1)*n for k in [j,(j+1)%n,(j+1)%n+n,j+n]) for j in range(n))
    add(m,vs,fs,True)
    add(m,vs[:n][::-1]+vs[-n:],[range(n),range(n,n*2)])

def label(s,m,x,y,z,w,h,right=False):
    c=bpy.data.curves.new('Mark','FONT')
    c.body=s
    c.align_x=c.align_y='CENTER'
    c.size=1
    c.shear=.07
    c.space_character=1.02
    c.extrude=.013
    c.resolution_u=5
    o=bpy.data.objects.new('Sign',c)
    bpy.context.scene.collection.objects.link(o)
    font=Path('/System/Library/Fonts/Supplemental/Arial Black.ttf')
    if font.exists(): c.font=bpy.data.fonts.load(str(font),check_existing=True)
    deps=bpy.context.evaluated_depsgraph_get()
    a=o.evaluated_get(deps).to_mesh()
    v=[v.co.copy() for v in a.vertices]
    lo=[min(v[i] for v in v) for i in (0,1)]
    hi=[max(v[i] for v in v) for i in (0,1)]
    vs=[]
    for p in v:
        u,t=((p[i]-lo[i])/(hi[i]-lo[i])-.5 for i in (0,1))
        vs.append((x+p.z,y+w*u,z+h*t) if right else (x+w*u,y-p.z,z+h*t))
    add(m,vs,[list(p.vertices) for p in a.polygons])
    bpy.data.objects.remove(o,do_unlink=True)
    bpy.data.curves.remove(c)

def roof(x,y,z,w,d):
    # Curb, parapet, coping, perimeter flashing
    B('grey',x,y,z+.018,w-.14,d-.14,.04)
    B('roof',x,y,z+.038,w-.38,d-.38,.045)
    for u in (-1,1):
        for k,t,a,c in [(x,y+u*(d-.11)/2,w,.11),(x+u*(w-.11)/2,y,.11,d-.20)]:
            B('bone',k,t,z+.105,a,c,.215,.015)
            B('pearl',k,t,z+.21,a+.03,c+.03,.045,.009)

def fan(x,y,z,s=1):
    # Circular fan, impeller vanes, blade guard and brushed cap
    cyl('steel',x,y,z+.035*s,.53*s,.08*s,24)
    cyl('silver',x,y,z+.093*s,.54*s,.06*s,24)
    cyl('ink',x,y,z+.122*s,.46*s,.02*s,24)
    for i in range(9):
        r=i*tau/9
        B('steel',x+s*.275*cos(r),y+s*.275*sin(r),z+.14*s,.296*s,.098*s,.02*s,0,r+.35)
    cyl('bone',x,y,z+.156*s,.115*s,.07*s,12)
    cyl('grey',x,y,z+.19*s,.065*s,.028*s,12)
def cooler(x,y,z,n=2,s=1):
    w,d=1.41*s,(n*1.25+.2)*s
    B('dark',x,y,z+.14*s,w-.18*s,d-.16*s,.28*s,.025*s)
    B('white',x,y,z+.48*s,w,d,.58*s,.042*s)
    B('bone',x,y,z+.78*s,w+.036*s,d+.036*s,.08*s,.02*s)
    for k in range(n): fan(x,y+(k-(n-1)*.5)*1.25*s,z+.82*s,s)
    for sign in (-1,1):
        B('steel',x+sign*w/2,y,z+.475*s,.018*s,d-.16*s,.4*s)
        B('steel',x,y+sign*d/2,z+.475*s,w-.17*s,.018*s,.4*s)
        for i in range(3):
            B('roof',x+sign*(w/2+.014*s),y,z+(.34+.135*i)*s,.04*s,d-.18*s,.052*s)
            B('roof',x,y+sign*(d/2+.014*s),z+(.34+.135*i)*s,w-.18*s,.04*s,.052*s)
        for i in range(n-1):
            B('bone',x+sign*(w/2+.02*s),y+(i-(n-2)*.5)*1.25*s,z+.475*s,.044*s,.08*s,.46*s)

def railing(x1,y1,x2,y2,z,color='silver',h=.39):
    l=round(((x2-x1)**2+(y2-y1)**2)**.5/.74)+1
    for i in range(l+1):
        B(color,x1+(x2-x1)*i/l,y1+(y2-y1)*i/l,z+h/2,.028,.028,h)
    for i in (.47,1):
        B(color,(x1+x2)/2,(y1+y2)/2,z+h*i,abs(x2-x1)+.035,abs(y2-y1)+.035,.026)

def window(x,y,z,w,h,n,right=False,m='glass',frame='bone'):
    def draw(c,u,t,k,a,d):
        if right: B(c,x+d,y+u,z+t,.042,k,a)
        else: B(c,x+u,y-d,z+t,k,.042,a)
    draw(m,0,0,w,h,0)
    for j in range(n):
        if j%4 in (1,2): draw('pane',w*((j+.5)/n-.5),.055*h,w/n,.86*h,.005)
    for j in range(n+1): draw(frame,w*(j/n-.5),0,.036,h,.028)
    for sign in (-1,1): draw(frame,0,h*.5*sign,w+.06,.05,.03)
    draw(frame,0,h*.19,w,.027,.026)
def panel(x,y,z,w,h,n,right=False):
    for i in range(1,n):
        t=w*(i/n-.5)
        if right: B('bone',x,y+t,z,.016,.025,h)
        else: B('bone',x+t,y,z,.025,.016,h)
def stairs(x,y,w):
    for i in range(3):
        B('bone',x,y-.115*i,.058*(3-i)/2,w,.21,.058*(3-i),.016)
def service(x,y,w=1.13,h=1.18):
    B('dark',x,y,h*.5+.05,w+.18,.135,h+.10,.028)
    B('roof',x,y-.07,h*.478,w,.04,h*.95)
    for j in range(6): B('bone',x,y-.09,(j+1)*h/7,w,.025,.038)
    B('white',x,y-.16,h+.067,w+.25,.37,.087,.02)
    for j in (-1,1):
        cyl('yellow',x+j*(w/2+.095),y-.22,.184,.048,.365,8)
        cyl('dark',x+j*(w/2+.095),y-.22,.227,.049,.068,8)
def stack(x,y,z,h,r,band='orange'):
    # Capped process exhaust. z+h gives the flue element's outlet.
    turn('silver',x,y,[(z,r*1.45),(z+.28,r*1.45),(z+.54,r*1.05),(z+h-.3,r*.87),(z+h-.23,r*.99),(z+h,r*.99)])
    for i in range(1,int((h-.53)/.73)):
        cyl('grey',x,y,z+.73*i,r*(1.12-.174*i*.73/h),.05)
    for k in (.39,.88): cyl(band,x,y,z+h-k,r*.968,.24)
    cyl('dark',x,y,z+h,r*.81,.012)
def tank(x,y,z,r,h,color='silver',band='aqua'):
    cyl('steel',x,y,z+.1,r*1.02,.2)
    turn(color,x,y,[(z+.126,r*.84),(z+.21,r),(z+h-r*.47,r),(z+h-r*.24,r*.915),(z+h-r*.09,r*.64),(z+h,r*.23)],24)
    for k in (.15,.64): cyl('grey',x,y,z+h*k,r*1.022,.048,24)
    cyl(band,x,y,z+h*.79,r*1.01,.083*h,24)
    cyl('white',x,y,z+h*.875,r*1.01,.024*h,24)
    cyl('zinc',x,y,z+h+.053,r*.22,.125,12)

def hatch(x,y,z,m='bone'):
    B('steel',x,y,z+.09,.89,.72,.19,.03)
    B(m,x,y,z+.228,.98,.8,.125,.028)
    for i in range(6): B('grey',x,y-.264+.103*i,z+.292,.70,.045,.023)

def fab():
    # Class 1 cleanroom plant. White suspended wall panels above an
    # exposed service plinth and a continuously glazed interstitial deck.
    x,y,w,d=-.83,.54,9.66,7.14
    B('steel',x,y,.15,w+.08,d+.075,.30,.04)
    B('bone',x,y,.99,w,d,1.46,.029)
    B('white',x,y,2.175,w,d,1.18,.032)
    B('ink',x,y,2.876,w-.08,d-.08,.46)
    B('aqua',x,y,3.145,w+.022,d+.022,.176,.023)
    B('white',x,y,3.988,w,d,1.512,.042)
    B('pearl',x,y,4.764,w+.04,d+.04,.16,.025)
    roof(x,y,4.844,w,d)
    for z in (1.63,2.653): B('grey',x,y,z,w+.025,d+.025,.054)
    for s in (-1,1):
        v=y+s*d/2
        u=x+s*w/2
        panel(x,v,3.98,w,1.45,9)
        panel(x,v,2.14,w,.92,9)
        panel(u,y,3.98,d,1.45,7,True)
        panel(u,y,2.14,d,.92,7,True)
        for i in range(17): B('steel',x+(i-8)*.555,v-s*.028,2.87,.042,.068,.385)
        for i in range(13): B('steel',u-s*.028,y+(i-6)*.542,2.87,.068,.042,.385)
    # Glazed control room with a bright eave and offset column.
    B('glass',-3.54,-3.37,1.42,3.89,.82,2.833,.055)
    window(-3.54,-3.772,2.01,3.85,1.345,8,False,'glass','steel')
    window(-1.592,-3.38,2.01,.757,1.345,2,True,'glass','steel')
    window(-3.54,-3.772,.714,3.85,1.155,8,False,'ink','steel')
    B('pearl',-3.54,-3.41,1.316,4.115,1.025,.102,.021)
    B('aqua',-3.54,-3.44,2.774,4.18,1.035,.137,.021)
    B('pearl',-3.54,-3.44,2.92,4.18,1.06,.185,.023)
    B('pearl',-5.377,-3.452,1.39,.278,.877,2.78,.036)
    B('pearl',-1.695,-3.445,1.39,.272,.875,2.78,.036)
    B('aqua',-4.91,-3.793,1.41,.123,.127,2.71)
    B('pearl',-3.46,-3.927,1.17,1.753,.448,.131,.024)
    B('steel',-3.46,-3.876,1.081,1.622,.345,.068)
    B('ink',-3.46,-3.82,.611,1.202,.091,1.029)
    for v in (-1,1):
        B('bone',-3.46+v*.66,-3.97,.581,.092,.098,1.019,.012)
        B('pane',-3.46+v*.267,-3.881,.631,.482,.055,.79)
    stairs(-3.46,-3.827,1.79)
    # Vertical ceramic sun fins on the plant's office wing.
    B('grey',-3.621,-3.041,4.009,3.079,.033,.829)
    for i in range(13):
        B('pearl',-5.021+.233*i,-3.115,4.012,.122,.162,.929,.022)
    # Brand on smooth wall cassette.
    B('pearl',1.172,-3.063,4.025,5.37,.103,1.345,.039)
    label('FAB','ink',.65,-3.127,4.024,2.02,.76)
    label('01','teal',2.65,-3.127,4.024,1.345,.79)
    for i in range(3):
        B('aqua' if i>0 else 'teal',-1.041,-3.137,3.785+i*.245,.588,.07,.147,.02)
    # Fan wall, facade grilles, service door.
    window(-.053,-3.027,2.142,1.83,.511,4)
    window(2.356,-3.027,2.142,2.135,.511,5)
    service(-.277,-3.07,1.29,1.333)
    for k in (1.124,2.245,3.343):
        B('grey',k,-3.037,.943,.945,.057,1.055)
        for i in range(7): B('bone',k,-3.091,.54+i*.13,.92,.068,.05)
    for i in range(2):
        z=.66+i*.39
        pipe('silver',.116,[(4.14,-2.09,z),(4.14,-3.56,z),(.965,-3.56,z),(.965,-3.0,z)],.215)
        B('zinc',2.22,-3.56,z,.111,.293,.293,.034)
    # West egress and north pipe gallery, visible from the reverse angle.
    for i in range(5):
        v=-2.244+1.417*i
        B('grey',-5.67,v,1.026,.04,1.021,.892)
        for k in range(6): B('bone',-5.707,v,.699+.133*k,.061,1.003,.048)
    for i in range(2):
        u=-2.105+3.684*i
        B('dark',u,4.119,.812,2.465,.061,1.588)
        B('grey',u,4.145,.798,2.227,.047,1.45)
        for k in range(8): B('bone',u,4.171,.251+k*.157,2.217,.028,.055)
    # Utility core and clean gas supply.
    B('bone',4.854,2.472,1.923,1.602,3.236,3.846,.044)
    B('white',4.819,2.472,3.217,1.71,3.24,1.278,.049)
    B('aqua',4.811,2.472,2.706,1.744,3.258,.168,.024)
    window(5.664,2.47,3.315,2.77,.55,5,True)
    window(5.664,2.47,1.931,2.77,.713,5,True)
    panel(5.66,2.472,.797,3.26,1.514,3,True)
    roof(4.819,2.472,3.853,1.71,3.24)
    for i in range(2):
        x,y=4.873,1.81+i*1.339
        stack(x,y,3.905,2.076,.367,'aqua')
        pipe('silver',.182,[(x,y,4.773),(3.546,y,4.773),(3.546,y,5.417),(2.936,y,5.417)],.271)
    label('01','ink',4.023,-1.54,3.993,1.433,.87,True)
    for y in (-2.402,-1.109,.179):
        tank(5.068,y,0,.574,2.758,'white','aqua')
        pipe('silver',.091,[(5.068,y,2.84),(5.068,y,3.294),(3.951,y,3.294)],.18)
    for i in range(2):
        z=.4+.37*i
        pipe('zinc' if i==0 else 'teal',.095,[(5.068,-2.402,z),(5.722,-2.402,z),(5.722,1.584,z),(5.467,1.584,z)],.153)
    # Main air conditioners. Two differently sized banks.
    top=4.898
    for x in (-4.52,-2.826,-1.131): cooler(x,.612,top,3,1.057)
    for x in (.849,2.602): cooler(x,2.095,top,2,.933)
    # Flashed penetrations, fresh-air ducting, silencers and egress ladders.
    for i in range(2):
        y=3.003+i*.423
        B('silver',-2.75,y,5.174,4.547,.351,.437,.063)
        for x in (-4.523,-2.826,-1.131):
            B('bone',x,y,5.174,.129,.402,.498,.032)
            if i==0: B('zinc',x,2.692,5.167,.33,.571,.304,.065)
    for i in range(3):
        y=-1.803-.342*i
        pipe(['zinc','silver','aqua'][i],.13,[(-4.904,y,4.913),(-4.904,y,5.317),(.993+i*.346,y,5.317),(.993+i*.346,.977,5.317)],.235)
        for x in (-3.81,-1.611,.425):
            B('bone',x,y,5.321,.087,.309,.328,.043)
    for x in (-4.52,-2.826,-1.131):
        B('silver',x,-1.515,5.177,.411,.558,.466,.045)
    B('white',2.768,-1.056,5.156,1.331,2.425,.597,.05)
    B('bone',2.768,-1.056,5.466,1.396,2.47,.078,.016)
    for y in (-1.632,-.499): hatch(2.768,y,5.488)
    for y in (-1.84,-1.32,-.8,-.28):
        B('steel',3.441,y,5.171,.02,.399,.357)
    for x in (1.08,1.65):
        pipe('silver',.117,[(x,.911,5.282),(x,.32,5.282),(x,.32,5.696),(2.104,.32,5.696),(2.104,-.928,5.696),(2.612,-.928,5.696)],.174)
    railing(.423,3.691,3.631,3.691,4.917)
    railing(3.631,3.691,3.631,.653,4.917)
    for x in (-5.209,-4.758): B('silver',x,4.144,2.624,.047,.05,5.219)
    for i in range(21): B('steel',-4.983,4.132,.245*(i+1),.468,.057,.041)

def silicon():
    # Low purification hall in front.
    B('steel',-2.627,-2.043,.105,5.974,3.782,.209,.042)
    B('white',-2.627,-2.043,1.163,5.878,3.66,1.934,.048)
    B('orange',-2.627,-2.043,2.17,5.929,3.702,.23,.027)
    B('white',-2.627,-2.043,2.556,5.893,3.684,.572,.034)
    roof(-2.627,-2.043,2.84,5.893,3.684)
    window(-2.61,-3.88,1.725,5.494,.447,11)
    window(.32,-2.04,1.725,3.311,.447,7,True)
    panel(-2.64,-3.879,.771,5.85,1.155,6)
    panel(.316,-2.045,.771,3.65,1.121,4,True)
    B('ink',-3.517,-3.926,2.474,3.681,.157,.724,.054)
    label('Si','pearl',-4.832,-4.018,2.476,.56,.431)
    label('SILICON','pearl',-3.09,-4.018,2.476,2.327,.365)
    B('tangerine',-4.387,-4.037,2.476,.055,.038,.456)
    for i in range(2): service(-4.466+i*1.835,-3.818,1.178,1.184)
    window(-.881,-3.88,.856,1.64,.684,4)
    for x in (-4.563,-3.3): cooler(x,-2.025,2.895,2,.767)
    for i in range(3):
        x=-2.266+i*.407
        pipe(['zinc','silver','orange'][i],.132,[(x,1.35,3.278),(x,-3.103,3.278),(x,-3.103,2.906)],.231)
    for y in (-2.287,-1.246):
        B('steel',-1.862,y,3.081,1.276,.108,.333,.019)
        B('white',-1.862,y,3.277,1.196,.075,.339,.037)
        hatch(-.578,y,2.89)
    # Tall flues, service gallery and secondary clean utility building.
    B('bone',-3.574,1.912,1.769,4.134,4.274,3.538,.053)
    B('white',-3.574,1.912,3.346,4.157,4.29,1.032,.029)
    B('orange',-3.574,1.912,2.978,4.176,4.3,.218,.016)
    roof(-3.574,1.912,3.852,4.157,4.29)
    window(-3.572,-.235,3.424,3.748,.373,8)
    window(-1.49,1.912,3.424,3.893,.375,8,True)
    for i in range(2):
        x=-4.585+i*1.883
        stack(x,2.588,3.904,3.017,.462)
        cyl('steel',x,2.588,4.061,.723,.302)
        pipe('silver',.216,[(x,2.586,4.859),(x,.745,4.859),(x,.745,3.899)],.366)
        for y in (.831,1.376): B('bone',x,y,4.855,.506,.102,.522,.055)
    railing(-5.249,.145,-1.819,.145,3.896,'tangerine')
    railing(-1.819,.145,-1.819,3.674,3.896,'tangerine')
    # Process vessels, overhead vapor pipes and the service catwalk.
    for x in (-.759,.906,2.571):
        tank(x,1.572,.073,.73,4.53,'silver','orange')
        tank(x,3.275,.073,.73,4.53,'silver','orange')
        pipe('zinc',.117,[(x,1.572,4.604),(x,1.572,5.095),(x,3.275,5.095),(x,3.275,4.604)],.267)
        pipe('silver',.11,[(x,1.572,2.34),(x,.301,2.34),(x,.301,.236)],.25)
        cyl('orange',x,.301,1.49,.169,.119,12)
        cyl('bone',x,.301,.628,.167,.127,12)
    for y in (.553,3.961):
        B('dark',.825,y,3.895,5.221,.451,.118,.025)
        railing(-1.637,y-.183,3.331,y-.183,3.964,'tangerine')
        for x in (-1.394,.015,1.717,3.208):
            B('steel',x,y,1.944,.115,.136,3.887)
            B('bone',x,y,3.828,.227,.466,.155)
    for x in (3.934,5.147):
        tank(x,3.318,0,.546,3.237,'white','tangerine')
        pipe('silver',.104,[(x,3.318,3.264),(x,3.318,3.822),(x,1.619,3.822),(x,1.619,2.61)],.163)
    B('white',4.581,1.346,1.398,2.197,2.108,2.795,.042)
    B('orange',4.581,1.346,2.431,2.212,2.125,.215,.029)
    roof(4.581,1.346,2.784,2.197,2.108)
    window(5.682,1.352,1.853,1.751,.629,4,True)
    for i in range(2):
        y=.704+1.301*i
        B('dark',5.68,y,.707,.023,.615,.861)
        for j in range(6): B('roof',5.713,y,.352+j*.133,.052,.609,.056)
    # Two large external bulk gas tanks with bright orange safety loops.
    for x in (1.728,4.386):
        y=-2.584
        tank(x,y,0,1.15,2.843,'white','orange')
        cyl('grey',x,y,2.874,.628,.101)
        cyl('bone',x,y,2.941,.587,.041)
        for i in range(12):
            a=tau*i/12
            if i%2==0: B('tangerine',x+.571*cos(a),y+.571*sin(a),3.077,.041,.04,.272)
            B('tangerine',x+.551*cos(a+pi/12),y+.551*sin(a+pi/12),3.231,.028,.309,.039,0,a+pi/12)
        pipe('silver',.105,[(x,y,2.935),(x,y,3.489),(x,-.461,3.489),(x,-.461,.199)],.284)
        pipe('orange',.088,[(x,y,.833),(x,-3.922,.833),(x+.397,-3.922,.833),(x+.397,-3.922,.136)],.173)
        for i in (-1,1):
            B('zinc',x+1.128,y+i*.192,1.335,.08,.047,2.651)
        for j in range(11): B('steel',x+1.16,y,.157+.225*j,.055,.449,.044)
    for i in range(3):
        z=.39+.384*i
        pipe(['zinc','tangerine','silver'][i],.128,[(-.214,-1.127,z),(3.101,-1.127,z),(3.101,-.097,z),(5.239,-.097,z),(5.239,.343,z)],.199)
    for x in (.848,2.626): B('grey',x,-1.139,.743,.108,.333,1.485,.03)

def solar(x,y,z,w,d,n,k):
    B('steel',x,y,z+.076,w,d,.148,.032)
    B('pv',x,y,z+.162,w-.048,d-.048,.064)
    for i in range(n+1): B('zinc',x+w*(i/n-.5),y,z+.2,.034,d,.024)
    for i in range(k+1): B('zinc',x,y+d*(i/k-.5),z+.201,w,.034,.024)
    for i in range(k):
        B('pane',x,y+d*((i+.52)/k-.5),z+.199,w-.045,.032,.019)
        for j in range(n):
            B('glass',x+w*((j+.5)/n-.5),y+d*((i+.932)/k-.5),z+.199,w/n-.045,.034,.015)
def crate(x,y,z):
    B('oak',x,y,z+.076,.659,.671,.149,.012)
    B('honey',x,y,z+.445,.628,.633,.621,.023)
    for i in (-1,1):
        B('oak',x+i*.181,y,z+.449,.064,.643,.64)
        B('oak',x,y+i*.181,z+.449,.638,.064,.637)
    B('pearl',x+.32,y,z+.522,.023,.188,.169)

def pack():
    # Automated assembly, testing and packing facility with truck docks.
    x,y,w,d=-1.494,.659,8.276,6.737
    B('dark',x,y,.131,w+.065,d+.065,.259,.022)
    B('white',x,y,1.052,w,d,1.624,.031)
    B('cobalt',x,y,2.01,w+.05,d+.05,.351,.026)
    B('lightblue',x,y,2.202,w+.054,d+.054,.091,.014)
    B('white',x,y,2.657,w,d,.823,.035)
    roof(x,y,3.067,w,d)
    panel(x,-2.715,2.639,w,.68,10)
    panel(-5.64,y,1.09,d,1.488,9,True)
    panel(x,4.036,1.09,w,1.488,10)
    window(-5.63,y,2.626,d-.549,.425,12,True)
    window(x,4.039,2.626,w-.55,.425,12)
    B('blue',-1.572,-2.73,2.625,4.458,.159,.851,.035)
    label('PACK','pearl',-1.56,-2.829,2.631,2.828,.523)
    for sign in (-1,1):
        for i in range(3):
            B('cobalt',-1.557+sign*(2.835+.396*i),-2.728,2.667,.241,.093,.502,.02)
    # Raised loading platform, shelter with blue fascia, indexed roller doors.
    B('dark',x,-2.917,.094,8.273,.909,.179,.027)
    B('concrete',x,-2.931,.208,8.299,.947,.087,.016)
    B('blue',x,-3.147,1.956,8.312,1.074,.192,.031)
    B('pearl',x,-3.147,2.065,8.345,1.099,.084,.021)
    for i in range(4):
        u=-4.552+2.05*i
        B('ink',u,-2.831,1.026,1.687,.261,1.618,.051)
        B('grey',u,-2.973,1.052,1.43,.065,1.447)
        B('steel',u,-2.995,.887,1.346,.048,1.138)
        for j in range(8):
            B('bone' if i!=2 else 'roof',u,-3.026,.372+j*.133,1.346,.037,.101)
        B('blue',u,-3.028,1.638,1.419,.061,.331,.012)
        label('0'+str(i+1),'pearl',u,-3.072,1.636,.403,.205)
        for sign in (-1,1):
            t=u+.797*sign
            B('ink',t,-3.025,.977,.118,.127,1.468,.019)
            for k in range(3): B('yellow',t,-3.026,.381+.229*k,.122,.134,.118,.014)
            B('yellow',u+sign*.591,-3.402,.154,.303,.062,.091)
            B('pearl',u+sign*.855,-3.788,.021,.059,.806,.039)
        B('steel',u,-3.423,.088,.697,.11,.174,.018)
        B('white',u,-3.367,1.817,.714,.107,.045)
    # Line QA annex with a cantilevered office and pale blue sunshade.
    B('bone',4.123,.716,.637,2.959,6.161,1.263,.066)
    B('dark',4.128,.731,1.674,2.961,6.219,1.109,.06)
    B('lightblue',4.128,.731,1.204,3.004,6.251,.169,.023)
    window(5.606,.731,1.742,5.966,.863,13,True,'glass','steel')
    window(4.119,-2.384,1.742,2.787,.863,6,False,'glass','steel')
    B('blue',4.118,.724,2.268,3.076,6.319,.209,.026)
    B('pearl',4.118,.724,2.43,3.124,6.412,.174,.041)
    roof(4.118,.724,2.518,3.124,6.412)
    for i in (-1,1):
        B('pearl',4.154+i*1.337,-2.391,1.16,.241,.255,2.32,.029)
    for i in (-2,-1,0,1,2):
        t=.722+1.333*i
        B('pearl',5.622,t,1.153,.176,.169,2.278,.019)
        if i<2: window(5.603,t+.659,.741,1.031,.504,2,True)
    window(4.138,-2.384,.621,2.459,1.102,5)
    B('pearl',4.12,-2.551,1.194,2.521,.57,.114,.023)
    stairs(4.125,-2.484,1.585)
    for u in (3.272,4.097): crate(u,-3.706,0)
    crate(5.041,-3.193,0)
    # Twin photovoltaic fields with rooftop distribution.
    for u in (-3.492,.485):
        solar(u,-.74,3.131,3.526,2.984,6,4)
        solar(u,2.178,3.131,3.526,2.135,6,3)
    for i in range(2):
        pipe('zinc' if i==0 else 'blue',.081,[(-5.069,3.569-.235*i,3.109),(-5.069,3.569-.235*i,3.461),(2.912+.239*i,3.569-.235*i,3.461),(2.912+.239*i,3.569-.235*i,2.55)],.131)
    for t in (-1.033,1.252): cooler(4.413,t,2.572,2,.743)
    for i in range(2):
        x=3.166+.281*i
        pipe('silver',.11,[(x,2.952,2.559),(x,2.952,2.952),(x,-1.17,2.952),(4.107,-1.17,2.952)],.174)
    hatch(4.519,2.992,2.57)

# glTF receives three batched PBR materials with named color attributes.
# Keep the finer finish separation in the Blender project for editability.
def export(name,offset):
    collection=bpy.data.collections.new(name.upper())
    bpy.context.scene.collection.children.link(collection)
    bpy.ops.object.select_all(action='DESELECT')
    tris=0
    bounds=[[],[],[]]
    batches=defaultdict(list)
    for key,(verts,faces,smooth) in meshdata.items():
        for p in verts:
            for i in range(3): bounds[i].append(p[i])
        tris+=sum(len(f)-2 for f in faces)
        if key in ('glass','pane','pv'): group='Glazing'
        elif key in ('silver','zinc'): group='Alloy'
        else: group='Paint'
        batches[group].append((key,verts,faces,smooth))
    print(name,'triangles',tris,'bounds',[(round(min(t),4),round(max(t),4)) for t in bounds],flush=True)
    assert min(bounds[2])>=-.00001 and max(map(abs,bounds[0]))<=5.85 and max(map(abs,bounds[1]))<=4.2
    for batch,layers in batches.items():
        vertices=[]; indices=[]; flags=[]; colors=[]
        for key,vs,fs,sm in layers:
            start=len(vertices)
            vertices.extend(vs)
            indices.extend(tuple(start+j for j in f) for f in fs)
            flags.extend(sm)
            colors.extend(list(materials[key].diffuse_color)*len(vs))
        mesh=bpy.data.meshes.new(name+' '+batch)
        mesh.from_pydata(vertices,[],indices)
        mesh.polygons.foreach_set('use_smooth',flags)
        attribute=mesh.color_attributes.new(name='Color',type='BYTE_COLOR',domain='POINT')
        attribute.data.foreach_set('color',colors)
        mesh.color_attributes.active_color=attribute
        key={'Glazing':'glass','Alloy':'silver','Paint':'white'}[batch]
        mat=materials[key].copy()
        mat.name=name+' '+batch+' colors'
        bsdf=mat.node_tree.nodes.get('Principled BSDF')
        shade=mat.node_tree.nodes.new('ShaderNodeVertexColor')
        shade.layer_name='Color'
        shade.location=(-396,0)
        mat.node_tree.links.new(shade.outputs[0],bsdf.inputs['Base Color'])
        mesh.materials.append(mat)
        mesh.update()
        o=bpy.data.objects.new(mesh.name,mesh)
        collection.objects.link(o)
        o.select_set(True)
        bpy.context.view_layer.objects.active=o
    destination=OUT.parent/'public'/'models'
    destination.mkdir(parents=True,exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=str(destination/(name+'.glb')),export_format='GLB',use_selection=True,export_yup=True,export_vertex_color='ACTIVE',export_texcoords=False,export_cameras=False,export_lights=False)
    for o in collection.objects:
        o.location.x=offset
        layers=batches[o.name.split()[1]]
        o.data.materials.clear()
        slots=[]
        for i,(key,v,f,s) in enumerate(layers):
            o.data.materials.append(materials[key])
            slots.extend([i]*len(f))
        o.data.polygons.foreach_set('material_index',slots)
    meshdata.clear()

if __name__=='__main__':
    for fn,x in [(fab,0),(silicon,-14),(pack,14)]:
        fn()
        export(fn.__name__,x)
    bpy.ops.object.select_all(action='DESELECT')
    scene=bpy.context.scene
    scene.view_settings.view_transform='Standard'
    scene.display.shading.color_type='MATERIAL'
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            viewport=area.spaces.active
            viewport.shading.color_type='MATERIAL'
            viewport.shading.show_cavity=True
            viewport.shading.cavity_type='BOTH'
            viewport.overlay.show_overlays=False
            viewport.region_3d.view_rotation=Vector((.44,-.91,.77)).to_track_quat('Z','Y')
            viewport.region_3d.view_distance=35
            viewport.region_3d.view_perspective='ORTHO'
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'fab.blend'),compress=True)
