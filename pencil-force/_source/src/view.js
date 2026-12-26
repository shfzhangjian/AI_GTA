import * as T from 'three'
import { kind, heli, jet, clamp } from './config.js'
import { sheet, paint, rand, cross } from './paper.js'
import { View as Sky } from './jet/view.js'
import { createVehicle, animateVehicle } from './vehicles.js'
import { height } from './terrain.js'
import { createWorld } from './world.js'
import { V, wrap, forward } from './physics.js'
const lerp = (a, b, f) => a + (b - a) * f,
  rad = (a, b, f) => a + wrap(b - a) * f
const shadows = {}
function groundShade(type) {
  const h = type === 'heli'
  if (!shadows[type]) {
    const g = sheet(384),
      r = rand(74)
    g.translate(192, 192)
    g.fillStyle = '#1b2940'
    g.strokeStyle = '#1b2940'
    g.shadowColor = g.fillStyle
    g.shadowBlur = 9
    if (h) {
      g.beginPath()
      g.ellipse(0, -50, 36, 103, 0, 0, Math.PI * 2)
      g.fill()
      g.fillRect(-75, -51, 150, 25)
      g.fillRect(-8, 0, 16, 168)
      g.fillRect(-34, 130, 68, 13)
      g.globalAlpha = 0.28
      g.beginPath()
      g.arc(0, -12, 162, 0, Math.PI * 2)
      g.fill()
    } else {
      g.fillRect(-92, -137, 184, 293)
      g.fillRect(-12, -184, 24, 96)
    }
    g.globalCompositeOperation = 'destination-out'
    g.globalAlpha = 0.56
    g.shadowBlur = 0
    for (let i = 0; i < 1700; i++) {
      const x = r() * 416 - 208,
        y = r() * 416 - 208
      g.lineWidth = 0.6 + r() * 2
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(x + 16, y - 11)
      g.stroke()
    }
    shadows[type] = paint(g)
  }
  const m = new T.Mesh(
    new T.PlaneGeometry(h ? 17.5 : 8.9, h ? 17.5 : 9.4),
    new T.MeshBasicMaterial({
      map: shadows[type],
      transparent: true,
      depthWrite: false,
      opacity: 0.52,
      polygonOffset: true,
      polygonOffsetFactor: -4,
    }),
  )
  m.rotation.x = -Math.PI / 2
  return m
}
function putShadow(m, p, map, yaw, agl) {
  const x = p.x + 0.23,
    z = p.z + 0.14,
    d = 1.8
  m.position.set(x, height(map, x, z) + 0.085, z)
  const n = V(
    height(map, x - d, z) - height(map, x + d, z),
    2 * d,
    height(map, x, z - d) - height(map, x, z + d),
  ).normalize()
  m.quaternion.setFromUnitVectors(V(0, 1, 0), n)
  m.rotateY(-yaw)
  m.rotateX(-Math.PI / 2)
  m.material.opacity = 0.64 / (1 + agl * 0.026)
}
function marker() {
  const g = sheet(256)
  g.fillStyle = '#fabe25'
  g.fillRect(0, 0, 256, 256)
  g.fillStyle = '#fffeed'
  g.fillRect(13, 0, 46, 256)
  cross(g, -0.6, 2000, 38, 1.2)
  const map = paint(g, true)
  map.repeat.x = 13
  const group = new T.Group()
  for (const back of [true, false])
    group.add(
      new T.Mesh(
        new T.TorusGeometry(1, back ? 0.027 : 0.021, 7, 84),
        new T.MeshBasicMaterial(back ? { color: 0x662f20, side: T.BackSide } : { map }),
      ),
    )
  return group
}
const shotGeo = new T.CylinderGeometry(0.046, 0.069, 1, 6).rotateX(-Math.PI / 2)
const tracer = new T.MeshBasicMaterial({ color: 0xff9f24 })
const trackMap = (() => {
  const g = sheet(128)
  g.clearRect(0, 0, 128, 128)
  const r = rand(42)
  for (let j = 0; j < 120; j++) {
    g.fillStyle = 'rgba(61,49,55,' + (0.05 + r() * 0.21) + ')'
    g.fillRect(r() * 100, r() * 118, 16 + r() * 15, 10)
  }
  for (let j = 0; j < 128; j += 24) {
    g.fillStyle = '#30262c73'
    g.fillRect(0, j, 128, 11)
  }
  return paint(g)
})()
export class View {
  constructor() {
    this.renderer = new T.WebGLRenderer({
      canvas: document.getElementById('sky'),
      antialias: true,
      powerPreference: 'high-performance',
    })
    this.groundCam = new T.PerspectiveCamera(50, 1, 0.14, 12500)
    this.marker = marker()
    this.roster = new Map()
    this.shells = new Map()
    this.dir = V()
    this.vehicles = {}
    this.shades = { heli: groundShade('heli'), tank: groundShade('tank') }
    this.angle = 0
    this.tracks = new T.InstancedMesh(
      new T.PlaneGeometry(0.77, 1.32),
      new T.MeshBasicMaterial({
        map: trackMap,
        transparent: true,
        opacity: 0.77,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -4,
      }),
      184,
    )
    this.tracks.frustumCulled = false
  }
  get camera() {
    return jet ? this.sky.camera : this.groundCam
  }
  resize(quality) {
    this.quality = quality
    if (jet) {
      this.sky.resize(quality)
      return
    }
    const w = innerWidth,
      h = innerHeight
    this.renderer.setPixelRatio(
      Math.min(devicePixelRatio, [0.8, 1.35, 2][quality], Math.sqrt(3800000 / w / h)),
    )
    this.renderer.setSize(w, h, false)
    const c = this.camera
    c.aspect = w / h
    c.clearViewOffset()
    c.updateProjectionMatrix()
  }
  select(v) {
    this.angle = 0
    if (jet) {
      this.sky ??= new Sky(this.renderer)
      this.sky.select(v)
      this.sky.resize(this.quality ?? 1)
      return
    }
    if (!this.hangar || this.groundKind !== kind) {
      this.groundKind = kind
      if (this.base) this.base.dispose()
      this.hangar = new T.Scene()
      this.base = createWorld(this.hangar, 0, kind, 0, true)
    }
    this.display?.removeFromParent()
    this.shadow?.removeFromParent()
    this.display = this.vehicles[kind + v] ??= createVehicle(kind, v)
    this.shadow = this.shades[kind]
    this.hangar.add(this.display, this.shadow)
  }
  menu(time, small) {
    if (jet) {
      this.sky.angle = this.angle
      this.sky.menu(time, small)
      return
    }
    const c = this.camera
    this.display.rotation.y = this.angle
    animateVehicle(this.display, { time, spin: 0.01, turret: heli ? 0 : -0.11 })
    this.shadow.position.set(0.3, 0.047, 0.18)
    this.shadow.rotation.set(-Math.PI / 2, this.angle, 0, 'YXZ')
    if (heli) c.position.set(-19, 6, -15)
    else c.position.set(-11, 3.8, -9)
    c.up.set(0, 1, 0)
    c.lookAt(0, heli ? 2.04 : 1.48, heli ? 0 : -0.76)
    const targetW = (heli ? 28.6 : 19.65) * (small ? Math.max(0.71, 1.12 * c.aspect) : 1)
    c.fov = (2 * Math.atan((targetW * 0.5) / (c.position.length() * 0.977 * c.aspect)) * 180) / Math.PI
    if (small)
      c.setViewOffset(
        innerWidth,
        innerHeight,
        0,
        innerHeight * (c.aspect < 0.76 ? 0.156 : 0.135),
        innerWidth,
        innerHeight,
      )
    else c.clearViewOffset()
    c.updateProjectionMatrix()
    this.base.update(c, time)
    this.renderer.render(this.hangar, c)
  }
  start(s) {
    this.stop()
    if (jet) {
      this.sky.start(s)
      return
    }
    const scene = (this.scene = new T.Scene())
    this.world = createWorld(scene, s.map, s.kind, s.weather)
    scene.add(this.marker, this.tracks)
    this.tracks.count = 0
    this.n = 0
    this.trackPos = null
    this.mode = -1
    this.zoom = 0
    this.camera.clearViewOffset()
  }
  stop() {
    this.sky?.stop()
    if (!this.scene) return
    this.world.dispose()
    for (const { shadow } of this.roster.values()) {
      shadow.geometry.dispose()
      shadow.material.dispose()
    }
    this.roster.clear()
    this.shells.clear()
    this.scene = null
  }
  point(s, x, y) {
    const origin = this.camera.position,
      dir = V((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2, 0.62)
        .unproject(this.camera)
        .sub(origin)
        .normalize()
    const ray = new T.Ray(origin, dir)
    let d = 1300
    for (const u of s.units) {
      if (!u.team) continue
      const pt = V().copy(u.pos)
      pt.y += 1.6
      if (ray.distanceToPoint(pt) < Math.max(3.2, pt.distanceTo(origin) * 0.014)) return pt
    }
    const v = V()
    for (let i = 3; i < 1300; i += Math.max(0.65, i * 0.009)) {
      ray.at(i, v)
      if (v.y < height(s.map, v.x, v.z)) {
        d = i
        break
      }
    }
    return ray.at(d, v)
  }
  fly(s, dt, f, mode, zoom, shake) {
    if (jet) {
      this.sky.fly(s, dt, f, mode, zoom, shake)
      return
    }
    const c = this.camera,
      p = s.player
    for (const [u, q] of this.roster)
      if (!s.units.includes(u) && u !== p) {
        q.mesh.removeFromParent()
        q.shadow.removeFromParent()
        q.shadow.geometry.dispose()
        q.shadow.material.dispose()
        this.roster.delete(u)
      }
    for (const u of s.units) {
      if (!this.roster.has(u)) {
        const mesh = createVehicle(u.type, u.variant, !!u.team),
          shadow = groundShade(u.type)
        this.scene.add(mesh, shadow)
        this.roster.set(u, { mesh, shadow })
      }
      const { mesh, shadow } = this.roster.get(u)
      mesh.position.lerpVectors(u.prev, u.pos, f)
      mesh.rotation.set(
        lerp(u.prevPitch, u.pitch, f),
        -rad(u.prevYaw, u.yaw, f),
        -lerp(u.prevRoll, u.roll, f),
        'YXZ',
      )
      mesh.visible = u !== p || mode !== 1
      animateVehicle(mesh, {
        time: s.time,
        turret: rad(u.prevTurret, u.turret, f),
        travel: u.track,
        elevation: lerp(u.prevElevation, u.elevation, f),
        recoil: u.recoil,
      })
      putShadow(shadow, mesh.position, s.map, u.yaw, u.agl)
    }
    const origin = this.roster.get(p)?.mesh.position || p.pos
    for (const [shot, mesh] of this.shells)
      if (!s.shots.includes(shot)) {
        mesh.removeFromParent()
        this.shells.delete(shot)
      }
    for (const shot of s.shots) {
      let mesh = this.shells.get(shot)
      if (!mesh) {
        mesh = new T.Mesh(shotGeo, tracer)
        mesh.scale.z = shot.kind === 'missile' ? 1.6 : 1.1
        this.shells.set(shot, mesh)
        this.scene.add(mesh)
      }
      mesh.position.lerpVectors(shot.prev, shot.pos, f)
      mesh.lookAt(V().copy(shot.vel).add(mesh.position))
    }
    const w = s.waypoint
    this.marker.visible = !!w && !(s.heli && s.mission === 0 && s.stage === 0)
    if (w) {
      this.marker.position.copy(w)
      const floor = w.y - height(s.map, w.x, w.z) < 2
      this.marker.position.y += floor ? 0.24 : 0
      this.marker.rotation.set(floor ? -Math.PI / 2 : 0, 0, s.time * 0.085, 'YXZ')
      this.marker.scale.setScalar(s.radius || 12)
    }
    if (!heli && (!this.trackPos || origin.distanceTo(this.trackPos) > 1.05)) {
      this.trackPos = origin.clone()
      for (const side of [-1, 1]) {
        const tmp = new T.Object3D()
        tmp.position.copy(origin)
        tmp.rotation.set(p.pitch, -p.yaw, -p.roll, 'YXZ')
        tmp.translateX(side * 1.58)
        tmp.translateZ(2.3)
        tmp.position.y = height(s.map, tmp.position.x, tmp.position.z) + 0.06
        tmp.rotateX(-Math.PI / 2)
        tmp.updateMatrix()
        this.tracks.setMatrixAt(this.n++ % 184, tmp.matrix)
      }
      this.tracks.count = Math.min(this.n, 184)
      this.tracks.instanceMatrix.needsUpdate = true
    }
    const init = this.mode !== mode
    this.mode = mode
    const damping = init ? 1 : 1 - Math.exp(-dt * 8)
    this.zoom = lerp(this.zoom, zoom ? 1 : 0, init ? 1 : 1 - Math.exp(-dt * 12))
    const focus = mode === 2 ? s.target?.pos || s.waypoint : null
    const narrow = c.aspect < 1
    const close = mode === 1
    let yaw = rad(p.prevYaw, p.yaw, f)
    const dir = forward(yaw)
    if (focus) dir.subVectors(focus, origin).normalize()
    if (!heli && !close && !focus) {
      const arc = wrap(p.turret)
      if (s.target && Math.abs(arc) < 1.7) dir.copy(forward(yaw + arc * 0.74))
    }
    if (heli && !close && !focus) {
      dir.y = clamp(-p.agl * 0.005, -0.245, -0.055)
      if (s.target)
        dir.y = clamp(
          (s.target.pos.y + 2 - origin.y) / Math.max(48, s.target.pos.distanceTo(origin)),
          -0.5,
          0.14,
        )
    }
    const strength = shake ? (heli ? 0.016 : 0.09) * p.recoil + (heli ? 0.002 : Math.abs(p.speed) * 0.0006) : 0
    this.dir.lerp(dir, damping).normalize()
    c.fov = (close ? (heli ? 67 : 32) : heli ? 54 : 51) * (1 - 0.48 * this.zoom) + (narrow ? 16 : 0)
    c.up.set(0, 1, 0)
    if (close) {
      const q = this.roster.get(p)?.mesh.quaternion || new T.Quaternion()
      c.position.copy(origin).add(V(0, heli ? 2.46 : 2.45, heli ? -4.42 : 0).applyQuaternion(q))
      c.up.applyQuaternion(q)
      const aim = s.bore.clone()
      if (heli) {
        const sight = V(0, 0.02, -1).applyQuaternion(q).normalize()
        if (s.target) sight.lerp(aim.sub(c.position).normalize(), 0.71)
        c.lookAt(sight.add(c.position))
      } else c.lookAt(aim)
    } else {
      const d = (heli ? 23 + Math.min(4, Math.abs(p.speed) * 0.081) : 12.7) * (narrow ? 1.42 : 1)
      const lift = (heli ? 7.35 : 4.52) * (1 - 0.35 * this.zoom)
      c.position.copy(origin).addScaledVector(this.dir, -d)
      c.position.y += lift
      c.position.y = Math.max(c.position.y, height(s.map, c.position.x, c.position.z) + 1.7)
      const aim = origin.clone().addScaledVector(this.dir, d * (heli ? 1.84 : 2.25))
      aim.y += heli ? 2.53 : 1.9
      if (heli) c.up.lerp(V(0, 1, 0).applyAxisAngle(this.dir, p.roll * 0.34), 0.7)
      c.lookAt(aim)
    }
    c.rotateX(strength * 0.33 * Math.sin(58 * s.time))
    c.rotateY(strength * 0.22 * Math.cos(s.time * 47))
    c.updateProjectionMatrix()
    c.updateMatrixWorld()
    this.world.update(c, s.time)
    this.renderer.render(this.scene, c)
  }
}
