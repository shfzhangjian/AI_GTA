"""Shared Blender 5.3 action and skin checks for solo and paired studies."""
from mathutils import Matrix, Vector
from mathutils.kdtree import KDTree
import bpy
from bpy_extras import anim_utils

# Three.js Y-up, +Z forward -> Blender Z-up, -Y forward
C = Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))
Ci = C.transposed()

def bind_probes(meshes,bind):
    # Sample the active fit before armature deformation. Identical glTF seams
    # can refer to several source vertices, so keep all coincident candidates.
    graph = bpy.context.evaluated_depsgraph_get()
    rest = [o.evaluated_get(graph) for o in meshes]
    verts = [(o.name,v.index,o.matrix_world @ v.co) for o in rest for v in o.data.vertices]
    tree = KDTree(len(verts))
    for i,(_,_,v) in enumerate(verts):
        tree.insert(v,i)
    tree.balance()
    probes = []
    for xyz in bind:
        matches = [verts[i][:2] for _,i,_ in tree.find_range(C @ Vector(xyz),.00001)]
        if not matches:
            raise RuntimeError(f'Bind sample {xyz} absent. Rebuild athlete.glb and athlete.blend together.')
        probes.append(matches)
    return probes

class RigBaker:
    def __init__(self,rig,names):
        assert rig.type == 'ARMATURE' and rig.matrix_world == Matrix.Identity(4)
        self.rig = rig
        self.bones = [rig.data.bones[name] for name in names]
        for p in rig.pose.bones:
            p.rotation_mode = 'QUATERNION'
            p.matrix_basis = Matrix.Identity(4)
        bpy.context.view_layer.update()
        self.anim = rig.animation_data_create()

    def world_basis(self,row):
        # GLTF columns are contiguous. Multiply delta by the original rest axis,
        # rather than assuming any particular edit-bone orientation.
        deltas = [Matrix((a[0:4],a[4:8],a[8:12],a[12:16])).transposed() for a in row]
        return {b.name:C @ m @ Ci @ b.matrix_local for b,m in zip(self.bones,deltas)}

    def channels(self,clip):
        bones = self.bones
        values = {}
        previous = {}
        for row in clip['keys']:
            target = self.world_basis(row)
            for b in bones:
                args = {}
                if b.parent:
                    args['parent_matrix'] = target[b.parent.name]
                    args['parent_matrix_local'] = b.parent.matrix_local
                local = b.convert_local_to_pose(target[b.name],b.matrix_local,invert=True,**args)
                loc,quat,scale = local.decompose()
                # Enforce a continuous hemisphere before component interpolation.
                if b.name in previous and previous[b.name].dot(quat) < 0:
                    quat.negate()
                previous[b.name] = quat
                for prop,val in [('location',loc),('rotation_quaternion',quat),('scale',scale)]:
                    for j,f in enumerate(val):
                        values.setdefault((b.name,prop,j),[]).append(float(f))
        return values

    def create_action(self,name,curves,markers=(),cuts=()):
        rig = self.rig
        action = bpy.data.actions.new(name)
        action.use_fake_user = True
        slot = action.slots.new(id_type='OBJECT',name=rig.name)
        bag = anim_utils.action_ensure_channelbag_for_slot(action,slot)
        for (bone,prop,j),values in curves.items():
            path = rig.pose.bones[bone].path_from_id(prop)
            fc = bag.fcurves.ensure(path,index=j,group_name=bone)
            # Keep a constant channel as a single key so switching actions resets it.
            static = max(values)-min(values)<.000002
            source = [values[0]] if static else values
            fc.keyframe_points.add(len(source))
            fc.keyframe_points.foreach_set('co',[v for i,x in enumerate(source,1) for v in (float(i),x)])
            for i,k in enumerate(fc.keyframe_points,1):
                k.interpolation = 'CONSTANT' if i in cuts else 'LINEAR'
                k.select_control_point = k.select_left_handle = k.select_right_handle = False
            fc.update()
        action.use_frame_range = True
        action.frame_start,action.frame_end = 1,len(next(iter(curves.values())))
        for frame,label in markers:
            action.pose_markers.new(label).frame = frame
        return action

    def activate(self,action):
        anim,sc = self.anim,bpy.context.scene
        anim.action = action
        anim.action_slot = action.slots[0]
        sc.frame_end = int(action.frame_end)
        sc.frame_set(1)
        bpy.context.view_layer.update()

    def check_skin(self,clip,probes,meshes,offset=1):
        rig,bones,sc = self.rig,self.bones,bpy.context.scene
        err_surface,err_skeleton = 0.,0.
        worst = None
        for k,samples in clip['checks'].items():
            i = int(k)
            sc.frame_set(i+offset)
            expected = self.world_basis(clip['keys'][i])
            for b in bones:
                actual = rig.pose.bones[b.name].matrix
                err_skeleton = max(err_skeleton,max(abs(x-y) for a,d in zip(actual,expected[b.name]) for x,y in zip(a,d)))
            graph = bpy.context.evaluated_depsgraph_get()
            evaluated = {o.name:o.evaluated_get(graph) for o in meshes}
            for candidates,xyz in zip(probes,samples):
                target = C @ Vector(xyz)
                err = min((evaluated[n].matrix_world @ evaluated[n].data.vertices[j].co - target).length
                          for n,j in candidates)
                if err > err_surface:
                    err_surface = err
                    worst = (i,candidates,xyz)
        if err_skeleton > .00005 or err_surface > .00008:
            raise AssertionError(f"{clip['name']} skeleton error {err_skeleton:.8f}, surface {err_surface*1000:.6f} mm at {worst}")
        return err_surface
