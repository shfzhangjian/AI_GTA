import * as T from 'three'
import { clamp, rand, smooth } from './simulation.js'

function paint(w, h, fn) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  fn(c.getContext('2d'), w, h)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
function snowTexture() {
  const random = rand(583)
  const tex = paint(512, 512, (g, w, h) => {
    const image = g.createImageData(w, h)
    for (let i = 0; i < w * h; i++) {
      const n = 249 - random() ** 3 * 18 - (i % 4 === 1 ? 9 : 0)
      image.data.set([n, n + 2, n + 5, 255], 4 * i)
    }
    g.putImageData(image, 0, 0)
    for (let i = 0; i < 3900; i++) {
      const x = random() * w,
        y = random() * h
      g.strokeStyle = i % 3 ? '#5482c20d' : '#ffffffd0'
      g.lineWidth = random() * 2.5
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(x + random() * 1.5, y + random() * 25)
      g.stroke()
    }
  })
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  return tex
}
export function makeSky(scene, tex, id) {
  tex.colorSpace = T.SRGBColorSpace
  const mat = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { mountains: { value: tex }, type: { value: id } },
    vertexShader: `varying vec3 dir;
    void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform sampler2D mountains;uniform int type; varying vec3 dir;
    void main(){
      vec3 v=normalize(dir);
      float u=asin(clamp(v.x/max(.001,length(v.xz)),-.99999,.99999));
      vec2 uv=vec2(.5+.499*sin(1.27*u),(v.y+.27)*1.66);
      vec3 col=texture2D(mountains,clamp(uv,.002,.998)).rgb;
      col=mix(col,mix(vec3(.012,.124,.54),vec3(.009,.04,.21),smoothstep(.26,.64,v.y)),smoothstep(.19,.35,v.y));
      col=mix(col,vec3(.63,.8,1.),1.-smoothstep(-.26,-.18,v.y));
      if(type==1) {
        float f=smoothstep(.05,.29,v.y);
        vec3 warm=mix(vec3(1.,.45,.2),vec3(.22,.13,.5),f);
        float l=dot(col,vec3(.25,.5,.25));
        col=mix(col*vec3(1.15,.78,.83),warm*l+warm*.25,.69);
        float sun=length(v-normalize(vec3(-.32,.079,-1.)));
        col+=vec3(1.,.52,.15)*.04/(.032+sun)+vec3(1.,.8,.65)*(1.-smoothstep(.026,.029,sun));
      }
      if(type==2) col=mix(vec3(.28,.41,.56),col*vec3(.85,.91,.98),.52);
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`,
  })
  const sky = new T.Mesh(new T.SphereGeometry(450, 48, 28), mat)
  sky.renderOrder = -10
  scene.add(sky)
  return sky
}
function buildSnow(scene, t) {
  const xs = [
    -126, -86, -66, -53, -44, -37, -30, -26, -22, -19, -17, -15, -13, -12, -11, -10, -9, -7, -5, -3, -1, 1, 3,
    5, 7, 9, 10, 11, 12, 13, 15, 17, 19, 22, 26, 30, 37, 44, 53, 66, 86, 126,
  ]
  const mat = new T.MeshLambertMaterial({ map: snowTexture(), vertexColors: true })
  const r = rand(t.seed * 12)
  for (let start = -128; start < t.length + 280; start += 96) {
    const p = [],
      col = [],
      uv = [],
      idx = []
    for (let j = 0; j <= 48; j++) {
      const s = start + j * 2
      const cx = t.center(s)
      for (let a = 0; a < xs.length; a++) {
        const x = xs[a],
          i = p.length / 3
        const rough = smooth((Math.abs(x) - t.width) / 6)
        const variation = rough * 0.21 * (r() - 0.5)
        const shade = 1 - 0.115 * rough + variation - 0.095 * Math.sin(x * 3.9 + s * 0.035) ** 22
        p.push(cx + x, t.height(s, x), -s)
        uv.push(x * 0.12, s * 0.09)
        col.push(0.91 * shade, 0.955 * shade, 1.045 * shade)
        if (j && a) idx.push(i - xs.length - 1, i - xs.length, i, i - xs.length - 1, i, i - 1)
      }
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setAttribute('color', new T.Float32BufferAttribute(col, 3))
    geo.setIndex(idx)
    geo.computeVertexNormals()
    const mesh = new T.Mesh(geo, mat)
    mesh.receiveShadow = true
    scene.add(mesh)
  }
}
function panel(type) {
  const banner = type === 'banner',
    finish = type === 'finish'
  const map = paint(banner ? 192 : 768, banner ? 896 : 192, (g, w, h) => {
    if (banner) {
      g.fillStyle = '#ff4e15'
      g.fillRect(0, 0, w, h)
      g.translate(0, h)
      g.rotate(-Math.PI * 0.5)
      g.fillStyle = 'white'
      g.font = 'italic 900 119px "Exo 2", sans-serif'
      g.textAlign = 'center'
      g.fillText('FROSTLINE', h / 2, 139, h - 100)
    } else if (finish) {
      g.fillStyle = '#102246'
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#fff'
      for (let x = 0; x < 16; x++)
        for (let y = 0; y < 4; y++) if ((x + y) % 2 === 0) g.fillRect(x * 48, y * 48, 48, 48)
      g.fillStyle = '#fc4915'
      g.fillRect(153, 0, w - 306, h)
      g.fillStyle = 'white'
      g.textAlign = 'center'
      g.font = 'italic 900 113px "Exo 2", sans-serif'
      g.fillText('FINISH', 384, 136, 418)
    } else {
      g.fillStyle = '#0179ee'
      g.fillRect(0, 0, w, h)
      g.fillStyle = 'white'
      for (let i = 0; i < 2; i++) {
        const x = 202 + i * 167
        g.beginPath()
        g.moveTo(x, 12)
        g.lineTo(x + 90, 12)
        g.lineTo(x + 214, 96)
        g.lineTo(x + 90, 180)
        g.lineTo(x, 180)
        g.lineTo(x + 124, 96)
        g.fill()
      }
    }
  })
  return new T.MeshBasicMaterial({ map, side: T.DoubleSide })
}
function jumpPad() {
  const map = paint(256, 512, (g, w, h) => {
    g.fillStyle = '#c4e7ff'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#ff5218'
    g.fillRect(0, 0, 12, h)
    g.fillRect(w - 12, 0, 12, h)
    g.fillRect(0, 0, w, 20)
    g.fillStyle = '#057de5'
    for (const y of [100, 228, 356]) {
      g.beginPath()
      g.moveTo(28, y)
      g.lineTo(128, y - 56)
      g.lineTo(228, y)
      g.lineTo(228, y + 40)
      g.lineTo(128, y - 16)
      g.lineTo(28, y + 40)
      g.fill()
    }
  })
  return new T.MeshBasicMaterial({ map })
}
export function createMountain(scene, t, assets) {
  buildSnow(scene, t)
  const random = rand(t.seed + 18)
  const batches = new Map()
  let feature = null
  const marker = new T.Object3D()
  const template = {}
  assets.traverse((o) => {
    if (o.isMesh) template[o.name] = o.geometry
  })
  const flat = (color) => new T.MeshBasicMaterial({ color })
  const ice = new T.MeshLambertMaterial({ vertexColors: true })
  const cube = new T.BoxGeometry(1, 1, 1),
    plane = new T.PlaneGeometry(1, 1)
  const library = {
    white: [cube, flat(0xf7fbff)],
    blue: [cube, flat(0x0075ec)],
    orange: [cube, flat(0xff4814)],
    line: [
      plane,
      new T.MeshBasicMaterial({ color: 0x1986c8, transparent: true, opacity: 0.46, depthWrite: false }),
    ],
    flag: [plane, panel('flag')],
    banner: [plane, panel('banner')],
    finish: [plane, panel('finish')],
    pad: [plane, jumpPad()],
    padSide: [cube, flat(0x93bfe3)],
  }
  for (const key in template) library[key] = [template[key], ice]
  function add(key, s, x, y, w = 1, h = w, d = w, yaw = 0, pitch = 0, roll = 0) {
    const bucket = Math.floor(s / 100)
    const name = key + ':' + bucket + (feature ? '-' + feature.s : '')
    if (!batches.has(name)) batches.set(name, { key, bucket, list: [], feature })
    marker.position.set(t.center(s) + x, t.height(s, x) + y, -s)
    marker.rotation.set(pitch, yaw, roll, 'YXZ')
    marker.scale.set(w, h, d)
    marker.updateMatrix()
    batches.get(name).list.push(marker.matrix.clone())
  }
  const rock = (s, x, size) =>
    add(random() > 0.5 ? 'RockA' : 'RockB', s, x, -0.15 * size, size, size, size, random() * 6.28)
  function fir(s, x, size) {
    add(
      random() > 0.5 ? 'FirA' : 'FirB',
      s,
      x,
      -0.29,
      size,
      size * (0.87 + random() * 0.32),
      size,
      random() * 6.28,
    )
  }
  for (const sign of [-1, 1]) {
    for (let i = -65; i < t.length + 146; i += 4 + random() * 5) {
      const x = (t.width + 2.3 + random() * 6) * sign
      if (random() < 0.21) rock(i, x, 0.68 + random() * 1.8)
      else if (random() < 0.93) fir(i, x, 0.58 + random() * 0.93)
      for (let n = 0; n < (t.id === 1 ? 6 : 4); n++) {
        const dist = (t.width + 10 + random() * 35) * sign
        if (random() < 0.16) rock(i + random() * 8, dist, 1.5 + random() * 4.6)
        else fir(i + random() * 6, dist, 0.8 + random() * 1.18)
      }
    }
    for (let i = -8; i < t.length + 20; i += 12) {
      const x = t.width * sign
      add('orange', i, x, 0.72, 0.095, 1.52, 0.095)
      add('white', i, x, 1.19, 0.105, 0.23, 0.105)
      if ((i + 8) % 96 === 0 || i === 16) {
        add('orange', i, x * 1.03, 2.5, 0.095, 5.12, 0.095)
        add('banner', i, x * 1.03 - sign * 0.46, 3.01, 0.93, 4.2, 1, -sign * 0.29)
      }
    }
    // Blue dye on the course margins follows the local pitch and heading.
    for (let i = -12; i < t.length; i += 4) {
      const x = (t.width - 0.62) * sign
      const dx = t.center(i + 4) - t.center(i),
        dy = t.height(i + 4, x) - t.height(i, x)
      add(
        'line',
        i + 2,
        x,
        0.043,
        0.136,
        Math.hypot(4, dx, dy) + 0.04,
        1,
        -Math.atan2(dx, 4),
        -Math.PI / 2 + Math.atan2(dy, Math.hypot(4, dx)),
      )
    }
  }
  for (let i = 0; i < t.length / 235; i++) {
    const s = 39 + i * 231,
      side = i % 2 ? 1 : -1
    add('Chalet', s, (t.width + 7.5) * side, -0.91, 1.23, 1.23, 1.23, -side * 0.68)
  }
  for (const f of t.features) {
    feature = f
    const { s, x, r } = f
    if (f.kind === 'rock') rock(s, x, r / 1.5)
    if (f.kind === 'fir') fir(s, x, 0.78)
    if (f.kind === 'gate') {
      for (const a of [-1, 1]) {
        const px = x + r * a
        add('blue', s, px, 1.35, 0.085, 2.78, 0.085)
        add('white', s, px, 1.35, 0.09, 0.36, 0.09)
        add('blue', s, px + 1.72 * a, 1.34, 0.06, 2.6, 0.06)
        add('flag', s, px + 0.86 * a, 2.17, 1.72, 0.93, 1, a > 0 ? Math.PI : 0)
      }
    } else if (f.kind === 'ramp') {
      const dz = 7,
        dx = t.center(s) - t.center(s - dz),
        dy = t.height(s, x) - t.height(s - dz, x) + 1
      const yaw = -Math.atan2(dx, dz),
        pitch = Math.atan2(dy, Math.hypot(dx, dz))
      const len = Math.hypot(dz, dx, dy)
      add('pad', s - dz / 2, x, 0.52, r * 2, len, 1, yaw, -Math.PI * 0.5 + pitch)
      add('padSide', s - dz / 2, x, -0.06, r * 2 - 0.05, 1.09, len - 0.02, yaw, pitch)
    }
  }
  feature = null
  for (const a of [-1, 1]) {
    add('orange', t.length, a * (t.width + 0.55), 3, 0.66, 6.55, 0.66)
    add('white', t.length, a * (t.width + 0.55), 2.9, 0.7, 0.57, 0.7)
  }
  add('finish', t.length, 0, 5.65, 2 * t.width + 1.8, 2.18, 1)
  const bySegment = new Map()
  for (const { key, bucket, list, feature } of batches.values()) {
    const [geo, mat] = library[key],
      mesh = new T.InstancedMesh(geo, mat, list.length)
    list.forEach((m, i) => mesh.setMatrixAt(i, m))
    mesh.castShadow = mesh.receiveShadow = !!template[key]
    mesh.userData.feature = feature
    scene.add(mesh)
    if (!bySegment.has(bucket)) bySegment.set(bucket, [])
    bySegment.get(bucket).push(mesh)
  }
  return (s, behind) => {
    for (const [bucket, meshes] of bySegment) {
      const visible = bucket * 100 < s + 210 && bucket * 100 + 100 > s - 75
      for (const m of meshes) {
        const f = m.userData.feature
        const passed = f && !behind && f.kind !== 'ramp' && s > f.s + 0.12 && s < f.s + 12
        m.visible = visible && !passed
      }
    }
  }
}
