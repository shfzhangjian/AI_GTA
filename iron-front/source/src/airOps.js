// Flight requests are validated and resolved in the same simulation on desktop
// and on the LAN host. Only the centre and one of two axes come from the client.
import { visibleTo } from './fog.js'

export const AIR = {
  scan: { name: '空中侦察', cost: 600, cd: 40, radius: 78, duration: 18 },
  raid: {
    name: '空中打击',
    cost: 1500,
    cd: 60,
    radius: 11,
    count: 5,
    spacing: 10,
    lead: 4.2,
    interval: 0.25,
    fall: 1.05,
  },
}
export const raidOffset = (i) => (i - (AIR.raid.count - 1) / 2) * AIR.raid.spacing
export const AIR_SPEED = AIR.raid.spacing / AIR.raid.interval
export const INTERCEPT = 3
export const raidDistance = (t) => raidOffset(0) + (t - AIR.raid.lead) * AIR_SPEED
export const climbAt = (d) => Math.max(0, Math.min(0.29, (Math.abs(d) - 28) / 220))
export const raidTime = (i) => AIR.raid.lead + i * AIR.raid.interval
export function groundTarget(p, axis, offset) {
  return { x: p.x + (axis === 'ew' ? offset : 0), z: p.z + (axis === 'ns' ? offset : 0) }
}
export function airIssue(g, op, p, axis = 'ew') {
  const data = AIR[op]
  if (g.finished) return '对局已结束'
  if (!g.units.some((u) => u.team === g.side && u.kind === 'airfield' && u.hp > 0 && !u.work))
    return '请先建设机场'
  if (g.low) return '电力不足，空中支援离线'
  const cd = g.bank[op + 'CD']
  if (cd > 0) return data.name + '准备中  ·  ' + Math.ceil(cd) + ' 秒'
  if (g.money < data.cost) return '资金不足  ·  需要 ' + data.cost
  if (!p) return ''
  if (!Number.isFinite(p.x) || !Number.isFinite(p.z) || Math.max(Math.abs(p.x), Math.abs(p.z)) > g.half - 1)
    return '请选择战场内的位置'
  if (op === 'raid') {
    if (axis !== 'ew' && axis !== 'ns') return '请选择航向'
    if (Math.abs(axis === 'ew' ? p.x : p.z) + raidOffset(data.count - 1) > g.half - 1)
      return '航线超出边界，请切换方向或调整目标'
    if (!visibleTo(g, g.side, { x: p.x, z: p.z })) return '目标在迷雾中，请先呼叫空中侦察'
  }
  return ''
}
export function callAir(g, op, p, axis = 'ew') {
  if (!p || (op !== 'scan' && op !== 'raid')) return '请选择支援任务和位置'
  const issue = airIssue(g, op, p, axis)
  if (issue) return issue
  const spec = AIR[op]
  g.running = true
  g.money -= spec.cost
  g.bank[op + 'CD'] = spec.cd
  const flight = { id: ++g.serial, team: g.side, x: p.x, z: p.z, started: g.time }
  if (op === 'scan') {
    g.bank.scan = { ...flight, radius: spec.radius, until: g.time + spec.duration }
    g.events('scan', g.bank.scan)
  } else {
    flight.axis = axis
    g.raids.push({ flight, next: 0 })
    g.events('raid', flight)
  }
  return ''
}
// A ready battery can force an approaching strike aircraft to break away
// before bomb release. Choosing the other axis changes the approach corridor.
function tryIntercept(g, f) {
  const team = 1 - f.team
  if (g.banks[team].low) return false
  const d = raidDistance(INTERCEPT)
  const p = groundTarget(f, f.axis, d)
  p.y = Math.max(g.w.heightAt(f.x, f.z) + 30 + Math.abs(d) * climbAt(d), g.w.heightAt(p.x, p.z) + 16)
  const battery = g.units.find(
    (u) =>
      u.team === team &&
      u.kind === 'sam' &&
      u.hp > 0 &&
      !u.work &&
      u.cd <= 0 &&
      Math.hypot(p.x - u.x, p.y - u.y - 4, p.z - u.z) <= u.def.range,
  )
  if (!battery) return false
  battery.cd = battery.def.cycle
  battery.aim = Math.atan2(battery.x - p.x, battery.z - p.z)
  g.events('intercept', {
    id: f.id,
    team: f.team,
    started: g.time,
    from: { x: battery.x, y: battery.y + 4, z: battery.z },
    to: p,
  })
  return true
}
export function advanceAir(g, dt) {
  for (const b of g.banks) {
    b.raidCD = Math.max(0, b.raidCD - dt)
    b.scanCD = Math.max(0, b.scanCD - dt)
    if (b.scan && g.time >= b.scan.until) b.scan = null
  }
  if (g.finished) return
  for (let k = g.raids.length - 1; k >= 0; k--) {
    const run = g.raids[k],
      f = run.flight
    const elapsed = g.time - f.started
    if (!run.checked && elapsed >= INTERCEPT - 0.85) {
      run.checked = true
      if (tryIntercept(g, f)) {
        g.raids.splice(k, 1)
        continue
      }
    }
    // Resolve every due impact once, including frames at accelerated game speed.
    while (run.next < AIR.raid.count && g.time - f.started >= raidTime(run.next)) {
      const { x, z } = groundTarget(f, f.axis, raidOffset(run.next++))
      const hit = { id: f.id, team: f.team, x, z, y: g.w.heightAt(x, z) + 0.4 }
      g.events('bomb', hit)
      g.impact({
        ...hit,
        strategic: true,
        u: { team: f.team, kind: 'bomb', def: { damage: 320, splash: AIR.raid.radius } },
      })
      if (g.finished) return
    }
    if (run.next === AIR.raid.count) g.raids.splice(k, 1)
  }
}
