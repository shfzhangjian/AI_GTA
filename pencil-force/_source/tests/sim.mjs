import test from 'node:test'
import assert from 'node:assert/strict'
import { Sim, MISSIONS, SPECS } from '../src/sim.js'
import { V, planar } from '../src/physics.js'
import { visible } from '../src/ordnance.js'

const tick = 1 / 120
const run = (s, seconds, controls = {}) => {
  for (let i = 0; i < Math.round(seconds * 120) && s.state === 'playing'; i++) {
    s.step(tick, controls)
    assert.ok(Number.isFinite(s.player.pos.lengthSq()))
  }
  return s
}

for (const kind of ['heli', 'tank']) {
  test(kind + ' all variants can complete every campaign mission on normal', () => {
    assert.equal(MISSIONS[kind].length, 7)
    for (let mission = 0; mission < 5; mission++)
      for (let variant = 0; variant < 3; variant++) {
        const s = run(new Sim(kind, mission, variant, 1), 100, { assist: true }),
          p = s.player
        const label = p.name + ' ' + MISSIONS[kind][mission].name + ' ' + s.reason
        assert.equal(s.state, 'won', label)
        assert.ok(s.score > 0 && s.stars >= 1 && s.stars <= 3, label)
        assert.equal(p.name, SPECS[kind][variant].name)
        assert.ok(p.hp > 0, label)
        if (mission === 0 || (kind === 'heli' && mission === 3)) {
          assert.ok(p.onGround && Math.abs(p.speed) < 0.5, label)
          assert.ok(planar(p.pos, s.waypoint) < s.radius, label)
        }
        if (mission === 1) assert.equal(s.kills, 5)
        if (mission === 2)
          assert.equal(s.events.filter((e) => e.type === 'checkpoint').length, kind === 'tank' ? 2 : 3)
        if (mission === 4) assert.ok(s.events.some((e) => e.type === 'explosion' && e.team === 1))
      }
  })

  test(kind + ' survival replenishes weapons, scores kills and accepts manual finish', () => {
    const s = run(new Sim(kind, 5), 9, { assist: true })
    assert.ok(s.wave >= 2)
    assert.ok(s.kills >= 1)
    const t = new Sim(kind, 5, 2, 0)
    t.player.gun = t.player.ammo = 0
    run(t, 7.3)
    assert.ok(t.player.gun > 0 && t.player.ammo > 0)
    s.press('finish')
    assert.equal(s.state, 'won')
    assert.ok(s.stars > 0)
  })

  test(kind + ' free mode and all difficulty levels', () => {
    for (let level = 0; level < 3; level++) {
      const s = run(new Sim(kind, 6, level, level), 121)
      assert.equal(s.state, 'playing')
      assert.equal(s.units.length, 1)
      assert.equal(s.shots.length, 0)
      s.press('finish')
      assert.equal(s.stars, 3)
      assert.equal(s.state, 'won')
    }
  })

  test(kind + ' trajectory is independent of display cadence', () => {
    const path = (fps) => {
      const s = new Sim(kind, 6)
      let debt = 0
      for (let i = 0; i < fps * 9; i++) {
        debt += 1 / fps
        while (debt >= tick - 1e-10) {
          s.step(tick, { forward: 0.75, turn: 0.14, strafe: 0.07, lift: 0.12 })
          debt -= tick
        }
      }
      return s.player.pos
    }
    const baseline = path(60)
    for (const fps of [24, 30, 48, 72, 144, 240]) assert.ok(path(fps).distanceTo(baseline) < 1e-8)
  })

  test(kind + ' can lose, and end state freezes the clock and score', () => {
    const s = run(new Sim(kind, 4, 0, 2), 100)
    assert.equal(s.state, 'lost')
    const snapshot = [s.time, s.score, s.stars]
    s.step(tick, { fire: true, assist: true })
    s.press('finish')
    assert.deepEqual([s.time, s.score, s.stars], snapshot)
  })

  test(kind + ' light variant accelerates faster and carries less armour', () => {
    const light = run(new Sim(kind, 6, 0), 7, { forward: 1 })
    const heavy = run(new Sim(kind, 6, 2), 7, { forward: 1 })
    assert.ok(light.player.speed > heavy.player.speed)
    assert.ok(light.player.maxHp < heavy.player.maxHp)
    assert.ok(light.player.ammo < heavy.player.ammo)
  })
}

test('rotor spin, lift, hands-off hover, cyclic momentum and controlled landing', () => {
  const s = new Sim('heli'),
    p = s.player
  run(s, 2, { lift: 1 })
  assert.ok(!p.onGround && p.agl > 6 && p.rotor > 0)
  run(s, 5)
  assert.ok(Math.abs(p.vel.y) < 0.35 && p.agl > 12)
  run(s, 2, { forward: 1, strafe: 0.4 })
  const speed = p.speed,
    z = p.pos.z
  assert.ok(speed > 5 && p.pitch < 0 && p.roll > 0)
  run(s, 0.16, { brake: true })
  assert.ok(p.pos.z < z && p.speed > 0)
  run(s, 5, { brake: true })
  assert.ok(p.speed < 0.6)
  run(s, 12, { lift: -1 })
  assert.ok(p.onGround && p.hp === p.maxHp)
  assert.ok(s.events.some((e) => e.type === 'touchdown'))
})

test('dangerous sinking speed causes a hard landing, and radar altitude is enforced', () => {
  const s = new Sim('heli', 6)
  s.player.pos.y = 1
  s.player.vel.y = -19
  run(s, 1)
  assert.equal(s.state, 'lost')
  assert.match(s.reason, /重着陆/)
  const high = run(new Sim('heli', 2), 15, { lift: 1 })
  assert.equal(high.state, 'lost')
  assert.match(high.reason, /雷达/)
})

test('guided missile launches only after lock and flares defeat a tracked missile', () => {
  const s = new Sim('heli', 4)
  const ammo = s.player.ammo
  run(s, 0.5, { alt: true })
  assert.equal(s.player.ammo, ammo)
  run(s, 0.46, { alt: true })
  assert.equal(s.player.ammo, ammo - 1)
  assert.ok(s.shots.some((b) => b.kind === 'missile' && b.owner === s.player))
  const duel = run(new Sim('heli', 4), 4.2, { assist: true })
  assert.ok(duel.events.some((e) => e.type === 'fire' && e.team && e.kind === 'missile'))
  assert.ok(duel.events.some((e) => e.type === 'flare' && !e.team))
})

test('independent tracked steering, braking, reversal, stabilized turret and muzzle recoil', () => {
  const s = new Sim('tank', 6)
  run(s, 1, { turn: 1 })
  assert.ok(s.player.yaw > 0.7)
  assert.ok(s.player.speed === 0)
  run(s, 3, { forward: 1 })
  assert.ok(s.player.speed > 10 && s.player.track > 0)
  run(s, 2, { brake: true })
  assert.ok(Math.abs(s.player.speed) < 0.01)
  run(s, 3, { forward: -1 })
  assert.ok(s.player.speed < 0)
  const g = new Sim('tank', 6)
  const aim = V(60, 2, -60)
  run(g, 1, { aim })
  assert.ok(g.player.turret > 0.7 && g.player.yaw === 0)
  g.step(tick, { fire: true, aim })
  assert.equal(g.player.recoil, 1)
  assert.equal(g.shots[0].kind, 'shell')
  const rounds = g.player.gun
  run(g, 1, { fire: true, aim })
  assert.equal(g.player.gun, rounds)
  assert.ok(g.player.recoil < 0.05)
})

test('a tap while the turret slews queues one shell; main gun and coaxial stores are separate', () => {
  const s = new Sim('tank')
  const p = s.player
  s.step(tick, { fire: true })
  run(s, 0.8)
  assert.equal(s.kills, 1)
  assert.equal(p.gun, p.config.gun - 1)
  run(s, 0.5, { alt: true })
  assert.ok(p.ammo < p.config.ammo)
  assert.equal(p.gun, p.config.gun - 1)
  s.press('decoy')
  assert.ok(p.cover > 0 && p.cooldown > 0)
  assert.ok(s.events.some((e) => e.type === 'smoke'))
})

test('frontal plate, thinner rear armour, and obstruction by solid scenery', () => {
  function hit(back) {
    const s = new Sim('tank')
    const t = s.target
    t.maxHp = t.hp = 350
    if (back) t.yaw += Math.PI
    run(s, 0.7, { fire: true })
    return t.maxHp - t.hp
  }
  assert.ok(hit(true) > hit(false) * 1.5)
  const s = new Sim('tank', 6)
  const o = s.cover.find((o) => o.h > 6)
  const a = V(o.x, o.top - 1, o.z + o.r + 2),
    b = V(o.x, o.top - 1, o.z - o.r - 2)
  assert.equal(visible(s, a, b), false)
  assert.equal(visible(s, a.setY(o.top + 20), b.setY(o.top + 20)), true)
})

test('enemy projectiles and impact locations are finite at all difficulty levels', () => {
  for (const kind of ['tank', 'heli'])
    for (const difficulty of [0, 1, 2]) {
      const s = new Sim(kind, 4, 1, difficulty)
      let enemyFire = 0
      for (let i = 0; i < 120 * 9 && s.state === 'playing'; i++) {
        s.step(tick)
        for (const b of s.shots) {
          assert.ok(Number.isFinite(b.pos.lengthSq()), b.kind + ' position')
          assert.ok(Number.isFinite(b.vel.lengthSq()), b.kind + ' velocity')
        }
        for (const e of s.events.splice(0)) {
          assert.ok(Number.isFinite(e.pos.lengthSq()), e.type + ' event coordinates')
          if (e.type === 'fire' && e.team === 1) enemyFire++
        }
      }
      assert.ok(enemyFire > 0)
    }
})
