import * as T from 'three'
import { rand, clamp } from './simulation.js'

function powderMap() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  const radial = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  radial.addColorStop(0, '#fff')
  radial.addColorStop(0.3, '#ffffffde')
  radial.addColorStop(0.6, '#ffffff88')
  radial.addColorStop(1, '#ffffff00')
  g.fillStyle = radial
  g.fillRect(0, 0, 64, 64)
  return new T.CanvasTexture(c)
}
export function makeParticles(scene, run) {
  const r = rand(93),
    storm = run.trail.id === 2
  const map = powderMap()
  function points(n, size, opacity, color) {
    const geo = new T.BufferGeometry()
    const data = new Float32Array(n * 3).fill(1000)
    const pos = new T.BufferAttribute(data, 3).setUsage(T.DynamicDrawUsage)
    geo.setAttribute('position', pos)
    const particles = new T.Points(
      geo,
      new T.PointsMaterial({ map, size, transparent: true, opacity, color, depthWrite: false }),
    )
    particles.frustumCulled = false
    scene.add(particles)
    return pos
  }
  const snow = points(storm ? 1400 : 350, storm ? 0.085 : 0.05, 0.93, 0xffffff)
  const flurry = Array.from({ length: snow.count }, () => [r() * 43, r() * 18, r() * 48])
  const soft = points(430, 0.57, 0.46, 0xf6fdff),
    sharp = points(690, 0.082, 1, 0xffffff)
  const list = [],
    sprayers = [soft, sharp].map((pos) => {
      let id = 0
      return (p, vx, side, life, v) => {
        const i = id++ % pos.count
        const idx = i + (pos === sharp ? soft.count : 0)
        list[idx] = {
          pos,
          i,
          life,
          x: p.x + 0.21 * side + r() * 0.18,
          y: p.y,
          z: p.z + r() * 0.84,
          dx: vx,
          dy: r() * (2.2 + v * 6.1),
          dz: r() * 2 - run.v * 0.39,
        }
      }
    })
  function dust(p, intensity, num) {
    for (let i = 0; i < num; i++) {
      const side = r() > 0.5 ? 1 : -1
      sprayers[+(r() > 0.38)](p, side * (0.3 + r() * intensity * 7.3), side, 0.19 + 0.3 * r(), intensity)
    }
  }
  // Dynamic ribbons preserve the shape of both ski tracks as the skier carves.
  const trailGeo = new T.BufferGeometry(),
    trailPos = new T.BufferAttribute(new Float32Array(270 * 12), 3).setUsage(T.DynamicDrawUsage)
  trailGeo.setAttribute('position', trailPos)
  const faces = []
  for (let n = 0; n < 269; n++)
    for (let i = n * 4; i < n * 4 + 4; i += 2) faces.push(i, i + 1, i + 5, i, i + 5, i + 4)
  trailGeo.setIndex(faces)
  const lines = new T.Mesh(
    trailGeo,
    new T.MeshBasicMaterial({
      color: 0x4e8bbf,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  )
  lines.frustumCulled = false
  scene.add(lines)
  let prev = -1,
    burst = 0,
    segments = 0
  return {
    burst(n) {
      burst = n
    },
    update(player, bots, dt, time) {
      const t = run.trail,
        p = player.root.position
      for (let i = 0; i < snow.count; i++) {
        const [x, y, z] = flurry[i]
        const spread = storm ? 5 : 1.25
        snow.setXYZ(
          i,
          p.x + (((x + time * spread) % 43) - 21.5),
          p.y + ((y + time * 17 + 18 * 1000) % 18) - 4,
          p.z + ((z + run.s + (run.rollout || 0)) % 48) - 40,
        )
      }
      snow.needsUpdate = true
      const power = Math.max(Math.abs(run.turn), run.brake, run.stun > 0.85 ? 0.9 : 0.08)
      if (run.h <= 0 && run.v > 2 && dt > 0) {
        dust(p, power, Math.round((430 + 1240 * power) * dt))
        if (burst) {
          dust(p, 1, burst)
          burst = 0
        }
        const s = run.s + (run.rollout || 0) - 0.42
        if (s - prev > 0.25) {
          prev = s
          trailPos.array.copyWithin(12, 0, -12)
          for (let i = 0; i < 4; i++) {
            const x = run.x + (i > 1 ? 0.19 : -0.19) + (i % 2 ? 0.043 : -0.043)
            trailPos.setXYZ(i, t.center(s) + x, t.height(s, x) + 0.032, -s)
          }
          trailGeo.setDrawRange(0, Math.min(269, segments++) * 12)
          trailPos.needsUpdate = true
        }
      } else if (run.h > 0) {
        segments = 0
        trailGeo.setDrawRange(0, 0)
      }
      for (const b of bots)
        if (b.root.visible && run.v > 1 && dt > 0) dust(b.root.position, 0.26, Math.ceil(245 * dt))
      for (const q of list)
        if (q && q.life > 0) {
          q.life -= dt
          q.x += q.dx * dt
          q.z += q.dz * dt
          q.y += q.dy * dt + q.dz * dt * t.slope
          q.dy -= dt * 10
          q.pos.setXYZ(q.i, q.x, q.life > 0 ? q.y : -5000, q.z)
        }
      soft.needsUpdate = sharp.needsUpdate = true
    },
  }
}
