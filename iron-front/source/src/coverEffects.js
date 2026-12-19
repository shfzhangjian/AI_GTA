import * as T from 'three'
import { Effects } from './effects.js'

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  tau = 2 * Math.PI
const rnd = (a, b) => a + (b - a) * Math.random()
const choice = (values) => values[Math.floor(Math.random() * values.length)]
const cap = (v, a, b) => Math.min(b, Math.max(a, v))
const stone = [0x645246, 0xb08866, 0xcbaa87, 0x964a33, 0x807a68, 0x493c32]
const wood = [0x7b5c42, 0x8b6e46, 0x56432f, 0x4e4e3b]
const flame = 1,
  halo = 2,
  spark = 3
const segments = 88,
  rows = 5,
  maxFragments = 400
const empty = { units: [], shots: [] }

function waveGeometry() {
  const g = new T.BufferGeometry(),
    idx = []
  const colors = []
  for (let i = 0; i < segments; i++) {
    const intensity = rnd(0.73, 1)
    for (let j = 0; j < rows; j++) {
      colors.push(1, 0.72, 0.41, [0, 0.18, 0.92, 0.26, 0][j] * intensity)
      if (!j) continue
      const k = i * rows + j,
        h = ((i + 1) % segments) * rows + j
      idx.push(k - 1, h - 1, h, k - 1, h, k)
    }
  }
  g.setAttribute(
    'position',
    new T.BufferAttribute(new Float32Array(segments * rows * 3), 3).setUsage(T.DynamicDrawUsage),
  )
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 4))
  g.setIndex(idx)
  return g
}

// The main Effects instance owns all smoke, embers and light pools. The optional
// standalone mode supplies the same effects for isolated scene previews.
export class CoverEffects {
  constructor(scene, heightAt, fx) {
    this.scene = scene
    this.heightAt = heightAt
    this.fx = fx || new Effects(scene, heightAt)
    this.own = !fx
    this.time = 0
    this.waves = []
    this.debris = []
    this.emissions = []
    this.temp = new T.Object3D()
    this.bits = new T.InstancedMesh(
      new T.BoxGeometry(),
      new T.MeshStandardMaterial({ roughness: 0.93 }),
      maxFragments,
    )
    this.bits.name = 'Masonry fragments'
    this.bits.frustumCulled = false
    this.bits.instanceMatrix.setUsage(T.DynamicDrawUsage)
    this.bits.setColorAt(0, new T.Color(0xffffff))
    this.bits.instanceColor.setUsage(T.DynamicDrawUsage)
    this.bits.receiveShadow = true
    this.bits.count = 0
    this.bits.visible = false
    scene.add(this.bits)
  }
  after(delay, action) {
    this.emissions.push({ when: this.time + delay, action })
  }
  piece(p, v, size, color, delay = 0, slope = null) {
    if (this.debris.length >= maxFragments) this.debris.shift()
    this.debris.push({
      p,
      v,
      size,
      color: new T.Color(color),
      age: -delay,
      life: rnd(2.6, 5.6),
      angle: slope || V(rnd(-1, 1), rnd(-3, 3), rnd(-1, 1)),
      spin: V(rnd(-7, 7), rnd(-5, 5), rnd(-7, 7)),
      touched: false,
      resting: false,
    })
  }
  collapse(c) {
    const { x, y, z } = c,
      house = c.kind === 'house',
      fx = this.fx
    const color = house ? 0xb6a58f : 0x967c5b
    // Ridge breaks first. Roof sections rotate in free fall before hitting the floor.
    if (house)
      for (const s of [-1, 1]) {
        for (let j = 0; j < 7; j++) {
          const q = x + (j - 3) * 1.446
          this.piece(
            V(q, y + 4.55, z + s * 2.18),
            V(rnd(-1, 1), rnd(-2, 1), -s * rnd(0.3, 1.73)),
            V(rnd(1.19, 1.46), 0.15, rnd(2.41, 3.75)),
            choice([0x834834, 0x804333, 0x734634]),
            rnd(0, 0.126),
            V(0.369 * s, 0, 0),
          )
          this.piece(
            V(q, y + 3.68, z + s * 2.18),
            V(rnd(-1, 1), rnd(-2, 2), rnd(-1.65, 1.65)),
            V(0.185, 0.216, rnd(2.78, 3.39)),
            choice(wood),
            0,
            V(0.379 * s, 0, 0),
          )
        }
      }
    for (let j = 0; j < (house ? 84 : 48); j++) {
      const s = j % 2 ? 1 : -1,
        short = house && j % 3 === 0
      const dx = short ? s * 4.71 : rnd(-0.48, 0.48) * (house ? 10 : 13)
      const dz = short ? rnd(-3.92, 3.92) : s * (house ? 3.74 : 1.63)
      const u = V(x + dx, y + (house ? rnd(0.62, 3.66) : rnd(0.78, 1.35)), z + dz)
      const magnitude = rnd(-0.19, 0.73)
      const v = V(dx * magnitude + rnd(-1.9, 1.9), rnd(-1.96, 5.31), dz * magnitude + rnd(-2, 2))
      const extent = house
        ? V(rnd(0.21, 0.77), rnd(0.11, 0.43), rnd(0.14, 0.49))
        : V(rnd(0.28, 0.71), rnd(0.09, 0.18), rnd(0.18, 0.43))
      this.piece(u, v, extent, choice(house ? stone : wood))
      if (j % 3 === 0)
        fx.puff(u, v.clone().multiplyScalar(0.62), color, 1.66, rnd(2, 5.5), rnd(1.47, 3.21), 0.84, 0.8, -1.2)
    }
    for (let k = 0; k < 2; k++)
      this.after(k * 0.431, () => {
        for (let i = 0; i < 22; i++) {
          const a = (tau * i) / 22,
            cs = Math.cos(a),
            sn = Math.sin(a)
          const px = x + cs * (house ? 4.9 : 6.25),
            pz = z + sn * (house ? 4 : 1.86)
          fx.puff(
            V(px, this.heightAt(px, pz) + 0.23, pz),
            V(6 * cs, rnd(1.17, 3.4), 6 * sn),
            color,
            1.35,
            house ? 5.81 : 3.163,
            rnd(1.33, 3.187),
            0.73,
            1.7,
            -0.81,
          )
        }
      })
    if (this.own) fx.crater(x, z, house ? 14 : 8, 0.84)
  }
  missile(x, y, z, radius = 26) {
    const r = cap(radius, 8, 54),
      k = cap(r * 0.226, 3.65, 7.27),
      fx = this.fx
    const floor = this.heightAt(x, z),
      center = V(x, Math.max(floor + 0.62, y + 0.31), z)
    fx.blast(center, k, true)
    fx.light(center, 853 * k * k)
    if (this.own) fx.crater(x, z, r * 1.32, 0.96)
    fx.emit(halo, center, V(0, 2, 0), 0xffcf76, 3.1 * r, 2 * r, 0.41, 1)
    fx.emit(halo, center, V(0, 6, 0), 0xffffe5, 1.8 * r, 1.1 * r, 0.146, 1)
    const ring = new T.Mesh(
      waveGeometry(),
      new T.MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        vertexColors: true,
        side: T.DoubleSide,
        toneMapped: false,
        forceSinglePass: true,
      }),
    )
    ring.name = 'Ground pressure front'
    ring.frustumCulled = false
    ring.renderOrder = 4
    this.waves.push({ x, z, r, ring, age: 0 })
    this.scene.add(ring)
    // Narrow columns of earth and masonry radiate from the primary detonation.
    for (let j = 0; j < 17; j++) {
      const a = ((j + Math.random()) * tau) / 17,
        dx = Math.cos(a),
        dz = Math.sin(a)
      const v = V(dx * rnd(6, 19), rnd(6.7, 26), dz * rnd(6, 19))
      for (let i = 0; i < 5; i++) {
        const velocity = v.clone().multiplyScalar(rnd(0.61, 1.41))
        this.piece(center.clone(), velocity, V(rnd(0.13, 0.42), rnd(0.09, 0.39), rnd(0.09, 0.55)), choice(stone))
        if (i < 3)
          fx.emit(
            spark,
            center,
            velocity.clone().multiplyScalar(1.6),
            0xffbe61,
            rnd(0.22, 0.39),
            0,
            rnd(0.59, 1.26),
            1,
            0.55,
            16,
          )
      }
      for (let i = 0; i < 6; i++) {
        const speed = (i + 1) / 6
        fx.puff(
          center,
          v.clone().multiplyScalar(speed * 1.58),
          choice([0x40362c, 0x655440, 0x2c2926]),
          1.08,
          0.95 + speed * 2.08,
          rnd(1.16, 1.98),
          0.94,
          1.77,
          3.31,
        )
      }
    }
    // Rolling dust skirt, delayed secondary flashes and a rising column of hot gas.
    for (let j = 0; j < 44; j++) {
      const a = (tau * j) / 44,
        dx = Math.cos(a),
        dz = Math.sin(a)
      const px = x + r * 0.44 * dx,
        pz = z + r * 0.44 * dz
      this.after(rnd(0.17, 0.36), () => {
        const p = V(px, this.heightAt(px, pz) + 0.52, pz)
        fx.puff(
          p,
          V(dx * r * 1.53, rnd(0.7, 4.5), dz * r * 1.53),
          fx.dust,
          3.81,
          r * 0.37,
          rnd(1.45, 3.3),
          0.77,
          1.9,
          -0.68,
        )
      })
      if (j % 4 === 0)
        this.after(rnd(0.051, 0.52), () => {
          const p = V(px, this.heightAt(px, pz) + 1.36, pz)
          fx.emit(flame, p, V(dx * 3, rnd(3.12, 8.71), dz * 3), 0xffaa4e, r * 0.36, r * 0.215, 0.89, 0.82)
          fx.puff(p, V(dx * 4, 4.47, dz * 4), 0x484036, 4.5, r * 0.37, 4.13, 0.9, 0.89, -0.97)
        })
    }
    for (let i = 0; i < 13; i++)
      this.after(i * 0.102, () => {
        for (let j = 0; j < 4; j++) {
          const a = rnd(0, tau),
            dx = Math.cos(a),
            dz = Math.sin(a)
          const p = center.clone().add(V(dx * k * 0.48, k * 0.34, dz * k * 0.48))
          const v = V(dx * rnd(2, 5), rnd(8.42, 14.5), dz * rnd(2, 5))
          fx.puff(p, v, choice([0x282526, 0x3b3936, 0x51463d]), 3.445, k * 3.97, rnd(5.29, 7.7), 0.89, 0.52, -0.54)
          if (i < 8) fx.emit(flame, p, v.clone(), 0xff913b, k * 0.93, k * 1.82, rnd(0.58, 1.21), 0.83, 0.73)
        }
      })
  }
  update(dt, time, camera) {
    this.time += dt
    for (let i = this.emissions.length - 1; i >= 0; i--) {
      const e = this.emissions[i]
      if (e.when <= this.time) {
        e.action()
        this.emissions.splice(i, 1)
      }
    }
    let count = 0,
      alive = 0
    for (const piece of this.debris) {
      piece.age += dt
      if (piece.age >= piece.life) continue
      this.debris[alive++] = piece
      const { p, v, angle, spin, size, color } = piece
      if (!piece.resting && piece.age >= 0) {
        v.y -= dt * 16.71
        p.addScaledVector(v, dt)
        angle.addScaledVector(spin, dt)
        const floor = this.heightAt(p.x, p.z) + size.y * 0.42
        if (p.y < floor && v.y < 0) {
          p.y = floor
          if (!piece.touched && v.y < -4.25) {
            piece.touched = true
            v.x *= 0.56
            v.y *= -0.21
            v.z *= 0.56
            spin.multiplyScalar(0.39)
            if (size.x + size.z > 1.31) this.fx.puff(p, V(0, 0.78, 0), this.fx.dust, 1.448, 1.78, 1.16, 0.59)
          } else {
            piece.resting = true
            angle.x = 0
            angle.z = 0
          }
        }
      }
      const temp = this.temp
      temp.position.copy(p)
      temp.rotation.set(angle.x, angle.y, angle.z)
      temp.scale.copy(size).multiplyScalar(cap((piece.life - piece.age) * 2.42, 0, 1))
      temp.updateMatrix()
      this.bits.setMatrixAt(count, temp.matrix)
      this.bits.setColorAt(count, color)
      count++
    }
    this.debris.length = alive
    this.bits.count = count
    this.bits.visible = count > 0
    if (count) {
      this.bits.instanceMatrix.needsUpdate = true
      this.bits.instanceColor.needsUpdate = true
    }
    for (let i = this.waves.length - 1; i >= 0; i--) {
      const wave = this.waves[i],
        { ring, r, x, z } = wave
      const t = (wave.age += dt) / 1.16
      if (t >= 1) {
        this.dropWave(ring)
        this.waves.splice(i, 1)
        continue
      }
      const radius = r * (0.068 + 1.53 * (1 - (1 - t) ** 2))
      const position = ring.geometry.attributes.position
      for (let j = 0; j < segments; j++) {
        const a = (tau * j) / segments,
          cs = Math.cos(a),
          sn = Math.sin(a)
        for (let k = 0; k < rows; k++) {
          const dist = radius * (1 + (k - 2) * 0.051)
          const u = x + cs * dist,
            v = z + sn * dist
          position.setXYZ(j * rows + k, u, this.heightAt(u, v) + 0.162 + 0.17 * k + 0.47 * (1 - t), v)
        }
      }
      position.needsUpdate = true
      ring.material.opacity = 0.83 * (1 - t) ** 1.78
    }
    if (this.own) this.fx.update(dt, time, camera, empty)
  }
  dropWave(mesh) {
    mesh.removeFromParent()
    mesh.geometry.dispose()
    mesh.material.dispose()
  }
  dispose() {
    for (const { ring } of this.waves) this.dropWave(ring)
    this.bits.removeFromParent()
    this.bits.geometry.dispose()
    this.bits.material.dispose()
    this.bits.dispose()
    this.debris = []
    this.emissions = []
    this.waves = []
    if (this.own) this.fx.dispose()
  }
}
