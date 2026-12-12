"""Build the three editable cabinets, plus orthographic game renders.
Run at project root: blender -b -t 12 -noaudio -P blender/build.py -- all
"""
import bpy,sys,math,random,json,os
from math import cos,sin,pi,sqrt,radians
from mathutils import Vector
from pathlib import Path
root=Path(__file__).resolve().parents[1]
os.chdir(root)
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['all']
bpy.ops.wm.read_factory_settings(use_empty=True)
prefs=bpy.context.preferences.addons['cycles'].preferences
try:
    prefs.compute_device_type='METAL';prefs.refresh_devices()
    for d in prefs.devices: d.use=(d.type=='METAL')
    gpu=any(d.use for d in prefs.devices)
except Exception:gpu=False
layouts=json.load(open('src/layout.json',encoding='utf-8'))
T=2*pi
def color(h):
    return tuple(((v+.055)/1.055)**2.4 if v>.04045 else v/12.92 for v in [int(h[q:q+2],16)/255 for q in (0,2,4)])+(1,)
def material(label,h,metal=0,roughness=.29,em=0,glint=None):
    m=bpy.data.materials.new(pre+label);m.diffuse_color=color(h);m.use_nodes=True
    bs=m.node_tree.nodes.get('Principled BSDF')
    for name,v in [('Base Color',color(h)),('Metallic',metal),('Roughness',roughness),('Emission Color',color(glint or h)),('Emission Strength',em),('Coat Weight',.15),('Coat Roughness',.135)]:bs.inputs[name].default_value=v
    return m
def section(name):
    global group
    group=bpy.data.collections.new(pre+name);scene.collection.children.link(group)
    return group
def obj(name,data=None,x=0,y=0,z=0):
    ob=bpy.data.objects.new(pre+name,data);group.objects.link(ob)
    ob.location=(x*.01,-y*.01,z*.01)
    if parent: ob.parent=parent
    return ob
def mesh(name,vertices,faces,mat,bev=0,smooth=False):
    me=bpy.data.meshes.new(name)
    me.from_pydata([(x*.01,-y*.01,z*.01) for x,y,z in vertices],[],faces)
    me.update();o=obj(name,me);me.materials.append(mat)
    if smooth:
        for p in me.polygons:p.use_smooth=True
    if bev:
        m=o.modifiers.new('Polished edge','BEVEL');m.width=bev*.01;m.segments=3;m.harden_normals=True
        m=o.modifiers.new('Hard surface normals','WEIGHTED_NORMAL');m.keep_sharp=True
    return o
def prism(P,z,h,m,b=0,n='Inlay'):
    a=len(P)
    if sum(x*v-y*u for (x,y),(u,v) in zip(P,P[1:]+P[:1]))<0:P=P[::-1]
    v=[(x,y,l) for l in (z,z+h) for x,y in P]
    f=[list(range(a)),list(range(2*a-1,a-1,-1))]+[(k,k+a,(k+1)%a+a,(k+1)%a) for k in range(a)]
    return mesh(n,v,f,m,b)
def circ(x,y,r,a=0,b=T,n=64):
    return [(x+r*cos(a+(b-a)*k/n),y+r*sin(a+(b-a)*k/n)) for k in range(n+(abs(b-a)<T-.0001))]
def disk(x,y,r,z,h,m,b=1,n=48,label='Setting'):
    return prism(circ(x,y,r,n=n),z,h,m,b,label)
def tube(P,z,r,m,closed=False,n='Fillet',res=3):
    cu=bpy.data.curves.new(n,'CURVE');cu.dimensions='3D';cu.bevel_depth=r*.01;cu.bevel_resolution=res;cu.resolution_u=1
    sp=cu.splines.new('POLY');sp.points.add(len(P)-1)
    for p,v in zip(sp.points,P):p.co=(v[0]*.01,-v[1]*.01,(z if len(v)==2 else v[2])*.01,1)
    sp.use_cyclic_u=closed;cu.use_fill_caps=True;cu.materials.append(m)
    return obj(n,cu)
def ring(x,y,r,z,rad,m):
    return tube(circ(x,y,r,n=72 if r>20 else 32),z,rad,m,True,'Bead')
def orb(x,y,z,r,m,scale=1,facets=32,smooth=True):
    layers=16 if smooth else 5
    v=[(x,y,z-r*scale)];f=[]
    for j in range(1,layers):
        a=pi*j/layers-pi/2
        for k in range(facets):
            t=k*T/facets
            v.append((x+r*cos(a)*cos(t),y+r*cos(a)*sin(t),z+r*scale*sin(a)))
    v.append((x,y,z+r*scale))
    for k in range(facets):
        u=(k+1)%facets
        f.extend([(0,k+1,u+1),(len(v)-1,len(v)-1-facets+u,len(v)-1-facets+k)])
        for j in range(layers-2):
            a=1+j*facets
            f.append((a+k,a+k+facets,a+u+facets,a+u))
    return mesh('Cabochon',v,f,m,0,smooth)
def star(x,y,z,r,frac,k,m,b=0,a=-pi/2,h=2):
    return prism([(x+(r if i%2==0 else r*frac)*cos(i*pi/k+a),y+(r if i%2==0 else r*frac)*sin(i*pi/k+a)) for i in range(k*2)],z,h,m,b,'Star')
def jewel(x,y,z,w,h,m,glint,deep):
    p=[(x,y-h,z),(x+w,y,z),(x,y+h,z),(x-w,y,z)]
    v=p+[(x-w*.26,y-h*.20,z+w*.9)]
    o=mesh('Cut crystal',v,[(0,1,2,3)]+[(4,(k+1)%4,k) for k in range(4)],m)
    me=o.data; me.materials.append(glint);me.materials.append(deep)
    for f,i in zip(me.polygons,[0,0,2,0,1]):f.material_index=i
def texture(path,h=.45):
    m=material('Painted enamel','0e2459',.16,.44,h);nt=m.node_tree
    bs=nt.nodes['Principled BSDF'];bs.inputs['Coat Weight'].default_value=.012;bs.inputs['Specular IOR Level'].default_value=.10
    tx=nt.nodes.new('ShaderNodeTexImage');tx.image=bpy.data.images.load(os.path.abspath(path),check_existing=True);tx.location=(-560,160)
    for name in ('Base Color','Emission Color'):nt.links.new(tx.outputs['Color'],nt.nodes['Principled BSDF'].inputs[name])
    return m
def paint(o,x0,y0,w,h):
    uv=o.data.uv_layers.new(name='Art')
    for k,l in enumerate(o.data.loops):
        p=o.data.vertices[l.vertex_index].co
        uv.data[k].uv=((p.x*100-x0)/w,1+(p.y*100+y0)/h)
def light(label,x,y,z,power,r,h,target=(360,540,0),shape='DISK',sy=200):
    l=bpy.data.lights.new(label,'AREA');l.energy=power;l.color=color(h)[:3];l.shape=shape;l.size=r*.01
    if shape=='RECTANGLE':l.size_y=sy*.01
    o=obj(label,l,x,y,z);i,j,k=target
    o.rotation_euler=Vector((i-x,y-j,k-z)).to_track_quat('-Z','Y').to_euler()
def prepare():
    global gold,pale,bronze,black,body,ink,neon,fire,ice,lens,lightGem,white,chrome,sapphire,gem,hot,shadowGem,pearl,edge,contrast,secondary
    bodyCol,inkCol,led,cap,highlight,second,rare,lit,shade,trim=[
      ('182852','234fc0','44dbff','007eff','9dffff','885cff','ffa336','fff79a','f05506','eed091'),
      ('182854','086076','17ffd4','00af9d','bdfffa','4ab4ff','f672ff','fff0ff','9636dc','e7d4af'),
      ('35172c','a42712','ff5430','ee2604','ffb747','ff8b1d','78eaff','eeffff','337aff','ffb972')
    ][idx]
    gold=material('Sun brass','e69a40' if idx!=1 else 'dab279',.82,.215,.045)
    pale=material('Champagne',trim,.79,.196,.11)
    bronze=material('Aged brass','874325',.85,.33)
    black=material('Blued steel','070d1f',.62,.2)
    body=material('Midnight lacquer',bodyCol,.53,.23)
    ink=material('Vitreous enamel',inkCol,.43,.19,.18)
    neon=material('Neon filament',led,.22,.22,3.8)
    edge=material('Sky light',led,.4,.24,.85)
    fire=material('Candlelight','ffda73',.19,.16,4.4)
    ice=material('Heartlight',highlight,.12,.18,3)
    lens=material('Azure lens',cap,.50,.21,.47)
    secondary=material('Secondary',second,.52,.2,.57)
    lightGem=material('Dawn',highlight,.38,.19,1.1)
    white=material('Star core','fff4cd',.3,.19,2.15)
    pearl=material('Porcelain','fff5db',.32,.2,.24)
    chrome=material('Quicksilver','e4f2ff',.88,.13,.035)
    sapphire=material('Opal shade',inkCol,.53,.22,.26)
    gem=material('Shard',rare,.31,.16,1.35)
    hot=material('Shard fire',lit,.2,.18,2.35)
    shadowGem=material('Shard shade',shade,.46,.22,.6)
    contrast=material('Signal',rare,.26,.19,2.6)
    scene.world=bpy.data.worlds.new(pre+'Studio');world=scene.world;world.use_nodes=True
    world.node_tree.nodes['Background'].inputs[0].default_value=(.18,.23,.36,1)
    world.node_tree.nodes['Background'].inputs[1].default_value=.26
    section('Studio')
    light('Key',-40,290,820,510,345,'ffebc5')
    light('Right strip',980,540,350,590,80,'accdff' if idx!=2 else 'ff8131',shape='RECTANGLE',sy=1000)
    light('Warm kicker',70,1280,320,460,410,'ffbf75',shape='RECTANGLE',sy=110)
    light('Crown',290,-260,440,800,560,'e6fbff',shape='RECTANGLE',sy=130)
    light('Left strip',-320,660,185,510,90,led,shape='RECTANGLE',sy=900)
    cam=bpy.data.cameras.new(pre+'Lens');o=obj('Camera',cam,360,540+2400*sin(tilt),2400*cos(tilt));o.rotation_euler=(tilt,0,0)
    cam.type='ORTHO';cam.ortho_scale=12;scene.camera=o
    scene.render.engine='CYCLES';scene.cycles.device='GPU' if gpu else 'CPU'
    scene.cycles.samples=6 if quick else 32;scene.cycles.use_denoising=True
    scene.cycles.max_bounces=6;scene.cycles.diffuse_bounces=2;scene.cycles.glossy_bounces=4;scene.cycles.sample_clamp_indirect=3
    scene.render.resolution_x=800;scene.render.resolution_y=1200;scene.render.resolution_percentage=100 if quick else 200
    scene.render.film_transparent=True;scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA'
    scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast';scene.view_settings.exposure=-.49
def shell():
    section('Cabinet')
    def shape(inset):
        r=355-inset
        return circ(360,350,r,pi,T,96)+circ(657,999,58-inset,0,pi/2,16)+circ(63,999,58-inset,pi/2,pi,16)
    for i,z,h,b,m in [(2,-70,32,9,black),(1,-48,13,5,gold),(0,-38,25,6,body),(3,-19,13,4,pale),(7,-9,8,3,black)]:
        prism(shape(i),z,h,m,b,'Carved case')
    tube(shape(2),-24,2,edge,True)
    paint(prism(shape(14),-3,3,texture('art/dial%d.png'%idx,.53),0,'Star chart'),0,0,720,1080)
    arc=circ(360,350,346,pi,T,96)
    rim=[(14,999)]+arc+[(706,999)]
    tube(rim,6,10,gold);tube(rim,14,7,body);tube(rim,21,3,pale)
    p=[(9,986)]+circ(360,350,351,pi,T,96)+[(711,986)]
    tube(p,13,2,edge)
    for x in [14,706]:
        for y in [358,515,671,831,986]:
            prism([(x-13,y-14),(x+13,y-14),(x+13,y+14),(x-13,y+14)],-16,41,gold,4,'Clasp')
            disk(x,y,9,24,4,black,1);orb(x,y,28,6,pale,.63,12)
    # Dark gullwing-shaped panels outside the return lanes.
    for s in [1,-1]:
        def mir(points):return [(x if s==1 else 654-x,y) for x,y in points]
        pts=mir([(23,820),(42,848),(177,934),(270,980),(290,1029),(50,1029),(23,1003)])
        prism(pts,-2,15,body,4,'Apron')
        p=mir([(46,871),(149,938),(221,978),(245,1009),(67,1009),(46,990)])
        prism(p,12,5,ink,2,'Enamel');tube(p,17,2,pale,True)
        x=99 if s==1 else 555
        for r in (33,38):ring(x,957,r,17,1.3,gold)
        star(x,957,18,30,.28,8,pale,.5);disk(x,957,12,19,5,bronze,1)
        orb(x,957,24,10,secondary,.56);ring(x,957,10,24,1,edge)
        for i in range(3):
            px=149+i*18 if s==1 else 505-i*18
            star(px,986,18,8-i,.26,4,fire,.2)
    # Apron lip, gutter, spring, and capsule of the shooter.
    prism([(21,1021),(693,1021),(693,1042),(664,1054),(54,1054),(21,1039)],0,26,body,5,'Apron lip')
    tube([(47,1044),(670,1044)],25,3,pale)
    tube([(37,1026),(674,1026)],26,2,gold)
    for k in range(14):
        x=63+k*44
        if abs(x-328)>64:disk(x,1035,3.3,25,4,fire,1,12)
    p=[(252,1044),(267,1008),(389,1008),(404,1044),(382,1055),(274,1055)]
    prism(p,21,10,gold,3,'Drain');prism([(328+(x-328)*.93,1032+(y-1032)*.78) for x,y in p],31,4,black,1)
    for i in range(9):
        x=280+12*i
        tube([(x-4,1040),(x+4,1021)],35,2,bronze)
    for i in range(7):
        p=[(660+13*cos(t),939+11*i+sin(t)*3+t/T*11,13+10*sin(t)) for t in [T*k/42 for k in range(43)]]
        tube(p,0,2.6,pale,n='Spring')
    for y,m in [(935,bronze),(941,pale),(1015,gold)]:
        prism([(640,y-4),(680,y-4),(680,y+4),(640,y+4)],1,22,m,2,'Plunger')
    for x in [641,679]:tube([(x,340),(x,1002)],3,1.8,gold)
    for y in [404,463,522,581,640,699,758,817]:
        tube([(648,y+7),(660,y-3),(672,y+7)],1.1,1.6,edge)
def decoration():
    section('Crown')
    def leaf(x,y,x1,y1,w,bend,z,m):
        dx=x1-x;dy=y1-y;l=math.hypot(dx,dy)
        u=-dy/l;v=dx/l
        def sample(t,s=0):
            b=sin(pi*t)**.72
            d=(bend+s*w)*b
            return x+t*dx+u*d,y+t*dy+v*d
        P=[sample(i/24,-1) for i in range(25)]+[sample(i/24,1) for i in range(23,0,-1)]
        prism(P,z,5,m,1.65,'Plume')
        tube(P,z+4,1.7,gold,True)
        tube([sample(i/24) for i in range(2,23)],z+5,1.25,pale)
    for s in [1,-1]:
        f=lambda x:x if s==1 else 720-x
        for i in range(5):
            leaf(f(100-i*11),200+i*27,f(-26+i*9),73+i*53,16-i*1.5,-s*(29-i*3),7-i*3,pearl if i%2==0 else gold)
        for i in range(3):
            leaf(f(340),20+i*6,f(194+i*15),-20+24*i,9,(-6+i*5)*s,24+3*i,pearl)
        for i in range(4):
            leaf(f(11),804+36*i,f(-25+8*i),645+59*i,10-i,-11*s,1-i*2,ink if i%2 else gold)
        for i in range(12):
            a=pi+(i+1)*pi/25
            x,y=f(360+342*cos(a)),350+342*sin(a)
            if i not in [4,5,11]:
                disk(x,y,6,18,7,gold,1,16);orb(x,y,24,4,fire,.62,12)
        for x,y,r in [(f(66),193,24),(f(14),827,17)]:
            disk(x,y,r,8,17,gold,3,12);disk(x,y,r*.84,24,4,body,2,12)
            ring(x,y,r*.72,28,1.3,pale);jewel(x,y,28,r*.54,r*.9,lens,ice,sapphire)
    disk(360,18,43,20,13,bronze,4)
    disk(360,18,40,30,7,gold,2)
    disk(360,18,35,36,6,body,2)
    ring(360,18,31,43,2,neon);ring(360,18,37,42,1,pale)
    star(360,18,43,50,.40,8,pale,1.2)
    star(360,18,46,35,.37,4,white,.5)
    jewel(360,18,50,13,29,lens,ice,sapphire)
def railwork():
    section('Rails')
    for wall in layout['walls']:
        r=wall['r'];kind=wall['kind'];p=wall['points']
        if kind=='sling':
            p=p[:-1]
            prism(p,0,24,body,4,'Booster')
            tube(p,12,10,bronze,True);tube(p,17,8,pale,True);tube(p,22,5,neon,True);tube(p,27,2,gold,True)
            cx=sum(x for x,y in p)/3;cy=sum(y for x,y in p)/3
            prism([(cx+.8*(x-cx),cy+.8*(y-cy)) for x,y in p],23,7,gold,2)
            prism([(cx+.66*(x-cx),cy+.66*(y-cy)) for x,y in p],29,4,ink,1)
            jewel(cx,cy,33,13,25,lens,ice,secondary)
            for x,y in p:
                disk(x,y,11,0,28,gold,2,20);disk(x,y,9,27,4,body);orb(x,y,31,6,fire,.6,16)
            continue
        tube(p,r*.8,r+.5,black)
        tube(p,1.8*r,r,gold)
        tube(p,2.33*r,r*.68,body)
        tube(p,2.81*r,r*.32,neon if kind!='ramp' else fire)
        if kind in ['rail','divider']:
            for x,y in p[::len(p)-1]:
                disk(x,y,r+2,0,3*r,pale,1.5,24);disk(x,y,r,3*r-1,3,black,.8,16)
                orb(x,y,3*r+2,r*.7,ice if r>6 else fire,.58,16)
        if kind=='divider':
            for y in (320,562,814,990):
                disk(627,y,10,0,23,gold,2,24);orb(627,y,24,6,ink,.72,16)
        if kind=='rail' and r==8 and p[0][1]<500:
            x,y=p[0];px,py=p[-1];s=1 if x<200 else -1
            q=[(x,y+20)]+p[2:]+[(x,py+42)]
            prism(q,1,8,body,1.2,'Return scroll')
            for i in range(3):
                a=x+(15+19*i)*s;b=py+4-6*i
                star(a,b,10,9-i,.32,4,pale,.2)
            tube([p[-1],(x,py+42)],12,2,gold)
    for x,y in [(185,933),(471,933)]:
        disk(x,y,21,0,4,black,1.4);ring(x,y,20,4,2.4,pale)
def bumpers():
    for i,d in enumerate(layout['bumpers']):
        section('Resonator %d'%(i+1))
        x,y,r=d['x'],d['y'],d['r']
        disk(x,y,r,0,17,black,3,72,'Base')
        ring(x,y,r-4,10,4.6,neon);ring(x,y,r-4,17,3.5,pale)
        disk(x,y,r*.95,17,12,gold,3,64)
        disk(x,y,r*.88,26,9,body,2.5,64)
        ring(x,y,r*.79,34,2.3,pale);ring(x,y,r*.66,36,2,fire)
        disk(x,y,r*.68,29,8,sapphire,2,64)
        orb(x,y,36,r*.615,lens if i%3!=0 else secondary,.23)
        ring(x,y,r*.55,40,1.8,neon)
        for k in range(8):
            a=T*k/8
            u,v=x+r*.88*cos(a),y+r*.88*sin(a)
            if k%2==0:
                disk(u,v,6,30,6,gold,1,12)
                orb(u,v,37,4,ice,.52,12)
            else:orb(u,v,34,2.5,pale,.78,12)
        if idx==0:
            star(x,y,43,r*.58,.33,4,pale,1,h=3)
            star(x,y,46,r*.46,.32,4,white,.45,h=1.8)
            star(x,y,43,r*.39,.38,4,fire,.25,pi/4)
        elif idx==1:
            for a in [0,T/3,2*T/3]:
                px=x+r*.19*cos(a);py=y+r*.19*sin(a)
                tube(circ(px,py,r*.218,a-1.45,a+2.24,22),43,3.1,white)
            orb(x,y,43,6,ice)
        else:
            star(x,y,43,r*.55,.49,7,white,.6,h=3)
            disk(x,y,r*.205,46,2,bronze,.5);orb(x,y,48,7,fire,.5)
    section('Targets')
    for d in layout['pegs']:
        x,y,r=d['x'],d['y'],d['r']
        for z,m,u in [(0,gold,r),(7,neon,r*.94),(12,body,r),(18,pale,r*.93)]:
            disk(x,y,u,z,8,m,2,24)
        orb(x,y,26,r*.71,secondary,.78,10,False)
        ring(x,y,r*.72,26,1.6,ice)
    for d in layout['gems']:
        x,y=d['x'],d['y']
        ring(x,y,15,1,1.4,gold);disk(x,y,13,0,1.4,ink,.5,20)
def moving():
    global parent
    c=section('Motion')
    handles=[]
    def handle(name,x,y,z):
        nonlocal handles
        h=obj(name,None,x,y,z);h.empty_display_size=.015;handles.append(h);return h
    parent=handle('Ball',660,914,16)
    orb(0,0,0,16,chrome,1,64)
    parent=None
    for i,d in enumerate(layout['flippers']):
        parent=handle('Flipper%d'%i,d['x'],d['y'],5)
        L=d['length']
        for s,z,h,m in [(1,0,15,bronze),(.995,7,10,neon),(1,13,11,gold),(.77,23,4,pearl),(.49,27,2,ink)]:
            p=circ(0,0,d['r']*s,pi/2,1.5*pi,24)+circ(L,0,d['tip']*s,-pi/2,pi/2,20)
            prism(p,z,h,m,1.6,'Flipper')
        tube([(20,0),(L-6,0)],29,1.7,neon)
        disk(0,0,14,23,8,pale,1.6,32);disk(0,0,11,30,4,body,1.2,32)
        orb(0,0,34,8.5,lens,.54,16);star(0,0,38,7,.26,4,ice)
        parent.rotation_euler.z=-(radians(24) if not i else pi-radians(24))
        parent=None
    for i,d in enumerate(layout['gems']):
        parent=handle('Gem%d'%i,d['x'],d['y'],12)
        prism([(0,-22),(15,0),(0,22),(-15,0)],-2,5,pale,1.2)
        jewel(0,0,4,13,19,gem,hot,shadowGem)
        parent=None
    return c,handles
def render(path):
    scene.render.filepath=os.path.abspath('art/'+path+'.png')
    bpy.ops.render.render(write_still=True,scene=scene.name)
def sprites(c,handles):
    # Generate a small orthographic plate from the exact moving objects.
    off=[]
    for child in scene.collection.children:
        if child!=c and child.name!=pre+'Studio' and not child.hide_render:
            off.append(child);child.hide_render=True
    store=[(h.location.copy(),h.rotation_euler.copy()) for h in handles]
    for h in handles:h.location.x=-12
    for i,x,y in [(0,257,540),(1,299,540),(3,463,540)]:
        h=handles[i];h.location.x=x*.01;h.location.y=-y*.01;h.rotation_euler.z=0
    cam=scene.camera;loc=cam.location.copy();cam.location.y=-5.4;cam.location.z=24;cam.rotation_euler.x=0;cam.data.ortho_scale=2.56
    scene.render.resolution_x=1024;scene.render.resolution_y=256;scene.render.resolution_percentage=100
    render('sprite%d'%idx)
    for h,(v,r) in zip(handles,store):h.location=v;h.rotation_euler=r
    for ob in off:ob.hide_render=False
    scene.render.resolution_x=800;scene.render.resolution_y=1200;scene.render.resolution_percentage=100 if quick else 200
    cam.location=loc;cam.rotation_euler.x=tilt;cam.data.ortho_scale=12
# The web client projects dynamic sprites to match this camera angle.
quick='test' in args
parent=None;tilt=radians(17)
for idx in range(1 if quick else 3):
    pre='W%d.'%(idx+1);layout=layouts[idx]
    scene=bpy.context.scene if idx==0 else bpy.data.scenes.new('World %d'%(idx+1))
    scene.name='World %d'%(idx+1);bpy.context.window.scene=scene
    prepare();shell();decoration();railwork();bumpers();c,handles=moving()
    img=bpy.data.images.load(os.path.abspath('art/world%d.png'%idx),check_existing=True);img.use_fake_user=True
    if 'skip' not in args:
        c.hide_render=True;render(('probe' if quick else 'table')+str(idx));c.hide_render=False
        sprites(c,handles)
bpy.context.window.scene=bpy.data.scenes['World 1']
for src,name in [('src/layout.json','layout.json'),('blender/live.py','PLAY.py')]:
    if os.path.exists(src):
        t=bpy.data.texts.new(name);t.write(open(src,encoding='utf-8').read());t.cursor_set(0,character=0);t.use_fake_user=True
for sc in bpy.data.screens:
    for area in sc.areas:
        s=area.spaces.active
        if area.type=='VIEW_3D':
            s.overlay.show_overlays=False;s.region_3d.view_perspective='CAMERA';s.region_3d.view_camera_zoom=8
            if sc.name in ['Layout','Scripting']:s.shading.type='MATERIAL'
        if area.type=='TEXT_EDITOR' and 'PLAY.py' in bpy.data.texts:s.text=bpy.data.texts['PLAY.py']
for f in sorted((root/'art/audio').glob('*.wav')):
    snd=bpy.data.sounds.load(str(f));snd.name='Astral.'+f.stem;snd.use_fake_user=True
bpy.ops.file.pack_all()
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('blender/'+('Test' if quick else 'AstralPinball')+'.blend'),compress=True)
