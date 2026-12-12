group("十一  ·  星河")
from random import Random

rng = Random(3771)
u = rng.uniform
for frame, dx, dy, rot in [
    (1344, 0, 0, 0),
    (1345, 1, 10, -0.1),
    (1512, 3.3, 14, -0.24),
    (1513, 0, 0, 0),
]:
    key(boat, "location", frame, (0.55 + 0.014 * frame / 24 + dx, 5.95 + 0.012 * frame / 24 + dy, -0.52))
    key(boat, "rotation_euler", frame, (0.002, 0.005, -0.16 + rot))
for frame in range(1361, 1512, 16):
    t = (frame - 1345) / 167
    phase = frame / 24
    key(
        boat,
        "location",
        frame,
        (
            0.55 + 0.014 * phase + 1 + 2.3 * t,
            5.95 + 0.012 * phase + 10 + 4 * t,
            -0.514 + 0.021 * cos(phase * 1.65),
        ),
    )
    key(
        boat,
        "rotation_euler",
        frame,
        (0.014 * sin(1.44 * phase), 0.009 * cos(phase * 1.72), -0.26 - 0.14 * t),
    )
# A field of votive paper lamps, lit from within.
paper = emit("心灯", (1, 0.25, 0.04), 1.08)
tex = node("TexCoord", -965)
xyz = node("SeparateXYZ", -744)
ln(tex, xyz)
ramp = node("ValToRGB", -426)
ln(xyz, ramp, 0, 2)
ln(ramp, nodes.get("Emission"))
ramp.color_ramp.elements[0].color = (3.2, 0.9, 0.11, 1)
ramp.color_ramp.elements[1].color = (1.26, 0.072, 0.013, 1)
for pos, c in [(0.12, (8.05, 2.71, 0.381)), (0.3, (5.45, 1.11, 0.076)), (0.79, (1.96, 0.158, 0.011))]:
    ramp.color_ramp.elements.new(pos).color = (*c, 1)
template = lathe(
    "天灯",
    (0, 0, 0),
    [
        (0, -0.243),
        (0.133, -0.243),
        (0.169, -0.178),
        (0.195, 0.169),
        (0.19, 0.201),
        (0.157, 0.23),
        (0, 0.233),
    ],
    paper,
    k=8,
)
ribleaf = emit("纸缝", (0.75, 0.118, 0.014), 1.48)
from pavilion import Batch

bb = Batch("蔑骨", None)
for l in range(8):
    a = tau * l / 8
    bb.tube(
        [
            V((r * cos(a), r * sin(a), h))
            for r, h in [(0.134, -0.243), (0.17, -0.178), (0.196, 0.169), (0.191, 0.201), (0.158, 0.23)]
        ],
        0.0017,
        ribleaf,
        4,
    )
bb.spin((0, 0, -0.245), [(0.132, 0), (0.137, 0.007), (0.138, 0.014)], ink, 8)
bb.spin((0, 0, -0.247), [(0, -0.003), (0.109, -0.003), (0.12, 0.002)], ember, 8)
ribs = bb.out()
root = obj("九天灯海")
for f, q in [(1512, 0), (1513, 1), (1848, 1), (1849, 0)]:
    key(root, "scale", f, (q,) * 3)
for i in range(246):
    o = template.copy()
    C.objects.link(o)
    o.parent = root
    if i < 50:
        rib = ribs.copy()
        C.objects.link(rib)
        rib.parent = o
    y = u(12, 76)
    x = u(-0.48, 0.53) * y + 3
    if i < 24:
        y = u(10, 23)
        x = u(-4, 10)
    if i < 8:
        y = u(11, 21)
        x = u(1, 7)
    s = u(0.37, 1.19) if i >= 24 else u(0.62, 1.36)
    v = u(0.45, 1.2)
    start = u(1510, 1710)
    if i in range(8):
        start = u(1490, 1590)
        v = u(0.67, 0.94)
    if i > 101:
        start = u(1288, 1696)
        v = u(0.65, 1.54)
    if i == 0:
        x, y, s, start, v = 6.3, 12.4, 1.12, 1512, 0.73
    for j in range(8):
        f = 1513 + 48 * j
        t = (f - start) / 24
        k = max(0, t)
        z = -0.7 + v * k
        key(o, "location", f, (x - 0.236 * k + 0.23 * sin(i + t * 0.64), y + 0.14 * k, z))
        key(o, "scale", f, (s * min(1, 0.03 + k * 0.8),) * 3)
        key(o, "rotation_euler", f, (0.127 * sin(t * 1.5 + i), 0.159 * cos(t * 0.96 + i), t * 0.27 + i))
bpy.data.objects.remove(template, do_unlink=True)
bpy.data.objects.remove(ribs, do_unlink=True)
petal = basic("莲华", (0.951, 0.29, 0.099), 0.41, 0.12, 0.96)
from pavilion import Batch

b = Batch("莲灯", None)
for i in range(10):
    a = i * tau / 10
    uv = []
    for j in range(6):
        t = j / 5
        row = []
        for k in range(5):
            f = k / 2 - 1
            r = 0.042 + 0.121 * t - 0.019 * f * f * sin(t * pi)
            p = a + f * 0.49 * sin(t * pi) ** 0.7
            row.append(V((r * cos(p), r * sin(p), 0.024 + t * t * 0.108 + abs(f) * 0.046 * sin(t * pi))))
        uv.append(row)
    b.rings(uv, petal)
b.spin((0, 0, 0), [(0.022, 0.024), (0.044, 0.043), (0.027, 0.127), (0.001, 0.182)], ember, 12)
lotus = b.out()
pool = obj("河灯")
for f, v in [(1344, 0), (1345, 1), (1848, 1), (1849, 0)]:
    key(pool, "scale", f, (v,) * 3)
for i in range(92):
    o = lotus.copy()
    C.objects.link(o)
    o.parent = pool
    o.scale = (0, 0, 0)
    y = u(-7, 20)
    x = u(-4.3, 10)
    if 13 < y < 20 and -1 < x < 9:
        continue
    if 4 < y < 9 and x < 6.2:
        continue
    scale = u(0.55, 1.15)
    for j in range(5):
        key(
            o,
            "location",
            1345 + j * 126,
            (x - 0.41 * j + 0.09 * sin(j + i), y + 0.31 * j, -0.856 + 0.012 * sin(4 * j + i)),
        )
        key(
            o,
            "rotation_euler",
            1345 + j * 126,
            (0.09 * sin(i + j), 0.086 * cos(i * 3 + j), i + j * 0.26),
        )
    o.scale = (scale,) * 3
bpy.data.objects.remove(lotus, do_unlink=True)
