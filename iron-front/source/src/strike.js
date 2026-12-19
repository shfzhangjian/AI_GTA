import { visibleTo } from './fog.js'

export const STRIKE_COST = 1200,
  STRIKE_CD = 50,
  BLAST_RADIUS = 20
function source(g) {
  return g.units.find((u) => u.team === g.side && u.kind === 'hq' && u.hp > 0 && !u.work)
}
export function strikeIssue(g, p) {
  if (g.finished) return '对局已结束'
  if (!source(g)) return '指挥中心离线'
  if (g.low) return '电力不足，导弹系统离线'
  if (g.bank.strikeCD > 0) return '导弹准备中  ·  ' + Math.ceil(g.bank.strikeCD) + ' 秒'
  if (g.money < STRIKE_COST) return '资金不足  ·  需要 ' + STRIKE_COST
  if (p) {
    if (
      !Number.isFinite(p.x) ||
      !Number.isFinite(p.z) ||
      Math.max(Math.abs(p.x), Math.abs(p.z)) > (g.half ?? 175) - 1
    )
      return '请选择战场内的目标'
    if (!visibleTo(g, g.side, { x: p.x, z: p.z })) return '目标在迷雾中，请先派兵侦察'
  }
  return ''
}
export function launchStrike(g, p) {
  if (!p) return '请选择目标'
  const err = strikeIssue(g, p)
  if (err) return err
  const base = source(g),
    { x, z } = p
  const flight = 3.7 + Math.hypot(x - base.x, z - base.z) / 125
  const missile = {
    id: ++g.serial,
    team: g.side,
    from: { x: base.x, y: base.y + 9, z: base.z },
    x,
    z,
    y: g.w.heightAt(x, z) + 0.35,
    flight,
    radius: BLAST_RADIUS,
    launchedAt: g.time,
  }
  g.running = true
  g.money -= STRIKE_COST
  g.bank.strikeCD = STRIKE_CD
  ;(g.strikes ??= []).push(missile)
  g.events('launch', missile)
  return ''
}
export function advanceStrike(g, dt) {
  for (const b of g.banks) b.strikeCD = Math.max(0, (b.strikeCD || 0) - dt)
  if (!g.strikes?.length) return
  for (let i = g.strikes.length - 1; i >= 0; i--) {
    const m = g.strikes[i]
    if (g.time - m.launchedAt < m.flight) continue
    g.strikes.splice(i, 1)
    g.events('detonate', m)
    const u = { ...m.from, team: m.team, kind: 'missile', def: { damage: 720, splash: m.radius } }
    g.impact({
      serial: m.id,
      u,
      x: m.x,
      y: m.y,
      z: m.z,
      t: m.flight,
      left: 0,
      manual: false,
      target: null,
      strategic: true,
    })
    if (g.finished) break
  }
}
