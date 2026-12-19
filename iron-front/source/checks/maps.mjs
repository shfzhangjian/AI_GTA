import assert from 'node:assert/strict'
import { MAPS, survey } from '../src/terrain.js'
import { normalizeMap, mineSites, mapIssue } from '../src/customMaps.js'

for (const preset of MAPS) {
  const clean = normalizeMap(preset)
  assert.ok(clean, preset.name + ' ' + mapIssue(preset))
  assert.equal(clean.i, -1)
  assert.deepEqual(clean.sites, preset.sites)
  assert.notEqual(clean.sites[0], preset.sites[0])
  assert.deepEqual(clean.mines, mineSites(preset))
  assert.equal(clean.mines.length, 4)
  assert.deepEqual(normalizeMap(JSON.parse(JSON.stringify(clean))), clean)
  const terrain = survey(clean)
  for (const [x, z] of [
    [clean.home - 35, 121],
    [clean.away + 35, -121],
  ]) {
    assert.ok(terrain.clearance(x, z) <= -13)
    for (const i of [-8, 8]) for (const j of [-8, 8]) assert.equal(terrain.heightAt(x + i, z + j) + 0, 0)
  }
  for (const [x, z] of clean.mines) {
    assert.ok(terrain.clearance(x, z) <= -11)
    const height = terrain.heightAt(x, z)
    assert.ok(Number.isFinite(height))
    for (const [a, b] of [
      [-4, 0],
      [0, 4],
      [3, 3],
    ]) {
      assert.equal(terrain.heightAt(x + a, z + b), height)
      assert.ok(terrain.clearance(x + a, z + b) < 0)
    }
  }
}

const valid = normalizeMap({
  ...MAPS[0],
  name: '西岭运输线',
  seed: 700,
  home: -31,
  biome: 'alpine',
  sites: [
    [-104, 26],
    [12, -23],
    [102, -23],
  ],
  mines: [
    [-122, 74],
    [105, -75],
    [-137, -23],
    [137, 23],
  ],
})
assert.ok(valid)
const sample = survey(valid)
assert.ok(sample.paths.every((line) => line.every((p) => Number.isFinite(p.x) && Number.isFinite(p.z))))
const copy = mineSites(valid)
copy[0][0] = 0
assert.equal(valid.mines[0][0], -122)
const stripped = normalizeMap({ ...valid, name: '  雪\u202e山<> &\r\n  ', extra: {}, desc: 'ignore', i: 12 })
assert.equal(stripped.name, '雪山')
assert.equal(stripped.i, -1)
assert.equal(stripped.extra, undefined)
assert.notEqual(stripped.desc, 'ignore')
for (const input of [
  null,
  87,
  'a',
  [],
  {},
  false,
  ...[
    { name: '' },
    { name: '  ' },
    { name: 1 },
    { biome: '__proto__' },
    { biome: { toString: null } },
    { biome: 'jungle' },
    { seed: 0 },
    { seed: NaN },
    { seed: 1.5 },
    { seed: 1e10 },
    { seed: '123' },
    { home: 106 },
    { away: -111 },
    { sites: [[1, 2]] },
    { sites: new Array(3) },
    {
      sites: [
        [1, 4],
        [2, 5],
        [4, 6],
      ],
    },
    {
      sites: [
        [-104, 26],
        [12, 0],
        [149, 12],
      ],
    },
    {
      sites: [
        [-102, 83],
        [-2, -10],
        [102, -23],
      ],
      home: -102,
    },
    {
      mines: [
        [0, 0],
        [0, 0],
        [83, 61],
        [-135, 74],
      ],
    },
    { mines: null },
    { mines: [[-31, 110], ...valid.mines.slice(1)] },
    { mines: [[-104, 26], ...valid.mines.slice(1)] },
    { mines: [[10, null], ...valid.mines.slice(1)] },
  ].map((changes) => ({ ...valid, ...changes })),
])
  assert.equal(normalizeMap(input), null)
console.log('战区校验、JSON 往返、据点间距、矿区净空与地形测试通过')
