import * as T from 'three'
import { createJet, updateJet } from './jets.js'
import { height } from './terrain.js'
import { createWorld } from './world.js'
import { sheet, paint, rand, cross } from '../paper.js'
import { clamp, V } from './airframe.js'

let shadowTexture
function shade() {
  if (!shadowTexture) {
    const g = sheet(512),
      r = rand(96)
    g.translate(256, 256)
    g.fillStyle = '#243550'
    g.beginPath()
    const half = [
      [0, -226],
      [20, -155],
      [31, -80],
      [42, -59],
      [156, 79],
      [159, 111],
      [42, 78],
      [30, 120],
      [82, 188],
      [77, 211],
      [29, 191],
      [21, 210],
      [0, 211],
    ]
    for (const [x, z] of half) g.lineTo(x, z)
    for (const [x, z] of half.reverse()) g.lineTo(-x, z)
    g.closePath()
    g.shadowBlur = 13
    g.shadowColor = '#243550'
    g.fill()
    g.shadowBlur = 0
    g.globalCompositeOperation = 'destination-out'
    for (let i = 0; i < 1350; i++) {
      g.globalAlpha = r() * 0.66
      g.lineWidth = 0.4 + r() * 2
      let x = r() * 400 - 235,
        y = r() * 490 - 245
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(x + 75, y - 34 - r() * 8)
      g.stroke()
    }
    shadowTexture = paint(g)
  }
  const mesh = new T.Mesh(
    new T.PlaneGeometry(17, 17),
    new T.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      opacity: 0.54,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    }),
  )
  mesh.rotation.x = -Math.PI / 2
  return mesh
}
const jetId = { quill: 0, compass: 1, ruler: 2, ink: 3, bomber: 4, scout: 5, ace: 6 }
const mix = (a, b, f) => a + (b - a) * f
function pose(model, p, f, t, d) {
  model.position.lerpVectors(p.prev, p.pos, f)
  model.rotation.set(
    mix(p.prevPitch, p.pitch, f),
    -mix(p.prevYaw, p.yaw, f),
    -mix(p.prevRoll, p.roll, f),
    'YXZ',
  )
  updateJet(model, p.gear, p.ab, p.ir, p.radar, t, d)
}
function scenery(sim) {
  const group = new T.Group(),
    items = new Map()
  if (sim.balloons.length) {
    const c = sheet(320),
      r = rand(45)
    c.fillStyle = '#ed3323'
    c.fillRect(0, 0, 320, 320)
    c.fillStyle = '#ffefc0'
    c.fillRect(0, 183, 320, 40)
    cross(c, -0.89, 1900, 44, 1.7)
    for (let i = 0; i < 690; i++) {
      c.strokeStyle = r() > 0.6 ? '#92262c59' : '#ffd29d77'
      c.beginPath()
      let x = r() * 320,
        y = r() * 320
      c.moveTo(x, y)
      c.lineTo(x + r() * 14, y - 19)
      c.stroke()
    }
    const skin = new T.MeshLambertMaterial({ map: paint(c) }),
      edge = new T.MeshBasicMaterial({ color: 0x671f2d, side: T.BackSide })
    for (let b of sim.balloons) {
      const m = new T.Group(),
        ball = new T.Mesh(new T.SphereGeometry(b.radius, 32, 20), skin)
      const outline = new T.Mesh(ball.geometry, edge)
      outline.scale.setScalar(1.04)
      const string = new T.Line(
        new T.BufferGeometry().setFromPoints(
          Array.from({ length: 24 }, (_, i) => V(3 * Math.sin(i * 0.6), -26 - i * 2.4, 0)),
        ),
        new T.LineBasicMaterial({ color: 0x363556 }),
      )
      m.add(ball, outline, string)
      m.position.copy(b.pos)
      m.scale.y = 1.15
      group.add(m)
      items.set(b, m)
    }
  }
  for (const ring of sim.rings) {
    const c = sheet(256)
    c.fillStyle = '#ffc720'
    c.fillRect(0, 0, 256, 256)
    c.fillStyle = '#fff8e6'
    c.fillRect(64, 0, 21, 256)
    c.fillRect(97, 0, 8, 256)
    cross(c, 0.8, 1320, 55, 2)
    const tex = paint(c, true)
    tex.repeat.x = 10
    const m = new T.Mesh(new T.TorusGeometry(ring.radius, 7, 10, 96), new T.MeshBasicMaterial({ map: tex }))
    m.add(
      new T.Mesh(
        new T.TorusGeometry(ring.radius, 8.8, 10, 96),
        new T.MeshBasicMaterial({ color: 0x412f35, side: T.BackSide }),
      ),
    )
    m.position.copy(ring.pos)
    m.quaternion.setFromUnitVectors(V(0, 0, 1), ring.normal)
    group.add(m)
    items.set(ring, m)
  }
  return {
    group,
    update() {
      for (let [a, m] of items) {
        m.visible = sim.balloons.includes(a) || sim.rings.includes(a)
        if (!a.type) m.material.color.set(a === sim.rings[0] ? 0xffffff : 0xb4c8df)
      }
    },
    dispose() {
      group.traverse((o) => {
        o.geometry?.dispose()
        o.material?.map?.dispose()
        o.material?.dispose()
      })
    },
  }
}
export class View {
  constructor(renderer) {
    this.renderer =
      renderer ||
      new T.WebGLRenderer({
        canvas: document.getElementById('sky'),
        antialias: true,
        powerPreference: 'high-performance',
      })
    this.camera = new T.PerspectiveCamera(42, 1, 0.38, 50000)
    this.hangar = new T.Scene()
    this.airfield = createWorld(this.hangar, 0, 0, true)
    this.ground = shade()
    this.hangar.add(this.ground)
    this.roster = new Map()
    this.stores = new Map()
    this.camDir = V()
    this.camUp = V()
    this.cameraGoal = V()
    this.zoom = 0
  }
  resize(setting) {
    const ratio = Math.min([0.8, 1.35, 2][setting], devicePixelRatio)
    this.renderer.setPixelRatio(Math.min(ratio, Math.sqrt(4100000 / (innerWidth * innerHeight))))
    this.renderer.setSize(innerWidth, innerHeight, false)
    this.dirty = true
    this.camera.aspect = innerWidth / innerHeight
    this.camera.clearViewOffset()
  }
  select(i) {
    this.dirty = true
    this.display?.removeFromParent()
    this.display = createJet(i)
    this.display.position.y = 21.8
    this.hangar.add(this.display)
    this.ground.visible = true
    this.ground.scale.copy(this.display.scale)
    this.ground.position.set(0.45, 20.044, 0.55)
    this.angle = 0
    this.size = [1, 1.116, 1.31][i]
  }
  menu(time, small) {
    const c = this.camera
    this.display.rotation.y = this.angle
    this.ground.rotation.set(-Math.PI / 2, this.angle, 0, 'YXZ')
    const width = small ? Math.max(17.7, c.aspect * 33.5) : 29.4
    if (this.lastAngle === this.angle && !this.dirty) return
    this.lastAngle = this.angle
    this.dirty = false
    c.fov = (360 / Math.PI) * Math.atan(width / 50.48 / c.aspect)
    c.position.set(-21 * this.size, 22.9 + 4.7 * this.size, -14 * this.size)
    c.up.set(0, 1, 0)
    c.lookAt(0, 22.85, 0)
    if (small)
      c.setViewOffset(
        innerWidth,
        innerHeight,
        0,
        innerHeight * (c.aspect < 0.75 ? 0.201 : 0.215),
        innerWidth,
        innerHeight,
      )
    else if (c.view?.enabled) c.clearViewOffset()
    c.updateProjectionMatrix()
    this.airfield.update(c, time)
    this.renderer.render(this.hangar, c)
  }
  start(sim) {
    this.stop()
    const sc = (this.scene = new T.Scene())
    this.world = createWorld(sc, sim.map, [0, 1, 2, 3, 4, 5, 4][sim.mission])
    this.props = scenery(sim)
    sc.add(this.props.group, this.ground)
    this.camera.clearViewOffset()
    this.camDir.copy(sim.player.forward)
    this.camUp.set(0, 1, 0)
    this.zoom = 0
    this.lastView = -1
  }
  stop() {
    if (!this.scene) return
    this.world.dispose()
    this.props.dispose()
    this.hangar.add(this.ground)
    this.ground.material.opacity = 0.54
    this.roster.clear()
    this.stores.clear()
    this.scene = null
  }
  fly(sim, dt, f, mode, zoom, shake) {
    const p = sim.player,
      c = this.camera
    for (let [a, m] of this.roster)
      if (!sim.planes.includes(a)) {
        m.removeFromParent()
        this.roster.delete(a)
      }
    for (let a of sim.planes) {
      if (!this.roster.has(a)) {
        const mesh = createJet(jetId[a.type])
        this.scene.add(mesh)
        this.roster.set(a, mesh)
      }
      const mesh = this.roster.get(a)
      mesh.visible = a !== p || mode !== 1
      pose(mesh, a, f, sim.time, p.pos.distanceTo(a.pos))
    }
    // Share the exact geometry and painted material from the underwing rails.
    for (const [shot, mesh] of this.stores)
      if (!sim.missiles.includes(shot)) {
        mesh.removeFromParent()
        this.stores.delete(shot)
      }
    for (const shot of sim.missiles) {
      if (!this.stores.has(shot)) {
        const carrier = this.roster.get(shot.owner) || this.roster.get(p)
        const store = carrier.getObjectByName(shot.kind.toLowerCase())?.clone()
        if (!store) continue
        this.scene.add(store)
        this.stores.set(shot, store)
      }
      const mesh = this.stores.get(shot)
      mesh.position.lerpVectors(shot.prev, shot.pos, f)
      mesh.quaternion.setFromUnitVectors(V(0, 0, -1), shot.vel.clone().normalize())
      mesh.visible = shot.pos.distanceToSquared(p.pos) < 1050 ** 2
    }
    const jet = this.roster.get(p),
      origin = jet.position
    this.ground.position.set(
      origin.x + 0.55,
      Math.max(0, height(sim.map, origin.x, origin.z)) + 0.225,
      origin.z + 0.45,
    )
    this.ground.rotation.set(-Math.PI / 2, jet.rotation.y, 0, 'YXZ')
    this.ground.material.opacity = 0.56 * Math.max(0, 1 - p.agl / 180)
    this.ground.visible = this.ground.material.opacity > 0.005
    let forward = V(0, 0, -1).applyQuaternion(jet.quaternion),
      up = V(0, 1, 0).applyQuaternion(jet.quaternion)
    const initial = this.lastView !== mode
    this.lastView = mode
    this.zoom = mix(this.zoom, zoom ? 1 : 0, 1 - Math.exp(-dt * 14))
    const motion = (p.stall ? 0.036 : p.ab ? 0.009 : 0) * (shake ? 1 : 0)
    const aspect = c.aspect,
      narrow = aspect < 1
    c.fov =
      (mode === 1 ? 72 : 56 + (narrow ? 14 : 0) + clamp((p.speed - 120) / 30, 0, 9)) * (1 - 0.52 * this.zoom)
    if (mode === 1) {
      c.position.copy(origin).addScaledVector(forward, 3.1).addScaledVector(up, 1.09)
      c.quaternion.copy(jet.quaternion)
      c.rotateX(motion * 0.12 * Math.sin(sim.time * 39))
    } else {
      const focus = mode === 2 ? sim.target?.pos || sim.waypoint : null
      let line = focus ? focus.clone().sub(origin).normalize() : forward
      const damping = initial || focus ? 1 : 1 - Math.exp(-dt * 7)
      this.camDir.lerp(line, damping).normalize()
      this.camUp
        .lerp(focus ? V(0, 1, 0) : V(0, 1, 0).lerp(up, 0.46), initial ? 1 : 1 - Math.exp(-dt * 5))
        .normalize()
      const d =
        (22 + Math.min(11, p.speed * 0.026)) * (1 + p.jet * 0.11) * (narrow ? Math.min(1.84, 1 / aspect) : 1)
      const lift = d * (focus ? 0.28 : 0.22) * (1 - 0.4 * this.zoom)
      c.position.copy(origin).addScaledVector(this.camDir, -d).addScaledVector(this.camUp, lift)
      c.position.y = Math.max(c.position.y, height(sim.map, c.position.x, c.position.z) + 2.45, 2.45)
      c.up.copy(this.camUp)
      this.cameraGoal
        .copy(origin)
        .addScaledVector(focus ? line : forward, d * (focus ? 2.6 : 1.95))
        .addScaledVector(this.camUp, d * (focus ? 0.14 : 0.045))
      this.cameraGoal.x += motion * Math.sin(sim.time * 53) * 7
      this.cameraGoal.y += motion * Math.cos(sim.time * 38) * 8
      c.lookAt(this.cameraGoal)
    }
    c.updateProjectionMatrix()
    c.updateMatrixWorld()
    this.props.update()
    this.world.update(c, sim.time)
    this.renderer.render(this.scene, c)
  }
}
