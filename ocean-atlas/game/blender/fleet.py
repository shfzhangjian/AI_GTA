"""Ocean Atlas • a fleet through five ages.

Run with Blender 5.2: blender -b --factory-startup --python blender/fleet.py
Creates Fleet.blend and public/models/*.glb.  The blend contains individual
assemblies for editing.  Each runtime asset is baked to one mesh, Y-up, bow
+X, overall length 10, sea level at y=0. All models generated from scratch.
"""
from pathlib import Path
import random, bpy
from mathutils import Vector as V
from math import sin, cos, pi, tau

HERE=Path(__file__).resolve().parent
OUT=HERE.parent/'public'/'models'
OUT.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
random.seed(2718)
# Pigments (sRGB). Prefixes select secondary material properties.
oak='9e5430'; wood='673126'; teak='ce8a48'; honey='edb55c'; ink='261d22'
brass='*efb647'; brass2='*be7930'; red='bd3120'; lacquer='7d2221'; china='ffdf9f'
sail='ffebc3'; ivory='fff5d3'; rust='ac3428'; coral='ee5532'; deep='112539'
steel='617f93'; gun='31495d'; shadow='1e3043'; med='46647a'; ice='9ab8bf'
white='e7f2e9'; signal='ffae22'; blue='196c87'; pane='144258'; silver='*acc6cb'
glow='+49e7ff'; lamp='+ffc956'; ray='+32fada'; trim='f6c43a'; dusk='283652'
slate='3f5175'; chalk='bbd5e6'; flame='+ff633c'; black='121b24'
colors={}
def color(s):
    if s not in colors:
        raw=s.lstrip('*+')
        rgb=[int(raw[i:i+2],16)/255 for i in (0,2,4)]
        colors[s]=(int(s.startswith('*'))+2*int(s.startswith('+')),tuple((v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4) for v in rgb)+(1,))
    return colors[s]

mats=[]
for label,rough,metal in [('Enamel · silk · wood',.66,.08),('Brushed alloy',.32,.54),('Lanterns',.33,.03)]:
    mat=bpy.data.materials.new(label)
    mat.use_nodes=True
    tree=mat.node_tree
    base=tree.nodes.get('Principled BSDF')
    base.inputs['Roughness'].default_value=rough
    base.inputs['Metallic'].default_value=metal
    v=tree.nodes.new('ShaderNodeVertexColor'); v.layer_name="Pigment"; v.location=(-480,280)
    tree.links.new(v.outputs['Color'],base.inputs['Base Color'])
    if label=='Lanterns':
        base.inputs['Emission Color'].default_value=(.16,.18,.17,1)
        base.inputs['Emission Strength'].default_value=.55
    mats.append(mat)

def part(label):
    global assembly
    assembly=label
    parts.setdefault(label,([],[],[]))

def face(c,*vs):
    verts,faces,pigments=parts[assembly]
    vs=list(map(V,vs))
    # Ignore repeated endpoints of tapered sections.
    vs=[v for i,v in enumerate(vs) if (v-vs[i-1]).length_squared>1e-11]
    if len(vs)<3: return
    faces.append(tuple(range(len(verts),len(verts)+len(vs))))
    verts.extend(vs); pigments.append(c)

def ring(x,y,z,rx,ry=None,n=16,t=0):
    return [(x+rx*cos(t+i*tau/n),y+(ry or rx)*sin(t+i*tau/n),z) for i in range(n)]

def loft(rings,c,caps=True):
    """CCW when viewed from outside the final cap."""
    if caps: face(c,*rings[0][::-1])
    for a,b in zip(rings,rings[1:]):
        for i in range(len(a)): face(c,a[i-1],a[i],b[i],b[i-1])
    if caps: face(c,*rings[-1])

def tube(a,b,r,c,rt=None,n=7):
    a,b=V(a),V(b); z=(b-a).normalized()
    if z.length<.01:return
    x=z.cross(V((1,0,0) if abs(z.x)<.9 else (0,1,0))).normalized()
    y=z.cross(x); rt=r if rt==None else rt
    loft([[o+rad*(cos(i*tau/n)*x+sin(i*tau/n)*y) for i in range(n)] for o,rad in [(a,r),(b,rt)]],c,caps=n>4)

def post(x,y,z,h,r,c,rt=None,n=12):
    tube((x,y,z),(x,y,z+h),r,c,rt,n)

def rope(a,b,r=.012,c=ink): tube(a,b,r,c,n=4)
def wire(points,r=.012,c=ink):
    for a,b in zip(points,points[1:]): rope(a,b,r,c)
def rect(x,y,z,a,b,k=0):
    a/=2;b/=2
    if k==0:return [(x+u,y+v,z) for u,v in [(-a,-b),(a,-b),(a,b),(-a,b)]]
    k=min(k,a*.92,b*.92)
    return [(x+u,y+v,z) for u,v in [(-a+k,-b),(a-k,-b),(a,-b+k),(a,b-k),(a-k,b),(-a+k,b),(-a,b-k),(-a,-b+k)]]
def box(x,y,z,a,b,h,c,k=0,s=1,dx=0,dy=0):
    loft([rect(x,y,z-h/2,a,b,k),rect(x+dx,y+dy,z+h/2,a*s,b*s,k*s)],c)

def plate(xy,z,h,c):
    pts=[(x,y,z-h*.5) for x,y in xy]
    if sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(pts,pts[1:]+pts[:1]))<0: pts.reverse()
    loft([pts,[(x,y,z+h*.5) for x,y,_ in pts]],c)

def dot(x,y,z,r,c):
    for s in [-1,1]: tube((x,y*s,z),(x,(y+.022)*s,z),r,c,n=9)

def banner(x,y,z,length,h,c=red,sash=brass):
    pts=[(x-length*t,y+.086*length*sin(t*7),z+.074*length*sin(t*5)) for t in [0,.2,.4,.6,.8,1]]
    shift=[V((0,0,d*h)) for d in [0,-.12,-.91,-1]]
    for i,(a,b) in enumerate(zip(pts,pts[1:])):
        for j in range(3):
            face(sash if j!=1 else c,V(a)+shift[j],V(b)+shift[j],V(b)+shift[j+1],V(a)+shift[j+1])
def hull(stations,bands,deck):
    """Station x, beam radius, sheer (deck elevation). Band elevation may be
    absolute, or (deck offset, deck fraction). Width, pigment, rake along x."""
    for i,(x,w,h) in enumerate(stations[:-1]):
        x1,w1,h1=stations[i+1]
        def xy(j,s,idx):
            xj,wj,hj=stations[j]
            z,fac,c,rake=bands[idx]
            return (xj+rake*(max(xj/5,0)**2-min(xj/5,0)**2*.55),s*wj*fac,z if isinstance(z,(float,int)) else z[0]+z[1]*hj)
        for a,band in enumerate(bands[:-1]):
            for s in [1,-1]:
                vs=[xy(i,s,a),xy(i+1,s,a),xy(i+1,s,a+1),xy(i,s,a+1)]
                face(band[2],*(vs if s==-1 else vs[::-1]))
            if i in [0,len(stations)-2]:
                j=0 if i==0 else len(stations)-1
                vs=[xy(j,-1,a),xy(j,1,a),xy(j,1,a+1),xy(j,-1,a+1)]
                face(band[2],*(vs if j else vs[::-1]))
        if deck==teak:
            for j in range(16):
                def edge(k,t):
                    return V(xy(k,-1,-1)).lerp(V(xy(k,1,-1)),t/16)
                plank=[deck,'d79759','c8834e','ce8d50'][(j*3+i//3)%4]
                face(plank,edge(i,j),edge(i+1,j),edge(i+1,j+.966),edge(i,j+.966))
                face(oak,edge(i,j+.966),edge(i+1,j+.966),edge(i+1,j+1),edge(i,j+1))
        else:
            face(deck,xy(i,-1,-1),xy(i+1,-1,-1),xy(i+1,1,-1),xy(i,1,-1))
        face(bands[0][2],xy(i,1,0),xy(i+1,1,0),xy(i+1,-1,0),xy(i,-1,0))

def wooden_hull(st,main=wood,accent=red,deck=teak):
    part('Hull • carved transom')
    hull(st,[(-.6,.62,wood,-.86),(-.12,.94,ink,-.45),(.06,.97,brass2,-.37),
        (.12,.99,main,-.34),((.03,.48),1,brass,-.25),((.1,.48),1,main,-.24),
        ((-.22,1),.99,accent,-.10),((-.08,1),1,brass,-.03),((0,1),1,deck,0)],deck)
    for side in [-1,1]:
        wire([(x,side*y,z+.035) for x,y,z in st],.048,wood)
        wire([(x,side*y,z+.076) for x,y,z in st],.024,brass)
    for x,y,z in st[:1]+st[-1:]:
        tube((x,-y,z),(x,y,z),.058,brass)
    for x in [-1.42,-.7,.02,.74,1.46]:
        box(x,0,st[len(st)//2][2]+.045,.48,.68,.13,wood,.05)
        for j in range(4): box(x-.18+.12*j,0,st[len(st)//2][2]+.117,.068,.58,.038,honey)
def rail(st,n=1,c=brass,h=.25):
    for s in [-1,1]:
        for t in [.5,1]: wire([(x,y*s,z+h*t) for x,y,z in st],.018,c)
        for (x,y,z),(u,v,w) in zip(st,st[1:]):
            for j in range(n):
                a=j/n
                post(x+(u-x)*a,(y+(v-y)*a)*s,z+(w-z)*a,h,.023,c,n=5)
def junk():
    st=[(-4.82,1.04,1.89),(-4.1,1.28,1.55),(-3.16,1.43,1.3),(-2.2,1.5,1.16),(-1,1.54,1.07),(1,1.54,1.07),(2.2,1.46,1.17),(3.46,1.14,1.41),(4.52,.57,1.75),(5,.095,1.98)]
    wooden_hull(st,oak,lacquer)
    part('Dragon eyes • railings')
    for x in [-2.2,-1.52,-.84,-.16,.52,1.2,1.88]:
        y=1.53-max(0,abs(x)-1)*.05
        dot(x,y,.78,.114,brass);dot(x,y+.022,.78,.078,ink)
    for s in [-1,1]:
        eye=V((4.134,.724*s,1.189)); d=V((.049,.088*s,-.013))
        for j,(r,c) in enumerate([(.24,lacquer),(.195,brass),(.145,ivory),(.096,ink),(.035,china)]):
            a=eye+j*.34*d
            if j==4: a.z+=.035
            tube(a,a+.34*d,r,c,n=16)
        for x in [-2.49,0,2.27]:
            for j in range(3):
                y=1.464 if x else 1.545
                rope((x+j*.082,y*s,1.18),(x-.12+j*.082,(y+.03)*s,.43),.022,china)
        for x,y,z in st[1:4]+st[6:9]:
            wire([(x-.32,(y+.03)*s,z+.26),(x,(y+.075)*s,z-.14),(x+.32,(y-.02)*s,z+.25)],.027,brass)
    rail(st[2:-1],3,oak,.3)
    part('Cargo • tea chests and casks')
    for x,y,z in [(-2.266,.45,1.169),(-2.246,-.199,1.165),(-1.762,.887,1.115),(.975,.793,1.069),(2.385,-.583,1.204),(1.862,-.551,1.134)]:
        box(x,y,z+.204,.454,.467,.476,oak,.035)
        box(x,y,z+.204,.354,.486,.409,lacquer)
        for k in [-1,1]:
            box(x+k*.176,y,z+.196,.039,.503,.514,brass2)
        box(x,y,z+.453,.202,.227,.029,china)
    for x,y,z in [(-2.336,-.853,1.173),(-1.921,-.743,1.124),(-.542,.762,1.055),(2.045,.359,1.117),(2.464,.664,1.187)]:
        loft([ring(x,y,z+t,r,n=8) for t,r in [(0,.152),(.227,.197),(.484,.151)]],oak)
        for t in [.074,.375]:post(x,y,z+t,.039,.188,gun,n=8)
        post(x,y,z+.478,.029,.152,teak,n=8)
    for x,y,z in [(-1.163,-.868,1.107),(1.038,-1.022,1.089)]:
        for r in [.227,.17]:
            loop=ring(x,y,z,r,n=10)
            wire(loop+loop[:1],.034,honey)
    part('Aft pavilion • pagoda tiles')
    box(-3.67,0,1.92,2.06,2.35,.91,lacquer,.1,.95)
    box(-3.37,0,1.378,1.364,2.306,.191,wood,.1)
    box(-2.675,0,1.838,.066,.681,.926,wood)
    for i in [-1,1]:
        box(-2.606,.396*i,1.864,.059,.081,.947,brass)
        box(-2.611,.766*i,2.055,.066,.363,.414,china)
        box(-2.561,.766*i,2.055,.039,.043,.414,wood)
    for s in [-1,1]:
        for i in range(6):
            x=-4.51+.33*i
            box(x,s*1.15,2.1,.25,.07,.38,china)
            box(x,s*1.195,2.15,.26,.022,.033,wood)
            box(x,s*1.195,2.10,.031,.023,.38,wood)
        for i in range(3):
            y=s*(.18+.34*i)
            box(-4.69,y,2.06,.055,.25,.4,china)
        for x in [-4.67,-2.69]:post(x,s*1.19,1.45,.93,.064,brass)
    for j in range(-5,5):
        def eave(j,y):
            return (-3.7+.238*j,y,2.41+.19*abs(j/5)**3+.25*(1-abs(y/1.43)))
        for s in [-1,1]:
            a,b,d,e=eave(j,0),eave(j+1,0),eave(j+1,s*1.43),eave(j,s*1.43)
            face('1f514b',a,b,d,e)
            rope(a,e,.024,'34675c'); rope(e,d,.044,brass)
    wire([eave(i,0) for i in range(-5,6)],.06,brass)
    for x in [-4.78,-2.62]:
        for s in [-1,1]:
            y=1.33*s
            post(x,y,2.04,.58,.015,ink)
            loft([ring(x,y,z,r,n=8) for z,r in [(2.07,.075),(2.15,.135),(2.31,.125),(2.4,.07)]],coral)
            for z in [2.05,2.39]:post(x,y,z,.04,.09,brass)
    part('Masts • stays • pennants')
    for j,(x,z,h,w,slant) in enumerate([(-2.77,2.92,2.88,2.12,-.18),(.34,1.97,5.36,3.94,.10),(3.36,2.22,3.59,2.43,.24)]):
        peak=z+h+.5
        tube((x,0,1.12),(x+slant,0,peak),.104,wood,.049,10)
        for k in [-1,1]:
            for offset in [-.46,.38]:
                wire([(x+offset, (1.36 if j!=2 else 1.02)*k,1.3 if j!=0 else 1.77),(x+slant,0,peak-.64)],.013,ink)
        post(x+slant,0,peak-.54,.14,.089,brass);post(x+slant,0,peak-.05,.15,.063,brass)
        banner(x+slant,0,peak,1.36 if j==1 else .88,.28,red)
        part(f'Crimson fan sail {j+1} • bamboo battens')
        # Hand-cut scalloped corners. Leech high, luff low, foil billowed.
        sections=[(-.69,.34,0,.09),(-.715,.35,.137,.191),(-.72,.35,.278,.299),(-.707,.345,.427,.404),(-.667,.34,.583,.514),(-.596,.33,.742,.623),(-.493,.312,.888,.72),(-.356,.289,1,.812)]
        def point(k,l,t=0):
            a,b,c,d=sections[k]; u=l/7; q=a+(b-a)*u; f=c+(d-c)*u
            return V((x+w*q+slant*f,w*(q*.21+.109*sin(pi*u)+.022*sin(pi*t))+.13,z+h*f))
        for k in range(8):
            line=[point(k,i) for i in range(8)]
            wire(line,.036 if k in (0,7) else .022,wood)
            if k==7:break
            for i in range(7):
                for u,v in [(0,.5),(.5,1)]:
                    def p(i,t):
                        a=point(k,i,t);b=point(k+1,i,t)
                        return a.lerp(b,t)
                    face((['ca2917','b92a16','d13519','d12c1b'] if u==0 else ['f4512a','e04623','ec4421','d94422'])[(k+i//3)%4],p(i,u),p(i+1,u),p(i+1,v),p(i,v))
        for end in [0,7]:
            wire([point(i,end) for i in range(8)],.026,honey)
        foot=(x-.75,0,1.5 if j else 2.7)
        for i in [0,2,4,6]:rope(point(i,0),foot,.012,ink)
        for i in [0,7]:rope(point(7,i),(x+slant,0,peak-.29),.016,wood)
        part('Masts • stays • pennants')
    rope((-4.7,0,2.51),(-2.95,0,6.1));rope((-2.95,0,6.1),(.44,0,7.53))
    rope((.44,0,7.53),(3.6,0,6.05));rope((3.6,0,6.05),(4.91,0,2.16))

def tallship(fast=False):
    st=[(-4.48,.85,1.22),(-3.9,1.1,1.15),(-2.6,1.26,1.06),(-1.6,1.29,.96),(.2,1.29,.96),(1.6,1.19,1),(2.95,.74,1.12),(4.04,.048,1.45)]
    if fast: st=[(x,y*.79,z*.81) for x,y,z in st]
    wooden_hull(st,deep if fast else wood,ivory if fast else '234251')
    part('Sterncastle • gallery')
    for j in range(1 if fast else 2):
        z=(1 if fast else 1.25)+j*.51
        box(-3.65-j*.19,0,z+.19,1.77-j*.38,1.89-j*.1,.62,deep,.13,.98,-.1)
        box(-3.71-j*.19,0,z+.53,1.87-j*.38,2.02-j*.1,.091,teak,.1)
        for s in [-1,1]:
            for i in range(5-j):
                box(-4.36+i*.306,s*(.94-j*.05),z+.25,.214,.05,.246,china)
            for i in range(3):box(-4.596,s*(.128+i*.27),z+.25,.04,.18,.246,china)
            box(-3.73-j*.19,s*(.942-j*.05),z+.064,1.68-j*.38,.081,.058,brass)
    for i in range(9):
        x=-2.6+i*.54; y=(1.29-.09*max(x-1,0)-.03*max(-x-1.6,0))*(.79 if fast else 1)
        if fast:dot(x,y,.57,.071,brass)
        else:
            for s in [-1,1]:box(x,y*s,.698,.26,.043,.197,ink)
    rail(st[2:],3,wood,.23)
    tube((2.45,0,1.01),(6.05,0,2.28),.092,wood,.034,9)
    rope((3.733,0,.7),(5.96,0,2.24),.024)
    heights=[5.51,7.22,6.25] if not fast else [5.72,6.84,6.52]
    xpos=[-2.82,-.39,2.13]
    for j,(x,h) in enumerate(zip(xpos,heights)):
        part(f'Mast {j+1} • shrouds')
        post(x,0,1,h-1,.107,oak,.045)
        banner(x,0,h,.94,.19,blue if fast else red)
        if j:rope((xpos[j-1],0,heights[j-1]-.2),(x,0,h-.26))
        b=(2.09 if fast else 2.59) if j==0 else 1.79
        post(x,0,h*.64,.17,.19,wood,.283)
        post(x,0,h*.64+.18,.04,.30,brass)
        for side in [-1,1]:
            for d in [-.59,-.26,.065]:
                rope((x+d,(.93 if fast else 1.18)*side,1.18),(x,0,h*.66))
            for t in range(1,9):
                def rung(d):return V((x+d,(.93 if fast else 1.18)*side,1.18)).lerp(V((x,0,h*.66)),t*.096)
                rope(rung(-.59),rung(.065),.009,wood)
        part(f'Mast {j+1} • billowing canvas')
        count=(4 if fast else 3) if j else (3 if fast else 2)
        for k in range(count):
            w=(2.64 if j==0 else (3.42 if fast else 3.81))*(1-.147*k)
            span=h-.51-b
            z0=b+span*(1-(1-k/count)**1.31);z1=b+span*(1-(1-(k+1)/count)**1.31)-.133
            def point(i,l):
                u=i/8;t=l/6
                y=(u-.5)*w*(1.045-.063*t)
                return (x+.116+.365*sin(pi*t)+.136*sin(pi*u)+.326*y,y,z0+(z1-z0)*t-.187*sin(pi*u)*(1-t))
            for i in range(8):
                for l in range(6):
                    c=ivory if (i%2==0 or fast) else sail
                    if not fast and k==0 and i in [0,7]:c='c99b56'
                    if fast and l==5:c='39758a'
                    if fast and l==0 and k==0:c='72a5b2'
                    face(c,point(i,l),point(i+1,l),point(i+1,l+1),point(i,l+1))
            if not fast and j==1 and k==0:
                # Eight-point navigation star on the mainsail.
                for d in [-1,1]:
                    q=V((.026*d,0,0))
                    for t in range(8):
                        a=t*pi/4
                        for o,color_ in [(-pi/8,'b9492a'),(pi/8,'d6882d')]:
                            # Sample on the curved cloth to keep the star flush.
                            def star(r,u):
                                length=2.7 if t%2==0 else 1.91
                                v=V((cos(a),sin(a)))*length*r+V((cos(a+o),sin(a+o)))*1.075*u
                                return V(point(4+v.x,3+v.y))+q
                            for row in range(4):
                                lo=row*.25
                                hi=lo+.25
                                face(color_,star(lo,0),star(hi,0),star(hi,1-hi),star(lo,1-lo))
            tube(point(0,6),point(8,6),.041,wood)
            wire([point(i,0) for i in range(9)],.018,honey)
            for side in [0,8]:
                rope(point(side,6),(x,0,min(h,z1+.68)))
                if k==0:rope(point(side,0),(x-.48,-.98 if side==0 else .98,1.2))
    part('Jibs • staysails')
    for i in range(2):
        a=(2.31,0,heights[2]-.42-i*1.33);b=(5.98-i*.89,0,2.3-i*.34);c=(2.83-i*.24,.04,3.1-i*1.23)
        d=(3.68-i*.36,.36,3.71-i*1.24)
        for v,u in [(a,b),(b,c),(c,a)]:face(sail if i else ivory,v,u,d);rope(v,u,.014,teak)
    face(sail,(-2.88,0,heights[0]-.6),(-2.88,0,2.61),(-4.9,.32,2.95))
    rope((-4.9,.32,2.95),(-2.88,0,2.61),.044,oak)

def mesh(name,sections,s=1,x0=0):
    me=bpy.data.meshes.new(name)
    obj=bpy.data.objects.new(name,me)
    points=[]; polygons=[]; rgba=[]; slots=[]
    table={}
    for raw,faces,pigments in sections:
        for f,p in zip(faces,pigments):
            ix,col=color(p)
            indices=[]
            for j in f:
                v=raw[j]
                key=(v.x,v.y,v.z,p)
                idx=table.get(key)
                if idx is None:
                    idx=len(points);table[key]=idx
                    points.append(((v.x-x0)*s,v.y*s,v.z*s)); rgba.extend(col)
                indices.append(idx)
            polygons.append(indices)
            slots.append(ix)
    me.from_pydata(points,[],polygons)
    for mat in mats: me.materials.append(mat)
    me.polygons.foreach_set('material_index',slots)
    attr=me.color_attributes.new(name="Pigment",type="BYTE_COLOR",domain="POINT")
    attr.data.foreach_set('color',rgba)
    me.color_attributes.active_color=attr
    me.validate(verbose=False)
    me.update()
    return obj

def add_asset(key,label,fn,index):
    global parts
    parts={}
    fn()
    xs=[v.x for chunk in parts.values() for v in chunk[0]]
    s=10/(max(xs)-min(xs)); x0=(max(xs)+min(xs))/2
    baked=mesh(key,parts.values(),s,x0)
    scene.collection.objects.link(baked)
    bpy.ops.object.select_all(action="DESELECT")
    baked.select_set(True)
    bpy.context.view_layer.objects.active=baked
    bpy.ops.export_scene.gltf(filepath=str(OUT/(key+'.glb')),export_format='GLB',
        export_vertex_color='MATERIAL',export_animations=False,export_yup=True,
        export_texcoords=False,export_normals=True,export_apply=True,use_selection=True,
        export_copyright='Ocean Atlas • original procedural fleet')
    print(key,len(baked.data.vertices),len(baked.data.polygons),baked.dimensions[:])
    bpy.data.meshes.remove(baked.data,do_unlink=True)
    edited=bpy.data.collections.new(f'{index+1:02d}  {label}')
    scene.collection.children.link(edited)
    pivot=bpy.data.objects.new(key,None)
    edited.objects.link(pivot)
    pivot.empty_display_type='PLAIN_AXES'
    pivot.empty_display_size=.35
    for group,chunk in parts.items():
        if not chunk[0]:continue
        o=mesh(group,[chunk],s,x0)
        edited.objects.link(o);o.parent=pivot
    pivot.location=((index%3-1)*12.8,(1.5-index//3)*10.9,.98 if index>=10 else 0)
    if index>=10:pivot.scale=(.68,)*3
    return pivot

def metal_hull(main=deep,trim=ivory,deck=steel,H=1,B=1,wide=False):
    part('Double bottom • topsides')
    stations=[(-4.93,.70,.98),(-4.42,.92,.98),(-3.4,1,.96),(-2,1,.96),(1.52,1,.96),(2.94,.92 if wide else .80,1.01),(4.16,.58 if wide else .34,1.09),(4.97,.035,1.19)]
    st=[(x,y*B,z*H) for x,y,z in stations]
    hull(st,[(-.68,.6,rust,-.72),(-.34,.94,rust,-.36),(.032,.972,black,-.31),
        (.1,1,main,-.29),((-.15,1),1,trim,-.04),((-.092,1),1,main,-.024),((0,1),1,deck,0)],deck)
    for s in [-1,1]:
        wire([(x,y*s,z+.021) for x,y,z in st],.028,trim)
    return st
def funnel(x,y,z,h,r,c=signal,lean=-.12):
    for lo,hi,col,b in [(0,.12,gun,1.19),(.12,.66,c,1),(.66,.73,ivory,1),(.73,.94,shadow,1),(.94,1,black,1.084)]:
        loft([ring(x+lean*t,y,z+h*t,r*b*1.16,r*b,n=12) for t in [lo,hi]],col)
def bridge(x,y,z,d,w,h,c=ivory,window=pane):
    """Wheelhouse with wrap-around glazing, mullions and flying bridge."""
    box(x,y,z+h*.34,d,w,.68*h,c,.127,.96)
    box(x,y,z+h*.715,d*1.11,w*1.05,.089*h,c,.12)
    box(x,y,z+h*.848,d*1.034,w*1.019,h*.216,window,.12,1.046,.014)
    box(x,y,z+h*.985,d*1.15,w*1.11,h*.075,c,.131)
    for s in [-1,1]:
        for j in range(5):
            box(x+s*d*.533,y+(j/4-.5)*w*.81,z+h*.838,.051,.027,h*.239,c)
        for j in range(3):
            box(x+(j-1)*d*.39,y+s*w*.526,z+h*.838,.032,.044,h*.239,c)
def navigation(x,y,z,h=1.06,c=white):
    post(x,y,z,h,.046,c,.018)
    for t in [.44,.78]:
        box(x,y,z+t*h,.041,.86*h*(1.23-t),.037,c)
    post(x,y,z+h,.077,.034,lamp)
    for s in [-1,1]:rope((x,y+.21*s,z),(x,y,z+h*.66),.009,gun)
def pod(x,y,z,s,c,f=1):
    # Fictional deck silhouette.
    post(x,y,z,.14*s,.41*s,gun,n=12)
    box(x,y,z+.31*s,.796*s,.756*s,.39*s,c,.134*s,.76,-.06*f*s)
    box(x,y,z+.51*s,.5*s,.45*s,.038*s,ice,.061*s)
    for d in [-1,1]:
        tube((x,y+d*.15*s,z+.334*s),(x+f*1.15*s,y+d*.15*s,z+.49*s),.067*s,gun,.049*s,8)
def ironclad():
    st=metal_hull(gun,brass,teak,.71,1.31)
    part("Broadside • galleries")
    for i in range(10):
        x=-2.29+i*.43
        dot(x,1.311 if x<1.55 else 1.254,.431,.093,brass)
        dot(x,1.332 if x<1.55 else 1.274,.431,.055,black)
    box(-.21,0,.85,5.5,2.16,.54,gun,.31,.92)
    box(-.21,0,1.12,5.26,2.02,.064,brass,.23)
    for s in [-1,1]:
        for i in range(7):box(-2.13+i*.632,s*1.049,.89,.251,.081,.21,shadow,.021)
        for i in range(2):
            xx=-1.29+i*1.387
            loft([ring(xx,.749*s,z,a,b,10) for z,a,b in [(1.16,.49,.12),(1.42,.625,.196)]],ivory)
            box(xx,.749*s,1.425,.969,.197,.02,oak,.071)
    pod(2.84,0,.739,1.19,med);pod(-3.61,0,.695,1.02,med,-1)
    part("Steamhouses • rigging")
    box(-.41,0,1.35,2.23,.965,.491,ice,.13)
    for x in [-1.046,.04]:funnel(x,0,1.53,1.44,.358,red)
    bridge(1.21,0,1.153,.98,1.22,1.01,ivory)
    for x,h in [(-2.29,2.47),(1.73,2.838)]:
        post(x,0,1.12,h,.074,wood,.033)
        post(x,0,1.12+h*.62,.151,.14,brass2,.236)
        for a in [.78,.95]:
            box(x,0,1.12+a*h,.047,1.1-(a-.78)*2,.051,oak)
        for d in [-1,1]:rope((x,0,1.12+h*.622),(x-.24,d*1.02,1.21),.014)
    rope((-2.29,0,3.59),(1.73,0,3.958))
    banner(-2.29,0,3.58,.883,.247,red)
    rail(st[:7],3,gun,.176)

def freighter():
    st=metal_hull('233e50',white,teak,1.08,1.215,True)
    part('Boat deck • portlights')
    for i in range(7):
        x=-3.24+i*.421
        dot(x,1.224,.79,.072,brass)
        dot(x,1.245,.79,.041,ink)
    box(-1.49,0,1.225,2.353,1.835,.394,ivory,.132)
    box(-1.49,0,1.417,2.488,2,.082,wood,.141)
    bridge(-.998,0,1.452,1.208,1.72,.902,white)
    funnel(-2.019,0,1.44,1.85,.356)
    for s in [-1,1]:
        for i in range(5):
            box(-2.426+i*.46,s*.922,1.223,.226,.048,.154,gun)
        for i in range(3):
            box(-1.369+i*.39,s*.846,1.808,.237,.058,.163,gun)
    part('Coamings • deck cargo')
    for x,a in [(-3.68,1.6),(.633,1.36),(2.28,1.712)]:
        box(x,0,1.157,a,1.61,.233,gun,.06)
        for i in range(6):
            box(x+a*(i-2.5)*.157,0,1.301,a*.139,1.487,.062,'9b7751')
    for x in [-4.03,-3.44,.362,.909,2.61]:
        for y in [-.463,.123]:
            box(x,y,1.575,.503,.531,.461,oak,.025)
            for u in [-.156,.156]:
                box(x+u,y,1.58,.041,.542,.479,brass2)
    part("Masts • derricks")
    for x,h in [(-2.922,2.48),(1.422,2.95)]:
        post(x,0,1.04,h,.081,honey,.047)
        box(x,0,1.04+h*.922,.044,.928,.066,ivory)
        for s in [-1,1]:
            end=(x+s*1.617,.26*s,1.62+h*.46)
            tube((x,0,1.397),end,.057,signal,.043)
            rope(end,(x,0,1.04+h*.803),.013)
            rope((x,0,1.04+h*.725),(x-.163,s*1.09,1.042),.013)
            rope(end,(end[0],end[1],2.062),.012)
        if x<0:banner(x,0,h+1.04,.85,.245,red)
    rope((-2.922,0,3.52),(1.422,0,3.99))
    rope((1.422,0,3.99),(4.616,0,1.28))
    rail(st[:7],3,ivory,.167)

def container():
    st=metal_hull('18516b',signal,'3f675e',1.126,1.105,True)
    part('Accommodations')
    box(-3.194,0,1.876,1.286,1.62,1.732,white,.13)
    for i in range(3):
        z=1.499+i*.38
        box(-3.194,0,z-.139,1.315,1.718,.05,ice,.097)
        for side in [-1,1]:
            for j in range(4):
                box(-3.619+j*.278,side*.821,z,.168,.032,.119,pane)
    bridge(-3.194,0,2.727,1.388,1.97,.507,white)
    navigation(-3.36,.156,3.2,.783)
    box(-4.158,0,1.817,.61,.846,1.47,red,.093)
    box(-4.158,0,2.61,.61,.846,.162,black,.093)
    for y in [-.23,.1]:post(-4.16,y,2.69,.161,.106,gun)
    for d in [-1,1]:
        box(-4.158,d*.423,2.211,.423,.021,.174,ivory)
        box(-3.369,d*.985,1.368,.753,.345,.37,coral,.153)
        for i in range(3):
            box(-1.347+i*.408,d*1.105,.557,.235,.028,.297 if i!=1 else .435,white)
    part('Deck stacks')
    palette=['c14527','007d8c','b33028','e7cdaa','da852c','315969','2c937e','4988a7','ec672b','86412f']
    for row in range(5):
        x=-1.876+1.225*row
        for lane in range(4):
            y=(lane-1.5)*.478
            n=random.choice([2,3,3]) if row<4 else 2
            for tier in range(n):
                z=1.369+tier*.504
                c=random.choice(palette)
                box(x,y,z,1.188,.447,.466,c,.022)
                if lane in [0,3]:
                    side=-1 if lane==0 else 1
                    for i in range(6):
                        box(x+(.094+i*.192)-.568,y+side*.228,z,.023,.025,.365,c)
                    box(x-.407,y+side*.233,z+.123,.172,.019,.072,ivory)
                if tier==n-1:
                    for i in [-1,1]:
                        box(x+.531*i,y,z+.23,.037,.433,.016,ice)
                if row==4:
                    for i in [-1,1]:
                        box(x+.6,y+i*.092,z,.02,.022,.42,ice)
    part('Forecastle')
    navigation(4.16,0,1.23,1.14)
    box(4.14,0,1.283,.591,.866,.162,blue,.086)

def plane(prop=True,little=False):
    if not little:part('Fuselage • empennage')
    # Local X-axis round sections. Positive winding in the yz-plane.
    def fuselage(st,c):
        loft([[(x,w*cos(i*tau/12),z+h*sin(i*tau/12)) for i in range(12)] for x,w,h,z in st],c)
    if prop:
        fuselage([(-4.76,.134,.206,.179),(-3,.329,.382,.069),(.24,.762,.736,0),(2.477,.812,.815,0),(3.634,.671,.686,.062)],'bc3023')
        fuselage([(3.42,.727,.734,.062),(3.64,.756,.762,.062),(4.11,.677,.687,.065)],gun)
        fuselage([(4.1,.543,.547,.065),(4.313,.456,.464,.067),(4.624,.089,.09,.065)],honey)
        if not little:
            for j in range(2):
                d=V((0,.492,.871))*(1 if j==0 else -1)
                tube((4.273,0,.067),V((4.273,0,.067))+d*2.072,.167,wood,.079)
        fuselage([(-1.22,.213,.224,.451),(-.578,.47,.41,.554),(.286,.457,.439,.685),(.798,.184,.198,.65)],'17425a')
        for s in [-1,1]:
            plate([(-4.57,0),(-4.29,s*2.126),(-3.842,s*2.36),(-3.074,s*2.172),(-2.69,0)],.214,.119,signal)
            if not little:plate([(-4.57,0),(-4.29,s*2.126),(-4.074,s*2.306),(-4.302,0)],.215,.133,red)
        face(red,(-4.51,0,.135),(-4.298,0,1.74),(-3.815,0,1.762),(-2.563,0,.233))
        if not little:part('Biplane wings • cross wires')
        for z,dx in [(-.526,0),(1.836,.227)]:
            for s in [-1,1]:
                plate([(-.153+dx,0),(-.12+dx,s*5.88),(.263+dx,s*6.25),(2.119+dx,s*6.25),(2.568+dx,s*5.93),(2.712+dx,0)],z,.173,'ffb129')
                plate([(-.12+dx,s*5.62),(-.12+dx,s*5.88),(.263+dx,s*6.25),(2.119+dx,s*6.25),(2.568+dx,s*5.93),(2.58+dx,s*5.62)],z,.184,red)
                if z>0:
                    post(1.337,s*4.317,z+.084,.025,.671,white,n=16)
                    post(1.337,s*4.317,z+.109,.026,.421,red,n=16)
        for s in [-1,1]:
            for y in [1.08,4.84]:
                for x in [.29,2.211]:rope((x,y*s,-.48),(x+.227,s*(y+.14),1.82),.064,gun)
            if not little:
                for x in [.29,2.211]:
                    rope((x,1.08*s,-.48),(x+.227,4.98*s,1.82),.021,gun)
                    rope((x,4.84*s,-.48),(x+.227,1.22*s,1.82),.021,gun)
                for x in [.829,2.638]:
                    rope((x,.559*s,-.688),(1.729,.988*s,-1.544),.071,gun)
            tube((1.729,.898*s,-1.564),(1.729,1.126*s,-1.564),.498,black,n=12)
            tube((1.729,1.128*s,-1.564),(1.729,1.144*s,-1.564),.271,silver,n=10)
    else:
        fuselage([(-4.686,.78,.486,0),(-2.15,1.02,.604,.059),(.08,1.037,.627,.031),(1.617,.697,.57,.094),(3.145,.463,.417,.136),(5,.02,.027,.066)],'7693ac')
        fuselage([(-.188,.278,.211,.638),(.779,.481,.464,.621),(1.653,.43,.491,.533),(2.727,.188,.16,.431)],'183448')
        for s in [-1,1]:
            for x,r,c in [(-4.819,.493,gun),(-4.899,.385,glow),(-4.937,.233,white)]:
                tube((x+.715,s*.526,-.026),(x,s*.526,-.026),r,c,n=12)
            plate([(-3.547,s*.43),(-3.081,s*4.147),(-2.119,s*4.21),(1.91,s*.521)],.053,.181,ice)
            plate([(-2.986,s*.52),(-2.541,s*3.814),(1.773,s*.619)],.147,.039,med)
            plate([(-3.081,s*4.15),(-2.119,s*4.216),(-1.772,s*3.871),(-3.082,s*3.833)],.06,.202,glow)
            plate([(-4.82,s*.511),(-4.988,s*2.117),(-4.378,s*2.193),(-3.208,s*.674)],.223,.115,slate)
            a=[(-4.376,s*.771,.212),(-4.732,s*1.439,1.959),(-3.942,s*1.415,1.905),(-2.092,s*.787,.31)]
            face(dusk,*a)
            rope(a[1],a[2],.065,glow)
            plate([(-3.5,s*.47),(-3.4,s*1.12),(-1.058,s*1.41),(.441,s*1.278),(.807,s*.716)],.141,.468,med)
            rope((-3.22,s*1.134,.379),(-.129,s*1.173,.38),.049,glow)

def carrier():
    st=metal_hull(med,ice,steel,.9,1.17,True)
    part('Hangar deck')
    box(-.385,0,1.016,8.682,2.256,.46,gun,.278)
    for s in [-1,1]:
        for j in range(8):box(-4.058+j*1.013,s*1.09,1.062,.17,.845,.402,med,.051)
        for x in [-3.982,-.33,2.891]:
            box(x,s*1.396,1.026,.881,.412,.315,ice,.13,.91)
    part('Flight deck • guide lines')
    plan=[(-4.95,-1.142),(-4.66,-1.53),(3.252,-1.53),(4.738,-1.176),(4.823,1.113),(3.364,1.538),(-4.47,1.538),(-4.95,1.157)]
    plate(plan,1.274,.135,ice)
    plate(plan,1.361,.061,'435262')
    for s in [-1,1]:
        box(-.101,s*1.035,1.4,9.5,.053,.015,ivory)
        box(-.101,s*1.172,1.4,9.28,.021,.015,signal)
    for j in range(15):box(-4.409+j*.621,0,1.406,.343,.049,.022,white)
    for x in [-4.53,4.219]:
        for j in range(7):box(x,(j-3)*.232,1.411,.377,.12,.012,white)
    for i in range(5):box(-3.924+i*.145,0,1.4,.043,1.921,.012,black)
    part('Island')
    box(.188,1.351,1.721,1.94,.621,.659,med,.12,.89)
    bridge(.541,1.32,1.954,.97,.755,.646,ice)
    funnel(-.415,1.385,1.949,.652,.231,gun)
    navigation(.37,1.328,2.596,.822,steel)
    part('Air wing')
    for i,(x,y,a) in enumerate([(-3.27,.72,-.57),(-1.986,.72,-.57),(-.711,.72,-.57),(2.365,-.442,0)]):
        begin=len(parts[assembly][0])
        plane(True,True)
        points=parts[assembly][0]
        for j in range(begin,len(points)):
            u,v,w=points[j]
            points[j]=V((x+.098*(u*cos(a)-v*sin(a)),y+.098*(v*cos(a)+u*sin(a)),1.602+w*.098))

def cruiser():
    st=metal_hull('537084',ice,'678598',.902,.933)
    part('Flight apron • landing circle')
    box(-3.709,0,.884,2.335,1.559,.076,'455e70',.176)
    def stripe(t):return (-3.747+.659*cos(t),.659*sin(t),.933)
    wire([stripe(i*tau/32) for i in range(33)],.023,white)
    for s in [-1,1]:box(-3.747,s*.181,.934,.564,.062,.024,white)
    box(-3.747,0,.933,.071,.379,.023,white)
    part('Forward deck')
    pod(2.975,0,.949,.842,ice)
    for i in range(4):
        for j in range(4):
            box(1.796+i*.17,(j-1.5)*.211,.922,.153,.179,.064,gun,.034)
    part('Bridge • hangar')
    box(-.464,0,1.154,4.327,1.743,.621,steel,.216,.886,.106)
    box(-2.612,0,1.161,.051,.978,.467,gun)
    box(-1.899,0,1.537,1.172,1.475,.222,ice,.137,.921)
    pod(-1.998,0,1.636,.627,steel,-1)
    box(.637,0,1.748,1.859,1.396,.677,ice,.186,.804,-.094)
    box(.562,0,2.072,1.363,1.207,.216,pane,.175,1.136)
    box(.562,0,2.217,1.584,1.427,.104,ice,.184)
    for s in [-1,1]:
        for i in range(4):
            box(-.063+i*.406,s*.65,2.091,.038,.092,.225,ice)
        for i in range(3):box(1.293,s*i*.216,2.095,.086,.034,.19,ice)
        for i in range(5):box(-1.167+i*.119,s*.848,1.131,.059,.046,.267,shadow)
        box(-.989,s*.616,1.509,.831,.36,.195,coral,.121)
        box(-1.622,s*.902,.62,.207,.042,.198,ivory)
    part('Signal tower • sensor domes')
    box(-.604,0,1.801,.887,.769,.873,med,.112,.753,-.104)
    for i in range(3):box(-.938+i*.194,0,2.264,.159,.446,.178,gun,.048)
    box(.365,0,2.707,.756,.72,.977,med,.159,.473,-.177)
    box(.209,0,3.176,.522,.438,.146,ice,.087)
    for s in [-1,1]:
        box(.126,s*.508,2.783,.414,.751,.064,ice)
        loft([ring(.134,s*.722,2.839+.271*t,.157*max(.041,sin(pi*t)**.62),n=9) for t in [0,.146,.43,.721,.906,1]],white)
    navigation(.179,0,3.193,.923,gun)
    box(.163,0,3.711,.076,.97,.126,steel,.024)
    rail(st[:3],4,steel,.155)

def hydrofoil(side,heavy=False):
    """Articulated outboard nacelles at the future vessels' waterlines."""
    base=1.525 if heavy else 1.182
    st=([(-4.89,.392,.869),(-4.351,.531,1.078),(-2.178,.526,1.228),(-.548,.462,1.114),(1.62,.393,.726),(3.223,.302,.661),(4.894,.045,.921)]
        if heavy else [(-4.713,.29,.569),(-3.651,.478,.711),(-1.608,.433,.873),(.803,.418,.703),(2.914,.311,.634),(4.073,.252,.644),(5,.041,.828)])
    col=slate if heavy else white
    accent=glow if heavy else ray
    part(('Port' if side>0 else 'Starboard')+' • wave piercer')
    start=len(parts[assembly][0])
    hull(st,[(-.515,.58,deep,-.837),(-.031,.93,shadow,-.271),(.159,1,accent,-.195),
        (.231,1,gun,-.158),((-.291,1),1,col,-.079),((-.112,1),.899,med if heavy else blue,-.033),((0,1),.684,col,0)],col)
    points=parts[assembly][0]
    for i in range(start,len(points)):points[i].y+=base*side
    for x,w,h in st[1:5]:
        box(x,base*side,h+.021,.419,w*1.127,.053,gun,.035)
        box(x,base*side,h+.049,.362,w*.547,.027,accent,.024)
    for i,(r,c) in enumerate([(.321,gun),(.248,accent),(.174,shadow),(.116,accent)]):
        a=st[0][0]-i*.062
        tube((a+.081,base*side,.355),(a-.066,base*side,.355),r*(1 if heavy else .823),c,n=12)
    for x,h in [(-2.823,.692),(.014,.705),(2.239,.491)]:
        box(x,base*.56*side,h,1.291,base,.245,dusk if heavy else blue,.129,.87)
        box(x,base*.58*side,h+.129,.197,base*.858,.072,accent,.023)

def skimmer():
    for s in [-1,1]:hydrofoil(s)
    part('Aerodynamic payload cradle')
    st=[(-4.256,.62,1.06),(-3.744,.967,1.133),(-2.867,1.136,1.141),(-.552,1.177,1.185),(1.192,1.114,1.259),(2.724,.791,1.171),(4.078,.121,.978)]
    hull(st,[(.299,.52,gun,-.611),(.568,.943,blue,-.276),(.769,1,white,-.112),((0,1),.946,ice,0)],'285261')
    for s in [-1,1]:
        wire([(x,s*y*.992,z-.053) for x,y,z in st],.034,ray)
        for i in range(4):
            x=-3.526+i*1.026
            box(x,s*.454,1.409,.931,.867,.598,white if i%2==0 else chalk,.115,.92)
            box(x,s*.454,1.719,.757,.623,.036,'167a95',.083)
            box(x,s*.454,1.749,.102,.538,.043,glow)
            for j in [-1,1]:box(x+j*.193,s*.885,1.411,.043,.026,.35,med)
    part('Canopy • swept stabilisers')
    canopy=[(-.168,.882,1.291,1.402),(.542,.994,1.32,1.997),(1.376,.932,1.293,2.295),(2.129,.844,1.21,2.229),(3.056,.521,1.017,1.689),(3.928,.081,1.027,1.121)]
    for s in [-1,1]:
        def segment(j):
            x,w,z,a=canopy[j];return [(x,w*s,z),(x,w*.98*s,z+(a-z)*.186),(x,w*.958*s,z+(a-z)*.241),(x,w*.784*s,z+(a-z)*.82),(x,w*.586*s,a),(x,0,a)]
        for i in range(5):
            p,q=segment(i),segment(i+1)
            for k,c in enumerate([white,glow,pane,white,'f2f7ea']):
                face(c,p[k],q[k],q[k+1],p[k+1])
            if i in [1,2,3]:rope(p[1],p[3],.053,white)
            if i<4:rope(p[1],q[1],.027,glow)
        fin=[(-3.912,1.044*s,1.06),(-4.768,1.432*s,2.34),(-4.295,1.432*s,2.351),(-2.559,1.05*s,1.09)]
        face(white,*fin);rope(fin[1],fin[2],.05,ray);rope(fin[2],fin[3],.047,blue)
    box(1.437,0,2.286,.862,.798,.159,white,.192,.73,-.114)
    box(1.335,0,2.413,.458,.439,.112,shadow,.083)
    post(1.225,0,2.46,.391,.033,silver)
    post(1.225,0,2.851,.046,.051,ray)

def dreadnought():
    for s in [-1,1]:hydrofoil(s,True)
    part('Armoured citadel')
    st=[(-4.591,.99,1.217),(-3.748,1.222,1.236),(-2.115,1.341,1.355),(.979,1.271,1.486),(2.337,.967,1.321),(3.845,.73,1.18),(5,.063,1.541)]
    hull(st,[(-.372,.291,black,-.861),(.32,.842,med,-.647),(.531,.913,glow,-.483),(.639,.953,shadow,-.409),((-.256,1),1,slate,-.121),((-.056,1),.901,ice,-.011),((0,1),.838,gun,0)],dusk)
    for s in [-1,1]:
        wire([(x,.862*s*y,z+.011) for x,y,z in st],.032,glow)
        for i in range(4):
            x=-3.935+.913*i
            box(x,s*1.444,1.322,.77,.702,.334,med,.127,.758,.127)
            box(x+.099,s*1.444,1.501,.362,.501,.046,black,.05)
            for j in [-1,1]:box(x+.117+j*.081,s*1.444,1.534,.056,.387,.039,glow,.022)
        for i in range(3):
            x=1.035+i*.591
            box(x,s*1.284,1.019,.53,.594,.329,slate,.101,.948,-.047)
            box(x,s*1.463,1.205,.373,.106,.088,ice,.03)
        fin=[(-3.815,1.697*s,1.354),(-4.241,2.014*s,2.377),(-3.846,2.012*s,2.451),(-2.597,1.671*s,1.374)]
        face(slate,*fin);wire(fin,.066,ice);rope(fin[1],fin[2],.074,glow)
    part('Reactor • command spire')
    box(-.81,0,1.622,3.54,2.069,.533,slate,.368,.868,-.279)
    box(-.81,0,1.916,3.02,1.791,.138,glow,.299,.957,-.064)
    box(-.91,0,2.139,2.93,1.86,.436,dusk,.253,.856,-.281)
    box(-1.16,0,2.425,2.163,1.673,.247,pane,.299,1.151,.104)
    box(-1.061,0,2.574,2.484,1.897,.085,glow,.317)
    box(-1.08,0,2.689,2.541,1.944,.227,med,.316,.84,-.222)
    box(-1.532,0,3.274,1.02,.874,.997,slate,.169,.461,-.497)
    box(-2.01,0,3.788,.617,.519,.098,glow,.078)
    box(-2.04,0,3.91,.658,.586,.184,ice,.122,.769,-.086)
    for s in [-1,1]:
        tube((-1.72,s*.376,2.757),(-2.383,s*.447,4.445),.073,gun,.028)
        tube((-2.353,s*.447,4.377),(-2.383,s*.447,4.445),.052,flame)
        for i in range(3):
            y=s*(.239+i*.285)
            box(-1.973,y,1.736,.437,.198,.332,gun,.038,.868)
        for i in range(4):
            box(-.235-.422*i,s*.895,2.158,.192,.104,.413,ice,.031,.867,-.161)
    part('Fore and aft deck')
    for x,z,q in [(1.544,1.417,1.16),(2.98,1.242,.857),(-3.552,1.266,-1.036)]:
        pod(x,0,z,abs(q),steel,1 if q>0 else -1)
        box(x,0,z+abs(q)*.539,.236,.154,.044,glow,.036)
    for j in [-1,0,1]:
        for k,(r,c) in enumerate([(.301,gun),(.243,glow),(.152,white)]):
            x=-4.596-k*.079
            tube((x+.284,j*.591,.77),(x-.074,j*.591,.77),r,c,n=12)

fleet=[
    ('junk','Vermilion • Treasure junk',junk),
    ('galleon','Aurora • Galleon',tallship),
    ('clipper','Cormorant • Clipper',lambda:tallship(True)),
    ('ironclad','Anvil • Ironclad',ironclad),
    ('freighter','Cairn • Steam freighter',freighter),
    ('carrier','Meridian • Fleet carrier',carrier),
    ('container','Albatross • Container ship',container),
    ('cruiser','Vigil • Cruiser',cruiser),
    ('skimmer','Arc • Foil freighter',skimmer),
    ('dreadnought','Polaris • Dreadnought',dreadnought),
    ('biplane','Kite • Scout biplane',plane),
    ('jet','Vega • Interceptor',lambda:plane(False)),
]

def exhibition():
    """Non-exported presentation set. Disable its collection for clean editing."""
    global parts
    stage=bpy.data.collections.new('00  Fleet gallery • display only')
    scene.collection.children.link(stage)
    def prop(o):
        stage.objects.link(o)
        return o
    def typeplate(body,x,y,z,size,c='f1d394',slant=.724):
        font=bpy.data.curves.new(body,'FONT')
        font.body=body
        font.align_x='CENTER'; font.align_y='CENTER';font.size=size
        font.space_character=1.21
        font.extrude=.003
        obj=prop(bpy.data.objects.new(body,font))
        obj.location=(x,y,z); obj.rotation_euler.x=slant
        mat=bpy.data.materials.get('Type • '+c)
        if not mat:
            mat=bpy.data.materials.new('Type • '+c)
            mat.diffuse_color=color(c)[1]
            mat.use_nodes=True
            bs=mat.node_tree.nodes.get('Principled BSDF')
            bs.inputs['Base Color'].default_value=mat.diffuse_color
            bs.inputs['Emission Color'].default_value=mat.diffuse_color
            bs.inputs['Emission Strength'].default_value=.24
        font.materials.append(mat)
    for index,(key,label,fn) in enumerate(fleet):
        obj=add_asset(key,label,fn,index)
        x,y,_=obj.location
        obj.rotation_euler.z=-.277
        if index in [6,9]:obj.location.y-=.472
        if index>=10:
            obj.scale=(.573,)*3 if index==10 else (.734,)*3
            obj.location.z=1.344
            obj.location.y-=.746
            obj.rotation_euler.z=-.873 if index==10 else -.485
        parts={}
        part('Plinth')
        box(x,y,-.627,12.33,10.19,.718,'102436',.484)
        box(x,y,-.265,12.21,10.07,.041,'b68749',.473)
        box(x,y,-.228,12.114,9.977,.062,'123346',.456)
        box(x,y+.527,-.106,11.857,8.408,.189,'174457',.35)
        for u in [-1,1]:
            for j in range(9):
                box(x+u*(4.413+j*.134),y-4.175,-.181,.041,.27 if j%4==0 else .139,.029,'b68749')
        prop(mesh('Base • '+key,parts.values()))
        typ=label.split(' • ')[1].upper()
        typeplate(f'{index+1:02d}    /    '+typ,x,y-4.221,-.006,.414)
    parts={}
    part('Display wall')
    box(0,0,-1.343,118,118,.46,'020e19')
    prop(mesh('Display wall',parts.values()))
    camera=bpy.data.cameras.new('Fleet museum')
    cam=prop(bpy.data.objects.new('Camera • catalog',camera))
    camera.type='ORTHO'; camera.ortho_scale=41.5; camera.clip_end=250
    cam.location=(0,-51,50.7)
    cam.rotation_euler=(V((0,0,1.35))-cam.location).to_track_quat('-Z','Y').to_euler()
    scene.camera=cam
    for name,pos,energy,col in [('Sunset key',(14,-21,26),3.1,(1,.865,.697)),('Cool rim',(-6,25,14),2.06,(.54,.745,1))]:
        data=bpy.data.lights.new(name,'SUN')
        data.energy=energy;data.angle=.249;data.color=col
        light=prop(bpy.data.objects.new(name,data))
        light.location=pos;light.rotation_euler=V(pos).to_track_quat('Z','Y').to_euler()
    world=bpy.data.worlds.new('North Atlantic')
    world.use_nodes=True
    world.node_tree.nodes.get('Background').inputs['Color'].default_value=(.426,.522,.621,1)
    scene.world=world
    scene.render.engine='CYCLES'
    scene.cycles.samples=24
    scene.cycles.max_bounces=4
    scene.render.resolution_x=2400
    scene.render.resolution_y=2120
    scene.render.image_settings.file_format='PNG'
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.render.filepath='//Fleet.png'
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                s=area.spaces.active
                s.region_3d.view_perspective='CAMERA'
                s.region_3d.view_camera_zoom=10
                s.region_3d.view_distance=31
                s.region_3d.view_location=(0,0,2)
                s.overlay.show_overlays=False
                s.shading.type='SOLID'
                s.shading.color_type='VERTEX'
                s.shading.light='STUDIO'
                s.shading.show_cavity=True
                s.shading.cavity_type='BOTH'
                s.shading.curvature_ridge_factor=1.35
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'Fleet.blend'),compress=True)

if __name__=='__main__':exhibition()
