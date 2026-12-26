"""Build the editable B take with Blender 5.2 in background mode.
Input is work/blend/rig.json. No add-ons, network access or external textures.
"""
import json
import math
import sys
from collections import defaultdict
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector, Matrix, Quaternion

BASE = Path(__file__).resolve().parents[1]
WORK = BASE / 'work' / 'blend'
DEST = BASE / '白板幸存者-机械武者.blend'
FPS = 60
data = json.loads((WORK / 'rig.json').read_text(encoding='utf-8'))
frames = data['frames']
bones = {b['name']: b for b in data['bones']}
assert len(bones) == len(data['bones']) and frames
# Three (X, Y, Z) -> Blender (X, -Z, Y), a proper rotation so winding is unchanged.
YUP = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))
ZUP = np.asarray(YUP)
rest_hip = Vector((0, 0, .982))


def convert_quat(q):
    x, y, z, w = q
    return Quaternion((w, x, -z, y)).normalized()


def frame_number(f):
    return int(round(f['t'] * FPS))


def objects(name, parent=None):
    group = bpy.data.collections.new(name)
    (parent or scene.collection).children.link(group)
    return group


def link(name, content, group, parent=None):
    ob = bpy.data.objects.new(name, content)
    group.objects.link(ob)
    ob.parent = parent
    return ob


def assemble_rig():
    arm = bpy.data.armatures.new('武者 / 关节')
    arm.display_type = 'STICK'
    rig = link('武者 / 机械骨架', arm, controls)
    bpy.context.view_layer.objects.active = rig
    rig.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    heads = {}
    children = defaultdict(list)
    for name, b in bones.items():
        parent = b['parent']
        if parent:
            children[parent].append(name)
            heads[name] = heads[parent] + YUP @ Vector(b['pos'])
        else:
            assert name == 'pelvis'
            heads[name] = rest_hip.copy()
    for name, b in bones.items():
        edit = arm.edit_bones.new(name)
        parent = b['parent']
        if parent:
            edit.parent = arm.edit_bones[parent]
        edit.head = heads[name]
        if name == 'head':
            direction = Vector((0, 0, .143))
        elif name.startswith('hand'):
            direction = Vector((0, 0, -.078))
        elif name.startswith('toe'):
            direction = Vector((.080, 0, 0))
        elif name.startswith('finger') and not children[name]:
            direction = Vector((0, 0, -(.023, .024, .024, .021, .024)[int(name[-2])]))
        else:
            target = {'pelvis': 'spine', 'chest': 'neck'}.get(name, children[name][0])
            direction = heads[target] - heads[name]
        edit.tail = edit.head + direction
        edit.align_roll(Vector((0, 1, 0)))
        if parent and (edit.head - edit.parent.tail).length < .000005:
            edit.use_connect = True
    bpy.ops.object.mode_set(mode='OBJECT')
    categories = ['中轴', '左臂', '右臂', '左手指', '右手指', '左腿', '右腿']
    groups = [arm.collections.new(n) for n in categories]
    for name, b in bones.items():
        ix = 0
        if name.startswith('finger'):
            ix = 3 + int('R' in name)
        elif name.startswith(('upperArm', 'foreArm', 'hand')):
            ix = 1 + int(name.endswith('R'))
        elif name.startswith(('thigh', 'shin', 'foot', 'toe')):
            ix = 5 + int(name.endswith('R'))
        groups[ix].assign(arm.bones[name])
        pb = rig.pose.bones[name]
        pb.rotation_mode = 'QUATERNION'
        pb.lock_scale = (True,) * 3
        pb.lock_location = (name != 'pelvis',) * 3
    return rig


def srgb(code):
    c = [int(code[a:a + 2], 16) / 255 for a in (0, 2, 4)]
    return tuple(v / 12.92 if v < .04045 else ((v + .055) / 1.055) ** 2.4 for v in c)


materials = {}


def material(name, rgb, metal=0., rough=.45, glow=(0, 0, 0), detail=False):
    rgb = srgb(rgb) if isinstance(rgb, str) else tuple(rgb)
    key = (name, rgb, metal, rough, tuple(glow), detail)
    if key in materials:
        return materials[key]
    mat = bpy.data.materials.new(name)
    materials[key] = mat
    mat.diffuse_color = (*rgb, 1.)
    mat.metallic = metal
    mat.roughness = rough
    nodes = mat.node_tree.nodes
    connect = mat.node_tree.links.new
    bsdf = next(n for n in nodes if n.type == 'BSDF_PRINCIPLED')
    bsdf.inputs['Base Color'].default_value = (*rgb, 1.)
    bsdf.inputs['Metallic'].default_value = metal
    bsdf.inputs['Roughness'].default_value = rough
    if max(glow) > 0:
        bsdf.inputs['Emission Color'].default_value = (*glow, 1.)
        bsdf.inputs['Emission Strength'].default_value = 2.3
    if detail:
        uv = nodes.new('ShaderNodeUVMap')
        uv.uv_map = 'UV1'
        uv.location = (-940, 0)
        texture = nodes.new('ShaderNodeTexNoise')
        texture.location = (-710, 0)
        texture.inputs['Scale'].default_value = 112
        texture.inputs['Detail'].default_value = 1.5
        remap = nodes.new('ShaderNodeMapRange')
        remap.location = (-440, 0)
        remap.inputs['To Min'].default_value = rough * .82
        remap.inputs['To Max'].default_value = rough * 1.01
        connect(uv.outputs['UV'], texture.inputs['Vector'])
        connect(texture.outputs['Fac'], remap.inputs['Value'])
        connect(remap.outputs['Result'], bsdf.inputs['Roughness'])
    return mat


def plate_drawings():
    # Reassemble semantic parts across the GPU's batches. Weld only vertices
    # from one die, not separate mechanical pieces touching at a joint. Retain
    # the original per-corner UVs/normals at hard seams and along cylinder cuts.
    drawings = defaultdict(list)
    for entry in data['meshes']:
        matrix = np.array(entry['matrix']).reshape(4, 4).T
        linear = ZUP @ matrix[:3, :3]
        xyz = np.asarray(entry['position']).reshape(-1, 3) @ linear.T + ZUP @ matrix[:3, 3]
        norm = np.asarray(entry['normal']).reshape(-1, 3) @ np.linalg.inv(linear)
        norm /= np.maximum(1e-20, np.linalg.norm(norm, axis=1))[:, None]
        tex = [np.asarray(entry[k]).reshape(-1, 2) for k in ('uv', 'uv1')]
        rgb = np.asarray(entry['color']).reshape(-1, 3)
        indices = np.asarray(entry['index'])
        for part in entry['parts']:
            start = part['start']
            corners = indices[start:start + part['count']].reshape(-1, 3)
            if np.linalg.det(linear) < 0:
                corners = corners[:, ::-1]
            corners = corners.ravel()
            mat = material('武者 / ' + part['color'], rgb[corners[0]], entry['metalness'],
                           entry['roughness'], entry['emissive'], True)
            vertices, remap = np.unique(xyz[corners].round(8), axis=0, return_inverse=True)
            faces = remap.reshape(-1, 3)
            keep = np.all(faces != np.roll(faces, 1, axis=1), axis=1)
            corners = corners.reshape(-1, 3)[keep].ravel()
            drawings[entry['parent'], part['name']].append(
                (vertices, faces[keep], norm[corners], tex[0][corners], tex[1][corners],
                 rgb[corners], mat))
    return drawings


def plate(parent, label, dies, group):
    name = parent + ' • ' + label
    mesh = bpy.data.meshes.new(name)
    vertices = np.vstack([d[0] for d in dies])
    center = (vertices.min(axis=0) + vertices.max(axis=0)) / 2
    vertex_base, faces, slots, palette = 0, [], [], []
    for v, f, *_, mat in dies:
        faces.extend((f + vertex_base).tolist())
        vertex_base += len(v)
        if mat not in palette:
            mesh.materials.append(mat)
            palette.append(mat)
        slots.extend([palette.index(mat)] * len(f))
    mesh.from_pydata((vertices - center).tolist(), [], faces)
    mesh.update()
    mesh.polygons.foreach_set('material_index', np.asarray(slots, dtype=np.int32))
    mesh.shade_smooth()
    for i, key in enumerate(('UVMap', 'UV1'), 3):
        uv = mesh.uv_layers.new(name=key, do_init=False)
        uv.uv.foreach_set('vector', np.vstack([d[i] for d in dies]).astype('f').ravel())
    mesh.uv_layers.active_index = 0
    mesh.uv_layers[0].active_render = True
    paint = mesh.color_attributes.new('Paint', 'FLOAT_COLOR', 'CORNER')
    rgba = np.ones((len(mesh.loops), 4), dtype='f')
    rgba[:, :3] = np.vstack([d[5] for d in dies])
    paint.data.foreach_set('color', rgba.ravel())
    mesh.normals_split_custom_set(np.vstack([d[2] for d in dies]).tolist())
    mesh.update()
    ob = link(name, mesh, group, rig)
    ob.parent_type = 'BONE'
    ob.parent_bone = parent
    # Blender uses bone tails as parent origins. Undo the tail and the edit
    # roll once so local plate edits use a joint-centered Cartesian frame.
    b = rig.data.bones[parent]
    tail = b.matrix_local @ Matrix.Translation((0, b.length, 0))
    ob.matrix_parent_inverse = tail.inverted() @ Matrix.Translation(b.head_local)
    ob.location = Vector(center)
    return ob


def animate():
    # An edit bone's local Y follows its length. Conjugation applies the
    # source quaternion in those axes without accumulating rolls down a chain.
    axes = {b.name: b.matrix_local.to_quaternion() for b in rig.data.bones}
    previous = {}
    for f in frames:
        frame = frame_number(f)
        for name, q in f['bones'].items():
            pb = rig.pose.bones[name]
            basis = axes[name]
            rotation = basis.inverted() @ convert_quat(q) @ basis
            if name in previous and rotation.dot(previous[name]) < 0:
                rotation.negate()
            previous[name] = rotation
            pb.rotation_quaternion = rotation
            pb.keyframe_insert('rotation_quaternion', frame=frame, group=name)
            if name == 'pelvis':
                pb.location = basis.inverted() @ (YUP @ Vector(f['root']) - rest_hip)
                pb.keyframe_insert('location', frame=frame, group=name)
        # Three's -theta around Z becomes +theta about Blender Y.
        hinge.rotation_euler.y = f['theta']
        hinge.keyframe_insert('rotation_euler', index=1, frame=frame)
        swivel.rotation_euler.z = f['roll']
        swivel.keyframe_insert('rotation_euler', index=2, frame=frame)
        pad.location.x = f['compression']
        pad.keyframe_insert('location', index=0, frame=frame)
    for ob, label in [(rig, 'B • 进步、冲拳、踢腿、撤步'), (hinge, '靶架 • 回摆'),
                      (swivel, '靶架 • 侧转'), (pad, '靶面 • 压缩')]:
        action = ob.animation_data.action
        action.name = label
        for bag in action.layers[0].strips[0].channelbags:
            for curve in bag.fcurves:
                for point in curve.keyframe_points:
                    point.interpolation = 'LINEAR'
    contacts = []
    for i, f in enumerate(frames[1:], 1):
        if f['compression'] > .002 and f['compression'] > frames[i - 1]['compression']:
            contacts.append(frame_number(f))
    assert len(contacts) == 2, contacts
    for i, label in [(0, '进步'), (85, '架势'), (contacts[0], '冲拳'), (167, '换重心'),
                     (contacts[1], '踢靶'), (265, '落脚'), (295, '撤步')]:
        scene.timeline_markers.new(label, frame=i)
    return contacts

def setup_target():
    import bmesh

    def primitive(parent, name, mat, x, h, z, dims, radius=0, spin=False, sides=48):
        bm = bmesh.new()
        cylinder = len(dims) == 2 or len(dims) == 3 and radius == -1
        if cylinder:
            low, height, *top = dims
            bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=sides,
                                  radius1=low, radius2=top[0] if top else low, depth=height)
            for face in bm.faces:
                face.smooth = len(face.verts) == 4 and sides > 8
        else:
            bmesh.ops.create_cube(bm, size=1)
            bmesh.ops.scale(bm, vec=Vector((dims[0], dims[2], dims[1])), verts=bm.verts[:])
        geo = bpy.data.meshes.new(name)
        bm.to_mesh(geo)
        bm.free()
        geo.materials.append(mat)
        ob = link(name, geo, trainer, parent)
        ob.location = (x, -z, h)
        if spin:
            ob.rotation_euler.x = math.pi / 2
        if radius > 0:
            bevel = ob.modifiers.new('包边', 'BEVEL')
            bevel.width = radius
            bevel.segments = 4
            bevel.harden_normals = True
        return ob

    black = material('靶架 / 发黑钢', '0c1015', .24, .47)
    dark = material('靶架 / 石墨', '18212a', .54, .43)
    red = material('靶架 / 朱漆', 'bf301e', .42, .39)
    soft = material('靶架 / 缓冲', '161b21', .12, .59)
    steel = material('靶架 / 不锈钢', '89929a', .88, .26)
    brass = material('靶架 / 黄铜', 'e4aa61', .76, .34)
    bone = material('靶架 / 象牙白', 'f2eee1', .12, .5)
    orange = material('靶架 / 靶心', 'ff4c1f', 0, .48, (.51, .025, .001))
    base = link('靶架 / 底座', None, trainer)
    base.location.x = 1.026
    for mat, y, r, d, top in [
        (black, .04, .361, .08, .37), (dark, .099, .372, .07, .345),
        (red, .139, .347, .016, .347), (dark, .163, .347, .039, .29),
        (steel, .182, .23, .036, .217), (black, .197, .148, .06, .137)
    ]:
        primitive(base, '底座', mat, 0, y, 0, (r, d, top), radius=-1, sides=72)
    for i in range(12):
        a = math.pi * i / 6
        c, s = math.cos(a), math.sin(a)
        primitive(base, '螺丝', steel, .266*c, .188, .266*s, (.014, .012), sides=6)
        lug = primitive(base, '防撞块', dark, .348*c, .073, .348*s, (.056, .066, .071), .01)
        lug.rotation_euler.z = -a
    for foot in base.children:
        foot.scale = (.85, .85, 1.)
        foot.location.x *= .85
        foot.location.y *= .85
    pivot = link('靶架 / 摆轴', None, trainer, base)
    pivot.location.z = .26
    for mat, r, d in [(steel, .087, .272), (black, .071, .285), (red, .05, .289)]:
        primitive(pivot, '铰链', mat, 0, 0, 0, (r, d), spin=True)
    primitive(pivot, '中柱', steel, 0, .241, 0, (.047, .501))
    for i in range(10):
        primitive(pivot, '防尘套', steel if i == 9 else soft, 0, .108 + i*.027, 0,
                  (.082, .018, .075), radius=-1, sides=32)
    primitive(pivot, '轴承', black, 0, .462, 0, (.081, .099))
    primitive(pivot, '轴套', brass, 0, .51, 0, (.088, .018))
    primitive(pivot, '托盘', dark, 0, .564, 0, (.097, .113, .142), radius=-1)
    body = link('靶架 / 侧转轴', None, trainer, pivot)
    primitive(body, '靶身', dark, .033, 1, 0, (.284, .94, .389), .057)
    primitive(body, '背板', black, .12, .991, 0, (.167, .865, .404), .046)
    for s in (-1, 1):
        primitive(body, '侧条', red, .033, 1.003, s*.201, (.074, .809, .03), .013)
        for y in (.647, 1.351):
            primitive(body, '铆钉', steel, .034, y, .217*s, (.018, .019), spin=True, sides=16)
        for y in (.745, .786, .827):
            ob = primitive(body, '刻度', bone, .036, y, .218*s, (.043, .01, .005))
            ob.rotation_euler.y = -.19
        for y in (.684, 1.012, 1.325):
            primitive(body, '卡扣', black, .14, y, .208*s, (.059, .033, .017), .004)
    press = link('靶架 / 压缩', None, trainer, body)
    for i in range(3):
        y = .701 + .303*i
        primitive(press, '缓冲垫', soft, -.134, y, 0, (.128, .294, .423), .038)
        for s in (-1, 1):
            primitive(press, '标线', red, -.132, y+.106, .212*s, (.094, .011, .006))
        for r, mat in [(.096, red), (.069, bone), (.022, orange)]:
            ring('瞄准环', trainer, mat, r, .022 if r == .022 else .006,
                 (-.199, 0, y), press).rotation_euler.y = -math.pi / 2
    for ob in (base, pivot, body, press):
        ob.empty_display_size = .055
    return pivot, body, press


def ring(name, group, mat, r, thickness, location, parent=None):
    points, faces = [], []
    n = 128
    for i in range(n):
        theta = i * math.tau / n
        a, b = i*2, (i*2+2) % (n*2)
        points.extend([(radius*math.cos(theta), radius*math.sin(theta), 0)
                       for radius in (r-thickness, r)])
        faces.append((a, a+1, b+1, b))
    geo = bpy.data.meshes.new(name)
    geo.from_pydata(points, [], faces)
    geo.materials.append(mat)
    ob = link(name, geo, group, parent)
    ob.location = location
    return ob


def aim(ob, at):
    ob.rotation_euler = (Vector(at) - ob.location).to_track_quat('-Z', 'Y').to_euler()


def setup_stage():
    floor = bpy.data.meshes.new('地面')
    floor.from_pydata([(-35, -35, 0), (35, -35, 0), (35, 35, 0), (-35, 35, 0)],
                      [], [(0, 1, 2, 3)])
    floor.materials.append(material('场地 / 石板', '454d58', .22, .61))
    link('地面', floor, stage).location.z = -.001
    for r, w, col in [(2.24, .008, 'a7a39a'), (2.281, .007, '181b1f'), (2.147, .003, 'ad9e85')]:
        ring('场地 / 标线', stage, material('标线', col, .27, .58), r, w, (-.26, 0, 0))
    ticks = bpy.data.meshes.new('场地 / 角刻度')
    points, faces = [], []
    for k in range(128):
        a = math.tau * k / 128
        dx, dy = (.04, .01) if k % 8 == 0 else (.0115, .0035)
        faces.append(tuple(range(len(points), len(points)+4)))
        for u, v in ((-dx,-dy), (dx,-dy), (dx,dy), (-dx,dy)):
            points.append((-.26 + (2.19+u)*math.cos(a) - v*math.sin(a),
                           (2.19+u)*math.sin(a) + v*math.cos(a), .0002))
    ticks.from_pydata(points, [], faces)
    ticks.materials.append(material('刻度 / 灰', '969b9b', .14, .56))
    ticks.materials.append(material('刻度 / 朱', 'd53920', .2, .52))
    for k, face in enumerate(ticks.polygons):
        face.material_index = int(k % 8 == 0)
    link('场地 / 角刻度', ticks, stage)
    camera = link('侧面 / 运动全景', bpy.data.cameras.new('全景'), studio)
    scene.camera = camera
    camera.data.type = 'ORTHO'
    camera.data.ortho_scale = 4.45
    camera.location = (1.83, -7.3, 2.53)
    aim(camera, (-.28, 0, .88))
    # Ease in with the approach. Hold during both impacts to keep the point
    # of contact and the rebound comparable in successive frames.
    for frame, dx, span in [(0, 0., 4.45), (46, .36, 4.14), (96, .79, 3.96),
                            (290, .79, 3.96), (337, .36, 4.14), (384, 0., 4.45)]:
        camera.location.x = 1.83 + dx
        camera.data.ortho_scale = span
        camera.keyframe_insert('location', index=0, frame=frame)
        camera.data.keyframe_insert('ortho_scale', frame=frame)
    camera.animation_data.action.name = '镜头 / 跟随'
    camera.data.animation_data.action.name = '镜头 / 取景'
    camera.hide_set(True)
    for name, power, size, pos, tint in [
        ('主光', 380, 3.6, (1.55, -2.8, 4.1), (1., .90, .79)),
        ('柔光', 120, 2.7, (-2.9, -1.2, 2.7), (.63, .78, 1.)),
        ('轮廓光', 540, 2.2, (-1., 2.6, 3.6), (1., .84, .58)),
        ('反光板', 120, 2, (3.4, 1.6, 2.8), (.62, .86, 1.))
    ]:
        light = bpy.data.lights.new(name, 'AREA')
        light.shape = 'DISK'
        light.energy = power
        light.size = size
        light.color = tint
        ob = link(name, light, studio)
        ob.location = pos
        aim(ob, (-.1, 0, .87))
        ob.hide_set(True)
    scene.world.node_tree.nodes['Background'].inputs[0].default_value = (.16, .19, .24, 1)
    scene.world.node_tree.nodes['Background'].inputs[1].default_value = .58
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 32
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 4
    scene.render.resolution_x = 1920
    scene.render.resolution_y = 1080
    scene.render.resolution_percentage = 100
    scene.render.filepath = '//renders/pass-'
    scene.render.image_settings.file_format = 'PNG'
    scene.view_settings.look = 'AgX - Medium High Contrast'
    for area in bpy.context.screen.areas:
        if area.type != 'VIEW_3D':
            continue
        space = area.spaces.active
        space.clip_start = .005
        space.clip_end = 100
        space.region_3d.view_rotation = camera.rotation_euler.to_quaternion()
        space.region_3d.view_location = Vector((-.26, 0, .88))
        space.region_3d.view_distance = 3.29
        space.region_3d.view_perspective = 'ORTHO'
        space.shading.type = 'SOLID'
        space.shading.light = 'STUDIO'
        space.shading.studio_light = 'paint.sl'
        space.shading.color_type = 'MATERIAL'
        space.shading.show_cavity = True
        space.shading.cavity_type = 'BOTH'
        space.shading.show_shadows = True
        space.shading.show_specular_highlight = True
        space.overlay.show_floor = False
        space.overlay.show_axis_x = False
        space.overlay.show_axis_y = False
        space.overlay.show_cursor = False
        space.overlay.show_relationship_lines = False
        space.overlay.show_extras = False


def verify():
    """Compare evaluated poses and every rigid attachment against source FK."""
    location_error, basis_error, binding_error = 0., 0., 0.
    for f in frames:
        scene.frame_set(frame_number(f))
        fk = {}
        for name, b in bones.items():
            parent = b['parent']
            q = convert_quat(f['bones'][name])
            if parent:
                pp, pq = fk[parent]
                point = pp + pq @ (YUP @ Vector(b['pos']))
                q = pq @ q
            else:
                point = YUP @ Vector(f['root'])
            fk[name] = (point, q)
            pb = rig.pose.bones[name]
            location_error = max(location_error, (pb.head - point).length)
            expected = q.to_matrix() @ pb.bone.matrix_local.to_3x3()
            diff = pb.matrix.to_3x3() - expected
            basis_error = max(basis_error, *(row.length for row in diff))
        for ob in pieces:
            point, q = fk[ob.parent_bone]
            binding_error = max(binding_error, (point + q @ ob.location - ob.matrix_world.translation).length)
            diff = ob.matrix_world.to_3x3() - q.to_matrix()
            basis_error = max(basis_error, *(row.length for row in diff))
        assert abs(hinge.rotation_euler.y - f['theta']) < .000001
        assert abs(swivel.rotation_euler.z - f['roll']) < .000001
        assert abs(pad.location.x - f['compression']) < .000001
    assert all(len(o.data.uv_layers) == 2 and o.data.has_custom_normals for o in pieces)
    stats = {
        'bones': len(rig.data.bones), 'parts': len(pieces), 'frames': len(frames),
        'contacts': contacts, 'vertices': sum(len(o.data.vertices) for o in pieces),
        'triangles': sum(len(o.data.polygons) for o in pieces),
        'max_joint_error_m': location_error, 'max_part_error_m': binding_error,
        'max_axis_error': basis_error,
    }
    print('CHECK', stats, flush=True)
    assert max(location_error, binding_error, basis_error) < .00002
    (WORK / 'verification.json').write_text(json.dumps(stats, indent=2))


bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
scene.name = '白板幸存者 / 机械武者'
scene.unit_settings.system = 'METRIC'
scene.render.fps = FPS
scene.frame_start = frame_number(frames[0])
scene.frame_end = frame_number(frames[-1])
scene.world = bpy.data.worlds.new('训练场')
controls = objects('01 / 武者骨架')
body = objects('02 / 机械外甲')
trainer = objects('03 / 回弹训练靶')
stage = objects('04 / 场地')
studio = objects('05 / 灯光与相机')
rig = assemble_rig()
zones = {c.name: objects(c.name, body) for c in rig.data.collections}
pieces = [plate(joint, name, chunks, zones[rig.data.bones[joint].collections[0].name])
          for (joint, name), chunks in plate_drawings().items()]
hinge, swivel, pad = setup_target()
contacts = animate()
setup_stage()
verify()
scene.frame_set(contacts[1])
rig.select_set(False)
bpy.context.view_layer.objects.active = rig
bpy.ops.wm.save_as_mainfile(filepath=str(DEST), compress=True)
print('Saved', DEST, DEST.stat().st_size, flush=True)
