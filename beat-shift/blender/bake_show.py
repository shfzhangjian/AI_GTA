"""Build an editable companion performance with Blender 5.2.

Run in this directory with
    blender -b Dancer.blend --python-exit-code 1 --python bake_show.py

Input motion.json stores the game's local TRS samples, in glTF coordinates.
The optional loop.wav starts on the first frame and is packed into the result.
This file does not change Dancer.blend or the model used by the game.
"""
import json
from math import cos, exp, pi, sin, tau
from pathlib import Path

import bpy
from mathutils import Quaternion, Vector

ROOT = Path(__file__).resolve().parent
motion = json.loads((ROOT / "motion.json").read_text(encoding="utf-8"))
frames = motion["frames"]
title = motion.get("title", "Overdrive")
if title not in {"Overdrive", "Afterglow", "Redline"}:
    title = "Freestyle"
cues = motion["markers"]
fps = motion["fps"]
period = fps * 60 / motion.get("bpm", 120)
scene = bpy.context.scene
scene.name = f"BeatShift • {title}"
scene.render.engine = "BLENDER_EEVEE"
scene.render.fps = int(fps)
scene.render.fps_base = 1
scene.render.resolution_x = 1920
scene.render.resolution_y = 1080
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = f"//renders/{title}-"
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.frame_start = 1
scene.frame_end = len(frames)
scene.eevee.taa_samples = 12
scene.eevee.taa_render_samples = 32
scene.sync_mode = "AUDIO_SYNC"
scene.use_audio = True
scene.use_audio_scrub = True
bpy.context.preferences.filepaths.save_version = 0


def linear_keys(owner):
    """Linearly interpolate baked samples for motion blur and subframe playback."""
    action = owner.animation_data.action
    for layer in action.layers:
        for strip in layer.strips:
            for bag in strip.channelbags:
                for curve in bag.fcurves:
                    for point in curve.keyframe_points:
                        point.interpolation = "LINEAR"


def animate_rig():
    scene.timeline_markers.clear()
    for cue in cues:
        scene.timeline_markers.new(cue["name"], frame=cue["frame"])
    for name in frames[0]:
        obj = bpy.data.objects[name]
        obj.animation_data_clear()
        obj.rotation_mode = "QUATERNION"
        # C maps (x, y, z) to (x, -z, y). Applying C R C^-1 to a quaternion
        # only rotates its vector part. Avoid long arcs by unifying signs.
        previous = None
        animate_position = any(f[name][:3] != frames[0][name][:3] for f in frames[1:])
        for n, frame in enumerate(frames, 1):
            x, y, z, qx, qy, qz, qw = frame[name]
            obj.location = x, -z, y
            quat = Quaternion((qw, qx, -qz, qy)).normalized()
            if previous is not None and previous.dot(quat) < 0:
                quat.negate()
            obj.rotation_quaternion = quat
            previous = quat
            obj.keyframe_insert("rotation_quaternion", frame=n, group="Dance")
            if animate_position:
                obj.keyframe_insert("location", frame=n, group="Dance")
        obj.animation_data.action.name = f"{title} • {name}"
        linear_keys(obj)


def collection(name):
    group = bpy.data.collections.new(name)
    scene.collection.children.link(group)
    return group


def attach(data, group, pos, name=None):
    obj = bpy.data.objects.new(name or data.name, data)
    obj.location = pos
    group.objects.link(obj)
    return obj


def mesh(name, group, material, vertices, faces, pos=(0, 0, 0)):
    data = bpy.data.meshes.new(name)
    data.from_pydata(vertices, [], faces)
    data.materials.append(material)
    data.update()
    return attach(data, group, pos)


def surface(name, color, metal=0.0, rough=0.4):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1)
    shader = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    shader.inputs["Base Color"].default_value = m.diffuse_color
    shader.inputs["Roughness"].default_value = rough
    shader.inputs["Metallic"].default_value = metal
    return m


def light_strip(name, color, energy, pulse=0.0):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1)
    tree = m.node_tree
    tree.nodes.clear()
    out = tree.nodes.new("ShaderNodeOutputMaterial")
    em = tree.nodes.new("ShaderNodeEmission")
    em.location.x = -240
    em.inputs[0].default_value = m.diffuse_color
    tree.links.new(em.outputs[0], out.inputs[0])
    strength = em.inputs["Strength"]
    strength.default_value = energy
    if pulse > 0:
        for frame in range(1, len(frames) + 2):
            phase = (frame - 1) % period
            strength.default_value = energy * (1 + pulse * exp(-phase * .34))
            strength.keyframe_insert("default_value", frame=frame)
        linear_keys(tree)
    return m


def disk(name, mat, r, z, thickness, bevel=.008):
    count = 192
    points = [(r * cos(tau * i / count), r * sin(tau * i / count), h)
              for h in (z - thickness, z) for i in range(count)]
    faces = [tuple(reversed(range(count))), tuple(range(count, count * 2))]
    for i in range(count):
        j = (i + 1) % count
        faces.append((i, j, j + count, i + count))
    obj = mesh(name, platform, mat, points, faces)
    if bevel > 0:
        mod = obj.modifiers.new("Soft edge", "BEVEL")
        mod.width = bevel
        mod.segments = 3
        obj.modifiers.new("Surface normals", "WEIGHTED_NORMAL")
    return obj


def annulus(name, mat, inner, outer, z, count=1, gap=0, phase=0,
            upright=False, spin=0, start=0, sweep=tau):
    """Arc segments on the stage or on the vertical light rig."""
    pts, quads = [], []
    resolution = max(1, int(240 * sweep / tau / count))
    for i in range(count):
        a = start + phase + sweep * i / count + gap / 2
        width = sweep / count - gap
        for j in range(resolution + 1):
            t = a + width * j / resolution
            k = len(pts)
            pts.extend([(r * cos(t), r * sin(t), 0) for r in (inner, outer)])
            if j:
                quads.append((k - 2, k - 1, k + 1, k))
    obj = mesh(name, lights if upright else platform, mat, pts, quads,
               (0, 1.76 if upright else 0, z))
    if upright:
        obj.rotation_euler.x = pi / 2
    if spin:
        axis = 1 if upright else 2
        for frame, val in ((1, 0), (len(frames) + 1, spin)):
            obj.rotation_euler[axis] = val
            obj.keyframe_insert("rotation_euler", index=axis, frame=frame)
        linear_keys(obj)
    return obj


def stage():
    black = surface("Carbon rubber", (.006, .011, .025), .24, .4)
    chrome = surface("Dark aluminium", (.09, .127, .18), .88, .28)
    deck = surface("Brushed floor", (.044, .065, .11), .58, .33)
    disk("Floor", black, 32, -.172, .12, 0)
    disk("Backing", black, 1.63, -.074, .1)
    disk("Front rim", orange, 1.615, -.052, .024, .002)
    disk("Housing", chrome, 1.633, -.014, .04)
    disk("Rubber edge", black, 1.605, -.005, .018, .004)
    disk("Turntable", deck, 1.415, -.001, .022, .008)
    annulus("Static edge", blue, 1.421, 1.427, -.003)
    annulus("Spinning arc", cyan, 1.443, 1.451, -.002, 4, .16, spin=pi)
    annulus("Drive lamps", orange, 1.485, 1.536, -.002, 12, .055, spin=-pi/3)
    annulus("Grooves", chrome, 1.55, 1.592, -.003, 192, .011)
    annulus("Deck trim", chrome, 1.212, 1.26, 0)
    annulus("Index marks", blue, 1.263, 1.3, .0002, 120, .032, spin=-pi/2)
    annulus("Locator", cyan, .966, .97, .0003, 4, .045, phase=pi/4)
    annulus("Halo • outer", blue, 1.396, 1.401, .953, upright=True)
    annulus("Halo • clock", blue, 1.345, 1.372, .953, 120, .046, upright=True, spin=pi/2)
    annulus("Halo • runner", cyan, 1.301, 1.315, .953, 4, .16,
            phase=pi/6, upright=True, spin=pi/2)
    annulus("Halo • warm", orange, 1.239, 1.268, .953, 8, .11,
            phase=pi/8, upright=True, spin=-pi/2)
    annulus("Halo • inside", dim, 1.185, 1.19, .953, upright=True)


def backdrop():
    # A radial, unlit cyclorama. The light rig and bars are separate geometry.
    m = light_strip("Twilight • cyclorama", (.04, .10, .57), .95)
    tree = m.node_tree
    pos = tree.nodes.new("ShaderNodeNewGeometry")
    pos.location = (-1260, 0)
    dist = tree.nodes.new("ShaderNodeVectorMath")
    dist.operation = "DISTANCE"
    dist.inputs[1].default_value = (0, 5, 1.0)
    dist.location = (-1050, 0)
    tree.links.new(pos.outputs["Position"], dist.inputs[0])
    scale = tree.nodes.new("ShaderNodeMath")
    scale.operation = "MULTIPLY"
    scale.inputs[1].default_value = .20
    scale.location = (-820, 0)
    tree.links.new(dist.outputs["Value"], scale.inputs[0])
    ramp = tree.nodes.new("ShaderNodeValToRGB")
    ramp.location = (-600, 0)
    ramp.color_ramp.interpolation = 'EASE'
    stops = ramp.color_ramp.elements
    stops[0].color = (.022, .345, .67, 1)
    stops[1].color = (.002, .004, .023, 1)
    stops.new(.46).color = (.023, .053, .22, 1)
    stops.new(.78).color = (.015, .015, .078, 1)
    tree.links.new(scale.outputs[0], ramp.inputs[0])
    tree.links.new(ramp.outputs[0], next(n for n in tree.nodes if n.type == "EMISSION").inputs["Color"])
    mesh("Blue cyclorama", lights, m,
         [(-10, 5, -2), (10, 5, -2), (10, 5, 9), (-10, 5, 9)], [(0, 1, 2, 3)])


def spectrum():
    # Each pair of columns follows one of the four actual move lanes. A smooth
    # travel delay makes the impulse fan out toward the edge of the frame.
    for sign in [-1, 1]:
        mesh("Meter rail", bars, dim,
             [(sign*x, 2.80, z) for x,z in [(1.405,.089),(5,.089),(5,.104),(1.405,.104)]],
             [(0, 1, 2, 3)])
        for j in range(2):
            mesh("Guide", platform, dim,
                 [(sign*(x + j*.10), y, -.17)
                  for x,y in [(1.51,2.8),(1.536,2.8),(3.34,-1.5),(3.3,-1.5)]],
                 [(0, 1, 2, 3)])
    count = 32
    offsets = [[], [], [], []]
    for cue in cues:
        offsets[cue.get("lane", 0)].append(cue["frame"])
    for i in range(count):
        x = 1.41 + i * .084
        w = .024
        rects = []
        for a in (-x, x):
            rects += [(a - w, 0, 0), (a + w, 0, 0), (a + w, 0, 1), (a - w, 0, 1)]
        obj = mesh(f"Band {i + 1:02d}", bars, dim if i % 7 == 0 else blue,
                   rects, [(0, 1, 2, 3), (4, 5, 6, 7)], (0, 2.8, .15))
        for n in range(1, len(frames) + 2):
            t = (n - 1) / len(frames) * tau
            delay = i * .24
            age = min(((n - offset - delay) % len(frames)
                       for offset in offsets[(i // 3) % 4]), default=99)
            base = .075 + .06 * (1 + sin(i * 3.8 + 4 * t))
            wave = .26 * (.5 + .5 * sin(i * .60 - 8 * t)) ** 2
            accent = (.46 + .09 * sin(i)) * exp(-age * .11)
            obj.scale.z = base + wave + accent
            obj.keyframe_insert("scale", index=2, frame=n)
        linear_keys(obj)


def point_at(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat('-Z', 'Y').to_euler()


def softbox(name, pos, color, power, size, pulse=0.0, target=(0, 0, 1.04)):
    data = bpy.data.lights.new(name, "AREA")
    data.energy = power
    data.shape = "DISK"
    data.color = color
    data.size = size
    obj = attach(data, lights, pos)
    point_at(obj, target)
    if pulse:
        for frame in range(1, len(frames) + 2):
            phase = (frame - 1) % period
            data.energy = power * (1 + pulse * exp(-phase * .31))
            data.keyframe_insert("energy", frame=frame)
        linear_keys(data)


def shot():
    data = bpy.data.cameras.new("Camera • front")
    data.lens = 46.0
    data.passepartout_alpha = 1.0
    camera = attach(data, lights, (0, -6.55, 1.56))
    point_at(camera, (0, 0, 1.075))
    scene.camera = camera
    world = scene.world = bpy.data.worlds.new("Midnight blue")
    next(n for n in world.node_tree.nodes if n.type == "BACKGROUND").inputs["Color"].default_value = (.06, .081, .16, 1)
    softbox("01  •  Key", (-2.8, -3.2, 4.55), (1, .8, .64), 380, 3.4)
    softbox("02  •  Fill", (3.1, -3.7, 2.4), (.50, .75, 1), 175, 3.1)
    softbox("03  •  Edge / cool", (1.35, 1.67, 2.9), (.095, .60, 1), 360, 1.64, .42)
    softbox("04  •  Edge / warm", (-1.76, 1.25, 1.82), (1, .20, .026), 193, 1.45, .4)
    softbox("05  •  Top", (0, -.45, 4.5), (.8, .89, 1), 98, 1.05)
    # Blender 5 compositor uses a node-group output and menu sockets.
    tree = bpy.data.node_groups.new("Stage • bloom", "CompositorNodeTree")
    scene.compositing_node_group = tree
    tree.interface.new_socket(name="Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    layers = tree.nodes.new("CompositorNodeRLayers")
    layers.location = (-320, 0)
    glow = tree.nodes.new("CompositorNodeGlare")
    glow.inputs["Type"].default_value = "Fog Glow"
    glow.inputs["Size"].default_value = .47
    glow.inputs["Strength"].default_value = .6
    glow.inputs["Threshold"].default_value = 1.45
    output = tree.nodes.new("NodeGroupOutput")
    output.location = (280, 0)
    tree.links.new(layers.outputs["Image"], glow.inputs["Image"])
    tree.links.new(glow.outputs["Image"], output.inputs["Image"])


def soundtrack():
    path = ROOT / "loop.wav"
    if not path.exists():
        return
    editor = scene.sequence_editor_create()
    strip = editor.strips.new_sound(f"{title} • loop", str(path), 1, 1)
    strip.show_waveform = True
    strip.sound.pack()
    assert strip.sound.packed_file is not None
    if abs(strip.duration - len(frames)) > 1:
        print(f"Warning: sound duration is {strip.duration} frames")


def setup_view():
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = bpy.data.objects["Hips"]
    for area in bpy.context.screen.areas:
        if area.type == "VIEW_3D":
            space = area.spaces.active
            space.overlay.show_overlays = False
            space.show_gizmo = False
            space.region_3d.view_perspective = "CAMERA"
            space.region_3d.view_camera_zoom = 20
            space.region_3d.view_distance = 4.5
            space.region_3d.view_location = (0, 0, 1.05)
            space.shading.type = "MATERIAL"
            space.shading.use_scene_lights = True
            space.shading.use_scene_world = True
            space.shading.use_compositor = "CAMERA"
    scene.frame_set(1)


animate_rig()
platform = collection("01  •  Turntable")
lights = collection("02  •  Lighting")
bars = collection("03  •  Spectrum")
cyan = light_strip("Ice white", (.075, .74, 1), 3.5, .6)
orange = light_strip("Amber", (1, .18, .018), 3.0, .72)
blue = light_strip("Ocean", (.018, .34, .94), 1.45, .3)
dim = light_strip("Haze", (.08, .38, 1), .62)
stage()
backdrop()
spectrum()
shot()
soundtrack()
setup_view()
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT / "BeatShift.blend"), compress=True)
