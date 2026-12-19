import assert from 'node:assert/strict'
import { MAPS, survey } from '../src/terrain.js'
import { SIZES } from '../src/sizes.js'
import { plantForest } from '../src/forest.js'
import { normalizeMap } from '../src/customMaps.js'
import { dist, Match, point, inside } from '../src/sim.js'
import { strikeIssue } from '../src/strike.js'
import { Duel, roomSettings } from '../lan/duel.js'

const original = JSON.stringify(MAPS)
for (const size of [0, 500, '600', null, 20000]) assert.throws(() => roomSettings({ map: 0, size }))
assert.equal(roomSettings({ map: 1 }).size, 350)
const custom = normalizeMap({ ...MAPS[0], name: '松山', i: -1 })
assert.ok(custom)
for (const size of SIZES) {
  const half = size / 2
  for (const map of [...MAPS, custom]) {
    const w = survey(map, size)
    w.forest = plantForest(null, w.heightAt, w.clearance, w.m.seed, w.m.biome, w)
    const g = new Match(w, () => {}, 1, false, { cash: 10000, fog: false })
    const tag = map.name + ' ' + size
    assert.equal(g.half, half)
    assert.equal(w.size, size)
    assert.equal(inside(-1000, half), 4 - half)
    assert.equal(inside(1000, half), half - 4)
    for (const obj of [...g.units, ...g.nodes, ...g.mines, ...g.covers, ...w.forest.obstacles]) {
      assert.ok(Math.max(Math.abs(obj.x), Math.abs(obj.z)) <= half, tag)
      assert.ok(Number.isFinite(w.heightAt(obj.x, obj.z)), tag)
      assert.ok(Number.isFinite(w.road(obj.x, obj.z)), tag)
    }
    assert.ok(g.covers.length >= 8, tag)
    assert.equal(g.units.find((u) => !u.team && u.kind === 'hq').z, 111 + w.shift)
    assert.equal(g.units.find((u) => u.team && u.kind === 'hq').z, -111 - w.shift)
    const remote = point(half - 28, 10 - half)
    assert.ok(dist(remote, g.grid.at(g.grid.cell(remote.x, remote.z))) <= 2.13, tag)
    const path = g.grid.path(g.hero, remote)
    assert.ok(
      path.length && dist(path.at(-1), remote) < 12,
      tag + ' incomplete path ' + JSON.stringify(path.at(-1)),
    )
    assert.ok(g.canBuild('sentry', point(half, 0)).includes('区域'))
    assert.ok(g.canDrop(point(half - 8, 0)).includes('战场内'))
    assert.ok(strikeIssue(g, point(half, 0)).includes('战场内'))
    assert.equal(strikeIssue(g, remote), '', tag)
    assert.ok(g.drop(point(half - 22, 0)), tag)
    // The staging areas should remain usable after changing the size.
    let built = false
    for (let dx = -35; dx <= 35 && !built; dx += 4)
      for (let dz = 72; dz < 137 && !built; dz += 4) {
        const plot = point(w.m.home + dx, dz + w.shift)
        if (!g.canBuild('sentry', plot)) built = g.build('sentry', plot)
      }
    assert.ok(built, tag)
    g.waveAttack()
    assert.equal(g.wave, 1, tag)
    assert.ok(
      g.units.some((u) => u.team && u.path.length && u.z < -50 - w.shift),
      tag,
    )
    if (map.i !== -1) {
      for (let frame = 0; frame < 600; frame++) g.tick(1 / 30)
      assert.ok(g.bank.mined > 0, tag + ' ore')
    }
  }
  console.log('布局、寻路、施工、空降、导弹、采矿与增援通过', size)
}
assert.equal(JSON.stringify(MAPS), original)
const rooms = SIZES.map((size) => new Duel(custom, () => {}, { size, coop: size === 1000 }))
for (const d of rooms.reverse()) {
  const g = d.g
  const destination = point(g.half - 24, -g.half + 30)
  const aircraft = g.units.find((u) => u.kind === 'heli' && !u.team)
  d.input(d.coop ? 1 : 0, { op: 'order', mode: 'move', ids: [aircraft.id], ...destination })
  assert.deepEqual(aircraft.path.at(-1), destination)
  assert.ok(dist(g.grid.at(g.grid.cell(destination.x, destination.z)), destination) < 2.2)
}
console.log('独立联机房间与大地图远程指令通过')
