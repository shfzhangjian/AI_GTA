import * as T from 'three'
import { mesh, createHero, populate, marine } from './meshes.mjs'
import { fleet } from './voyage.mjs'
import { powers } from './powers.mjs'
import { ports } from './islands.mjs'
import { openGlobe } from './globe.mjs'
import { atmosphere, wave } from './atmosphere.mjs'
import { terrain, resources, salvage, obstacles, sin, cos, hypot, clamp, tau } from './world.mjs'
import { Soundscape } from './audio.mjs'
import { init, hud, panel, canBuild, names, recipes, items, $ } from './ui.mjs'
const scene = new T.Scene()
$('view').addEventListener('webglcontextcreationerror', () => {
  document.body.innerHTML =
    '<main style="max-width:480px;margin:25vh auto;padding:24px"><h1>潮生岛</h1>无法启动 3D 画面。请在支持 WebGL 2 的浏览器中打开游戏，启用硬件加速后重试。</main>'
})
const renderer = new T.WebGLRenderer({
  canvas: document.querySelector('#view'),
  antialias: true,
  powerPreference: 'high-performance',
})
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFSoftShadowMap
const cam = new T.PerspectiveCamera(55, 1, 0.065, 430)
function resize() {
  renderer.setPixelRatio(Math.min(1.65, devicePixelRatio, Math.sqrt(2600000 / innerWidth / innerHeight)))
  renderer.setSize(innerWidth, innerHeight)
  cam.aspect = innerWidth / innerHeight
  cam.updateProjectionMatrix()
}
resize()
scene.add(cam)
window.addEventListener('resize', resize)
const sky = atmosphere(scene),
  world = populate(scene),
  hero = createHero(scene, cam),
  ocean = marine(scene)
for (let a of resources) {
  let o = (a.o = mesh(a.name))
  o.position.set(a.x, a.y, a.z)
  o.rotation.y = a.r
  scene.add(o)
}
const trial = new URLSearchParams(location.search).get('demo') === 'storm'
const audio = new Soundscape(),
  key = 'coralbound_save_v1'
const spawn = () => ({
  x: 0,
  y: terrain(0, 0) + 0.877,
  z: 0,
  under: false,
  swimming: false,
  facing: 0.34,
  hp: 100,
  food: 86,
  water: 78,
  air: 100,
})
let state = {
  p: spawn(),
  inv: Object.fromEntries(items.map((i) => [i, 0])),
  hour: 8.5,
  built: [],
  taken: {},
  won: false,
  yaw: 0.34,
  muted: false,
}
// The public sailing preview is a disposable session. Never load or change a survival save here.
if (trial) {
  const raft = { x: 13, z: 5, a: 2.1 }
  Object.assign(state.p, { x: raft.x, y: 1.127, z: raft.z, facing: raft.a })
  Object.assign(state, {
    trial: true,
    rafts: [raft],
    riding: 0,
    yaw: 2.47,
    hour: 10.3,
    waypoint: 2,
    voyageTime: 14,
    storm: 1,
  })
} else {
  try {
    const data = JSON.parse(localStorage.getItem(key))
    if (data?.p && data.inv && data.built) state = data
  } catch {}
}
state.seen ??= []
state.catchTimes ??= {}
state.firstPerson ??= false
state.maskView ??= true
state.gear ??= false
state.salvaged ??= false
// An older save may already be underwater and have no equipment.
if (!state.gear && state.p.under) {
  state.p.under = false
  state.p.y = -0.235
  state.p.air = 100
}
const crate = mesh(salvage.name)
const beacon = new T.Vector3()
scene.add(crate)
function viewMode() {
  return state.p.under ? (state.maskView ? 'mask' : 'third') : state.firstPerson ? 'first' : 'third'
}
function setView() {
  const field = p.under ? 'maskView' : 'firstPerson'
  state[field] = !state[field]
  pitch = limitPitch(pitch)
  audio.play('click')
  save()
}
function limitPitch(v) {
  return viewMode() === 'third' ? clamp(v, -0.38, 1.05) : clamp(v, -1.36, 1.45)
}
function updateSupply() {
  crate.visible = !state.gear && !state.salvaged && !p.under
  const marker = $('cache')
  marker.hidden = true
  if (!crate.visible) return
  crate.position.set(salvage.x, 0.095 + wave(salvage.x, salvage.z, t, state.storm), salvage.z)
  crate.rotation.set(0.06 * cos(t * 1.55), salvage.r + 0.09 * sin(t * 0.63), 0.08 * sin(t * 1.76))
  if ((!p.swimming && state.riding < 0) || dist(salvage) < 2.65) return
  cam.updateMatrixWorld()
  beacon.copy(crate.position)
  beacon.y += 1
  beacon.project(cam)
  if (beacon.z > 1 || beacon.z < 0 || Math.abs(beacon.x) > 0.91 || Math.abs(beacon.y) > 0.7) return
  marker.hidden = false
  marker.style.left = 50 + beacon.x * 50 + '%'
  marker.style.top = 50 - beacon.y * 50 + '%'
  marker.textContent = '沉船物资　' + Math.ceil(dist(salvage)) + ' m'
}
function craft() {
  if (state.gear) return
  if (!state.salvaged || state.inv.Coconut < 2) {
    const msg = $('panel').querySelector('p')
    msg.textContent = !state.salvaged
      ? '打开海图，游到沉船旁的橙色物资箱，按 E 打捞。'
      : '还需要 ' + (2 - state.inv.Coconut) + ' 个椰子，去岸边棕榈树下找找。'
    msg.style.color = '#ffcd97'
    audio.play('error')
    return
  }
  state.inv.Coconut -= 2
  state.salvaged = false
  state.gear = true
  menu('')
  save()
  audio.play('build')
  tell('潜水装备已制成，入水自动穿戴')
}

let p = state.p,
  yaw = state.yaw,
  pitch = 0.15,
  zoom = 5.8,
  started = false,
  t = 0,
  last = performance.now(),
  activeTime = 0,
  mode = '',
  placing = '',
  candidate = null,
  preview = null,
  turn = 0,
  action = null,
  fish = [],
  grab = 0,
  dangerCD = 0,
  notice = 0,
  fire = 0,
  live = true
let diveBlocked = false
let keys = new Set(),
  stickX = 0,
  stickZ = 0,
  drag = null,
  stickID = null
const fires = [],
  structures = [],
  gleams = []
const ripples = new T.Group()
scene.add(ripples)
for (let j = 0; j < 3; j++) {
  const circle = new T.Mesh(
    new T.RingGeometry(0.94, 1, 64),
    new T.MeshBasicMaterial({ color: 0xd3ffff, transparent: true, opacity: 0.5, depthWrite: false }),
  )
  circle.rotation.x = -Math.PI / 2
  circle.renderOrder = 4
  ripples.add(circle)
}
const dist = (a, b = p) => hypot(a.x - b.x, a.z - b.z)
audio.mute(state.muted)
init()
if (trial) $('brand').querySelector('small').textContent = '风暴试航'
const boats = fleet(scene, state, audio, tell, save),
  abilities = powers(scene, cam, state, audio, tell, save)
let throwTime = 0,
  visibleAtlas = false,
  closeAtlas
function globe() {
  if (visibleAtlas) return
  cancel()
  menu('')
  resetInput()
  visibleAtlas = true
  save()
  function close() {
    visibleAtlas = false
    closeAtlas = null
    resetInput()
    last = performance.now()
    save()
  }
  closeAtlas = openGlobe(
    state,
    (id) => {
      boats.stop()
      state.waypoint = id
      close()
      if (id >= 0) tell(ports[id].name + '已标记　' + (state.riding < 0 ? '上筏后可自动航行' : '按 T 沿航线前进'))
    },
    close,
  )
}
function makeRaft() {
  const inv = state.inv
  const error =
    inv.BambooBundle < 4 || inv.Wood < 2 || inv.Coconut < 1
      ? '还缺材料，在岸边收集绿色竹捆、漂流木和椰子。'
      : boats.build(yaw)
  if (error) {
    const msg = $('panel').querySelector('p')
    msg.textContent = error
    msg.style.color = '#ffc18e'
    audio.play('error')
    return
  }
  menu('')
  yaw = p.facing
  pitch = 0.24
  action = null
  audio.play('build')
}
function cast(x = 0, y = 0) {
  if (!mode && !visibleAtlas && !placing && abilities.use(fish, x, y)) throwTime = 1
}
function save() {
  if (trial || !live) return false
  try {
    state.yaw = yaw
    localStorage.setItem(key, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}
function tell(msg, secs = 2.4) {
  $('toast').textContent = msg
  $('toast').classList.add('show')
  notice = performance.now() + secs * 1000
}
function resetInput() {
  keys.clear()
  drag = null
  stickX = stickZ = 0
  stickID = null
  $('joystick').firstChild.style.transform = 'none'
}
function menu(name) {
  mode = name
  resetInput()
  panel(mode, state)
  if (mode && name !== 'lost') save()
  $('panel').scrollTop = 0
}
function effect(b) {
  let g = mesh(b.name)
  g.position.set(b.x, b.y, b.z)
  g.rotation.y = b.r
  scene.add(g)
  structures.push(g)
  if (b.name === 'Firepit' || (b.name === 'Beacon' && state.won)) flame(b)
}
function flame(b) {
  let root = new T.Group()
  root.position.set(b.x, b.y + (b.name === 'Beacon' ? 2.93 : 0.34), b.z)
  scene.add(root)
  if (b.name === 'Beacon') root.scale.setScalar(1.9)
  for (let i = 0; i < 9; i++) {
    let c = new T.Mesh(
      new T.ConeGeometry(0.14, 0.64, 6),
      new T.MeshBasicMaterial({ color: i % 2 ? 0xff7314 : 0xffcf35 }),
    )
    c.position.set(0.19 * sin(i * 2.4), 0.22, 0.19 * cos(i * 2.4))
    root.add(c)
  }
  const light = new T.PointLight(0xff8126, 6, 6)
  light.position.y = 1
  root.add(light)
  fires.push(root)
}
for (let b of state.built) effect(b)
for (let a of resources) {
  const diamond = new T.Mesh(
    new T.OctahedronGeometry(0.063),
    new T.MeshBasicMaterial({ color: a.name === 'Oyster' ? 0xabffff : 0xfff3a9 }),
  )
  scene.add(diamond)
  gleams.push(diamond)
}
function markResources() {
  for (let i = 0; i < resources.length; i++) {
    let a = resources[i],
      sea = a.name === 'Oyster',
      d = dist(a)
    if (state.taken[i] <= state.hour) delete state.taken[i]
    a.o.visible = !state.taken[i] && d < 32 && (sea ? p.under : !p.under)
    let g = gleams[i]
    g.visible = a.o.visible && d < (sea ? 11 : 6)
    if (g.visible) {
      g.position.set(a.x, a.y + (sea ? 0.82 : 0.52) + sin(t * 2.8 + i) * 0.048, a.z)
      g.rotation.y = t * 2
      let s = (0.8 + 0.26 * sin(3 * t + i)) * (sea ? 2 : 1)
      g.scale.set(s * 0.76, s * 1.5, s * 0.76)
    }
  }
}
function materials(id) {
  const needs = recipes[id][1]
  if (canBuild(state, id)) return true
  const msg = Object.entries(needs)
    .filter(([k, v]) => state.inv[k] < v)
    .map(([k, v]) => names[k] + ' × ' + (v - state.inv[k]))
    .join('、')
  if (mode === 'build') {
    $('panel').querySelector('p').textContent = '还缺 ' + msg
    $('panel').querySelector('p').style.color = '#ffcf96'
  } else tell('还缺 ' + msg)
  audio.play('error')
  return false
}
function cancel() {
  if (preview) {
    scene.remove(preview)
    preview.material.dispose()
    preview = null
  }
  placing = ''
  candidate = null
  turn = 0
}
function begin(id) {
  if (state.riding >= 0) {
    $('panel').querySelector('p').textContent = '先下筏，再到岸上建造。'
    return
  }
  if (!materials(id)) return
  cancel()
  menu('')
  placing = id
  preview = mesh(
    id,
    new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0.53,
      color: 0x82ffcf,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  )
  preview.castShadow = false
  scene.add(preview)
  position()
}
function position() {
  const r = recipes[placing][2],
    d = r + 1.85,
    x = p.x + d * sin(yaw),
    z = p.z - d * cos(yaw),
    y = terrain(x, z)
  let problem = ''
  for (let i = 0; i < 8; i++) {
    const floor = terrain(x + r * sin((tau * i) / 8), z + r * cos((tau * i) / 8))
    if (Math.abs(floor - y) > 0.44) problem = '坡度太大'
    if (floor < 0.05) problem = '靠岸太近'
  }
  if (
    state.built.some((b) => dist({ x, z }, b) < r + recipes[b.name][2] + 0.15) ||
    obstacles.some(([a, b, w]) => hypot(x - a, z - b) < r + w * 0.85)
  )
    problem = '位置被占用'
  if (y < 0.12 || p.swimming) problem = '请移到陆地'
  preview.position.set(x, y, z)
  preview.rotation.y = -yaw + turn
  preview.material.color.set(problem ? 0xff685e : 0x7affcf)
  candidate = { x, y, z, name: placing, r: -yaw + turn, problem }
}
function place() {
  position()
  if (candidate.problem) {
    tell(candidate.problem + '，请换个位置')
    audio.play('error')
    return
  }
  if (!materials(placing)) return
  for (let [k, v] of Object.entries(recipes[placing][1])) state.inv[k] -= v
  state.built.push(candidate)
  effect(candidate)
  tell(names[placing] + '已建成')
  grab = 1
  audio.play('build')
  cancel()
  save()
}
function eat() {
  if (!state.inv.Coconut) {
    tell('在棕榈树旁寻找椰子')
    return
  }
  if (p.food >= 99 && p.water >= 99) {
    tell('已经吃饱喝足了')
    return
  }
  state.inv.Coconut--
  p.food = clamp(p.food + 24, 0, 100)
  p.water = clamp(p.water + 38, 0, 100)
  audio.play('eat')
  tell('吃下椰子　饱腹 +24　水分 +38')
  save()
}
function interact() {
  if (placing) return place()
  if (!action) {
    tell(p.under ? '靠近小鱼或发光的贝壳' : '靠近标有金色光点的物资或营地设施')
    return
  }
  const { obj: a, index: i, type } = action
  grab = 1
  if (type === 'board') {
    boats.ride(i)
    yaw = p.facing
    pitch = 0.24
    tell('已上筏　按 G 进入地球视角')
  } else if (type === 'leave') {
    boats.off()
    pitch = 0.16
  } else if (type === 'cargo') {
    state.salvaged = true
    tell('已打捞镜片和橡胶，打开制作菜单组装潜水装备')
    audio.play('gather')
  } else if (type === 'resource') {
    const amount = a.name === 'Wood' || a.name === 'Stone' || a.name === 'BambooBundle' ? 2 : 1
    state.inv[a.name] += amount
    state.taken[i] = state.hour + 12
    tell(names[a.name] + '  +' + amount + (a.name === 'Coconut' ? '　按 3 食用' : ''))
    audio.play('gather')
    markResources()
  } else if (type === 'fish') {
    state.catchTimes[fish.indexOf(a)] = state.hour + 6
    a.body.visible = false
    state.inv.Fish++
    tell('鲜鱼  +1　回营火旁烤熟')
    audio.play('gather')
  } else if (a.name === 'Hut') {
    state.hour = Math.floor((state.hour + 17) / 24) * 24 + 7
    p.hp = 100
    p.water = Math.max(25, p.water - 10)
    p.food = Math.max(25, p.food - 10)
    tell('清晨醒来，生命已恢复')
    audio.play('surface')
  } else if (a.name === 'Firepit') {
    if (!state.inv.Fish) {
      tell('营火正在恢复生命，捕到鲜鱼后可在这里烤鱼')
      return
    }
    state.inv.Fish--
    p.food = Math.min(100, p.food + 48)
    p.hp = Math.min(100, p.hp + 15)
    tell('烤鱼　饱腹 +48　生命 +15')
    audio.play('eat')
  } else if (a.name === 'Still') {
    if (a.ready > state.hour) {
      tell('露水正在凝结，稍后再来')
      return
    }
    p.water = Math.min(100, p.water + 58)
    a.ready = state.hour + 1.5
    tell('喝下淡水　水分 +58')
    audio.play('eat')
  } else if (a.name === 'Beacon') {
    if (state.won) return tell('救援已经抵达，继续自由探索吧')
    if (!['Hut', 'Firepit'].every((id) => state.built.some((b) => b.name === id)))
      return tell('先建好营火和庇护所，再呼叫救援')
    state.won = true
    flame(a)
    audio.play('win')
    menu('win')
  }
  action = null
  save()
}
function command(cmd) {
  audio.start()
  if (cmd === 'sound') {
    state.muted = !state.muted
    audio.mute(state.muted)
    save()
    return
  }
  if (mode === 'lost' && cmd !== 'respawn') return
  if (cmd === 'respawn') {
    state.riding = -1
    boats.stop()
    let home = state.built.find((b) => b.name === 'Hut')
    Object.assign(p, spawn())
    yaw = 0.34
    pitch = 0.15
    if (home) {
      p.x = home.x
      p.z = home.z
      p.y = terrain(p.x, p.z) + 0.877
      yaw = Math.PI - home.r
      p.facing = yaw
    }
    for (let k of items) state.inv[k] = Math.ceil(state.inv[k] * 0.75)
    live = true
    menu('')
    save()
    return
  }
  if (trial && cmd === 'full') {
    const url = new URL(location.href)
    url.searchParams.delete('demo')
    location.assign(url.href)
    return
  }
  if (cmd === 'restart') {
    if (trial) return location.reload()
    live = false
    try {
      localStorage.removeItem(key)
    } catch {}
    location.reload()
    return
  }
  if (cmd === 'close') {
    menu('')
    return
  }
  if (cmd === 'save') {
    menu('')
    tell(save() ? '已保存在本机浏览器' : '浏览器未允许本地存档')
    return
  }
  if (['reset', 'pause', 'build', 'guide', 'map'].includes(cmd)) {
    if (placing) cancel()
    menu(mode === cmd ? '' : cmd)
    audio.play('click')
    return
  }
  if (cmd === 'globe') return globe()
  if (cmd === 'raft' && mode === 'build') return makeRaft()
  if (cmd === 'craft' && mode === 'build') return craft()
  if (recipes[cmd]) return begin(cmd)
  if (mode) return
  if (cmd === 'power' || cmd === 'Stone') return cast()
  if (cmd === 'pilot') return boats.togglePilot()
  if (cmd === 'camera') return setView()
  if (cmd === 'cancel') return cancel()
  if (cmd === 'use') return interact()
  if (cmd === 'Coconut') return eat()
  if (items.includes(cmd)) {
    const text = {
      Wood: '收集沙滩上的漂流木，用于建造',
      BambooBundle: '寻找沙滩上的绿色竹捆，4 份竹材可制作竹筏',
      Stone: '收集沙滩上的石块，用于建造',
      Fish: '下潜靠近小鱼后按 E 捕鱼，在营火旁烹饪',
      Oyster: '潜入东边的珊瑚礁，在贝壳处采集珍珠',
    }
    tell(text[cmd])
  }
}
function move(dt) {
  const held = (k) => Number(keys.has(k)),
    run = keys.has('ShiftLeft') || keys.has('ShiftRight') || hypot(stickX, stickZ) > 0.93
  yaw += (held('ArrowRight') - held('ArrowLeft')) * dt * 1.95
  pitch = limitPitch(pitch + (held('ArrowDown') - held('ArrowUp')) * dt * 0.97)
  let dx = held('KeyD') - held('KeyA') + stickX,
    dz = held('KeyW') - held('KeyS') + stickZ,
    len = hypot(dx, dz)
  if (state.riding >= 0) {
    boats.move(dt, dx, dz, yaw, t)
    if (boats.pilot && !drag) yaw += Math.atan2(sin(p.facing - yaw), cos(p.facing - yaw)) * (1 - Math.exp(-dt * 3))
    return { moving: false, run: false }
  }
  const v = ((p.swimming ? 3.35 : run ? 6.15 : 3.55) * dt) / Math.max(1, len),
    moving = len > 0.04
  if (moving) {
    let angle = yaw + Math.atan2(dx, dz)
    p.facing += Math.atan2(sin(angle - p.facing), cos(angle - p.facing)) * (1 - Math.exp(-13 * dt))
    let x = clamp(p.x + v * (dx * cos(yaw) + dz * sin(yaw)), -73, 73),
      z = clamp(p.z + v * (dx * sin(yaw) - dz * cos(yaw)), -73, 73)
    for (let [a, b, r, top] of obstacles) {
      const d = hypot(x - a, z - b),
        min = r + 0.26
      if (d < min && top > p.y - 0.52 && d > 0) {
        x = a + ((x - a) * min) / d
        z = b + ((z - b) * min) / d
      }
    }
    p.x = x
    p.z = z
  }
  const floor = terrain(p.x, p.z),
    was = p.under
  p.swimming = floor < -1.08
  if (p.swimming) {
    const diving = held('KeyQ') || held('ControlLeft')
    if (!state.gear && diving && !diveBlocked) {
      tell('请先制作潜水装备，按 B 查看材料')
    }
    diveBlocked = !!diving
    const rise = held('Space') - (state.gear ? diving : 0)
    if (!p.under && !rise) p.y = -0.235 + 0.035 * sin(t * 2.4)
    else p.y = clamp(p.y + rise * dt * 2.96, floor + 0.48, -0.235)
    p.under = p.y < -0.51
  } else {
    p.y = floor + 0.877
    p.under = false
  }
  if (p.under !== was) {
    audio.play(p.under ? 'dive' : 'surface')
    pitch = p.under ? clamp(pitch, 0.18, 0.72) : clamp(pitch, -0.27, 0.32)
  }
  if (!p.swimming) diveBlocked = false
  if (viewMode() !== 'third') p.facing = yaw
  return { moving, run }
}
function analyze(dt) {
  action = null
  fire = 0
  let closest = Infinity,
    nearAnimal = '',
    animalD = 6.5
  if (state.riding >= 0) {
    action = { type: 'leave', label: boats.canLand ? '靠岸下筏' : '下筏游泳' }
    closest = -1
  }
  if (!p.under && state.riding < 0) {
    const j = boats.near()
    if (j >= 0) {
      closest = Math.min(2.1, dist(state.rafts[j]))
      action = { type: 'board', index: j, label: '登上竹筏' }
    }
  }
  if (p.swimming && !p.under && !state.gear && !state.salvaged && dist(salvage) < 2.65) {
    closest = 0
    action = { type: 'cargo', obj: salvage, label: '打捞沉船物资' }
  }
  for (let [i, a] of resources.entries()) {
    if (!a.o.visible) continue
    let d = hypot(a.x - p.x, a.y + 0.44 - p.y, a.z - p.z)
    if (d < closest && d < (p.under ? 2.46 : 2.24)) {
      closest = d
      action = {
        type: 'resource',
        obj: a,
        index: i,
        label: (a.name === 'Oyster' ? '采集' : '拾取') + names[a.name],
      }
    }
  }
  for (let b of state.built) {
    let d = dist(b)
    if (b.name === 'Firepit') fire = Math.max(fire, clamp((5 - d) / 3))
    if (d < closest + 0.1 && d < recipes[b.name][2] + 1.54) {
      closest = d
      action = {
        obj: b,
        type: 'built',
        label: {
          Hut: '休息到清晨',
          Still: b.ready > state.hour ? '正在集水' : '饮用淡水',
          Firepit: state.inv.Fish ? '烤鱼' : '营火取暖',
          Beacon: state.won ? '查看信标' : '发出求救信号',
        }[b.name],
      }
    }
  }
  if (p.under)
    for (let [id, f] of fish.entries()) {
      if (state.catchTimes[id] > state.hour) f.body.visible = false
      if (!f.body.visible) continue
      let { x, y, z } = f.body.position,
        d = hypot(x - p.x, y - p.y, z - p.z)
      if (dt > 0 && d < 6.5 && !state.seen.includes(f.name)) state.seen.push(f.name)
      if (
        d < animalD &&
        (viewMode() !== 'mask' ||
          (x - p.x) * sin(yaw) * cos(pitch) - (z - p.z) * cos(yaw) * cos(pitch) - (y - p.y - 0.22) * sin(pitch) >
            d * 0.64)
      ) {
        animalD = d
        nearAnimal = '◇　' + names[f.name] + '　◇'
      }
      if (['Clownfish', 'Tang', 'Butterflyfish'].includes(f.name) && d < Math.min(2.18, closest - 0.5)) {
        closest = d
        action = { type: 'fish', obj: f, label: '捕捉' + names[f.name] }
      }
      if (
        ((f.name === 'Shark' && d < 1.9) || (f.name === 'Jellyfish' && d < 0.92)) &&
        dangerCD <= 0 &&
        !(f.boundUntil > t) &&
        dt > 0
      ) {
        p.hp -= 10
        dangerCD = 2.5
        tell('避开' + names[f.name] + '　生命 −10')
        audio.play('error')
      }
    }
  dangerCD -= dt
  p.air = clamp(p.air + dt * (p.under ? -2.14 : 16), 0, 100)
  p.water = Math.max(0, p.water - dt * 0.245)
  p.food = Math.max(0, p.food - dt * 0.179)
  p.hp = clamp(p.hp + dt * (p.air <= 0 ? -9 : p.food <= 0 || p.water <= 0 ? -2.5 : fire * 2.9), 0, 100)
  if (!p.hp) {
    closeAtlas?.()
    menu('lost')
    cancel()
  }
  return nearAnimal
}
function camera(view) {
  if (view !== 'third') {
    const fov = (view === 'mask' ? 76 : 69) + (cam.aspect < 1 ? 7 : 0)
    if (cam.fov !== fov) {
      cam.fov = fov
      cam.updateProjectionMatrix()
    }
    const eye = p.under
      ? Math.min(-0.23, p.y + 0.22)
      : p.swimming
        ? 0.36 + wave(p.x, p.z, t, state.storm)
        : p.y + 0.72
    cam.position.set(p.x, eye, p.z)
    cam.rotation.set(-pitch, -yaw, 0, 'YXZ')
    return
  }

  let D = zoom * (p.under ? 0.73 : state.riding >= 0 ? 1.48 : 1),
    a = sin(yaw),
    b = cos(yaw),
    height = p.y + (p.under ? 0.16 : p.swimming ? 0.71 : state.riding >= 0 ? 1.18 : 0.94)
  let h = height + D * Math.tan(pitch)
  if (p.under) h = Math.min(-0.23, h)
  let d = D,
    y = h
  // Shorten the camera boom where terrain, palms or stone obstruct the sight line.
  for (let i = 1; i <= 14; i++) {
    const f = i / 14,
      r = D * f,
      xx = p.x - a * r,
      zz = p.z + b * r,
      yy = height + (h - height) * f
    if (p.under) continue
    if (
      obstacles.some(
        ([x, z, w, top]) =>
          Math.abs(x - xx) < w + 0.14 &&
          Math.abs(z - zz) < w + 0.14 &&
          hypot(x - xx, z - zz) < w + 0.14 &&
          top > yy,
      )
    ) {
      d = Math.max(1.24, r - 0.48)
      break
    }
  }
  if (p.under) {
    while (d > 1.45 && terrain(p.x - a * d, p.z + b * d) > -0.42) d -= 0.1
    for (let i = 2; i <= 10; i++) {
      let f = i / 10,
        floor = terrain(p.x - a * d * f, p.z + b * d * f)
      h = Math.max(h, height + (floor + 0.35 - height) / f)
    }
    h = Math.min(-0.16, h)
  }
  const x = p.x - a * d,
    z = p.z + b * d
  y = p.under ? h : height + (h - height) * (d / D)
  y = Math.max(y, terrain(x, z) + 0.38)
  if (p.under) y = Math.min(-0.132, y)
  else y = Math.max(0.25 + wave(x, z, t, state.storm), y)
  const fov = p.under ? Math.min(89, 60 + Math.max(0, 3.7 - d) * 15) : 55
  if (cam.fov !== fov) {
    cam.fov = fov
    cam.updateProjectionMatrix()
  }
  cam.position.set(x, y, z)
  cam.rotation.set(-Math.atan2(y - height, d), -yaw, 0, 'YXZ')
}
function gesture() {
  if (!started) {
    started = true
    audio.start()
  }
}
addEventListener('keydown', (e) => {
  const c = e.code
  gesture()
  if (e.metaKey || e.altKey || (e.ctrlKey && e.code !== 'ControlLeft')) return
  if (visibleAtlas) {
    if (
      state.riding >= 0 &&
      ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(c)
    ) {
      e.preventDefault()
      keys.add(c)
    }
    if (state.riding >= 0 && c === 'KeyT' && !e.repeat) boats.togglePilot()
    return
  }
  if (['Space', 'ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'KeyQ', 'KeyW', 'KeyE'].includes(c))
    e.preventDefault()
  if (e.repeat) return
  if (c === 'Escape') {
    if (mode !== 'lost') {
      if (placing) cancel()
      else menu(mode ? '' : 'pause')
    }
    return
  }
  if (mode) {
    if ((mode === 'build' && c === 'KeyB') || ((mode === 'guide' || mode === 'map') && c === 'KeyH')) menu('')
    return
  }
  keys.add(c)
  const cmd =
    {
      KeyE: 'use',
      KeyB: 'build',
      KeyH: 'map',
      KeyM: 'sound',
      KeyV: 'camera',
      KeyF: 'power',
      KeyG: 'globe',
      KeyT: 'pilot',
    }[c] ||
    (/^Digit[1-6]$/.test(c) && items[+c[5] - 1])
  if (cmd) command(cmd)
  if (placing && c === 'KeyR') turn += Math.PI / 4
})
addEventListener('keyup', (e) => keys.delete(e.code))
function setStick(e) {
  const b = $('joystick').getBoundingClientRect()
  let u = (e.clientX - b.left - b.width / 2) / (0.4 * b.width),
    v = (e.clientY - b.top - b.height / 2) / (0.4 * b.height),
    l = Math.max(1, hypot(u, v))
  stickX = u / l
  stickZ = -v / l
  $('joystick').firstChild.style.transform = 'translate(' + stickX * 62 + '%,' + -stickZ * 62 + '%)'
}
document.addEventListener('pointerdown', (e) => {
  if (visibleAtlas) return
  if (!mode) gesture()
  const btn = e.target.closest('button')
  if (btn) {
    btn.blur()
    if (btn.dataset.hold) {
      keys.add(btn.dataset.hold)
      btn.setPointerCapture(e.pointerId)
    }
    return
  }
  if (e.target === $('overlay') && mode !== 'lost') {
    menu('')
    return
  }
  if (mode) return
  if (e.target.closest('#joystick')) {
    stickID = e.pointerId
    $('joystick').setPointerCapture(stickID)
    setStick(e)
  } else if (e.target === $('view')) {
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId, travel: 0 }
    e.target.setPointerCapture(e.pointerId)
  }
})
document.addEventListener('click', (e) => {
  const btn = e.target.closest('button')
  if (btn?.dataset.do) {
    btn.blur()
    command(btn.dataset.do)
  }
})
addEventListener('pointermove', (e) => {
  if (e.pointerId === stickID) setStick(e)
  if (drag?.id === e.pointerId) {
    drag.travel += hypot(e.clientX - drag.x, e.clientY - drag.y)
    yaw -= (e.clientX - drag.x) * 0.0052
    pitch = limitPitch(pitch - (e.clientY - drag.y) * 0.0042)
    drag.x = e.clientX
    drag.y = e.clientY
  }
})
function release(e) {
  if (drag?.id === e.pointerId) {
    if (drag.travel < 5 && e.type === 'pointerup' && e.button === 0 && (p.under || state.inv.Stone > 0))
      cast((2 * e.clientX) / innerWidth - 1, 1 - (2 * e.clientY) / innerHeight)
    drag = null
  }
  if (stickID === e.pointerId) {
    stickID = null
    stickX = stickZ = 0
    $('joystick').firstChild.style.transform = 'none'
  }
  const hold = e.target.closest?.('button')?.dataset.hold
  if (hold) keys.delete(hold)
}
addEventListener('pointerup', release)
addEventListener('pointercancel', release)
$('view').addEventListener('wheel', (e) => {
  if (!mode && viewMode() === 'third') zoom = clamp(zoom + e.deltaY * 0.006, 3.3, 9.3)
})
$('view').addEventListener('contextmenu', (e) => e.preventDefault())
addEventListener('blur', () => {
  resetInput()
  if (started && !mode) save()
})
addEventListener('pagehide', () => {
  if (started) save()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    resetInput()
    if (visibleAtlas) closeAtlas?.()
    if (started && !mode) menu('pause')
    audio.mute(true)
  } else {
    audio.mute(state.muted)
    last = performance.now()
  }
})
let animal = '',
  lastSave = 0
function frame(now) {
  requestAnimationFrame(frame)
  let dt = clamp((now - last) / 1000, 0, 0.088)
  last = now
  if (now > notice) $('toast').classList.remove('show')
  if (mode || document.hidden) return
  if (visibleAtlas) {
    if (state.riding >= 0) {
      const held = (a, b) => Number(keys.has(a) || keys.has(b))
      t += dt
      state.hour += dt * 0.05
      boats.weather(dt)
      boats.move(
        dt,
        held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft'),
        held('KeyW', 'ArrowUp') - held('KeyS', 'ArrowDown'),
        0,
        t,
      )
      boats.render(t, dt)
      analyze(dt)
      audio.update(dt, { under: false, swimming: false, moving: false, storm: state.storm })
      activeTime += dt
      if (activeTime > lastSave + 7) {
        save()
        lastSave = activeTime
      }
    }
    return
  }
  t += dt
  const step = started ? dt : 0
  activeTime += step
  state.hour += step * 0.05
  boats.weather(step)
  const { moving, run } = move(step)
  const pose = boats.render(t, step)
  sky(p, t, state.hour % 24, state.storm)
  world(p, p.under, t)
  fish = ocean(p, t)
  markResources()
  abilities.update(dt, t, fish)
  throwTime = Math.max(0, throwTime - dt * 2.45)
  animal = analyze(step)
  grab = Math.max(0, grab - dt * 2.76)
  const view = viewMode()
  camera(view)
  const bob = p.swimming && !p.under ? wave(p.x, p.z, t, state.storm) : 0
  hero(p, dt, t, moving, run, grab, view, state.gear, pose, bob, throwTime)
  updateSupply()
  if (placing) position()
  ripples.visible = p.swimming && !p.under
  if (ripples.visible) {
    ripples.position.set(p.x, bob + 0.027, p.z)
    ripples.children.forEach((c, i) => {
      let k = (t * 0.59 + i / 3) % 1
      c.scale.setScalar(k * 1.22 + 0.42)
      c.material.opacity = (1 - k) * 0.51
    })
  }
  for (let o of structures) o.visible = !p.under
  for (let root of fires) {
    root.visible = !p.under
    root.children.forEach((c, i) => {
      if (c.isLight) c.intensity = 6 + sin(15 * t)
      else {
        c.scale.y = 1 + 0.31 * sin(t * 10 + i * 3)
        c.rotation.z = 0.29 * cos(9 * t + i * 4)
      }
    })
  }
  hud(
    p,
    state,
    yaw,
    action?.label,
    animal,
    state.muted,
    view,
    placing && (candidate?.problem || '放置' + names[placing]),
    boats,
    abilities.cool,
  )
  audio.update(dt, {
    under: p.under,
    swimming: p.swimming,
    moving,
    fire,
    storm: state.storm,
    night: state.hour % 24 > 18 || state.hour % 24 < 6,
  })
  if (activeTime > lastSave + 7 && mode !== 'lost') {
    save()
    lastSave = activeTime
  }
  renderer.render(scene, cam)
}
frame(last)
