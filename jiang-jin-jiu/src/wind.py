group("09  ·  风中落叶")
from random import Random


def leaf_model():
    m = basic("丹枫", (0.724, 0.048, 0.003), 0.43, 0, 0.35)
    vs = [(0, -0.14, 0)]
    faces = []
    for j in range(5):
        a = (j - 2) * 0.78
        f = 1.15 if j == 2 else (0.86 if abs(j - 2) == 1 else 0.59)
        idx = len(vs)
        for s, h, z in [
            (-0.14, 0.29, 0.04),
            (-0.31, 0.49, 0.115),
            (-0.203, 0.518, 0.074),
            (-0.225, 0.672, 0.091),
            (-0.083, 0.659, 0.089),
            (0, 1, 0.19),
            (0.11, 0.69, 0.09),
            (0.19, 0.7, 0.07),
            (0.176, 0.521, 0.066),
            (0.32, 0.481, 0.07),
            (0.126, 0.286, 0.03),
        ]:
            vs.append(
                (
                    (s * cos(a) + h * sin(a)) * f,
                    (h * cos(a) - s * sin(a)) * f - 0.14,
                    z + 0.19 * sin(a) * h,
                )
            )
        for k in range(10):
            faces.append((0, idx + k, idx + k + 1))
    vs.extend([(-0.037, -0.09, 0), (0.02, -0.095, 0), (0.06, -0.62, -0.033)])
    faces.append((len(vs) - 3, len(vs) - 2, len(vs) - 1))
    return mesh("枫", vs, faces, m, True)


model = leaf_model()
fire = emit("金尘", (1, 0.443, 0.094), 3.6)


def falling():
    rng = Random(784)
    r = rng.uniform
    for i in range(76):
        f = r(-120, 1999)
        x = r(-6, 11)
        y = r(-10, 9)
        s = r(0.036, 0.096)
        if i < 13:
            f = r(-62, 147)
            x = r(-5, 15)
            y = r(-19, -4)
        if 13 <= i < 26:
            f = r(330, 621)
            x = r(3, 7)
            y = r(3.45, 5.55)
            s = r(0.025, 0.06)
        o = model.copy()
        C.objects.link(o)
        o.scale = (s,) * 3
        for j in range(8):
            t = j / 7
            key(
                o,
                "location",
                f + 172 * t,
                (
                    x - 6.3 * t + 0.49 * sin(t * 12 + i),
                    y + 0.7 * cos(t * 9 + i),
                    2.91 - 4.0 * t + 0.29 * cos(t * 18 + i),
                ),
            )
            key(o, "rotation_euler", f + 172 * t, (t * 7 + i, 5 * t + cos(t * 9 + i), t * 7 + i * 2))
        for t, v in [(f, 0), (f + 13, s), (f + 172, s), (f + 173, 0)]:
            key(o, "scale", t, (max(v, 0.000001),) * 3)
        for t, off in [
            (int(f) - 1, True),
            (int(f) + 1, False),
            (int(f) + 172, False),
            (int(f) + 173, True),
        ]:
            key(o, "hide_render", t, off)
            key(o, "hide_viewport", t, off)
    for i in range(4):
        vs = []
        fs = []
        for j in range(90):
            a, b, h = r(-10.4, 9.5), r(-4.2, 10.1), r(-1, 4.5)
            w = r(0.0019, 0.013)
            k = len(vs)
            vs.extend(
                [
                    (a + w, b, h),
                    (a, b + w, h),
                    (a - w, b, h),
                    (a, b - w, h),
                    (a, b, h - w),
                    (a, b, h + w),
                ]
            )
            for t in range(4):
                fs.extend([(k + t, k + (t + 1) % 4, k + 5), (k + t, k + (t + 1) % 4, k + 4)])
        o = mesh("浮光", vs, fs, fire)
        for f in range(0, 2081, 70):
            t = f / 24
            key(
                o,
                "location",
                f,
                (1.3 - 0.074 * t + 0.24 * cos(i + t), 0.34 * sin(i + t), 0.36 * cos(i * 2 + 0.65 * t)),
            )
            key(
                o,
                "rotation_euler",
                f,
                (0.048 * sin(t + i), 0.083 * cos(t * 0.7 + i), 0.15 * sin(t * 0.53 + i)),
            )


falling()
bpy.data.objects.remove(model, do_unlink=True)
