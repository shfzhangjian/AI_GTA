"""A flying red-crowned crane. build(offset=0) returns a free +X-facing pivot.
Offset is measured in frames; the motion is authored at 24 frames/second.
"""

import bpy
from math import sin, cos, tau, pi
from mathutils import Vector


def build(offset=0):
    mats = []
    for name, color in zip(
        ["雪羽", "银翎", "墨羽", "丹顶", "青喙", "漆眸", "鳞足", "飞羽", "琥珀"],
        [
            (0.85, 0.84, 0.77),
            (0.63, 0.66, 0.68),
            (0.009, 0.013, 0.018),
            (0.61, 0.022, 0.007),
            (0.34, 0.257, 0.13),
            (0.002, 0.003, 0.004),
            (0.05, 0.041, 0.039),
            (0.022, 0.028, 0.037),
            (0.48, 0.21, 0.052),
        ],
    ):
        key = "丹鹤 · " + name
        m = bpy.data.materials.get(key)
        if not m:
            m = bpy.data.materials.new(key)
            m.diffuse_color = (*color, 1)
            m.use_nodes = True
            b = m.node_tree.nodes.get("Principled BSDF")
            b.inputs["Base Color"].default_value = m.diffuse_color
            b.inputs["Roughness"].default_value = 0.17 if name == "漆眸" else 0.64
            b.inputs["Specular IOR Level"].default_value = 0.24
        mats.append(m)
    V = []
    F = []
    M = []

    def store(name, parent, xyz=(0, 0, 0)):
        data = None
        if V:
            data = bpy.data.meshes.new(name)
            data.from_pydata(V, [], F)
            for mat in mats:
                data.materials.append(mat)
            data.polygons.foreach_set("material_index", M)
            data.polygons.foreach_set("use_smooth", [True] * len(F))
            data.update()
            V.clear()
            F.clear()
            M.clear()
        ob = bpy.data.objects.new(name, data)
        bpy.context.collection.objects.link(ob)
        ob.parent = parent
        ob.location = xyz
        return ob

    root = store("云鹤 · 飞行", None)
    root.empty_display_size = 0.16

    def face(p, m):
        F.append(p)
        M.append(m)

    def loft(pts, material, n=10, axis=0):
        # Each section is centre x,y,z and two elliptical radii.
        start = len(V)
        for i, (x, y, z, a, b) in enumerate(pts):
            s = len(V)
            for j in range(n):
                t = j * tau / n
                V.append(
                    (x, y + a * cos(t), z + b * sin(t))
                    if not axis
                    else (x - a * cos(t), y, z + b * sin(t))
                )
            if i:
                for k in range(n):
                    j = (k + 1) % n
                    m = material(i, k, n) if callable(material) else material
                    face((s - n + k, s - n + j, s + j, s + k), m)
        face(
            tuple(reversed(range(start, start + n))),
            material(1, 0, n) if callable(material) else material,
        )
        face(tuple(range(s, s + n)), material(len(pts) - 1, 0, n) if callable(material) else material)

    def oval(x, y, z, a, b, c, m, n=10):
        loft(
            [
                (
                    x - a * cos(t * pi / 8),
                    y,
                    z,
                    b * max(0.03, sin(t * pi / 8)),
                    c * max(0.03, sin(t * pi / 8)),
                )
                for t in range(9)
            ],
            m,
            n,
        )

    def plume(base, end, width, m, bulge=0.016, rise=0.012):
        A = Vector(base)
        D = Vector(end) - A
        side = Vector((-D.y, D.x, 0)).normalized()
        # Cambered, rounded and slightly asymmetric overlapping laminae
        s = len(V)
        for h, (f, w) in enumerate(
            ((0, 0.14), (0.31, 0.85), (0.63, 1), (0.84, 0.82), (0.961, 0.47), (1, 0.015))
        ):
            p = A + D * f + Vector((0, 0, bulge * sin(pi * f)))
            edge = side * (width * w)
            V.extend([p - edge * 0.88, p + Vector((0, 0, rise * w)), p + edge])
            if h:
                j = s + h * 3
                for k in (j, j + 1):
                    face((k - 3, k, k + 1, k - 2), m)

    loft(
        [
            (-0.365, 0, 0.007, 0.017, 0.018),
            (-0.26, 0, 0.006, 0.066, 0.054),
            (-0.155, 0, -0.009, 0.106, 0.082),
            (-0.064, 0, -0.017, 0.122, 0.102),
            (0.03, 0, -0.018, 0.127, 0.107),
            (0.104, 0, -0.009, 0.111, 0.096),
            (0.17, 0, 0.003, 0.074, 0.066),
            (0.215, 0, 0.021, 0.041, 0.038),
            (0.238, 0, 0.03, 0.03, 0.027),
        ],
        0,
        18,
    )
    # Black-satin throat with a continuous white nape
    neck = [
        (0.125, -0.008, 0.065),
        (0.168, 0.011, 0.052),
        (0.222, 0.029, 0.039),
        (0.268, 0.046, 0.031),
        (0.321, 0.069, 0.027),
        (0.386, 0.084, 0.025),
        (0.45, 0.091, 0.023),
        (0.52, 0.088, 0.022),
        (0.575, 0.088, 0.022),
        (0.632, 0.098, 0.0225),
        (0.672, 0.106, 0.026),
        (0.694, 0.108, 0.029),
    ]
    loft(
        [(x, 0, z, a, a * 1.11) for x, z, a in neck],
        lambda i, k, n: 0 if i < 3 or 2 <= k <= 5 else 2,
        16,
    )
    oval(0.694, 0, 0.109, 0.061, 0.04, 0.043, 2, 16)
    oval(0.692, 0, 0.143, 0.038, 0.026, 0.014, 3, 14)
    for d in (1, -1):
        oval(0.672, 0.026 * d, 0.124, 0.033, 0.009, 0.013, 0)
        oval(0.71, 0.036 * d, 0.116, 0.010, 0.004, 0.010, 8)
        oval(0.711, 0.039 * d, 0.116, 0.007, 0.003, 0.007, 5)
        oval(0.713, 0.041 * d, 0.118, 0.0016, 0.001, 0.0015, 0, 6)
    loft(
        [
            (0.728, 0, 0.104, 0.021, 0.022),
            (0.752, 0, 0.107, 0.017, 0.018),
            (0.807, 0, 0.107, 0.011, 0.011),
            (0.882, 0, 0.101, 0.002, 0.0012),
        ],
        lambda i, k, n: 6 if k in (6, 13) else 4,
        14,
    )
    for d in (1, -1):
        # Paired legs, tarsus, joints and controlled trailing toes
        y = 0.043 * d
        loft(
            [
                (-0.82, y * 1.4, -0.037, 0.009, 0.009),
                (-0.784, y * 1.4, -0.038, 0.008, 0.008),
                (-0.534, y * 1.34, -0.051, 0.006, 0.007),
                (-0.489, y * 1.25, -0.054, 0.01, 0.01),
                (-0.475, y * 1.24, -0.055, 0.014, 0.013),
                (-0.448, y * 1.22, -0.057, 0.01, 0.01),
                (-0.229, y, -0.065, 0.017, 0.016),
                (-0.163, y, -0.061, 0.022, 0.022),
            ],
            6,
            8,
        )
        for j in (-1, 0, 1):
            loft(
                [
                    (-0.941 + abs(j) * 0.029, y * 1.47 + 0.019 * j, -0.048 - 0.005 * j, 0.001, 0.001),
                    (-0.914 + abs(j) * 0.023, y * 1.46 + 0.016 * j, -0.037 - 0.007 * j, 0.003, 0.003),
                    (-0.856, y * 1.44 + 0.01 * j, -0.035 - 0.004 * j, 0.004, 0.004),
                    (-0.81, y * 1.4, -0.037, 0.005, 0.005),
                ],
                6,
                5,
            )
        oval(-0.184, y, -0.059, 0.105, 0.039, 0.034, 1)
    for i in range(-5, 6):
        f = i / 5
        plume(
            (-0.168, 0.051 * f, 0.035),
            (-0.433 + 0.053 * f * f, 0.124 * f, 0.019 - 0.04 * f * f),
            0.032,
            0 if i % 4 else 1,
            0.014,
            0.005,
        )
    body = store("丹鹤 · 云身", root)
    wings = []
    for sign in (-1, 1):
        # Wings are articulated at shoulder, elbow and wrist.
        parent = body
        for seg in range(3):
            xyz = ((0.013, 0.063, 0.014), (-0.042, 0.269, 0), (0.077, 0.279, 0))[seg]
            if seg == 0:
                sections = [
                    (0.02, -0.047, 0, 0.083, 0.041),
                    (0.012, 0.041, 0, 0.101, 0.048),
                    (-0.026, 0.181, 0, 0.096, 0.041),
                    (-0.042, 0.276, 0, 0.085, 0.029),
                ]
            elif seg == 1:
                sections = [
                    (0.0, -0.013, 0, 0.083, 0.03),
                    (0.012, 0.106, 0, 0.09, 0.036),
                    (0.053, 0.22, 0, 0.085, 0.028),
                    (0.077, 0.285, 0, 0.071, 0.021),
                ]
            else:
                sections = [
                    (0.0, -0.017, 0, 0.067, 0.021),
                    (-0.009, 0.081, 0, 0.063, 0.022),
                    (-0.032, 0.163, 0, 0.046, 0.013),
                    (-0.062, 0.202, 0, 0.018, 0.005),
                ]
            loft(sections, 0, 12, 1)
            if seg < 2:
                for j in range(11):
                    f = j / 10
                    x = -0.042 * f if seg == 0 else 0.077 * f
                    y = 0.267 * f
                    k = seg + f
                    ex = -0.251 - 0.061 * sin(pi * k / 2) - (0.0, -0.042)[seg]
                    plume(
                        (x, y, 0.012),
                        (ex, y + 0.037 * k - 0.021, -0.041 + 0.006 * cos(k * pi)),
                        0.037,
                        0 if j % 5 else 1,
                        0.02,
                        0.006,
                    )
                    for rev in (-1, 1):
                        plume(
                            (x + 0.032, y, rev * 0.026),
                            (ex * 0.67, y + 0.022 * k, -0.009 + rev * 0.014),
                            0.032,
                            0,
                            0.014 * rev,
                            0.004 * rev,
                        )
            else:
                for i in range(13):
                    f = i / 12
                    th = f * 1.62
                    x = -0.015 - 0.048 * f
                    y = 0.008 + 0.117 * f
                    tx = -0.341 * cos(th) + 0.011 * f
                    ty = 0.049 + 0.339 * sin(th)
                    plume(
                        (x, y, 0),
                        (tx, ty, -0.046 - 0.044 * f),
                        0.040 - 0.013 * f,
                        2 if i % 3 else 7,
                        0.025,
                        0.006,
                    )
                    for rev in (-1, 1):
                        plume(
                            (x + 0.034, y, 0.014 * rev),
                            (tx * 0.66, ty * 0.73, -0.015 + 0.012 * rev),
                            0.038,
                            0 if i % 4 else 1,
                            0.012 * rev,
                            0.004 * rev,
                        )
            if sign < 0:
                V[:] = [(x, -y, z) for x, y, z in V]
                F[:] = [tuple(reversed(f)) for f in F]
            parent = store(
                ("肩羽", "肘羽", "长翎")[seg] + ("左" if sign > 0 else "右"),
                parent,
                (xyz[0], sign * xyz[1], xyz[2]),
            )
            wings.append((parent, seg, sign))
    for frame in list(range(1, 2017, 2)) + [2016]:
        f = frame + offset
        t = tau * f / 121
        amp = min(1, max(0, (cos(t - 1.34) + 0.71) * 1.17))
        amp = amp * amp * (3 - 2 * amp)
        phase = t * 7 - 0.52 + 0.14 * sin(t * 2)
        body.location.z = -0.021 * cos(phase) * amp + 0.01 * sin(t)
        body.keyframe_insert(data_path="location", index=2, frame=frame)
        for ob, seg, sign in wings:
            a = (
                0.145 + 0.716 * cos(phase) * amp,
                -0.118 + amp * (0.365 * sin(phase) - 0.081),
                0.034 + amp * (0.372 * sin(phase - 0.58) - 0.067),
            )[seg]
            ob.rotation_euler.x = sign * a
            ob.keyframe_insert(data_path="rotation_euler", index=0, frame=frame)
    return root
