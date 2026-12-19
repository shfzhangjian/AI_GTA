import assert from 'node:assert/strict'
import { Duel } from '../lan/duel.js'
import { advanceAir, callAir } from '../src/airOps.js'
import { SIZES } from '../src/sizes.js'

for (const size of SIZES) {
  for (const defence of ['ready', 'unpowered', 'building', 'reloading', 'off-course']) {
    const d = new Duel(0, () => {}, { size })
    const g = d.g
    const c = g.covers.find((c) => c.kind === 'trench' && c.z > 0 && Math.abs(c.x) < g.half - 25)
    assert.ok(c)
    const p = { x: c.x, z: c.z }
    const enemy = g.spawn('rifle', 1, p.x, p.z)
    const friendly = g.spawn('engineer', 0, p.x, p.z)
    const battery = g.spawn('sam', 1, p.x + (defence === 'off-course' ? 21 : -45), p.z + 20)
    g.banks[1].low = defence === 'unpowered'
    if (defence === 'building') battery.work = 1
    if (defence === 'reloading') battery.cd = 1
    const initial = g.money
    assert.equal(callAir(g, 'raid', p, 'ew'), '')
    assert.equal(g.money, initial - 1500)
    const step = (dt) => {
      g.time += dt
      advanceAir(g, dt)
    }
    step(2.26)
    step(1.9)
    assert.equal(c.hp, c.max)
    step(2)
    assert.equal(g.raids.length, 0)
    assert.equal(friendly.hp, friendly.def.hp)
    const intercepted = defence === 'ready'
    for (const team of [0, 1]) {
      assert.equal(d.changes[team].filter(([k]) => k === 'bomb').length, intercepted ? 0 : 5)
      assert.equal(d.changes[team].filter(([k]) => k === 'intercept').length, intercepted ? 1 : 0)
    }
    if (intercepted) {
      assert.ok(battery.cd > 0)
      assert.equal(enemy.hp, enemy.def.hp)
      assert.equal(c.hp, c.max)
    } else {
      assert.ok(enemy.hp <= 0)
      assert.equal(c.hp, 0)
    }
    step(55)
    assert.equal(g.bank.raidCD, 0)
  }
}
console.log('四档战场空袭伤害、掩体破坏、防空拦截与冷却通过')
