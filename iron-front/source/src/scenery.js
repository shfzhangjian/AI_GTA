import * as T from 'three'
import { rng } from './terrain.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
const TAU = Math.PI * 2
// A tile of value noise, sampled at multiple frequencies by both cloud decks.
function cloudNoise() {
  const r = rng(332334)
  const data = Uint8Array.from({ length: 256 * 256 }, () => Math.floor(r() * 256))
  const texture = new T.DataTexture(data, 256, 256, T.RedFormat)
  texture.minFilter = T.LinearMipmapLinearFilter
  texture.magFilter = T.LinearFilter
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
}
export function windsweptSky(scene, w, sky) {
  const cold = w.m.biome === 'alpine',
    dry = w.m.biome === 'dry'
  const tick = { value: 0 },
    noise = cloudNoise()
  const mat = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: {
      tick,
      pattern: { value: noise },
      lightMap: { value: sky },
      haze: { value: scene.fog.color },
      sun: { value: V(-109, dry ? 176 : 103, -62).normalize() },
    },
    vertexShader: `
    varying vec3 ray;
    void main(){
      ray=position;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `
    varying vec3 ray;
    uniform sampler2D pattern,lightMap;
    uniform float tick;
    uniform vec3 haze,sun;
    float n(vec2 v){return texture2D(pattern,v/256.).r;}
    float cumulus(vec2 p){
      float f=n(p)*.43+n(p*2.17)*.254+n(p*4.1)*.143;
      return f+n(p*8.33)*.091+n(p*17.1)*.054+n(p*31.2)*.028;
    }
    void main(){
      vec3 d=normalize(ray);
      vec2 uv=vec2(atan(d.z,d.x)/6.283185+.57,asin(clamp(d.y,-1.,1.))/3.14159+.5);
      vec3 color=texture2D(lightMap,uv).rgb*${cold ? '1.17' : '1.34'};
      vec2 q=d.xz/(max(0.,d.y)+.095);
      float glow=max(dot(sun,d),0.);
      float sky=smoothstep(-.02,.17,d.y);
      if(d.y>-.02){
        vec2 p=q*vec2(2.25,3.18)+vec2(-.037,.011)*tick+vec2(${w.m.seed % 17}.25,82.);
        float v=cumulus(p);
        float bank=smoothstep(${dry ? '.56,.78' : cold ? '.36,.65' : '.445,.719'},v);
        float edge=clamp((v-cumulus(p+sun.xz*.175))*3.5,-.4,.4);
        vec3 vapour=mix(vec3(.41,.49,.57),vec3(1.59,1.47,1.23),clamp(.76+edge-.67*bank,0.,1.));
        color=mix(color*vec3(.74,.87,1.),vapour,bank*sky*.94);
      }
      color=mix(haze*1.23,color,smoothstep(-.09,.26,d.y));
      color+=vec3(1.0,.76,.47)*(.51*pow(glow,8.)+.95*pow(glow,96.)+8.*smoothstep(.9998,.99996,glow));
      gl_FragColor=vec4(color,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  })
  const dome = new T.Mesh(new T.SphereGeometry(830, 32, 18), mat)
  dome.name = 'High cloud deck'
  dome.frustumCulled = false
  dome.renderOrder = 7
  scene.background = null
  scene.add(dome)
  mat.addEventListener('dispose', () => noise.dispose())
  return (time, camera) => {
    dome.position.copy(camera.position)
    tick.value = time
  }
}

// These markers use the same ABC supply sites as the tactical map. They stand on
// the verge outside the carriageway and point in the direction seen from each base.
function roadSign(scene, w, index, s) {
  const p = w.paths[0],
    v = p[index],
    dir = p[index + 1]
      .clone()
      .sub(p[index - 1])
      .normalize()
      .multiplyScalar(s)
  const right = V(-dir.z, 0, dir.x),
    x = v.x - right.x * 8.18,
    z = v.z - right.z * 8.18
  if (w.coverPlots.some((c) => Math.abs(c.x - x) < c.w / 2 + 2 && Math.abs(c.z - z) < c.d / 2 + 2)) return
  const group = new T.Group()
  group.position.set(x, w.heightAt(x, z), z)
  group.rotation.y = Math.atan2(-dir.x, -dir.z)
  const plates = []
  function panel(x, y, z, a, b, c, color) {
    const g = new T.BoxGeometry(a, b, c).translate(x, y, z)
    const tint = new T.Color(color)
    const attr = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < attr.length; i += 3) tint.toArray(attr, i)
    g.setAttribute('color', new T.Float32BufferAttribute(attr, 3))
    plates.push(g)
  }
  for (const k of [-1, 1]) {
    panel(k * 1.052, 1.28, 0, 0.107, 4.59, 0.128, 0x656b66)
    for (let i = 0; i < 5; i++)
      panel(k * 1.052, 0.35 + i * 0.194, 0, 0.127, 0.184, 0.135, i % 2 ? 0x232728 : 0xe7b32e)
  }
  panel(0, 2.664, 0.118, 3.24, 1.982, 0.094, 0x454c4c)
  for (let y of [1.8, 2.71, 3.49]) panel(0, y, 0, 3.18, 0.085, 0.116, 0x74756e)
  const iron = new T.Mesh(
    mergeGeometries(plates),
    new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.41, roughness: 0.59 }),
  )
  iron.castShadow = iron.receiveShadow = true
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 464
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#23463e'
  ctx.fillRect(0, 0, 768, 464)
  ctx.fillStyle = '#db9d40'
  ctx.fillRect(5, 6, 758, 94)
  ctx.fillStyle = '#191f1c'
  ctx.font = '900 61px sans-serif'
  ctx.fillText('SECTOR   /   ' + (s === 1 ? 'SOUTH' : 'NORTH'), 33, 76)
  ctx.strokeStyle = '#c9c9b2'
  ctx.lineWidth = 9
  ctx.strokeRect(8, 8, 752, 448)
  ctx.textBaseline = 'middle'
  for (let i = 0; i < 3; i++) {
    const [a, b] = w.m.sites[i],
      vec = V(a - x, 0, b - z)
    const y = 161 + i * 113
    const angle = Math.atan2(vec.dot(right), vec.dot(dir)),
      arr = Math.round(angle / (Math.PI / 4)) * (Math.PI / 4)
    ctx.save()
    ctx.translate(72, y)
    ctx.rotate(arr)
    ctx.lineWidth = 17
    ctx.strokeStyle = '#fbf1d6'
    ctx.beginPath()
    ctx.moveTo(0, 41)
    ctx.lineTo(0, -34)
    ctx.moveTo(-34, 0)
    ctx.lineTo(0, -36)
    ctx.lineTo(34, 0)
    ctx.stroke()
    ctx.restore()
    ctx.fillStyle = '#eee7ce'
    ctx.font = 'bold 87px sans-serif'
    ctx.fillText('ABC'[i], 148, y + 3)
    ctx.font = 'bold 56px sans-serif'
    ctx.fillText('补给站', 256, y + 2)
    ctx.font = 'bold 59px monospace'
    ctx.fillText(String(Math.round(vec.length())).padStart(3, ' ') + ' m', 532, y + 1)
    if (i !== 2) {
      ctx.lineWidth = 2
      ctx.strokeStyle = '#849288'
      ctx.beginPath()
      ctx.moveTo(19, y + 56)
      ctx.lineTo(749, y + 56)
      ctx.stroke()
    }
  }
  const r = rng(w.m.seed)
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = 'rgba(24,20,12,' + r() * 0.4 + ')'
    ctx.fillRect(r() * 768, r() * 464, 1 + r() * 6, 1 + r() * 2)
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  const board = new T.Mesh(new T.PlaneGeometry(3.225, 1.961), new T.MeshStandardMaterial({ map, roughness: 0.59 }))
  board.position.set(0, 2.664, 0.169)
  board.receiveShadow = true
  group.add(iron, board)
  scene.add(group)
}

export function roadside(w, scene, high) {
  const road = w.paths[0],
    r = rng(w.m.seed * 7587)
  for (const s of [1, -1]) {
    const index = road.findIndex((p) => p.z < (43 + w.shift) * s)
    roadSign(scene, w, index, s)
  }
  const alpine = w.m.biome === 'alpine',
    sand = w.m.biome === 'dry'
  // Clumps of grass, soil chips and curled deciduous leaves. All positions are
  // sampled against the terrain and batched in a single indexed mesh.
  const pos = [],
    colors = [],
    indices = []
  const tint = new T.Color()
  function ribbon(x, y, z, tx, tz, nx, nz, h, c, fold = 0.52) {
    const start = pos.length / 3
    pos.push(
      x - nx,
      y,
      z - nz,
      x + nx,
      y,
      z + nz,
      x + tx * 0.47 + nx * 0.73,
      y + h * fold,
      z + tz * 0.47 + nz * 0.73,
      x + tx,
      y + h,
      z + tz,
      x + tx * 0.47 - nx * 0.73,
      y + h * fold,
      z + tz * 0.47 - nz * 0.73,
    )
    tint.set(c).multiplyScalar(0.68 + r() * 0.52)
    for (const k of [0.37, 0.41, 0.86, 1.16, 0.74]) colors.push(tint.r * k, tint.g * k, tint.b * k)
    for (let i = 1; i < 4; i++) indices.push(start, start + i, start + i + 1)
  }
  const palettes = alpine
    ? [0x8a7754, 0xbcb39b, 0x937b4c]
    : sand
      ? [0xb19250, 0xa87634, 0x83773c]
      : [0x7c8236, 0xb38a47, 0x737028, 0xceaa55, 0x9e9a49]
  const soil = alpine
    ? [0xb2b4bd, 0x8a8e97, 0xaeb7be]
    : sand
      ? [0xba9368, 0xaa835c, 0x96714f]
      : [0x766454, 0x746757, 0x887a63, 0x75634c]
  const autumn = [0x8e4218, 0xf99028, 0xd8791c, 0xdfaf3c, 0xad4018]
  function pick(p) {
    return p[(r() * p.length) | 0]
  }
  function pebble(x, z, l, a, c) {
    const base = pos.length / 3
    const co = Math.cos(a),
      si = Math.sin(a)
    tint.set(c).multiplyScalar(0.76 + r() * 0.48)
    for (const [u, v, h] of [
      [-0.51, 0, 0],
      [-0.26, 0.343, 0],
      [0.38, 0.26, 0],
      [0.54, -0.13, 0],
      [0, -0.38, 0],
      [-0.11, 0.046, 0.28],
    ]) {
      const px = x + l * (co * u - si * v),
        pz = z + l * (si * u + co * v)
      pos.push(px, w.surfaceAt(px, pz) + l * h - 0.005, pz)
      const k = h > 0 ? 1.11 : 0.57
      colors.push(tint.r * k, tint.g * k, tint.b * k)
    }
    for (let n = 0; n < 5; n++) indices.push(base + n, base + ((n + 1) % 5), base + 5)
  }
  const rockCount = high ? 34 : 14
  for (let i = 1; i < road.length; i++) {
    const v = road[i],
      d = road[i - 1].clone().sub(v).normalize()
    if (Math.abs(v.z) > w.half + 2) continue
    for (const side of [-1, 1]) {
      for (let k = 0; k < rockCount; k++) {
        const distance = side * (r() < 0.1 ? 1.6 + r() * 3.8 : 4.85 + r() * 2.67),
          along = r() * 5.3
        const x = v.x + d.x * along - d.z * distance,
          z = v.z + d.z * along + d.x * distance
        const y = w.surfaceAt(x, z) + 0.006,
          angle = r() * TAU,
          dx = Math.sin(angle),
          dz = Math.cos(angle)
        const leaf = !sand && !alpine && r() < 0.64
        const length = 0.063 + r() * (leaf ? 0.167 : 0.126)
        const width = length * (leaf ? 0.29 : 0.4)
        if (leaf) ribbon(x, y, z, dx * length, dz * length, -dz * width, dx * width, 0.008, pick(autumn), 1.32)
        else pebble(x, z, length, angle, pick(soil))
      }
      const groups = (high ? 13 : 5) * (sand ? 0.45 : alpine ? 0.63 : 1)
      for (let k = 0; k < groups; k++) {
        const distance = side * (5.94 + r() * 5.5),
          along = r() * 5.5
        const x = v.x + d.x * along - d.z * distance,
          z = v.z + d.z * along + d.x * distance
        if (w.coverPlots.some((c) => Math.abs(c.x - x) < c.w * 0.5 + 1.2 && Math.abs(c.z - z) < c.d * 0.5 + 1))
          continue
        const y = w.surfaceAt(x, z) - 0.035,
          h = (0.11 + r() ** 1.4 * 0.47) * (alpine ? 0.58 : 1)
        for (let j = 0; j < 11; j++) {
          const a = r() * TAU,
            dx = Math.sin(a),
            dz = Math.cos(a),
            l = (0.22 + r() * 0.76) * h
          const f = r() * 0.16,
            b = 0.007 + r() * 0.024
          ribbon(
            x + dx * f,
            y,
            z + dz * f,
            l * dx,
            l * dz,
            -dz * b,
            dx * b,
            h * (0.48 + r() * 0.54),
            pick(palettes),
            0.72,
          )
        }
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const rubble = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.98 }),
  )
  rubble.name = 'Roadside detail'
  rubble.receiveShadow = true
  scene.add(rubble)
  return (camera) => {
    rubble.visible = camera.position.y < 58
  }
}
