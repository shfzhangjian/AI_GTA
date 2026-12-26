import { drawCockpit } from './cockpit.js'
import { resetEffects, effects } from './effects.js'
import { V, clamp } from './airframe.js'
import { visible } from './combat.js'
import { missions } from './ui.js'

const ink = '#142e4b',
  blue = '#174e96',
  red = '#bd291d',
  paper = '#fffdf1',
  green = '#106f54',
  gold = '#eaa629',
  tau = Math.PI * 2
const deg = 180 / Math.PI,
  dist = (n) => (n < 1000 ? Math.round(n) + ' m' : (n / 1000).toFixed(1) + ' km')
export function resetHud() {
  resetEffects()
}
export function drawHud(g, cam, s, events, mode, ctrl, pref, f) {
  const w = innerWidth,
    h = innerHeight,
    X = w / 2,
    Y = h / 2,
    p = s.player,
    t = s.target
  const F = Y / Math.tan(cam.fov / deg / 2),
    pit = mode === 1,
    compact = w < 730 || h < 470,
    touch = pref.touch
  const u = clamp(Math.min(w / 1180, h / 760), 0.78, 1.38),
    margin = compact ? 12 : 24 * u
  const speed = Math.round(p.speed * 3.6),
    alt = Math.round(p.pos.y)
  const project = (v) => {
    const a = v.clone().applyMatrix4(cam.matrixWorldInverse),
      z = -a.z
    const x = X + (a.x * F) / Math.max(0.01, z),
      y = Y - (a.y * F) / Math.max(0.01, z)
    return { x, y, z, on: z > 0 && x >= 0 && x < w && y >= 0 && y < h }
  }
  function txt(s, x, y, size = 16, col = ink, align = 'center', halo = 0) {
    g.font = size * u + 'px Kalam,Ma,sans-serif'
    g.textAlign = align
    g.textBaseline = 'middle'
    if (halo) {
      g.strokeStyle = paper
      g.lineWidth = halo * u
      g.strokeText(s, x, y)
    }
    g.fillStyle = col
    g.fillText(s, x, y)
  }
  function line(x, y, a, b, c = ink, l = 1.5) {
    g.lineWidth = l * u
    g.strokeStyle = c
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(a, b)
    g.stroke()
  }
  function arc(x, y, r, col, l = 2, end = tau, fill = '') {
    g.beginPath()
    g.arc(x, y, r, -Math.PI / 2, end - Math.PI / 2)
    if (fill) {
      g.fillStyle = fill
      g.fill()
    }
    g.lineWidth = l * u
    g.strokeStyle = col
    g.stroke()
  }
  function pad(x, y, width, height, col = ink, bg = '#fffdefeb') {
    g.save()
    g.fillStyle = bg
    g.strokeStyle = col
    g.lineWidth = 1.5 * u
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(x + width, y - 1.1)
    g.lineTo(x + width - 0.7, y + height)
    g.lineTo(x + 1, y + height + 0.85)
    g.closePath()
    g.shadowColor = '#20335460'
    g.shadowOffsetY = 2
    g.fill()
    g.shadowColor = 'transparent'
    g.stroke()
    g.restore()
  }
  function note(str, y, col = ink, size = 17, bg) {
    g.font = size * u + 'px Kalam,Ma,sans-serif'
    let width = g.measureText(str).width + 32 * u
    if (width > w - 22) {
      size *= (w - 22) / width
      width = w - 22
    }
    pad(X - width / 2, y - 15 * u, width, 31 * u, col, bg)
    txt(str, X, y + u, size, col)
  }
  function marker(pos, col, selected, caption, r = 14) {
    const q = project(pos)
    r *= u
    let { x, y, z } = q
    const off = z <= 0 || x < margin + 42 * u || x > w - margin - 42 * u || y < 86 * u || y > h - 80 * u
    if (off) {
      if (!selected) return
      let theta = Math.atan2(y - Y, x - X)
      if (z < 0 && Math.abs(x - X) < 0.01 && Math.abs(y - Y) < 0.01) theta = Math.PI
      const dx = Math.cos(theta),
        dy = Math.sin(theta)
      x = X + dx * (X - 52 * u)
      y = Y + dy * (Y - (compact ? 74 : 122) * u)
      g.save()
      g.translate(x, y)
      g.rotate(theta)
      g.beginPath()
      g.moveTo(11 * u, 0)
      g.lineTo(-9 * u, -9 * u)
      g.lineTo(-6 * u, 0)
      g.lineTo(-10 * u, 10 * u)
      g.closePath()
      g.fillStyle = col
      g.strokeStyle = paper
      g.lineWidth = 3 * u
      g.stroke()
      g.fill()
      g.restore()
      txt(dist(pos.distanceTo(p.pos)), x, y + 23 * u, 14, col, 'center', 3)
      return
    }
    if (!selected) {
      arc(x, y, 5 * u, paper, 4)
      arc(x, y, 5 * u, col, 2)
      return
    }
    g.save()
    g.translate(x, y)
    for (let size of [4.8, 2.15]) {
      const color = size > 3 ? paper : col
      for (let i of [1, -1])
        for (let j of [1, -1]) {
          line(i * r * 0.49, j * r, i * r, j * r, color, size)
          line(i * r, j * r, i * r, j * r * 0.5, color, size)
        }
    }
    if (s.lock > 0 && pos === t?.pos) {
      arc(0, 0, r + 6 * u, paper, 4, tau * s.lock)
      arc(0, 0, r + 6 * u, s.lock === 1 ? green : col, 2.55, tau * s.lock)
    }
    g.restore()
    txt(caption, x, y - r - 17 * u, 16, col, 'center', 3.5)
    if (t?.hp && t.maxHp && t.hp < t.maxHp && pos === t.pos) {
      line(x - 18 * u, y + r + 13 * u, x + 18 * u, y + r + 13 * u, paper, 5)
      line(x - 18 * u, y + r + 13 * u, x + ((t.hp / t.maxHp) * 36 - 18) * u, y + r + 13 * u, col, 3)
    }
  }
  g.clearRect(0, 0, w, h)
  g.save()
  g.lineCap = 'round'
  g.lineJoin = 'round'
  effects(g, s, events, project, F, f)
  if (pit) drawCockpit(g, w, h, s, cam)
  if (pit && !compact) {
    g.save()
    g.translate(X, Y)
    g.rotate(p.roll)
    g.globalAlpha = 0.86
    for (let d = -85; d <= 85; d += 5) {
      const angle = p.pitch - d / deg
      if (Math.abs(angle) > 0.45) continue
      const y = Math.tan(angle) * F
      if (Math.abs(y) > h * 0.17) continue
      if (d < 0) g.setLineDash([4, 3])
      for (let i of [1, -1]) {
        for (let k = 0; k < 2; k++)
          line(i * 39 * u, y, i * (d === 0 ? 144 : 87) * u, y, k ? green : paper, k ? 1.6 : 4)
        if (d !== 0) txt(d + '°', i * 105 * u, y, 13, green, 'center', 2.6)
      }
      g.setLineDash([])
    }
    g.restore()
  }
  // Boresight is projected from the actual gun axis, independently of camera lag.
  const sight = project(p.pos.clone().addScaledVector(p.forward, 1400))
  if (sight.on) {
    const { x, y } = sight
    for (let i of [0, 1]) {
      const color = i ? ink : paper
      arc(x, y, 11 * u, color, i ? 1.7 : 4)
      for (let sign of [-1, 1]) line(x + sign * 8 * u, y, x + sign * 21 * u, y, color, i ? 1.85 : 4)
      line(x, y - 8 * u, x, y - 19 * u, color, i ? 1.85 : 4)
      arc(x, y, 1.1 * u, color, i ? 1.85 : 4)
    }
  }
  for (const a of s.planes) {
    if (a === p || a === t || !visible(s.map, p.pos, a.pos)) continue
    marker(a.pos, a.team ? red : blue, false, '')
  }
  if (t && !s.approach) {
    const range = p.pos.distanceTo(t.pos),
      clear = visible(s.map, p.pos, t.pos)
    const col = clear ? (s.lock === 1 ? green : red) : '#6b506e'
    marker(
      t.pos,
      col,
      true,
      (clear ? t.name : '地形遮挡') + '  ' + dist(range),
      clamp(((t.radius || 9) * 1.22 * F) / range / u, 14, 46),
    )
    if (s.lead && range < 2500 && clear) {
      const a = project(s.lead),
        b = project(t.pos)
      if (a.on && b.on) {
        g.setLineDash([4, 5])
        line(a.x, a.y, b.x, b.y, '#2a434e', 1.4)
        g.setLineDash([])
        arc(a.x, a.y, 6.5 * u, paper, 4)
        arc(a.x, a.y, 6.5 * u, green, 2)
      }
    }
  } else if (s.waypoint && !p.onGround) {
    const d = p.pos.distanceTo(s.waypoint)
    marker(s.waypoint, blue, true, (s.rings.length ? '穿环' : s.final ? '下滑道' : '返航') + '  ' + dist(d))
  }
  if (!compact) {
    const y = margin + 22 * u
    const heading = (((p.yaw * deg) % 360) + 360) % 360
    for (let i = Math.floor(heading / 5) * 5 - 15; i < heading + 20; i += 5) {
      const x = X + (i - heading) * 6.9 * u
      line(x, y + 4 * u, x, y + (i % 10 ? 8 : 13) * u, ink)
      if (Math.abs(x - X) > 36 * u && !(i % 10)) txt((i + 360) % 360, x, y - 7 * u, 14, ink, 'center', 3)
    }
    pad(X - 30 * u, y - 18 * u, 60 * u, 30 * u)
    txt(String(Math.round(heading) % 360).padStart(3, '0') + '°', X, y, 18)
  }
  const goalWidth = compact ? Math.min(w - 82, 226) : 271 * u
  pad(margin, margin, goalWidth, (compact ? 58 : 75) * u)
  txt(
    (compact ? '' : '0' + (s.mission + 1) + '  ') +
      missions[s.mission][0] +
      '   ·   ' +
      Math.round(s.score) +
      ' 分',
    margin + 12 * u,
    margin + (compact ? 16 : 22) * u,
    compact ? 17 : 19,
    blue,
    'left',
  )
  txt(s.objective, margin + 12 * u, margin + (compact ? 42 : 52) * u, compact ? 16 : 18, ink, 'left')
  const limited = s.weapon === 'GUN',
    armed = s.mission !== 6
  const status = limited ? '航炮模式' : s.weapon === 'IR' ? '红外  × ' + p.ir : '雷达  × ' + p.radar
  const right = w - margin
  const top = margin + (compact ? 70 : 47) * u
  if (armed) {
    if (compact) {
      txt(
        '航炮 ' + p.gun + '   ' + (limited ? '' : status + '   诱饵 ' + p.flares),
        margin + 4,
        top + 4,
        16,
        ink,
        'left',
        3,
      )
      if (!limited) txt(s.lockReason, right, top + 4, 16, s.lock === 1 ? green : red, 'right', 3)
    } else {
      const x = right - 215 * u
      pad(x, top, 215 * u, (limited ? 44 : 77) * u)
      txt('航炮 ' + p.gun + '     诱饵 ' + p.flares, x + 14 * u, top + 23 * u, 18, ink, 'left')
      if (!limited) {
        txt(status, x + 14 * u, top + 54 * u, 17, blue, 'left')
        txt(
          s.lockReason,
          right - 12 * u,
          top + 54 * u,
          s.lockReason.length > 5 ? 14 : 17,
          s.lock === 1 ? green : red,
          'right',
        )
        if (s.lock) line(x + 2, top + 73 * u, x + 2 + 209 * u * s.lock, top + 73 * u, green, 4)
      }
    }
  }
  const pct = (v) => Math.round(100 * v) + '%'
  if (!compact && !touch && !pit) {
    const x = margin,
      y = h - margin - 148 * u
    pad(x, y, 220 * u, 148 * u)
    txt(speed + ' km/h', x + 15 * u, y + 24 * u, 22, blue, 'left')
    txt(alt + ' m', x + 205 * u, y + 24 * u, 22, blue, 'right')
    line(x + 12 * u, y + 42 * u, x + 207 * u, y + 42 * u, '#3c587d8c')
    for (let [i, [label, v, col]] of [
      ['油门', p.throttle, p.ab ? red : blue],
      ['燃油', p.fuel, gold],
      ['机体', p.hp / p.maxHp, green],
    ].entries()) {
      const yy = y + (62 + 26 * i) * u
      txt(label, x + 16 * u, yy, 16, ink, 'left')
      for (let j = 0; j < 12; j++) {
        g.fillStyle = v > j / 12 ? col : '#c1c3be'
        g.fillRect(x + (58 + 8.6 * j) * u, yy - 4.8 * u, 7 * u, 9 * u)
      }
      txt(pct(v), x + 203 * u, yy, 16, col === gold ? ink : col, 'right')
    }
    txt(
      (p.gear ? '起落架 ↓' : '起落架 ↑') +
        '    ' +
        p.g.toFixed(1) +
        ' g    ' +
        (p.ab ? '加力' : ctrl.brake ? '刹车' : '离地 ' + Math.max(0, Math.round(p.agl - 1.8)) + ' m'),
      x + 3 * u,
      y - 17 * u,
      15,
      p.ab ? red : ink,
      'left',
      3.4,
    )
    const cx = right - 76 * u,
      cy = h - margin - 76 * u,
      r = 72 * u
    arc(cx, cy, r, ink, 2, tau, '#fffef0dd')
    arc(cx, cy, r * 0.52, '#28446d70', 1)
    line(cx - r, cy, cx + r, cy, '#28446d70')
    line(cx, cy - r, cx, cy + r, '#28446d70')
    line(cx, cy, cx + r * Math.cos(s.time * 2), cy + r * Math.sin(s.time * 2), '#0c756066', 2)
    g.save()
    g.translate(cx, cy)
    g.rotate(-p.yaw)
    txt('N', 0, -r + 11 * u, 13, blue)
    for (const a of [
      ...s.planes,
      ...s.balloons,
      ...s.missiles,
      ...(s.waypoint && s.waypoint !== t?.pos ? [{ pos: s.waypoint }] : []),
    ]) {
      if (a === p) continue
      const v = a.pos.clone().sub(p.pos).setY(0),
        len = v.length()
      v.multiplyScalar(r / Math.max(5800, len * 1.09))
      arc(v.x, v.z, (a === t ? 5.2 : 3.3) * u, ink, 1, tau, a.kind ? gold : a.team ? red : blue)
    }
    g.restore()
    g.strokeStyle = ink
    g.fillStyle = '#3670b6'
    g.beginPath()
    g.moveTo(cx, cy - 8 * u)
    g.lineTo(cx + 6 * u, cy + 7 * u)
    g.lineTo(cx, cy + 4 * u)
    g.lineTo(cx - 6 * u, cy + 7 * u)
    g.closePath()
    g.fill()
    g.stroke()
  } else {
    const yy = pit && !compact ? Y : compact ? margin + 102 * u : margin + 135 * u
    const dx = pit && !compact ? Math.min(X * 0.49, 266 * u) : X - margin
    txt(speed + ' km/h', X - dx, yy, 19, blue, 'left', 3.5)
    txt(alt + ' m', X + dx, yy, 19, blue, 'right', 3.5)
    txt(
      '油门 ' + pct(p.throttle) + (p.gear ? '  轮↓' : '') + (p.ab ? ' 加力' : ''),
      X - dx,
      yy + 24 * u,
      15,
      p.ab ? red : ink,
      'left',
      3,
    )
    txt(p.g.toFixed(1) + ' g   机体 ' + pct(p.hp / p.maxHp), X + dx, yy + 24 * u, 15, ink, 'right', 3)
  }
  const supporting = s.missiles.some((m) => m.owner === p && !m.active && m.target)
  if (supporting && !compact) txt('保持雷达照射', right, top + 95 * u, 16, blue, 'right', 3)
  const warning = s.incoming
    ? '导弹来袭  ' + dist(p.pos.distanceTo(s.incoming.pos)) + '   收油门 · 投诱饵'
    : p.stall
      ? '失速！压低机头，加大油门'
      : !s.approach && !p.gear && p.agl < 105 && p.vel.y < -4
        ? '拉起！'
        : p.fuel < 0.12
          ? '燃油不足'
          : ''
  const sy = compact ? (w > 590 ? 34 : margin + 149 * u) : margin + 89 * u
  if (warning) note(warning, sy, red, 18, '#ffecd7f5')
  if (s.message) note(s.message, sy + (warning ? 40 * u : 0), blue, 18)
  if (s.approach && !p.onGround && !compact) {
    const a = s.approach
    note(
      s.final
        ? '跑道 18　' +
            (a.lateral > 0 ? '偏右 ' : '偏左 ') +
            Math.abs(Math.round(a.lateral)) +
            ' m　' +
            (a.glide > 0 ? '偏高 ' : '偏低 ') +
            Math.abs(Math.round(a.glide)) +
            ' m　目标 ' +
            a.targetSpeed +
            ' km/h'
        : '前往进近点，随后向南对准跑道 18',
      h * (pit ? 0.63 : 0.8),
      blue,
      16,
    )
  }
  let hint = ''
  if (ctrl.assist) hint = '辅助飞行中' + (s.target && s.mission !== 0 ? '　·　武器由你控制' : '')
  else if (s.approach) hint = p.onGround ? '收油门，按住 B 刹车' : 'G 放起落架　·　按住 H 辅助着陆'
  else if (s.mission === 0)
    hint = p.onGround
      ? '按住 W 加速，到 260 km/h 按 ' + (pref.invert ? '↑' : '↓') + ' 拉起　·　按住 H 辅助飞行'
      : p.gear
        ? '按 G 收起落架　·　方向键控制飞行'
        : '对准气球按空格开炮　·　按住 H 辅助追踪'
  else if (
    s.mission === 3 &&
    s.weapon === 'IR' &&
    s.target?.type === 'bomber' &&
    p.pos.distanceTo(s.target.pos) > 5000
  )
    hint = '目标超出红外射程，按 R 换雷达弹　·　锁定后按 M 发射'
  else if (s.rings.length) hint = '保持在 425 m 以下　·　按住 H 辅助穿环'
  else if (s.mission === 6) hint = '方向键驾驶　·　C 切换视角　·　按住 Z 放大'
  else
    hint = limited
      ? '按住 H 辅助追踪　·　瞄准绿圈后按空格开炮'
      : 'T 目标　R 切弹　M 发射　空格 航炮　F 诱饵　H 辅助'
  if (touch) hint = ctrl.assist ? '辅助飞行中' : p.onGround ? '加速后向下拉杆，或按住辅助' : ''
  if (hint && pref.hints && (s.time < 17 || ctrl.assist || s.approach || s.mission === 0 || s.rings.length)) {
    if (!touch || h > 580)
      note(hint, h * (touch ? 0.68 : pit ? 0.969 : 0.95), ctrl.assist ? green : ink, pit ? 14 : 16)
  }
  if (s.gray || s.red) {
    const v = g.createRadialGradient(X, Y, 0, X, Y, Math.hypot(X, Y))
    v.addColorStop(0, s.red ? 'rgba(200,0,0,' + s.red * 0.4 + ')' : 'rgba(108,113,119,' + s.gray * 0.34 + ')')
    v.addColorStop(1, s.red ? 'rgba(150,0,0,' + s.red + ')' : 'rgba(43,44,50,' + s.gray + ')')
    g.fillStyle = v
    g.fillRect(0, 0, w, h)
  }
  g.restore()
}
