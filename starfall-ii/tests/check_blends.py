"""Run with Blender in background mode. No project is saved or re-exported."""
import json
import struct
from pathlib import Path

import bpy
import numpy as np  # bundled with Blender

ROOT = Path(__file__).resolve().parents[1]
HEROES = set("sun frost storm jade moon ember".split())
ACTIONS = set("Attack Cast Skill Ult Idle Run Die Portrait".split())
SCENES = {"arena", "skybridge", "skycourt"}
UNITS = set("caster dragon golem siege soldier titan wolf".split())
BUILDINGS = {"tower", "core"}
FX = "arrow bolt burst ice lightning pillar ring shield slash"
IMPACTS = ("arrow basalt blade bolt burst comets cut flare frost ignition lotus "
           "mandala ribbons rift seal shell shock snow wake")
PROJECTS = HEROES | SCENES | {"impact", "units"}
MODELS = (HEROES | SCENES | UNITS | BUILDINGS | {"fx-" + n for n in FX.split()}
          | {"impact-" + n for n in IMPACTS.split()})
BODY = set("Body Head ArmL ArmR ForearmL ForearmR ThighL ThighR KneeL KneeR FootL FootR".split())
EYES = set("EyeL EyeR LidL LidR IrisL IrisR BrowL BrowR".split())
LIPS = set("Jaw Mouth LipLow SmileL SmileR".split())


def inventory(directory, suffix, expected):
    files = sorted((ROOT / directory).glob("*" + suffix))
    found = {p.stem for p in files}
    assert found == expected, f"{directory}: missing {expected - found}, unexpected {found - expected}"
    return files


def facial_bones(hero):
    # Jade has a visor. Moon has a covered mouth.
    return (EYES if hero != "jade" else set()) | (LIPS if hero != "moon" else set())


def check_portrait(hero, moving, blink):
    missing = facial_bones(hero) - moving
    assert not missing, f"{hero}: static or missing Portrait controls {missing}"
    if hero != "jade":
        assert {"EyeL", "EyeR"} <= blink, f"{hero}: no bilateral blink in Portrait"


def check_native(hero, meshes):
    scene = bpy.context.scene
    rig, = [o for o in scene.objects if o.type == "ARMATURE"]
    mesh, = meshes
    assert any(m.type == "ARMATURE" and m.object == rig and m.use_vertex_groups
               and m.show_viewport and m.show_render for m in mesh.modifiers), hero
    bones = {b.name for b in rig.data.bones if b.use_deform}
    groups = [g.name for g in mesh.vertex_groups]
    weighted = set()
    for v in mesh.data.vertices:
        influences = [(groups[g.group], g.weight) for g in v.groups if groups[g.group] in bones]
        assert abs(sum(w for _, w in influences) - 1) < 1e-4, f"{hero}: vertex {v.index} weights"
        weighted.update(name for name, weight in influences if weight > 0)
    face = facial_bones(hero)
    missing = (BODY | face) - weighted
    assert not missing, f"{hero}: no weights for {missing}"
    assert ACTIONS <= set(bpy.data.actions.keys()), f"{hero}: missing native action"

    # Evaluate the actual rig and the deformed mesh. A named but empty action,
    # an unbound action slot or a disabled modifier should not pass this test.
    graph = bpy.context.evaluated_depsgraph_get()
    coords = np.empty(len(mesh.data.vertices) * 3, dtype=np.float32)
    for name in sorted(ACTIONS):
        action = bpy.data.actions[name]
        rig.animation_data.action = action
        a, b = map(int, action.frame_range)
        assert b > a, f"{hero}/{name}: no duration"
        poses = []
        changed = False
        for frame in range(a, b + 1, 2):
            scene.frame_set(frame)
            mesh.evaluated_get(graph).data.vertices.foreach_get("co", coords)
            assert np.isfinite(coords).all(), f"{hero}/{name}: invalid vertex"
            if frame == a:
                rest = coords.copy()
            changed |= np.max(np.abs(coords - rest)) > 1e-4
            if name == "Portrait":
                poses.append({bone.name: (*bone.location, *bone.rotation_euler, *bone.scale)
                              for bone in rig.pose.bones if bone.name in face})
        assert changed, f"{hero}/{name}: no mesh deformation"
        if poses:
            changes = {bone: np.ptp([p[bone] for p in poses], axis=0) for bone in poses[0]}
            check_portrait(hero, {k for k, delta in changes.items() if delta.max() > 1e-5},
                           {k for k, delta in changes.items() if delta[-1] > .5})
    print(f"  {len(bones)} bones, {len(mesh.data.vertices)} weighted vertices, "
          f"{len(ACTIONS)} actions, {len(face)} facial controls")
    return bones


def accessors(doc, binary):
    # Honor interleaved and padded vectors, including the quantized maps.
    types = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}
    widths = dict(SCALAR=1, VEC2=2, VEC3=3, VEC4=4, MAT4=16)
    for a in doc["accessors"]:
        view = doc["bufferViews"][a["bufferView"]]
        start = view.get("byteOffset", 0)
        end = start + view["byteLength"]
        assert view["buffer"] == 0 and 0 <= start < end <= len(binary)
        dtype = np.dtype(types[a["componentType"]])
        width = widths[a["type"]]
        stride = view.get("byteStride", width * dtype.itemsize)
        assert a["count"] > 0 and stride >= width * dtype.itemsize
        values = np.ndarray((a["count"], width), dtype, binary[start:end],
                            a.get("byteOffset", 0), (stride, dtype.itemsize))
        assert np.isfinite(values).all(), "nonfinite accessor"
        yield values


def check_glb(path, native):
    data = path.read_bytes()
    magic, version, size, length, kind = struct.unpack_from("<4sIII4s", data)
    assert (magic, version, size, kind) == (b"glTF", 2, len(data), b"JSON"), path
    doc = json.loads(data[20:20 + length])
    size, kind = struct.unpack_from("<I4s", data, 20 + length)
    binary = memoryview(data)[28 + length:]
    buf, = doc["buffers"]
    assert kind == b"BIN\0" and len(binary) == size and 0 <= size - buf["byteLength"] <= 3
    assert "uri" not in buf and all("uri" not in im for im in doc.get("images", []))
    values = list(accessors(doc, binary))
    key = path.stem
    assert doc["meshes"] and doc["nodes"]
    joints = []
    if key in HEROES | UNITS | BUILDINGS:
        skin, = doc["skins"]
        joints = [doc["nodes"][n]["name"] for n in skin["joints"]]
        assert joints and values[skin["inverseBindMatrices"]].shape == (len(joints), 16)
        assert any(n.get("skin") == 0 and n.get("mesh") == 0 for n in doc["nodes"])
        if key in HEROES:
            assert set(joints) == native[key], f"{key}: native and exported bones differ"

    weighted = set()
    for mesh in doc["meshes"]:
        assert mesh["primitives"]
        for p in mesh["primitives"]:
            attr = p["attributes"]
            count = len(values[attr["POSITION"]])
            assert all(len(values[i]) == count for i in attr.values())
            if "indices" in p:
                assert values[p["indices"]].max() < count
            if joints:
                ids, weights = values[attr["JOINTS_0"]], values[attr["WEIGHTS_0"]]
                assert ids.max() < len(joints) and weights.min() >= 0
                assert np.allclose(weights.sum(axis=1), 1, atol=1e-4), f"{key}: skin weights"
                weighted.update(joints[i] for i in np.unique(ids[weights > 0]))
    if key in HEROES:
        assert BODY | facial_bones(key) <= weighted, f"{key}: missing exported weights"

    clips = doc.get("animations", [])
    required = (ACTIONS if key in HEROES else {"Idle", "Run", "Attack"} if key in UNITS
                else {"Idle"} if key in BUILDINGS else set())
    names = {clip["name"] for clip in clips}
    assert required <= names and len(names) == len(clips), f"{key}: missing or duplicate clips"
    for clip in clips:
        moving, blink = set(), set()
        for channel in clip["channels"]:
            target = channel["target"]
            name = doc["nodes"][target["node"]]["name"]
            sample = clip["samplers"][channel["sampler"]]
            times, output = values[sample["input"]], values[sample["output"]]
            assert len(times) == len(output) and (np.diff(times[:, 0]) > 0).all()
            span = np.ptp(output, axis=0).max()
            if span > 1e-5:
                moving.add(name)
            if target["path"] == "scale" and span > .5:
                blink.add(name)
        assert moving.intersection(joints), f"{key}/{clip['name']}: static animation"
        if clip["name"] == "Portrait":
            check_portrait(key, moving, blink)
    return len(clips)


projects = inventory("blender", ".blend", PROJECTS)
files = inventory("public/models", ".glb", MODELS)
native = {}
for path in projects:
    print("Opening", path.name, flush=True)
    bpy.ops.wm.open_mainfile(filepath=str(path), load_ui=False)
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.data.polygons]
    assert meshes, f"{path.name}: no geometry"
    if path.stem in HEROES:
        native[path.stem] = check_native(path.stem, meshes)

total = 0
for path in files:
    print("Checking", path.name, flush=True)
    total += check_glb(path, native)
print(f"Validated {len(projects)} projects, {len(files)} GLBs, {total} exported animations, "
      f"{len(native)} native hero rigs with skinning and Portrait expressions.")
