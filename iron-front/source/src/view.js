import * as T from 'three'
import { makeRelay } from './fieldkit.js'
import { FieldView } from './fieldView.js'
import { firstCoverHit } from './cover.js'
import { makeCockpit } from './cockpit.js'
import { makeVehicle } from './vehicles.js'
import { makeSoldier, makeHands } from './infantry.js'
import { makeMiner, makeRefinery, makeMine } from './miningModels.js'
import { Recon } from './recon.js'
import { visibleTo } from './fog.js'
import { chute } from './parachute.js'
import { makeBase } from './bases.js'
import { makeWorld, clamp } from './world.js'
import { TYPES, dist, forward } from './sim.js'
import { Effects } from './effects.js'
const V = (...p) => new T.Vector3(...p)
const gold = '#ffc453',
  mint = '#7ce4bd',
  red = '#ff675b',
  white = '#f0f3e4'
const modelFor = (kind, team = 0) =>
  kind === 'miner'
    ? makeMiner(team)
    : kind === 'refinery'
      ? makeRefinery(team)
      : TYPES[kind].building
        ? makeBase(kind, team)
        : TYPES[kind].foot
          ? makeSoldier(kind, team)
          : makeVehicle(kind, team)
const optics = {
  tank: [1.02, -1.75],
  ifv: [0.95, -1.2],
  rocket: [2.51, -2.24],
  jet: [2.15, -4.77],
  heli: [2.25, -3.88],
}
function softTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, '#000e')
  g.addColorStop(0.55, '#0008')
  g.addColorStop(1, '#0000')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(c)
}
export class View {
  constructor(app, tex) {
    this.app = app
    this.tex = tex
    this.renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    const r = this.renderer
    r.outputColorSpace = T.SRGBColorSpace
    r.toneMapping = T.ACESFilmicToneMapping
    r.toneMappingExposure = 1.06
    document.querySelector('#stage').appendChild(r.domElement)
    this.camera = new T.PerspectiveCamera(46, 1, 0.16, 1060)
    this.ctx = document.querySelector('#overlay').getContext('2d')
    this.mc = document.querySelector('#mini').getContext('2d')
    const sky = tex['qwantani_late_afternoon_puresky-sky']
    sky.mapping = T.EquirectangularReflectionMapping
    this.thumbs = this.portraits()
    this.cab = makeCockpit()
    this.guns = new Map()
    this.cabScene = new T.Scene()
    this.cabScene.environment = sky
    this.cabScene.environmentIntensity = 0.63
    const rim = new T.DirectionalLight(0xc0d9ff, 1.23)
    rim.position.set(2, 3, -4)
    this.cabScene.add(rim)
    this.cabCam = new T.PerspectiveCamera(68, 1, 0.02, 6)
    const key = new T.DirectionalLight(0xffecd1, 2.6)
    key.position.set(-3, 5, 1)
    this.cabScene.add(new T.HemisphereLight(0xf1f8ff, 0x9e998c, 1.55), key, this.cab.root)
    r.shadowMap.enabled = true
    r.shadowMap.type = T.PCFSoftShadowMap
    this.contact = softTexture()
    this.ray = new T.Raycaster()
    this.shake = 0
    this.hit = 0
    this.clock = 0
    this.resize()
  }
  portraits() {
    const r = this.renderer,
      scene = new T.Scene(),
      cam = new T.OrthographicCamera(-8, 8, 5, -5, 0.1, 200)
    const sun = new T.DirectionalLight(0xfff4da, 3.3)
    sun.position.set(-8, 12, 7)
    const rim = new T.DirectionalLight(0xffdd88, 3)
    rim.position.set(4, 3, -9)
    scene.add(new T.HemisphereLight(0xfff6e8, 0xb9b9b9, 2.15), sun, rim)
    const urls = {}
    r.setSize(320, 200, false)
    r.setClearColor(0, 0)
    for (let [k, d] of Object.entries(TYPES)) {
      const { root, dispose } = modelFor(k)
      scene.add(root)
      root.updateMatrixWorld(true)
      const bounds = new T.Box3().setFromObject(root),
        center = bounds.getCenter(V())
      cam.position.copy(center).add(d.building ? V(24, 22, -30) : d.foot ? V(1.58, 0.32, -1.8) : V(37, 13, -17))
      cam.lookAt(center)
      cam.updateMatrixWorld()
      const projected = new T.Box3()
      root.traverse((o) => {
        if (!o.isMesh) return
        const pos = o.geometry.attributes.position,
          m = new T.Matrix4().multiplyMatrices(cam.matrixWorldInverse, o.matrixWorld),
          pt = V()
        for (let i = 0; i < pos.count; i++) projected.expandByPoint(o.getVertexPosition(i, pt).applyMatrix4(m))
      })
      let span = projected.getSize(V()),
        offset = projected.getCenter(V()),
        h = Math.max(span.y, span.x / 1.6) * 0.545
      if (d.foot) {
        offset.y += h * 0.452
        h *= 0.608
      }
      cam.left = offset.x - h * 1.6
      cam.right = offset.x + h * 1.6
      cam.bottom = offset.y - h
      cam.top = offset.y + h
      cam.updateProjectionMatrix()
      r.render(scene, cam)
      urls[k] = r.domElement.toDataURL()
      scene.remove(root)
      dispose?.()
    }
    return urls
  }
  resize() {
    this.width = innerWidth
    this.height = innerHeight
    const pr = Math.min(devicePixelRatio, this.app.high ? 1.75 : 1)
    this.renderer.setPixelRatio(pr)
    this.renderer.setSize(innerWidth, innerHeight, false)
    this.cabCam.aspect = innerWidth / innerHeight
    this.cabCam.updateProjectionMatrix()
    this.camera.aspect = innerWidth / innerHeight
    this.camera.updateProjectionMatrix()
    const c = this.ctx.canvas,
      s = Math.min(devicePixelRatio, 2)
    c.width = innerWidth * s
    c.height = innerHeight * s
    this.ctx.setTransform(s, 0, 0, s, 0, 0)
  }
  reset(m, size) {
    if (this.world) {
      this.field?.dispose()
      this.recon.dispose()
      this.clearGhost()
      this.fx.dispose?.()
      this.world.forest.dispose()
      this.world.sun.shadow.dispose()
      const staticResources = new Set([...Object.values(this.tex), this.contact])
      for (let a of this.app.game.units) {
        this.world.scene.remove(a.model.root)
        a.model.dispose?.()
      }
      this.world.scene.traverse((o) => {
        o.geometry?.dispose?.()
        for (let mat of [].concat(o.material || [])) {
          if (mat.map && !staticResources.has(mat.map)) mat.map.dispose()
          mat.dispose?.()
        }
      })
      this.world.ground.userData.fieldMask?.dispose()
      this.renderer.renderLists.dispose()
    }
    this.world = makeWorld(m, this.tex, this.app.high, size)
    this.fogDensity = this.world.scene.fog.density
    this.maxZoom = Math.max(180, this.world.size * 0.51)
    this.fx = new Effects(this.world.scene, this.world.heightAt)
    this.focus = { x: this.world.m.home, z: 68 + this.world.shift }
    this.yaw = 0.49
    this.tilt = 0
    this.recon = new Recon(this.world.scene, this.world.size)
    this.followGoal = this.followDistance = 1
    this.zoom = 62
    this.range = this.zoom
    this.shake = 0
    this.hit = 0
    this.ripple = null
    return this.world
  }
  spawn(u) {
    const model = (u.model = modelFor(u.kind, u.team))
    if (u.def.foot && u.alt > 0) {
      u.chute = chute(u.team)
      model.root.add(u.chute)
    }
    model.root.position.set(u.x, u.y, u.z)
    this.world.scene.add(model.root)
    const d = u.def,
      mat = new T.MeshBasicMaterial({
        map: this.contact,
        transparent: true,
        depthWrite: false,
        opacity: d.air ? 0.21 : 0.79,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      })
    const segments = d.foot ? 6 : 10
    const shadow = (u.contact = new T.Mesh(new T.PlaneGeometry(1, 1, segments, segments), mat))
    shadow.rotation.order = 'YXZ'
    shadow.rotation.x = -Math.PI / 2
    shadow.scale.set(d.building ? u.r * 2.9 : u.r * 2.65, d.building ? u.r * 2.9 : u.r * 4.7, 1)
    this.world.scene.add(shadow)
  }
  remove(u, hidden = false) {
    const root = u.model.root
    root.removeFromParent()
    u.contact.removeFromParent()
    u.contact.geometry.dispose()
    u.contact.material.dispose()
    if (!hidden) this.fx.destroy(u)
    u.model.dispose?.()
  }
  // Orient the local XY contact decal along the hull. Its local Z is then
  // world height, so the mesh can drape over the same triangles as footprints.
  conformShadow(u) {
    const decal = u.contact
    if (
      decal.userData.placed &&
      decal.position.x === u.x &&
      decal.position.z === u.z &&
      decal.rotation.y === u.yaw
    )
      return
    const sample = this.world.surfaceAt
    const center = sample(u.x, u.z)
    const cos = Math.cos(u.yaw),
      sin = Math.sin(u.yaw)
    const points = decal.geometry.attributes.position
    for (let i = 0; i < points.count; i++) {
      const dx = points.getX(i) * decal.scale.x,
        dy = points.getY(i) * decal.scale.y
      points.setZ(i, sample(u.x + dx * cos - dy * sin, u.z - dx * sin - dy * cos) - center)
    }
    points.needsUpdate = true
    decal.position.set(u.x, center + (u.def.foot ? 0.022 : 0.056), u.z)
    decal.rotation.y = u.yaw
    decal.userData.placed = true
  }
  units(dt) {
    const { game, driver, mode } = this.app
    this.recon.update(game, mode, this.clock)
    for (const u of game.units) {
      const { root, turret, barrel, radar, rotor, tailRotor } = u.model
      const base = u.def.building,
        h = this.world.heightAt
      u.contact.visible = !u.concealed
      if (u.concealed) {
        root.visible = false
        continue
      }
      root.visible = !(u === driver && mode === 2 && (u.def.air || u.def.foot || u.kind === 'miner'))
      u.model.updateMining?.(u, this.clock)
      root.position.set(u.x, u.y + (u.def.air && u.alt > 2 ? 0.135 * Math.sin(this.clock * 2.5 + u.id) : 0), u.z)
      root.scale.y = u.work ? 0.08 + 0.92 * (1 - u.work / u.def.secs) : 1
      let dx = 0,
        dz = 0
      if (!base && !u.def.air && !u.def.foot) {
        dx = Math.atan2(h(u.x + 1.3, u.z) - h(u.x - 1.3, u.z), 2.6)
        dz = Math.atan2(h(u.x, u.z - 1.8) - h(u.x, u.z + 1.8), 3.6)
      }
      if (u.def.foot) {
        root.rotation.set(0, u.aim, 0)
        u.model.update(
          u,
          dt,
          this.clock,
          this.camera.position.distanceTo(root.position),
          this.world.surfaceAt,
          this.app.high,
        )
        if (u.chute) {
          if (!u.alt) {
            u.chute.removeFromParent()
            u.chute = null
          } else {
            u.chute.rotation.z = 0.073 * Math.sin(this.clock * 2.4 + u.id)
            u.chute.rotation.x = 0.053 * Math.cos(this.clock * 1.93 + u.id)
            u.chute.scale.y = Math.min(1, 0.42 + u.alt * 0.8)
          }
        }
      } else root.rotation.set(dz + u.pitch + u.kick * 0.018, u.yaw, dx + u.roll, u.def.air ? 'YXZ' : 'ZXY')
      this.conformShadow(u)
      if (turret && !u.def.air) turret.rotation.y = u.aim - u.yaw
      if (barrel) {
        barrel.position.z = u.kick * (u.kind === 'tank' ? 0.47 : 0.12)
        if (u.kind === 'tank' || u.kind === 'ifv')
          barrel.rotation.x = u === driver ? clamp(this.app.pitch + 0.044, -0.16, 0.5) : 0
      }
      if (radar) radar.rotation.y += dt * 0.62
      if (rotor) {
        rotor.rotation.y += dt * 34
        tailRotor.rotation.x += dt * 54
      }
      root.updateMatrixWorld(true)
    }
    for (const [i, m] of game.mines.entries()) {
      const group = this.oreFields[i]
      group.visible = visibleTo(game, 0, m)
      if (group.visible) group.userData.updateMining?.(m, this.clock)
    }
    for (const n of game.nodes) n.animate?.(this.clock)
  }
  addField(game) {
    this.field = new FieldView(this, game)
  }
  addNodes(nodes, mines) {
    const stations = new T.Group()
    for (let n of nodes) stations.add(makeRelay(n))
    this.recon.attach(stations)
    this.world.scene.add(stations)
    this.oreFields = mines.map((m) => {
      const root = makeMine(m, this.world.heightAt)
      this.world.scene.add(root)
      return root
    })
  }
  setCamera(dt) {
    const { mode, driver: u, look, pitch, scope } = this.app,
      cam = this.camera,
      h = this.world.heightAt
    this.world.scene.fog.density = this.fogDensity * (mode === 1 ? Math.min(1, 130 / this.range) : 1)
    this.shake *= Math.exp(-dt * 9)
    this.hit = Math.max(0, this.hit - dt)
    if (mode === 1 || !u) {
      const target = V(this.focus.x, h(this.focus.x, this.focus.z), this.focus.z)
      this.range += (this.zoom - this.range) * (1 - Math.exp(-dt * 10))
      const a = clamp(clamp(0.755 + (this.range - 54) * 0.0048, 0.5, 1.22) + this.tilt, 0.28, 1.49)
      cam.position
        .copy(target)
        .add(
          V(Math.sin(this.yaw) * Math.cos(a), Math.sin(a), Math.cos(this.yaw) * Math.cos(a)).multiplyScalar(
            this.range,
          ),
        )
      cam.lookAt(target)
      cam.fov = 45
      cam.near = 0.76
    } else {
      this.followDistance += (this.followGoal - this.followDistance) * (1 - Math.exp(-13 * dt))
      const follow = this.followDistance
      cam.near = 0.095
      if (u.def.foot) {
        const moving = Math.min(1, u.speed / 5),
          bob = Math.sin(this.clock * 15) * moving * (scope ? 0.008 : 0.024)
        if (mode === 2) {
          cam.position.set(u.x, u.y + 1.65 + bob, u.z)
          cam.fov = scope ? (u.kind === 'at' ? 24 : 41) : 72
        } else {
          const back = scope ? 1.6 : 3.6 * follow
          const side = scope ? 0.48 : 0.51 + 0.25 * follow
          let q = forward(u, look, -Math.cos(pitch) * back)
          q.x += Math.cos(look) * side
          q.z -= Math.sin(look) * side
          cam.position.set(q.x, Math.max(u.y + 1.65 + bob - Math.sin(pitch) * back, h(q.x, q.z) + 0.32), q.z)
          // Move the shoulder camera in front of nearby walls instead of seeing through them.
          const eye = V(u.x, u.y + 1.66, u.z)
          const wall = firstCoverHit(this.app.game, eye, cam.position, { solid: true })
          if (wall) cam.position.copy(eye).lerp(V(wall.x, wall.y, wall.z), 0.82)
          cam.fov = scope ? 38 : 59
        }
      } else if (mode === 2 && u.kind === 'miner') {
        cam.position.copy(u.model.root.localToWorld(V(-0.7, 3.12, -3.4)))
        cam.fov = scope ? 32 : 68
      } else if (mode === 2) {
        const [y, z] = optics[u.kind]
        cam.position.copy(u.model.turret.localToWorld(V(0, y, z)))
        cam.fov = scope ? 23 : 68
      } else {
        const d = (u.def.air ? 21 : 13.3) * Math.max(0.73, follow)
        const pos = forward(u, look, -Math.cos(pitch) * d)
        cam.position.set(
          pos.x,
          Math.max(u.y + (u.def.air ? 4.9 : 4.2) - Math.sin(pitch) * d, h(pos.x, pos.z) + 2.1),
          pos.z,
        )
        cam.fov = scope ? 34 : 61
      }
      if (mode === 3 && this.app.orbit) {
        const { angle, elevation } = this.app.orbit
        const radius = (u.def.foot ? 3.08 : u.def.air ? 20 : 12.7) * Math.max(u.def.foot ? 0.48 : 0.68, follow)
        const pivot = V(u.x, u.y + (u.def.foot ? 1.015 + 0.32 * Math.max(0, 1 - follow) * 2 : u.def.h * 0.47), u.z)
        const end = V(
          Math.sin(angle) * Math.cos(elevation),
          Math.sin(elevation),
          Math.cos(angle) * Math.cos(elevation),
        )
          .multiplyScalar(radius)
          .add(pivot)
        end.y = Math.max(h(end.x, end.z) + 0.28, end.y)
        const wall = firstCoverHit(this.app.game, pivot, end, { solid: true })
        if (wall) cam.position.copy(pivot).lerp(V(wall.x, wall.y, wall.z), 0.88)
        else cam.position.copy(end)
        cam.lookAt(pivot)
        cam.fov = u.def.foot ? 48 : 55
      } else cam.rotation.set(pitch, look, u.roll * (mode === 2 ? 0.42 : 0.14), 'YXZ')
    }
    if (this.shake > 0.0001) {
      cam.position.x += (Math.random() - 0.5) * this.shake
      cam.position.y += (Math.random() - 0.5) * this.shake
      cam.rotateZ((Math.random() - 0.5) * this.shake * 0.015)
    }
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
  }
  project(x, y, z) {
    let p = V(x, y, z).project(this.camera)
    return {
      x: (p.x * 0.5 + 0.5) * innerWidth,
      y: (0.5 - p.y * 0.5) * innerHeight,
      on: p.z > 0 && p.z < 1 && Math.abs(p.x) < 1.12 && Math.abs(p.y) < 1.12,
    }
  }
  pointAt(x, y, range = Math.max(650, this.range * 2.2)) {
    this.ray.setFromCamera(new T.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), this.camera)
    const { origin: o, direction: d } = this.ray.ray,
      h = this.world.heightAt
    const step = 1.3
    for (let t = 0.3; t < range; t += step) {
      const tx = o.x + t * d.x,
        tz = o.z + t * d.z
      if (o.y + t * d.y <= h(tx, tz)) {
        let hi = t,
          lo = t - step
        for (let i = 0; i < 7; i++) {
          let m = (hi + lo) * 0.5
          if (o.y + d.y * m <= h(o.x + m * d.x, o.z + m * d.z)) hi = m
          else lo = m
        }
        return o.clone().addScaledVector(d, hi)
      }
    }
    return o.clone().addScaledVector(d, range)
  }
  pick(x, y, enemyOnly = false) {
    let choice = null,
      best = Infinity
    for (const u of this.app.game.units) {
      if (u.concealed || (!u.team && enemyOnly)) continue
      const p = this.project(u.x, u.y + Math.min(3, u.def.h * 0.45), u.z)
      if (!p.on) continue
      const d = this.camera.position.distanceTo(u.model.root.position)
      const rad = (u.r * innerHeight) / (2 * d * Math.tan((this.camera.fov * Math.PI) / 360))
      const off = Math.hypot(x - p.x, y - p.y)
      if (off < Math.max(enemyOnly ? 20 : 15, rad * (enemyOnly ? 1.1 : 1.3)) && off < best) {
        choice = u
        best = off
      }
    }
    return choice
  }
  pickNode(x, y, worldPoint) {
    return this.app.game.nodes.find((n) => {
      const p = this.project(n.x, n.y + 13.3, n.z)
      return (p.on && Math.abs(p.x - x) < 50 && Math.abs(p.y - y) < 18) || dist(n, worldPoint) < 14.8
    })
  }
  target() {
    const p = this.pointAt(innerWidth / 2, innerHeight / 2, 250)
    const e = this.pick(innerWidth / 2, innerHeight / 2, true)
    const target =
      e && this.camera.position.distanceTo(e.model.root.position) <= this.camera.position.distanceTo(p) + e.r + 3
        ? e
        : null
    const rayEnd = target ? { x: e.x, y: e.y + Math.min(3, e.def.h * (e.coverId ? 0.79 : 0.48)), z: e.z } : p
    const wall = firstCoverHit(this.app.game, this.camera.position, rayEnd)
    if (wall) return { p: wall, coverId: wall.coverId }
    return target ? { p: target, e: target } : { p }
  }
  clearGhost() {
    if (this.ghost) {
      this.ghost.traverse((o) => {
        if (o.material) o.material.dispose()
      })
      this.ghost.removeFromParent()
      this.ghost = null
    }
  }
  // A touch device has no hovering cursor. Use the center for the preview
  // instead of showing an error underneath the button that armed the order.
  previewPoint() {
    const a = this.app
    return a.hud.compact && !a.onField
      ? this.pointAt(innerWidth / 2, innerHeight / 2)
      : this.pointAt(a.pointer.x, a.pointer.y)
  }
  preview(kind) {
    this.clearGhost()
    if (!kind) return
    const root = modelFor(kind, 0).root
    root.traverse((o) => {
      if (!o.isMesh) return
      o.material = new T.MeshBasicMaterial({ transparent: true, opacity: 0.42, depthWrite: false })
      o.castShadow = false
    })
    this.ghost = root
    this.world.scene.add(root)
  }
  render(dt) {
    const a = this.app,
      g = a.game
    this.clock += dt
    this.units(dt)
    this.setCamera(dt)
    if (this.ghost) {
      const p = this.previewPoint()
      a.problem = g.canBuild(a.build, p)
      this.ghost.position.copy(p)
      this.ghost.traverse((o) => {
        if (o.material) o.material.color.set(a.problem ? 0xff3a2a : 0x68ffba)
      })
    }
    const p = a.driver || this.focus
    this.world.updateLighting(p.x, p.z, this.camera, this.clock)
    this.field.update(dt)
    this.fx.update(dt, this.clock, this.camera, g)
    this.renderer.render(this.world.scene, this.camera)
    if (a.mode === 2 && (a.driver?.def.foot || (a.driver?.def.air && !a.scope))) {
      const u = a.driver
      this.cab.root.visible = !!u.def.air
      for (const hands of this.guns.values()) hands.root.visible = false
      if (u.def.foot) {
        if (!this.guns.has(u.kind)) {
          const hands = makeHands(u.kind, 0)
          this.cabScene.add(hands.root)
          this.guns.set(u.kind, hands)
        }
        const hands = this.guns.get(u.kind)
        hands.root.visible = true
        hands.update(u, dt, this.clock, a.scope)
      } else this.cab.update(u, dt, a.look, a.pitch)
      this.renderer.autoClear = false
      this.renderer.clearDepth()
      this.renderer.render(this.cabScene, this.cabCam)
      this.renderer.autoClear = true
    }
    this.hud()
    this.minimap()
  }
  ring(u, r, color, seg = 1) {
    const c = this.ctx,
      h = this.world.heightAt
    c.save()
    c.strokeStyle = color
    c.lineWidth = 2
    c.shadowColor = '#000a'
    c.shadowBlur = 4
    for (let j = 0; j < seg; j++) {
      c.beginPath()
      for (let i = 0; i <= 48; i++) {
        const t = ((j + (i / 48) * (seg > 1 ? 0.84 : 1)) * Math.PI * 2) / seg
        const x = u.x + Math.cos(t) * r,
          z = u.z + Math.sin(t) * r,
          p = this.project(x, h(x, z) + 0.16, z)
        if (p.on) c.lineTo(p.x, p.y)
        else c.moveTo(p.x, p.y)
      }
      c.stroke()
    }
    c.restore()
  }
  hud() {
    const a = this.app,
      g = a.game,
      c = this.ctx,
      w = innerWidth,
      h = innerHeight
    c.clearRect(0, 0, w, h)
    const rts = a.mode === 1,
      compact = a.hud.compact
    c.textAlign = 'center'
    c.lineJoin = 'round'
    if (rts) {
      if (a.intent === 'drop') {
        const pos = this.previewPoint()
        a.problem = g.canDrop(pos)
        this.ring(pos, 9, a.problem ? red : mint, 6)
        this.ring(pos, 2, a.problem ? red : mint, 4)
      }
      for (const u of a.selection) {
        if (u.hp <= 0) continue
        this.ring(u, u.r * (u.def.foot ? 2.42 : u.def.building ? 1.12 : 1.81), u.skillTime ? mint : gold, 4)
        if (u.path.length) {
          c.save()
          c.strokeStyle = '#ffd76cbb'
          c.setLineDash([6, 6])
          c.lineWidth = 1.7
          c.beginPath()
          for (let v of [u, ...u.path]) {
            const p = this.project(v.x, this.world.heightAt(v.x, v.z) + 0.32, v.z)
            if (p.on) c.lineTo(p.x, p.y)
            else c.moveTo(p.x, p.y)
          }
          c.stroke()
          c.restore()
        }
      }
      if (this.ripple?.end > this.clock)
        this.ring(this.ripple.p, (this.clock - this.ripple.end + 1) * 4.8, this.ripple.attack ? red : gold, 4)
    }
    this.field.hud()
    const mining =
      rts &&
      ((a.tabId === 5 && (!compact || a.hud.drawer === 'shop')) || a.selection.some((u) => u.kind === 'miner'))
    if ((rts && (!compact || mining)) || a.driver?.kind === 'miner')
      for (const m of g.mines) {
        const p = this.project(m.x, m.y + 4, m.z)
        if (!p.on) continue
        const open = visibleTo(g, 0, m)
        if (mining) this.ring(m, 8.6, '#ffd67aa0', 8)
        c.save()
        const truck = g.units.some((u) => u.kind === 'miner' && !u.concealed && dist(u, m) < 10)
        c.translate(p.x, p.y + (truck && rts ? 40 : 0))
        c.font = 'bold 12px sans-serif'
        const detail = open ? (m.ore ? '  ' + m.ore.toLocaleString('en-US') : '  ' + Math.ceil(m.regen) + 's') : ''
        const text = '矿区 ' + (m.id + 1) + (mining || a.driver ? detail : '')
        const l = c.measureText(text).width
        c.fillStyle = '#191b17e0'
        c.fillRect(-l / 2 - 9, -12, l + 18, 22)
        c.fillStyle = gold
        c.fillText(text, 0, 3)
        if (open) {
          c.fillStyle = gold
          c.fillRect(-l / 2 - 9, 9, ((l + 18) * m.ore) / m.max, 2)
        }
        c.restore()
      }
    for (const n of g.nodes) {
      const p = this.project(n.x, n.y + 13.3, n.z),
        color = n.owner === 0 ? mint : n.owner === 1 ? red : gold
      if (!p.on) continue
      const assigned = rts && a.selection.some((u) => u.capture === n.id)
      const relevant =
        n.contested ||
        assigned ||
        (Math.abs(n.control) > 0 && Math.abs(n.control) < 1) ||
        a.intent === 'capture' ||
        a.hud.drawer === 'objective'
      if (compact && !relevant) {
        if (rts) {
          c.save()
          c.translate(p.x, p.y)
          c.fillStyle = '#0a1414ca'
          c.fillRect(-10, -10, 20, 20)
          c.fillStyle = color
          c.font = 'bold 12px sans-serif'
          c.fillText(n.id, 0, 4)
          c.restore()
        }
        continue
      }
      if (rts) this.ring(n, 14.8, assigned || a.intent === 'capture' ? gold : color + '96', 8)
      c.save()
      c.translate(p.x, p.y)
      c.fillStyle = '#111918df'
      const progress = Math.round(Math.abs(n.control) * 100)
      const status = n.contested
        ? '争夺中'
        : n.control !== 0 && Math.abs(n.control) < 1
          ? (n.control < 0 ? '敌方 ' : '我方 ') + progress + '%'
          : n.owner === 0
            ? '已占领'
            : n.owner === 1
              ? '敌方控制'
              : '补给站'
      c.fillRect(-45, -12, 90, 23)
      c.fillStyle = n.contested ? gold : color
      c.font = '600 12px sans-serif'
      c.fillText(n.id + '  ' + status, 0, 4)
      c.fillStyle = n.control < 0 ? red : mint
      c.fillRect(-45, 10, Math.abs(n.control) * 90, 2)
      c.restore()
    }
    const hover = rts && (!compact || a.onField) ? this.pick(a.pointer.x, a.pointer.y) : null
    if (rts && !a.drag)
      document.querySelector('#stage').style.cursor = hover ? 'pointer' : a.build ? 'copy' : 'crosshair'
    for (let u of g.units) {
      if (a.driver === u || u.hp <= 0 || u.concealed) continue
      const partner = a.net.live && a.net.partnerId === u.id
      const selected = rts && a.selection.includes(u)
      const d = this.camera.position.distanceTo(u.model.root.position),
        enemy = !!u.team
      if (d > (rts ? Math.max(206, this.range * 1.7) : 152) && u.kind !== 'hq') continue
      const friendly = !enemy && !selected
      if (
        compact &&
        friendly &&
        !partner &&
        hover !== u &&
        !u.work &&
        !u.flash &&
        !(mining && (u.kind === 'miner' || u.kind === 'refinery')) &&
        (!rts || u.hp >= u.def.hp * 0.35)
      )
        continue
      if (!rts && friendly && d > 70) continue
      if (!rts && firstCoverHit(g, this.camera.position, { x: u.x, y: u.y + Math.min(3, u.def.h * 0.8), z: u.z }))
        continue
      const p = this.project(u.x, u.y + u.def.h * (u.work ? 0.35 : 1) + 0.5, u.z)
      if (!p.on) continue
      if (!rts && p.y > h * (a.driver?.def.air ? 0.73 : 0.85)) continue
      const color = partner ? '#87deff' : enemy ? red : selected ? gold : mint
      const w = u.def.foot ? (selected ? 26 : 17) : d > 145 ? 23 : selected || u.def.building ? 49 : 34
      c.save()
      c.translate(Math.round(p.x), Math.round(p.y) - 6)
      c.shadowColor = '#000c'
      c.shadowBlur = 3
      if (u.skillTime > 0 || u.repairing) {
        c.fillStyle = u.team ? red : mint
        c.font = 'bold 14px sans-serif'
        c.fillText(u.kind === 'engineer' ? '+' : '↑', w / 2 + 8, 0)
      }
      if (
        partner ||
        (mining && !enemy && (u.kind === 'miner' || u.kind === 'refinery')) ||
        (u.kind === 'hq' && (enemy || !compact)) ||
        (!selected && u === hover) ||
        u.work ||
        (!rts && !compact && enemy && (!u.def.foot || d < 38))
      ) {
        const label = partner
          ? '队友 · ' + u.def.name
          : u.kind === 'miner' && !enemy
            ? '采矿车  ' + Math.floor(u.cargo) + ' / ' + u.def.capacity
            : u.work
              ? '建造中 ' + Math.ceil(u.work) + 's'
              : enemy && u.kind === 'hq'
                ? '敌方指挥中心'
                : u.def.name
        c.font = '600 12px sans-serif'
        let l = c.measureText(label).width
        c.fillStyle = '#0e151ada'
        c.fillRect(-l / 2 - 7, -32, l + 14, 20)
        c.fillStyle = color
        c.fillText(label, 0, -17)
      }
      if ((rts || enemy) && (!compact || !enemy || u.hp < u.def.hp || hover === u)) {
        c.fillStyle = '#0c1315ed'
        c.fillRect(-w / 2 - 1, -8, w + 2, 5)
        c.fillStyle = u.flash > 0.55 ? '#fff' : u.hp < u.def.hp * 0.28 ? red : color
        c.fillRect(-w / 2, -7, w * (u.work ? 1 - u.work / u.def.secs : u.hp / u.def.hp), 3)
      }
      if (selected || enemy) {
        c.fillStyle = color
        c.beginPath()
        if (enemy) {
          c.moveTo(0, -1)
          c.lineTo(5, 4)
          c.lineTo(0, 9)
          c.lineTo(-5, 4)
        } else {
          c.moveTo(-6, 0)
          c.lineTo(0, 6)
          c.lineTo(6, 0)
        }
        c.closePath()
        c.fill()
      }
      c.restore()
    }
    if (a.drag?.type === 'box' && a.drag.far) {
      const { x, y } = a.drag
      c.strokeStyle = gold
      c.fillStyle = '#f0cb4722'
      c.lineWidth = 1
      c.fillRect(x, y, a.pointer.x - x, a.pointer.y - y)
      c.strokeRect(x, y, a.pointer.x - x, a.pointer.y - y)
    }
    if (!rts && !a.orbit) this.reticle()
    if (a.driver?.flash > 0) {
      const v = c.createRadialGradient(w / 2, h / 2, h * 0.18, w / 2, h / 2, w * 0.62)
      v.addColorStop(0, 'transparent')
      v.addColorStop(1, 'rgba(255,50,20,' + a.driver.flash * 0.7 + ')')
      c.fillStyle = v
      c.fillRect(0, 0, w, h)
    }
  }
  reticle() {
    const a = this.app,
      c = this.ctx,
      u = a.driver,
      w = innerWidth,
      h = innerHeight
    c.save()
    c.translate(w / 2, h / 2)
    if (u.kind === 'miner') {
      c.fillStyle = gold
      c.font = 'bold 14px monospace'
      c.fillText('矿载  ' + Math.round(u.cargo) + ' / ' + u.def.capacity, 0, h * 0.27)
      c.restore()
      return
    }
    if (a.mode === 2 && !u.def.foot) {
      c.fillStyle = '#0d211023'
      c.fillRect(-w / 2, -h / 2, w, h)
      let shade = c.createRadialGradient(0, 0, h * 0.28, 0, 0, Math.max(h * 0.58, w * 0.56))
      shade.addColorStop(0, 'transparent')
      shade.addColorStop(0.78, '#06110c3a')
      shade.addColorStop(1, '#030a08ad')
      c.fillStyle = shade
      c.fillRect(-w / 2, -h / 2, w, h)
      for (let sign of [-1, 1]) {
        c.save()
        c.scale(sign, 1)
        c.strokeStyle = '#d3f6d4a3'
        c.lineWidth = 1.5
        c.beginPath()
        c.moveTo(w * 0.28, -h * 0.31)
        c.lineTo(w * 0.35, -h * 0.31)
        c.lineTo(w * 0.35, -h * 0.22)
        c.moveTo(w * 0.28, h * 0.31)
        c.lineTo(w * 0.35, h * 0.31)
        c.lineTo(w * 0.35, h * 0.22)
        c.stroke()
        for (let i = -6; i <= 6; i++) {
          c.beginPath()
          c.moveTo(w * 0.26, i * 16)
          c.lineTo(w * 0.26 + (i % 3 ? 6 : 15), i * 16)
          c.stroke()
        }
        c.restore()
      }
    }
    const target = this.target(),
      outOfRange = dist(u, target.p) > u.def.range * 1.75 + u.r
    c.shadowColor = '#001a0a'
    c.shadowBlur = 4
    c.strokeStyle = outOfRange ? gold : target.e ? red : target.coverId ? '#ffcf89' : '#e0ffe8'
    c.fillStyle = c.strokeStyle
    c.lineWidth = 1.5
    c.beginPath()
    if (u.def.foot) c.scale(a.scope ? 0.38 : 0.66, a.scope ? 0.38 : 0.66)
    for (let i = 0; i < 4; i++) {
      c.moveTo(12, 0)
      c.lineTo(35, 0)
      if (this.hit) {
        c.moveTo(9, 9)
        c.lineTo(16, 16)
      }
      c.rotate(Math.PI / 2)
    }
    c.stroke()
    c.fillRect(-1.5, -1.5, 3, 3)
    c.strokeStyle = u.cd ? gold : mint
    c.beginPath()
    c.arc(0, 0, 21, -Math.PI / 2, Math.PI * (1.5 - (2 * u.cd) / u.def.cycle))
    c.stroke()
    if (u.def.foot) c.scale(1 / (a.scope ? 0.38 : 0.66), 1 / (a.scope ? 0.38 : 0.66))
    c.font = 'bold 13px monospace'
    if (!u.def.foot || !a.scope)
      c.fillText(Math.round(dist(u, target.p)) + (outOfRange ? ' M · 超距' : ' M'), 0, 56)
    if (a.hud.compact && !u.def.air) {
      c.restore()
      return
    }
    c.font = 'bold 11px monospace'
    let bearing = ((-a.look * 180) / Math.PI + 360) % 360
    for (let i = -6; i <= 6; i++) {
      const b = (Math.round(bearing / 5) * 5 + i * 5 + 360) % 360,
        x = (i * 5 + Math.round(bearing / 5) * 5 - bearing) * 7
      c.fillRect(x, -h * 0.34, 1, b % 15 ? 5 : 10)
      if (!(b % 15)) c.fillText({ 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[b] || b, x, -h * 0.34 - 7)
    }
    c.fillStyle = gold
    c.fillRect(-1, -h * 0.34 + 9, 2, 7)
    c.restore()
  }
  minimap() {
    const c = this.mc,
      s = c.canvas.width,
      a = this.app
    c.drawImage(this.world.mini, 0, 0, s, s)
    c.drawImage(this.recon.mask.canvas, 0, 0, s, s)
    c.save()
    c.translate(s / 2, s / 2)
    const { size, half, scale } = this.world
    const marker = Math.max(0.9, scale ** 0.82)
    c.scale(s / size, s / size)
    c.fillStyle = '#03141747'
    c.fillRect(-half, -half, size, size)
    c.strokeStyle = '#ffffff28'
    c.lineWidth = 1.25 * scale
    c.beginPath()
    for (let x = -half + size / 7; x < half - 0.01; x += size / 7) {
      c.moveTo(x, -half)
      c.lineTo(x, half)
      c.moveTo(-half, x)
      c.lineTo(half, x)
    }
    c.stroke()
    this.field.map(c, marker)
    for (let n of a.game.nodes) {
      c.save()
      c.translate(n.x, n.z)
      c.scale(marker, marker)
      c.rotate(0.7854)
      c.fillStyle = '#101411'
      c.fillRect(-10, -10, 20, 20)
      c.strokeStyle = n.owner === 0 ? mint : n.owner === 1 ? red : gold
      c.lineWidth = 2
      c.strokeRect(-10, -10, 20, 20)
      c.rotate(-0.7854)
      c.fillStyle = c.strokeStyle
      c.font = 'bold 15px sans-serif'
      c.textAlign = 'center'
      c.fillText(n.id, 0, 5)
      c.restore()
    }
    for (const m of a.game.mines) {
      c.save()
      c.translate(m.x, m.z)
      c.scale(marker, marker)
      c.fillStyle = gold
      c.strokeStyle = '#302107'
      c.lineWidth = 1.7
      c.beginPath()
      c.moveTo(-9, 5)
      c.lineTo(-4, -6)
      c.lineTo(4, -6)
      c.lineTo(9, 5)
      c.closePath()
      c.fill()
      c.stroke()
      c.restore()
    }
    for (let u of a.game.units) {
      if (u.concealed) continue
      const d = u.def.building ? (u.kind === 'hq' ? 16 : 10) : u.def.foot ? 5 : 8
      c.save()
      c.translate(u.x, u.z)
      c.scale(marker, marker)
      if (!u.def.building) c.rotate(-u.yaw)
      c.fillStyle = u.team
        ? red
        : a.net.live && a.net.partnerId === u.id
          ? '#87deff'
          : a.selection.includes(u)
            ? gold
            : mint
      c.strokeStyle = '#0d1a14'
      c.lineWidth = 1.6
      c.beginPath()
      if (u.def.foot) c.arc(0, 0, d * 0.61, 0, Math.PI * 2)
      else if (u.def.building) c.rect(-d / 2, -d / 2, d, d)
      else {
        c.moveTo(0, -d * 0.77)
        c.lineTo(-d * 0.6, d * 0.62)
        c.lineTo(d * 0.6, d * 0.62)
        c.closePath()
      }
      c.fill()
      c.stroke()
      c.restore()
    }
    c.strokeStyle = white
    c.lineWidth = 2 * scale
    c.fillStyle = '#ffffff19'
    c.beginPath()
    if (a.driver) {
      const u = a.driver
      c.moveTo(u.x, u.z)
      for (let k of [-0.52, 0.52]) {
        const q = forward(u, a.look + k, 80)
        c.lineTo(q.x, q.z)
      }
    } else
      for (let [x, y] of [
        [0, 0],
        [innerWidth, 0],
        [innerWidth, innerHeight],
        [0, innerHeight],
      ]) {
        let p = this.pointAt(x, y)
        c.lineTo(p.x, p.z)
      }
    c.closePath()
    c.fill()
    c.stroke()
    c.restore()
  }
}
