import { AirView } from './airView.js'
import * as T from 'three'
import { makeCover } from './coverModels.js'
import { CoverEffects } from './coverEffects.js'
import { visibleTo } from './fog.js'
import { strikeIssue, BLAST_RADIUS } from './strike.js'
import { firstCoverHit, coverDistance } from './cover.js'
import { coverName } from './fieldOps.js'

const V = (...args) => new T.Vector3(...args)
const up = V(0, 1, 0),
  gold = '#ffcb65',
  red = '#ff725b',
  green = '#87efc2',
  paper = '#f0edd9'
function shell(m) {
  const mesh = new T.Group()
  const section = (geo, color, y, hot = false) => {
    const mat = hot
      ? new T.MeshBasicMaterial({ color, toneMapped: false })
      : new T.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.48 })
    const o = new T.Mesh(geo, mat)
    o.position.y = y
    mesh.add(o)
    return o
  }
  section(new T.CylinderGeometry(0.35, 0.42, 3.55, 16), 0xc7c9bc, 0)
  section(new T.ConeGeometry(0.353, 1.46, 16), 0x2e383c, 2.49)
  section(new T.CylinderGeometry(0.37, 0.37, 0.27, 16), m.team ? 0xba3c26 : 0xe5b024, 1.47)
  section(new T.CylinderGeometry(0.424, 0.392, 0.55, 16), 0x302f26, -1.53)
  for (let i = 0; i < 2; i++)
    section(new T.BoxGeometry(1.56, 0.69, 0.09), 0x394143, -1.31).rotation.y = (i * Math.PI) / 2
  const plume = section(new T.ConeGeometry(0.38, 3.3, 14), 0xffb232, -3.4, true)
  plume.rotation.x = Math.PI
  section(new T.SphereGeometry(0.33, 10, 8), 0xfff9db, -1.9, true)
  return { mesh, plume }
}
function releaseShell(mesh) {
  mesh.removeFromParent()
  mesh.traverse((o) => {
    o.geometry?.dispose()
    o.material?.dispose()
  })
}
function pathAt(m, t) {
  const h = 33 + Math.hypot(m.x - m.from.x, m.z - m.from.z) * 0.15
  const f = t * t * (3 - 2 * t)
  return V(
    m.from.x + (m.x - m.from.x) * f,
    m.from.y + (m.y - m.from.y) * t + 4 * t * (1 - t) * h,
    m.from.z + (m.z - m.from.z) * f,
  )
}
export class FieldView {
  constructor(view, game) {
    this.view = view
    this.game = game
    const group = new T.Group()
    this.models = game.covers.map((c) => {
      const model = makeCover(c)
      group.add(model.root)
      return { c, model, observed: c.max }
    })
    view.world.scene.add(group)
    view.recon.attach(group)
    this.fx = new CoverEffects(view.world.scene, view.world.heightAt, view.fx)
    this.air = new AirView(view, this.game)
    this.flights = new Map()
    this.group = group
  }
  dispose() {
    this.air.dispose()
    for (const item of this.flights.values()) releaseShell(item.mesh)
    this.group.removeFromParent()
    for (const row of this.models) row.model.dispose()
    this.fx.dispose()
  }
  launch(m) {
    if (this.flights.has(m.id)) return
    const item = { ...shell(m), m, progress: 0, previous: null }
    this.view.world.scene.add(item.mesh)
    this.flights.set(m.id, item)
  }
  finish(id) {
    const item = this.flights.get(id)
    if (item) {
      releaseShell(item.mesh)
      this.flights.delete(id)
    }
  }
  detonate(m) {
    this.finish(m.id)
    const v = this.view
    const d = v.camera.position.distanceTo(V(m.x, m.y, m.z))
    v.shake = Math.max(v.shake, 0.92 * Math.max(0, 1 - d / 220))
    this.fx.missile(m.x, m.y, m.z, m.radius)
    v.fx.crater(m.x, m.z, m.radius * 1.5, 1)
  }
  collapse(c) {
    const v = this.view
    this.fx.collapse(c)
    v.fx.crater(c.x, c.z, c.w * 1.48, 0.95)
    v.shake = Math.max(v.shake, 0.4 * Math.max(0, 1 - v.camera.position.distanceTo(V(c.x, c.y, c.z)) / 120))
  }
  update(dt) {
    this.air.update(dt)
    const g = this.game,
      v = this.view,
      a = v.app
    for (const row of this.models) {
      const c = row.c
      row.open = visibleTo(g, 0, c)
      if (row.open) row.observed = c.hp
      const exposed =
        a.mode === 1 ? g.mobile.some((u) => u.coverId === c.id) : a.mode === 3 && a.driver?.coverId === c.id
      row.model.update(row.open ? c : { ...c, hp: row.observed }, exposed)
    }
    for (const item of this.flights.values()) {
      const { m, mesh, previous } = item
      const elapsed = g.time - m.launchedAt
      if (elapsed > m.flight + 0.5) {
        this.finish(m.id)
        continue
      }
      const t = (item.progress = Math.min(1, Math.max(0, elapsed / m.flight)))
      const pos = pathAt(m, t)
      mesh.quaternion.setFromUnitVectors(
        up,
        pathAt(m, t + 0.0001)
          .sub(pos)
          .normalize(),
      )
      mesh.position.copy(pos)
      item.plume.scale.y = 0.95 + 0.16 * Math.cos(v.clock * 59)
      const len = previous?.distanceTo(pos) || 0
      if (len > 0.025) {
        const count = Math.min(18, Math.ceil(len / 0.66))
        for (let j = 0; j < count; j++) {
          const d = previous.clone().lerp(pos, j / count)
          v.fx.puff(
            d,
            V(0.45 + Math.random() * 0.54, 0.23, Math.random() * 0.33),
            0xe8e5d7,
            1.08,
            2.2,
            1.6 + Math.random() * 0.6,
            0.62,
          )
        }
      }
      item.previous = pos
    }
    this.fx.update(dt, v.clock, v.camera)
  }
  label(c) {
    return this.view.project(c.x, c.y + c.h + 1.7, c.z)
  }
  pick(x, y, p) {
    const g = this.game,
      v = this.view
    let near = null,
      best = Infinity
    for (const { c, open } of this.models) {
      if (!open || c.hp <= 0) continue
      const q = this.label(c)
      if (q.on && Math.abs(q.x - x) < 42 && Math.abs(q.y - y) < 13) return c
      if (coverDistance(p, c) < 0.55) {
        const d = Math.hypot(p.x - c.x, p.z - c.z)
        if (d < best) {
          near = c
          best = d
        }
      }
    }
    if (near) return near
    const hit = firstCoverHit(g, v.camera.position, p, { solid: true })
    return hit ? this.models.find((r) => r.open && r.c.id === hit.coverId)?.c : null
  }
  map(ctx, marker) {
    this.air.map(ctx, marker)
    for (const { c, observed } of this.models) {
      if (observed <= 0) continue
      ctx.save()
      ctx.translate(c.x, c.z)
      ctx.scale(marker, marker)
      ctx.strokeStyle = '#ccdad29c'
      ctx.lineWidth = 1.7
      if (c.kind === 'house') {
        ctx.fillStyle = '#0d171a92'
        ctx.fillRect(-5, -4, 10, 8)
        ctx.strokeRect(-5, -4, 10, 8)
      } else {
        ctx.beginPath()
        ctx.moveTo(-7, -2)
        ctx.lineTo(7, -2)
        ctx.moveTo(-7, 2)
        ctx.lineTo(7, 2)
        ctx.stroke()
      }
      ctx.restore()
    }
    for (const { m, progress: t } of this.flights.values()) {
      ctx.save()
      ctx.strokeStyle = red
      ctx.fillStyle = '#ff6a4e2e'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(m.x, m.z, m.radius, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      const pos = pathAt(m, t)
      ctx.fillStyle = m.team ? red : gold
      ctx.beginPath()
      ctx.arc(pos.x, pos.z, 3.8, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
  }
  hud() {
    const v = this.view,
      a = v.app,
      g = this.game,
      ctx = v.ctx
    const rts = a.mode === 1
    const pos = rts ? v.previewPoint() : null
    const hover = pos && (!a.hud.compact || a.onField) ? this.pick(a.pointer.x, a.pointer.y, pos) : null
    const tag = (q, text, color, bar) => {
      ctx.save()
      ctx.translate(Math.round(q.x), Math.round(q.y))
      ctx.font = '600 12px sans-serif'
      const w = Math.ceil(ctx.measureText(text).width) + 18
      ctx.fillStyle = '#0c1518e3'
      ctx.fillRect(-w / 2, -11, w, 22)
      ctx.fillStyle = color
      ctx.fillText(text, 0, 4)
      if (bar != null) ctx.fillRect(-w / 2, 10, w * bar, 2)
      ctx.restore()
    }
    for (const { c, open } of this.models) {
      if (!open || c.hp <= 0) continue
      const q = this.label(c)
      if (!q.on) continue
      const d = v.camera.position.distanceTo(V(c.x, c.y, c.z))
      if (!rts && (d > 31 || a.driver?.coverId === c.id || d < 6)) continue
      const inside = g.mobile.filter((u) => u.coverId === c.id).length
      const aimed = hover === c
      const entering = a.selection.some((u) => u.enterId === c.id)
      const attacking = a.selection.some((u) => u.attackCoverId === c.id)
      const emphasized = aimed || entering || attacking || a.intent === 'shelter'
      if (a.hud.compact && !emphasized && !inside && !a.driver?.enterId) continue
      if (rts && d > 138 && !emphasized && !inside) continue
      const color = attacking || c.hp < c.max * 0.35 ? red : inside ? green : emphasized ? gold : paper
      if (rts && emphasized) v.ring(c, c.r + 1, color, 6)
      const label =
        coverName(c) +
        (entering
          ? ' · 进驻中'
          : inside
            ? '  ' + inside + '/' + c.capacity
            : aimed
              ? '  ' + Math.ceil(c.hp) + '/' + c.max
              : '')
      tag(q, label, color, c.hp < c.max || emphasized ? c.hp / c.max : null)
    }
    this.air.hud(pos, tag)
    if (rts && a.intent === 'strike') {
      const p = hover || pos
      a.problem = strikeIssue(g, p)
      const color = a.problem ? red : gold
      v.ring(p, BLAST_RADIUS, color, 12)
      v.ring(p, 3, color, 4)
    }
    for (const { m, progress: t } of this.flights.values()) {
      const color = m.team ? red : '#ffaf57'
      if (rts) {
        v.ring(m, m.radius, color, 12)
        v.ring(m, m.radius * (1 - t), color, 6)
      }
      const center = v.project(m.x, m.y + 1.25, m.z)
      if (center.on)
        tag(
          { x: center.x, y: center.y + 28 },
          (m.team ? '敌方导弹' : '导弹抵达') + '  ' + ((1 - t) * m.flight).toFixed(1) + 's',
          color,
        )
    }
  }
}
