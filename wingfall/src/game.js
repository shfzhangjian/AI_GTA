import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {createPilot} from './pilot.js'
import {createPlane} from './plane.js'
import {makeWorld} from './world.js'
import {createForest} from './forest.js'
import {createLandmarks} from './landmarks.js'
import {createLanding} from './landing.js'
import {compositor} from './post.js'
import {step,startRoll,spawn,path,center,dt,mix,clamp,smooth,random,suits,zones,zone} from './flight.mjs'
import {landmarks,height,floorAt} from './terrain.mjs'
import {createGranite} from './granite.js'
import {motion} from './motion.js'
import {animatePilot} from './aero.js'
import {createWalls} from './walls.js'
import {createCity} from './city.js'
import {createPort,isBasin,isNew} from './ports.js'
import {createChina} from './china.js'
import {createViaduct} from './viaduct.js'
import {rainfall} from './rain.js'
import {createParis} from './paris.js'
import {createTraffic} from './traffic.js'
import {createStreet} from './street.js'
import {createSidewalk} from './sidewalk.js'
import {hud} from './hud.js'
const {sin,cos,PI,abs,max,min}=Math,V=T.Vector3,$=s=>document.getElementById(s)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(61,16/9,.045,18500)
$('view').addEventListener('webglcontextcreationerror',()=>{
 $('loading').innerText='无法启动 WebGL 2，请开启浏览器硬件加速后刷新页面。'
})
const renderer=new T.WebGLRenderer({canvas:$('view'),powerPreference:'high-performance',preserveDrawingBuffer:false,antialias:false})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
const post=compositor(renderer),streaks=motion(scene)
const gui=$('hud'),ctx=gui.getContext('2d')
const params=new URLSearchParams(location.search)
const capture=params.has('capture')
const demos=new Map([['beijing','dusk'],['shanghai','rain'],['paris','day'],['chongqing','dusk'],['hongkong','night'],['shenzhen','rain']])
const demo=capture?null:params.get('demo')
let p=spawn(),mode='hangar',gear=0,assist=true,view=0,time=0,record=0,timer=0,checkpoint=null,help=false,muted=false,quality=1,showHUD=true,camYaw=.9,camTilt=.36,camDist=3.5,lastResult='',angle=0
let world,plane,pilot,trees,hit,rocks,walls,city,paris,traffic,street,sidewalk,landing,ready=false
const keys={},stick={x:0,y:0}
const districts={chongqing:'重庆',hongkong:'香港',shenzhen:'深圳',beijing:'北京',shanghai:'上海',paris:'巴黎'}
const skies={day:'晴昼',dusk:'黄昏',night:'晴夜',rain:'雨夜'}
let place='chongqing',weather='dusk',district,overpass,rain,active=''
const climate=new T.Vector2()
const solar=scene.userData.weather={night:0,gold:0,rain:0}
let gaze=0,gazeX=0,peek=0,peekX=0

try{gear=+localStorage.wingGear||0;record=+localStorage.wingRecord||0;muted=localStorage.wingMuted==='true';assist=localStorage.wingAssist!=='false'}catch{}
function save(){try{localStorage.wingGear=gear;localStorage.wingRecord=record;localStorage.wingMuted=muted;localStorage.wingAssist=assist}catch{}}
function resize(){
 let w=innerWidth,h=innerHeight,scale=capture?1:Math.min(devicePixelRatio,quality?1920/w:1152/w,quality?1200/h:820/h)
 w=Math.ceil(w*scale);h=Math.ceil(h*scale)
 renderer.shadowMap.enabled=quality===1;renderer.setSize(w,h,false);post.resize(w,h,quality)
 gui.width=w;gui.height=h;camera.aspect=w/h
 if(ready&&mode==='briefing')render(0,null,true)
}
window.addEventListener('resize',resize);resize()
const assets=window.ASSETS
const url=k=>assets[k]||'assets/'+k
const loadModel=async n=>new GLTFLoader().parseAsync(await (await fetch(url(n))).arrayBuffer(),'')
let sounds={},ac,started=false
async function startSound(){
 if(started||muted||capture)return
 started=true
 try{
 ac=new AudioContext();await ac.resume()
 for(const [name,loop] of [['plane',1],['wind',1],['canopy',0],['pass',0],['strap',0],['foot',0],['ram',1],['street',1],['shower',1]]){
 const src=ac.createBufferSource(),gain=ac.createGain()
 src.buffer=await ac.decodeAudioData(await(await fetch(url(name+'.mp3'))).arrayBuffer());src.loop=!!loop;gain.gain.value=0
 src.connect(gain);gain.connect(ac.destination)
 if(loop){src.loopStart=.37;src.loopEnd=src.buffer.duration-.45;src.start()}
 if(name==='wind'){
 const delay=ac.createDelay(),echo=ac.createGain(),f=ac.createBiquadFilter()
 delay.delayTime.value=.135;echo.gain.value=0;f.type='lowpass';f.frequency.value=1800
 gain.connect(delay);delay.connect(f);f.connect(echo);echo.connect(ac.destination);echo.connect(delay);sounds.echo=echo
 }
 sounds[name]={src,gain}
 }
 }catch(e){console.warn(e)}
}
function cue(name,level=1,rate=1,offset=0,pan=0,delay=0){
 if(muted||!ac||!sounds[name]||capture)return
 const src=ac.createBufferSource(),gain=ac.createGain(),stereo=ac.createStereoPanner()
 src.buffer=sounds[name].src.buffer
 src.playbackRate.value=rate;gain.gain.value=level;stereo.pan.value=pan
 src.connect(gain);gain.connect(stereo);stereo.connect(ac.destination)
 src.start(ac.currentTime+delay,offset)
}
function volume(){
 if(!ac)return
 const low=(1-smooth(3,26,p.agl??520))*Number(!p.deploy)
 const v=muted||mode==='pause'||help?0:1,live=mode==='flying'||mode==='hangar'
 const set=(n,x)=>sounds[n]?.gain.gain.setTargetAtTime(x*v,ac.currentTime,.13)
 set('plane',live?.49*(1-smooth(.1,4.3,p.time)):0)
 set('shower',live?.49*solar.rain:0)
 set('street',live?(isBasin(place)?.36:.71)*smooth(5230,5580,p.s)*(1-smooth(5840,5980,p.s)):0)
 set('wind',!live?.045:mode==='hangar'?.057:(.16+.37*smooth(-.4,1.8,p.time)+low*.32)*clamp(p.v/53,.22,1.2))
 set('ram',live&&mode==='flying'?.026+.21*smooth(.26,2,p.time)*(1-p.chute)+.4*(p.buffet??0):0)
 if(sounds.ram)sounds.ram.src.playbackRate.value=clamp(.58+p.v/101,.72,1.31)
 if(sounds.wind)sounds.wind.src.playbackRate.value=clamp(.54+p.v/110+.105*low,.68,1.37)
 if(sounds.echo){
   const canyon=p.s>4090&&p.s<4220,bridge=(p.bridge??99)<7,steel=(place==='shanghai'||place==='shenzhen')&&p.s>5805&&p.s<5875
   sounds.echo.gain.setTargetAtTime(canyon?.63:bridge?.49:steel?.28:0,ac.currentTime,.064)
 }
}
function deploy(play=true){
 if(p.deploy||p.time<1.7||p.spin)return
 p.deploy=true;p.stall=false
 if(play)cue('canopy')
}
const setMode=name=>{mode=name;document.body.dataset.mode=mode;help=false;$('help').hidden=true;Object.keys(keys).forEach(k=>keys[k]=false);stick.x=stick.y=0;volume()}
function selectGear(i){
 gear=(i+3)%3;pilot?.setSuit(gear);save()
 const g=suits[gear]
 document.documentElement.style.setProperty('--accent',g.color)
 document.querySelectorAll('.suit').forEach((el,j)=>{el.classList.toggle('selected',j===gear);el.ariaPressed=j===gear})
 $('stats').innerHTML=[['翼面积',g.area.toFixed(2),'m²'],['试飞峰值', [240,271,225][gear],'km/h'],['最佳滑翔比',(1/(2*Math.sqrt(g.drag*g.k))).toFixed(2),'∶ 1']].map(([k,v,u])=>'<div><small>'+k+'</small><b>'+v+'</b> '+u+'</div>').join('')
}
function setDistrict(next,sky,persist=true){
 place=districts[next]?next:'beijing'
 weather=skies[sky]?sky:'dusk'
 document.querySelectorAll('[data-district]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.district===place)))
 document.querySelectorAll('[data-sky]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sky===weather)))
 const routes={chongqing:'穿楼单轨 · 吊脚楼 · 跨江索桥',hongkong:'维港夜航 · 渡轮 · 中环天际线',shenzhen:'平安金融中心 · 春笋 · 空中连廊'}
 $('destination').textContent=routes[place]??(place==='beijing'?'国贸楼群 · 双高架 · 中式牌楼':place==='shanghai'?'陆家嘴 · 霓虹长街 · 钢桁架桥':'埃菲尔铁塔 · 林荫大道 · 凯旋门')
 if(!capture&&persist)try{localStorage.wingPlace=place;localStorage.wingSky=weather}catch{}
}
function prepare(){
 const name=place+'-'+weather
 if(active===name)return
 if(district){
   const resources=new Set()
   district.traverse(o=>{
     if(!o.isMesh&&!o.isLine&&!o.isPoints)return
     if(o.isInstancedMesh)resources.add(o)
     resources.add(o.geometry)
     for(const m of [].concat(o.material)){
       resources.add(m)
       for(const value of [m.map,m.alphaMap,...Object.values(m.uniforms||{}).map(v=>v.value)])
        if(value?.isTexture&&value!==scene.environment&&!value.isRenderTargetTexture)resources.add(value)
     }
   })
   district.removeFromParent()
   resources.forEach(o=>o?.dispose?.());street.reflect.dispose()
 }
 district=new T.Group();district.environment=scene.environment
 scene.add(district)
 city=createCity(district,place,weather)
 paris=isNew(place)?createPort(district,place,weather):place==='paris'?createParis(district):createChina(district,place,weather)
 if(isBasin(place)){
   const empty=Object.assign(()=>null,{gap:()=>1e3,update:()=>{},reflect:paris.reflect})
   overpass=null;traffic=street=sidewalk=empty
 }else{
   overpass=place==='paris'?null:createViaduct(district,place,weather)
   traffic=createTraffic(district,place,weather)
   street=createStreet(district,place,weather)
   sidewalk=createSidewalk(district,place,weather)
 }
 district.traverse(o=>{if(o.isMesh&&o.name!=='Avenue | mirror'&&!o.material.transparent)o.layers.enable(5)})
 active=name
}
function hangar(){setMode('hangar');view=0;checkpoint=null;p=spawn(gear);p.s=-100.7;p.time=-3;selectGear(gear);$('best').innerText=record?record.toLocaleString():'—'}
function jump(sound=true){if(!ready)return;prepare();gaze=peek=gazeX=peekX=0;angle=0;if(sound)startSound();p=spawn(gear);p.time=-1.9;p.s=-100.7;view=0;showHUD=true;checkpoint=null;setMode('flying')}
function practice(start,sound=true){
 if(!ready||mode!=='hangar')return
 jump(sound)
 p=spawn(gear)
 // Advance the same 120 Hz flight model to obtain a valid initial attitude,
 // including load, filter history, local wind and the next navigation gate.
 while(p.s<start)step(p,{assist:true})
 p.skipped=p.gate;p.score=p.passed=p.combo=p.proximity=0;p.topspeed=p.v*3.6
 p.hit=false;p.agl=p.y-floorAt(p.x,p.s,p.y)
 p.streetDive=start>4800&&assist
 checkpoint={...p}
 changeView(1)
}
// Hold the first helmet frame until a gesture unlocks browser audio.
function showDemo(){
 // Open the three waterfront routes clear of the hillside, including portrait screens.
 practice(['chongqing','shenzhen','hongkong'].includes(place)?5070:4960,false)
 setMode('briefing')
 render(0,null,true)
 $('demoTitle').textContent=districts[place]+' · '+skies[weather]
 $('demoRoute').textContent=$('destination').textContent
 $('demoGo').onclick=()=>{startSound();setMode('flying')}
 $('demoBack').onclick=hangar
}
function result(success,reason){
 setMode(success?'done':'crash')
 lastResult=success?"着陆":reason
 const target=Math.hypot(p.x,p.s-6465)
 if(success)p.score+=Math.round(max(0,1400-target*15))
 const score=Math.round(p.score)
 if(!p.skipped&&score>record){record=score;save()}
 $('outcome').innerText=success?'精准着陆':'飞行中断'
 $('why').innerText=success?'距靶心 '+target.toFixed(1)+' 米   /   触地垂速 '+(p.v*sin(p.gamma)).toFixed(1)+' m/s':reason
 $('numbers').innerHTML=[['航程', (p.s*.001).toFixed(2)+' km'],['极速',Math.round(p.topspeed)+' km/h'],['航标',p.passed+' / '+(19-(p.skipped||0))],['总分',score]].map(([a,b])=>'<div><small>'+a+'</small><strong>'+b+'</strong></div>').join('')
 $('replay').innerText=checkpoint&&!success?'从检查点重飞':'再次跳机'
}
function retry(){if(mode==='crash'&&checkpoint){p={...checkpoint};setMode('flying');return}jump()}
function runStep(input,play=true){
 if(p.time<0){
  if(play){
   for(const [i,at] of [-1.396,-1.10,-.847,-.607,-.388,-.184].entries()){
    if(p.time<=at&&p.time+dt>at)cue('foot',.32+i*.052,.88+(i%2)*.15+i*.021,.038,i%2?.28:-.28)
   }
   if(p.time<=-1.23&&p.time+dt> -1.23)cue('strap',.84,1.02,1.02)
  }
  p.time=Math.min(0,p.time+dt)
  if(p.time>-.00001)p.time=0
  p.s=53*p.time
  return
 }
 const before=zone(p.s),previous=p.s
 if(p.s>5990&&input.assist)deploy(play)
 if(input.assist&&!input.pitch&&p.s>5570&&p.s<5688&&(p.streetDive||place!=='paris')){
   input={...input,pitch:place==='paris'?.296:.316}
 }
 step(p,input)
 const {x,y,s}=p
 p.agl=y-(isBasin(place)&&s>=(place==='chongqing'?5536:5460)&&s<5882?198.65:floorAt(x,s,y))
 p.wall=walls.gap(x,y,s)
 p.tree=trees.gap(x,y,s)
 p.building=min(city.gap(x,y,s),paris.building?.(x,y,s)??1e3)
 p.roof=traffic.gap(x,y,s,p.time)
 p.bridge=min(overpass?.gap(x,y,s)??1e3,isNew(place)?paris.gap(x,y,s):1e3)
 p.district=districts[place]+' · '+skies[weather]
 p.buffet=((p.buffet??0)*.902+.098*(1-smooth(1.5,8,min(p.tree,p.wall,p.building,p.roof,p.bridge))))*(1-p.chute)
 if(!p.deploy&&min(p.tree,p.wall,p.building,p.roof,p.bridge)<4){p.score+=dt*(4-min(p.tree,p.wall,p.building,p.roof,p.bridge))*13}
 if(play&&!p.deploy&&(p.agl<159||p.wall<12||p.building<12)){
 for(const at of [1340,1585,1979,2294,2524,2698,3118,3355,3515,3630,4073,4190,4775,5222,5298,5361,5438,...(place==='chongqing'?[5468,5508,5640,5820]:place==='hongkong'?[5490,5616,5686,5733,5803]:[5575,5635,5680,5744,5802,5840])]){
 if(previous<at&&s>=at)cue('pass',.66+.65*(1-smooth(3,24,min(p.agl,p.wall,p.tree,p.building,p.bridge,p.roof))),.95+sin(at)*.17,.17,.33*sin(at*1.1))
 }
 }
 if(p.agl<32&&!p.deploy){p.proximity+=dt;p.score+=dt*max(0,32-p.agl)*2.4}
 const collision=hit(x,y,-s)||walls(x,y,s)||trees(x,y,s)||rocks(x,y,s)||city(x,y,s)||paris(x,y,s)||overpass?.(x,y,s)||traffic(x,y,s,p.time)||street(x,y,s)||sidewalk(x,y,s)
 if(collision){result(false,'撞上'+collision);return}
 if(p.agl<(p.deploy?.965:.57)){
 const safe=p.chute>.88&&p.v*sin(p.gamma)<7.8&&Math.hypot(x,s-6465)<103
 result(safe,s<6000?'触碰山体':!p.deploy?'未开伞':p.chute<.88?'开伞过晚':'偏离着陆区');return}
 if(zone(s)!==before&&!p.deploy&&p.agl>8&&abs(x-center(s))<27&&abs(y-path(s))<18)checkpoint={...p}
}
function input(){
 return {assist,pitch:clamp(Number(keys.KeyW||keys.ArrowUp||0)-Number(keys.KeyS||keys.ArrowDown||0)-stick.y,-1,1),
 turn:clamp(Number(keys.KeyD||keys.ArrowRight||0)-Number(keys.KeyA||keys.ArrowLeft||0)+stick.x,-1,1)}
}
function skylineLook(s){
 if(s<5050||s>5980)return 0
 const tilt=(apex,r)=>Math.exp(-(((s-apex)/r)**2))
 if(isNew(place)){
  const open=place==='hongkong'
  return .195*tilt(5191,74)+.279*tilt(5361,80)+.181*tilt(5493,62)
    +(open?.14:.073)*tilt(5580,70)+(open?.132:.048)*tilt(5713,89)+.061*tilt(5810,38)
 }
 if(place!=='paris')return .386*tilt(5346,73)+.216*tilt(5481,59)-.111*tilt(5718,39)+.068*tilt(5816,28)
 return .245*tilt(5356,76)+.102*tilt(5580,48)-.071*tilt(5718,36)+.108*tilt(5813,39)
}
function pose(t,custom=null){
 const {x,y,s,roll,heading,gamma,chute}=p
 const idle=mode==='hangar',age=idle?-3:p.time
 const first=view===1&&!custom
 const {fly,turn,lean,load,near,bob,aim,w,beat,wind}=animatePilot(pilot,p,t,first)
 plane.root.visible=age<21
 plane.root.position.set(0,2428.98,age<=0?-s:-53*age)
 plane.root.rotation.set(0,PI,w,'YXZ');plane.update(t)
 let target=new V(),position=camera.position
 let base=pilot.root.position
 camera.clearViewOffset();camera.up.set(0,1,0)
 if(custom){
 const a=(custom.yaw||0)-(custom.follow?heading:0),dist=custom.distance||3.7,tilt=custom.tilt||0
 position.set(sin(a)*cos(tilt),sin(tilt),cos(a)*cos(tilt)).multiplyScalar(dist).add(base)
 target.copy(base).add(new V(custom.x||0,custom.y||0,custom.z||0));camera.fov=custom.fov||55
 camera.lookAt(target);camera.rotateZ((custom.roll||0)-(custom.follow??0)*roll)
 }else if(first){
 pilot.eye.getWorldPosition(position)
 position.y+=.054
 // The visor turns toward the next pass a fraction before the shoulders.
 const neck=clamp((Math.atan((center(s+61)-x)/61)-heading),-.18,.18)
 const headRoll=-roll*.68-p.spin+bob*1.45+wind.lateral*.034
 const headPitch=skylineLook(s)-gamma*(1-chute*.49)+.028+bob*1.63+.017*wind.vertical+.036*p.dive
 const look=new T.Quaternion().setFromEuler(new T.Euler(headPitch,-heading-neck*.76-.022*aim+(place==='chongqing'?.174*Math.exp(-(((s-5476)/32)**2)):place==='hongkong'?.128*sin((s-5536)*.019)*smooth(5470,5540,s)*(1-smooth(5730,5790,s)):0)+.007*wind.ripple,headRoll,'YXZ'))
 if(age<1.96){
   pilot.eye.getWorldQuaternion(camera.quaternion)
   camera.rotateX(.041-.074*(1-fly))
   camera.quaternion.slerp(look,smooth(1.39,1.96,age))
 }else camera.quaternion.copy(look)
 const dip=smooth(1.82,2.24,age)*gaze*(1-chute)
 camera.fov=79+fly*3+4*(1-smooth(4,30,p.agl??530))*fly*(1-chute)+1.9*(p.buffet??0)+dip*19
 if(dip>.0004){
   // A chin tuck pivots around the ear, sampling the actual animated flight suit.
   const suit=pilot.root.quaternion
   const [dy,dz,pitch]=[.454,-.96,1.61]
   position.lerp(new V(.046*gazeX,dy,dz).applyQuaternion(suit).add(base),dip)
   for(const name of ['Body','WingL','WingR','ArmL','ArmR']){
     const o=pilot.root.getObjectByName(name)
     o.traverse(m=>{
       if(!m.isMesh)return
       const v=m.geometry.attributes.position,k=smooth(.18,.89,dip)
       for(let j=0;j<v.count;j++){
         const dx=Math.abs(v.getX(j)),y=v.getY(j),z=v.getZ(j)
         if(name==='Body')v.setY(j,y-k*Math.max(0,y-.485))
         else{
           const boost=(.86)*Math.max(0,dx-.11)*k
           v.setXYZ(j,v.getX(j)*(1-.102*k),y+boost,z-boost*.073)
         }
       }
       v.needsUpdate=true
     })
   }
   camera.quaternion.slerp(suit,dip*.96)
   camera.rotateX(-pitch*dip)
   camera.rotateY(-gazeX*.80*dip)
 }
 }else if(view===2){
 const a=camYaw-heading
 position.set(sin(a)*cos(camTilt),sin(camTilt),cos(a)*cos(camTilt)).multiplyScalar(camDist*(1+2.35*chute)).add(base)
 target.copy(base);target.y+=chute*2.6
 camera.fov=59;camera.lookAt(target)
 }else if(view===3){
 const yaw=-heading+sin(.45*t)*.43+2.26
 position.set(sin(yaw)*4.6,.82+sin(t*.64)*.79,cos(yaw)*4.6).multiplyScalar(1+chute*1.61).add(base)
 target.copy(base);target.y+=2.4*chute;camera.fov=44;camera.lookAt(target);camera.rotateZ(-roll*.17)
 }else{
 // Keep the lens behind the pilot until the ramp clears. A single arc then
 // crosses to the outside shoulder, completing the turn after the pilot.
 const pull=smooth(-1.86,.22,age)
 const swing=smooth(.20,2.45,age)
 const tracking=smooth(1.11,2.71,age)
 const yaw=PI*(1-swing)-heading+roll*.128*tracking
 const elev=.48+gamma*.51-.064*near
 const dist=3.11-.34*near+.11*load-.22*(p.buffet??0)
 const up=mix(dist*sin(elev),4.65,chute)
 const back=mix(dist*cos(elev),11.6,chute)
 const zpad=mix(3.26,2.48,pull)
 const radius=mix(zpad,back,tracking)+2.07*sin(PI*swing)
 position.set(sin(yaw)*radius+(-.23+.074*sin(t*.36))*(1-pull)+bob*3,
   mix(.53-.39*pull+.023*cos(t*1.21),up,tracking)+.19*lean+bob*2-.024*beat,
   cos(yaw)*radius).add(base)
 // The target follows the shoulders before they rotate into prone flight.
 target.set(sin(heading)*.91*tracking,
   mix(.024-.126*sin(PI*pull),.069+2.31*chute+.87*sin(PI*chute),tracking),
   mix(.85,-cos(heading)*.94,swing)).add(base)
 camera.fov=mix(54,61.5+clamp((p.v-34)/40)*7+near*8,pull)-chute*9
 camera.lookAt(target);camera.rotateZ(w-roll*.31+bob+sin(PI*swing)*.075)
 const bias=idle?1:1-smooth(-1.90,-1.10,age)
 if(bias>0)camera.setViewOffset(gui.width,gui.height,-gui.width*bias*(camera.aspect<1?.11:.157),0,gui.width,gui.height)
 }
 // Keep the orbit camera in the same side of the rock as the pilot.
 if(!first&&(!custom||custom.follow)&&min(p.wall,p.building)<22){
   const ray=position.clone().sub(base)
   for(let j=1;j<=12;j++){
     const k=j/12
     if(walls.gap(base.x+ray.x*k,base.y+ray.y*k,-base.z-ray.z*k)<.25||city.gap(base.x+ray.x*k,base.y+ray.y*k,-base.z-ray.z*k)<.28){
      position.copy(base).addScaledVector(ray,Math.max(.16,(j-1.1)/12));break
     }
   }
 }
 camera.near=.045+.49*smooth(4800,5050,s)*(1-smooth(5850,5960,s))*(1-smooth(0,.2,gaze))
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
}
function render(t,custom=null,hide=false){
 pose(t,custom)
 trees.update(p.s,p.x,p.y,t);rocks.update(p.s);hit.update?.(t);landing?.(t)
 const progress=smooth(4110,4910,p.s)
 solar.night=(weather==='rain'||weather==='night')?progress:0;solar.rain=weather==='rain'?progress:0;solar.gold=weather==='dusk'?progress:0
 climate.set(solar.gold,solar.night)
 rain(p,t,solar.rain)
 overpass?.update(p.s,p.time)
 city.update(p.s,t);traffic.update(p.s,p.time);street.update(p.s,t);sidewalk.update(p.s,p.time);paris.update(p.s,t)
 const cloud=world(p,camera,t);streaks(p,camera)
 street.reflect(renderer,scene,camera,p.s,p.time,quality)
 post.draw(scene,camera,p,view===1,cloud,t)
 ctx.clearRect(0,0,gui.width,gui.height)
 if(mode!=='hangar'&&(view===1||p.time>.47&&showHUD))hud(ctx,camera,p,view,assist,gear,showHUD&&!hide&&p.time>.47,mode,gaze*(1-p.chute))
}
function loop(stamp){
 const delta=min((stamp-timer)/1000,.09);timer=stamp
 if(mode==='flying'||mode==='hangar'){
 time+=delta
 if(mode==='flying'){
 const ctrl=input()
 if(!ctrl.assist||ctrl.turn||ctrl.pitch)p.streetDive=false

 const glance=(keys.KeyX||keys.ShiftLeft||keys.ShiftRight)?1:peek
 gaze+=((view===1?glance:0)-gaze)*(1-Math.exp(-delta*9.2))
 gazeX+=(peekX-gazeX)*(1-Math.exp(-delta*11))
 angle+=delta
 while(angle>=dt&&mode==='flying'){runStep(ctrl);angle-=dt}
 }
 render(time);volume()
 }
 requestAnimationFrame(loop)
}
function pause(){if(help)toggleHelp();else if(mode==='pause')setMode('flying');else if(mode==='flying')setMode('pause')}
function toggleHelp(){
 help=!help;$('help').hidden=!help
 if(mode==='flying'&&help){mode='pause';document.body.dataset.mode='pause'}
 volume()
}
function changeView(v){view=v;gaze=peek=gazeX=peekX=0;camDist=3.5;camTilt=.36;camYaw=.9}
function switchAssist(){assist=!assist;save();$('assist').innerHTML=assist?'航线辅助 <b>开</b>':'航线辅助 <b>关</b>'}
function mute(){muted=!muted;save();$('mute').classList.toggle('off',muted);if(!muted)startSound();volume()}
function controls(){
 window.addEventListener('pointerdown',startSound,{once:true})
 window.addEventListener('keydown',e=>{
 if(!ready||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.key===' '||e.key.startsWith('Arrow'))e.preventDefault()
 if(e.repeat)return
 const k=e.code;keys[k]=true
 if(mode==='briefing'){
   if(k==='Escape')hangar()
   else if(k==='Space'||k==='Enter'){
     e.preventDefault()
     if(document.activeElement===$('demoBack'))hangar()
     else $('demoGo').click()
   }
   return
 }
 if(k==='Escape'||k==='KeyP'){pause();return}
 if(k==='KeyH'){toggleHelp();return}
 if(help)return
 if(k==='KeyM')mute()
 if(k==='KeyG')switchAssist()
 if(k==='KeyF')full()
 if(mode==='hangar'){
 if(k==='Digit5')practice(1825)
 if(k==='Digit6')practice(4960)
 if(k==='KeyA'||k==='ArrowLeft')selectGear(gear-1)
 if(k==='KeyD'||k==='ArrowRight')selectGear(gear+1)
 if(k==='Space'||k==='Enter')jump()
 if(/^Digit[123]$/.test(k))selectGear(+k.at(-1)-1)
 }else if(mode==='flying'){
 if(k==='Space')deploy()
 if(k==='KeyQ'||k==='KeyE')startRoll(p,k==='KeyQ'?-1:1)
 if(k==='KeyC')changeView((view+1)%4)
 if(/^Digit[1234]$/.test(k))changeView(+k.at(-1)-1)
 if(k==='KeyV')showHUD=!showHUD
 if(k==='KeyR')jump()
 }else if(k==='KeyR'||k==='Enter'||k==='Space')mode==='pause'?pause():retry()
 })
 window.addEventListener('keyup',e=>keys[e.code]=false)
 window.addEventListener('blur',()=>{if(mode==='flying'&&!capture)pause()})
 let drag=null
 gui.onpointerdown=e=>{
 if(mode!=='flying')return
 gui.setPointerCapture(e.pointerId)
 drag=[e.clientX,e.clientY,e.pointerType==='touch']
 if(view===1&&(!drag[2]||e.clientX>innerWidth*.52)){
   drag[3]='visor';peek=.12;peekX=0
 }else if(!drag[2]&&view!==2)changeView(2)
 }
 gui.onpointermove=e=>{
 if(!drag)return
 const x=e.clientX-drag[0],y=e.clientY-drag[1]
 if(drag[3]==='visor'){
   peek=clamp(.12+y/(innerHeight*.19)+abs(x)/(innerWidth*.46),0,1)
   peekX=clamp(x/(innerWidth*.24),-1,1)
 }else if(drag[2]){stick.x=clamp(x/68,-1,1);stick.y=clamp(y/68,-1,1)}
 else{camYaw-=x*.007;camTilt=clamp(camTilt+y*.006,-1.26,1.45);drag=[e.clientX,e.clientY,false]}
 }
 gui.onpointerup=gui.onpointercancel=()=>{drag=null;peek=peekX=0;stick.x=stick.y=0}
 gui.onwheel=e=>{if(view===2)camDist=clamp(camDist+e.deltaY*.004,1.85,14)}
 document.querySelectorAll('[data-district]').forEach(b=>b.onclick=()=>setDistrict(b.dataset.district,weather))
 document.querySelectorAll('[data-sky]').forEach(b=>b.onclick=()=>setDistrict(place,b.dataset.sky))
 document.querySelectorAll('.suit').forEach((el,i)=>el.onclick=()=>selectGear(i))
 const full=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})
 for(const [name,fn] of Object.entries({full,jump,narrows:()=>practice(1825),avenue:()=>practice(4960),assist:switchAssist,mute,info:toggleHelp,close:toggleHelp,again:hangar,back:hangar,replay:retry,resume:pause,restart:jump,look:()=>changeView((view+1)%4),pull:()=>deploy(),hold:pause,quality:()=>{quality=1-quality;$('quality').textContent=quality?'高清':'流畅';resize()}}))$(name).onclick=()=>fn()
 $('mute').classList.toggle('off',muted)
 $('assist').innerHTML=assist?'航线辅助 <b>开</b>':'航线辅助 <b>关</b>'
}
async function init(){
 if(location.protocol==='file:'&&!assets['pilot.glb']){
   $('loading').innerText='本地游玩请解压 Wingfall.zip，双击其中的 Wingfall.html。'
   return
 }
 let textures={};const loader=new T.TextureLoader()
 const [a,b,granite,env,cache]=await Promise.all([loadModel('pilot.glb'),loadModel('plane.glb'),loadModel('granite.glb'),new HDRLoader().loadAsync(url('kloofendal_48d_partly_cloudy_puresky_hdri.hdr')),
 typeof DecompressionStream==='undefined'?null:fetch(assets.relief).then(r=>new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()).then(b=>new Float32Array(b)).catch(()=>null),
 ...Object.entries({rock:'rock_face_03_Diffuse',cliff:'aerial_rocks_02_Diffuse',bump:'rock_face_03_nor_gl',meadow:'aerial_grass_rock_Diffuse',snow:'snow_02_Diffuse'}).map(async([k,n])=>textures[k]=await loader.loadAsync(url(n+'.jpg')))])
 env.mapping=T.EquirectangularReflectionMapping;scene.environment=env
 $('loading').innerText='正在生成山脊与林海'
 await new Promise(r=>setTimeout(r,35))
 plane=createPlane(b);pilot=createPilot(a);scene.add(plane.root,pilot.root)
 world=makeWorld(scene,textures,cache);hit=createLandmarks(scene,landmarks);trees=createForest(scene,hit);rocks=createGranite(scene,granite);walls=createWalls(scene);landing=createLanding(scene,height)
 rain=rainfall(scene)
 scene.traverse(o=>{
   if(o.isLight||o.renderOrder===-4)o.layers.enable(5)
   if(o.material?.uniforms?.climate)o.material.uniforms.climate.value=climate
 })
 // Light from the amber horizon and passing neon grazes the folded nylon.
 pilot.root.traverse(o=>{
   const mat=o.material
   if(!mat?.isMeshStandardMaterial||mat.userData.cityRim)return
   mat.userData.cityRim=true
   const old=mat.onBeforeCompile
   mat.onBeforeCompile=function(shader,renderer){
    old.call(this,shader,renderer)
    shader.uniforms.skyTint={value:climate}
    shader.fragmentShader='uniform vec2 skyTint;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     float grazing=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.);
     vec3 bounce=mix(vec3(1.,.081,.072),vec3(.14,.54,1.4),.5+.48*normal.x);
     outgoingLight+=skyTint.y*(grazing*bounce*.106+diffuseColor.rgb*vec3(.32,.48,.66));
     outgoingLight+=skyTint.x*(grazing*vec3(.29,.124,.026)+diffuseColor.rgb*.25);
     #include <opaque_fragment>`)
   }
 })
 if(!capture)try{place=localStorage.wingPlace||place;weather=localStorage.wingSky||weather}catch{}
 if(demos.has(demo))setDistrict(demo,demos.get(demo),false)
 else setDistrict(place,weather)
 prepare();controls();hangar();ready=true
 if(demos.has(demo))showDemo()
 else render(0)
 $('boot').hidden=true
 if(!capture)requestAnimationFrame(loop)
 else {
 let frames=[],cam={}
 window.simulate=(index=0,custom=[],destination=place,sky=weather)=>{
 setDistrict(destination,sky)
 frames=[];selectGear(index);jump();p=spawn(gear);assist=true
 let events=[]
 let clearance={roof:1e3,bridge:1e3,street:1e3,building:1e3,wall:1e3,tree:1e3,floor:1e3,underTwelve:0,wallUnderThree:0,treeUnderThree:0}
 const recordGap=(key,d)=>{if(d<clearance[key]){clearance[key]=d;clearance[key+'At']=p.s}}
 for(let i=0;i<23000&&mode==='flying';i++){
 frames.push({...p})
 const ctrl={assist:true,turn:0,pitch:0}
 for(const [a,b,d,e,trick] of custom)if(p.s>a&&p.s<b){ctrl.turn=d;ctrl.pitch=e;if(trick)startRoll(p,trick)}
 runStep(ctrl,false)
 if(!p.deploy){recordGap("roof",p.roof);recordGap("bridge",p.bridge);if(p.s>5460&&p.s<5805)recordGap("street",p.y-198.08);recordGap("building",p.building);recordGap("wall",p.wall);recordGap("tree",p.tree);recordGap("floor",p.agl);if(p.agl<12)clearance.underTwelve+=dt;if(p.wall<3)clearance.wallUnderThree+=dt;if(p.tree<3)clearance.treeUnderThree+=dt}
 if(i%120===0)events.push([i/120,Math.round(p.s),Math.round(p.y),Math.round(p.v*3.6)])
 }
 return {mode,lastResult,p,events,clearance,place,weather}
 }
 window.frame=(sec,which=0,clean=false)=>{
 gaze=which?.dip??0;gazeX=which?.glance??0
 if(which?.helmet)which=1
 if(sec<0){mode='flying';p=spawn(gear);p.time=sec;p.s=sec*53;view=typeof which==='number'?which:0;render(sec,typeof which==='number'?null:which,true)}else{
 mode='flying';document.body.dataset.mode=mode;p=frames[min(frames.length-1,Math.round(sec/dt))]
 view=typeof which==='number'?which:0
 render(sec,typeof which==='number'?null:which,clean)
 }
 const canvas=cam.render||(cam.render=document.createElement('canvas'))
 if(canvas.width!==gui.width||canvas.height!==gui.height){canvas.width=gui.width;canvas.height=gui.height}
 const comp=canvas.getContext('2d');comp.drawImage(renderer.domElement,0,0);comp.drawImage(gui,0,0)
 return canvas.toDataURL('image/jpeg',.954).split(',')[1]
 }
 }
 window.wingReady=true
}
init().catch(e=>{console.error(e);$('loading').innerText='加载失败 · '+e.message})
