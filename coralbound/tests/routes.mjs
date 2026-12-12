// Run the actual steering controller headlessly, with the same GLB used in the offline build.
import { registerHooks } from 'node:module'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from 'three'
import { ports } from '../src/islands.mjs'
import { shore, islandAt, distance, navigable } from '../src/navigation.mjs'
registerHooks({
  resolve(s, c, n) {
    return s === 'glbs' ? { url: 'virtual:glbs', shortCircuit: true } : n(s, c)
  },
  load(u, c, n) {
    return u === 'virtual:glbs'
      ? {
          source: 'export default ["' + fs.readFileSync('models/voyage.glb', 'base64') + '"]',
          format: 'module',
          shortCircuit: true,
        }
      : n(u, c)
  },
})
const { fleet } = await import('../src/voyage.mjs')
let scene = new T.Scene()
let state = { rafts: [{ x: 0, z: 0, a: 0 }], p: {}, inv: {}, riding: 0 }
const b = fleet(
  scene,
  state,
  { play() {} },
  () => {},
  () => {},
)
for (let [i, p] of ports.entries()) {
  assert(navigable(p.x, p.z))
  assert.equal(islandAt(shore(p)), i)
}
let count = 0
for (let dt of [0.08, 0.0167])
  for (let time of [0, 15, 50])
    for (let [i, p] of ports.entries())
      for (let [j, q] of ports.entries()) {
        if (i === j) continue
        Object.assign(state.rafts[0], { x: p.x, z: p.z, a: 0 })
        b.ride(0)
        state.waypoint = j
        state.voyageTime = time
        b.togglePilot()
        let t = 0
        while (b.pilot && t < 50) {
          b.weather(dt)
          b.move(dt, 0, 0, 0, (t += dt))
        }
        count++
        let r = state.rafts[0],
          land = shore(r)
        const label = p.name + ' → ' + q.name + ' dt=' + dt + ', weather=' + time
        assert(land && islandAt(land) === j && distance(r, q) < 1.05 && r.moored, label)
        const dock = { ...r }
        for (let k = 0; k < 100; k++) {
          b.weather(dt)
          b.move(dt, 0, 0, 0, (t += dt))
        }
        assert.deepEqual(r, dock, label + ' drifted after docking')
      }
console.log('PASS all ' + count + ' inter-island passages and moorings across weather and frame rates')
