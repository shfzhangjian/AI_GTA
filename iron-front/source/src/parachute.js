import * as T from 'three'

// Reinforced radial gores meet at an open vent. Each seam anchors one suspension line.
const templates = []
function canopy(team) {
  const group = new T.Group()
  const lines = [],
    coords = [],
    colors = [],
    faces = []
  const gores = 22,
    divs = 5,
    segments = 10,
    tau = 2 * Math.PI
  const v = (x, y, z) => new T.Vector3(x, y, z)
  for (let k = 0; k < gores; k++) {
    const tint = new T.Color(
      k % 11 === 0 || k % 11 === 1 ? (team ? 0xcc3e27 : 0xf4b636) : k % 2 ? 0x818269 : 0x6c7356,
    )
    for (let i = 0; i <= divs; i++) {
      const t = i / divs,
        a = (tau * (k + t)) / gores
      const loft = Math.sin(t * Math.PI)
      let last
      for (let j = 0; j <= segments; j++) {
        const slope = 0.1 + (j * 1.34) / segments
        const radius = (3.17 + loft * 0.118) * Math.sin(slope)
        const point = v(Math.cos(a) * radius, 5.65 + Math.cos(slope) * 2.45 + loft * 0.11, Math.sin(a) * radius)
        const id = coords.length / 3
        coords.push(...point)
        colors.push(...tint.clone().multiplyScalar((0.61 + 0.44 * loft) * (1.32 - 0.044 * j)))
        if (i && j) {
          const o = id - segments - 1
          faces.push(o - 1, o, id - 1, o, id, id - 1)
        }
        if (i === 0) {
          if (last) lines.push(last, point)
          last = point
          if (j === segments) {
            const strap = v(Math.cos(a) > 0.01 ? 0.25 : -0.25, 1.42, Math.sin(a) * 0.13)
            lines.push(point, strap)
          }
        }
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setIndex(faces)
  geo.computeVertexNormals()
  const shell = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ side: T.DoubleSide, vertexColors: true, roughness: 0.98 }),
  )
  shell.castShadow = shell.receiveShadow = true
  group.add(
    shell,
    new T.LineSegments(
      new T.BufferGeometry().setFromPoints(lines),
      new T.LineBasicMaterial({ color: 0x27281d, transparent: true, opacity: 0.78 }),
    ),
  )
  return group
}
export function chute(team) {
  return (templates[team] ??= canopy(team)).clone()
}
