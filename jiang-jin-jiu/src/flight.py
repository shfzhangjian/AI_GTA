import crane

group("07  ·  鹤鸣")
for i in range(7):
    bird = crane.build(offset=i * 17)
    for start, dur, pos, target, rot, size in [
        (
            145,
            191,
            (-6.1 - i * 1.76, 14 + i * 2.4, 0.34 + 0.23 * i),
            (8.2 - i * 1.47, 54 + 2.8 * i, 5.6 + i * 0.4),
            1.22,
            1.09,
        ),
        (
            673,
            167,
            (-6.4 - i * 3.86, 20.4 + i * 1.14, 1.4 + 0.34 * i),
            (9.14 - i * 3.88, 28.4 + i * 1.32, 5.91 + 0.52 * i),
            0.47,
            1.53,
        ),
    ]:
        for j in range(7):
            t = j / 6
            f = start + dur * t
            key(
                bird,
                "location",
                f,
                tuple(
                    (1 - t) * a
                    + t * b
                    + (sin(j * pi / 6) * sin(j * 0.8 + i * 0.73) * 0.45 if k == 2 else 0)
                    for k, (a, b) in enumerate(zip(pos, target))
                ),
            )
            key(
                bird,
                "rotation_euler",
                f,
                (
                    0.18 * sin(t * pi * 2 + i),
                    -0.2 + 0.12 * cos(t * pi * 3 + i),
                    rot + 0.08 * cos(t * pi * 2),
                ),
            )
        for f, v in [(start - 1, 0), (start, size), (start + dur, size), (start + dur + 1, 0)]:
            key(bird, "scale", f, (v,) * 3)
    linear(bird)
# Suspended, slowly travelling veils of valley mist.
mist = newmat("烟霭")
co = node("TexCoord", -1150)
mp = node("VectorMath", -935)
mp.operation = "MULTIPLY"
mp.inputs[1].default_value = (0.142, 0.29, 1.31)
ln(co, mp, 0, "Object")
no = node("TexNoise", -712)
ln(mp, no)
no.inputs["Scale"].default_value = 0.96
no.inputs["Roughness"].default_value = 0.63
no.inputs["Detail"].default_value = 5.2
cr = node("ValToRGB", -490)
ln(no, cr)
cr.color_ramp.elements[0].position = 0.37
cr.color_ramp.elements[1].position = 0.751
attr = node("VertexColor", -475, 226)
attr.layer_name = "烟"
mul = node("Math", -210)
mul.operation = "MULTIPLY"
ln(attr, mul)
ln(cr, mul, 1)
a = node("MixShader", 310)
tr = node("BsdfTransparent", 0, 80)
em = node("Emission", 0, -99)
em.inputs[0].default_value = (0.145, 0.31, 0.37, 1)
ln(mul, a)
ln(tr, a, 1)
ln(em, a, 2)
ln(a, out)
for y, w, h, z, q in [
    (19, 37, 1.47, 0.39, 0.24),
    (37, 55, 2.67, 0.93, 0.29),
    (67, 166, 5, 1.5, 0.35),
    (111, 243, 7.5, 2, 0.46),
    (168, 326, 14, 4.5, 0.38),
]:
    vs = []
    cs = []
    for j in range(13):
        for i in range(61):
            x = i / 30 - 1
            a = j / 6 - 1
            vs.append((x * w, sin(7 * x) * w * 0.036, h * (a + 0.21 * sin(7 * x))))
            f = (1 - abs(a)) ** 1.9 * (1 - x**4) * q
            cs.extend([f, f, f, 1])
    o = mesh("浮烟", vs, quad(61, 13), mist)
    o.visible_shadow = False
    o.data.color_attributes.new(name="烟", type="FLOAT_COLOR", domain="POINT").data.foreach_set(
        "color", cs
    )
    key(o, "location", 1, (w * 0.11, y, z))
    key(o, "location", 2016, (-w * 0.155, y, z))
    linear(o)
