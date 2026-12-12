import * as T from 'three'
import {buildWorld} from './island.js'
import {makeCar} from './car.js'
import {clamp,ang,mix} from './tracks.js'
import {atmospheres,skyFor} from './scenery.js'
import {disposeTree} from './render-resources.js'
import {rainEffects} from './rain-effects.js'
import {localWeather} from './weather.js'
const {sin,cos,abs,PI}=Math
export async function setup(canvas,low){
 const renderer=new T.WebGLRenderer({canvas,antialias:!low,alpha:false,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.07,1150),loader=new T.TextureLoader()
 let sky,trees
 try{[sky,trees]=await Promise.all(['sky','leaves'].map(id=>loader.loadAsync(document.getElementById(id).src)))}catch(error){renderer.dispose();throw error}
 for(let t of [sky,trees])t.colorSpace=T.SRGBColorSpace
 sky.mapping=T.EquirectangularReflectionMapping
 // 山脊与水面在地平线相交，反射贴图同时用于漆面和玻璃。
 scene.environment=sky;scene.environmentIntensity=.77
 const ambient=new T.HemisphereLight(0xe2f0ff,0xd0b5a0,1.43);scene.add(ambient)
 const sun=new T.DirectionalLight(0xffe8b9,2.47);sun.castShadow=true
 const sh=sun.shadow,sc=sh.camera
 sh.mapSize.setScalar(low?1024:2048);Object.assign(sc,{left:-38,right:38,top:39,bottom:-39,near:1,far:198})
 sc.updateProjectionMatrix();sh.normalBias=.026;sh.bias=-.00028
 scene.add(sun,sun.target)
 const rain=rainEffects(document.getElementById('weather-fx'),low)
 const baseFog=new T.Color(),overcast=new T.Color(0x8597a7),mist=new T.Color(0xb6c0c4)
 // Match the horizon to the road fog without dimming the foreground or the HUD.
 const skyVeil=new T.Mesh(new T.SphereGeometry(1010,28,14),new T.MeshBasicMaterial({
  side:T.BackSide,fog:false,transparent:true,depthWrite:false,opacity:0
 }))
 skyVeil.visible=false;skyVeil.renderOrder=-100;scene.add(skyVeil)
 let fogDensity,baseSun,baseHemi
 let arrows,level,activeTrack,backdrop,playerLook=''
 let cars=[]
 function prepare(track,model,build,field=null){
  if(track!==activeTrack){
   const nextLevel=new T.Group(),nextArrows=buildWorld(nextLevel,trees,track)
   if(level)disposeTree(level,[trees])
   if(backdrop)backdrop.dispose()
   const theme=atmospheres[track.id]
   backdrop=theme?skyFor(theme):null
   scene.background=backdrop??sky
   baseFog.set(theme?.fog??0xaccddd);fogDensity=theme?.density??.00345
   scene.fog=new T.FogExp2(baseFog,fogDensity)
   ambient.color.set(theme?.hemi??0xe2f0ff);ambient.groundColor.set(theme?.ground??0xd0b5a0)
   baseHemi=theme?.hemiPower??1.43
   sun.color.set(theme?.sun??0xffe8b9);baseSun=theme?.sunPower??2.47
   level=nextLevel;arrows=nextArrows;activeTrack=track;scene.add(level)
  }
  const lineup=field??[{model,build},null,null,null,null,null]
  const look=lineup.map(entry=>entry?[entry.model.id,entry.build.paint,entry.build.wheels,entry.build.wing].join('/'):'rival').join('|')
  if(look!==playerLook){
   const next=lineup.map((entry,i)=>entry?makeCar(0,entry.model,entry.build):makeCar(i))
   for(const car of cars)disposeTree(car.car)
   for(const car of next)scene.add(car.car)
   cars=next;playerLook=look
  }
 }
 const smoke=[],tracks=[]
 const stamp=document.createElement('canvas');stamp.width=stamp.height=128
 const ctx=stamp.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
 grad.addColorStop(0,'#fcfbef95');grad.addColorStop(.49,'#eeedea48');grad.addColorStop(1,'#ffffff00');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
 const puff=new T.CanvasTexture(stamp)
 for(let i=0;i<36;i++){
  let sprite=new T.Sprite(new T.SpriteMaterial({map:puff,opacity:0,transparent:true,depthWrite:false}));sprite.visible=false;scene.add(sprite);smoke.push(sprite)
 }
 const stripes=new T.PlaneGeometry(.217,1).rotateX(-PI/2),stain=new T.MeshBasicMaterial({transparent:true,opacity:.41,color:0x120e11,depthWrite:false,side:T.DoubleSide})
 for(let i=0;i<110;i++){let o=new T.Mesh(stripes,stain);o.visible=false;scene.add(o);tracks.push(o)}
 let yaw=0,pitch=0,clock=0,idx=0,idx2=0,prev=null,factor=low?1:1.5,delta=0
 function resize(){
  let w=innerWidth,h=innerHeight
  cam.aspect=w/h
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,factor,Math.sqrt((low?1550000:3350000)/(w*h))))
  renderer.setSize(w,h,false);rain.resize(w,h);cam.updateProjectionMatrix()
 }
 resize()
 function reset(){
  yaw=0;pitch=0;clock=0;prev=null;delta=0
  for(let o of [...smoke,...tracks])o.visible=false
 }
 function draw(game,dt,mode,back,line){
  const {strip}=game.track
  let c=game.cars[0],a=strip(c.s),speed=abs(c.v)
  const weather=game.weather
  scene.fog.color.copy(baseFog).lerp(overcast,weather.rain*.75).lerp(mist,weather.fog*.64)
  scene.backgroundIntensity=1-.36*weather.rain-.13*weather.fog
  scene.environmentIntensity=.77*(1-.23*weather.rain)
  ambient.intensity=baseHemi*(1-.24*weather.rain)
  sun.intensity=baseSun*(1-.64*weather.rain-.28*weather.fog)
  for(let i=0;i<cars.length;i++){
   const o=cars[i],b=game.cars[i]
   o.car.visible=!!b&&!b.retired&&(!i?!back:!b.done&&Math.hypot(b.x-c.x,b.z-c.z)<320&&(!b.ghost||Math.floor(game.t*10)%2===0))
   if(o.car.visible)o.pose(b)
  }
  arrows(c,line&&!back,game.t)
  const direction=ang(a.yaw-c.yaw),look=strip(c.s+clamp(speed*.5,6,27))
  const chase=mode!==2&&!back,first=mode===2&&!back
  // 追车时主要跟随车头，减少镜头切向弯心带来的横向摆动。
  const follow=clamp(direction*.105+ang(look.yaw-a.yaw)*.115,-.08,.08)
  let aim=back?c.yaw+PI:chase?c.yaw+follow:c.yaw
  if(!clock||!chase||abs(ang(aim-yaw))>1.84)yaw=aim
  yaw+=ang(aim-yaw)*(1-Math.exp(-dt*17))
  let tilt=a.h*cos(direction)-a.bank*sin(direction)
  pitch=mix(pitch,tilt,1-Math.exp(-dt*12))
  const hit=c.hit**2,bumps=hit*.105+c.skid*.013+Math.min(.009,speed*.00015)
  let wide=clamp((1.46-cam.aspect)*1.55,0,1.62)
  const distance=back?-.3:first?-.966:((mode===0?6.45:8.85)+wide*1.15+speed*.008)
  const sheltered=localWeather(weather,game.track.shelter(c.s-distance*cos(ang(a.yaw-yaw))))
  scene.fog.density=fogDensity+.0041*sheltered.rain+.018*sheltered.fog
  rain.draw(dt,sheltered.rain,speed)
  const X=c.x-sin(yaw)*distance,Y=c.y+(back?1.54:first?1.13:mode===0?2.57:4.42)-distance*pitch+sin(game.t*113)*bumps,Z=c.z+cos(yaw)*distance
  cam.position.set(X+bumps*sin(game.t*62),Y,Z)
  skyVeil.position.copy(cam.position)
  skyVeil.material.opacity=1-(1-weather.rain*.57)*(1-weather.fog*.98)
  skyVeil.material.color.copy(scene.fog.color)
  skyVeil.visible=skyVeil.material.opacity>.018
  const lean=first?c.roll*.72:chase?c.roll*.12:0
  let drop=back?.095:first?.118:mode===0?.166:.235
  cam.rotation.set((back?-pitch:pitch)-drop+(first?c.pitch*.77:0),-yaw,lean+a.bank*(first?.78:.22),'YXZ')
  cam.fov=(first?66:mode===0?53:56)+clamp(speed*.161,0,10)+wide*9+c.boost*3.5
  cam.updateProjectionMatrix()
  let tx=c.x+a.rz*15,tz=c.z-a.rx*15
  sun.target.position.set(tx,c.y,tz);sun.position.set(tx+58,c.y+(game.track.id==='canyon'?35:72),tz+39)
  delta+=dt
  for(let o of smoke)if(o.visible){o.material.opacity-=dt*.64;o.scale.addScalar(dt*2.32);o.position.y+=dt*.54;if(o.material.opacity<=0)o.visible=false}
  const spray=localWeather(weather,game.track.shelter(c.s)).wet*clamp((speed-10)/55,0,.67)
  const skidding=c.skid>.28
  if((skidding||spray>.07)&&speed>6&&delta>.029&&dt>0){
   for(let dir of [-1,1]){
    const side=dir*.88*c.spec.width,axle=1.36*c.spec.length
    let x=c.x+cos(c.yaw)*side-sin(c.yaw)*axle,z=c.z+sin(c.yaw)*side+cos(c.yaw)*axle,y=c.y-tilt*axle+a.bank*side
    let o=smoke[(idx++)%smoke.length];o.visible=true;o.position.set(x,y+.16,z);o.scale.setScalar(.62);o.material.opacity=Math.max(c.skid*.67,spray*.58)
    o.material.color.setHex(spray>.07?0xb8d5e9:0xffffff)
    if(prev&&skidding){
     let mark=tracks[(idx2++)%tracks.length],p=prev[dir],len=Math.hypot(x-p.x,z-p.z)
     if(len<6&&len>.02){
      mark.visible=true;mark.position.set((x+p.x)/2,.051+(y+p.y)/2,(z+p.z)/2);mark.scale.z=len+.05
      mark.rotation.set(Math.atan2(y-p.y,len),-Math.atan2(x-p.x,p.z-z),a.bank,'YXZ')
     }
    }
    if(dir<0){var left={x,y,z}}else prev={[-1]:left,[1]:{x,y,z}}
   }
   delta=0
  }else if(!skidding)prev=null
  clock+=dt
  renderer.render(scene,cam)
 }
 return {prepare,draw,resize,reset}
}
