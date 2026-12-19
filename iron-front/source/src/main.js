import './style.css'
import './hud.css'
import { Hud } from './hud.js'
import { DEFAULT_SIZE, SIZES, sizeLabel, sizeName } from './sizes.js'
import { FieldOps, coverName } from './fieldOps.js'
import { normalizeMap, mineSites } from './customMaps.js'
import { openEditor } from './editor.js'
import { visibleTo } from './fog.js'
import { Network } from './network.js'
import { MAPS, loadMaterials, cartography, survey, clamp } from './world.js'
import { Match, TYPES, DROP_COST, TASKS, dist, turn, wrap, inside, point } from './sim.js'
import { View } from './view.js'
import { AudioFX } from './sound.js'
import { icon } from './icons.js'

const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)]
const groups = [
  ['tank', 'ifv', 'rocket'],
  ['heli', 'jet'],
  ['power', 'barracks', 'factory', 'airfield'],
  ['rifle', 'at', 'engineer'],
  ['bunker', 'sentry', 'sam'],
  ['miner', 'refinery'],
]
const hauling = {
  outbound: '前往矿区',
  loading: '采集中',
  returning: '满载返厂',
  unloading: '卸载中',
  waiting: '等待调度',
  manual: '手动驾驶',
  moving: '前往目标',
  hold: '暂停采矿',
}
const notes = {
  miner: '自动采矿并运回精炼厂。右键点击金色矿区可指派矿车。每车可装 600。',
  refinery: '接收采矿车卸下的矿石，将其转化为资金。靠近矿区建造可缩短运输距离。',
  rifle: '火力压制 · 6 秒内加快射速，承受伤害降低 35%',
  at: '破甲弹 · 立即装填，12 秒内下一枚火箭弹威力增至 2.65 倍',
  engineer: '自动维修邻近装备。战地抢修可连续 7 秒修复周围友军和建筑',
  barracks: '训练三种步兵，与机场配合可呼叫空降',
  bunker: '对地持续扫射，擅长阻击步兵',
  sam: '攻击空中单位和伞兵。供电正常、装填就绪时可拦截空袭',
  tank: '重装甲突击，适合正面作战',
  ifv: '高机动连射，快速争夺补给站',
  rocket: '远程范围打击，需前排掩护',
  heli: '可悬停，火箭弹支援地面部队',
  jet: '垂直起降，适合高速突袭',
  factory: '单独生产装甲车辆，可并行生产',
  power: '增加 60 点电力',
  airfield: '生产武装直升机和垂直起降战机',
  sentry: '自动攻击范围内的敌人',
  hq: '守住指挥中心，靠近基地可维修载具',
}
const fmt = (x) => Math.floor(x).toLocaleString('en-US')
const clock = (t) => [Math.floor(t / 60), Math.floor(t % 60)].map((v) => ('0' + v).slice(-2)).join(':')
const health = (u) =>
  '<label><meter min="0" max="' +
  u.def.hp +
  '" low="' +
  u.def.hp * 0.3 +
  '" high="' +
  u.def.hp * 0.56 +
  '" optimum="' +
  u.def.hp +
  '" value="' +
  Math.ceil(u.hp) +
  '"></meter>' +
  Math.ceil(Math.max(0, u.hp)) +
  ' / ' +
  u.def.hp +
  '</label>'
const hot = (k, msg) => '<kbd>' + k + '</kbd>' + msg
const panelHead = (title, id) =>
  '<h2>' +
  title +
  '<small>' +
  id +
  '</small><button data-close aria-label="关闭">' +
  icon('close') +
  '</button></h2>'
const touchControl = matchMedia('(pointer:coarse)').matches
const tacticalGuide = touchControl
  ? hot('轻点', '选择 / 下令') + hot('单指拖动', '平移') + hot('双指', '缩放')
  : hot('左键', '框选 / 双击同类') +
    hot('右键', '移动 / 攻击') +
    hot('WASD', '平移') +
    hot('滚轮', '缩放') +
    hot('中键拖动', '转动视角') +
    hot('I', '全选步兵') +
    hot('G', '驾驶飞机')

class App {
  constructor(tex) {
    this.high = localStorage.getItem('iron-quality') !== 'low'
    this.muted = localStorage.getItem('iron-sound') === 'off'
    this.sound = new AudioFX()
    this.sound.mute(this.muted)
    this.pointer = { x: -100, y: -100 }
    this.view = new View(this, tex)
    this.keys = {}
    this.mapPreviews = new Map()
    this.touches = new Map()
    this.mapSize = DEFAULT_SIZE
    this.startCash = 4800
    this.customMap = null
    this.sensitivity = clamp(Number(localStorage.getItem('iron-sensitivity')) || 1, 0.25, 2.5)
    this.edgePan = localStorage.getItem('iron-edge-pan') !== 'off'
    this.net = new Network(this)
    this.ops = new FieldOps(this)
    this.hud = new Hud(this)
    $('#missions').innerHTML = Object.entries(TASKS)
      .map(
        ([key, o]) =>
          '<p data-task="' +
          key +
          '"><i>' +
          icon('diamond') +
          '</i>' +
          o.title +
          '<small>+' +
          o.reward +
          '</small></p>',
      )
      .join('')
    this.bind()
    this.start(0, 1)
    this.last = performance.now()
    requestAnimationFrame((t) => this.loop(t))
  }
  start(map, difficulty, versus = false, options = {}) {
    document.body.classList.remove('clean-view')
    const data = typeof map === 'object' ? normalizeMap(map) : MAPS[map]
    if (!data) throw new Error('无效战区')
    this.mapInfo = data
    this.mapSize = options.size ?? this.mapSize
    if (data.i === -1) this.customMap = data
    this.startCash = options.cash ?? this.startCash
    this.lobbyCash = this.lobbyMap = this.lobbyLevel = this.lobbySize = null
    if (!versus) this.net.disconnect()
    this.paused = false
    this.mode = 1
    this.driver = null
    this.selection = []
    this.speed = 1
    this.intent = ''
    this.build = null
    this.look = this.pitch = 0
    this.miniDrag = false
    this.release()
    this.map = data.i
    this.level = difficulty
    const w = this.view.reset(data, this.mapSize)
    const seat = versus ? this.net.team : 0
    this.game = new Match(
      w,
      (k, u) => {
        if (k === 'spawn' && seat) u.team ^= 1
        this.event(k, u)
      },
      difficulty,
      versus,
      { ...options, cash: this.startCash },
    )
    this.game.events = this.event.bind(this)
    if (seat) {
      this.game.hero = this.game.north
      this.view.focus = point(w.m.away, -68 - w.shift)
      this.view.yaw += Math.PI
    }
    this.game.updateEconomy()
    this.view.addNodes(this.game.nodes, this.game.mines)
    this.ops.reset()
    this.view.addField(this.game)
    this.mined = 0
    $('#mineBonus').classList.remove('paid')
    this.selection = [this.game.mobile.find((u) => u.kind === 'rifle') || this.game.hero]
    this.hoverTip = null
    this.unitId = ''
    this.queueId = ''
    this.lastUi = -1
    this.problem = ''
    this.pendingDrop = 0
    this.close()
    this.tab(3)
    this.renderMode()
    this.readout()
    this.view.render(0.016)
    $('#mapName b').textContent = w.m.name
    $('#mapSize').textContent = sizeName(w.size) + '  ' + w.size + ' m'
    $('#mini').setAttribute('aria-label', w.m.name + ' ' + sizeLabel(w.size) + ' 战术地图')
    $('#sound').innerHTML = icon(this.muted ? 'mute' : 'sound')
    $('#boot').hidden = true
    $('#toast').className = ''
  }
  event(key, o) {
    const v = this.view
    if (key === 'impact' && o.strategic) return
    if (key === 'spawn') v.spawn(o)
    if (key === 'collapse') {
      if (visibleTo(this.game, 0, o)) {
        v.field.collapse(o)
        this.sound.play('destroy', 'tank', dist(o, this.driver || v.focus))
        this.toast(coverName(o) + '  ·  已摧毁')
      }
      return
    }
    if (key === 'intercept') {
      v.field.air.intercept(o)
      this.sound.play(o.team ? 'order' : 'warn')
      this.toast(o.team ? '防空导弹已拦截敌机' : '遭遇防空拦截  ·  战机中止投弹')
      return
    }
    if (key === 'airlift' || key === 'scan' || key === 'raid') {
      v.field.air.start(key, o)
      if (key === 'raid') {
        this.sound.play(o.team ? 'warn' : 'order')
        this.toast(o.team ? '警报  ·  敌机来袭，请撤离标记区域' : '空中打击  ·  战机已出动')
      } else if (key === 'scan') this.toast('侦察机已抵达  ·  视野共享 18 秒')
      else if (o.team) this.toast('警报  ·  发现敌方空降兵')
      return
    }
    if (key === 'bomb') {
      v.fx.impact({ ...o, u: { kind: 'rocket' } })
      this.ops.observe('detonate', o)
      const d = dist(o, this.driver || v.focus)
      this.sound.play('impact', 'jet', d)
      v.shake = Math.max(v.shake, 0.54 * Math.max(0, 1 - d / 85))
      return
    }
    if (key === 'launch' || key === 'detonate') {
      v.field[key](o)
      if (key === 'launch') {
        this.sound.play(o.team ? 'warn' : 'fire', 'missile', 0)
        this.toast(o.team ? '警报  ·  敌方导弹来袭' : '导弹已发射  ·  ' + o.flight.toFixed(1) + ' 秒后命中')
      } else {
        this.ops.observe(key, o)
        this.sound.play('impact', 'missile', dist(o, this.driver || v.focus))
      }
      return
    }
    if (key === 'hide') return v.remove(o, true)
    if (key === 'destroy' && o.team && !visibleTo(this.game, 0, o)) return v.remove(o, true)
    if (key === 'fire' && o.u.team && !visibleTo(this.game, 0, o.u)) return
    if (key === 'impact' && !visibleTo(this.game, 0, o)) return
    if (key === 'mission' && o.team === 0) {
      this.toast(o.text)
      this.sound.play('build')
    }
    if (key === 'note') {
      this.toast(o)
      if (o.includes('预警') || o.includes('敌军')) this.sound.play('warn')
      if (o.includes('完成') || o.includes('就绪')) this.sound.play('build')
    }
    if (key === 'hit') {
      v.hit = 0.16
      this.sound.play('hit')
    }
    if (key === 'end') {
      this.sound.play(o)
      const finishedGame = this.game
      setTimeout(() => {
        if (finishedGame === this.game && this.game.finished) this.dialog('end')
      }, 500)
    }
    if (key === 'destroy') {
      if (!o.def.foot) this.sound.play('destroy', o.kind, dist(o, this.driver || v.focus))
      v.remove(o)
      this.selection = this.selection.filter((x) => x !== o)
      if (o === this.driver) {
        this.switch(1)
        this.toast((o.def.foot ? '士兵阵亡' : '载具被摧毁') + '  ·  已返回指挥视角')
      } else if (!o.team) this.toast(o.def.name + '  ·  已损失')
    }
    if (key === 'fire' || key === 'impact') {
      this.ops.observe(key, o)
      let p = key === 'fire' ? o.u : o,
        d = dist(p, this.driver || v.focus)
      v.fx[key](o)
      this.sound.play(key, o.u.kind, d)
      const magnitude = o.u.def.foot
        ? o.u.kind === 'at'
          ? 0.18
          : 0.026
        : o.u.kind === 'bunker'
          ? 0.055
          : o.u.kind === 'ifv'
            ? 0.12
            : 0.5
      if (this.driver || key === 'impact') v.shake = Math.max(v.shake, magnitude * Math.max(0, 1 - d / 35))
    }
  }
  loop(t) {
    let dt = Math.max(0, Math.min((t - this.last) / 1000, 0.1))
    this.last = t
    if (!this.paused && !document.hidden) {
      const v = this.view,
        k = this.keys
      if (this.mode === 1) {
        let x = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0)
        let z = (k.KeyS || k.ArrowDown ? 1 : 0) - (k.KeyW || k.ArrowUp ? 1 : 0)
        if (
          this.edgePan &&
          this.onField &&
          !this.touches.size &&
          !this.drag &&
          !this.miniDrag &&
          document.hasFocus()
        ) {
          const edge = (v, size) =>
            v < 0 || v > size ? 0 : v < 12 ? (v - 12) / 12 : v > size - 12 ? (v - size + 12) / 12 : 0
          x += edge(this.pointer.x, innerWidth)
          z += edge(this.pointer.y, innerHeight)
        }
        let l = v.range * dt * (k.ShiftLeft ? 1.55 : 0.78)
        v.yaw += dt * 1.2 * ((k.KeyE ? 1 : 0) - (k.KeyQ ? 1 : 0))
        v.focus.x = inside(v.focus.x + l * (x * Math.cos(v.yaw) + z * Math.sin(v.yaw)), this.game.half)
        v.focus.z = inside(v.focus.z + l * (z * Math.cos(v.yaw) - x * Math.sin(v.yaw)), this.game.half)
      }
      if (this.net.live) this.net.update(dt)
      let remain = this.net.live ? 0 : dt * this.speed
      while (remain > 0) {
        const delta = Math.min(remain, 0.034)
        this.game.tick(delta, this.driver, (u, s) => this.drive(u, s))
        remain -= delta
      }
      v.render(dt * this.speed)
      this.sound.update(this.driver, false)
      if (t - this.lastUi > 90) {
        this.readout()
        this.lastUi = t
      }
    }
    requestAnimationFrame((t) => this.loop(t))
  }
  control(dt) {
    const k = this.keys
    const speed = (k.KeyW ? 1 : 0) - (k.KeyS ? (this.driver.def.foot ? 1 : 0.56) : 0)
    const steer = (k.KeyA ? 1 : 0) - (k.KeyD ? 1 : 0)
    const ascend = (k.KeyE ? 1 : 0) - (k.KeyQ ? 1 : 0)
    this.look = wrap(this.look + dt * ((k.ArrowLeft ? 1 : 0) - (k.ArrowRight ? 1 : 0)) * 1.55)
    this.pitch = clamp(
      this.pitch + dt * ((k.ArrowUp ? 1 : 0) - (k.ArrowDown ? 1 : 0)) * 0.75,
      this.mode === 2 && !this.driver.def.air && !this.driver.def.foot ? -0.19 : -1.1,
      0.55,
    )
    const tap = !!this.shotQueued
    this.shotQueued = false
    return {
      speed,
      steer,
      strafe: -steer,
      sprint: !!(k.ShiftLeft || k.ShiftRight),
      climb: ascend,
      tap,
      fire: !this.orbit && !!(this.trigger || k.Space || tap),
    }
  }
  drive(u, dt) {
    const { speed, steer, strafe, sprint, climb: ascend, fire } = this.control(dt)
    const g = this.game,
      yaw = u.yaw
    if (u.def.foot) g.walk(u, dt, speed, strafe, this.look, this.pitch, sprint)
    else {
      const correction = u.def.air ? clamp(wrap(this.look - u.yaw) * 3, -1, 1) : 0
      g.adjust(u, dt, speed * u.def.speed, clamp(steer + correction, -1, 1), ascend)
      if (steer) this.look = wrap(this.look + wrap(u.yaw - yaw))
      u.aim = turn(u.aim, this.look, dt * 4.6)
    }
    if (fire && u.def.damage && u.cd <= 0) {
      const { p, e } = this.view.target()
      g.fire(u, p, e, true)
    }
  }
  release() {
    this.orbit = null
    this.touches.clear()
    this.pinch = null
    this.drag = null
    this.keys = {}
    this.scope = false
    this.freeAim = false
    this.onField = false
    this.trigger = false
    this.shotQueued = false
    this.miniDrag = false
    if (document.pointerLockElement) document.exitPointerLock()
  }
  lockMouse() {
    if (!this.driver || this.paused) return
    this.freeAim = true
    if (document.pointerLockElement || this.lockPending) return
    const canvas = this.view.renderer.domElement
    if (!canvas.requestPointerLock) return
    this.lockPending = true
    try {
      canvas.requestPointerLock()?.catch(() => {
        this.lockPending = false
      })
    } catch {
      this.lockPending = false
    }
  }
  switch(mode, chosen) {
    this.orbit = null
    this.shotQueued = false
    const g = this.game
    let u =
      chosen ||
      this.selection.find((u) => !u.def.building && u.hp > 0) ||
      g.units.find((t) => !t.team && !t.def.building && !t.def.capacity && t.hp > 0) ||
      g.mobile.find((t) => t.hp > 0)
    if (mode !== 1 && !u) return this.toast('请先训练士兵或生产载具')
    if (mode !== 1 && u.def.foot && u.alt > 0) return this.toast('着陆后可接管士兵')
    if (mode !== 1 && this.net.live && this.net.partnerId === u.id) return this.toast('队友正在操控该单位')
    const old = this.driver
    if (mode === 1) {
      if (old) {
        this.view.focus = point(old.x, old.z)
        this.view.yaw = old.yaw + 0.34
        this.view.zoom = this.view.range = old.def.air ? Math.max(76, old.alt * 2.5) : old.def.foot ? 37 : 57
      }
      this.driver = null
      this.release()
      this.net.send('drive', { id: 0 })
    } else {
      this.driver = u
      this.freeAim = true
      this.onField = false
      this.selection = [u]
      if (!u.enterId) u.path = []
      u.target = null
      u.attackCoverId = 0
      u.capture = null
      u.hold = false
      g.running = true
      this.scope = false
      if (old !== u) this.look = u.def.air || u.kind === 'miner' ? u.yaw : u.aim
      this.pitch = u.def.foot
        ? mode === 2
          ? -0.033
          : -0.105
        : mode === 2
          ? u.def.air
            ? -0.24
            : -0.043
          : u.def.air
            ? -0.335
            : -0.155
      this.trigger = false
    }
    this.intent = ''
    this.mode = mode
    this.setBuild(null)
    this.renderMode()
    this.unitId = ''
    this.sound.play('mode')
    if (mode === 1) this.guide()
    this.view.units(0)
    this.view.setCamera(0.016)
  }
  pilot() {
    const list = this.game.mobile.filter((u) => u.def.air && u.hp > 0 && u.id !== this.net.partnerId)
    if (!list.length) return this.toast('请从空军菜单生产飞机')
    const u = list[(list.indexOf(this.selection[0]) + 1) % list.length]
    this.switch(this.mode === 2 ? 2 : 3, u)
    this.toast(u.def.name + '  ·  Q 降低 / E 升空')
  }
  cycle(direction = 1) {
    const list = this.game.units.filter(
      (u) =>
        !u.team &&
        !u.def.building &&
        u.hp > 0 &&
        (!this.driver || (!(u.def.foot && u.alt) && (!this.net.live || this.net.partnerId !== u.id))),
    )
    if (!list.length) return this.toast('没有可接管的单位')
    const u = list[(list.indexOf(this.selection[0]) + direction + list.length) % list.length]
    if (this.driver) this.switch(this.mode, u)
    else {
      this.select([u])
      this.view.focus = point(u.x, u.z)
    }
    this.toast(u.def.name + '  ·  ' + u.def.code)
  }
  renderMode() {
    this.hud.close()
    this.hud.order('')
    document.body.classList.toggle('driving', !!this.driver)
    document.body.classList.toggle('hauling', this.driver?.kind === 'miner')
    document.body.classList.toggle('airborne', !!this.driver?.def.air)
    document.body.classList.toggle('onfoot', !!this.driver?.def.foot)
    document.body.classList.toggle('pilot', this.mode === 2 && !!this.driver?.def.air)
    $$('[data-mode]').forEach((b) => b.classList.toggle('active', +b.dataset.mode === this.mode))
    const u = this.driver
    $('#guide').innerHTML = u
      ? hot('WASD', u.def.foot ? '移动' : u.def.air ? '飞行' : '驾驶') +
        (u.def.foot ? hot('Shift', '冲刺') : '') +
        (u.def.air ? hot('Q / E', '降 / 升') : '') +
        hot('鼠标', '转动视角') +
        (this.mode === 3 ? hot('Alt + 鼠标', '环绕') + hot('滚轮', '远近') : '') +
        (u.kind === 'miner' ? hot('靠近矿区', '装载') : hot('左键', '开火')) +
        hot('右键', '变焦') +
        hot('Tab', '换人 / 换车') +
        hot('1', '指挥')
      : tacticalGuide
    this.readout()
  }
  select(list, append = false) {
    this.selection = append ? [...new Set([...this.selection.filter((u) => !u.def.building), ...list])] : list
    this.intent = ''
    this.unitId = ''
    this.readout()
    this.sound.play('select')
  }
  findMiner() {
    if (this.driver) this.switch(1)
    const trucks = this.game.mobile.filter((u) => u.kind === 'miner' && u.hp > 0)
    this.tab(5, true)
    if (!trucks.length) return this.toast('请先生产采矿车')
    const u = trucks[(trucks.indexOf(this.selection[0]) + 1) % trucks.length]
    this.select([u])
    const nearby = this.game.mines.slice().sort((m, n) => dist(m, u) - dist(n, u))[0]
    const goal = this.game.mines[u.mineId] || nearby
    const k = Math.min(0.35, 15 / Math.max(dist(u, goal), 1))
    this.view.focus = point(u.x + (goal.x - u.x) * k, u.z + (goal.z - u.z) * k)
    this.view.range = this.view.zoom = 83
    this.view.tilt = 0
    if (!this.net.live) this.game.running = true
    this.toast(touchControl ? '采矿车  ·  轻点矿区指定采集地点' : '采矿车  ·  右键点击矿区指定采集地点')
  }
  dispatch() {
    const u = this.selection.find((x) => x.kind === 'miner')
    if (!u) return this.findMiner()
    const open = this.game.mines.filter((m) => m.ore > 0 && visibleTo(this.game, 0, m))
    const mine = (open.length ? open : this.game.mines.slice()).sort((a, b) => dist(a, u) - dist(b, u))[0]
    this.send(mine)
    this.toast('自动采矿  ·  矿区 ' + (mine.id + 1))
  }
  infantry() {
    const squad = this.game.mobile.filter((u) => u.hp > 0 && u.def.foot && u.id !== this.net.partnerId)
    if (!squad.length) return this.toast('请先在兵营训练士兵')
    this.setBuild(null)
    this.select(squad)
    this.tab(3)
  }
  skill() {
    const list = (this.driver ? [this.driver] : this.selection).filter((u) => u.def.foot && u.hp > 0)
    if (!list.length) return this.toast('请先选择步兵')
    if (this.net.live) this.net.send('skill', { ids: list.map((u) => u.id) })
    else this.game.skill(list)
    this.sound.play('select')
    this.readout()
  }
  callDrop(p) {
    const g = this.game,
      error = g.canDrop(p)
    if (error) return this.toast(error)
    if (this.net.live) {
      this.pendingDrop = g.seq
      this.net.send('drop', { x: p.x, z: p.z })
    } else {
      const squad = g.drop(p)
      if (!squad) return
      this.select(squad)
    }
    this.intent = ''
    this.problem = ''
    this.guide()
    this.view.focus = point(p.x, p.z)
    this.view.tilt = 0
    this.view.range = this.view.zoom = 128
    this.view.ripple = { p, attack: false, end: this.view.clock + 1 }
    this.sound.play('order')
  }
  capture(n) {
    if (!n) return this.toast('选择 A、B 或 C 补给站')
    const g = this.game
    let list = this.selection.filter((u) => !u.def.building && !u.def.air && !u.def.capacity && u.hp > 0)
    if (!list.length && this.selection.some((u) => u.def.capacity))
      return this.toast('采矿车无法占领补给站，请选择步兵或装甲部队')
    if (!list.length) {
      list = g.mobile.filter((u) => u.def.foot)
      if (list.length) this.select(list)
    }
    if (!list.length) return this.toast('占领需要地面部队')
    if (this.net.live) this.net.send('order', { ids: list.map((u) => u.id), mode: 'capture', node: n.id })
    else g.order(list, n, null, 'capture')
    this.view.ripple = { p: n, attack: false, end: this.view.clock + 1 }
    this.toast(list.length + ' 个单位  ·  ' + (n.owner === 0 ? '驻守 ' : '夺取 ') + n.id + ' 区补给站')
    this.sound.play('order')
    this.intent = ''
    this.guide()
  }
  send(p, enemy, attack = false) {
    const mobile = this.selection.filter(
      (u) =>
        !u.def.building &&
        (!(attack || enemy) || !u.def.capacity) &&
        !(this.net.live && this.net.partnerId === u.id),
    )
    if (!mobile.length) {
      this.toast(
        this.net.partnerId && this.selection.some((u) => u.id === this.net.partnerId)
          ? '队友正在操控该单位'
          : this.selection.some((u) => u.def.capacity)
            ? '采矿车没有武器，请选择作战单位'
            : '请先选择作战单位',
      )
      return
    }
    const mode = attack || enemy ? 'attack' : 'move'
    if (this.net.live)
      this.net.send('order', { ids: mobile.map((u) => u.id), x: p.x, z: p.z, enemy: enemy?.id, mode })
    else this.game.order(mobile, p, enemy, mode)
    this.view.ripple = { p: point(p.x, p.z), attack: mode === 'attack', end: this.view.clock + 1 }
    this.sound.play('order')
    this.intent = ''
    this.guide()
  }
  action(key) {
    this.setBuild(null)
    switch (key) {
      case 'dispatch':
        this.dispatch()
        break
      case 'skill':
        this.skill()
        break
      case 'infantry':
        this.infantry()
        break
      case 'capture':
        this.intent = 'capture'
        break
      case 'drop':
        if (this.intent === 'drop') {
          this.intent = ''
          break
        }
        const error = this.game.dropRequirement()
        if (error) return this.toast(error)
        this.intent = 'drop'
        this.problem = ''
        if (!this.hud.compact) this.toast('呼叫空降兵  ·  选择落点或补给站，4 人空降')
        break
      case 'drive':
        this.switch(3)
        break
      case 'all':
        this.select(
          this.game.mobile.filter(
            (u) => u.hp > 0 && !u.def.capacity && !(this.net.live && this.net.partnerId === u.id),
          ),
        )
        break
      case 'stop':
        if (this.net.live) this.net.send('order', { ids: this.selection.map((u) => u.id), mode: 'hold' })
        else this.game.order(this.selection, null, null, 'hold')
        this.toast('停止前进  ·  原地防守')
        this.intent = ''
        break
      case 'attack':
      case 'move':
        this.intent = key
        break
      case 'focus': {
        let a = this.selection[0]
        if (a) this.view.focus = point(a.x, a.z)
        break
      }
      case 'build':
        this.tab(2, true)
        break
    }
    this.guide()
  }
  guide() {
    if (this.driver) return
    const compact = this.hud.compact
    const issue = compact && !this.onField ? '' : this.problem
    let s =
      this.intent === 'attack'
        ? '攻击前进  ·  左键指定目标'
        : this.intent === 'move'
          ? '移动  ·  左键指定位置'
          : ''
    if (this.intent === 'shelter') s = '驻防  ·  左键点击驻防楼或战壕'
    if (this.intent === 'scan') s = '侦察  ·  ' + (issue || '指定中心，半径 78 米')
    if (this.intent === 'raid')
      s = '空中打击  ·  ' + (issue || (compact ? '选择投弹目标' : '指定目标，沿航线连续投弹'))
    $('#raidAxis').hidden = this.intent !== 'raid'
    $('#raidAxis b').textContent = '航向 · ' + (this.ops.axis === 'ew' ? '东西' : '南北')
    if (this.intent === 'strike')
      s = '导弹支援  ·  ' + (issue || (compact ? '选择可见目标，半径 20 米' : '左键指定目标，打击半径 20 米'))
    if (this.intent === 'capture')
      s = compact ? '占领  ·  请选择补给站' : '占领  ·  选择补给站，或点击左方 A / B / C'
    if (this.intent === 'drop') s = '空降  ·  ' + (issue || (compact ? '选择 4 人小队落点' : '左键确认落点'))
    if (this.build)
      s = TYPES[this.build].name + '  ·  ' + (issue || (compact ? '距己方建筑 62 米内' : '左键放置建筑'))
    this.hud.order(s.replace('左键点击', '点击').replace('左键', '点击'))
    $('#guide').innerHTML = s
      ? touchControl
        ? s.replace('左键点击', '轻点').replace('左键', '轻点')
        : s + hot('Esc', '取消')
      : tacticalGuide
    $('#drop')?.classList.toggle('active', this.intent === 'drop')
    $('#points').classList.toggle('choose', this.intent === 'capture' || this.intent === 'drop')
    $$('[data-act]').forEach((b) => b.classList.toggle('active', this.intent === b.dataset.act))
  }
  setBuild(kind) {
    if (this.intent === 'drop' && kind) this.intent = ''
    this.build = kind
    this.problem = ''
    this.view.preview(kind)
    if (kind) {
      this.intent = ''
      if (!this.hud.compact) this.toast('在己方建筑 62 米内选择空地')
    }
    $$('[data-buy]').forEach((b) => b.classList.toggle('active', b.dataset.buy === kind))
    this.guide()
  }
  tab(id, open = false) {
    if (open) this.hud.open('shop')
    this.intent = ''
    this.setBuild(null)
    this.tabId = id
    $('#mineSummary').classList.toggle('show-mining', id === 5)
    $$('[data-tab]').forEach((b) => b.classList.toggle('active', +b.dataset.tab === id))
    $('#cards').innerHTML = groups[id]
      .map(
        (k) =>
          '<button data-buy="' +
          k +
          '" aria-label="' +
          TYPES[k].name +
          '"><img src="' +
          this.view.thumbs[k] +
          '" alt=""><b>' +
          TYPES[k].name +
          '</b><small>' +
          icon('coin') +
          fmt(TYPES[k].cost) +
          '</small></button>',
      )
      .join('')
    if (id === 5)
      $('#cards').insertAdjacentHTML(
        'beforeend',
        '<button id="haulStats" title="轮换采矿车 L"><span>运输车 <b id="truckCount"></b></span><span>运载中 <b id="loaded"></b></span><strong>定位矿车　L</strong></button>',
      )
    if (id === 3)
      $('#cards').insertAdjacentHTML(
        'beforeend',
        '<button id="drop" title="空降小队 · T" aria-label="空降小队">' +
          icon('chute') +
          '<b>空降小队</b><small>' +
          icon('coin') +
          DROP_COST +
          '</small></button>',
      )
  }
  toast(s) {
    $('#toast').textContent = s
    $('#toast').className = 'on'
    clearTimeout(this.notice)
    this.notice = setTimeout(() => ($('#toast').className = ''), 2600)
  }
  readout() {
    const g = this.game,
      u = this.selection[0]
    this.hud.status(g)
    $('#cash').textContent = fmt(g.money)
    const mined = g.bank.mined || 0
    $('#mineTotal').textContent = fmt(mined)
    if (mined > this.mined) {
      const bonus = $('#mineBonus')
      bonus.textContent = '+' + fmt(mined - this.mined)
      bonus.classList.remove('paid')
      void bonus.offsetWidth
      bonus.classList.add('paid')
    }
    this.mined = mined
    if ($('#haulStats')) {
      const fleet = g.mobile.filter((u) => u.kind === 'miner')
      $('#truckCount').textContent = fleet.length
      $('#loaded').textContent = fmt(fleet.reduce((s, x) => s + x.cargo, 0))
    }
    $('#gain').textContent = '+' + g.income + '/s'
    $('#grid').textContent = g.demand + ' / ' + g.power
    $('#grid').style.color = g.low ? '#ff694a' : ''
    $('#clock').textContent = clock(g.time)
    $('#held').textContent = g.nodes.filter((n) => n.owner === 0).length + ' / 3'
    if (this.pendingDrop) {
      const list = g.mobile.filter((u) => u.id > this.pendingDrop && u.def.foot && u.alt > 0)
      if (list.length) {
        this.pendingDrop = 0
        this.select(list)
        return
      }
    }
    for (const k of Object.keys(TASKS)) {
      const row = $('[data-task="' + k + '"]'),
        progress = g.bank.missions[k]
      row.classList.toggle('done', progress >= 1)
      row.querySelector('small').textContent =
        progress >= 1 ? '✓' : progress > 0 ? Math.floor(progress * 12) + '/12 s' : '+' + TASKS[k].reward
    }
    for (const n of g.nodes) {
      const btn = $('[data-point="' + n.id + '"]')
      btn.dataset.owner = n.contested ? 'battle' : String(n.owner)
      btn.title = n.id + ' 区补给站 · ' + (n.contested ? '争夺中' : n.owner === 0 ? '点击驻守' : '点击派兵占领')
    }
    const drop = $('#drop')
    if (drop) {
      drop.querySelector('b').textContent = g.bank.dropCD ? '准备 ' + Math.ceil(g.bank.dropCD) + 's' : '空降小队'
      drop.classList.toggle('cooling', g.bank.dropCD > 0)
    }
    if (this.driver && u) {
      this.ops.display()
      if (u.def.foot)
        $('#quickSkill').innerHTML =
          hot('R', u.def.skill) +
          '　' +
          (u.skillTime > 0
            ? '生效 ' + Math.ceil(u.skillTime) + 's'
            : u.skillCD > 0
              ? '冷却 ' + Math.ceil(u.skillCD) + 's'
              : '就绪')
      $('#driverPanel').innerHTML =
        '<b>' +
        u.def.name +
        '</b><small>' +
        u.def.code +
        '</small><p>' +
        Math.round(Math.abs(u.speed) * 3.6) +
        ' km/h　' +
        (u.def.air
          ? '高度 ' + Math.round(u.alt) + ' m'
          : u.kind === 'miner'
            ? hauling[u.mining] || '手动驾驶'
            : u.def.weapon) +
        '</p>' +
        health(u)
      return
    }
    const multi = this.selection.length > 1,
      id = (u?.id || 'empty') + '-' + this.selection.length
    if (id !== this.unitId) {
      this.unitId = id
      let title = multi ? '作战编队 × ' + this.selection.length : u?.def.name || '未选择单位'
      const info = multi
        ? '步兵 ' +
          this.selection.filter((x) => x.def.foot).length +
          '　装甲 ' +
          this.selection.filter((x) => !x.def.air && !x.def.foot).length +
          '　航空 ' +
          this.selection.filter((x) => x.def.air).length
        : u?.def.weapon || notes[u?.kind] || '左键选择，拖动可框选'
      $('#selected').classList.toggle('no-unit', !u)
      $('#unit').innerHTML =
        '<div><img alt="" ' +
        (u && !u.def.building ? 'title="双击全选同类，Shift 双击追加" draggable="false" ' : '') +
        'src="' +
        this.view.thumbs[u?.kind || 'hq'] +
        '"><small>' +
        (u?.def.code || 'HQ') +
        '</small></div><div><b>' +
        title +
        '</b><button data-cycle title="下一个单位 Tab" aria-label="下一个单位">' +
        icon('next') +
        '</button><em>' +
        info +
        '</em><section></section></div>'
      const acts =
        u?.kind === 'miner' && !multi
          ? [
              ['move', '移动', 'move'],
              ['dispatch', '采矿', 'mining'],
              ['stop', '停止', 'stop'],
              ['focus', '定位', 'scope'],
              ['drive', '驾驶', 'drive'],
            ]
          : u && !u.def.building
            ? [
                ['move', '移动', 'move'],
                ['attack', '攻击', 'attack'],
                ['stop', '停止', 'stop'],
                ...(!this.selection.every((x) => x.def.air) ? [['capture', '占领', 'flag']] : []),
                ...(this.selection.some((x) => x.def.foot)
                  ? [['skill', '技能', 'power']]
                  : [['all', '全选', 'all']]),
                ['drive', u.def.foot ? '接管' : '驾驶', u.def.foot ? 'soldier' : 'drive'],
              ]
            : [['all', '全选部队', 'all'], ['build', '建造', 'build'], ...(u ? [['focus', '定位', 'scope']] : [])]
      $('#actions').innerHTML = acts
        .map(([key, label, glyph]) => '<button data-act="' + key + '">' + icon(glyph) + label + '</button>')
        .join('')
      this.guide()
    }
    if (u) {
      let info = multi
        ? {
            hp: this.selection.reduce((s, u) => s + u.hp, 0),
            def: { hp: this.selection.reduce((s, u) => s + u.def.hp, 0) },
          }
        : u
      $('#unit section').innerHTML = u.work ? '施工中　' + Math.ceil(u.work) + ' s' : health(info)
    }
    const sk = $('[data-act="skill"]')
    if (sk) {
      const troops = this.selection.filter((u) => u.def.foot),
        ready = troops.some((u) => !u.skillCD && !u.alt)
      const name = multi ? '技能' : u.def.skill
      const cooldown = multi ? Math.min(...troops.map((t) => t.skillCD)) : u.skillCD
      const text = ready
        ? name
        : u.skillTime && !multi
          ? '生效 ' + Math.ceil(u.skillTime) + 's'
          : cooldown
            ? '冷却 ' + Math.ceil(cooldown) + 's'
            : '空降中'
      if (sk.textContent !== text)
        sk.innerHTML = icon(u.kind === 'engineer' ? 'heal' : 'power') + '<span>' + text + '</span>'
      sk.title = multi ? 'R · 发动所有已就绪的步兵技能' : 'R · ' + notes[u.kind]
      sk.classList.toggle('ready', ready)
    }
    if (!multi && u?.kind === 'miner') {
      const state = hauling[u.mining] || '自动采集'
      $('#unit em').textContent = state + '　' + fmt(u.cargo) + ' / ' + u.def.capacity
    }
    if (u?.def.foot && !multi) {
      $('#unit em').textContent =
        u.alt > 0
          ? '空降中　' + Math.ceil(u.alt) + ' m'
          : u.capture
            ? (g.nodes.find((n) => n.id === u.capture)?.owner === 0 ? '驻守 ' : '夺取 ') + u.capture + ' 区补给站'
            : u.repairing
              ? '维修友军中'
              : u.def.weapon + '　·　' + u.def.skill
    }
    this.ops.display()
    if (this.build || ['drop', 'scan', 'raid', 'strike', 'shelter'].includes(this.intent)) this.guide()
    const qid = g.queue.map((q) => q.kind).join(',')
    if (qid !== this.queueId || (!g.queue.length && $('#queue').childElementCount)) {
      this.queueId = qid
      $('#queue').innerHTML = g.queue
        .map(
          (q, i) =>
            '<button data-cancel="' +
            i +
            '" title="取消生产' +
            TYPES[q.kind].name +
            '并退款"><img alt="" src="' +
            this.view.thumbs[q.kind] +
            '"><span></span></button>',
        )
        .join('')
    }
    $$('#queue span').forEach((el, i) => {
      el.style.width = 100 * (1 - g.queue[i].left / g.queue[i].secs) + '%'
    })
  }
  interact(x, y, button, shift, touch) {
    const v = this.view,
      g = this.game
    if (button === 2 && (this.intent || this.build)) {
      this.intent = ''
      this.setBuild(null)
      return
    }
    const p = v.pointAt(x, y),
      u = v.pick(x, y)
    const n = v.pickNode(x, y, p)
    const cover = v.field.pick(x, y, p)
    if (this.intent === 'scan' || this.intent === 'raid') return this.ops.targetAir(p)
    if (this.intent === 'strike') return this.ops.strike(cover || p)
    if (this.intent === 'shelter')
      return cover ? this.ops.order('enter', cover) : this.toast('请点击可进入的驻防楼或战壕')
    if (cover && !this.build && this.intent === 'attack') return this.ops.order('bombard', cover)
    if (cover && !this.build && !this.intent && (!u || (button === 2 && !u.team))) {
      if (button === 2 || touch) {
        if (this.ops.troops.length) return this.ops.order('enter', cover)
        if (this.selection.some((t) => t.def.damage && !t.def.building)) return this.ops.order('bombard', cover)
      }
      if (button === 0) {
        const inside = g.mobile.filter((t) => t.coverId === cover.id)
        if (inside.length) this.select(inside, shift)
        else if (this.ops.troops.length) return this.ops.order('enter', cover)
        this.toast(
          coverName(cover) +
            '  ·  耐久 ' +
            Math.ceil(cover.hp) +
            ' / ' +
            cover.max +
            '　' +
            inside.length +
            ' 人驻守',
        )
        return
      }
    }
    if (this.intent === 'drop') {
      this.callDrop(n || p)
      return
    }
    if (
      !this.build &&
      (button === 2 || touch || this.intent === 'move') &&
      this.selection.some((t) => t.kind === 'miner')
    ) {
      const deposit = g.mines.find((m) => {
        const q = v.project(m.x, m.y + 4, m.z)
        return dist(m, p) < 9 || (q.on && Math.abs(q.x - x) < 39 && Math.abs(q.y - y) < 13)
      })
      if (deposit) {
        this.send(deposit)
        this.toast('指定矿区 ' + (deposit.id + 1) + '　·　自动往返运输')
        return
      }
    }
    if (this.intent === 'capture' || (n && !this.build && !u && (button === 2 || touch))) {
      this.capture(n)
      return
    }
    if (this.build) {
      if (this.net.live) {
        const issue = g.canBuild(this.build, p)
        if (issue) this.toast(issue)
        else {
          this.net.send('build', { kind: this.build, x: p.x, z: p.z })
          this.setBuild(null)
        }
        return
      }
      if (g.build(this.build, p)) {
        this.setBuild(null)
        this.sound.play('build')
      } else this.sound.play('error')
      return
    }
    if (button === 2 || this.intent || (touch && !u)) {
      this.send(u?.team ? u : p, u?.team ? u : null, this.intent === 'attack')
      return
    }
    if (u?.team) {
      this.send(u, u, true)
      return
    }
    if (u) {
      if (this.ops.clickUnit(u, x, y, shift)) return
      this.select([u], shift && !u.def.building)
      if (u.def.foot || u.kind === 'barracks') this.tab(3)
      if (u.def.building && u.def.damage) this.tab(4)
      if (u.kind === 'factory') this.tab(0)
      if (u.kind === 'miner' || u.kind === 'refinery') this.tab(5)
      if (u.kind === 'airfield') this.tab(1)
      if (u.def.building) this.hud.open('shop')
    } else this.select([])
  }
  // A second finger claims the entire gesture, through the final release.
  // Keep construction and targeting armed without dispatching a tap.
  pinchMetrics() {
    const [a, b] = this.touches.values()
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, gap: Math.max(8, Math.hypot(a.x - b.x, a.y - b.y)) }
  }
  beginPinch() {
    this.drag = null
    const { x, y, gap } = this.pinchMetrics(),
      v = this.view
    this.pinch = { gap, range: v.range, anchor: v.pointAt(x, y) }
    v.zoom = v.range
  }
  movePinch() {
    if (this.touches.size !== 2) return
    const { x, y, gap } = this.pinchMetrics(),
      v = this.view,
      p = this.pinch
    v.zoom = v.range = clamp((p.range * p.gap) / gap, 24, v.maxZoom)
    // Reproject the point between the fingers after zoom and pitch changes.
    // A second pass compensates for the change of terrain height at the focus.
    for (let i = 0; i < 2; i++) {
      v.setCamera(0)
      const q = v.pointAt(x, y)
      v.focus.x = inside(v.focus.x + p.anchor.x - q.x, this.game.half)
      v.focus.z = inside(v.focus.z + p.anchor.z - q.z, this.game.half)
    }
    v.setCamera(0)
  }
  endTouch(e) {
    if (!this.touches.delete(e.pointerId)) return false
    if (!this.pinch) return false
    if (this.touches.size === 2) this.beginPinch()
    if (!this.touches.size) this.pinch = null
    return true
  }
  pointerDown(e) {
    if (this.paused) return
    // A tap dismisses the panel without issuing an order. Still track both
    // fingers so a drag or pinch starting here works on the first gesture.
    const dismiss = !!this.hud.drawer
    if (dismiss) this.hud.close()
    const x = e.clientX,
      y = e.clientY
    if (!this.driver && e.pointerType === 'touch') {
      this.onField = false
      this.touches.set(e.pointerId, { x, y })
      e.target.setPointerCapture?.(e.pointerId)
      if (this.touches.size === 2) this.beginPinch()
      if (this.pinch) return
    }
    this.pointer = { x, y }
    if (this.driver) {
      if (this.orbit) return
      if (e.button === 0 && e.pointerType !== 'touch') {
        this.shotQueued = true
        this.trigger = true
        this.lockMouse()
      }
      if (e.button === 2) this.scope = true
      if (e.pointerType === 'touch') this.drag = { type: 'aim', x, y }
    } else {
      if (e.button === 1) e.preventDefault()
      const pan = e.button === 2 || e.pointerType === 'touch'
      this.drag = {
        type: e.button === 1 ? 'rotate' : pan ? 'pan' : 'box',
        yaw: this.view.yaw,
        tilt: this.view.tilt,
        x,
        y,
        button: e.button,
        dismiss,
        fx: this.view.focus.x,
        fz: this.view.focus.z,
        far: false,
      }
    }
    if ((this.driver ? e.pointerType === 'touch' : e.pointerType !== 'touch') && !document.pointerLockElement)
      e.target.setPointerCapture?.(e.pointerId)
  }
  pointerMove(e) {
    let x = e.clientX,
      y = e.clientY,
      drag = this.drag,
      v = this.view
    if (this.paused) return
    if (!this.driver && e.pointerType === 'touch') {
      if (!this.touches.has(e.pointerId)) return
      this.touches.set(e.pointerId, { x, y })
      if (this.pinch) {
        this.movePinch()
        return
      }
    }
    this.onField = e.pointerType === 'mouse' && e.target === v.renderer.domElement
    if (
      this.driver &&
      (document.pointerLockElement ||
        this.trigger ||
        this.scope ||
        drag?.type === 'aim' ||
        (this.freeAim && this.onField))
    ) {
      let factor = (this.scope ? 0.00095 : 0.0027) * this.sensitivity
      const dx = drag?.type === 'aim' ? x - drag.x : e.movementX,
        dy = drag?.type === 'aim' ? y - drag.y : e.movementY
      if (drag?.type === 'aim') {
        drag.x = x
        drag.y = y
      }
      if (this.orbit) {
        this.orbit.angle = wrap(this.orbit.angle - clamp(dx, -120, 120) * factor * 2.15)
        this.orbit.elevation = clamp(this.orbit.elevation + clamp(dy, -120, 120) * factor * 1.55, -0.28, 1.2)
        return
      }
      this.look = wrap(this.look - clamp(dx, -120, 120) * factor)
      this.pitch = clamp(
        this.pitch - clamp(dy, -120, 120) * factor,
        this.mode === 2 && !this.driver.def.air && !this.driver.def.foot ? -0.19 : -1.1,
        0.55,
      )
      return
    }
    this.pointer = { x, y }
    if (!drag) return
    if (Math.hypot(x - drag.x, y - drag.y) > 5) drag.far = true
    if (drag.type === 'rotate') {
      v.yaw = wrap(drag.yaw - (x - drag.x) * 0.006 * this.sensitivity)
      v.tilt = clamp(drag.tilt + (y - drag.y) * 0.004 * this.sensitivity, -0.72, 0.8)
      return
    }
    if (drag.type === 'pan' && drag.far) {
      const dx = ((drag.x - x) * v.range * 0.85) / innerHeight,
        dz = ((drag.y - y) * v.range * 1.2) / innerHeight
      v.focus.x = inside(drag.fx + dx * Math.cos(v.yaw) + dz * Math.sin(v.yaw), this.game.half)
      v.focus.z = inside(drag.fz + dz * Math.cos(v.yaw) - dx * Math.sin(v.yaw), this.game.half)
    }
  }
  pointerUp(e) {
    if (e.pointerType === 'touch' && !this.driver && (!this.touches.has(e.pointerId) || this.endTouch(e))) return
    if (e.button === 0) this.trigger = false
    if (e.button === 2) this.scope = false
    const drag = this.drag
    this.drag = null
    if (!drag || this.driver || this.paused || drag.type === 'rotate') return
    if (!drag.far && !drag.dismiss)
      this.interact(e.clientX, e.clientY, drag.button, e.shiftKey, e.pointerType === 'touch')
    else if (drag.far && drag.type === 'box') {
      const list = this.game.mobile.filter((u) => {
        let p = this.view.project(u.x, u.y + 1.5, u.z)
        return p.on && (p.x - drag.x) * (p.x - e.clientX) < 0 && (p.y - drag.y) * (p.y - e.clientY) < 0
      })
      this.select(list, e.shiftKey)
    }
  }
  mini(e) {
    if (this.hud.drawer) this.hud.close()
    const box = $('#mini').getBoundingClientRect(),
      x = inside(((e.clientX - box.left) / box.width - 0.5) * this.mapSize, this.game.half),
      z = inside(((e.clientY - box.top) / box.height - 0.5) * this.mapSize, this.game.half)
    if (this.driver) this.switch(1)
    let p = point(x, z)
    if (this.intent === 'scan' || this.intent === 'raid') return this.ops.targetAir(p)
    if (this.intent === 'strike') {
      this.ops.strike(p)
      return
    }
    if (this.intent === 'shelter') {
      const c = this.game.covers.find((t) => t.hp > 0 && dist(t, p) < 12)
      if (c) this.ops.order('enter', c)
      else this.toast('请选择小地图上的驻防楼或战壕')
      return
    }
    if (this.intent === 'drop') {
      this.callDrop(p)
      return
    }
    const n = this.game.nodes.find((n) => dist(n, p) < 16)
    if (this.intent === 'capture' || (n && e.button === 2 && !this.intent)) {
      this.capture(n)
      return
    }
    if (e.button === 2 || this.intent) {
      let enemy = this.game.units.find((u) => u.team && !u.concealed && dist(u, p) < u.r + 5)
      this.send(enemy || p, enemy, this.intent === 'attack')
    } else this.view.focus = p
  }
  key(e) {
    if (!this.paused && this.mode === 3 && this.driver && (e.code === 'AltLeft' || e.code === 'AltRight')) {
      e.preventDefault()
      if (!this.orbit) this.orbit = { angle: this.look, elevation: clamp(-this.pitch + 0.095, -0.28, 1.2) }
      this.trigger = this.scope = this.shotQueued = false
      return
    }
    if (!this.paused && e.code === 'KeyU' && !e.metaKey && !e.ctrlKey && (!e.altKey || this.orbit)) {
      if (e.repeat) return
      if (e.shiftKey) {
        document.body.classList.remove('clean-view')
        this.hud.toggle()
      } else {
        this.hud.close()
        document.body.classList.toggle('clean-view')
      }
      return
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return
    const code = e.code
    if (this.paused && code !== 'Escape') return
    if (code === 'Enter' && e.target instanceof HTMLButtonElement) {
      e.target.blur()
      e.preventDefault()
    }
    if (this.paused && this.panel === 'editor') {
      if (code === 'Escape') this.restoreSetup()
      return
    }
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName) && code !== 'Escape') return
    if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) e.preventDefault()
    this.sound.unlock()
    if (this.paused) {
      if (code === 'Escape' && !this.game.finished) this.close()
      return
    }
    if (this.driver && code === 'Space' && !e.repeat) this.shotQueued = true
    this.keys[code] = true
    if (e.repeat) return
    if (code === 'Escape') {
      if (document.body.classList.contains('clean-view')) {
        document.body.classList.remove('clean-view')
        return
      }
      if (this.hud.drawer) return this.hud.close()
      if (this.driver && (this.freeAim || document.pointerLockElement)) {
        if (document.pointerLockElement) document.exitPointerLock()
        this.freeAim = false
        this.trigger = false
        this.scope = false
      } else if (this.intent || this.build) {
        this.intent = ''
        this.setBuild(null)
      } else this.dialog('pause')
    }
    if (code === 'KeyH') this.dialog('help')
    if (code === 'KeyM') this.dialog('maps')
    if (code === 'KeyP') this.dialog('pause')
    if (['Digit1', 'Digit2', 'Digit3'].includes(code)) this.switch(+code.slice(-1))
    if (code === 'Tab') this.cycle(e.shiftKey ? -1 : 1)
    if (code === 'KeyV') this.switch((this.mode % 3) + 1)
    if (code === 'Digit4' || code === 'Numpad4') this.ops.front()
    if (code === 'KeyE' && this.driver?.def.foot) this.ops.useCover()
    if (code === 'KeyG') this.pilot()
    if (this.driver && ['Digit2', 'Digit3', 'KeyG', 'KeyV'].includes(code)) this.lockMouse()
    if (code === 'KeyR') {
      if (!this.driver && this.intent === 'raid') this.ops.turnRaid()
      else this.skill()
    }
    if (!this.driver) {
      if (code === 'KeyK') this.ops.useCover()
      if (code === 'KeyO') this.ops.chooseAir('scan')
      if (code === 'KeyJ') this.ops.chooseAir('raid')
      if (code === 'KeyY') this.ops.chooseStrike()
      if (code === 'KeyI') this.infantry()
      if (code === 'KeyL') this.findMiner()
      if (code === 'KeyC') this.action('capture')
      if (code === 'KeyT') this.action('drop')
      if (code === 'KeyN') this.tab(4, true)
      if (code === 'KeyF') this.action('all')
      if (code === 'KeyB') this.tab(2, true)
      if (code === 'KeyX') this.action('attack')
      if (code === 'KeyZ') this.action('stop')
      if (code === 'Space') this.action('focus')
      if (code === 'Enter') this.action('drive')
    }
  }
  bind() {
    $$('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)))
    const stage = $('#stage')
    window.addEventListener('resize', () => this.view.resize())
    window.addEventListener('keydown', (e) => this.key(e))
    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false
      if (e.code === 'AltLeft' || e.code === 'AltRight') this.orbit = null
    })
    window.addEventListener('contextmenu', (e) => e.preventDefault())
    window.addEventListener('pointerdown', () => this.sound.unlock(), true)
    window.addEventListener('blur', () => this.release())
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && !this.paused && this.game?.running && !this.game.finished) this.dialog('pause')
    })
    document.addEventListener('pointerlockerror', () => {
      this.lockPending = false
    })
    document.addEventListener('pointerlockchange', () => {
      this.lockPending = false
      if (document.pointerLockElement) {
        this.hadLock = true
        if (!this.driver || this.paused) document.exitPointerLock()
      } else if (this.hadLock) {
        this.hadLock = false
        this.orbit = null
        this.trigger = false
        this.freeAim = false
        this.scope = false
      }
    })
    stage.addEventListener('pointerleave', () => {
      this.onField = false
    })
    stage.addEventListener('auxclick', (e) => {
      if (e.button === 1) e.preventDefault()
    })
    stage.addEventListener('pointerdown', (e) => this.pointerDown(e))
    // Browsers dispatch relative mouse deltas under pointer lock. Use one
    // event family per mode so a single physical motion never rotates twice.
    window.addEventListener('pointermove', (e) => {
      if (!document.pointerLockElement) this.pointerMove(e)
    })
    window.addEventListener('mousemove', (e) => {
      if (document.pointerLockElement) this.pointerMove(e)
    })
    window.addEventListener('pointerup', (e) => this.pointerUp(e))
    stage.addEventListener('lostpointercapture', (e) => {
      if (this.touches.has(e.pointerId)) {
        this.endTouch(e)
        this.drag = null
      }
    })
    window.addEventListener('pointercancel', (e) => {
      this.endTouch(e)
      this.miniDrag = false
      this.drag = null
      this.trigger = false
      this.scope = false
    })
    stage.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault()
        if (!this.paused && this.mode === 3 && this.driver) {
          this.view.followGoal = clamp(
            this.view.followGoal * Math.exp(clamp(e.deltaY * 0.0016, -0.26, 0.26)),
            0.48,
            1.9,
          )
        }
        if (!this.paused && !this.driver)
          this.view.zoom = clamp(
            this.view.zoom * Math.exp(clamp(e.deltaY * 0.0012, -0.25, 0.25)),
            24,
            this.view.maxZoom,
          )
      },
      { passive: false },
    )
    for (const name of ['gesturestart', 'gesturechange'])
      stage.addEventListener(name, (e) => e.preventDefault(), { passive: false })
    $$('[data-zoom]').forEach(
      (b) =>
        (b.onclick = () => {
          if (this.paused || this.driver || this.pinch) return
          const v = this.view
          v.zoom = clamp(v.zoom * (b.dataset.zoom === 'in' ? 0.75 : 4 / 3), 24, v.maxZoom)
        }),
    )
    const mini = $('#mini')
    mini.onpointerdown = (e) => {
      this.miniDrag = !this.intent && e.button === 0
      mini.setPointerCapture(e.pointerId)
      this.mini(e)
    }
    mini.onpointermove = (e) => {
      if (this.miniDrag) this.mini(e)
    }
    mini.onlostpointercapture = () => (this.miniDrag = false)
    $('#mapName').onclick = $('#brand').onclick = () => this.dialog('maps')
    const compact = window.matchMedia('(max-width:700px), (max-height:655px)')
    const taskToggle = $('#taskToggle')
    function expandTasks(open) {
      taskToggle.setAttribute('aria-expanded', String(open))
      $('#missions').hidden = !open
    }
    expandTasks(!compact.matches)
    compact.addEventListener('change', () => expandTasks(!compact.matches))
    taskToggle.onclick = () => expandTasks($('#missions').hidden)
    $('#help').onclick = () => this.dialog('help')
    $('#pause').onclick = () => this.dialog('pause')
    $('#mineSummary').onclick = () => this.findMiner()
    $('#sound').onclick = () => {
      this.muted = !this.muted
      this.sound.mute(this.muted)
      localStorage.setItem('iron-sound', this.muted ? 'off' : 'on')
      $('#sound').innerHTML = icon(this.muted ? 'mute' : 'sound')
      this.sound.play('select')
    }
    $$('[data-mode]').forEach((b) => (b.onclick = () => this.switch(+b.dataset.mode)))
    $$('[data-tab]').forEach(
      (b) =>
        (b.onclick = () => {
          this.tab(+b.dataset.tab)
          this.sound.play('select')
        }),
    )
    $$('[data-hold]').forEach((b) => {
      b.onpointerdown = (e) => {
        this.keys[b.dataset.hold] = true
        b.setPointerCapture(e.pointerId)
      }
      b.onlostpointercapture = () => (this.keys[b.dataset.hold] = false)
    })
    $('#quickSkill').onclick = () => this.skill()
    $$('[data-point]').forEach(
      (b) =>
        (b.onclick = () => {
          const n = this.game.nodes.find((n) => n.id === b.dataset.point)
          if (this.intent === 'drop') this.callDrop(n)
          else if (this.intent === 'raid' || this.intent === 'scan') this.ops.targetAir(n)
          else if (this.intent === 'strike') this.ops.strike(n)
          else {
            this.setBuild(null)
            this.capture(n)
            this.hud.close()
            this.view.focus = point(n.x, n.z)
          }
        }),
    )
    $('#cards').onclick = (e) => {
      if (e.target.closest('#haulStats')) {
        this.findMiner()
        return
      }
      if (e.target.closest('#drop')) {
        this.action('drop')
        $('#tip').style.display = 'none'
        return
      }
      const kind = e.target.closest('[data-buy]')?.dataset.buy
      if (!kind) return
      if (TYPES[kind].building) this.setBuild(kind === this.build ? null : kind)
      else if (this.net.live) this.net.send('buy', { kind })
      else this.game.buy(kind)
      this.sound.play('buy')
      this.readout()
      $('#tip').style.display = 'none'
    }
    $('#queue').onclick = (e) => {
      let b = e.target.closest('[data-cancel]')
      if (b) {
        if (this.net.live) this.net.send('cancel', { index: +b.dataset.cancel })
        else this.game.cancel(+b.dataset.cancel)
        this.readout()
      }
    }
    $('#unit').ondblclick = (e) => {
      const u = this.selection[0]
      if (u && e.target.closest('img')) this.ops.selectType(u, e.shiftKey)
    }
    $('#unit').onclick = (e) => {
      if (e.target.closest('[data-cycle]')) this.cycle()
    }
    $('#actions').onclick = (e) => {
      let b = e.target.closest('[data-act]')
      if (b) this.action(b.dataset.act)
    }
    $('#cards').onpointerover = (e) => {
      if (e.target.closest('#drop')) {
        const tip = $('#tip')
        tip.innerHTML =
          '<b>空降小队　T</b>　冷却 45 秒<small>2 名突击兵、1 名反装甲兵、1 名工兵。需要兵营和机场。着陆后可接管。</small>'
        tip.style.cssText =
          'display:block;right:20px;bottom:' + (innerHeight - $('#shop').getBoundingClientRect().top + 10) + 'px'
        return
      }
      const b = e.target.closest('[data-buy]')
      if (!b || e.pointerType === 'touch') return
      const key = b.dataset.buy,
        d = TYPES[key],
        tip = $('#tip')
      tip.innerHTML =
        '<b>' +
        d.name +
        '</b>　' +
        d.secs +
        ' 秒　' +
        (d.building
          ? (d.power > 0 ? '+' : '') + d.power + ' 电力'
          : d.capacity
            ? '载量 ' + d.capacity
            : '射程 ' + d.range + ' m') +
        '<small>' +
        notes[key] +
        '</small>'
      tip.style.right = 'auto'
      tip.style.display = 'block'
      tip.style.left = Math.min(b.getBoundingClientRect().left, innerWidth - tip.offsetWidth - 15) + 'px'
      tip.style.bottom = innerHeight - $('#shop').getBoundingClientRect().top + 10 + 'px'
    }
    $('#cards').onpointerleave = () => ($('#tip').style.display = 'none')
    $('#modal').onclick = (e) => {
      if (this.panel !== 'editor') this.menuClick(e)
    }
  }
  close() {
    if (this.panel === 'lan' && !this.net.live) {
      this.net.disconnect()
      this.lobbyMap = this.lobbyCash = this.lobbyLevel = this.lobbySize = null
    }
    this.paused = false
    this.panel = ''
    $('#modal').hidden = true
    $('#modal').innerHTML = ''
    this.sound.update(this.driver, false)
  }
  dialog(name, setup) {
    this.hud.close()
    document.body.classList.remove('clean-view')
    if (this.net.live && name === 'maps') name = 'pause'
    if (this.net.live && this.driver) this.net.send('drive', { id: 0 })
    this.paused = true
    this.panel = name
    this.release()
    this.sound.update(this.driver, true)
    const modal = $('#modal')
    modal.hidden = false
    $('#tip').style.display = 'none'
    let html = ''
    if (name === 'lan') {
      this.net.show(modal)
      return
    }
    const mouseSettings =
      '<section id="mouseOptions"><label>鼠标灵敏度 <input id="lookSpeed" type="range" min="25" max="250" step="5" value="' +
      Math.round(this.sensitivity * 100) +
      '"><output>' +
      Math.round(this.sensitivity * 100) +
      '%</output></label><label><input type="checkbox" id="edgePan" ' +
      (this.edgePan ? 'checked' : '') +
      '>边缘平移</label></section>' +
      '<div id="hudOptions" role="group" aria-label="界面风格"><span>界面风格</span>' +
      '<button data-layout="compact">简洁</button><button data-layout="full">完整</button>' +
      '<button data-audio aria-label="切换音效">' +
      icon(this.muted ? 'mute' : 'sound') +
      (this.muted ? '音效关' : '音效开') +
      '</button></div>'
    if (name === 'offline' || (name === 'end' && this.game.versus)) {
      html =
        '<h2>' +
        (name === 'offline' ? '联机结束' : this.game.finished === 'win' ? '任务完成' : '基地失守') +
        '</h2><p>' +
        (name === 'offline'
          ? this.interruption
          : '用时 ' + clock(this.game.time) + '　·　摧毁目标 ' + this.game.kills) +
        '</p><footer><button data-reset>返回人机对战</button><button class="primary" data-return>返回联机大厅</button></footer>'
    } else if (name === 'pause' && this.net.live) {
      html =
        panelHead('局域网对战', 'LIVE') +
        '<p>房间 ' +
        this.net.room +
        '　·　' +
        this.mapInfo.name +
        '　·　' +
        clock(this.game.time) +
        '</p>' +
        mouseSettings +
        '<p>联机时战斗仍在继续。退出房间会结束双方对局。</p><footer><button data-panel="help">操作指南</button><button data-panel="leave">退出房间</button><button data-close class="primary">继续作战</button></footer>'
    } else if (name === 'leave') {
      html =
        panelHead('退出房间', 'LAN') +
        '<p>本次联机对战将结束，确定退出吗？</p><footer><button data-close>继续作战</button><button class="primary" data-reset>退出房间</button></footer>'
    } else if (name === 'maps') {
      this.pending = setup?.map ?? this.map
      this.setupSize = setup?.size ?? this.mapSize
      this.challenge = setup?.level ?? this.level
      this.setupCash = setup?.cash ?? this.startCash
      this.setupFog = setup?.fog ?? this.game.fog
      html =
        panelHead('选择战区', 'THEATRE') +
        '<section id="sizes" role="group" aria-label="战场尺寸"><span>战场尺寸</span>' +
        SIZES.map(
          (size) =>
            '<button data-size="' +
            size +
            '"><b>' +
            sizeName(size) +
            '</b><small>' +
            size +
            ' × ' +
            size +
            ' m</small></button>',
        ).join('') +
        '</section><div id="maps">' +
        MAPS.map(
          (m, i) =>
            '<button data-map="' +
            i +
            '"><b>' +
            m.name +
            '</b><small>' +
            { autumn: '秋林', alpine: '雪岭', dry: '戈壁' }[m.biome] +
            '</small></button>',
        ).join('') +
        '</div><section id="customStrip">' +
        (this.customMap
          ? '<button data-map="-1"><b></b><small>自定义战区</small></button>'
          : '<span>布置基地、补给站与矿区</span>') +
        '<button data-editmap>' +
        icon('map') +
        '自定义地图</button></section><p id="region"></p><div id="options"><span>作战难度</span>' +
        ['新兵', '标准', '精锐'].map((s, i) => '<button data-difficulty="' + i + '">' + s + '</button>').join('') +
        '<label class="fogChoice" title="局域网对战始终开启"><input id="fogSetting" type="checkbox" ' +
        (this.setupFog ? 'checked' : '') +
        '>战争迷雾</label></div>' +
        '<div id="startFunds"><label for="startCash">初始资金</label><input type="number" id="startCash" required min="0" step="1" max="99999" value="' +
        this.setupCash +
        '">' +
        [0, 4800, 10000, 30000].map((n) => '<button data-cash="' + n + '">' + fmt(n) + '</button>').join('') +
        '</div>' +
        '<footer class="matchLaunch"><button data-close>返回</button><button data-hostmap>局域网开房</button><button class="primary" data-start>开始新对局 ' +
        icon('next') +
        '</button></footer>'
    } else if (name === 'help') {
      const rows = [
        ['1 / 2 / 3', '指挥 / 第一 / 第三人称'],
        ['4', '最近交火点第一人称'],
        ['触控指挥', '单指拖动平移，双指捏合缩放'],
        ['Alt + 鼠标', '第三人称环绕观察'],
        ['第三人称滚轮', '调整跟随距离'],
        ['Shift + U', '简洁 / 完整界面'],
        ['U', '隐藏或恢复战场界面'],
        ['双击 / Shift 双击', '全选同类 / 追加同类'],
        ['K / E', '指挥驻防 / 单兵进出掩体'],
        ['O', '呼叫空中侦察，揭开迷雾 18 秒'],
        ['J / R', '空中打击 / 切换投弹航向'],
        ['Y', '呼叫远程导弹'],
        ['G', '接管或轮换飞机'],
        ['V', '循环切换视角'],
        ['Tab / Shift Tab', '轮换士兵和载具'],
        ['I / C', '全选步兵 / 占领补给站'],
        ['R / Shift', '发动步兵技能 / 冲刺'],
        ['T / N', '空降小队 / 防御建筑'],
        ['步兵 WASD', '前进、后退、左右横移'],
        ['左键 / 拖框', '选中单位 / 批量选择'],
        ['右键', '移动或攻击指定敌人'],
        ['WASD / Q E', '平移和旋转指挥视角'],
        ['中键拖动', '指挥视角旋转与俯仰'],
        ['L', '定位或轮换采矿车'],
        ['F / X / Z', '全选部队 / 攻击前进 / 停止'],
        ['B / Esc', '建造 / 取消放置'],
        ['空格 / 滚轮', '定位单位 / 地图缩放'],
        ['驾驶 WASD', '前进、转向、倒车'],
        ['飞行 Q / E', '降低 / 提升高度'],
        ['鼠标 / 方向键', '瞄准，右键变焦'],
        ['左键 / 空格', '开火，按住可连射'],
        ['Esc / P', '释放鼠标 / 暂停'],
        ['M / H', '选择战区 / 操作指南'],
      ]
      html =
        panelHead('操作指南', 'FIELD MANUAL') +
        '<div id="keys">' +
        rows.map(([k, s]) => '<div><kbd>' + k + '</kbd>' + s + '</div>').join('') +
        '</div><p>守住己方基地，摧毁红方指挥中心。按 F 全选，按 X 后点击目标位置，部队将沿途清除威胁。小地图左键定位，右键下令。人机模式下，首次下令后开始计时。</p><p>双击己方单位全选同型号，按住 Shift 双击可追加。选中步兵右键点击驻防楼或战壕即可进驻，按 K 撤出。直接控制步兵时靠近掩体按 E 进出。X 后点击掩体可集中攻击，Y 后点击视野内位置发射导弹，消耗 1,200 资金。按 4 接管最近交火点附近的单位，没有交战时优先接管镜头中心附近的单位。</p><p>按 I 选中所有士兵，按 C 后点 A、B、C 即可派兵占领。简洁界面下点右下角的「任务」「支援」「建造」可展开对应菜单。R 发动选中士兵的技能。突击兵压制射击，反装甲兵装填破甲弹，工兵抢修附近友军。按 T 后在空地或小地图上点击即可空降。</p><p>地面部队驻守补给站可增加收入。载具在己方基地附近会自动维修。工厂和机场可并行生产，点击队列中的图标可取消并退款。建造发电站可恢复电力。</p><p>视野外的敌人会消失，侦察过的地形会变暗。补给站归属公开。按 L 定位采矿车，右键指定金色矿区，运回精炼厂后获得资金。按 M 进入自定义地图、设置初始资金。局域网可选择双人合作，共享军队、基地、资金与视野。</p><p>指挥时移动鼠标到画面边缘平移，中键拖动调整角度。接管后移动鼠标转动视角，左键锁定并开火，Esc 释放。按 P 调节鼠标速度。超距时准星变黄。飞机支持悬停，按 E 升空。按 1 返回指挥。</p><footer><button class="primary" data-close>返回战场</button></footer>'
    } else if (name === 'end') {
      html =
        '<h2>' +
        (this.game.finished === 'win' ? '任务完成' : '基地失守') +
        '<small>AFTER ACTION</small></h2><p>' +
        this.mapInfo.name +
        '　·　用时 ' +
        clock(this.game.time) +
        '　·　摧毁目标 ' +
        this.game.kills +
        '</p><footer><button data-panel="maps">选择战区</button><button class="primary" data-reset>再战一局</button></footer>'
    } else {
      html =
        panelHead('战术暂停', 'PAUSED') +
        '<p>' +
        this.mapInfo.name +
        '　 · 　' +
        clock(this.game.time) +
        '　 · 　摧毁目标 ' +
        this.game.kills +
        '</p><div id="options"><span>对局速度</span>' +
        [0.5, 1, 2]
          .map(
            (n) =>
              '<button data-speed="' +
              n +
              '" class="' +
              (this.speed === n ? 'active' : '') +
              '">' +
              n +
              '×</button>',
          )
          .join('') +
        '<button data-quality>画质　' +
        (this.high ? '精细' : '流畅') +
        '</button></div>' +
        mouseSettings +
        '<footer><button data-panel="help">操作指南</button><button data-panel="maps">更换地图</button><button data-panel="restart">重新开始</button><button class="primary" data-close>继续作战</button></footer>'
      if (name === 'restart')
        html =
          panelHead('重新开始', 'RESTART') +
          '<p>当前对局进度将被清空。</p><footer><button data-panel="pause">返回</button><button class="primary" data-reset>重新开始</button></footer>'
    }
    modal.innerHTML =
      '<article class="panel ' + (['maps', 'help'].includes(name) ? '' : 'narrow') + '">' + html + '</article>'
    if ($('#lookSpeed')) {
      this.hud.updateSettings()
      $('#lookSpeed').oninput = (e) => {
        this.sensitivity = e.target.valueAsNumber / 100
        $('#mouseOptions output').textContent = e.target.value + '%'
        localStorage.setItem('iron-sensitivity', String(this.sensitivity))
      }
      $('#edgePan').onchange = (e) => {
        this.edgePan = e.target.checked
        localStorage.setItem('iron-edge-pan', this.edgePan ? 'on' : 'off')
      }
    }
    if (name === 'maps') {
      if (this.customMap) {
        $('#customStrip b').textContent = this.customMap.name
        this.mapPreviews.delete(-1)
      }
      this.drawMapPreviews()
      this.syncMapPanel()
    }
  }
  drawMapPreviews() {
    if (this.previewSize !== this.setupSize) {
      this.mapPreviews.clear()
      this.previewSize = this.setupSize
    }
    $$('[data-map]').forEach((b) => {
      const i = +b.dataset.map
      if (!this.mapPreviews.has(i)) {
        const w = survey(i === -1 ? this.customMap : MAPS[i], this.setupSize),
          c = cartography(w, 220),
          ctx = c.getContext('2d')
        for (let [x, z, color] of [
          [w.m.home, 112 + w.shift, '#80ffd2'],
          [w.m.away, -112 - w.shift, '#ff5840'],
          ...w.m.sites.map((p) => [...p, '#ffcb4a']),
          ...mineSites(w.m).map((p) => [...p, '#f6e5a4']),
        ]) {
          ctx.save()
          ctx.translate(x, z)
          ctx.scale(w.scale, w.scale)
          ctx.fillStyle = '#182120'
          ctx.fillRect(-10, -11, 20, 22)
          ctx.fillStyle = color
          ctx.fillRect(-7, -8, 14, 16)
          ctx.restore()
        }
        this.mapPreviews.set(i, c)
      }
      b.querySelector('canvas')?.remove()
      b.prepend(this.mapPreviews.get(i))
    })
  }
  setupMap() {
    return this.pending === -1 ? this.customMap : MAPS[this.pending]
  }
  syncMapPanel() {
    $$('[data-size]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.size === this.setupSize)))
    $$('[data-map]').forEach((el) => el.classList.toggle('active', +el.dataset.map === this.pending))
    $$('[data-difficulty]').forEach((el) =>
      el.classList.toggle('active', +el.dataset.difficulty === this.challenge),
    )
    $('#region').textContent = this.setupMap().desc + '　新对局会重置当前进度。'
  }
  menuClick(e) {
    const b = e.target.closest('button')
    if (!b) return
    const d = b.dataset
    this.sound.play('select')
    if ('close' in d) {
      if (this.game.finished) this.dialog(this.game.finished === 'disconnect' ? 'offline' : 'end')
      else this.close()
    }
    if ('size' in d) {
      this.setupSize = +d.size
      this.syncMapPanel()
      this.drawMapPreviews()
      return
    }
    if ('cash' in d) {
      $('#startCash').value = d.cash
      return
    }
    if ('editmap' in d || 'hostmap' in d || 'start' in d) {
      const field = $('#startCash')
      if (!field.reportValidity()) return
      const setup = {
        size: this.setupSize,
        cash: field.valueAsNumber,
        level: this.challenge,
        map: this.pending,
        fog: $('#fogSetting').checked,
      }
      this.setupCash = setup.cash
      this.setupFog = setup.fog
      if ('editmap' in d) {
        this.panel = 'editor'
        this.restoreSetup = () => this.dialog('maps', setup)
        openEditor(
          $('#modal'),
          this.setupMap(),
          (config) => {
            this.customMap = normalizeMap(config)
            if (this.customMap) setup.map = -1
            this.restoreSetup()
          },
          this.restoreSetup,
        )
        return
      }
      if ('hostmap' in d) {
        this.lobbyMap = this.setupMap()
        this.lobbySize = setup.size
        this.lobbyCash = setup.cash
        this.lobbyLevel = setup.level
        this.dialog('lan')
        return
      }
    }
    if ('return' in d) {
      this.start(this.map === -1 ? this.mapInfo : this.map, 1)
      this.dialog('lan')
      return
    }
    if ('panel' in d) this.dialog(d.panel)
    if ('speed' in d) {
      this.speed = +d.speed
      this.dialog('pause')
    }
    if ('layout' in d) {
      if ((d.layout === 'compact') !== this.hud.compact) this.hud.toggle()
      return
    }
    if ('audio' in d) {
      $('#sound').click()
      b.innerHTML = icon(this.muted ? 'mute' : 'sound') + (this.muted ? '音效关' : '音效开')
      return
    }
    if ('quality' in d) {
      this.high = !this.high
      localStorage.setItem('iron-quality', this.high ? 'high' : 'low')
      this.view.resize()
      const shadow = this.view.world.sun.shadow
      shadow.mapSize.setScalar(this.high ? 4096 : 2048)
      shadow.map?.dispose()
      shadow.map = null
      this.dialog('pause')
    }
    if ('map' in d) {
      this.pending = +d.map
      this.syncMapPanel()
    }
    if ('difficulty' in d) {
      this.challenge = +d.difficulty
      this.syncMapPanel()
    }
    if ('reset' in d || 'start' in d) {
      const change = 'start' in d
      $('#boot').hidden = false
      requestAnimationFrame(() =>
        requestAnimationFrame(() =>
          this.start(
            change
              ? this.pending === -1
                ? this.customMap
                : this.pending
              : this.map === -1
                ? this.mapInfo
                : this.map,
            change ? this.challenge : this.level,
            false,
            {
              size: change ? this.setupSize : this.mapSize,
              cash: change ? this.setupCash : this.startCash,
              fog: change ? this.setupFog : this.game.fog,
            },
          ),
        ),
      )
    }
  }
}
async function boot() {
  try {
    const app = new App(await loadMaterials())
    if (import.meta.env.DEV) window.matchApp = app
  } catch (err) {
    console.error(err)
    $('.loader p').textContent = '未能初始化战场。请使用支持 WebGL 2 的浏览器并开启硬件加速。'
  }
}
boot()
