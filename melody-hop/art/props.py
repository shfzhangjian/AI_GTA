"""Star Candy Run: make the six original game props using Blender.
Run with blender -b --factory-startup --python props.py
"""
from math import sin, cos, pi
from pathlib import Path
from collections import defaultdict
import bpy
from mathutils import Vector as V, Euler

HERE = Path(__file__).resolve().parent
TAU = 2 * pi
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0

def rgb(h):
    def linear(c):
        c /= 255
        return c / 12.92 if c <= 0.04045 else ((c + .055) / 1.055) ** 2.4
    return tuple(linear(c) for c in bytes.fromhex(h)) + (1,)

def material(name, h, rough=.32, metal=0):
    mat = bpy.data.materials.new(name)
    mat.use_backface_culling = True
    mat.diffuse_color = rgb(h)
    n = mat.node_tree.nodes["Principled BSDF"]
    n.inputs["Base Color"].default_value = rgb(h)
    n.inputs["Roughness"].default_value = rough
    n.inputs["Metallic"].default_value = metal
    return mat

white = material("Sugar", "FFFDFA", .3)
glint = material("Shine", "FFFFFF", .2)
cream = material("Vanilla", "FFF0C6")
lemon = material("Lemon", "FFE042", .24, .04)
gold = material("Honey", "FFAF21", .26, .1)
ink = material("Black cherry", "321435", .27)
berry = material("Strawberry", "FE477A", .24)
pink = material("Rose icing", "FF92B1")
blush = material("Blush", "FF7884")
red = material("Cherry", "EB204B")
coral = material("Sorbet", "FF6566")
mint = material("Mint", "31E8D0")
teal = material("Lagoon", "0AB5B6")
lime = material("Pistachio", "74D548")
green = material("Basil", "2DB569")
cacao = material("Caramel", "BC5638")
brown = material("Toffee", "DA7439")
peach = material("Peach", "FFB56B")
grape = material("Grape", "5324AF", .3)
iris = material("Iris", "793FE8", .24)
lilac = material("Lavender", "C196FF")
plum = material("Mulberry", "38136B")
violet = material("Blackcurrant", "502089", .4)
mouth = material("Licorice", "280E44")
pupil = material("Midnight", "1F0734", .25)

batches = defaultdict(lambda: ([], []))
roots = []

def mesh(mat, verts, faces):
    vv, ff = batches[mat]
    n = len(vv)
    vv.extend(verts)
    ff.extend(tuple(n + i for i in f) for f in faces)

def finish(name, position):
    # One mesh per material so each collectible is cheap to batch at runtime.
    root = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(root)
    root.empty_display_size = .15
    roots.append(root)
    center = V([(min(v[i] for vs, _ in batches.values() for v in vs) +
                 max(v[i] for vs, _ in batches.values() for v in vs)) / 2
                for i in range(3)])
    tris = 0
    for mat, (verts, faces) in batches.items():
        data = bpy.data.meshes.new(name + ' - ' + mat.name)
        data.from_pydata([V(v) - center for v in verts], [], faces)
        data.materials.append(mat)
        for f in data.polygons:
            f.use_smooth = True
            tris += len(f.vertices) - 2
        obj = bpy.data.objects.new(data.name, data)
        bpy.context.collection.objects.link(obj)
        obj.parent = root
    root.location = position
    print(f'{name}: {tris} triangles, {len(batches)} meshes')
    batches.clear()

def bridge(n, rings, caps=True):
    faces = [(i, j, j+n, i+n) for i in range((rings-1)*n)
             for j in [i+1 if (i+1)%n else i-n+1]]
    if caps:
        faces.extend([tuple(reversed(range(n))), tuple(range((rings-1)*n, rings*n))])
    return faces

def sphere(mat, loc, radii, seg=12, rows=8, rot=(0,0,0)):
    x,y,z = radii
    R = Euler(rot).to_matrix()
    loc = V(loc)
    vv = [loc + R @ V((x*cos(a)*sin(b), y*sin(a)*sin(b), -z*cos(b)))
          for i in range(1,rows) for b in [pi*i/rows]
          for j in range(seg) for a in [TAU*j/seg]]
    vv += [loc + R @ V((0,0,-z)), loc + R @ V((0,0,z))]
    hi, lo = len(vv)-1, len(vv)-2
    ff = bridge(seg,rows-1,False)
    for j in range(seg):
        k = (j+1) % seg
        ff.extend([(lo,k,j), (hi,lo-seg+j,lo-seg+k)])
    mesh(mat, vv, ff)

def lathe(mat, profile, n=24, origin=(0,0,0), lobes=0, amp=0):
    mesh(mat, [V(origin)+V((r*m*cos(a),r*m*sin(a),z))
               for r,z in profile for i in range(n)
               for a in [i*TAU/n] for m in [1 + amp*cos(lobes*a)]],
         bridge(n,len(profile)))

def tube(mat, points, radii, n=8):
    path = list(map(V,points))
    if isinstance(radii,(int,float)):
        radii = [radii]*len(path)
    vv = []
    prev = None
    for i,p in enumerate(path):
        axis = (path[min(i+1,len(path)-1)]-path[max(i-1,0)]).normalized()
        if prev is None:
            prev = V((0,1,0)) if abs(axis.y) < .94 else V((1,0,0))
        side = axis.cross(prev).normalized()
        prev = side.cross(axis)
        for k in range(n):
            a = TAU*k/n
            vv.append(p + (cos(a)*prev + sin(a)*side)*radii[i])
    mesh(mat,vv,bridge(n,len(path)))

def bez(points, n):
    def step(pp, t):
        while len(pp)>1:
            pp = [p.lerp(q,t) for p,q in zip(pp,pp[1:])]
        return pp[0]
    return [step(list(map(V,points)), i/n) for i in range(n+1)]

def round_poly(points, fraction=.25, n=4):
    p = list(map(V,points))
    return [q for i,pt in enumerate(p)
            for f in [fraction if isinstance(fraction,(float,int)) else fraction[i]]
            for q in bez([pt.lerp(p[i-1],f),pt,pt.lerp(p[(i+1)%len(p)],f)],n)]

def relief(mat, contour, profile, origin=(0,0,0)):
    # Front is -Y, rings are ordered from back to front.
    if sum(a[0]*b[1]-a[1]*b[0] for a,b in zip(contour,contour[1:]+contour[:1]))<0:
        contour = contour[::-1]
    vv = [V(origin)+V((s*x,-d,s*z)) for s,d in profile for x,z in contour]
    mesh(mat,vv,bridge(len(contour),len(profile)))

def star_shape(radius, ratio=.57, n=4):
    points = [(r*cos(a),r*sin(a)) for i in range(10)
              for a in [pi/2+i*pi/5] for r in [radius*(ratio if i%2 else 1)]]
    return round_poly(points,[.32,.17]*5,n)

def star():
    relief(lemon, star_shape(1.07,n=5),
           [(.31,-.29),(.72,-.252),(.9,-.202),(.97,-.137),(1,-.063),
            (1,.063),(.97,.137),(.9,.202),(.72,.252),(.31,.29)])
    for s in [-1,1]:
        sphere(ink,(s*.202,-.281,.039),(.062,.044,.103),12,8)
        sphere(glint,(s*.202-.014,-.321,.076),(.021,.009,.025),8,6)
        sphere(blush,(s*.347,-.264,-.077),(.094,.03,.052),12,6,(0,0,.25*s))
    path = bez([(-.082,-.291,-.053),(0,-.307,-.187),(.082,-.291,-.053)],8)
    tube(ink,path,.019,8)
    for pt in [path[0],path[-1]]:
        sphere(ink,pt,(.019,)*3,8,4)
    sphere(cream,(-.137,-.226,.605),(.032,.019,.086),12,6,(.06,.4,-.18))
    sphere(cream,(-.676,-.2,.165),(.067,.023,.034),10,6,(.05,-.17,-.27))
    finish('Star',(-4.1,0,1.95))

def candy():
    # Two polished candy ribbons twist into one continuous pillowed disc.
    depth = .217
    n = 26
    radial = [(.002,.215)] + [(.937*i/60,depth+.02*(1-(i/60)**2)) for i in range(1,61)]
    radial += [(.973,.198),(.993,.169),(1,.119),(1,0)]
    sections = [(berry,n//2),(white,n//2)]
    for front in (1,-1):
        start = 0
        for mat, width in sections:
            verts, faces = [], []
            for i,(r,d) in enumerate(radial):
                for j in range(width+1):
                    # Twist gently eases into a rounded rim.
                    a = (j+start)*TAU/n + 4.65*pi*min(r,.94)
                    puff = .024*max(0,sin(pi*j/width))**.75*min(1,r*12,d*7)
                    verts.append((r*cos(a),-front*(d+puff),r*sin(a)))
                    if i and j:
                        b=len(verts)-1
                        face = (b-width-2,b-1,b,b-width-1)
                        faces.append(face if front>0 else face[::-1])
            mesh(mat,verts,faces)
            start += width
        sphere(white,(0,-.228*front,0),(.018,.015,.018),8,5)
    sphere(glint,(-.525,-.238,.699),(.174,.029,.048),14,6,(.1,-.66,-.09))
    sphere(glint,(-.718,-.238,.505),(.04,.023,.052),10,5,(0,.52,0))
    lathe(cream,[(.048,-2.55),(.087,-2.517),(.091,-2.46),(.091,-.77)],14)
    for z in [-2.39,-1.23]:
        lathe(gold,[(.085,z-.054),(.099,z-.044),(.099,z+.035),(.092,z+.049)],14)
    for s in [-1,1]:
        # Candy bow and swallowtail ribbons
        sphere(mint,(s*.238,-.103,-1.011),(.287,.124,.167),16,8,(0,-s*.344,0))
        sphere(teal,(s*.224,-.216,-1.019),(.103,.028,.042),10,6,(0,-s*.35,0))
        poly=round_poly([(s*x,z) for x,z in [(-.093,.162),(.034,.162),(.16,-.126),(.016,-.086),(-.06,-.189)]],.15,2)
        relief(mint,poly,[(.94,-.032),(1,0),(.94,.032)],(s*.222,-.117,-1.286))
    sphere(teal,(0,-.198,-1.08),(.145,.127,.139))
    sphere(white,(-.046,-.308,-1.034),(.031,.013,.022),8,5)
    finish('Candy',(-1.3,0,1.9))

def balloon():
    panels,div = 12,5
    n = div*panels
    phase = -pi/2 - pi/panels
    prof = [(.267,-1.226),(.285,-1.144),(.34,-1.034),(.465,-.884),(.62,-.703),
            (.78,-.488),(.91,-.242),(.986,.017),(1,.225),(.96,.443),(.869,.637),
            (.745,.802),(.596,.928),(.397,1.027),(.207,1.074),(.048,1.09)]
    colors = [coral,cream,gold,white,berry,cream]*2
    for i, mat in enumerate(colors):
        vv=[]
        ff=[]
        for r,z in prof:
            for j in range(div+1):
                m = 1+.043*sin(j*pi/div)
                a = phase + TAU*(i+j/div)/panels
                vv.append((r*m*cos(a),r*m*sin(a),z))
        for k in range(len(prof)-1):
            for j in range(div):
                a=k*(div+1)+j
                ff.append((a,a+1,a+2+div,a+1+div))
        mesh(mat,vv,ff)
        # Scalloped gold decorative rope
        wire=[]
        for j in range(9):
            b = j/8
            a = phase+TAU*(i+b)/panels
            d = sin(b*pi)
            r = (.95 - .081*d)*(1+.045*d)
            wire.append((r*cos(a),r*sin(a),-.174-.183*d))
        tube(gold,wire,.018,5)
        sphere(lemon, wire[0],(.056,)*3,8,5)
    lathe(gold,[(.068,1.061),(.115,1.077),(.097,1.125),(.04,1.134)],16)
    lathe(gold,[(.222,-1.304),(.283,-1.293),(.31,-1.234),(.31,-1.18),(.282,-1.16)],24)
    lathe(coral,[(.289,-1.265),(.317,-1.252),(.317,-1.218),(.303,-1.206)],24)
    for i in range(6):
        a=TAU*i/6
        tube(cacao,[(r*cos(a),r*sin(a),z) for r,z in [(.238,-1.91),(.228,-1.27)]],.023,6)
    lathe(brown,[(.156,-2.177),(.24,-2.157),(.284,-1.847),(.285,-1.813)],20)
    lathe(peach,[(.269,-1.89),(.321,-1.882),(.321,-1.8),(.294,-1.78),(.23,-1.81)],20)
    lathe(gold,[(.205,-2.18),(.25,-2.156),(.253,-2.106),(.224,-2.085)],20)
    for j in range(10):
        a=TAU*j/10
        tube(peach,[(r*cos(a),r*sin(a),z) for r,z in [(.226,-2.131),(.271,-1.881)]],.018,5)
    finish('Balloon',(1.38,0,2.06))

def note():
    sphere(iris,(-.258,0,-.59),(.504,.223,.342),28,16,(0,-.35,0))
    lathe(iris,[(.104,-.563),(.124,-.482),(.124,.898),(.109,.946),(.082,.976),(.043,.985)],20,(.082,0,0))
    path = bez([(.082,0,.847),(.296,0,.524),(.949,0,.504),(.665,0,-.113)],20)
    tube(iris,path,[.139+.034*sin(pi*i/20)-.115*(i/20)**4 for i in range(21)],16)
    sphere(iris,path[-1],(.024,)*3,12,6)
    sphere(lilac,(-.424,-.171,-.48),(.118,.04,.041),14,8,(.18,-.47,-.13))
    sphere(lilac,(.046,-.112,.535),(.026,.018,.209),10,6)
    finish('Note',(4.03,0,1.95))

def boss():
    sphere(violet,(0,0,0),(1,.838,.896),28,18)
    for s in (-1,1):
        # Tufted ears with velvet lining.
        ear = [(s*x,z) for x,z in [(-.292,-.215),(.281,.41),(.25,-.233)]]
        relief(plum,round_poly(ear,.16,3),[(.65,-.19),(1,-.06),(1,.045),(.87,.132),(.61,.205)],(s*.607,0,.572))
        relief(berry,round_poly(ear,.22,3),[(.49,.116),(.59,.151),(.46,.207)],(s*.635,-.025,.595))
        # Bat wings have a ribbed scalloped outline, with violet insets.
        outline = [(s*x,z) for x,z in [(-.71,.093),(-.342,.547),(.562,.662),(.29,.084),
                    (.463,-.478),(-.068,-.271),(-.28,-.515),(-.527,-.281),(-.835,-.433)]]
        wing = round_poly(outline,[.33,.38,.13,.39,.13,.46,.15,.46,.17],3)
        relief(plum,wing,[(.83,-.107),(.97,-.084),(1,0),(.98,.064),(.89,.103)],(s*1.508,.164,.101))
        relief(iris,wing,[(.795,0),(.822,.047),(.722,.086)],(s*1.508,.073,.101))
        tube(grape,bez([(s*.941,-.041,.083),(s*1.533,-.047,.452),(s*1.767,-.049,-.136)],6),
             [.067,.064,.063,.058,.047,.026,.004],6)
        # Determined eyes, glossy pupils and cheek patches.
        sphere(white,(s*.355,-.756,.129),(.266,.091,.23),16,10,(0,-s*.3,s*.265))
        sphere(pupil,(s*.313,-.837,.103),(.145,.068,.168),12,8,(0,-s*.3,s*.18))
        sphere(glint,(s*.306-.049,-.895,.167),(.055,.025,.06),10,6)
        sphere(lilac,(s*.322+.041,-.898,.051),(.027,.013,.025),8,5)
        tube(mouth,[(s*.102,-.868,.212),(s*.305,-.864,.308),(s*.587,-.732,.485)],[.042,.08,.018],8)
        sphere(blush,(s*.56,-.694,-.132),(.135,.043,.07),12,6,(0,0,s*.504))
        sphere(plum,(s*.733,-.496,-.453),(.185,.173,.21),12,7,(0,s*.344,0))
    # Smirk, pink tongue and two little fangs.
    smile = round_poly([(-.363,.124),(0,.045),(.369,.151),(.20,-.093),(.032,-.153),(-.173,-.12)],.34,4)
    relief(mouth,smile,[(.77,-.062),(1,.012),(.85,.047)],(0,-.791,-.273))
    sphere(berry,(.021,-.839,-.35),(.145,.021,.047),12,6)
    for s in (-1,1):
        tooth=round_poly([(-.062,.053),(.062,.065),(0,-.078)],.17,3)
        relief(white,tooth,[(.87,-.009),(1,.017),(.77,.036)],(s*.218,-.842,-.237))
    # Three dimensional five-point crown with candy-red gemstone.
    n = 40
    vv = []
    for i in range(4):
        for j in range(n):
            a = j*TAU/n - pi/2
            peak = (1+cos(5*a+pi/2))/2
            rise = peak**1.6
            z = [.803,.98+.209*rise,.979+.209*rise,.831][i]
            r = [.333,.385+.045*rise,.337+.045*rise,.288][i]
            vv.append((r*cos(a),r*sin(a),z))
    mesh(gold,vv,bridge(n,4,False))
    for j in range(5):
        a = j*TAU/5-pi/2
        sphere(lemon,(.43*cos(a),.43*sin(a),1.182),(.063,)*3,8,5)
    lathe(lemon,[(.289,.799),(.352,.806),(.366,.831),(.357,.884),(.326,.895)],24)
    sphere(red,(0,-.367,.981),(.079,.058,.104),12,8)
    sphere(glint,(-.019,-.42,1.013),(.022,.013,.029),8,4)
    finish('Boss',(-2.55,0,-1.72))

def cake():
    # Pleated wrapper with strawberry-pink ridges.
    lathe(berry,[(.55,-1.01),(.612,-.98),(.811,-.263),(.803,-.221)],56,lobes=14,amp=.044)
    for j in range(14):
        a = j*TAU/14
        tube(pink,[(r*cos(a),r*sin(a),z) for r,z in [(.639,-.954),(.819,-.293)]],.044,6)
    lathe(peach,[(.742,-.319),(.862,-.269),(.924,-.164),(.935,-.072),(.884,.027),(.768,.086),(.33,.11)],32)
    path=[]
    radii=[]
    for j in range(86):
        t=j/85
        a=TAU*(t*2.55+.24)
        r=.754*(1-t)**.88
        path.append((r*cos(a),r*sin(a),.15+.511*t+.067*t**8))
        radii.append(.222-.035*t-.165*t**19)
    tube(white,path,radii,14)
    for j,k in enumerate(range(1,56,3)):
        a=TAU*((k/85)*2.55+.24)
        slope=[.2,.67,.34,.59,.07][j%5]
        pos=V(path[k])+radii[k]*V((cos(a)*cos(slope),sin(a)*cos(slope),sin(slope)))
        sphere([berry,mint,lemon,iris][j%4],pos,
               (.031,.035,.081),8,4,(.76 if j%2 else -.62,-slope,a))
    # Plump strawberry with dotted seeds and a five-leaf calyx.
    lathe(red,[(.044,.398),(.191,.548),(.293,.701),(.315,.827),(.286,.918),(.204,1.008),(.08,1.025)],24)
    for n,r,z,k in [(6,.226,.599,.2),(8,.305,.748,.5),(8,.302,.899,0)]:
        for j in range(n):
            a=TAU*(j+k)/n
            sphere(cream,(r*cos(a),r*sin(a),z),(.015,.019,.032),6,4,(0,-.27,a))
    for j in range(5):
        a=TAU*j/5
        sphere(lime if j%2 else green,(.148*cos(a),.148*sin(a),1.01),(.172,.087,.036),10,6,(0,.224,a))
    tube(green,[(0,0,1),(.021,0,1.117),(.069,0,1.186)],[.055,.04,.017],8)
    finish('Cake',(1.21,0,-1.69))

star()
candy()
balloon()
note()
boss()
cake()
bpy.context.view_layer.update()
for area in bpy.context.screen.areas:
    if area.type == 'VIEW_3D':
        space=area.spaces.active
        space.overlay.show_overlays=False
        space.shading.type='SOLID'
        space.shading.color_type='MATERIAL'
        space.region_3d.view_distance=9.1
        space.region_3d.view_perspective='ORTHO'
        space.region_3d.view_rotation=Euler((pi/2,0,0)).to_quaternion()
bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'props.blend'),compress=True)
for ob in roots:
    ob.location=(0,0,0)
bpy.ops.export_scene.gltf(filepath=str(HERE.parent/'public'/'props.glb'),
                          export_format='GLB', export_yup=True,
                          export_animations=False, export_texcoords=False,
                          export_normals=True, export_materials='EXPORT')
