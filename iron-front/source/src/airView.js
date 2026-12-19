import * as T from 'three'
import {
  AIR,
  raidOffset,
  raidTime,
  groundTarget,
  airIssue,
  raidDistance,
  INTERCEPT,
  climbAt,
  AIR_SPEED,
} from './airOps.js'
import { makeVehicle } from './vehicles.js'

const amber = '#ffbf58',
  red = '#ff755f',
  cyan = '#83e9ed',
  mint = '#85e4af'
const vector = (x, y, z) => new T.Vector3(x, y, z)
const clamp = (x, a, b) => Math.max(a, Math.min(x, b))

// The simulator owns impacts and visibility. These temporary aircraft use the
// shared vehicle meshes without entering the selection or collision lists.
export class AirView {
  constructor(view, game) {
    this.view = view
    this.game = game
    this.active = new Map()
  }
  start(kind, f) {
    if (this.active.has(f.id)) return
    const v = this.view
    const aircraft = makeVehicle({ raid: 'jet', scan: 'drone', airlift: 'transport' }[kind], f.team).root
    const root = new T.Group()
    root.name = 'support-' + kind
    root.add(aircraft)
    const bombs = []
    if (kind === 'raid') {
      for (let i = 0; i < AIR.raid.count; i++) {
        const mesh = makeVehicle('bomb', f.team).root
        mesh.visible = false
        bombs.push(mesh)
        root.add(mesh)
      }
    }
    v.world.scene.add(root)
    this.active.set(f.id, { f, kind, root, aircraft, bombs, t: 0, sounded: false })
  }
  intercept(info) {
    const item = this.active.get(info.id)
    if (!item) return
    item.blocked = info
    if (info.from) {
      const missile = makeVehicle('bomb', 1 - info.team).root
      missile.scale.set(0.65, 0.65, 1.2)
      item.root.add(missile)
      item.missile = missile
    }
  }
  deflect(item, dt) {
    const { from, to, started } = item.blocked
    const v = this.view,
      elapsed = item.t - INTERCEPT,
      missile = item.missile
    const contact = vector(to.x, to.y, to.z)
    if (elapsed < 0 && missile) {
      const t = clamp(1 + elapsed / (item.f.started + INTERCEPT - started), 0, 1)
      missile.position.lerpVectors(vector(from.x, from.y, from.z), contact, t)
      missile.quaternion.setFromUnitVectors(
        vector(0, 0, -1),
        vector(to.x - from.x, to.y - from.y, to.z - from.z).normalize(),
      )
      if (dt > 0) v.fx.puff(missile.position, vector(0, 0.4, 0), 0xc4c8bc, 1.4, 2, 0.92, 0.79)
    } else if (elapsed >= 0 && !item.burst) {
      item.burst = true
      if (missile) missile.visible = false
      v.fx.blast(contact, 1.25, false)
      v.app.sound.play('impact', 'sam', Math.hypot(to.x - v.focus.x, to.z - v.focus.z))
    }
    if (elapsed > 0) {
      const a = item.aircraft,
        s = clamp(elapsed, 0, 1)
      a.position.y += elapsed * s * 20
      a.rotation.x += s * 0.4
      a.rotation.z -= Math.min(1, elapsed * 2) * 0.98
    }
  }
  dispose() {
    for (const { root } of this.active.values()) root.removeFromParent()
    this.active.clear()
  }
  update(dt) {
    const v = this.view,
      g = this.game
    for (const [id, item] of this.active) {
      const { aircraft: a, f, kind, bombs } = item
      const time = g.time - f.started
      const t = (item.t = v.app.net.live ? clamp(item.t + dt, time, time + 0.065) : time)
      const end = kind === 'raid' ? 9 : kind === 'scan' ? AIR.scan.duration : 6.5
      if (t >= end) {
        item.root.removeFromParent()
        this.active.delete(id)
        continue
      }
      const h = v.world.heightAt(f.x, f.z)
      if (kind === 'scan') {
        const angle = t * 0.76
        a.position.set(
          f.x + 27 * Math.cos(angle),
          h + 34 + Math.max(0, t - 16) ** 2 * 8,
          f.z + 27 * Math.sin(angle),
        )
        a.rotation.set(0, Math.PI - angle, -0.38, 'YXZ')
        continue
      }
      const transport = kind === 'airlift'
      const axis = transport ? 'ew' : f.axis
      const d = transport ? t * 29 + 3 : raidDistance(t)
      const p = groundTarget(f, axis, d)
      const climb = transport ? 0.14 : climbAt(d)
      const elevation = (transport ? 48 : 30) + h
      const y = Math.max(elevation + Math.abs(d) * climb, v.world.heightAt(p.x, p.z) + 16)
      a.position.set(p.x, y, p.z)
      a.rotation.set(
        Math.sign(d) * climb,
        axis === 'ew' ? -Math.PI / 2 : Math.PI,
        clamp((d - 26) / 150, 0, 0.41),
        'YXZ',
      )
      if (!item.sounded && (transport || d > -51)) {
        item.sounded = true
        const listener = v.app.driver || v.focus
        v.app.sound.flyby(Math.hypot(f.x - listener.x, f.z - listener.z), transport)
      }
      if (item.blocked) {
        this.deflect(item, dt)
        for (const bomb of bombs) bomb.visible = false
      }
      for (let i = 0; !item.blocked && i < bombs.length; i++) {
        const bomb = bombs[i]
        const fall = (t - raidTime(i)) / AIR.raid.fall + 1
        bomb.visible = fall >= 0 && fall < 1
        if (!bomb.visible) continue
        const spot = groundTarget(f, axis, raidOffset(i))
        const height = elevation - v.world.heightAt(spot.x, spot.z) - 0.4
        bomb.position.set(p.x, elevation - height * fall * fall, p.z)
        bomb.rotation.set(-Math.atan2(2 * height * fall, AIR_SPEED * AIR.raid.fall), a.rotation.y, fall * 5, 'YXZ')
      }
      if (dt > 0 && Math.abs(d) < 115) {
        const exhaust = transport ? 4.6 : 1.06
        for (const s of [-1, 1]) {
          const trail = vector(exhaust * s, 1, transport ? 2 : 5.77)
            .applyQuaternion(a.quaternion)
            .add(a.position)
          v.fx.puff(trail, vector(0, 0.25, 0), 0xc7c9c8, 0.41, 1.68, 0.83, 0.29)
        }
      }
    }
  }
  map(ctx, marker) {
    for (const { aircraft, f, kind, t, blocked } of this.active.values()) {
      const { x, z } = aircraft.position
      ctx.save()
      ctx.lineWidth = 1.65 * marker
      ctx.strokeStyle = ctx.fillStyle = f.team ? red : kind === 'raid' ? amber : kind === 'scan' ? cyan : mint
      if (kind === 'scan') {
        ctx.beginPath()
        ctx.arc(f.x, f.z, f.radius, 0, Math.PI * 2)
        ctx.stroke()
        ctx.globalAlpha = 0.14
        ctx.fill()
        ctx.globalAlpha = 1
      }
      if (kind === 'raid' && !blocked && t < raidTime(AIR.raid.count - 1)) {
        const from = groundTarget(f, f.axis, raidOffset(0)),
          to = groundTarget(f, f.axis, -raidOffset(0))
        ctx.beginPath()
        ctx.moveTo(from.x, from.z)
        ctx.lineTo(to.x, to.z)
        ctx.stroke()
      }
      ctx.translate(x, z)
      ctx.rotate(-aircraft.rotation.y)
      ctx.scale(marker, marker)
      ctx.beginPath()
      ctx.moveTo(0, -10)
      ctx.lineTo(7, 6)
      ctx.lineTo(0, 3)
      ctx.lineTo(-7, 6)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    }
  }
  corridor(p, axis, color, t = -1) {
    const v = this.view
    for (let i = 0; i < AIR.raid.count; i++) {
      if (t >= raidTime(i)) continue
      const q = groundTarget(p, axis, raidOffset(i))
      v.ring(q, AIR.raid.radius, color, 8)
      v.ring(q, 1.5, color, 1)
    }
  }
  hud(pos, tag) {
    const v = this.view,
      a = v.app,
      g = this.game
    if (pos && (a.intent === 'scan' || a.intent === 'raid')) {
      a.problem = airIssue(g, a.intent, pos, a.ops.axis)
      if (a.intent === 'scan') v.ring(pos, AIR.scan.radius, a.problem ? red : cyan, 12)
      else this.corridor(pos, a.ops.axis, a.problem ? red : amber)
    }
    for (const { f, kind, t, blocked } of this.active.values()) {
      const color = f.team ? red : kind === 'raid' ? amber : kind === 'scan' ? cyan : mint
      let title, bar
      if (kind === 'scan') {
        if (!pos) continue
        v.ring(f, f.radius, color, 18)
        title = '空中侦察  ' + Math.ceil(AIR.scan.duration - t) + 's'
        bar = 1 - t / AIR.scan.duration
      } else if (kind === 'raid') {
        if (blocked || t >= raidTime(AIR.raid.count - 1)) continue
        if (pos) this.corridor(f, f.axis, color, t)
        title =
          (f.team ? '敌机来袭' : '空中打击') +
          (t < AIR.raid.lead ? '  ' + (AIR.raid.lead - t).toFixed(1) + 's' : ' · 投弹中')
        bar = clamp(1 - t / AIR.raid.lead, 0, 1)
      } else {
        if (!pos || t > 6.5) continue
        v.ring(f, 10, color, 8)
        title = f.team ? '敌方空降' : '空降兵着陆中'
        bar = t / 6.5
      }
      const q = v.project(f.x, v.world.heightAt(f.x, f.z), f.z)
      if (q.on) tag({ x: q.x, y: q.y + (kind === 'scan' ? 60 : 36) }, title, color, bar)
    }
  }
}
