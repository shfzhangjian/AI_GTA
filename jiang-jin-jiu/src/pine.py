"""Three-dimensional Huangshan pine. In Blender, call build(seed=12).
Coordinates in metres; the best view is from -Y. No dependencies outside Blender.
"""

import bpy
from math import sin, cos, pi, sqrt, tau
from mathutils import Vector
from random import Random

Z = Vector((0, 0, 1))
X = Vector((1, 0, 0))


def _material(name, rgb, bark=False):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*rgb, 1)
    m.use_nodes = True
    n = m.node_tree.nodes
    link = m.node_tree.links.new
    b = n.get("Principled BSDF")
    b.inputs["Base Color"].default_value = m.diffuse_color
    b.inputs["Roughness"].default_value = 0.83 if bark else 0.69
    b.inputs["Specular IOR Level"].default_value = 0.23 if bark else 0.255
    if bark:
        pos = n.new("ShaderNodeTexCoord")
        pos.location = (-860, -50)
        t = n.new("ShaderNodeTexNoise")
        t.location = (-640, -50)
        t.inputs["Scale"].default_value = 15
        t.inputs["Detail"].default_value = 3
        t.inputs["Roughness"].default_value = 0.76
        link(pos.outputs["Object"], t.inputs["Vector"])
        ramp = n.new("ShaderNodeValToRGB")
        ramp.location = (-365, 290)
        for (f, p), c in zip(((0.18, 0.28), (1.8, 0.72)), ramp.color_ramp.elements):
            c.position = p
            c.color = (*(f * v for v in rgb), 1)
        link(t.outputs["Fac"], ramp.inputs[0])
        link(ramp.outputs[0], b.inputs["Base Color"])
        bum = n.new("ShaderNodeBump")
        bum.location = (-300, -140)
        bum.inputs["Distance"].default_value = 0.018
        bum.inputs["Strength"].default_value = 0.47
        link(t.outputs["Fac"], bum.inputs["Height"])
        link(bum.outputs[0], b.inputs["Normal"])
    return m


def build(seed=12):
    """Create and return a single pine mesh with independent branch and needle faces."""
    rnd = Random(seed)
    u, r = rnd.uniform, rnd.random
    verts = []
    faces = []
    idx = []
    smooth = []

    def face(points, m=0, soft=False):
        faces.append(points)
        idx.append(m)
        smooth.append(soft)

    def jitter(w):
        return Vector((u(-w, w), u(-w, w), u(-w, w)))

    def limb(path, radii, n=6, grooves=False, wood=0):
        """Sweep a tapered, non-circular trunk with twisting bark plates."""
        path = [Vector(p) for p in path]
        prev = None
        ridge = [u(0.78, 1.16) if grooves else u(0.95, 1.05) for k in range(n)]
        phase = u(0, tau)
        for i, (p, rad) in enumerate(zip(path, radii)):
            d = (path[min(i + 1, len(path) - 1)] - path[max(0, i - 1)]).normalized()
            if prev is None:
                guide = X if abs(d.x) < 0.88 else Z
                a = d.cross(guide).normalized()
            else:
                a = (a - d * a.dot(d)).normalized()
            b = d.cross(a)
            offset = len(verts)
            phase += u(0.04, 0.21)
            for k in range(n):
                th = k * tau / n + phase
                f = (ridge[k] * u(0.9, 1.09) if grooves else ridge[k]) * rad
                verts.append(p + (cos(th) * a + sin(th) * b) * f)
            if prev is not None:
                for k in range(n):
                    j = (k + 1) % n
                    m = wood
                    if grooves and ridge[k] + ridge[j] < 1.80:
                        m = 1
                    face((prev + k, prev + j, offset + j, offset + k), m, True)
            else:
                face(tuple(range(offset + n - 1, offset - 1, -1)), wood)
            prev = offset
        face(tuple(range(prev, prev + n)), wood)

    # The trunk is shaped individually at the major growth turns.
    T = [
        (0, 0, -0.065),
        (-0.13, -0.015, 0.28),
        (-0.08, 0.01, 0.54),
        (0.26, 0.05, 0.84),
        (0.57, 0.105, 1.06),
        (0.69, 0.09, 1.29),
        (0.63, 0.01, 1.55),
        (0.69, -0.025, 1.73),
        (1.05, -0.01, 1.97),
        (1.31, 0.08, 2.24),
        (1.35, 0.13, 2.45),
        (1.22, 0.105, 2.69),
        (1.02, 0.05, 2.84),
        (0.96, -0.04, 3.05),
        (1.02, -0.11, 3.27),
        (1.32, -0.15, 3.42),
        (1.51, -0.11, 3.51),
        (1.55, -0.03, 3.67),
        (1.67, -0.075, 3.76),
    ]
    T = [Vector(p) + jitter(0 if i == 0 else 0.042) for i, p in enumerate(T)]
    rad = [
        0.3,
        0.222,
        0.191,
        0.18,
        0.17,
        0.156,
        0.168,
        0.15,
        0.131,
        0.115,
        0.108,
        0.094,
        0.087,
        0.075,
        0.066,
        0.051,
        0.047,
        0.029,
        0.012,
    ]

    def wind(path, radii, ns=10, steps=2):
        # Centripetal-looking spline with intermittent knots.
        P = []
        R = []
        path = list(map(Vector, path))
        for i in range(len(path) - 1):
            a, b, c, d = path[max(i - 1, 0)], path[i], path[i + 1], path[min(i + 2, len(path) - 1)]
            for h in range(steps):
                t = h / steps
                P.append(
                    b
                    + 0.5
                    * t
                    * ((c - a) + t * ((2 * a - 5 * b + 4 * c - d) + t * (-a + 3 * b - 3 * c + d)))
                    + jitter(0.07 * radii[i])
                )
                R.append((1 - t) * radii[i] + t * radii[i + 1])
        limb(P + [path[-1]], R + [radii[-1]], n=ns, grooves=True)

    wind(T, rad, 19, 3)
    for i in range(9):
        th = (i + u(-0.23, 0.23)) * tau / 9
        length = u(0.55, 1.19)
        D = Vector((cos(th), sin(th), 0)) * length
        root = [
            T[1].lerp(T[0], 0.07),
            D * 0.22 + Z * 0.085,
            D * 0.43 + Z * 0.019 + jitter(0.057),
            D * 0.71 - Z * 0.055 + jitter(0.072),
            D * 0.93 - Z * 0.085,
            D - Z * 0.23,
        ]
        wind(root, [0.127, 0.123, 0.088, 0.056, 0.031, 0.012], 8)
        limb(
            [root[2], root[3] + jitter(0.14) - Z * 0.035, root[4] + jitter(0.2) - Z * 0.18],
            [0.042, 0.022, 0.005],
            5,
        )

    def rosette(base, tip, size):
        """Short pine shoot with a heart of old needles and a fan of new needles."""
        # Very dark irregular matte facets behind the needles prevent sparse crowns.
        shade = 2 if r() < 0.53 else 3
        start = len(verts)
        verts.append(base)
        phi = u(0, tau)
        n = 7
        for k in range(n):
            th = k * tau / n + phi
            f = size * u(0.34, 0.67)
            verts.append(tip + Vector((f * cos(th), f * sin(th), size * u(-0.13, 0.095))))
        verts.append(tip + Z * size * 0.36)
        for k in range(n):
            j = (k + 1) % n
            face((start, start + 1 + j, start + 1 + k), 2, True)
            face((start + 1 + k, start + 1 + j, start + n + 1), shade, True)
        # Interleaved needles turn up and splay away from the shoot.
        alpha = u(0, tau)
        for k in range(34):
            alpha += 2.399963
            up = u(0.02, 0.97)
            w = sqrt(1 - up * up)
            h = Vector((cos(alpha), sin(alpha), 0))
            v = h.cross(Z)
            origin = tip.lerp(base, u(0.08, 0.62)) + jitter(0.14 * size)
            needle = size * u(0.7, 1.29)
            point = origin + (h * w + Z * (up * 0.77 + 0.115) + X * 0.14) * needle
            tangent = (v + Z * u(-0.66, 0.66)) * (size * u(0.033, 0.092))
            mid = origin.lerp(point, 0.43) + h * size * 0.042 - Z * size * 0.058
            slot = 2 if up < 0.23 else rnd.choices((2, 3, 4, 5), (13, 45, 34, 8))[0]
            q = len(verts)
            verts.extend((origin, mid - tangent, point, mid + tangent))
            face((q, q + 1, q + 2), slot)
            face((q, q + 2, q + 3), slot)

    def tuft(p, d, scale):
        th0 = u(0, tau)
        # Place the sprays in a shallow arc so they form irregular cloud masses.
        for i in range(10):
            th = th0 + i * 2.40
            f = sqrt(i / 9.0)
            offset = (
                0.291 * f * Vector((cos(th), sin(th), 0)) + 0.083 * d + Z * (0.195 - 0.085 * f * f)
            ) * scale
            tip = p + offset + jitter(scale * 0.035)
            mid = p.lerp(tip, 0.57) - Z * 0.024
            limb([p, mid, tip], [0.009 * scale, 0.006 * scale, 0.002 * scale], 3)
            rosette(mid, tip, scale * u(0.136, 0.179))

    def snag(p, q, d, sz):
        mid = p.lerp(q, 0.6) + jitter(0.044) - Z * 0.05
        limb([p, mid, q, q + d * 0.07], [sz, sz * 0.66, sz * 0.33, 0.002], 6, False, 1)
        limb(
            [mid, mid + Z * 0.095 - d * 0.035, mid + Z * 0.165 - d * 0.005],
            [sz * 0.49, sz * 0.21, 0.002],
            4,
            False,
            1,
        )

    def bough(start, points, base, spread=1.0, amount=6):
        # Long, crooked lower limb and sets of laterals growing up into the light.
        pts = [T[start]] + [Vector(p) + jitter(0.043) for p in points]
        n = len(pts) - 1
        sizes = [base * (1 - 0.87 * i / n) ** 0.95 for i in range(n + 1)]
        wind(pts, sizes, 9 if base > 0.052 else 7)
        d = pts[-1] - pts[0]
        d.z = 0
        d.normalize()
        side = Z.cross(d)
        for i in range(amount):
            f = 0.33 + 0.67 * (i + u(0.05, 0.94)) / amount
            k = int(f * n)
            p = pts[k].lerp(pts[k + 1], f * n - k)
            m = 1 if i % 2 else -1
            lateral = m * side * u(0.25, 0.68) * (1.24 - f * 0.69)
            s = spread * u(0.81, 1.17)
            tip = p + (lateral + d * u(-0.14, 0.29) + Z * u(0.12, 0.36)) * spread
            mid = p.lerp(tip, 0.57) + jitter(0.065) - Z * 0.068
            k2 = mid.lerp(tip, 0.61) + jitter(0.047)
            a = min(0.034, sizes[k] * 0.56)
            limb([p, mid, k2, tip], [a, 0.69 * a, 0.42 * a, 0.008 * s], 5)
            if r() < 0.37:
                q = mid + d * u(0.09, 0.24) + Z * u(-0.19, -0.04)
                snag(mid, q, d, a * 0.41)
            tuft(tip, d, s)
        tuft(pts[-1], d, spread * 0.98)
        p = pts[max(1, n // 3)]
        snag(p, p + d * 0.3 - Z * u(0.13, 0.32), d, base * 0.32)

    bough(
        6,
        [
            (0.48, -0.06, 1.39),
            (0.22, -0.22, 1.42),
            (-0.05, -0.32, 1.60),
            (-0.39, -0.34, 1.62),
            (-0.57, -0.38, 1.55),
            (-0.86, -0.39, 1.61),
            (-1.22, -0.47, 1.48),
            (-1.52, -0.39, 1.48),
            (-1.72, -0.36, 1.61),
        ],
        0.098,
        1.08,
        9,
    )
    bough(
        8,
        [
            (1.29, -0.12, 1.87),
            (1.69, -0.11, 1.92),
            (2.14, -0.21, 1.79),
            (2.29, -0.24, 1.63),
            (2.56, -0.25, 1.54),
            (2.87, -0.32, 1.59),
            (3.24, -0.26, 1.51),
            (3.59, -0.15, 1.66),
            (3.85, -0.08, 1.69),
        ],
        0.11,
        1.15,
        11,
    )
    bough(
        9,
        [
            (1.59, 0.36, 2.15),
            (1.92, 0.55, 2.19),
            (2.33, 0.64, 2.09),
            (2.67, 0.73, 2.23),
            (2.98, 0.82, 2.22),
        ],
        0.069,
        1.0,
        6,
    )
    bough(
        9,
        [
            (1.16, 0.33, 2.12),
            (0.7, 0.63, 1.99),
            (0.44, 0.82, 2.14),
            (0.06, 0.95, 2.12),
            (-0.41, 1.11, 2.01),
        ],
        0.063,
        0.88,
        5,
    )
    bough(
        11,
        [
            (0.99, 0.04, 2.57),
            (0.71, -0.04, 2.56),
            (0.37, -0.09, 2.68),
            (0.13, -0.19, 2.58),
            (-0.31, -0.29, 2.51),
            (-0.66, -0.32, 2.62),
            (-1.04, -0.28, 2.58),
        ],
        0.073,
        1.08,
        8,
    )
    bough(
        12,
        [
            (1.24, -0.24, 2.94),
            (1.44, -0.43, 2.81),
            (1.78, -0.51, 2.85),
            (2.02, -0.58, 2.73),
            (2.51, -0.5, 2.76),
            (2.73, -0.37, 2.84),
        ],
        0.065,
        1.0,
        7,
    )
    bough(
        13,
        [(0.88, -0.31, 3.11), (0.82, -0.53, 3.0), (0.7, -0.79, 3.12), (0.56, -0.97, 3.04)],
        0.04,
        0.74,
        4,
    )
    bough(
        14,
        [(0.88, 0.17, 3.36), (0.62, 0.29, 3.32), (0.45, 0.58, 3.42), (0.13, 0.71, 3.4)],
        0.047,
        0.92,
        5,
    )
    bough(
        15,
        [(1.61, 0.05, 3.42), (1.98, 0.15, 3.26), (2.19, 0.22, 3.33), (2.37, 0.46, 3.41)],
        0.045,
        0.93,
        5,
    )
    bough(17, [(1.44, -0.14, 3.72), (1.24, -0.16, 3.66), (0.95, -0.28, 3.73)], 0.034, 0.75, 4)
    bough(18, [(1.83, -0.11, 3.74), (2.01, -0.16, 3.71), (2.17, -0.07, 3.68)], 0.023, 0.76, 4)
    snag(T[4], Vector((1.04, 0.09, 0.95)), Vector((0.6, 0, -0.8)), 0.057)
    snag(T[7], Vector((0.26, 0.07, 2.02)), Vector((-0.71, 0, 0.7)), 0.042)
    snag(T[10], Vector((1.55, -0.53, 2.5)), Vector((0.55, -0.74, 0.1)), 0.043)

    data = bpy.data.meshes.new("黄山松 · 枝叶")
    data.from_pydata(verts, [], faces)
    names = ["苍鳞", "老干", "松墨", "青黛", "松绿", "新针"]
    colors = [
        (0.105, 0.058, 0.036),
        (0.044, 0.024, 0.018),
        (0.009, 0.024, 0.018),
        (0.016, 0.058, 0.043),
        (0.037, 0.098, 0.061),
        (0.091, 0.158, 0.073),
    ]
    for k, (name, rgb) in enumerate(zip(names, colors)):
        key = "迎客松 · " + name
        mat = bpy.data.materials.get(key) or _material(key, rgb, k == 0)
        data.materials.append(mat)
    data.polygons.foreach_set("material_index", idx)
    data.polygons.foreach_set("use_smooth", smooth)
    data.update()
    obj = bpy.data.objects.new("黄山松｜%s" % seed, data)
    bpy.context.collection.objects.link(obj)
    return obj
