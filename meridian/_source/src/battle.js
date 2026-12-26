import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import './battle.css'
import {publicBase} from './assets.js'
import {bindTracks} from './tracks.js'

import {stats,equipment,isAir,isSea,TYPES as ALL} from './catalog'
import {makeLandscape} from './landscape'
import {playSound,stopEffects} from './audio'

const ICONS = {
  flag: 'M5 22V3m0 1c5-5 9 5 16 0v11c-7 5-11-5-16 0',
  cross: 'M12 2v5m0 10v5M2 12h5m10 0h5M4 12a8 8 0 1 1 16 0 8 8 0 1 1-16 0',
  retreat: 'M10 4H4v16h6M7 12h14m-5-5 5 5-5 5',
  pause: 'M8 5v14m8-14v14',
  hold: 'M12 2 4 5v7q0 6 8 10 8-4 8-10V5zM8 12h8',
  attack: 'M3 5l7 7-7 7m10-14 7 7-7 7',
  all: 'm2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  plus: 'M5 12h14M12 5v14', minus: 'M5 12h14',
  win: 'M6 3h12v5a6 6 0 0 1-12 0zM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 2v6m-5 1h10',
  fail: 'M6 6l12 12M6 18 18 6'
}
const SILHOUETTE = {
  jet:'M1 9h12l9-8h5l-5 8h12l8 2-8 2H22l5 7h-5l-9-7H1l5-2z',
  ship:'M0 13h42l-6 6H6zm6-1V9h5V6h5V2h2v4h5v3h9v3z',
  sub:'M1 13q5-4 16-4V4h8v5h7l9 4-9 4H7z',
  tank: 'M1 13h34l-5 6H6zM2 12l3-4h8l1-4h10l3 2h15v2H29l7 4zM15 3V1h5v2',
  ifv: 'M1 14h37l-6 5H5zM2 13V6h13V3h9l1 2h15v1H26l12 7zM8 5V1h1v4',
  heli: 'M1 6h4l2 3 9 1q4-7 17-3l8 6-5 3H19l-4-4-9-1L1 15l2-5zM10 3V2h32v1H28v4h-2V3zM20 17h15v1H20z'
}
const icon = k => SILHOUETTE[k]
  ? `<svg class="mb-icon" aria-hidden="true" viewBox="0 0 44 21"><path fill="currentColor" d="${SILHOUETTE[k]}"/></svg>`
  : `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[k]}"/></svg>`
const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
const dist = (a,b) => Math.hypot(a.x-b.x, a.z-b.z)
const TAU = Math.PI * 2
const seedRandom = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647

function makeHUD(host,city,TYPES,STATS,field,player,rival) {
  const root = document.createElement('div')
  root.className = 'm-battle'
  root.innerHTML = `
    <canvas class="mb-world" aria-label="战术地图"></canvas>
    <div class="mb-overlay">
      <canvas class="mb-path"></canvas>
      <div class="mb-pin">${icon('flag')}<span>敌方指挥部</span><i></i></div>
      <div class="mb-select" hidden></div>
    </div>
    <div class="mb-head">
      <div class="mb-title"><div>${icon('cross')}<span class="mb-city"></span></div>
        <span class="mb-sub">${field.meta.name}　/　${field.naval?'海空联战':'陆空协同'}　·　占领 6 秒或歼灭敌军</span>
      </div>
      <div class="mb-score"><span>${player}</span><b>0</b><time>00:00</time><b>0</b><span>${rival}</span></div>
      <div class="mb-control">
        <button data-action="pause" aria-label="暂停" title="暂停（空格）">${icon('pause')}</button>
        <button data-action="speed" aria-label="切换速度" title="切换速度">1×</button>
        <button data-action="retreat" title="撤退" aria-label="撤退">${icon('retreat')}<span>撤退</span></button>
      </div>
    </div>
    <div class="mb-zoom">
      <button data-action="plus" aria-label="拉近" title="拉近">${icon('plus')}</button>
      <button data-action="center" aria-label="全景" title="全景（C）">${icon('cross')}</button>
      <button data-action="minus" aria-label="拉远" title="拉远">${icon('minus')}</button>
    </div>
    <div class="mb-footer">
      <div class="mb-map" title="点击定位"><canvas width="324" height="184"></canvas></div>
      <div class="mb-orders">
        <div class="mb-hint"><strong>已全选</strong>　点击地图下令，或点「进攻」自动推进</div>
        <div class="mb-card">
          ${['all',...TYPES].map((t,i) => `<button data-action="${t}" title="${i ? STATS[t].label + '编队（' + i + '）' : '全选（A）'}">${icon(t)}<span>${i ? STATS[t].label : '全选'} · <b></b></span></button>`).join('')}
          <i class="mb-rule"></i>
          <button data-action="hold" title="停止并原地防守（S）">${icon('hold')}待命</button>
          <button data-action="attack" class="mb-primary" title="向指挥部推进（F）">${icon('attack')}进攻</button>
        </div>
      </div>
      <div class="mb-status"><i></i><span>等待指令</span></div>
    </div>
    <div class="mb-veil" hidden><div class="mb-dialog" role="dialog" aria-modal="true"></div></div>`
  root.querySelector('.mb-city').textContent = city.endsWith('演习') ? city : city+'战役'
  host.append(root)
  return root
}

function buildProxy(type) {
  const group = new T.Group()
  const geo = new T.BoxGeometry()
  const part=(x,y,z,w,h,d,c)=>{
    const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c}))
    m.position.set(x,y,z); m.scale.set(w,h,d); m.castShadow=true
    group.add(m)
    return m
  }
  if(type==='heli') {
    part(0,.7,.36,1.5,1.1,2.8,0x465648)
    part(0,.74,1.65,1,.75,.65,0x203c45)
    part(0,.77,-1.8,.37,.36,2.7,0x394e41)
    part(0,.55,-.25,3,.18,.75,0x526048)
    part(0,1.52,0,.24,.56,.24,0x414842)
    part(0,1.8,0,6.5,.11,.19,0x15212c).name='Rotor'
  } else {
    part(0,.69,0,2.25,.74,3.7,0x686f52)
    for(const s of [-1,1]) part(s*.97,.51,0,.49,.82,3.9,0x313532)
    part(0,1.26,.25,1.6,.65,1.94,0x919274)
    part(0,1.46,1.96,.21,.21,type==='tank'?3.35:2,0x474c42)
  }
  return group
}

function clearResources(...roots) {
  const resources = new Set()
  for (const root of roots) root.traverse(obj=>{
    if (obj.geometry) resources.add(obj.geometry)
    if (obj.isInstancedMesh) resources.add(obj)
    if (obj.shadow) resources.add(obj.shadow)
    for(const m of [obj.material].flat()) if(m) {
      resources.add(m)
      for(const v of Object.values(m)) if(v?.isTexture) resources.add(v)
    }
  })
  resources.forEach(obj=>obj.dispose())
}

export function startBattle(container,{city,units,field,player,rival,bonus=1,enemyPower=1,onFinish}) {
  const {HQ,home,naval}=field
  const TYPES=ALL.filter(k=>Object.hasOwn(units,k))
  const STATS=Object.fromEntries(TYPES.map(k=>[k,stats(player,k)]))
  const RADIUS=naval?7:6
  const root=makeHUD(container,city,TYPES,STATS,field,player,rival)
  const orderRoute=(u,dest)=>isAir(u.type)?[{x:dest.x,z:dest.z}]:field.route(u,dest)
  const $ = sel => root.querySelector(sel)
  const button = key => $(`[data-action="${key}"]`)
  const overlay=$('.mb-overlay'), canvas=$('.mb-world'), mini=$('.mb-map canvas')
  const ctx=mini.getContext('2d'), pin=$('.mb-pin'), selectBox=$('.mb-select')
  const paths=$('.mb-path').getContext('2d')
  const rand = seedRandom(field.seed)
  const ac=new AbortController()
  const listen=(el,name,fn,opts={})=>el.addEventListener(name,fn,{...opts,signal:ac.signal})
  const renderer = new T.WebGLRenderer({canvas,antialias:true,alpha:false})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  const scene = new T.Scene()
  scene.background = new T.Color(0x667d73)
  scene.fog = new T.Fog(0x9cafa3,147,235)
  const camera = new T.OrthographicCamera(-1,1,1,-1,1,300)
  const sun = new T.DirectionalLight(0xffedc7,2.32)
  sun.position.set(-49,64,-36)
  sun.castShadow=true
  sun.shadow.mapSize.set(1536,1536)
  Object.assign(sun.shadow.camera,{left:-72,right:72,top:72,bottom:-72,near:1,far:177})
  sun.shadow.normalBias=.07
  sun.shadow.bias=-.0004
  scene.add(sun,new T.HemisphereLight(0xdcecff,0xa2acb4,1.68))
  const waterMotion=makeLandscape(scene,field,rand)
  const ring = (r, thickness, color, opacity=1) => {
    const m=new T.Mesh(new T.RingGeometry(r-thickness,r,56),new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:T.DoubleSide}))
    m.rotation.x = -Math.PI/2
    m.position.y=.42
    scene.add(m)
    return m
  }
  const captureRing=ring(RADIUS,.23,0xff815a)
  captureRing.position.set(HQ.x,field.floor(HQ.x,HQ.z)+.45,HQ.z)
  const base=ring(RADIUS,RADIUS,0xe26b47,.115)
  base.position.copy(captureRing.position)
  const marker=ring(1,.105,0xc0fff2)
  marker.visible=false
  const templates = Object.fromEntries([player,rival].flatMap(id=>TYPES.map(k=>[id+k,buildProxy(k)])))
  const resources = [...Object.values(templates)]
  const troops=[]
  let targetSelection = new Set()
  let gone=false, frameId, active=false, modal='', elapsed=0, tempo=1, captured=0, outcome=false
  let visualTime=0, pulseTime=-1, hintEnd=-1, lastFrame=performance.now(), lastHud=-1
  let width,height,portrait,zoom=1,panX=0,panZ=0
  const pitch=.79
  const vector=new T.Vector3()
  const direction=new T.Vector3()
  function project(x,y,z) {
    vector.set(x,y,z).project(camera)
    return {x:(1+vector.x)*width/2,y:(1-vector.y)*height/2}
  }
  function unproject(x,y) {
    vector.set(2*x/width-1,1-2*y/height,0).unproject(camera)
    camera.getWorldDirection(direction)
    vector.addScaledVector(direction,-vector.y/direction.y)
    if(!naval)for(let i=0;i<3;i++)vector.addScaledVector(direction,(field.floor(vector.x,vector.z)-vector.y)/direction.y)
    return {x:vector.x,z:vector.z}
  }
  function cameraView() {
    const ratio = width/height
    portrait = ratio < .92
    const worldW=portrait?62:114
    const worldH=portrait?112:58
    const pad=height<475 ? .68 : portrait ? .71 : .72
    const h=Math.max(worldW/ratio,worldH*pitch/pad)/zoom
    panX=clamp(panX,-44,44); panZ=clamp(panZ,-24,24)
    camera.left=-h*ratio/2;camera.right=-camera.left
    const off=h*(height<475?.045:.025)
    camera.top=h/2-off;camera.bottom=-h/2-off
    const angle=portrait ? -Math.PI/2 : -.085
    const horizontal=136*Math.sqrt(1-pitch*pitch)
    camera.position.set(panX+Math.sin(angle)*horizontal,136*pitch,panZ+Math.cos(angle)*horizontal)
    camera.lookAt(panX,0,panZ)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  function resize() {
    width = Math.max(1,root.clientWidth)
    height = Math.max(1,root.clientHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,1.6,1920/width))
    renderer.setSize(width,height,false)
    paths.canvas.width=canvas.width;paths.canvas.height=canvas.height
    paths.setTransform(canvas.width/width,0,0,canvas.height/height,0,0)
    cameraView()
  }
  resize()
  listen(window,'resize',resize)
  function adjustZoom(factor,x=width/2,y=height/2) {
    const fixed=unproject(x,y)
    zoom=clamp(zoom*factor,1,3.8)
    cameraView()
    const moved=unproject(x,y)
    panX+=fixed.x-moved.x; panZ+=fixed.z-moved.z
    if(zoom===1) panX=panZ=0
    cameraView()
  }

  function mountModel(u) {
    if (u.model) scene.remove(u.model)
    u.model=templates[u.id+u.type].clone(true)
    u.model.scale.setScalar({ship:2.25,sub:1.82,jet:1.3,heli:1.09}[u.type]||1)
    u.turrets=[]
    if(!isAir(u.type)&&!isSea(u.type))u.treads=bindTracks(u.model)
    u.model.traverse(n=>{
     if(/^Turret/.test(n.name))u.turrets.push(n)
    })
    u.gun=u.model.getObjectByName('Gun')
    if(u.gun)u.gunOrigin=u.gun.position.clone()
    u.rotor2=u.model.getObjectByName('Rotor2')
    u.model.rotation.y=u.angle
    u.rotor=u.model.getObjectByName('Rotor')
    u.tail=u.model.getObjectByName('TailRotor')
    scene.add(u.model)
  }
  function spawn(types,foe) {
    types.forEach((type,index)=>{
      const col=Math.floor(index/5)
      const row=index%5-(Math.min(5,types.length-col*5)-1)/2
      const id=foe?rival:player, attr=stats(id,type)
      const start=foe?HQ:home, end=foe?home:HQ
      const angle=Math.atan2(end.x-start.x,end.z-start.z)
      const fwd=naval?3.2:Math.max(3,9-col*5.5)
      const lateral=row*(naval?7:5.5)
      const pt={x:clamp(start.x+Math.sin(angle)*fwd-Math.cos(angle)*lateral,-42,42),z:clamp(start.z+Math.cos(angle)*fwd+Math.sin(angle)*lateral,-24,24)}
      const loc=isAir(type)?pt:field.spawn(pt)
      const u={
        type,id,stats:attr,index,foe,x:loc.x,z:loc.z,angle,initialAngle:angle,yaw:0,travel:0,recoil:0,aim:null,bank:0,
        hp:attr.hp,cooldown:.08+rand()*.65,route:[],intent:'hold',target:null,think:0,
        ring:ring(isSea(type)?3.55:2.32,.14,foe?0xff7057:0x6fffe0),
        bar:document.createElement('div')
      }
      u.bar.title=equipment(id,type).name
      u.bar.className='mb-unit'+(foe?' foe':'')
      u.bar.innerHTML='<i></i>'
      overlay.append(u.bar)
      troops.push(u)
      mountModel(u)
    })
  }
  spawn(TYPES.flatMap(t=>Array(units[t]||0).fill(t)),false)
  const army=naval?['ship','sub','heli','jet','ship','heli','sub','jet']:['tank','ifv','tank','heli','ifv','jet','tank','heli','ifv','jet','tank','ifv']
  spawn(army.slice(0,clamp(Math.round((naval?4.5:7.8)*enemyPower),3,army.length)),true)
  const alive = foe=>troops.filter(t=>t.hp>0 && t.foe===foe)
  const myCount=alive(false).length, theirCount=alive(true).length
  const loader=new GLTFLoader()
  const pending=new Set(troops.map(u=>u.id+':'+u.type))
  for (const key of [...pending]) {
    const [id,type]=key.split(':')
    loader.load(publicBase+'models/'+equipment(id,type).model+'.glb',gltf=>{
      if (gone) {clearResources(gltf.scene);return}
      templates[id+type]=gltf.scene
      resources.push(gltf.scene)
      gltf.scene.traverse(o=>{ if(o.isMesh) {o.castShadow=true;o.receiveShadow=true} })
      for (const u of troops) if(u.id===id&&u.type===type&&u.hp>0) mountModel(u)
      pending.delete(key)
      if(!pending.size)root.dataset.ready='true'
    },undefined,()=>{root.dataset.ready='error'})
  }

  function updateCards() {
    const mine=alive(false)
    const theirs=alive(true)
    $('.mb-score b').textContent=mine.length
    $('.mb-score b:last-of-type').textContent=theirs.length
    for(const key of ['all',...TYPES]) {
      const members=mine.filter(t=>key==='all' || t.type===key)
      const b=button(key)
      b.querySelector('b').textContent=members.length
      b.disabled=!members.length
      b.setAttribute('aria-pressed',String(members.length>0 && members.every(t=>targetSelection.has(t))))
    }
    for(const u of mine) u.bar.classList.toggle('active',targetSelection.has(u))
    $('.mb-status span').textContent = (active?'已选 ':'待命 · 已选 ')+targetSelection.size+' / '+mine.length
    button('hold').disabled=button('attack').disabled=!targetSelection.size
  }
  function select(list,add=false) {
    if(!add) targetSelection=new Set()
    for (const u of list) {
      if(u.hp<=0 || u.foe) continue
      if(add && targetSelection.has(u)) targetSelection.delete(u)
      else targetSelection.add(u)
    }
    updateCards()
    if(!active) $('.mb-hint strong').textContent = targetSelection.size===myCount?'已全选':`已选 ${targetSelection.size} 支`
  }
  select(alive(false))
  function command(intent,point=null,target=null) {
    if(!targetSelection.size || modal) return
    active=true
    const squad = [...targetSelection].sort((a,b)=>a.z-b.z)
    const columns = Math.ceil(Math.sqrt(squad.length))
    const rows = Math.ceil(squad.length/columns)
    for(const [i,u] of squad.entries()) {
      u.target=target
      u.intent=intent
      u.think=0
      u.route=[]
      if(point) {
        const row=Math.floor(i/columns), n=Math.min(columns,squad.length-row*columns)
        const dest = {
          x:clamp(point.x+(i%columns-(n-1)*.5)*4.2,-42,42),
          z:clamp(point.z+(row-(rows-1)*.5)*4.2,-25,25)
        }
        u.route=orderRoute(u,dest)
      }
    }
    if(point || target) {
      const q=point||target
      marker.position.set(q.x,field.floor(q.x,q.z)+.55,q.z)
      marker.material.color.setHex(target?0xff744e:0x91ffdf)
      pulseTime=visualTime; marker.visible=true
    }
    $('.mb-hint').textContent=({hold:'原地待命',attack:'向敌方指挥部推进',move:'移动至指定位置',focus:'集中攻击目标'})[intent]+'　·　'+squad.length+' 支单位'
    hintEnd=visualTime+2.2
    updateCards()
  }

  function heightOf(u){
    const level=field.floor(u.x,u.z)
    if(u.type==='jet')return 6.5+Math.max(0,level*.8)+Math.sin(visualTime*2+u.index)*.36
    if(u.type==='heli')return 3.1+Math.max(level,field.height(u.x,u.z))+Math.sin(visualTime*3+u.index)*.18
    if(isSea(u.type))return .06+Math.sin(visualTime*2+u.index)*.045
    return level
  }
  function finish(won) {
    if(gone) return
    const survivors = Object.fromEntries(TYPES.map(k=>[k,alive(false).filter(t=>t.type===k).length]))
    dispose()
    onFinish({won,survivors})
  }
  function dispose() {
    if(gone) return
    gone=true
    cancelAnimationFrame(frameId)
    ac.abort()
    clearResources(scene,...resources)
    glow.dispose()
    beamGeometry.dispose()
    puffGeometry.dispose()
    renderer.dispose();renderer.forceContextLoss()
    root.remove()
  }
  function dialog(kind,reason='') {
    modal=kind
    $('.mb-veil').hidden=!kind
    if(kind) stopEffects()
    if(!kind) {lastFrame=performance.now(); return}
    const end = kind==='result'
    const withdraw=kind==='retreat'
    const title = end ? (outcome?'战役胜利':'战役失利') : withdraw ? '确认撤退？' : '战役暂停'
    const symbol=end ? (outcome?'win':'fail') : withdraw?'retreat':'pause'
    const copy=end?reason+'　·　'+$('.mb-score time').textContent+'\n歼敌 '+(theirCount-alive(true).length)+'　战损 '+(myCount-alive(false).length)+'　幸存 '+alive(false).length
      :withdraw?'撤退将结束这场战役，幸存部队返回基地。':'点击或框选部队，右键移动或攻击。\n触屏可点选单位，再点目标下令。\n滚轮缩放，拖动右键平移。'
    $('.mb-dialog').innerHTML=`${icon(symbol)}<h2>${title}</h2><p>${copy}</p><div>
      ${withdraw?'<button data-action="leave">确认撤退</button>':''}
      <button class="mb-primary" data-action="${end?'finish':'resume'}">${end?'返回战略地图':'继续战役'}</button></div>`
    $('.mb-dialog .mb-primary').focus({preventScroll:true})
  }

  const beamGeometry = new T.BoxGeometry(1,1,1)
  const puffGeometry = new T.IcosahedronGeometry(1,0)
  const fx=[]
  // Soft additive flashes, with separate purely visual motion so FX cannot change combat rolls.
  const flare=document.createElement('canvas')
  flare.width=flare.height=96
  const paint=flare.getContext('2d')
  const g=paint.createRadialGradient(48,48,0,48,48,48)
  for(const [r,a] of [[0,1],[.11,.97],[.29,.52],[.5,.2],[1,0]])g.addColorStop(r,'rgba(255,255,255,'+a+')')
  paint.fillStyle=g;paint.fillRect(0,0,96,96)
  const glow=new T.CanvasTexture(flare)
  const noise=seedRandom(5379)
  function bloom(at,size,life,color=0xff9c35){
    const m=new T.Sprite(new T.SpriteMaterial({map:glow,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
    m.position.copy(at);m.position.y+=.6
    m.scale.setScalar(size)
    scene.add(m)
    fx.push({m,kind:'glow',life,size,t:0})
  }
  function trail(u){
    const jet=u.type==='jet'
    const dx=Math.sin(u.angle),dz=Math.cos(u.angle)
    for(const side of [-1,1]){
      const length=jet?1.8:3.25,offset=side*(jet?.46:.52)
      const x=u.x-dx*length+dz*offset, z=u.z-dz*length-dx*offset
      if(!jet&&field.kind(x,z)!==1)continue
      const p=new T.Mesh(beamGeometry,new T.MeshBasicMaterial({color:jet?0xe7eeff:0xceeffa,transparent:true,depthWrite:false}))
      p.position.set(x,jet?heightOf(u)+.36:.13,z)
      p.rotation.y=u.angle+side*(jet?.025:.28)
      p.scale.set(jet?.075:.17,.04,jet?1.34:1.1)
      scene.add(p)
      fx.push({m:p,kind:'foam',t:0,life:jet?.84:1.9,drift:side,jet})
    }
  }
  function effect(pos,kind) {
    const smoke=kind==='smoke'
    const line=kind==='line'
    const m=new T.Mesh(line?beamGeometry:puffGeometry,new T.MeshBasicMaterial({
      color:smoke?0x3c413f:line?0xffe797:0xffad41,transparent:true,depthWrite:false
    }))
    m.position.copy(pos)
    scene.add(m)
    const life=smoke ? 1.6 : line ? .16 : .43
    fx.push({m,kind,t:0,life})
    return m
  }
  function animateEffects(dt) {
    for(let i=fx.length-1;i>=0;i--) {
      const e=fx[i], q=(e.t+=dt)/e.life
      const m=e.m
      if(q>=1) {
        scene.remove(m);m.material.dispose();fx.splice(i,1)
        continue
      }
      if(e.kind==='glow'){
        m.material.opacity=(1-q*q)*.97
        m.scale.setScalar(e.size*(.66+.66*q))
      } else if(e.kind==='line'){
        m.scale.z=e.length*(.9-.6*q)
        m.position.lerpVectors(e.from,e.to,.45+.41*q)
        m.material.opacity=1-q*q
      } else if(e.kind==='foam'){
        m.material.opacity=(1-q)*.52
        m.scale.x= .08+q*(e.jet?.16:.38)
        if(!e.jet){
          m.position.x+=dt*e.drift*Math.cos(m.rotation.y)*.96
          m.position.z-=dt*e.drift*Math.sin(m.rotation.y)*.96
        }
      } else if(e.kind==='smoke') {
        m.position.y+=dt*(e.rise??2.4)
        m.position.x+=dt*.75
        m.rotation.z+=dt*.45
        m.scale.setScalar((e.size??1)*(1+q*1.45))
        m.material.opacity=Math.min(1,q*8)*(1-q)*.84
      } else if(e.kind==='spark'){
        m.position.addScaledVector(e.velocity,dt)
        e.velocity.y-=dt*13
        m.scale.setScalar(.31*(1-q))
        m.material.opacity=1-q
      } else if(e.kind==='burst') {
        m.scale.setScalar(.62+2.2*Math.sin(q*Math.PI))
        m.material.color.setRGB(1, .83*(1-q)**2+.05,.016)
        m.material.opacity=1-q*q
      } else {
        m.material.opacity=1-q*q
      }
    }
  }
  function fire(u,v) {
    u.cooldown=u.stats.reload*(.96+rand()*.08)
    const from=new T.Vector3(u.x,heightOf(u)+(isSea(u.type)?.65:isAir(u.type)?.65:1.5),u.z)
    const to=new T.Vector3(v.x,heightOf(v)+.78,v.z)
    const len=from.distanceTo(to)
    u.recoil=1
    from.lerp(to,Math.min(.8,(u.type==='tank'?2.65:1.45)/Math.max(.01,len)))
    playSound(u.type==='tank'?'cannon':isSea(u.type)?'naval':'burst',u.x,u.foe?.8:1)
    const heavy=isSea(u.type)||u.type==='tank'
    bloom(from,heavy?5.6:3,.22,0xffb03e)
    bloom(to,heavy?4.3:2.6,.33)
    if(heavy) {
      const p=effect(from,'smoke')
      p.material.color.setHex(0xb4aa95)
      Object.assign(fx.at(-1),{size:.46,life:.81,rise:1.15})
    }
    const muzzle=effect(from,'flash')
    muzzle.scale.setScalar(u.type==='tank'?.72:.45)
    muzzle.material.color.setHex(0xffec9c)
    fx.at(-1).life=.135
    const m=effect(from,'line')
    m.position.lerp(to,.5)
    m.lookAt(to)
    const size=heavy?.147:.085
    m.scale.set(size,size,from.distanceTo(to))
    Object.assign(fx.at(-1),{life:heavy?.24:.16,from:from.clone(),to:to.clone(),length:m.scale.z})
    const multiplier=u.foe ? .86 + .14*enemyPower : bonus
    v.hp-=u.stats.damage*multiplier*.72
    v.hit=.17
    if(v.hp<=0) {
      playSound('boom',v.x)
      effect(to,'burst')
      fx.at(-1).life=.67
      bloom(to,13,.82)
      bloom(to,7,.5,0xffed91)
      for(let j=0;j<6;j++){
        const p=effect(to,'smoke')
        const a=j*TAU/6
        p.position.x+=Math.sin(a)*1.6
        p.position.z+=Math.cos(a)*1.6
        p.material.color.setHex(j%2===0?0x303537:0x64564c)
        Object.assign(fx.at(-1),{size:.58+noise()*.54,life:1.45+noise()*1.56,rise:1.2+noise()*1.4})
      }
      for(let i=0;i<13;i++){
        const p=effect(to,'spark')
        const vel=new T.Vector3((rand()-.5)*12,rand()*7+2,(rand()-.5)*12)
        Object.assign(fx.at(-1),{velocity:vel,life:.37+rand()*.65})
        p.material.color.setHex(i%2?0xff7625:0xffe28a)
      }
      to.y=field.floor(v.x,v.z)+1
      effect(to,'smoke')
      scene.remove(v.model,v.ring)
      v.ring.geometry.dispose();v.ring.material.dispose()
      v.bar.remove()
      targetSelection.delete(v)
      updateCards()
    }
  }
  function face(u,x,z,dt) {
    const diff=Math.atan2(x-u.x,z-u.z)-u.angle
    u.angle+=clamp(Math.atan2(Math.sin(diff),Math.cos(diff)),-6*dt,6*dt)
  }
  function bound(u) {
    u.x=clamp(u.x,-43,43);u.z=clamp(u.z,-24.65,24.65)
    if(!isAir(u.type)&&!field.walk(u.x,u.z))Object.assign(u,field.snap(u))
  }
  function advance(u,dx,dz){
    const lastX=u.x,lastZ=u.z
    u.x+=dx;u.z+=dz;bound(u)
    const dist=(u.x-lastX)*Math.sin(u.angle)+(u.z-lastZ)*Math.cos(u.angle)
    u.travel+=dist
    u.moving=visualTime+.15
  }
  function simulate(dt) {
    elapsed+=dt
    for(const u of troops) {
      if(u.hp<=0) continue
      u.cooldown-=dt; u.think-=dt
      if(u.target?.hp<=0) { u.target=null; u.route=[]; u.intent='hold' }
      let v=u.target, d=v?dist(u,v):Infinity
      if(!v) for(const t of troops) {
        if(t.foe===u.foe || t.hp<=0) continue
        const range=dist(u,t)
        if(range<d) { d=range;v=t }
      }
      if(!v) break
      const inRange=d<=u.stats.range
      u.aim=inRange?v:null
      const azimuth=Math.atan2(v.x-u.x,v.z-u.z)-u.angle-u.yaw
      if(inRange&&u.cooldown<=0&&(!u.turrets.length||Math.cos(azimuth)>.9))fire(u,v)
      if(u.type==='jet'&&(u.intent!=='hold'||u.foe)){
        const target=u.intent==='move'&&u.route.length?u.route[0]:v
        const a=elapsed*.88+u.index*1.37
        const x=clamp(target.x+Math.sin(a)*10,-42,42),z=clamp(target.z+Math.cos(a)*8,-24,24)
        const d=Math.hypot(x-u.x,z-u.z),t=Math.min(1,dt*u.stats.speed/Math.max(.001,d))
        const before=u.angle
        face(u,x,z,dt*.4)
        u.bank=clamp((u.angle-before)/Math.max(.001,dt)*.17,-.5,.5)
        advance(u,(x-u.x)*t,(z-u.z)*t)
        continue
      }
      if(inRange && u.intent!=='move') {
        if(!u.turrets.length)face(u,v.x,v.z,dt)
        continue
      }
      if((u.foe || u.target) && u.think<=0) {
        u.think=.75+rand()*.42
        // Reserves cover the far bank until the first group makes contact.
        if(!u.foe || elapsed > (u.index<4 ? .65 : 5) || d<22) u.route=orderRoute(u,v)
      }
      if(!u.route.length) continue
      const next=u.route[0]
      const distance=dist(u,next)
      if(distance<.42) {
        u.route.shift()
        if(!u.route.length && u.intent==='move') u.intent='hold'
        continue
      }
      const ratio=Math.min(1,u.stats.speed*dt/distance)
      face(u,next.x,next.z,dt)
      advance(u,(next.x-u.x)*ratio,(next.z-u.z)*ratio)
    }
    // Gentle separation keeps friendly units readable while allowing bridge traffic.
    for(let a=0;a<troops.length;a++) {
      const u=troops[a]
      if(u.hp<=0) continue
      for(let b=a+1;b<troops.length;b++) {
        const v=troops[b]
        if(v.hp<=0 || isAir(u.type)!==isAir(v.type)) continue
        const d=dist(u,v)
        const sep=isSea(u.type)?7.1:4.16
        if(d>sep || !d) continue
        const push=Math.min((sep-d)*.4,dt*1.18)/d
        const dx=(u.x-v.x)*push, dz=(u.z-v.z)*push
        u.x+=dx;u.z+=dz;v.x-=dx;v.z-=dz
        bound(u);bound(v)
      }
    }
    const friendly=alive(false), hostile=alive(true)
    const occupying=friendly.some(u=>dist(u,HQ)<RADIUS)
    const contested=hostile.some(u=>dist(u,HQ)<RADIUS)
    captured=clamp(captured+(occupying&&!contested ? dt:-dt*.5),0,6)
    if(!friendly.length || !hostile.length || captured>=6 || elapsed>=180) {
      outcome=friendly.length>0&&(elapsed<180||captured>=6||!hostile.length)
      refreshHud()
      dialog('result',!outcome ? (elapsed>=180?'行动超时':'我军失去战斗力') : !hostile.length ? '敌军已被歼灭' : '已占领敌方指挥部')
    }
  }

  const backdrop=document.createElement('canvas')
  backdrop.width=324;backdrop.height=184
  const map=backdrop.getContext('2d')
  for(let z=0;z<184;z+=3)for(let x=0;x<324;x+=3){
    const a=(x-162)/3,b=(z-92)/3
    map.fillStyle=field.road(a,b)?'#a3a089':['#365447','#154662','#216683','#388591','#736e63'][field.kind(a,b)]
    map.fillRect(x,z,3,3)
  }
  function drawMini() {
    if(width<=1020 || height<=540) return
    const X=x=>162+x*3,Y=z=>92+z*3
    ctx.drawImage(backdrop,0,0)
    ctx.strokeStyle='#ed9772';ctx.lineWidth=2
    ctx.beginPath();ctx.arc(X(HQ.x),Y(HQ.z),RADIUS*3,0,TAU);ctx.stroke()
    for(const u of troops) if(u.hp>0) {
      ctx.fillStyle=u.foe?'#ff8b69':'#54fce4'
      ctx.beginPath();ctx.arc(X(u.x),Y(u.z),4.2,0,TAU);ctx.fill()
    }
    ctx.strokeStyle='#ffffffac'
    ctx.beginPath()
    for(const [x,y] of [[0,0],[width,0],[width,height],[0,height]]) {
      const p=unproject(x,y)
      ctx.lineTo(X(p.x),Y(p.z))
    }
    ctx.closePath();ctx.stroke()
  }
  function refreshHud() {
    const fmt=value=>String(Math.floor(value)).padStart(2,'0')
    $('.mb-score time').textContent=fmt(elapsed/60)+':'+fmt(elapsed%60)
    if(active && visualTime>=hintEnd) {
      $('.mb-hint').textContent = !targetSelection.size?'选择下方编队继续指挥'
        : portrait?'点选编队，再点地图移动或攻击':'左键框选　·　右键移动或攻击　·　滚轮缩放'
    }
    pin.querySelector('span').textContent=captured>0?'占领 '+Math.floor(captured*100/6)+'%':naval?'争夺海域':'敌方指挥部'
    pin.querySelector('i').style.width=(captured/6*100)+'%'
    drawMini()
    lastHud=visualTime
  }
  function drawRoutes() {
    paths.clearRect(0,0,width,height)
    if (!active) return
    paths.lineWidth=1.4
    paths.lineDashOffset=-visualTime*21
    paths.setLineDash([6,6])
    // Show one route per lane for large formations to avoid obscuring the battlefield.
    const lanes=new Set()
    for(const u of targetSelection) {
      if(!u.route.length) continue
      const next=u.route[0]
      const lane=u.target ? 'target' : isAir(u.type) ? 'air' : Math.round(next.z/8)
      if(lanes.has(lane)) continue
      lanes.add(lane)
      const from=project(u.x,field.floor(u.x,u.z)+.4,u.z)
      paths.strokeStyle=u.target?'#ffa385cb':'#c4fff0ad'
      paths.beginPath()
      paths.moveTo(from.x,from.y)
      for(const q of u.route) {
        const to=project(q.x,field.floor(q.x,q.z)+.4,q.z)
        paths.lineTo(to.x,to.y)
      }
      paths.stroke()
    }
  }
  function render(dt) {
    animateEffects(dt)
    drawRoutes()
    waterMotion(visualTime)
    const p=project(HQ.x,field.floor(HQ.x,HQ.z)+1,HQ.z-5)
    pin.style.transform=`translate(calc(${p.x}px - 50%),calc(${p.y}px - 100% - 14px))`
    captureRing.material.opacity=.78+.21*Math.sin(visualTime*3)
    if(marker.visible) {
      const life=(visualTime-pulseTime)/1.2
      marker.visible=life<1
      marker.scale.setScalar(1.3+life*4.3)
      marker.material.opacity=1-life
    }
    for(const u of troops) {
      if(u.hp<=0) continue
      const y=heightOf(u)
      const onMove=u.moving>visualTime
      const ground=field.floor(u.x,u.z)
      u.model.position.set(u.x,y,u.z)
      u.model.rotation.order='YXZ'
      u.model.rotation.y=u.angle
      if(onMove&&(isSea(u.type)||u.type==='jet')&&(!u.trail||visualTime-u.trail>.115)){trail(u);u.trail=visualTime}
      if(isSea(u.type)){
        u.model.rotation.z=.034*Math.sin(visualTime*1.65+u.index)
        if(active&&onMove)playSound('wake',u.x)
      }else if(!isAir(u.type)){
        const dx=Math.sin(u.angle)*1.35,dz=Math.cos(u.angle)*1.35
        const slope=(a,b)=>(field.floor(u.x-a,u.z-b)-field.floor(u.x+a,u.z+b))/2.7
        u.model.rotation.x=clamp(slope(dx,dz),-.32,.32)
        u.model.rotation.z=clamp(-slope(dz,-dx),-.27,.27)
        u.treads?.(u.travel,u.angle-u.initialAngle)
        if(active&&onMove)playSound('track',u.x)
      }else if(u.type==='jet'){
        u.model.rotation.z=u.bank
        if(active&&onMove)playSound('pass',u.x,.52)
      }else if(active)playSound('rotor',u.x,.62)
      if(u.rotor) u.rotor.rotation.y+=dt*17
      if(u.rotor2)u.rotor2.rotation.y-=dt*17
      if(u.tail)u.tail.rotation.x+=dt*29
      const target=u.aim
      const yaw=target?Math.atan2(target.x-u.x,target.z-u.z)-u.angle:0
      u.yaw+=clamp(Math.atan2(Math.sin(yaw-u.yaw),Math.cos(yaw-u.yaw)),-dt*3,dt*3)
      for(const turret of u.turrets)turret.rotation.y=u.yaw
      if(u.gun){
        const elevation=target?Math.atan2(heightOf(target)-y,Math.max(.1,dist(u,target))):0
        u.gun.rotation.x=clamp(-elevation,-.38,.1)
        u.gun.position.copy(u.gunOrigin)
        u.gun.position.z-=u.recoil*.27
      }
      u.recoil=Math.max(0,u.recoil-dt*4.7)
      u.ring.position.set(u.x,ground+.28,u.z)
      u.ring.material.opacity = targetSelection.has(u)?.95:.47
      const c=project(u.x,y+2.25,u.z)
      u.screen=project(u.x,y+.78,u.z)
      u.bar.style.transform=`translate(${Math.round(c.x)-15}px,${Math.round(c.y)-12}px)`
      u.bar.firstChild.style.width=100*u.hp/u.stats.hp+'%'
      if(u.hit>0) {
        u.hit-=dt
        u.bar.style.boxShadow=u.hit>0?'0 0 9px 2px #ffdc8c':''
      }
    }
    if(visualTime-lastHud>.15) refreshHud()
    renderer.render(scene,camera)
  }

  const actions={
    pause:()=>dialog('pause'), resume:()=>dialog(''), retreat:()=>dialog('retreat'),
    leave:()=>finish(false), finish:()=>finish(outcome),
    speed:()=>{tempo=tempo===1?2:1;button('speed').textContent=tempo+'×'},
    attack:()=>command('attack',HQ), hold:()=>command('hold'),
    center:()=>{zoom=1;panX=panZ=0;cameraView()},
    plus:()=>adjustZoom(1.3),minus:()=>adjustZoom(1/1.3),
    all:()=>select(alive(false))
  }
  for (const type of TYPES) actions[type]=()=>select(alive(false).filter(u=>u.type===type))
  listen(root,'click',e=>{
    const act=e.target.closest('[data-action]')?.dataset.action
    if(!act || (modal && !e.target.closest('.mb-dialog'))) return
    actions[act]?.()
  })
  const keys={Space:'pause',Escape:'pause',KeyA:'all',KeyS:'hold',KeyC:'center',KeyF:'attack',Digit1:'tank',Digit2:'ifv',Digit3:'heli',Digit4:'jet',Digit5:'ship',Digit6:'sub',Equal:'plus',Minus:'minus'}
  listen(window,'keydown',e=>{
    if(e.ctrlKey || e.altKey || e.metaKey) return
    e.stopImmediatePropagation()
    if(!keys[e.code]) return
    e.preventDefault()
    if(e.repeat) return
    if(modal) {
      if(modal!=='result' && ['Space','Escape'].includes(e.code)) dialog('')
      return
    }
    actions[keys[e.code]]()
  },{capture:true})
  listen(document,'visibilitychange',()=>{ if(document.hidden && active && !modal) dialog('pause') })
  listen(mini,'pointerdown',e=>{
    const rect=mini.getBoundingClientRect()
    panX=((e.clientX-rect.left)/rect.width-.5)*108
    panZ=((e.clientY-rect.top)/rect.height-.5)*184/3
    zoom=Math.max(zoom,1.75)
    cameraView()
  })
  const pointers=new Map()
  let drag=null, pinch=0
  const touchDistance=()=>{
    const [a,b]=[...pointers.values()]
    return Math.hypot(a.x-b.x,a.y-b.y)
  }
  function hitTest(x,y,foe,touch) {
    let best=null,nearest=Math.max(touch?22:15,Math.min(53,width/(camera.right-camera.left)*2.2))
    for(const u of alive(foe)) {
      const d=Math.hypot(u.screen.x-x,u.screen.y-y)
      if(d<nearest) {best=u;nearest=d}
    }
    return best
  }
  listen(canvas,'contextmenu',e=>e.preventDefault())
  listen(canvas,'wheel',e=>{
    e.preventDefault()
    if(!modal) adjustZoom(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)
  },{passive:false})
  listen(canvas,'pointerdown',e=>{
    if(modal) return
    canvas.setPointerCapture(e.pointerId)
    const x=e.clientX,y=e.clientY
    pointers.set(e.pointerId,{x,y})
    if(pointers.size===1) drag={x,y,button:e.button,lastX:x,lastY:y,moved:false}
    else {drag=null;selectBox.hidden=true;pinch=touchDistance()}
  })
  listen(canvas,'pointermove',e=>{
    if(!pointers.has(e.pointerId)) {
      if(e.pointerType==='mouse') {
        const overFriend=hitTest(e.clientX,e.clientY,false,false)
        const overFoe=hitTest(e.clientX,e.clientY,true,false)
        canvas.style.cursor = overFriend ? 'pointer' : overFoe ? 'crosshair' : 'default'
      }
      return
    }
    const x=e.clientX,y=e.clientY
    pointers.set(e.pointerId,{x,y})
    if(pointers.size===2) {
      const now=touchDistance()
      if(pinch>0) adjustZoom(now/pinch,x,y)
      pinch=now
      return
    }
    if(!drag || modal) return
    if(Math.hypot(x-drag.x,y-drag.y)>6) drag.moved=true
    if(!drag.moved) return
    if(drag.button!==0 || (e.pointerType==='touch' && zoom>1)) {
      const prev=unproject(drag.lastX,drag.lastY), next=unproject(x,y)
      panX+=prev.x-next.x;panZ+=prev.z-next.z
      drag.lastX=x;drag.lastY=y
      cameraView()
    } else {
      selectBox.hidden=false
      Object.assign(selectBox.style,{left:Math.min(drag.x,x)+'px',top:Math.min(drag.y,y)+'px',width:Math.abs(x-drag.x)+'px',height:Math.abs(y-drag.y)+'px'})
    }
  })
  listen(canvas,'pointercancel',e=>{pointers.delete(e.pointerId);drag=null;selectBox.hidden=true})
  listen(canvas,'pointerup',e=>{
    pointers.delete(e.pointerId)
    const origin=drag
    drag=null
    const boxing=!selectBox.hidden
    selectBox.hidden=true
    if(!origin || modal) return
    const x=e.clientX,y=e.clientY
    if(origin.moved) {
      if(boxing) {
        const list=alive(false).filter(u=>(u.screen.x-x)*(u.screen.x-origin.x)<=0 && (u.screen.y-y)*(u.screen.y-origin.y)<=0)
        if(list.length) select(list,e.shiftKey)
      }
      return
    }
    const friend=origin.button===0 && hitTest(x,y,false,e.pointerType==='touch')
    if(friend) { select([friend],e.shiftKey);return }
    const target=hitTest(x,y,true,e.pointerType==='touch')
    const point=unproject(x,y)
    if(!targetSelection.size) select(alive(false))
    if(target) command('focus',null,target)
    else if(dist(point,HQ)<RADIUS || (x>=pin.getBoundingClientRect().left && x<=pin.getBoundingClientRect().right && y>=pin.getBoundingClientRect().top && y<=pin.getBoundingClientRect().bottom)) command('attack',HQ)
    else command('move',point)
  })
  function frame(now) {
    if(gone) return
    frameId=requestAnimationFrame(frame)
    const dt=clamp((now-lastFrame)*.001,0,.25)*tempo
    lastFrame=now
    if(modal) return
    if(active) {
      const n=Math.max(1,Math.ceil(dt*35))
      for(let i=0;i<n && !modal;i++) simulate(dt/n)
    }
    visualTime+=dt
    render(dt)
  }
  frame(performance.now())
  return dispose
}
