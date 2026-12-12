from studio import *
from mathutils.bvhtree import BVHTree

LEVEL=-9.5

def water_paint():
    m,t=material('Tide • sky reflections and wind','38cdd0')
    src=N(t,'VertexColor',-1060,530,layer_name='Wash').outputs[0]
    pos=N(t,'NewGeometry',-1680,0).outputs[0]
    st=N(t,'VectorMath',-1480,0,pos,(.47,2.45,1),operation='MULTIPLY').outputs[0]
    uv=N(t,'VectorMath',-1270,0,st,(0,0,0),operation='ADD')
    for f,vec in [(1,(0,0,0)),(145,(-1.8,-2.5,1.6))]:
        uv.inputs[1].default_value=vec;uv.inputs[1].keyframe_insert(data_path='default_value',frame=f)
    amp=N(t,'TexNoise',-1040,0,uv.outputs[0],None,1.,2.,.48).outputs[0]
    n=ramp(t,-820,0,amp,[(.25,'97d2db'),(.42,'c4e1ef'),(.43,'e7ffff'),(.548,'f8ffff'),(.562,(1.14,1.05,1,1)),(.69,(1.24,1.08,1,1))])
    body=mix(t,-540,460,.78,src,n,'MULTIPLY')
    sheen=ramp(t,-480,60,amp,[(.2,'000000'),(.578,'000000'),(.59,'262930'),(.67,'292e36'),(.68,'a0a5ab'),(.76,'f5f5f5')])
    c=mix(t,-170,400,sheen,body,'deffff')
    finish(t,c,1.035,100,400)
    return m

def reflections():
    # A painted planar reflection, sampled against the actual cliff and tower meshes.
    bpy.context.view_layer.update()
    vv=[];ff=[];cd=[]
    for o in scene.objects:
        if o.type!='MESH' or o.name.startswith(('Cumulus','Cirrus','Blueglass','Cobalt','Juniper')):continue
        me=o.data
        k=len(vv);mx=o.matrix_world
        vv.extend([mx@v.co for v in me.vertices])
        is_tower=o.users_collection[0].name.startswith('Sunwell')
        is_tree='clustered firs' in o.name
        for p in me.polygons:
            ff.append(tuple(k+i for i in p.vertices))
            if is_tower:
                c=tuple(me.materials[p.material_index].diffuse_color)
                cd.append(blend(C('26879e'),c,.34))
            elif is_tree:cd.append(C('247879'))
            else:cd.append(C('1f788c'))
    tree=BVHTree.FromPolygons(vv,ff)
    b=Brush();w=386;n=176
    for j in range(n):
        y=6+140*(j/(n-1))**1.41
        for i in range(w):
            x=(i/(w-1)-.5)*(y+9)*1.76
            wave=fb(x*.34,y*2.9,.39,2)
            d=Vector((x+.8*wave,y+9,11.58+wave*2.35))
            loc,no,ind,dist=tree.ray_cast((x,y,LEVEL),d.normalized(),180.)
            c=blend(C('008fbc'),C('6de5ed'),sat((y-16)*.014+wave*.14+.15))
            if loc and loc[2]>LEVEL:
                c=blend(c,cd[ind],.88-.31*sat(dist*.016))
                c=blend(c,C('75efe2'),.56*sat(1-dist*.24))
                c=blend(c,C('e5fff5'),.78*sat(1-dist*1.16))
            elif y>75:c=blend(c,C('b9e8ec'),sat((y-75)*.011))
            b.vert((x,y,LEVEL),c)
    b.surf(0,w,n)
    b.done('Lapis • reflective lake',water_paint())
def fall(x,y,z,w):
    b=Brush()
    # Narrow bright ribbons inside a semiopaque curtain of water.
    for j in range(35):
        u=U(-.9,.9)
        width=(w*.5 if j==0 else U(.014,.083)*w)
        if j==0:u=0
        a=x+u*w*.48;d=y-.16-R()*.42 if j>0 else y
        length=z-LEVEL+.16
        start=U(0,.85) if j>8 else 0.
        end=min(1,start+U(.06,.51)) if j>8 else 1.
        c=pick(['77deef','b4fdfa','efffff','87e3ef','8cd0ed','49b8d2']) if j else '63cce4'
        k=len(b.v)
        for i in range(23):
            t=lerp(start,end,i/22)
            xx=a-.98*t-.24*t*t
            yy=d-3.15*t-.27*sin(pi*t)
            r=width*(.89+.24*t+.048*sin(12*t+u))
            for side in (-1,1):
                cc=blend(C(c),C('e0ffff'),sat((t-.85)*6))
                b.vert((xx+side*r,yy,z-length*t*t),cc)
        b.surf(k,2,23,flip=True)
    m,t=material('Falls • streaks and spray','99e4ff')
    p=N(t,'NewGeometry',-1010,0).outputs[0]
    v=N(t,'VectorMath',-800,0,p,(1.89,1,.28),operation='MULTIPLY').outputs[0]
    v1=N(t,'VectorMath',-610,0,v,(0,0,0),operation='ADD')
    for f in [1,145]:
        v1.inputs[1].default_value=(.0,0,f*.059);v1.inputs[1].keyframe_insert(data_path='default_value',frame=f)
    t1=N(t,'TexNoise',-410,0,v1.outputs[0],None,1.,2.,.47).outputs[0]
    vc=N(t,'VertexColor',-220,260,layer_name='Wash').outputs[0]
    z1=scale(t,-200,0,t1,.515,.615,0,.8)
    c=mix(t,40,220,z1,vc,'efffff')
    finish(t,c,1.,270,220)
    b.done('Falls • a ribbon',m)
    b=Brush()
    for j in range(89):
        xx=x-1.17+U(-.65,.65)*w;yy=y-3.2+U(-.8,.8);h=U(.17,.98)
        k=len(b.v);n=8
        for a in range(4):
            for i in range(n):
                aa=tau*i/n
                r=h*cos(a*.5)
                b.vert((xx+r*cos(aa),yy+r*sin(aa),LEVEL+h*sin(a*.5)),pick(['daffff','ffffff','a5f6ff']))
        b.surf(k,n,4,True)
    b.done('Falls • spindrift',palette('Foam • spindrift','c5f7ff',True))
    for j in range(5):
        h=j*.36+.7
        pts=[(x-1.22+(w*.55+h)*cos(tau*i/45),y-3.3+h*sin(tau*i/45),LEVEL+.03) for i in range(46)]
        path('Eddies',pts,.043,mat('Eddies','cbffef',glow=1.15),True)
def glints():
    b=Brush();phase=[]
    for j in range(442):
        y=U(24.,94.);x=U(-.48,.50)*(y+9)
        if R()<.62:x=(y+9)*U(.014,.216)
        if x>18 and y<48:continue
        h=U(.018,.088);w=h*U(2.8,11.6)
        z=LEVEL+U(.014,.084)
        k=len(b.v)
        for dx,dy in ((-w,0),(0,-h),(w,0),(0,h)):
            b.vert((x+dx,y+dy,z),'fffff1')
        b.face(k,k+1,k+2,k+3)
        if j%11==0:
            for dx,dz in ((-h*.43,0),(0,h*2.51),(h*.43,0),(0,-h*2.51)):
                b.vert((x+dx,y,z+dz),'fffff1')
            b.face(k+4,k+5,k+6,k+7)
        phase.append((k,len(b.v),x,y,z,R()*tau))
    o=b.done('Shifting crests • sun glitter',mat('Sun glitter','fffadd',glow=3.2));o.visible_shadow=False
    o.shape_key_add(name='Basis')
    for i in range(4):
        sk=o.shape_key_add(name='Glitter %d'%i)
        for a,end,x,y,z,q in phase:
            t=1-(.5+.5*cos(i*pi*.5+q))**3
            for j in range(a,end):
                v=Vector(b.v[j]);sk.data[j].co=v.lerp(Vector((x+.34*t,y,z)),t)
        for j in range(25):key(sk,'value',1+j*6,float(j%4==i))
def build():
    layer('05  /  Lake of the morning tide')
    fall(25.16,40.0,2.94,2.47)
    fall(27.38,39.85,2.89,.69)
    reflections()
    glints()
