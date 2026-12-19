// Run with node checks/simulation.mjs. All simulation time advances in fixed
// 50 ms steps. These tests do not open a browser or render any WebGL frames.
import { createServer } from 'vite'
import { Scene } from 'three'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

const server = await createServer({
  root: fileURLToPath(new URL('../', import.meta.url)),
  configFile: false,
  appType: 'custom',
  logLevel: 'error',
  cacheDir: 'checks/.vite-simulation',
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false, watch: null },
})
const { Match, TYPES, dist, point } = await server.ssrLoadModule('/src/sim.js')
const { MAPS, survey } = await server.ssrLoadModule('/src/world.js')
const { plantForest } = await server.ssrLoadModule('/src/forest.js')
await server.close()

// Use real seed generation, height fields, roads and collision radii. Only
// canvas painting is stubbed, so the tests run under Node without WebGL.
function simWorld(m) {
  const w = survey(m)
  const noop = () => {}
  globalThis.document = {
    createElement(tag) {
      assert.equal(tag, 'canvas')
      const canvas = {}
      canvas.getContext = () => ({
        canvas,
        beginPath: noop,
        moveTo: noop,
        lineTo: noop,
        fillRect: noop,
        ellipse: noop,
        fill: noop,
        stroke: noop,
        quadraticCurveTo: noop,
        save: noop,
        restore: noop,
        translate: noop,
        scale: noop,
        rotate: noop,
        drawImage: noop,
        createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
        putImageData: noop,
      })
      return canvas
    },
  }
  try {
    w.forest = plantForest(new Scene(), w.heightAt, w.clearance, m.seed, m.biome)
  } finally {
    delete globalThis.document
  }
  return w
}

const dt = 0.05
function play(w, difficulty = 1) {
  const events = []
  const g = new Match(w, (type, data) => events.push({ type, data }), difficulty)
  g.log = events
  return g
}
function advance(g, seconds, driver, manual) {
  for (let i = 0; i < Math.round(seconds / dt) && !g.finished; i++) g.tick(dt, driver, manual)
  for (const u of g.units) {
    assert.ok([u.x, u.y, u.z, u.hp, u.yaw, u.aim].every(Number.isFinite), 'invalid unit state')
    assert.ok(Math.max(Math.abs(u.x), Math.abs(u.z)) <= 175, 'unit outside map')
  }
}
const hq = (g, team) => g.units.find((u) => u.kind === 'hq' && u.team === team)
const orders = (g, type) => g.log.filter((e) => e.type === type).map((e) => e.data)

function commands(w) {
  const g = play(w)
  const start = g.hero.z
  const initialCash = g.money
  assert.ok(hq(g, 0) && hq(g, 1))
  assert.equal(g.nodes.length, 3)
  advance(g, 1)
  assert.equal(g.time, 0, 'clock advanced before first order')
  assert.equal(g.money, initialCash)
  const tanks = g.mobile.filter((u) => u.kind === 'tank')
  g.order(tanks, point(w.m.home, 48))
  assert.ok(tanks.every((u) => u.path.length > 0))
  assert.notDeepEqual(tanks[0].path.at(-1), tanks[1].path.at(-1))
  advance(g, 1)
  assert.ok(g.hero.z < start - 3)
  g.order(tanks, null, null, 'hold')
  const stopped = g.hero.z
  advance(g, 1)
  assert.equal(g.hero.z, stopped)
  assert.ok(tanks.every((u) => u.hold && u.path.length === 0))
  assert.equal(g.money, initialCash + 2 * g.income)
  const heli = g.mobile.find((u) => u.kind === 'heli')
  const altitude = heli.alt
  advance(g, 1, heli, (u, step) => g.adjust(u, step, 9, 0.45, 1))
  assert.ok(heli.alt > altitude && heli.roll > 0 && heli.speed > 0)
  const enemy = g.spawn('tank', 1, g.hero.x, g.hero.z - 27)
  g.fire(g.hero, enemy, enemy, true)
  g.fire(g.hero, enemy, enemy, true)
  assert.equal(g.shots.length, 1, 'cooldown was bypassed')
  advance(g, 0.35)
  assert.ok(orders(g, 'hit').some((s) => s.u === g.hero))
  assert.ok(enemy.hp < enemy.def.hp)
  g.order(tanks, enemy, enemy, 'attack')
  assert.ok(tanks.every((u) => u.target === enemy && !u.hold))
  advance(g, 7)
  assert.ok(enemy.hp <= 0 && !g.units.includes(enemy) && g.kills >= 1)
}

function economy(w) {
  const g = play(w)
  const initial = g.income
  g.order([g.hero], g.nodes[0])
  advance(g, 35)
  assert.equal(g.nodes[0].owner, 0, 'tank failed to capture A')
  assert.equal(g.nodes[2].owner, 1, 'enemy scout failed to capture C')
  assert.ok(g.income > initial)
  const amount = g.money,
    rate = g.income
  advance(g, 1)
  assert.equal(g.money, amount + rate)

  // Isolate a power outage without waiting for the enemy to destroy the plant.
  const outage = play(w)
  outage.buy('tank')
  outage.bases.find((b) => b.kind === 'power').hp = 0
  advance(outage, 1)
  assert.equal(outage.low, true)
  assert.ok(outage.queue[0].left > TYPES.tank.secs - 1 && outage.queue[0].left < TYPES.tank.secs)
  const balance = outage.money
  outage.bases.find((b) => b.kind === 'factory').hp = 0
  advance(outage, 1)
  assert.equal(outage.queue.length, 0)
  assert.equal(outage.money, balance + outage.income + TYPES.tank.cost)
}

function production(w) {
  const g = play(w)
  const cash = g.money,
    deployed = g.seq
  g.buy('jet')
  assert.equal(g.money, cash - TYPES.jet.cost)
  g.cancel(0)
  assert.equal(g.money, cash)
  assert.equal(g.queue.length, 0)
  for (const k of ['tank', 'heli', 'ifv', 'rocket']) g.buy(k)
  const after = g.money
  g.buy('jet')
  assert.equal(g.queue.length, 4, 'queued beyond available funds')
  assert.equal(g.money, after)
  advance(g, 1)
  assert.ok(g.queue[0].left < g.queue[0].secs && g.queue[1].left < g.queue[1].secs)
  assert.equal(g.queue[2].left, g.queue[2].secs, 'one factory made two units simultaneously')
  advance(g, 24)
  assert.deepEqual(
    orders(g, 'spawn')
      .filter((u) => !u.team && u.id > deployed)
      .map((u) => u.kind)
      .sort(),
    ['heli', 'ifv', 'rocket', 'tank'],
  )
  assert.equal(g.queue.length, 0)
  const jets = play(w)
  jets.buy('jet')
  advance(jets, TYPES.jet.secs + 0.5)
  assert.equal(jets.mobile.filter((u) => u.kind === 'jet').length, 2)
}

function construction(w) {
  const g = play(w)
  const cash = g.money
  assert.equal(g.build('factory', hq(g, 0)), false)
  assert.equal(g.build('sentry', point(200, 0)), false)
  assert.equal(g.build('power', hq(g, 1)), false)
  assert.equal(g.money, cash)
  for (const kind of ['airfield', 'power', 'factory', 'sentry']) {
    let p
    for (let z = 160; z >= 45 && !p; z--) {
      for (let x = w.m.home - 59; x <= w.m.home + 59; x++) {
        if (!g.canBuild(kind, { x, z })) {
          p = { x, z }
          break
        }
      }
    }
    assert.ok(p, 'no space for ' + kind)
    const before = g.money
    assert.equal(g.build(kind, p), true)
    assert.equal(g.money, before - TYPES[kind].cost)
    const b = g.bases.find((u) => u.kind === kind && dist(u, p) < 0.01)
    assert.ok(b.work > 0 && g.canBuild(kind, p))
    advance(g, TYPES[kind].secs + 0.2)
    assert.equal(b.work, 0)
  }
  assert.equal(g.low, false)
  assert.equal(
    g.power,
    g.bases.reduce((sum, b) => sum + Math.max(0, b.def.power), 0),
  )
}

function firstWave(w, difficulty) {
  const g = play(w, difficulty)
  const time = g.waveIn,
    start = g.seq
  g.running = true
  advance(g, time - 0.25)
  assert.equal(g.wave, 0)
  advance(g, 0.5)
  assert.equal(g.wave, 1)
  const attackers = g.units.filter((u) => u.team && u.id > start)
  assert.ok(attackers.length && attackers.every((u) => u.assault && u.path.length))
  advance(g, 40)
  assert.ok(
    orders(g, 'fire').some((s) => attackers.includes(s.u)),
    'wave did not reach defenders',
  )
  return { time, size: attackers.length }
}

// Exercise both endings through a normal match without setting damage, AI
// targets, resources, or HQ hit points directly.
function campaign(w, attack) {
  const g = play(w)
  const goal = hq(g, attack ? 1 : 0)
  if (attack) {
    for (let i = 0; i < 4; i++) g.buy('rocket')
    advance(g, 41)
    g.order(g.mobile, goal, null, 'attack')
  } else g.running = true
  advance(g, 850)
  const end = attack ? 'win' : 'lost'
  assert.equal(g.finished, end)
  assert.deepEqual(orders(g, 'end'), [end])
  assert.ok(orders(g, 'destroy').includes(goal))
  assert.ok(!g.units.includes(goal))
  const time = g.time
  g.tick(dt)
  assert.equal(g.time, time)
  if (!attack) assert.ok(g.wave >= 1)
  return { seconds: Math.round(time), waves: g.wave }
}

const results = []
for (const map of MAPS) {
  const w = simWorld(map)
  try {
    const count = w.forest.obstacles.length
    assert.ok(count > 0)
    commands(w)
    economy(w)
    production(w)
    const easy = firstWave(w, 0),
      hard = firstWave(w, 2)
    assert.ok(hard.time < easy.time && hard.size > easy.size)
    const offense = campaign(w, true),
      idle = campaign(w, false)
    // Build last since construction can clear trees in this world's forest.
    construction(w)
    results.push({
      map: map.name,
      obstacles: count,
      winSeconds: offense.seconds,
      idleLossSeconds: idle.seconds,
      idleWaves: idle.waves,
    })
  } catch (error) {
    throw new Error(map.name + ' — ' + error.message, { cause: error })
  } finally {
    w.forest.dispose()
  }
}
console.table(results)
console.log('Simulation checks passed on ' + results.length + ' maps.')
