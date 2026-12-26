// Deterministic 120 Hz game state. All positions are world metres, all angles radians.
import { river } from './terrain.js'
import { createPlane, integrate, clamp, V, PI, SPECS, GROUND, guidance } from './airframe.js'
import { flare, launch, fire, track, projectiles, lockError } from './combat.js'
import { computerPilot, assisted, landing } from './pilot.js'
export { SPECS }

const edgeButtons = ['gear', 'flare', 'missile', 'weapon', 'cycle', 'finish']
const missions = [
  [0, 0, GROUND, 9700, 0],
  [0, -7850, 1320, 4500, 220],
  [1, 0, 242, 6200, 172],
  [2, 0, 1490, 4800, 260],
  [1, -350, 1940, 2300, 202],
  [0, -4970, 1750, 3200, 236],
  [2, 0, 2100, 6400, 208],
]
const ringZ = [4390, 2800, 1320, -100, -1670, -3120, -4800]
const balloons = [
  [0, 310, 5400],
  [154, 505, 3170],
  [-255, 650, 840],
  [290, 720, -1820],
  [-76, 850, -4130],
]
const dist = (p, t) => p.pos.distanceTo(t.pos)
export class Sim {
  constructor(mission = 0, jet = 0, difficulty = 1) {
    Object.assign(this, {
      mission,
      jet,
      difficulty,
      state: 'playing',
      reason: '',
      time: 0,
      score: 0,
      stars: 0,
      wave: 0,
      kills: 0,
      objective: '',
      message: '',
      until: 0,
      incoming: null,
      target: null,
      weapon: [0, 4, 6].includes(mission) ? 'GUN' : 'IR',
      lock: 0,
      lockReason: '',
      lead: null,
      waypoint: null,
      approach: null,
      gray: 0,
      red: 0,
      overG: 0,
      ceiling: 425,
      planes: [],
      bullets: [],
      missiles: [],
      balloons: [],
      rings: [],
      flares: [],
      events: [],
      next: 1,
      keys: {},
      seed: 847332 + mission,
    })
    const [map, x, y, z, speed] = missions[mission]
    this.map = map
    this.player = createPlane(this, jet, V(x, y, z), 0, speed, 0)
    if (mission === 0) {
      this.balloons = balloons.map(([x, y, z], i) => ({
        id: this.next++,
        pos: V(x, y, z),
        prev: V(x, y, z),
        vel: V(),
        radius: 29,
        hp: 1,
        type: 'balloon',
        name: '训练气球 ' + (i + 1),
        team: 1,
      }))
    } else if (mission === 1) {
      createPlane(this, 0, V(x - 82, y + 12, z + 45), 0, 218, 0)
      createPlane(this, 'ink', V(x + 360, y + 185, z - 4310), PI, 181, 1)
      createPlane(this, 'ink', V(x - 870, y - 160, z - 5430), PI, 212, 1)
    } else if (mission === 2) {
      this.rings = ringZ.map((z, i) => ({
        id: this.next++,
        pos: V(river(z), 211 + 34 * Math.sin(i * 2), z),
        radius: 152,
        normal: V(river(z - 50) - river(z + 50), 0, -100).normalize(),
      }))
    } else if (mission === 3) {
      for (const lane of [-310, 0, 310]) {
        const b = createPlane(this, 'bomber', V(lane, 1250, -11430 - Math.abs(lane) * 2), PI, 146, 1)
        b.lane = lane
      }
      createPlane(this, 'ink', V(-1050, 2010, -8640), PI, 210, 1)
      createPlane(this, 'ink', V(1170, 1920, -9120), PI, 210, 1)
    } else if (mission === 4) {
      createPlane(this, 'ace', V(230, 1880, -895), PI, 213, 1)
      this.player.ir = this.player.radar = 0
    } else if (mission === 5) this.spawnWave()
    this.select()
    this.progress()
    track(this, 0)
  }
  rnd() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0
    return this.seed / 4294967296
  }
  say(text, duration = 2) {
    this.message = text
    this.until = this.time + duration
  }
  fx(type, p) {
    this.events.push({ type, pos: p.pos.clone(), team: p.team })
  }
  select(cycle = false) {
    const p = this.player
    const list = this.balloons.length ? this.balloons : this.planes.filter((t) => t.team === 1 && t.hp > 0)
    if (!cycle && this.mission !== 0)
      list.sort((a, b) => {
        const priority = (t) =>
          dist(p, t) *
          (1.4 - p.forward.dot(t.pos.clone().sub(p.pos).normalize())) *
          (t.type === 'bomber' ? 0.5 : 1)
        return priority(a) - priority(b)
      })
    const n = cycle ? list.indexOf(this.target) + 1 : 0
    this.target = list[n % list.length] || null
    this.lock = 0
    this.lead = null
  }
  press(action) {
    if (this.state === 'won' || this.state === 'lost') return
    const p = this.player
    if (this.mission === 6 && ['missile', 'weapon', 'flare'].includes(action))
      return this.say('自由飞行 · 武器保险')
    if (action === 'gear') {
      if (p.onGround) return this.say('请先离开地面')
      p.gear = !p.gear
      this.say(p.gear ? '起落架已放下' : '起落架已收起')
    }
    if (action === 'weapon') {
      if (this.weapon === 'GUN') return this.say('本次飞行仅限航炮')
      this.weapon = this.weapon === 'IR' ? 'RADAR' : 'IR'
      this.lock = 0
      this.say(this.weapon === 'IR' ? '红外导弹 · 5 km' : '雷达导弹 · 17 km')
    }
    if (action === 'missile') {
      const why = lockError(this, p, this.target, this.weapon)
      if (why) return this.say(why, 1.4)
      if (this.lock < 1) return this.say('仍在锁定 · ' + Math.floor(this.lock * 100) + '%', 0.75)
      if (p.launchAt > this.time && p.lastLaunch != null) return this.say('发射架准备中', 0.6)
      launch(this, p, this.target, this.weapon)
      p.lastLaunch = this.time
      this.lock = 0
      this.say(this.weapon === 'IR' ? '红外导弹已发射' : '雷达弹离架 · 保持照射', 1.4)
    }
    if (action === 'flare') {
      if (!flare(this, p)) return this.say(!p.flares ? '诱饵弹用完了' : '诱饵弹准备中', 0.7)
      this.say(p.ab ? '投放诱饵 · 关闭加力效果更好' : '已投放诱饵弹', 1)
    }
    if (action === 'cycle') {
      this.select(true)
      this.say(this.target ? '目标 · ' + this.target.name : '没有目标', 0.8)
    }
    if (action === 'finish') {
      if (this.state === 'bonus' || this.mission >= 5) this.win('飞行结束')
      else this.say('请先完成当前任务')
    }
  }
  spawnWave() {
    const p = this.player
    this.wave++
    if (this.wave > 1) {
      p.hp = Math.min(p.maxHp, p.hp + 24)
      p.gun = SPECS[p.jet].gun
      p.fuel = Math.min(1, p.fuel + 0.26)
      p.ir = SPECS[p.jet].ir
      p.radar = SPECS[p.jet].radar
      p.flares = Math.min(SPECS[p.jet].flares, p.flares + 6)
      this.say('第 ' + this.wave + ' 波 · 弹药补给')
    }
    const nearEdge = Math.max(Math.abs(p.pos.x), Math.abs(p.pos.z)) > 13800
    const heading = nearEdge ? Math.atan2(-p.pos.x, p.pos.z) : p.yaw
    for (let i = 0; i < Math.min(5, 1 + Math.floor(this.wave / 2)); i++) {
      const a = heading + i * 0.58 * (i % 2 ? 1 : -1),
        d = 4590 + i * 340
      const x = clamp(p.pos.x + Math.sin(a) * d, -18400, 18400)
      const z = clamp(p.pos.z - Math.cos(a) * d, -18400, 18400)
      createPlane(
        this,
        i === 2 ? 'ace' : 'ink',
        V(x, Math.max(p.pos.y + 120, 1490), z),
        Math.atan2(p.pos.x - x, z - p.pos.z),
        188,
        1,
      )
    }
  }
  damage(t, amount, owner, missile) {
    if (t.hp <= 0) return
    if (t === this.player) {
      amount = (missile ? 34 : amount * 0.7) * [0.45, 0.74, 1.09][this.difficulty]
      this.fx('hurt', t)
    } else if (owner !== this.player) amount *= 0.62
    if (t.type === 'bomber' && missile) amount *= 1.27
    t.hp = Math.max(0, t.hp - amount)
    t.lastHit = this.time
    if (t.hp === 0) this.destroy(t, missile ? '遭导弹击落' : '机体损毁')
    else this.fx('hit', t)
  }
  destroy(t, reason) {
    if (t.dead) return
    t.dead = true
    t.hp = 0
    this.fx(t.type === 'balloon' ? 'pop' : 'explosion', t)
    if (t === this.player) {
      if (this.state === 'bonus') this.win('任务完成 · 未获得返航奖励')
      else this.fail(reason)
    } else if (t.team === 1) {
      const balloon = t.type === 'balloon'
      if (!balloon) this.kills++
      this.score += balloon ? 150 : t.type === 'bomber' ? 550 : t.type === 'ace' ? 850 : 420
      this.say(balloon ? '戳破气球' : '击落 ' + t.name, 1)
    }
  }
  rate() {
    const p = this.player
    if (this.mission === 5) this.stars = +(this.kills >= 1) + (this.kills >= 3) + (this.kills >= 6)
    else if (this.mission === 6) this.stars = 1 + (this.time >= 60) + (this.time >= 180)
    else if (this.state !== 'lost')
      this.stars = Math.min(
        3,
        1 + (p.hp >= 0.55 * p.maxHp) + (this.time < [180, 125, 155, 130, 105][this.mission] || this.landed),
      )
  }
  win(reason) {
    this.state = 'won'
    this.reason = reason
    const timeBonus = this.mission < 5 ? Math.max(0, 300 - this.time) : 0
    this.score += Math.round((220 * this.player.hp) / this.player.maxHp + this.difficulty * 110 + timeBonus)
    this.rate()
  }
  fail(reason) {
    if (this.state === 'bonus') return this.win('任务完成 · 未获得返航奖励')
    if (this.state !== 'playing') return
    this.state = 'lost'
    this.reason = reason
    this.rate()
  }
  progress() {
    if (this.state === 'won' || this.state === 'lost') return
    const p = this.player,
      m = this.mission
    this.planes = this.planes.filter((t) => t.hp > 0 || t === p)
    this.balloons = this.balloons.filter((t) => t.hp > 0)
    const enemies = this.planes.filter((t) => t.team === 1)
    if (m === 0 && this.balloons.length) {
      this.objective = p.onGround
        ? p.speed < 70
          ? '加油门 · 260 km/h 拉起'
          : '拉起机头离地'
        : '戳破气球  ' + (5 - this.balloons.length) + ' / 5'
    } else if (m === 2 && this.rings.length) {
      const r = this.rings[0]
      this.objective = '穿环  ' + (7 - this.rings.length) + ' / 7 · 低于 ' + this.ceiling + ' m'
      if (p.pos.y > this.ceiling) {
        this.exposed = (this.exposed || 0) + 1 / 120
        this.objective = '雷达发现你了 · 立即下降'
        if (this.exposed > 4) return this.fail('在雷达线以上暴露过久')
      } else this.exposed = 0
      const along = r.normal.dot(p.pos.clone().sub(r.pos))
      if (along >= 0 && dist(p, r) < r.radius) {
        this.rings.shift()
        this.fx('ring', r)
        this.score += 120
        if (!this.rings.length) {
          createPlane(this, 'scout', V(river(-7150), 670, -7150), 0, 180, 1)
          this.say('发现侦察机 · 解除限高', 2)
        }
      } else if (along > 620) return this.fail('错过了航路环')
    } else if (m === 5) {
      if (!enemies.length) this.spawnWave()
      // A prolonged last duel cannot exhaust all weapons and deadlock a wave.
      const empty = !p.gun && !p.ir && !p.radar
      if (!empty) this.resupplyAt = 0
      else if (!this.resupplyAt) this.resupplyAt = this.time + 8
      else if (this.time >= this.resupplyAt) {
        p.gun = 160
        p.ir = 2
        p.radar = 1
        this.say('紧急补给 · 航炮与导弹已装填')
      }
      this.objective =
        !p.gun && empty
          ? '紧急补给 · ' + Math.ceil(this.resupplyAt - this.time) + ' s'
          : '第 ' + this.wave + ' 波 · 击落 ' + this.kills
      this.rate()
    } else if (m === 6) {
      this.objective = '自由飞行 · 雪山'
      this.score = Math.floor(this.time * 2)
      this.rate()
    } else if (m !== 0 && this.state === 'playing') {
      const bombers = enemies.filter((t) => t.type === 'bomber')
      if (m === 3 && bombers.some((b) => b.pos.z >= 7150)) return this.fail('轰炸机抵达了机场')
      this.objective =
        m === 3
          ? '拦截轰炸机  ' + (3 - bombers.length) + ' / 3'
          : m === 4
            ? '与王牌决斗 · 仅限航炮'
            : m === 2
              ? '追击侦察机'
              : '击落敌机  ' + (2 - enemies.length) + ' / 2'
      if (m === 3 ? !bombers.length : !enemies.length) {
        this.state = 'bonus'
        this.say('目标达成 · 本场着陆 +500', 4)
        this.rate()
      }
    }
    if (!this.target || this.target.hp <= 0) this.select()
    if ((m === 0 && !this.balloons.length) || this.state === 'bonus') {
      this.objective = p.onGround ? '刹车至完全停住' : m === 0 ? '返航 · 着陆并停住' : '任务完成 · 可返航着陆'
      this.waypoint = landing(this)
      if (p.onGround && p.speed < 0.4) {
        this.score += 500
        this.landed = true
        this.win('安全着陆 · +500')
      }
    } else this.waypoint = this.rings[0]?.pos || this.target?.pos || null
  }
  step(dt, c = {}) {
    if (this.state === 'won' || this.state === 'lost') return
    this.time += dt
    if (this.time >= this.until) this.message = ''
    for (const key of edgeButtons) {
      if (c[key] && !this.keys[key]) this.press(key)
      this.keys[key] = !!c[key]
    }
    if (this.state === 'won' || this.state === 'lost') return
    const p = this.player
    if (c.gun && this.mission !== 6) {
      if (p.gun > 0) fire(this, p)
      else if (!this.message) this.say('航炮弹药用完了', 0.7)
    }
    if (c.gun && this.mission === 6 && !this.message) this.say('自由飞行 · 武器保险', 0.8)
    const edge = Math.max(Math.abs(p.pos.x), Math.abs(p.pos.z))
    if (edge > 16900 && (c.assist || this.mission === 6)) this.turnBack = true
    if ((edge < 15800 && Math.abs(p.gamma) < 0.016) || edge < 13000) this.turnBack = false
    if (this.turnBack && !this.message) this.say('接近边界 · 自动调头', 1)
    if (edge > 18600) {
      if (!this.message) this.say('接近地图边界 · 请调头', 1)
      if (edge > 20500) return this.fail('飞出任务区域')
    }
    const command = this.turnBack
      ? guidance(
          p,
          V(p.pos.x * 0.85, edge < 15800 ? p.pos.y : Math.max(3900, p.pos.y), p.pos.z * 0.85),
          216,
          true,
          this.map,
        )
      : c.assist
        ? assisted(this)
        : c
    integrate(this, p, dt, command)
    if (this.state === 'lost' || this.state === 'won') return
    for (const t of this.planes) {
      if (t === p || t.hp <= 0) continue
      integrate(this, t, dt, computerPilot(this, t))
    }
    for (const b of this.balloons) if (dist(p, b) < b.radius + 8) this.destroy(b)
    this.overG = p.g > 7 ? this.overG + dt : Math.max(0, this.overG - 2 * dt)
    this.gray = clamp((this.overG - 5) / 2, 0, 0.89)
    this.red = clamp(this.red + dt * (p.g < -0.75 ? 0.76 : -1.2), 0, 0.76)
    projectiles(this, dt)
    this.progress()
    track(this, dt)
  }
}
