// Server and local games use the same deterministic decisions and actual
// attack ranges, cooldowns, movement and purchases. No extra stats for AI.
import { d, vec, along, dir, face, move, clear } from './nav.js'
import { clamp } from './data.js'

const live = (u) => u && u.hp > 0
const healthy = (u) => u.hp / u.max
const ranged = (u) => u.range > 4
const sign = (u) => (u.team ? -1 : 1)
const distance2 = (a, b) => (a.x - b.x) ** 2 + (a.z - b.z) ** 2
const flank = (u) => Math.sign(u.side) || (u.id % 2 ? 1 : -1)
function offset(a, b, lateral, forward = 0) {
  const v = vec(a, b)
  return { x: a.x - v.z * lateral + v.x * forward, z: a.z + v.x * lateral + v.z * forward }
}
function drive(m, u, mode, destination, focus = null) {
  if (u.intent !== mode || u.focus !== focus) {
    u.steerSample = null
    u.repath = 0
    u.bypass = null
    u.intentSince = m.t
  }
  u.intent = mode
  u.task = mode
  if (u.hero && mode === 'fight') {
    if (u.job?.until > m.t && ['defend', 'cover', 'boss'].includes(u.job.type)) u.task = u.job.type
    else if (
      focus?.hero &&
      m.heroes.some((h) => h !== u && live(h) && h.team === u.team && h.focus === focus && d(h, focus) < 12)
    )
      u.task = 'focus'
  }
  u.destination = destination
  u.focus = focus
}

// Reserve a modest number of responders. Retain assignments through short
// breaks in contact so a pair of supports doesn't switch fights every tick.
export class Tactics {
  constructor(m, tracks, attackable) {
    this.m = m
    this.tracks = tracks
    this.attackable = attackable
    this.next = 0
  }
  update() {
    const m = this.m
    if (m.t < this.next) return
    this.next = m.t + 0.42
    for (const team of [0, 1]) {
      const friends = m.heroes.filter((h) => h.team === team && live(h))
      const foes = m.heroes.filter((h) => h.team !== team && live(h))
      const bots = friends.filter((u) => (u.bot || m.autoplay) && !u.retreat && healthy(u) > 0.22)
      const busy = new Set()
      // A shared mark is local to each skirmish. Only count allies close enough
      // to follow up so a remote fight cannot pull an entire team out of lane.
      for (const h of bots) {
        let mark = null,
          high = -Infinity
        for (const foe of foes) {
          if (foe.invul > 0 || distance2(h, foe) > 12 ** 2) continue
          const near = friends.filter((v) => v !== h && d(v, foe) < 10.5)
          if (!near.length) continue
          const score =
            (1 - healthy(foe)) * 5 +
            (foe.stun > 0 ? 2 : 0) +
            (ranged(foe) ? 1 : 0) +
            (near.some((v) => v.focus === foe) ? 2 : 0) +
            (h.mark === foe ? 1 : 0) -
            0.14 * d(h, foe)
          if (score > high) {
            high = score
            mark = foe
          }
        }
        h.mark = mark
      }
      const send = (type, point, n, range, subject = point, lane = null) => {
        const score = (h) =>
          d(point, h) +
          (h.job?.subject === subject ? -5 : 0) +
          (type === 'cover' && h.kind === 'jade' ? -6 : 0) +
          (lane != null && lane === h.lane ? -4 : 0)
        const candidates = bots
          .filter((h) => h !== subject && !busy.has(h) && d(h, point) <= range)
          .sort((a, b) => score(a) - score(b) || a.id - b.id)
        for (const h of candidates.slice(0, n)) {
          h.job = { type, point, subject, lane, until: m.t + (type === 'cover' ? 1.45 : 1.1) }
          busy.add(h)
        }
      }
      const core = m.cores[team]
      const enemies = m.units.filter((v) => v.team === 1 - team && live(v))
      const attackers = enemies.filter((v) => d(v, core) < 14)
      if (attackers.length) {
        const count = attackers.filter((v) => v.hero).length
        send('defend', core, Math.min(3, 1 + count), Infinity)
      }
      const call = team ? m.redCall : m.call
      if (call?.until > m.t)
        for (const h of call.responders)
          if (bots.includes(h) && !busy.has(h)) {
            h.job = { type: 'rally', point: call, subject: call, until: call.until }
            busy.add(h)
          }
      // A close diver is more urgent than a chase. Keep the other lanes manned.
      for (const h of friends.slice().sort((a, b) => healthy(a) - healthy(b))) {
        if (!ranged(h) && healthy(h) > 0.46) continue
        const diver = foes.find((v) => d(h, v) < 4.8 && (v.focus === h || !ranged(v) || healthy(h) < 0.45))
        if (diver) send('cover', diver, 1, 14, h)
      }
      if (!m.bridge) {
        for (const tower of m.buildings) {
          if (tower.team !== team || tower.kind !== 'tower' || !live(tower) || tower.locked) continue
          const under = enemies.filter((v) => d(v, tower) < tower.range + 1)
          if (!under.some((v) => v.creep) || (!under.some((v) => v.hero) && under.length < 3)) continue
          if (friends.some((h) => !h.retreat && d(h, tower) < 10)) continue
          send('defend', tower, 1, 34, tower, tower.lane)
        }
        for (const camp of m.camps) {
          if (!camp.boss || !live(camp) || camp.aggro <= 0 || !camp.focus) continue
          const contest = camp.focus.team !== team
          if (contest && (m.difficulty === 0 || healthy(camp) > 0.82)) continue
          send('boss', camp, contest ? 2 : 1, 18)
        }
        // Once a lane is open, escort its furthest wave during the short
        // window when defenders are away. Avoid sending lone bots to the core.
        const end = m.cores[1 - team]
        if (!end.locked && !attackers.length) {
          const wave = m.units
            .filter(
              (v) =>
                v.creep &&
                v.team === team &&
                live(v) &&
                d(v, end) < 35 &&
                !m.buildings.some((b) => b.team !== team && b.lane === v.lane && live(b)),
            )
            .sort((a, b) => distance2(a, end) - distance2(b, end))[0]
          if (wave) {
            const choices = bots
              .filter((h) => !busy.has(h) && healthy(h) > 0.37 && d(h, wave) < 44)
              .sort(
                (a, b) =>
                  d(a, wave) -
                  d(b, wave) +
                  (a.job?.type === 'escort' ? -5 : 0) -
                  (b.job?.type === 'escort' ? -5 : 0),
              )
            for (const h of choices.slice(0, 3)) {
              h.job = { type: 'escort', point: end, subject: end, lane: wave.lane, until: m.t + 2.2 }
              busy.add(h)
            }
          }
        }
        // Rotate one healthy, unoccupied bot into a push on an exposed lane.
        if (!attackers.length) {
          const lane = m.buildings
            .filter(
              (b) =>
                live(b) &&
                b.team !== team &&
                b.kind === 'tower' &&
                !b.locked &&
                m.units.some((c) => c.creep && c.team === team && live(c) && d(c, b) < b.range + 1),
            )
            .sort((a, b) => healthy(a) - healthy(b))[0]
          if (lane && friends.filter((h) => d(h, lane) < 12).length < 2) {
            const off = bots
              .filter((h) => !busy.has(h) && !live(h.focus) && healthy(h) > 0.53 && d(h, lane) < 24)
              .sort((a, b) => d(a, lane) - d(b, lane))[0]
            if (off) {
              off.job = { type: 'push', point: lane, subject: lane, lane: lane.lane, until: m.t + 2 }
              busy.add(off)
            }
          }
        }
      }
      for (const h of friends) if (!busy.has(h) && h.job?.until <= m.t) h.job = null
    }
  }
  // Determine coverage from live minions, including those from other lanes at the core.
  screened(u, b) {
    return this.m.units.some(
      (c) => c.creep && live(c) && c.team === u.team && distance2(c, b) < (b.range - 0.15) ** 2,
    )
  }
  finish(u, b) {
    // Only commit unprotected if a single weakened attack can end the game.
    return b.kind === 'core' && !b.locked && b.hp <= u.atk * 0.17 && u.hp > b.atk && d(u, b) <= u.range + b.r
  }
  mission(u) {
    const m = this.m,
      j = u.job
    if (j?.until > m.t && j.point.hp !== 0 && j.subject.hp !== 0) return j
    return null
  }
  laneGoal(u, step) {
    const tr = this.tracks[u.lane]
    return tr.at(tr.near(u) + step * sign(u), u.side)
  }
  station(u, j) {
    const p = j.point
    if (j.type === 'escort') {
      const tr = this.tracks[j.lane],
        t = tr.near(u)
      return tr.at(t + sign(u) * 7.2, u.side)
    }
    if (j.type === 'defend') {
      const tr = this.tracks[j.lane ?? u.lane]
      return tr.at(tr.near(p) + sign(u) * (ranged(u) ? 3.3 : 6.2), u.side)
    }
    if (j.type === 'rally')
      return offset(p, this.m.cores[1 - u.team], flank(u) * 1.65, ranged(u) ? -2.1 : 1.3)
    return p
  }
  // Pin staging positions to the building, never to the moving bot itself.
  // The extra clearance prevents re-entry across the aggro threshold.
  gate(u, goal) {
    const m = this.m
    let gate = null
    for (const b of m.buildings) {
      if (b.team === u.team || !live(b)) continue
      const dist = d(b, u)
      if (dist > b.range + 5.5) continue
      if (b.kind === 'core' && !b.locked && this.finish(u, b)) continue
      const underFire = b.focus === u && b.aggro > 0
      if (!underFire && this.screened(u, b)) continue
      if (!underFire && dist > b.range + 1.25 && d(goal, b) >= dist && goal !== b) continue
      if (!gate || dist < gate.dist) gate = { b, dist, underFire }
    }
    if (!gate) return null
    const { b, dist, underFire } = gate
    const r = b.range + (ranged(u) ? 3.25 : 2.0)
    const tr = this.tracks[b.lane ?? u.lane],
      t = tr.near(b)
    let p = tr.at(t - sign(u) * r, clamp(u.side, -3.2, 3.2))
    if (dist < 1 || d(p, u) > 11 || d(p, b) < b.range + 1) p = along(b, vec(b, u), r)
    return { b, p, dist, underFire }
  }
  target(u, job, gate) {
    const m = this.m
    let best = null,
      high = -Infinity
    const march = job && d(u, job.point) > 12
    const current = u.focus
    const friends = m.heroes.filter(
      (h) => h !== u && live(h) && h.team === u.team && distance2(h, u) < 15 * 15,
    )
    for (const v of m.units) {
      if (!this.attackable(u, v) || distance2(u, v) > 16 ** 2) continue
      const len = d(u, v),
        reach = u.range + v.r
      if (v.neutral) {
        const called =
          job?.type === 'rally' && v.aggro > 0 && v.focus?.team === u.team && d(v, job.point) < 10
        if (!called && !(job?.type === 'boss' && job.point === v)) continue
      }
      if (len > Math.max(reach + 1, v.hero ? 12.4 : 11.6) + v.r) continue
      if (march && job.type !== 'escort' && (len > reach || (!v.hero && d(v, job.point) > d(u, job.point))))
        continue
      if (gate && (v.structure || (len > reach + 0.25 && d(v, gate.b) < gate.b.range + 1.5))) continue
      if (v.structure && !this.screened(u, v) && !this.finish(u, v)) continue
      let score = 10 - len + (len < reach ? 2.2 : 0)
      if (v.hero) {
        // Prioritise a teammate's target, vulnerable backliners and active divers.
        score += 6.4 + (1 - healthy(v)) * 6
        if (v.stun > 0) score += 1.6
        if (job?.type === 'cover' && job.point === v) score += 6
        if (ranged(v) && u.kind === 'moon') score += 3.5
        if (friends.some((h) => h.focus === v)) score += 3.4
        if (u.mark === v) score += 3.25
        if (v.hp + v.shield <= u.atk * 1.8) score += 3
        if (!ranged(u) && len > 7 && friends.length === 0 && healthy(u) < 0.55) score -= 7
        if (
          m.buildings.some(
            (b) => b.team === v.team && live(b) && distance2(v, b) < b.range * b.range && len > reach,
          )
        ) {
          if (healthy(v) > 0.23) continue
          score -= 5
        }
      } else if (v.structure) {
        score += (v.kind === 'core' ? 17 : 9) + (1 - healthy(v)) * 6
      } else if (v.neutral) score += 11
      else {
        if (v.hp <= u.atk) score += 2.4
        if (v.kind === 'siege') score += 1.5
        if (job?.type === 'defend' && d(v, job.point) < 10) score += 5
      }
      if (v === current) score += m.t - u.intentSince < 0.85 ? 4 : 1.65
      if (job?.type === 'defend' && d(v, job.point) > 15) score -= 10
      if (score > high) {
        high = score
        best = v
      }
    }
    return best
  }
  // Pick an open firing lane or melee approach, rather than aiming all units
  // directly at the target's centre. Fixed preferences break symmetric ties.
  engage(u, b) {
    const r = u.range + b.r,
      gap = d(u, b)
    const near = b.hero && !ranged(b)
    const range = ranged(u)
    const angle = face(b, u)
    const limit = range ? r - 1.15 : Math.max(r - 0.46, u.r + b.r + 0.34)
    const aim = range ? limit : Math.min(limit, gap)
    const side = flank(u)
    const friends = this.m.heroes.filter(
      (v) => v.team === u.team && v !== u && live(v) && distance2(v, b) < (r + 4) ** 2,
    )
    const crowded = friends.some((v) => distance2(v, u) < 2.05 ** 2)
    const kite = range && near && gap < (u.intent === 'kite' ? r * 0.76 : r * 0.59)
    if (gap < r - 0.1 && !crowded && !kite) return null
    let best = null,
      weight = Infinity
    for (const turn of [0, 0.34 * side, -0.34 * side, 0.69 * side, -0.69 * side]) {
      const p = along(b, dir(angle + turn), aim)
      const safe = { bridge: u.bridge }
      move(safe, p.x, p.z)
      if (d(safe, p) > 0.54 || d(safe, b) > r - 0.04) continue
      let cost = d(u, safe) + Math.abs(turn) * 1.4
      for (const v of friends) {
        const f = v.destination && v.focus === b ? v.destination : v
        cost += Math.max(0, (range ? 3.0 : 2.1) - d(f, safe)) * 2.3
        if (distance2(v, safe) < 1.5 ** 2) cost += 1.6
      }
      if (kite) cost += d(this.m.cores[u.team], safe) * 0.22
      if (u.kind === 'moon' && b.hero && turn * side > 0) cost -= 1.1
      if (this.m.buildings.some((t) => t !== b && live(t) && distance2(t, safe) < (u.r + t.r + 0.25) ** 2))
        cost += 9
      if (cost < weight) {
        weight = cost
        best = safe
      }
    }
    return best || (gap > r ? b : null)
  }
  cast(u, b, gate) {
    const m = this.m
    if (u.anim > 0.14) return
    const tryCast = (i) => u.cd[i] <= 0 && m.cast(i, u, b)
    if (u.kind === 'jade' && u.cd[1] <= 0) {
      const wounded = m.heroes.some((h) => h.team === u.team && live(h) && healthy(h) < 0.6 && d(h, u) < 5.25)
      if (wounded && m.cast(1, u, b)) return
    }
    if (!live(b) || b.structure) return
    const gap = d(u, b),
      close = gap < 4.35
    const threatened = b.hero && close
    if (threatened && (u.kind === 'frost' || u.kind === 'ember')) {
      const back = along(u, vec(b, u), 4.8)
      if (
        clear(u, back) &&
        !m.buildings.some((t) => live(t) && t.team !== u.team && d(back, t) < t.range + 0.7) &&
        tryCast(1)
      )
        return
    }
    if (u.kind === 'storm' && threatened && b.stun < 0.24 && tryCast(1)) return
    if (u.kind === 'moon' && threatened && healthy(u) < 0.58 && tryCast(1)) return
    const canDive = !gate && !m.buildings.some((t) => live(t) && t.team !== u.team && d(t, b) < t.range + 1.1)
    const abilityRange = ranged(u) ? 9 : u.kind === 'moon' ? 6.5 : 5.5
    const heavy =
      b.boss ||
      (b.hero &&
        (b.hp + b.shield > u.atk * 1.15 ||
          m.heroes.some((h) => h !== b && h.team === b.team && live(h) && d(h, b) < 4)))
    const control = ['jade', 'sun', 'frost'].includes(u.kind)
    if (
      heavy &&
      u.lv >= 3 &&
      gap < abilityRange &&
      (!control || (b.stun < 0.33 && !(b.controlUntil > m.t))) &&
      (!['jade', 'moon'].includes(u.kind) || canDive) &&
      tryCast(2)
    ) {
      if (control) b.controlUntil = m.t + 0.56
      return
    }
    if (u.kind === 'sun' && close && tryCast(1)) return
    if (u.kind === 'jade' && (b.stun > 0.25 || b.controlUntil > m.t)) return
    if (!ranged(u) && !canDive && u.kind !== 'jade') return
    if (gap < abilityRange && (b.hero || b.boss || ranged(u) || gap > 3 || u.kind === 'jade')) tryCast(0)
  }
  hero(u) {
    const m = this.m
    let hp = healthy(u)
    if (hp < 0.46 && u.heal <= 0 && d(u, m.cores[u.team]) > 8) m.potion(u)
    hp = healthy(u)
    if (hp < 0.22) u.retreat = true
    if (hp > 0.74) u.retreat = false
    if (u.retreat) {
      const heal = m.shrines
        .filter(
          (p) =>
            p.cd <= 0 && d(p, u) < 10 && !m.heroes.some((h) => h.team !== u.team && live(h) && d(h, p) < 4),
        )
        .sort((a, b) => d(a, u) - d(b, u))[0]
      drive(m, u, 'heal', heal || u.start)
      return
    }
    const job = this.mission(u)
    const goal = job ? this.station(u, job) : this.laneGoal(u, 6.8)
    let gate = this.gate(u, goal)
    if (gate && (gate.underFire || gate.dist < gate.b.range + 1.1)) {
      drive(m, u, 'withdraw', gate.p)
      return
    }
    let b = this.target(u, job, gate)
    if (!b) {
      drive(m, u, gate ? 'stage' : job?.type || 'advance', gate?.p || goal)
    } else {
      if (!gate && !b.structure) gate = this.gate(u, b)
      const reach = u.range + b.r
      let p = this.engage(u, b)
      if (gate && p && d(p, gate.b) < gate.b.range + 1.0) {
        if (d(u, b) > reach) {
          drive(m, u, 'stage', gate.p)
          return
        }
        p = null
      }
      const mode = b.structure
        ? 'siege'
        : ranged(u) && b.hero && p && d(p, b) > d(u, b) + 0.6
          ? 'kite'
          : 'fight'
      drive(m, u, mode, p, b)
    }
    this.cast(u, b, gate)
  }
  creep(u) {
    const m = this.m,
      tr = this.tracks[u.lane],
      t = tr.near(u)
    const front = tr.at(t + sign(u) * 4.7, u.side)
    const v = vec(u, front)
    let best = null,
      top = -Infinity
    for (const b of m.units) {
      if (!this.attackable(u, b) || b.neutral || distance2(u, b) > (8 + b.r) ** 2) continue
      const gap = d(u, b),
        reach = u.range + b.r,
        ready = gap < reach
      const ahead = (b.x - u.x) * v.x + (b.z - u.z) * v.z
      if (!ready && !b.structure && (ahead < -1.5 || d(b, tr.at(tr.near(b))) > 6.8)) continue
      // Don't follow a retreating hero into the jungle or past a live siege.
      if (b.hero && !ready && (gap > 5.2 || ahead < 0)) continue
      const siege = u.kind === 'siege'
      let score = -gap + (ready ? 3 : 0) + (u.focus === b ? 2.1 : 0)
      if (b.structure) score += b.kind === 'core' ? 24 : siege ? 18 : ready ? 7.5 : 2
      else if (b.creep) score += 7 + (b.hp <= u.atk ? 1.4 : 0)
      else if (b.hero && b.focus?.hero && b.focus.team === u.team) score += 3
      if (score > top) {
        best = b
        top = score
      }
    }
    if (!best) {
      drive(m, u, 'march', front)
    } else {
      // Two swordsmen can attack from opposite shoulders; the rear rank
      // stops at its weapon range. Don't reserve a point behind the target.
      const radius = u.range + best.r - 0.32
      const delta = clamp(u.side * 0.58, -radius * 0.56, radius * 0.56)
      const spot = offset(best, u, delta, Math.sqrt(radius ** 2 - delta ** 2))
      drive(m, u, best.structure ? 'siege' : 'fight', spot, best)
    }
  }
}

// Watch displacement only during a continuous walk. Waiting for a wave,
// firing, stun and channel time never count as getting stuck.
export function detour(m, u, p) {
  if (!p || d(u, p) < 1.25) {
    u.steerSample = null
    u.bypass = null
    return p
  }
  if (u.bypass?.until > m.t && d(u, u.bypass) > 0.35) return u.bypass
  const prev = u.steerSample
  if (!prev || m.t - prev.last > 0.16) {
    u.steerSample = { x: u.x, z: u.z, last: m.t, since: m.t }
    return p
  }
  prev.last = m.t
  if (m.t - prev.since < 0.8) return p
  if (d(prev, u) < 0.58) {
    u.repath = 0
    u.route = []
    let best = -Infinity
    const base = face(u, p)
    for (const angle of [1.03, -1.03, 1.54, -1.54, 2.1, -2.1]) {
      const q = along(u, dir(base + angle), 2.15)
      if (!clear(u, q)) continue
      const probe = { bridge: u.bridge }
      move(probe, q.x, q.z)
      if (d(q, probe) > 0.1) continue
      let score = -d(p, q)
      for (const b of m.units) {
        if (b === u || !live(b) || distance2(q, b) > 20) continue
        score -= Math.max(0, b.r + u.r + 0.55 - d(q, b)) * (b.structure ? 9 : 1.8)
      }
      if (score > best) {
        best = score
        u.bypass = { ...q, until: m.t + 0.45 }
      }
    }
  }
  u.steerSample = null
  return u.bypass?.until > m.t ? u.bypass : p
}
