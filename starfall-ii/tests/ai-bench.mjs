// Fixed match starts. Count motion from world positions, independently of AI intent.
import assert from 'node:assert/strict'
import { Match } from '../src/sim.js'
import { IDS } from '../src/data.js'
import { d } from '../src/nav.js'

const games = Number(process.argv[2] || 6)
for (const bridge of [false, true]) {
  const stat = () => ({ frames: 0, travel: 0, reverse: 0, crowd: 0, stall: 0, windows: 0 })
  const groups = { hero: stat(), creep: stat() }
  const sum = {
    wins: 0,
    seconds: 0,
    kills: 0,
    assists: 0,
    towerHits: 0,
    unsupportedShots: 0,
    demolished: 0,
    structureShots: 0,
  }
  let worst = []
  for (let i = 0; i < games; i++) {
    const m = new Match(IDS[i % 6], 1, () => {}, (bridge ? 13071 : 473298) + i, bridge)
    m.autoplay = true
    const hist = new WeakMap()
    const hit = m.hit.bind(m)
    m.hit = (a, b, n, opt) => {
      if (a.structure && b.hero) sum.towerHits++
      hit(a, b, n, opt)
    }
    // Count launches, before missiles fly or the covering minion dies. An
    // area-of-effect spell splashing a building isn't a deliberate tower push.
    const shoot = m.shoot.bind(m)
    m.shoot = (a, b) => {
      const seq = a.seq
      shoot(a, b)
      if (b.structure && a.hero && a.seq !== seq) {
        sum.structureShots++
        if (!m.units.some((c) => c.creep && c.hp > 0 && c.team === a.team && d(c, b) < b.range + 1 + c.r))
          sum.unsupportedShots++
      }
    }
    for (let tick = 0; tick < 30 * 660 && m.winner == null; tick++) {
      m.step(1 / 30)
      if (tick % 6 !== 0) continue
      for (const u of m.units) {
        if (!u.hero && !u.creep) continue
        if (u.hp <= 0) {
          hist.delete(u)
          continue
        }
        const g = u.hero ? groups.hero : groups.creep
        g.frames++
        if (
          m.units.some(
            (v) =>
              v !== u &&
              v.hp > 0 &&
              v.team === u.team &&
              !v.structure &&
              Math.abs(v.x - u.x) < 1.6 &&
              d(u, v) < u.r + v.r + 0.16,
          )
        )
          g.crowd++
        let last = hist.get(u)
        if (!last) {
          last = { x: u.x, z: u.z, dx: 0, dz: 0, len: 0, seq: u.seq, n: 0, queue: [] }
          hist.set(u, last)
        }
        const dx = u.x - last.x,
          dz = u.z - last.z,
          len = Math.hypot(dx, dz)
        const attack = u.seq !== last.seq || u.hit > 0 || u.stun > 0
        if (len > 0.32 && len < 2.4 && !attack) {
          g.travel++
          if (last.len > 0.32 && last.len < 2.4 && dx * last.dx + dz * last.dz < -0.7 * len * last.len)
            g.reverse++
        }
        last.queue.push({ x: u.x, z: u.z, attack, run: u.run })
        if (last.queue.length > 10) {
          const first = last.queue.shift()
          if (!last.queue.some((p) => p.attack) && last.queue.filter((p) => p.run).length >= 6) {
            g.windows++
            if (d(u, first) < 0.65) {
              g.stall++
              last.n++
              if (last.n === 8) worst.push([i, ~~m.t, u.kind, ~~u.x, ~~u.z])
            } else last.n = 0
          } else last.n = 0
        }
        Object.assign(last, { x: u.x, z: u.z, dx, dz, len, seq: u.seq })
      }
    }
    if (m.winner !== null) sum.wins++
    sum.seconds += Math.round(m.t)
    sum.kills += m.score[0] + m.score[1]
    sum.assists += m.heroes.reduce((a, h) => a + h.assists, 0)
    sum.demolished += m.buildings.filter((b) => b.hp <= 0).length
    if (process.env.DETAIL)
      console.log(
        i,
        ~~m.t,
        m.winner,
        m.score,
        m.buildings.map((b) => ~~b.hp),
      )
    assert(m.units.every((u) => Number.isFinite(u.x + u.z + u.hp)))
  }
  console.log(JSON.stringify({ bridge, games, ...sum, groups, worst: worst.slice(0, 8) }))
}
