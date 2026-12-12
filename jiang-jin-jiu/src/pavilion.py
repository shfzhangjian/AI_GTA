"""A moon-viewing pavilion. Build upright at origin. No external assets."""

import bpy, math, random
from math import cos, sin, pi, tau
from mathutils import Vector as V

Z = V((0, 0, 1))
X = V((1, 0, 0))
Y = V((0, 1, 0))


def material(name, col, rough=0.45, metal=0, glow=0, grain=False):
    m = bpy.data.materials.new("水榭 · " + name)
    m.use_nodes = True
    m.diffuse_color = (*col, 1)
    t = m.node_tree
    b = t.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*col, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if glow:
        b.inputs["Emission Color"].default_value = (*col, 1)
        b.inputs["Emission Strength"].default_value = glow
    if grain:
        nt = t.nodes.new("ShaderNodeTexNoise")
        nt.location = (-560, 190)
        tex = t.nodes.new("ShaderNodeTexCoord")
        tex.location = (-790, 190)
        nt.inputs["Scale"].default_value = 7
        nt.inputs["Detail"].default_value = 3
        t.links.new(tex.outputs["Object"], nt.inputs[0])
        ramp = t.nodes.new("ShaderNodeValToRGB")
        ramp.location = (-310, 190)
        for e, k in zip(ramp.color_ramp.elements, [0.34, 1.6]):
            e.color = (*[k * c for c in col], 1)
        t.links.new(nt.outputs[0], ramp.inputs[0])
        t.links.new(ramp.outputs[0], b.inputs[0])
    return m


class Batch:
    def __init__(self, name, root):
        self.name = name
        self.root = root
        self.v = []
        self.fs = []
        self.ids = []
        self.ms = []
        self.smooth = []

    def out(self):
        mesh = bpy.data.meshes.new(self.name)
        mesh.from_pydata(self.v, [], self.fs)
        for m in self.ms:
            mesh.materials.append(m)
        mesh.polygons.foreach_set("material_index", self.ids)
        mesh.polygons.foreach_set("use_smooth", self.smooth)
        obj = bpy.data.objects.new(self.name, mesh)
        bpy.context.collection.objects.link(obj)
        obj.parent = self.root
        return obj

    def face(self, m, idx, smooth=False):
        if m not in self.ms:
            self.ms.append(m)
        self.ids.append(self.ms.index(m))
        self.fs.append(idx)
        self.smooth.append(smooth)

    def box(self, c, size, m, a=X, b=Y, d=Z):
        k = len(self.v)
        u, v, w = size
        for j in range(8):
            self.v.append(
                V(c)
                + a * ((j % 2 - 0.5) * u)
                + b * (((j // 2) % 2 - 0.5) * v)
                + d * ((j // 4 - 0.5) * w)
            )
        for face in [(2, 3, 1, 0), (4, 5, 7, 6), (0, 1, 5, 4), (3, 2, 6, 7), (2, 0, 4, 6), (1, 3, 7, 5)]:
            self.face(m, tuple(i + k for i in face))

    def beam(self, p, q, width, depth, m):
        a = V(q) - V(p)
        b = Z.cross(a).normalized() if abs(a.normalized().z) < 0.9999 else X
        self.box(
            (V(p) + V(q)) * 0.5, (a.length, width, depth), m, a.normalized(), b, a.normalized().cross(b)
        )

    def spin(self, c, list_rz, m, n=16):
        rings = []
        for r, z in list_rz:
            rings.append([V(c) + V((r * cos(tau * j / n), r * sin(tau * j / n), z)) for j in range(n)])
        self.rings(rings, m)

    def rings(self, rings, m):
        k = len(self.v)
        n = len(rings[0])
        self.face(m, tuple(reversed(range(k, k + n))))
        for i, ring in enumerate(rings):
            self.v.extend(ring)
            if i == 0:
                continue
            for j in range(n):
                a = k + j
                b = k + ((j + 1) % n)
                self.face(m, (a, b, b + n, a + n), True)
            k += n
        self.face(m, tuple(range(k, k + n)))

    def tube(self, path, r, m, n=6):
        path = list(map(V, path))
        rings = []
        for i, p in enumerate(path):
            a = (path[min(i + 1, len(path) - 1)] - path[max(0, i - 1)]).normalized()
            b = Z.cross(a).normalized() if abs(a.z) < 0.99 else X
            d = a.cross(b).normalized()
            rings.append([p + r * (cos(tau * j / n) * b + sin(tau * j / n) * d) for j in range(n)])
        self.rings(rings, m)


def build():
    rng = random.Random(453)
    root = bpy.data.objects.new("江上 · 望月榭", None)
    bpy.context.collection.objects.link(root)
    main = material("髹朱", (0.253, 0.042, 0.016), 0.32, grain=True)
    dark = material("乌木", (0.052, 0.014, 0.008), 0.32, grain=True)
    red = material("朱红", (0.39, 0.05, 0.016), 0.38)
    floor = [
        material(
            "樟木 " + str(i), (0.16 + i * 0.017, 0.057 + i * 0.007, 0.024 + i * 0.002), 0.325, grain=True
        )
        for i in range(3)
    ]
    jade = material("铜青", (0.014, 0.092, 0.09), 0.34, 0.22)
    tile = material("黛瓦", (0.035, 0.066, 0.086), 0.34, 0.2, grain=True)
    trim = material("琉璃", (0.067, 0.134, 0.15), 0.27, 0.34)
    metal = material("鎏金", (0.73, 0.354, 0.079), 0.29, 0.58, 0.026)
    brass = material("古铜", (0.34, 0.113, 0.031), 0.3, 0.44)
    stone = material("青石", (0.166, 0.168, 0.168), 0.66, grain=True)
    silk = material("绛纱", (0.58, 0.040, 0.009), 0.5, 0, 0.11)
    fire = material("烛火", (1.0, 0.243, 0.046), 0.5, 0, 4.3)
    gold = material("金穗", (0.95, 0.4, 0.056), 0.47, 0.27, 0.21)
    deck = Batch("楠木台 · 倚水轩窗", root)
    for i in range(28):
        deck.box((0, (i - 13.5) * 5 / 28, -0.046), (7.0, 5 / 28 - 0.004, 0.092), rng.choice(floor))
    for s in [-1, 1]:
        for x in (-3.15, -1.13, 1.13, 3.15):
            o = V((x, s * 2.19, 0))
            deck.spin(
                o, [(0.217, -1.62), (0.217, -0.53), (0.228, -0.45), (0.25, -0.38), (0.25, -0.32)], dark
            )
            deck.spin(o, [(0.226, -0.58), (0.226, -0.525)], brass)
            deck.box(o - Z * 0.268, (0.55, 0.56, 0.26), main)
        for z, d, m in [(-0.108, 0.125, dark), (-0.22, 0.135, main), (-0.3, 0.028, brass)]:
            deck.box((0, s * 2.4, z), (6.98, 0.177, d), m)
            deck.box((s * 3.406, 0, z), (0.175, 4.82, d), m)
    for x in (-3.15, -1.13, 1.13, 3.15):
        deck.box((x, 0, -0.243), (0.23, 5.09, 0.26), main)

    def railing(p, q, n):
        p = V(p)
        q = V(q)
        d = (q - p) / n
        u = d.normalized()
        for i in range(n + 1):
            c = p + d * i
            deck.box(c + 0.367 * Z, (0.113, 0.113, 0.734), main)
            deck.box(c + 0.748 * Z, (0.143, 0.143, 0.06), brass)
            deck.spin(
                c,
                [(0.064, 0.77), (0.045, 0.81), (0.057, 0.855), (0.044, 0.88), (0.005, 0.918)],
                metal,
                8,
            )
            if i == n:
                break
            for z, w, h, m in [
                (0.184, 0.07, 0.082, dark),
                (0.55, 0.066, 0.056, main),
                (0.68, 0.108, 0.088, main),
                (0.73, 0.085, 0.013, brass),
            ]:
                deck.beam(c + Z * z, c + Z * z + d, w, h, m)
            for sign in (-1, 1):
                a = c + d * 0.5 + sign * 0.209 * u + Z * 0.365
                for z in (0.22, 0.51):
                    deck.beam(a, c + d * 0.5 + Z * z, 0.041, 0.041, red)
                deck.beam(
                    c + d * (0.5 + sign * 0.303) + Z * 0.222,
                    c + d * (0.5 + sign * 0.303) + Z * 0.52,
                    0.043,
                    0.048,
                    main,
                )

    railing((-3.25, 2.29, 0), (3.25, 2.29, 0), 6)
    for s in [-1, 1]:
        railing((3.25 * s, -2.28, 0), (3.25 * s, 2.29, 0), 4)
        railing((3.25 * s, -2.28, 0), (2.31 * s, -2.28, 0), 1)
    deck.out()
    col = Batch("华柱 · 梁枋斗拱", root)

    def rim(a, b, z, w, h, m):
        for s in [-1, 1]:
            col.box((0, s * b, z), (2 * a + w, w, h), m)
            col.box((s * a, 0, z), (w, 2 * b, h), m)

    for sx in [-1, 1]:
        for sy in [-1, 1]:
            p = V((sx * 2.90, sy * 1.95, 0))
            col.box(p + Z * 0.052, (0.47, 0.47, 0.104), stone)
            col.spin(
                p,
                [
                    (0.222, 0.104),
                    (0.222, 0.14),
                    (0.185, 0.17),
                    (0.205, 0.23),
                    (0.196, 0.29),
                    (0.166, 0.325),
                ],
                stone,
                24,
            )
            col.spin(p, [(0.158, 0.32), (0.149, 1.95), (0.142, 2.55), (0.165, 2.74)], main, 24)
            for z, w, r, m in [
                (0.329, 0.11, 0.164, brass),
                (0.44, 0.019, 0.163, metal),
                (0.493, 0.018, 0.161, brass),
                (2.30, 0.021, 0.149, metal),
                (2.36, 0.092, 0.155, brass),
                (2.45, 0.022, 0.157, metal),
            ]:
                col.spin(p, [(r, z), (r, z + w)], m, 24)
            for a in (X, Y):
                for s in (-1, 1):
                    for h in (0, 0.13):
                        col.beam(
                            p + a * s * 0.10 + Z * (2.39 + h),
                            p + a * s * (0.53 + h) + Z * (2.76 + h),
                            0.113,
                            0.128,
                            jade if h else main,
                        )
                        col.box(p + a * s * (0.56 + h) + Z * (2.756 + h), (0.148, 0.148, 0.104), red)
                        col.box(p + a * s * (0.56 + h) + Z * (2.708 + h), (0.154, 0.154, 0.018), metal)
                col.box(p + Z * 2.727, (1.36, 0.136, 0.113), main, a, Z.cross(a))
                col.box(p + Z * 2.958, (1.76, 0.17, 0.122), main, a, Z.cross(a))
            col.box(p + Z * 2.548, (0.39, 0.39, 0.18), main)
            col.box(p + Z * 2.614, (0.425, 0.425, 0.027), metal)
            c = p + Z * 2.8
            col.beam(c, c + V((sx * 0.97, sy * 0.97, 0.66)), 0.147, 0.19, main)
    for z, w, h, m in [
        (2.797, 0.186, 0.169, jade),
        (2.693, 0.198, 0.04, brass),
        (2.89, 0.22, 0.04, metal),
        (3.01, 0.235, 0.185, main),
        (3.16, 0.312, 0.125, dark),
    ]:
        rim(2.9, 1.95, z, w, h, m)
    for s in (-1, 1):
        for a, b, n in [(X, Y, 23), (Y, X, 15)]:
            for j in range(-n // 2 + 1, n // 2 + 1):
                p = a * j * 0.242 + b * s * (2.045 if a == X else 2.995) + Z * 2.796
                col.box(p, (0.077, 0.018, 0.077), metal, (a + Z).normalized(), b, (Z - a).normalized())
    for z, w, h, m in [
        (4.24, 0.15, 0.74, main),
        (4.25, 0.18, 0.189, jade),
        (4.13, 0.22, 0.041, brass),
        (4.36, 0.21, 0.032, metal),
        (4.45, 0.26, 0.147, main),
    ]:
        rim(1.95, 1.05, z, w, h, m)
    for sx in [-1, 1]:
        for sy in [-1, 1]:
            p = V((sx * 1.95, sy * 1.05, 4.29))
            col.beam(p, p + V((sx * 0.61, sy * 0.62, 0.426)), 0.118, 0.155, red)
            col.box(p + Z * 0.15, (0.327, 0.327, 0.238), main)
    col.out()
    for level, (a, b, aa, bb, z, height, lift) in enumerate(
        [(4.10, 3.14, 1.97, 1.07, 3.04, 1.07, 0.556), (2.84, 1.96, 1.015, 0.018, 4.49, 1.215, 0.431)]
    ):
        roof = Batch(["重檐 · 飞角", "碧瓦 · 鸱吻"][level], root)
        for side in range(4):
            h = (X, Y, -X, -Y)[side]
            v = h.cross(Z)
            w, d, ww, dd = (a, b, aa, bb) if side % 2 == 0 else (b, a, bb, aa)

            def pos(f, t):
                return (
                    h * f * (w + (ww - w) * t)
                    + v * (d + (dd - d) * t)
                    + Z * (z + height * (0.43 * t + 0.57 * t * t) + lift * abs(f) ** 4 * (1 - t) ** 2.2)
                )

            # Smooth, concave swept roof and a wood soffit
            n = int(round(w * 2 / 0.157))
            for g, m in [(0, tile), (-0.122, dark)]:
                k = len(roof.v)
                for j in range(13):
                    for i in range(n + 1):
                        roof.v.append(pos(2 * i / n - 1, j / 12) + Z * g)
                        if i == 0 or j == 0:
                            continue
                        s = k + j * (n + 1) + i
                        idx = (s - n - 2, s - n - 1, s, s - 1)
                        roof.face(m, idx if g == 0 else idx[::-1], True)
            for i in range(n):
                f, g = 2 * i / n - 1, 2 * (i + 1) / n - 1
                p, q = pos(f, 0), pos(g, 0)
                roof.beam(p - Z * 0.074, q - Z * 0.074, 0.082, 0.148, main)
                roof.beam(p - Z * 0.082 + v * 0.043, q - Z * 0.082 + v * 0.043, 0.021, 0.017, metal)
                roof.beam(p - Z * 0.146, q - Z * 0.146, 0.095, 0.044, jade)
                # section of half-round glazed tile and circular end
                f += 1 / n
                roof.tube([pos(f, j / 8) + Z * 0.011 for j in range(9)], 0.034, trim, 7)
                o = pos(f, 0)
                roof.tube([o - v * 0.015, o + v * 0.053], 0.051, tile, 10)
                roof.tube([o + v * 0.052, o + v * 0.061], 0.035, brass, 8)
                if i % 2 == 0:
                    roof.beam(o - v * 0.028 - 0.172 * Z, pos(f, 0.51) - Z * 0.159, 0.071, 0.072, main)
                    roof.beam(o - v * 0.028 - 0.172 * Z, o - 0.17 * Z, 0.079, 0.079, metal)
            # ridge meets the upturned eave, tip flared upward
            path = [pos(1, j / 13) for j in range(13, -1, -1)]
            ext = h + v
            path.extend([path[-1] + ext * 0.113 + Z * 0.151, path[-1] + ext * 0.174 + Z * 0.302])
            for u, k, m in [(0.051, 0.099, tile), (0.146, 0.025, metal), (0.198, 0.046, trim)]:
                roof.tube([p + Z * u for p in path], k, m, 8)
            o = path[-1]
            roof.spin(o, [(0.089, 0.143), (0.071, 0.249), (0.017, 0.399)], metal, 8)
            for j in range(4):
                p = pos(1, 0.125 + j * 0.081) + Z * 0.206
                roof.spin(
                    p,
                    [(0.06, 0), (0.05, 0.081), (0.065, 0.109), (0.043, 0.158), (0.009, 0.177)],
                    brass if j else metal,
                    8,
                )
            if not level:
                roof.beam(pos(1, 1), pos(-1, 1), 0.185, 0.206, dark)
        if level:
            for u, w, hi, m in [
                (0, 0.288, 0.202, tile),
                (0.125, 0.183, 0.073, metal),
                (0.229, 0.216, 0.136, trim),
            ]:
                roof.box((0, 0, z + height + u), (2.16, w, hi), m)
            for sign in (-1, 1):
                o = X * sign * 0.955 + Z * (z + height)
                roof.tube(
                    [
                        o + V((x * sign, 0, zz))
                        for x, zz in [(0, 0.138), (0.168, 0.211), (0.265, 0.347), (0.309, 0.493)]
                    ],
                    0.102,
                    tile,
                    9,
                )
                roof.spin(
                    o + X * sign * 0.31,
                    [(0.109, 0.45), (0.11, 0.51), (0.056, 0.639), (0.006, 0.762)],
                    metal,
                    9,
                )
                roof.tube(
                    [
                        o + V((x * sign, 0, zz))
                        for x, zz in [
                            (-0.201, 0.28),
                            (-0.055, 0.32),
                            (0.09, 0.421),
                            (0.235, 0.543),
                            (0.315, 0.645),
                        ]
                    ],
                    0.029,
                    metal,
                )
            roof.spin(
                (0, 0, z + height),
                [(0.15, 0.291), (0.098, 0.406), (0.083, 0.45), (0.108, 0.54), (0.016, 0.689)],
                metal,
                12,
            )
        roof.out()
    # Corner wind chimes and silk streamers with two oscillating shape keys
    for sx in [-1, 1]:
        for sy in [-1, 1]:
            phi = rng.uniform(-2.5, 2.5)
            corner = V((4.01 * sx, 3.05 * sy, 3.31))
            bell = Batch("檐铃", root)
            bell.spin((0, 0, 0), [(0.008, -0.29), (0.008, 0.086)], brass, 6)
            bell.spin(
                (0, 0, 0),
                [
                    (0.125, -0.372),
                    (0.125, -0.351),
                    (0.093, -0.31),
                    (0.086, -0.199),
                    (0.056, -0.146),
                    (0.009, -0.124),
                ],
                brass,
            )
            bell.spin((0, 0, 0), [(0.129, -0.368), (0.129, -0.35)], metal)
            bell.spin((0, 0, 0), [(0.042, -0.428), (0.052, -0.392), (0.006, -0.34)], metal)
            bell.spin((0, 0, 0), [(0.008, -0.56), (0.008, -0.361)], brass, 6)
            bell.spin(
                (0, 0, 0), [(0.019, -0.562), (0.034, -0.534), (0.034, -0.511), (0.019, -0.478)], gold, 8
            )
            obj = bell.out()
            obj.location = corner
            for j in range(0, 2017, 8):
                obj.rotation_euler = (
                    0.061 * sin(j * 0.064 + phi),
                    -0.20 - 0.092 * sin(j * 0.061 + phi) - 0.046 * cos(j * 0.108 + phi),
                    0,
                )
                obj.keyframe_insert(data_path="rotation_euler", frame=1 + j)
            ribbon = Batch("寄风 · 绛绡", obj)
            for i in range(27):
                u = i / 26
                k = len(ribbon.v)
                center = V((0.843 * u**1.48, 0.067 * sin(u * 7), -0.536 - 0.934 * u + 0.157 * u * u))
                axis = V((0.83 * cos(4 * u), sin(4 * u), 0.73 * u * cos(4 * u))).normalized()
                for s in (-1, -0.85, 0.85, 1):
                    ribbon.v.append(center + 0.066 * s * axis)
                if i:
                    for j in range(3):
                        n = k + j
                        ribbon.face(silk if j == 1 else brass, (n - 4, n - 3, n + 1, n), True)
            strip = ribbon.out()
            strip.shape_key_add(name="静")
            for a in range(2):
                key = strip.shape_key_add(name=["轻风", "徘徊"][a])
                key.slider_min = -1
                for i, point in enumerate(key.data):
                    u = (i // 4) / 26
                    point.co += V(
                        (
                            0.079 * u * sin(6 * u + a * pi / 2),
                            0.134 * u * sin(7 * u + a * pi / 2),
                            0.189 * u * sin(8 * u + a * pi / 2),
                        )
                    )
                for j in range(0, 2017, 8):
                    key.value = sin(0.089 * j + phi - a * pi / 2)
                    key.keyframe_insert("value", frame=j + 1)
    # Lanterns on iron hooks
    lantern = Batch("四壁灯火", root)
    for x in (-2.2, 2.2):
        for y in (-2.34, 2.34):
            p = V((x, y, 2.14))
            lantern.spin(p, [(0.011, 0.312), (0.011, 1.224)], brass, 6)
            rzs = [
                (0.139, -0.326),
                (0.183, -0.298),
                (0.222, -0.233),
                (0.247, -0.119),
                (0.25, 0),
                (0.247, 0.119),
                (0.222, 0.233),
                (0.183, 0.298),
                (0.139, 0.326),
            ]
            lantern.spin(p, rzs, fire, 32)
            for s in (-1, 1):
                lantern.spin(p, [(0.146, 0.36 * s - 0.036), (0.153, 0.36 * s + 0.036)], dark)
                for u in (0.328, 0.385):
                    lantern.spin(p, [(0.16, u * s - 0.008), (0.16, u * s + 0.008)], metal, 24)
            for i in range(16):
                ang = i * tau / 16
                a = V((cos(ang), sin(ang), 0))
                lantern.tube([p + Z * h + a * (r + 0.001) for r, h in rzs], 0.006, red, 5)
            for r, h in rzs[1:-1:2]:
                lantern.spin(p, [(r + 0.003, h - 0.005), (r + 0.003, h + 0.005)], brass, 32)
            lantern.spin(p, [(0.012, -0.544), (0.012, -0.369)], metal, 8)
            lantern.spin(p, [(0.009, -0.56), (0.05, -0.52), (0.044, -0.473), (0.008, -0.447)], gold, 8)
            lantern.spin(p, [(0.047, -0.883), (0.031, -0.592), (0.013, -0.535)], silk, 10)
            for j in range(9):
                a = V((cos(j * tau / 9), sin(j * tau / 9), 0))
                lantern.tube([p - 0.579 * Z + 0.023 * a, p - 0.916 * Z + 0.056 * a], 0.006, gold, 4)
            data = bpy.data.lights.new("流光", "POINT")
            data.color = (1, 0.326, 0.079)
            data.energy = 63
            data.shadow_soft_size = 0.33
            lamp = bpy.data.objects.new("灯火", data)
            bpy.context.collection.objects.link(lamp)
            lamp.parent = root
            lamp.location = p + V((0, -math.copysign(0.29, y), -0.24))
    lantern.out()
    return root
