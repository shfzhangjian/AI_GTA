import assert from 'node:assert/strict'
import { MAPS, survey } from '../src/terrain.js'
import { plantForest } from '../src/forest.js'
import { Match, TYPES, dist } from '../src/sim.js'
import { makeMine, makeMiner, makeRefinery } from '../src/miningModels.js'
import { visibleTo } from '../src/fog.js'

function field(map, options = {}, mode = true) {
  const w = survey(map)
  w.forest = plantForest(null, w.heightAt, w.clearance, map.seed, map.biome)
  const deliveries = []
  const g = new Match(
    w,
    (event, item) => {
      if (event === 'mine') deliveries.push(item)
    },
    1,
    mode,
    options,
  )
  g.deliveries = deliveries
  return g
}

function advance(g, seconds, driver, control) {
  for (let i = 0; i < Math.round(seconds * 30); i++) g.tick(1 / 30, driver, control)
}
function get(g, kind, team = 0) {
  return g.units.find((u) => u.kind === kind && u.team === team)
}

for (const map of MAPS) {
  const game = field(map, { cash: 0 })
  assert.equal(game.money, 0)
  assert.equal(game.mines.length, 4)
  assert.equal(game.bank.mined, 0)
  assert.equal(game.demand, 65)
  const truck = get(game, 'miner')
  const enemy = get(game, 'miner', 1)
  const refinery = get(game, 'refinery')
  assert.ok(truck && refinery && enemy && get(game, 'refinery', 1))
  assert.equal(truck.cargo, 0)
  advance(game, 1)
  assert.equal(game.time, 0)
  game.order([truck], game.mines[0])
  game.order([enemy], game.mines[1])
  const phases = new Set()
  for (let frame = 0; frame < 800; frame++) {
    game.tick(1 / 30)
    phases.add(truck.mining)
    if (truck.cargo && truck.mining === 'loading') {
      assert.ok(dist(truck, game.mines[0]) < 9.001)
      assert.equal(game.mines[0].ore + truck.cargo + game.banks[0].mined, game.mines[0].max)
    }
    if (truck.mining === 'unloading') assert.ok(dist(truck, refinery) <= refinery.r + 5.51)
    if (game.banks.every((b) => b.mined > 0)) break
  }
  assert.deepEqual(phases, new Set(['outbound', 'loading', 'returning', 'unloading', 'waiting']))
  assert.deepEqual(
    game.banks.map((bank) => bank.mined),
    [600, 600],
  )
  assert.equal(game.deliveries.length, 2)
  assert.ok(Math.abs(game.money - game.income * game.time - 600) < 0.001)
  const paid = game.bank.mined
  game.order([truck], null, null, 'hold')
  advance(game, 2)
  assert.equal(game.bank.mined, paid)
  assert.equal(truck.speed, 0)
  game.order([truck], game.mines[0])
  advance(game, 20)
  assert.equal(game.bank.mined, paid + 600)

  // The original truck is gone; the factory-built replacement needs to find
  // its way past the headquarters, not just between the two starting sites.
  truck.hp = 0
  const before = game.bank.mined
  game.buy('miner')
  advance(game, 55)
  const replacement = get(game, 'miner')
  assert.ok(replacement && replacement !== truck)
  assert.ok(game.bank.mined > before, map.name + ' factory replacement did not deliver')
  console.log(map.name, 'ore delivered', game.bank.mined, 'and', game.banks[1].mined)
}

// Hold the other team still and test the last partial load, refinery loss,
// rebuilding, and resource recovery without double-crediting a load.
const one = field(MAPS[0], { cash: 999999 })
assert.equal(one.money, 99999)
const truck = get(one, 'miner')
const depot = get(one, 'refinery')
const mine = one.mines[0]
one.order([get(one, 'miner', 1)], null, null, 'hold')
one.order([truck], mine)
mine.ore = 97
advance(one, 7)
assert.equal(mine.ore, 0)
assert.ok(mine.regen > 0)
assert.equal(truck.cargo, 97)
depot.hp = 0
one.grid.rebuild(one.units)
advance(one, 3)
assert.equal(truck.mining, 'waiting')
assert.equal(one.bank.mined, 0)
assert.equal(truck.cargo, 97)
assert.ok(one.build('refinery', depot))
advance(one, TYPES.refinery.secs + 10)
assert.equal(one.bank.mined, 97)
assert.equal(one.deliveries.length, 1)
assert.ok(mine.regen > 0)
one.order([truck], null, null, 'hold')
advance(one, 12)
assert.equal(mine.ore, mine.max)
assert.equal(mine.regen, 0)

// Co-op seats share the southern bank and can drive distinct vehicles.
const coop = field(MAPS[4], { cash: 2500, coop: true })
const truck2 = get(coop, 'miner')
const tank = get(coop, 'tank')
const seen = new Set()
coop.running = true
advance(coop, 1, [truck2, tank], (u, dt) => {
  seen.add(u.id)
  coop.adjust(u, dt, 1, 0)
})
assert.equal(seen.size, 2)
assert.ok(Math.abs(coop.money - 2520) < 0.001)
assert.equal(truck2.mining, 'manual')
coop.fire(truck2, tank, tank, true)
assert.equal(coop.shots.length, 0)
advance(coop, 25)
assert.ok(coop.bank.mined >= 600)
coop.waveIn = 0.01
advance(coop, 0.1)
assert.equal(coop.wave, 1)
assert.equal(coop.side, 0)

// Removing the last observer drops an explicit lock. Commands to known
// ground still work and cannot grant tracking through the fog.
const fog = field(MAPS[1])
const launcher = get(fog, 'rocket'),
  enemy = get(fog, 'tank', 1)
assert.ok(!visibleTo(fog, 0, enemy))
fog.order([launcher], enemy, enemy, 'attack')
assert.ok(!launcher.target)
const observer = fog.spawn('ifv', 0, enemy.x + 10, enemy.z)
fog.order([launcher], enemy, enemy, 'attack')
assert.equal(launcher.target, enemy)
observer.hp = 0
advance(fog, 0.1)
assert.ok(!launcher.target)
fog.order([launcher], { x: enemy.x, z: enemy.z }, null, 'attack')
assert.ok(launcher.path.length && launcher.assault)
assert.ok(!launcher.target)

for (const team of [0, 1]) {
  const model = makeMiner(team)
  model.updateMining({ cargo: 0 })
  assert.equal(model.root.getObjectByName('cargo').visible, false)
  model.updateMining({ cargo: 600 })
  assert.equal(model.root.getObjectByName('cargo').visible, true)
  const factory = makeRefinery(team)
  factory.updateMining({ work: 0 }, 1.5)
  const ore = makeMine(mine, one.w.heightAt)
  ore.userData.updateMining(mine)
  for (const root of [ore, model.root, factory.root])
    root.traverse((child) => {
      if (!child.geometry) return
      for (const attr of Object.values(child.geometry.attributes)) assert.ok(attr.array.every(Number.isFinite))
    })
}
console.log('Mining, shared control, fog and model checks passed.')
