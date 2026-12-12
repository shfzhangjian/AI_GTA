import * as T from 'three'
import {createHero} from './hero.js'
import {createWorld} from './world.js'
import {disposeFoes} from './foes.js'
import {missions,paints,load,save,getStars} from './campaign.js'
import {audioInit,sound,soundtrack,mechanical} from './audio.js'
import {screen,cleared,refreshDock} from './screens.js'
import {Battle,transform,morphUpdate,basicForm} from './battle.js'
import {drawHUD} from './hud.js'

const $=id=>document.getElementById(id)
const canvas=$('world'),hud=$('hud'),ctx=hud.getContext('2d'),ui=$('ui')
const boot=$('boot'),data=load()
const app={data,mode:'home',viewer:basicForm(),level:0,battle:null,touch:matchMedia('(pointer:coarse)').matches}
const camera=new T.PerspectiveCamera(34,innerWidth/innerHeight,.1,540)
let renderer,world,scene,hero,angle=0,menuTime=0,last=0,toastTimer,locked=false,overlayFrom='home',lastAudio
try{
  renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false})
  renderer.outputColorSpace=T.SRGBColorSpace
  renderer.shadowMap.enabled=data.quality>0;renderer.shadowMap.type=T.PCFSoftShadowMap
}catch(err){
  boot.innerHTML='<b>DAWNFRAME</b><span>需要 WebGL 2，请开启浏览器硬件加速</span>'
  throw err
}
function toast(t){
  $('toast').textContent=t;$('toast').classList.add('display')
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('display'),2350)
}
function persist(){if(!save(data))toast('浏览器未允许本地保存，进度仅在本次打开时有效')}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pause();toast('图形上下文中断，正在恢复')})
canvas.addEventListener('webglcontextrestored',()=>{resize();toast('图形已恢复')})
function resize(){
  const w=innerWidth,h=innerHeight
  const cap=[1e6,2.55e6,5.6e6][data.quality],dpr=Math.min(devicePixelRatio||1,Math.sqrt(cap/(w*h)),[1,1.55,2][data.quality])
  renderer.setPixelRatio(dpr);renderer.setSize(w,h,false)
  renderer.shadowMap.enabled=data.quality>0
  const d=Math.min(devicePixelRatio||1,2)
  hud.width=w*d;hud.height=h*d;ctx.setTransform(d,0,0,d,0,0)
  camera.clearViewOffset();camera.aspect=w/h;camera.updateProjectionMatrix()
}
function newScene(menu){
  if(scene){
    app.battle?.fx.dispose();app.battle=null
    world.dispose();hero.dispose();disposeFoes()
    scene.traverse(o=>{
      if(o.geometry)o.geometry.dispose()
      if(Array.isArray(o.material))o.material.forEach(m=>m.dispose())
      else o.material?.dispose()
    })
    scene.clear();renderer.renderLists.dispose()
  }
  scene=new T.Scene()
  world=createWorld(scene,menu?0:app.level,menu)
  hero=createHero(data.paint);scene.add(hero.root)
  app.viewer=basicForm();angle=0
  camera.clearViewOffset();camera.aspect=innerWidth/innerHeight
  if(!menu)app.battle=new Battle(scene,world,camera,hero,missions[app.level],data)
  last=performance.now()
}
function viewer(dt){
  const v=app.viewer
  morphUpdate(v,dt)
  const {car,heli}=v,mech=1-car-heli
  const w=innerWidth,h=innerHeight,portrait=w<=h,garage=app.mode==='garage'
  const a=.507+car*.21+heli*.33+Math.sin(menuTime*.36)*.039
  const widen=portrait?Math.max(1.9,1.1*h/w):Math.max(1,1.58*h/w)
  const dist=(10.4+heli*4.5+car*.8)*widen
  const Y=mech*2.13+car*1.08+heli*1.89
  const rise=.37*mech+3.35*car+4.44*heli
  camera.position.set(Math.sin(a)*dist,Y+rise*widen,-Math.cos(a)*dist)
  camera.lookAt(0,Y,0);camera.fov=33.4
  camera.setViewOffset(w,h,portrait?0:-w*.193,portrait?(garage?.246:.083)*h:0,w,h)
  hero.root.position.y=heli*(.46+Math.sin(menuTime*2.65)*.08)
  hero.root.rotation.y=angle
  hero.pose(menuTime,car,0,0,0,0,heli)
}
function renderUI(){
  document.body.dataset.mode=app.mode
  document.body.dataset.form=app.battle?.form||0
  document.body.dataset.phase=app.battle?.ambush?'intercept':'main'
  hud.style.display=app.mode==='play'?'block':'none'
  ui.innerHTML=screen(app)
}
function go(mode){
  app.mode=mode;renderUI()
  if(mode!=='play')mechanical(0,0,0,0)
}
function lock(){
  if(!app.touch&&canvas.requestPointerLock&&document.pointerLockElement!==canvas)
    try{let p=canvas.requestPointerLock();p?.catch(()=>{if(app.mode==='play'&&!firing)toast('按住鼠标左键拖动瞄准，或使用方向键')})}catch{}
}
function unlock(){
  if(document.pointerLockElement)document.exitPointerLock()
  locked=false
}
function launch(){
  resetControls()
  newScene(false)
  go('play');lock()
  soundtrack(missions[app.level].boss?'boss':'fight');sound('start')
}
function home(dest='home'){
  if(app.battle)newScene(true)
  go(dest);unlock();soundtrack('menu')
}
function finish(b){
  app.unlock=''
  if(b.result==='win'){
    const i=app.level
    if(!data.stars[i])app.unlock=paints.find(p=>p[2]===i+1)?.[0]||''
    data.stars[i]=Math.max(data.stars[i],getStars(b.m,b.hp,b.time,b.kills))
    data.best[i]=Math.min(b.time,data.best[i]||Infinity)
    persist()
  }
  resetControls();go('result');unlock();soundtrack('menu')
}
function pause(){
  if(app.mode!=='play')return
  resetControls();go('pause');unlock();soundtrack('menu')
}
function resume(){
  if(!app.battle)return
  last=performance.now();go('play');lock()
  soundtrack(missions[app.level].boss?'boss':'fight')
}
function back(){
  switch(app.mode){
    case 'play':pause();break
    case 'pause':resume();break
    case 'settings':case 'help':go(overlayFrom);break
    case 'brief':go(app.briefFrom||'home');break
    default:home()
  }
}
function change(i){
  const {viewer:v,mode,battle:b}=app
  if(mode==='play'){
    b.change(i??(b.form+1)%3)
    document.body.dataset.form=b.form
  }else if(['home','garage'].includes(mode)){
    if(transform(v,i??(v.form+1)%3)){
      if(mode==='garage')renderUI()
      else refreshDock(v.form)
    }
  }
}
function brief(level,from='home'){
  if(level>cleared(data))return
  if(app.battle)home()
  app.briefFrom=from;app.level=level;go('brief')
}
function act(action){
  const [verb,a,n]=action.split('-')
  sound('click')
  switch(verb){
    case 'start':brief(Math.min(11,cleared(data)));break
    case 'launch':case 'restart':launch();break
    case 'mission':brief(+a,'map');break
    case 'next':if(app.level<11)brief(app.level+1);else go('end');break
    case 'pause':pause();break
    case 'resume':resume();break
    case 'back':back();break
    case 'home':home();break
    case 'garage':case 'map':home(verb);break
    case 'settings':case 'help':overlayFrom=app.mode;go(verb);break
    case 'form':change(+a);break
    case 'transform':change();break
    case 'paint':{
      if(cleared(data)<paints[a][2]){toast('通过第 '+paints[a][2]+' 关解锁');break}
      data.paint=+a;hero.dispose();hero=createHero(+a);scene.add(hero.root);persist();renderUI()
      break
    }
    case 'audio':{
      if(data.sound||data.music){lastAudio=[data.music,data.sound];data.sound=data.music=false}
      else [data.music,data.sound]=lastAudio||[true,true]
      audioInit(data);persist();renderUI()
      break
    }
    case 'full':
      if(document.fullscreenElement||document.webkitFullscreenElement)(document.exitFullscreen||document.webkitExitFullscreen)?.call(document)
      else {
        const el=document.documentElement,fn=el.requestFullscreen||el.webkitRequestFullscreen
        if(!fn)toast('当前浏览器不支持全屏')
        else fn.call(el)?.catch(()=>toast('请允许浏览器全屏显示'))
      }
      break
    case 'set':
      data[a]=typeof data[a]==='boolean'?Boolean(+n):+n
      if(a==='quality')resize()
      if(a==='diff'&&app.battle)app.battle.dmgFactor=[.58,1,1.4][data.diff]
      audioInit(data);persist();renderUI();break
  }
}
const held=new Set(),points=new Map()
let mouseDX=0,mouseDY=0,stickX=0,stickZ=0,firing=false,dash=false,pulse=false
function resetControls(){
  held.clear();points.clear();mouseDX=mouseDY=stickX=stickZ=0;firing=dash=pulse=false
}
function inputs(dt){
  const key=k=>Number(held.has(k))
  const driving=app.battle.form===1
  const horizontal=key('ArrowRight')-key('ArrowLeft'),vertical=key('ArrowUp')-key('ArrowDown')
  const axis=v=>Math.sign(v)*Math.max(0,(Math.abs(v)-.10)/.90)
  const I={
    x:key('KeyD')-key('KeyA')+(driving?horizontal+axis(stickX):stickX),
    z:key('KeyW')-key('KeyS')+(driving?vertical+axis(stickZ)*1.35:stickZ),
    up:key('KeyR')-key('KeyC')+key('rise')-key('descend'),
    turn:(driving?0:horizontal*dt*2.38)+mouseDX,
    tilt:(driving?0:vertical*dt*1.38)+mouseDY,
    firing:firing||held.has('KeyJ')||held.has('shoot'),dash,pulse}
  mouseDX=mouseDY=0;dash=pulse=false;return I
}
window.addEventListener('resize',resize)
window.addEventListener('blur',()=>{resetControls();pause()})
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)pause()
  last=performance.now()
})
document.addEventListener('pointerlockchange',()=>{
  if(document.pointerLockElement===canvas){
    if(app.mode!=='play')return unlock()
    locked=true
  }else if(locked){
    locked=false;pause()
  }
})
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return
  if(e.target.matches('input')&&e.code!=='Escape')return
  if(!e.repeat)audioInit(data)
  if(e.code==='Escape'||e.code==='KeyP'){
    if(!e.repeat&&app.mode!=='home'&&(e.code==='Escape'||app.mode==='play'||app.mode==='pause'))back()
    return
  }
  if(e.code==='Enter'&&!e.repeat&&!e.target.matches('button')){
    const quick={home:'start',brief:'launch',pause:'resume',result:app.battle?.result==='win'?'next':'restart',end:'home'}
    if(quick[app.mode])act(quick[app.mode])
  }
  if(e.repeat)return
  if(e.code==='KeyF')change()
  if(['Digit1','Digit2','Digit3'].includes(e.code))change(+e.code.slice(-1)-1)
  if(app.mode!=='play')return
  if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()
  held.add(e.code)
  if(e.code==='Space'||e.code==='ShiftLeft')dash=true
  if(e.code==='KeyE')pulse=true
  if(e.code==='KeyQ')app.battle.focus()
})
window.addEventListener('keyup',e=>held.delete(e.code))
document.addEventListener('contextmenu',e=>e.preventDefault())
ui.addEventListener('click',e=>{
  const action=e.target.closest('button')?.dataset.action
  if(action)act(action)
})
ui.addEventListener('pointerover',e=>{if(e.target.matches('button:not(:disabled)')&&e.pointerType==='mouse')sound('over')})
ui.addEventListener('input',e=>{
  if(e.target.type==='range'){data.sens=+e.target.value;e.target.nextElementSibling.textContent=data.sens.toFixed(1);persist()}
})
window.addEventListener('pointerdown',e=>{
  audioInit(data)
  const canvasHit=e.target===canvas
  if(!app.touch&&e.pointerType==='touch'){
    app.touch=true
    if(app.mode==='play')renderUI()
  }
  if(app.mode!=='play'){
    if(canvasHit&&['home','garage'].includes(app.mode))points.set(e.pointerId,{type:'drag',x:e.clientX})
    return
  }
  if(e.pointerType==='mouse'&&canvasHit){
    if(e.button===0){firing=true;lock()}
    if(e.button===2)app.battle.focus()
    return
  }
  const tag=e.target.closest('[data-touch]')?.dataset.touch
  if(!tag&&!canvasHit&&!e.target.closest('#stick'))return
  e.preventDefault()
  const type=tag||(canvasHit?'look':'stick')
  points.set(e.pointerId,{type,x:e.clientX,y:e.clientY})
  if(type==='stick'||type==='look')return
  held.add(type)
  if(type==='morph')change()
  if(type.startsWith('form'))change(+type.at(-1))
  if(type==='burst')pulse=true
  if(type==='dash')dash=true
  if(type==='focus')app.battle.focus()
},{passive:false})
window.addEventListener('pointermove',e=>{
  const p=points.get(e.pointerId)
  if(!p)return
  const dx=e.clientX-p.x,dy=e.clientY-p.y
  if(p.type==='drag'){angle-=dx*.011;p.x=e.clientX;return}
  if(p.type==='stick'){
    const r=$('stick').clientWidth*.36
    const l=Math.max(r,Math.hypot(dx,dy))
    stickX=dx/l;stickZ=-dy/l
    $('stick').firstChild.style.transform='translate('+stickX*r+'px,'+(-stickZ*r)+'px)'
  }else if(p.type==='shoot'||p.type==='look'){
    mouseDX+=dx*.0053*data.sens;mouseDY-=dy*.004*data.sens;p.x=e.clientX;p.y=e.clientY
  }
})
window.addEventListener('mousemove',e=>{
  if(app.mode!=='play'||(!locked&&!firing))return
  if(Math.abs(e.movementX)>450||Math.abs(e.movementY)>320)return
  mouseDX+=e.movementX*.00255*data.sens;mouseDY-=e.movementY*.002*data.sens
})
function release(e){
  if(e.pointerType==='mouse'&&e.button===0)firing=false
  const p=points.get(e.pointerId)
  if(!p)return
  points.delete(e.pointerId);held.delete(p.type)
  if(p.type==='stick'){
    stickX=stickZ=0
    if($('stick'))$('stick').firstChild.style.transform=''
  }
}
window.addEventListener('pointerup',release)
window.addEventListener('pointercancel',release)
function loop(time){
  const dt=Math.min(.075,Math.max(.001,(time-last)/1000))
  last=time
  const {mode,battle:b}=app
  if(mode==='play'){
    let rest=dt
    while(rest>.00001){
      const step=Math.min(1/60,rest)
      b.step(step,inputs(step));rest-=step
    }
    if(b.ambush&&document.body.dataset.phase!=='intercept')document.body.dataset.phase='intercept'
    world.update(b.time,dt)
    mechanical(b.car,b.heli,b.speed||0,b.boost)
    if(b.result&&b.endTime>.76)finish(b)
    else drawHUD(ctx,b,app.touch,innerWidth,innerHeight)
  }else if(!b){
    menuTime+=dt;viewer(dt);world.update(menuTime,dt)
  }
  renderer.render(scene,camera)
  requestAnimationFrame(loop)
}
resize()
newScene(true)
renderUI()
requestAnimationFrame(loop)
document.fonts.ready.then(()=>requestAnimationFrame(()=>{boot.style.opacity='0';setTimeout(()=>boot.remove(),380)}))
