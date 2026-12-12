// Export the game's seeded layout in game coordinates, in metres.
// Regenerate with "node art/scene.mjs" before running assemble.py.
import { writeFileSync } from 'node:fs'
import { terrain, scenery, resources, schools, random, salvage } from '../src/world.mjs'

const extent = 83,
  step = 0.5,
  side = (extent * 2) / step + 1
const ground = []
for (let j = 0; j < side; j++) {
  for (let i = 0; i < side; i++) {
    ground.push(+terrain(i * step - extent, j * step - extent).toFixed(5))
  }
}

const hero = { x: 0, y: terrain(0, 0), z: 0, r: -0.34 }
const camera = { x: -1.94, y: 3.21, z: 5.47, yaw: 0.34, pitch: -0.15, fov: 55 }
const camp = [
  ['Hut', -1.88, 9.73, 2.19, 0.81],
  ['Firepit', 0.17, 8.31, 0, 0.9],
  ['Still', -1.71, 13.27, 0.21, 1],
  ['Beacon', -2.36, 16.42, -0.26, 0.96],
].map(([name, x, z, r, s]) => ({ name, x, y: terrain(x, z), z, r, s }))

// Freeze a representative instant of the swimming animation.
const rng = random(9718),
  animals = []
const { sin, cos, atan2 } = Math,
  time = 0.7
for (let { name, x, z, n } of schools) {
  for (let i = 0; i < n; i++) {
    const cx = x + rng(-1.45, 1.45),
      cz = z + rng(-1.45, 1.45)
    const layer = rng(0.26, 0.83),
      s = rng(0.74, 1.16),
      a = rng(-0.5, 0.5),
      w = rng(0.38, 0.57)
    const radius = n === 1 ? 3.6 : 1.85,
      ang = time * w + a
    let xx = cx + radius * sin(ang),
      zz = cz + radius * cos(ang) * 0.78
    if (terrain(xx, zz) > -1.7) {
      xx = x
      zz = z
    }
    const bottom = terrain(xx, zz)
    const y = Math.min(-0.55, Math.max(bottom + 0.68, bottom * layer - 0.31 + sin(time * 1.75 + a) * 0.21))
    const r = atan2(0.78 * sin(ang), cos(ang)) + 0.136 * sin(time * 6 + cx)
    animals.push({ name, x: xx, y, z: zz, s, r, tilt: 0.07 * cos(ang * 4) })
  }
}

const layout = { salvage, extent, step, side, ground, hero, camera, scenery, resources, schools, animals, camp }
writeFileSync(new URL('./layout.json', import.meta.url), JSON.stringify(layout))
console.log(
  `Blender layout: ${side} × ${side} terrain samples, ${scenery.length} props, ${resources.length} resources, ${animals.length} animals.`,
)
