import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import cast from './cast.glb'
import {scenery} from './sky.js'
import {V,group,mesh,ball,terrain,pole,span,anchor,fork} from './island.js'
import {block,particleBatch} from './props.js'
import {eyes,facadeX,targetPoint} from './first.js'
import {monument} from './monuments.js'
import {fx} from './fx.js'
import {round,step,P,levels,centers,heights,predict,launchPoint} from './physics.js'

const $=id=>document.getElementById(id),play=$('play')
const vfx=fx($('effects'))
const icon=name=>'<svg><use href="#'+name+'"/></svg>'
const clamp=T.MathUtils.clamp,rad=Math.PI/180
let models,world,state,level=0,paused=false,mode=2,blend=0,rot=-.57,tilt=.33,drag=null,aim={x:0,y:0},time=0,loading=0,lastScreen='',lastSky='',lastT=0,acc=0,dialog='',audio,sound=true,best={}
try{best=JSON.parse(localStorage.foxStars||'{}');sound=localStorage.foxSound!=='0'}catch{}
function beep(f0,f1,length=.16,type='sine',vol=.075,delay=0){
 if(!sound||!audio)return
 const o=audio.createOscillator(),v=audio.createGain(),now=audio.currentTime+delay
 o.type=type;o.frequency.setValueAtTime(f0,now);o.frequency.exponentialRampToValueAtTime(f1,now+length)
 v.gain.setValueAtTime(vol,now);v.gain.exponentialRampToValueAtTime(.0001,now+length)
 o.connect(v);v.connect(audio.destination);o.start(now);o.stop(now+length)
}
function enable(){try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume()}catch{}}
addEventListener('pointerdown',enable);addEventListener('keydown',enable)
const scene=new T.Scene(),renderer=new T.WebGLRenderer({canvas:play,alpha:true,antialias:true})
let lost=false
play.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;cancel();$('load').textContent='正在恢复画面…';$('load').hidden=false})
play.addEventListener('webglcontextrestored',()=>{lost=false;resize();$('load').hidden=true;renderer.render(scene,cam)})
renderer.localClippingEnabled=true
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
let sun=new T.DirectionalLight(0xfff2dc,2.03)
sun.position.set(-7,13,6);sun.castShadow=true;sun.shadow.mapSize.set(2048,1024)
Object.assign(sun.shadow.camera,{left:-16,right:16,top:9,bottom:-9,near:.1,far:50})
sun.shadow.bias=-.0004;sun.shadow.normalBias=.023;sun.shadow.radius=3
let fill=new T.DirectionalLight(0xfff0ed,.55);fill.position.set(2,2,6)
scene.add(sun,fill,new T.HemisphereLight(0xfffcff,0xffdfed,1.74))
const ortho=new T.OrthographicCamera(),persp=new T.PerspectiveCamera()
let cam=ortho,H,W,view,ratio
const sling=terrain(scene),pov=eyes(scene)
const water=new T.Mesh(new T.PlaneGeometry(140,140),new T.ShaderMaterial({
 transparent:true,depthWrite:false,uniforms:{clock:{value:0},alpha:{value:0},tint:{value:V()}},
 vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
 fragmentShader:`uniform float clock,alpha;uniform vec3 tint;varying vec3 p;void main(){
 float dist=length(p.xz);float u=sin(3.*p.x+1.1*clock+sin(p.z*7.))+sin(17.*p.z+1.1*sin(p.x*1.5+clock)+clock);
 vec3 col=mix(vec3(.055,.71,.82),vec3(.15,.85,.87),sin(p.z*3.+sin(p.x)+clock)*.4+.6);
 col=mix(col,vec3(.9,1.,1.),smoothstep(1.79,1.9,u)*.8);
 gl_FragColor=vec4(mix(col,tint,.59),alpha*(1.-smoothstep(7.,22.,dist)));}`
}))
water.rotation.x=-Math.PI/2;water.position.y=-2.89;scene.add(water)
function resize(){
 vfx.resize()
 W=innerWidth;H=innerHeight;ratio=W/H
 renderer.setPixelRatio(Math.min(devicePixelRatio,2,2200/W));renderer.setSize(W,H,false)
 view=Math.max(12.35,23.7/ratio)
 lastSky='';camera()
}
function camera(){
 if(world){
  world.rotation.y=mode===2?-Math.PI/2:0
  world.position.set(mode===2?facadeX:0,0,mode===2?-centers[level]:0)
  world.updateMatrixWorld(true)
 }
 if(mode===2){
  cam=pov.cam
  water.material.uniforms.alpha.value=1;water.visible=level!==3
  if(lastSky!=='eye'+level){
   lastSky='eye'+level
   const k=Math.min(2,devicePixelRatio,2200/W)
   scenery($('sky'),Math.round(W*k),Math.round(H*k),.52,-115,level)
  }
  return
 }
 const a=rot*blend,e=.075+(tilt-.075)*blend
 let vh=view*(1-.02*blend)
 const vw=vh*ratio,d=blend<.001?40:Math.max(25,vw*.92)/blend
 const target=V(1.56*Math.sin(a)*blend,Math.min(3.2,view*.197)-.23*blend+Math.max(0,heights[level]-6)*.42,0)
 // Bound the entire starting structure and sling above the bottom controls.
 const margin=Math.min(.205,Math.max(.142,59/H))
 for(const [x,y] of [[10,heights[level]],[3.7,heights[level]],[-9.7,0],[10,0],[-7.12,3.22]]){
  let dx=(x-target.x)*Math.sin(a),dy=y-target.y
  let depth=dx*Math.cos(e)+dy*Math.sin(e)
  let up=dy*Math.cos(e)-dx*Math.sin(e)
  let scale=blend<.001?1:d/(d-depth)
  vh=Math.max(vh,Math.abs(up)*scale/(.5-margin))
 }
 cam=blend<.001?ortho:persp
 if(cam===ortho)Object.assign(cam,{left:-vh*ratio/2,right:vh*ratio/2,top:vh/2,bottom:-vh/2,near:.1,far:120})
 else Object.assign(cam,{fov:Math.atan(vh*.5/d)*2/rad,aspect:ratio,near:Math.max(.1,d-48),far:d+94})
 cam.position.set(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(e)*Math.cos(a)).multiplyScalar(d).add(target)
 cam.lookAt(target);cam.updateProjectionMatrix();cam.updateMatrixWorld()
 water.material.uniforms.alpha.value=blend;water.visible=blend>.01&&level!==3
 let key=[Math.round(a*20),Math.round(e*25),level].join()
 if(lastSky!==key){
  lastSky=key
  let k=Math.min(2,devicePixelRatio,2200/W)
  scenery($('sky'),Math.round(W*k),Math.round(H*k),Math.min(.563,.5+3.4/view)-(e-.075)*.51,a*160,level)
 }
}
function screen(p){const v=p.clone().project(cam);return {x:(1+v.x)*W/2,y:(1-v.y)*H/2}}
const ray=new T.Raycaster(),plane=new T.Plane(V(0,0,1),0)
function planePos(e){
 ray.setFromCamera({x:e.clientX/W*2-1,y:1-e.clientY/H*2},cam)
 return ray.ray.intersectPlane(plane,V())||anchor.clone()
}
function character(name,size){
 const root=new T.Group(),m=models.getObjectByName(name).clone()
 m.position.set(0,name==='Kitsu'?-.49:-.465,0)
 m.rotation.y=name==='Kitsu'?.27:-.29
 root.add(m);root.scale.setScalar(size);return root
}
let fox,reserves=[],strings=[],dots=[],trail=[],tail=[],effects
const white=new T.MeshBasicMaterial({color:0xffffff})
function create(){
 fox=character('Kitsu',1.27);scene.add(fox)
 for(let i=0;i<4;i++){
  let f=character('Kitsu',.84);scene.add(f);reserves.push(f)
  f.position.set(-8.54-i*.955,.426,i%2?.32:.48)
 }
 strings=[-1,1].map(i=>pole(scene,'#502135',fork(i),anchor,.053))
 const cv=document.createElement('canvas');cv.width=cv.height=64
 let ctx=cv.getContext('2d')
 ctx.shadowColor='#095082';ctx.shadowBlur=6;ctx.shadowOffsetY=3
 ctx.fillStyle='white';ctx.beginPath();ctx.arc(32,31,22,0,7);ctx.fill()
 const map=new T.CanvasTexture(cv)
 for(let i=0;i<35;i++){
  let m=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false}))
  scene.add(m);dots.push(m)
 }
 for(let i=0;i<19;i++){
  let m=ball(scene,white,0,0,0,.1,.1,.1,1)
  m.castShadow=false;m.material=white.clone();m.material.transparent=true;trail.push(m)
 }
 effects=particleBatch(scene,370)
}
function addPiece(b,x,y,w,h){
 let m=b.kind==='imp'?character('Imp',1):b.kind==='fox'?character('Kitsu',1.07):b.kind==='tnt'?block(b.kind,w,h):monument(level,x,y,w,h)
 m.position.set(x,y,0);world.add(m);b.model=m
}
const floatingScores=[]
function pop(b,points,explode){
 const p=b.model.getWorldPosition(V())
 world.remove(b.model)
 if(mode!==2||b.kind!=='fox')effects.burst(p,b.kind,explode?84:points?26:9)
 if(points)floatingScores.push({at:b.model.position.clone(),points,kind:b.kind})
 if(explode)beep(139,22,.63,'sawtooth',.21)
 else if(b.kind==='imp'){beep(520,1100,.21);beep(920,1720,.17,'sine',.076,.09)}
 else if(b.kind==='ice')beep(1450,380,.28,'triangle')
}
function displayHits(){
 if(!floatingScores.length||mode===2&&pov.inFlight())return
 for(const {at,points,kind} of floatingScores.splice(0)){
  let d=document.createElement('div');d.className='pop'
  let {x,y}=screen(world.localToWorld(at))
  if(x>=0&&x<=W&&y>=0&&y<=H)vfx.burst({x,y},kind)
  d.style.left=clamp(x,45,W-45)+'px';d.style.top=clamp(y,90,H-30)+'px';d.innerText='+'+points
  $('play').after(d);d.onanimationend=()=>d.remove()
 }
}
let lastHit=0
function impact(a,b,v){
 if((a.kind==='fox'||b.kind==='fox')&&!state.hit){
  vfx.burst(mode===2?{x:W/2,y:H*.53}:screen(state.shot.model.position),'hit')
  beep(210,32,.36,'triangle',.23)
 }
 if(time-lastHit<.06)return
 lastHit=time;beep(160+v*11,49,.15,'triangle',.16)
}
function reset(i=level){
 cancel();level=i;paused=false;dialog='';$('veil').hidden=true
 if(world)scene.remove(world)
 document.querySelectorAll('.pop').forEach(d=>d.remove())
 world=group(scene);state=round(level,addPiece,pop,impact)
 vfx.reset(i)
 scene.userData.season(i)
 water.material.uniforms.tint.value.set(...[[.21,.51,.96],[.02,.6,.81],[.91,.39,.42],[.96,.62,.15],[.7,.27,.66]][i])
 loading=0;effects.reset();tail=[];acc=0;floatingScores.length=0
 $('number').textContent=String(level+1).padStart(2,'0')+'  '+levels[level].split(' · ')[1]
 camera();hud();sync()
}
function hud(){
 const force=Math.round((aim.charge??Math.hypot(aim.x,aim.y)/2.65)*100)
 let text=[state.score,state.ammo,state.targets,mode,drag?.kind,state.shots,!!state.shot,state.result,force,aim.plan?.hit.kind].join()
 if(lastScreen===text)return
 lastScreen=text
 $('score').textContent=String(state.score).padStart(5,'0')
 $('ammo').textContent='× '+state.ammo;$('targets').textContent='× '+state.targets
 if(mode===2){
  const name=({imp:'守塔怪',tnt:'炸药箱',stone:'石梁',ice:'支架',wood:'支架'})[aim.plan?.hit.kind]
  $('hint').innerHTML=drag?(name?'<strong>'+name+' · '+force+'%</strong> 松开发射':'瞄准目标 · 空白处松手取消'):icon('drag')+'按住目标蓄力，<strong>松开发射</strong>'
 }else $('hint').innerHTML=drag?.kind==='pull'?'<strong>力度 '+force+'%</strong> 拉回原点取消':drag?'拖动调整视角':state.shot?'':mode?icon('drag')+'拖动飞狐发射 · 拖动空白处旋转':icon('drag')+'向后拖动飞狐，<strong>松开发射</strong>'
 $('hint').hidden=!!state.shot&&!drag||!!state.result
 play.style.cursor=mode===2&&!state.shot?'none':drag?'grabbing':state.shot?'default':'grab'
}
function sync(){
 let pull=drag?.kind==='pull',ready=!state.shot&&state.ammo>0&&!state.result
 const first=mode===2
 pov.update(first,state,aim,pull,time,ratio,level)
 sling.visible=!first
 fox.visible=ready&&!first
 const origin=launchPoint(aim.x,aim.y)
 fox.position.set(origin.x,origin.y+(pull?0:.033*Math.sin(time*3)),0)
 fox.rotation.z=pull?Math.atan2(aim.y,aim.x)*.29:.038*Math.sin(time*2)
 reserves.forEach((f,i)=>{
  f.visible=!first&&i<state.ammo-(ready?1:0)&&!pull
  f.position.y=.424+Math.max(0,Math.sin(time*3+i))**14*.114
  f.rotation.z=.055*Math.sin(time*3+i)
 })
 strings.forEach((m,i)=>{
  m.visible=!first
  let end=ready?fox.position.clone().add(V(i?.24:-.32,-.28,i?.39:-.41)):anchor.clone()
  if(!ready&&state.elapsed<.31)end.x+=Math.sin(state.elapsed*56)*(.31-state.elapsed)*1.57
  span(m,fork(i?1:-1),end)
 })
 let dx=pull?aim.x:1.98,dy=pull?aim.y:1.55
 let visible=ready&&Math.hypot(dx,dy)>.2
 dots.forEach((m,i)=>{
  let t=pull?.092+i*.056:.242+i*.042
  let p=predict(dx,dy,t)
  if(p.y<.27||p.x>12.5||pull&&p.x>2.3&&state.obstructed(p))visible=false
  m.visible=!first&&visible&&(pull||i<13)
  if(!m.visible)return
  m.position.set(p.x,p.y,0)
  m.scale.setScalar((pull?.23-i*.0018:.27-i*.008)*Math.max(1,570/W))
  m.material.opacity=pull?1-i*.006:1-i*.05
 })
 for(let b of state.pieces){
  let m=b.model;m.position.set(b.position.x/P,b.position.y/P,0);m.rotation.z=b.angle
  if(b.kind==='imp'||b.kind==='tnt')m.position.z=level===3?.95:.67
  if(b.kind==='fox')m.visible=!first
  if(b.kind==='imp'){
   m.children[0].rotation.y=first?0:-.29+rot*blend*.4+.105*Math.sin(time*1.78+m.position.x)
   m.scale.y=first?1:1+.023*Math.sin(4*time+m.position.x*2)
  }
 }
 trail.forEach((m,i)=>{
  m.visible=!first&&!!tail[i]
  if(m.visible){m.position.copy(tail[i]);m.scale.setScalar(.115*(1-i/20));m.material.opacity=.67-i*.032}
 })
}
function cancel(){drag=null;aim={x:0,y:0}}
function pointAt(e){
 const px=e.clientX/W,py=e.clientY/H
 aim.px=px;aim.py=py
 aim.plan=px>=0&&px<=1&&py>=0&&py<=1?pov.pick(state,px,py):null
}
play.onpointerdown=e=>{
 if(paused||drag||e.button!==0||state.result)return
 let s=screen(anchor),near=Math.hypot(e.clientX-s.x,e.clientY-s.y)<Math.max(46,H/view*1.64)
 let kind=mode===1&&!near?'turn':'pull'
 if(kind==='pull'&&(state.shot||!state.ammo))return
 play.setPointerCapture(e.pointerId)
 drag={kind,id:e.pointerId,origin:mode===2?null:planePos(e),x:e.clientX,y:e.clientY,a:rot,t:tilt,start:time}
 if(mode===2)pointAt(e)
}
play.onpointermove=e=>{
 if(mode===2&&!paused&&!state.shot&&!state.result&&(!drag||drag.id===e.pointerId)){pointAt(e);return}
 if(!drag||drag.id!==e.pointerId)return
 if(drag.kind==='turn'){
  rot=clamp(drag.a-(e.clientX-drag.x)*3/W,-1.04,1.04)
  tilt=clamp(drag.t+(e.clientY-drag.y)*2/H,.11,.64)
  camera()
 }else{
  let delta=drag.origin.clone().sub(planePos(e))
  if(ratio<.8)delta.multiplyScalar(.77)
  delta.x=Math.max(0,delta.x);delta.y=clamp(delta.y,-1.14,anchor.y-.51);delta.clampLength(0,2.65)
  aim={x:delta.x,y:delta.y}
 }
}
play.onpointerup=e=>{
 if(!drag||e.pointerId!==drag.id)return
 if(drag.kind==='pull'){
  play.onpointermove(e)
  if(mode===2){
   if(state.fireFront(aim.plan,aim.charge||0))beep(210,1020,.29,'triangle',.17)
  }else if(aim.x>.13&&Math.hypot(aim.x,aim.y)>.24){
   const plan=targetPoint(state,level,aim)
   state.fire(aim.x,aim.y);state.shot.plan=plan;beep(210,1020,.29,'triangle',.17)
  }
 }
 cancel()
}
play.onpointercancel=play.onlostpointercapture=e=>{if(drag?.id===e.pointerId)cancel()}
function switchView(v){
 cancel()
 if(mode===2||v===2)blend=v===1?1:0
 mode=v
 if(v===1){rot=-.57;tilt=.33}
 ;['two','three','first'].forEach((id,i)=>$(id).setAttribute('aria-pressed',i===v))
 camera()
 beep(460,v?850:340)
}
function toggleSound(){
 sound=!sound;$('audio').innerHTML=icon(sound?'sound':'mute')
 try{localStorage.foxSound=sound?'1':'0'}catch{}
 beep(640,830)
}
async function fullscreen(){
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('hint').textContent='此浏览器不支持全屏'}
}
document.onfullscreenchange=()=>{$('screen').innerHTML=icon(document.fullscreenElement?'exit':'full');resize()}
function panel(type){
 cancel();dialog=type;paused=true;$('veil').hidden=false
 let box=$('veil').querySelector('section')
 let buttons=[],content='<small>第 '+(level+1)+' 关　'+levels[level]+'</small>'
 if(type==='levels'){
  content='<h1>环球之旅</h1><div id="list">'+levels.map((v,i)=>'<button data-i="'+i+'" class="'+(level===i?'current':'')+'">0'+(i+1)+'　'+v+'<b>'+'★'.repeat(best[i]||0)+'☆'.repeat(3-(best[i]||0))+'</b></button>').join('')+'</div>'
  buttons.push(['返回',()=>state.result?panel(state.result):resume()])
 }else if(type==='pause'){
  content+='<h1>游戏暂停</h1><p>用飞狐击倒全部紫色守塔怪<br>'+(mode===2?'按住目标蓄力，滑动微调准星<br>黄色准星松开发射，空白处松手取消':'击中炸药箱可以引发连锁爆炸')+'</p>'
  buttons.push(['选关',()=>panel('levels')],['继续游戏',resume])
 }else{
  let win=type==='win',stars=win?Math.min(3,state.ammo+1):0
  content+='<h1>'+(win?(level===4?'环球之旅完成！':'闯关成功！'):'再试一次')+'</h1><div id="stars">'+[0,1,2].map(i=>'<svg class="'+(i>=stars?'off':'')+'"><use href="#star"/></svg>').join('')+'</div><p>得分 '+state.score+(win?'　剩余飞狐奖励 +'+state.ammo*500:'　还剩 '+state.targets+' 只守塔怪')+'</p>'
  if(win){
   best[level]=Math.max(best[level]||0,stars)
   try{localStorage.foxStars=JSON.stringify(best)}catch{}
   buttons.push(['重玩',()=>reset()],level===4?['选关',()=>panel('levels')]:['下一关',()=>reset(level+1)])
  }else buttons.push(['选关',()=>panel('levels')],['重新挑战',()=>reset()])
 }
 box.innerHTML=content+'<div class="row">'+buttons.map(([label],i)=>'<button class="action '+(i===buttons.length-1?'gold':'')+'">'+label+'</button>').join('')+'</div>'
 box.querySelectorAll('.action').forEach((el,i)=>el.onclick=buttons[i][1])
 box.querySelectorAll('[data-i]').forEach(el=>el.onclick=()=>reset(+el.dataset.i))
 box.querySelector('.gold').focus({preventScroll:true})
}
function resume(){paused=false;dialog='';$('veil').hidden=true;acc=0}
function pause(){if(!paused)panel('pause');else if(state.result)panel(state.result);else resume()}
function bind(){
 $('first').onclick=()=>switchView(2)
 $('two').onclick=()=>switchView(0);$('three').onclick=()=>switchView(1)
 $('audio').onclick=toggleSound;$('audio').innerHTML=icon(sound?'sound':'mute')
 $('level').onclick=()=>panel('levels');$('restart').onclick=()=>reset()
 $('screen').onclick=fullscreen;$('stop').onclick=pause
 addEventListener('keydown',e=>{
  if(e.repeat)return
  if(e.code==='Escape'){if(drag)cancel();else pause()}
  if(e.code==='KeyR')reset()
  if(e.code==='KeyM')toggleSound()
  if(e.code==='KeyV'&&!paused)switchView((mode+1)%3)
  if(/^Digit[123]$/.test(e.code)&&!paused)switchView((Number(e.code.at(-1))+1)%3)
  if(e.code==='KeyF')fullscreen()
 })
 addEventListener('resize',()=>{cancel();resize()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused)panel('pause')})
}
function frame(t){
 requestAnimationFrame(frame)
 let dt=clamp((t-lastT)/1000,0,.075);lastT=t
 if(lost)return
 if(paused){
  if(dialog==='win')vfx.render(dt,state,aim,mode===2,fox,screen)
  return
 }
 time+=dt;acc+=dt
 if(mode===2&&drag)aim.charge=clamp((time-drag.start)/.85,0,1)
 if(mode!==2&&blend!==mode){
  blend=T.MathUtils.damp(blend,mode,7.4,dt)
  if(Math.abs(mode-blend)<.002)blend=mode
  camera()
 }
 while(acc>=step){
  acc-=step;state.tick()
  if(state.shot&&state.pieces.has(state.shot)&&!state.hit){
   let pos=state.shot.position,v=V(pos.x/P,pos.y/P,0)
   if(!tail.length||tail[0].distanceTo(v)>.16){tail.unshift(v);tail.length=Math.min(19,tail.length)}
  }else tail.pop()
 }
 water.material.uniforms.clock.value=time
 effects.update(dt);hud();sync();displayHits();renderer.render(scene,cam)
 vfx.render(dt,state,aim,mode===2,fox,screen)
 if(state.result){
  if(!loading){
   const win=state.result==='win'
   ;(win?[523,659,784,1046]:[440,370,277]).forEach((v,i)=>beep(v,v,.47,'triangle',.14,i*.12))
  }
  loading+=dt;if(loading>.89)panel(state.result)
 }
}
async function start(){
 models=(await new GLTFLoader().parseAsync(Uint8Array.from(atob(cast),v=>v.charCodeAt(0)).buffer,'')).scene
 models.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
 create();resize();reset();bind()
 const view=new URLSearchParams(location.search).get('view')
 if(view==='2d'||view==='3d')switchView(view==='2d'?0:1)
 frame(performance.now());$('load').hidden=true
}
start().catch(e=>{console.error(e);$('load').innerText='加载失败，请使用支持 WebGL 2 的浏览器打开'})
