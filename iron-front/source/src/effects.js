import * as T from 'three'

const tau = Math.PI * 2
const random = Math.random
const between = (a, b) => a + random() * (b - a)
const jitter = (n) => (random() * 2 - 1) * n
const sat = (a) => Math.min(1, Math.max(0, a))
const vec = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
const smoke = 0,
  flame = 1,
  halo = 2,
  tracer = 3,
  scorch = 4,
  tread = 5,
  tyre = 6,
  grit = 7
const palette = new Map()
function rgb(hex) {
  if (!palette.has(hex)) palette.set(hex, new T.Color(hex))
  return palette.get(hex)
}

// Procedural billows share an atlas with the tracer, flame, rubble and decal masks.
function atlas() {
  const size = 128,
    width = size * 4,
    data = new Uint8Array(width * size * 2 * 4)
  const grid = Float32Array.from({ length: 256 * 256 }, random)
  function noise(x, y) {
    const ix = Math.floor(x),
      iy = Math.floor(y),
      j = (iy & 255) * 256,
      k = ((iy + 1) & 255) * 256
    const l = ix & 255,
      r = (ix + 1) & 255
    let u = x - ix,
      v = y - iy
    u *= u * (3 - 2 * u)
    v *= v * (3 - 2 * v)
    return (grid[j + l] * (1 - u) + grid[j + r] * u) * (1 - v) + (grid[k + l] * (1 - u) + grid[k + r] * u) * v
  }
  function fbm(x, y) {
    return (
      noise(x, y) * 0.5 +
      noise(x * 2, y * 2) * 0.24 +
      noise(x * 4, y * 4) * 0.14 +
      noise(x * 8, y * 8) * 0.08 +
      noise(x * 16, y * 16) * 0.04
    )
  }
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const x = (i + 0.5) / 64 - 1,
        y = (j + 0.5) / 64 - 1,
        r = Math.hypot(x, y)
      function put(tile, a, v = 1, g = v, b = v) {
        const q = ((j + (tile >> 2) * size) * width + i + (tile % 4) * size) * 4
        data[q] = sat(v) * 255
        data[q + 1] = sat(g) * 255
        data[q + 2] = sat(b) * 255
        data[q + 3] = sat(a) * 255
      }
      const f = fbm(x * 3 + 7, y * 3 + 6),
        f2 = fbm(x * 6 + 4 * f, y * 6 + 3 * f)
      const shade = 0.56 + f * 0.43 + f2 * 0.33 + 0.135 * y
      const billow = sat(1 - r + (f - 0.5) * 0.87) * sat(4 - 4 * r)
      put(smoke, billow * (0.39 + f * 0.71 + f2 * 0.22), shade)
      const heat = sat((1 - r) * 0.98 + (f - 0.48) * 1.23 + (f2 - 0.5) * 0.52)
      put(flame, sat(heat * 1.3) * sat(5 - 5 * r), 1, heat * 0.96, heat * heat * 0.57)
      put(halo, Math.pow(sat(1 - r), 2.75))
      put(
        tracer,
        Math.pow(sat(1 - Math.abs(x)), 2) * Math.min(1, (1 - Math.abs(y)) * 9) * (0.41 + 0.59 * (y * 0.5 + 0.5)),
      )
      const rim = fbm(Math.cos(Math.atan2(y, x)) * 17, Math.sin(Math.atan2(y, x)) * 17)
      put(scorch, sat((1 - r) * 1.51 + (f - 0.54) * 0.59 + (rim - 0.63) * r) * sat(9 - 9 * r), 0.3 + f2 * 0.7)
      const dust = (0.25 + 0.59 * f2 + random() * 0.24) * sat(8 - 8 * Math.abs(x))
      put(tread, dust * (((y + 1) * 4 + Math.abs(x) * 0.17) % 1 < 0.65 ? 0.93 : 0.33))
      put(tyre, dust * (Math.abs(Math.sin(8 * x + y * 1.3)) < 0.31 ? 0.32 : 0.85))
      put(grit, sat((0.679 - r + (f - 0.5) * 0.52) * 25), 0.36 + f2 * 0.77)
    }
  const t = new T.DataTexture(data, width, size * 2)
  t.magFilter = T.LinearFilter
  t.minFilter = T.LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.needsUpdate = true
  return t
}

// Three dynamic draw calls cover ground marks, alpha-blended smoke and additive light.
const right = vec(),
  up = vec(),
  axisX = vec(),
  axisY = vec()
const qa = vec(),
  qb = vec(),
  qc = vec(),
  qd = vec(),
  center = vec()
class Batch {
  constructor(scene, map, capacity, order, additive = false) {
    const geometry = new T.BufferGeometry()
    const indices = new Uint16Array(capacity * 6)
    for (let i = 0; i < capacity; i++) {
      const a = i * 4
      indices.set([a, a + 1, a + 2, a, a + 2, a + 3], i * 6)
    }
    geometry.setIndex(new T.BufferAttribute(indices, 1))
    this.buffer = new T.InterleavedBuffer(new Float32Array(capacity * 4 * 10), 10)
    this.buffer.setUsage(T.DynamicDrawUsage)
    for (const [name, size, start] of [
      ['position', 3, 0],
      ['uv', 2, 3],
      ['color', 4, 5],
    ]) {
      geometry.setAttribute(name, new T.InterleavedBufferAttribute(this.buffer, size, start))
    }
    const mat = new T.MeshBasicMaterial({
      map,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      toneMapped: false,
      fog: !additive,
      blending: additive ? T.AdditiveBlending : T.NormalBlending,
    })
    // A soft depth fade near ground contact hides hard billboard intersections.
    this.floor = -500
    if (order !== 2) {
      geometry.setAttribute('terrainY', new T.InterleavedBufferAttribute(this.buffer, 1, 9))
      mat.onBeforeCompile = (shader) => {
        shader.vertexShader =
          'attribute float terrainY; varying float clearance;\n' +
          shader.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\nclearance=position.y-terrainY;',
          )
        shader.fragmentShader =
          'varying float clearance;\n' +
          shader.fragmentShader.replace(
            '#include <color_fragment>',
            '#include <color_fragment>\ndiffuseColor.a*=smoothstep(-0.05,0.87,clearance);',
          )
      }
    }
    mat.forceSinglePass = true
    this.mesh = new T.Mesh(geometry, mat)
    this.mesh.renderOrder = order
    this.mesh.frustumCulled = false
    this.mesh.name = ['ground traces', 'particle smoke', 'hot particles'][order - 2]
    this.capacity = capacity
    this.n = 0
    geometry.setDrawRange(0, 0)
    scene.add(this.mesh)
  }
  vertex(p, u, v, col, alpha) {
    const b = this.buffer.array,
      i = this.offset
    b[i] = p.x
    b[i + 1] = p.y
    b[i + 2] = p.z
    b[i + 3] = u
    b[i + 4] = v
    b[i + 5] = col.r
    b[i + 6] = col.g
    b[i + 7] = col.b
    b[i + 8] = alpha
    b[i + 9] = this.floor
    this.offset += 10
  }
  quad(a, b, c, d, tile, col, alpha, x0 = 0, y0 = 0, x1 = 1, y1 = 1) {
    if (this.n >= this.capacity || alpha < 0.004) return
    this.offset = this.n++ * 40
    const s = 124 / 128,
      l = ((tile % 4) + 2 / 128) * 0.25,
      k = ((tile >> 2) + 2 / 128) * 0.5
    const u = l + x0 * s * 0.25,
      v = k + y0 * s * 0.5,
      u1 = l + x1 * s * 0.25,
      v1 = k + y1 * s * 0.5
    this.vertex(a, u, v, col, alpha)
    this.vertex(b, u1, v, col, alpha)
    this.vertex(c, u1, v1, col, alpha)
    this.vertex(d, u, v1, col, alpha)
  }
  billboard(p, w, h, a, tile, col, alpha, floor = -500) {
    const cs = Math.cos(a),
      sn = Math.sin(a)
    axisX
      .copy(right)
      .multiplyScalar(cs)
      .addScaledVector(up, sn)
      .multiplyScalar(w * 0.5)
    axisY
      .copy(up)
      .multiplyScalar(cs)
      .addScaledVector(right, -sn)
      .multiplyScalar(h * 0.5)
    qa.copy(p).sub(axisX).sub(axisY)
    qb.copy(p).add(axisX).sub(axisY)
    qc.copy(p).add(axisX).add(axisY)
    qd.copy(p).sub(axisX).add(axisY)
    this.floor = floor
    this.quad(qa, qb, qc, qd, tile, col, alpha)
    this.floor = -500
  }
  streak(p, v, seconds, width, col, alpha) {
    axisX.copy(right).multiplyScalar(v.dot(up)).addScaledVector(up, -v.dot(right))
    axisX.normalize().multiplyScalar(width * 0.5)
    center.copy(p).addScaledVector(v, -seconds)
    qa.copy(center).sub(axisX)
    qb.copy(center).add(axisX)
    qc.copy(p).add(axisX)
    qd.copy(p).sub(axisX)
    this.quad(qa, qb, qc, qd, tracer, col, alpha)
  }
  flush() {
    this.mesh.geometry.setDrawRange(0, this.n * 6)
    this.buffer.clearUpdateRanges()
    if (this.n) {
      this.buffer.addUpdateRange(0, this.n * 40)
      this.buffer.needsUpdate = true
    }
    this.n = 0
  }
  dispose() {
    this.mesh.removeFromParent()
    this.mesh.geometry.dispose()
    this.mesh.material.dispose()
  }
}

export class Effects {
  constructor(scene, heightAt) {
    this.heightAt = heightAt
    this.texture = atlas()
    this.ground = new Batch(scene, this.texture, 2400, 2)
    this.cloud = new Batch(scene, this.texture, 1800, 3)
    this.hot = new Batch(scene, this.texture, 1600, 4, true)
    this.shots = new WeakMap()
    this.tracks = new WeakMap()
    this.footfalls = new WeakMap()
    this.prints = []
    this.traces = []
    this.craters = []
    this.fires = []
    this.particles = []
    this.lights = Array.from({ length: 2 }, () => {
      const light = new T.PointLight(0xffaa4b, 0, 22, 2)
      scene.add(light)
      return light
    })
    this.dust = 0xd3ba90
  }
  light(p, power) {
    const light = this.lights[0].intensity < this.lights[1].intensity ? this.lights[0] : this.lights[1]
    if (power < light.intensity) return
    light.position.copy(p)
    light.position.y += 0.42
    light.intensity = power
  }
  emit(tile, p, v, color, size, grow, life, opacity, drag = 1, gravity = 0) {
    if (this.particles.length >= 2350) return
    this.particles.push({
      tile,
      p: p.clone(),
      v,
      col: rgb(color),
      size,
      grow,
      life,
      opacity,
      drag,
      gravity,
      floor: this.heightAt(p.x, p.z),
      angle: jitter(Math.PI),
      spin: jitter(1.45),
      age: 0,
    })
  }
  puff(p, v, color, size, grow, life, opacity, drag = 0.54, gravity = -0.52) {
    this.emit(smoke, p, v, color, size, grow, life, opacity, drag, gravity)
  }
  // Muzzle impulse, gas venting and the initial ballistic position use the articulated model.
  fire(s) {
    const u = s.u,
      kind = u.kind,
      rifle = kind === 'rifle' || kind === 'engineer',
      portable = kind === 'at',
      small = rifle || kind === 'ifv' || kind === 'sentry' || kind === 'bunker'
    const start =
      u.model?.muzzle?.getWorldPosition(vec()) ?? vec(u.x, u.y + (rifle || portable ? 1.46 : 1.99), u.z)
    const missile = portable || kind === 'sam' || kind === 'rocket' || u.def.air
    const dx = s.x - start.x,
      dz = s.z - start.z,
      range = Math.hypot(dx, dz)
    const arc = range * (kind === 'rocket' ? 0.202 : rifle ? 0.002 : portable ? 0.026 : missile ? 0.052 : 0.011)
    const dir = vec(dx, s.y - start.y + arc * 4, dz).normalize()
    const scale = rifle ? 0.18 : portable ? 0.45 : small ? 0.48 : missile ? 0.82 : 1.14
    this.shots.set(s, { start, last: start.clone(), arc, small, missile, scale, rifle, portable })
    const p = start.clone().addScaledVector(dir, 0.52 * scale)
    if (rifle) {
      this.light(p, 3.5)
      this.emit(halo, p, vec(), 0xffbb69, 0.9, 0.16, 0.085, 0.87)
      this.emit(flame, p, dir.clone().multiplyScalar(2.2), 0xffedc8, 0.26, 0.06, 0.074, 1, 2)
      this.puff(p, dir.clone().multiplyScalar(1.48), 0xb9b9b5, 0.105, 0.33, 0.34, 0.32, 2)
      return
    }
    if (portable) {
      const vent = start.clone().addScaledVector(dir, -1.34)
      for (let i = 0; i < 4; i++) {
        const v = vec(jitter(0.62), jitter(0.44), jitter(0.62)).addScaledVector(dir, -between(2, 6))
        this.puff(vent, v, 0xcec7b8, 0.32, 1.35, 0.78, 0.5, 1.75)
      }
    }
    this.light(p, portable ? 18 : small ? 35 : 122 * scale)
    this.emit(halo, p, dir.clone().multiplyScalar(3), 0xffac49, 6 * scale, 3, 0.128, 0.84)
    this.emit(halo, p, vec(), 0xffefb4, 3.5 * scale, 0, 0.105, 1)
    for (let i = 0; i < (small || portable ? 3 : 8); i++) {
      const v = vec(jitter(6), jitter(4), jitter(6)).addScaledVector(dir, between(4, 15))
      this.emit(flame, p, v, 0xffe5aa, between(0.64, 1.92) * scale, 0.69, between(0.075, 0.18), 1, 3)
    }
    for (let i = 0; i < (small || portable ? 2 : 7); i++) {
      const v = dir
        .clone()
        .multiplyScalar(between(1, 6))
        .add(vec(jitter(5), between(-0.5, 2), jitter(5)))
      this.puff(p, v, 0xa3a097, scale * 1.23, 2.8 * scale, between(0.55, 1.34), 0.38, 2)
    }
    if (kind === 'tank' || kind === 'rocket') {
      for (let i = 0; i < 10; i++) {
        const a = (tau * i) / 10
        this.puff(
          vec(u.x + Math.sin(a), u.y + 0.26, u.z + Math.cos(a)),
          vec(Math.sin(a) * 8, 0.8, Math.cos(a) * 8),
          this.dust,
          1.12,
          2.1,
          0.84,
          0.27,
          1.88,
        )
      }
    }
  }
  projectile(s) {
    const a = this.shots.get(s)
    if (!a) return
    const { start, last, arc, small, missile, scale, rifle, portable } = a,
      t = sat(1 - s.left / s.t)
    const p = vec(s.x, s.y, s.z).lerp(start, 1 - t)
    p.y += 4 * t * (1 - t) * arc
    const v = vec(s.x - start.x, s.y - start.y + arc * 4 * (1 - 2 * t), s.z - start.z).multiplyScalar(1 / s.t)
    if (rifle) {
      this.hot.streak(p, v, Math.min(0.019, s.t * t), 0.097, rgb(0xffcb76), 0.91)
      this.hot.billboard(p, 0.23, 0.23, 0, halo, rgb(0xffe4ac), 0.75)
      return
    }
    const len = last.distanceTo(p)
    if (len > 0.001) {
      const n = Math.min(18, Math.ceil(len / (missile ? 0.61 : 1.75)))
      for (let i = 0; i < n; i++) {
        const q = last.clone().lerp(p, i / n)
        if (missile)
          this.puff(
            q,
            vec(0.29 + jitter(0.17), 0.16, jitter(0.26)),
            0xe4ddd0,
            portable ? 0.29 : 0.64,
            portable ? 0.91 : 1.73,
            portable ? between(0.65, 1.14) : between(1.3, 2.12),
            portable ? 0.43 : 0.55,
          )
        else if (!small) this.puff(q, vec(0.08, 0.1, 0), 0xdbc59c, 0.25, 0.66, 0.32, 0.18)
      }
      last.copy(p)
    }
    this.hot.streak(p, v, Math.min(0.071, s.t * t), 0.68 * scale, rgb(0xff881b), 0.89)
    this.hot.streak(p, v, Math.min(0.043, s.t * t), 0.215 * scale, rgb(0xffefbf), 1)
    this.hot.billboard(p, 2.76 * scale, 2.76 * scale, 0, halo, rgb(0xffa137), 0.93)
    this.hot.billboard(p, 0.88 * scale, 0.88 * scale, 0, halo, rgb(0xfffbe4), 1)
  }
  impact(s) {
    const size =
      { ifv: 0.37, at: 0.64, sam: 1.04, sentry: 0.53, heli: 0.78, tank: 1, jet: 1.31, rocket: 1.65 }[s.u.kind] ?? 1
    const y = this.heightAt(s.x, s.z),
      nearGround = s.y - y < 3.65
    const machineGun = s.u.kind === 'bunker'
    if (machineGun || s.u.kind === 'rifle' || s.u.kind === 'engineer') {
      const p = vec(s.x, Math.max(s.y, y + 0.19), s.z)
      this.puff(p, vec(jitter(0.48), 0.86, jitter(0.48)), this.dust, 0.23, machineGun ? 1.01 : 0.56, 0.42, 0.58)
      if (s.target && !s.target.def?.foot) {
        this.emit(halo, p, vec(), 0xffcd76, 0.45, 0.1, 0.093, 0.88)
        for (let i = 0; i < 3; i++) {
          const v = vec(jitter(4), between(0.25, 3.2), jitter(4))
          this.emit(tracer, p, v, 0xffd397, 0.042, 0, between(0.08, 0.19), 0.94, 1, 9.8)
        }
      }
      return
    }
    this.blast(vec(s.x, Math.max(s.y, y + 0.38), s.z), size, nearGround)
    if (nearGround) this.crater(s.x, s.z, size * 5.4, size < 0.65 ? 0.49 : 0.79)
  }
  blast(p, k, ground) {
    this.light(p, 258 * k * k)
    this.emit(halo, p, vec(), 0xff982d, 12 * k, 5 * k, 0.257, 0.81)
    this.emit(halo, p, vec(), 0xffecd1, 6 * k, 1.5, 0.141, 0.84)
    for (let i = 0; i < Math.ceil(9 * k); i++) {
      const a = (tau * i) / (9 * k),
        h = between(0.1, 1),
        v = vec(Math.cos(a) * h, between(0.12, 1.08), Math.sin(a) * h)
      const speed = between(3, 13) * Math.sqrt(k)
      const q = p.clone().addScaledVector(v, 0.52 * k)
      this.emit(
        flame,
        q,
        v.clone().multiplyScalar(speed),
        0xffb671,
        k * between(1.51, 3.61),
        2 * k,
        between(0.23, 0.51),
        0.84,
        3,
      )
      const soot = ground && i % 2 ? 0x61533e : i % 3 === 1 ? 0x414142 : 0x28272a
      this.puff(
        q,
        v.clone().multiplyScalar(speed * 0.72),
        soot,
        1.41 * k,
        between(2.8, 5.1) * k,
        between(1.36, 2.77),
        between(0.45, 0.86),
        1.45,
        -2.43,
      )
      // Narrow jets of earth, with a sparse crown of incandescent metal.
      const velocity = v.multiplyScalar(between(7, 18) * Math.sqrt(k))
      this.emit(grit, p, velocity.clone(), 0x2d241a, k * 0.31, -0.05, between(0.67, 1.26), 1, 1.12, 16)
      for (let j = 0; j < 2; j++) {
        const spark = velocity
          .clone()
          .multiplyScalar(between(0.6, 1.69))
          .add(vec(jitter(4), jitter(3), jitter(4)))
        this.emit(
          tracer,
          q,
          spark,
          j ? 0xff8d2d : 0xffc76a,
          between(0.089, 0.214),
          0,
          between(0.29, 0.87),
          1,
          0.84,
          12,
        )
      }
    }
    if (!ground) return
    for (let i = 0; i < Math.ceil(13 * k); i++) {
      const a = (tau * i) / (13 * k),
        v = vec(Math.cos(a), 0, Math.sin(a))
      const q = p.clone().addScaledVector(v, 0.5 * k)
      q.y = this.heightAt(q.x, q.z) + 0.34
      v.multiplyScalar(between(9, 17) * k)
      v.y = between(0.08, 1.08)
      this.puff(q, v, this.dust, k * 1.41, 3.1 * k, between(1.15, 1.72), 0.54, 2.93, -0.37)
    }
  }
  destroy(u) {
    if (u.def.foot) {
      for (let i = 0; i < 3; i++) {
        const p = vec(u.x + jitter(0.19), u.y + 0.25 + i * 0.18, u.z + jitter(0.19))
        this.puff(p, vec(jitter(0.5), 0.51, jitter(0.5)), this.dust, 0.35, 0.65, 0.61, 0.46)
      }
      return
    }
    const building = u.def.building,
      k = building ? Math.max(1.7, u.r * 0.241) : 1.47
    const y = this.heightAt(u.x, u.z)
    this.blast(vec(u.x, u.y + 1.27, u.z), k, !u.def.air)
    this.crater(u.x, u.z, building ? u.r * 2.52 : 8.97, 0.96)
    const count = building ? 4 : 1
    for (let i = 0; i < count; i++) {
      const x = u.x + (i ? jitter(u.r * 0.68) : 0),
        z = u.z + (i ? jitter(u.r * 0.68) : 0)
      const p = vec(x, this.heightAt(x, z) + 0.29, z)
      const delay = u.def.air ? Math.sqrt(Math.max(0, u.y - y) / 16) : i * between(0.14, 0.29)
      this.fires.push({
        p,
        k: i ? 0.97 : k * 0.79,
        t: -delay,
        life: building ? between(17, 26) : between(10, 16),
        wait: 0,
        secondary: !!delay,
      })
    }
    if (this.fires.length > 26) this.fires.splice(0, this.fires.length - 26)
  }
  burn(dt, time) {
    for (let i = this.fires.length - 1; i >= 0; i--) {
      const f = this.fires[i]
      f.t += dt
      if (f.t < 0) continue
      if (f.t > f.life) {
        this.fires.splice(i, 1)
        continue
      }
      if (f.secondary) {
        this.blast(f.p, f.k, true)
        f.secondary = false
      }
      const k = f.k * sat((f.life - f.t) * 0.295)
      const flicker = 0.8 + 0.13 * Math.cos(time * 29 + f.p.z) + 0.07 * Math.sin(time * 49)
      this.hot.billboard(f.p, k * 8, k * 6, 0, halo, rgb(0xff721b), 0.77 * flicker, f.p.y - 0.33)
      f.wait -= dt
      if (f.wait > 0 || !dt) continue
      f.wait = 0.046
      const p = f.p.clone().add(vec(jitter(0.87 * k), 0.13, jitter(0.69 * k)))
      this.emit(
        flame,
        p,
        vec(0.37 + jitter(0.61), between(3.17, 6.41), jitter(0.62)),
        0xffc057,
        between(1.45, 2.44) * k,
        -0.69 * k,
        between(0.42, 0.79),
        1,
        0.38,
      )
      if (random() < 0.44)
        this.emit(tracer, p, vec(jitter(1.7), between(3, 7), jitter(1.7)), 0xffb335, 0.112, 0, 0.913, 1, 0.51)
      if (random() < 0.64) {
        p.y += k * 0.82
        this.puff(
          p,
          vec(0.49 + jitter(0.6), between(2.83, 4.69), jitter(0.62)),
          random() < 0.4 ? 0x474442 : 0x242428,
          1.43 * k,
          7.27 * k,
          between(3.1, 5.4),
          0.92,
          0.23,
          -0.91,
        )
      }
    }
  }
  // Project crater patches onto a local height grid, so scars can cross a ridge.
  crater(x, z, size, opacity) {
    const n = Math.ceil(Math.min(9, size * 0.63)),
      angle = jitter(Math.PI)
    const sn = Math.sin(angle) * size,
      cs = Math.cos(angle) * size
    const vertices = []
    for (let j = 0; j <= n; j++)
      for (let i = 0; i <= n; i++) {
        const u = i / n - 0.5,
          v = j / n - 0.5
        const a = x + u * cs + v * sn,
          b = z + v * cs - u * sn
        vertices.push(vec(a, this.heightAt(a, b) + 0.071, b))
      }
    this.craters.push({ n, vertices, opacity, life: between(32, 61) })
    if (this.craters.length > 74) this.craters.shift()
  }
  wheels(u, dt) {
    const tank = u.kind === 'tank',
      gap = tank ? 1.452 : 1.246
    const sn = Math.sin(u.yaw),
      cs = Math.cos(u.yaw)
    const back = u.speed < 0 ? -2.25 : 2.25
    const x = u.x + sn * back,
      z = u.z + cs * back
    // Track each wheel path separately, preserving the join between two adjacent strips.
    let prev = this.tracks.get(u)
    if (!prev || Math.hypot(x - prev.x, z - prev.z) > 1.26) {
      const join = prev && Math.hypot(x - prev.x, z - prev.z) < 3.69
      const next = { x, z, points: [] }
      for (let j = 0; j < 4; j++) {
        const d = (j < 2 ? -gap : gap) + (j % 2 ? 1 : -1) * (tank ? 0.38 : 0.261)
        const a = x + cs * d,
          b = z - sn * d
        next.points.push(vec(a, this.heightAt(a, b) + 0.049, b))
      }
      if (join) this.traces.push({ a: prev.points, b: next.points, tile: tank ? tread : tyre, life: 24 })
      this.tracks.set(u, next)
    }
    if (random() > dt * (7 + Math.abs(u.speed) * 0.65)) return
    const side = random() < 0.5 ? gap : -gap
    const p = vec(x + side * cs, u.y + 0.41, z - side * sn)
    const v = vec(sn * 1.46 + jitter(0.8), between(0.34, 1.01), cs * 1.46 + jitter(0.8))
    this.puff(
      p,
      v,
      this.dust,
      1.132,
      2.14,
      between(0.89, 1.69),
      Math.min(0.51, Math.abs(u.speed) * 0.042),
      1.41,
      -0.27,
    )
  }
  footprints(u, game, biome) {
    if (u.alt || u.coverId || !game.w.surfaceAt) {
      this.footfalls.delete(u)
      return
    }
    const prev = this.footfalls.get(u)
    if (!prev) {
      this.footfalls.set(u, { x: u.x, z: u.z, side: 1 })
      return
    }
    const dx = u.x - prev.x,
      dz = u.z - prev.z,
      step = Math.hypot(dx, dz)
    if (step < 0.56 + Math.min(0.43, Math.abs(u.speed) * 0.073)) return
    prev.x = u.x
    prev.z = u.z
    prev.side *= -1
    if (step > 2.25 || game.w.road(u.x, u.z) < -1.3) return
    const sn = -dx / step,
      cs = -dz / step
    const centerX = u.x + 0.123 * cs * prev.side,
      centerZ = u.z - 0.123 * sn * prev.side
    const point = (u, v) => {
      const x = centerX + u * cs + v * sn,
        z = centerZ - u * sn + v * cs
      return vec(x, game.w.surfaceAt(x, z) + 0.012, z)
    }
    // Forefoot and heel are separate so the arch stays open.
    const sole = (w, a, b) => [point(-w, a), point(w, a), point(w, b), point(-w, b)]
    this.prints.push({
      heel: sole(0.073, 0.06, 0.166),
      toe: sole(0.085, -0.18, 0.021),
      tint: rgb(biome === 'alpine' ? 0x445469 : 0x302015),
      life: biome === 'alpine' ? 23 : 14,
    })
    if (this.prints.length > 360) this.prints.shift()
  }
  marks(dt) {
    for (let j = this.prints.length - 1; j >= 0; j--) {
      const f = this.prints[j]
      f.life -= dt
      if (f.life < 0) {
        this.prints.splice(j, 1)
        continue
      }
      const a = sat(f.life * 0.18)
      this.ground.quad(...f.heel, tread, f.tint, 0.74 * a)
      this.ground.quad(...f.toe, tread, f.tint, 0.79 * a)
    }
    for (let i = this.craters.length - 1; i >= 0; i--) {
      const m = this.craters[i],
        { vertices: p, n } = m
      m.life -= dt
      if (m.life <= 0) {
        this.craters.splice(i, 1)
        continue
      }
      const opacity = sat(m.life * 0.075) * m.opacity
      for (let j = 0; j < n; j++)
        for (let k = 0; k < n; k++) {
          const a = j * (n + 1) + k
          this.ground.quad(
            p[a],
            p[a + 1],
            p[a + n + 2],
            p[a + n + 1],
            scorch,
            rgb(0x261d16),
            opacity,
            k / n,
            j / n,
            (k + 1) / n,
            (j + 1) / n,
          )
        }
    }
    while (this.traces.length > 652) this.traces.shift()
    for (let i = this.traces.length - 1; i >= 0; i--) {
      const m = this.traces[i]
      m.life -= dt
      if (m.life <= 0) {
        this.traces.splice(0, i + 1)
        break
      }
      for (const j of [0, 2])
        this.ground.quad(m.a[j], m.a[j + 1], m.b[j + 1], m.b[j], m.tile, rgb(0x271e14), 0.58 * sat(m.life * 0.135))
    }
  }
  environment(game, camera, dt) {
    const biome = game.w?.m?.biome
    this.dust = biome === 'alpine' ? 0xe3eded : biome === 'dry' ? 0xe9bb87 : 0xc8b698
    for (const u of game.units) {
      if (u.hp <= 0 || u.work || u.concealed) continue
      u.model?.updateGear?.(u.speed * dt, u.yaw)
      const d = Math.hypot(camera.position.x - u.x, camera.position.z - u.z)
      if (d > 246) continue
      if (u.def.foot) {
        if (d < 46) this.footprints(u, game, biome)
        if (!u.alt && d < 72 && random() < dt * Math.abs(u.speed) * 0.6) {
          const p = vec(u.x + jitter(0.17), u.y + 0.22, u.z + jitter(0.17))
          this.puff(p, vec(jitter(0.26), 0.51, jitter(0.24)), this.dust, 0.22, 0.36, 0.45, 0.26)
        }
        continue
      }
      if (u.kind === 'power' && u.model?.root && random() < dt * 11) {
        u.model.root.updateWorldMatrix(true, false)
        for (const x of [-2.77, 0.15]) {
          const p = vec(x, 9.65, -1.8).applyMatrix4(u.model.root.matrixWorld)
          this.puff(
            p,
            vec(0.43 + jitter(0.25), between(2.9, 3.6), jitter(0.2)),
            0xeeefea,
            1.54,
            4.61,
            between(2.87, 3.86),
            0.46,
            0.41,
            -0.49,
          )
        }
      }
      if (u.hp < u.def.hp * 0.49 && random() < dt * 9) {
        const p = vec(u.x + Math.sin(u.yaw) * 1.58, u.y + u.def.h * 0.68, u.z + Math.cos(u.yaw) * 1.58)
        this.puff(p, vec(0.63, 2.12, -0.19), 0x3e3c38, 1, 2.45, 2.45, 0.68, 0.34, -0.65)
        if (u.hp < u.def.hp * 0.2)
          this.emit(flame, p, vec(jitter(0.57), 1.98, jitter(0.46)), 0xffad49, 1.3, -0.7, 0.65, 0.84)
      }
      if (u.def.building || d > 146) continue
      if (!u.def.air && Math.abs(u.speed) > 0.8) this.wheels(u, dt)
      if (u.def.air && u.alt < 14 && u.alt > 2.5 && random() < dt * 13) {
        const a = random() * tau,
          sn = Math.sin(a),
          cs = Math.cos(a)
        const p = vec(u.x + 2.4 * sn, 0, u.z + 2.4 * cs)
        p.y = this.heightAt(p.x, p.z) + 0.43
        this.puff(
          p,
          vec(sn * 8, 0.67, cs * 8),
          this.dust,
          2.131,
          2.96,
          1.041,
          0.29 * (1 - u.alt / 17),
          1.31,
          -0.16,
        )
      }
    }
  }
  update(dt, time, camera, game) {
    camera.updateMatrixWorld()
    right.setFromMatrixColumn(camera.matrixWorld, 0)
    up.setFromMatrixColumn(camera.matrixWorld, 1)
    for (const light of this.lights) light.intensity *= Math.exp(-dt * 12.45)
    for (const s of game.shots) if (!s.u.concealed) this.projectile(s)
    this.burn(dt, time)
    if (dt > 0) this.environment(game, camera, dt)
    this.marks(dt)
    let n = 0
    for (const m of this.particles) {
      m.age += dt
      if (m.age >= m.life) continue
      this.particles[n++] = m
      const { p, v, age, life, opacity, tile, col } = m
      const t = age / life,
        k = 1 - t
      const damping = Math.exp(-m.drag * dt)
      v.multiplyScalar(damping)
      v.y -= dt * m.gravity
      if (tile === smoke) {
        v.x += dt * (0.79 + Math.sin(time * 1.41 + p.z * 0.39) * 0.36)
        v.z -= dt * 0.25
      }
      p.addScaledVector(v, dt)
      const dist2 = camera.position.distanceToSquared(p)
      const size = m.size + m.grow * (1 - k * k)
      const alpha = opacity * sat(dist2 / (0.36 + size * size * 0.216))
      const a = m.angle + age * m.spin
      if (tile === smoke) {
        this.cloud.billboard(p, size, size * 0.961, a, smoke, col, alpha * k * sat(age * 21), m.floor)
      } else if (tile === grit) {
        this.cloud.billboard(p, size, size * 0.626, a * 4, grit, col, alpha * sat(k * 3))
      } else if (tile === tracer) {
        this.hot.streak(p, v, Math.min(0.065, age), size, col, alpha * Math.sqrt(k))
      } else {
        this.hot.billboard(
          p,
          size,
          size * (tile === flame ? 1.19 : 1),
          a,
          tile,
          col,
          alpha * sat(k * 1.7),
          m.floor,
        )
      }
    }
    this.particles.length = n
    this.ground.flush()
    this.cloud.flush()
    this.hot.flush()
  }
  dispose() {
    for (const light of this.lights) light.removeFromParent()
    this.ground.dispose()
    this.cloud.dispose()
    this.hot.dispose()
    this.texture.dispose()
    this.particles = []
    this.prints = []
    this.fires = []
    this.traces = []
    this.craters = []
  }
}
