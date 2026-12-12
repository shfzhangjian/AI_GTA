import pine, pavilion

group("03  ·  松风明月")
pav = pavilion.build()
pav.location = (-6.5, 2, 0)
pines = []
for i in [12, 38, 55]:
    p = pine.build(seed=i)
    pines.append(p)


def tree(loc, s, rot=0, i=0):
    o = pines[i].copy()
    C.objects.link(o)
    o.location = loc
    o.scale = (s,) * 3
    o.rotation_euler.z = rot
    return o


rockmat = basic("墨石", (0.041, 0.057, 0.06), 0.81, 0.1)
bump = node("Bump", -130, -150)
bump.inputs["Strength"].default_value = 0.72
bump.inputs["Distance"].default_value = 0.13
no = node("TexNoise", -460, -190)
no.inputs["Scale"].default_value = 34
no.inputs["Roughness"].default_value = 0.72
no.inputs["Detail"].default_value = 4.4
ln(no, bump, "Height")
ln(bump, nodes.get("Principled BSDF"), "Normal")


def rock(loc, s):
    if -11.64 < loc[0] < -1.35 and -1.16 < loc[1] < 5.3:
        return
    vs = []
    k = 12
    for j, (r, z) in enumerate(
        [(1, -1.4), (1, -0.32), (0.83, 0.42), (0.56, 0.84), (0.29, 0.95), (0, 1)]
    ):
        for i in range(k):
            a = i * tau / k
            h = r * rand(0.8, 1.19)
            vs.append(
                (s[0] * (h * cos(a) + 0.18 * z), s[1] * h * sin(a), s[2] * (z + rand(-0.15, 0.11) * r))
            )
    o = mesh("危岩", vs, quad(k, 6, True), rockmat)
    o.location = loc
    o.rotation_euler.z = rand(-0.5, 0.5)


for x, y, r, s, a, j in [
    (-11, 2, 1, 1.6, 0.6, 1),
    (-10, 5, 1.45, 1.29, 1, 2),
    (-14, 5, 1.5, 2.8, 2.96, 2),
    (-14, -2, 0.67, 1.71, 0.26, 0),
    (-17, -4, 2, 2.4, -0.23, 0),
    (-12, -4.3, 0.44, 0.7, 0.08, 2),
    (-5, 5, 1, 0.96, 0.63, 1),
    (-3.5, 6, 0.86, 1.35, 0.42, 0),
    (13, 8, 0.71, 1.17, 3, 1),
    (16, 12, 1.9, 2, 2.9, 0),
    (20, 18, 2.5, 2.67, 2.3, 2),
    (16, 20, 1, 1.9, 3.9, 0),
    (24, 9, 4, 3, -1, 0),
    (-18, 10, 3, 2.6, 2, 2),
    (-25, 16, 5, 4, 0.1, 2),
]:
    rock((x, y, -0.92), (2.2 * r, 1.9 * r, r + 0.96))
    tree((x + 0.09, y, r - 0.14), s, a, j)
    for _ in range(14):
        f = rand(0.12, 0.88)
        rock(
            (x + r * rand(-3.31, 3.31), y + r * rand(-3.3, 2), -0.97),
            ((r + 1.2) * f, (r + 0.84) * f, (r + 0.35) * f),
        )
for p in pines:
    bpy.data.objects.remove(p, do_unlink=True)
exec((R / "src/props.py").read_text(encoding="utf-8"))
exec((R / "src/traveler.py").read_text(encoding="utf-8"))
exec((R / "src/flight.py").read_text(encoding="utf-8"))
exec((R / "src/banquet.py").read_text(encoding="utf-8"))
exec((R / "src/wind.py").read_text(encoding="utf-8"))
exec((R / "src/wine.py").read_text(encoding="utf-8"))
exec((R / "src/lamps.py").read_text(encoding="utf-8"))
# Keep the flying camera clear of the limestone outcrops.
for ob in bpy.data.objects:
    if ob.name.startswith("危岩") and ob.location.y > 7:
        for f, v in [(672, False), (673, True), (840, True), (841, False)]:
            key(ob, "hide_render", f, v)
