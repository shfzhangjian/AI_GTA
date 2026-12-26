import { height, obstacles } from './terrain.js'
import { V, clip, wrap, planar, SPECS, vehicle, motion, forward } from './physics.js'
import { center, visible, weapons, decoy, flight } from './ordnance.js'
export { SPECS }
const maps = [
  [0, 0],
  [0, 1],
  [1, 0],
  [2, 2],
  [1, 3],
  [0, 2],
  [2, 3],
]
function cards(pairs) {
  return pairs.map(([name, brief], i) => ({ name, brief, map: maps[i][0], weather: maps[i][1] }))
}
export const MISSIONS = {
  heli: cards([
    ['初次悬停', '离地悬停，穿过两个航点，在终点降落。'],
    ['黄昏猎手', '与僚机配合，摧毁沿海公路的装甲巡逻队。'],
    ['贴地突袭', '在六十米以下穿越峡谷，接敌后摧毁伏兵。'],
    ['雪谷驰援', '清除山谷火力，在雪地接应点降落。'],
    ['双旋决斗', '峡谷晨雾中，迎战敌军王牌直升机。'],
    ['风暴前线', '在风暴中迎战无尽增援，每波结束补给。'],
    ['自由飞行', '自在探索雪峰与山谷，随时结束飞行。'],
  ]),
  tank: cards([
    ['初次出击', '摧毁两辆靶车，驶入训练区并停车。'],
    ['黄昏伏击', '与友军组成交叉火力，歼灭敌军巡逻队。'],
    ['峡谷突破', '夺取两处路口，消灭守卫峡谷的敌军。'],
    ['雪谷坚守', '协同友军拦截装甲纵队，守住后方基地。'],
    ['钢铁决斗', '黎明时分，击败重装王牌坦克。'],
    ['风暴前线', '在风暴中迎战无尽增援，每波结束补给。'],
    ['自由驾驶', '越过雪地与山坡，随时结束驾驶。'],
  ]),
}

const edge = ['cycle', 'decoy', 'finish']
const distance = (a, b) => a.pos.distanceTo(b.pos)
const nearest = (u, units) => units.reduce((a, b) => (!a || distance(u, b) < distance(u, a) ? b : a), null)

export class Sim {
  constructor(kind, mission = 0, variant = 0, difficulty = 1) {
    const card = MISSIONS[kind][mission]
    Object.assign(this, {
      kind,
      mission,
      variant,
      difficulty,
      time: 0,
      map: card.map,
      weather: card.weather,
      score: 0,
      stars: 0,
      kills: 0,
      wave: 0,
      units: [],
      shots: [],
      events: [],
      next: 1,
      state: 'playing',
      reason: '',
      message: '',
      objective: '',
      until: 0,
      target: null,
      waypoint: null,
      lock: 0,
      lockReason: '',
      incoming: null,
      aim: V(),
      lead: null,
      bore: V(),
      buttons: {},
      seed: 3181 + mission,
      stage: 0,
      exposed: 0,
      path: [],
      heli: kind === 'heli',
      landing: false,
      radius: 0,
      hold: 0,
      cleared: 0,
      defended: false,
    })
    this.cover = obstacles(this.map).map((o) => ({ ...o, top: height(this.map, o.x, o.z) + o.h }))
    this.player = vehicle(
      this,
      kind,
      0,
      0,
      0,
      0,
      variant,
      this.heli ? [0, 23, 32, 36, 19, 22, 44][mission] : 0,
    )
    this.player.readyAt = 0
    this.setup()
    this.select()
    this.progress(0)
    weapons(this, this.player, {}, this.target, 0)
  }

  setup() {
    const m = this.mission,
      h = this.heli
    if (m === 0) {
      if (h) {
        this.path = [
          this.point(0, 0, 16),
          this.point(14, -134, 22),
          this.point(-18, -294, 26),
          this.point(0, -410),
        ]
      } else {
        for (const [x, z] of [
          [-18, -83],
          [31, -133],
        ]) {
          const t = this.enemy('tank', x, z, 0)
          t.name = '训练靶车'
          t.hp = t.maxHp = 64
          t.stationary = true
        }
        this.path = [this.point(0, -188)]
      }
    }
    if (m === 1) {
      vehicle(this, this.kind, 0, -14, 4, 0, 0, h ? 17 : 0)
      this.enemy('tank', 18, -79, 0)
      this.enemy('tank', -35, -164, 1)
      this.enemy('tank', 39, -293, 1)
    }
    if (m === 2) {
      this.path = h
        ? [this.point(-32, -139, 24), this.point(37, -356, 30), this.point(-21, -548, 22)]
        : [this.point(-17, -140), this.point(21, -321)]
      if (!h) this.enemy('tank', 32, -119, 1)
    }
    if (m === 3) {
      if (h) {
        this.path = [this.point(0, -415)]
        this.enemy('tank', 23, -116, 1)
        this.enemy('heli', -27, -195, 1, 32)
        this.enemy('tank', 42, -339, 2)
      } else {
        vehicle(this, 'tank', 0, -16, 4, 0, 1)
        for (const [x, z] of [
          [21, -159],
          [-34, -264],
          [9, -346],
          [42, -454],
        ]) {
          const u = this.enemy('tank', x, z, 1)
          u.advancing = true
        }
      }
    }
    if (m === 4) {
      const t = this.enemy(this.kind, h ? 34 : 26, h ? -93 : -87, 2, h ? 25 : 0)
      t.name = h ? '旋翼王牌' : '重装王牌'
      t.hp = t.maxHp = h ? 260 : 309
      t.ace = true
      if (h) t.readyAt = 1.12
    }
    if (m === 5) this.reinforce()
  }
  point(x, z, y = 0) {
    return V(x, height(this.map, x, z) + y, z)
  }
  enemy(type, x, z, variant = 0, agl = 0) {
    const heading = Math.atan2(this.player.pos.x - x, z - this.player.pos.z)
    const u = vehicle(this, type, 1, x, z, heading, variant, agl)
    u.name = type === 'tank' ? '敌方坦克' : '敌方直升机'
    u.hp = u.maxHp = Math.round(u.maxHp * (type === 'heli' ? 0.76 : 0.54))
    const approachTime = Math.min(3.2, planar(u.pos, this.player.pos) / 98)
    u.readyAt = this.time + 2.8 + (u.id % 3) * 0.72 - this.difficulty * 0.42 + approachTime
    return u
  }
  random() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0
    return this.seed / 4294967296
  }
  say(text, seconds = 1.8) {
    this.message = text
    this.until = this.time + seconds
  }
  event(type, unit, pos = unit.pos, kind = unit.type) {
    this.events.push({ type, unit, team: unit.team, pos: pos.clone(), kind })
  }
  select(cycle = false) {
    const targets = this.units.filter((u) => u.team === 1 && u.hp > 0)
    this.target = cycle
      ? targets[(targets.indexOf(this.target) + 1) % targets.length] || null
      : nearest(this.player, targets)
    this.player.lock = 0
    this.lock = 0
  }
  press(key) {
    if (this.state !== 'playing') return
    if (key === 'cycle') {
      this.select(true)
      this.say(this.target ? '目标 · ' + this.target.name : '没有敌方目标', 1)
    } else if (key === 'decoy') decoy(this, this.player)
    else if (key === 'finish' && this.mission >= 5) this.end(true, this.heli ? '飞行结束' : '行动结束')
  }
  damage(t, amount, source, reason) {
    if (t.hp <= 0 || this.cleared) return
    t.hp = Math.max(0, t.hp - amount)
    if (t === this.player) this.event('hurt', t, center(t))
    if (t.hp > 0) return
    this.event('explosion', t, center(t))
    if (t === this.player) {
      this.end(false, reason)
      return
    }
    if (t.team === 1) {
      this.kills++
      this.score += t.ace ? 810 : t.stationary ? 175 : t.type === 'heli' ? 525 : 360
      this.say((source === this.player ? '摧毁 ' : '友军摧毁 ') + t.name, 1.3)
    } else this.say('友军遭到击毁', 1.5)
  }
  reinforce() {
    this.wave++
    this.supply = 0
    const p = this.player
    if (this.wave > 1) {
      p.gun = p.config.gun
      p.ammo = p.config.ammo
      p.decoys = Math.min(p.config.decoys, p.decoys + 2)
      p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.31)
      this.say('第 ' + this.wave + ' 波 · 补给完成', 1.8)
    }
    const n = Math.min(5, 1 + Math.floor(this.wave / 2))
    const facing = Math.max(Math.abs(p.pos.x), Math.abs(p.pos.z)) < 935 ? p.yaw : Math.atan2(-p.pos.x, p.pos.z)
    for (let i = 0; i < n; i++) {
      const a = facing + 0.29 * (i - (n - 1) / 2)
      const pos = p.pos.clone().addScaledVector(forward(a), 110 + i * 67)
      for (const o of this.cover) if (planar(pos, o) < o.r + 9) pos.x = o.x + o.r + 15
      const airborne = this.heli && i % 2 === 1
      this.enemy(airborne ? 'heli' : 'tank', pos.x, pos.z, Math.min(2, (this.wave + i) % 3), airborne ? 24 : 0)
    }
  }
  rate() {
    const hp = this.player.hp / this.player.maxHp
    if (this.mission === 5) this.stars = +(this.kills > 0) + (this.kills >= 4) + (this.kills >= 9)
    else if (this.mission === 6) this.stars = 1 + (this.time >= 45) + (this.time >= 120)
    else
      this.stars =
        this.state === 'won' ? 1 + (hp > 0.55) + (this.time < [100, 68, 128, 110, 52][this.mission]) : 0
  }
  end(won, reason) {
    if (this.state !== 'playing') return
    this.state = won ? 'won' : 'lost'
    this.reason = reason
    if (won)
      this.score += Math.round(
        (240 * this.player.hp) / this.player.maxHp + 95 * this.difficulty + Math.max(0, 180 - this.time),
      )
    this.rate()
  }
  checkpoint() {
    this.event('checkpoint', this.player, this.waypoint || this.player.pos)
    this.score += 140
    this.stage++
    this.hold = 0
    this.waypoint = this.path[this.stage] || null
  }
  progress(dt) {
    if (this.state !== 'playing') return
    const p = this.player,
      m = this.mission,
      h = this.heli
    this.units = this.units.filter((u) => u.hp > 0)
    const enemies = this.units.filter((u) => u.team === 1)
    if (!this.target || this.target.hp <= 0) this.select()
    this.waypoint = this.path[this.stage] || null
    this.radius = h ? 19 : 12
    if (m === 0) {
      if (h && this.stage === 0) {
        this.objective = '升至 12 米以上 · 悬停 2 秒'
        this.hold = p.agl >= 12 && p.speed < 6 ? this.hold + dt : 0
        if (this.hold >= 2) this.checkpoint()
      } else if (h && this.stage < 3) {
        this.objective = '穿过航点  ' + (this.stage - 1) + ' / 2'
        if (p.pos.distanceTo(this.waypoint) < this.radius) this.checkpoint()
      } else if (!h && enemies.length) {
        this.objective = '摧毁靶车  ' + (2 - enemies.length) + ' / 2'
        this.waypoint = null
      } else this.park(dt)
    } else if (m === 2) {
      if (this.waypoint) {
        this.objective = h
          ? '低空穿越  ' + this.stage + ' / 3 · 限高 60 m'
          : '占领路口  ' + this.stage + ' / 2'
        if (h && p.agl > 60) {
          this.exposed += dt
          this.objective = '超过限高 · 立即下降'
          if (this.exposed > 4) return this.end(false, '遭敌方雷达发现')
        } else this.exposed = 0
        if (p.pos.distanceTo(this.waypoint) < this.radius && (!h || p.agl > 6)) {
          this.checkpoint()
          if (h && this.stage === 3) {
            this.enemy('tank', 14, -645, 1)
            this.enemy('tank', -44, -749, 0)
            this.say('解除限高 · 发现伏兵')
          }
          if (!h && this.stage === 1) {
            this.enemy('tank', -31, -254, 0)
            this.enemy('tank', 33, -326, 1)
          }
          if (!this.target) this.select()
        }
      } else if (enemies.length) this.objective = '消灭剩余守军 · ' + enemies.length
      else this.victory('峡谷通道已打通')
    } else if (m === 5) {
      if (!enemies.length) {
        this.reinforce()
        this.select()
      }
      this.objective = '第 ' + this.wave + ' 波 · 摧毁 ' + this.kills
      this.rate()
    } else if (m === 6) {
      this.objective = h ? '自由飞行 · 雪谷' : '自由驾驶 · 雪谷'
      this.score = Math.floor(this.time * 2)
      this.rate()
    } else if (m === 3 && h && !enemies.length) this.park(dt)
    else {
      this.waypoint = null
      if (m === 3 && !h && enemies.some((e) => e.pos.z >= 42)) return this.end(false, '敌军突破了防线')
      const task = m === 1 ? '歼灭巡逻队' : m === 4 ? '迎战王牌' : h ? '清除火力' : '守住基地'
      this.objective = task + ' · 剩余 ' + enemies.length
      if (!enemies.length) {
        if (m === 1 && this.stage === 0) {
          this.stage = 1
          this.say('公路北侧出现增援')
          this.enemy('tank', -48, -410, 2)
          this.enemy('tank', 58, -496, 1)
          this.select()
        } else this.victory(m === 4 ? '王牌已被击败' : '作战目标达成')
      }
    }
    if (this.target && !p.gun && !p.ammo) {
      if (!this.supply) this.supply = this.time + 7
      if (this.time >= this.supply) {
        p.gun = h ? 180 : 8
        p.ammo = h ? 2 : 110
        this.supply = 0
        this.say('紧急弹药补给完成')
      } else this.objective = '紧急补给 · ' + Math.ceil(this.supply - this.time) + ' 秒'
    }
  }
  victory(reason) {
    // Keep the final hit in view for a moment before the results screen.
    this.objective = reason
    if (!this.cleared) this.cleared = this.time
    if (this.time - this.cleared >= 1.35) this.end(true, reason)
  }
  park(dt) {
    const p = this.player
    this.landing = true
    this.radius = this.heli ? 14 : 12
    const close = planar(p.pos, this.waypoint) < this.radius
    this.objective = close
      ? this.heli
        ? '缓慢下降 · 保持停稳'
        : '刹车并停稳'
      : this.heli
        ? '前往接应点降落'
        : '驶入停车区'
    this.hold = close && p.onGround && Math.abs(p.speed) < 0.46 ? this.hold + dt : 0
    if (this.hold > 0.75) this.end(true, this.heli ? '安全着陆' : '停车完成')
  }
  step(dt, c = {}) {
    if (this.state !== 'playing') return
    this.time += dt
    if (this.time >= this.until) this.message = ''
    for (const key of edge) {
      if (c[key] && !this.buttons[key]) this.press(key)
      this.buttons[key] = !!c[key]
    }
    if (this.state !== 'playing') return
    const p = this.player
    for (const u of this.units) {
      if (u.hp <= 0) continue
      const player = u === p
      if (!player && this.time >= u.thinkAt) this.think(u)
      const command = player ? (c.assist ? this.assisted() : c) : u.steering
      motion(this, u, command, dt)
      if (u.hp <= 0) continue
      weapons(this, u, command, player ? this.target : u.engagement, dt)
    }
    flight(this, dt)
    this.progress(dt)
  }
  assisted() {
    const p = this.player,
      t = this.target,
      h = this.heli
    let c = { brake: true }
    if (this.waypoint && (!t || this.mission === 2)) c = travel(p, this.waypoint, this.landing)
    else if (t) {
      const d = distance(p, t)
      const heightGoal = h ? height(this.map, p.pos.x, p.pos.z) + clip(d * 0.19, 12, 44) : 0
      const destination = t.pos.clone().setY(heightGoal)
      c = travel(p, destination, false, h ? 65 : 46)
      if (h) {
        c.strafe = 0.32 * Math.sin(this.time * 0.71)
        c.brake = false
      }
    }
    if (t) {
      const clear = visible(this, center(p), center(t))
      const aligned = this.bore.distanceTo(center(t)) < Math.max(2, distance(p, t) * 0.029)
      c.fire = clear && aligned && this.time > 0.6 && t.cover <= 0
      c.alt = h
        ? this.time > 1.15 && p.lock === 1
        : clear && aligned && this.time > 1.2 && t.cover <= 0 && p.reload > 0
      if ((this.incoming || p.hp < p.maxHp * 0.73) && p.cooldown <= 0 && p.decoys) decoy(this, p)
    }
    c.assist = true
    return c
  }
  think(u) {
    u.thinkAt = this.time + 0.085
    if (u.stationary) return
    const t = nearest(
      u,
      this.units.filter((v) => v.team !== u.team && v.hp > 0),
    )
    if (t !== u.engagement) {
      u.lock = 0
      u.engagement = t
    }
    if (!t) {
      u.steering = { brake: true }
      return
    }
    const d = distance(u, t),
      h = u.type === 'heli'
    const canSee = visible(this, center(u), center(t))
    const destination = t.pos.clone()
    const phase = this.time * 0.55 + u.id * 1.24
    if (h) destination.y = height(this.map, u.pos.x, u.pos.z) + 23 + Math.sin(phase) * 6
    const c = travel(u, destination, false, canSee ? (h ? 80 : u.ace ? 36 : 54) : 12)
    if (u.advancing) {
      Object.assign(c, travel(u, V(u.pos.x, 0, 63), false, 0))
      c.forward *= 0.64
    } else if (h) {
      c.strafe = (u.ace ? 0.65 : 0.38) * Math.sin(phase)
      c.brake = false
    } else if (!canSee && d > 27) {
      c.turn = clip(c.turn + 0.58 * Math.cos(phase), -1, 1)
    } else if (u.ace && d < 67) {
      c.forward = 0.44 * Math.cos(phase * 0.62)
      c.turn = 0.47 * Math.sin(phase * 0.75)
      c.brake = false
    }
    if (
      u.cooldown <= 0 &&
      u.decoys &&
      u.team === 1 &&
      ((this.shots.some((b) => b.target === u) && this.random() < [0.013, 0.043, 0.13][this.difficulty]) ||
        (u.hp < u.maxHp * 0.42 && u.ace && u.decoys === u.config.decoys))
    )
      decoy(this, u)
    if (canSee && t.cover <= 0 && d < 820 && this.time >= u.readyAt) {
      const burst = (this.time + u.id * 0.11) % 1.75
      c.fire = h ? burst < 0.52 : t.type === 'tank' || (d > 140 && burst < 0.26)
      c.alt = h ? u.lock === 1 && this.time > u.readyAt + 1.5 : burst < 0.85 && t.type === 'heli'
    }
    u.steering = c
  }
}

function travel(u, goal, landing = false, standOff = 0) {
  const d = planar(u.pos, goal)
  const offset = wrap(Math.atan2(goal.x - u.pos.x, u.pos.z - goal.z) - u.yaw)
  const far = d > standOff + 1
  const c = { turn: d < 2 ? 0 : clip(offset * 2.1, -1, 1) }
  const remaining = Math.max(0, d - standOff)
  if (u.type === 'heli') {
    const targetSpeed = Math.min(44, Math.sqrt(remaining * 5.55))
    const heading = forward(u.yaw)
    const fore = u.vel.dot(heading)
    const side = u.vel.dot(forward(u.yaw + Math.PI / 2))
    c.forward = clip((targetSpeed * Math.cos(offset) - 0.16 * fore) / u.config.speed, -0.52, 0.8)
    c.strafe = clip((targetSpeed * Math.sin(offset) - 0.28 * side) / (u.config.speed * 0.37), -0.48, 0.48)
    const y = landing ? goal.y + Math.min(19, Math.max(-1.5, (d - 5) * 0.26)) : goal.y
    const error = y - u.pos.y
    c.lift = clip(error * 0.17 - u.vel.y * 0.046, -0.85, 1)
    if (landing && d < 7) c.lift = -0.64
  } else {
    c.forward = far && Math.abs(offset) < 1.24 ? clip((Math.sqrt(remaining * 8.2) - u.speed) * 0.52, 0, 1) : 0
    c.brake = !far || remaining * 8.2 < u.speed * u.speed - 1
  }
  return c
}
