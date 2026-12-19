/**
 * Starfall II — six schools of spirit magic.
 * Each mesh in blender/impact.blend uses UV.x for heat and UV.y for coverage.
 * The instances share a mesh, a single shader and 4 palette stops per school.
 * Instance RGB carries the palette index, opacity and time, not a color tint.
 */
import * as T from 'three'
import { HEROES } from './data.js'

const schools = ['sun', 'frost', 'storm', 'jade', 'moon', 'ember']
const secondary = new Set(['flare', 'mandala', 'ribbons', 'comets', 'wake', 'burst'])
const byColor = new Map(schools.map((id, i) => [HEROES[id].color.toLowerCase(), i]))
// sRGB stops, in display space. All radiance, including the translucent falloff,
// is in the authored meshes. There is no post-process dependency.
const ramps = [
  0x3a0811, 0xc41102, 0xff6408, 0xffdf59, 0x091950, 0x0b58d1, 0x11dcff, 0xb4faff, 0x1b0638, 0x4611b2,
  0x9730ff, 0xea9aff, 0x062326, 0x006755, 0x1edc99, 0xc5fa67, 0x20052f, 0x7018b5, 0xfe2494, 0xff9ada,
  0x43100e, 0xe23704, 0xff9117, 0xffed85,
].map((n) => new T.Color(n).convertLinearToSRGB())
const vs = `
  uniform vec3 stops[24];
  uniform float anim;
  varying vec4 radiance;
  uniform vec3 focus;
  varying vec2 offsetFromHero;
  void main() {
    float t = instanceColor.z;
    float pulse = sin(position.y*9.23 + position.x*5.61 - t*18.7);
    vec3 p = position;
    if(anim == 1.) {
      // Flame tongues stream outward at different rates.
      p.xz *= 1. + .067*p.y*pulse;
      p.y *= 1. + .22*sin(t*23.+position.x*17.+position.z*11.);
    }
    if(anim == 2.) {
      // The arc forks jump every few frames, but stay rooted to the impact.
      float jump = floor(t*12.);
      p.xz += sin(vec2(51.7,27.3)*position.y + jump*vec2(27.8,71.3)) * min(.034,p.y*.131);
    }
    if(anim == 3.) {
      p.y += max(0.,p.y)*.19*sin(t*7.38+position.x*11.32);
    }
    float h = clamp(uv.x + .046*pulse*smoothstep(.03,.44,uv.x),0.,1.);
    int i = 4*int(instanceColor.x+.05);
    float k = h*4.;
    vec3 color = mix(stops[i],stops[i+1],clamp(k,0.,1.));
    color = mix(color,stops[i+2],clamp(k-1.,0.,1.));
    color = mix(color,stops[i+3],clamp(k-2.,0.,1.));
    color = mix(color,vec3(1.),clamp(k-3.,0.,1.));
    float a = clamp(uv.y*instanceColor.y,0.,1.);
    // High heat is emissive, lower values paint a dark, legible silhouette.
    radiance = vec4(color*(1.+.12*h)*a,a*(1.-.41*h));
    gl_Position = projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);
    vec4 center = projectionMatrix*viewMatrix*vec4(focus,1.);
    offsetFromHero = (gl_Position.xy/max(gl_Position.w,.01)-center.xy/max(center.w,.01))
      *max(center.w,.01)/vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
  }
`
const fs = `
  varying vec4 radiance;
  varying vec2 offsetFromHero;
  void main(){
    // Keep the local character readable through overlapping particle sheets.
    float heroMask = smoothstep(.26,1.12,length(offsetFromHero));
    gl_FragColor = radiance*(.264+.736*heroMask);
  }
`

const range = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const sat = (v) => Math.max(0, Math.min(1, v))
const out = (v) => 1 - (1 - sat(v)) ** 3
const heading = (a, b) => Math.atan2(b.x - a.x, b.z - a.z)
const sequence = [
  'rift',
  'seal',
  'snow',
  'shock',
  'ribbons',
  'lotus',
  'wake',
  'basalt',
  'frost',
  'ignition',
  'bolt',
  'mandala',
  'arrow',
  'shell',
  'blade',
  'comets',
  'cut',
  'burst',
  'flare',
]
const V = T.Vector3
const SIZE = 44

export class Impact {
  constructor(world, models) {
    this.world = world
    this.models = models
    this.batches = new Map()
    this.list = []
    this.serial = 0
    this.anchor = new V()
    this.tmp = new T.Object3D()
    this.tmp.rotation.order = 'YXZ'
    this.target = new V()
    this.focus = new V()
    this.exposure = 1
    this.ready = false
  }
  clear() {
    for (let batch of this.batches.values()) {
      this.world.remove(batch)
      batch.material.dispose()
      batch.dispose()
    }
    this.batches.clear()
    this.list.length = 0
    this.exposure = 1
    this.ready = false
  }
  batch(kind) {
    if (this.batches.has(kind)) return this.batches.get(kind)
    let src = this.models['impact-' + kind]?.scene.getObjectByProperty('isMesh', true)
    if (!src) return null
    const material = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
      blendEquation: T.AddEquation,
      uniforms: {
        stops: { value: ramps },
        focus: { value: this.focus },
        anim: { value: { ignition: 1, bolt: 2, snow: 3, lotus: 3 }[kind] || 0 },
      },
      vertexShader: vs,
      fragmentShader: fs,
    })
    material.forceSinglePass = true
    const group = new T.InstancedMesh(src.geometry, material, SIZE)
    group.name = 'impact-' + kind
    group.count = 0
    group.frustumCulled = false
    group.renderOrder = 35 + sequence.indexOf(kind)
    group.instanceMatrix.setUsage(T.DynamicDrawUsage)
    group.instanceColor = new T.InstancedBufferAttribute(new Float32Array(SIZE * 3), 3)
    group.instanceColor.setUsage(T.DynamicDrawUsage)
    this.world.add(group)
    this.batches.set(kind, group)
    return group
  }
  add(kind, p, school, size, life, opt = {}) {
    if (!p || !Number.isFinite(p.x + p.z) || this.list.length > 184) return
    const { angle = 0, y = 0.158, delay = 0, power = 1, height = size } = opt
    this.list.push({
      kind,
      school,
      size,
      life,
      age: -delay,
      power,
      height,
      angle,
      x: p.x,
      z: p.z,
      y,
      opt,
      seed: (++this.serial * 2.399963) % 6.283185,
    })
  }
  flare(p, k, r = 1, y = 1, strength = 1, delay = 0) {
    this.add('flare', p, k, r, 0.238, { y, power: strength, delay })
  }
  smash(p, k, r, level = 1) {
    this.add('rift', p, k, r, 0.897, { power: 0.86 * level, angle: this.serial * 2.39 })
    this.add('shock', p, k, r * 1.07, 0.571, { power: level, y: 0.217 })
    this.add('burst', p, k, r * 0.94, 0.593, { y: 0.594, power: level, angle: this.serial })
    this.flare(p, k, r * 0.76, 0.71, 0.97 * level)
  }
  event(e, m) {
    if (!e || !m) return
    const p = e.type === 'fx' ? e : e.b || e.u || e.a || e.p
    const anchor = this.ready ? this.anchor : m.me
    if (!p || !anchor || Math.abs(p.x - anchor.x) > 31 || Math.abs(p.z - anchor.z) > 25) return
    // Match events also arrive through network snapshots; prefer ids to references.
    const local = (u) => u && m.me && u.id === m.me.id
    if (e.type === 'damage') {
      let k = schools.indexOf(e.a?.kind)
      if (k < 0) k = e.a?.team === 1 ? 0 : 1
      const level = e.crit || e.amt >= 350
      const r = (level ? 1.81 : e.skill ? 1.253 : 1.084) * (p.creep ? 0.71 : 1)
      const y = (p.top || 2.6) * 0.446
      if (!local(e.a) && !local(p) && !level) return
      this.add('burst', p, k, r, 0.318, { y, angle: e.a ? heading(e.a, p) : 0, power: level ? 1 : 0.839 })
      if (!p.creep || level) this.flare(p, k, r * 0.887, y, level ? 0.94 : 0.636)
      return
    }
    if (e.type === 'death') {
      if (!p.hero && !p.boss && !p.structure) return
      const k = p.team === 0 ? 1 : p.team === 1 ? 0 : 5
      const r = p.structure || p.boss ? 3.1 : 1.968
      this.smash(p, k, r, 0.93)
      this.add('ribbons', p, k, r, 0.939, { height: 4.7, power: 0.922 })
      this.add('burst', p, k, r * 0.86, 0.87, { y: (p.top || 2.4) * 0.612, delay: 0.09, power: 0.83 })
      return
    }
    if (e.type === 'cast') {
      const k = schools.indexOf(p.kind)
      if (k < 0) return
      const ult = e.i === 2
      if (ult || local(p)) {
        this.add('ribbons', p, k, ult ? 2.08 : 1.44, ult ? 0.76 : 0.389, {
          height: ult ? 3.68 : 2.03,
          power: ult ? 0.911 : 0.652,
        })
        this.flare(p, k, ult ? 1.46 : 0.83, 1.387, ult ? 0.76 : 0.514)
      }

      return
    }
    if (e.type === 'level' && local(p)) {
      this.add('mandala', p, 5, 1.77, 1.14, { y: 1.79 })
      this.add('ribbons', p, 5, 2.15, 0.93, { height: 3.873 })
      return
    }
    if (e.type !== 'fx') return
    const k = byColor.get(e.color?.toLowerCase?.())
    if (k === undefined) return
    const { r, angle = 0, duration: life, kind, y = 1 } = e
    const target = e.target || e.end
    if (kind === 'ring') {
      if (r < 3.7) {
        if (k === 1 && r === 3) {
          this.add('snow', p, k, r * 0.88, 0.819, { height: 1.982, power: 0.873 })
          this.add('shock', p, k, r, 0.71, { power: 0.739 })
        } else if (k === 5 && life > 2) {
          this.add('rift', p, k, r * 0.937, life, { power: 0.818, angle })
        }
        return
      }
      const ultimate = (k === 0 && r >= 4.85) || life > 1.56 || (k === 3 && r >= 5 && life >= 0.99)
      this.add('seal', p, k, r, ultimate ? Math.max(1.2, life) : life, {
        angle,
        power: ultimate ? 0.831 : 0.674,
      })
      if (k === 0 && r >= 4.85) {
        // A 390 ms descent lines up with the delayed damage tick.
        this.add('blade', p, k, 1.025, 1.237, { y: 0.033 })
        this.add('mandala', p, k, 1.643, 0.666, { y: 3.169 })
      } else if (k === 1) {
        this.add('snow', p, k, r * 0.951, life, { height: 3.967, power: 0.826 })
        this.add('ribbons', p, k, r, life, { height: 3.36, power: 0.774 })
      } else if (k === 2) {
        this.add('mandala', p, k, r * 0.68, life, { y: ultimate ? 4.97 : 2.97, power: 0.788 })
        this.add('ribbons', p, k, r * 0.98, life, { height: ultimate ? 4.97 : 2.71, power: 0.77 })
      } else if (k === 4) {
        this.add('lotus', p, k, r, life, { height: 2.4 })
      } else if (k === 5) {
        this.add('mandala', p, k, r * 0.568, life, { y: 2.88, power: 0.684 })
      } else {
        this.add('shock', p, k, r, 0.636, { power: 0.887 })
        if (k === 3 && life < 0.99) {
          this.add('mandala', p, k, 1.828, 0.98, { y: 1.437, power: 0.633 })
          this.add('ribbons', p, k, r * 0.876, 0.937, { height: 3.22, power: 0.833 })
        }
      }
    } else if (kind === 'pillar') {
      if (k === 0 && e.height > 9) {
        this.smash(p, k, r)
        this.add('ignition', p, k, r, 0.991, { height: 3.891 })
        this.add('shock', p, k, r * 1.032, 0.718, { delay: 0.161, y: 0.249, power: 0.736 })
      } else if (k === 5) {
        this.add('ignition', p, k, r * 0.766, 0.54, { height: e.height * 0.666, power: 0.768, angle })
      }
    } else if (kind === 'slash') {
      this.add('cut', p, k, r * 1.077, life, { y, angle, spin: e.spin })
      if (k === 4 && e.spin) {
        this.add('cut', p, k, r * 0.946, life * 0.937, {
          y: y + 0.341,
          angle: angle - 0.531,
          spin: -e.spin,
          tilt: -0.513,
        })
        if (e.spin === 1) {
          this.flare(p, k, 1.28, 1.07, 0.848)
          const mark = { x: p.x + Math.sin(angle) * 1.4, z: p.z + Math.cos(angle) * 1.4 }
          if (!this.list.some((x) => x.kind === 'lotus' && range(x, mark) < 3)) {
            this.add('lotus', mark, k, 3.64, 1.252, { height: 2.963, power: 0.94 })
            this.add('ribbons', mark, k, 3.21, 1.014, { height: 2.328, power: 0.841 })
          }
        }
      }
    } else if (kind === 'ice') {
      if (k === 3) {
        this.smash(p, k, r)
        this.add('basalt', p, k, r, life, { height: e.height * 1.063, angle, power: 0.938 })
      } else {
        this.add('frost', p, 1, r, 0.796, { height: e.height * 1.191, angle: angle * 0.494, power: 0.927 })
        this.add('shock', p, 1, r, 0.567, { power: 0.665 })
        this.add('burst', p, 1, r * 0.63, 0.663, { y: 0.539, power: 0.789, angle })
      }
    } else if (kind === 'lightning' && target) {
      if (y >= 8) {
        this.add('bolt', target, 2, 9.321, life, { height: y, angle: 0, power: 0.99 })
        this.add('mandala', target, 2, 1.59, 0.47, { y: 1.17, power: 0.78 })
        this.add('shock', target, 2, 3.425, 0.567)
        this.flare(target, 2, 2.568, 0.73, 0.918)
      } else if (k === 2) {
        this.add('bolt', p, k, Math.min(4.12, range(p, target) * 0.94), life, { y, target, power: 0.793 })
        this.flare(target, k, 1.213, y, 0.74)
      } else {
        this.add('wake', target, k, 1.12, life + 0.064, {
          y,
          target: p,
          angle: heading(p, target),
          power: 0.969,
        })
      }
    } else if ((kind === 'arrow' || kind === 'bolt') && target) {
      const ty = e.endY ?? (target.top ? target.top * 0.39 : 0.72)
      if (kind === 'arrow' || k === 5) {
        this.add(k === 5 ? 'shell' : 'arrow', p, k, k === 5 ? r * 0.68 : r * 0.862, life, { y, target, ty })
      } else {
        this.add('wake', p, k, 0.941, life, { y, target, ty, travel: true })
      }
      if (k === 5 && r >= 2) {
        this.add('shock', target, k, 3.451, 0.554, { delay: life })
        if (r > 2)
          this.add('comets', target, k, 2.763, 0.852, {
            height: 2.974,
            angle: this.serial,
            delay: life + 0.01,
          })
        else this.add('rift', target, k, 3.29, 1.16, { power: 0.857, angle: this.serial, delay: life })
        this.flare(target, k, 2.431, 0.893, 0.877, life)
        this.add('burst', target, k, 2.327, 0.522, { delay: life, y: 0.697 })
      } else if (k === 1 && r >= 1.3) {
        this.add('burst', target, k, 0.807, 0.314, { y: 0.726, delay: life - 0.031, power: 0.659 })
      }
    }
  }
  draw(dt, m, center) {
    this.anchor.copy(center)
    this.ready = true
    for (const group of this.batches.values()) group.count = 0
    const o = this.tmp,
      v = this.target
    const me = m.me,
      hero = schools.indexOf(me.kind)
    this.focus.set(me.x, me.hp > 0 ? 1.183 : -80, me.z)
    let load = 0
    for (const f of this.list) {
      if (f.age < 0 || Math.abs(f.x - center.x) > 14 || Math.abs(f.z - center.z) > 11) continue
      load += Math.min(1.3, f.size * 0.281)
    }
    // Smoothly cap translucent overdraw in a clustered team fight.
    const targetExposure = Math.max(0.117, Math.min(1, (13 / (load + 0.01)) ** 1.429))
    this.exposure +=
      (targetExposure - this.exposure) * (1 - Math.exp(-dt * (targetExposure < this.exposure ? 22 : 8)))
    let count = 0
    for (let i = this.list.length - 1; i >= 0; i--) {
      const f = this.list[i],
        { kind, life, size: r, height: h, angle: a, opt } = f
      let t = (f.age += dt) / life
      if (t >= 1) {
        this.list.splice(i, 1)
        continue
      }
      if (t < 0 || Math.abs(f.x - center.x) > 30 || Math.abs(f.z - center.z) > 23) continue
      // At most one draw call per shape. Limit fill cost during ten-hero fights.
      if (count > 98 && life < 0.59 && kind !== 'bolt') continue
      const batch = this.batch(kind)
      if (!batch || batch.count >= SIZE) continue
      let x = r,
        y = h,
        z = r,
        alpha = sat((1 - t) * 3.839)
      let pop = out(t * 2.961)
      o.position.set(f.x, f.y, f.z)
      o.rotation.set(0, a, 0, 'YXZ')
      switch (kind) {
        case 'blade': {
          const land = sat((f.age - 0.11) / 0.28)
          const fade = sat((f.age - 0.781) / 0.456)
          o.position.y += 4.423 * (1 - land ** 3) - fade * 0.94
          o.rotation.set(-0.411, -0.08, -0.191, 'YXZ')
          x = z = r * (0.96 + 0.185 * Math.exp(-Math.abs(f.age - 0.394) * 17)) * (1 - fade * 0.771)
          y = h * (1 - fade * 0.556)
          alpha *= sat(t * 13)
          break
        }
        case 'bolt':
          if (opt.target) {
            v.set(opt.target.x, f.y, opt.target.z).sub(o.position)
            y = v.length()
            if (y < 0.012) continue
            o.rotation.set(Math.PI / 2, Math.atan2(v.x, v.z), 0, 'YXZ')
          }
          alpha *= 0.52 + 0.479 * Math.cos(t * 13.67) ** 2
          break
        case 'seal':
          x = z = r * (0.204 + 0.796 * out(t * 7.314))
          o.rotation.y = a + f.age * 0.233
          alpha *= 0.848 + 0.15 * Math.sin(f.age * 11.31)
          break
        case 'mandala':
          x = z = r * (0.397 + 0.603 * out(t * 5.241))
          o.position.y += 0.127 * Math.sin(f.age * 8.137)
          o.rotation.y = a - f.age * 1.351
          break
        case 'snow':
          x = z = r * (0.527 + 0.47 * out(t * 7.89))
          o.rotation.y = a - f.age * 0.456
          break
        case 'rift':
          x = z = r * (0.221 + 0.777 * out(t * 5.962))
          o.rotation.y = a + f.seed
          alpha *= 1 - t * 0.533
          break
        case 'shock':
          x = z = r * (0.16 + 0.84 * (1 - (1 - t) ** 2.297))
          alpha = 1 - t ** 1.351
          o.rotation.y = f.seed + t * 0.214
          break
        case 'basalt':
        case 'frost':
          y = h * (out(t * 5.29) * 1.031 - 0.975 * t ** 4)
          x = z = r * (0.934 + 0.079 * pop)
          o.position.y -= t ** 6 * 0.498
          break
        case 'cut': {
          const spin = opt.spin || 1.371
          o.rotation.set(
            opt.tilt ?? 0.191 * Math.cos(f.seed),
            a + spin * (out(t * 0.766) - 0.496),
            0.21 * Math.sin(f.seed),
            'YXZ',
          )
          x = z = r * (0.613 + 0.39 * pop)
          y = h * 0.721
          alpha *= 0.94
          break
        }
        case 'ignition':
          x = z = r * (0.5 + 0.519 * pop)
          o.rotation.y = a + t * 0.551
          y = h * Math.max(0.002, Math.sin(t ** 0.72 * Math.PI) ** 0.821)
          alpha *= 0.871
          break
        case 'comets':
          x = z = r * (0.073 + 0.927 * out(t * 0.88))
          y = h * (0.191 + 0.83 * Math.sin(t ** 0.771 * Math.PI))
          o.rotation.y = a + t * 0.291
          alpha = 1 - t ** 2.23
          break
        case 'lotus':
        case 'ribbons':
          x = z = r * (0.38 + 0.618 * out(t * 6.316))
          y = h * (0.266 + 0.741 * out(t * 3.49))
          o.rotation.y = a + f.age * (kind === 'lotus' ? 1.12 : 2.96)
          break
        case 'shell':
        case 'arrow':
        case 'wake': {
          let target = opt.target
          v.set(target.x, opt.ty ?? f.y, target.z)
          let dist = v.distanceTo(o.position)
          if (kind === 'wake' && !opt.travel) {
            o.rotation.y = a
            z = dist * 0.834
            alpha *= 1 - t
          } else {
            o.lookAt(v)
            o.position.lerp(v, t)
            z = Math.min(r, Math.max(0.016, (dist * (t + 0.039)) / (kind === 'arrow' ? 3.71 : 2.21)))
            if (kind === 'shell') o.rotation.z = t * 4.27
            alpha = sat((1 - t) * 11)
          }
          break
        }
        case 'flare':
          o.rotation.x = -0.91
          x = z = r * (0.644 + 0.616 * pop)
          y = h * (0.646 + 0.5 * pop)
          alpha = (1 - t) ** 1.456
          break
        case 'burst':
          o.rotation.y = a + f.seed
          x = y = z = r * (0.081 + 0.916 * (1 - (1 - t) ** 2.779))
          o.position.y += r * (0.186 * t - 0.283 * t * t)
          alpha = 1 - t ** 1.63
          break
      }
      o.scale.set(x, y, z)
      o.updateMatrix()
      batch.setMatrixAt(batch.count, o.matrix)
      const weight =
        f.school === hero
          ? 0.433 + 0.567 * this.exposure
          : secondary.has(kind)
            ? this.exposure
            : 0.049 + 0.951 * this.exposure
      batch.instanceColor.setXYZ(batch.count++, f.school, alpha * f.power * weight, f.age)
      count++
    }
    for (let group of this.batches.values()) {
      group.visible = group.count > 0
      if (!group.visible) continue
      group.instanceMatrix.needsUpdate = true
      group.instanceColor.needsUpdate = true
    }
  }
}
