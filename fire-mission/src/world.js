import {mediaRoot} from './media.js'
import * as T from 'three'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {buildLandscape} from './landscape.js'
import {makeUnit,animateUnit} from './units.js'
import {createFx} from './fx.js'
import {positionKit,loadGuns,thumbnails} from './battery.js'
import {clamp} from './data.js'
import {report} from './sound.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const rng=(min,max)=>min+Math.random()*(max-min)
const rot=(dx,dz)=>Math.atan2(dx,dz)

export async function makeWorld(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:true})
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,innerWidth/innerHeight,.07,680)
  const light=new T.DirectionalLight(0xffdfac,3.6),skyLight=new T.HemisphereLight(0xe0efff,0xc4ad91,1.42)
  light.castShadow=true
  light.shadow.mapSize.set(2048,2048)
  light.shadow.normalBias=.026;light.shadow.bias=-.00022
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.09
  scene.add(light,light.target,skyLight)
  const [sky,guns]=await Promise.all([new HDRLoader().loadAsync(mediaRoot+'sky.hdr'),loadGuns()])
  const pics=thumbnails(renderer,guns)
  sky.mapping=T.EquirectangularReflectionMapping
  scene.background=scene.environment=sky
  scene.backgroundIntensity=.72
  scene.environmentIntensity=.68
  scene.backgroundRotation.y=scene.environmentRotation.y=-.65
  const resize=()=>{
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(2600000/(innerWidth*innerHeight))))
    renderer.setSize(innerWidth,innerHeight,false)
    camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
  }
  resize()
  window.addEventListener('resize',resize)
  const fx=createFx(scene)
  const kit=positionKit(),battery=new T.Group()
  scene.add(battery);battery.add(kit,...guns)
  const disc=document.createElement('canvas')
  disc.width=disc.height=128
  const pen=disc.getContext('2d'),gradient=pen.createRadialGradient(64,64,0,64,64,64)
  gradient.addColorStop(0,'#000b');gradient.addColorStop(.35,'#0007');gradient.addColorStop(1,'#0000')
  pen.fillStyle=gradient;pen.fillRect(0,0,128,128)
  const floorMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(disc),transparent:true,depthWrite:false})
  const floorGeo=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
  const contact=(parent,x,z,w,d)=>{
    const m=new T.Mesh(floorGeo,floorMat)
    m.scale.set(w,1,d);m.position.set(x,.018,z)
    parent.add(m);return m
  }
  const gunShade=contact(battery,0,0,4,5)
  const shades=Array.from({length:5},()=>contact(scene,0,0,1.15,1))
  for(const s of [-1,1]){
    contact(battery,s*3.3,1.9,2.4,2.9)
    contact(battery,s*4.3,-1.8,2.2,1.8)
  }
  const recoil=guns[0].getObjectByName('Recoil')
  const rest=recoil?.position.clone()
  const ray=new T.Raycaster(),tcam=new T.OrthographicCamera(-100,100,90,-90,.1,400)
  const chart=document.createElement('canvas')
  chart.width=800;chart.height=720
  const snowGeo=new T.BufferGeometry(),flakes=new Float32Array(6500*3)
  for(let j=0;j<flakes.length;j+=3){
    flakes[j]=rng(-115,115);flakes[j+1]=rng(0,52);flakes[j+2]=rng(-110,110)
  }
  snowGeo.setAttribute('position',new T.BufferAttribute(flakes,3))
  const snow=new T.Points(snowGeo,new T.PointsMaterial({color:0xf5f9ff,size:.067,transparent:true,opacity:.81,depthWrite:false}))
  scene.add(snow)
  let land,game,actors=[],crew=[],uav,enemyDrone,angle=0,lift=0,zoom=1,attack=0
  let lightKey='',clock=0,fireTick=0,smokeTick=0,noiseTick=0,follow=V(),shotCam=V()
  const shotGeo=new T.CylinderGeometry(.086,.08,.64,12)
  shotGeo.rotateX(Math.PI/2)
  const shotMat=new T.MeshStandardMaterial({color:0x514931,metalness:.45})
  const projectiles=Array.from({length:6},()=>{
    const obj=new T.Mesh(shotGeo,shotMat)
    obj.visible=false;scene.add(obj);return obj
  })
  const tracers=Array.from({length:10},()=>{
    const m=new T.Mesh(new T.BoxGeometry(.023,.023,2.8),new T.MeshBasicMaterial({color:0xffb96a,toneMapped:false}))
    scene.add(m);m.visible=false;return m
  })
  const ground=(x,z,h=0)=>V(x,land.height(x,z)+h,z)
  function chartImage(){
    tcam.position.set(0,170,0);tcam.up.set(0,0,-1);tcam.lookAt(0,0,0)
    const original=scene.fog
    scene.fog=null;snow.visible=false
    renderer.setSize(800,720,false)
    renderer.render(scene,tcam)
    const c=chart.getContext('2d')
    c.filter='grayscale(.68) sepia(.25) brightness(.8) contrast(.85)'
    c.drawImage(canvas,0,0,800,720)
    c.filter='none'
    c.fillStyle='#15231f63';c.fillRect(0,0,800,720)
    for(let x=0;x<800;x+=80)for(let y=0;y<720;y+=80){
      c.strokeStyle='#f1e9bb50';c.strokeRect(x,y,80,80)
      c.fillStyle='#fff9ce8c';c.font='14px Consolas';c.fillText(String.fromCharCode(65+x/80)+(1+y/80),x+3,y+16)
    }
    scene.fog=original;snow.visible=game.battle.biome==='winter'
    resize()
  }
  function spawn(type,side){
    const m=makeUnit(type,side,game.legacy?'chosin':game.battle.id>=4)
    scene.add(m);return m
  }
  function reset(g){
    game=g;fx.clear();clock=0;lightKey=''
    for(const a of [...actors,...crew,uav,enemyDrone])if(a){a.removeFromParent();a.userData.dispose?.()}
    land?.dispose();land=buildLandscape(scene,game.legacy?'chosin':game.battle.biome)
    const cold=game.battle.biome==='winter',dust=game.battle.biome==='desert'
    scene.fog=new T.FogExp2(cold?0xb7c2c7:dust?0xe2c59e:0xbaad94,game.legacy?.0061:cold?.0087:dust?.007:.0065)
    light.color.set(cold?0xffefd9:0xffd19c)
    light.intensity=cold?2.05:4.15
    skyLight.color.set(cold?0xb7d3ec:0xe0efff)
    skyLight.intensity=cold?1.75:1.18
    scene.environmentIntensity=cold?.55:.45
    scene.backgroundIntensity=cold?.48:.48
    battery.visible=false
    light.position.set(-45,65,0);light.target.position.set(0,0,-8)
    chartImage()
    battery.visible=true
    actors=g.units.map(u=>spawn(u.type,u.side))
    crew=Array.from({length:5},()=>spawn('soldier','blue'))
    uav=g.battle.drone?spawn('drone','blue'):null
    enemyDrone=g.battle.drone?spawn('drone','red'):null
    view(0)
    for(let i=0;i<60;i++){atmosphere(.26,true);fx.update(.26)}
  }
  function view(n){game.cam=n;angle=lift=0;zoom=1}
  function drag(dx,dy){
    angle-=dx*.005;lift=clamp(lift+dy*.004,-.45,.78)
  }
  function groundHit(x,y){
    if(game.cam!==1)return
    ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera)
    const hit=ray.intersectObject(scene.getObjectByName('Ground'))[0]
    return hit?.point
  }
  const fires=[[-66,-6,1.2],[-27,24,.57],[-17,-14,.72],[35,-18,.92],[58,4,.6],[-73,-68,1.42],[4,-87,1.22],[63,-55,1.5]]
  function atmosphere(dt,warm=false){
    fireTick-=dt;smokeTick-=dt;noiseTick-=dt
    if(smokeTick<=0){
      smokeTick=.5
      for(const [x,z,k] of fires){
        fx.puff(ground(x,z,4),V(rng(.9,2.4),rng(2.5,5.5)*k,rng(-1,1)),4*k,21*k,14,Math.random()<.5?0x443e36:0x27292b,.78,false,.046)
      }
    }
    if(fireTick<=0){
      fireTick=.24
      for(const [x,z,k] of fires)fx.fire(ground(x,z,.9),k*1.72)
      for(const u of game.units)if(!u.hp&&u.type!=='soldier')fx.fire(ground(u.x,u.z,1.3),1.2)
    }
    if(noiseTick<=0&&!warm){
      noiseTick=rng(2.7,6.8)
      const x=rng(-55,56),z=rng(-57,4)
      fx.puff(ground(x,z),V(0,3,0),3,19,.51,0xff9121,1,true)
      for(let j=0;j<8;j++)fx.puff(ground(x,z),V(rng(-3,3),rng(1,8),rng(-2,2)),1,9,6,0x62584b,.85,false,.38)
    }
  }
  function setLights(center,range,key){
    if(key===lightKey)return
    lightKey=key
    light.target.position.copy(center)
    light.position.copy(center).add(V(-50,46,-28))
    Object.assign(light.shadow.camera,{left:-range,right:range,top:range,bottom:-range,near:1,far:210})
    light.shadow.camera.updateProjectionMatrix()
  }
  function events(type,arg){
    if(type==='film'){
      attack=0
      if(arg.replay){
        fx.clear()
        for(let i=0;i<45;i++){atmosphere(.26,true);fx.update(.26)}
      }
      return
    }
    if(type==='restore'){
      land.reset()
      for(const [x,z,r] of arg)land.destroy(x,z,r)
      return
    }
    if(type==='destroy')return land.destroy(...arg)
    if(type==='incoming'){
      fx.blast(V(game.bx+3,.25,game.bz+2),1.38);report('hit',0)
    }
    if(type==='endFilm'){
      for(const m of projectiles)m.visible=false
      if(arg.replay){
        fx.clear()
        for(let i=0;i<45;i++){atmosphere(.26,true);fx.update(.26)}
      }
    }
    if(type==='launch'){
      const f=game.film
      const gun=guns[game.vintage?3:f.gun]
      gun.rotation.y=rot(f.aim.x-f.bx,f.aim.z-game.bz)
      battery.position.set(f.bx,0,game.bz)
      arg.from=gun.getObjectByName('Muzzle').getWorldPosition(V())
      arg.to=ground(arg.x,arg.z,.4)
      fx.blast(arg.from,[1.12,.56,.73][f.gun],false,true)
      attack=1;report('launch',f.gun)
    }
    if(type==='hit'){
      const f=game.film
      fx.blast(arg.to,[1.24,.82,1.06][f.gun],f.smoke)
      report('hit',f.gun,f.smoke)
    }
  }
  function fireline(f,dt){
    for(const [i,s] of f.shots.entries()){
      const m=projectiles[i]
      m.visible=!!s.fired&&!s.hit
      if(!m.visible)continue
      const u=clamp((f.t-s.start)/(s.end-s.start),0,1)
      const arc=[26,41,16][f.gun],height=4*u*(1-u)*arc
      const prev=m.position.clone()
      m.position.lerpVectors(s.from,s.to,u)
      m.position.y+=height
      const tangent=s.to.clone().sub(s.from)
      tangent.y+=4*(1-2*u)*arc
      tangent.normalize()
      m.lookAt(m.position.clone().add(tangent))
      m.scale.setScalar(f.gun===2?1.85:1)
      if(dt>0){
        if(s.trailed&&prev.distanceTo(m.position)>1)fx.trail(prev.lerp(m.position,.5),f.gun===2)
        fx.trail(m.position,f.gun===2);s.trailed=true
      }
      if(i===0){
        follow.copy(m.position).addScaledVector(tangent,2)
        shotCam.copy(m.position).addScaledVector(tangent,-4.9).add(V(2.6,1.32,.17))
      }
    }
  }
  function animateActors(t,source,gun,f){
    const g=game
    for(const [i,m] of actors.entries()){
      const u=g.units[i],a=u.hp?u.action:'dead'
      let x=u.x,z=u.z
      m.rotation.y=u.angle
      if(u.side==='blue'&&u.type==='truck'&&u.objective===-1){
        const travel=(t*.95)%24
        z+=Math.min(travel,24-travel)
        x+=(z-u.z)*.32
        m.rotation.y=.31+Math.PI*clamp((travel-11.32)/1.36,0,1)
      }
      if(a==='run'){
        const q=Math.sin(t*.6+i)
        z+=q*4.1;x+=q*.8
        m.rotation.y=.18+(Math.cos(t*.6+i)<0?Math.PI:0)
      }
      m.visible=!(u.objective===3&&(f?f.evacuated:g.evacuated))
      if(!m.visible)continue
      if(u.objective===3&&f?.cover){
        const q=clamp((f.t-f.shots[0].end)/2.55,0,1)
        x+=q*4;z+=q*11
      }
      m.position.copy(ground(x,z))
      animateUnit(m,t,(u.objective===3&&f?.cover||u.type==='truck'&&u.side==='blue'&&u.objective===-1)?'move':a)
    }
    const mortar=gun===1
    const slots=mortar?[[-.87,.29,1.94],[1.32,-.55,-1.26],[1.68,1.86,-1.8],[-1.96,1.3,1.96],[-2.85,-1.72,3.1]]:gun===2?[[-2.1,.8,1.8],[2.4,-1,-1.3],[2.42,1.2,-2.4],[-2,2,1.8],[-2.85,-2,3.1]]:[[-1.37,.97,2.1],[1.61,.75,-1.3],[2.25,1.57,-2],[-2.1,1.73,1.97],[-2.74,-1.34,2.87]]
    for(const [i,m] of crew.entries()){
      const [x,z,r]=slots[i]
      m.position.copy(source).add(V(x,0,z));m.rotation.y=r
      if(g.move&&!f){m.position.z+=Math.sin(Math.PI*g.move/5)*5;m.rotation.y=g.move>2.5?0:Math.PI}
      shades[i].position.set(m.position.x,.019,m.position.z)
      const action=!f&&g.hidden?'prone':!f&&g.move?'run':attack>.15?'prone':['load','crew','load','crew','observe'][i]
      animateUnit(m,t,action)
    }
    if(uav){
      uav.visible=g.cam!==1&&!f
      uav.position.copy(ground(g.aim.x+Math.cos(t*.3)*14,g.aim.z+Math.sin(t*.3)*14,17))
      animateUnit(uav,t,'move')
      enemyDrone.visible=g.drone>0&&!f
      enemyDrone.position.set(g.bx+Math.sin(t)*5,5.6+Math.cos(t),g.bz-11)
      animateUnit(enemyDrone,t,'move')
    }
    tracers.forEach((m,i)=>{
      const q=(t*.87+i*.64)%1
      m.visible=q<.21
      if(m.visible){
        const a=actors[8+i].position,b=actors[actors.length-i-1].position
        m.position.lerpVectors(a,b,i%2?q/.21:1-q/.21)
        m.position.y+=1.25;m.lookAt(b)
      }
    })
  }
  function render(delta){
    const g=game,f=g.film,dt=f?(f.paused?0:delta*f.speed):delta
    const gun=f?.gun??g.gun,aim=f?.aim??g.aim,src=V(f?.bx??g.bx,0,g.bz),center=ground(aim.x,aim.z,1)
    const t=f?f.worldTime+f.t:g.worldTime
    clock+=dt
    battery.position.copy(src)
    gunShade.scale.set(gun===1?1.5:4.5,1,gun===1?1.7:gun===2?8.7:5.8)
    gunShade.rotation.y=rot(aim.x-src.x,aim.z-src.z)
    for(const prop of kit.children)prop.visible=!prop.name.startsWith('shell-')||gun===0
    for(let j=0;j<guns.length;j++){
      const m=guns[j]
      m.visible=(g.vintage?3:gun)===j
      m.rotation.y=rot(aim.x-src.x,aim.z-src.z)
    }
    if(recoil)recoil.position.copy(rest).addScaledVector(V(0,-.423,-.906),attack*.31)
    attack=Math.max(0,attack-dt*2.8)
    animateActors(t,src,gun,f)
    if(f)fireline(f,dt)
    atmosphere(dt);fx.update(dt)
    if(snow.visible){
      for(let j=1;j<flakes.length;j+=3){flakes[j]-=dt*(1+j%3+.65);if(flakes[j]<0)flakes[j]+=52}
      snowGeo.attributes.position.needsUpdate=true;snow.position.x=2*Math.sin(t*.3)
    }
    let pos,look,fov=38
    let mode=f?f.cut===1?0:f.cut===2?3:f.t<1.48?0:f.t<f.shots[0].end-.71?4:3:g.cam
    const orbit=(o,a,r,h)=>o.clone().add(V(Math.sin(a)*r,h,Math.cos(a)*r))
    if(mode===0){
      const a=(f?(gun===1?-.8:.95):gun===1?-.31:.58)+(f?-f.t*.16:angle)
      const distance=[11.1,6.75,12.3][gun]*(f?1.08:zoom)
      const y=[1.57,.89,1.81][gun]
      look=src.clone().add(V(0,y,0))
      const pitch=f?.21:clamp((gun===1?.235:.093)+lift,-.025,1.06)
      pos=orbit(look,a,distance*Math.cos(pitch),distance*Math.sin(pitch))
      setLights(src,15,'base'+src.x)
    }else if(mode===1){
      look=V(aim.x*(1-Math.min(.44,zoom*.35)),0,aim.z*(1-Math.min(.44,zoom*.35)))
      const a=clamp(.72+lift,.37,1.48),r=100*zoom
      pos=orbit(look,.27+angle,r*Math.cos(a),r*Math.sin(a));fov=49
      setLights(V(),98,'aerial')
    }else if(mode===2){
      look=V(g.legacy?-2:10,land.height(g.legacy?-2:10,23)+1.3,23)
      pos=orbit(look,.28+angle,10*zoom,clamp(2.5+lift*14,.8,12))
      setLights(look,27,'front')
    }else if(mode===4){
      pos=shotCam.clone();look=follow.clone();fov=51
      setLights(center,49,'arc'+aim.x)
    }else{
      const q=f.t-f.shots[0].end
      look=center.clone();look.y+=.84
      pos=orbit(look,(f.objective===3?-.81:-.38)+.091*q,20+q*.8,15+q*.8);fov=46
      setLights(center,36,'strike'+aim.x)
    }
    camera.fov=fov;camera.position.copy(pos)
    if(fx.kick>0&&dt)camera.position.add(V(rng(-1,1),rng(-1,1),0).multiplyScalar(fx.kick*(mode===3?1.7:.38)))
    camera.lookAt(look);camera.updateProjectionMatrix()
    renderer.render(scene,camera)
    const heading=(Math.atan2(look.x-pos.x,pos.z-look.z)*180/Math.PI+360)%360
    return {heading,mode,stats:renderer.info.render}
  }
  function project(x,z,h){
    const p=ground(x,z,h).project(camera)
    return {x:(p.x+1)*50,y:(1-p.y)*50,visible:p.z>0&&p.z<1}
  }
  return {render,reset,view,events,pics,drag,groundHit,project,chart,zoomBy:d=>zoom=clamp(zoom*Math.exp(d*.001),game.cam===1?.18:.49,1.65)}
}
