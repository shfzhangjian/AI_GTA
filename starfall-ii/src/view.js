import * as Garden from './garden.js'
import { Impact } from './impact.js'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { HEROES as H, IDS, clamp } from './data.js'
import { d, face } from './nav.js'
const V = T.Vector3,
  C = T.Color,
  loader = new GLTFLoader(),
  models = {},
  pending = {}
export async function obtain(name) {
  if (models[name]) return models[name]
  if (!pending[name])
    pending[name] = (async () => {
      let s = window.RES[name]
      if (!s) throw Error('找不到模型 ' + name)
      let gz = Uint8Array.from(atob(s), (a) => a.charCodeAt(0))
      const data = await new Response(
        new Blob([gz]).stream().pipeThrough(new DecompressionStream('gzip')),
      ).arrayBuffer()
      let gltf = await loader.parseAsync(data, '')
      gltf.scene.traverse((o) => {
        if (o.isMesh) {
          o.frustumCulled = !o.isSkinnedMesh
          o.material.shadowSide = T.DoubleSide
        }
      })
      models[name] = gltf
      delete window.RES[name]
      return gltf
    })()
  return pending[name]
}
let redMats = new Map()
const eyes = id => 2.247 + (id==='storm' ? .123 : id==='moon' ? -.05 : 0)
class Figure {
  constructor(name, team = 0, hero = false) {
    this.name = name
    let model = models[name]
    const obj = (this.obj = clone(model.scene))
    this.mixer = new T.AnimationMixer(obj)
    this.flash={value:0};this.freeze=0;this.dx=0;this.dz=0;this.kick=0
    this.privateMaterials=[]
    this.clips = Object.fromEntries(model.animations.map((a) => [a.name, this.mixer.clipAction(a)]))
    obj.traverse((o) => {
      if (o.isMesh) {
        if (team === 1 && o.material.name.startsWith('Team')) {
          let m = o.material
          if (!redMats.has(m)) {
            let r = m.clone()
            r.color.set(m.name === 'Team' ? '#ed263c' : '#ff7163')
            if (r.emissive) r.emissive.set(m.name === 'Team' ? '#2e000a' : '#ff2434')
            redMats.set(m, r)
          }
          o.material = redMats.get(m)
        }
        o.castShadow = true
        o.receiveShadow = false
        // Per-instance tint, lit silhouette and a very short impact flash.
        const material = o.material.clone()
        o.material=material
        this.privateMaterials.push(material)
        const pulse=this.flash
        material.customProgramCacheKey=()=>hero?'star-hero-v2':'star-companion-v2'
        material.onBeforeCompile=shader=>{
          shader.uniforms.hitHeat=pulse
          shader.fragmentShader='uniform float hitHeat;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
             ${hero?`float contour=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.3);
             outgoingLight+=vec3(.23,.43,.65)*contour*(.45+.55*normal.y);`:''}
             outgoingLight=mix(outgoingLight,vec3(1.8,1.27,.74),hitHeat*.76);
             #include <opaque_fragment>
          `)
        }
      }
    })
    this.play('Idle')
    if (this.current) this.current.time = Math.random() * this.current.getClip().duration
  }
  dispose(){
    this.mixer.stopAllAction()
    this.obj.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose()})
    for(let m of this.privateMaterials)m.dispose()
  }
  play(name, t, seq = 0) {
    if (this.pose === name && this.seq === seq) return
    const act = this.clips[name]
    if (!act) return
    if (this.current && act !== this.current) this.current.fadeOut(0.104)
    this.current = act
    this.pose = name
    this.seq = seq
    act.reset().setEffectiveWeight(1).setEffectiveTimeScale(1)
    if (name !== 'Idle' && name !== 'Run' && name!=='Portrait') {
      act.setLoop(T.LoopOnce, 1)
      act.clampWhenFinished = true
      act.setDuration(t || act.getClip().duration)
    }
    act.fadeIn(0.09).play()
  }
}
function sun(scene, hex, power, x, y, z) {
  let light = new T.DirectionalLight(hex, power)
  light.position.set(x, y, z)
  scene.add(light)
  return light
}
function showcaseLight(s) {
  s.add(new T.HemisphereLight(0xfff5df, 0xb9d8ff, 1.95))
  sun(s, 0xffe6c4, 2.15, 4, 6, 4)
  sun(s, 0x94cbff, 1.6, -4, 2, 2)
  sun(s, 0xffcd82, 3.3, 2, 2, -3)
}
function radial(c1, c2, sz = 128) {
  let c = document.createElement('canvas')
  c.width = c.height = sz
  let ctx = c.getContext('2d'),
    g = ctx.createRadialGradient(sz / 2, sz / 2, 0, sz / 2, sz / 2, sz / 2)
  g.addColorStop(0, c1)
  g.addColorStop(1, c2)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, sz, sz)
  return new T.CanvasTexture(c)
}
const shadowMap = radial('rgba(12,11,30,.93)', 'rgba(7,13,15,0)'),
  gleam = radial('rgba(255,255,255,1)', 'rgba(255,255,255,0)')
function contact(r, o = 0.87) {
  let a = new T.Mesh(
    sq,
    new T.MeshBasicMaterial({ map: shadowMap, transparent: true, depthWrite: false, opacity: o }),
  )
  a.rotation.x = -Math.PI / 2
  a.position.y = 0.087
  a.scale.set(r * 2.6, r * 2.3, 1)
  return a
}
const sq = new T.PlaneGeometry()
function atmosphere(scene) {
  const material = new T.ShaderMaterial({
    depthWrite: false,
    depthTest: false,
    uniforms: { t: { value: 0 }, ratio: { value: 1 } },
    vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy*2.,.999,1.);}`,
    fragmentShader: `
 varying vec2 v; uniform float ratio;uniform float t;
 float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float noise(vec2 p){
  vec2 q=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(q),hash(q+vec2(1,0)),f.x),mix(hash(q+vec2(0,1)),hash(q+1.),f.x),f.y);
 }
 float fbm(vec2 p){float n=0.;float a=.5;for(int i=0;i<6;i++){n+=noise(p)*a;p=p*2.01+vec2(8.2,2.4);a*=.5;}return n;}
 void main(){
 vec2 k=vec2((v.x-.8)*ratio,v.y-.72);
 float r=length(k);float h=smoothstep(.35,1.,v.y);
 vec3 base=mix(vec3(.98,.81,.6),vec3(.027,.17,.295),pow(h,.6));
 base=mix(base,vec3(.13,.46,.58),smoothstep(.6,.1,v.y));
 float n=fbm(k*vec2(3.6,7.)+.008*t+vec2(41.0,52.4));
 float plume=smoothstep(.45,.74,n+(.60-v.y)*.36);
 base=mix(base,mix(vec3(.9,.9,.77),vec3(1.,.65,.37),exp(-r*3.)),plume*.84);
 base+=vec3(1.,.59,.22)*exp(-r*4.)*.75;
 base+=vec3(1.,.9,.6)*(.52*exp(-r*9.)+(1.-smoothstep(.061,.063,r)));
 base+=vec3(.038,.062,.08)*noise(v*vec2(44,125)+.03*t);
 gl_FragColor=vec4(base,1.);}
 `,
  })
  let m = new T.Mesh(sq, material)
  m.frustumCulled = false
  m.renderOrder = -99
  scene.add(m)
  return material.uniforms
}
function dust(scene) {
  let g = new T.BufferGeometry(),
    p = []
  for (let i = 0; i < 360; i++)
    p.push((Math.random() - 0.5) * 10, Math.random() * 5 - 1, Math.random() * 5.5 - 3)
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  let a = new T.Points(
    g,
    new T.PointsMaterial({
      map: gleam,
      size: 0.03,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      color: 0xffda8b,
    }),
  )
  scene.add(a)
  return a
}
export class View {
  constructor(canvas) {
    this.canvas = canvas
    this.r = new T.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    })
    this.r.setPixelRatio(Math.min(devicePixelRatio, 1.55))
    this.portrait=false;this.closeUp=0;this.avatars = {}
    this.r.shadowMap.enabled=true;this.r.shadowMap.type=T.PCFShadowMap
    this.shakeOn=!matchMedia('(prefers-reduced-motion: reduce)').matches
    this.punch=0;this.impactX=0;this.impactZ=0;this.kick=0
    this.clock = 0
    this.zoom = 1
    this.mode = 'menu'
    this.shake = 0
    this.menu = new T.Scene()
    this.menu.fog = new T.FogExp2(0x9bc1d2, 0.043)
    this.cam = new T.PerspectiveCamera(36, 1, 0.085, 95)
    this.cam.position.set(0, 1.92, 5.38)
    this.cam.lookAt(0, 1.27, 0)
    this.sky = atmosphere(this.menu)
    this.dust = dust(this.menu)
    showcaseLight(this.menu)
    this.shadow = contact(0.64)
    this.shadow.position.y = 0.019
    this.menu.add(this.shadow)
    this.ray = new T.Raycaster()
    this.ground = new T.Plane(new V(0, 1, 0), 0)
    this.world = new T.Scene()
    this.world.background = new C('#417a89')
    this.gameCam = new T.PerspectiveCamera(40, 1, 0.7, 140)
    this.world.add(new T.HemisphereLight(0xf1fdff, 0xd1dafa, 1.85))
    this.key=sun(this.world, 0xfff2d3, 1.94, -30, 55, 25)
    this.world.add(this.key.target)
    this.key.castShadow=true
    Object.assign(this.key.shadow.camera,{left:-21,right:21,top:21,bottom:-21,near:22,far:103})
    this.key.shadow.camera.updateProjectionMatrix()
    this.key.shadow.mapSize.set(1024,1024)
    this.key.shadow.normalBias=.018;this.key.shadow.bias=-.00032;this.key.shadow.radius=2.5
    this.pulse=new T.PointLight(0xffda97,0,8,1.7);this.world.add(this.pulse)
    this.jewel=new T.PointLight(0xffd787,.38,2.8,1.5);this.menu.add(this.jewel)
    this.jewel.position.set(1,1.75,1.05)
    this.center = new V()
    this.cameraPan = null
    this.entities = new Map()
    this.effects = []
    this.pool = {}
    this.resize()
  }
  resize() {
    let w = (this.w = innerWidth),
      h = (this.h = innerHeight)
    this.r.setSize(w, h, false)
    this.cam.aspect = w / h
    let dx = w / h < 0.94 ? -0.121 : -0.043
    this.cam.fov = w / h < 0.94 ? 43 : 36
    this.cam.setViewOffset(w, h, dx * w, 0, w, h)
    this.sky.ratio.value = w / h
    this.gameCam.aspect = w / h
    this.gameCam.updateProjectionMatrix()
  }
  async load(cb) {
    const a = document.createElement('canvas')
    a.width = a.height = 224
    let s = new T.Scene(),
      cam = new T.OrthographicCamera(-0.309, 0.309, 0.309, -0.309, 0.1, 30)

    showcaseLight(s)
    this.r.setPixelRatio(1)
    this.r.setSize(224, 224, false)
    await Promise.all(IDS.map((n) => obtain(n)))
    for (let n of IDS) {
      const b = new Figure(n, 0, true)
      cam.position.set(0,eyes(n)+.025,4)
      cam.lookAt(0,eyes(n)+.025,0)
      b.obj.rotation.y = 0.14
      b.current.time = 0
      b.mixer.update(0.2)
      s.add(b.obj)
      this.r.render(s, cam)
      s.remove(b.obj)
      this.avatars[n] = this.canvas.toDataURL();b.dispose()
    }
    this.r.setPixelRatio(Math.min(devicePixelRatio, 1.55))
    this.resize()
    await obtain('skycourt')
    const stage = models.skycourt.scene
    this.menu.add(stage)
    this.wheel = stage.getObjectByName('Astrolabe')
    this.wheel.traverse((o) => {
      if (o.isMesh) {
        o.material.transparent = true
        o.material.opacity = 0.8
        o.material.depthWrite = false
      }
    })
    cb?.()
  }
  async loadGame() {
    await Promise.all(Object.keys(window.RES).map(obtain))
    if (!this.arena) {
      this.arena = models.arena.scene
      this.world.add(this.arena)
      this.garden = Garden.wakeGarden(this.arena);this.impact=new Impact(this.world,models)
      this.arena.traverse((o) => {
        if (!o.isMesh) return
        o.receiveShadow=!o.material.transparent
        if (o.material.name === 'Garden_River') this.river = o.material
        o.updateMatrix()
        o.matrixAutoUpdate = false
      })
    }
  }
  select(name) {
    if (this.active){this.menu.remove(this.active.obj);this.active.dispose()}
    this.jewel.color.set(H[name].color)
    let a = (this.active = new Figure(name, 0, true))
    this.rotation = 0.16
    this.preview = 0
    this.arrive = 0
    this.menu.add(a.obj)
    a.mixer.update(0.21)
    this.studio?.select()
  }
  action(n) {
    let pose = ['Cast', 'Skill', 'Ult'][n]
    if(this.studio?.enabled){this.studio.choose(pose);return}
    this.portrait=false;this.preview = [1, 1, 1.6][n]
    this.active.play(pose, this.preview, ++this.active.seq + 2)
  }
  drawMenu(dt) {
    if (!this.active) return
    let t = (this.clock += dt),
      a = this.active
    this.preview -= dt
    this.arrive += dt
    this.closeUp+=(Number(this.portrait)-this.closeUp)*(1-Math.exp(-dt*7.5))
    const blend=this.closeUp
    const narrow=this.w/this.h<.94
    const eyeY={sun:2.248,frost:2.26,storm:2.44,jade:2.246,moon:2.188,ember:2.245}[a.name]
    const tall=a.name==='storm'||a.name==='sun'
    const aim=tall?1.382:1.27
    this.cam.position.set(0,1.53*(1-blend)+(eyeY+.051)*blend,5.26-2.06*blend)
    this.cam.lookAt(0,(narrow ? .919 : aim)*(1-blend)+eyeY*blend,0)
    this.cam.fov=(narrow?46:tall?38.8:36.5)*(1-blend)+(narrow?22.5:14.9)*blend;this.cam.updateProjectionMatrix()
    if(this.studio?.enabled)this.studio.step(dt)
    else {
    if (this.preview <= 0) a.play(this.portrait&&a.clips.Portrait?'Portrait':'Idle')
    a.mixer.update(dt)
    }
    a.obj.rotation.y = this.rotation + (this.studio?.enabled?0:0.045 * Math.sin(t * 0.85) - 0.6 * Math.exp(-this.arrive * 8))
    a.obj.position.y = 0.015 + 0.06 * Math.exp(-this.arrive * 9)
    this.wheel.rotation.y = t * 0.035
    this.sky.t.value = t
    this.jewel.position.x=-.66+.58*Math.sin(.92*t)
    this.jewel.position.y=1.5+.53*Math.cos(1.3*t)
    this.jewel.intensity=.67+.22*Math.sin(3*t)+Math.max(0,this.preview)*2
    this.dust.rotation.y = t * 0.065
    this.dust.position.y = Math.sin(t * 0.56) * 0.23
    this.r.render(this.menu, this.cam)
    if(this.studio?.enabled)this.studio.draw()
  }
  start(match) {
    this.clear()
    this.arena.visible = !match.bridge
    if (match.bridge) {
      if (!this.bridge) {
        this.bridge = models.skybridge.scene
        this.world.add(this.bridge)
        this.skyWeather=Garden.wakeSkybridge?.(this.bridge)
        this.bridge.traverse(o=>{if(o.isMesh)o.receiveShadow=!o.material.transparent})
        let mats = new Set()
        this.bridge.traverse((o) => {
          if (o.isMesh && /Frost_(Runes|Restore|Aurora)/.test(o.material.name)) mats.add(o.material)
        })
        this.iceMats = [...mats]
      }
      for (let p of match.shrines) this.bindFx(p, 'ring', true, 'ring', '#48ffc0', p.x, 0.12, p.z, 1.23, 0)
    }
    if (this.bridge) this.bridge.visible = match.bridge
    this.world.background.set(match.bridge ? '#101c3b' : '#417a89')
    this.match = match
    this.mode = 'fight'
    this.center.set(match.me.x, 0, match.me.z)
    this.cameraPan = null
    this.shake = 0
    this.kick=this.punch=this.pulse.intensity=0
    this.zoom = match.bridge ? 1.18 : 1.07
    this.placeCamera(1)
  }
  strike(e,m){
    this.impact?.event(e,m)
    if(e.type==='cast'&&e.u===m.me&&e.i===2)this.punch=.032
    if(e.type!=='damage'||(e.a!==m.me&&e.b!==m.me))return
    let {a,b}=e,attacker=this.entities.get(a),victim=this.entities.get(b)
    let weight=e.crit?1.28:e.amt>300?1.14:e.skill?.82:a.range<4?.77:.5
    const l=Math.hypot(b.x-a.x,b.z-a.z)||1
    const dx=(b.x-a.x)/l,dz=(b.z-a.z)/l
    if(victim){
     victim.flash.value=Math.min(1,weight+.08)
     victim.dx=dx;victim.dz=dz;victim.kick=b.structure?0:weight*(b.boss?.065:.17)
     victim.freeze=.047*weight
    }
    if(attacker&&a===m.me&&a.range<4&&!e.skill)attacker.freeze=.051*weight
    if(a===m.me&&e.amt>0){
      if(this.kick<.25){
       this.impactX=dx;this.impactZ=dz;this.kick=weight
       this.punch=Math.max(this.punch,weight*.015)
      }
      this.pulse.position.set(b.x,1.9,b.z)
      this.pulse.color.set(e.crit?'#ffe289':H[a.kind]?.color||'#ffd8a2')
      this.pulse.intensity=weight*8
    }
  }
  clear() {
    this.impact?.clear()
    for (let a of this.entities.values()) this.remove(a)
    this.entities.clear()
    for (let f of this.effects) this.free(f)
    for (let p of this.match?.shrines || []) if (p.ring) this.free(p.ring)
    this.effects = []
    this.mode = 'menu'
    this.match = null
  }
  remove(a) {
    this.world.remove(a.obj, a.shadow)
    a.shadow.material.dispose()
    for (let k of ['shield', 'recall', 'ring']) if (a[k]) this.free(a[k])
    a.dispose()
  }
  screen(x, y, z) {
    const p = new V(x, y, z).project(this.gameCam)
    return [((p.x + 1) * this.w) / 2, ((1 - p.y) * this.h) / 2]
  }
  groundPoint(x, y) {
    this.ray.setFromCamera({ x: (x / this.w) * 2 - 1, y: 1 - (y / this.h) * 2 }, this.gameCam)
    return this.ray.ray.intersectPlane(this.ground, new V())
  }
  placeCamera(dt) {
    let m = this.match,
      p = this.cameraPan || m.me
    let k = 1 - Math.exp(-dt * 12)
    if (!this.cameraPan && m.me.range > 5 && m.me.hp > 0){let ahead=m.me.team?-1:1;p={x:p.x+.5*ahead,z:p.z-1.3*ahead}}
    this.center.x += (p.x - this.center.x) * k
    this.center.z += (p.z - this.center.z) * k
    let s = this.zoom * Math.max(1, Math.min(1.52, (1.55 * this.h) / this.w))
    let cam = this.gameCam
    let jiggle = this.shakeOn ? .55*this.shake :0
    this.pulse.intensity*=Math.exp(-dt*21)
    this.kick*=Math.exp(-dt*14)
    this.punch*=Math.exp(-dt*8)
    let recoil=this.shakeOn?this.kick*.13:0
    if(this.shakeOn)s*=1-this.punch
    this.shake *= Math.exp(-dt * 9)
    let t = this.center
    t.y = 0
    cam.position.set(t.x + jiggle * (Math.random() - 0.5), 16.8 * s, t.z + 12.2 * s)
    cam.lookAt(t.x+recoil*this.impactX, t.y + 0.54, t.z+recoil*this.impactZ)
    let lx=Math.round(t.x*12)/12,lz=Math.round(t.z*12)/12
    this.key.position.set(lx-30,55,lz+25)
    this.key.target.position.set(lx,0,lz)
    cam.updateMatrixWorld()
  }
  getFx(kind, color) {
    let pool = (this.pool[kind] ??= [])
    let item = pool.pop()
    if (!item) {
      let group = models['fx-' + kind].scene.clone(),
        mats = []
      group.traverse((o) => {
        if (!o.isMesh) return
        let name = o.material.name
        let m = (o.material = new T.MeshBasicMaterial({
          vertexColors: !!o.geometry.attributes.color,
          side: T.DoubleSide,
          transparent: true,
          depthWrite: false,
          blending: name.includes('Veil') ? T.AdditiveBlending : T.NormalBlending,
        }))
        m.forceSinglePass = true
        m.userData.power = name.includes('Veil') ? 0.17 : name.includes('Glow') ? 0.87 : 0.97
        m.userData.spark = name.includes('Spark')
        mats.push(m)
      })
      item = { group, mats, kind }
    }
    item.group.rotation.set(0, 0, 0)
    item.group.scale.setScalar(1)
    item.group.visible = true
    this.world.add(item.group)
    for (let m of item.mats) {
      m.color.set(color)
      if (m.userData.spark) m.color.lerp(new C(0xfffcdb), 0.53)
      else m.color.multiplyScalar(1.23)
      m.opacity = m.userData.power
    }
    return item
  }
  free(item) {
    this.world.remove(item.group)
    this.pool[item.kind].push(item)
  }
  effect(e) {
    if (Math.abs(e.x - this.center.x) > 34 || Math.abs(e.z - this.center.z) > 24) return
    const item = this.getFx(e.kind, e.color)
    item.e = e
    item.age = 0
    this.effects.push(item)
  }
  animateFx(dt) {
    for (let i = this.effects.length - 1; i >= 0; i--) {
      let f = this.effects[i],
        { group: o, e } = f
      let t = (f.age += dt) / e.duration
      if (t >= 1) {
        this.free(f)
        this.effects.splice(i, 1)
        continue
      }
      let { x, z, r, kind: k, angle: a, height: h, y = 0.097 } = e
      let target = e.target || e.end
      let pop = 1 - (1 - Math.min(1, t * 2.7)) ** 3
      o.position.set(x, y, z)
      o.rotation.y = a + (e.spin || 0) * (t - 0.5)
      let alpha = Math.min(1, (1 - t) * 3.1)
      if(this.impact&&((k==='pillar'&&h>=10)||k==='ice'||(k==='ring'&&r>=3.7)||(k==='lightning'&&y>=10)))alpha*=.25
      if (k === 'bolt' || k === 'arrow') {
        let to = new V(target.x, e.endY ?? (target.top ? target.top * 0.39 : 0.72), target.z)
        o.lookAt(to)
        o.position.lerp(to, t)
        o.scale.setScalar(r)
        alpha = 1
      } else if (k === 'lightning') {
        let to = new V(target.x, e.endY ?? y, target.z)
        o.lookAt(to)
        let l = to.distanceTo(o.position)
        o.scale.set(7 * r, 7 * r, l)
        alpha *= 0.6 + 0.4 * Math.sin(t * 21) ** 2
      } else if (k === 'slash') {
        o.scale.setScalar(r * (0.7 + 0.3 * pop))
        o.rotation.y += (t - 0.5) * 1.14
      } else if (k === 'burst') {
        o.scale.setScalar((0.25 + 0.88 * pop) * r)
        o.rotation.y += t
        alpha = 1 - t
      } else if (k === 'ring') {
        o.scale.setScalar((0.35 + pop * 0.67) * r)
        o.rotation.y += t * 0.7
      } else o.scale.set(r * (0.62 + 0.38 * pop), h * pop, r * (0.62 + 0.38 * pop))
      for (let m of f.mats)
        m.opacity = m.userData.power * alpha * (k === 'ice' ? 0.61 : k === 'pillar' ? 0.73 : 1)
    }
  }
  bindFx(a, k, show, kind, c, x, y, z, r, t) {
    if (show) {
      let f = (a[k] ??= this.getFx(kind, c))
      f.group.position.set(x, y, z)
      f.group.scale.setScalar(r)
      f.group.rotation.y = t
    } else if (a[k]) {
      this.free(a[k])
      a[k] = null
    }
  }
  drawGame(dt) {
    let m = this.match
    this.placeCamera(dt)
    let set = new Set(m.units)
    for (let [u, a] of this.entities)
      if (!set.has(u) || u.dead > 1.1) {
        this.remove(a)
        this.entities.delete(u)
      }
    for (let u of m.units) {
      if (u.dead > 1.1) continue
      let a = this.entities.get(u)
      let visible =
        Math.abs(u.x - this.center.x) < (12 * this.gameCam.aspect + 5) * this.zoom + 6 &&
        Math.abs(u.z - this.center.z) < 15 * this.zoom + 5
      if (!a && visible) {
        a = new Figure(u.kind, u.team, u.hero)
        this.world.add(a.obj)
        a.shadow = contact(u.r * 1.27)
        this.world.add(a.shadow)
        this.entities.set(u, a)
        a.mixer.update(0.21)
    this.studio?.select()
        a.obj.rotation.y = u.angle
      }
      if (!a) continue
      a.obj.visible = a.shadow.visible = visible
      for (let k of ['shield', 'recall', 'ring']) if (a[k]) a[k].group.visible = visible
      if (!visible) continue
      let dead = u.hp <= 0
      let pose = dead ? 'Die' : u.anim > 0 ? u.pose : u.run ? 'Run' : 'Idle'
      if (!a.clips[pose]) pose = 'Idle'
      a.play(pose, dead ? 1.1 : u.anim, ['Run', 'Idle'].includes(pose) ? 0 : u.seq)
      a.mixer.update(Math.max(0,dt-a.freeze))
      a.freeze=Math.max(0,a.freeze-dt)
      a.flash.value*=Math.exp(-dt*18);a.kick*=Math.exp(-dt*15)
      a.obj.position.set(u.x+a.dx*a.kick, 0.06+a.kick*.18, u.z+a.dz*a.kick)
      a.shadow.position.set(u.x, 0.083, u.z)
      a.obj.scale.setScalar(dead && !a.clips.Die ? Math.max(0, 1 - u.dead * 1.5) : 1)
      if (!u.structure) {
        let r = u.angle - a.obj.rotation.y
        a.obj.rotation.y += Math.atan2(Math.sin(r), Math.cos(r)) * (1 - Math.exp(-dt * 22))
      }
      if (u.hero) {
        this.bindFx(
          a,
          'shield',
          !dead && (u.shield > 0 || u.invul > 0),
          'shield',
          u.team ? '#ff5269' : '#53e8ff',
          u.x,
          1.3,
          u.z,
          1.56,
          m.t,
        )
        this.bindFx(a, 'recall', !dead && u.recall > 0, 'ring', '#40ecff', u.x, 0.106, u.z, 2.4, m.t)
        if (u === m.me) this.bindFx(a, 'ring', !dead, 'ring', '#5fedfa', u.x, 0.105, u.z, 1.34, -m.t * 0.32)
      }
    }
    this.animateFx(dt);this.impact?.draw(dt,m,this.center)
    if (this.river) this.river.emissive.setRGB(0.007, 0.045 + 0.02 * Math.sin(m.t * 1.4), 0.058)
    if (!m.bridge) this.garden?.(m.t, m.me,m.camps,this.gameCam)
    else {
      this.skyWeather?.(m.t,m.me,m.shrines,this.gameCam)
      for (let p of m.shrines) {
        p.ring.group.visible = p.cd <= 0
        p.ring.group.rotation.y = m.t * 0.55
      }
      for (let mat of this.iceMats) mat.emissiveIntensity = 0.83 + 0.16 * Math.sin(m.t * 2.5)
    }
    this.r.render(this.world, this.gameCam)
  }
}
