import * as T from 'three'
import { sheet, paint, wash, cross, tooth, rand, line, cloud, pigment } from './paper.js'
import { airport } from './airfield.js'
import { height, noise, river, smooth } from './terrain.js'

const skies = [
  ['#397bc3', '#69b6ec', '#d5e6e7', '#fff9e9', '#9cb8dd', '#416896', '#62b7c5', '#e2e9de'],
  ['#545990', '#c488b1', '#ffdb9b', '#fff0c0', '#bf8297', '#744874', '#637aa4', '#ffd994'],
  ['#4677b7', '#7bb9d2', '#ffe2b4', '#fff0d6', '#c8a093', '#714f60', '#47a9aa', '#fff1ca'],
  ['#467fb7', '#9bc8de', '#eef4f2', '#fffefa', '#9fb5d2', '#607495', '#82afb6', '#f9fbff'],
  ['#6d69aa', '#c094bc', '#ffe0b7', '#fff2d1', '#bd98b1', '#825d88', '#83afba', '#ffecd7'],
  ['#243853', '#586c86', '#a1b1bd', '#bdc1c5', '#506081', '#273a50', '#427584', '#d1d4db'],
]
const { sin, cos, abs, min, max, PI, pow, floor } = Math
function sky(root, weather, menu) {
  const [top, middle, bottom, white, blue, border] = skies[weather]
  const g = sheet(1024, 1280)
  wash(g, [top, top, middle, middle, bottom, bottom])
  const r = rand(13)
  cross(g, -0.4, 9000, 202, 0.92, 43, ['#ffffff', '#fffef0', middle, top], 1.15)
  cross(g, 0.27, 4700, 146, 0.78, 17, ['#ffffff', top, top], 0.9)
  for (let i = 0; i < 610; i++) {
    const x = r() * 1030,
      y = 920 + r() * 148
    line(g, white, x, y, x + r() * 116, y - 5 * r(), r() * 4 + 0.5, r() * 0.44)
  }
  tooth(g, 1.04)
  if (!menu) {
    const fade = g.createLinearGradient(0, 888, 0, 1130)
    fade.addColorStop(0, bottom + '00')
    fade.addColorStop(1, bottom)
    g.fillStyle = fade
    g.fillRect(0, 888, 1024, 400)
  }
  const skyTex = paint(g, true)
  const geometry = new T.SphereGeometry(24, 72, 48)
  const uv = geometry.getAttribute('uv')
  for (let i = 0; i < uv.count; i++) {
    const h = uv.getY(i)
    // The last part of the drawing folds over the zenith, avoiding stretched lines.
    uv.setXY(i, uv.getX(i) * 9, h > 0.68 ? 0.86 - (h - 0.68) * 0.57 : max(0.01, (h - 0.46) * 3.91))
  }
  const skyMat = new T.MeshBasicMaterial({
    map: skyTex,
    side: T.BackSide,
    fog: false,
    depthWrite: false,
    depthTest: false,
  })
  const skyMesh = new T.Mesh(geometry, skyMat)
  skyMesh.renderOrder = -999
  skyMesh.frustumCulled = false
  root.add(skyMesh)
  let solar
  if (weather === 1 || weather === 4) {
    const g = sheet(512)
    for (let i = 0; i < 70; i++) {
      g.globalAlpha = 0.041
      g.fillStyle = '#ffd663'
      g.beginPath()
      g.arc(256, 256, 225 - i * 2.46, 0, PI * 2)
      g.fill()
    }
    g.globalAlpha = 1
    g.fillStyle = '#fffbce'
    g.beginPath()
    for (let i = 0; i < 350; i++) {
      const a = i * 0.018,
        d = 84 + r() * 2
      g.lineTo(256 + d * cos(a), 256 + d * sin(a))
    }
    g.fill()
    for (let i = 0; i < 60; i++) {
      const x = 100 + r() * 121,
        y = 178 + r() * 198
      line(g, '#fff3ae', x, y, x + 143 * r(), y - 3, r() * 3 + 0.5, 0.64)
    }
    tooth(g, 0.85)
    solar = new T.Mesh(
      new T.PlaneGeometry(5100, 5100),
      new T.MeshBasicMaterial({ map: paint(g), fog: false, transparent: true, depthWrite: false }),
    )
    solar.renderOrder = -997
    root.add(solar)
  }
  const clouds = Array.from({ length: 5 }, (_, i) => cloud(100 + 312 * i, [white, blue, border]))
  const puffs = []
  const quad = new T.PlaneGeometry(1, 1)
  function puff(x, y, z, s, t, i, opacity = 1) {
    const mat = new T.MeshBasicMaterial({
      map: clouds[i % clouds.length],
      side: T.DoubleSide,
      transparent: true,
      opacity,
      fog: !menu,
      depthWrite: false,
      forceSinglePass: true,
    })
    const mesh = new T.Mesh(quad, mat)
    mesh.position.set(x, y, z)
    mesh.scale.set(s, t, 1)
    if (menu) mesh.rotation.y = -2.159
    else mesh.rotation.y = Math.atan2(-x, -z)
    mesh.userData.base = opacity
    root.add(mesh)
    puffs.push(mesh)
  }
  if (menu) {
    const plan = [
      [-0.87, 0.34, 0.67, 0.27],
      [-0.37, 0.153, 0.44, 0.19],
      [0.28, 0.293, 0.48, 0.21],
      [0.74, 0.285, 0.61, 0.33],
      [-0.67, 0.135, 0.58, 0.19],
      [0.046, 0.076, 0.31, 0.096],
      [0.53, 0.155, 0.57, 0.18],
      [1, 0.31, 0.57, 0.19],
      [-0.63, 0.56, 0.5, 0.16],
      [0.04, 0.56, 0.48, 0.17],
      [0.6, 0.57, 0.59, 0.22],
    ]
    for (let i = 0; i < plan.length; i++) {
      const [x, y, w, h] = plan[i],
        d = 457 + i * 13
      puff(d * (0.832 - 0.555 * x), 21 + d * y, d * (0.555 + 0.832 * x), w * d, h * d, i)
    }
  } else {
    // The flight clouds occupy fixed altitudes and several successive depths.
    for (let i = 0; i < (weather === 5 ? 116 : 74); i++) {
      const angle = r() * 2 * PI,
        dist = 2600 + 22800 * r()
      const y = (weather === 5 ? 870 : 1490) + pow(r(), 1.2) * 3900
      const w = 1550 + r() * 5150,
        h = w * (0.21 + r() * 0.22)
      const x = sin(angle) * dist,
        z = cos(angle) * dist
      puff(x, y, z, w, h, i, 0.9)
      if (i % 3 === 0) puff(x + 0.25 * w, y - 0.12 * h, z - 0.32 * h, w * 0.71, h * 0.71, i + 2, 0.85)
    }
  }
  return (camera) => {
    skyMesh.position.copy(camera.position)
    if (menu) return
    if (solar) {
      solar.position.set(-4180, 1790, -17400).add(camera.position)
      solar.rotation.y = 0.23
    }
    let mist = 0
    for (const m of puffs) {
      const p = camera.position,
        q = m.position
      const d = p.distanceTo(q)
      const horizontal = Math.hypot(p.x - q.x, p.z - q.z)
      const dy = (p.y - q.y) / m.scale.y
      const volume = horizontal / m.scale.x
      mist = max(mist, 1 - smooth(0.12, 0.42, Math.hypot(volume, dy)))
      m.rotation.y = Math.atan2(p.x - q.x, p.z - q.z)
      const near = smooth(73, m.scale.x * 0.32, d),
        far = 1 - smooth(16000, 24400, d)
      m.material.opacity = m.userData.base * near * far
      m.visible = m.material.opacity > 0.015
    }
    return mist
  }
}
function squall(root) {
  const r = rand(716),
    offsets = [],
    lines = new T.BufferGeometry()
  const len = 650,
    span = 156
  const pos = new T.BufferAttribute(new Float32Array(len * 6), 3)
  pos.setUsage(T.DynamicDrawUsage)
  lines.setAttribute('position', pos)
  const material = new T.LineBasicMaterial({
    color: '#c1d2df',
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  })
  const rain = new T.LineSegments(lines, material)
  rain.frustumCulled = false
  root.add(rain)
  for (let i = 0; i < len; i++) offsets.push([r() * span, r() * span, r() * span, 0.48 + r() * 1.53])
  const wrap = (v, c) => v - Math.round((v - c) / span) * span
  return (p, t) => {
    for (let i = 0; i < len; i++) {
      const [u, v, w, l] = offsets[i]
      const x = wrap(u - 12 * t, p.x),
        y = wrap(v - (27 + l) * t, p.y),
        z = wrap(w, p.z)
      pos.setXYZ(2 * i, x, y, z)
      pos.setXYZ(2 * i + 1, x + l * 0.37, y + l, z)
    }
    pos.needsUpdate = true
    material.opacity = (1 - smooth(1850, 3300, p.y)) * 0.53
    rain.visible = material.opacity > 0.01
  }
}
function waves(base, ice = false) {
  const g = sheet(768),
    r = rand(150)
  g.fillStyle = base
  g.fillRect(0, 0, 768, 768)
  cross(g, 0.12, 3200, 114, 1.08, 42)
  cross(g, -0.44, 1700, 93, 0.92, 72)
  for (let i = 0; i < 1320; i++) {
    const x = r() * 768,
      y = r() * 768,
      l = 3 + r() * 63,
      w = 0.4 + r() * 2.7
    line(g, r() < 0.72 ? '#fffdf6' : '#25558a', x, y, x + l, y + (r() - 0.5) * 4, w, 0.1 + r() * 0.52)
    if (!ice && r() < 0.31) line(g, '#ffffed', x + l * 0.18, y + 4, x + l * 0.7, y + 3, w * 0.57, 0.69)
  }
  tooth(g, 1.19)
  return paint(g, true)
}
function sea(root, weather) {
  const tex = waves(skies[weather][6])
  const geo = new T.PlaneGeometry(105000, 105000)
  tex.repeat.set(116, 133)
  const ocean = new T.Mesh(geo, new T.MeshBasicMaterial({ map: tex }))
  ocean.material.customProgramCacheKey = () => 'wave' + weather
  ocean.material.onBeforeCompile = (shader) => {
    shader.vertexShader = 'varying vec3 delta;\n' + shader.vertexShader
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\ndelta=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;',
    )
    shader.fragmentShader = 'varying vec3 delta;\n' + shader.fragmentShader
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      `
        #include <map_fragment>
        vec2 drift=(delta.xz+cameraPosition.xz)/vec2(7190.,2360.);
        vec3 wash=texture2D(map,drift).rgb;
        diffuseColor.rgb*=.72+wash.g*.59;
        diffuseColor.rgb+=vec3(.15,.24,.26)*smoothstep(.62,.87,wash.r);
        ${
          weather === 1
            ? `float distanceFog=smoothstep(.03,.28,-normalize(delta).y);
        float alignment=abs(normalize(delta.xz).x+.24)+step(.0,delta.z);
        float ribbon=1.-smoothstep(.0,.055+.077*distanceFog,alignment);
        float sparkle=smoothstep(.13,.33,diffuseColor.g);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.645,.273),ribbon*sparkle);`
            : ''
        }
      `,
    )
  }
  ocean.rotation.x = -PI / 2
  ocean.position.y = 0
  root.add(ocean)
}
const tint = (c) => new T.Color(c)
function fields() {
  const g = sheet(1024),
    r = rand(130)
  g.fillStyle = '#b8cb8b'
  g.fillRect(0, 0, 1024, 1024)
  for (let j = 0; j < 12; j++) {
    let x = -r() * 138
    const y = j * 86
    while (x < 1024) {
      const w = 84 + r() * 160
      g.fillStyle = ['#decb7c', '#a8c174', '#b4c278', '#91b06b', '#c4cd87', '#bbc67d', '#e5d686', '#99b264'][
        floor(r() * 8)
      ]
      g.fillRect(x, y, w, 86)
      for (let i = 0; i < 28; i++)
        line(g, '#657443', x + (i * w) / 28, y, x + (i * w) / 28, y + 86, 1.5, 0.28)
      line(g, '#f7eac0', x, y, x + w, y, 2.8, 0.9)
      line(g, '#736744', x, y, x, y + 86, 1.4, 0.78)
      line(g, '#597047', x + 3, y, x + 3, y + 86, 2, 0.78)
      x += w
    }
  }
  cross(g, -0.6, 6000, 130, 0.91)
  tooth(g, 0.88)
  return paint(g, true)
}
function landscape(root, map, weather, menu) {
  const woods = new Map(),
    tiles = []
  const r = rand(195),
    pal = skies[weather]
  const trees = (
    map === 2
      ? ['#36535a', '#506774', '#38636c', '#315767']
      : ['#3c674c', '#5a843c', '#56794f', '#69904e', '#84a141']
  ).map(tint)
  const sunlight = tint(pal[7])
  // Crossed, cut-out pencil drawings keep the foliage rooted even while banking.
  function tree(x, y, z, h) {
    const key = floor(x / (menu ? 150 : 8000)) + 100 * floor(z / (menu ? 150 : 8000))
    if (!woods.has(key)) woods.set(key, { treePos: [], treeCols: [], treeUvs: [] })
    const { treePos, treeCols, treeUvs } = woods.get(key)
    const c = trees[floor(r() * trees.length)].clone().multiply(sunlight)
    const top = c.clone().multiplyScalar(map === 2 ? 3.4 : 1.49)
    const dark = c.clone().multiplyScalar(0.51)
    const w = h * (map === 2 ? 0.34 : 0.56)
    for (let i = 0; i < 2; i++) {
      const dx = cos((i * PI) / 2 + 0.47) * w,
        dz = sin((i * PI) / 2 + 0.47) * w
      treePos.push(
        x - dx,
        y,
        z - dz,
        x - dx,
        y + h,
        z - dz,
        x + dx,
        y,
        z + dz,
        x + dx,
        y,
        z + dz,
        x - dx,
        y + h,
        z - dz,
        x + dx,
        y + h,
        z + dz,
      )
      treeCols.push(...dark, ...top, ...c, ...c, ...top, ...top)
      treeUvs.push(0, 0, 0, 1, 1, 0, 1, 0, 0, 1, 1, 1)
    }
  }
  const paper = pigment('#efe9d7', -0.59)
  const grain = map === 0 ? fields() : waves(pal[6], map === 2)
  const earth = new T.MeshBasicMaterial({ map: paper, vertexColors: true, side: T.DoubleSide })
  earth.customProgramCacheKey = () => 'paint' + map + menu
  earth.userData.fields = grain
  // Pigment in three spatial scales. The texture coordinates are attached to
  // the slopes, with altitude contributing so that cliff walls keep marks.
  earth.onBeforeCompile = (shader) => {
    shader.uniforms.fields = { value: grain }
    shader.vertexShader = 'varying vec3 wpos;\n' + shader.vertexShader
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\nwpos=position;',
    )
    shader.fragmentShader = 'uniform sampler2D fields;\nvarying vec3 wpos;\n' + shader.fragmentShader
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', '').replace(
      '#include <color_fragment>',
      `
      #include <color_fragment>
      vec2 coord=wpos.xz+vec2(-.43,.75)*wpos.y;
      vec3 hatch=texture2D(map,coord/${menu ? '24.0' : '610.0'}).rgb;
      vec3 contour=texture2D(map,(coord.yx+vec2(.21,-.13)*wpos.y)/${menu ? '6.0' : '88.0'}).rgb;
      diffuseColor.rgb *= (hatch*.76+.485) * (contour*.62+.57);
      ${
        map === 1
          ? `
        float wall=smoothstep(70.,360.,wpos.y);
        float tilt=wpos.y*.094+sin(wpos.z*.0035)*1.47+sin(wpos.x*.0097)*.72;
        float erosion=.57*sin(tilt)+.27*sin(tilt*2.22+.5)+.13*sin(tilt*5.23);
        float ink=smoothstep(.05,.19,erosion)*(1.-smoothstep(.12,.64,erosion));
        diffuseColor.rgb*=vec3(1.,.97,.98)-wall*(ink*.128+.092*sin(tilt*.41));
        diffuseColor.rgb+=smoothstep(.35,.6,hatch.b)*.015;
      `
          : ''
      }
      ${
        map === 2
          ? `
        float ridge=clamp((.56-diffuseColor.r)*3.,0.,1.);
        vec3 pen=texture2D(map,vec2(wpos.x+wpos.z*.34,wpos.y*.41)/850.).rgb;
        diffuseColor.rgb*=mix(vec3(1.),pen*1.05+.087,ridge);
      `
          : ''
      }

      ${
        map === 0
          ? `vec3 field=texture2D(fields,mat2(.85,.526,-.526,.85)*wpos.xz/${menu ? '102.0' : '3190.0'}).rgb;
        float farmland=(1.-smoothstep(60.,370.,wpos.y))*smoothstep(5.,23.,wpos.y);
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*(.36+field*vec3(1.73,1.39,3.2)),.87*farmland);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.91,.82),1.-smoothstep(.3,2.1,wpos.y));
      `
          : `
        // River coordinates live on the terrain mesh, eliminating distant z-fighting.
        float bank=abs(vMapUv.x)-vMapUv.y+(hatch.g-.64)*5.;
        vec3 current=texture2D(fields,wpos.xz/421.).rgb;
        float edge=smoothstep(-16.,-1.,bank)*(1.-smoothstep(-1.,3.,bank));
        current=mix(current,vec3(.90,.97,.99),edge*.65);
        diffuseColor.rgb=mix(current,diffuseColor.rgb,smoothstep(-2.,2.,bank));
      `
      }
    `,
    )
  }

  const palette = [
    ['#e4d29b', '#adc877', '#729950', '#627b54', '#547781', '#e9c885'],
    ['#e2ae7a', '#c77047', '#ae543e', '#8d483c', '#744241', '#f8c276'],
    ['#dbe9ee', '#fefdf0', '#b1ccdf', '#7596b9', '#466279', '#fefefa'],
  ][map].map(tint)
  const [shore, flat, mid, high, shadow, sun] = palette
  // Mesh tiles allow frustum culling without seams or level changes.
  const bins = menu ? 1 : 8
  const step = menu ? 3 : 85
  const cells = menu ? 210 : 62
  const tmp = tint('#ffffff')
  const menuHeight = (x, z) => {
    const d = Math.sqrt(x * x + z * z)
    return (
      19.97 +
      smooth(66, 119, d) * (1.9 + 3 * noise(x / 22, z / 22)) +
      smooth(116, 193, d) * (2 + 6 * noise(x / 62, z / 72) + 1.8 * noise(x / 20, z / 20))
    )
  }
  const hAt = menu ? menuHeight : (x, z) => height(map, x, z)
  // Spare samples beyond the mission boundary keep the horizon continuous.
  const extend = (n) => (menu ? n : n + Math.sign(n) * max(0, abs(n) - 20500) ** 2 * 0.082)
  for (let j = 0; j < bins; j++)
    for (let i = 0; i < bins; i++) {
      const x0 = (i - bins * 0.5) * cells * step,
        z0 = (j - bins * 0.5) * cells * step
      const geo = new T.PlaneGeometry(1, 1, cells, cells)
      const pos = geo.attributes.position,
        colors = new Float32Array(pos.count * 3)
      let highest = -1e4
      for (let k = 0; k < pos.count; k++) {
        const x = extend(x0 + (k % (cells + 1)) * step),
          z = extend(z0 + floor(k / (cells + 1)) * step)
        const y = hAt(x, z)
        highest = max(highest, y)
        pos.setXYZ(k, x, y, z)
        if (map !== 0) {
          const streamCenter = river(z) * (map === 2 ? 1.25 : 1)
          const width = (63 + 44 * noise(30, z / 900)) * smooth(1950, 2490, abs(z - 8500))
          geo.attributes.uv.setXY(k, x - streamCenter, width - 6)
        }
      }
      if (highest < 0) continue
      for (let k = 0; k < pos.count; k++) {
        const x = pos.getX(k),
          y = pos.getY(k),
          z = pos.getZ(k)
        const n = cells + 1
        const dx =
          ((k % n === cells ? hAt(x + step, z) : pos.getY(k + 1)) -
            (k % n === 0 ? hAt(x - step, z) : pos.getY(k - 1))) /
          (step * 2)
        const dz =
          ((k >= cells * n ? hAt(x, z + step) : pos.getY(k + n)) -
            (k < n ? hAt(x, z - step) : pos.getY(k - n))) /
          (step * 2)
        const steep = abs(dx) + abs(dz),
          facing = Math.min(1, dx * 0.48 + dz * 0.72)
        const unit = menu ? 69 : 1
        const growth = noise((x * unit) / 870, (z * unit) / 870)
        let forest = false
        if (map === 0) {
          tmp
            .copy(shore)
            .lerp(flat, smooth(1, 15, y))
            .lerp(mid, smooth(120, 360, y))
            .lerp(shadow, smooth(390, 980, y))
          if (y > 13) {
            tmp.lerp(high, smooth(0.47, 0.69, growth) * 0.84)
            forest = growth > 0.61
          }
          if (y < 1.25) tmp.lerp(sun, 0.16)
          if (menu) tmp.lerp(shadow, smooth(70, 190, Math.sqrt(x * x + z * z)) * 0.83)
          tmp.multiplyScalar(max(0.53, 1 + facing * 0.89))
        } else if (map === 1) {
          tmp
            .copy(shore)
            .lerp(flat, smooth(43, 310, y))
            .lerp(mid, smooth(0.43, 0.98, steep))
          tmp.lerp(shadow, 0.49 * smooth(0, 0.61, -facing))
          tmp.lerp(sun, 0.72 * smooth(0.3, 1, facing))
          tmp.multiplyScalar(
            0.87 + 0.11 * sin(y * 0.047 + growth * 0.5) + 0.085 * sin(y * 0.023) + 0.11 * growth,
          )
        } else {
          tmp
            .copy(flat)
            .lerp(mid, smooth(0.09, 0.81, steep))
            .lerp(high, smooth(0.3, 1.4, -facing))
          tmp.lerp(shadow, smooth(0.91, 2.02, steep)).lerp(sun, smooth(0.16, 0.85, facing))
          tmp.lerp(shore, smooth(1310, 2230, y) * 0.31)
          if (y < 729 && growth > 0.61) {
            tmp.lerp(shadow, 0.35)
            forest = true
          }
        }
        if (
          forest &&
          (!menu || x * x + z * z > 5500) &&
          (menu || abs(x) > 700 || abs(z - 8500) > 2010) &&
          max(abs(x), abs(z)) < 21000 &&
          (map !== 2 || abs(x - 1.25 * river(z)) > 132) &&
          r() < 0.68
        ) {
          const amount = menu ? 2 : 3
          for (let l = 0; l < amount; l++) {
            const tx = x + (r() - 0.5) * step,
              tz = z + (r() - 0.5) * step
            tree(tx, hAt(tx, tz) - (menu ? 0.45 : 5), tz, menu ? 0.85 + r() * 3.1 : 17 + r() * 24)
          }
        }
        if (map !== 0) tmp.multiplyScalar(1.035)
        tmp.multiply(sunlight).multiplyScalar(1.066)
        tmp.toArray(colors, k * 3)
      }
      geo.setAttribute('color', new T.BufferAttribute(colors, 3))
      root.add(new T.Mesh(geo, earth))
    }
  if (menu) {
    for (let i = 0; i < 410; i++) {
      const a = r() * PI * 2,
        d = 68 + r() * 49,
        x = cos(a) * d,
        z = sin(a) * d
      tree(x, menuHeight(x, z) - 0.4, z, 1.75 + r() * 3.1)
    }
  }
  if (woods.size) {
    const g = sheet(128)
    const brush = (x, y, size) => {
      const p = new Path2D()
      for (let i = 0; i < 36; i++) {
        const rad = size * (0.84 + r() * 0.28),
          a = (i * PI) / 18
        p.lineTo(x + cos(a) * rad, y + sin(a) * rad)
      }
      p.closePath()
      g.fillStyle = r() < 0.5 ? '#efe9be' : '#f7f5e5'
      g.fill(p)
      g.lineWidth = 1.7
      g.strokeStyle = '#716f5b'
      g.stroke(p)
    }
    g.fillStyle = '#866958'
    g.fillRect(59, 43, 10, 85)
    if (map === 2) {
      for (let i = 5; i > 0; i--) {
        const x = 64,
          y = i * 15 - 11,
          w = i * 6 + 9
        g.beginPath()
        g.moveTo(x, y - 5)
        g.lineTo(x + w, y + 39)
        g.lineTo(x, y + 32)
        g.lineTo(x - w, y + 39)
        g.closePath()
        g.fillStyle = '#dddcca'
        g.fill()
        g.strokeStyle = '#73685b'
        g.stroke()
      }
    } else {
      for (let i = 0; i < 15; i++) {
        const a = i * 2.3,
          dist = 24 + r() * 14
        brush(64 + cos(a) * dist, 58 + sin(a) * dist, 18 + r() * 10)
      }
      brush(59, 48, 25)
    }
    g.globalCompositeOperation = 'source-atop'
    cross(g, -0.48, 290, 38, 1.68)
    tooth(g, 1.4)
    const foliage = new T.MeshBasicMaterial({
      map: paint(g),
      alphaTest: 0.34,
      vertexColors: true,
      side: T.DoubleSide,
    })
    for (const { treePos, treeCols, treeUvs } of woods.values()) {
      const geom = new T.BufferGeometry()
      geom.setAttribute('position', new T.Float32BufferAttribute(treePos, 3))
      geom.setAttribute('color', new T.Float32BufferAttribute(treeCols, 3))
      geom.setAttribute('uv', new T.Float32BufferAttribute(treeUvs, 2))
      geom.computeBoundingSphere()
      const tile = new T.Mesh(geom, foliage)
      tiles.push(tile)
      root.add(tile)
    }
  }
  return tiles
}
export function createWorld(scene, map = 0, weather = 0, menu = false) {
  const root = new T.Group()
  root.name = 'Painted landscape'
  scene.add(root)
  const pal = skies[weather]
  scene.background = new T.Color(pal[2])
  const fog = (scene.fog = new T.FogExp2(pal[2], menu ? 0.0042 : weather === 5 ? 0.000111 : 0.000069))
  const hemi = new T.HemisphereLight(pal[7], 0xffecd6, 2.05)
  const sun = new T.DirectionalLight(pal[7], 1.9)
  sun.position.set(-30, 50, -24)
  root.add(hemi, sun)
  const clouds = sky(root, weather, menu)
  const density = fog.density,
    azure = fog.color.clone(),
    vapor = tint(pal[3])
  const rain = weather === 5 ? squall(root) : null
  const foliage = landscape(root, map, weather, menu)
  if (!menu && map === 0) sea(root, weather)
  airport(root, menu)
  return {
    update(camera, time) {
      if (!menu) {
        for (const mesh of foliage) {
          const s = mesh.geometry.boundingSphere
          mesh.visible = s.center.distanceTo(camera.position) < s.radius + 17500
        }
      }
      const immersion = clouds(camera) || 0
      fog.density = density + 0.00165 * immersion
      fog.color.copy(azure).lerp(vapor, immersion * 0.94)
      if (rain) rain(camera.position, time)
    },
    dispose() {
      root.removeFromParent()
      if (scene.fog === fog) scene.fog = null
      const released = new Set()
      const drop = (o) => {
        if (o && !released.has(o)) {
          o.dispose()
          released.add(o)
        }
      }
      root.traverse((o) => {
        if (o.isInstancedMesh) o.dispose()
        drop(o.geometry)
        if (o.material)
          for (const m of [o.material].flat()) {
            drop(m.map)
            drop(m.userData.fields)
            drop(m)
          }
      })
    },
  }
}
