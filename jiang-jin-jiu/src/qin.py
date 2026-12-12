"""七弦 · JiangJinJiu. All lengths are metres. Uses the pavilion mesh builder."""

import bpy, math, random
from math import pi, sin, cos, tau, exp
from mathutils import Vector as V
from pavilion import Batch, X, Y, Z


def mat(name, rgb, rough=0.34, metal=0, glow=0):
    m = bpy.data.materials.new("琴 · " + name)
    m.use_nodes = True
    m.diffuse_color = (*rgb, 1)
    b = m.node_tree.nodes.get("Principled BSDF")
    for k, x in [
        ("Base Color", (*rgb, 1)),
        ("Roughness", rough),
        ("Metallic", metal),
        ("Emission Color", (*rgb, 1)),
        ("Emission Strength", glow),
    ]:
        b.inputs[k].default_value = x
    return m


def lacquer():
    m = mat("断纹 · 鹿角霜", (0.026, 0.008, 0.006), 0.21)
    tree = m.node_tree
    b = tree.nodes.get("Principled BSDF")
    b.inputs["Coat Weight"].default_value = 0.53
    b.inputs["Coat Roughness"].default_value = 0.145

    def node(name, x, y):
        n = tree.nodes.new("ShaderNode" + name)
        n.location = (x, y)
        return n

    def link(f, t, s=0, r=0):
        tree.links.new(f.outputs[r], t.inputs[s])

    tex = node("TexCoord", -1350, 40)
    scale = node("VectorMath", -1120, 40)
    scale.operation = "MULTIPLY"
    scale.inputs[1].default_value = (1, 0.49, 0.68)
    link(tex, scale, 0, "Object")
    no = node("TexNoise", -887, 220)
    no.inputs["Scale"].default_value = 15
    no.inputs["Detail"].default_value = 5.5
    no.inputs["Roughness"].default_value = 0.67
    link(scale, no)
    vv = node("TexVoronoi", -840, -111)
    vv.feature = "DISTANCE_TO_EDGE"
    vv.inputs["Scale"].default_value = 41
    link(scale, vv)
    e = node("Math", -610, -111)
    e.operation = "LESS_THAN"
    link(vv, e)
    e.inputs[1].default_value = 0.009
    f = node("Math", -430, 126)
    f.operation = "MULTIPLY_ADD"
    link(e, f)
    f.inputs[1].default_value = 0.135
    link(no, f, 2)
    ramp = node("ValToRGB", -239, 183)
    cs = ramp.color_ramp
    cs.elements[0].position = 0.18
    cs.elements[0].color = (0.002, 0.001, 0.001, 1)
    cs.elements[1].position = 0.96
    cs.elements[1].color = (0.21, 0.023, 0.009, 1)
    mid = cs.elements.new(0.59)
    mid.color = (0.026, 0.007, 0.006, 1)
    link(f, ramp)
    link(ramp, b, 0)
    bump = node("Bump", -230, -220)
    bump.inputs["Strength"].default_value = 0.26
    bump.inputs["Distance"].default_value = 0.00008
    bump.invert = True
    link(f, bump, "Height")
    link(bump, b, "Normal")
    return m


def build():
    root = bpy.data.objects.new("琴 · 松风", None)
    root.empty_display_size = 0.116
    bpy.context.collection.objects.link(root)
    black = lacquer()
    ebony = mat("乌木", (0.021, 0.011, 0.006), 0.231)
    cin = mat("朱砂", (0.345, 0.023, 0.006), 0.21)
    ivory = mat("螺钿", (0.785, 0.723, 0.554), 0.21, 0.24, 0.092)
    silk = mat("冰弦", (0.78, 0.626, 0.41), 0.29, 0.43, 0.14)
    old = mat("古铜", (0.272, 0.089, 0.015), 0.32, 0.68)
    au = mat("描金", (0.884, 0.47, 0.136), 0.29, 0.63, 0.05)
    cord = mat("绛穗", (0.61, 0.021, 0.007), 0.44, 0, 0.043)
    gold = mat("捻丝", (0.91, 0.319, 0.044), 0.43, 0.16)
    jade = mat("玉轸", (0.086, 0.266, 0.216), 0.22, 0.14)
    rng = random.Random(12)
    q = Batch("琴身 · 伏羲式", root)
    # Rounded waist, shoulders and tail, gently arched playing surface
    ctrl = [
        (-0.625, 0.077),
        (-0.608, 0.082),
        (-0.56, 0.083),
        (-0.54, 0.078),
        (-0.517, 0.068),
        (-0.475, 0.066),
        (-0.45, 0.07),
        (-0.428, 0.084),
        (-0.387, 0.087),
        (-0.366, 0.078),
        (-0.35, 0.074),
        (-0.296, 0.072),
        (-0.249, 0.076),
        (-0.229, 0.084),
        (-0.192, 0.092),
        (0.06, 0.095),
        (0.311, 0.112),
        (0.391, 0.114),
        (0.418, 0.109),
        (0.448, 0.093),
        (0.481, 0.09),
        (0.506, 0.093),
        (0.527, 0.106),
        (0.57, 0.108),
        (0.607, 0.108),
        (0.625, 0.105),
    ]
    grid = []
    for (a, r), (b, s) in zip(ctrl, ctrl[1:]):
        n = max(6, int((b - a) * 84))
        for i in range(n):
            t = i / n
            grid.append((a + (b - a) * t, r + (s - r) * t * t * (3 - 2 * t)))
    grid.append(ctrl[-1])

    def top(x, y):
        return 0.088 + 0.002 * x - 0.98 * y * y

    def pt(x, y):
        return V((x, y, top(x, y)))

    def shell(z1, z2, g, m):
        rings = []
        for x, rad in grid:
            r = rad + g
            if z2 is None:
                ring = [
                    (r - 0.005, z1),
                    (r, z1 + 0.004),
                    (r, top(x, r) - 0.006),
                    (r - 0.0017, top(x, r) - 0.0023),
                ]
                ring.extend([(u, top(x, u)) for j in range(41) for u in [(r - 0.005) * (1 - j / 20)]])
                ring.extend(
                    [
                        (-r + 0.0017, top(x, -r) - 0.0023),
                        (-r, top(x, -r) - 0.006),
                        (-r, z1 + 0.004),
                        (-r + 0.005, z1),
                    ]
                )
            else:
                ring = [
                    (r - 0.003, z1),
                    (r, z1 + 0.001),
                    (r, z2 - 0.001),
                    (r - 0.002, z2),
                    (-r + 0.002, z2),
                    (-r, z2 - 0.001),
                    (-r, z1 + 0.001),
                    (-r + 0.003, z1),
                ]
            rings.append([V((x, y, z)) for y, z in ring])
        q.rings(rings, m)

    shell(0.036, 0.047, -0.001, ebony)
    shell(0.046, 0.052, 0.00044, cin)
    shell(0.051, 0.053, 0, old)
    shell(0.052, None, 0, black)
    for sign in [-1, 1]:
        q.tube([V((x, sign * (r + 0.00027), 0.049)) for x, r in grid], 0.00061, au)
        q.tube([pt(x, sign * (r - 0.0074)) for x, r in grid], 0.00042, au)
        # Goose feet
        p = V((-0.433, 0.042 * sign, 0))
        q.spin(
            p,
            [(0.018, 0), (0.018, 0.004), (0.012, 0.009), (0.012, 0.027), (0.017, 0.031), (0.018, 0.036)],
            ebony,
        )
        q.spin(p, [(0.014, 0.018), (0.014, 0.024)], old)
        q.spin(p, [(0.0143, 0.021), (0.0143, 0.022)], au)
        q.spin(
            (0.543, sign * 0.087, 0),
            [(0.012, 0), (0.014, 0.003), (0.014, 0.029), (0.019, 0.033), (0.019, 0.036)],
            ebony,
        )
    for x, rad, h in [(-0.598, 0.062, 0.093), (0.545, 0.092, 0.102)]:
        rings = []
        for j in range(31):
            y = rad * (2 * j / 30 - 1)
            a = h - y * y * 0.98
            rings.append(
                [
                    V((x + dx, y, z))
                    for dx, z in [
                        (-0.006, 0.076),
                        (-0.006, a - 0.001),
                        (-0.004, a),
                        (0.003, a),
                        (0.006, a - 0.004),
                        (0.006, 0.076),
                    ]
                ]
            )
        q.rings(rings, ebony)
        q.tube(
            [
                V((x - 0.0062, y, h - y * y * 0.98 - 0.0033))
                for y in [rad * (2 * j / 30 - 1) for j in range(31)]
            ],
            0.00058,
            au,
        )
    # An inlaid dot for each harmonic, larger centre marker
    for i, k in enumerate(
        [1 / 8, 1 / 6, 1 / 5, 1 / 4, 1 / 3, 2 / 5, 1 / 2, 3 / 5, 2 / 3, 3 / 4, 4 / 5, 5 / 6, 7 / 8]
    ):
        x = 0.545 - 1.143 * k
        y = 0.071 - 0.020 * k
        p = pt(x, y)
        r = 0.0058 if i == 6 else 0.00415
        q.spin(p, [(r + 0.00085, -0.001), (r + 0.00085, 0.00069)], au, 20)
        q.spin(p, [(r, 0.00061), (r, 0.00097), (r * 0.86, 0.00131)], ivory, 20)
    # Gilt sprig at the head outside the strings
    for m in (-1, 1):
        q.tube([pt(0.617, m * (j / 20) * 0.096) for j in range(21)], 0.00052, au)
        q.tube([pt(-0.619, m * (j / 20) * 0.066) for j in range(21)], 0.00052, au)
    for x, y, s in [(0.614, -0.083, 1), (0.569, 0.09, -1)]:
        path = [
            (x + s * dx, y + s * dy)
            for dx, dy in [
                (0, 0),
                (-0.013, 0.023),
                (-0.016, 0.039),
                (-0.027, 0.05),
                (-0.031, 0.061),
                (-0.037, 0.069),
            ]
        ]
        q.tube([pt(x, y) for x, y in path], 0.00059, au)
        for i, sign in [(1, 1), (2, -1), (3, 1), (4, -1)]:
            px, py = path[i]
            px += s * sign * 0.0071
            py += s * 0.005
            q.tube([pt(*path[i]), pt(px, py)], 0.00036, au)
            for j in range(5):
                p = pt(px + 0.0026 * cos(j * tau / 5), py + 0.0026 * sin(j * tau / 5))
                q.spin(p, [(0.00173, -0.00028), (0.00162, 0.00052)], cin if i % 2 else au, 8)
            q.spin(pt(px, py), [(0.00094, 0), (0.00094, 0.00052)], ivory, 8)
    for i in range(7):
        y = (3 - i) * 0.0167
        p = V((0.559, y, 0.0))
        q.spin(
            p,
            [
                (0.004, 0.001),
                (0.0075, 0.005),
                (0.006, 0.015),
                (0.006, 0.021),
                (0.0075, 0.025),
                (0.0075, 0.029),
                (0.004, 0.033),
                (0.004, 0.036),
            ],
            jade,
            10,
        )
        q.spin(p, [(0.0078, 0.006), (0.0078, 0.008)], au, 10)
        q.spin(p, [(0.0078, 0.026), (0.0078, 0.027)], au, 10)
        p = pt(0.564, y)
        q.spin(p, [(0.0034, -0.0006), (0.0034, 0.0012)], au, 12)
        a = V((-0.598, y * 0.727, 0.093 - (y * 0.727) ** 2 * 0.98 + 0.00054))
        b = V((0.545, y, 0.102 - y * y * 0.98 + 0.00054))
        rad = 0.00075 - i * 0.000044
        q.tube(
            [
                a,
                (-0.626, y * 0.727, 0.087 - y * y * 0.56),
                (-0.627, y * 0.727, 0.042),
                (-0.619, y * 0.727, 0.033),
                (-0.434, math.copysign(0.042, y), 0.026),
            ],
            rad,
            silk,
        )
        q.tube([b, p], rad, silk)
        q.tube([p.lerp(b, 0.056), p.lerp(b, 0.49)], 0.00134, cord, 8)
        q.tube([p.lerp(b, 0.47), p.lerp(b, 0.58)], 0.00133, au, 8)
        # Actual vibrating silk strings. Low-frequency envelope sampled at 24fps
        string = Batch("宫商角徵羽文武"[i] + "弦", root)
        string.tube([a.lerp(b, j / 64) for j in range(65)], rad, silk, 8)
        obj = string.out()
        obj.shape_key_add(name="静")
        pluck = obj.shape_key_add(name="拨")
        pluck.slider_min = -1
        for j, point in enumerate(pluck.data):
            t = (j // 8) / 64
            point.co += V((0, 0.00327 * sin(pi * t), 0.00097 * sin(2 * pi * t)))
        hits = [41.53 + i * 0.049, 42 + 0.055 * (6 - i), 45.026 + 0.062 * i, 47.86 + 0.041 * i]
        for t, rate, notes in [
            (43.1, 0.183, [5, 6, 5, 4, 3, 2, 1, 0, 0, 1]),
            (45.92, 0.181, [2, 3, 4, 5, 6, 5, 4, 3, 2, 1, 0]),
        ]:
            hits.extend(t + j * rate for j, note in enumerate(notes) if i == note)
        if i == 0:
            hits.append(45.04)
        for f in range(994, 1186):
            t = (f - 1) / 24
            val = sum(cos((t - s) * (38 + 1.46 * i)) * exp(-6.7 * (t - s)) for s in hits if t >= s)
            pluck.value = max(-1, min(1, val))
            pluck.keyframe_insert("value", frame=f)
    # Pendant cord, bead, and trailing individual silk threads
    q.tube(
        [
            (0.559, -0.05, 0.009),
            (0.563, -0.08, 0.004),
            (0.554, -0.129, 0.003),
            (0.529, -0.146, 0.003),
            (0.49, -0.153, 0.003),
        ],
        0.0022,
        cord,
        10,
    )
    a = V((0.495, -0.152, 0.009))
    d = V((-0.78, -0.625, 0)).normalized()
    n = Z.cross(d)
    for offset, len_, r, m in [
        (0, 0.006, 0.009, au),
        (0.006, 0.016, 0.01, jade),
        (0.022, 0.004, 0.009, au),
        (0.026, 0.004, 0.007, cord),
        (0.030, 0.014, 0.009, cin),
        (0.044, 0.002, 0.01, gold),
    ]:
        q.tube([a + offset * d, a + (offset + len_) * d], r, m, 14)
    for j in range(61):
        s = rng.uniform(-1, 1)
        p = a + d * 0.046 + s * 0.008 * n
        length = rng.uniform(0.128, 0.146)
        path = []
        for k in range(12):
            t = k / 11
            path.append(
                p
                + length * t * d
                + n * (-0.012 * sin(t * 3.712) + s * t * 0.011)
                + Z * (0.002 * rng.random() - 0.007 * t**0.42)
            )
        q.tube(path, 0.00071, gold if j % 7 == 0 else cord, 5)
    q.out()
    return root
