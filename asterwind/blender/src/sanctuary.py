import math
"""The Sunwell. An island abbey that keeps time by a suspended prism.
The origin is on the high terrace of the rock. Left outpost (-20,-2,-2).
"""
import bpy
from math import cos, sin, pi, atan2

TAU=2*pi

def build(mat):
    co = bpy.data.collections.new('Sunwell  /  天晷圣殿')
    bpy.context.scene.collection.children.link(co)
    root=bpy.data.objects.new('Sunwell • island anchor',None)
    co.objects.link(root)
    root.empty_display_size=1.2
    palette=[
        ('Sunlit alabaster','fff1c6',.79), ('Oyster stone','e9dcb5'),
        ('Dusk limestone','b3b9ab'), ('Basalt plinth','536a75'),
        ('Inner shadow','273c53'), ('Crown gold','ffac35',.96),
        ('Antique bronze','a4652f'), ('Turquoise tile','228e96'),
        ('Lapis tile','205b79'), ('Morning tile','41c7b6',.64),
        ('White gold','ffe691',1.18), ('Prism','48fff7',1.35),
        ('Prism • shadow','119999',.62), ('Prism • flare','dafff9',1.65),
        ('Pilgrim silk','da4126',.72), ('Myrtle','72954a'), ('Jade','33826b'),
    ]
    materials=[mat('Sunwell • '+n,c,**({'glow':g[0]} if g else {})) for n,c,*g in palette]
    (white,stone,cool,base,dark,gold,bronze,teal,lapis,foam,lemon,glow,deep,spark,red,leaf,ivy)=range(len(materials))
    verts=[]; polys=[]; colors=[]
    def flush(name, pivot=(0.,0.,0.)):
        m=bpy.data.meshes.new(name)
        px,py,pz=pivot
        m.from_pydata([(x-px,y-py,z-pz) for x,y,z in verts],[],polys)
        ids=sorted(set(colors))
        for i in ids: m.materials.append(materials[i])
        m.polygons.foreach_set('material_index',[ids.index(i) for i in colors])
        m.update()
        o=bpy.data.objects.new(name,m)
        co.objects.link(o);o.parent=root;o.location=pivot
        verts.clear();polys.clear();colors.clear()
        return o
    def indices(points):
        a=len(verts); verts.extend(points)
        return list(range(a,len(verts)))
    def face(p,c):
        polys.append(p); colors.append(c)
    def connect(a,b,c,closed=True):
        for i in range(len(a)-(0 if closed else 1)):
            j=(i+1)%len(a)
            col=c[i%len(c)] if isinstance(c,(list,tuple)) else c
            face([a[i],a[j],b[j],b[i]],col)
    def rev(x,y,profile,n=12,sy=1.,alpha=0):
        """Profile entries are (height, radius, material up to next entry)."""
        prev=None
        for z,r,c in profile:
            ring=indices([(x+cos(alpha+TAU*(i+.5)/n)*r,y+sin(alpha+TAU*(i+.5)/n)*r*sy,z) for i in range(n)])
            if prev is None: face(ring[::-1],c[0] if isinstance(c,(list,tuple)) else c)
            else: connect(prev,ring,pc)
            prev=ring;pc=c
        face(prev,c[0] if isinstance(c,(list,tuple)) else c)
    def disk(x,y,z1,z2,r,c,n=12,sy=1.):
        rev(x,y,[(z1,r,c),(z2,r,c)],n,sy)
    def poly(points,x,y,d,c,az=0,side=None):
        """Extrude a CCW elevation along the local y axis."""
        points=list(points)
        if sum(p[0]*q[1]-p[1]*q[0] for p,q in zip(points,points[1:]+points[:1]))<0:
            points.reverse()
        def layer(t):
            return indices([(x+u*cos(az)-t*sin(az),y+u*sin(az)+t*cos(az),z) for u,z in points])
        a,b=layer(-d*.5),layer(d*.5)
        face(a,c);face(b[::-1],c);connect(b,a,c if side is None else side)
    def box(x,y,z,w,d,h,c,az=0):
        poly([(-w/2,z),(w/2,z),(w/2,z+h),(-w/2,z+h)],x,y,d,c,az)
    def jewel(x,y,z,w,h,c,az=0,d=.08):
        poly([(0,z+h/2),(-w/2,z),(0,z-h/2),(w/2,z)],x,y,d,c,az)
    def vine(x,y,z,w,h):
        # Irregular hanging silhouettes, all attached along the parapet.
        p=[(-.50,0.),(-.38,.11),(-.13,.06),(.14,.14),(.28,.07),(.45,.10),(.50,0.),
           (.38,-.21),(.33,-.62),(.22,-.18),(.05,-.36),(-.09,-1.),(-.2,-.21),(-.36,-.45)]
        poly([(u*w,z+v*h) for u,v in p],x,y,.13,ivy)
        poly([(u*w*.9,z+v*h*.40+.08) for u,v in p],x,y-.08,.11,leaf)
    def window(x,y,z,w,h,c,az=0,d=.06):
        poly([(-w/2,z),(w/2,z),(w/2,z+.76*h),(.37*w,z+.88*h),(0,z+h),(-.37*w,z+.88*h),(-w/2,z+.76*h)],x,y,d,c,az)
    def arch(x,y,az,z,w,h,depth,c,step=.18):
        """Spandrel above a pointed arch with a true opening below."""
        arc=[(-.5,0.),(-.46,.28),(-.36,.54),(-.2,.78),(0.,1.),(.2,.78),(.36,.54),(.46,.28),(.5,0.)]
        poly([(u*w,z+v*h) for u,v in arc]+[(.5*w,z+h+step),(-.5*w,z+h+step)],x,y,depth,c,az)
    def pillars(x,y,z1,z2,r,n,d,c):
        """Thin colonnade around an open belfry."""
        for i in range(n):
            a=(i+.5)*TAU/n
            xx=x+r*sin(a); yy=y-r*cos(a)
            box(xx,yy,z1,d,d,z2-z1,c if cos(a)>-.1 else cool,a)
            box(xx,yy,z1,d*1.48,d*1.45,.22,cool,a)
            box(xx,yy,z2-.18,d*1.5,d*1.45,.19,lemon,a)
            a=i*TAU/n
            chord=r*cos(pi/n)
            arch(x+chord*sin(a),y-chord*cos(a),a,z2,2*r*sin(pi/n)+.06,r*.55,d,c if cos(a)>-.1 else cool)
    def bell(x,y,z,r,top,ornate=True):
        """A slender lantern tower, with a steep petal roof."""
        h=top-z; openZ=top-.53*h; end=top-.393*h
        rev(x,y,[(z-.15,1.08*r,base),(z+.44*r,1.08*r,cool),
                  (z+.6*r,.92*r,stone),(openZ-.45*r,.80*r,cool),(openZ-.28*r,.96*r,white),
                  (openZ-.14*r,.96*r,bronze),(openZ,.92*r,gold),(openZ+.1*r,.96*r,white)],8)
        for k in range(8):
            a=k*pi/4
            def place(s):return (x+s*r*sin(a),y-s*r*cos(a))
            window(*place(.833),z+.14*h,r*.36,h*.25,dark,a)
            box(*place(.84),z+.15*h,.062*r,.075,.21*h,lemon,a)
        cap=end+.55*.77*r
        pillars(x,y,openZ, end,.77*r,8,.22*r,white)
        # pinched ogival shingle roof
        rev(x,y,[(cap,.89*r,cool),(cap+.13*r,1.08*r,lapis),
                 (cap+.26*r,1.21*r,gold),(cap+.34*r,1.21*r,teal),
                 (cap+.56*r,.87*r,(teal,foam,teal,lapis,teal,teal,foam,teal)),
                 (cap+(top-cap)*.68,.19*r,bronze),(top-(top-cap)*.24,.19*r,gold),
                 (top-(top-cap)*.21,.26*r,gold),(top,.024*r,lemon)],8)
        if ornate:
            for k in range(4):
                a=(k+.5)*pi/2
                xx=x+1.1*r*sin(a);yy=y-1.1*r*cos(a)
                rev(xx,yy,[(cap,.055*r,gold),(cap+.35*r,.1*r,lemon),(cap+1.0*r,.006*r,gold)],5)
                xx=x+.83*r*sin(a); yy=y-.83*r*cos(a)
                rev(xx,yy,[(z,.23*r,cool),(z+(.245*h),.18*r,white),
                           (openZ-.22*r,.15*r,gold),(openZ+.55*r,.025*r,lemon)],5)
        else:
            disk(x,y,openZ+.015,end+.1*r,.42*r,teal,8)
    # A broken line of piers carries a high, slim bridge between the two islands.
    for i,x in enumerate([-20,-13.45,-6.9]):
        bottom=-2.4 if i==0 else (-9. if i==1 else -.35)
        rev(x,-2,[(bottom,1.09,base),(-1.65 if i!=2 else -.31,.84,cool),
                  (-1.21 if i!=2 else -.26,.66,stone),(-.23,.56,cool),
                  (.11,.75,white),(.34,.77,white)],8)
        if i<2:
            arch(x+3.275,-2,0,.22,6.575,2.50,1.14,stone,.22)
        box(x,-2,.13,.89,1.42,2.96,stone)
        box(x,-2,2.62,.97,1.54,.37,white)
        box(x,-2,1.14,.63,1.58,1.48,white)
        jewel(x,-2.84,1.89,.38,.97,gold)
    box(-13.2,-2,2.89,13.9,1.64,.21,base)
    box(-13.2,-2,3.08,13.9,1.67,.18,white)
    for y in (-2.72,-1.28):
        box(-13.2,y,3.48,13.9,.13,.11,lemon)
        for i in range(14): box(-20+i*1.02,y,3.25,.16,.2,.38,white)
    rev(-20,-2,[(-2.32,2.0,base),(-1.13,1.62,cool),(-.81,1.46,stone),
                (2.6,1.27,cool),(2.99,1.67,white),(3.24,1.67,white)],10)
    bell(-20,-2,3.21,1.14,10.85)
    bell(-21.47,-1.32,-1.95,.68,5.68,False)
    vine(-20.08,-3.67,3.21,1.78,1.32)
    vine(-13.41,-2.86,3.26,1.77,1.43)
    vine(-12.28,-2.89,3.27,.74,.84)
    vine(-8.93,-2.86,3.23,1.39,1.42)
    flush('01 • Pilgrim viaduct and west gate')
    # Shelf, cloister and crenellations
    rev(0,0,[(-.48,8.34,base),(.35,8.34,cool),(.68,7.76,stone),
             (2.50,7.38,cool),(2.98,7.95,white),(3.29,7.95,leaf)],24,.77)
    for i in range(24):
        t=TAU*i/24
        x,y=7.64*sin(t),-5.88*cos(t)
        a=atan2(.77*sin(t),cos(t))
        window(x,y,.64,1.22,1.79,base,a,.23)
        window(x,y,.64,.91,1.52,dark,a,.29)
        box(x,y,.65,.10,.31,1.34,cool,a)
        b=t+pi/24
        x,y=7.71*sin(b),-5.94*cos(b)
        box(x,y,.39,.39,.68,2.6,white,b)
        box(x,y,3.28,.52,.52,.44,stone,b)
    # Steps down to the shore
    for j in range(8):
        box(.05,-6.14+j*.24,j*.41-.08,3.0,3.42,.42,stone)
        box(.05,-6.13+j*.24,j*.41+.30,3.14,3.57,.08,white)
    vine(-4.47,-5.57,3.28,1.91,1.59)
    vine(3.22,-5.98,3.28,1.45,1.25)
    vine(4.51,-5.52,3.26,1.32,.92)
    flush('02 • Shell limestone cloister')
    # Low walkways tying the tiers of spires together
    for s in (-1,1):
        for k in range(2):
            x=s*(3.+2.3*k);y=-1.88
            box(x,y,3.16,.51,1.22,2.24,white)
            arch(x+s*1.15,y,0,5.22,2.34,1.03,1.08,stone,.19)
        box(4.55*s,-1.88,6.34,4.65,1.38,.29,white)
        box(4.55*s,-1.88,6.64,4.41,1.21,.33,teal)
    flush('03 • Galleries of the equinox')
    # West roof group
    bell(-5.93,-.63,2.95,1.48,14.94)
    bell(-7.98,.25,-.24,.84,8.68,False)
    bell(-3.67,2.24,3.12,.89,12.23,False)
    bell(-4.55,-3.39,2.97,1.12,9.63,False)
    bell(-1.95,-5.42,.03,.85,6.25,False)
    flush('04 • West lanterns')
    bell(5.79,1.00,3.18,1.50,17.61)
    bell(7.35,-.16,.0,.98,11.83)
    bell(8.64,1.04,-.18,.78,7.42,False)
    bell(3.61,-3.61,2.99,1.39,11.41)
    bell(5.71,-3.46,2.95,.79,7.93,False)
    bell(2.01,-5.46,.03,.85,6.25,False)
    flush('05 • East lanterns')
    # Great drum: a vaulted, open temple, topped with an enamelled tiered hat
    rev(0,0,[(3.,3.23,cool),(3.76,3.03,white),(4.04,3.12,base),
             (4.24,2.98,gold),(4.35,2.98,white),(4.80,2.86,white)],12)
    pillars(0,0,4.8,8.58,2.45,10,.51,white)
    for j in range(5):
        t=(j+.5)*TAU/5
        x,y=sin(t)*2.77,-cos(t)*2.77
        rev(x,y,[(4.5,.46,cool),(5.2,.32,stone),(8.0,.24,gold),
                 (8.27,.31,teal),(9.72,.031,gold)],6)
    disk(0,0,4.77,10.,1.12,base)
    rev(0,0,[(9.88,2.76,cool),(10.07,3.,stone),(10.28,3.13,lapis),
             (10.55,3.57,gold),(10.74,3.59,(teal,lapis,teal,foam)),
             (11.33,2.45,teal),(11.98,2.05,gold),(12.12,2.03,lemon),
             (12.42,1.83,lemon)],16)
    for i in range(10):
        t=i*TAU/10
        window(1.13*sin(t),-1.13*cos(t),5.13,.44,3.64,glow,t)
    for s in (-1,1):
        for xoff,yoff,h,size in [(2.47,-.56,3.41,1.),(6.97,-1.11,2.38,.68)]:
            x=xoff*s; y=yoff-2.13;z=9.45 if size==1 else 6.22
            poly([(-.39*size,z),(.39*size,z),(.35*size,z-h+.46),(0,z-h),(-.35*size,z-h+.46)],x,y,.072,red)
            jewel(x,y-.044,z-h*.49,.44*size,.83*size,lemon)
            box(x,y,z-.08,1.22*size,.14,.15,gold)
    flush('06 • Sunwell drum and processional silk')
    # Gilded twin fingers
    for s in (-1,1):
        def crest(p,y,d,c,side=None):
            poly([(s*x,z) for x,z in p],0,y,d,c,side=side)
        crest([(.61,12.0),(1.90,12.),(2.61,13.63),(2.72,15.40),
               (2.41,17.32),(1.88,18.60),(2.03,16.41),(1.65,14.66),(.63,13.71)],0,1.26,white,cool)
        crest([(1.08,12.13),(1.83,12.13),(2.41,13.77),(2.49,15.47),
               (2.26,16.94),(2.14,15.14),(1.82,13.96)],-.64,.07,teal)
        crest([(1.95,12.07),(2.73,13.51),(2.82,15.47),(2.36,17.62),
               (2.48,15.39),(2.28,13.72),(1.63,12.07)],-.70,.13,gold)
        crest([(1.84,18.83),(2.04,16.38),(2.56,17.02)],0,1.29,gold)
    rev(0,0,[(12.18,1.07,base),(13.92,.84,teal),(14.34,1.10,gold),
             (14.60,1.34,lemon),(14.72,.61,gold),(16.14,.038,lemon)],8)
    jewel(0,-1.01,13.58,.73,1.48,gold)
    jewel(0,-1.08,13.58,.42,.90,glow)
    flush('07 • Ivory prongs')
    z0=18.80;y0=1.25
    def ring(r1,r2,y,d,c,lo=0,hi=TAU,n=96):
        for i in range(n):
            a=lo+i*(hi-lo)/n;b=lo+(i+1)*(hi-lo)/n
            poly([(r*sin(t),z0+r*cos(t)) for r,t in [(r1,a),(r2,a),(r2,b),(r1,b)]],0,y,d,c,side=bronze)
    ring(4.21,4.65,y0,.51,gold)
    ring(4.35,4.5,y0-.275,.06,lemon)
    ring(4.04,4.13,y0,.16,lemon)
    for j in range(4):
        a=TAU*j/4
        ring(4.77,4.84,y0,.09,gold,a+.26,a+1.4,20)
        ring(4.17,4.7,y0,.54,lemon,a-.08,a+.08,6)
        for s in (-1.,1.):
            b=a+s*.155
            ring(4.26,4.97,y0,.42,gold,b-.029,b+.029,2)
        if j==2: continue
        r=4.58
        def point(v,w):return (v*cos(a)+(r+w)*sin(a),z0-v*sin(a)+(r+w)*cos(a))
        poly([point(0,-.94),point(.51,0),point(0,1.36),point(-.51,0)],0,y0-.36,.51,gold)
        poly([point(0,-.68),point(.32,0),point(0,.81),point(-.32,0)],0,y0-.65,.17,lapis)
        poly([point(0,-.45),point(.19,0),point(0,.54),point(-.19,0)],0,y0-.77,.10,glow)
    flush('08 • Fixed brass horizon', (0,y0,z0))
    # The four detached hour points drift in phase around the solar disc.
    for j in range(4):
        a=(j+.5)*TAU/4
        for s in (-1,0,1):
            t=a+s*.196;r=5.37 if s==0 else 5.17
            w=.41 if s==0 else .19;h=1.41 if s==0 else .69
            x=r*sin(t);z=z0+r*cos(t)
            poly([(x+v*cos(t)+u*sin(t),z+u*cos(t)-v*sin(t)) for v,u in [(0,-h/2),(w/2,0),(0,h/2),(-w/2,0)]],0,y0,.31,gold)
    dial=flush('09 • Orbiting hour markers',(0,y0,z0))
    for f,a in [(1,-.09),(73,.09),(145,-.09)]:
        dial.rotation_euler.y=a
        dial.keyframe_insert(data_path='rotation_euler',index=1,frame=f)
    # Focus crystal, suspended precisely above the gilded fork
    rev(0,0,[(z0-2.27,.033,gold),(z0-1.64,.34,(teal,deep,glow,deep)),
             (z0+.14,1.14,(glow,spark,deep,glow)),(z0+1.61,.34,gold),
             (z0+2.24,.021,lemon)],8)
    for s in (-1,1):
        jewel(1.46*s,0.,z0+1.,.30,.96,lemon)
    gem=flush('10 • Suspended noon',(0,0,z0))
    for f in [1,37,73,109,145]:
        gem.location.z=z0+.27*sin(TAU*(f-1)/144)
        gem.rotation_euler.z=.29*sin(TAU*(f-1)/144)
        gem.keyframe_insert(data_path='location',index=2,frame=f)
        gem.keyframe_insert(data_path='rotation_euler',index=2,frame=f)
    return root
