import * as T from 'three'

const TAU = Math.PI * 2,
  rand = (a, b) => a + Math.random() * (b - a)
const mist = [0.89, 0.98, 1],
  soot = [0.17, 0.163, 0.154],
  plume = [0.44, 0.41, 0.38],
  ash = [0.82, 0.81, 0.8]
const flare = [1, 0.42, 0.09],
  hot = [1, 0.94, 0.65],
  gold = [1, 0.755, 0.19],
  spark = [0.85, 0.984, 1]
const ice = [0.13, 0.86, 1],
  repair = [0.34, 1, 0.65]
const particleVS = `
attribute float size;
attribute vec4 tint;
varying vec4 col;
uniform float scale;
void main(){
  col=tint;
  vec4 p=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*p;
  gl_PointSize=clamp(scale*size/max(.1,-p.z),1.,260.);
}`
const particleFS = `
varying vec4 col;
void main() {
  vec2 p=gl_PointCoord.xy*2.-1.;
  float r=dot(p,p);
  if(r>=1.)discard;
  float falloff=(1.-r)*(1.-r);
  gl_FragColor=vec4(col.rgb,col.a*falloff);
}`

function particles(scene, additive) {
  const max = 2800,
    entries = []
  const geo = new T.BufferGeometry()
  const attr = (name, width) => {
    const a = new T.BufferAttribute(new Float32Array(width * max), width).setUsage(T.DynamicDrawUsage)
    geo.setAttribute(name, a)
    return a
  }
  const pos = attr('position', 3),
    size = attr('size', 1),
    tint = attr('tint', 4)
  const mat = new T.ShaderMaterial({
    vertexShader: particleVS,
    fragmentShader: particleFS,
    depthWrite: false,
    transparent: true,
    uniforms: { scale: { value: 1024 } },
    blending: additive ? T.AdditiveBlending : T.NormalBlending,
  })
  const points = new T.Points(geo, mat)
  points.frustumCulled = false
  points.renderOrder = additive ? 6 : 5
  scene.add(points)
  return {
    put(x, y, z, vx, vy, vz, r, dr, color, opacity, life, gravity = 0) {
      if (entries.length < max)
        entries.push({ x, y, z, vx, vy, vz, r, dr, color, opacity, life, initial: life, gravity })
    },
    step(dt, scale) {
      mat.uniforms.scale.value = scale
      let j = 0
      for (const e of entries) {
        e.life -= dt
        if (e.life <= 0) continue
        e.x += e.vx * dt
        e.y += e.vy * dt
        e.z += e.vz * dt
        e.vy -= e.gravity * dt
        e.r += e.dr * dt
        if (e.y < -0.2) continue
        pos.setXYZ(j, e.x, e.y, e.z)
        size.setX(j, e.r)
        tint.setXYZW(j, ...e.color, e.opacity * Math.min(1, (1.65 * e.life) / e.initial))
        entries[j++] = e
      }
      entries.length = j
      geo.setDrawRange(0, j)
      for (const a of [pos, size, tint]) {
        a.clearUpdateRanges()
        if (j) a.addUpdateRange(0, j * a.itemSize)
        a.needsUpdate = true
      }
    },
  }
}

export function createEffects(scene, era, actors, aircraft) {
  const haze = particles(scene, false),
    light = particles(scene, true)
  const trailColor = era >= 4 ? ice : gold
  const shots = [],
    flights = []
  const flashes = Array.from({ length: 3 }, () => {
    const lamp = new T.PointLight(0xff9b40, 0, 11, 1.4)
    scene.add(lamp)
    return lamp
  })
  function ignite(p, intensity) {
    const lamp = flashes.reduce((l, r) => (l.intensity < r.intensity ? l : r))
    lamp.position.copy(p)
    lamp.position.y += 1.1
    lamp.intensity = intensity
  }
  function spray(x, z, k) {
    for (let i = 0; i < 44 * k; i++) {
      const r = rand(0.12, 1.2) * k,
        a = rand(0, TAU)
      haze.put(
        x + 0.35 * Math.cos(a),
        0.025,
        z + 0.35 * Math.sin(a),
        r * Math.cos(a),
        rand(1, 7) * k,
        r * Math.sin(a),
        rand(0.26, 1) * k,
        0.54,
        mist,
        rand(0.45, 0.98),
        rand(0.43, 1.6),
        8.4
      )
    }
  }
  function burst(p, k, dodged = false) {
    const { x, y, z } = p
    spray(x + rand(-2, 2), z + 2.04, k)
    if (dodged) return
    ignite(p, 70 * k)
    for (let i = 0; i < 31 * k; i++) {
      const a = rand(0, TAU),
        r = rand(0.1, 2.26) * k
      const dx = Math.cos(a) * r,
        dz = Math.sin(a) * r
      haze.put(
        x + 0.4 * dx,
        y,
        z + 0.4 * dz,
        dx * 0.47 - 0.72,
        rand(0.52, 1.66) * k,
        dz * 0.36,
        rand(0.7, 1.83) * k,
        1.25,
        i % 3 ? soot : plume,
        0.84,
        rand(1.5, 3.6)
      )
      haze.put(
        x + 0.21 * dx,
        y,
        z + 0.21 * dz,
        dx,
        rand(0.4, 3.5) * k,
        dz,
        rand(0.46, 1.55) * k,
        1.18,
        flare,
        0.94,
        rand(0.23, 0.71)
      )
      light.put(
        x + 0.31 * dx,
        y,
        z + 0.31 * dz,
        dx,
        rand(0.1, 2.45) * k,
        dz,
        rand(0.47, 1.88) * k,
        0.75,
        i % 3 ? hot : flare,
        0.85,
        rand(0.2, 0.52)
      )
      light.put(
        x,
        y,
        z,
        dx * 4.2,
        rand(1, 9) * k,
        dz * 4.2,
        rand(0.13, 0.37),
        -0.11,
        hot,
        1,
        rand(0.34, 1.17),
        9
      )
    }
    light.put(x, y, z, 0, 0.36, 0, 6.7 * k, -3.4, flare, 0.97, 0.56)
  }
  function flight({ from, to, duration }) {
    const target = actors.get(to).pivot.position
    const sign = from.ally ? 1 : -1
    // Three banking aircraft enter from the edge of the view, descend and climb away.
    for (let i = -1; i <= 1; i++) {
      const plane = aircraft.clone(true)
      plane.scale.setScalar((era === 2 ? 0.245 : 0.285) * (i === 0 ? 1.12 : 1))
      scene.add(plane)
      const end = target.clone()
      end.x += i * 2
      flights.push({ plane, sign, end, wing: i, duration, age: 0 })
    }
  }
  function launch(hit) {
    if (hit.kind === 'air') {
      flight(hit)
      return
    }
    const start = actors.get(hit.from).pivot.position.clone(),
      end = actors.get(hit.to).pivot.position.clone()
    start.y += 1.18
    end.y += 0.96
    const heavy = hit.kind === 'burst',
      count = heavy ? 8 : 3
    ignite(start, 26)
    for (let i = 0; i < count; i++) {
      const p = start.clone()
      p.x += rand(-2.56, 2.56)
      p.z += hit.from.ally ? -1 : 1
      const q = end.clone()
      q.x += rand(-1.94, 1.94)
      q.z += rand(-0.83, 0.83)
      shots.push({
        p,
        q,
        age: -i * 0.038,
        duration: hit.duration - i * 0.038,
        high: rand(1.72, heavy ? 6.35 : 3.24),
        heavy,
        ally: hit.from.ally,
      })
      haze.put(p.x, p.y, p.z, rand(-0.7, 0.1), 0.67, rand(-0.34, 0.34), 1.73, 1.47, ash, 0.64, 1.6)
    }
  }
  function healing(ship) {
    const { x, y, z } = actors.get(ship).pivot.position
    for (let i = 0; i < 40; i++)
      light.put(
        x + rand(-4, 4),
        y + 0.8,
        z + rand(-1.8, 1.8),
        0,
        rand(0.6, 2),
        0,
        rand(0.2, 0.54),
        0,
        repair,
        0.93,
        rand(0.5, 1.82)
      )
  }
  function step(dt, scale, dodging) {
    for (const l of flashes) l.intensity *= Math.exp(-8 * dt)
    for (let i = shots.length - 1; i >= 0; i--) {
      const s = shots[i],
        prev = Math.max(0, s.age / s.duration)
      s.age += dt
      if (s.age < 0) continue
      const t = Math.min(1, s.age / s.duration)
      const n = Math.max(3, Math.ceil((t - prev) * 164))
      for (let j = 1; j <= n; j++) {
        const u = prev + ((t - prev) * j) / n
        const { x, y, z } = new T.Vector3().lerpVectors(s.p, s.q, u)
        const h = y + 4 * s.high * u * (1 - u)
        light.put(x, h, z, 0, 0, 0, s.heavy ? 0.28 : 0.2, 0, s.ally ? trailColor : flare, 1, 0.105)
        if (j === n) {
          light.put(x, h, z, 0, 0, 0, 0.58, -1.5, hot, 1, 0.071)
          if (Math.random() < 0.54) haze.put(x, h, z, -0.33, 0.38, 0, 0.165, 0.66, ash, 0.36, 0.62)
        }
      }
      if (t >= 1) shots.splice(i, 1)
    }
    for (let i = flights.length - 1; i >= 0; i--) {
      const f = flights[i]
      f.age += dt
      const { plane, sign, end, wing, duration, age } = f
      const delta = age - duration - 0.122 * Math.abs(wing)
      const x = end.x + delta * 7 * sign + wing * 1.47
      const y = 3.35 + Math.min(29, delta * delta * (delta > 0 ? 2.7 : 0.6)) + Math.abs(wing) * 0.57
      const z = end.z - delta * 7 * sign + wing * 1.22
      plane.position.set(x, y, z)
      plane.rotation.order = 'YXZ'
      plane.rotation.y = sign === 1 ? 0.785 : -2.356
      plane.rotation.z = Math.atan2(delta * (delta > 0 ? 5.4 : 1.2), 9.9)
      plane.rotation.x = 0.25 * sign * Math.sin(delta * 2) + wing * 0.11
      for (let j = 0; j < 3; j++)
        haze.put(
          x - sign * j * dt * 2.3,
          y,
          z + sign * j * dt * 2.3,
          -0.52,
          0.12,
          0,
          0.33,
          0.47,
          ash,
          0.72,
          1.06
        )
      if (delta > -0.48 && delta < 0) {
        const u = 1 + delta / 0.48
        light.put(
          x + (end.x - x) * u,
          y * (1 - u) + u,
          z + (end.z - z) * u,
          0,
          0,
          0,
          0.58,
          0.16,
          hot,
          1,
          0.12
        )
      }
      if (delta > 2.61) {
        plane.removeFromParent()
        flights.splice(i, 1)
      }
    }
    for (const [ship, a] of actors) {
      if (ship.hp <= 0) continue
      const { x, y, z } = a.pivot.position
      if (ship.hp / ship.maxHp < 0.41 && Math.random() < dt * 19) {
        haze.put(x - 0.77, 1 + y, z, -0.85, 1.22, 0, 1.51, 1.15, soot, 0.74, rand(1.3, 3.4))
        light.put(x - 0.77, 1 + y, z, 0, 1, 0, 1.5, -1.51, flare, 0.83, 0.72)
      }
      const dir = ship.ally ? 1 : -1
      const count = dodging && ship.ally ? 7 : 3
      for (let j = 0; j < count; j++) {
        const edge = j % 2 === 0 ? 1 : -1
        haze.put(
          x + dir * 3.4 * a.baseScale,
          y + 0.03,
          z + edge * 0.62,
          -dir * rand(1.47, 4),
          rand(0.28, 0.44 * count),
          edge * rand(0.76, 1.34),
          rand(0.24, 0.64),
          0.74,
          mist,
          0.51,
          0.83,
          3.86
        )
      }
    }
    haze.step(dt, scale)
    light.step(dt, scale)
  }
  return { step, launch, burst, healing }
}

export function createBattleAudio(enabled) {
  let ctx, master, noise
  function init() {
    if (ctx || !enabled() || !window.AudioContext) return
    try {
      ctx = new AudioContext()
      master = ctx.createGain()
      master.gain.value = 0.42
      master.connect(ctx.destination)
      noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 2), ctx.sampleRate)
      const samples = noise.getChannelData(0)
      for (let i = 0; i < samples.length; i++) samples[i] = rand(-1, 1)
      const wind = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter(),
        volume = ctx.createGain()
      wind.buffer = noise
      wind.loop = true
      volume.gain.value = 0.138
      filter.type = 'lowpass'
      filter.frequency.value = 510
      wind.connect(filter).connect(volume).connect(master)
      wind.start()
    } catch {
      ctx = null
    }
  }
  function sync(paused = false) {
    init()
    if (!ctx) return
    if (enabled() && !paused) ctx.resume().catch(() => {})
    master.gain.setTargetAtTime(enabled() && !paused ? 0.42 : 0, ctx.currentTime, 0.036)
  }
  function play(kind) {
    if (!ctx || !enabled()) return
    const t = ctx.currentTime
    const boom = kind === 'impact' || kind === 'sink' || kind === 'launch' || kind === 'air'
    const duration = kind === 'sink' ? 1.8 : kind === 'air' ? 2.96 : boom ? 0.78 : 0.25
    const vol = ctx.createGain()
    const level =
      kind === 'sink'
        ? 1.14
        : kind === 'launch'
          ? 0.35
          : kind === 'impact'
            ? 0.78
            : kind === 'air'
              ? 0.38
              : 0.136
    vol.gain.setValueAtTime(0.001, t)
    vol.gain.exponentialRampToValueAtTime(level, t + (kind === 'air' ? 1.92 : 0.026))
    vol.gain.exponentialRampToValueAtTime(0.001, t + duration)
    vol.connect(master)
    if (boom) {
      const source = ctx.createBufferSource(),
        lp = ctx.createBiquadFilter()
      source.buffer = noise
      source.loop = true
      lp.frequency.setValueAtTime(kind === 'air' ? 145 : 1900, t)
      lp.frequency.exponentialRampToValueAtTime(kind === 'air' ? 1280 : 80, t + duration * 0.8)
      source.connect(lp).connect(vol)
      source.start(t)
      source.stop(t + duration)
    }
    const tone = ctx.createOscillator()
    tone.frequency.setValueAtTime(boom ? 123 : kind === 'warn' ? 632 : 388, t)
    tone.frequency.exponentialRampToValueAtTime(
      boom ? 38 : kind === 'warn' ? 386 : 786,
      t + duration * 0.74
    )
    tone.connect(vol)
    tone.start(t)
    tone.stop(t + duration)
  }
  return { play, sync, close: () => ctx?.close().catch(() => {}) }
}
