from studio import *
def ground(x,y):
    # Flattened crown for the hiker, sloping over the water to the right.
    cliff=max(0,y-1.12-.32*sin(1.7*x)-.21*cos(x*3.7))
    apron=exp(-((x+2.12)**2+.92*y*y)*.75)
    return -.129+(1-apron)*(.156*fb(x*.49,y*.49,.765)+.31*exp(-((x+5.)**2+(y+1)**2)*.48) -1.44*sat((x+1.3)*.197)**1.23+.47*exp(-((x-3.8)**2+(y+3.7)**2)*.40)+.048*sin(x*3+y*2.8))-.53*cliff**2.66
def stone(x,y):
    return math.hypot((x+2.115)/1.23,(y+.04)/.89)+.13*fb(x*3.4,y*3.4)
def stepping_stone(x,y,rx,ry,z,a0,moss=False,count=10):
    b=Brush();n=count
    scales=[U(.84,1.07) for j in range(n)]
    sc=U(.8,1.1)
    tx=U(-.12,.12) if moss else 0
    ty=U(-.11,.11) if moss else 0
    for j,(h,r,c) in enumerate([(-.62,.89,'58605b'),(-.162,1.05,'767965'),(-.052,1,'a7a585'),(-.008,.94,'e5daaa'),(0,.8,'d8c594')]):
        for i in range(n):
            a=a0+tau*i/n
            v=r*scales[i];xx=rx*v*cos(a);yy=ry*v*sin(a)
            shade=U(.92,1.09)*sc
            if moss:
                cc=blend(C(c),C('7a9841' if j!=4 else 'b1c658'),.73*sat(.6+cos(a)))
            else:cc=C(c)
            b.vert((x+xx,y+yy,z+h+xx*tx+yy*ty),tint(cc,shade))
    b.surf(0,n,5,True)
    mid=b.vert((x,y,z),C('e4d5b0') if not moss else C('abb466'))
    for i in range(n):b.face(4*n+i,4*n+(i+1)%n,mid)
    return b.done('Weathered step • ochre',palette('Path • pale dolomite','d3c698'))
def hill():
    w=107;h=85;b=Brush()
    for j in range(h):
        for i in range(w):
            x=i*16/(w-1)-8;y=j*10/(h-1)-6
            z=ground(x,y)
            c=blend(C('698b35'),C('a8bc4c'),sat(.35+fb(x*1.22,y*1.22)))
            b.vert((x,y,z),c)
    b.surf(0,w,h)
    b.done('Ridge above the lake',palette('Ridge • grass roots','8daf48'),True)
    stepping_stone(-2.12,.0,1.29,.87,.022,.67,False,13)
    for x,y,r,s in [(-2.5,-1.,.72,.49),(-1.74,-1.29,.49,.39),(-2.87,-1.93,.91,.47),(-2.15,-2.31,.43,.36),(-3.48,-2.61,.55,.39),(-1.14,-.46,.34,.39)]:
        stepping_stone(x,y,r,s,ground(x,y)+U(.075,.125),U(0,1))
    for x,y,r,s in [(-5,-1.16,.68,.59),(-4.03,.78,.73,.6),(-4.3,-1.72,.54,.46),(.38,.5,.48,.38),(.79,.3,.35,.24),(3.36,-3.47,.61,.52),(3.91,-3.09,.74,.53),(3.21,-3.09,.32,.27),(-.47,-2.81,.28,.21)]:
        stepping_stone(x,y,r,s,ground(x,y)+U(.22,.72)*s,U(0,1),True,8)
def turf_shader():
    m,t=material('Grasses • honeyed tips','8cb63e')
    v=N(t,'VertexColor',-1150,330,layer_name='Wash').outputs[0]
    l=N(t,'BsdfDiffuse',-1100,-10,'ffffff',.0,(0,0,1))
    a=N(t,'ShaderToRGB',-880,0,l.outputs[0]).outputs[0]
    r=ramp(t,-670,0,a,[(0,(.065,.21,.30,1)),(.15,(.115,.31,.45,1)),(.29,(.21,.46,.50,1)),(.33,(.55,.73,.71,1)),(.8,(1.,1.,.95,1))])
    c=mix(t,-340,330,1,v,r,'MULTIPLY')
    c=mix(t,-120,330,1,c,(.0035,.009,.013,1),'ADD')
    finish(t,c,1.03,100,330)
    return m
def wind(o,weights,amount=1):
    basis=o.shape_key_add(name='Basis')
    for j in range(2):
        sk=o.shape_key_add(name=['Breeze • north','Breeze • east'][j])
        sk.slider_min=-1
        for i,(amt,q) in enumerate(weights):
            if amt==0:continue
            w=amt*sin(q+pi*.5*j)*amount
            v=sk.data[i].co;v.x+=w;v.y+=w*.24;v.z-=w*.28
        for f in range(1,146,9):
            key(sk,'value',f,cos((f-1)/144*tau*2-j*pi*.5))
def green(x,y,s):
    n=fb(x*.82,y*.82,.166,3);v=fb(x*2.2,y*2.2,.33,3)
    hot=((n+.24*v)*.81+.48)
    if x<-3.9:hot-=.18
    tip=blend(C('7dc342'),C('f5ec63'),sat(hot))
    root=blend(C('0e763d'),C('78a726'),sat(hot))
    if s>.94:tip=C('ffed86')
    if s<.08:root=C('167942');tip=C('64b84e')
    return root,tip
def grasses():
    b=Brush();wts=[]
    for k in range(18420):
        x=U(-6.64,6.7);y=U(-5.49,1.67)
        if abs(x)>(10+y)*.77+.8:continue
        z=ground(x,y);d=stone(x,y)
        if d<.937:continue
        q=x*-1.64+y*2.02+.95*fb(x,y,.2,2)
        h=U(.156,.39)*(1+.67*fb(x*1.25,y*1.25,1.3,3))
        if y<-1.8:h*=1.21
        h*=sat(.22+(d-.96)*1.62)
        if x<-1 and x>-3.5 and y>-.48:h*=.60
        if x<-1.43 and x>-3.22 and y> -2.75:h*=.63
        if h<.068:continue
        root,tip=green(x,y,R())
        c0=tint(root,U(.42,.82));c1=blend(root,tip,.44)
        for l in range(pick((3,4,5))):
            a=U(0,tau)
            r=U(.022,.092);px=x+cos(a)*r;py=y+sin(a)*r
            hh=h*U(.61,1.16)
            wx=hh*(cos(a)*U(.18,.61)+.32+.14*cos(q));wy=hh*sin(a)*U(.1,.56)
            wid=U(.011,.026)*(.85+h)
            ang=U(-.94,.94);u=wid*cos(ang);v=wid*sin(ang)
            i=len(b.v)
            for zz,off,width,c in ((-.028,0,1,c0),(.52*hh,.34,.68,c1)):
                for sg in (-1,1):
                    b.vert((px+off*wx+sg*u*width,py+off*wy+sg*v*width,z+zz),c)
                    wts.append((off*hh*.27,q))
            b.vert((px+wx,py+wy,z+hh),tint(tip,U(.79,1.19)));wts.append((hh*.31,q))
            b.face(i,i+1,i+3,i+2);b.face(i+2,i+3,i+4)
    o=b.done('Swaying vernal meadow',turf_shader());o.visible_shadow=False
    wind(o,wts)
def build():
    layer('06  /  The wildflower bluff')
    hill()
    grasses()
    flowers()
    engrave()
    shade()

def flowers():
    b=Brush();leaves=Brush();wts=[];wtl=[]
    Z=Vector((0,0,1));X=Vector((1,0,0))
    def plant(x,y,style,h,r):
        z=ground(x,y);p=Vector((x,y,z))
        a=U(0,tau)
        q= -x*1.6+2.02*y
        k0=len(leaves.v);k1=len(b.v)
        d=Vector((h*(.24+.16*cos(a)),h*.17*sin(a),h))
        pt=p+d
        S=Vector((.006,0,0))
        k=len(leaves.v)
        for t in (0,.5,1):
            pc=p+d*t-X*(.043*sin(t*pi))
            leaves.vert(pc-S,'35844a');leaves.vert(pc+S,'79b343')
        leaves.surf(k,2,3)
        for j in range(5):
            v=U(.09,.65)
            rot=a+j*2.389
            c=Vector((cos(rot),sin(rot),0))
            side=c.cross(Z)*(h*U(.035,.108))
            start=p+d*v-X*(.043*sin(v*pi));mid=start+h*(c*.13+Z*.14)
            k=len(leaves.v)
            leaves.vert(start,'277547')
            leaves.vert(mid-side,'5fac41');leaves.vert(mid+Z*.017,'93c646')
            leaves.vert(mid+side,'59ad41');leaves.vert(start+(c*.32+Z*.26)*h,'95cf4d')
            leaves.face(k,k+3,k+2);leaves.face(k,k+2,k+1)
            leaves.face(k+3,k+4,k+2);leaves.face(k+1,k+2,k+4)
        if style==3:
            for j in range(13):
                t=j/13;ang=2.4*j+a
                c=Vector((cos(ang),sin(ang),.46));side=Vector((-sin(ang),cos(ang),0))
                root=pt-d*(1-t)*.37
                tip=root+c*r*(1.3-.58*t)+Z*r*.3
                k=len(b.v)
                b.vert(root,'4f51bd')
                for m in range(5):
                    ang=tau*m/5
                    b.vert(tip+r*(side*cos(ang)+Z*sin(ang))*(.52-t*.23),pick(['8585ff','76a0ff','4c6ced','c9ceff']))
                for m in range(5):b.face(k,k+1+m,k+1+(m+1)%5)
                b.face(*range(k+1,k+6))
        elif style==4:
            for j in range(9):
                t=j/9;ang=2.4*j+a
                root=pt-d*(1-t)*.31
                tip=root+r*Vector((cos(ang)+1.28,sin(ang),1.98))
                k=len(b.v)
                for dx,v in [(0.,0),(.44,.45),(0,1.),(-.44,.45)]:
                    b.vert(root.lerp(tip,v)+X*(r*dx),'fff0a2' if j>3 else 'eac361')
                b.face(k,k+1,k+2,k+3)
        else:
            n=Vector((U(-.61,.61),U(-1.4,.1),U(.44,1))).normalized()
            e1=n.cross(X).normalized();e2=n.cross(e1)
            count,center,base,tip=[(7,'ffa21d','ffe9a4','fffdf5'),(5,'752e26','da3624','ff6a37'),(6,'dd5c12','ffab00','ffed52')][style]
            for j in range(count):
                rot=a+j*tau/count
                c=e1*cos(rot)+e2*sin(rot);side=n.cross(c)
                k=len(b.v)
                width=r*(1.56/count)*pi
                t=U(.85,1.2)*r
                for u,v,g in [(0,.0,.0),(.56,-.5,.16),(.92,-.34,.35),(1.,0,.37),(.91,.34,.35),(.54,.5,.16),(.61,.0,.08)]:
                    b.vert(pt+c*(t*u)+side*(v*width)+n*(g*t),base if u<.4 else tip)
                for l in range(6):b.face(k+l,k+(l+1)%6,k+6)
            k=len(b.v)
            for j in range(7):
                rot=a+tau*j/7
                b.vert(pt+(e1*cos(rot)+e2*sin(rot))*(r*.33)+n*(r*.08),center)
            b.vert(pt+n*(.37*r),center if style==1 else 'ffcc28')
            for j in range(7):b.face(k+j,k+(j+1)%7,k+7)
        for v in leaves.v[k0:]:wtl.append((h*.17*sat((v.z-z)/h)**1.36,q))
        wts.extend([(h*.17,q)]*(len(b.v)-k1))
    for X0,Y0,n,style,width in [(-4.44,-.52,20,0,.76),(-3.73,-1.87,13,1,.38),(-3.58,-2.13,20,0,.62),(-3.46,-2.75,12,3,.48),(-1.56,-2.94,13,0,.66),(-.66,-2.88,8,3,.46),(-.87,-1.01,9,2,.54),(-.28,-.58,24,0,.9),(.48,-1.52,11,1,.57),(1.29,-1.2,12,3,.54),(1.26,-2.54,14,2,.57),(1.98,-2.9,22,0,.74),(2.37,-2.61,12,1,.4),(3.18,-3.57,13,3,.51),(3.15,-3.08,18,0,.57),(4.11,-3.01,15,2,.85),(-2.63,-3.39,15,2,.37),(-6,-1.95,22,0,1.2)]:
        for j in range(n):
            a=U(0,tau);v=R()**.6*width
            x=X0+v*cos(a);y=Y0+v*sin(a)
            if stone(x,y)<1.02:continue
            h=U(.27,.58) if style!=3 else U(.41,.69)
            plant(x,y,style,h,U(.038,.081) if style!=3 else U(.022,.049))
    for k in range(345):
        x=U(-5.64,5.21);y=U(-4.72,1.15)
        if stone(x,y)<1.29 or (-3.32<x<-1.4 and -2.7<y<-.02):continue
        plant(x,y,pick([0,0,0,2,4,4,4,4,4]),U(.24,.49),U(.015,.039))
    o=b.done('Wild poppies, asters & bluebells',palette('Flowers • enamel','fff4c5',True))
    o.visible_shadow=False;wind(o,wts)
    l=leaves.done('Foliage • lance leaves',turf_shader());l.visible_shadow=False;wind(l,wtl)
def engrave():
    bronze=mat('Weathered brass • inlay','957245')
    gold=mat('Worn rim • inlay','f9e5ac')
    for i in range(8):
        a=tau*i/8
        for r,s,c in [(.679,.012,bronze),(.697,.008,gold),(.582,.007,bronze)]:
            def point(t,r=r):return (-2.12+cos(t)*r*1.29,sin(t)*r*.86,.024)
            path('Sun dial • segment',[point(a+.04+.7*j/22) for j in range(23)],s,c)
        path('Sun dial • hour',[point(a,.43),point(a+.044,.625),point(a,.745),point(a-.044,.625)],.012,bronze,True)
def shade():
    # Scattered light beneath off-camera trees.
    for o in list(bpy.context.scene.objects):
        if o.type!='MESH' or not o.name.startswith(('Wild poppies','Foliage •','Weathered step','Ridge above','Swaying')):continue
        c=o.data.color_attributes['Wash'].data
        for i,v in enumerate(o.data.vertices):
            x,y,z=v.co
            k=-y-.29*x
            if k<1.92:continue
            q=fb(x*1.4,y*1.4,.75,3)
            f=sat((k-3.57+q*1.66)*2.17)
            a=c[i].color
            c[i].color=(a[0]*(1-.88*f),a[1]*(1-.60*f),a[2]*(1-.16*f)+.043*f,1)
