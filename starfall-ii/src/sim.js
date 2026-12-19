import {
  HEROES as H,
  IDS,
  SHOP,
  buildFor,
  CAMP,
  LANES,
  TOWERS,
  BASE,
  names,
  clamp,
  buffNames,
} from './data.js'
import { point as pt, d, face, dir, vec, move, path, clear, along } from './nav.js'
import { Tactics, detour } from './tactics.js'
export const track = LANES.map((nodes) => {
  let segs = [],
    length = 0
  for (let i = 1; i < nodes.length; i++) {
    let a = pt(...nodes[i - 1]),
      b = pt(...nodes[i]),
      v = vec(a, b),
      len = d(a, b)
    segs.push({ a, b, len, v, t: length })
    length += len
  }
  return {
    length,
    at(t, side = 0) {
      t = clamp(t, 0, length)
      let s = segs.find((s) => s.t + s.len >= t) || segs.at(-1)
      let p = along(s.a, s.v, t - s.t)
      return pt(p.x - s.v.z * side, p.z + s.v.x * side)
    },
    near(p) {
      let best = Infinity,
        res = 0
      for (let { a, v, len, t } of segs) {
        let dot = clamp((p.x - a.x) * v.x + (p.z - a.z) * v.z, 0, len),
          dist = d(p, along(a, v, dot))
        if (dist < best) {
          best = dist
          res = t + dot
        }
      }
      return res
    },
  }
})
const stat = {
  tower: [3050, 158, 9.9, 1, 1.55, 4.9],
  core: [5200, 181, 10.8, 0.92, 2.35, 5.3],
  soldier: [410, 37, 1.65, 1.08, 0.48, 1.52],
  caster: [286, 45, 6, 1.36, 0.42, 1.65],
  siege: [720, 73, 6.8, 1.4, 0.62, 1.95],
  golem: [1170, 66, 2.4, 1.35, 0.86, 2.6],
  wolf: [840, 60, 2.2, 1, 0.69, 2],
  dragon: [4560, 135, 6, 1.1, 1.5, 4.2],
  titan: [4930, 142, 4, 1.22, 1.65, 4.4],
}
const alive = (u) => u && u.hp > 0
const friend = (a, b) => a.team === b.team
const inRange = (a, b, n = a.range) => d(a, b) < n + b.r
export const targetable = (a, b) => alive(b) && !friend(a, b) && !(b.locked || b.invul > 0)
export function unit(id, team, kind, x, z) {
  const hero = !!H[kind],
    structure = ['tower', 'core'].includes(kind),
    neutral = team === 2,
    creep = !hero && !structure && !neutral
  const h = H[kind]
  let [max, atk, range, period, r, top] = hero ? [h.hp, h.atk, h.range, h.period, 0.62, 2.83] : stat[kind]
  return {
    id,
    kind,
    name: hero ? h.name : names[kind],
    team,
    x,
    z,
    start: pt(x, z),
    angle: team === 1 ? -0.785 : 2.356,
    hero,
    structure,
    neutral,
    creep,
    max,
    hp: max,
    atk,
    range,
    period,
    r,
    top,
    speed: h?.speed ?? (neutral ? 3.8 : 4.35),
    invul: 0,
    stun: 0,
    slow: 0,
    shield: 0,
    shieldTime: 0,
    boost: 0,
    rage: 0,
    cd: [0, 0, 0],
    attack: 0,
    pose: 'Idle',
    anim: 0,
    seq: 0,
    think: 0,
    lv: 1,
    xp: 0,
    required: 180,
    gold: 340,
    kills: 0,
    deaths: 0,
    assists: 0,
    bag: [],
    armor: 0,
    amp: 0,
    haste: 0,
    drain: 0,
    crit: 0,
    regen: 0,
    cdr: 0,
    recall: 0,
    heal: 0,
    dead: 0,
    respawn: 0,
    hit: 0,
    focus: null,
    aggro: 0,
    helpers: new Map(),
    vx: 0,
    vz: 0,
    run: false,
    route: [],
    repath: 0,
  }
}
const timers = [
  'attack',
  'anim',
  'think',
  'invul',
  'stun',
  'slow',
  'boost',
  'rage',
  'heal',
  'aggro',
  'hit',
  'repath',
]
const blue = '#45ddff',
  red = '#ff4a64'

// Minions give way to all heroes. AI teammates also give way to human
// players so a bot following the wave cannot transfer a shove to the player.
function yieldsTo(u, h) {
  return h.hero && (u.creep || (u.bot && !h.bot && friend(u, h)))
}

// Work in angles relative to the requested heading so adjacent blockers
// can be passed as a single continuous obstacle.
function steerAroundHeroes(u, heading, heroes, buildings) {
  let lo = 0,
    hi = 0,
    arcs
  function consider(b, margin) {
    const dx = b.x - u.x,
      dz = b.z - u.z
    const r = u.r + b.r + margin,
      distance2 = dx * dx + dz * dz
    if (distance2 > (r + 1.85) ** 2 || distance2 < 1e-10) return
    const ahead = dx * heading.x + dz * heading.z
    const cross = dx * heading.z - dz * heading.x
    const center = Math.atan2(cross, ahead)
    const width = Math.asin(Math.min(1, r / Math.sqrt(distance2)))
    const left = center - width,
      right = center + width
    arcs ??= []
    arcs.push([left, right])
    if (left < 0 && right > 0) {
      lo = Math.min(lo, left)
      hi = Math.max(hi, right)
    }
  }
  for (const h of heroes) if (alive(h) && yieldsTo(u, h) && h !== u.focus) consider(h, u.creep ? 0.29 : 0.35)
  if (!u.creep && !arcs) return null
  // Resolve towers and heroes from the *same* heading. Sequential steering
  // can alternate sides every frame when a hero stands next to a tower.
  for (const b of buildings) if (alive(b) && b !== u.focus) consider(b, 0.25)
  if (!hi) {
    u.passSide = 0
    return heading
  }
  // Merge all touching arcs that block straight travel.
  let changed
  do {
    changed = false
    for (const [left, right] of arcs) {
      if (right <= lo || left >= hi) continue
      if (left < lo) {
        lo = left
        changed = true
      }
      if (right > hi) {
        hi = right
        changed = true
      }
    }
  } while (changed)
  const angle = Math.atan2(heading.x, heading.z)
  const preferred = u.passSide || Math.sign(u.side) * (u.team ? 1 : -1) || (u.id % 2 ? 1 : -1)
  function cost(turn) {
    const p = along(u, dir(angle + turn), 1.55)
    const probe = { bridge: u.bridge }
    move(probe, p.x, p.z)
    // Commit to the chosen side until clear, unless it leads into terrain.
    const wall = d(probe, p)
    return Math.abs(turn) + 8 * wall + (Math.sign(turn) === preferred ? 0 : u.passSide ? 2.75 : 0.03)
  }
  const turn = cost(lo) <= cost(hi) ? lo : hi
  u.passSide = Math.sign(turn)
  return dir(angle + turn)
}

// Correct residual overlap on the yielding unit alone, even when a hero moves into
// it between AI decisions or a wave spawns on the hero's exact position.
function yieldToHeroes(u, heroes) {
  for (const h of heroes) {
    if (!alive(h) || !yieldsTo(u, h)) continue
    const dx = u.x - h.x,
      dz = u.z - h.z,
      r = u.r + h.r + (u.creep && friend(u,h) ? .19 : 0)
    const dist2 = dx * dx + dz * dz
    if (dist2 >= r * r) continue
    const dist = Math.sqrt(dist2)
    const v = dist ? pt(dx / dist, dz / dist) : dir(u.angle + Math.PI / 2)
    move(u, h.x + v.x * r, h.z + v.z * r)
  }
}

export class Match {
  constructor(id = 'sun', difficulty = 1, emit = () => {}, seed = 13070, bridge = false, seats = null) {
    this.bridge = bridge
    this.networked = !!seats
    this.redCall=null;this.redSignalAt=0
    this.shrines = bridge
      ? [
          [-10, 0],
          [10, 0],
          [-21, 31],
          [21, -31],
        ].map(([x, z]) => ({ x, z, cd: 0 }))
      : []
    this.call = null
    this.signalAt = 0
    this.seed = seed
    this.emit = emit
    this.difficulty = difficulty
    this.t = 0
    this.next = 0
    this.units = []
    this.heroes = []
    this.buildings = []
    this.camps = []
    this.cores = []
    this.score = [0, 0]
    this.jobs = []
    this.winner = null
    this.wave = 0
    this.nextWave = 0.7
    this.buffs = [
      [0, 0],
      [0, 0],
    ]
    this.input = { x: 0, z: 0, fire: false, aim: null }
    this.autoplay = false
    this.shots = []
    this.n = 0
    let lineup = [id, ...IDS.filter((k) => k !== id)],
      foes = IDS.filter((k) => k !== id)
    for (let team = 0; team < 2; team++) {
      let s = team ? -1 : 1
      const teamSeats=seats?.slice(team*5,team*5+5)
      const spare=IDS.filter(k=>!teamSeats?.some(p=>p?.hero===k))
      let core = this.add(team, 'core', ...BASE[team])
      this.buildings.push(core)
      this.cores.push(core)
      TOWERS.forEach((pair, l) =>
        pair.forEach(([x, z], i) => {
          if (bridge && l !== 1) return
          let u = this.add(team, 'tower', s * x, s * z)
          u.lane = team ? 2 - l : l
          u.outer = !!i
          this.buildings.push(u)
        }),
      )
      for (let j = 0; j < 5; j++) {
        const lane = bridge ? 1 : [1, 0, 2, 0, 2][j],
          a = s * [0, 1.08, -1.08, 0.56, -0.56][j] + Math.PI * 0.75
        let u = this.add(
          team,
          seats ? (teamSeats[j]?.hero ?? spare.shift()) : team ? foes[j] : lineup[j],
          s * (-40 + Math.sin(a) * 4.7),
          s * (40 + Math.cos(a) * 4.7),
        )
        u.lane = lane
        u.side = bridge ? [0, 4, -4, 2, -2][j] : j === 0 ? 0 : j > 2 ? 1.4 : -1.4
        u.angle = a + (team ? Math.PI : 0)
        if (bridge) {
          u.lv = 3
          u.atk += 20
          u.hp = u.max += 228
          u.gold = 800
        }
        u.bot = seats ? !teamSeats[j] : team === 1 || j !== 0
        if(seats && !u.bot){
          u.input={x:0,z:0,aim:null,fire:false}
          u.nick=teamSeats[j].name
        }
        u.greed = this.rand()
        u.think = 0.1 * this.rand()
        if (team === 1 && !seats) {
          let f = [0.78, 1, 1.19][difficulty]
          u.atk *= f
          u.max = u.hp = Math.round(u.max * f)
        }
        this.heroes.push(u)
      }
    }
    this.me = this.heroes[0]
    this.tactics = new Tactics(this, track, targetable)
    for (let [x, z, k] of bridge ? [] : CAMP) {
      let u = this.add(2, k, x, z)
      u.boss = ['dragon', 'titan'].includes(k)
      this.camps.push(u)
    }
    this.locks()
  }
  rand() {
    this.seed = (Math.imul(1664525, this.seed) + 1013904223) >>> 0
    return this.seed / 4294967296
  }
  add(t, k, x, z) {
    let u = unit(++this.next, t, k, x, z)
    u.bridge = this.bridge
    this.units.push(u)
    return u
  }
  event(type, data = {}) {
    this.emit({ type, ...data })
  }
  hint(msg,u=this.me) {
    this.event('hint', { msg, to:u.id })
  }
  fx(kind, p, color, r = 1, duration = 0.4, angle = 0, height = 1, extra = {}) {
    this.event('fx', { kind, x: p.x, z: p.z, color, r, duration, angle, height, ...extra })
  }
  later(delay, work) {
    this.jobs.push({ when: this.t + delay, work })
  }
  pose(u, pose, t) {
    u.pose = pose
    u.anim = t
    u.seq++
  }
  locks() {
    for (let team = 0; team < 2; team++) {
      let towers = this.buildings.filter((u) => u.team === team && u.kind === 'tower' && alive(u))
      for (let u of towers) u.locked = !u.outer && towers.some((v) => v.outer && u.lane === v.lane)
      this.buildings.find((u) => u.team === team && u.kind === 'core').locked = (
        this.bridge ? [1] : [0, 1, 2]
      ).every((l) => towers.some((v) => v.lane === l))
    }
  }
  waveSpawn() {
    this.wave++
    this.nextWave = this.t + (this.bridge ? 10 : 16)
    let power = 1 + Math.min(this.t / 490, 1.7)
    for (let team = 0; team < 2; team++)
      for (let l = 0; l < 3; l++) {
        if (this.bridge && l !== 1) continue
        let types = ['soldier', 'soldier', 'caster']
        if (this.bridge || this.wave % 3 === 0 || this.t > 220) types.push('siege')
        for (let j = 0; j < types.length; j++) {
          let tr = track[l],
            s = team ? -1 : 1,
            start = team ? tr.length : 0
          let off = [-1.06, 1.06, -.48, .48][j],
            p = tr.at(start + s * [5.6, 5.6, 4, 2.3][j], off)
          let u = this.add(team, types[j], p.x, p.z)
          if (this.bridge) {
            u.max *= 1.45
            u.atk *= 1.4
          }
          u.lane = l
          u.side = off
          if (!this.bridge && u.kind === 'siege' && this.t > 240) {
            u.max *= 2.2
            u.atk *= 1.65
          }
          u.atk *= power
          u.hp = u.max = Math.round(u.max * power)
        }
      }
    if (!this.bridge && this.t > 240 && !this.siege) {
      this.siege = true
      this.event('banner', { title: '攻城号角', sub: '双方攻城车的生命与攻击大幅提升' })
    }
    if (this.wave === 1)
      this.event('banner', {
        title: '全军出击',
        sub: this.bridge ? '击破星核或率先击败 35 名敌军英雄' : '沿兵线摧毁防御塔，击破敌方星核',
      })
  }
  buy(i, u = this.me) {
    let it = SHOP[i]
    if (!it || u.bag.includes(i) || u.bag.length >= 6 || it[2] > u.gold) return false
    u.gold -= it[2]
    u.bag.push(i)
    for (let [k, v] of Object.entries(it[3])) {
      if (k === 'hp') {
        u.max += v
        if (alive(u)) u.hp += v
      } else u[k] += v
    }
    if (!u.bot) this.event('purchase', {to:u.id, msg: '获得 ' + it[0] })
    return true
  }
  sell(i,u=this.me) {
    let j = u.bag.indexOf(i)
    if (j === -1) return
    u.bag.splice(j, 1)
    u.gold += Math.floor(SHOP[i][2] * 0.7)
    for (let [k, v] of Object.entries(SHOP[i][3]))
      if (k === 'hp') {
        u.max -= v
        u.hp = Math.min(u.hp, u.max)
      } else u[k] -= v
    this.hint('已出售 ' + SHOP[i][0],u)
  }
  gain(u, xp, gold) {
    if (!alive(u)) return
    u.gold += gold
    if (gold >= 15 && !u.bot) this.event('label', { to:u.id, u, text: '＋' + gold + ' 金', color: '#ffdc70' })
    if (u.lv >= 12) return
    u.xp += xp
    if (u.xp >= u.required) {
      u.xp -= u.required
      u.lv++
      u.required += 64
      u.max += 114
      u.hp += 114
      u.atk += 10
      u.haste += 0.021
      this.fx('pillar', u, '#ffe480', 1.5, 0.65, 0, 4)
      if (!u.bot)
        this.event('level', { to:u.id,u, msg: '升至 ' + u.lv + ' 级' + (u.lv === 3 ? '  ·  终极技能已解锁' : '') })
    }
  }
  hit(a, b, amt, opt = {}) {
    if (this.winner != null || !targetable(a, b)) return
    if (b.structure) {
      if (opt.skill) amt *= 0.36
      if (a.kind === 'siege') amt *= 1.75
      if (!this.units.some((c) => c.creep && alive(c) && friend(a, c) && inRange(b, c, b.range + 1)))
        amt *= 0.18
    }
    if (a.team !== 2 && this.buffs[a.team][0] > 0) amt *= 1.25
    if (b.team !== 2 && this.buffs[b.team][1] > 0) amt *= 0.8
    amt *= 1 - b.armor
    if (opt.skill) amt *= 1 + a.amp
    amt = Math.max(1, Math.round(amt))
    if (a.hero) {
      b.helpers.set(a, this.t)
      if (alive(a)) a.hp = Math.min(a.max, a.hp + amt * a.drain * (opt.skill ? 0.36 : 1))
    }
    if (!b.structure) {
      if (opt.stun && !b.boss) b.stun = Math.max(b.stun, opt.stun)
      if (opt.slow) b.slow = Math.max(b.slow, opt.slow)
    }
    if (b.shield > 0) {
      let absorb = Math.min(amt, b.shield)
      b.shield -= absorb
      amt -= absorb
    }
    b.hp = Math.max(0, b.hp - amt)
    b.hit = 0.12
    if (b.neutral) {
      b.focus = a
      b.aggro = 5
    }
    if (b.recall > 0) {
      b.recall = 0
      if (b.hero&&!b.bot) this.hint('受到攻击，回城中断',b)
    }
    if (a.hero && b.hero) {
      for (let u of this.buildings)
        if (alive(u) && friend(u, b) && inRange(u, a)) {
          u.focus = a
          u.aggro = 2.3
        }
    }
    if ((a.hero&&!a.bot)||(b.hero&&!b.bot)||opt.crit)
      this.event('damage', { a, b, amt, crit: opt.crit, skill: opt.skill })
    if (b.hp <= 0) this.kill(a, b)
  }
  kill(a, b) {
    this.pose(b, 'Die', 1.1)
    b.run = false
    b.dead = 0
    b.focus = null
    b.shield = 0
    if (b.structure) {
      this.locks()
      this.fx('pillar', b, b.team ? red : blue, 3, 1, 0, 8)
      this.event('banner', {
        title: (b.team ? '敌方' : '我方') + (b.kind === 'core' ? '星核破碎' : '防御塔已被摧毁'),
        sub: b.team ? '全队获得 120 金币' : '注意防守',
        bad: !b.team,
      })
      for (let h of this.heroes) if (h.team !== b.team) h.gold += 120
      if (b.kind === 'core' && this.winner == null) {
        this.winner = a.team
        this.event('over', { winner: this.winner })
      }
    } else if (b.hero) {
      b.respawn = 6 + b.lv * 1.13 + Math.min(6, this.t / 60)
      b.deaths++
      let assists = [...b.helpers.keys()]
        .filter((h) => this.t - b.helpers.get(h) < 7 && h.team !== b.team)
        .sort((u, v) => b.helpers.get(v) - b.helpers.get(u))
      let slayer = a.hero ? a : assists[0] || a
      if (slayer.team !== 2) this.score[slayer.team]++
      if (this.bridge && this.score[slayer.team] >= 35 && this.winner == null) {
        this.winner = slayer.team
        this.event('over', { winner: this.winner })
      }
      if (slayer.hero) {
        slayer.kills++
        this.gain(slayer, 164, 218)
      }
      for (let h of assists)
        if (h !== slayer) {
          h.assists++
          this.gain(h, 95, 97)
        }
      this.event('kill', { a: slayer, b })
    } else if (b.neutral) {
      b.respawn = b.boss ? 90 : 34
      if (a.hero && alive(a)) {
        this.gain(a, b.boss ? 380 : 156, b.boss ? 380 : 125)
        a.hp = Math.min(a.max, a.hp + 0.18 * a.max)
      }
      if (b.boss) {
        let k = b.kind === 'dragon' ? 0 : 1
        this.buffs[a.team][k] = 65
        for (let u of this.heroes) if (friend(a, u)) u.gold += 110
        this.event('banner', {
          title: (a.team ? '敌方' : '我方') + '获得' + buffNames[k],
          sub: k ? '全队减伤 20% · 持续 65 秒' : '全队伤害提高 25% · 持续 65 秒',
          bad: !!a.team,
        })
      }
    } else {
      for (let u of this.heroes)
        if (friend(u, a) && d(u, b) < 15) this.gain(u, b.kind === 'siege' ? 98 : 57, u === a ? 58 : 32)
    }
    b.helpers.clear()
    this.event('death', { u: b })
  }
  restart(u) {
    u.hp = u.max
    u.dead = 0
    u.stun = u.slow = u.attack = u.anim = u.boost = u.rage = u.recall = u.aggro = 0
    u.focus = null
    u.route = []
    u.retreat = false
    u.job = u.task = u.mark = u.intent = u.bypass = u.steerSample = u.destination = null
    u.passSide = u.think = u.repath = 0
    u.cd.fill(0)
    u.x = u.start.x
    u.z = u.start.z
    u.invul = u.hero ? 1.5 : 0
    u.respawn = 0
    u.seq++
    if (u.hero) this.fx('ring', u, u.team ? red : blue, 2, 0.9)
  }
  shield(u, amt, t) {
    u.shield = Math.max(amt, u.shield)
    u.shieldTime = t
  }
  closest(a, range, opts = {}) {
    let best = Infinity,
      result = null
    for (let b of this.units) {
      if (!targetable(a, b) || (b.neutral && !opts.jungle) || (opts.heroes && !b.hero)) continue
      let dx = b.x - a.x,
        dz = b.z - a.z
      if (dx * dx + dz * dz > (range + b.r) ** 2) continue
      let value = Math.sqrt(dx * dx + dz * dz) - b.r
      if (opts.heroFirst && b.hero) value -= 6
      if (opts.creepFirst && b.creep) value -= 14
      if (opts.structureLast && b.structure) value += 6
      if (opts.aim) value += Math.min(17, d(b, opts.aim)) * 1.7
      if (value < best) {
        best = value
        result = b
      }
    }
    return result
  }
  walk(u, p, speed, dt, nav = false) {
    if (!p) return
    if (nav) {
      if (u.repath <= 0 || !u.goal || d(u.goal, p) > 2.5) {
        u.goal = pt(p.x, p.z)
        u.repath = 0.57
        u.route = path(u, p)
      }
      while (u.route.length && d(u, u.route[0]) < 0.38) u.route.shift()
      // Never pull a moving actor back to an outdated final waypoint.
      if (u.route.length && clear(u,p)) u.route.length = 0
      if (u.route.length) p = u.route[0]
    }
    let l = d(p, u)
    if (l < 0.17) return
    u.angle = face(u, p)
    let n = Math.min(l, speed * dt * (u.slow > 0 ? 0.54 : 1) * (u.boost > 0 ? 1.5 : 1))
    let steer = dir(u.angle)
    const adjusted = (u.creep || u.bot) && steerAroundHeroes(u, steer, this.heroes, this.buildings)
    if (adjusted) {
      steer = adjusted
      u.angle = Math.atan2(steer.x, steer.z)
    } else {
      // Step tangentially around a solid building when the goal lies beyond it.
      for (let tower of this.buildings) {
        if (tower.hp <= 0 || tower === p || Math.abs(tower.x - u.x) > 4 || Math.abs(tower.z - u.z) > 4)
          continue
        let dist = d(tower, u),
          buffer = tower.r + u.r + 0.25
        if (dist > buffer + 0.85) continue
        let dv = vec(u, tower),
          dot = dv.x * steer.x + dv.z * steer.z
        if (dot <= 0 || dist * Math.sqrt(Math.max(0, 1 - dot * dot)) >= buffer) continue
        let cross = steer.z * dv.x - steer.x * dv.z
        let sign = Math.abs(cross) > 0.035 ? Math.sign(cross) : u.side > 0 ? 1 : -1
        let tangent = clamp(buffer / Math.max(0.01, dist), 0, 1),
          straight = Math.sqrt(1 - tangent * tangent)
        steer = pt(dv.x * straight - sign * dv.z * tangent, dv.z * straight + sign * dv.x * tangent)
      }
    }
    let np = along(u, steer, n)
    move(u, np.x, np.z)
    u.run = true
  }
  shoot(a, b) {
    if (a.attack > 0 || (a.hero && a.anim > 0.26 && a.pose !== 'Attack') || !targetable(a, b)) return
    a.angle = face(a, b)
    a.attack = a.period / (1 + a.haste + (a.rage > 0 ? 0.85 : 0))
    this.pose(a, 'Attack', Math.min(a.attack * 0.9, 0.64))
    let color = a.hero ? H[a.kind].color : a.neutral ? '#ffb357' : a.team ? red : blue
    let crit = this.rand() < a.crit,
      amt = a.atk * (crit ? 1.8 : 1)
    let impact = () => {
      if (!alive(b)) return
      this.fx('burst', b, color, a.hero ? 1.15 : 0.61, 0.3, 0, 1, { y: b.top * 0.41 })
      this.hit(a, b, amt, { crit })
    }
    if (a.range < 4.1) {
      this.fx('slash', a, color, a.range * 1.12, 0.32, a.angle, 1, { y: a.hero ? 1 : 0.7 })
      this.later(0.14, () => {
        if (alive(a) && inRange(a, b, a.range + 1.35)) impact()
      })
    } else {
      let t = Math.max(0.14, d(a, b) / (a.structure ? 16 : 22))
      this.fx(
        a.kind === 'frost' || a.kind === 'caster' ? 'arrow' : 'bolt',
        a,
        color,
        a.structure ? 1.7 : a.creep ? 0.76 : 1.24,
        t,
        a.angle,
        1,
        { target: b, y: a.top * 0.63 },
      )
      this.later(t, impact)
    }
    if (a.hero&&!a.bot) this.event('swing', { a, to:a.id })
  }
  aoe(a, p, r, amt, opt = {}) {
    for (let b of this.units)
      if (targetable(a, b) && inRange(p, b, r)) this.hit(a, b, amt, { skill: true, ...opt })
  }
  cast(i, u = this.me, enemy) {
    if (
      !alive(u) ||
      u.stun > 0 ||
      u.cd[i] > 0 ||
      u.anim > 0.67 ||
      (u.anim > 0.31 && ['Skill', 'Cast'].includes(u.pose))
    )
      return false
    let player = !u.bot && !this.autoplay
    if (i === 2 && u.lv < 3) {
      if (player) this.hint('3 级解锁终极技能',u)
      return false
    }
    u.recall = 0
    let k = u.kind,
      h = H[k],
      c = h.color,
      sk = h.skills[i][1],
      p = pt(u.x, u.z)
    let b =
      enemy || this.closest(u, 10, { heroFirst: true, jungle: true, aim: player ? (u.input||this.input).aim : null })
    let target = b || (player && (u.input||this.input).aim) || along(u, dir(u.angle), 6)
    let v = vec(u, target),
      angle = face(u, target),
      q = along(u, v, Math.min(d(u, target), u.range > 5 ? 9.5 : 5))
    let power = u.atk + (u.lv - 1) * 3 + 24
    let fx = (kind, pos, r, t, y = 1, a = angle, extras) => this.fx(kind, pos, c, r, t, a, y, extras)
    let circle = (pos, r, m, opt) => this.aoe(u, pos, r, m * power, opt)
    let dash = (n, vector = v) => {
      let start = pt(u.x, u.z)
      for (let j = 0; j < n; j += 0.3) {
        let m = Math.min(0.3, n - j)
        move(u, u.x + m * vector.x, u.z + m * vector.z)
      }
      fx('lightning', start, 0.95, 0.34, 1, angle, { end: pt(u.x, u.z), y: 1 })
      u.repath = 0
    }
    let strike = (r, n, m, opt) => {
      for (let e of this.units)
        if (targetable(u, e)) {
          let l = clamp((e.x - p.x) * v.x + (e.z - p.z) * v.z, 0, n)
          if (d(along(p, v, l), e) < r + e.r) this.hit(u, e, m * power, { ...opt, skill: true })
        }
    }
    if (sk === 'blades' && (!b || d(u, b) > 6.6)) {
      if (player) this.hint('请靠近目标',u)
      return false
    }
    u.cd[i] = h.skills[i][2] * (1 - u.cdr)
    u.angle = angle
    this.pose(u, i === 2 ? 'Ult' : i === 1 ? 'Skill' : 'Cast', i === 2 ? 1.04 : 0.59)
    this.event('cast', { u, i, c })
    switch (sk) {
      case 'dash': {
        let n = b ? clamp(d(u, b) - 1, 1, 5.5) : 5.5
        dash(n)
        strike(1.65, n + 1.3, 1.88, { slow: 1.4 })
        fx('slash', u, 3.4, 0.41, 1, angle, { y: 1 })
        fx('burst', u, 2, 0.38)
        break
      }
      case 'spin':
        this.shield(u, u.max * 0.19, 3.5)
        for (let j = 0; j < 2; j++)
          this.later(j * 0.34, () => {
            if (!alive(u)) return
            circle(u, 4, 1.17)
            fx('ring', u, 4, 0.41)
            for (let s of [0, Math.PI]) fx('slash', u, 4, 0.42, 1, angle + s, { y: 1, spin: 3 })
          })
        break
      case 'sun':
        fx('ring', q, 4.9, 0.62)
        this.later(0.39, () => {
          fx('pillar', q, 4.8, 0.91, 11)
          fx('burst', q, 5, 0.55)
          for (let e of this.units)
            if (targetable(u, e) && inRange(q, e, 4.9))
              this.hit(u, e, power * (3.35 + (1 - e.hp / e.max) * 2.6), { skill: true, stun: 1.18 })
          this.event('boom', { p: q })
        })
        break
      case 'volley':
        for (let j = -3; j <= 3; j++) {
          let a = angle + j * 0.16
          fx('arrow', p, 1.32, 0.43, 1, a, { end: along(p, dir(a), 11), y: 1.42 })
        }
        for (let e of this.units)
          if (targetable(u, e) && inRange(u, e, 11) && Math.cos(face(u, e) - angle) > 0.82)
            this.hit(u, e, power * 1.96, { skill: true, slow: 2.5 })
        break
      case 'wind':
        dash(4.7, dir(angle + Math.PI))
        u.rage = 4.2
        fx('ring', p, 3, 0.65)
        break
      case 'ice':
        fx('ring', q, 5, 4)
        for (let j = 0; j < 8; j++)
          this.later(0.18 + j * 0.5, () => {
            fx('ice', q, 4.7, 0.84, 2.7, j)
            circle(q, 5, 0.61, { slow: 1.5, stun: j ? 0 : 1.35 })
          })
        break
      case 'bolt': {
        let last = u,
          seen = new Set(),
          next = b
        for (let j = 0; j < 5 && next; j++) {
          let victim = next
          seen.add(victim)
          fx('lightning', last, 1, 0.46, 1, angle, { end: pt(victim.x, victim.z), y: 1.3 })
          this.hit(u, victim, power * (j ? 1.68 : 2.24), { skill: true, slow: 1.2 })
          fx('burst', victim, 1.5, 0.4)
          last = victim
          next = this.units
            .filter((e) => targetable(u, e) && !seen.has(e) && inRange(last, e, 5))
            .sort((a, b) => d(a, last) - d(b, last))[0]
        }
        if (!b) fx('lightning', u, 1, 0.45, 1, angle, { end: q, y: 1 })
        break
      }
      case 'ring':
        this.shield(u, u.max * 0.24, 4)
        circle(p, 4.5, 1.66, { stun: 1.34 })
        fx('ring', p, 4.5, 0.81)
        fx('pillar', p, 4, 0.46, 2.7)
        break
      case 'storm':
        fx('ring', q, 4.7, 2.1)
        for (let j = 0; j < 5; j++)
          this.later(0.2 + j * 0.42, () => {
            let o = along(q, dir(j * 2.4), 1.8)
            fx('lightning', o, 1.48, 0.42, 1, angle, { end: pt(o.x + 0.5, o.z), y: 12, endY: 0 })
            fx('burst', o, 3.5, 0.48)
            circle(q, 4.7, 1.04, { slow: 1, stun: j === 4 ? 1.3 : 0 })
          })
        break
      case 'hammer':
        strike(2, 5.6, 2, { stun: 1.27 })
        fx('slash', p, 4, 0.38)
        fx('ice', along(p, v, 3), 2.8, 0.75, 2.2)
        break
      case 'shield':
        for (let e of this.heroes)
          if (friend(u, e) && alive(e) && inRange(u, e, 5)) {
            this.shield(e, u.max * 0.16, 5)
            e.hp = Math.min(e.max, e.hp + u.max * 0.13)
          }
        fx('ring', p, 5, 0.88)
        break
      case 'quake':
        dash(Math.min(6, d(p, target)))
        this.shield(u, u.max * 0.27, 5)
        fx('burst', u, 5, 0.55)
        fx('ice', u, 5, 1, 3.5)
        fx('ring', u, 5, 1)
        circle(u, 5, 3.15, { stun: 2.1 })
        this.event('boom', { p: u })
        break
      case 'dagger':
        dash(clamp(d(p, target) - 0.75, 0, 5.8))
        circle(u, 2.9, 1.85, { slow: 1.7 })
        for (let a of [-1, 1]) fx('slash', u, 3, 0.46, 1, angle + a, { y: 1, spin: -a * 2.7 })
        break
      case 'moon':
        u.invul = 1.45
        u.boost = 3
        fx('ring', p, 3.9, 1.1)
        circle(p, 4, 1.46)
        fx('burst', p, 3, 0.5)
        break
      case 'blades':
        u.invul = 1.23
        for (let j = 0; j < 5; j++)
          this.later(j * 0.21, () => {
            if (!alive(u)) return
            let pos = along(b, dir(j * 2.4), 1.4)
            move(u, pos.x, pos.z)
            u.angle = face(u, b)
            fx('slash', u, 3.3, 0.34, 1, u.angle, { y: 1, spin: 1 })
            circle(b, 2.75, 1.05)
          })
        break
      case 'bomb':
        fx('bolt', p, 2, 0.33, 1, angle, { end: q, y: 1.5 })
        this.later(0.31, () => {
          fx('burst', q, 3.6, 0.61)
          fx('ring', q, 3.6, 0.51)
          circle(q, 3.6, 2.2, { slow: 1.8 })
        })
        break
      case 'rocket':
        dash(4.8, player ? v : dir(angle + Math.PI))
        fx('ring', p, 3.5, 2.6)
        for (let j = 0; j < 6; j++)
          this.later(0.43 * j, () => {
            fx('pillar', p, 3.4, 0.5, 1.45)
            circle(p, 3.5, 0.44)
          })
        break
      case 'rain':
        fx('ring', q, 5, 3.1)
        for (let j = 0; j < 7; j++)
          this.later(0.19 + j * 0.41, () => {
            let o = along(q, dir(j * 2.4), 2.25)
            fx('bolt', o, 2.4, 0.23, 1, angle, { end: pt(o.x, o.z - 0.2), y: 10, endY: 0 })
            this.later(0.23, () => {
              fx('burst', o, 3.5, 0.45)
              fx('pillar', o, 2.3, 0.38, 4)
              circle(q, 5, 0.69, { slow: 0.85 })
            })
          })
    }
    return true
  }
  order(p, attack = false,u=this.me) {
    if (!alive(u)) return
    u.recall = 0
    u.focus = null
    let b = attack
      ? this.units
          .filter((b) => targetable(u, b) && d(b, p) < b.r + 1.15)
          .sort((a, b) => d(a, p) - d(b, p))[0]
      : null
    if (b) u.focus = b
    u.route = b ? [] : path(u, p)
    u.repath = 0
    this.fx('ring', p, b ? red : blue, 1.1, 0.47)
  }
  rally(u=this.me) {
    if(this.winner!=null||!alive(u))return
    let next=u.team?'redSignalAt':'signalAt'
    if(this.t<this[next]){this.hint('集结冷却中 · '+Math.ceil(this[next]-this.t)+' 秒',u);return}
    let responders=this.heroes.filter(h=>h.team===u.team&&h.bot&&h.hp>h.max*.27)
      .sort((a,b)=>d(u,a)-d(u,b)).slice(0,2)
    if(!responders.length&&!this.networked){this.hint('队友正在恢复，暂时无法集结',u);return}
    this[u.team?'redCall':'call']={x:u.x,z:u.z,responders,until:this.t+13}
    this[next]=this.t+34
    this.hint(responders.length?responders.map(h=>h.name).join('、')+' 正在前来支援':'已向队友发出集结信号',u)
    for(const h of this.heroes)if(h!==u&&h.team===u.team&&!h.bot)this.hint((u.nick||u.name)+' 正在呼叫支援，请看小地图',h)
    this.fx('ring',u,'#f6c153',3.2,1.24)
    this.fx('pillar',u,'#ffeb65',.82,.95,5.3)
  }
  potion(u=this.me) {
    if (alive(u) && u.heal <= 0) {
      u.hp = Math.min(u.max, u.hp + u.max * 0.28)
      u.heal = 35
      this.fx('pillar', u, '#5affae', 1.25, 0.7, 3)
      if (!u.bot) this.hint('回复 28% 生命',u)
    }
  }
  back(u=this.me) {
    if (alive(u)) {
      u.recall = u.recall > 0 ? 0 : 3.5
      u.route = []
      u.focus = null
    }
  }
  human(u, dt) {
    let { x, z, fire, aim } = u.input||this.input
    if (x || z || fire) u.recall = 0
    if (u.recall > 0) {
      u.recall -= dt
      if (u.recall <= 0) {
        u.x = u.start.x
        u.z = u.start.z
        u.invul = 1.5
        this.fx('pillar', u, blue, 1.65, 0.65, 5)
      }
      return
    }
    if (x || z) {
      u.route = []
      u.focus = null
      this.walk(u, pt(u.x + x, u.z + z), u.speed, dt)
    }
    if (u.focus && !targetable(u, u.focus)) {
      u.focus = null
      u.route = []
    }
    if (u.focus) {
      let b = u.focus
      if (inRange(u, b)) this.shoot(u, b)
      else this.walk(u, b, u.speed, dt, true)
    } else {
      while (u.route.length && d(u, u.route[0]) < 0.36) u.route.shift()
      if (u.route.length) this.walk(u, u.route[0], u.speed, dt)
      if (u.attack <= 0 && fire) {
        let b = this.closest(u, u.range, { jungle: true, heroFirst: true, aim })
        if (b) this.shoot(u, b)
        else if (!u.run && u.route.length === 0) {
          let c = this.closest(u, u.range + 5, { jungle: true, heroFirst: true, aim })
          if (c) this.walk(u, c, u.speed, dt)
          else {
            let a = aim ? face(u, aim) : u.angle
            u.angle = a
            this.pose(u, 'Attack', 0.45)
            u.attack = 0.54
            if (u.range < 4) this.fx('slash', u, H[u.kind].color, u.range, 0.32, a, 1, { y: 1 })
            else
              this.fx(u.kind === 'frost' ? 'arrow' : 'bolt', u, H[u.kind].color, 1, 0.39, a, 1, {
                y: 1.4,
                end: along(u, dir(a), u.range),
              })
          }
        }
      }
    }
  }
  thinkBot(u) {
    this.tactics.hero(u)
  }
  bot(u, dt) {
    if (u.think <= 0 || (u.focus && !targetable(u,u.focus))) {
      u.think = 0.18 + this.rand() * 0.12
      const i = buildFor(u.kind).find((i) => !u.bag.includes(i))
      if (i != null) this.buy(i, u)
      this.thinkBot(u)
    }
    const b = u.focus
    if (b && targetable(u,b) && inRange(u,b)) {
      if (b.structure && !this.tactics.screened(u,b) && !this.tactics.finish(u,b)) {
        u.think=0
        return
      }
      this.shoot(u,b)
      if (u.range < 4 && u.anim > .41) return
    }
    if (u.destination && d(u,u.destination) > .38) {
      this.walk(u,detour(this,u,u.destination),u.speed,dt,true)
    }
  }
  ai(u, dt) {
    if (u.structure) {
      if (!targetable(u, u.focus) || !inRange(u, u.focus) || (u.aggro <= 0 && u.focus.hero))
        u.focus = this.closest(u, u.range, { creepFirst: true })
      if (u.focus) this.shoot(u, u.focus)
      return
    }
    if (u.neutral) {
      if (u.aggro <= 0 || !alive(u.focus) || d(u.start, u) > 8 || d(u.start, u.focus) > 13) u.focus = null
      if (u.focus) {
        if (inRange(u, u.focus)) this.shoot(u, u.focus)
        else this.walk(u, u.focus, u.speed, dt)
      } else {
        if (d(u.start, u) > 0.3) this.walk(u, u.start, u.speed, dt)
        u.hp = Math.min(u.max, u.hp + u.max * 0.16 * dt)
      }
      return
    }
    if (u.think <= 0 || (u.focus && !targetable(u,u.focus))) {
      u.think = 0.21 + this.rand() * 0.13
      this.tactics.creep(u)
    }
    if (targetable(u,u.focus) && inRange(u,u.focus)) {
      this.shoot(u,u.focus)
    } else if (u.destination) {
      const goal = detour(this,u,u.destination)
      this.walk(u,goal,u.speed,dt, !u.bridge && !clear(u,goal))
    }
  }
  step(dt) {
    if (this.winner != null) return
    if (this.call?.until <= this.t) this.call = null
    if (this.redCall?.until <= this.t) this.redCall=null
    this.t += dt
    this.n++
    for (let buffs of this.buffs) for (let i = 0; i < 2; i++) buffs[i] = Math.max(0, buffs[i] - dt)
    if (this.t >= this.nextWave) this.waveSpawn()
    for (let pad of this.shrines) {
      if (pad.cd > 0) {
        pad.cd -= dt
        continue
      }
      let collector = this.heroes.find((h) => alive(h) && h.hp < h.max * 0.93 && d(h, pad) < 1.7)
      if (!collector) continue
      pad.cd = 22
      this.fx('pillar', pad, '#58ffbe', 2.3, 0.74, 0, 4.8)
      for (let h of this.heroes)
        if (alive(h) && friend(h, collector) && d(h, pad) < 5.3) {
          h.hp = Math.min(h.max, h.hp + h.max * 0.27)
          this.shield(h, h.max * 0.13, 3)
          if (!h.bot) this.hint('符阵激活 · 恢复生命并获得护盾',h)
        }
    }
    for (let i = this.jobs.length - 1; i >= 0; i--)
      if (this.t >= this.jobs[i].when) {
        let [job] = this.jobs.splice(i, 1)
        job.work()
      }
    this.tactics.update()
    for (let u of this.units) {
      u.run = false
      if (u.hp <= 0) {
        u.dead += dt
        if (u.respawn > 0 && (u.respawn -= dt) <= 0) this.restart(u)
        continue
      }
      for (let k of timers) if (u[k] > 0) u[k] = Math.max(0, u[k] - dt)
      if (u.shield > 0 && (u.shieldTime -= dt) <= 0) u.shield = 0
      if (u.hero) {
        this.gain(u, dt * (this.bridge ? 7 : 3.6), dt * (this.bridge ? 9 : 4.6))
        for (let i = 0; i < 3; i++) u.cd[i] = Math.max(0, u.cd[i] - dt)
        let home = d(u, this.cores[u.team]) < 8
        u.hp = Math.min(u.max, u.hp + dt * (u.regen + (home ? u.max * 0.235 : 3.8)))
      }
      if (u.stun > 0 || u.anim > 0.74) continue
      if (u.hero) {
        if (u.bot || this.autoplay) this.bot(u, dt)
        else this.human(u, dt)
      } else this.ai(u, dt)
    }
    if (this.n % 2 === 0) {
      for (let a of this.units)
        if (alive(a) && !a.structure && !a.neutral) {
          for (let b of this.units) {
            if (a === b || b.hp <= 0 || yieldsTo(a, b) || yieldsTo(b, a)) continue
            const allies = friend(a,b) && !b.structure && (a.creep || (a.bot && b.bot))
            const space = allies ? (a.hero ? .49 : .28) : 0
            let r = a.r + b.r + space
            if (Math.abs(a.x - b.x) > r || Math.abs(a.z - b.z) > r) continue
            let l = d(a, b)
            if (l >= r) continue
            let f = vec(b, a)
            if (!l) f.x = a.id < b.id ? -1 : 1
            let n = (r - l) * (b.structure ? 0.84 : space && l > r-space ? .24 : .36)
            move(a, a.x + f.x * n, a.z + f.z * n)
          }
        }
      this.units = this.units.filter((u) => !u.creep || u.dead < 0.72)
    }
    // Resolve in priority order so the minions see the final hero positions.
    for (const u of this.heroes) if (u.bot && alive(u)) yieldToHeroes(u, this.heroes)
    for (const u of this.units) if (u.creep && alive(u)) yieldToHeroes(u, this.heroes)
  }
}
