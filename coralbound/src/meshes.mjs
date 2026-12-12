import * as T from 'three'
import { scenery, schools, random, terrain, sin, cos, hypot, tau } from './world.mjs'
import models from 'glbs'

const lib = {},
  mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
for (const str of models) {
  const bin = Uint8Array.from(atob(str), (s) => s.charCodeAt(0)).buffer
  const len = new Uint32Array(bin, 12, 1)[0],
    g = JSON.parse(new TextDecoder().decode(new Uint8Array(bin, 20, len)))
  function read(id) {
    const a = g.accessors[id],
      b = g.bufferViews[a.bufferView],
      type = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[a.componentType]
    return new type(
      bin,
      len + 28 + (b.byteOffset || 0) + (a.byteOffset || 0),
      a.count * (a.type === 'VEC3' ? 3 : 1),
    )
  }
  for (const node of g.nodes) {
    const geo = new T.BufferGeometry(),
      pos = [],
      color = [],
      norm = [],
      idx = []
    for (const p of g.meshes[node.mesh].primitives) {
      const points = read(p.attributes.POSITION),
        n = read(p.attributes.NORMAL)
      const rgb = g.materials[p.material].pbrMetallicRoughness.baseColorFactor || [1, 1, 1, 1],
        base = pos.length / 3
      for (let i of read(p.indices)) idx.push(i + base)
      for (let i = 0; i < points.length; i++) {
        pos.push(points[i])
        norm.push(n[i])
        color.push(rgb[i % 3])
      }
    }
    for (let [key, list] of Object.entries({ position: pos, normal: norm, color }))
      geo.setAttribute(key, new T.Float32BufferAttribute(list, 3))
    geo.setIndex(idx)
    lib[node.name] = { geo, offset: new T.Vector3(...(node.translation || [0, 0, 0])) }
  }
}
export function mesh(name, m = mat) {
  const obj = new T.Mesh(lib[name].geo, m)
  obj.position.copy(lib[name].offset)
  obj.castShadow = obj.receiveShadow = true
  obj.name = name
  return obj
}
const phase = { value: 0 }
function deformed(code) {
  const material = mat.clone()
  material.customProgramCacheKey = () => code
  material.onBeforeCompile = (shader) => {
    shader.uniforms.phase = phase
    shader.vertexShader =
      'uniform float phase;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + code)
  }
  return material
}
const frondMat = deformed(`
#ifdef USE_INSTANCING
 float sway=phase*1.31+dot(instanceMatrix[3].xz,vec2(.37,.23))+position.x*.78+position.z*.72;
 transformed.x+=sin(sway)*smoothstep(0.,8.,position.y)*.115;
 transformed.y+=cos(sway)*length(position.xz)*.029;
#endif
`)
const waterPlant = deformed('transformed.x+=sin(phase*1.38+position.y*1.7)*position.y*.103;')
export function populate(scene) {
  let groups = {},
    dummy = new T.Object3D(),
    referred = [],
    above = []
  for (let a of scenery) {
    const region = a.y < -1.5 ? 'sea' : 'land'
    ;(groups[region + a.name + (region === 'sea' ? Math.floor(a.x / 30) + '/' + Math.floor(a.z / 30) : '')] ??=
      []).push(a)
  }
  for (let [key, instances] of Object.entries(groups)) {
    const name = instances[0].name
    const obj = new T.InstancedMesh(
      lib[name].geo,
      name === 'Kelp' ? waterPlant : ['Banana', 'Palm', 'PalmTall', 'Fern'].includes(name) ? frondMat : mat,
      instances.length,
    )
    instances.forEach(({ x, y, z, s, r, tilt }, i) => {
      dummy.position.set(x, y, z)
      dummy.rotation.set(0, r, tilt, 'YXZ')
      dummy.scale.setScalar(s)
      dummy.updateMatrix()
      obj.setMatrixAt(i, dummy.matrix)
    })
    const sea = key.startsWith('sea')
    obj.castShadow = !sea && !['Grass', 'Pebbles', 'Flower', 'Starfish'].includes(name)
    obj.receiveShadow = true
    scene.add(obj)
    if (sea) {
      obj.computeBoundingSphere()
      referred.push(obj)
    } else above.push(obj)
  }
  return (p, under, time) => {
    phase.value = time
    for (let o of above) o.visible = !under
    for (let o of referred)
      o.visible =
        under &&
        Math.hypot(p.x - o.boundingSphere.center.x, p.z - o.boundingSphere.center.z) < o.boundingSphere.radius + 28
  }
}
export function createHero(scene, cam) {
  const base = new T.Group(),
    pivot = new T.Group(),
    j = {}
  base.add(pivot)
  scene.add(base)
  pivot.position.y = 0.877
  for (let id of ['Chest', 'Head', 'ArmL', 'ArmR', 'ForearmL', 'ForearmR', 'ThighL', 'ThighR', 'ShinL', 'ShinR']) {
    const part = (j[id] = mesh(id))
    let parent =
      id === 'Head' || id.startsWith('Arm')
        ? 'Chest'
        : id.startsWith('Forearm')
          ? 'Arm' + id.at(-1)
          : id.startsWith('Shin')
            ? 'Thigh' + id.at(-1)
            : null
    if (parent) {
      part.position.sub(lib[parent].offset)
      j[parent].add(part)
    } else {
      part.position.y -= 0.877
      pivot.add(part)
    }
  }
  // Wearables use the same bind pose as the explorer.
  const gear = [
    ['Mask', 'Head'],
    ['FlipperL', 'ShinL'],
    ['FlipperR', 'ShinR'],
  ].map(([name, joint]) => {
    const o = mesh(name)
    o.position.sub(lib[joint].offset)
    j[joint].add(o)
    return o
  })
  const hands = ['L', 'R'].map((side) => {
    const hand = mesh('Forearm' + side)
    hand.castShadow = hand.receiveShadow = false
    cam.add(hand)
    return hand
  })
  const magic = mesh('BubbleShell'),
    held = mesh('BubbleShell')
  magic.position.set(0.025, -0.31, -0.058)
  magic.rotation.x = 1.2
  j.ForearmR.add(magic)
  held.castShadow = held.receiveShadow = false
  cam.add(held)
  let stride = 0,
    speed = 0,
    swim = 0
  return (p, dt, t, moving, running, grab, view, equipped, pose, bob = 0, throwTime = 0) => {
    magic.visible = p.under && equipped
    held.visible = magic.visible && view !== 'third'
    if (held.visible) {
      const spread = Math.min(1.65, cam.aspect)
      held.position.set(
        0.255 * spread,
        -0.307 + sin(t * 2.4 + 1) * 0.009 + 0.036 * throwTime,
        -0.306 + 0.05 * throwTime,
      )
      held.rotation.set(0.12 + 0.2 * throwTime, 0.19 * spread, -0.12, 'YXZ')
      held.scale.setScalar(Math.min(0.94, 0.4 + 0.5 * spread))
    }
    base.visible = view === 'third'
    for (let wearable of gear) wearable.visible = equipped && p.swimming
    for (let hand of hands) hand.visible = view === 'mask'
    speed = T.MathUtils.damp(speed, moving ? 1 : 0, 11, dt)
    swim = T.MathUtils.damp(swim, p.swimming ? 1 : 0, 8, dt)
    stride += dt * (p.swimming ? 3.8 : running ? 11 : 8) * (0.4 + 0.6 * speed)
    let bounce = Math.sin(stride),
      walk = speed * (1 - swim),
      reach = Math.sin(grab * Math.PI)
    if (view === 'mask') {
      const spread = Math.min(1.65, cam.aspect),
        swipe = sin(stride) * speed
      for (let i = 0; i < 2; i++) {
        const hand = hands[i],
          sign = i === 0 ? -1 : 1
        const extend = reach * (i === 1 ? 1 : 0.12)
        hand.scale.setScalar(Math.min(1, cam.aspect + 0.3))
        hand.position.set(
          sign * spread * (0.292 + 0.041 * swipe - 0.062 * extend),
          -0.391 + sin(t * 2.4 + i) * 0.009 + 0.084 * extend,
          -0.19 - 0.038 * cos(stride) * speed,
        )
        hand.rotation.set(
          1.895 + 0.14 * swipe + 0.13 * extend,
          sign * (0.256 * spread - 0.14 * swipe + 0.28 * extend),
          0.076 * sign,
          'YXZ',
        )
      }
    }
    base.position.set(p.x, p.y - 0.877 + bob, p.z)
    base.rotation.set(pose?.x || 0, -p.facing, pose?.z || 0, 'YXZ')
    pivot.position.y = 0.877 + Math.abs(bounce) * walk * 0.072 + sin(t * 2.7) * 0.014 + swim * 0.055 * sin(t * 3.6)
    pivot.rotation.x = -swim * (p.under ? 1.32 : 1.09) - 0.09 * walk - reach * 0.53
    j.Chest.rotation.y = -0.15 * bounce * walk
    j.Head.rotation.set(0.045 * sin(t * 2) + 0.65 * swim, 0.08 * sin(t * 1.38), 0)
    for (let [side, s] of [
      ['L', 1],
      ['R', -1],
    ]) {
      j['Thigh' + side].rotation.x = bounce * s * (0.69 * walk + 0.35 * swim)
      j['Shin' + side].rotation.x = -Math.max(0, s * cos(stride)) * (0.97 * walk + 0.36 * swim) - 0.065
      j['Arm' + side].rotation.set(
        -s * bounce * 0.55 * walk + swim * (1.15 + cos(stride) * 1.28) + reach * 1.16,
        0,
        -s * (0.038 + 0.023 * sin(t * 2) + (0.9 + 0.52 * sin(stride)) * swim),
      )
      if (side === 'R' && !p.swimming) j.ArmR.rotation.x += Math.sin(throwTime * Math.PI) * 1.7
      j['Forearm' + side].rotation.x = 0.105 + walk * 0.42 + 0.33 * swim + reach * 0.4
    }
  }
}
export function marine(scene) {
  const rng = random(9718),
    fish = []
  const finMat = deformed(`
 float wave=sin(phase*3.4+modelMatrix[3].x*.31+position.z*position.z*1.4);
 float wing=max(abs(position.z)-.345,0.);
 transformed.y+=wing*wave*.54;
 transformed.z-=sign(position.z)*wing*abs(wave)*.112;`)
  const fishMat = deformed(`
 float tail=max(0.,-position.x-.06);
 transformed.z+=tail*sin(phase*8.8+modelMatrix[3].x*.72+position.x*4.7)*.33;`)
  for (let { name, x, z, n } of schools) {
    for (let i = 0; i < n; i++) {
      const body = mesh(
        name,
        name === 'Manta' || name === 'Turtle' ? finMat : name === 'Jellyfish' ? mat : fishMat,
      )
      scene.add(body)
      body.castShadow = false
      body.visible = false
      fish.push({
        body,
        name,
        x: x + rng(-1.45, 1.45),
        z: z + rng(-1.45, 1.45),
        y: rng(0.26, 0.83),
        s: rng(0.74, 1.16),
        a: rng(-0.5, 0.5),
        w: rng(0.38, 0.57),
        r: n === 1 ? 3.6 : 1.85,
      })
    }
  }
  const breath = new T.Group()
  scene.add(breath)
  const shell = new T.SphereGeometry(1, 12, 8)
  const glint = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
 varying float edge;
 void main(){vec4 mv=modelViewMatrix*vec4(position,1.);edge=1.-abs(dot(normalize(-mv.xyz),normalize(normalMatrix*normal)));gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `varying float edge;void main(){gl_FragColor=vec4(.75,.98,1.,.055+.76*edge*edge);}`,
  })
  for (let i = 0; i < 15; i++) breath.add(new T.Mesh(shell, glint))
  const bubbles = new T.Points(
    new T.BufferGeometry(),
    new T.PointsMaterial({ color: 0xc5ffff, size: 0.046, transparent: true, opacity: 0.57, depthWrite: false }),
  )
  const pts = Array.from({ length: 1350 }, () => rng(-13, 13))
  bubbles.geometry.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  scene.add(bubbles)
  return (p, t) => {
    bubbles.visible = breath.visible = p.under
    if (p.under)
      for (let i = 0; i < 15; i++) {
        const b = breath.children[i],
          h = (t * 1.34 + i * 0.37) % 4.6
        b.scale.setScalar(0.012 + 0.022 * (0.5 + 0.5 * sin(6 * i)) + 0.005 * h)
        b.position.set(
          p.x + sin(i * 9.43) * 0.44 + 0.17 * sin(h * 2 + i) - sin(p.facing) * 0.49,
          p.y + 0.24 + h,
          p.z + 0.19 * cos(h * 3 + i) + cos(p.facing) * 0.49,
        )
        b.visible = b.position.y < -0.065
      }
    if (p.under) bubbles.position.set(p.x, p.y + sin(t * 0.36) * 0.7, p.z)
    for (let f of fish) {
      let { body, name, x, z, y, s, a, w, r } = f
      if (!p.under || hypot(p.x - x, p.z - z) > 28) {
        body.visible = false
        continue
      }
      if (f.boundUntil > t) {
        f.frozenAt ??= t
      } else if (f.frozenAt !== undefined) {
        f.a -= (f.boundUntil - f.frozenAt) * w
        a = f.a
        delete f.frozenAt
      }
      let ang = (f.frozenAt ?? t) * w + a,
        xx = x + r * sin(ang),
        zz = z + r * cos(ang) * 0.78,
        bottom = terrain(xx, zz)
      if (bottom > -1.7) {
        body.visible = false
        continue
      }
      body.visible = hypot(p.x - xx, p.z - zz) > 0.58
      body.position.set(xx, bottom * y - 0.31 + sin(t * 1.75 + a) * 0.21, zz)
      body.rotation.set(0, Math.atan2(0.78 * sin(ang), cos(ang)) + 0.136 * sin(t * 6 + x), 0.07 * cos(ang * 4))
      body.scale.set(s, s * (name === 'Jellyfish' ? 1 + 0.18 * sin(3 * t) : 1), s * (1 + 0.07 * cos(t * 5 + x)))
    }
    return fish
  }
}
