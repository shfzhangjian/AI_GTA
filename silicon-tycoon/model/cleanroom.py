"""Produce the Fab 01 cutaway from the shared fab geometry library.
Rebuild using Blender --background --python model/cleanroom.py.
"""
import runpy
from pathlib import Path
library=runpy.run_path(str(Path(__file__).with_name("fab.py")))
globals().update({k:v for k,v in library.items() if not k.startswith('_')})

def ellipse(m,x,y,z,w,d,h,n=14,k=8):
    vs=[]; fs=[]
    for i in range(k+1):
        u=pi*i/k
        a=max(.0001,sin(u))
        for j in range(n):
            t=tau*j/n
            vs.append((x+w*cos(t)*a,y+d*sin(t)*a,z-h*cos(u)))
            if i>0:
                p=(i-1)*n
                fs.append((p+j,p+(j+1)%n,p+n+(j+1)%n,p+n+j))
    add(m,vs,fs,True)
def worker(x,y,r,arm=0):
    # Hood, goggles, face covering, gloves, overshoes, and antistatic coverall.
    def p(u,v,t): return (x+u*cos(r)-v*sin(r),y+u*sin(r)+v*cos(r),.351+t)
    for s in (-1,1):
        f=.129*s
        v=.068*s
        B('teal',*p(f,v-.042,.063),.205,.333,.114,.043,r)
        pipe('white',.107,[p(f,v,.113),p(f,v,.348),p(.097*s,0,.672)])
        ellipse('bone',*p(f,v,.175),.118,.119,.127)
        ellipse('pearl',*p(.21*s,0,.908),.113,.133,.132)
        q=p(s*.265,-.061,.724)
        hand=p(s*.182,-.307,.839+(arm if s>0 else 0))
        pipe('pearl',.093,[p(.21*s,0,.914),q,hand],.126)
        ellipse('sky',*hand,.082,.084,.081)
    turn('pearl',x,y,[(.883,.162),(.916,.225),(1.108,.206),(1.25,.24),(1.307,.214),(1.387,.123)],14)
    cyl('bone',x,y,1.089,.218,.047,14)
    B('blue',*p(.083,-.214,.846),.104,.028,.128,.008,r)
    B('bone',*p(.016,-.22,.866),.017,.023,.343,.006,r)
    ellipse('pearl',*p(0,0,1.191),.231,.213,.255)
    B('steel',*p(0,-.172,1.206),.407,.125,.179,.052,r)
    B('glass',*p(0,-.209,1.209),.377,.094,.143,.033,r)
    B('pane',*p(-.073,-.253,1.249),.163,.012,.036,.005,r)
    B('white',*p(0,-.173,1.081),.291,.119,.121,.048,r)
    if arm==0:
        B('dark',*p(0,-.344,.86),.334,.096,.287,.023,r)
        B('aqua',*p(0,-.29,.881),.273,.019,.222,.009,r)

def wafer(x,y,z,r):
    cyl('steel',x,y,z-.029,r,.061,48)
    cyl('silver',x,y,z+.005,r*.995,.03,48)
    cyl('pv',x,y,z+.024,r*.955,.012,48)
    colors=['lightblue','sky','aqua','lightblue','blue','cobalt','ir5','ir4','ir3','ir2','ir1','yellow','sky']
    for i in range(-6,7):
        for j in range(-6,7):
            if (abs(i)+.43)**2+(abs(j)+.43)**2>6.48**2:continue
            k=round(i*.41+j*.713)+6
            v=.147*r
            B(colors[k%len(colors)],x+v*i,y+v*j,z+.035,v*.91,v*.91,.012)
def pod(x,y,z):
    # Sealed front-opening wafer cassette.
    B('steel',x,y,z+.036,.637,.563,.072,.018)
    B('tangerine',x,y,z+.29,.561,.509,.511,.071)
    B('orange',x,y-.225,z+.275,.474,.122,.442,.046)
    B('honey',x,y-.278,z+.279,.371,.039,.341,.021)
    B('white',x,y-.312,z+.313,.241,.021,.107)
    B('ink',x,y-.328,z+.314,.167,.011,.05)
    B('dark',x,y,z+.559,.348,.251,.061,.013)
    for s in (-1,1):
        B('yellow',x+s*.282,y,z+.344,.073,.237,.127,.022)
        for i in range(3): B('orange',x+s*.277,y,z+.115+i*.044,.021,.32,.019)
def screen(x,y,z,s=1):
    B('dark',x,y,z,.644*s,.093*s,.482*s,.024*s)
    B('glass',x,y-.049*s,z,.552*s,.027*s,.382*s)
    B('aqua',x,y-.067*s,z+.121*s,.482*s,.013,.057*s)
    for i in range(4):
        B('sky',x-.133*s,y-.069*s,z+(.047-i*.054)*s,.201*s,.012,.023*s)
        B('aqua',x+(.106+i*.041)*s,y-.071*s,z-(.079-i*.015)*s,.025*s,.012,(.095+i*.039)*s)
def lamp(x,y,z):
    cyl('steel',x,y,z+.109,.037,.251,10)
    cyl('ink',x,y,z+.343,.075,.303,12)
    for i,m in enumerate(['scarlet','tangerine','mint']):cyl(m,x,y,z+.248+i*.12,.077,.098,12)
    cyl('white',x,y,z+.553,.071,.033,12)

def plinth():
    B('dark',0,0,.153,13.597,8.395,.306,.093)
    B('teal',0,0,.208,13.584,8.386,.047,.021)
    B('grey',0,0,.293,13.541,8.335,.091,.027)
    for i in range(16):
        for j in range(10):
            B('tile' if (i+j)%3 else 'tileB',.843*(i-7.5),.83*(j-4.5),.337,.834,.819,.023,.006)
    for side in (-1,1):
        B('yellow',.029,-1.26+side*.554,.351,12.81,.075,.017)
        B('steel',.029,-1.26+side*.611,.351,12.806,.033,.019)
    for i in range(10):
        for s in (-1,1):
            B('pearl',-5.968+i*1.323,-1.26+.077*s,.351,.262,.055,.013,0,-s*.68)
    for x in (-3.723,1.229):
        for i in range(10):
            B('yellow',x+i*.135,-3.859,.351,.09,.256,.017,0,-.566)
    # Perforated plenum vents at floor level.
    for x in (-5.955,-5.113,-2.598,-1.755,5.97):
        y=-3.732
        B('zinc',x,y,.358,.676,.483,.015)
        for i in range(6):
            B('steel',x,y-.156+i*.062,.369,.535,.033,.012)
    # Back and side walls.
    B('bone',0,3.992,2.189,13.553,.352,3.77,.042)
    B('bone',-6.591,-.027,2.189,.352,8.277,3.77,.042)
    for i in range(9):
        x=-5.607+i*1.443
        B('white',x,3.798,2.216,1.426,.082,3.673,.018)
    for i in range(5):
        B('white',-6.392,-3.313+i*1.591,2.216,.082,1.568,3.673,.018)
    for z,h,m in ((.542,.304,'steel'),(.754,.133,'teal'),(2.974,.165,'aqua'),(3.994,.147,'steel')):
        B(m,.134,3.729,z,13.134,.101,h,.021)
        B(m,-6.312,-.196,z,.105,7.837,h,.021)
    B('pearl',0,3.886,4.104,13.558,.596,.125,.028)
    B('pearl',-6.473,-.214,4.104,.602,7.883,.125,.028)
    B('steel',-6.517,-4.097,2.201,.479,.142,3.738,.023)
    B('steel',6.705,3.902,2.201,.143,.537,3.738,.023)
    for i in range(5):
        window(-4.998+i*2.545,3.673,2.151,2.26,1.298,3,False,'pane','silver')
    window(-6.258,-2.77,2.019,2.274,1.447,3,True,'pane','silver')
    # Slim overhead linear LED armatures, standing off the structural wall.
    for i in range(4):
        x=-5.013+3.335*i
        for u in (-1,1):
            B('steel',x+1.027*u,3.397,4.004,.097,1.04,.09)
        B('grey',x,2.834,4.01,2.81,.312,.143,.022)
        B('sky',x,2.752,4.025,2.66,.204,.102,.029)
        B('led',x,2.744,4.057,2.518,.151,.093,.029)
    for i in range(2):
        y=-2.106+3.315*i
        B('grey',-5.807,y,4.031,.291,2.909,.149,.033)
        B('led',-5.739,y,4.056,.194,2.714,.105,.028)
        for s in (-1,1): B('steel',-6.082,y+1.125*s,4.004,.703,.081,.093)
    for u in (-.962,.962): B('steel',u,2.794,3.844,.059,.061,.318)
    B('ink',0,2.798,3.593,2.65,.127,.518,.044)
    label('FAB 01','pearl',.164,2.716,3.596,1.719,.306)
    for i in range(3):B('aqua',-.944,2.707,3.49+.106*i,.312,.031,.064)

def litho():
    x=-4.333
    B('dark',x,1.533,.533,3.574,3.358,.359,.071)
    B('white',x,1.476,1.624,3.565,3.383,2.071,.066)
    B('teal',x,1.476,2.43,3.61,3.408,.382,.034)
    B('white',x,1.476,2.86,3.59,3.404,.571,.051)
    B('pearl',x,1.476,3.123,3.641,3.463,.124,.031)
    for i in range(3):
        u=x+(i-1)*1.087
        B('roof',u,1.635,3.199,.902,2.702,.073,.024)
        B('bone',u,1.638,3.245,.824,2.627,.068,.032)
        for j in range(9):
            B('steel',u,.646+j*.073,3.283,.601,.034,.011)
        for y in (1.688,2.478): fan(u,y,3.278,.658)
    # Two rear air handling pipes.
    for i in range(2):
        y=1.846+i*.769
        B('steel',-2.56,y,1.437,.025,.653,1.334)
        for j in range(9):
            B('zinc',-2.531,y,.83+j*.14,.06,.602,.059)
    B('glass',x,-.23,1.776,3.246,.061,.756,.035)
    for i in range(3):
        u=x+(i-1)*1.016
        B('bone',u,-.233,.876,.934,.1,.993,.016)
        B('dark',u,-.34,1.344,.93,.677,.133,.028)
        B('teal',u,-.33,1.266,.936,.644,.071,.017)
        B('pane',u,-.269,1.864,.897,.035,.349)
        B('sky',u,-.287,2.011,.738,.018,.041)
        B('steel',u,-.304,.797,.62,.033,.083)
        if i!=1: pod(u,-.375,1.411)
        else: wafer(u,-.387,1.436,.308)
    label('LITHO','ink',x,-.242,2.866,1.932,.334)
    for i in range(3):
        B('aqua',x+1.371,-.242,2.757+i*.108,.373,.049,.066)
    B('white',-2.32,.577,1.416,.541,1.457,2.128,.051)
    B('aqua',-2.32,.577,2.235,.55,1.463,.246,.033)
    screen(-2.393,-.237,1.773,1.052)
    B('steel',-2.397,-.283,1.459,.57,.327,.063,.01)
    B('ink',-2.384,-.309,1.497,.483,.219,.022)
    lamp(-2.378,.039,2.478)

def etch():
    x=.061
    B('dark',x,2.031,.472,3.09,2.679,.239,.044)
    B('zinc',x,2.012,.978,3.032,2.686,.913,.058)
    B('teal',x,2.027,1.395,3.113,2.691,.294,.046)
    for u in (-.978,.061,1.097):
        B('white',u,.678,.924,.956,.059,.738,.023)
        for i in range(5): B('grey',u,.632,.784+.083*i,.636,.047,.031)
    B('silver',x,2.033,1.576,3.138,2.758,.121,.031)
    # Plasma chamber barrels with lid bolts and transfer chamber.
    for u in (-.678,.807):
        for v in (1.443,2.729):
            cyl('dark',u,v,1.682,.591,.091,24)
            turn('silver',u,v,[(1.716,.544),(1.815,.548),(1.976,.455),(2.282,.459),(2.382,.535),(2.474,.533)],24)
            cyl('teal',u,v,2.084,.461,.237,24)
            cyl('dark',u,v,2.508,.512,.061,24)
            cyl('bone',u,v,2.559,.493,.051,24)
            cyl('steel',u,v,2.594,.361,.024,24)
            cyl('glass',u,v,2.609,.286,.041,24)
            for j in range(10):
                a=tau*j/10
                cyl('zinc',u+.433*cos(a),v+.433*sin(a),2.603,.031,.054,6)
            pipe('silver',.128,[(u,v,1.931),(.061,v,1.931)])
        pipe('zinc',.1,[(u,1.443,2.025),(u,2.729,2.025)])
    for i in range(2):
        z=1.826+i*.263
        pipe('teal' if i==1 else 'zinc',.078,[(-.69,1.223,z),(-.69,.586,z),(.807,.586,z),(.807,1.223,z)],.152)
    B('dark',.103,.465,1.84,.084,.095,.753)
    screen(.103,.414,2.067,.81)

def aligner():
    x=4.145
    B('steel',x,2.127,.459,3.508,2.799,.215,.035)
    B('white',x,2.127,.918,3.521,2.804,.823,.049)
    B('aqua',x,2.127,1.304,3.561,2.839,.127,.021)
    B('dark',x,2.127,1.41,3.548,2.803,.103,.023)
    B('teal',x,2.83,1.978,3.567,1.242,1.577,.062)
    B('pearl',x,2.806,2.763,3.583,1.316,.172,.021)
    for i in range(3):
        u=x+1.132*(i-1)
        B('glass',u,2.179,1.96,1.031,.086,.883,.025)
        B('white',u,2.113,2.387,1.038,.116,.073)
        B('sky',u,2.113,2.229,.83,.088,.043)
        B('zinc',u,.707,.933,1.038,.046,.583,.027)
        B('white',u,.675,.934,.982,.047,.541,.021)
        B('steel',u,.633,1.064,.372,.041,.048)
        hatch(u,2.805,2.813)
        cyl('silver',u,1.361,1.537,.521,.138,24)
        if i<2: wafer(u,1.361,1.618,.446)
        else:pod(u,1.361,1.623)
    for i in range(11):
        B('zinc',5.944,2.795,1.674+.079*i,.044,.894,.039)
    B('steel',2.405,.666,1.464,.089,.133,.921)
    screen(2.514,.626,1.791,.891)
    lamp(5.753,2.477,2.842)

def robot():
    # Wafer handler and inspection bench.
    x,y=3.635,-2.941
    B('dark',x,y,.506,4.495,1.729,.304,.072)
    B('teal',x,y,.966,4.593,1.802,.844,.071)
    B('white',x,y,1.293,4.676,1.883,.198,.034)
    B('steel',x,y,1.412,4.594,1.825,.089,.027)
    for i in range(5):
        u=1.862+.889*i
        B('white' if i%2==0 else 'bone',u,-3.847,.901,.815,.041,.527,.019)
        B('steel',u,-3.868,1.059,.318,.029,.059)
    for i in range(6):B('dark',5.927,y,.741+.066*i,.036,.944,.038)
    for i in (0,1):
        u=2.24+i*2.853
        cyl('dark',u,y,1.487,.716,.088,32)
        cyl('aqua',u,y,1.53,.671,.048,32)
        cyl('silver',u,y,1.567,.621,.047,32)
        cyl('ink',u,y,1.591,.553,.029,32)
        if i==1:wafer(u,y,1.627,.534)
    cyl('bone',x,y,1.578,.459,.261,24)
    cyl('teal',x,y,1.745,.408,.158,24)
    turn('pearl',x,y,[(1.812,.341),(1.962,.337),(2.121,.213)],20)
    # Articulated links and rotary joints.
    joints=[(x,y,2.135),(4.158,y,2.934),(2.235,y,2.708)]
    for k,(a,b) in enumerate(zip(joints,joints[1:])):
        pipe('pearl',.196-k*.059,[a,b],n=16)
        pipe('teal',.049,[(a[0],y-.155+k*.041,a[2]),(b[0],y-.155+k*.041,b[2])],n=12)
    for i,(u,v,z) in enumerate(joints):
        r=.267-.049*i
        pipe('steel',r,[(u,v-.227,z),(u,v+.227,z)],n=20)
        pipe('white',r*.813,[(u,v-.261,z),(u,v-.211,z)],n=20)
        pipe('teal',r*.577,[(u,v-.286,z),(u,v-.251,z)],n=20)
    cyl('silver',2.235,y,2.44,.121,.413,16)
    cyl('ink',2.235,y,2.258,.235,.134,16)
    cyl('aqua',2.235,y,2.221,.249,.034,16)
    wafer(2.235,y,2.138,.543)
    pipe('dark',.043,[(4.122,y+.221,2.942),(3.966,y+.221,3.257),(3.165,y+.221,3.172),(2.835,y+.221,2.787)],.218)
def rack():
    x=-4.48
    y=-2.699
    B('dark',x,y,.478,2.968,1.354,.253,.04)
    B('white',x,y,.861,2.931,1.341,.602,.052)
    B('teal',x,y,1.139,2.972,1.363,.145,.024)
    B('dark',x,y,1.206,2.896,1.261,.048)
    for i in range(12):
        u=x+(i-5.5)*.228
        pipe('silver',.064,[(u,y-.509,1.251),(u,y+.506,1.251)],n=10)
    for i in range(3):
        u=x+(i-1)*.933
        B('zinc',u,y-.695,.834,.8,.048,.361,.018)
        for j in range(3):B('steel',u,y-.723,.736+j*.089,.497,.014,.037)
        if i!=0:pod(u,y,1.309)
    for s in (-1,1): B('white',x,y+.568*s,1.294,2.942,.089,.144,.023)
    lamp(-5.839,-2.19,1.346)

def finish():
    collection=bpy.data.collections.new('Fab 01 • cleanroom')
    bpy.context.scene.collection.children.link(collection)
    groups=defaultdict(list)
    for key,(vs,fs,sm) in meshdata.items():
        group='Enamel'
        if key in ('silver','zinc','steel'): group='Chrome'
        if key.startswith('ir') or key in ('sky','lightblue','blue','pv','glass','pane'): group='Glass'
        if key.startswith('tile'): group='Floor'
        groups[group].append((key,vs,fs,sm))
    tris=0; bounds=[[],[],[]]
    for group,layers in groups.items():
        vertices=[];indices=[];flags=[];colors=[]
        for key,vs,fs,sm in layers:
            idx=len(vertices)
            vertices.extend(vs)
            for p in vs:
                for i in range(3):bounds[i].append(p[i])
            indices.extend(tuple(idx+k for k in f) for f in fs)
            flags.extend(sm)
            colors.extend(list(materials[key].diffuse_color)*len(vs))
            tris+=sum(len(f)-2 for f in fs)
        mesh=bpy.data.meshes.new(group)
        mesh.from_pydata(vertices,[],indices)
        mesh.polygons.foreach_set('use_smooth',flags)
        attr=mesh.color_attributes.new(name='Color',type='BYTE_COLOR',domain='POINT')
        attr.data.foreach_set('color',colors)
        mesh.color_attributes.active_color=attr
        mat=materials['pearl'].copy()
        mat.name='Cleanroom '+group
        bsdf=mat.node_tree.nodes.get('Principled BSDF')
        bsdf.inputs['Roughness'].default_value={'Enamel':.57,'Glass':.255,'Chrome':.42,'Floor':.302}[group]
        bsdf.inputs['Metallic'].default_value={'Enamel':.04,'Glass':.125,'Chrome':.215,'Floor':.065}[group]
        shade=mat.node_tree.nodes.new('ShaderNodeVertexColor')
        shade.layer_name='Color'
        shade.location=(-396,0)
        mat.node_tree.links.new(shade.outputs[0],bsdf.inputs['Base Color'])
        mesh.materials.append(mat)
        mesh.update()
        o=bpy.data.objects.new(mesh.name,mesh)
        collection.objects.link(o)
        o.select_set(True)
        bpy.context.view_layer.objects.active=o
    print('Cleanroom',tris,'triangles',[(min(t),max(t)) for t in bounds],flush=True)
    assert min(bounds[2])>=-.0001 and max(map(abs,bounds[0]))<=6.8 and max(map(abs,bounds[1]))<=4.2 and max(bounds[2])<=4.5
    bpy.ops.export_scene.gltf(filepath=str(OUT.parent/'public/models/cleanroom.glb'),export_format='GLB',use_selection=True,export_yup=True,export_vertex_color='ACTIVE',export_texcoords=False,export_cameras=False,export_lights=False)
    bpy.ops.object.select_all(action='DESELECT')
    scene=bpy.context.scene
    scene.view_settings.view_transform='Standard'
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            vp=area.spaces.active
            vp.shading.color_type='VERTEX'
            vp.shading.show_cavity=True
            vp.shading.cavity_type='BOTH'
            vp.overlay.show_overlays=False
            vp.region_3d.view_rotation=Vector((.55,-.84,.76)).to_track_quat('Z','Y')
            vp.region_3d.view_location=(0,0,1.68)
            vp.region_3d.view_distance=14
            vp.region_3d.view_perspective='ORTHO'
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'cleanroom.blend'),compress=True)

if __name__=='__main__':
    for key,h in {'ir1':'FF9941','ir2':'F6508D','ir3':'CA31C8','ir4':'9654E5','ir5':'5856DD','led':'F7FFFF','mint':'32FF95','tile':'B9D6ED','tileB':'B2CFE9'}.items():
        m=materials['pearl'].copy()
        m.diffuse_color=(*(linear(h[i:i+2]) for i in (0,2,4)),1)
        materials[key]=m
    plinth()
    litho()
    etch()
    aligner()
    robot()
    rack()
    worker(-1.77,-.087,-.651,.115)
    worker(.474,-2.823,.955,.134)
    worker(4.742,.109,-.425)
    finish()
