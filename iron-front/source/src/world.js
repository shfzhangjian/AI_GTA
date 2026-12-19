import { roadside, windsweptSky } from './scenery.js'
import * as T from 'three'
import kitUrl from './fieldkit.bin?url&inline'
import { installKit } from './fieldkit.js'
import { atmosphere } from './atmosphere.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { plantForest } from './forest.js'
const images = import.meta.glob('./media/*.webp', { eager: true, query: '?url', import: 'default' })
import { clamp, rng, survey } from './terrain.js'
export * from './terrain.js'
export function cartography(w, size = 320, obstacles = []) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d'),
    im = g.createImageData(size, size),
    a = im.data
  const pal = { autumn: [89, 99, 73], dry: [143, 112, 78], alpine: [130, 145, 149] }[w.m.biome]
  for (let i = 0; i < size * size; i++) {
    const x = ((i % size) / size - 0.5) * w.size,
      z = (Math.floor(i / size) / size - 0.5) * w.size,
      h = w.heightAt(x, z)
    let v = (w.heightAt(x + 1, z + 1) - h) * 27 + Math.sin(h * 3) * 2 + 4 * h + 9 * w.n(x * 0.19, z * 0.19)
    if (w.clearance(x, z) > 2 && w.n(x * 0.045, z * 0.045) > 0.1) v -= 19
    for (let j = 0; j < 3; j++) a[i * 4 + j] = pal[j] + v
    a[i * 4 + 3] = 255
  }
  g.putImageData(im, 0, 0)
  g.translate(size / 2, size / 2)
  g.scale(size / w.size, size / w.size)
  g.fillStyle = '#121e1b66'
  for (let t of obstacles) {
    g.beginPath()
    g.arc(t.x, t.z, 2.6, 0, Math.PI * 2)
    g.fill()
  }
  w.paths.forEach((p, i) => {
    g.strokeStyle = i ? '#d8c9a380' : '#f5e7b99a'
    g.lineWidth = i ? 2 : 4
    g.beginPath()
    p.forEach((v) => g.lineTo(v.x, v.z))
    g.stroke()
  })
  return c
}
export async function loadMaterials() {
  const loader = new T.TextureLoader()
  const all = {}
  const library = fetch(kitUrl)
    .then((r) => r.arrayBuffer())
    .then(installKit)
  await Promise.all(
    Object.entries(images).map(async ([file, src]) => {
      const t = await loader.loadAsync(src),
        name = file.slice(8, -5)
      if (!name.includes('nor_gl')) t.colorSpace = T.SRGBColorSpace
      t.wrapS = t.wrapT = T.RepeatWrapping
      t.anisotropy = 6
      all[name] = t
    }),
  )
  await library
  return all
}
function fieldMask(w, trees) {
  const c = document.createElement('canvas')
  c.width = c.height = 2048
  const g = c.getContext('2d')
  g.fillStyle = 'black'
  g.fillRect(0, 0, c.width, c.height)
  g.translate(1024, 1024)
  const resolution = c.width / (w.size + 162)
  g.scale(resolution, resolution)
  g.lineCap = g.lineJoin = 'round'
  const r = rng(w.m.seed)
  function spot(x, z, radius, tint) {
    let s = g.createRadialGradient(x, z, 0, x, z, radius)
    s.addColorStop(0, tint)
    s.addColorStop(1, 'transparent')
    g.fillStyle = s
    g.fillRect(x - radius, z - radius, radius * 2, radius * 2)
  }
  g.globalCompositeOperation = 'lighter'
  // R is worn soil, G asphalt, B markings or contact shadows.
  for (const [x, z] of [[w.m.home, 110 + w.shift], [w.m.away, -110 - w.shift], ...w.m.sites])
    spot(x, z, Math.abs(z) > 90 ? 48 : 17, '#ff0000')
  for (let i = 0; i < 440 * w.scale; i++)
    spot((r() - 0.5) * (w.size + 20), (r() - 0.5) * (w.size + 20), 4 + r() * 16, '#810000')
  function line(p, width, color, dash = []) {
    g.lineWidth = width
    g.strokeStyle = color
    g.setLineDash(dash)
    g.beginPath()
    p.forEach((q) => g.lineTo(q.x, q.z))
    g.stroke()
  }
  w.paths.forEach((p, i) => {
    for (let j = 0; j < 5; j++) line(p, (i ? 6 : 11) + j * 2, '#380000')
    if (i === 0) {
      line(p, 11.4, '#005500')
      line(p, 10.9, '#00aa00')
      for (let k of [-5.04, -3.58, -1.58, 0, 1.58, 3.58, 5.04]) {
        const path = p.map((q, j) => {
          const d = p[Math.min(j + 1, p.length - 1)]
            .clone()
            .sub(p[Math.max(0, j - 1)])
            .normalize()
          return { x: q.x + k * d.z, z: q.z - k * d.x }
        })
        if (!k || Math.abs(k) > 4) {
          line(path, k ? 0.21 : 0.269, '#0000ff', k ? [] : [3.4, 5.1])
        } else {
          g.globalCompositeOperation = 'source-over'
          line(path, 0.86, 'rgba(0,255,0,.22)')
          line(path, 0.52, 'rgba(0,255,0,.46)')
          g.globalCompositeOperation = 'lighter'
        }
      }
    }
  })
  for (const t of trees) spot(t.x, t.z, 3.3 + t.r, '#0000bb')
  const t = new T.CanvasTexture(c)
  t.flipY = false
  t.anisotropy = 8
  return t
}
function landscape(w, tex, obstacles) {
  const map = fieldMask(w, obstacles)
  // Keep the vertex budget bounded on tablets. Add fine cross-sections
  // through each trench so its sunken floor and berms remain visible.
  const step = w.size > 350 ? 2 : 1
  const radius = w.half + 70,
    segments = (radius * 2) / step
  const trenches = w.coverPlots.filter((c) => c.kind === 'trench')
  const rows = [],
    rowAt = new Uint16Array(radius * 2 + 1)
  for (let z = -radius; z <= radius; z++) {
    if (z % step === 0 || trenches.some((c) => Math.abs(c.z - z) < 5)) rows.push(z)
    rowAt[z + radius] = rows.length - 1
  }
  const geo = new T.PlaneGeometry(radius * 2, radius * 2, segments, rows.length - 1)
  const skirt = w.half + 27
  geo.rotateX(-Math.PI / 2)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i),
      z = rows[Math.floor(i / (segments + 1))]
    if (Math.abs(x) > skirt) x += Math.sign(x) * (Math.abs(x) - skirt) ** 1.65 * 0.6
    if (Math.abs(z) > skirt) z += Math.sign(z) * (Math.abs(z) - skirt) ** 1.65 * 0.6
    const outer = Math.max(Math.abs(x), Math.abs(z))
    const ridges = clamp((outer - w.half - 23) / 64, 0, 1)
    const native = w.heightAt(x, z)
    let height = native
    if (ridges > 0) {
      const stony = 1 - Math.abs(w.n(x * 0.034, z * 0.033))
      const rock = 1 - Math.abs(w.n(x * 0.075, z * 0.081))
      const detail = w.n(x * 0.154, z * 0.16)
      const peaks = (w.n(x * 0.009, z * 0.009) + 0.56 * w.n(x * 0.017, z * 0.017)) * 28
      height += ridges * (55 + peaks + stony * 12 + rock * 7 + detail * 3 - native * 0.77)
    }
    pos.setXYZ(i, x, height, z)
  }
  geo.computeVertexNormals()
  const mat = new T.MeshStandardMaterial({ roughness: 0.92 })
  const lightDrift = { value: 0 }
  const snow = w.m.biome === 'alpine',
    sand = w.m.biome === 'dry'
  mat.onBeforeCompile = (s) => {
    const extra = {
      fields: map,
      green: tex[(snow ? 'snow_03' : sand ? 'dry_ground_rocks' : 'rocky_terrain_02') + '-diff'],
      gravel: tex['aerial_grass_rock-diff'],
      grass: tex['grass_ground-diff'],
      dust: tex['dirt_aerial_02-diff'],
      street: tex['aerial_asphalt_01-diff'],
      gn: tex['rocky_terrain_02-nor_gl'],
      sn: tex['aerial_asphalt_01-nor_gl'],
    }
    s.uniforms.lightDrift = lightDrift
    for (let [k, value] of Object.entries(extra)) s.uniforms[k] = { value }
    s.vertexShader =
      'varying vec3 landscapePos;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n landscapePos = position;')
    s.fragmentShader =
      'varying vec3 landscapePos; uniform float lightDrift; uniform sampler2D ' +
      Object.keys(extra).join(', ') +
      ';\n' +
      s.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
      vec2 q=landscapePos.xz;
      vec2 uv2=q/${w.size + 162}.+.5;
      vec3 field=texture2D(fields,clamp(uv2,vec2(.001),vec2(.999))).rgb;
      vec3 rock=texture2D(gravel,q*.044).rgb;
      vec3 detail=texture2D(green,q*${snow ? '.24' : '.115'}).rgb;
      vec3 soil=texture2D(dust,q*.054).rgb;
      vec3 macro=texture2D(grass,q*.016).rgb;
      float crack=texture2D(grass,q*.19).r;
      float asphalt=smoothstep(.12,.77,field.g+crack*.7-.13);
      float baseLayer=smoothstep(.045,.23,macro.g+.34*rock.g);
      vec3 nature=mix(detail,rock*vec3(.88,.95,1.),.25+.15*baseLayer);
      nature=mix(nature,macro,.24);
      ${snow ? 'nature=mix(vec3(.72,.78,.86),detail,.55+max(0.,macro.g-.16));' : sand ? 'nature=detail*vec3(1.3,1.06,.79)*(macro.r*2.+.88);' : 'nature*=vec3(1.09,1.15,1.14)*(macro.g*3.5+.76);'}
      float worn=smoothstep(.06,.85,field.r+.86*rock.r+.92*crack-.25);
      vec3 mud=soil*vec3(1.11,1.19,1.24)*(.64+3.*crack);
      ${snow ? 'mud=mix(mud,nature,.34);' : sand ? 'mud*=vec3(1.7,1.6,1.4);' : ''}
      vec3 colorA=mix(nature,mud,worn*.92);
      vec3 concrete=texture2D(street,q*.05).rgb*vec3(.71,.75,.73)*(.72+1.65*crack);
      float paint=smoothstep(.18,.74,field.b)*smoothstep(.04,.21,crack);
      float wheel=1.-smoothstep(.05,.49,field.r);
      float coarse=texture2D(street,q*.285).r;
      concrete*=vec3(.92,.96,1.)*(.68+coarse*1.45)*(1.-wheel*.43);
      concrete=mix(concrete,vec3(.88,.79,.54),paint*.86);
      float drift=texture2D(gravel,q*.0058+vec2(.00094,-.0004)*lightDrift).r;
      colorA=mix(colorA*(1.-field.b*.95),concrete,asphalt);
      float elev=landscapePos.y;
      float ridge=smoothstep(${w.half + 5}.,${w.half + 61}.,max(abs(q.x),abs(q.y)));
      vec3 face=texture2D(gravel,(q+vec2(elev*.69,elev*1.2))*.023).rgb;
      float vein=face.r*3.+.16*detail.g;
      vec3 granite=mix(vec3(.027,.031,.033),vec3(.25,.224,.189),vein);
      float frost=smoothstep(.5,1.,vein+elev*.012);
      granite=mix(granite,vec3(.81,.87,.95),frost*${snow ? '.79' : sand ? '0.' : '.18'});
      colorA=mix(colorA,granite,ridge);
      colorA*=mix(.81,1.08,smoothstep(.07,.27,drift));
      colorA*=1.-.24*smoothstep(2.,45.,elev);
      diffuseColor.rgb*=colorA;
    `,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `
      vec3 bNormal=mix(texture2D(gn,q*.115).xyz,texture2D(sn,q*.05).xyz,asphalt)-.5;
      normal=normalize(normal+mat3(viewMatrix)*vec3(bNormal.x,0.,-bNormal.y)*.74);
    `,
        )
  }
  const mesh = new T.Mesh(geo, mat)
  mesh.userData.surface = { step, radius, segments, rows, rowAt }
  mesh.userData.fieldMask = map
  mesh.userData.lightDrift = lightDrift
  mesh.receiveShadow = true
  return mesh
}
// Reflective roadside delineators and telegraph lines along the pass.
function verge(w, scene) {
  const chunks = [],
    linePoints = []
  function box(x, y, z, sx, sy, sz, color) {
    const g = new T.BoxGeometry(sx, sy, sz).translate(x, y, z)
    const c = new T.Color(color),
      arr = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < arr.length; i += 3) c.toArray(arr, i)
    g.setAttribute('color', new T.BufferAttribute(arr, 3))
    chunks.push(g)
  }
  const p = w.paths[0],
    r = rng(w.m.seed + 7)
  let last = null
  for (let i = 2; i < p.length - 1; i += 2) {
    const v = p[i],
      d = p[i + 1].clone().sub(v).normalize()
    if (w.base(v.x, v.z) < -5) continue
    for (let k of [-1, 1]) {
      let x = v.x + 6.7 * k * d.z,
        z = v.z - 6.7 * k * d.x,
        y = w.heightAt(x, z)
      box(x, y + 0.48, z, 0.17, 1.24, 0.19, 0xc5c5ae)
      box(x, y + 0.93, z, 0.18, 0.24, 0.2, 0x292925)
      box(x, y + 0.97, z, 0.19, 0.084, 0.205, 0xffb342)
    }
    if (i % 6 !== 0) continue
    const x = v.x - 12 * d.z,
      z = v.z + 12 * d.x,
      y = w.heightAt(x, z)
    box(x, y + 4.8, z, 0.24, 10, 0.24, 0x685846)
    box(x, y + 9.4, z, 3.8, 0.16, 0.19, 0x564e45)
    for (const dx of [-1.6, -0.5, 1.6]) {
      box(x + dx, y + 9.62, z, 0.17, 0.31, 0.17, 0x343c3c)
      if (last && v.distanceTo(last.v) < 47) {
        let before
        for (let j = 0; j <= 10; j++) {
          const t = j * 0.1,
            cur = new T.Vector3(
              last.x + dx + t * (x - last.x),
              last.y + 9.76 + (y - last.y) * t - 4 * t * (1 - t) * (1.5 + r() * 0.03),
              last.z + (z - last.z) * t,
            )
          if (j) linePoints.push(before, cur)
          before = cur
        }
      }
    }
    last = { x, y, z, v }
  }
  const poles = new T.Mesh(mergeGeometries(chunks), new T.MeshStandardMaterial({ vertexColors: true }))
  poles.castShadow = poles.receiveShadow = true
  scene.add(
    poles,
    new T.LineSegments(
      new T.BufferGeometry().setFromPoints(linePoints),
      new T.LineBasicMaterial({ color: 0x181814, transparent: true, opacity: 0.53 }),
    ),
  )
}
export function makeWorld(m, tex, high, size) {
  const w = survey(m, size),
    scene = new T.Scene(),
    cold = m.biome === 'alpine',
    dry = m.biome === 'dry'
  const sky = tex['qwantani_late_afternoon_puresky-sky']
  sky.mapping = T.EquirectangularReflectionMapping
  scene.environment = sky
  scene.environmentIntensity = cold ? 0.45 : 0.34
  scene.fog = new T.FogExp2(cold ? 0xbccdd8 : dry ? 0xe6c098 : 0xa5b8c4, cold ? 0.00435 : dry ? 0.00362 : 0.00345)
  const ambient = new T.HemisphereLight(cold ? 0xe3ebff : 0xe4f0ff, cold ? 0xb5c0d0 : 0xa49378, cold ? 1.98 : 1.56)
  const sun = new T.DirectionalLight(cold ? 0xfff5e6 : dry ? 0xffe4b8 : 0xffe3b3, cold ? 2.15 : 3.35)
  scene.add(ambient, sun, sun.target)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(high ? 4096 : 2048)
  Object.assign(sun.shadow.camera, { left: -90, right: 90, bottom: -90, top: 90, near: 5, far: 480 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias = 0.046
  sun.shadow.bias = -0.00014
  sun.shadow.radius = 2.3
  const forest = plantForest(scene, w.heightAt, w.clearance, m.seed, m.biome, w)
  const ground = landscape(w, tex, forest.obstacles)
  scene.add(ground)
  // Interpolate the actual triangle under each small decal. Simulation and
  // navigation still use the continuous height survey.
  const pos = ground.geometry.attributes.position
  const { step, radius, segments, rows, rowAt } = ground.userData.surface
  const stride = segments + 1
  w.surfaceAt = (x, z) => {
    if (Math.max(Math.abs(x), Math.abs(z)) >= w.half + 22) return w.heightAt(x, z)
    const col = (x + radius) / step,
      i = Math.floor(col),
      j = rowAt[Math.floor(z + radius)],
      u = col - i,
      v = (z - rows[j]) / (rows[j + 1] - rows[j]),
      base = j * stride + i
    const a = pos.getY(base + 1),
      b = pos.getY(base + stride)
    return u + v <= 1
      ? pos.getY(base) * (1 - u - v) + a * u + b * v
      : pos.getY(base + stride + 1) * (u + v - 1) + a * (1 - v) + b * (1 - u)
  }
  verge(w, scene)
  const skyMotion = windsweptSky(scene, w, sky)
  const vergeDetail = roadside(w, scene, high)
  const weather = atmosphere(scene, m)
  const mini = cartography(w, 384, forest.obstacles)
  return {
    ...w,
    scene,
    sun,
    ground,
    forest,
    mini,
    updateLighting(x, z, camera, time) {
      ground.userData.lightDrift.value = time
      skyMotion(time, camera)
      vergeDetail(camera)
      const close = camera.position.y < 14 && camera.position.distanceTo(sun.target.position) < 48
      const span = close ? 37 : 90
      if (span !== sun.shadow.camera.right) {
        Object.assign(sun.shadow.camera, { left: -span, right: span, bottom: -span, top: span })
        sun.shadow.camera.updateProjectionMatrix()
        sun.shadow.normalBias = close ? 0.015 : 0.046
        sun.shadow.bias = close ? -0.000042 : -0.00014
      }
      const a = Math.round(x / 2) * 2,
        b = Math.round(z / 2) * 2
      sun.target.position.set(a, 0, b)
      sun.position.set(a - 109, dry ? 176 : 103, b - 62)
      forest.update(camera, time)
      weather(time, camera, Math.min(devicePixelRatio, 1.7))
    },
  }
}
