import * as T from 'three'
import {Grade} from './grade.js'
let grade
import {loadActors} from './actors.js'
import {loadArt} from './art.js'
import {createViewModel} from './viewmodel.js'
import {Battle} from './battle.js'
import {Sound} from './sound.js'
import {drawHUD,names,stamp} from './hud.js'
import {rifle,clamp} from './math.js'
const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s)
const lobby=$('#lobby'),hud=$('#hud'),canvas=$('#scene'),start=$('#deploy'),panel=$('#panel')
const settings={fov:65,sense:1,volume:.71,shake:.78,quality:1,third:false,map:0}
try{Object.assign(settings,JSON.parse(localStorage.getItem('frontline-1')||'{}'))}catch{}
const params=new URLSearchParams(location.search)
const preset=['city','outpost','port'].indexOf(params.get('map'))
if(preset>=0)settings.map=preset
if(['first','third'].includes(params.get('view')))settings.third=params.get('view')==='third'
function save(){try{localStorage.setItem('frontline-1',JSON.stringify(settings))}catch{}}
function error(e){
 const label=$('#fault');label.hidden=false
 label.textContent='载入遇到问题，请刷新页面或使用支持 WebGL 2 的 Chrome 或 Edge。 '+(e?.message||e)
 if(window.FRONTLINE_BASE){
   const a=document.createElement('a');a.href='./Frontline.html';a.download='Frontline.html'
   a.textContent=' 下载离线版';a.style.color='#ffc272';label.append(a)
 }
 console.error(e)
}
let state='menu',renderer,vm,vs,vc,key,battle,last=performance.now(),hadLock=false
const audio=new Sound()
function select(){
 $$('#maps button').forEach((btn,i)=>{btn.classList.toggle('active',i===settings.map);btn.setAttribute('aria-pressed',i===settings.map)})
 $$('#view button').forEach((btn,i)=>{btn.classList.toggle('active',!!i===settings.third);btn.setAttribute('aria-pressed',!!i===settings.third)})
 save()
}
for(const btn of $$('#maps button'))btn.onclick=()=>{settings.map=+btn.dataset.map;select()}
for(const btn of $$('#view button'))btn.onclick=()=>{settings.third=!!(+btn.dataset.view);select()}
select()
for(let i=0;i<32;i++){
 const spark=document.createElement('i');spark.className='spark'
 spark.style.cssText='left:'+(33+Math.random()*66)+'%;top:'+(55+Math.random()*65)+'%;animation-delay:-'+Math.random()*11+'s;animation-duration:'+(5+Math.random()*7)+'s'
 $('.vapor').append(spark)
}
for(const [name,field,min,max,step,unit] of [['鼠标灵敏度','sense',.25,2.8,.05,'×'],['垂直视野','fov',54,87,1,'°'],['音效音量','volume',0,1,.01,'%'],['镜头震动','shake',0,1,.01,'%'],['渲染精度','quality',.6,1.4,.1,'%']]){
 const label=document.createElement('label');label.innerHTML='<span>'+name+'</span><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+settings[field]+'"><b></b>'
 $('#sliders').append(label)
 const input=label.querySelector('input')
 function show(){label.querySelector('b').textContent=(unit==='%'?Math.round(100*settings[field]):settings[field])+unit}
 show()
 input.oninput=()=>{settings[field]=+input.value;show();save();if(field==='volume')audio.volume(settings.volume);if(field==='quality')resize()}
}
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}}
function resize(){
 const r=Math.min(devicePixelRatio||1,1.5)
 hud.width=Math.round(innerWidth*r);hud.height=Math.round(innerHeight*r)
 if(!renderer)return
 renderer.setPixelRatio(Math.min(2,r*settings.quality));renderer.setSize(innerWidth,innerHeight,false)
 if(vc){vc.aspect=innerWidth/innerHeight;vc.updateProjectionMatrix()}
 if(battle){battle.updateCam(0);render(0)}
}
addEventListener('resize',resize)
function render(dt){
 const b=battle
 grade.begin()
 renderer.clear()
 renderer.render(b.scene,b.camera)
 if(b.fp){
  renderer.clearDepth()
  key.position.copy(b.scene.children.find(o=>o.isDirectionalLight).position).normalize().applyQuaternion(b.camera.quaternion.clone().invert())
  key.position.z+=.56
  vm.update(dt,{time:b.time,ads:b.ads,fire:b.main.fire,move:b.move,sprint:b.sprint,reload:b.reload?1-b.reload/rifle.load:0,swayX:b.swayX,swayY:b.swayY})
  renderer.render(vs,vc)
 }
 grade.end(b)
 drawHUD(hud,b)
}
function tick(now){
 const dt=clamp((now-last)/1000,.00001,.08)
 last=now
 if(state==='play'){
   let left=dt
   while(left>.000001&&!battle.result){let d=Math.min(1/50,left);battle.step(d);left-=d}
   render(dt)
   if(battle.result)showPanel('end')
 }
 requestAnimationFrame(tick)
}
function lock(){
 hadLock=false
 try{canvas.requestPointerLock?.()?.catch(()=>{})}catch{}
}
function release(){
 if(document.pointerLockElement)document.exitPointerLock()
 hadLock=false
 if(battle){battle.inputs={};battle.tap=battle.trigger=battle.zoom=false}
}
function openBattle(){
 try{
  if(state==='play'||start.disabled)return
  state='load';panel.hidden=true
  lock()
  audio.start();audio.volume(settings.volume);audio.pause(false)
  battle?.dispose()
  battle=new Battle(settings.map,settings,audio)
  vs.environment=battle.scene.environment;vs.environmentIntensity=.47
  key.color.setHex(settings.map===2?0xffb778:0xffedd2)
  renderer.toneMappingExposure=settings.map===2?1.05:1
  render(.016)
  lobby.hidden=true;hud.hidden=false;state='play';last=performance.now()
 }catch(e){release();state='menu';lobby.hidden=false;error(e)}
}
function showPanel(which){
 state=which;release();panel.hidden=false;audio.pause(true)
 const end=which==='end',options=which==='options'
 $('#options').hidden=end;$('#stats').hidden=!end;$('#home').hidden=options
 $('#heading').textContent=options?'操作与设置':end?battle.result==='win'?'据点已占领':battle.lives?'行动超时':'增援耗尽':'行动暂停'
 $('#eyebrow').textContent=options?'FRONTLINE　 /　 OPTIONS':end?'FRONTLINE　 /　 AFTER ACTION':'FRONTLINE　 /　 '+names[battle.id]
 $('#confirm').textContent=options?'返回':end?'再战一次':'继续战斗'
 if(end){
   const b=battle
   $('#stats').innerHTML=[['行动得分',b.score],['作战时间',stamp(b.time)],['击倒敌军',b.kills-b.killsV],['摧毁载具',b.killsV],['占领进度',Math.round(b.cap*100)+'%'],['剩余增援',Math.max(0,b.lives-1)]].map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')
   audio.play(b.result)
 }
 save()
}
function home(){
 state='menu';release();select();panel.hidden=true;lobby.hidden=false;hud.hidden=true
 audio.pause(true);battle?.dispose();battle=null
}
function resume(){
 if(state==='options'){state='menu';panel.hidden=true;return}
 if(state==='end'){openBattle();return}
 panel.hidden=true;lock();state='play';last=performance.now();audio.start();audio.pause(false)
}
start.onclick=openBattle
$('#confirm').onclick=resume
$('#settings').onclick=()=>showPanel('options')
$('#home').onclick=home
addEventListener('keydown',e=>{
 if(e.repeat||e.altKey||e.metaKey)return
 if(e.code==='Escape'||e.code==='KeyP'){
   if(state==='play')showPanel('pause')
   else if(state==='options'||state==='pause'&&!document.pointerLockElement)resume()
   else if(state==='end')home()
   return
 }
 if(state==='play'){
   e.preventDefault()
   if(e.code==='KeyH')battle.hide=!battle.hide
   else battle.key(e.code,true)
 }else if(e.code==='Enter'&&state==='menu'&&document.activeElement===document.body)openBattle()
})
addEventListener('keyup',e=>{if(state==='play')battle.key(e.code,false)})
addEventListener('contextmenu',e=>e.preventDefault())
addEventListener('mousemove',e=>{if(state==='play'&&(document.pointerLockElement===canvas||e.buttons))battle.turn(e.movementX,e.movementY)})
addEventListener('mousedown',e=>{
 if(state!=='play')return
 if(!document.pointerLockElement)lock()
 if(e.button===2)battle.zoom=true
 if(e.button===0){battle.trigger=true;battle.tap=true}
})
addEventListener('mouseup',e=>{if(battle){if(e.button===2)battle.zoom=false;if(e.button===0)battle.trigger=false}})
document.addEventListener('pointerlockchange',()=>{
 if(document.pointerLockElement===canvas)hadLock=true
 else if(hadLock&&state==='play')showPanel('pause')
})
addEventListener('blur',()=>{if(state==='play')showPanel('pause')})
async function init(){
 renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 grade=new Grade(renderer)
 renderer.autoClear=false;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.toneMapping=T.ACESFilmicToneMapping
 vc=new T.PerspectiveCamera(58,innerWidth/innerHeight,.01,6)
 vs=new T.Scene();key=new T.DirectionalLight(0xffedd2,3.1)
 vs.add(key,new T.HemisphereLight(0xdfeeff,0xae9276,1.75))
 resize()
 await Promise.all([loadArt((done,total)=>{
   $('#status').innerHTML='<i></i>载入战场资源　'+done+' / '+total
 }),loadActors()])
 vm=createViewModel();vs.add(vm.root)
 start.disabled=false;start.querySelector('span').textContent='进入战场'
 $('#status').innerHTML=window.PACK?'<i></i>离线就绪':'<i></i>战场就绪　·　电脑键鼠'
 requestAnimationFrame(tick)
 if(new URLSearchParams(location.search).has('qa'))window.qa={get b(){return battle},get state(){return state},get renderer(){return renderer},render,settings,home,showPanel,openBattle,freeze:()=>{state='freeze'},play:()=>{last=performance.now();state='play'}}
}
init().catch(error)
