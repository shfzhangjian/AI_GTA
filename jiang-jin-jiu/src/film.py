"""《将进酒》— An original short film in Blender. Distances in metres, Z up, cameras face upstream."""

import bpy, sys, os, random, math
import numpy as np
from math import sin, cos, pi, tau, exp, sqrt, radians
from mathutils import Vector, Euler
from pathlib import Path

R = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(R / "src"))
random.seed(81)
rand = random.uniform
V = Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.name = "将进酒 · 江月"
S.render.engine = "CYCLES"
from devices import set_device

set_device(S)
S.render.resolution_x = 1920
S.render.resolution_y = 804
S.render.resolution_percentage = 100
S.render.fps = 24
S.frame_start = 1
S.frame_end = 2016
S.render.use_persistent_data = True
S.cycles.samples = int(os.getenv("JJJ_SAMPLES", "8"))
S.cycles.max_bounces = 2
S.cycles.glossy_bounces = 2
S.cycles.diffuse_bounces = 0
S.cycles.transmission_bounces = 1
S.cycles.transparent_max_bounces = 5
S.cycles.use_adaptive_sampling = False
S.cycles.use_denoising = True
S.cycles.denoising_quality = "BALANCED"
S.cycles.denoising_prefilter = "FAST"
S.cycles.use_light_tree = True
S.cycles.use_animated_seed = False
S.cycles.filter_width = 1.46
S.render.image_settings.file_format = "JPEG"
S.render.image_settings.quality = 98
S.view_settings.view_transform = "AgX"
S.view_settings.look = "AgX - Medium High Contrast"
S.view_settings.exposure = 0.1
S.world = bpy.data.worlds.new("苍冥")
S.world.use_nodes = True
S.world.node_tree.nodes.get("Background").inputs[0].default_value = (0.095, 0.169, 0.266, 1)
S.world.cycles.sampling_method = "MANUAL"
S.world.cycles.sample_map_resolution = 64


def group(name):
    global C
    C = bpy.data.collections.new(name)
    S.collection.children.link(C)


def obj(name, data=None, loc=(0, 0, 0), p=None):
    o = bpy.data.objects.new(name, data)
    C.objects.link(o)
    o.parent = p
    o.location = loc
    return o


def mesh(n, v, f, m=None, smooth=False, p=None):
    d = bpy.data.meshes.new(n)
    d.from_pydata(v, [], f)
    d.update()
    o = obj(n, d, p=p)
    if m:
        d.materials.append(m)
    if smooth:
        d.polygons.foreach_set("use_smooth", np.ones(len(f), dtype=bool))
    return o


def path(n, pts, m, w=0.01, p=None, bezier=True, radii=None):
    d = bpy.data.curves.new(n, "CURVE")
    d.dimensions = "3D"
    d.bevel_depth = w
    d.bevel_resolution = 2
    d.resolution_u = 6
    d.use_fill_caps = True
    a = d.splines.new("BEZIER" if bezier else "POLY")
    l = a.bezier_points if bezier else a.points
    l.add(len(pts) - 1)
    for i, pt in enumerate(pts):
        if bezier:
            l[i].co = pt
            l[i].handle_left_type = l[i].handle_right_type = "AUTO"
        else:
            l[i].co = (*pt, 1)
        if radii:
            l[i].radius = radii[i]
    d.materials.append(m)
    return obj(n, d, p=p)


def quad(nx, ny, wrap=False):
    return [
        (j * nx + i, j * nx + (i + 1) % nx, (j + 1) * nx + (i + 1) % nx, (j + 1) * nx + i)
        for j in range(ny - 1)
        for i in range(nx if wrap else nx - 1)
    ]


def lathe(n, loc, prof, m, p=None, k=64):
    vs = [(r * cos(i * tau / k), r * sin(i * tau / k), z) for r, z in prof for i in range(k)]
    o = mesh(n, vs, quad(k, len(prof), True), m, True, p)
    o.location = loc
    return o


def orb(n, loc, r, m, p=None, k=16):
    ob = lathe(n, loc, [(cos(j * pi / 12), sin(j * pi / 12)) for j in range(-6, 7)], m, p, k)
    ob.scale = r if hasattr(r, "__len__") else (r,) * 3
    return ob


def box(n, loc, sz, m, p=None, b=0.0):
    v = [
        (x * sz[0] / 2, y * sz[1] / 2, z * sz[2] / 2) for z in (-1, 1) for y in (-1, 1) for x in (-1, 1)
    ]
    o = mesh(
        n,
        v,
        [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (1, 3, 7, 5), (0, 4, 6, 2)],
        m,
        False,
        p,
    )
    o.location = loc
    if b:
        mod = o.modifiers.new("磨边", "BEVEL")
        mod.width = b
        mod.segments = 3
        mod.harden_normals = True
    return o


def newmat(n):
    global nodes, links, out
    m = bpy.data.materials.new(n)
    m.use_nodes = True
    nodes = m.node_tree.nodes
    links = m.node_tree.links
    nodes.clear()
    out = nodes.new("ShaderNodeOutputMaterial")
    out.location = (590, 50)
    m.cycles.emission_sampling = "NONE"
    return m


def node(t, x=0, y=0):
    a = nodes.new("ShaderNode" + t)
    a.location = (x, y)
    return a


def ln(a, b, j=0, i=0):
    links.new(a.outputs[i], b.inputs[j])


def basic(n, c, rough=0.55, metal=0, e=0):
    m = newmat(n)
    a = node("BsdfPrincipled", 200)
    ln(a, out)
    m.diffuse_color = (*c, 1)
    a.inputs[0].default_value = (*c, 1)
    for i, v in [
        ("Roughness", rough),
        ("Metallic", metal),
        ("Emission Color", (*c, 1)),
        ("Emission Strength", e),
    ]:
        a.inputs[i].default_value = v
    return m


def emit(n, c, e=1):
    m = newmat(n)
    a = node("Emission", 250)
    ln(a, out)
    a.inputs[0].default_value = (*c, 1)
    a.inputs[1].default_value = e
    m.diffuse_color = (*c, 1)
    return m


def light(n, t, loc, c, power, size=1, p=None, aim=None):
    d = bpy.data.lights.new(n, t)
    d.energy = power
    d.color = c
    if t == "POINT":
        d.shadow_soft_size = size
    if t == "AREA":
        d.shape = "DISK"
        d.size = size
    o = obj(n, d, loc, p)
    if aim:
        o.rotation_euler = (V(aim) - V(loc)).to_track_quat("-Z", "Y").to_euler()
    return o


def key(o, name, a, b):
    setattr(o, name, b)
    o.keyframe_insert(data_path=name, frame=a)


def linear(o):
    if o.animation_data and o.animation_data.action:
        for lay in o.animation_data.action.layers:
            for st in lay.strips:
                for cb in st.channelbags:
                    for fc in cb.fcurves:
                        for k in fc.keyframe_points:
                            k.interpolation = "LINEAR"


def sky():
    group("01  ·  云汉与秋水")
    m = emit("桂魄与流云", (1, 1, 1), 1.04)
    a = node("TexImage", -90)
    a.image = bpy.data.images.load(str(R / "assets/霜天.hdr"))
    a.extension = "EXTEND"
    ln(a, nodes.get("Emission"))
    vs = [
        (sin(h) * 1600, cos(h) * 1600, z * 1600)
        for z in [-0.153, 1.07]
        for h in np.linspace(-1.45, 1.45, 257)
    ]
    o = mesh("明月出天山", vs, quad(257, 2), m)
    o.visible_shadow = False
    o.visible_diffuse = False
    d = o.data
    uv = d.uv_layers.new()
    for l in d.loops:
        uv.data[l.index].uv = (l.vertex_index % 257 / 256, l.vertex_index // 257)
    sun = light("月照", "SUN", (1.7, 6, 3), (0.67, 0.83, 1), 2.1, aim=(0, 0, 0))
    sun.data.angle = 0.05
    sea = newmat("秋波 · 潮汐")
    g = node("BsdfAnisotropic", 40, 50)
    g.inputs[0].default_value = (0.52, 0.68, 0.76, 1)
    g.inputs["Roughness"].default_value = 0.002
    co = node("NewGeometry", -1280)
    mp = node("VectorMath", -1090)
    mp.operation = "MULTIPLY"
    mp.inputs[1].default_value = (0.53, 2.65, 1)
    ln(co, mp)
    mp2 = node("VectorMath", -875)
    mp2.operation = "ADD"
    ln(mp, mp2)
    key(mp2.inputs[1], "default_value", 1, (0, 0, 0))
    key(mp2.inputs[1], "default_value", 2016, (-1.3, -7, 0))
    linear(sea.node_tree)
    tex = node("TexNoise", -640)
    tex.noise_dimensions = "4D"
    ln(mp2, tex)
    for i, v in [("Scale", 2.1), ("Detail", 3.2), ("Roughness", 0.53), ("Distortion", 0.29)]:
        tex.inputs[i].default_value = v
    key(tex.inputs["W"], "default_value", 1, 0.0)
    key(tex.inputs["W"], "default_value", 2016, 11)
    linear(sea.node_tree)
    bump = node("Bump", -292)
    bump.inputs["Strength"].default_value = 0.83
    bump.inputs["Distance"].default_value = 0.0083
    ln(tex, bump, "Height")
    ln(bump, g, "Normal")
    e = node("Emission", 70, -210)
    e.inputs[0].default_value = (0.003, 0.012, 0.023, 1)
    add = node("AddShader", 335)
    ln(g, add)
    ln(e, add, 1)
    ln(add, out)
    mesh(
        "不复回",
        [(-1100, -300, -0.86), (1100, -300, -0.86), (1100, 1200, -0.86), (-1100, 1200, -0.86)],
        [(0, 1, 2, 3)],
        sea,
    )


def mountains():
    group("02  ·  碧岫千重")
    m = emit("空濛青黛", (1, 1, 1))
    a = node("VertexColor", -640, 220)
    a.layer_name = "墨"
    co = node("NewGeometry", -1320)
    mp = node("VectorMath", -1090)
    mp.operation = "MULTIPLY"
    mp.inputs[1].default_value = (0.78, 0.9, 0.34)
    ln(co, mp)
    tex = node("TexNoise", -880)
    ln(mp, tex)
    tex.inputs["Scale"].default_value = 1.78
    tex.inputs["Detail"].default_value = 5
    tex.inputs["Roughness"].default_value = 0.72
    con = node("Math", -565, -50)
    con.operation = "MULTIPLY_ADD"
    con.inputs[1].default_value = 1.54
    con.inputs[2].default_value = 0.23
    ln(tex, con)
    colm = node("MixRGB", -128)
    colm.blend_type = "MULTIPLY"
    colm.inputs[0].default_value = 0.75
    ln(a, colm, 1)
    ln(con, colm, 2)
    ln(colm, nodes.get("Emission"))
    rng = np.random.default_rng(912)

    def rid(x, n):
        z = x * n
        u = np.floor(z).astype(int)
        f = z - u
        f = f * f * (3 - 2 * f)
        r = rng.standard_normal(int(np.ptp(u)) + 2)
        u -= u.min()
        return r[u] * (1 - f) + r[u + 1] * f

    for k, (D, Y, T, col) in enumerate(
        [
            (620, 0, 0.50, (0.161, 0.282, 0.335)),
            (486, 0, 0.378, (0.1, 0.202, 0.266)),
            (365, 0, 0.31, (0.059, 0.135, 0.182)),
            (263, 0, 0.28, (0.027, 0.082, 0.117)),
            (175, 0, 0.23, (0.012, 0.048, 0.078)),
            (103, 0, 0.22, (0.005, 0.023, 0.04)),
            (58, 0, 0.22, (0.0025, 0.012, 0.022)),
            (33, 0, 0.33, (0.002, 0.008, 0.013)),
        ]
    ):
        nx = 3640
        ny = 31
        x = np.linspace(-1.75, 1.75, nx)
        v = np.linspace(0, 1, ny)[:, None]
        t = x + 0.029 * np.sin(x * 8 + k)
        cliff = sum(rid(t, 4.8 * 2**i) * 0.59**i for i in range(8))
        h = np.clip(0.7 + cliff * 0.23, 0.11, 1.65)
        gap = np.clip((abs(x - 0.06 + sin(k * 4) * 0.052) - 0.033 * k - 0.013) * 3.15, 0, 1)
        h = T * h * (0.074 + gap * 0.79) + 0.002
        if k >= 5:
            h *= np.clip((abs(x - 0.08) - 0.20 - 0.085 * (k - 5)) * 9, 0, 1)
        z = h * v * D - 1.1 + np.maximum(0, h * D < 1.5) * (-2)
        strata = sum(rid(t, 16.4 * 2**i) * 0.65**i for i in range(6))
        rough = sum(rid(t + 0.014 * v * (i + 1), 15.7 * 2**i) * 0.59**i for i in range(5))
        y = D * (1 - 0.2 * (1 - v) ** 1.58 + 0.015 * rough + 0.021 * strata + 0.085 * rid(t, 3))
        xx = D * (x + 0.006 * v * np.sin(t * 18) + 0.005 * rough + 0.0015 * rid(t + v * 0.069, 210))
        crag = np.clip(
            np.gradient(y, axis=1) / np.maximum(np.abs(np.gradient(xx, axis=1)), 0.002), -1, 1
        )
        br = 0.86 + 0.098 * rough + 0.154 * crag + 0.052 * strata
        c = np.array(col) * br[..., None]
        mist = np.exp(-np.maximum(z, 0) / (D * 0.071 + 0.1)) * (
            0.4 + 0.115 * np.cos(47 * z / D + 3 * x) + 0.081 * rid(t + v * 0.02, 9)
        )
        c += np.array([0.36, 0.45, 0.46]) * mist[..., None] * (1 - k / 8) ** 1.7
        c += (
            np.array([0.255, 0.2, 0.117])
            * (np.exp(-np.abs(x - 0.08) * 4) * (1 - k / 8) ** 1.9)[..., None]
        )
        veil = (0.065 + 0.014 * rid(t, 20) + 0.018 * rid(t, 6)) * np.exp(
            -np.maximum(z + 0.83, 0) / (D * 0.058 + 0.12)
        )
        c += np.array([0.75, 1.22, 1.49]) * veil[..., None]
        c *= np.array([0.24, 0.465, 0.645])
        vs = np.stack([xx, y, z], axis=-1).reshape(-1, 3)
        o = mesh("山色 · " + str(k), vs.tolist(), quad(nx, ny), m)
        o.visible_shadow = False
        attr = o.data.color_attributes.new(name="墨", type="FLOAT_COLOR", domain="POINT")
        attr.data.foreach_set(
            "color", np.column_stack((c.reshape(-1, 3), np.ones(len(vs)))).astype("f").reshape(-1)
        )


def camera():
    group("10  ·  镜头")
    da = bpy.data.cameras.new("江月 · 宽银幕")
    cam = obj("主摄影机", da)
    S.camera = cam
    da.clip_end = 3500
    da.clip_start = 0.018
    da.sensor_width = 36
    da.dof.use_dof = True
    da.dof.aperture_blades = 9

    def shot(t0, t1, n, loc1, aim1, f1, loc2, aim2, f2, stop=16, dist=None):
        S.timeline_markers.new(n, frame=int(round(t0 * 24)) + 1)
        for j, (frame, loc, aim, f) in enumerate(
            [(t0 * 24 + 1, loc1, aim1, f1), (t1 * 24, loc2, aim2, f2)]
        ):
            key(cam, "location", frame, loc)
            key(cam, "rotation_euler", frame, (V(aim) - V(loc)).to_track_quat("-Z", "Y").to_euler())
            key(da, "lens", frame, f)
            key(da.dof, "aperture_fstop", frame, stop)
            key(da.dof, "focus_distance", frame, dist[j] if dist else (V(aim) - V(loc)).length)

    exec((R / "src/shots.py").read_text(encoding="utf-8"), globals(), locals())
    linear(cam)
    linear(da)
    return cam


sky()
mountains()
exec((R / "src/stage.py").read_text(encoding="utf-8"))
camera()
exec((R / "src/project.py").read_text(encoding="utf-8"))
S.frame_set(1)
S.render.filepath = "//work/frames/"
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(R / "将进酒.blend"), compress=True)
