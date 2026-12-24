"""Rebuild the editable Christmas shop from the game models.
From the project root: blender -b --factory-startup --python art/market.py
Optional: add -- preview to render a 1F contact view.
"""
from pathlib import Path
from math import pi,cos,sin
import subprocess,json,sys,os,shutil,bpy,bmesh,random
from mathutils import Vector,Matrix,Euler
from functools import lru_cache
src=Path(__file__).resolve().parent
project=src.parent
node=shutil.which('node') or str(Path.home()/'.local/bin/node')
layout=json.loads(subprocess.check_output([node,str(src/'market-layout.mjs')],cwd=project))
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
S.name='01 · 生鲜集市'
S.unit_settings.system='METRIC'
random.seed(1926)
for model in ['people','carts','goods','holiday']:
    bpy.ops.import_scene.gltf(filepath=str(project/('public/models/'+model+'.glb')))
library={o.name:o for o in S.objects}
families={o.name:list(o.children) for o in S.objects}
# Detach imported source objects. Their meshes are instanced as editable linked copies.
for o in list(S.objects):
    for user in list(o.users_collection):user.objects.unlink(o)
for c in list(S.collection.children):bpy.data.collections.remove(c)
bpy.context.view_layer.update()
def color(h):
    return tuple((int(h[i:i+2],16)/255.)**2.2 for i in (0,2,4))+(1.,)
teal='067968';sage='1FA584';mint='B9EBD0';gold='FFBE36';paper='FFF5DF';red='CF3027';tomato='F05029';cocoa='723727';oak='CC7745';wood='EFAC68';night='25464B';metal='586867';ice='A1DAD8';white='FFFEEC'
@lru_cache(None)
def mat(h,glow=0):
    m=bpy.data.materials.new(h+(' • glow' if glow else ''))
    m.diffuse_color=color(h);m.use_nodes=True
    bs=m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=color(h)
    bs.inputs['Roughness'].default_value=.53
    if glow:
        bs.inputs['Emission Color'].default_value=color(h);bs.inputs['Emission Strength'].default_value=glow
    return m
def add(obj,group,p=(0,0,0),par=None,rz=0,scale=1):
    group.objects.link(obj)
    obj.parent=par;obj.location=p
    obj.rotation_mode='XYZ';obj.rotation_euler=(0,0,rz)
    obj.scale=(scale,scale,scale) if type(scale) in [float,int] else scale
    return obj
def parent(name,group,p=(0,0,0),par=None,rz=0):
    o=add(bpy.data.objects.new(name,None),group,p,par,rz);o.empty_display_size=.28
    return o
def subsection(name,collection):
    sub=bpy.data.collections.new(name);collection.children.link(sub);return sub
@lru_cache(None)
def boxmesh(w,d,h,col,r,glow):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts:v.co=Vector([v.co.x*w,v.co.y*d,v.co.z*h])
    if r:bmesh.ops.bevel(bm,geom=list(bm.edges),segments=3,offset=min(w*.475,d*.475,h*.475,r),affect='EDGES')
    me=bpy.data.meshes.new('Moulding');bm.to_mesh(me);bm.free()
    me.materials.append(mat(col,glow));return me
def box(g,par,name,p,dims,c,b=.02,glow=0,rz=0):
    return add(bpy.data.objects.new(name,boxmesh(*dims,c,b,glow)),g,p,par,rz)
@lru_cache(None)
def roundmesh(c,glow):
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1)
    m=bpy.data.meshes.new('Globe');bm.to_mesh(m);bm.free()
    for f in m.polygons:f.use_smooth=True
    m.materials.append(mat(c,glow));return m
def globe(g,par,name,p,r,c,glow=0):
    return add(bpy.data.objects.new(name,roundmesh(c,glow)),g,p,par,scale=r)
@lru_cache(None)
def conemesh(r,t,h,c):
    bm=bmesh.new();bmesh.ops.create_cone(bm,segments=24,cap_ends=True,cap_tris=False,radius1=r,radius2=t,depth=h)
    m=bpy.data.meshes.new('Turned details');bm.to_mesh(m);bm.free();m.materials.append(mat(c));return m
def cone(g,par,name,p,r,t,h,c):
    return add(bpy.data.objects.new(name,conemesh(r,t,h,c)),g,p,par)
def clone(g,par,k,p=(0,0,0),angle=0,size=1,pose=None,name=None):
    def nested(o,pt):
        v=bpy.data.objects.new(o.name,o.data)
        g.objects.link(v);v.parent=pt
        if pose and o.name in pose:
            spec=pose[o.name]
            a=spec['mat']
            world=Matrix([a[i:i+4] for i in range(0,16,4)]).transposed()
            axes=Matrix.Rotation(pi/2,4,'X')
            v.matrix_basis=axes@world@axes.inverted()
            if spec.get('blend') and v.data and v.data.shape_keys:
                v.data=v.data.copy()
                for l,val in enumerate(spec['blend']):v.data.shape_keys.key_blocks[l+1].value=val
        else:v.matrix_basis=o.matrix_basis
        if not o.data:v.empty_display_size=.28
        for kid in families[o.name]:nested(kid,v)
        return v
    obj=nested(library[k],par)
    obj.rotation_mode='XYZ';obj.location=p;obj.rotation_euler=(0,0,angle);obj.scale=(size,size,size)
    if name:obj.name=name
    return obj
# Use outlines for Chinese so that there is no system font dependency in the .blend.
# The numerals and all labels printed in Latin letters remain editable Blender text.
facepaths=['/System/Library/Fonts/Hiragino Sans GB.ttc','/Library/Fonts/Arial Unicode.ttf','/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc','C:/Windows/Fonts/msyh.ttc']
face=bpy.data.fonts.load(next(f for f in facepaths if Path(f).exists()))
@lru_cache(None)
def shape(s):
    curve=bpy.data.curves.new(s,'FONT');curve.font=face
    curve.align_x='CENTER';curve.align_y='CENTER';curve.body=s;curve.resolution_u=4
    temp=bpy.data.objects.new('Label proof',curve);S.collection.objects.link(temp)
    dg=bpy.context.evaluated_depsgraph_get()
    glyph=bpy.data.meshes.new_from_object(temp.evaluated_get(dg))
    width=max(.001,temp.dimensions.x);height=max(.001,temp.dimensions.y)
    assert len(glyph.vertices)>0,'No Chinese character data'
    bpy.data.objects.remove(temp,do_unlink=True);bpy.data.curves.remove(curve)
    return glyph,width,height
for label in [x['name'] for x in layout['goods'].values()]+['生鲜集市','生活百货','收银台','圣诞市集','限时特卖','电梯','欢迎光临','节日好礼','入口','出口']:
    shape(label)
def lettering(g,par,s,p,w,h,c=paper,turn=0,flat=False):
    if max(ord(ch) for ch in s)>255:
        mesh,W,H=shape(s);data=mesh.copy()
        data.materials.clear();f=min(w/W,h/H)
    else:
        data=bpy.data.curves.new('Type '+s,'FONT');data.body=s;data.size=1
        data.align_x='CENTER';data.align_y='CENTER';data.resolution_u=5
        f=min(w/max(.7,.602*len(s)),h/.778)
    data.materials.append(mat(c))
    obj=add(bpy.data.objects.new(s,data),g,p,par,turn,f)
    obj.rotation_euler.x=0 if flat else pi/2
    return obj
def price(group,obj,item,meta):
    sale=item['sale']>0
    tint=red if sale else [teal,'057696','C9531F','B43724'][meta['cat']]
    z=1.673 if meta['cat']==0 else 2.13
    holder=parent('价签 · '+meta['name'],group,(0,0,z),obj)
    cone(group,holder,'支柱',(0,0,-.309),.032,.032,.636,metal)
    box(group,holder,'价格牌',(0,0,0),(1.91,.095,.52),paper,.065)
    box(group,holder,'优选价',(0,-.051,0),(1.863,.038,.474),tint,.021)
    box(group,holder,'价格底板',(.448,-.08,0),(.904,.033,.403),paper,.018)
    lettering(group,holder,meta['name'],(-.464,-.075,0),.787,.24)
    lettering(group,holder,'¥'+str(item['sale'] or item['price']),(.451,-.105,-.01),.79,.257,red if sale else night)
    if sale:
        box(group,holder,'促销牌',(0,0,.381),(1.437,.073,.242),gold,.035)
        lettering(group,holder,'限时特卖',(0,-.046,.376),1.22,.174,red)
def stock(g,p,i):
    item=i['s'];key=item['id'];meta=layout['goods'][key]
    sub=subsection('%02d · %s'%(i['i']+1,meta['name']),g)
    name='货架 %02d · %s'%(i['i']+1,meta['name'])
    rack=clone(sub,p,'Rack_'+['fresh','cool','bake','pantry'][meta['cat']],(i['x'],-i['z'],0),pi/2 if item['rot'] else 0,name=name)
    rack['product']=key;rack['unit_price']=item['price'];rack['sale_price']=item['sale'];rack['duration_s']=item['seconds']
    model=library['Item_'+key]
    for n,(x,y,z,s,a,b,c) in enumerate(json.loads(model['slots'])):
        obj=add(bpy.data.objects.new(meta['name']+' %03d'%(n+1),model.data),sub,(x,y,z),rack,scale=s)
        obj.rotation_euler=(a,b,c)
    price(sub,rack,item,meta)
def person(g,par,s):
    human=clone(g,par,s['id'],(s['x'],-s['z'],0),s['turn'],pose=s['pose'])
    if s['cart']:
        cart=clone(g,human,s['cart'])
        for j,(id,x,y,z) in enumerate(s['bag']):
            groceries=clone(g,cart,'Item_'+id,(x,-z,y),.185*sin(j),.92)
            groceries.rotation_euler.x=.14*cos(j)
            groceries.rotation_euler.y=.16*sin(j)
def banner(g,par,p,title,sub,w,h,c=teal):
    tab=parent(title+' · 牌匾',g,p,par)
    box(g,tab,'金框',(0,0,0),(w,.167,h),gold,.07)
    box(g,tab,'搪瓷牌',(0,-.067,0),(w-.116,.113,h-.114),c,.052)
    lettering(g,tab,title,(0,-.133,.097*h),w*.84,h*.45)
    lettering(g,tab,sub,(0,-.136,-.266*h),w*.827,h*.137,'FFF0A2')
    return tab
def lights(g,par,z=4.46):
    for i in [-1,1]:
        for j in [-1,1]:
            p=(i*5.5,j*5.75,z)
            light=bpy.data.lights.new('Ceiling bounce','AREA');light.energy=588;light.shape='DISK';light.size=8.2
            light.color=(1,.899,.83)
            add(bpy.data.objects.new('柔光顶灯',light),g,p,par)
    # Suspended rear and side wall lamps with actual luminous diffusers.
    for n,(x,y) in enumerate([(x,9.44) for x in [-9.92,-6.72,-3.52,3.52,6.72,9.92]]+[(-10.75,y) for y in [6.5,2,-2.5,-7]]):
        lamp=parent('吊灯',g,(x,y,3.72),par)
        cone(g,lamp,'灯杆',(0,0,.442),.026,.026,.917,night)
        cone(g,lamp,'吊灯罩',(0,0,0),.454,.167,.36,teal if n%2 else red)
        cone(g,lamp,'黄铜包边',(0,0,-.167),.47,.46,.047,gold)
        globe(g,lamp,'磨砂灯泡',(0,0,-.181),(.34,.34,.128),white,3.8)
        cone(g,lamp,'顶部扣件',(0,0,.215),.089,.089,.12,gold)
        cone(g,lamp,'吊灯底座',(0,0,.932),.165,.165,.084,night)
def wall(g,par,left,num):
    side=parent('落地窗 · 西侧' if left else '落地窗 · 北侧',g,(-11.848,0,0) if left else (0,11.85,0),par,pi/2 if left else 0)
    box(g,side,'奶油白墙体',(0,0,2.25),(23.93,.29,4.5),paper,.054)
    box(g,side,'木饰面',(0,-.163,.51),(23.85,.161,1.02),wood)
    box(g,side,'木踢脚线',(0,-.255,.144),(23.89,.153,.286),cocoa)
    box(g,side,'封边条',(0,-.291,.987),(23.93,.18,.122),oak)
    box(g,side,'顶梁',(0,-.173,3.99),(23.958,.222,1.023),teal)
    box(g,side,'金线',(0,-.29,3.543),(23.946,.1,.085),gold)
    box(g,side,'顶饰',(0,-.059,4.532),(24.016,.481,.176),oak)
    for j in range(12):
        if not left and j in [5,6]:continue
        x=(j-5.5)*1.969
        bay=parent('冬季橱窗',g,(x,0,0),side)
        box(g,bay,'护墙板',(0,-.253,.614),(1.815,.047,.61),oak)
        box(g,bay,'护墙贴面',(0,-.283,.614),(1.721,.019,.519),wood)
        box(g,bay,'窗台',(0,-.37,1.038),(1.98,.253,.108),paper)
        box(g,bay,'窗框',(0,-.176,2.218),(1.891,.093,2.369),'8BABA6')
        box(g,bay,'晴空',(0,-.24,2.199),(1.786,.055,2.236),'96CBDE',.01,.43)
        globe(g,bay,'雪坡',(0,-.281,1.332),(.897,.022,.398),'DEEFF4',.314)
        # Silhouettes across the frosted lower panes.
        for k in [-1,1]:
            h=random.uniform(.42,.992)
            x0=k*.52
            for t in [0,.31,.6]:
                cone(g,bay,'窗外松树',(x0,-.318,1.481+h*t),h*(.34-t*.17),.004,h*.642,'7BB2C4').scale.y=.13
        box(g,bay,'积雪',(0,-.375,1.202),(1.8,.041,.272),'DCEAF1',.015,.28)
        for t in range(5):
            globe(g,bay,'雪花',(random.uniform(-.78,.78),-.293,random.uniform(2.02,3.22)),.029,paper,.36)
        box(g,bay,'竖档',(0,-.388,2.171),(.079,.084,2.283),paper)
        box(g,bay,'横档',(0,-.39,2.637),(1.835,.088,.094),paper)
        if j%2==0:
            clone(g,bay,'Wreath',(0,-.415,2.558),0,.696)
    for x in [-11.684,11.684]:
        box(g,side,'柱子',(x,-.181,2.212),(.26,.415,4.492),oak)
    if left:
        banner(g,side,(0,-.427,3.969),'圣诞市集','M E R R Y   C H R I S T M A S',5.83,1.18,red)
    else:
        banner(g,side,(-6.94,-.408,3.936),levels[num]['name'],'M A R K E T   D A S H    /    %d F'%(num+1),5.019,1.093)
        banner(g,side,(6.94,-.408,3.936),'节日好礼','H O L I D A Y   S P E C I A L S',5.019,1.093,red)
    for x in ([-8.01,-4,4,8.01] if left else [-9.91,-5.98,5.98,9.91]):
        for j in range(15):
            u=(j-7)/14.
            h=3.488-.269*cos(pi*u)
            globe(g,side,'松枝',(x+3.94*u,-.437,h),(.198,.117,.163),[teal,sage][j%2])
            if j%2:globe(g,side,'节日彩灯',(x+3.94*u,-.565,h-.087),.082,[gold,red,white][j%3],.48 if j%3==2 else .091)
def tiled(g,root,num):
    box(g,root,'底座',(0,0,-.33),(24.036,24.036,.501),teal,.117)
    box(g,root,'弧形镶边',(0,0,-.188),(24.085,24.085,.112),gold,.037)
    box(g,root,'水泥缝',(0,0,-.087),(24.023,24.023,.102),'B8977B',.022)
    # Single editable tiled mesh with three inherited material slots.
    data=bpy.data.meshes.new('瓷砖网格')
    for c in ['F5E6CB','FFF3D8','95CEB7','F7D89E']:data.materials.append(mat(c))
    bm=bmesh.new()
    for i in range(24):
        for j in range(24):
            cub=bmesh.ops.create_cube(bm,size=1)
            for v in cub['verts']:
                v.co=Vector((v.co.x*.991+i-11.5,v.co.y*.991+j-11.5,v.co.z*.041-.02))
            k=2 if i in [0,23] or j in [0,23] else (i+j)%2
            if j in [1,2,21] and i in [1,2,21,22]:k=3
            for v in cub['verts']:
                for f in v.link_faces:f.material_index=k
    bm.to_mesh(data);bm.free()
    add(bpy.data.objects.new('奶油棋盘砖',data),g,par=root)
    for x in [-11.014,11.014]:
        box(g,root,'地面嵌条',(x,0,.006),(.042,22.032,.009),oak,.003)
    for y in [-11.014,11.014]:
        box(g,root,'地面嵌条',(0,y,.006),(22.032,.042,.009),oak,.003)
    # East cutaway sill
    box(g,root,'东侧护栏',(11.884,.01,.316),(.254,23.95,.635),wood,.056)
    box(g,root,'扶手',(11.884,.01,.676),(.309,23.95,.143),oak,.04)
    box(g,root,'颜色腰线',(11.74,.01,.388),(.031,23.87,.177),teal,.008)
    for i in range(7):
        y=3.88*(i-3)
        box(g,root,'立柱',(11.848,y,.412),(.364,.38,.836),teal,.04)
        box(g,root,'铜饰',(11.845,y,.873),(.39,.404,.076),gold,.022)
    for x in [-8.16,8.16]:
        box(g,root,'南侧展示护栏',(x,-11.864,.307),(7.456,.217,.621),wood,.034)
        box(g,root,'铜扶手',(x,-11.864,.62),(7.469,.304,.089),gold,.031)
        box(g,root,'搪瓷罩面',(x,-11.98,.296),(7.29,.041,.488),teal,.033)
        lettering(g,root,('%dF    /    '%(num+1))+('F R E S H   M A R K E T' if num==0 else 'D A I L Y   G O O D S'),(x,-12.01,.309),6.01,.322)
    if num==0:
        box(g,root,'迎宾地垫',(0,-10.31,.022),(3.145,2.95,.04),red,.02)
        box(g,root,'迎宾地垫镶边',(0,-10.31,.043),(2.979,2.74,.021),gold,.009)
        box(g,root,'迎宾地垫内衬',(0,-10.31,.057),(2.928,2.687,.017),red,.007)
        lettering(g,root,'欢迎光临',(0,-10.272,.072),2.512,.68,paper,flat=True)
        lettering(g,root,'M A R K E T   D A S H',(0,-10.994,.072),2.39,.251,paper,flat=True)
def services(g,par,index,num):
    x=index['x'];y=-index['z']
    if index['type']=='lift':
        shaft=clone(g,par,'lift',(x,y,0),name='客梯 · %dF'%(num+1))
        banner(g,shaft,(0,0,3.498),'电梯','E L E V A T O R   /   %d F'%(num+1),3.296,.987,red)
        for a in [-1,1]:cone(g,shaft,'铝合金杆',(a*1.26,0,3.946),.034,.034,1.123,metal)
        box(g,shaft,'入口标线',(0,-1.245,.011),(3.15,.086,.019),gold,.008)
    else:
        checkout=clone(g,par,'checkout',(x,y,0),name='收银台')
        pole=-1.188
        cone(g,checkout,'收银指示牌',(pole,-.484,1.172),.038,.038,2.349,metal)
        box(g,checkout,'数字灯箱',(pole,-.484,2.405),(.614,.417,.604),teal,.084)
        lettering(g,checkout,'1' if x<0 else '2',(pole,-.702,2.409),.302,.418,white)
        for j,food in enumerate(['milk','tea','biscuit']):
            clone(g,checkout,'Item_'+food,(-.985+j*.327,.118*sin(j),1.139),j*.29,.914)
        banner(g,checkout,(0,-.65,.561),'收银台','C H E C K O U T',1.67,.636)
def festival(g,par,num):
    for x in [-9.34,9.34]:
        for y,s in [(-9.26,1),(9.34,.78)]:
            cone(g,par,'金边地毯',(x,y,.025),1.489*s,1.489*s,.042,gold)
            cone(g,par,'圣诞树地毯',(x,y,.049),1.385*s,1.385*s,.038,red if y<0 else teal)
            clone(g,par,'Evergreen',(x,y,.06),x*.065,s)
    if num:
        for j in range(3):
            clone(g,par,['swift','classic','max'][j],(-1.144+j*1.132,-10.862,0),pi)
        for x in [-5.941,5.941]:
            cone(g,par,'盆栽',(x,-9.019,.242),.38,.52,.488,oak)
            for t in range(14):
                a=2.389*t;r=.365+.089*sin(t)
                g0=globe(g,par,'冬青叶',(x+r*cos(a),-9.019+r*sin(a),.746+.169*cos(3*a)),(.197,.202,.549),[sage,teal,'60B267'][t%3]);g0.rotation_euler.y=.75;g0.rotation_euler.z=a
levels=layout['levels']
floors=[]
for n,level in enumerate(levels):
    floor=subsection('%dF · %s'%(n+1,level['name']),S.collection)
    floors.append(floor)
    z=5.24*n
    root=parent('%dF · %s'%(n+1,level['name']),floor,(0,0,z))
    build=subsection('硬装 · 窗台与木作',floor)
    tiled(build,root,n)
    for left in [False,True]:wall(build,root,left,n)
    lights(subsection('照明 · 灯具',floor),root)
    festival(subsection('圣诞 · 庆典陈设',floor),root,n)
    goods=subsection('陈列 · 货架',floor)
    machines=subsection('服务 · 电梯与收银',floor)
    for item in level['fixtures']:
        if item['type']=='shelf':stock(goods,root,item)
        else:services(machines,root,item,n)
    humans=subsection('顾客 · 店员',floor)
    for actor in level['people']:person(humans,root,actor)
    print('Assembled',level['name'],len(floor.all_objects),'objects',flush=True)
# The two floor collections are shared by three scenes. Changes propagate to the cutaway.
S.collection.children.unlink(floors[1])
S2=bpy.data.scenes.new('02 · 生活百货')
S3=bpy.data.scenes.new('03 · 双层剖面')
S4=bpy.data.scenes.new('04 · 入店视角')
S4.collection.children.link(floors[0])
ceiling=subsection('天花 · 灯带与木梁',S4.collection)
box(ceiling,None,'暖白吊顶',(0,0,4.751),(24.13,24.13,.173),paper,.035,.31)
for i in range(-5,6):
    box(ceiling,None,'木梁',(i*2.15,0,4.572),(.146,23.95,.223),wood)
for j in range(-4,5):
    box(ceiling,None,'天花板嵌条',(0,j*2.517,4.657),(23.91,.045,.061),oak,.015)
for j in range(5):
    for x in [-7.523,-3.221,3.221,7.523]:
        y=(-2+j)*3.61
        board=box(ceiling,None,'灯槽',(x,y,4.611),(1.395,2.026,.154),metal)
        for k in [-1,0,1]:box(ceiling,None,'灯带',(x+k*.415,y,4.513),(.346,1.913,.063),white,.023,4.2)
# The opposite wall and overhead lighting appear in the first-person scene only.
wall(ceiling,parent('东侧窗',ceiling,rz=pi),True,0)
for n in range(6):
    x=(n-2.5)*3.85
    for j in range(18):
        u=(j-8.5)/17
        at=(x+3.791*u,-.12,4.319-.589*cos(pi*u))
        globe(ceiling,None,'吊挂松枝',at,(.155,.125,.128),teal if j%3 else sage)
        if j%2:globe(ceiling,None,'节日串灯',(at[0],-.19,at[2]-.137),.074,white if j%3 else red,2.78 if j%3 else .81)
    clone(ceiling,None,'Wreath',(x,-.254,3.469),0,.599)
for o in ceiling.objects:o.visible_shadow=False

S2.collection.children.link(floors[1]);S3.collection.children.link(floors[0]);S3.collection.children.link(floors[1])
def camera(scene,name,loc,to,scale=None,lens=45):
    cc=bpy.data.cameras.new(name);cc.lens=lens;cc.clip_end=191
    if scale:
        cc.type='ORTHO';cc.ortho_scale=scale
    ob=add(bpy.data.objects.new(name,cc),scene.collection,loc)
    ob.rotation_euler=(Vector(to)-ob.location).to_track_quat('-Z','Y').to_euler()
    return ob
def prepare(scene,i):
    scene.unit_settings.system='METRIC'
    scene.world=bpy.data.worlds.new('Ambient')
    scene.world.use_nodes=True
    w=scene.world.node_tree.nodes.get('Background')
    w.inputs['Color'].default_value=(.749,.884,.902,1);w.inputs['Strength'].default_value=.646
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.render.engine='CYCLES';scene.cycles.samples=24;scene.cycles.use_denoising=True
    scene.cycles.max_bounces=3;scene.cycles.diffuse_bounces=2;scene.cycles.glossy_bounces=2
    scene.render.resolution_x=1800;scene.render.resolution_y=1460;scene.render.resolution_percentage=100
    scene.render.film_transparent=False
    scene.render.image_settings.file_format='PNG'
    scene.render.filepath='//market-'+str(i+1)+'.png'
    scene.render.use_file_extension=True
    light=bpy.data.lights.new('Soft winter sunlight','SUN')
    light.energy=2.21;light.angle=.22;light.color=(1,.896,.767)
    L=add(bpy.data.objects.new('冬日斜阳',light),scene.collection,(12,-6,19))
    L.rotation_euler=Vector((-.412,.5,-1)).to_track_quat('-Z','Y').to_euler()
    if i==3:
        scene.render.resolution_x=1920;scene.render.resolution_y=1080
        scene.camera=camera(scene,'主通道 · 入店视角',(-.973,-11.394,1.652),(.151,-7.322,1.033),lens=28)
    elif i==2:
        scene.camera=camera(scene,'双层剖面',(14,-46,22),(0,0,4.34),32.8)
    else:
        z=5.24*i
        scene.camera=camera(scene,'%dF · 全景'%(i+1),(15,-35,27+z),(0,0,z+1.056),33.21)
        camera(scene,'%dF · 顾客视角'%(i+1),(-.61,-10.72,z+2.15),(0,2,z+1.222),lens=23)
        camera(scene,'%dF · 采购近景'%(i+1),(4.83,-10.71,z+2.13),(.17,-6,z+1.128),lens=40)
for i,sc in enumerate([S,S2,S3,S4]):prepare(sc,i)
for k,v in library.items():
    bpy.data.objects.remove(v,do_unlink=True)
bpy.data.fonts.remove(face,do_unlink=True)
bpy.context.window.scene=S
bpy.context.view_layer.update()
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        space=area.spaces.active
        space.shading.type='MATERIAL';space.overlay.show_overlays=False
        space.shading.use_scene_lights=True;space.shading.use_scene_world=False
        space.region_3d.view_location=(0,0,1.15)
        space.region_3d.view_distance=34
        space.region_3d.view_rotation=S.camera.rotation_euler.to_quaternion()
        space.region_3d.view_perspective='ORTHO'
bpy.context.preferences.filepaths.save_version=0
note=bpy.data.texts.new('README · 场景说明')
note.write('''超市大作战 · 圣诞市集

从 Blender 顶部的场景选择菜单切换 01 生鲜集市、02 生活百货、03 双层剖面或 04 入店视角。
每一层保存在独立集合中。两层剖面使用共享集合，在各层所做的模型修改会同步显示。
在大纲视图展开「陈列 · 货架」并选择「货架」对象，可连同货物、挂牌一起移动。
单件物品使用关联副本。可按需设为单用户后单独编辑。价签数字为可编辑的文字对象。
人物动作取自游戏的行走、推车、伸手轨迹，保存的是该时刻的静态姿势。
F12 渲染当前场景。全景、顾客视角和采购近景相机可以独立选择。

货架布局和挂牌价格取自生成模型时 src/sim.js 中 fresh() 的默认方案。
本文件供美术与模型编辑使用，不会写入游戏中的实时存档。
''')
bpy.ops.wm.save_as_mainfile(filepath=str(src/'market.blend'),compress=True)
if 'preview' in sys.argv:
    for k,scene in enumerate([S,S2,S3,S4]):
        scene.render.resolution_percentage=63;scene.cycles.samples=4
        scene.render.filepath='/tmp/market-preview-%s.png'%k
        bpy.ops.render.render(scene=scene.name,write_still=True)
if 'photos' in sys.argv:
    for scene,name in [(S4,'entry'),(S3,'cutaway'),(S,'fresh'),(S2,'pantry')]:
        scene.cycles.samples=12;scene.render.image_settings.file_format='JPEG';scene.render.image_settings.quality=93
        scene.render.filepath=str(src/('market-'+name+'.jpg'))
        bpy.ops.render.render(scene=scene.name,write_still=True)
