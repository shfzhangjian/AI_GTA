import { V } from './physics.js'
import { center, visible } from './ordnance.js'
import { stamp } from './jet/effects.js'
import { MISSIONS } from './sim.js'
import { clamp } from './config.js'
import { instruments } from './instruments.js'
const paper = '#fffef2',
  ink = '#162f4d',
  blue = '#114a92',
  green = '#197450',
  red = '#bb2920',
  gold = '#f6ae1b'
let dust = [],
  hurt = -1,
  hit = -1,
  lastTrail = -1
export function resetHud() {
  dust = []
  hurt = hit = lastTrail = -1
}
const tau = 2 * Math.PI
export function drawHud(g, cam, s, ev, mode, c, pref, f) {
  const w = innerWidth,
    h = innerHeight,
    F = (h * 0.5) / Math.tan((cam.fov * Math.PI) / 360),
    X = w / 2,
    Y = h / 2,
    p = s.player,
    t = s.target,
    heli = s.heli,
    compact = w < 755 || h < 490,
    mobile = pref.touch,
    u = clamp(Math.min(w / 1130, h / 720), 0.77, 1.54),
    time = s.time
  g.clearRect(0, 0, w, h)
  g.save()
  g.lineCap = 'round'
  g.lineJoin = 'round'
  const proj = (pos) => {
    const v = pos.clone().applyMatrix4(cam.matrixWorldInverse),
      z = -v.z
    const x = X + (v.x * F) / Math.max(0.02, z),
      y = Y - (v.y * F) / Math.max(0.02, z)
    return { x, y, z, on: z > 0.22 && x > 0 && x < w && y > 0 && y < h }
  }
  function path(a, b, c, d, col, l = 1) {
    g.beginPath()
    g.moveTo(a, b)
    g.lineTo(c, d)
    g.strokeStyle = col
    g.lineWidth = l * u
    g.stroke()
  }
  function circle(x, y, r, col, l = 1, start = 0, end = tau) {
    g.beginPath()
    g.arc(x, y, r, start, end)
    g.strokeStyle = col
    g.lineWidth = l * u
    g.stroke()
  }
  function txt(str, x, y, size = 18, col = ink, align = 'center', stroke = 3) {
    g.font = '700 ' + size * u + 'px Kalam,Ma,sans-serif'
    g.textAlign = align
    g.textBaseline = 'middle'
    g.fillStyle = col
    g.lineWidth = stroke * u
    g.strokeStyle = paper
    if (stroke) g.strokeText(str, x, y)
    g.fillText(str, x, y)
  }
  function strip(x, y, b, d) {
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(x + b, y - 1)
    g.lineTo(x + b + 0.5, y + d)
    g.lineTo(x - 1, y + d + 1)
    g.closePath()
    g.strokeStyle = ink
    g.lineWidth = 1.4 * u
    g.fillStyle = '#fffef1ec'
    g.fill()
    g.stroke()
    path(x + 1, y + d + 2, x + b - 1, y + d + 3, '#1b314869', 2)
  }
  function puff(type, pos, sz, life, alpha = 1, vel = V()) {
    dust.push({ type, pos: pos.clone(), vel, birth: time, sz, life, alpha, spin: pos.z * 12 + time * 6 })
  }
  for (const e of ev) {
    const point = e.pos,
      k = e.type
    if (k === 'hurt') hurt = time
    if (k === 'hit' && e.team === 1) hit = time
    if (k === 'explosion' || k === 'blast') {
      const big = k === 'explosion'
      puff('explosion', point, big ? 17 : 7, 0.64)
      for (let i = 0; i < 7; i++) {
        const v = V(Math.sin(i * 9) * 5, 2 + i * 0.85, Math.cos(i * 9) * 5)
        puff('smoke', point, (big ? 8 : 4) + i * 0.6, 1.5 + i * 0.106, 0.72, v)
        puff('flare', point, 0.28 + i * 0.1, 0.54 + i * 0.055, 0.9, v.clone().multiplyScalar(2.7))
      }
    } else if (k === 'fire') {
      const large = e.kind === 'shell'
      if (mode !== 1 || e.unit !== p) puff('flare', point, large ? 4.7 : 1.32, large ? 0.19 : 0.081)
      puff('mist', point, large ? 4.15 : 1.25, large ? 0.82 : 0.39, 0.5, V(0.5, 1.6, -0.2))
    } else if (k === 'hit' || k === 'ricochet') puff('hit', point, 2.8, 0.28)
    else if (k === 'smoke' || k === 'flare')
      for (let i = -5; i <= 5; i++) {
        const v = V(i * 1.3, k === 'smoke' ? 2.2 + Math.sin(i) : 3, -3 + Math.cos(i) * 2)
        puff(
          k === 'smoke' ? 'smoke' : 'flare',
          point,
          k === 'smoke' ? 9 : 2.1,
          k === 'smoke' ? 3.2 : 1.84,
          0.94,
          v,
        )
      }
  }
  if (time - lastTrail > 0.041) {
    lastTrail = time
    for (const b of s.shots) if (b.kind === 'missile') puff('mist', b.pos, 1.39, 1.5, 0.81)
    for (const a of s.units) {
      if (a.pos.distanceTo(p.pos) > 300) continue
      if ((a.type === 'tank' && Math.abs(a.speed) > 3) || (a.type === 'heli' && a.agl < 6 && !a.onGround)) {
        const h = a.type === 'heli'
        for (const i of [-1, 1]) {
          const v = V(Math.cos(a.yaw) * i, 0, Math.sin(a.yaw) * i)
          const point = a.pos
            .clone()
            .addScaledVector(v, h ? 2 : 1.5)
            .add(V(-Math.sin(a.yaw) * 2, 0.33 - (h ? a.agl : 0), Math.cos(a.yaw) * 2))
          puff('mist', point, h ? 3.1 : 1.85, 1.03, 0.35, v.multiplyScalar(h ? 6 : 1.25).add(V(0, 0.63, 0)))
        }
      }
      if (a.hp < a.maxHp * 0.34) puff('smoke', center(a), 2.2, 1.7, 0.61, V(0.5, 2.75, -0.3))
    }
  }
  dust = dust.filter((e) => time - e.birth < e.life)
  for (const item of dust) {
    const sec = time - item.birth,
      age = sec / item.life,
      pos = item.pos.clone().addScaledVector(item.vel, sec)
    if (item.type === 'flare') pos.y -= 5 * sec * sec
    const { x, y, z } = proj(pos)
    if (z < 1.1) continue
    const size = Math.min(h * 1.35, (F * item.sz * (0.61 + age * 1.31)) / z)
    if (x < -size || x > w + size || y < -size || y > h + size) continue
    g.save()
    g.translate(x, y)
    g.rotate(item.spin + age * 0.5)
    g.globalAlpha = (1 - age) * item.alpha
    g.drawImage(stamp(item.type), -size / 2, -size / 2, size, size)
    g.restore()
  }
  for (const b of s.shots) {
    const pt = proj(b.pos),
      tail = proj(b.pos.clone().addScaledVector(b.vel, -Math.min(b.age, 0.018)))
    if (pt.z < 1 || tail.z < 1) continue
    path(pt.x, pt.y, tail.x, tail.y, b.team ? '#cd3f29' : '#f08218', 3.9)
    path(pt.x, pt.y, tail.x, tail.y, '#fffcc2', 1.95)
  }
  if (pref.clean) {
    g.restore()
    return
  }
  if (mode === 1) instruments(g, w, h, s, cam)
  if (time - hurt < 0.48) {
    const grad = g.createRadialGradient(X, Y, h * 0.23, X, Y, w * 0.61)
    grad.addColorStop(0, '#be291900')
    grad.addColorStop(1, '#ce3018c9')
    g.globalAlpha = 1 - (time - hurt) / 0.48
    g.fillStyle = grad
    g.fillRect(0, 0, w, h)
    g.globalAlpha = 1
  }
  const safe = compact ? 26 : 37
  function marker(pos, color, label, r = 14, obj = null) {
    let { x, y, z, on } = proj(pos)
    if (!on || x < safe || x > w - safe || y < safe || y > h - safe) {
      if (!label) return
      let a = Math.atan2(y - Y, x - X)
      if (z <= 0 && Math.abs(x - X) < 0.5) a = Math.PI
      const scale = Math.min((X - safe) / Math.abs(Math.cos(a)), (Y - safe - 26 * u) / Math.abs(Math.sin(a)))
      x = X + Math.cos(a) * scale
      y = Y + Math.sin(a) * scale
      g.save()
      g.translate(x, y)
      g.rotate(a)
      g.beginPath()
      g.moveTo(12, 0)
      g.lineTo(-8, -9)
      g.lineTo(-4, 0)
      g.lineTo(-8, 9)
      g.closePath()
      g.lineWidth = 3
      g.strokeStyle = paper
      g.stroke()
      g.fillStyle = color
      g.fill()
      g.restore()
      return
    }
    const size = clamp(obj ? (F * 3.45) / z : r * u, r * u, h * 0.13)
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const x1 = x + size * a,
          y1 = y + size * b
        for (const l of [4, 1.9]) {
          path(x1, y1, x1 - size * a * 0.52, y1, l === 4 ? paper : color, l)
          path(x1, y1, x1, y1 - size * b * 0.52, l === 4 ? paper : color, l)
        }
      }
    if (label) {
      const dist = Math.round(p.pos.distanceTo(pos))
      txt(label + '  ' + dist + ' m', clamp(x, 56, w - 56), y - size - 14 * u, 16, color)
      if (obj) {
        path(x - 23 * u, y + size + 8 * u, x + 23 * u, y + size + 8 * u, paper, 5)
        path(
          x - 23 * u,
          y + size + 8 * u,
          x + (-23 + (46 * obj.hp) / obj.maxHp) * u,
          y + size + 8 * u,
          color,
          3,
        )
        if (heli && s.lock > 0)
          circle(x, y, size * 1.25, green, 2.35, -Math.PI * 0.5, tau * s.lock - Math.PI * 0.5)
      }
    }
  }
  for (const a of s.units) {
    if (a === p) continue
    const primary = a === t,
      point = center(a)
    const clear = visible(s, center(p), point)
    if (!clear && !primary) continue
    marker(
      point,
      !clear ? '#6a6274' : a.team ? (s.lock === 1 && primary ? green : red) : blue,
      primary ? (clear ? a.name : '地形遮挡') : '',
      primary ? 18 : 8,
      primary ? a : null,
    )
  }
  if (s.waypoint) marker(s.waypoint, blue, s.landing ? '停靠点' : '航点', 11)
  const ret = proj(s.bore)
  if (ret.on) {
    const { x, y } = ret
    for (const n of [4, 1.85]) {
      const col = n === 4 ? paper : ink
      circle(x, y, 10 * u, col, n)
      for (const d of [-1, 1]) {
        path(x + 8 * d * u, y, x + 21 * d * u, y, col, n)
        path(x, y + 9 * d * u, x, y + 17 * d * u, col, n)
      }
      circle(x, y, 1.1 * u, col, n)
    }
    if (!heli && p.reload > 0)
      circle(x, y, 25 * u, gold, 3, -Math.PI / 2, -Math.PI / 2 + tau * (1 - p.reload / p.config.reloadMax))
    if (time - hit < 0.22)
      for (const a of [-1, 1])
        for (const b of [-1, 1]) path(x + 5 * a * u, y + 5 * b * u, x + 12 * a * u, y + 12 * b * u, red, 2)
  }
  if (c.aim) {
    const { x, y } = proj(c.aim)
    circle(x, y, 7 * u, red, 2)
  }
  const left = 15 * u,
    top = 15 * u,
    boxW = (compact ? 188 : 242) * u
  strip(left, top, boxW, 61 * u)
  txt(
    '0' + (s.mission + 1) + '  ' + MISSIONS[s.kind][s.mission].name + '    ' + Math.round(s.score) + ' 分',
    left + 11 * u,
    top + 17 * u,
    compact ? 15 : 19,
    blue,
    'left',
    0,
  )
  txt(
    s.objective,
    left + 11 * u,
    top + 44 * u,
    Math.min(17, (boxW / u - 19) / Math.max(1, s.objective.length)),
    ink,
    'left',
    0,
  )
  const wid = (compact ? 145 : 216) * u,
    rx = w - wid - 16 * u,
    ry = compact ? 61 * u : top + 37 * u
  strip(rx, ry, wid, 62 * u)
  txt(
    (heli ? '机炮 ' : '主炮 ') + p.gun + '    ' + (heli ? '导弹 ' : '机枪 ') + p.ammo,
    rx + wid / 2,
    ry + 17 * u,
    compact ? 15 : 18,
    ink,
  )
  const status = heli
    ? t
      ? s.lockReason
      : '搜索中'
    : p.reload > 0
      ? '装填 ' + p.reload.toFixed(1) + 's'
      : '已就绪'
  txt(
    (heli ? '诱饵 ' : '烟幕 ') + p.decoys + '    ' + status,
    rx + wid / 2,
    ry + 44 * u,
    compact ? 13 : 16,
    p.reload > 0 && !heli ? red : green,
  )
  if (w > 780) {
    const yaw = (p.yaw * 180) / Math.PI
    for (let a = Math.round(yaw / 10) - 5; a <= Math.round(yaw / 10) + 5; a++) {
      const x = X + (a * 10 - yaw) * 3.93 * u
      path(x, 11 * u, x, 20 * u, paper, 4)
      path(x, 10 * u, x, 19 * u, ink, 1.7)
      if (a % 3 === 0) txt((((a * 10) % 360) + 360) % 360, x, 31 * u, 13)
    }
    strip(X - 31 * u, 11 * u, 62 * u, 28 * u)
    txt(String(((Math.round(yaw) % 360) + 360) % 360).padStart(3, '0') + '°', X, 26 * u, 17, ink)
  }
  const by = mobile ? top + 72 * u : h - (compact ? 85 : 113) * u,
    bw = (compact ? 149 : 191) * u
  strip(left, by, bw, (compact ? 65 : 91) * u)
  txt(
    Math.round(p.speed * 3.6) +
      ' km/h    ' +
      (heli ? Math.round(p.agl) + ' m' : p.speed < -0.1 ? '倒车' : p.speed < 0.25 ? '驻车' : '前进'),
    left + bw / 2,
    by + 19 * u,
    compact ? 15 : 19,
    blue,
  )
  const health = p.hp / p.maxHp
  txt('装甲', left + 11 * u, by + 45 * u, 16, ink, 'left')
  path(left + 51 * u, by + 44 * u, left + bw - 13 * u, by + 44 * u, '#d6d8ce', 9)
  path(
    left + 51 * u,
    by + 44 * u,
    left + 51 * u + Math.max(0, health) * (bw - 64 * u),
    by + 44 * u,
    health > 0.33 ? green : red,
    8,
  )
  if (!compact)
    txt(
      heli
        ? '升降 ' + p.vel.y.toFixed(1) + ' m/s  ' + (p.onGround ? '接地' : '飞行中')
        : '炮塔 ' +
            Math.round(((p.turret * 180) / Math.PI) % 360) +
            '°    ' +
            (p.cover > 0 ? '烟幕中' : p.name),
      left + bw / 2,
      by + 72 * u,
      15,
      ink,
    )
  if (!mobile || w > 780) {
    const r = (compact ? 43 : 65) * u,
      x = w - r - 19 * u,
      y = mobile ? h * 0.56 : h - r - 19 * u
    g.fillStyle = '#fffef2dd'
    g.beginPath()
    g.arc(x, y, r, 0, tau)
    g.fill()
    circle(x, y, r, ink, 1.7)
    circle(x, y, r * 0.53, '#647b9299', 0.9)
    g.save()
    g.translate(x, y)
    g.fillStyle = '#6397c63b'
    g.beginPath()
    g.moveTo(0, 0)
    g.arc(0, 0, r, -2.1, -1.04)
    g.fill()
    function dot(pos, col, size) {
      const dx = pos.x - p.pos.x,
        dz = pos.z - p.pos.z,
        k = (r - 5) / Math.max(Math.hypot(dx, dz), heli ? 450 : 310)
      const a = p.yaw,
        xx = k * (dx * Math.cos(a) + dz * Math.sin(a)),
        yy = k * (dz * Math.cos(a) - dx * Math.sin(a))
      circle(xx, yy, size * u, col, 3)
    }
    for (const a of s.units) if (a !== p) dot(a.pos, a.team ? red : blue, a === t ? 3 : 1.65)
    if (s.waypoint) dot(s.waypoint, blue, 4)
    path(0, -6, -4, 5, ink, 2)
    path(0, -6, 4, 5, ink, 2)
    if (!heli) {
      g.rotate(p.turret)
      path(0, 0, 0, -r * 0.7, blue, 1.65)
    }
    g.restore()
  }
  const notice = s.incoming ? '导弹来袭 · X 释放诱饵' : s.message
  if (notice) txt(notice, X, compact ? Y * 0.67 : 88 * u, compact ? 16 : 20, s.incoming ? red : blue)
  if (pref.hints && !mobile) {
    const hint = c.assist
      ? '辅助作战中 · 松开 H 接管'
      : time < 16 || s.mission === 0
        ? (heli
            ? 'Shift 上升   Ctrl 下降   WASD 飞行   空格 悬停   J 机炮   F 导弹'
            : 'WASD 驾驶   空格 刹车   J 主炮   F 机枪   X 烟幕') + '   按住 H 辅助'
        : ''
    if (hint && !compact) txt(hint, X, h - 24 * u, 16, ink)
    else if (hint && h > 390) txt('按住 H 辅助作战', X, h - 23, 15, ink)
  }
  g.restore()
}
