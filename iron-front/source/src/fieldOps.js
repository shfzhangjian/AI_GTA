import { AIR, airIssue, callAir } from './airOps.js'
import { DROP_COST } from './sim.js'
import { nearbyCover } from './cover.js'
import { strikeIssue, launchStrike, STRIKE_COST } from './strike.js'
import { visibleTo } from './fog.js'

const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const coverName = (c) => (c?.kind === 'house' ? '驻防楼' : '战壕')
const el = (id) => document.getElementById(id)
const usable = (u, partner) => u.hp > 0 && !u.team && !u.def.building && u.id !== partner
const activeSoldier = (u, partner) => usable(u, partner) && u.def.foot && !u.alt

// Store the position of a contact at the time it was observed. Retaining a
// live enemy object here would let the camera follow it into unexplored fog.
export function findFront(g, contact, focus, partner) {
  const units = g.mobile.filter((u) => usable(u, partner) && u.def.damage && !(u.def.foot && u.alt > 0))
  const rivals = g.units.filter((u) => u.team && u.hp > 0 && visibleTo(g, 0, u))
  const recent = contact && g.time - contact.time < 9
  const objective = recent ? contact : focus
  let best = Infinity,
    chosen = null
  for (const u of units) {
    const d = distance(u, objective)
    if (d < best) {
      best = d
      chosen = u
    }
  }
  if (!chosen) return null
  const target = recent ? rivals.sort((a, b) => distance(chosen, a) - distance(chosen, b))[0] : null
  return { unit: chosen, target, active: !!recent }
}

export class FieldOps {
  constructor(app) {
    this.a = app
    el('toFront').onclick = () => this.front()
    el('orderCover').onclick = () => this.useCover()
    el('directCover').onclick = () => this.useCover()
    el('orderStrike').onclick = () => this.chooseStrike()
    el('orderDrop').onclick = () => app.action('drop')
    el('orderScan').onclick = () => this.chooseAir('scan')
    el('orderRaid').onclick = () => this.chooseAir('raid')
    el('raidAxis').onclick = () => this.turnRaid()
  }
  reset() {
    this.axis = 'ew'
    this.contact = null
    this.lastClick = null
    this.inside = 0
  }
  get troops() {
    return this.a.selection.filter((u) => activeSoldier(u, this.a.net.partnerId))
  }
  observe(key, s) {
    const a = this.a,
      g = a.game
    if (key === 'fire' || key === 'impact') {
      if (!s.u.team && !g.units.some((u) => u.team && u.hp > 0 && visibleTo(g, 0, u) && distance(s, u) < u.r + 8))
        return
      if (!visibleTo(g, 0, s)) return
      this.contact = { x: s.x, z: s.z, time: g.time }
    } else if (key === 'detonate' && visibleTo(g, 0, { x: s.x, z: s.z }))
      this.contact = { x: s.x, z: s.z, time: g.time }
  }
  front() {
    const a = this.a,
      g = a.game
    const result = findFront(g, this.contact, a.driver || a.view.focus, a.net.partnerId)
    if (!result) return a.toast('暂无可接管的作战单位')
    const { unit, target, active } = result
    a.switch(2, unit)
    if (a.driver !== unit) return
    if (target) {
      a.look = Math.atan2(unit.x - target.x, unit.z - target.z)
      const eye = unit.def.foot ? 1.65 : unit.def.h * 0.7
      a.pitch = Math.max(
        unit.def.foot || unit.def.air ? -0.86 : -0.19,
        Math.min(
          0.46,
          Math.atan2(
            target.y + Math.min(3, target.def.h * 0.48) - unit.y - eye,
            Math.max(1, distance(unit, target)),
          ),
        ),
      )
    }
    a.toast((active ? '前线接管' : '附近接管') + '  ·  ' + unit.def.name)
    a.lockMouse()
    a.view.setCamera(0)
  }
  clickUnit(u, x, y, append) {
    if (!usable(u, this.a.net.partnerId)) {
      this.lastClick = null
      return false
    }
    const previous = this.lastClick,
      at = performance.now()
    this.lastClick = { at, id: u.id, x, y }
    if (
      !previous ||
      previous.id !== u.id ||
      at - previous.at > 410 ||
      Math.hypot(x - previous.x, y - previous.y) > 18
    )
      return false
    this.lastClick = null
    return this.selectType(u, append)
  }
  selectType(u, append) {
    if (!usable(u, this.a.net.partnerId)) return false
    if (append) this.a.selection = this.a.selection.filter((t) => usable(t, this.a.net.partnerId))
    const group = this.a.game.mobile.filter((t) => t.kind === u.kind && usable(t, this.a.net.partnerId))
    if (!group.length) return false
    this.a.select([u, ...group.filter((t) => t !== u)], append)
    this.a.guide()
    this.a.toast('已选中全部' + u.def.name + '  ×  ' + group.length)
    return true
  }
  useCover() {
    const a = this.a,
      g = a.game
    if (a.driver) {
      if (!a.driver.def.foot) return
      if (a.driver.coverId || a.driver.enterId) return this.order('leave')
      const c = nearbyCover(g, a.driver, 4)
      if (!c) return a.toast('靠近驻防楼或战壕后按 E 进入')
      this.order('enter', c)
      return
    }
    if (!this.troops.length) a.infantry()
    if (!this.troops.length) return a.toast('需要可行动的步兵')
    if (this.troops.some((u) => u.coverId || u.enterId)) return this.order('leave')
    a.setBuild(null)
    a.intent = a.intent === 'shelter' ? '' : 'shelter'
    a.guide()
  }
  order(op, c) {
    const a = this.a,
      g = a.game
    const units =
      op === 'bombard'
        ? a.selection.filter((u) => usable(u, a.net.partnerId) && u.def.damage && !(u.alt && u.def.foot))
        : this.troops
    if (!units.length) return a.toast(op === 'bombard' ? '请先选中作战单位' : '需要可行动的步兵')
    if (c && c.hp <= 0) return a.toast('掩体已被摧毁')
    if (c && !visibleTo(g, 0, c)) return a.toast('请先侦察目标区域')
    let ok = true
    if (a.net.live) a.net.send(op, { ids: units.map((u) => u.id), cover: c?.id })
    else if (op === 'leave') ok = g.leave(units)
    else if (op === 'enter') ok = g.enter(units, c)
    else ok = g.attackCover(units, c)
    if (ok === false) return a.toast(op === 'enter' ? '该掩体已满或无法进入' : '所选单位无法执行此命令')
    a.intent = ''
    a.guide()
    if (c) a.view.ripple = { p: c, attack: op === 'bombard', end: a.view.clock + 1 }
    a.toast(op === 'leave' ? '撤出掩体' : (op === 'enter' ? '进驻' : '攻击') + '  ·  ' + coverName(c))
    a.sound.play('order')
  }
  chooseAir(op) {
    const a = this.a
    if (a.driver) return
    a.setBuild(null)
    if (a.intent === op) {
      a.intent = ''
      a.guide()
      return
    }
    const issue = airIssue(a.game, op)
    if (issue) return a.toast(issue)
    a.intent = op
    a.problem = ''
    a.guide()
    if (!a.hud.compact)
      a.toast(op === 'raid' ? '空中打击  ·  选择目标，点航向或按 R 换向' : '空中侦察  ·  指定侦察中心，持续 18 秒')
  }
  turnRaid() {
    if (this.a.intent !== 'raid') return
    this.axis = this.axis === 'ew' ? 'ns' : 'ew'
    this.a.guide()
  }
  targetAir(p) {
    const a = this.a,
      op = a.intent,
      g = a.game
    const err = a.net.live ? airIssue(g, op, p, this.axis) : callAir(g, op, p, this.axis)
    if (err) return a.toast(err)
    if (a.net.live) a.net.send(op, { x: p.x, z: p.z, axis: this.axis })
    a.intent = ''
    a.problem = ''
    a.guide()
    a.view.focus = { x: p.x, z: p.z }
    a.view.tilt = 0
    a.view.range = a.view.zoom = op === 'raid' ? 114 : Math.min(a.view.maxZoom, 168)
    a.sound.play('order')
  }
  chooseStrike() {
    const a = this.a
    if (a.driver) return
    a.setBuild(null)
    if (a.intent === 'strike') {
      a.intent = ''
      a.guide()
      return
    }
    const issue = strikeIssue(a.game)
    if (issue) return a.toast(issue)
    a.intent = 'strike'
    a.problem = ''
    a.guide()
    if (!a.hud.compact) a.toast('远程导弹  ·  选择已侦察目标，右键取消')
  }
  strike(target) {
    const a = this.a,
      g = a.game
    const p = { x: target.x, z: target.z }
    const err = a.net.live ? strikeIssue(g, p) : launchStrike(g, p)
    if (err) return a.toast(err)
    if (a.net.live) a.net.send('strike', p)
    a.intent = ''
    a.problem = ''
    a.guide()
    a.view.focus = p
    a.view.tilt = 0
    a.view.range = a.view.zoom = Math.max(82, a.view.zoom)
    a.sound.play('order')
  }
  display() {
    const a = this.a,
      g = a.game,
      driver = a.driver
    const near = driver?.def.foot && nearbyCover(g, driver, 4)
    const position = g.covers.find((c) => c.id === driver?.coverId)
    const inside = !!position
    const relevant = inside || driver?.enterId || near
    const direct = el('directCover')
    direct.hidden = !driver?.def.foot || !relevant
    if (!direct.hidden) {
      const c = position || near || g.covers.find((c) => c.id === driver.enterId)
      const label = inside
        ? '离开' + coverName(c) + ' · ' + Math.ceil((c.hp / c.max) * 100) + '%'
        : driver.enterId
          ? '取消进驻'
          : '进入' + coverName(c)
      direct.querySelector('b').textContent = label
    }
    if (driver) return
    const front = el('toFront'),
      active = this.contact && g.time - this.contact.time < 9
    front.classList.toggle('contact', !!active)
    const cover = el('orderCover'),
      occupied = this.troops.some((u) => u.coverId || u.enterId)
    cover.querySelector('b').textContent = occupied ? '撤出' : '驻防'
    cover.classList.toggle('active', a.intent === 'shelter' || occupied)
    for (const [key, button, cost] of [
      ['scan', 'orderScan', AIR.scan.cost],
      ['raid', 'orderRaid', AIR.raid.cost],
      ['drop', 'orderDrop', DROP_COST],
    ]) {
      const b = el(button),
        cool = g.bank[key + 'CD']
      b.classList.toggle('active', a.intent === key)
      b.classList.toggle('cooling', cool > 0 || g.money < cost)
      b.querySelector('span').textContent = cool > 0 ? Math.ceil(cool) + 's' : cost
      b.setAttribute('aria-pressed', String(a.intent === key))
    }
    const strike = el('orderStrike'),
      cold = g.bank.strikeCD > 0
    strike.classList.toggle('active', a.intent === 'strike')
    strike.classList.toggle('cooling', cold || g.money < STRIKE_COST)
    strike.querySelector('span').textContent = cold ? Math.ceil(g.bank.strikeCD) + 's' : STRIKE_COST
    const u = a.selection[0]
    if (u?.def.foot && a.selection.length === 1) {
      const c = g.covers.find((v) => v.id === (u.coverId || u.enterId || u.attackCoverId))
      el('unit').querySelector('em').textContent =
        c && c.hp > 0
          ? (u.coverId ? '驻守 ' : u.enterId ? '前往 ' : '攻击 ') +
            coverName(c) +
            '　' +
            Math.ceil(c.hp) +
            ' / ' +
            c.max
          : u.def.weapon
    }
  }
}
