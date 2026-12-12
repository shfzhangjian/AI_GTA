from studio import *
def crags(y,peaks,n,depth,nois,style):
    b=Brush()
    for j in range(52):
        t=j/51
        for i in range(n):
            x=(i/(n-1)-.5)*y*1.7
            yy=y+(t-.58)*depth
            x+=U(-.25,.25)*y/n; yy+=U(-.4,.4)*depth/52
            amp=fb(x*.044,yy*.034,.6,4)
            s=fb(x*.102,yy*.076,3.18,4)
            dx=x+6*amp
            h=max(h-((a*abs(dx-c+(yy-y)*jitter))**1.32+abs(yy-y-bias)**1.32)**(1/1.32)*.78 for c,h,a,bias,jitter in peaks)
            h=max(h+nois*(.74*amp+.24*s),-15)
            if j==0:h=-16
            if style==0:
                dark=C('496898');sky=C('7398bd')
                c=blend(dark,sky,sat(.5+amp))
                snow=sat((h-32+6*amp+3.4*s)*.27)
                c=blend(c,C('f3fdff'),snow)
            if style==1:
                c=blend(C('47759c'),C('538ea9'),sat(amp+.4))
                c=blend(c,C('82b6a4'),sat((h-10+3*amp)*.2))
            if style==2:
                c=blend(C('327880'),C('58978a'),sat(.5+amp))
                c=blend(c,C('93c969'),sat(.23+s+amp*.6))
            b.vert((x,yy,h),c)
    b.surf(0,n,52)
    b.done(['Blueglass • snow line','Cobalt • spine','Juniper • outliers'][style],palette('Cloudline • schist','6089a3'),False)
def knoll(x,y,z,rx,ry,h,c0,c1):
    b=Brush();n=48
    for j in range(16):
        t=j/15
        for i in range(n):
            a=i*tau/n
            r=(1-t)*(.93+.15*sin(a*3+rx)+.07*sin(a*5+ry))+.002
            xx=x+r*rx*cos(a); yy=y+r*ry*sin(a)
            n0=fb(xx*.065,yy*.1,.33)
            top=sin(t*1.78)**.78
            zz=z+h*top+n0*.15*h
            if j==0:
                zz=-11
                if h<3:xx=x+(xx-x)*.64;yy=y+(yy-y)*.64
            c=blend(C(c0),C(c1),sat(.26+.41*n0+.65*t+fb(xx*.165,yy*.16)*.34))
            b.vert((xx,yy,zz),c)
    b.surf(0,n,16,True)
    b.face(*range(n*15,n*16))
    b.done('Windbreak • grassy foothill',palette('Knoll • upland','71ae6b'),True)
def bastion(b,x,y,z,rx,ry,floor,n=16,rugged=.09,grass=True,rock='788382',dip=0):
    a0=U(0,6.28)
    z0=floor
    k=len(b.v)
    r0=[1+U(-rugged,rugged) for i in range(n)]
    dz=[U(-.048,.048)*(z-floor) for i in range(n)]
    dh=[U(.84,1.12) for i in range(n)]
    g=pick(['b2cf58','a6c956','96c451','96c84d'])
    for j,(r,h) in enumerate([(1.19,0),(1.065,.35),(1,.66),(.98,.91),(.99,.964),(.935,1.),(.33,1.008)]):
        for i in range(n):
            a=a0+tau*i/n
            v=r0[i]*r*(1+U(-rugged*.4,rugged*.4))
            zz=z0+(z-z0)*h+dz[i]*min(1,(1-h)*7+.27)
            c=tint(C(rock),dh[i]*(.35+h*.69))
            if j>=4 and grass:
                c=blend(C('45786a'),C(g),(.12 if j==4 else 1.0)*dh[i])
            if j==4 and not grass:c=tint(c,1.4)
            b.vert((x+rx*v*cos(a)+dip*(1-h),y+ry*v*sin(a),zz),c)
    b.surf(k,n,7,True)
    b.face(*range(k+6*n,k+7*n))
def pine(b,x,y,z,h):
    d=h*U(.14,.23);p=U(0,pi)
    c=pick(['2c706a','3d7867','498560','35755f','267372'])
    for j in range(3):
        z0=z+h*(.08+.19*j)
        k=len(b.v)
        for i in range(6):
            a=tau*i/6+p+j
            w=d*(1-.22*j)*U(.85,1.15)
            b.vert((x+w*cos(a),y+w*sin(a),z0+U(-.038,.038)*h),tint(C(c),.72+.1*j))
        top=b.vert((x+.06*d,y,z0+h*(.47+.05*j)),tint(C(c),1.4+.32*j))
        for i in range(6):b.face(k+i,k+(i+1)%6,top)
def build():
    layer('03  /  Painted ridgelines')
    crags(265,[(-168,44,1.35,-8,.33),(-125,40,1.6,-3,-.3),(-72,30,1.32,6,.32),(-44,34,.89,-4,-.24),(-27,58,1.38,-3,.48),(-16,49,1.,8,.28),(2,35,1.5,0,.53),(32,26,.88,-4,-.3),(84,27,1.56,4,.2),(118,36,1.27,2,-.4),(147,55,1.1,0,.32),(175,45,1.52,4,.5)],400,146,13,0)
    crags(184,[(-114,31,.8,0,-.32),(-81,21,.6,0,.18),(-57,31,.75,1,.28),(-33,13,.54,0,-.2),(-9,19,.82,4,.27),(16,12,.43,0,.18),(38,5,.43,0,.31),(73,14,.7,0,-.14),(105,25,1.18,5,.27),(132,34,.68,0,.43)],290,89,8,1)
    crags(144,[(-82,18,.71,0,.1),(-55,14,.7,0,.22),(-27,5,.5,0,-.1),(-6,4,.66,0,.31),(9,1,.5,0,0),(43,.8,.38,0,-.32),(65,8,.55,2,0),(94,18,.85,0,-.21)],270,55,4.1,2)
    layer('04  /  The moss islands')
    b=Brush();p=Brush()
    # Near and far pillars on the rim of the lake
    for x,y,z,r,s in [(-74,123,14,20,15),(-54,102,4,17,11),(-42,94,1,8,9),(-27,105,-2,10,8),(-12,121,-5,11,6),(76,127,8,18,14),(67,104,4,17,13),(59,94,-1.6,14,12),(47,116,-4.4,16,12),(-28,70,-4.4,11,8),(-35,57,1.7,9,7),(-25,53,-5.4,10,6),(47,64,1.5,11,7),(38,69,-4.4,11,10)]:
        knoll(x,y,z-9,r*1.56,s*1.5,10.2,'467d73','96c863')
        for i in range(9):
            a=U(0,tau)
            u=x+r*.73*cos(a);v=y+s*.72*sin(a);h=z-U(2.,6.9)
            if h<-9:continue
            w=U(.24,.53)
            bastion(b,u,v,h,r*w,s*w,-11,n=11,rugged=.16,rock='638285')
            for j in range(int(U(1,9))):
                pine(p,u+U(-.65,.65)*r*w,v+U(-.65,.65)*s*w,h-.26,U(.8,3.5))
        for i in range(65):
            a=U(0,tau);f=R()**.84*.91
            u=x+r*f*cos(a);v=y+s*f*sin(a)
            pine(p,u,v,z-.6-5*f*f,U(1.,4.7))
    # The connected island pair beneath the elevated abbey.
    for x,y,z,r,s in [(24.5,102,-1.49,10.74,8.9),(4.5,100,-3.48,2.7,2.95),(11.5,101,-8.65,2.3,3.0)]:
        bastion(b,x,y,z,r,s,-11.8,n=28,rugged=.057)
        for j in range(22):
            a=tau*j/22
            h=z-U(.3,4.2);w=r*U(.13,.29)+.42
            u=x+r*1.03*cos(a);v=y+s*1.01*sin(a)
            if h<-9.3:continue
            bastion(b,u,v,h,w,w*.9,-10.5,n=9,rugged=.22)
            if j%5<2:
                for i in range(5):
                    pine(p,u+U(-.62,.62)*w,v+U(-.62,.62)*w,h-.26,U(1,2.4))
    # Local cliffs and detached stones at the cataract.
    for x,y,r,s,z in [(32,46,10,9,.8),(28,48,6,8,2.9),(35,48,7,8,4.7),(41,55,9,9,6.1),(-28,37,9,8,-1.9),(-29,27,11,9,-1.1),(-22,33,6,7,-4.3),(34,40,4,5,-5.9),(37,39,6,6,-2.8)]:
        bastion(b,x,y,z,r,s,-11,n=17,rugged=.1,rock='697673')
        knoll(x,y,z-.8,r*.93,s*.93,2.1,'689356','b8d967')
        for i in range(40):
            a=U(0,tau);f=R()**.67*.85
            u=x+r*f*cos(a);v=y+s*f*sin(a)
            pine(p,u,v,z+.25-1.3*f*f,U(1.1,3.2))
        for i in range(13):
            a=U(0,tau);w=U(.17,.41);q=z-U(.58,6.6)
            if q<-9.1 or (x>20 and 22<x+r*cos(a)<29 and y+s*sin(a)<43.5):continue
            bastion(b,x+r*cos(a),y+s*sin(a),q,r*w,s*w,-11,n=8,rugged=.13,rock='697673',dip=.62*cos(a))
    for i in range(37):
        x,y=pick([(-8,82),(33,69),(16,89),(-24,64),(-6,88),(19,52),(35,94)])
        x+=U(-5,5);y+=U(-4.8,4.8)
        r=U(.31,1.9);z=-9.48+r*U(.25,.74)
        bastion(b,x,y,z,r,r*.72,-10.65,n=8,rugged=.32,grass=(i%2==0))
    # Narrow talus terraces and fern shelves punctuate the waterfall wall.
    for u,v,q,r in [(21.65,42.41,-2.81,1.38),(21.48,42.07,-3.96,1.14),(22.7,41.6,-2.46,1.32),(22.36,41.21,-5.8,.71),(23.42,40.81,-4.7,.69),(28.,38.74,-2.05,1.42),(29.06,38.8,-.97,1.42),(29.65,37.71,-1.97,1.11),(20.71,42.1,-6.72,1.19)]:
        bastion(b,u,v,q,r,r*.74,-11,n=8,rugged=.18,rock='686d61',dip=-.68)
        for j in range(3):
            pine(p,u+U(-.58,.58)*r,v+U(-.42,.42)*r,q-.095,U(.52,1.37))
    b.done('Basalt • island footings',cliff_shader())
    p.done('Foothills • clustered firs',palette('Firs • laurel and jade','387475'))
    thickets()

def cliff_shader():
    m,t=material('Schist • salt, strata and lichen','697971')
    v=N(t,'VertexColor',-1170,450,layer_name='Wash').outputs[0]
    co=N(t,'NewGeometry',-1200,0).outputs[0]
    d=N(t,'VectorMath',-970,0,co,(.4,.4,1.6),operation='MULTIPLY').outputs[0]
    q=N(t,'TexNoise',-735,0,d,None,.59,4.,.57).outputs[0]
    stain=ramp(t,-480,0,q,[(.25,'9d9c9f'),(.39,'c5c8c8'),(.402,'d8e0db'),(.53,'e4e7e2'),(.544,'faf1da'),(.68,(1.48,1.31,1.12,1))])
    c=mix(t,-170,340,.75,v,stain,'MULTIPLY')
    out=paint_color(t,c,45,340)
    finish(t,out,1,270,340)
    return m

def thickets():
    """Smaller, rounded trees on the shelves around the pool."""
    from mathutils.bvhtree import BVHTree
    vv=[];ff=[]
    for o in scene.objects:
        if not o.name.startswith(('Windbreak','Basalt')):continue
        k=len(vv)
        vv.extend([v.co.copy() for v in o.data.vertices])
        ff.extend([tuple(k+i for i in p.vertices) for p in o.data.polygons])
    tree=BVHTree.FromPolygons(vv,ff)
    b=Brush()
    def blob(x,y,z,r,d,h,c):
        k=len(b.v);n=8;a0=U(0,tau)
        for j in range(4):
            t=(-.93,-.35,.44,.99)[j]
            for i in range(n):
                a=a0+tau*i/n+j*.33
                u=sqrt(1-t*t)*U(.83,1.19)
                b.vert((x+r*cos(a)*u,y+d*sin(a)*u,z+h*(t+U(-.08,.08))),tint(c,U(.74,1.14)*(.8+.42*t)))
        b.surf(k,n,4,True);b.face(*range(k+24,k+32))
    for _ in range(460):
        y=U(29,119);x=U(-.72,.72)*(y+9)
        if (y<57 and x>19 and x<29.5) or (y>87 and x>1 and x<34):continue
        for j in range(6):
            u=x+U(-3.6,3.6);v=y+U(-2.5,2.5)
            loc,normal,idx,dist=tree.ray_cast((u,v,45),Vector((0,0,-1)),55)
            if not loc or loc.z<-8 or normal.z<.74: continue
            w=U(.38,1.02)
            if v<45:w*=.73
            c=C(pick(['a4ba42','648834','7eaa42','3b8f58','5b9c51','66a652']))
            z=loc.z+.16*w
            blob(u,v,z,w,w*.87,w*.85,c)
            blob(u+.42*w,v+.16*w,z+.39*w,w*.8,w*.63,w*.74,tint(c,1.13))
    b.done('Upland grove • broadleaf canopy',palette('Grove • pistachio','76b949'),True)
