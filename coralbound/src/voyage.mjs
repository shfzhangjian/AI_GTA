import * as T from 'three'
import { mesh } from './meshes.mjs'
import { wave } from './atmosphere.mjs'
import { ports } from './islands.mjs'
import { navigable, nearby, shore, route, islandAt, distance, rewards } from './navigation.mjs'
import { terrain, clamp, sin, cos, hypot } from './world.mjs'

export function fleet(scene, state, audio, tell, save) {
  const { p } = state
  const objects = [],
    wake = []
  let path = [],
    vx = 0,
    vz = 0,
    timer = 0,
    mark = -1,
    repath = 0,
    check = 0,
    canLand = false
  state.rafts ??= []
  state.riding ??= -1
  state.waypoint ??= -1
  state.visited ??= [0]
  state.storm ??= 0
  state.voyageTime ??= 0
  state.inv.BambooBundle ??= 0
  if (!state.rafts[state.riding]) state.riding = -1
  const add = () => {
    const raft = mesh('Raft')
    raft.rotation.order = 'YXZ'
    scene.add(raft)
    objects.push(raft)
  }
  state.rafts.forEach(add)
  const disc = new T.RingGeometry(0.74, 1, 12).rotateX(-Math.PI / 2)
  for (let i = 0; i < 32; i++) {
    const o = new T.Mesh(
      disc,
      new T.MeshBasicMaterial({ color: 0xe5ffff, transparent: true, depthWrite: false, side: T.DoubleSide }),
    )
    o.renderOrder = 3
    o.visible = false
    scene.add(o)
    wake.push(o)
  }
  const rider = () => state.rafts[state.riding]
  function ride(i) {
    path = []
    vx = vz = 0
    state.riding = i
    check = 0
    const boat = rider()
    Object.assign(p, { x: boat.x, y: 1.127, z: boat.z, facing: boat.a, swimming: false, under: false })
    audio.play('surface')
    save()
  }
  function build(yaw) {
    if (rider()) return '先下筏，再制作另一艘竹筏'
    if (p.under) return '请先上浮'
    const spot = nearby(
      p,
      2.6,
      10.5,
      (x, z) => navigable(x, z) && terrain(x, z) < -0.45 && !state.rafts.some((r) => distance(r, { x, z }) < 4.8),
      yaw,
    )
    if (!spot) return '请移到海岸边，找一片开阔的水面'
    state.inv.Wood -= 2
    state.inv.Coconut--
    state.inv.BambooBundle -= 4
    state.rafts.push(spot)
    add()
    ride(objects.length - 1)
    tell('竹筏已下水　按 G 选择目的地')
    return ''
  }
  function off() {
    const boat = rider()
    if (!boat) return
    let pos = shore(boat) ||
      nearby(boat, 2.14, 3, (x, z) => terrain(x, z) < -0.1, boat.a + Math.PI / 2) || { ...boat }
    path = []
    vx = vz = 0
    state.riding = -1
    const ground = terrain(pos.x, pos.z),
      swimming = ground < -1.08
    Object.assign(p, { x: pos.x, y: swimming ? -0.235 : ground + 0.877, z: pos.z, swimming, under: false })
    audio.play('surface')
    save()
  }
  function togglePilot() {
    if (path.length) {
      path = []
      tell('已切换为手动驾驶')
      return
    }
    const dest = ports[state.waypoint]
    if (!rider()) return
    if (!dest) {
      tell('先按 G 选择目的地')
      return
    }
    path = route(rider(), dest)
    if (!path.length) tell('前方有礁石，请驶到开阔水面再试')
    else tell('正在驶往' + dest.name + '　按 T 或移动可接管')
  }
  function weather(dt) {
    if (!state.rafts.length) return
    if (rider() || state.voyageTime > 0) state.voyageTime += dt
    const phase = state.voyageTime % 86
    state.storm = clamp(Math.min((phase - 2) / 5, (32 - phase) / 7))
    if (dt > 0 && state.storm > 0.56 && mark !== Math.floor(state.voyageTime / 86)) {
      mark = Math.floor(state.voyageTime / 86)
      audio.play('thunder')
      if (rider()) tell('风暴来袭　留意侧风和涌浪', 2)
    }
  }
  function move(dt, dx, dz, yaw, t) {
    const boat = rider()
    if (!boat) return
    const old = boat.a
    let len = hypot(dx, dz),
      a = yaw + Math.atan2(dx, dz)
    if (len > 0.05) path = []
    if (len > 0.05 || path.length) boat.moored = false
    if (boat.moored) return
    const dest = ports[state.waypoint]
    if (path.length && dest) {
      while (path.length > 1 && distance(boat, path[0]) < 0.44) path.shift()
      if (distance(boat, dest) < 0.75) {
        path = []
        vx = vz = 0
        boat.moored = true
        check = 0
        tell('抵达' + dest.name + '　按 E 登岸')
        return
      } else {
        a = Math.atan2(path[0].x - boat.x, boat.z - path[0].z)
        len = clamp(distance(boat, path[0]) * 0.65, 0.25, 1)
      }
    }
    const storm = state.storm,
      drift = storm * (0.72 + 0.44 * sin(t * 1.52))
    const drive = clamp(len) * (6.55 - 2.08 * storm + 0.27 * sin(t * 2.75))
    const k = 1 - Math.exp(-dt * (path.length ? 11 : 4.25))
    vx += k * (drive * sin(a) + drift * (path.length ? 0.12 : 1) - vx)
    vz += k * (-drive * cos(a) + drift * 0.32 * (path.length ? 0.12 : 1) - vz)
    if (len > 0.05) boat.a = old + Math.atan2(sin(a - old), cos(a - old)) * (1 - Math.exp(-6 * dt))
    const nx = boat.x + dt * vx,
      nz = boat.z + dt * vz
    if (navigable(nx, nz)) {
      boat.x = nx
      boat.z = nz
      repath = 0
    } else {
      if (navigable(nx, boat.z)) boat.x = nx
      else vx = 0
      if (navigable(boat.x, nz)) boat.z = nz
      else vz = 0
      if (path.length && (repath += dt) > 0.18) {
        path = route(boat, dest)
        repath = 0
      }
    }
    p.x = boat.x
    p.z = boat.z
    p.facing = boat.a
    p.swimming = p.under = false
  }
  function render(t, dt) {
    let pose = null
    for (let [i, r] of state.rafts.entries()) {
      const o = objects[i]
      o.visible = !p.under
      const surface = (dx, dz) => wave(r.x + dx, r.z + dz, t, state.storm)
      const a = sin(r.a),
        b = cos(r.a)
      const bow = surface(1.52 * a, -1.52 * b),
        aft = surface(-1.52 * a, 1.52 * b)
      const left = surface(-1.08 * b, -1.08 * a),
        right = surface(1.08 * b, 1.08 * a)
      const y = 0.5 * surface(0, 0) + 0.125 * (bow + aft + left + right) + 0.045
      o.position.set(r.x, y, r.z)
      o.rotation.set(Math.atan2(bow - aft, 3.04), -r.a, Math.atan2(right - left, 2.16), 'YXZ')
      if (i === state.riding) {
        p.y = y + 1.127
        pose = o.rotation
      }
    }
    const boat = rider(),
      speed = hypot(vx, vz)
    if (boat && (check -= dt) <= 0) {
      check = 0.2
      canLand = !!shore(boat)
    }
    for (let [i, o] of wake.entries()) {
      o.visible = !!boat && speed > 0.4
      if (!o.visible) continue
      const k = (i / 32 + t * 0.71) % 1,
        side = i % 2 ? -1 : 1
      const trailing = 1.62 + speed * k * 0.82,
        spread = side * (1.04 + 1.3 * k + 0.14 * sin(i * 7))
      const x = boat.x - sin(boat.a) * trailing + cos(boat.a) * spread
      const z = boat.z + cos(boat.a) * trailing + sin(boat.a) * spread
      o.position.set(x, wave(x, z, t, state.storm) + 0.045, z)
      o.scale.setScalar(0.1 + k * 0.47)
      o.material.opacity = 0.56 * (1 - k) * clamp(speed / 3)
    }
    timer -= dt
    if (!boat && !p.swimming && timer <= 0) {
      timer = 0.25
      const i = islandAt(p)
      if (i > 0 && !state.visited.includes(i)) {
        state.visited.push(i)
        const [key, n] = rewards[i]
        state.inv[key] += n
        tell('发现' + ports[i].name + '　' + ['', '竹材', '椰子', '珍珠', '石块'][i] + ' +' + n, 3.1)
        if (state.waypoint === i) state.waypoint = -1
        audio.play('build')
        save()
      } else if (state.waypoint === i) state.waypoint = -1
    }
    return pose
  }
  function near() {
    let i = -1,
      d = 6.5
    state.rafts.forEach((b, j) => {
      const l = distance(p, b)
      if (l < d) {
        d = l
        i = j
      }
    })
    return i
  }
  return {
    build,
    ride,
    off,
    weather,
    move,
    render,
    near,
    togglePilot,
    stop() {
      path = []
    },
    get canLand() {
      return canLand
    },
    get pilot() {
      return path.length > 0
    },
    get speed() {
      return hypot(vx, vz)
    },
  }
}
