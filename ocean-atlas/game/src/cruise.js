import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { createSea, swell } from './battle-sea.js'

const { sin, cos, PI } = Math
const clamp = T.MathUtils.clamp,
  mix = T.MathUtils.lerp

function release(root) {
  const dispose = new Set()
  root.traverse((o) => {
    if (o.isInstancedMesh) dispose.add(o)
    if (o.geometry) dispose.add(o.geometry)
    if (o.material)
      for (const m of [o.material].flat()) {
        dispose.add(m)
        for (const t of Object.values(m)) if (t?.isTexture) dispose.add(t)
      }
  })
  for (const r of dispose) r.dispose()
}

// Two separate joints per wing let the primaries trail behind each downstroke.
function seabirds(scene) {
  const white = new T.MeshLambertMaterial({ color: 0xfffbef, side: T.DoubleSide })
  const gray = new T.MeshLambertMaterial({ color: 0xb4c1ca, side: T.DoubleSide })
  const ink = new T.MeshLambertMaterial({ color: 0x193043, side: T.DoubleSide })
  const beak = new T.MeshLambertMaterial({ color: 0xe9ab53 })
  const sphere = new T.SphereGeometry(1, 8, 6)
  const wing = (...points) => {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    g.setIndex(points.length === 12 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2])
    g.computeVertexNormals()
    return g
  }
  const inner = wing(-0.14, 0, 0, 0.12, 0, 0, 0.18, 0.085, 0.39, -0.08, 0.085, 0.39)
  const outer = wing(-0.08, 0, 0, 0.18, 0, 0, 0.028, -0.015, 0.26, -0.18, -0.015, 0.26)
  const tip = wing(-0.18, -0.015, 0.26, 0.028, -0.015, 0.26, -0.238, -0.035, 0.465)
  const tail = wing(-0.11, 0, 0.045, -0.11, 0, -0.045, -0.36, 0.02, -0.125, -0.36, 0.02, 0.125)
  const birds = Array.from({ length: 10 }, (_, i) => {
    const body = new T.Group(),
      joints = []
    const shape = (x, y, dx, dy, dz, mat) => {
      const m = new T.Mesh(sphere, mat)
      m.scale.set(dx, dy, dz)
      m.position.set(x, y, 0)
      body.add(m)
    }
    shape(0, 0, 0.225, 0.069, 0.074, white)
    shape(0.168, 0.035, 0.082, 0.069, 0.064, white)
    shape(0.252, 0.036, 0.071, 0.022, 0.027, beak)
    body.add(new T.Mesh(tail, white))
    for (const side of [-1, 1]) {
      const arm = new T.Group(),
        end = new T.Group()
      arm.scale.z = side
      arm.add(new T.Mesh(inner, white))
      end.position.set(0, 0.085, 0.39)
      end.add(new T.Mesh(outer, gray), new T.Mesh(tip, ink))
      arm.add(end)
      body.add(arm)
      joints.push({ arm, end })
    }
    body.scale.setScalar(0.69 + 0.11 * sin(i * 42))
    body.traverse((o) => o.layers.enable(1))
    scene.add(body)
    return { body, joints }
  })
  return (t, x, z, h) => {
    birds.forEach(({ body, joints }, i) => {
      const near = i < 4
      const phase = t * (near ? 0.153 : 0.11) + (near ? 0.52 : 2.72) + i * 0.116
      const r = near ? 10 + i * 0.8 : 19 + i * 0.66
      const cx = r * sin(phase),
        cz = -r * cos(phase)
      body.position.set(
        x + cx,
        Math.max(
          2.5,
          h + (near ? 1.62 : 2.73) + 0.78 * sin(i * 2.5 + t * 0.72) + 1.17 * sin(phase * 2.9)
        ),
        z + cz - 7.5
      )
      body.rotation.order = 'YXZ'
      body.rotation.y = -phase
      body.rotation.z = 0.1 * cos(i * 2.5 + t * 0.72)
      body.rotation.x = 0.21 + 0.16 * sin(t * 0.7 + i)
      const stroke = t * 8.7 + i * 3.38,
        power = 0.13 + 0.74 * Math.max(0, sin(t * 1.7 + i * 1.24))
      for (const { arm, end } of joints) {
        arm.rotation.x = -0.14 + power * 0.61 * sin(stroke)
        end.rotation.x = 0.19 + power * 0.69 * sin(stroke - 0.94)
      }
    })
  }
}

function bowSpray(scene, amount) {
  const count = amount * 150
  const g = new T.BufferGeometry()
  const xyz = new T.BufferAttribute(new Float32Array(count * 3), 3).setUsage(T.DynamicDrawUsage)
  const radii = new T.BufferAttribute(new Float32Array(count), 1).setUsage(T.DynamicDrawUsage)
  g.setAttribute('position', xyz)
  g.setAttribute('radius', radii)
  const mat = new T.ShaderMaterial({
    uniforms: { h: { value: 800 } },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform float h;
      attribute float radius;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        gl_PointSize=clamp(radius*h/max(.1,-p.z),1.,120.);
      }
    `,
    fragmentShader: `
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        float a=max(0.,1.-dot(p,p));
        gl_FragColor=vec4(.86,.977,1.,a*a*.37);
      }
    `,
  })
  const points = new T.Points(g, mat)
  points.frustumCulled = false
  points.renderOrder = 3
  scene.add(points)
  const rnd = (n) => Math.abs(sin(n * 31.787) * 131.61) % 1
  return (team, t, height) => {
    mat.uniforms.h.value = height
    let n = 0
    for (const { model } of team) {
      if (!model) continue
      const a = model.rotation.y,
        c = cos(a),
        s = sin(a)
      const { x, y, z } = model.position
      for (let i = 0; i < 150; i++) {
        const age = (rnd(i) + t * (1.12 + 0.66 * rnd(i + 21))) % 1
        const dx = 4.96 - (1.54 + 2.83 * rnd(i + 6)) * age
        const dz = (0.13 + 0.41 * rnd(i + 8) + age * (1.12 + 0.64 * rnd(i + 37))) * (i % 2 ? 1 : -1)
        const py = y + 0.02 + age * (1 - age) * (1.04 * rnd(i + 10) + 0.16)
        xyz.setXYZ(n, x + c * dx + s * dz, py, z - s * dx + c * dz)
        radii.setX(n, (0.072 + 0.34 * rnd(i + 74)) * sin(age * PI))
        n++
      }
    }
    xyz.needsUpdate = true
    radii.needsUpdate = true
    g.setDrawRange(0, n)
  }
}

export function createCruise(renderer, ships) {
  const saved = {
    tone: renderer.toneMapping,
    exposure: renderer.toneMappingExposure,
    auto: renderer.autoClear,
    target: renderer.getRenderTarget(),
    scissor: renderer.getScissorTest(),
  }
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.03
  renderer.autoClear = true
  renderer.setRenderTarget(null)
  renderer.setScissorTest(false)
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(42, 1, 0.1, 1100)
  const sea = createSea(scene),
    flock = seabirds(scene),
    spray = bowSpray(scene, ships.length)
  const team = ships.map(({ id }) => ({ id, model: null, wake: null }))
  let alive = true,
    t = 0,
    width = 1,
    height = 1
  let yaw = 0,
    pitch = 0,
    mag = 1,
    targetYaw = 0,
    targetPitch = 0,
    targetMag = 1
  let heightOfShip = ['junk', 'galleon', 'clipper'].includes(ships[0]?.id) ? 7.5 : 3
  const loader = new GLTFLoader()
  for (const id of new Set(team.map((o) => o.id))) {
    loader
      .loadAsync('./models/' + id + '.glb')
      .then(({ scene: model }) => {
        if (!alive) {
          release(model)
          return
        }
        if (team[0].id === id) heightOfShip = new T.Box3().setFromObject(model).max.y
        model.traverse((child) => child.layers.enable(1))
        for (const row of team)
          if (row.id === id) {
            row.model = model.clone(true)
            row.wake = sea.wake()
            scene.add(row.model)
          }
      })
      .catch((e) => console.warn('舰船模型加载失败', id, e))
  }
  const resize = () => {
    width = renderer.domElement.clientWidth || window.innerWidth
    height = renderer.domElement.clientHeight || window.innerHeight
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }
  resize()
  const rotate = (dx, dy) => {
    targetYaw -= (dx * PI) / Math.max(320, Math.min(900, width * 0.79))
    targetPitch = clamp(targetPitch + (dy * 1.93) / height, -0.45, 1.26)
  }
  const zoom = (factor) => {
    targetMag = clamp(targetMag * factor, 0.45, 2.4)
  }
  const draw = (dt) => {
    if (!alive) return
    const step = clamp(dt || 0, 0, 0.12)
    t += step
    // Leave orbit and zoom responsive while the voyage clock is paused.
    const damping = 1 - Math.exp(-(step || 1 / 60) * 10.5)
    yaw = mix(yaw, targetYaw, damping)
    pitch = mix(pitch, targetPitch, damping)
    mag = mix(mag, targetMag, damping)
    const group = team.length > 1,
      portrait = camera.aspect < 0.94
    const sail = clamp((heightOfShip - 3) * 0.2, 0, 1)
    const travel = 53 * Math.tanh(0.035 * t) - 19
    const x = travel * 0.82,
      z = travel * 0.572
    // Stagger the formation in deeper water on a portrait display.
    const wide = clamp((camera.aspect - 0.6) / 0.9, 0, 1)
    const compact = [
      [0, 0],
      [-3.8, -22],
      [4.3, -24],
      [-0.6, -51],
    ]
    const spread = [
      [0, 0],
      [-12.9, -14],
      [11.88, -13],
      [23.8, -34],
    ]
    team.forEach(({ model, wake }, i) => {
      if (!model) return
      const [sx, sz] = (compact[i] || compact[0]).map((v, j) => mix(v, spread[i]?.[j] || 0, wide))
      const px = x + sx + 0.13 * sin(0.43 * t + i),
        pz = z + sz + 0.21 * sin(0.46 * t + i)
      const direction = -0.59 + 0.032 * sin(t * 0.72 + i)
      const roll = 0.035 * sin(t * 1.36 + i) + 0.011 * sin(t * 2.4)
      const tilt = (swell(px + 1.64, pz + 1.11, t) - swell(px - 1.64, pz - 1.11, t)) * 0.156
      model.position.set(px, swell(px, pz, t) * 0.76 - 0.021, pz)
      model.rotation.set(roll, direction, tilt, 'YXZ')
      wake.position.set(px, 0, pz)
      wake.rotation.y = direction
    })
    const horizontal =
      (group ? -0.075 * wide : portrait ? -0.047 : -0.075) +
      yaw +
      sin(t * 0.171) * (group ? mix(0.023, 0.073, wide) : portrait ? 0.127 : 0.25)
    const focus = heightOfShip * 0.42 + (group ? 0.14 : 0.08)
    const elevation = clamp(
      (group ? mix(0.408, 0.202, wide) : mix(0.232, 0.155, sail)) + pitch,
      0.015,
      1.32
    )
    const base = Math.max(group ? 18.7 : mix(13.35, 17.6, sail), (group ? 18.1 : 15.45) / camera.aspect)
    const distance = base / mag
    const flat = distance * cos(elevation)
    const cx = x + (group || portrait ? 0 : 0.52),
      cz = z - (group ? 1.25 : 0)
    const cy = focus + distance * sin(elevation) + 0.097 * sin(t * 0.91)
    camera.position.set(cx + flat * sin(horizontal), cy, cz + flat * cos(horizontal))
    camera.lookAt(cx, focus, cz)
    camera.updateMatrixWorld()
    sea.update(t)
    flock(t, x, z, focus + base * 0.16)
    spray(team, t, renderer.domElement.height)
    sea.reflect(renderer, camera)
    renderer.render(scene, camera)
  }
  const dispose = () => {
    if (!alive) return
    alive = false
    sea.dispose()
    release(scene)
    renderer.toneMapping = saved.tone
    renderer.toneMappingExposure = saved.exposure
    renderer.autoClear = saved.auto
    renderer.setRenderTarget(saved.target)
    renderer.setScissorTest(saved.scissor)
  }
  return { draw, rotate, zoom, resize, dispose }
}
