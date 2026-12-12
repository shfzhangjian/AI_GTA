group("06  ·  江上客")
person = obj("江上客", loc=(1.59, 0, 0.062), p=boat)
person.rotation_euler.z = -0.03
silk = basic("月白绫", (0.645, 0.723, 0.714), 0.51, 0, 0.034)
dark = basic("黛青织锦", (0.009, 0.042, 0.049), 0.45, 0.15, 0.04)
hair = basic("青丝", (0.006, 0.003, 0.002), 0.61)
for frame, col in [
    (336, (0.006, 0.003, 0.002)),
    (389, (0.007, 0.005, 0.004)),
    (480, (0.56, 0.6, 0.6)),
    (504, (0.63, 0.67, 0.68)),
    (505, (0.006, 0.003, 0.002)),
]:
    key(nodes.get("Principled BSDF").inputs["Base Color"], "default_value", frame, (*col, 1))
skin = basic("肤", (0.65, 0.32, 0.163), 0.57, 0, 0.014)


def cloth(n, rows, m, p, w=0):
    vv = []
    k = 80
    for z, rx, ry, ox, oy, g in rows:
        for a in np.arange(k) * tau / k:
            f = (
                0.59 * sin(12 * a + z * 2) + 0.26 * sin(19 * a + z * 3) + 0.21 * sin(27 * a + z * 4.51)
            ) * g
            vv.append((ox + rx * (1 + f) * cos(a), oy + ry * (1 + f) * sin(a), z + g * w * cos(8 * a)))
    o = mesh(n, vv, quad(k, len(rows), True), m, True, p)
    mod = o.modifiers.new("织物", "SUBSURF")
    mod.levels = 1
    mod.render_levels = 1
    return o


cloth(
    "袍",
    [
        (-0.028, 0.337, 0.243, -0.088, 0, 0.18),
        (0.078, 0.31, 0.236, -0.058, 0, 0.156),
        (0.35, 0.237, 0.202, -0.037, 0, 0.105),
        (0.8, 0.17, 0.141, 0, 0, 0.093),
        (0.976, 0.164, 0.117, 0, 0, 0.07),
        (1.05, 0.17, 0.124, 0, 0, 0.055),
        (1.26, 0.236, 0.126, 0, 0, 0.043),
        (1.396, 0.225, 0.115, 0, 0, 0.048),
        (1.462, 0.088, 0.087, 0, 0.01, 0.015),
        (1.469, 0.065, 0.054, 0, 0, 0),
    ],
    silk,
    person,
    0.115,
)
cloth(
    "深衣底缘",
    [(0.013, 0.342, 0.246, -0.087, 0, 0.181), (0.074, 0.32, 0.242, -0.062, 0, 0.177)],
    dark,
    person,
    0.1,
)
cloth(
    "缘饰",
    [(0.081, 0.319, 0.244, -0.064, 0, 0.171), (0.093, 0.316, 0.242, -0.063, 0, 0.171)],
    gold,
    person,
    0.1,
)
cloth(
    "革带",
    [
        (0.933, 0.174, 0.13, 0, 0, 0.023),
        (0.946, 0.176, 0.133, 0, 0, 0.023),
        (1.04, 0.17, 0.128, 0, 0, 0.027),
        (1.055, 0.183, 0.138, 0, 0, 0.023),
    ],
    dark,
    person,
)
for z in [0.947, 1.041]:
    o = ring((0, 0, z), 0.177, 0.005, gold, person)
    o.scale.y = 0.76
orb("颈", (0, 0, 1.49), (0.068, 0.065, 0.1), skin, person)
cloth(
    "交领",
    [
        (1.392, 0.156, 0.127, 0, 0, 0.03),
        (1.467, 0.091, 0.088, 0, 0, 0.02),
        (1.491, 0.078, 0.076, 0, 0, 0.02),
    ],
    dark,
    person,
)
for i in [-1, 1]:
    orb("云肩", (0.2 * i, 0.016, 1.338), (0.102, 0.112, 0.086), silk, person)
head = obj("抬首", loc=(0, 0, 1.477), p=person)
for f, x, z in [
    (1, 0, 0),
    (336, -0.16, 0.08),
    (457, -0.23, 0.03),
    (505, -0.07, 0.11),
    (612, 0.134, -0.24),
    (732, 0.14, -0.28),
    (1200, 0.0, 0.11),
    (1500, -0.19, 0.02),
    (1780, 0.19, -0.23),
    (1930, 0, 0),
    (2016, 0.05, 0),
]:
    key(head, "rotation_euler", f, (x, 0, z))
orb("面", (0, 0.025, 0.118), (0.093, 0.098, 0.129), skin, head, 32)
orb("发髻", (0, -0.012, 0.157), (0.112, 0.124, 0.138), hair, head, 40)
orb("束发", (0, -0.036, 0.296), (0.071, 0.068, 0.08), hair, head, 32)
for i in range(42):
    a = tau * i / 42
    path(
        "发绺",
        [
            (0.088 * cos(a), 0.097 * sin(a), 0.088),
            (0.11 * cos(a), -0.017 + 0.121 * sin(a), 0.176),
            (0.088 * cos(a), -0.022 + 0.094 * sin(a), 0.23),
            (0.047 * cos(a), -0.031 + 0.049 * sin(a), 0.27),
            (0.065 * cos(a), -0.033 + 0.062 * sin(a), 0.31),
            (0.036 * cos(a), -0.03 + 0.03 * sin(a), 0.364),
        ],
        hair,
        0.004,
        head,
    )
for h in (0.268, 0.279, 0.287):
    ring((0, -0.033, h), 0.071, 0.006, gold, head)
path("笄", [(-0.143, -0.033, 0.287), (0.136, -0.033, 0.322)], gold, 0.0054, head, radii=[0.29, 1.1])
orb("玉簪", (0.12, -0.033, 0.321), (0.024, 0.009, 0.011), jade, head)


# Wind-bent fabric, three spatial waves sampled by shape keys.
def stream(n, p, m, fn):
    def geo(ph):
        return [fn(j / 48, i / 4 - 0.5, ph) for j in range(49) for i in range(5)]

    o = mesh(n, geo(0), quad(5, 49), m, True, p)
    o.shape_key_add(name="静")
    for i in range(4):
        k = o.shape_key_add(name="风 %d" % i)
        for pt, v in zip(k.data, geo(pi * 0.5 * i)):
            pt.co = v
        for j in range(-1, 116):
            key(k, "value", j * 18 + 1, float(j % 4 == i))
    return o


for i in range(24):
    f = rand(0.696, 0.782)
    k = rand(-0.079, 0.08)
    stream(
        "发丝",
        head,
        hair,
        lambda t, h, a: (
            k * (0.78 + t * 0.96)
            - t**1.65 * (f - 0.18 + 0.062 * sin(6 * t - a + i * 0.047))
            + h * (0.043 if i < 18 else 0.009) * (1 - t),
            -0.085 - 0.17 * t - 0.077 * sin(pi * t) + 0.033 * sin(8 * t - a + i * 0.17) * t + 0.025 * h,
            0.163
            - t * (f + 0.02)
            + t**1.8 * (0.245 + 0.052 * cos(9 * t - a + i * 0.119))
            + 0.024 * h * (1 - t),
        ),
    )
for i in range(7):
    a = i * pi / 7 + 0.15
    o = path(
        "如意绣纹",
        [
            (
                0.06 * cos(a) * sin(h),
                -0.13 + 0.005 * sin(h * 2),
                1.285 + 0.079 * sin(a) * sin(h) + 0.026 * cos(h),
            )
            for h in np.linspace(0, tau, 28)
        ],
        gold,
        0.0017,
        person,
        False,
    )
for i in [0, 1]:
    stream(
        "绛带",
        head,
        red,
        lambda t, h, a: (
            -0.033 - (0.92 + 0.26 * i) * t,
            -0.091 - t * 0.064 - 0.09 * t * sin(8 * t - a + i) + h * 0.023 * cos(t * 7),
            0.274
            - t * (0.153 + i * 0.22)
            + t * 0.065 * sin(9 * t - a + i)
            + h * 0.046 * cos(6 * t - a)
            + 0.04 * h,
        ),
    )
    stream(
        "垂绦",
        person,
        dark if i else red,
        lambda t, h, a: (
            -0.09 - t**1.3 * (0.71 - 0.22 * i),
            -0.123 - 0.114 * t + 0.09 * t * cos(8 * t - a + i) + 0.031 * h,
            1.03 - t * 0.83 + 0.24 * t**2 + 0.103 * t * sin(6 * t - a + i * 2) + h * (0.083 - 0.047 * i),
        ),
    )


# Right sleeve suspended between shoulder and upturned wrist
def sleeve(side, raised):
    sh = V((side * 0.192, 0.0, 1.334))
    el = V((side * (0.476 if raised else 0.281), 0.025, 1.206 if raised else 1.02))
    end = V((side * (0.621 if raised else 0.34), 0.063, 1.502 if raised else 0.807))
    if side == -1:
        end = V((-0.264, 0.095, 0.835))
    basis = []
    for t in np.linspace(0, 1, 29).tolist():
        ct = (1 - t) ** 2 * sh + 2 * t * (1 - t) * el + t * t * end
        top = ct.z + (0.069 - 0.031 * t)
        bot = ct.z - (0.11 + t * 0.4 + (0.14 if raised else 0.053) * sin(pi * t))
        for a in np.arange(60) * tau / 60:
            f = 0.016 * cos(9 * a + t * 6) + 0.006 * sin(17 * a - t * 7)
            z = bot + (top - bot) * (0.5 + 0.5 * sin(a)) + f * 0.68
            x = (
                ct.x
                - side * 0.055 * (1 - sin(a)) * t
                + side * 0.046 * sin(a) * (0.9 if not raised else -0.25)
            )
            basis.append((x, ct.y + (0.102 + 0.02 * t + f * 0.76) * cos(a), z))
    return basis


for side in [1, -1]:
    o = mesh("广袖", sleeve(side, False), quad(60, 29, True), silk, True, person)
    o.data.materials.append(dark)
    o.data.materials.append(gold)
    for i, b in enumerate(o.data.polygons):
        if i // 60 >= 25:
            b.material_index = 1
        if i // 60 in [24, 27]:
            b.material_index = 2
    if side == 1:
        o.shape_key_add(name="垂手")
        k = o.shape_key_add(name="举杯")
        for v, co in zip(k.data, sleeve(1, True)):
            v.co = co
        hand = obj("持杯", p=person)
        for f, q in [
            (1, 0),
            (504, 0),
            (531, 0.055),
            (582, 0.87),
            (605, 1),
            (666, 0.96),
            (710, 0),
            (1120, 0),
            (1296, 0.84),
            (1368, 0),
            (1600, 0),
            (1722, 1),
            (1824, 1),
            (1896, 0.12),
            (2016, 0),
        ]:
            key(k, "value", f, q)
            key(hand, "location", f, (0.345 + q * 0.282, 0.069, 0.811 + 0.694 * q))
        orb("手", (0, 0, 0.004), (0.048, 0.049, 0.051), skin, hand)
        cup((0.034, 0.0, 0.009), hand, 1)
        for j in range(4):
            path(
                "指",
                [
                    (0.011, -0.029, 0.017 - j * 0.011),
                    (0.048, -0.036, 0.023 - j * 0.012),
                    (0.07, -0.019, 0.032 - j * 0.012),
                ],
                skin,
                0.009,
                hand,
            )
        path("拇指", [(0, 0.012, 0), (0.012, 0.01, 0.039), (0.029, -0.023, 0.044)], skin, 0.013, hand)
