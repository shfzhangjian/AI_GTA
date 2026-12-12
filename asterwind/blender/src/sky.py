from studio import *
import bmesh
def build():
    layer('02  /  Porcelain clouds')
    bm=bmesh.new()
    bmesh.ops.create_icosphere(bm,subdivisions=4,radius=1)
    bm.verts.index_update()
    unit=[v.co.copy() for v in bm.verts]
    faces=[tuple(v.index for v in f.verts) for f in bm.faces]
    bm.free()
    m,t=material('Cloud • silver edges','fdf4da')
    normal=N(t,'NewGeometry',-930,60).outputs[1]
    a=N(t,'VectorMath',-750,60,normal,(.66,-.28,.75),operation='DOT_PRODUCT').outputs[1]
    vc=N(t,'VertexColor',-760,-190,layer_name='Wash').outputs[0]
    a=calc(t,-560,70,'ADD',vc,a)
    a=scale(t,-345,60,a,-1.03,1.33)
    c=ramp(t,-90,60,a,[(0,'84c7eb'),(.2,'acd9f8'),(.35,'b7ddf4'),(.364,'d1edff'),(.53,'e2f3fe'),(.552,'fffbef'),(.855,'fffcee'),(.89,(1.19,1.13,1.015,1))])
    finish(t,c,1,250)
    def puff(b,x,y,z,r,s,h,base):
        offset=len(b.v)
        seed=U(0,15)
        for v in unit:
            q=1+.099*fb(2*v.x+seed,2*v.y,2*v.z,4)
            p=Vector((v.x*r,v.y*s,v.z*h))*q
            zz=z+p.z
            if zz<base:zz=base+.23*(zz-base)
            k=min(.39,max(0,(zz-base)*.012))
            b.vert((x+p.x,y+p.y,zz),(k,k,k,1))
        for f in faces:b.f.append(tuple(i+offset for i in f))
    def bank(x,y,z,w,h,moves):
        b=Brush()
        for i in range(11):
            q=2*(i/10)-1
            u=(1-q*q)**1.3
            r=w*(.048+.146*u)*U(.7,1.1)
            p=h*(.18+.7*u)*U(.56,1.1)
            puff(b,x+w*q*.77,y+U(-1,1)*h*.18,z+p*.28,r,p*.89,p,z)
        for i in range(34):
            q=U(-1,1)
            p=h*(.14+.37*(1-q*q))*U(.36,.87)
            puff(b,x+w*q*.93,y-h*U(.22,.75),z+p*.35,p*U(.75,1.87),p,p,z)
        o=b.done('Cumulus • drift',m,True)
        o.visible_shadow=False
        key(o,'location',1,(-moves/2,0,0));key(o,'location',145,(moves/2,0,0))
    # Arrange clouds beyond the valley walls, leave the brass dial a clear patch of sky.
    bank(-108,375,52,77,48,6.)
    bank(-28,455,43,70,31,4.7)
    bank(194,392,40,81,67,4.6)
    bank(280,451,77,68,48,6.7)
    bank(27,438,41,25,15,6)
    bank(-220,430,73,82,51,6.9)
    # Wind-sheared fine brushwork.
    b=Brush()
    for x,z,w,h in [(-40,126,46,1.6),(122,109,51,.8),(82,99,30,1.1),(-150,89,77,1.7),(49,67,43,1.2),(225,127,45,1.8),(-65,57,60,2.1),(21,46,87,.73)]:
        for _ in range(6):
            k=len(b.v);p=U(-.76,.76)*w;a=U(-3.3,3.3)*h
            d=U(.35,1.1)*w;j=U(.08,.81)*h
            c=pick(['d6f5ff','c6effd','effcff'])
            for i in range(25):
                u=i/24
                q=(2*u-1)*d+p
                v=z+a+q*.046+q*q*.00097
                for sg in (1,-1):b.vert((x+q,403,v+sg*j*sin(u*pi)**1.9),c)
            b.surf(k,2,25)
    o=b.done('Cirrus • ribbons',palette('Haze • wind shear','dfecfa',True));o.visible_shadow=False
    key(o,'location',1,(-6,0,0));key(o,'location',145,(6,0,0))
