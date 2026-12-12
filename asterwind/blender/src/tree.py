"""Asterwind | A windswept oak.  Coordinates are local, in metres.
The herbarium and timber are separate meshes for palette and shape editing.
"""
import math
import random

import bpy
from mathutils import Vector


def build(mat):
    rng = random.Random(88409)
    pi = math.pi
    sin, cos = math.sin, math.cos
    uniform, choice = rng.uniform, rng.choice
    Z = Vector((0, 0, 1))
    X = Vector((1, 0, 0))
    sun = Vector((.82, .33, .65)).normalized()

    coll = bpy.data.collections.new("Windswept oak | Old hill")
    bpy.context.scene.collection.children.link(coll)
    root = bpy.data.objects.new("Oak • ground pivot", None)
    coll.objects.link(root)
    root.empty_display_type = 'CIRCLE'
    root.empty_display_size = .6

    class Batch:
        def __init__(self):
            self.v, self.f, self.c, self.n = [], [], [], []

        def face(self, v, color, n=None):
            start = len(self.v)
            self.v.extend(v)
            self.f.append(tuple(range(start, start + len(v))))
            self.c.append(color)
            if n is not None:
                self.n.extend([n] * len(v))

        def finish(self, name, colors):
            m = bpy.data.meshes.new(name)
            m.from_pydata(self.v, [], self.f)
            for color in colors:
                m.materials.append(mat("Oak | " + color, color))
            m.polygons.foreach_set("material_index", self.c)
            m.update()
            if len(self.n) == len(self.v):
                m.normals_split_custom_set_from_vertices(self.n)
            obj = bpy.data.objects.new(name, m)
            coll.objects.link(obj)
            obj.parent = root
            return obj

    timber, bark, leaves, leaf_core = Batch(), Batch(), Batch(), Batch()
    timber_colors = ("402f32","513736","603f39","734a39","81563d","956944","a7784c",
                     "504e30","63682e","879035","a3af4b")
    leaf_colors = ("144449","18554b","22644d","30784b","448d45","61a440",
                   "86b93e","a5c943","c4d951","dbe872","edf380")

    def clamp(i, n):
        return min(max(0, i), n - 1)

    def stem(points, sides=8, knots=False):
        controls = [Vector(p) for p in points]
        # Hermite subdivision accentuates sharp kinks between longer, gentler arcs.
        rings = []
        for i in range(len(controls)-1):
            a, b = controls[i:i+2]
            rings.append(a)
            if b.w > .09 or (b-a).length > .36:
                rings.append((a+b)*.5 + (a-controls[max(i-1,0)] - controls[min(i+2,len(controls)-1)] + b) * .052)
        rings.append(controls[-1])
        xaxis = None
        # Flowing ring coordinates. The furrows follow the branch rather than world Z.
        phase = uniform(0,6)
        crags = [uniform(-.035, .035) for _ in range(sides)]
        tones = [choice([-1,0,0,0,1]) for _ in range(sides)]
        surf = []
        for j, ring in enumerate(rings):
            tangent = (rings[min(j+1,len(rings)-1)]-rings[max(0,j-1)]).xyz.normalized()
            if xaxis is None:
                xaxis = X if abs(tangent.x) < .85 else Z
            yaxis = tangent.cross(xaxis).normalized()
            xaxis = yaxis.cross(tangent)
            angle = .04*j + .1*sin(j*.5)
            perimeter = []
            for k in range(sides):
                t = 2*pi*k/sides + angle
                sn = cos(t)*xaxis + sin(t)*yaxis
                lobe = (.082*sin(5*t-angle*9+phase) + .08*cos(3*t+phase) + crags[k])
                if knots:
                    lobe += .042*sin(1.3*j+5*t)
                vertex = ring.xyz + sn * ring.w * (1+lobe)
                perimeter.append((vertex, sn))
            surf.append(perimeter)
            if j == 0:
                timber.f.append(tuple(range(len(timber.v)+sides-1,len(timber.v)-1,-1)))
                timber.c.append(2)
            else:
                start = len(timber.v)
                for k in range(sides):
                    p, n = perimeter[k]
                    nn = (n+perimeter[(k+1)%sides][1]).normalized()
                    q = (k+1)%sides
                    timber.f.append((start-sides+k, start-sides+q, start+q, start+k))
                    i = clamp(int(3.3 + tones[k] * .9 + nn.dot(sun)*1.7 + .24*sin(j + 3*k)), 7)
                    if nn.z > .61 and ring.w > .085 and (j+k%3) % 8 != 3:
                        i = 8 + (1 if nn.x > 0 else 0) + choice([-1,0,0,0,1])
                    timber.c.append(i)
            timber.v.extend(v for v, n in perimeter)
        timber.f.append(tuple(range(len(timber.v)-sides,len(timber.v))))
        timber.c.append(4)

        if knots:
            # Brush-like short broken strokes of accent colour on the buttresses.
            for _ in range(int(sides * len(rings)*.30)):
                k = rng.randrange(sides)
                f = uniform(.05,.92)
                start = rng.randrange(len(surf)-1)
                stop = min(start + rng.randint(1,6), len(surf)-1)
                width = uniform(.04,.24)
                tone = choice([0,1,1,2,2,5,6])
                for j in range(start,stop+1):
                    a, na = surf[j][k]
                    b, nb = surf[j][(k+1)%sides]
                    mid = a.lerp(b,f) + na.lerp(nb,f) * .003
                    off = (b-a)*width*(.03 if j in (start,stop) else uniform(.55,1.25))
                    if j != start:
                        if na.z > .68:
                            tone = choice((7,8,9,9,10))
                        if na.x < -.18 and tone in (5,6):
                            tone = 3
                        bark.face((prev_a, prev_b, mid+off, mid-off), tone)
                    prev_a, prev_b = mid-off, mid+off

    # Low buttresses, with tapering toes that disappear into the grass.
    for i in range(9):
        a = i*2*pi/9 + uniform(-.22,.22)
        r = uniform(.9, 1.7)
        pts = []
        for d,z,w in [(.12,.93,.30),(.26,.44,.33),(.46,.22,.22),(.69,.10,.14),(1,.02,.072),(1.22,-.055,.04)]:
            b = a+uniform(-.14,.14)
            pts.append((cos(b)*r*d - z*.18, sin(b)*r*d, z+uniform(-.045,.045), w*uniform(.75,1.1)))
        stem(pts,11,True)
        x,y,z,w = pts[3]
        stem([(x,y,z,.095),(x+cos(a+.9)*.46,y+sin(a+.9)*.46,.02,.067),
              (x+cos(a+.55)*.69,y+sin(a+.55)*.69,-.055,.018)],7)

    stem([(.00,.00,-.22,.86),(-.08,-.02,.3,.67),(-.21,.01,.77,.54),
          (-.33,.035,1.29,.49),(-.27,.03,1.73,.48),(-.39,.095,2.2,.52),
          (-.63,.10,2.63,.44),(-.76,.055,3.08,.35),(-.61,.02,3.61,.32),
          (-.36,-.06,4.04,.26),(.09,.06,4.56,.20),(.20,.14,5.01,.16),
          (.57,.27,5.48,.113),(.81,.20,5.93,.06),(1.42,.27,6.22,.018)],23,True)
    # Primary arch and raised fork.
    stem([(-.45,.03,1.92,.364),(-.145,-.04,2.36,.356),(.23,-.13,2.73,.308),
          (.63,-.21,2.92,.26),(1.07,-.27,3.06,.213),(1.38,-.25,3.31,.171),
          (1.84,-.29,3.48,.135),(2.34,-.23,3.53,.115),(2.72,-.13,3.70,.093),
          (3.13,.04,3.77,.055),(3.47,.14,4.09,.024),(3.92,.06,4.14,.007)],15,True)
    stem([(.78,-.24,2.98,.165),(1.12,-.12,3.28,.148),(1.24,.02,3.72,.133),
          (1.53,.09,4.06,.105),(1.74,-.12,4.49,.075),(2.20,-.13,4.82,.05),
          (2.78,.05,5.03,.012)],11,True)
    stem([(-.26,.02,1.62,.328),(-.73,-.03,2.05,.30),(-1.07,.01,2.32,.265),
          (-1.56,-.07,2.54,.21),(-1.92,-.12,2.94,.188),(-2.28,-.04,3.29,.16),
          (-2.80,-.09,3.45,.13),(-3.28,-.12,3.89,.089),
          (-3.53,-.10,4.4,.054),(-3.96,-.04,4.81,.016)],13,True)
    stem([(-.68,.08,2.77,.29),(-1.03,.14,3.34,.226),(-1.22,.18,3.69,.206),
          (-1.65,.27,3.98,.16),(-1.99,.22,4.39,.105),(-1.96,.40,4.92,.075),
          (-2.43,.6,5.39,.03),(-2.86,.68,5.45,.009)],12,True)
    stem([(-.50,.15,2.34,.28),(-.28,.63,2.82,.236),(-.17,1.10,3.14,.186),
          (.36,1.53,3.36,.135),(.92,1.89,3.81,.092),(1.33,2.27,3.95,.052),
          (1.87,2.75,4.28,.006)],11,True)
    stem([(-.58,-.09,3.44,.215),(-.48,-.54,3.76,.18),(-.71,-.95,4.08,.147),
          (-.86,-1.37,4.24,.112),(-1.41,-1.88,4.45,.069),
          (-1.52,-2.23,4.84,.035),(-1.83,-2.64,4.89,.011)],10,True)

    # Secondary limbs tethering the principal leaf masses.
    branches = [
        [(-1.21,.16,3.63),(-1.24,.91,3.93),(-1.49,1.58,4.45),(-1.15,2.14,4.97)],
        [(-1.54,-.08,2.58),(-1.77,-.73,3.18),(-2.01,-1.42,3.44),(-2.42,-1.91,3.89)],
        [(-2.20,-.01,3.28),(-2.47,.66,3.44),(-3.02,1.13,3.83),(-3.29,1.54,4.39)],
        [(-3.15,-.1,3.81),(-3.62,-.37,3.89),(-3.81,-.77,4.21),(-4.13,-.94,4.32)],
        [(-1.61,.25,4.01),(-1.51,.15,4.62),(-1.76,-.26,5.11),(-2.34,-.46,5.56)],
        [(-.43,-.07,4.03),(-.77,-.27,4.81),(-.85,-.58,5.55),(-.99,-.31,6.04)],
        [(.21,.14,5.04),(.95,.12,5.28),(1.26,.47,5.49),(1.89,.63,5.71)],
        [(.03,.06,4.45),(-.01,.63,4.76),(.22,1.09,5.44),(-.14,1.62,5.65)],
        [(-.41,-.48,3.79),(.12,-1.16,4.17),(.49,-1.53,4.61),(.95,-1.85,4.77)],
        [(1.27,.03,3.78),(1.50,.62,4.14),(1.79,.98,4.42),(2.46,1.61,4.81)],
        [(1.86,-.28,3.48),(2.27,-.65,3.89),(2.71,-.87,4.01),(3.26,-1.01,4.33)],
        [(2.36,-.24,3.55),(2.60,.33,3.93),(2.92,.78,4.07),(3.21,1.17,4.49)],
        [(-.13,1.07,3.09),(-.36,1.78,3.63),(-.84,2.33,3.84),(-.84,2.62,4.28)],
        [(.51,-.21,2.87),(.87,-.63,3.38),(1.28,-.92,3.80),(1.62,-1.57,4.20)],
    ]
    for b in branches:
        factor = uniform(.73,1.18)
        stem([(*p, r*factor) for p, r in zip(b,(.123,.084,.044,.008))],8)
        for j in (1,2):
            mid = Vector(b[j])
            n = (Vector(b[j+1])-mid).normalized()
            s = n.cross(Z).normalized() * choice([1,-1])
            a = mid + n*.24 + s*.28 + Z*.15
            tip = a + s*.16 + n*.25 + Z*uniform(.12,.42)
            stem([(*mid,.036),(*a,.022),(*tip,.005)],6)

    def spray(base, axis, normal, size, value, count):
        # A spray fans into hand-shaped tapered leaf silhouettes with unified normals.
        side = Vector((-axis.y, axis.x, 0)).normalized()
        for k in range(count):
            length = uniform(.77,1.30)*size
            f = k / count
            vec = (axis*(1.0-.55*f) + side*uniform(-.84,.84) + Z*uniform(-.51,.51)).normalized()
            a = base+axis*size*f*.66
            b = a + vec*length
            w = vec.cross(normal)
            if w.length < .01:
                w = vec.cross(X)
            w.normalize()
            w *= length*uniform(.185,.31)
            mid = a.lerp(b,uniform(.34,.58))
            norm = (normal + vec*uniform(-.22,.22)).normalized()
            col = clamp(value + choice((-1,0,0,0,0,1)), len(leaf_colors))
            leaves.face((a, mid+w, b, mid-w*.83), col, norm)

    # Open, overhanging twigs create an irregular fringe against the sky.
    for b in branches:
        for label in (1,2,3):
            a = Vector(b[label])
            horizontal = Vector((uniform(-.6,1), uniform(-.8,.9),uniform(-.32,.43))).normalized()
            tip = a + horizontal * uniform(.48,.91)
            tip.z = max(3.28,tip.z)
            mid = a.lerp(tip,.5) + Z*uniform(-.12,.13)
            stem([(*a,.019),(*mid,.011),(*tip,.003)],5)
            for j in range(6):
                pos = mid.lerp(tip, j/5)
                d = (horizontal + Vector((uniform(-1,1), uniform(-.8,.8),uniform(-.3,.6)))).normalized()
                spray(pos,d,(d*.5+Z).normalized(),uniform(.078,.133),rng.randint(2,6),4)

    # Designed islands of foliage. Each is broken into several overlapping tufts.
    crowns = [
        (-3.38,-.35,4.34,1.26,1.02,.66),
        (-2.70,1.11,4.48,1.38,1.12,.77),
        (-2.51,-1.36,4.00,1.00,.92,.61),
        (-1.87,-.49,5.16,1.36,1.04,.88),
        (-2.39,.73,5.60,1.08,.84,.60),
        (-1.06,1.98,4.26,1.42,1.09,.77),
        (-1.23,-1.96,4.81,1.15,1.04,.79),
        (-.57,.15,5.77,1.61,1.19,1.00),
        (-.20,1.41,5.47,1.46,1.05,.75),
        (.53,-1.59,4.76,1.24,.98,.61),
        (.73,-.56,5.55,1.17,1.00,.77),
        (.92,.31,6.17,.99,.89,.58),
        (1.05,2.24,4.83,1.19,.91,.67),
        (1.84,.87,5.51,1.35,.95,.78),
        (1.73,-1.18,4.58,.98,.85,.60),
        (2.47,-.01,5.03,1.35,1.1,.65),
        (2.65,1.29,4.79,1.09,.85,.59),
        (3.32,-.38,4.46,.97,1.04,.50),
        (4.07,.06,4.16,.67,.57,.36),
    ]

    def leaf_lobe(center, scale, shade):
        def pos(n, inflate):
            shift = Vector((n.x*scale.x,n.y*scale.y,n.z*scale.z))
            shift.z += shift.x*.135
            return center + shift*inflate
        def tint(n):
            return clamp(round(shade + 2.18*n.z + 1.65*n.x -.28*n.y), len(leaf_colors))

        # A contoured inner mass holds together the colour at distance.
        V = 9
        start = len(leaf_core.v)
        for ring in range(5):
            t = (ring-2)*pi/5
            u = .26*ring
            for k in range(V):
                a = k*2*pi/V + u
                dn = Vector((cos(t)*cos(a),cos(t)*sin(a),sin(t)))
                leaf_core.v.append(pos(dn, uniform(.69,.87)))
                leaf_core.n.append((dn+Z*.44).normalized())
                prev = start + (ring-1)*V
                if ring > 0:
                    p, q = prev+k, prev+(k+1)%V
                    leaf_core.f.append((p,q,q+V,p+V))
                    leaf_core.c.append(tint(dn))
        leaf_core.f.append(tuple(range(start+V-1,start-1,-1)))
        leaf_core.f.append(tuple(range(start+4*V,start+5*V)))
        leaf_core.c.extend((tint(-Z),tint(Z)))

        density = int(25+35*scale.x)
        seed = uniform(-pi,pi)
        for j in range(density):
            u = 1-2*(j+.5)/density
            a = seed + j*2.39996 + uniform(-.23,.23)
            r = math.sqrt(1-u*u)
            dn = Vector((r*cos(a),r*sin(a),u))
            base = pos(dn,uniform(.70,1.02))
            axis = Vector((dn.x + .42 + uniform(-.25,.27), dn.y + uniform(-.22,.22), dn.z*.62 + uniform(-.22,.26))).normalized()
            normal = (dn + Z*.57 + X*.12).normalized()
            spray(base,axis,normal,uniform(.096,.193),tint(dn),rng.randint(4,6))

    for i,(x,y,z,rx,ry,rz) in enumerate(crowns):
        m = Vector((x,y,z))
        tint = 4.2 + (z-4.5)*.8 + x*.35
        for k in range(10):
            if k == 0:
                cc = m
                sc = Vector((rx*.82,ry*.82,rz*.80))
            else:
                a = k*2.39996+i*.1
                zoff = uniform(-.42,.46)
                distance = uniform(.48,.81)
                cc = m + Vector((rx*distance*cos(a),ry*distance*sin(a),rz*zoff+rx*.14*cos(a)))
                sc = Vector((rx*uniform(.32,.57),ry*uniform(.32,.59),rz*uniform(.40,.69)))
            leaf_lobe(cc,sc,tint+uniform(-.7,.7)+(cc.z-z)*1.8)

    # Sunlit peripheral branchlets span the sky gaps under the bough.
    for twig in (
        [(1.18,-.28,3.16),(1.39,-.40,3.22),(1.53,-.40,3.13),(1.56,-.45,3.08)],
        [(1.53,-.39,3.14),(1.64,-.41,3.08),(1.72,-.45,3.18),(1.86,-.45,3.21)],
        [(1.68,-.36,3.43),(1.84,-.42,3.43),(1.92,-.44,3.30),(1.93,-.46,3.19)],
        [(2.78,-.13,3.73),(3.09,-.20,3.68),(3.16,-.34,3.53),(3.37,-.29,3.47)],
        [(2.38,-.24,3.55),(2.76,-.41,3.63),(3.12,-.53,3.60),(3.38,-.61,3.66)],
        [(2.88,-.04,3.74),(3.12,-.26,3.91),(3.54,-.22,3.83),(3.76,-.19,3.87)],
        [(1.33,-.21,3.32),(1.47,-.39,3.48),(1.68,-.49,3.50),(1.79,-.58,3.63)],
        [(.18,-.18,2.69),(.19,-.43,2.94),(.18,-.52,3.19),(.44,-.56,3.35)],
        [(.39,-.165,2.71),(.48,-.28,2.85),(.74,-.49,2.98),(.87,-.59,3.19)],
        [(-.22,-.24,2.07),(.11,-.42,2.38),(.19,-.51,2.66),(.33,-.58,2.75)],
        [(-.19,-.17,1.21),(.15,-.35,1.63),(.25,-.42,1.75),(.41,-.51,1.79)]
    ):
        stem([(*p,r) for p,r in zip(twig,(.035,.026,.014,.004))],6)
        for i in range(1,4):
            a, b = Vector(twig[i-1]),Vector(twig[i])
            for j in range(5):
                p = a.lerp(b,j/4)
                side = -1 if j%2 else 1
                d = (b-a).normalized().cross(Vector((0,-1,.22))) * side
                d += Vector((.26,uniform(-.3,.17),uniform(.05,.6)))
                spray(p,d.normalized(),(sun*.34+Vector((.13,-1,.28))).normalized(),
                      uniform(.057,.121),rng.randint(4,7),rng.randint(2,4))

    timber.finish("01 • The arch | heartwood, roots, branches", timber_colors)
    bark.finish("02 • Fissures and moss", timber_colors)
    leaf_core.finish("03 • Windward crowns", leaf_colors)
    canopy = leaves.finish("04 • Leaf sprays", leaf_colors)
    # Two phase-shifted shape keys move the leaves across a travelling wave.
    # Frame 145 repeats the starting pose after six seconds.
    import numpy as np
    rest = np.asarray(leaves.v, dtype=np.float32)
    x,y,z = rest.T
    phase = 1.32*x + 1.87*y + 1.55*z
    strength = np.clip((z-2)*.58, .12, 1)
    canopy.shape_key_add(name='Rest')
    for i, label in enumerate(('Gust • east', 'Gust • lift')):
        k = canopy.shape_key_add(name=label)
        pts = rest.copy()
        w = phase + i * pi*.5
        pts[:,0] += strength * (.033*np.cos(w)+.012*np.sin(8*y+w))
        pts[:,1] += strength * (.008*np.sin(w))
        pts[:,2] += strength * (.017*np.sin(w)+.014*np.cos(12*x+w))
        k.data.foreach_set("co", pts.ravel())
        k.slider_min = -1.0
        for j in range(13):
            k.value = .92*sin(pi*(j+i)*.5)
            k.keyframe_insert(data_path='value',frame=1+j*12)
        k.value = .92*sin(pi*i*.5)

    return root
