# A free jet contracts as it accelerates into the cup.
tilt = obj("斟酌", loc=(-0.512, -0.134, 0.002), p=table)
tilt.scale = (1.32,) * 3


def splashgeo(ph):
    vs = []
    for j in range(70):
        u = j / 69
        r = 0.0069 * sqrt(1 + u * 0.97) * (1 + 0.12 * sin(u * 48 + ph) + 0.074 * sin(u * 66 + ph * 2))
        for i in range(24):
            a = tau * i / 24
            vs.append(
                (
                    0.008 - r * cos(a) - u * 0.061 + 0.0011 * sin(u * 24 + ph),
                    r * sin(a) + 0.0007 * cos(u * 44 + ph),
                    0.078 + u * 0.33,
                )
            )
    return vs


pour = basic("琥珀清光", (0.564, 0.212, 0.05), 0.058, 0.68, 0.22)
b = nodes.get("Principled BSDF")
b.inputs["Transmission Weight"].default_value = 0.24
b.inputs["IOR"].default_value = 1.34
streaming = mesh("琼浆", splashgeo(0), quad(24, 70, True), pour, True, tilt)


def waves(ph):
    vs = []
    for j in range(46):
        r = j / 45 * 0.065
        for i in range(96):
            a = tau * i / 96
            h = np.hypot(r * cos(a) - 0.008, r * sin(a))
            z = (
                0.087
                + 0.0027 * sin(h * 395 + ph * 1) * exp(-h * 28)
                + 0.002 * cos(h * 573 + ph) * exp(-h * 42)
            )
            z += 0.003 * exp(-(((h - 0.012) / 0.005) ** 2)) * (1 + 0.4 * sin(7 * a + ph)) - 0.005 * exp(
                -((h / 0.01) ** 2)
            )
            if j == 45:
                z = 0.089
            vs.append((r * cos(a), r * sin(a), z))
    return vs


ripples = mesh("漪", waves(0), quad(96, 46, True), wine, True, tilt)
for ob, fn in [(streaming, splashgeo), (ripples, waves)]:
    ob.shape_key_add(name="静")
    for i in range(6):
        k = ob.shape_key_add(name="浪")
        for v, pt in zip(k.data, fn(-i * tau / 6)):
            v.co = pt
        for j in range(107):
            key(k, "value", 836 + j * 2, float(j % 6 == i))
for i in range(38):
    a = rand(0, tau)
    r = rand(0.008, 0.049)
    s = rand(0.00061, 0.0028)
    h = rand(0.008, 0.065)
    bubble = orb("珠", (0, 0, 0), 1, pour, tilt, 8)
    f = rand(815, 856)
    for j in range(6):
        for u in [0, 0.3, 0.57, 0.82, 1]:
            key(
                bubble,
                "location",
                f + j * 37 + u * 36,
                (0.008 + r * u * cos(a), r * u * sin(a), 0.082 + h * 4 * u * (1 - u)),
            )
            key(bubble, "scale", f + j * 37 + u * 36, (s, s, s * (1.9 - u * 1.34)))
for f, q in [(840, 0), (841, 1.32), (944, 1.32), (945, 0)]:
    key(tilt, "scale", f, (q,) * 3)
