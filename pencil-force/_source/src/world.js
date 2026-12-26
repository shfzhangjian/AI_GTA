import * as T from 'three'
import { sheet, paint, wash, cross, tooth, rand, line, cloud, pigment } from './paper.js'
import { buildings } from './buildings.js'
import { height, noise, obstacles, smooth } from './terrain.js'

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
      new T.PlaneGeometry(1240, 1240),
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
      fog: false,
      depthWrite: false,
      forceSinglePass: true,
    })
    const mesh = new T.Mesh(quad, mat)
    mesh.position.set(x, y, z)
    mesh.scale.set(s, t, 1)
    if (menu) mesh.rotation.y = -2.239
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
      [0, 0.121, 0.35, 0.119],
      [0.53, 0.155, 0.57, 0.18],
      [1, 0.31, 0.57, 0.19],
      [-0.63, 0.56, 0.5, 0.16],
      [0.04, 0.56, 0.48, 0.17],
      [0.6, 0.57, 0.59, 0.22],
    ]
    for (let i = 0; i < plan.length; i++) {
      const [x, y, w, h] = plan[i],
        d = 457 + i * 13
      puff(d * (0.784 - 0.62 * x), d * y, d * (0.62 + 0.784 * x), w * d, h * d, i)
    }
  } else {
    // The flight clouds occupy fixed altitudes and several successive depths.
    for (let i = 0; i < (weather === 5 ? 116 : 74); i++) {
      const angle = r() * 2 * PI,
        dist = 1050 + 2380 * r()
      const y = (weather === 5 ? 215 : 297) + pow(r(), 1.42) * 780
      const w = 420 + r() * 1050,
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
      solar.position.set(-1030, 967, -4220).add(camera.position)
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
        far = 1 - smooth(3500, 5200, d)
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
  const len = 530,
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
  const geo = new T.PlaneGeometry(12500, 12500)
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
  ocean.position.y = -25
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
      for (let i = 0; i < 28; i++) line(g, '#657443', x + (i * w) / 28, y, x + (i * w) / 28, y + 86, 1.5, 0.28)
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
    cast(x, z, h * 0.32, h)
    const key = floor(x / (menu ? 160 : 504)) + 100 * floor(z / (menu ? 160 : 504))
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
  const grain = map === 0 ? fields() : paper
  // Floor contact shadows are drawn once from scenery positions and baked
  // into terrain coordinates, including the bases of the individual trees.
  const ao = sheet(menu ? 512 : 1536),
    span = menu ? 460 : 3220
  ao.fillStyle = 'white'
  ao.fillRect(0, 0, ao.canvas.width, ao.canvas.width)
  ao.translate(ao.canvas.width / 2, ao.canvas.height / 2)
  ao.scale(ao.canvas.width / span, ao.canvas.height / span)
  const cast = (x, z, w, h) => {
    ao.fillStyle = '#28385262'
    ao.beginPath()
    ao.ellipse(x + h * 0.26, z + h * 0.17, w + h * 0.34, w, 0.54, 0, PI * 2)
    ao.fill()
  }
  const contact = paint(ao)
  const earth = new T.MeshBasicMaterial({ map: paper, vertexColors: true, side: T.DoubleSide })
  earth.customProgramCacheKey = () => 'field' + map + menu
  earth.userData.fields = grain
  earth.userData.contact = contact
  // Three scales of pigment stay on the ground, including the steep faces.
  earth.onBeforeCompile = (shader) => {
    shader.uniforms.fields = { value: grain }
    shader.uniforms.contact = { value: contact }
    shader.vertexShader = 'varying vec3 spot;\n' + shader.vertexShader
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\nspot=position;',
    )
    shader.fragmentShader =
      'uniform sampler2D contact;\nuniform sampler2D fields;\nvarying vec3 spot;\n' + shader.fragmentShader
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', '').replace(
      '#include <color_fragment>',
      `
      #include <color_fragment>
      vec2 p=spot.xz;
      vec2 uv=p+vec2(.62,-.47)*spot.y;
      vec3 fine=texture2D(map,uv/3.5).rgb;
      vec3 pencil=texture2D(map,uv.yx/28.).rgb;
      vec3 broad=texture2D(map,uv/137.).rgb;
      ${
        map === 0
          ? `
        vec3 field=texture2D(fields,mat2(.95,.31,-.31,.95)*p/748.).rgb;
        float plain=1.-smoothstep(41.,116.,spot.y);
        diffuseColor.rgb*=mix(vec3(1.),.31+field*vec3(1.71,1.54,2.62),plain*.85);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85,.71,.37),1.-smoothstep(-19.,-11.,spot.y));
      `
          : map === 1
            ? `
        float contour=.78*sin(spot.y*.355+sin(p.y*.055))+.21*sin(spot.y*.87);
        diffuseColor.rgb*=1.-smoothstep(34.,127.,spot.y)*(.19*contour+.16*sin(spot.y*.138));
      `
            : `
        vec3 shale=texture2D(map,vec2(p.x+p.y*.61,spot.y*.42)/152.).rgb;
        diffuseColor.rgb*=mix(vec3(1.),shale*1.13+.13,smoothstep(50.,242.,spot.y));
      `
      }
      ${
        !menu
          ? `
        float ruts=.23*sin(spot.z*.184)+.39*sin(spot.z*.089);
        float x=abs(p.x+ruts);
        float side=abs(mod(p.y+.098*p.x+217.,434.)-217.);
        float broken=(.91-fine.b)*1.3+(.84-pencil.g)*1.27;
        float lane=1.-smoothstep(5.6,6.5,x+broken);
        float yard=1.-smoothstep(2.47,3.12,side+broken);
        vec3 dust=vec3(${map === 0 ? '.76,.556,.275' : map === 1 ? '.69,.347,.162' : '.59,.619,.627'});
        float roll=min(abs(x-1.32),abs(x-3.51));
        float pair=smoothstep(.15,.67,roll+broken*.27);
        dust*=.77+.22*pair+.11*pencil.b;
        diffuseColor.rgb=mix(diffuseColor.rgb,dust,max(lane,yard*.85)*(1.-smoothstep(1430.,1490.,max(abs(p.x),abs(p.y)))));
      `
          : ''
      }
      vec3 shade=texture2D(contact,.5+vec2(p.x,-p.y)/${span}.0).rgb;
      float aoWeight=1.-smoothstep(${(span * 0.46).toFixed(2)},${(span * 0.5).toFixed(2)},max(abs(p.x),abs(p.y)));
      diffuseColor.rgb*=mix(vec3(1.),shade,.68*aoWeight);
      float heights = smoothstep(46.,142.,spot.y);
      vec3 scribe = texture2D(map,uv/325.).rgb;
      diffuseColor.rgb *= mix(vec3(1.),scribe*1.1+.138,heights);
      diffuseColor.rgb *= (fine*.73+.423) * (pencil*.96+.28) * (broad*.72+.54);
    `,
    )
  }
  const terrainColor = [
    ['#acc86a', '#668c47', '#4d805d', '#4d7192', '#698ba4'],
    ['#edbd73', '#cd7847', '#ad593d', '#a05443', '#f6ad70'],
    ['#eaf0f1', '#b9cbda', '#a2bbce', '#57789d', '#fefefe'],
  ][map].map(tint)
  const [base, shade, moss, rock, peak] = terrainColor
  const bins = menu ? 2 : 8,
    cells = menu ? 58 : 55
  const tmp = tint('#ffffff')
  // Small, evenly spaced cells throughout the combat area. Stretch the last
  // thirty samples to draw the outlying hills without any changing LOD seams.
  const axis = (n) => (menu ? n * 4 : n * 8 + Math.sign(n) * pow(max(0, abs(n) - 188), 2) * 3.4)
  function elevation(x, z) {
    if (!menu) return height(map, x, z)
    const d = Math.hypot(x, z)
    if (d < 52) return -0.012
    return (
      smooth(52, 96, d) * (1.3 + 3.2 * noise(x / 29, z / 26)) +
      smooth(98, 188, d) * (4 + 12 * noise(x / 73, z / 78) + 2.6 * noise(x / 22, z / 23))
    )
  }
  for (let j = 0; j < bins; j++)
    for (let i = 0; i < bins; i++) {
      const x0 = (i - bins * 0.5) * cells,
        z0 = (j - bins * 0.5) * cells
      const geo = new T.PlaneGeometry(1, 1, cells, cells)
      const pos = geo.attributes.position,
        colors = new Float32Array(pos.count * 3)
      for (let k = 0; k < pos.count; k++) {
        const x = axis(x0 + (k % (cells + 1))),
          z = axis(z0 + floor(k / (cells + 1)))
        pos.setXYZ(k, x, elevation(x, z), z)
      }
      for (let k = 0; k < pos.count; k++) {
        const x = pos.getX(k),
          z = pos.getZ(k),
          y = pos.getY(k)
        const n = cells + 1
        const dx =
          ((k % n === cells ? elevation(x + 8, z) : pos.getY(k + 1)) -
            (k % n === 0 ? elevation(x - 8, z) : pos.getY(k - 1))) /
          16
        const dz =
          ((k >= cells * n ? elevation(x, z + 8) : pos.getY(k + n)) -
            (k < n ? elevation(x, z - 8) : pos.getY(k - n))) /
          16
        const scale = menu ? 0.5 : 1 + max(0, abs(x) - 1500, abs(z) - 1500) ** 0.5 * 0.26
        const slope = (abs(dx) + abs(dz)) / scale
        const facing = max(-1, min(1, (0.83 * dx + 0.66 * dz) / scale))
        const patch = noise(x / 81, z / 67),
          d = Math.max(abs(x), abs(z))
        if (map === 0) {
          tmp
            .copy(base)
            .lerp(shade, smooth(0.4, 0.88, patch) * 0.91)
            .lerp(moss, smooth(21, 92, y))
          tmp.lerp(rock, smooth(96, 205, y))
          if (menu) tmp.lerp(rock, smooth(73, 181, d) * 0.59)
        } else if (map === 1) {
          tmp
            .copy(base)
            .lerp(shade, smooth(0.08, 0.93, patch) * 0.55)
            .lerp(moss, smooth(33, 145, y))
          tmp.lerp(peak, smooth(0.3, 0.86, facing) * 0.83).lerp(rock, smooth(0.45, 0.96, -facing))
        } else {
          tmp
            .copy(base)
            .lerp(shade, patch * 0.55)
            .lerp(rock, smooth(0.3, 1.36, slope))
            .lerp(peak, smooth(0.12, 0.82, facing))
          tmp.lerp(peak, 0.56 * smooth(432, 834, y))
        }
        tmp.multiplyScalar((1 + 0.56 * facing) * 1.045).multiply(sunlight)
        tmp.toArray(colors, k * 3)
      }
      geo.setAttribute('color', new T.BufferAttribute(colors, 3))
      const mesh = new T.Mesh(geo, earth)
      root.add(mesh)
    }
  const props = obstacles(map)
  if (!menu) for (const o of props) cast(o.x, o.z, o.r, o.h)
  const reserved = (x, z) => props.some((o) => (o.x - x) ** 2 + (o.z - z) ** 2 < (o.r + 2.4) ** 2)
  // Plant in clustered stands. Keep foliage out of structures and the main route.
  for (let k = 0; k < (menu ? 340 : map === 1 ? 160 : 600); k++) {
    const x = menu ? (r() - 0.5) * 410 : (r() > 0.5 ? 1 : -1) * (82 + r() * 1460)
    const z = (r() - 0.5) * (menu ? 390 : 3060)
    if (menu && Math.hypot(x, z) < 65) continue
    const n = menu ? 13 : map === 1 ? 4 : 26
    for (let j = 0; j < n; j++) {
      const a = r() * PI * 2,
        radius = Math.sqrt(r()) * (menu ? 13 : 41)
      const tx = x + cos(a) * radius,
        tz = z + sin(a) * radius
      if (
        !menu &&
        (Math.abs(tx) < 56 || reserved(tx, tz) || Math.abs(((tz + tx * 0.098 + 2387) % 434) - 217) < 5)
      )
        continue
      const h = menu ? 2 + r() * 4 : map === 1 ? 2.5 + r() * 3.5 : 5.2 + r() * (map === 2 ? 15 : 9)
      tree(tx, elevation(tx, tz) - 0.32, tz, h)
    }
  }
  if (!menu)
    for (let i = 0; i < 88; i++) {
      const z = (r() - 0.5) * 2860
      for (let side of [-1, 1]) {
        const x = (19 + r() * 35) * side
        tree(x, height(map, x, z) - 0.22, z, map === 1 ? 2 + r() * 2 : 4 + r() * 6.6)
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
    if (map === 1) {
      line(g, '#cbcd7c', 62, 128, 62, 17, 21)
      for (const i of [-1, 1]) {
        const y = i < 0 ? 77 : 53
        line(g, '#cfd683', 62, y, 62 + i * 29, y, 14)
        line(g, '#cfd683', 62 + i * 29, y, 62 + i * 29, y - 31, 14)
      }
    } else if (map === 2) {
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
export function createWorld(scene, map = 0, kind = 'heli', condition = 0, menu = false) {
  const weather = [0, 1, 5, 4][condition] ?? 0
  const root = new T.Group()
  root.name = 'Painted landscape'
  scene.add(root)
  const pal = skies[weather]
  scene.background = new T.Color(pal[2])
  const fog = (scene.fog = new T.FogExp2(pal[2], menu ? 0.0042 : weather === 5 ? 0.00097 : 0.00048))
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
  if (!menu) brambles(root, map)
  if (!menu && map === 0) sea(root, weather)
  buildings(root, map, kind, menu)
  return {
    update(camera, time) {
      if (!menu) {
        for (const mesh of foliage) {
          const s = mesh.geometry.boundingSphere
          mesh.visible = s.center.distanceTo(camera.position) < s.radius + 2050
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
            drop(m.userData.contact)
            drop(m)
          }
      })
    },
  }
}

// Roadside botanical sketches are anchored at their actual ground heights.
// A shared cutout carries all blades, blossoms and their shadow hatching.
function brambles(root, map) {
  const r = rand(249 + map),
    g = sheet(256, 128)
  const palette = [
    ['#778636', '#abc144', '#425e36', '#618944', '#d7d262'],
    ['#b67f34', '#c99653', '#884b25', '#7e8d41', '#e6b845'],
    ['#52697b', '#7e9691', '#596b57', '#98b9d8', '#e4f3f4'],
  ][map]
  for (let i = 0; i < 127; i++) {
    const x = 28 + 199 * r(),
      y = 105 - 65 * r(),
      bend = 49 * (r() - 0.5)
    line(g, palette[floor(r() * 5)], x, 127, x + bend, y, 2.4 + r() * 4)
    if (r() < 0.44) line(g, palette[2], x + 2, 127, x + 2 + bend, y, 1)
  }
  for (let j = 0; j < 9; j++) {
    const x = 41 + r() * 161,
      y = 18 + r() * 49
    line(g, palette[2], x, y, x - 8, 127, 2)
    line(g, map === 2 ? '#f8fdff' : j % 2 ? '#ffe456' : '#e85232', x - 4, y + 2, x + 5, y - 1, 7)
    line(g, '#fff5ba', x, y - 3, x + 2, y - 5, 5)
  }
  tooth(g, 1.45)
  const tex = paint(g)
  const m = new T.MeshBasicMaterial({ map: tex, alphaTest: 0.31, side: T.DoubleSide })
  const chunks = new Map()
  for (let i = 0; i < 13200; i++) {
    const x = (r() < 0.5 ? 1 : -1) * (6.3 + pow(r(), 3) * 583),
      z = (r() - 0.5) * 2940
    if (abs(z) < 20 && abs(x) < 22) continue
    if (abs(((z + 0.098 * x + 2387) % 434) - 217) < 4) continue
    const y = height(map, x, z) - 0.067
    const id = floor(z / 248) + 100 * floor(x / 387)
    if (!chunks.has(id)) chunks.set(id, [[], []])
    const [pos, uv] = chunks.get(id)
    const angle = r() * PI,
      h = 0.24 + pow(r(), 1.85) * 0.74,
      w = h * 1.53
    const dx = cos(angle) * w,
      dz = sin(angle) * w
    pos.push(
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
    uv.push(0, 0, 0, 1, 1, 0, 1, 0, 0, 1, 1, 1)
  }
  for (const [p, u] of chunks.values()) {
    const geom = new T.BufferGeometry()
    geom.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    geom.setAttribute('uv', new T.Float32BufferAttribute(u, 2))
    const mesh = new T.Mesh(geom, m)
    geom.computeBoundingSphere()
    root.add(mesh)
  }
}
