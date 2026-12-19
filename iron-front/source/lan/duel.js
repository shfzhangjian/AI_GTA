import { MAPS, survey, clamp } from '../src/terrain.js'
import { SIZES, DEFAULT_SIZE } from '../src/sizes.js'
import { normalizeMap } from '../src/customMaps.js'
import { plantForest } from '../src/forest.js'
import { visibleTo } from '../src/fog.js'
import { Match, TYPES, dist, turn, wrap } from '../src/sim.js'
import { callAir } from '../src/airOps.js'
import { launchStrike } from '../src/strike.js'

const num = (x, limit = 180) => (Number.isFinite(x) ? clamp(x, -limit, limit) : 0)
const short = (x) => Math.round(x * 1000) / 1000
const pos = (p, half) => ({ x: num(p.x, half), z: num(p.z, half), y: num(p.y) })
const validPoint = (p) => Number.isFinite(p.x) && Number.isFinite(p.z)

// Only these fields may travel from a host to a guest. Never forward the host's raw message.
export function roomSettings({ map, size = DEFAULT_SIZE, coop = false, cash = 4800, difficulty = 1 }) {
  if (!SIZES.includes(size)) throw new Error('请选择有效的战场尺寸。')
  if (typeof coop !== 'boolean') throw new Error('请选择联机模式。')
  if (!Number.isInteger(cash) || cash < 0 || cash > 99999) throw new Error('初始资金应为 0 至 99999 的整数。')
  if (![0, 1, 2].includes(difficulty)) throw new Error('请选择有效的难度。')
  if (map?.i === -1) {
    try {
      map = normalizeMap(map)
    } catch {
      map = null
    }
    if (!map) throw new Error('自定义战区数据无效，请检查地图设置。')
  } else if (!Number.isInteger(map) || !MAPS[map]) throw new Error('请选择有效的地图。')
  return { map, size, coop, cash, difficulty: coop ? difficulty : 1 }
}

// Seats are connections. In co-op both seats issue orders to team zero,
// share one bank and see exactly the same portion of the battlefield.
export class Duel {
  constructor(map, sendToSeat, options = {}) {
    this.send = sendToSeat
    const settings = roomSettings({ ...options, map })
    this.coop = settings.coop
    this.teams = this.coop ? [0, 0] : [0, 1]
    this.drivers = [null, null]
    this.inputs = [null, null]
    this.finished = false
    this.frames = 0
    this.orders = [0, 0]
    this.changes = [[], []]
    this.dead = [[], []]
    const w = survey(typeof settings.map === 'number' ? MAPS[settings.map] : settings.map, settings.size)
    w.forest = plantForest(null, w.heightAt, w.clearance, w.m.seed, w.m.biome, w)
    this.g = new Match(w, (type, data) => this.event(type, data), settings.difficulty, true, {
      cash: settings.cash,
      coop: this.coop,
      fog: true,
    })
    this.g.fog = true
    this.g.running = true
  }
  notify(team, message) {
    this.teams.forEach((side, seat) => {
      if (side === team) this.send(seat, message)
    })
  }
  event(type, o) {
    if (type === 'note' && !o.includes('补给站')) this.notify(this.g.side, { type: 'note', message: o })
    if (type === 'mission') this.notify(o.team, { type: 'note', message: o.text })
    if (type === 'hit') {
      const seat = this.drivers.indexOf(o.u)
      if (seat !== -1 && visibleTo(this.g, this.teams[seat], o)) this.send(seat, { type: 'hit' })
    }
    if (type === 'intercept') {
      for (const team of new Set(this.teams)) {
        // A hidden defence can repel the raid without exposing its location.
        const from = team !== o.team || visibleTo(this.g, team, o.from) ? o.from : null
        this.changes[team].push([type, { ...o, from }])
      }
      return
    }
    if (type === 'raid' || type === 'bomb' || type === 'airlift' || type === 'scan') {
      // Both sides hear the raid warning. A scout's location is private.
      for (const team of new Set(this.teams)) {
        if (type === 'scan' && team !== o.team) continue
        if (type === 'airlift' && team !== o.team && !visibleTo(this.g, team, { x: o.x, z: o.z })) continue
        this.changes[team].push([type, { ...o }])
      }
      return
    }
    if (type === 'launch' || type === 'detonate') {
      // Both players see the missile, never unit references or the hit list.
      const { id, team, from, x, y, z, flight, radius, launchedAt } = o
      const payload = {
        id,
        team,
        from: { x: from.x, y: from.y, z: from.z },
        x,
        y,
        z,
        flight,
        radius,
        launchedAt,
      }
      for (const changes of this.changes) changes.push([type, payload])
      return
    }
    if (type === 'impact' && o.strategic) return
    if (!['fire', 'impact', 'destroy', 'collapse'].includes(type)) return
    for (let team = 0; team < (this.coop ? 1 : 2); team++) {
      // Absence from a snapshot only means "not in view". Confirm a death
      // explicitly, and only if this team could see it at the time.
      if (!visibleTo(this.g, team, o)) continue
      if (type === 'destroy') this.dead[team].push(o.id)
      else if (type === 'collapse') this.changes[team].push([type, o.id])
      else if (visibleTo(this.g, team, o.u)) {
        this.changes[team].push([type, o.serial, o.u.id, o.x, o.y, o.z, o.t, o.u.kind, !!o.empowered, o.u.team])
      }
    }
  }
  enemy(team, id) {
    const g = this.g
    return g.units.find((u) => u.id === id && u.team !== team && u.hp > 0 && visibleTo(g, team, u))
  }
  input(seat, m) {
    const g = this.g,
      team = this.teams[seat]
    if (this.finished || team === undefined) return
    const partner = this.coop ? this.drivers[1 - seat] : null
    const own = (id) => g.units.find((u) => u.team === team && u.id === id && u.hp > 0 && !u.def.building)
    if (m.op === 'drive') {
      const candidate = own(m.id)
      if (candidate && candidate === partner) {
        this.send(seat, { type: 'busy', id: candidate.id })
        return
      }
      const u = candidate?.def.foot && candidate.alt > 0 ? null : candidate
      if (u && this.drivers[seat] !== u) {
        if (!u.enterId) u.path = []
        u.target = null
        u.hold = false
        u.capture = null
        u.repairing = 0
        u.attackCoverId = 0
      }
      this.drivers[seat] = u || null
      this.inputs[seat] = u
        ? { ...m, at: g.time, tap: m.tap ? m : this.inputs[seat]?.id === m.id ? this.inputs[seat].tap : null }
        : null
      return
    }
    if ((this.orders[seat] += 1) > 18) return
    g.side = team
    g.updateEconomy()
    try {
      if (m.op === 'raid' || m.op === 'scan') {
        const error = callAir(g, m.op, { x: m.x, z: m.z }, m.axis)
        if (error) this.send(seat, { type: 'note', message: error })
      } else if (m.op === 'strike') {
        const error = launchStrike(g, { x: m.x, z: m.z })
        if (error) this.send(seat, { type: 'note', message: error })
      } else if (m.op === 'drop' && validPoint(m)) g.drop(pos(m, g.half))
      else if (['skill', 'order', 'enter', 'leave', 'bombard'].includes(m.op) && Array.isArray(m.ids)) {
        const list = [
          ...new Set(
            m.ids
              .slice(0, g.units.length)
              .map(own)
              .filter((u) => u && u !== partner),
          ),
        ]
        if (!list.length) return
        if (m.op === 'bombard' || m.op === 'enter' || m.op === 'leave') {
          const cover = g.covers.find((c) => c.id === m.cover)
          if (m.op === 'bombard') {
            if (cover) g.attackCover(list, cover)
            return
          }
          const troops = list.filter((u) => u.def.foot && u.alt === 0)
          if (!troops.length) return
          if (m.op === 'leave') g.leave(troops)
          else if (cover) g.enter(troops, cover)
          return
        }
        if (m.op === 'skill') {
          const troops = list.filter((u) => u.def.foot)
          if (troops.length) g.skill(troops)
          return
        }
        if (m.mode === 'capture') {
          const node = g.nodes.find((n) => n.id === m.node)
          const ground = list.filter((u) => !u.def.air)
          if (node && ground.length) g.order(ground, node, null, 'capture')
          return
        }
        if (!['attack', 'move', 'hold'].includes(m.mode)) return
        const enemy = this.enemy(team, m.enemy)
        if (m.enemy != null && !enemy) return
        if (!enemy && m.mode !== 'hold' && !validPoint(m)) return
        g.order(list, m.mode === 'hold' ? null : enemy || pos(m, g.half), enemy, m.mode)
      } else if (m.op === 'cancel' && Number.isInteger(m.index) && m.index >= 0 && m.index < g.queue.length)
        g.cancel(m.index)
      else if (typeof m.kind === 'string' && Object.hasOwn(TYPES, m.kind) && TYPES[m.kind].cost) {
        if (m.op === 'buy' && !TYPES[m.kind].building) g.buy(m.kind)
        if (m.op === 'build' && TYPES[m.kind].building && validPoint(m)) g.build(m.kind, pos(m, g.half))
      }
    } finally {
      g.side = 0
      g.updateEconomy()
    }
  }
  pilot(u, dt) {
    const m = this.inputs[this.drivers.indexOf(u)],
      g = this.g
    if (u.def.foot && u.alt > 0) return
    if (!m || g.time - m.at > 0.45) {
      if (u.def.foot) g.walk(u, dt, 0, 0, u.yaw, u.pitch, false)
      else g.adjust(u, dt, 0, 0)
      return
    }
    const look = num(m.look, Math.PI)
    if (u.def.foot) {
      g.walk(u, dt, num(m.speed, 1), num(m.strafe, 1), look, num(m.pitch, Math.PI / 2), m.sprint === true)
    } else {
      const steer = clamp(num(m.steer, 1) + (u.def.air ? wrap(look - u.yaw) * 3 : 0), -1, 1)
      g.adjust(u, dt, clamp(num(m.speed), -0.56, 1) * u.def.speed, steer, num(m.climb, 1))
      u.aim = turn(u.aim, look, dt * 4.6)
    }
    const shot = m.tap || m
    m.tap = null
    if (u.def.damage && shot.fire && u.cd <= 0) {
      m.fire = false
      const target = this.enemy(u.team, shot.enemy)
      if (!target && (shot.enemy != null || !validPoint(shot))) return
      const p = target || pos(shot, g.half)
      if (!target && !Number.isFinite(shot.y)) p.y = g.w.heightAt(p.x, p.z)
      if (!target && Number.isInteger(shot.coverId) && shot.coverId > 0) {
        const cover = g.covers.find((c) => c.id === shot.coverId)
        // A wall contact may sit anywhere on the footprint. A reported ID
        // alone must never redirect a shot to an unrelated structure.
        if (
          cover?.hp > 0 &&
          visibleTo(g, u.team, cover) &&
          Math.abs(p.x - cover.x) <= cover.w / 2 + 0.25 &&
          Math.abs(p.z - cover.z) <= cover.d / 2 + 0.25 &&
          p.y >= cover.y - 0.25 &&
          p.y <= cover.y + cover.h + 0.25
        ) {
          p.coverId = cover.id
        }
      }
      if (dist(u, p) > 0.1) g.fire(u, p, target, true)
    }
  }
  snapshot(team) {
    const g = this.g
    const visible = g.units.filter((u) => visibleTo(g, team, u))
    const units = visible.map((u) => [
      u.id,
      u.kind,
      u.team,
      short(u.x),
      short(u.y),
      short(u.z),
      short(u.yaw),
      short(u.aim),
      short(u.speed),
      short(u.alt),
      short(u.roll),
      short(u.pitch),
      Math.ceil(u.hp),
      short(u.work),
      short(u.cd),
      short(u.flash),
      short(u.kick),
      u.team === team ? u.path.at(-1) || null : null,
      u.capture || null,
      u.repairing && visible.some((v) => v.id === u.repairing) ? u.repairing : 0,
      short(u.skillCD || 0),
      short(u.skillTime || 0),
      short(u.cargo || 0),
      u.mining || null,
      u.mineId ?? null,
      u.coverId || 0,
      u.team === team ? u.enterId || 0 : 0,
      u.team === team ? u.attackCoverId || 0 : 0,
    ])
    return {
      type: 'state',
      units,
      nodes: g.nodes.map((n) => [n.owner, short(n.control), !!n.contested]),
      mines: g.mines.map((m) => (visibleTo(g, team, m) ? [short(m.ore), short(m.regen)] : null)),
      covers: g.covers.map((c) => (visibleTo(g, team, c) ? c.hp : null)),
      changes: this.changes[team],
      dead: this.dead[team],
      bank: g.banks[team],
      wave: g.wave,
      waveIn: short(g.waveIn),
      time: short(g.time),
      result: g.finished ? (team ? (g.finished === 'win' ? 'lost' : 'win') : g.finished) : null,
    }
  }
  tick(dt) {
    if (this.finished) return
    const g = this.g
    g.tick(dt, this.drivers, (u, s) => this.pilot(u, s))
    this.frames++
    if (this.frames % 30 === 0) this.orders.fill(0)
    if (this.frames % 2 && this.frames > 1 && !g.finished) return
    for (const seat of [0, 1]) {
      if (this.drivers[seat]?.hp <= 0) this.drivers[seat] = this.inputs[seat] = null
    }
    const shared = this.coop && this.snapshot(0)
    this.teams.forEach((team, seat) => {
      const state = shared || this.snapshot(team)
      this.send(seat, { ...state, partnerId: this.coop ? this.drivers[1 - seat]?.id || 0 : 0 })
    })
    this.changes = [[], []]
    this.dead = [[], []]
    this.finished = !!g.finished
  }
}
