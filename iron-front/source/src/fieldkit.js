import * as T from 'three'

// Mesh batches exported in art/build.py. Positions use metres and are stored relative to
// each rig joint. Normals, local occlusion and dye channels survive the offline build.
let library
export async function installKit(bytes) {
  if (library) return
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
  const buffer = await new Response(stream).arrayBuffer()
  const data = new DataView(buffer),
    n = data.getUint32(0, true)
  const { parts, palette } = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, n)))
  const names = Object.keys(palette)
  library = { data, offset: n + 4, parts, names, palette }
}
export const hasKit = () => !!library

export function appendKit(b, name) {
  const { parts, data, offset, palette, names } = library
  const [start, n, m, scale] = parts[name]
  const tones = names.map((key) => new T.Color(b.p?.[key] ?? palette[key]))
  const first = b.pos.length / 3
  let p = offset + start
  for (let i = 0; i < n; i++, p += 12) {
    const x = data.getInt16(p, true) / scale,
      y = data.getInt16(p + 2, true) / scale,
      z = data.getInt16(p + 4, true) / scale
    const nx = data.getInt8(p + 6) / 127,
      ny = data.getInt8(p + 7) / 127,
      nz = data.getInt8(p + 8) / 127
    const token = data.getUint8(p + 9),
      c = tones[token],
      shade = data.getUint8(p + 10) / 255
    b.pos.push(x, y, z)
    b.norm.push(nx, ny, nz)
    b.col.push(c.r * shade, c.g * shade, c.b * shade)
    if (b.joints) {
      b.joints.push(data.getUint8(p + 11), 0, 0, 0)
      // Project cloth in joint space so the pattern follows bending limbs.
      const camo = names[token] === 'cloth'
      b.uv.push((camo ? 0.25 : 0.75) + 0.41 * (x + 0.63 * z), y * 1.41 + z * 0.58)
    }
  }
  for (let i = 0; i < m; i++, p += 2) b.idx.push(first + data.getUint16(p, true))
}
function detail(name, mat) {
  const b = { pos: [], norm: [], col: [], idx: [] }
  appendKit(b, name)
  const geo = new T.BufferGeometry()
  for (const [k, a] of [
    ['position', b.pos],
    ['normal', b.norm],
    ['color', b.col],
  ])
    geo.setAttribute(k, new T.Float32BufferAttribute(a, 3))
  geo.setIndex(b.idx)
  const obj = new T.Mesh(
    geo,
    mat || new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.76, metalness: 0.16 }),
  )
  obj.name = name
  obj.castShadow = obj.receiveShadow = true
  return obj
}

export function cargoPile() {
  return detail('cache')
}

export function makeRelay(node) {
  const group = new T.Group()
  group.name = 'Relay ' + node.id
  group.position.set(node.x, node.y, node.z)
  const tower = detail('relay')
  const dish = detail('dish', tower.material)
  dish.position.y = 8.25
  const gear = detail('cache', tower.material)
  gear.position.set(-1.16, 0.05, 1.996)
  gear.rotation.y = Math.PI
  const fabric = new T.PlaneGeometry(3.3, 1.92, 20, 8)
  fabric.translate(-1.68, 0, 0)
  const flag = (node.flag = new T.Mesh(
    fabric,
    new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.96 }),
  ))
  flag.position.set(-2.66, 5.61, -1.27)
  const beacon = new T.Mesh(
    new T.SphereGeometry(0.124, 10, 8),
    new T.MeshBasicMaterial({ color: 0xff451c, toneMapped: false }),
  )
  beacon.position.set(2.18, 5.34, 0)
  group.add(tower, dish, gear, flag, beacon)
  const pos = fabric.attributes.position,
    initial = pos.array.slice()
  node.animate = (time) => {
    dish.rotation.y = time * 0.458 + node.x
    beacon.visible = Math.sin(time * 3.16 + node.z) > 0.54
    flag.material.color.set(node.owner === 0 ? 0x35be90 : node.owner === 1 ? 0xe33f25 : 0xffb432)
    for (let i = 0; i < pos.count; i++) {
      const x = initial[3 * i],
        y = initial[3 * i + 1],
        t = -x / 3.3
      const wave = 2.8 * x + time * 4.5 + 0.43 * y
      pos.setXYZ(
        i,
        x + 0.25 * t,
        y - 0.35 * t * t + 0.12 * t * Math.sin(wave),
        t * (0.33 * Math.sin(wave) + 0.14 * Math.sin(1.73 * wave - 0.68 * y)),
      )
    }
    pos.needsUpdate = true
    fabric.computeVertexNormals()
  }
  node.animate(0)
  return group
}
