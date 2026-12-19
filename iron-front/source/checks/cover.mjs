// Fast headless checks using the actual terrain, occupancy and projectile rules.
import assert from 'node:assert/strict'
import { MAPS, survey } from '../src/terrain.js'
import { plantForest } from '../src/forest.js'
import { Match, dist } from '../src/sim.js'
import { coverStage, coverDistance, firstCoverHit, nearbyCover } from '../src/cover.js'
import { launchStrike, STRIKE_COST, STRIKE_CD } from '../src/strike.js'

function field(map = MAPS[0], options = {}) {
  const w = survey(map)
  w.forest = plantForest(null, w.heightAt, w.clearance, map.seed, map.biome)
  const log = []
  const game = new Match(w, (event, data) => log.push([event, data]), 1, true, options)
  game.log = log
  return game
}
function run(g, time) {
  for (let i = 0; i < Math.round(time * 30); i++) g.tick(1 / 30)
}
function move(g, u, p) {
  u.x = p.x
  u.z = p.z
  u.y = g.w.heightAt(p.x, p.z)
}
const local = (c, x, y, z) => ({ x: c.x + x, y: c.y + y, z: c.z + z })

for (const m of MAPS) {
  const g = field(m)
  assert.equal(g.covers.length, 10)
  for (const c of g.covers) {
    assert.ok(g.w.road(c.x, c.z) >= 6.5)
    assert.ok(g.nodes.every((n) => dist(c, n) >= 21))
    assert.ok(g.mines.every((q) => dist(c, q) >= 19))
    assert.equal(coverStage(c), 0)
    assert.ok(g.canBuild('power', c))
    assert.equal(g.units.includes(c), false)
  }
  for (const side of [0, 1]) {
    const team = g.units.filter((u) => u.team === side && u.def.foot)
    const house = g.covers[side * 2],
      trench = g.covers[side * 2 + 1]
    for (const c of [house, trench]) {
      g.side = side
      assert.ok(g.enter(team, c))
      g.side = 0
      run(g, 14)
      for (const u of team) {
        assert.equal(u.coverId, c.id, m.name + ' ' + c.kind + ' entry')
        assert.equal(u.enterId, 0)
        assert.equal(coverDistance(u, c), 0)
        assert.ok(Math.abs(u.y - c.y - c.floor) < 0.08)
      }
      assert.equal(new Set(team.map((u) => u.slot)).size, team.length)
      g.side = side
      assert.ok(g.leave(team))
      g.side = 0
      assert.ok(team.every((u) => u.coverId === 0 && coverDistance(u, c) > 0))
    }
  }
  // Both sides can shell a neutral structure. Killing one must not count
  // as an enemy casualty, wipe its owner or mutate next round's layout.
  const tank = g.hero,
    c = g.covers[0]
  assert.equal(g.attackCover([tank], c), true)
  const kills = g.kills
  run(g, 12)
  assert.equal(coverStage(c), 3)
  assert.equal(g.w.coverPlots[0].hp, c.max)
  assert.equal(tank.attackCoverId, 0)
  assert.equal(g.kills, kills)
  assert.equal(g.log.filter(([event, item]) => event === 'collapse' && item === c).length, 1)
  assert.ok(!g.finished)
  move(g, tank, c)
  g.resolve(tank)
  assert.ok(dist(tank, c) < 0.1, 'ruins must no longer block the tank')
  console.log(m.name, 'entry, exit and collapse OK')
}

{
  const g = field(),
    c = g.covers[0],
    t = g.covers[1]
  const ray = (x, y = 1.62) => firstCoverHit(g, local(c, x, y, 10), local(c, x, y, -10))
  assert.equal(ray(0), null, 'two open doors permit a straight shot')
  assert.equal(ray(3.1), null, 'paired windows permit a shot at shoulder height')
  assert.equal(ray(3.1, 0.82).coverId, c.id, 'the sill stops a low shot')
  assert.equal(ray(1.7).coverId, c.id)
  assert.equal(ray(1.7).z, c.z + c.d / 2)
  assert.equal(ray(1.7, 7), null)
  assert.equal(firstCoverHit(g, local(c, 0, 1.6, 0), local(c, 0, 12, 0)).y, c.y + c.h)
  assert.equal(firstCoverHit(g, local(c, 0, 1.6, 0), local(c, 0, 1.6, 12), { solid: true }).coverId, c.id)
  assert.equal(firstCoverHit(g, local(t, 0, 0.95, 5), local(t, 0, 0.95, 0)).coverId, t.id)
  assert.equal(firstCoverHit(g, local(t, 0, 1.54, 5), local(t, 0, 1.54, 0)), null)
  const soldier = g.mobile.find((u) => u.def.foot)
  move(g, soldier, local(c, 0, 0, 5.9))
  assert.equal(nearbyCover(g, soldier), c)
  for (let i = 0; i < 22; i++) g.walk(soldier, 1 / 30, 1, 0, 0, 0, true)
  assert.equal(soldier.coverId, c.id)
  const old = soldier.x
  for (let i = 0; i < 60; i++) g.walk(soldier, 1 / 30, 0, 1, 0, 0, true)
  assert.ok(soldier.x - old > 3 && soldier.x < c.x + 5, 'free movement, then stop at wall')
  assert.equal(soldier.coverId, c.id)
  assert.equal(g.leave([soldier]), true)
  move(g, soldier, local(c, 1.7, 0, 5.9))
  for (let i = 0; i < 24; i++) g.walk(soldier, 1 / 30, 1, 0, 0, 0, true)
  assert.equal(soldier.coverId, 0)
  assert.ok(soldier.z >= c.z + c.d / 2, 'no walking through the facade')
  move(g, soldier, local(t, -8, 0, 0))
  for (let i = 0; i < 35; i++) g.walk(soldier, 1 / 30, 1, 0, -Math.PI / 2, 0, true)
  assert.equal(soldier.coverId, t.id)
  for (let i = 0; i < 60; i++) g.walk(soldier, 1 / 30, 1, 0, -Math.PI / 2, 0, true)
  assert.equal(soldier.coverId, 0, 'walk out the opposite ramp')
  move(g, g.hero, c)
  g.resolve(g.hero)
  assert.ok(coverDistance(g.hero, c) > 1.8, 'an intact house blocks a tank')
}

{
  const g = field(),
    c = g.covers[0]
  const shooter = g.mobile.find((u) => u.kind === 'rifle')
  const opponent = g.units.find((u) => u.team === 1 && u.kind === 'rifle')
  move(g, shooter, local(c, 1.6, 0, 7))
  move(g, opponent, local(c, 1.6, 0, -7))
  g.fire(shooter, opponent, opponent, true)
  const shot = g.shots.pop()
  assert.equal(shot.coverId, c.id)
  assert.equal(shot.target, null)
  g.impact(shot)
  assert.equal(opponent.hp, opponent.def.hp)
  assert.ok(c.hp < c.max)
  const fire = (damage) => g.hitCovers({ u: { def: { splash: 8, damage } }, ...local(c, 0, 0, 0) })
  fire(163)
  assert.equal(coverStage(c), 1)
  fire(175)
  assert.equal(coverStage(c), 2)
  assert.ok(c.hp > 0)
}

{
  const g = field(),
    c = g.covers[0]
  const squad = g.mobile.filter((u) => u.def.foot)
  assert.ok(g.enter(squad, c))
  run(g, 9)
  const opponent = g.units.find((u) => u.team === 1 && u.kind === 'rifle')
  move(g, opponent, local(c, 0, 0, -7))
  g.side = 1
  assert.equal(g.enter([opponent], c), false, 'the enemy cannot occupy an allied garrison')
  g.side = 0
  g.impact({
    u: { team: 1, kind: 'missile', def: { damage: 720, splash: 20 } },
    ...local(c, 0, 0.25, 0),
    strategic: true,
  })
  assert.equal(c.hp, 0)
  assert.ok(squad.every((u) => u.coverId === 0 && u.hp > 0 && u.hp < u.def.hp))
  assert.ok(squad.every((u) => coverDistance(u, c) > 0))
  assert.equal(g.enter(squad, c), false)
}

{
  const g = field(),
    c = g.covers[1],
    before = g.money
  assert.equal(launchStrike(g, c), '')
  assert.equal(g.money, before - STRIKE_COST)
  assert.equal(g.bank.strikeCD, STRIKE_CD)
  assert.ok(launchStrike(g, c))
  run(g, 2)
  assert.ok(c.hp > 0)
  assert.ok(Math.abs(g.bank.strikeCD - STRIKE_CD + 2) < 0.001, 'advance cooldown once per tick')
  run(g, 4)
  assert.equal(c.hp, 0)
  assert.equal(g.log.filter(([key]) => key === 'detonate').length, 1)
  assert.equal(g.strikes.length, 0)
  const plain = field(MAPS[2], { covers: false })
  assert.equal(plain.covers.length, 0)
}
console.log('Wall, ramp, projectile, garrison and missile checks passed.')
