import * as THREE from 'three'
import archive from '../assets/world.bin'

// ASW1 stores each draw in its own 16-bit position domain. Normals use an
// octahedral projection. The colour scale preserves overbright cloud edges.
export function loadWorld(material) {
  const data = new DataView(archive.buffer, archive.byteOffset, archive.byteLength)
  if (data.getUint32(0) !== 0x41535731) throw new Error('Invalid Asterwind world')
  const meshes = {}
  const count = data.getUint32(4, true)
  let offset = 8
  for (let g = 0; g < count; g++) {
    const name = String.fromCharCode(...archive.subarray(offset, offset + 12)).split('\0')[0]
    const nv = data.getUint32(offset + 12, true)
    const ni = data.getUint32(offset + 16, true)
    const bytes = data.getUint32(offset + 20, true)
    const x0 = data.getFloat32(offset + 24, true)
    const y0 = data.getFloat32(offset + 28, true)
    const z0 = data.getFloat32(offset + 32, true)
    const sx = data.getFloat32(offset + 36, true) / 65535
    const sy = data.getFloat32(offset + 40, true) / 65535
    const sz = data.getFloat32(offset + 44, true) / 65535
    offset += 48
    const pos = new Float32Array(nv * 3)
    const normal = new Float32Array(nv * 3)
    const color = new Float32Array(nv * 3)
    for (let i = 0; i < nv * 3; i += 3, offset += 11) {
      pos[i] = x0 + data.getUint16(offset, true) * sx
      pos[i+1] = y0 + data.getUint16(offset+2, true) * sy
      pos[i+2] = z0 + data.getUint16(offset+4, true) * sz
      let x = archive[offset+6] / 127.5 - 1
      let y = archive[offset+7] / 127.5 - 1
      const z = 1 - Math.abs(x) - Math.abs(y)
      const fold = Math.max(-z, 0)
      x += x < 0 ? fold : -fold
      y += y < 0 ? fold : -fold
      const inv = 1 / Math.sqrt(x*x + y*y + z*z)
      normal[i] = x * inv
      normal[i+1] = y * inv
      normal[i+2] = z * inv
      color[i] = (archive[offset+8] / 204) ** 2
      color[i+1] = (archive[offset+9] / 204) ** 2
      color[i+2] = (archive[offset+10] / 204) ** 2
    }
    const index = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni)
    const end = offset + bytes
    let prev = 0
    for (let i = 0; i < ni; i++) {
      let value = 0, shift = 0, b
      do {
        b = archive[offset++]
        value |= (b & 127) << shift
        shift += 7
      } while (b & 128)
      prev += (value >>> 1) ^ -(value & 1)
      index[i] = prev
    }
    if (offset !== end) throw new Error('Corrupt world mesh ' + name)
    const geo = new THREE.BufferGeometry()
    geo.name = name
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('normal', new THREE.BufferAttribute(normal, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(color, 3))
    geo.setIndex(new THREE.BufferAttribute(index, 1))
    geo.computeBoundingBox()
    geo.computeBoundingSphere()
    const mat = typeof material === 'function' ? material(name)
      : (material?.isMaterial ? material : material?.[name])
    const mesh = new THREE.Mesh(geo, mat ?? new THREE.MeshBasicMaterial({
      side: THREE.DoubleSide, vertexColors: true
    }))
    mesh.name = name
    meshes[name] = mesh
  }
  return meshes
}
