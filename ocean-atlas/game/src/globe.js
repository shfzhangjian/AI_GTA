import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { ports, route } from './routes.js'
import { byId } from './sim.js'
import { icon } from './icons.js'
import { starField } from './space.js'

const vertexShader = `
varying vec2 tex;
varying vec3 n;
varying vec3 p;
void main(){
 tex=uv;
 n=normalize(mat3(modelViewMatrix)*position);
 vec4 wp=modelViewMatrix*vec4(position,1.);
 p=wp.xyz;
 gl_Position=projectionMatrix*wp;
}`
const fragmentShader = `
uniform sampler2D atlas;
uniform sampler2D dem;
uniform sampler2D clouds;
uniform float time;
uniform float cloudAmount;
varying vec2 tex;
varying vec3 n;
varying vec3 p;
void main(){
 vec3 eye=normalize(-p), N=normalize(n);
 float mu=clamp(dot(N,eye),0.,1.);
 vec3 sun=normalize(vec3(-.57,.64,.8));
 float light=dot(sun,N);
 vec3 base=texture2D(atlas,tex).rgb;
 float water=smoothstep(.018,.11,base.b-base.r)*smoothstep(.005,.055,base.b-base.g);
 vec2 px=vec2(.000185,.00037);
 float grad=texture2D(dem,tex+px).r-texture2D(dem,tex-px).r;
 vec3 land=pow(base,vec3(.82,.81,.86))*vec3(1.04,1.11,1.02);
 land*=clamp(1.+grad*2.,.66,1.52);
 vec3 sea=base*vec3(.46,1.09,1.14)+vec3(.015,.081,.165);
 sea+=vec3(0.,.11,.065)*smoothstep(.28,.55,base.b);
 vec3 color=mix(land,sea,water);
 float illumination=.47+.63*smoothstep(-.46,.94,light);
 color*=illumination;
 vec3 H=normalize(sun+eye);
 float glint=pow(max(0.,dot(N,H)),42.);
 color+=water*vec3(.12,.17,.19)*glint;
 vec2 cUV=tex+vec2(time*.00044,0.);
 float c=texture2D(clouds,cUV).r;
 float c2=texture2D(clouds,cUV+vec2(-.0019,-.0024)).r;
 color*=1.-max(0.,c2-c)*.32*cloudAmount;
 float cloud=pow(c,1.52)*.64*cloudAmount;
 color=mix(color,vec3(.96,.981,1.)*(illumination*.93+.09),cloud);
 float rim=1.-mu;
 color=mix(color,vec3(.02,.155,.37),.45*pow(rim,1.8));
 color+=vec3(.055,.34,.68)*pow(rim,3.25)*(.9+light*.58);
 color+=vec3(.38,.68,.77)*pow(rim,12.)*(.8+light*.45);
 gl_FragColor=vec4(color,1.);
}`
const D = Math.PI / 180,
  clamp = T.MathUtils.clamp
const v3 = (x, y) =>
  new T.Vector3(
    Math.cos(y * D) * Math.sin(x * D),
    Math.sin(y * D) * 0.99665,
    Math.cos(y * D) * Math.cos(x * D)
  )
const shipping = [
  ['guangzhou', 'manila'],
  ['guangzhou', 'nagasaki'],
  ['guangzhou', 'malacca'],
  ['manila', 'nagasaki'],
  ['manila', 'batavia'],
  ['manila', 'honolulu'],
  ['nagasaki', 'honolulu'],
  ['manila', 'sydney'],
  ['batavia', 'sydney'],
  ['sydney', 'auckland'],
  ['auckland', 'honolulu'],
  ['honolulu', 'sf'],
  ['honolulu', 'acapulco'],
  ['sf', 'acapulco'],
  ['acapulco', 'lima'],
  ['valparaiso', 'lima'],
  ['valparaiso', 'buenos'],
  ['buenos', 'rio'],
  ['rio', 'dakar'],
  ['rio', 'cape'],
  ['dakar', 'lisbon'],
  ['dakar', 'accra'],
  ['accra', 'cape'],
  ['cape', 'zanzibar'],
  ['zanzibar', 'goa'],
  ['goa', 'colombo'],
  ['colombo', 'malacca'],
  ['calcutta', 'colombo'],
  ['calcutta', 'malacca'],
  ['goa', 'muscat'],
  ['aden', 'muscat'],
  ['aden', 'zanzibar'],
  ['lisbon', 'london'],
  ['lisbon', 'venice'],
  ['alexandria', 'venice'],
  ['london', 'amsterdam'],
  ['london', 'boston'],
  ['boston', 'reykjavik'],
  ['reykjavik', 'london'],
  ['boston', 'havana'],
  ['havana', 'cartagena'],
  ['havana', 'lisbon'],
  ['cartagena', 'rio'],
  ['malacca', 'batavia'],
  ['sydney', 'honolulu'],
]
export function makeWorld(onPort) {
  const world = document.querySelector('#world'),
    stars = document.querySelector('#space'),
    canvas = document.querySelector('#lanes'),
    labels = document.querySelector('#labels')
  const ctx = canvas.getContext('2d')
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(34, 1, 0.02, 30),
    root = new T.Group()
  const renderer = new T.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  })
  renderer.setClearColor(0x000000, 0)
  world.appendChild(renderer.domElement)
  const loading = document.getElementById('chart-loading')
  const begin = new T.LoadingManager()
  begin.setURLModifier((url) => T.DefaultLoadingManager.resolveURL(url))
  let failed = false
  begin.onLoad = () => {
    if (!failed) loading.remove()
  }
  begin.onError = () => {
    failed = true
    loading.querySelector('span').textContent = '海图加载失败，请检查网络后重试。'
    if (!loading.querySelector('button')) {
      const retry = document.createElement('button')
      retry.textContent = '重新加载'
      retry.className = 'btn gold'
      retry.onclick = () => location.reload()
      loading.appendChild(retry)
    }
  }
  const loader = new T.TextureLoader(begin),
    gltf = new GLTFLoader(begin)
  const loadTex = (path) => {
    const t = loader.load('./earth/' + path)
    t.wrapS = T.RepeatWrapping
    t.flipY = false
    t.anisotropy = 4
    return t
  }
  const material = new T.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      atlas: { value: loadTex('blue-marble.jpg') },
      dem: { value: loadTex('elevation.jpg') },
      clouds: { value: loadTex('clouds.webp') },
      cloudAmount: { value: 1 },
      time: { value: 0 },
    },
  })
  gltf.load('./models/earth.glb', (g) => {
    const mesh = g.scene.children[0]
    mesh.material = material
    root.add(g.scene)
  })
  const glow = document.createElement('div')
  glow.id = 'glow'
  world.prepend(glow)
  scene.add(root)
  let cruise = null,
    w,
    h,
    radius,
    cx,
    cy,
    dpr,
    lon = 112,
    lat = 13,
    zoom = 1,
    goalZoom = 1,
    goalLon = lon,
    goalLat = lat,
    holding = false
  let me = 'guangzhou',
    selected = me,
    lanes = [],
    era = -1,
    usingRoute = null,
    active = null,
    showLanes = true,
    follow = true,
    clouds = true
  const markers = ports.map((p) => {
    const b = document.createElement('button')
    b.className = 'port'
    b.setAttribute('aria-label', p.name + '港')
    b.innerHTML = '<i>' + icon('Anchor', 16) + '</i><span>' + p.name + '</span>'
    labels.appendChild(b)
    b.onclick = () => onPort(p.id)
    return { b, p, v: v3(p.lon, p.lat) }
  })
  const boat = document.createElement('div')
  boat.className = 'boat'
  boat.innerHTML = icon('Sailboat', 24)
  labels.append(boat)
  const resize = () => {
    w = window.innerWidth
    h = window.innerHeight
    const mobile = w < 760,
      rail = document.querySelector('aside').offsetWidth
    cx = mobile ? w / 2 : Math.round((w - rail + 77) / 2)
    cy = mobile
      ? Math.max(60 + Math.min(w * 0.46, h * 0.232), Math.min(h * 0.348, (h - 210) * 0.468))
      : 0.5 * h + 16
    radius = mobile ? Math.min(w * 0.46, h * 0.232) : Math.min((w - rail - 80) * 0.48, (h - 132) * 0.465)
    dpr = Math.min(devicePixelRatio, 2)
    renderer.setPixelRatio(Math.min(dpr, 1.65))
    renderer.setSize(w, h)
    starField(stars, w, h, dpr)
    canvas.width = w * dpr
    canvas.height = h * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    cam.aspect = w / h
    cam.setViewOffset(w, h, w / 2 - cx, h / 2 - cy, w, h)
    document.documentElement.style.setProperty('--cx', cx + 'px')
    glow.style.left = cx + 'px'
    glow.style.top = cy + 'px'
  }
  function shift(x, y) {
    goalLon += ((((x - goalLon) % 360) + 540) % 360) - 180
    goalLat = clamp(y, -78, 78)
  }
  function focus(id = me, wide = false) {
    const { lon: x, lat: y } = byId[id]
    shift(x, y - (wide ? 9 : 0))
    goalZoom = wide ? 1 : Math.max(zoom, 1.22)
    follow = true
  }
  function magnify(factor) {
    if (cruise) return cruise.zoom(factor)
    goalZoom = clamp(goalZoom * factor, 0.62, 4.6)
  }
  function set(state, id, path, options) {
    me = state.port
    selected = id
    clouds = options.clouds
    showLanes = options.lanes
    if (era !== state.era) {
      era = state.era
      const list = [...shipping]
      if (era >= 1) list.push(['alexandria', 'aden'])
      if (era >= 2) list.push(['cartagena', 'acapulco'])
      lanes = list.map(([a, b]) => route(a, b, era).points.map((q) => v3(...q)))
    }
    if (usingRoute !== path) {
      usingRoute = path
      let dist = 0
      const nodes = path?.points.map((q) => v3(...q))
      active = nodes?.map((v, i) => {
        if (i) dist += v.distanceTo(nodes[i - 1])
        return { v, d: dist }
      })
      if (active) for (const k of active) k.d /= dist
      follow = true
    }
    for (const { b, p } of markers)
      b.className = 'port' + (p.id === me ? ' home' : '') + (p.id === selected ? ' selected' : '')
  }
  let pts = new Map(),
    pinch = 0
  const separation = () => {
    const [a, b] = [...pts.values()]
    return Math.hypot(a.x - b.x, a.y - b.y)
  }
  world.onpointerdown = (e) => {
    world.setPointerCapture(e.pointerId)
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
    holding = true
    follow = false
    goalLon = lon
    goalLat = lat
    if (pts.size === 2) pinch = separation()
  }
  world.onpointermove = (e) => {
    const prev = pts.get(e.pointerId)
    if (!prev) return
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pts.size > 1) {
      const n = separation()
      if (pinch > 0) magnify(n / pinch)
      pinch = n
      return
    }
    if (cruise) return cruise.rotate(e.clientX - prev.x, e.clientY - prev.y)
    const factor = 49 / (radius * zoom)
    lon = goalLon -= (e.clientX - prev.x) * factor
    lat = goalLat = clamp(goalLat + (e.clientY - prev.y) * factor, -83, 83)
  }
  world.onlostpointercapture = (e) => {
    pts.delete(e.pointerId)
    holding = pts.size > 0
  }
  world.onwheel = (e) => {
    e.preventDefault()
    magnify(Math.exp(-clamp(e.deltaY, -130, 130) * 0.0022))
  }
  const m = new T.Matrix4(),
    tmp = new T.Vector3(),
    eye = new T.Vector3()
  function project(v) {
    if (v.dot(eye) < 1.002) return null
    tmp.copy(v).applyMatrix4(m)
    return [(0.5 + tmp.x * 0.5) * w, (0.5 - tmp.y * 0.5) * h]
  }
  function stroke(nodes, hot = false) {
    ctx.beginPath()
    let move = true
    for (const n of nodes) {
      const p = project(hot ? n.v : n)
      if (!p) {
        move = true
        continue
      }
      if (move) {
        ctx.moveTo(...p)
        move = false
      } else ctx.lineTo(...p)
    }
    ctx.stroke()
  }
  function draw(t, dt, progress) {
    let sailing = progress != null && active,
      sv
    if (sailing) {
      let i = Math.max(
        1,
        active.findIndex((k) => k.d >= progress)
      )
      const a = active[i - 1],
        b = active[i]
      sv = a.v.clone().lerp(b.v, (progress - a.d) / (b.d - a.d))
      if (follow && !holding) {
        shift(Math.atan2(sv.x, sv.z) / D, Math.asin(sv.y) / D)
      }
    }
    let k = 1 - Math.exp(-dt * 6)
    lon += (goalLon - lon) * k
    lat += (goalLat - lat) * k
    zoom += (goalZoom - zoom) * k
    const r = radius * zoom
    glow.style.width = glow.style.height = r * 2.55 + 'px'
    cam.position.z = Math.sqrt(1 + (h / (2 * r * Math.tan((cam.fov * D) / 2))) ** 2)
    root.rotation.set(lat * D, -lon * D, 0, 'XYZ')
    material.uniforms.time.value = t
    material.uniforms.cloudAmount.value = clouds ? 1 : 0
    renderer.render(scene, cam)
    m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).multiply(root.matrixWorld)
    eye.copy(cam.position).applyQuaternion(root.quaternion.clone().invert())
    ctx.clearRect(0, 0, w, h)
    if (showLanes) {
      ctx.lineWidth = 1.45
      ctx.setLineDash([3, 4])
      ctx.lineDashOffset = -t * 3
      ctx.lineCap = 'round'
      ctx.strokeStyle = 'rgba(163,236,255,.88)'
      for (const data of lanes) stroke(data)
    }
    if (active) {
      ctx.setLineDash([6, 4])
      ctx.lineDashOffset = -t * 12
      ctx.strokeStyle = '#ffe18b'
      ctx.lineWidth = 2.6
      ctx.shadowBlur = 8
      ctx.shadowColor = '#ffbc4d'
      stroke(active, true)
      ctx.shadowBlur = 0
    }
    const position = sailing && project(sv)
    boat.hidden = !position
    if (position) boat.style.transform = 'translate(' + position[0] + 'px,' + position[1] + 'px)'
    const prior = (p) => (p.id === me ? 2 : p.id === selected ? 1 : 0)
    const occupied = []
    for (const { b, v, p } of [...markers].sort((a, b) => prior(b.p) - prior(a.p))) {
      const q = project(v)
      if (!q) {
        b.hidden = true
        continue
      }
      const [x, y] = q,
        mine = p.id === me,
        important = prior(p) > 0
      if (x < -70 || x > w + 70 || y < 36 || y > h) {
        b.hidden = true
        continue
      }
      const width = p.name.length * (w < 760 ? 12 : 14) + 12
      let side =
        mine ||
        [
          'goa',
          'malacca',
          'calcutta',
          'muscat',
          'aden',
          'cape',
          'dakar',
          'lisbon',
          'london',
          'lima',
          'sf',
          'acapulco',
          'valparaiso',
        ].includes(p.id)
          ? -1
          : 1
      const overlaps = (dir) =>
        x + dir * (width + 14) < 4 ||
        x + dir * (width + 14) > w - 4 ||
        occupied.some(
          ([x1, y1, x2, y2]) =>
            x1 < Math.max(x, x + dir * (width + 11)) + 5 &&
            x2 > Math.min(x, x + dir * (width + 11)) - 5 &&
            y1 < y + 9 &&
            y2 > y - 9
        )
      if (
        overlaps(side) &&
        (!overlaps(-side) || (important && Math.abs(x - w / 2) > w / 2 - width - 17))
      )
        side *= -1
      const hideName = !important && (overlaps(side) || eye.dot(v) < 1.21)
      b.hidden =
        !important &&
        occupied.some(([x1, y1, x2, y2]) => x > x1 - 4 && x < x2 + 4 && y > y1 - 4 && y < y2 + 4)
      if (b.hidden) continue
      b.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px)'
      b.classList.toggle('left', side < 0)
      b.classList.toggle('dot', hideName)
      if (!hideName)
        occupied.push([
          Math.min(x - 9, x + side * (width + 12)),
          y - (mine ? 19 : 11),
          Math.max(x + 9, x + side * (width + 12)),
          y + (mine ? 19 : 11),
        ])
    }
    const coord = document.querySelector('#coord')
    if (coord)
      coord.textContent =
        Math.abs(lat).toFixed(1) +
        '° ' +
        (lat >= 0 ? 'N' : 'S') +
        '   ' +
        Math.abs((((lon % 360) + 540) % 360) - 180).toFixed(1) +
        '° ' +
        (Math.sin(lon * D) >= 0 ? 'E' : 'W')
  }
  resize()
  return {
    draw,
    focus,
    resize,
    set,
    magnify,
    renderer,
    setCamera: (c) => {
      cruise = c
    },
    center: () => {
      focus(me, true)
    },
  }
}
