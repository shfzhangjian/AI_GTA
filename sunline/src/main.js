import * as T from 'three'
import {loadFleet} from './fleet.js'
import {loadPeople} from './people.js'
import {buildWorld,clamp} from './world.js'
import {buildCity} from './city.js'
import {Grade} from './grade.js'
import {Game} from './game.js'
import {AudioRig} from './audio.js'
import {HUD} from './hud.js'
const $=id=>document.getElementById(id)
const fault=e=>{
 $('loader').style.display='grid'
 $('loader').querySelector('p').textContent='载入失败，请使用开启硬件加速的新版 Chrome 或 Edge。'+(e.message||e)
 console.error(e)
}
async function boot(){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(51,1,.08,1100)
 const r=new T.WebGLRenderer({canvas:$('scene'),powerPreference:'high-performance',antialias:false,alpha:false,preserveDrawingBuffer:false})
 r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.02
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap
 const grade=new Grade(r),audio=new AudioRig()
 const [env,people,fleet]=await Promise.all([buildWorld(scene),loadPeople(),loadFleet(),document.fonts.load('bold 36px Barlow')])
 buildCity(scene)
 const g=new Game(scene,cam,people,fleet,audio)
 const hud=new HUD($('hud'),g)
 const query=new URLSearchParams(location.search)
 const qa=query.has('qa')
 const resize=()=>{
  let w=innerWidth,h=innerHeight
  cam.aspect=w/h;cam.updateProjectionMatrix()
  r.setPixelRatio(Math.min(devicePixelRatio,2080/w,1280/h)*g.quality);r.setSize(w,h,false)
  $('hud').width=Math.round(w*Math.min(devicePixelRatio,2));$('hud').height=Math.round(h*Math.min(devicePixelRatio,2))
 }
 resize();addEventListener('resize',resize)
 const canvas=$('hud')
 let dragging=false
 function handle(code){
  audio.start()
  if(code==='KeyL'){g.quality=g.quality===1?.72:1;resize();g.toast(g.quality===1?'精细画质':'流畅画质');return}
  if(code==='KeyT'){audio.music(!audio.mixMusic);g.toast(audio.mixMusic?'电台已开启':'电台已关闭');return}
  if(code==='KeyX'){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{});return}
  g.key(code)
 }
 const accepted=/^(Key[WASDQEFGHRJPNTVLXMCB]|Space|Escape|Tab|Enter|Arrow.+|Shift.+)$/
 addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey||!accepted.test(e.code))return
  e.preventDefault();if(e.repeat)return
  g.keys.add(e.code);handle(e.code)
 })
 addEventListener('keyup',e=>g.keys.delete(e.code))
 addEventListener('blur',()=>{
   dragging=false;g.keys.clear()
   if(!qa&&g.state==='play'&&g.moved)g.state='pause'
 })
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onpointerdown=e=>{
   audio.start()
   if(hud.click(e,handle))return
   if(g.state!=='play')return
   if(e.button===2||g.driving){
    dragging=true;canvas.setPointerCapture(e.pointerId)
   }else if(e.button===0){g.keys.add('Mouse0');g.key('Mouse0')}
 }
 addEventListener('pointerup',e=>{if(e.button===0)g.keys.delete('Mouse0');dragging=false})
 addEventListener('pointercancel',()=>{dragging=false;g.keys.clear()})
 addEventListener('pointermove',e=>{
   if(g.state==='play'&&dragging){
    g.cameraYaw-=e.movementX*.0041;g.tilt=clamp(g.tilt+e.movementY*.0034,-.68,1.08);g.orbit=1.54;g.moved=true
   }
 })
 function tick(dt){
  let n=Math.ceil(dt*90)
  for(let j=0;j<n;j++)g.update(dt/n)
  if(g.state==='play')g.focus(dt)
  audio.update(dt,{time:g.time,speed:Math.abs(g.player.speed),driving:g.driving,air:g.air,heat:g.stars,walking:g.driving?0:g.player.speed,paused:g.state!=='play'})
 }
 const rear=new T.PerspectiveCamera(22,4,.18,340)
 const traffic=[...g.cars,...g.cops,...g.parked],occluders=[]
 function draw(){
   env(g.p,cam,g.time)
   // Leave the reflected view intact if a pursuing car passes through the chase camera.
   if(!g.air){
     const dx=cam.position.x-g.p.x,dz=cam.position.z-g.p.z,len=Math.hypot(dx,dz)||1
     for(const o of traffic){
       if(!o.root.visible||o===g.player)continue
       const ax=o.p.x-g.p.x,az=o.p.z-g.p.z
       const along=(ax*dx+az*dz)/len,across=Math.abs(ax*dz-az*dx)/len
       if(along>1.45&&along<len+1.8&&across<1.9&&o.p.y<2){
         occluders.push(o.root);o.root.visible=false
       }
     }
   }
   if(g.quality===1)grade.begin()
   r.render(scene,cam)
   while(occluders.length)occluders.pop().visible=true
   if(g.quality===1)grade.end({time:g.time,shake:g.shake,settings:{shake:1}})
   if(g.mirror){
     const w=innerWidth,h=innerHeight,mw=Math.round(Math.min(w*.27,h*.49)),mh=Math.round(mw/4),mx=Math.round((w-mw)/2),my=Math.round(h*.036)
     g.mirrorRect=[mx,my,mw,mh]
     rear.position.copy(g.p);rear.position.y+=1.74
     const a=g.player.a
     rear.position.x+=Math.sin(a)*2.18;rear.position.z+=Math.cos(a)*2.18
     rear.lookAt(rear.position.x+Math.sin(a),rear.position.y-.066,rear.position.z+Math.cos(a))
     r.setViewport(mx,h-my-mh,mw,mh);r.setScissor(mx,h-my-mh,mw,mh);r.setScissorTest(true)
     r.shadowMap.autoUpdate=false;rear.far=1030;rear.updateProjectionMatrix()
     r.render(scene,rear)
     r.shadowMap.autoUpdate=true;r.setScissorTest(false);r.setViewport(0,0,w,h)
   }
   hud.draw()
 }
 let last=0
 function frame(now){
  if(!g.frozen){
   tick(Math.min(.064,last?(now-last)/1000:1/60));draw()
  }
  last=now;requestAnimationFrame(frame)
 }
 if(qa){window.qa={g,r,scene,cam,hud,draw,tick,grade,audio,handle};if(query.has('hold'))g.frozen=true}
 tick(.015);draw()
 $('loader').style.display='none'
 window.sunlineReady=true
 requestAnimationFrame(frame)
}
boot().catch(fault)
