import {
  Bone,
  BufferGeometry,
  Color,
  Euler,
  Float32BufferAttribute,
  Group,
  Matrix4,
  MeshStandardMaterial,
  Quaternion,
  Skeleton,
  SkinnedMesh,
  Sphere,
  Uint8BufferAttribute,
  Vector3 as V,
} from 'three'

// Each object in skier.glb was modeled in the reference pose around a joint.
// Rigid skinning batches the articulated parts into a single draw per racer.
function makeRig(template) {
  const positions = [],
    normals = [],
    colors = [],
    indices = [],
    joints = [],
    weights = []
  const parts = {},
    tintable = []
  template.traverse((part) => {
    if (!part.isMesh) return
    const { position, normal, color } = part.geometry.attributes
    const start = positions.length / 3
    const joint = new Bone()
    joint.name = part.name
    const boneId = Object.keys(parts).length
    parts[part.name] = joint
    for (let i = 0; i < position.count; ++i) {
      positions.push(position.getX(i), position.getY(i), position.getZ(i))
      normals.push(normal.getX(i), normal.getY(i), normal.getZ(i))
      const r = color.getX(i),
        g = color.getY(i),
        b = color.getZ(i)
      colors.push(r, g, b)
      if (part.name !== 'Head' && r > 0.24 && g < 0.24 && b < 0.1) tintable.push(start + i)
      joints.push(boneId, 0, 0, 0)
      weights.push(255, 0, 0, 0)
    }
    for (const i of part.geometry.index.array) indices.push(start + i)
  })

  const geo = new BufferGeometry()
  geo.setIndex(indices)
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geo.setAttribute('normal', new Float32BufferAttribute(normals, 3))
  geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geo.setAttribute('skinIndex', new Uint8BufferAttribute(joints, 4))
  geo.setAttribute('skinWeight', new Uint8BufferAttribute(weights, 4, true))
  const body = new SkinnedMesh(geo, new MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }))
  body.name = 'Alpine skier'
  body.castShadow = true
  body.receiveShadow = true
  body.boundingSphere = new Sphere(new V(0, 0.76, 0), 1.75)
  const bones = Object.values(parts)
  body.add(...bones)
  body.bind(
    new Skeleton(
      bones,
      bones.map(() => new Matrix4()),
    ),
  )
  const palette = { blue: 0x147bff, gold: 0xffcd0c, teal: 0x08d1ad }
  function setPalette(key) {
    const target = palette[key] ? new Color(palette[key]) : null
    const attribute = geo.attributes.color
    for (const i of tintable) {
      const c = i * 3
      if (target) {
        const shade = colors[c] * (0.8 + 1.4 * colors[c + 1])
        attribute.setXYZ(i, target.r * shade, target.g * shade, target.b * shade)
      } else {
        attribute.setXYZ(i, colors[c], colors[c + 1], colors[c + 2])
      }
    }
    attribute.needsUpdate = true
  }
  return { body, parts, setPalette }
}

const REST_SHELL = new Quaternion().setFromEuler(new Euler(0.47, 0, 0))
const KNEE = new V(0.19, 0.546, -0.185)
const THIGH_LENGTH = KNEE.distanceTo(new V(0.123, 0.858, 0.151))
const SHIN_LENGTH = KNEE.distanceTo(new V(0.19, 0.145, 0.016))
const UPPER_ARM = new V(0.129, -0.27791654, 0.0904767)
const LOWER_ARM = new V(0.066, -0.092, -0.308)

// turn (-1 left through +1 right), tuck/brake/air (0..1), time (seconds).
// The parent owns the root transform, including heading and terrain grade.
export function createSkier(template) {
  const { body, parts, setPalette } = makeRig(template)
  const root = new Group()
  root.add(body)
  const sides = [-1, 1].map((s) => {
    const suffix = s < 0 ? 'L' : 'R'
    const bone = (name) => parts[name + suffix]
    const upper = UPPER_ARM.clone(),
      lower = LOWER_ARM.clone()
    upper.x *= s
    lower.x *= s
    return {
      s,
      ski: bone('Ski'),
      thigh: bone('Thigh'),
      calf: bone('Calf'),
      sleeve: bone('Sleeve'),
      forearm: bone('Forearm'),
      glove: bone('Glove'),
      pole: bone('Pole'),
      thighAxis: new V(s * 0.067, -0.312, -0.336).normalize(),
      calfAxis: new V(0, 0.401, -0.201).normalize(),
      poleAxis: new V(s * 0.203, -0.678, 0.707).normalize(),
      upperAxis: upper.normalize(),
      lowerAxis: lower.normalize(),
    }
  })
  const direction = new V(),
    knee = new V(),
    bend = new V()
  const euler = new Euler(0, 0, 0, 'YXZ'),
    shellRotation = new Quaternion()
  const hips = parts.Hips,
    shell = parts.Shell,
    head = parts.Head
  function pose(turn = 0, tuck = 0, brake = 0, air = 0, time = 0) {
    const load = turn * turn
    const bounce = Math.sin(time * 10.2) * 0.007 + Math.sin(time * 14) * 0.004
    hips.position.set(
      0.328 * turn,
      0.858 - 0.121 * tuck - 0.069 * brake - 0.092 * load - 0.098 * air + bounce,
      0.151 + 0.093 * tuck + 0.058 * brake - 0.062 * load + 0.015 * air,
    )
    hips.rotation.set(-0.08 * tuck, 0.12 * turn, -0.16 * turn)
    shell.position.copy(hips.position)
    shellRotation.setFromEuler(
      euler.set(-0.47 - 0.423 * tuck + 0.14 * brake - 0.12 * air, 0.064 * turn, -0.351 * turn),
    )
    shell.quaternion.copy(shellRotation).multiply(REST_SHELL)
    head.position.set(0, 0.535, -0.008).applyQuaternion(shellRotation).add(hips.position)
    head.rotation.set(-0.19 * tuck + 0.04 * brake, -0.205 * turn, -0.138 * turn)

    for (const side of sides) {
      const { s, ski, calf, thigh, sleeve, forearm, glove, pole } = side
      const inner = s * turn
      // Edged parallel turns, snowplough braking and raised tips on jumps.
      const roll = -0.39 * turn + 0.19 * s * brake
      ski.position.set(s * (0.19 + 0.112 * brake + 0.035 * air), 0.063 * Math.abs(roll), -0.081 * inner)
      ski.rotation.set(air * (0.102 + 0.055 * s), s * (0.177 * brake - 0.051 * air), roll, 'YXZ')
      calf.position.set(0, 0.145, 0.016).applyQuaternion(ski.quaternion).add(ski.position)
      thigh.position
        .set(s * 0.123, 0, 0)
        .applyQuaternion(hips.quaternion)
        .add(hips.position)

      // Two-bone leg IK keeps boots planted while the pelvis shifts over the edge.
      direction.subVectors(thigh.position, calf.position)
      const d = direction.length()
      direction.divideScalar(d)
      const along = (SHIN_LENGTH ** 2 - THIGH_LENGTH ** 2 + d * d) / (2 * d)
      bend.set(0.135 * s + 0.183 * turn, 0, -1)
      bend.addScaledVector(direction, -bend.dot(direction)).normalize()
      knee
        .copy(calf.position)
        .addScaledVector(direction, along)
        .addScaledVector(bend, Math.sqrt(Math.max(0, SHIN_LENGTH ** 2 - along * along)))
      calf.quaternion.setFromUnitVectors(side.calfAxis, direction.subVectors(knee, calf.position).normalize())
      thigh.quaternion.setFromUnitVectors(
        side.thighAxis,
        direction.subVectors(knee, thigh.position).normalize(),
      )

      sleeve.position
        .set(s * 0.215, 0.425, 0)
        .applyQuaternion(shellRotation)
        .add(hips.position)
      direction
        .set(
          s * (0.129 - 0.034 * tuck + 0.111 * brake + 0.17 * air) + 0.034 * turn,
          -0.278 + 0.083 * tuck + 0.048 * brake + 0.175 * air - 0.035 * inner,
          0.09 - 0.083 * tuck + 0.041 * inner + 0.012 * Math.cos(time * 5 + s),
        )
        .normalize()
      sleeve.quaternion.setFromUnitVectors(side.upperAxis, direction)
      const elbow = knee.copy(sleeve.position).addScaledVector(direction, UPPER_ARM.length())
      direction
        .set(
          s * (0.066 - 0.066 * tuck + 0.06 * brake + 0.119 * air) - turn * 0.049,
          -0.092 + 0.125 * tuck + 0.098 * air - 0.082 * inner + bounce,
          -0.308 + 0.051 * inner - 0.054 * tuck,
        )
        .normalize()
      glove.position.copy(elbow).addScaledVector(direction, LOWER_ARM.length())
      forearm.position.copy(glove.position)
      forearm.quaternion.setFromUnitVectors(side.lowerAxis, direction)
      glove.rotation.set(0.31 * tuck, -0.19 * s, -0.18 * turn)
      pole.position.copy(glove.position)
      const x = s * (0.203 + 0.092 * tuck + 0.089 * brake + 0.057 * air) - 0.161 * turn
      const y = Math.max(-0.89, -(glove.position.y - 0.06 - 0.247 * tuck - 0.182 * air) / 1.19)
      direction.set(x, y, Math.sqrt(Math.max(0.02, 1 - x * x - y * y))).normalize()
      pole.quaternion.setFromUnitVectors(side.poleAxis, direction)
    }
  }
  pose()
  return { root, pose, setPalette }
}
