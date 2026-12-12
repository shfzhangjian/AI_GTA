"""Tropical plants and eroded basalt for Coralbound. Run with Blender -b -t 4 -P flora.py."""
from math import tau, sin, cos, pi
import random
from pathlib import Path
import bpy
from mathutils import Vector as V

bpy.ops.wm.read_factory_settings(use_empty=True)
rng=random.Random(320420)
rand, choose=rng.uniform, rng.choice
up=V((0,0,1))
o=V((0,0,0))
def direction(a): return V((cos(a),sin(a),0))
def srgb(h):
    def linear(x):
        return x/12.92 if x<.04045 else ((x+.055)/1.055)**2.4
    return tuple(linear(b/255) for b in bytes.fromhex(h))+(1,)

class Shape:
    def __init__(self,name):
        self.name=name
        self.v,self.f,self.mats,self.ids=[],[],[],[]
    def face(self,material,*points):
        i=len(self.v)
        self.f.append(tuple(range(i,i+len(points))))
        self.v.extend(points)
        if material not in self.mats: self.mats.append(material)
        self.ids.append(self.mats.index(material))
    def finish(self):
        mesh=bpy.data.meshes.new(self.name)
        mesh.from_pydata(self.v,[],self.f)
        for m in self.mats:
            name="Island "+m
            mat=bpy.data.materials.get(name)
            if not mat:
                mat=bpy.data.materials.new(name)
                mat.diffuse_color=srgb(m)
                mat.roughness=.93
                bsdf=mat.node_tree.nodes.get("Principled BSDF")
                bsdf.inputs["Base Color"].default_value=srgb(m)
                bsdf.inputs["Roughness"].default_value=.93
                mat.use_backface_culling=False
            mesh.materials.append(mat)
        mesh.polygons.foreach_set('material_index',self.ids)
        mesh.update()
        obj=bpy.data.objects.new(self.name,mesh)
        bpy.context.collection.objects.link(obj)
        print(obj.name, *(round(v,2) for v in obj.dimensions),sum(len(i)-2 for i in self.f),'triangles')
        return obj
    def tube(self,sections,colors,n=7,rough=0,cap=True):
        # Sections contain the center, major and minor radii, and optional local tilt
        roll=rand(0,pi)
        offsets=[direction(roll+tau*i/n+rand(-rough,rough))*rand(1-rough,1+rough) for i in range(n)]
        for k,(p,rx,ry,*axis) in enumerate(sections):
            rows=[p+V((v.x*rx,v.y*ry,rand(-1,1)*rough*min(rx,ry))) for v in offsets]
            if axis:
                q=up.rotation_difference(axis[0].normalized())
                rows=[p+q@(v-p) for v in rows]
            col=colors[min(k,len(colors)-1)]
            if k==0:
                if cap:self.face(col,*reversed(rows))
            else:
                for i in range(n):
                    self.face(col,prev[i-1],prev[i],rows[i],rows[i-1])
            prev=rows
        if cap:self.face(col,*rows)
    def stem(self,p,q,w1,w2,col,n=5):
        self.tube([(p,w1,w1,q-p),(q,w2,w2,q-p)],[col],n,0,False)
    def nut(self,p,r,col):
        self.tube([(p+up*z*r,w*r,w*r) for z,w in [(-1,.48),(-.37,.96),(.54,.79),(1,.34)]],[col],6,.045)

palm=['135843','167151','1D8955','32A359','57B948','82CA42','B1D84C','DAE86B']
bark=['604031','7C4931','946044','AC7350','BD885B','D79D69']
def frond(s,p,a,L,W,h,d,tint,style='palm',N=8):
    f=direction(a)
    side=direction(a+pi/2)
    sway=rand(-.16,.16)
    tilt=rand(-.22,.22)
    def spine(t): return p+L*(f*t+side*sway*t*t+up*(h*t-d*t*t))
    def pt(t,b,noise=0):
        width=(sin(pi*max(0,min(1,(t+.018)/1.02)))**.69)
        x=abs(b)*width
        follow=.14 if style=='palm' else .06
        return spine(t+follow*x)+W*(side*b*width+up*(tilt*b*width-.57*x**1.6+noise))
    for sign in [1,-1]:
        def strip(col,*corners):
            s.face(col,*(corners if sign>0 else reversed(corners)))
        for j in range(N):
            t=j/N
            u=(j+1)/N
            tone=tint+(-1 if sign<0 else 0)+int(t*2.4)
            if j==0: tone-=1
            if style=='palm':
                # Variable-depth splits. Both halves of each cut share its base.
                v=rand(.22,.56)
                if j==0: prev=v
                b=rand(.76,1.13)*sign
                k=pt(t,sign*prev)
                end=pt(u,sign*v)
                prev=v
                tip=pt(t+.82/N,b,-rand(.0,.23))
                start=pt(t+.16/N,b*.91,-rand(.0,.18))
                strip(palm[tone],pt(t,0),pt(u,0),end,k)
                strip(palm[tone],k,end,tip,start)
            else:
                rib=sign*.035
                strip(palm[tint+2],pt(t,0),pt(u,0),pt(u,rib),pt(t,rib))
                strip(palm[tone],pt(t,rib),pt(u,rib),pt(u-rand(0,.035),sign,-rand(0,.08)),pt(t,sign,-rand(0,.08)))

def tree(name,H,lean):
    s=Shape(name)
    def center(t):
        return V((lean*(.18*t+.82*(1-cos(t*pi))*.5),.18*sin(4*t),H*t))
    sections=[];colors=[]
    def ring(t,r,i):
        sections.append((center(t),r,r))
        colors.append(bark[i])
    ring(-.11,.46,1);ring(.01,.42,1);ring(.06,.3,2)
    count=int(H*2.5)
    for i in range(1,count):
        t=.06+.93*i/count
        r=.267-.118*t+.035*sin(1.5*pi*t)**4
        ring(t-.011,r+.029,choose([3,3,4,4]))
        ring(t,r,2)
    ring(.98,.27,2);ring(1.015,.22,1)
    s.tube(sections,colors,9,.078)
    for i in range(7):
        d=direction(tau*i/7)
        s.stem(center(.047)+d*.17,center(-.015)+d*rand(.46,.64),.112,.079,bark[2])
    top=center(1)
    for j in range(14):
        a=2*pi*j/14
        f=direction(a)
        p=top+f*.32
        s.stem(top-up*.37,p+up*rand(-.2,.12),.18,.103,bark[choose([1,2,3])])
    for j in range(7):
        a=2*pi*j/7+.8
        f=direction(a)
        s.nut(top+f*.42-up*rand(.24,.45),rand(.145,.225),choose(['D58528','E69C32','B59925','96A431']))
    factor=1.07 if H>7 else 1
    offset=rand(0,tau)
    # A few spent lower fronds, spreading main leaves, upright crown
    for row,(n,L,h,d,tint) in enumerate([(5,2.53,.39,1.08,2),(7,3.48,.74,.92,3),(5,2.57,1.23,.87,4),(3,1.44,2.15,.85,5)]):
        for j in range(n):
            a=offset+tau*j/n+rand(-.16,.16)
            w=.61 if row<3 else .36
            frond(s,top+up*(row-.85)*.11,a,L*factor*rand(.85,1.09),w*rand(.83,1.22),h,d*rand(.88,1.12),tint,'palm',9 if row<3 else 6)
        offset+=.72
    return s.finish()

def banana():
    s=Shape('Banana')
    for k,scale in enumerate([1,.63,.48]):
        p=direction(2.71*k)*.42*(k>0)-.14*up
        q=p+scale*(up*1.54+direction(2.71*k)*.31)
        s.stem(p,q,.19*scale,.125*scale,'8EAE44',7)
        for i in range(9):
            a=i*2.4+k
            base=q-scale*up*(.87-i*.105)
            st=base+scale*(.27*direction(a)+up*.58)
            s.stem(base,st,.074*scale,.037*scale,'9AC849')
            frond(s,st,a,(1.56-.093*i)*scale,.4*scale,.87+.14*i,.95-.055*i,2+i//3,'broad',6)
    s.finish()

def blade(s,p,a,L,w,z,curve,tint):
    axis=direction(a)
    side=direction(a+pi/2)
    def pos(t,b):
        return p+axis*t*L+side*b*w+up*(t*z+4*curve*t*(1-t)-.44*abs(b)*w)
    q=pos(.47,0)
    for b in [-1,1]:
        c=pos(.47,b)
        e=pos(.045,.25*b)
        s.face(palm[tint],p,q,c,e)
        s.face(palm[tint+1],q,pos(1,0),c)
        tint+=1

def plants():
    s=Shape('Fern')
    for j in range(12):
        a=j*2.4; L=rand(.57,1.08)*(1-.04*j)
        f=direction(a)
        height=rand(.25,.48)+j*.081
        arc=rand(.15,.38)
        def stem(t):return f*L*t+up*(height*t+arc*4*t*(1-t)-.06)
        for k in range(5):
            s.stem(stem(k/5),stem((k+1)/5),.015-.002*k,.013-.002*k,'82C847',3)
        for k in range(9):
            t=.11+k*.097
            l=.29*(1.15-t)**.6
            for b in [-1,1]:
                p=stem(t)
                v=direction(a+b*.99)*l
                lift=up*(.4*l)
                s.face(palm[2+j//5+(b>0)+int(t*1.2)],p,stem(t+.102),stem(t+.074)+v+lift,p+v*.59+lift*.81)
    s.finish()
    s=Shape('Bush')
    for j in range(7):
        a=j*2.4
        p=direction(a)*rand(.1,.55)+up*rand(.16,.36)
        s.stem(-up*.12,p+up*.4,.068,.034,'407237')
        for i in range(12):
            blade(s,p+up*(.048*i),a+i*2.4,rand(.36,.72)-.02*i,rand(.105,.22),.066*i+rand(-.15,.08),rand(.085,.18),1+i//4)
    s.finish()
    s=Shape('Grass')
    for i in range(15):
        a=i*2.4; p=direction(a)*rand(.02,.18)-up*.06
        f=direction(a);side=direction(a+pi/2)
        w=rand(.018,.043)
        H=rand(.21,.51)
        m=p+up*(H*.56)+f*.06
        s.face(palm[choose([2,3,4])],p-side*w,p+side*w,m+side*w,m-side*w)
        s.face(palm[choose([4,5,6])],m-side*w,m+side*w,p+f*rand(.13,.33)+up*H)
    s.finish()
    s=Shape('Flower')
    for j in range(10):
        blade(s,up*(j*.026-.055),j*2.4,rand(.22,.35),.083,.12+.012*j,.058,1+j//4)
    for j in range(3):
        a=2.4*j
        outer=direction(a)
        p=up*(.415+.09*j)+outer*(.26-.072*j)
        s.stem(-up*.066,p,.019,.009,palm[3])
        normal=(up+outer*.83).normalized()
        q=up.rotation_difference(normal)
        for k in range(5):
            d=a+k*tau/5
            f=q@direction(d);side=q@direction(d+pi/2)
            c=p+f*.085+normal*.058
            r=c-side*.075
            l=c+side*.075
            s.face('ED4327',p,r,c,l)
            s.face('FF7224',r,c,c+f*.071,c+f*.043-side*.06)
            s.face('FF9B30',l,c+f*.043+side*.06,c+f*.071,c)
        s.stem(p,p+normal*.145,.013,.009,'FFD847')
        s.nut(p+normal*.145,.017,'FFDC52')
    s.finish()

def basalt(s,p,R,H,cliff=False):
    first=len(s.v)
    v=direction(rand(0,tau))*rand(.13,.37)*R
    if cliff:
        palette=['5D5450','74655C','847367','938375','A6947E','C2AF94','D1BA9C','517743','7BA839','A1C83B']
        tiers=[(-.48,.92,0),(.19,1,1),(.35,.89,2),(.37,.78,1),(.41,.88,3),(.68,.82,4),(.77,.67,5),(.79,.61,3),(.91,.63,4),(.96,.52,7),(1,.44,8)]
    else:
        palette=['72665E','927F72','B6A189','CFBA9C','DECAA9']
        tiers=[(-.43,.66,0),(.14,1,1),(.71,.84,2),(.94,.55,3),(1,.25,4)]
    sec=[];cols=[]
    for t,r,i in tiers:
        sec.append((p+up*t*H+v*t,R*r,R*r*.84))
        cols.append(palette[i])
    s.tube(sec,cols,8,.16)
    # Rake the bands slightly and add a few vertical fractures.
    for j in range(first,len(s.v)):
        v=s.v[j]-p
        x,y,z=v.x/R,v.y/R,v.z/H
        s.v[j]=p+V((v.x*(1+.095*sin(y*6+z*6)),v.y*(1+.1*cos(x*5+z*7)),v.z+H*(.06*x-.045*y+.04*sin(4*x+3*y))))
def rocks():
    s=Shape('Rock')
    basalt(s,o,.85,1.1)
    s.finish()
    s=Shape('Cliff')
    basalt(s,o,1.91,5,True)
    for j in range(4):
        p=direction(j*pi/2+.3)*1.33
        basalt(s,p,.95,rand(1.95,3.95),True)
    s.finish()
    s=Shape('Pebbles')
    for j in range(5):
        p=direction(j*2.4)*.265
        r=rand(.07,.16)
        h=rand(.045,.115)
        s.tube([(p-up*.07,r,r*.9),(p+up*h*.44,r,r*.85),(p+up*h,r*.5,r*.46)],['847367','B6A189','D1BA9C'],5,.2)
    s.finish()
tree('Palm',6,1.88)
tree('PalmTall',8,.87)
banana()
plants()
rocks()
out=Path(__file__).resolve().parents[1]/'models'/'flora.glb'
out.parent.mkdir(exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(out), export_format='GLB', export_animations=False,export_texcoords=False)
