from studio import *

def winged(index,x,y,z,w):
    # Fork-tailed swifts: the elbow and primary feathers flex at different rates.
    parent=obj('Swift • %02d'%(index+1))
    parent.empty_display_size=.064
    m=mat('Swifts • blue charcoal','264262',glow=.86)
    for s in (-1,1):
        def wing(t):
            a=sin(t)*.86+.12;b=sin(t-.75)*.83-.36
            return [(w*s*(min(v,.49)*cos(a)+max(0,v-.49)*cos(b)),w*u,
                     w*(min(v,.49)*sin(a)+max(0,v-.49)*sin(b)+h)) for v,u,h in [(.02,-.23,-.02),(.36,-.24,.07),(.56,-.12,.07),(1,.32,0),(.58,.09,-.01),(.13,.18,-.02)]]
        o=mesh('Wings • bent tips',wing(0),[(0,1,2,4,5),(2,3,4)],m)
        o.parent=parent;o.shape_key_add(name='Basis')
        for j in range(8):
            keyblock=o.shape_key_add(name='Stroke %d'%j)
            for p,v in zip(keyblock.data,wing(tau*j/8)):p.co=v
            for i in range(49):
                key(keyblock,'value',i*3+1,float((i+index*3)%8==j))
    o=mesh('Swift • tail',[(w*i,w*j,w*k) for i,j,k in [(0,-.45,0),(.13,0,.04),(.16,.52,.04),(0,.28,.015),(-.16,.52,.04),(-.13,0,.04),(0,-.12,-.12)]],[(0,1,6),(0,6,5),(1,2,3,6),(3,4,5,6)],m)
    o.parent=parent
    for f in range(1,146,12):
        t=(f-73)/144
        a=2*pi*t+index*.45
        key(parent,'location',f,(x+t*12.4,y-t*19,z+sin(a)*.52+1.4*t))
        key(parent,'rotation_euler',f,(.17,.35*sin(a),.37+.12*cos(a)))
def leaves():
    # A handful of green and amber leaves catch the rising air.
    b=Brush()
    for i in range(35):
        h=U(.021,.065)
        if i<15:
            x=U(-6.,-.92);y=U(-1.,5.);z=U(.35,3.75)
        else:
            x=U(-3.5,5.5);y=U(2.,9.);z=U(-.35,1.57)
        if i%3==0:z-=.41
        m=mat('Seed leaf %d'%(i%4),['c1d846','ffd244','8abd2d','e8ee74'][i%4],glow=.95)
        o=mesh('On the breeze',[(h*u,h*v,h*w) for u,v,w in [(-1,0,.23),(-.26,-.4,0),(.23,-.31,.03),(1,0,.34),(0,.4,.06),(-.07,0,-.05)]],[(j,(j+1)%5,5) for j in range(5)],m)
        a=U(0,tau)
        speed=U(3.,8.)
        for f in range(1,146,12):
            t=(f-73)/144.
            ang=a+t*tau*1.24
            key(o,'location',f,(x+speed*t+.21*cos(ang),y+.63*sin(ang),z-t*1.9+.33*cos(ang)))
            key(o,'rotation_euler',f,(a+t*8.,.62*sin(ang),ang*.9))
        o.visible_shadow=False
    for i in range(34):
        x=U(-5.4,4.8);y=U(-2,6.);z=U(-.28,1.99)
        if abs(x+2)<1 and y<.35:continue
        h=U(.003,.012)
        k=len(b.v)
        for j in range(6):
            a=tau*j/6
            b.vert((x+h*cos(a),y,z+h*sin(a)),'fff9b5')
        b.face(*range(k,k+6))
    o=b.done('Sunlit pollen',mat('Pollen • glints','fff39a',glow=1.76));o.visible_shadow=False
    o.shape_key_add(name='Basis')
    for j in range(2):
        sk=o.shape_key_add(name=('Lift' if j else 'Thermals'));sk.slider_min=-1
        for i,pt in enumerate(sk.data):
            a=(i//6)*1.527+j*pi/2
            pt.co+=Vector((.19*sin(a),.23*cos(a),.21*cos(a)))
        for f in range(1,146,12):
            key(sk,'value',f,cos((f-1)/144*tau*2-j*pi*.5))
    for f in range(1,146,24):
        t=(f-73)/144
        key(o,'location',f,(t*2.38,.43*sin(t*tau),.10*cos(t*tau*2)))
def build():
    layer('07  /  Swifts and leaves')
    for i,(x,y,z,w) in enumerate([(2.25,43.,12.61,.86),(-1.77,49.,11.55,.68),(6.58,58.,16.24,.76),(-3.8,56.,11.42,.67),(.22,50.,13.31,.71)]):winged(i,x,y,z,w)
    leaves()
