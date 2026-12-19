import { clamp, rng } from './terrain.js'
import { mineSites } from './customMaps.js'
import { visibleTo } from './fog.js'
import { advanceAir } from './airOps.js'
import { advanceStrike } from './strike.js'
import {
  coverSites,
  coverDistance,
  enterCover,
  leaveCover,
  resolveCover,
  stepEntry,
  firstCoverHit,
  orderBombard,
  protect,
  hitCovers,
} from './cover.js'
export const DROP_COST = 900,
  DROP_COOLDOWN = 45
export const TASKS = {
  attack: { title: '步兵命中敌军', reward: 200 },
  capture: { title: '步兵夺取补给站', reward: 350 },
  defense: { title: '步兵驻守 12 秒', reward: 450 },
}
export const TYPES = {
  miner: {
    name: '采矿车',
    code: 'HV-60',
    weapon: '自动采集',
    hp: 475,
    speed: 14,
    turn: 1.51,
    r: 2.48,
    h: 3.72,
    cost: 650,
    secs: 7,
    need: 'factory',
    capacity: 600,
  },
  refinery: {
    name: '精炼厂',
    code: 'RF',
    hp: 1120,
    r: 8.67,
    h: 8.5,
    building: true,
    power: 0,
    cost: 950,
    secs: 11,
  },
  rifle: {
    name: '突击兵',
    code: 'INF-01',
    weapon: '突击步枪',
    foot: true,
    hp: 125,
    damage: 12,
    cycle: 0.23,
    range: 44,
    speed: 5.9,
    turn: 4.6,
    r: 0.56,
    h: 1.86,
    cost: 150,
    secs: 3,
    need: 'barracks',
    splash: 0.16,
    skill: '火力压制',
    cooldown: 18,
    duration: 6,
  },
  at: {
    name: '反装甲兵',
    code: 'INF-02',
    weapon: '肩射火箭筒',
    foot: true,
    hp: 110,
    damage: 106,
    cycle: 3.6,
    range: 63,
    speed: 4.9,
    turn: 4.1,
    r: 0.61,
    h: 1.87,
    cost: 380,
    secs: 5,
    need: 'barracks',
    splash: 4,
    skill: '破甲弹',
    cooldown: 22,
    duration: 12,
  },
  engineer: {
    name: '工兵',
    code: 'INF-03',
    weapon: '卡宾枪',
    foot: true,
    hp: 115,
    damage: 10,
    cycle: 0.32,
    range: 34,
    speed: 5.4,
    turn: 4.5,
    r: 0.56,
    h: 1.84,
    cost: 280,
    secs: 4,
    need: 'barracks',
    splash: 0.15,
    skill: '战地抢修',
    cooldown: 26,
    duration: 7,
  },
  barracks: {
    name: '兵营',
    code: 'BR',
    hp: 880,
    r: 7.4,
    h: 5,
    building: true,
    power: -5,
    cost: 550,
    secs: 7,
  },
  bunker: {
    name: '机枪碉堡',
    code: 'MG',
    weapon: '重机枪',
    hp: 980,
    r: 4.4,
    h: 3.8,
    building: true,
    power: -10,
    cost: 650,
    secs: 7,
    damage: 19,
    range: 48,
    cycle: 0.22,
    splash: 0.35,
  },
  sam: {
    name: '防空导弹',
    code: 'SAM',
    weapon: '防空导弹',
    hp: 630,
    r: 4.8,
    h: 6,
    building: true,
    power: -20,
    cost: 950,
    secs: 10,
    damage: 133,
    range: 94,
    cycle: 2.35,
    splash: 5,
  },

  tank: {
    name: '主战坦克',
    code: 'MBT-90',
    weapon: '120 mm 滑膛炮',
    hp: 560,
    damage: 113,
    cycle: 2.35,
    range: 64,
    speed: 12.4,
    turn: 1.44,
    r: 2.45,
    h: 2.9,
    cost: 850,
    secs: 8,
    need: 'factory',
    splash: 5,
  },
  ifv: {
    name: '步战车',
    code: 'LAV-32',
    weapon: '30 mm 机关炮',
    hp: 320,
    damage: 17,
    cycle: 0.28,
    range: 52,
    speed: 19,
    turn: 1.9,
    r: 2.25,
    h: 3,
    cost: 500,
    secs: 5,
    need: 'factory',
    splash: 2,
  },
  rocket: {
    name: '火箭炮车',
    code: 'MRL-6',
    weapon: '220 mm 火箭弹',
    hp: 280,
    damage: 150,
    cycle: 4.2,
    range: 96,
    speed: 11,
    turn: 1.27,
    r: 2.45,
    h: 4,
    cost: 1200,
    secs: 10,
    need: 'factory',
    splash: 11,
  },
  heli: {
    name: '武装直升机',
    code: 'AH-27',
    weapon: '70 mm 火箭弹',
    hp: 355,
    damage: 47,
    cycle: 0.9,
    range: 60,
    speed: 25,
    turn: 1.85,
    r: 3.35,
    h: 3.3,
    air: true,
    cost: 1550,
    secs: 12,
    need: 'airfield',
    splash: 5,
  },
  jet: {
    name: '垂直起降战机',
    code: 'VX-11',
    weapon: '多用途导弹',
    hp: 400,
    damage: 120,
    cycle: 2.25,
    range: 75,
    speed: 52,
    turn: 1.76,
    r: 3.8,
    h: 3.4,
    air: true,
    cost: 2100,
    secs: 15,
    need: 'airfield',
    splash: 8,
  },
  hq: { name: '指挥中心', code: 'HQ', hp: 2350, r: 10, h: 10, building: true, power: 40 },
  factory: {
    name: '战车工厂',
    code: 'AF',
    hp: 1100,
    r: 8.9,
    h: 6,
    building: true,
    power: -20,
    cost: 1200,
    secs: 13,
  },
  airfield: {
    name: '前线机场',
    code: 'AB',
    hp: 1150,
    r: 13.3,
    h: 7,
    building: true,
    power: -25,
    cost: 1800,
    secs: 16,
  },
  power: { name: '发电站', code: 'PP', hp: 680, r: 6.8, h: 8, building: true, power: 60, cost: 600, secs: 7 },
  sentry: {
    name: '防御炮塔',
    code: 'AD',
    weapon: '双联装速射炮',
    hp: 700,
    damage: 33,
    cycle: 0.65,
    range: 62,
    r: 3.5,
    h: 3.7,
    building: true,
    power: -15,
    cost: 700,
    secs: 8,
    splash: 3,
  },
}
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const angle = (a, b) => Math.atan2(a.x - b.x, a.z - b.z)
export const wrap = (x) => Math.atan2(Math.sin(x), Math.cos(x))
export const turn = (from, to, max) => from + clamp(wrap(to - from), -max, max)
export const inside = (v, half = 175) => clamp(v, 4 - half, half - 4)
export const point = (x, z) => ({ x, z })
export const forward = (a, yaw, d) => point(a.x - Math.sin(yaw) * d, a.z - Math.cos(yaw) * d)
// A* over terrain and construction footprints. Collapse straight sections after pathfinding.
class Grid {
  constructor(w, game) {
    this.w = w
    this.game = game
    const radius = Math.floor((game.half - 1) / 3)
    const N = (this.N = radius * 2 + 1)
    this.cell = (x, z) =>
      clamp(Math.round(x / 3) + radius, 0, N - 1) + N * clamp(Math.round(z / 3) + radius, 0, N - 1)
    this.at = (i) => point(((i % N) - radius) * 3, (((i / N) | 0) - radius) * 3)
    const length = N * N
    this.cost = new Float32Array(length)
    this.prev = new Int32Array(length)
    this.score = new Float32Array(length)
    this.f = new Float32Array(length)
    this.index = new Int32Array(length)
    this.open = new Int32Array(length)
  }
  rebuild(units) {
    const { cost: c, w, at, cell, N } = this
    if (this.terrain) c.set(this.terrain)
    else {
      for (let i = 0; i < c.length; i++) {
        const { x, z } = at(i)
        c[i] = w.road(x, z) < 0 ? 0.82 : 1 + Math.abs(w.heightAt(x + 1, z + 1) - w.heightAt(x, z)) * 0.23
      }
      this.terrain = c.slice()
    }
    this.solid = [...w.forest.obstacles, ...units.filter((u) => u.hp > 0 && u.def.building)]
    // Collision queries visit just one bin, including objects straddling its edges.
    this.bins = new Map()
    for (let a of this.solid) {
      const margin = a.r + 5
      for (let j = Math.floor((a.z - margin) / 24); j <= Math.floor((a.z + margin) / 24); j++)
        for (let i = Math.floor((a.x - margin) / 24); i <= Math.floor((a.x + margin) / 24); i++) {
          const key = i + 128 * j
          if (!this.bins.has(key)) this.bins.set(key, [])
          this.bins.get(key).push(a)
        }
      const rad = a.r + 2.65,
        k = Math.ceil(rad / 3) + 1,
        i = cell(a.x, a.z)
      for (let z = -k; z <= k; z++)
        for (let x = -k; x <= k; x++) {
          const j = i + x + z * N,
            d = dist(a, at(j))
          if (d < rad) c[j] = a.def ? Infinity : d < rad - 0.6 ? 45 : 5
        }
    }
    for (const a of this.game.covers) {
      if (a.hp <= 0) continue
      const center = cell(a.x, a.z)
      for (let i = -4; i <= 4; i++)
        for (let j = -4; j <= 4; j++) {
          const index = center + i + N * j
          if (coverDistance(at(index), a) < 2.56) c[index] = Infinity
        }
    }
  }
  nearby(u) {
    return this.bins.get(Math.floor(u.x / 24) + 128 * Math.floor(u.z / 24)) ?? []
  }
  path(u, goal) {
    // Indexed min-heap. Reuse scratch space across formation orders.
    const { cost: c, at, cell, N, prev, score, f, index, open } = this
    const s = cell(u.x, u.z),
      end = cell(goal.x, goal.z),
      target = at(end)
    index.fill(-1)
    let count = 0
    function push(i) {
      let k = index[i]
      if (k < 0) k = count++
      while (k > 0) {
        const parent = (k - 1) >> 1,
          item = open[parent]
        if (f[item] <= f[i]) break
        open[k] = item
        index[item] = k
        k = parent
      }
      open[k] = i
      index[i] = k
    }
    function pop() {
      const first = open[0],
        last = open[--count]
      if (count) {
        let k = 0
        while (2 * k + 1 < count) {
          let next = 2 * k + 1
          if (next + 1 < count && f[open[next + 1]] < f[open[next]]) next++
          const item = open[next]
          if (f[last] <= f[item]) break
          open[k] = item
          index[item] = k
          k = next
        }
        open[k] = last
        index[last] = k
      }
      index[first] = -2
      return first
    }
    let best = s,
      bd = Infinity,
      improved = 0
    score[s] = f[s] = 0
    push(s)
    for (let iter = 0; count && iter < Math.max(4400, N * 64); iter++) {
      const a = pop()
      const d = dist(at(a), target)
      if (d < bd) {
        best = a
        bd = d
        improved = iter
      }
      if (a === end || (c[end] > 10 && (d < 5 || (c[end] === Infinity && bd < 15 && iter - improved > 250)))) break
      for (let j of [a + 1, a - 1, a - N, a + N, a - N + 1, a - N - 1, a + N - 1, a + N + 1]) {
        if (j < 0 || j >= c.length || index[j] === -2 || c[j] === Infinity || Math.abs((a % N) - (j % N)) > 1)
          continue
        const t = score[a] + c[j] * (j % N !== a % N && Math.abs(j - a) > 1 ? 1.414 : 1)
        if (index[j] >= 0 && t >= score[j]) continue
        prev[j] = a
        score[j] = t
        f[j] = t + dist(at(j), target) * 0.35
        push(j)
      }
    }
    const p = []
    for (let i = best, last = -1; i !== s && i >= 0; last = i, i = prev[i])
      if (last < 0 || prev[i] - i !== i - last) p.push(at(i))
    if (c[end] < 10 && best === end && dist(u, goal) > 1.5) p[0] = goal
    return p.reverse()
  }
}
export class Match {
  get money() {
    return this.banks[this.side].money
  }
  set money(value) {
    this.banks[this.side].money = value
  }
  get queue() {
    return this.banks[this.side].queue
  }
  get kills() {
    return this.banks[this.side].kills
  }
  constructor(w, events, difficulty = 1, versus = false, options = {}) {
    this.half = w.half ?? 175
    this.shift = w.shift ?? 0
    this.versus = versus
    this.coop = !!options.coop
    this.cpu = !versus || this.coop
    this.fog = options.fog !== false
    this.side = 0
    const cash = Number.isFinite(options.cash) ? clamp(Math.floor(options.cash), 0, 99999) : 4800
    this.banks = Array.from({ length: 2 }, () => ({
      money: cash,
      mined: 0,
      queue: [],
      kills: 0,
      low: false,
      dropCD: 0,
      strikeCD: 0,
      raidCD: 0,
      scanCD: 0,
      scan: null,
      missions: { attack: 0, capture: 0, defense: 0 },
    }))
    this.w = w
    this.events = events
    this.difficulty = difficulty
    this.units = []
    this.covers =
      options.covers === false
        ? []
        : (w.coverPlots ?? coverSites(w.m, w.road)).map((c) => ({ ...c, y: c.y ?? w.heightAt(c.x, c.z) }))
    for (const c of this.covers) w.forest.clearArea?.(c.x, c.z, c.r + 1.7)
    this.nodes = w.m.sites.map(([x, z], i) => ({
      x,
      z,
      id: 'ABC'[i],
      control: 0,
      owner: -1,
      y: w.heightAt(x, z),
    }))
    this.mines = mineSites(w.m).map(([x, z], id) => ({
      x,
      z,
      y: w.heightAt(x, z),
      id,
      ore: 3600,
      max: 3600,
      regen: 0,
    }))
    for (const m of this.mines) w.forest.clearArea?.(m.x, m.z, 9)
    this.time = 0
    this.seq = 0
    this.serial = 0
    this.wave = 0
    this.running = false
    this.rand = rng(w.m.seed * 89)
    this.waveIn = [112, 80, 52][difficulty]
    this.shots = []
    this.strikes = []
    this.raids = []
    this.grid = new Grid(w, this)
    const shift = this.shift
    const p = w.m.home,
      e = w.m.away
    for (const team of [0, 1]) {
      const x = team ? e : p,
        y = team ? -1 : 1
      this.spawn('hq', team, x - y * 18, (111 + shift) * y)
      this.spawn('factory', team, x + y * 16, (114 + shift) * y)
      this.spawn('power', team, x - y * 17, (132 + shift) * y)
      this.spawn('airfield', team, x + y * 13, (140 + shift) * y)
      this.spawn('sentry', team, x - y * 25, (90 + shift) * y)
      this.spawn('barracks', team, x + y * 30, y * (101 + shift))
      w.forest.clearArea?.(x + y * 30, y * (101 + shift), 8.4)
      if (team && this.cpu) this.spawn('sentry', team, x - 19, -88 - shift)
      this.spawn('refinery', team, x - y * 35, y * (121 + shift))
      this.spawn('miner', team, x - y * 45, y * (113 + shift))
      w.forest.clearArea?.(x - y * 35, y * (121 + shift), 10.5)
      w.forest.clearArea?.(x - y * 45, y * (113 + shift), 4.5)
    }
    const deploy = (team, x, f, t) => {
      const lead = this.spawn('tank', team, x - f * 1.65, (75 + shift) * f, t)
      this.spawn('tank', team, x - f * 12, (81 + shift) * f, t - 0.14)
      this.spawn('tank', team, x + f * 9.1, (82 + shift) * f, t + 0.08)
      this.spawn('ifv', team, x - f * 7, (91 + shift) * f, t - 0.1)
      this.spawn('rocket', team, x + f * 5, (93 + shift) * f, t + 0.1)
      this.spawn('heli', team, x + f * 19, (75 + shift) * f, t + 0.17, 9)
      this.spawn('jet', team, x + f * 13, (140 + shift) * f, t, 1)
      return lead
    }
    this.hero = deploy(0, p, 1, 0)
    if (!this.cpu) this.north = deploy(1, e, -1, Math.PI)
    else {
      for (let [i, k] of ['tank', 'tank', 'ifv', 'rocket', 'heli'].entries())
        this.spawn(k, 1, e - 12 + i * 6, -76 - shift - (i % 2) * 9)
      let flank = w.m.sites[2]
      this.spawn('ifv', 1, flank[0] + 5, flank[1] - 9)
    }
    for (const team of [0, 1]) {
      const f = team ? -1 : 1,
        center = team ? e : p
      for (const [kind, x, z] of [
        ['rifle', 0, 65],
        ['rifle', -4, 68],
        ['at', 4, 68],
        ['engineer', -9, 71],
        ['rifle', 9, 72],
      ]) {
        this.spawn(kind, team, center + x * f, (z + shift) * f)
      }
    }
    this.grid.rebuild(this.units)
    this.updateEconomy()
  }
  spawn(kind, team, x, z, yaw = team ? Math.PI : 0, alt) {
    const def = TYPES[kind],
      id = ++this.seq
    const u = {
      kind,
      team,
      def,
      id,
      x,
      z,
      yaw,
      aim: yaw,
      r: def.r,
      hp: def.hp,
      cd: 0,
      speed: 0,
      path: [],
      alt: alt ?? (def.air ? 15 : 0),
      roll: 0,
      pitch: 0,
      flash: 0,
      kick: 0,
      work: 0,
      skillCD: 0,
      skillTime: 0,
      capture: null,
      repairing: 0,
      coverId: 0,
      enterId: 0,
      attackCoverId: 0,
    }
    u.y = this.w.heightAt(x, z) + u.alt
    if (kind === 'miner') {
      u.cargo = 0
      u.mineId = null
      u.mining = 'waiting'
      u.transfer = 0
    }
    this.units.push(u)
    this.events('spawn', u)
    return u
  }
  updateEconomy() {
    this.owned = this.units.filter((u) => u.team === this.side && u.hp > 0)
    this.mobile = this.owned.filter((u) => !u.def.building)
    this.bases = this.owned.filter((u) => u.def.building)
    this.power = 0
    this.demand = 0
    for (let a of this.bases) {
      const p = a.def.power
      if (p < 0) this.demand -= p
      if (p > 0 && !a.work) this.power += p
    }
    this.low = this.power < this.demand
    this.banks[this.side].low = this.low
    this.income = 20 + this.nodes.filter((n) => n.owner === this.side).length * 25
  }
  canBuild(kind, p) {
    const a = TYPES[kind]
    if (!p || Math.max(Math.abs(p.x), Math.abs(p.z)) > this.half - 1 - a.r) return '超出作战区域'
    if (!this.bases.some((b) => !b.work && !b.def.damage && dist(b, p) < 62)) return '靠近己方基地建造（62 米内）'
    if (
      this.units.some((u) => !u.def.air && dist(u, p) < u.r + a.r + 1) ||
      this.nodes.some((b) => dist(b, p) < a.r + 4)
    )
      return '空间不足，请移至空地'
    for (let o of this.w.forest.obstacles) if (o.r > 1 && dist(o, p) < a.r + o.r) return '岩石阻挡，请移至空地'
    if (this.mines.some((m) => dist(m, p) < a.r + 7)) return '请给矿区留出装载空间'
    if (this.covers.some((c) => c.hp > 0 && coverDistance(p, c) < a.r + 2.5)) return '掩体附近需保留通道'
    let y = this.w.heightAt(p.x, p.z)
    for (let i = 0; i < 8; i++)
      if (Math.abs(this.w.heightAt(p.x + a.r * Math.cos(i * 0.7854), p.z + a.r * Math.sin(i * 0.7854)) - y) > 1.35)
        return '地面坡度过大'
    if (this.money < a.cost) return '资金不足'
    if (this.demand - a.power > this.power && a.power < 0) return '电力不足，请建造发电站'
    return ''
  }
  build(kind, p) {
    const problem = this.canBuild(kind, p)
    if (problem) {
      this.events('note', problem)
      return false
    }
    const a = TYPES[kind]
    this.money -= a.cost
    const u = this.spawn(kind, this.side, p.x, p.z)
    u.work = a.secs
    this.running = true
    this.w.forest.clearArea?.(p.x, p.z, a.r + 1)
    this.grid.rebuild(this.units)
    this.updateEconomy()
    for (let t of this.units)
      if (t.path.length && !t.def.air && !t.enterId) t.path = this.grid.path(t, t.path.at(-1))
    this.events('note', a.name + '  ·  开始建设')
    return true
  }
  buy(kind) {
    const d = TYPES[kind],
      producer = this.bases.find((b) => b.kind === d.need && !b.work)
    if (!producer) return this.events('note', '请先建造' + TYPES[d.need].name)
    if (d.cost > this.money) return this.events('note', '资金不足')
    if (this.mobile.length + this.queue.length >= 32) return this.events('note', '作战单位已达上限')
    if (this.queue.length >= 8) return this.events('note', '生产队列已满')
    this.running = true
    this.money -= d.cost
    this.queue.push({ kind, secs: d.secs, left: d.secs })
    this.events('note', d.name + '  ·  已加入生产队列')
  }
  cancel(i) {
    const [q] = this.queue.splice(i, 1)
    if (q) {
      this.money += TYPES[q.kind].cost
      this.events('note', '生产已取消，资金已退还')
    }
  }
  get bank() {
    return this.banks[this.side]
  }
  task(team, key, value = 1) {
    const b = this.banks[team],
      m = b.missions
    if (m[key] >= 1) return
    m[key] = clamp(value, 0, 1)
    if (m[key] === 1) {
      const task = TASKS[key]
      b.money += task.reward
      this.events('mission', { team, text: '完成任务  ·  ' + task.title + '  +' + task.reward })
    }
  }
  skill(list) {
    const active = list.filter((u) => u.team === this.side && u.def.foot && u.hp > 0 && !u.alt && u.skillCD <= 0)
    if (!active.length) {
      this.events('note', '请选中已落地且技能就绪的士兵')
      return false
    }
    this.running = true
    for (const u of active) this.activate(u)
    this.events(
      'note',
      active.length > 1 ? active.length + ' 名士兵已发动技能' : active[0].def.skill + '  ·  已发动',
    )
    return true
  }
  activate(u) {
    u.skillCD = u.def.cooldown
    u.skillTime = u.def.duration
    if (u.kind === 'at') u.cd = 0
  }
  dropRequirement() {
    if (this.finished) return '对局已结束'
    if (!this.bases.some((b) => b.kind === 'airfield' && !b.work)) return '请先建设机场'
    if (!this.bases.some((b) => b.kind === 'barracks' && !b.work)) return '请先建设兵营'
    if (this.bank.dropCD > 0) return '空降准备中  ·  ' + Math.ceil(this.bank.dropCD) + ' 秒'
    if (this.money < DROP_COST) return '资金不足'
    if (this.mobile.length + this.queue.length > 28) return '空降需要 4 个作战单位名额'
    return ''
  }
  canDrop(p) {
    const error = this.dropRequirement()
    if (error) return error
    if (
      !p ||
      !Number.isFinite(p.x) ||
      !Number.isFinite(p.z) ||
      Math.max(Math.abs(p.x), Math.abs(p.z)) > this.half - 14
    )
      return '请选择战场内的空地'
    if (this.units.some((b) => b.def.building && dist(p, b) < b.r + 9)) return '建筑过近，请选择开阔地带'
    return ''
  }
  drop(p) {
    const problem = this.canDrop(p)
    if (problem) {
      this.events('note', problem)
      return false
    }
    const spots = []
    for (let i = 0; i < 4; i++) {
      let pos
      for (let j = 0; j < 40; j++) {
        const a = Math.PI * (0.25 + i / 2) + j * 0.37,
          r = 5 + (j % 6) * 0.9
        const q = point(p.x + Math.cos(a) * r, p.z + Math.sin(a) * r)
        if (
          this.grid.solid.some((b) => dist(b, q) < b.r + 1.8) ||
          this.covers.some((c) => c.hp > 0 && coverDistance(q, c) < 1.6) ||
          spots.some((b) => dist(b, q) < 5) ||
          this.nodes.some((n) => dist(n, q) < 3)
        )
          continue
        pos = q
        break
      }
      if (!pos) {
        this.events('note', '着陆区受阻，请更换空降位置')
        return false
      }
      spots.push(pos)
    }
    this.running = true
    this.money -= DROP_COST
    this.bank.dropCD = DROP_COOLDOWN
    const near = this.nodes.find((n) => dist(n, p) < 15)
    const team = this.side
    const squad = spots.map((q, i) => {
      const u = this.spawn(
        ['rifle', 'rifle', 'at', 'engineer'][i],
        team,
        q.x - 3,
        q.z + 1.5,
        team ? Math.PI : 0,
        33 + 2 * i,
      )
      u.landing = { ...q, start: u.alt }
      if (near) u.capture = near.id
      return u
    })
    this.updateEconomy()
    this.events('airlift', { id: ++this.serial, team, x: p.x, z: p.z, started: this.time })
    this.events('note', '空降小队  ·  4 人正在着陆')
    return squad
  }
  descend(u, dt) {
    const q = u.landing
    u.alt = Math.max(0, u.alt - dt * (u.alt > 3 ? 6.2 : 3.5))
    const f = u.alt / q.start
    u.x = q.x - f * 3
    u.z = q.z + f * 1.5
    u.y = this.w.heightAt(u.x, u.z) + u.alt
    if (!u.alt) {
      this.resolve(u)
      u.landing = null
    }
  }
  walk(u, dt, speed, strafe, look, pitch, sprint) {
    if (u.alt > 0) return
    u.aim = u.yaw = look
    u.pitch = clamp(pitch, -0.86, 0.86)
    const norm = Math.max(1, Math.hypot(speed, strafe)),
      k = (u.def.speed * (sprint ? 1 : 0.69)) / norm
    u.speed = Math.hypot(speed, strafe) * k
    u.x += dt * k * (-speed * Math.sin(look) + strafe * Math.cos(look))
    u.z += dt * k * (-speed * Math.cos(look) - strafe * Math.sin(look))
    u.capture = null
    this.resolve(u, true)
  }
  support(u, dt) {
    u.repairing = 0
    let best = null
    const boosted = u.skillTime > 0
    for (const a of this.units) {
      if (a.team !== u.team || a.hp <= 0 || a.work || a.alt > 3 || a.hp >= a.def.hp) continue
      const d = dist(u, a) - a.r * 0.7
      if (d > (boosted ? 14 : 8)) continue
      if (boosted) a.hp = Math.min(a.def.hp, a.hp + dt * (a.def.foot ? 12 : 38))
      if (!a.def.foot && (!best || a.hp / a.def.hp < best.hp / best.def.hp)) best = a
    }
    if (best) {
      u.repairing = best.id
      best.hp = Math.min(best.def.hp, best.hp + dt * 9)
    }
  }
  route(u, p) {
    const dest = point(inside(p.x, this.half), inside(p.z, this.half))
    u.path = u.def.air ? [dest] : this.grid.path(u, dest)
  }
  enter(list, c) {
    return enterCover(this, list, c)
  }
  leave(list) {
    return leaveCover(this, list)
  }
  attackCover(list, c) {
    return orderBombard(this, list, c)
  }
  hitCovers(s) {
    return hitCovers(this, s)
  }
  // Approach a free loading bay on the near side of the destination.
  // On a stalled route, rotate to another bay and replan around recent construction.
  haulRoute(u, goal, radius) {
    const start = Math.atan2(u.z - goal.z, u.x - goal.x)
    const offset = u.detour || 0
    let fallback = null
    for (let j = 0; j < 16; j++) {
      const a = start + offset + ((j % 2 ? 1 : -1) * Math.ceil(j / 2) * Math.PI) / 8
      const p = point(goal.x + Math.cos(a) * radius, goal.z + Math.sin(a) * radius)
      if (Math.max(Math.abs(p.x), Math.abs(p.z)) > this.half - 5 || this.grid.cost[this.grid.cell(p.x, p.z)] >= 10)
        continue
      fallback ||= p
      if (this.units.some((v) => u !== v && v.hp > 0 && !v.def.air && dist(v, p) < v.r + u.r)) continue
      fallback = p
      break
    }
    this.route(u, fallback || goal)
    u.haulGoal = goal
    u.lastMove = point(u.x, u.z)
    u.retry = 2.25
  }
  haulDrive(u, dt) {
    while (u.path.length && dist(u, u.path[0]) < (u.path.length > 1 ? 1.9 : 1.23)) u.path.shift()
    const p = u.path[0]
    if (!p) {
      u.speed = 0
      return false
    }
    const delta = wrap(angle(u, p) - u.yaw)
    const speed = Math.min(u.def.speed, dist(u, p) * 2.55) * Math.max(0, Math.cos(delta))
    this.adjust(u, dt, speed, clamp(delta * 5, -1, 1))
    u.aim = u.yaw
    return true
  }
  harvest(u, dt, manual) {
    if (manual) {
      u.hold = false
      u.haulGoal = null
      u.path.length = 0
      u.mining = 'manual'
    } else {
      if (u.hold) return
      if (u.mining === 'moving') {
        if (this.haulDrive(u, dt) && (u.moveLimit -= dt) > 0) return
        u.mining = 'waiting'
        u.path.length = 0
      }
    }
    const capacity = u.def.capacity
    let mine = this.mines[u.mineId]
    if (manual) {
      mine = this.mines.find((m) => m.ore && dist(m, u) <= 9)
      if (mine) u.mineId = mine.id
    } else if (!mine || (mine.ore <= 0 && !u.cargo && !u.mineLocked)) {
      mine = this.mines.filter((m) => m.ore > 0).sort((a, b) => dist(a, u) - dist(b, u))[0]
      u.mineId = mine?.id ?? null
    }
    const returning =
      u.cargo > 0 && (u.cargo >= capacity || !mine?.ore || u.mining === 'returning' || u.mining === 'unloading')
    let goal = mine?.ore > 0 ? mine : null
    if (returning) {
      const nearby = this.units.filter((v) => v.kind === 'refinery' && v.team === u.team && v.hp > 0 && !v.work)
      goal = nearby.sort((a, b) => dist(a, u) - dist(b, u))[0]
    }
    const radius = returning ? TYPES.refinery.r + 5.5 : 9
    if (goal && dist(u, goal) <= radius) {
      if (manual && Math.abs(u.speed) > 1) {
        u.transfer = 0
        return
      }
      u.speed = 0
      u.path.length = 0
      u.haulGoal = null
      u.detour = 0
      if (returning) {
        u.mining = 'unloading'
        u.transfer += dt
        if (u.transfer >= 1.25 - 1e-7) {
          const amount = u.cargo
          this.banks[u.team].money += amount
          this.banks[u.team].mined += amount
          this.events('mine', { team: u.team, amount, id: u.id, refinery: goal.id })
          u.cargo = 0
          if (!u.mineLocked) u.mineId = null
          u.transfer = 0
          u.mining = 'waiting'
        }
      } else {
        u.mining = 'loading'
        // Keep transfers integral. Only actual ore removed from the site reaches the truck.
        u.transfer += 120 * dt
        const amount = Math.min(capacity - u.cargo, goal.ore, Math.floor(u.transfer + 1e-7))
        goal.ore -= amount
        u.cargo += amount
        u.transfer = Math.max(0, u.transfer - amount)
        if (!goal.ore) goal.regen = 35
        if (!goal.ore || u.cargo >= capacity) {
          u.mining = 'returning'
          u.transfer = 0
        }
      }
      return
    }
    u.transfer = 0
    if (manual) return
    if (!goal) {
      u.mining = 'waiting'
      u.haulGoal = null
      u.path.length = 0
      u.speed = 0
      return
    }
    u.mining = returning ? 'returning' : 'outbound'
    if (u.haulGoal !== goal) {
      u.detour = 0
      this.haulRoute(u, goal, radius - 2)
    } else if ((u.retry -= dt) <= 0) {
      if (dist(u, u.lastMove) < 1.35 || !u.path.length) {
        u.detour = wrap(u.detour + 1.28)
        this.haulRoute(u, goal, radius - 2)
      } else {
        u.lastMove = point(u.x, u.z)
        u.retry = 2.25
      }
    }
    this.haulDrive(u, dt)
  }
  replaceCpuTruck(dt) {
    // The computer pays for a replacement from its own bank. Players can
    // always rebuild through the factory, even if the refinery is offline.
    if (this.units.some((u) => u.team === 1 && u.kind === 'miner' && u.hp > 0)) {
      this.replacement = 0
      return
    }
    const bank = this.banks[1]
    if (bank.money < TYPES.miner.cost) return
    const factory = this.units.find((u) => u.team === 1 && u.kind === 'factory' && u.hp > 0 && !u.work)
    if (!factory || !this.units.some((u) => u.team === 1 && u.kind === 'refinery' && u.hp > 0)) return
    this.replacement = (this.replacement || 0) + dt
    if (this.replacement >= 18) {
      this.replacement = 0
      bank.money -= TYPES.miner.cost
      this.spawn('miner', 1, factory.x, factory.z + 11, Math.PI)
    }
  }
  order(list, p, target, mode = 'move') {
    if (target && list.length && !visibleTo(this, list[0].team, target)) return
    if (mode === 'attack' || target) list = list.filter((u) => !u.def.capacity)
    if (mode === 'capture') {
      if (!p || !this.nodes.includes(p)) return
      list = list.filter((u) => !u.def.air && !u.def.building && !u.def.capacity)
    }
    if (!list.length) return
    this.running = true
    const cols = Math.ceil(Math.sqrt(list.length)),
      idx = list.length
    const small = list.every((u) => u.def.foot)
    list.forEach((u, i) => {
      if (u.def.building) return
      if (u.coverId && mode !== 'hold') this.leave([u])
      u.enterId = u.attackCoverId = 0
      u.capture = mode === 'capture' ? p.id : null
      u.target = target
      u.hold = mode === 'hold'
      u.assault = mode === 'attack' || !!target
      u.path = []
      u.speed = 0
      u.reroute = 0
      if (u.kind === 'miner') {
        u.target = null
        u.assault = false
        u.haulGoal = null
        u.transfer = 0
        const deposit = p && this.mines.find((m) => dist(m, p) <= 9)
        if (deposit) {
          u.mineId = deposit.id
          u.mineLocked = true
        }
        u.mining = u.hold ? 'hold' : !deposit && p && !target ? 'moving' : 'waiting'
        if (u.mining !== 'moving') return
        u.moveLimit = 9 + dist(u, p) / 6
        u.mineLocked = false
        u.mineId = null
      }
      if (!p || u.hold) return
      if (u.capture) {
        const a = i * 2.4 + (u.team ? Math.PI : 0),
          r = 4 + 7 * Math.sqrt(i / idx)
        this.route(u, point(p.x + Math.cos(a) * r, p.z + Math.sin(a) * r))
        return
      }
      const x = ((i % cols) - (Math.min(cols, idx - Math.floor(i / cols) * cols) - 1) * 0.5) * (small ? 2.3 : 7)
      const z = (Math.floor(i / cols) - (Math.ceil(idx / cols) - 1) * 0.5) * (small ? 2.4 : 8)
      this.route(u, point(p.x + x, p.z + z))
    })
  }
  waveAttack() {
    const m = this.w.m
    const camp = this.units.find((u) => u.team && u.kind === 'factory' && u.hp > 0)
    if (!camp) {
      this.waveIn = 5
      return
    }
    const count = Math.min(6, 2 + this.difficulty + Math.floor(this.wave / 2)),
      attack = []
    for (let i = 0; i < count; i++)
      attack.push(
        this.spawn(
          i === 0 && this.wave % 2 ? 'heli' : i % 2 ? 'tank' : 'ifv',
          1,
          m.away - 12 + 6 * i,
          -65 - this.shift - i * 2,
        ),
      )
    if (this.units.some((u) => u.team && u.kind === 'barracks' && u.hp > 0)) {
      for (let j = 0; j < 3; j++)
        attack.push(this.spawn(j === 0 ? 'at' : 'rifle', 1, m.away + 4 * j - 4, -57 - this.shift))
    }
    const home = this.owned.find((u) => u.kind === 'hq')
    if (home) this.order(attack, home, null, 'attack')
    this.waveIn = [100, 74, 56][this.difficulty]
    this.wave++
    this.events('note', '侦察预警  ·  敌方增援正在南下')
  }
  resolve(u, manual = false) {
    if (!u.def.air) {
      for (let b of this.grid.nearby(u)) {
        const dx = u.x - b.x,
          dz = u.z - b.z,
          r = (u.def.foot ? 0.46 : b.def ? u.r - 0.35 : 1.22) + b.r
        if (dx * dx + dz * dz >= r * r) continue
        const d = Math.hypot(dx, dz) || 0.01
        u.x = b.x + ((dx || 0.001) * r) / d
        u.z = b.z + (dz * r) / d
      }
    }
    for (let a of this.units) {
      if (a === u || a.def.building || a.hp <= 0 || !!a.def.air !== !!u.def.air || Math.abs(a.alt - u.alt) > 5)
        continue
      if (u.enterId && (a.enterId === u.enterId || a.coverId === u.enterId)) continue
      let d = dist(u, a),
        r = (u.r + a.r) * 1.06
      if (d < r && d > 0.001) {
        u.x += (((u.x - a.x) * (r - d)) / d) * 0.45
        u.z += (((u.z - a.z) * (r - d)) / d) * 0.45
      }
    }
    if (u.def.foot)
      for (const n of this.nodes) {
        const dx = u.x - n.x,
          dz = u.z - n.z
        if (Math.abs(dx) < 2.9 && Math.abs(dz) < 1.9) {
          if (2.9 - Math.abs(dx) < 1.9 - Math.abs(dz)) u.x = n.x + (dx < 0 ? -2.9 : 2.9)
          else u.z = n.z + (dz < 0 ? -1.9 : 1.9)
        }
      }
    u.x = inside(u.x, this.half)
    u.z = inside(u.z, this.half)
    u.y = this.w.heightAt(u.x, u.z) + u.alt
    if (!u.def.air && this.covers.length) resolveCover(this, u, manual)
  }
  adjust(u, dt, speed, steer, climb = 0) {
    const def = u.def,
      air = def.air
    u.speed += (speed - u.speed) * Math.min(1, dt * (air ? 2.4 : 4.1))
    if (Math.abs(u.speed) < 0.025) u.speed = 0
    u.yaw = wrap(u.yaw + steer * dt * def.turn)
    u.x -= Math.sin(u.yaw) * u.speed * dt
    u.z -= Math.cos(u.yaw) * u.speed * dt
    if (air) {
      let safe = 3.7
      for (const c of this.covers)
        if (c.hp > 0) safe = Math.max(safe, (c.h + 1.2) * clamp(1 - (coverDistance(u, c) - u.r) / 12, 0, 1))
      for (let b of this.units)
        if (b.def.building && b.kind !== 'airfield') {
          const gap = dist(u, b) - b.r - u.r
          safe = Math.max(safe, (b.def.h + 1.2) * clamp(1 - gap / 12, 0, 1))
        }
      u.alt = clamp(u.alt + dt * climb * 10, safe, 62)
      u.roll += (steer * (u.kind === 'jet' ? 0.54 : 0.26) - u.roll) * dt * 4
      u.pitch += ((-u.speed / def.speed) * 0.13 + climb * 0.12 - u.pitch) * dt * 2.9
    }
    this.resolve(u)
  }
  ai(u, dt) {
    const d = u.def
    if (!d.damage || u.work) return
    if (u.attackCoverId) {
      const c = this.covers.find((c) => c.id === u.attackCoverId && c.hp > 0)
      if (!c) {
        u.attackCoverId = 0
        u.path = []
        return
      }
      const delta = wrap(angle(u, c) - u.yaw)
      const inSight = visibleTo(this, u.team, c)
      const near = dist(u, c) <= d.range && inSight
      if (!near) {
        while (u.path.length && dist(u, u.path[0]) < 2.5) u.path.shift()
        if (!u.path.length && (u.reroute -= dt) <= 0) {
          this.route(u, c)
          u.reroute = 2
        }
      }
      const drive = !near && u.path.length ? wrap(angle(u, u.path[0]) - u.yaw) : delta
      const approach = inSight ? Math.min(d.speed, Math.max(0, dist(u, c) - d.range + 1)) : d.speed
      const speed = near ? 0 : approach * Math.max(0, Math.cos(drive))
      this.adjust(u, dt, speed, clamp(drive * 4, -1, 1), d.air ? clamp((14 - u.alt) * 0.3, -1, 1) : 0)
      u.aim = turn(u.aim, angle(u, c), dt * (d.foot ? 5.8 : 2.45))
      if (near && u.cd <= 0 && Math.abs(wrap(u.aim - angle(u, c))) < 0.16) {
        this.fire(u, { x: c.x, y: c.y + (c.kind === 'house' ? 3 : 0.43), z: c.z, coverId: c.id }, null)
      }
      return
    }
    let target = null,
      near = d.range
    if (u.target && u.target.hp <= 0) {
      u.target = null
      u.path = []
    }
    // Losing vision preserves the last known route, never a live target lock.
    if (u.target && !visibleTo(this, u.team, u.target)) u.target = null
    for (let a of this.units) {
      if (a.team === u.team || a.hp <= 0) continue
      const airborne = a.def.air || a.alt > 0
      if ((u.kind === 'sam' && !airborne) || (u.kind === 'bunker' && airborne)) continue
      const r = Math.hypot(dist(a, u), a.y - u.y) - a.r * 0.55
      if (r < near && visibleTo(this, u.team, a)) {
        target = a
        near = r
      }
    }
    if (u.target && Math.hypot(dist(u, u.target), u.target.y - u.y) < d.range + u.target.r * 0.55)
      target = u.target
    if (u.target && target !== u.target && !u.hold && (u.reroute -= dt) <= 0) {
      this.route(u, u.target)
      u.reroute = 1.5
    }
    if (!d.building) {
      const stop = !!target && (target === u.target || (u.assault && !u.target))
      while (u.path.length && dist(u, u.path[0]) < (u.path.length > 1 ? 3.4 : 1.8)) u.path.shift()
      const p = stop || u.hold ? null : u.path[0]
      const to = p ? angle(u, p) : (d.air || d.foot) && target ? angle(u, target) : u.yaw
      const delta = wrap(to - u.yaw)
      const speed = p ? Math.min(d.speed, dist(u, p) * 2.8) * Math.max(0, Math.cos(delta)) : 0
      const climb = d.air && (p || target) ? clamp(((u.kind === 'jet' ? 25 : 12) - u.alt) * 0.36, -1, 1) : 0
      if (p || u.speed || climb || Math.abs(delta) > 0.001 || Math.abs(u.roll) + Math.abs(u.pitch) > 0.001)
        this.adjust(u, dt, speed, clamp(delta * 5, -1, 1), climb)
    }
    if (d.foot) {
      if (this.cpu && u.team && u.skillCD <= 0 && (u.kind === 'engineer' ? u.repairing : target)) this.activate(u)
      const elevation = target
        ? Math.atan2(target.y + Math.min(3, target.def.h * 0.48) - u.y - 1.45, Math.max(1, dist(u, target)))
        : 0
      u.pitch += (clamp(elevation, -0.64, 0.65) - u.pitch) * Math.min(1, dt * 10)
    }
    const look = target ? angle(u, target) : u.yaw
    u.aim = turn(u.aim, look, dt * (d.foot ? 5.8 : d.building ? 3.8 : 2.45))
    if (
      target &&
      u.cd <= 0 &&
      Math.abs(wrap(u.aim - look)) < 0.17 &&
      (!d.air || Math.abs(wrap(u.yaw - look)) < 0.5) &&
      !(this.banks[u.team].low && d.building)
    ) {
      this.fire(u, target, target)
    }
  }
  fire(u, p, target, manual = false) {
    if (!u.def.damage || u.cd > 0 || !p || (u.def.foot && u.alt > 0)) return
    if (target && !visibleTo(this, u.team, target)) return
    if (manual) {
      const maxRange = u.def.range * 1.75,
        range = Math.hypot(dist(u, p), p.y - u.y)
      if (range > maxRange + u.r) {
        const t = maxRange / range
        p = { x: u.x + (p.x - u.x) * t, z: u.z + (p.z - u.z) * t, y: u.y + (p.y - u.y) * t }
        p.y = Math.max(p.y, this.w.heightAt(p.x, p.z))
        target = null
      }
    }
    let destination = {
      x: p.x,
      y: target ? p.y + Math.min(3, p.def.h * (p.coverId ? 0.79 : 0.48)) : (p.y ?? this.w.heightAt(p.x, p.z)),
      z: p.z,
      coverId: target ? 0 : p.coverId || 0,
    }
    let origin
    if (!u.def.air && u.kind !== 'rocket' && u.kind !== 'sam') {
      origin = { x: u.x, y: u.y + (u.def.foot ? 1.47 : Math.min(3.1, u.def.h * 0.74)), z: u.z }
      const obstruction = firstCoverHit(this, origin, destination)
      if (obstruction) {
        if (!manual && u.coverId === obstruction.coverId) return
        destination = obstruction
        target = null
      }
    }
    const empowered = u.skillTime > 0 && u.kind === 'at'
    if (empowered) u.skillTime = 0
    u.cd = u.def.cycle * (manual ? 0.72 : 1) * (u.kind === 'rifle' && u.skillTime > 0 ? 0.53 : 1)
    u.kick = 1
    const length = dist(u, destination),
      t = Math.max(0.08, length / (u.kind === 'rocket' ? 51 : u.def.air ? 80 : 128))
    const shot = {
      serial: ++this.serial,
      empowered,
      u,
      target,
      origin,
      manual,
      ...destination,
      left: t,
      t,
    }
    this.shots.push(shot)
    this.events('fire', shot)
  }
  impact(s) {
    const { u, target } = s
    if (!s.strategic) this.events('impact', s)
    let hit = false
    for (let v of this.units) {
      if (v.hp <= 0 || v.team === u.team) continue
      const d = Math.hypot(dist(v, s), s.y - v.y - Math.min(3, v.def.h * 0.48)) - v.r
      if (d > u.def.splash && target !== v) continue
      const light = ['rifle', 'engineer', 'bunker'].includes(u.kind)
      const vsArmor = light && !v.def.foot ? (u.kind === 'bunker' ? 0.48 : 0.25) : 1
      const dmg =
        u.def.damage *
        protect(this, v, s) *
        vsArmor *
        (s.empowered ? 2.65 : 1) *
        (v.kind === 'rifle' && v.skillTime > 0 ? 0.65 : 1) *
        (target === v || d < 0.4 ? 1 : 0.66 * (1 - d / u.def.splash)) *
        (s.manual ? 1.22 : 1) *
        (u.team && this.cpu ? [0.65, 0.86, 1.13][this.difficulty] : 1)
      v.hp -= dmg
      v.flash = 1
      hit = true
      if (u.def.foot) this.task(u.team, 'attack')
      if (v.hp <= 0) {
        const bank = this.banks[u.team]
        bank.money += v.def.foot ? 45 : v.def.building ? 350 : 125
        bank.kills++
        this.events('destroy', v)
        if (v.kind === 'hq') {
          this.finished = v.team ? 'win' : 'lost'
          this.events('end', this.finished)
        }
        if (v.def.building) this.grid.rebuild(this.units)
      }
    }
    const structureHit = this.hitCovers(s)
    if ((hit || structureHit) && s.manual) this.events('hit', s)
  }
  production(dt) {
    this.updateEconomy()
    this.money += this.income * dt
    this.bank.dropCD = Math.max(0, this.bank.dropCD - dt)
    for (let b of this.bases) {
      if (b.work) {
        b.work = Math.max(0, b.work - dt)
        if (!b.work) this.events('note', b.def.name + '  ·  建设完成')
      }
      if (b.kind === 'hq' || b.kind === 'factory' || b.kind === 'airfield' || b.kind === 'barracks') {
        for (let u of this.mobile) if (dist(u, b) < 19 && u.hp < u.def.hp) u.hp = Math.min(u.hp + dt * 5, u.def.hp)
      }
    }
    const busy = new Set()
    for (let q of [...this.queue]) {
      const d = TYPES[q.kind],
        producers = this.bases.filter((u) => u.kind === d.need)
      if (!producers.length) {
        this.cancel(this.queue.indexOf(q))
        continue
      }
      const b = producers.find((u) => !u.work && !busy.has(u))
      if (!b) continue
      busy.add(b)
      q.left -= dt * (this.low ? 0.35 : 1)
      if (q.left <= 0) {
        const f = this.side ? -1 : 1
        const u = this.spawn(
          q.kind,
          this.side,
          b.x,
          b.z - f * (d.air ? 0 : 11),
          this.side ? Math.PI : 0,
          d.air ? 6 : 0,
        )
        this.mobile.push(u)
        this.owned.push(u)
        if (q.kind !== 'miner') this.route(u, point(b.x + this.rand() * 20 - 10, b.z - f * (26 + this.rand() * 7)))
        this.queue.splice(this.queue.indexOf(q), 1)
        this.events('note', d.name + '  ·  已就绪')
      }
    }
  }
  tick(dt, driver, manual) {
    if (!this.running || this.finished) return
    this.time += dt
    this.production(dt)
    if (!this.cpu) {
      this.side = 1
      this.production(dt)
      this.side = 0
      this.updateEconomy()
    } else {
      this.replaceCpuTruck(dt)
      this.waveIn -= dt
      if (this.waveIn <= 0) this.waveAttack()
      if (!this.scouted && this.time > 13) {
        this.scouted = true
        const team = this.units.filter((u) => u.team && u.def.foot && !u.path.length).slice(0, 3)
        this.order(team, this.nodes[1], null, 'capture')
      }
    }
    const guard = [0, 0]
    for (const n of this.nodes) {
      let owners = 0,
        feet = 0
      for (const u of this.units) {
        if (u.hp <= 0 || u.def.building || u.def.air || u.def.capacity || u.alt > 0 || dist(u, n) >= 15) continue
        owners |= 1 << u.team
        if (u.def.foot) feet |= 1 << u.team
      }
      n.contested = owners === 3
      if (owners === 1 || owners === 2)
        n.control = clamp(n.control + (owners === 1 ? 1 : -1) * dt * (feet ? 0.45 : 0.25), -1, 1)
      const owner = n.control >= 1 ? 0 : n.control <= -1 ? 1 : n.owner
      if (owner !== n.owner) {
        n.owner = owner
        this.events('note', n.id + ' 区补给站  ·  ' + (owner ? '被敌军占领' : '已占领  +25/秒'))
        if (feet) this.task(owner, 'capture')
      }
      if (owner >= 0 && feet === 1 << owner && !n.contested) {
        n.guard = (n.guard || 0) + dt
        guard[owner] = Math.max(guard[owner], n.guard)
      } else n.guard = 0
    }
    for (let i = 0; i < 2; i++) this.task(i, 'defense', guard[i] / 12)
    for (const m of this.mines) {
      if (m.ore > 0) continue
      m.regen = Math.max(0, m.regen - dt)
      if (!m.regen) m.ore = m.max
    }
    for (const u of this.units) {
      if (u.hp <= 0) continue
      if (u.def.foot) {
        if (u.alt > 0) {
          this.descend(u, dt)
          continue
        }
        u.skillCD = Math.max(0, u.skillCD - dt)
        u.skillTime = Math.max(0, u.skillTime - dt)
        if (u.kind === 'engineer') this.support(u, dt)
      }
      u.cd = Math.max(0, u.cd - dt)
      u.flash = Math.max(0, u.flash - dt * 3)
      u.kick *= Math.exp(-10 * dt)
      const driven = Array.isArray(driver) ? driver.includes(u) : driver === u
      if (u.enterId) {
        stepEntry(this, u, dt)
        continue
      }
      if (driven) manual?.(u, dt)
      if (u.def.capacity) this.harvest(u, dt, driven)
      else if (!driven) this.ai(u, dt)
    }
    advanceStrike(this, dt)
    advanceAir(this, dt)
    if (!this.finished)
      for (let i = this.shots.length - 1; i >= 0; i--) {
        const s = this.shots[i]
        s.left -= dt
        if (s.target && !visibleTo(this, s.u.team, s.target)) s.target = null
        if (s.target && s.target.hp > 0) {
          s.x = s.target.x
          s.z = s.target.z
          s.y = s.target.y + Math.min(3, s.target.def.h * (s.target.coverId ? 0.79 : 0.48))
          if (s.left <= 0 && s.origin) {
            const wall = firstCoverHit(this, s.origin, s)
            if (wall) Object.assign(s, wall, { target: null })
          }
        }
        if (s.left <= 0) {
          this.impact(s)
          this.shots.splice(i, 1)
          if (this.finished) break
        }
      }
    this.units = this.units.filter((u) => u.hp > 0)
  }
}
