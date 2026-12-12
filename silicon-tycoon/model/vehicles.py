"""Miniature semiconductor logistics fleet. Run with Blender -b -P vehicles.py.

Each asset faces +X and sits on the XY plane. One vertex-painted mesh and
material per vehicle keep draw calls low for the moving traffic in the game.
"""
from pathlib import Path
from math import sin, cos, tau
from functools import lru_cache
import bpy, json, struct

here = Path(__file__).resolve().parent
out = here.parent / 'public' / 'models'
out.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0

@lru_cache(None)
def rgb(hexcode):
    srgb = [int(hexcode[i:i+2], 16)/255 for i in (0,2,4)]
    return tuple(c/12.92 if c<=0.04045 else ((c+.055)/1.055)**2.4 for c in srgb) + (1.,)

paint = bpy.data.materials.new('Fleet • industrial enamel')
paint.use_nodes = True
paint.use_backface_culling = True
nodes = paint.node_tree.nodes
pbr = nodes.get('Principled BSDF')
pbr.inputs['Metallic'].default_value = 0.08
pbr.inputs['Roughness'].default_value = .49
col = nodes.new('ShaderNodeVertexColor')
col.layer_name = 'Paint'
col.location = (-320, 170)
paint.node_tree.links.new(col.outputs['Color'], pbr.inputs['Base Color'])

WHITE='f4faff'; ICE='cddfe9'; GREY='8ba5b6'; BLUEBLACK='193449'; STEEL='526877'
WHEEL='111f31'; WINDOW='104165'; GLINT='4091b3'; AMBER='ffb42d'; RED='ed3727'
AQUA='05c5df'; TEAL='0088a4'; ORANGE='fc6c25'; RUST='cc421c'; CORAL='ff9540'
BLUE='126be5'; LIGHTBLUE='42a6ff'; DARKBLUE='1052b9'; YELLOW='ffbf1e'
SIDE = (-1,1)
verts=[]; faces=[]; colors=[]
models=[]

def lathe(sections, color):
    """Bridge convex rings with the same winding, bottom to top."""
    off = len(verts)
    n = len(sections[0])
    for i,ring in enumerate(sections):
        verts.extend(ring)
        colors.extend([rgb(color)]*n)
        if not i:
            faces.append(tuple(reversed(range(off,off+n))))
        else:
            for j in range(n):
                a = off+j; b = off+(j+1)%n
                faces.append((a-n,b-n,b,a))
        off+=n
    faces.append(tuple(range(off-n,off)))

def body(color,*levels):
    # Each horizontal slice = (z, x_min, x_max, width, xy bevel)
    rings=[]
    for z,x,X,w,k in levels:
        r=w*.5
        rings.append([(a,b,z) for a,b in (
            (x+k,-r),(X-k,-r),(X,-r+k),(X,r-k),
            (X-k,r),(x+k,r),(x,r-k),(x,-r+k))])
    lathe(rings,color)

def box(x,y,z,w,d,h,c,k=0):
    a=x-w/2; b=x+w/2; l=y-d/2; r=y+d/2; t=z-h/2; u=z+h/2
    if k:
        start = len(verts)
        k=min(k,w*.45,d*.45,h*.45)
        body(c,(t,a+k,b-k,d-2*k,k*.25),(t+k,a,b,d,k),
             (u-k,a,b,d,k),(u,a+k,b-k,d-2*k,k*.25))
        for i in range(start,len(verts)):
            px,py,pz=verts[i]
            verts[i]=(px,py+y,pz)
    else:
        lathe([[(a,l,q),(b,l,q),(b,r,q),(a,r,q)] for q in (t,u)],c)

def disc(x,y,z,radius,depth,color,n=12):
    lathe([[(x+radius*cos(tau*i/n),j,z-radius*sin(tau*i/n)) for i in range(n)]
           for j in (y-depth/2,y+depth/2)],color)

def axle(x,wd,r):
    for side in SIDE:
        y=side*wd/2
        disc(x,y-side*r*.46,r,r,r*.92,WHEEL)
        disc(x,y,r,r*.57,.012,ICE)
        disc(x,y+side*.009,r,r*.32,.011,STEEL,8)
        disc(x,y+side*.015,r,r*.15,.009,GREY,6)

def cab(nose, width, trim):
    tail=nose-.685
    box(nose-.35,0,.334,.679,width,.325,WHITE,.044)
    box(nose-.352,0,.483,.675,width+.006,.091,trim,.016)
    body(WINDOW,(.527,tail+.026,nose-.012,width-.022,.057),
                (.768,tail+.026,nose-.079,width-.060,.052))
    body(WHITE,(.755,tail+.006,nose-.046,width-.008,.044),
               (.801,tail+.020,nose-.060,width-.021,.042),
               (.827,tail+.036,nose-.097,width-.071,.049))
    body(WHITE,(.822,tail+.052,nose-.176,width-.14,.049),
               (.984,tail+.052,tail+.172,width-.18,.048))
    box(nose-.087,0,.784,.098,width-.019,.025,STEEL)
    box(nose-.042,0,.177,.115,width-.015,.078,BLUEBLACK,.017)
    box(nose-.008,0,.329,.039,width*.5,.184,BLUEBLACK,.016)
    for z in (.282,.335,.39):
        box(nose+.014,0,z,.006,width*.457,.015,GREY)
    for s in SIDE:
        edge=s*width/2
        box(tail+.09,edge*.948,.649,.133,.041,.277,WHITE)
        box(tail+.179,edge,.451,.056,.017,.022,BLUEBLACK)
        box(nose-.127,edge,.611,.081,.088,.026,BLUEBLACK)
        box(nose-.120,edge+s*.049,.635,.067,.048,.127,BLUEBLACK,.012)
        box(nose-.008,edge*.697,.31,.035,.109,.063,'fff8c2')
        box(nose-.008,edge*.82,.310,.033,.026,.063,AMBER)
        box(nose-.156,edge*.856,.813,.06,.051,.033,AMBER)
        box(nose-.587,edge,.201,.132,.029,.043,GREY)
    box(nose+.018,0,.388,.009,.066,.042,WHITE)

def rear(x,w):
    box(x,0,.18,.048,w,.071,STEEL)
    for s in SIDE:
        box(x-.025,s*w*.383,.186,.012,.115,.037,RED)
        box(x-.025,s*w*.26,.186,.012,.053,.037,AMBER)

def chip(x,y,z,scale,s):
    # orientation +1 horizontal on roof, otherwise projected onto the sides
    def panel(u,v,a,b,col,d):
        if s:
            box(x+u*scale,y+s*d,z+v*scale,a*scale,.007,b*scale,col)
        else:
            box(x+u*scale,y+v*scale,z+d,a*scale,b*scale,.007,col)
    panel(0,0,1,1,WHITE,.003)
    panel(0,0,.6,.6,TEAL,.008)
    for q in (-.31,0,.31):
        for sign in SIDE:
            panel(q,sign*.60,.141,.204,WHITE,.003)
            panel(sign*.60,q,.204,.141,WHITE,.003)

def truck():
    box(0,0,.192,2.27,.606,.158,BLUEBLACK,.019)
    cab(1.155,.765,AQUA)
    box(-.377,0,.254,1.58,.854,.095,GREY,.016)
    box(-.375,0,.677,1.564,.855,.799,AQUA,.035)
    box(-.375,0,1.056,1.577,.866,.061,WHITE,.019)
    for s in SIDE:
        y=s*.429
        box(-.375,y,.376,1.544,.009,.127,TEAL)
        box(-.375,y,.460,1.547,.011,.031,WHITE)
        for x in (-1.129,.379):
            box(x,y,.652,.045,.021,.766,ICE)
        chip(-.435,y,.745,.316,s)
        for i in range(2):
            box(-.828,y,.713+i*.071,.22-i*.042,.014,.027,WHITE)
        box(-1.157,s*.197,.656,.02,.375,.704,ICE)
        box(-1.169,s*.103,.656,.012,.019,.663,STEEL)
        box(.013,s*.331,.203,.347,.106,.118,ICE,.019)
    box(-.37,0,1.087,.486,.486,.015,AQUA,.006)
    chip(-.37,0,1.093,.27,0)
    rear(-1.139,.839)
    for x in (-.819,.835):
        axle(x,.826,.175)

def semi():
    box(.934,0,.195,1.544,.61,.16,BLUEBLACK,.017)
    cab(1.705,.778,ORANGE)
    box(-.409,0,.325,2.59,.851,.104,STEEL,.018)
    box(-.411,0,.755,2.553,.817,.785,RUST,.014)
    for i in range(21):
        x=-1.609+i*.12
        box(x,0,.757,.071,.854,.742,ORANGE)
        box(x,0,1.150,.073,.803,.014,ORANGE)
    for s in SIDE:
        for end in (-1.662,.838):
            box(end,s*.412,.756,.073,.056,.797,CORAL)
        for z in (.384,1.133):
            box(-.411,s*.418,z,2.55,.044,.054,ORANGE)
        box(-1.694,s*.198,.749,.018,.388,.708,ORANGE)
        for i in (.088,.306):
            box(-1.710,s*i,.748,.017,.025,.682,ICE)
        for i in range(6):
            box(-1.613+.469*i,s*.428,.325,.092,.012,.032,AMBER)
        box(.847,s*.32,.218,.214,.131,.118,ICE,.012)
        box(.093,s*.291,.21,.086,.052,.152,STEEL)
        for z in (.163,.228):
            box(-.400,s*.354,z,.911,.038,.042,GREY)
    rear(-1.691,.83)
    box(-1.298,0,.225,.761,.698,.135,BLUEBLACK)
    for x in (-1.51,-1.162,.528,1.402):
        axle(x,.845,.168)

def car():
    body(DARKBLUE,(.084,-.627,.624,.536,.046),(.172,-.681,.687,.612,.069),
         (.219,-.681,.687,.612,.069))
    body(BLUE,(.209,-.681,.687,.614,.069),(.301,-.64,.575,.584,.084),
         (.328,-.61,.349,.564,.069))
    body(WINDOW,(.324,-.567,.367,.555,.049),(.48,-.39,.161,.466,.051))
    body(BLUE,(.471,-.413,.181,.48,.052),(.517,-.357,.135,.44,.055))
    box(-.114,0,.518,.335,.332,.011,WINDOW,.005)
    box(.681,0,.185,.021,.346,.093,BLUEBLACK,.009)
    box(.693,0,.186,.008,.113,.033,WHITE)
    for s in SIDE:
        box(-.103,s*.252,.403,.042,.037,.154,BLUEBLACK)
        box(.255,s*.296,.356,.079,.069,.047,LIGHTBLUE,.011)
        box(.658,s*.194,.238,.048,.117,.055,'fffbd4')
        box(-.667,s*.182,.228,.029,.149,.066,RED)
        box(-.071,s*.308,.269,.07,.012,.016,ICE)
        box(-.344,s*.308,.269,.067,.012,.016,ICE)
        box(-.029,s*.304,.14,.608,.029,.037,BLUEBLACK)
    for x in (-.435,.441):
        axle(x,.605,.135)

def van():
    box(0,0,.18,1.503,.562,.144,BLUEBLACK,.019)
    box(0,0,.294,1.587,.642,.243,WHITE,.041)
    box(-.259,0,.51,1.074,.636,.427,WHITE,.03)
    box(-.021,0,.331,1.529,.651,.108,YELLOW,.013)
    body(WINDOW,(.41,.175,.683,.611,.045),(.685,.167,.434,.573,.037))
    box(.319,0,.691,.291,.606,.059,WHITE,.019)
    box(.78,0,.308,.037,.32,.113,BLUEBLACK,.011)
    box(.758,0,.184,.085,.627,.064,STEEL,.012)
    for s in SIDE:
        box(-.32,s*.323,.521,.87,.013,.177,YELLOW)
        for x in (-.614,-.522,-.43):
            box(x,s*.334,.518,.044,.011,.13,BLUEBLACK)
        box(.24,s*.322,.381,.065,.016,.029,STEEL)
        box(.507,s*.33,.491,.069,.072,.062,BLUEBLACK,.015)
        box(.785,s*.219,.339,.029,.112,.058,'fff8d2')
        box(-.789,s*.241,.344,.024,.074,.136,RED)
        box(-.792,s*.128,.52,.022,.219,.174,WINDOW)
        box(-.114,s*.115,.775,1.186,.038,.044,ORANGE)
    for x in (-.59,.283):
        box(x,0,.733,.06,.675,.039,BLUEBLACK)
    for i in range(8):
        box(-.632+.147*i,0,.771,.035,.218,.031,GREY)
    for x in (-.524,.516):
        axle(x,.65,.153)

def export(build,dimensions):
    verts.clear(); faces.clear(); colors.clear()
    build()
    name=build.__name__
    # Include the tips of the mirrors and bumpers in the lane envelope.
    lo=tuple(map(min,zip(*verts)))
    hi=tuple(map(max,zip(*verts)))
    verts[:]=[tuple(((v[i]-lo[i])/(hi[i]-lo[i])-(.5 if i<2 else 0))*dimensions[i]
                    for i in range(3)) for v in verts]
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.validate()
    mesh.update()
    layer=mesh.color_attributes.new(name='Paint', type='FLOAT_COLOR', domain='POINT')
    layer.data.foreach_set('color',[c for color in colors for c in color])
    mesh.materials.append(paint)
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.scene.collection.objects.link(obj)
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active=obj
    file=out/f'{name}.glb'
    bpy.ops.export_scene.gltf(filepath=str(file), export_format='GLB', use_selection=True,
                              export_yup=True, export_animations=False, export_vertex_color='MATERIAL')
    data=file.read_bytes()
    objdata=json.loads(data[20:20+struct.unpack_from('<I',data,12)[0]])
    prim=objdata['meshes'][0]['primitives']
    assert len(prim)==1 and 'COLOR_0' in prim[0]['attributes']
    triangles=objdata['accessors'][prim[0]['indices']]['count']//3
    assert triangles<6000
    print(f'{name}: {triangles} triangles, {tuple(round(d,3) for d in obj.dimensions)}, {len(data)} bytes')
    models.append(obj)

export(truck,(2.35,.88,1.08))
export(semi,(3.45,.9,1.17))
export(car,(1.38,.65,.5))
export(van,(1.6,.72,.78))
for vehicle,position in zip(models,[(-.48,0,0),(-.25,1.55,0),(1.13,-1.5,0),(-1.08,-1.5,0)]):
    vehicle.location=position
    vehicle.select_set(False)
from mathutils import Vector
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        view=area.spaces.active
        view.shading.color_type='VERTEX'
        view.region_3d.view_distance=7.5
        view.region_3d.view_rotation=Vector((-.62,.80,-.78)).to_track_quat('-Z','Y')
        view.region_3d.view_perspective='ORTHO'
        view.overlay.show_overlays=False
bpy.ops.wm.save_as_mainfile(filepath=str(here/'vehicles.blend'))
