import * as T from 'three'
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js'
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js'
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js'
import {createCity} from './city.js'
import {createRunner} from './runner.js'
import {createMech} from './mechs.js'
import {street,sky,spot,bolt,marker,effects,ice,fire,gold} from './effects.js'
import {createHud} from './hud.js'

const {clamp,damp}=T.MathUtils, {sin,cos,abs,sqrt,min,max,atan2,hypot}=Math, V=T.Vector3
const range=(a,b)=>a+(b-a)*Math.random()
const flatDist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const MAG=36, LOAD=.93, DASH=1.8
const up=new V(0,1,0)
function direction(yaw){return new V(sin(yaw),0,-cos(yaw))}
function endOf(ray,box,point){
  if(ray.intersectBox(box,point)) return point.distanceTo(ray.origin)
  return Infinity
}
export function createGame(canvas,overlay,input,config,sound,finish){
  const renderer=new T.WebGLRenderer({canvas,alpha:false,powerPreference:'high-performance',antialias:false})
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(59,1,.065,340)
  scene.fog=new T.FogExp2(0x174469,.012)
  scene.background=new T.Color(0x102c46)
  const hdr=renderer.extensions.has('EXT_color_buffer_float')
  const target=new T.WebGLRenderTarget(1,1,{type:hdr?T.HalfFloatType:T.UnsignedByteType})
  const composer=new EffectComposer(renderer,target)
  const bloom=new UnrealBloomPass(new T.Vector2(1,1),.4,.38,.85)
  composer.addPass(new RenderPass(scene,camera));composer.addPass(bloom);composer.addPass(new OutputPass())
  scene.add(new T.HemisphereLight(0xa9ddff,0x807283,1.41))
  function sunlight(color,power,x,y,z){
    const light=new T.DirectionalLight(color,power);light.position.set(x,y,z);scene.add(light)
  }
  sunlight(0xe3f4ff,2.15,6,11,6)
  sunlight(0x43efff,3.75,-4,4,-6)
  sunlight(0xff5526,2.15,6,1,-4)
  sky(scene)
  const city=createCity(scene,renderer),crates=street(scene),fx=effects(scene)
  const hud=createHud(overlay)
  const hero=createRunner(),p=hero.root.position
  scene.add(hero.root)
  const shadow=spot(scene,0,0,2.5,2)
  const dashLight=spot(scene,0,0,3,4,0x10faff,.8)
  const chargeLight=new T.PointLight(0xff380d,7,13)
  scene.add(chargeLight)

  function enemy(kind,x,y,z){
    const m=createMech(kind),boss=kind==='boss',flying=kind==='drone'
    scene.add(m.root)
    const w=boss?20:flying?3.4:3.6
    return {kind,boss,flying,m,p:m.root.position,spawn:new V(x,y,z),eye:new V(),max:boss?3600:flying?52:84,
      shadow:spot(scene,x,z,w,w*.74,0x000510,flying?.42:1),glow:spot(scene,x,z,boss?8:2.8,boss?12:3.4,fire,boss?.65:.3)}
  }
  const boss=enemy('boss',0,0,-23)
  const legs=[]
  boss.m.root.traverse(part=>{
    if(part.name==='strut')legs.push(part)
  })
  const guards=[enemy('walker',.72,0,.3),enemy('walker',-5.7,0,-3.4),enemy('walker',7.2,0,-1),
    enemy('drone',-8.9,4.85,-5.6),enemy('drone',6.2,5.25,-9),enemy('walker',-.8,0,-12.6)]
  const adds=[enemy('drone',-10,5,-32),enemy('drone',10,5,-32)]
  const enemies=[...guards,boss,...adds]
  const bullets=[],strikes=[],waves=[],missilePool=[],markerPool=[]
  const player={p,v:new V(),dashDir:new V(),max:MAG,loadTime:LOAD}
  const state={player,boss,guards,enemies,crates,camera,config,input,events:[],score:0}
  let quality=1,samples=0,frameTime=0
  function resize(){
    const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight
    camera.aspect=w/h
    camera.updateProjectionMatrix()
    const cap=config.quality===0?920:config.quality===1?1680:2304
    const scale=min(devicePixelRatio||1,cap/max(w,h))*quality
    const rw=Math.max(1,Math.round(w*scale)),rh=Math.max(1,Math.round(h*scale))
    renderer.setSize(rw,rh,false)
    bloom.enabled=!!hdr&&config.quality>0&&quality>.66
    target.samples=composer.renderTarget2.samples=config.quality===2?2:0
    composer.setSize(rw,rh)
    hud.resize(w,h)
  }
  function configure(){quality=1;frameTime=samples=0;resize()}
  function show(e,visible){
    e.m.root.visible=e.shadow.visible=e.glow.visible=visible
  }
  function spawn(e,i){
    e.p.copy(e.spawn)
    Object.assign(e,{hp:e.max,active:true,phase:1,charge:0,hit:0,dead:0,cd:3.45+i*.76,offset:i*1.77,
      strafe:i%2===0?1:-1,speed:0,volley:0,pattern:0,clock:0,windup:0})
    show(e,true)
    pose(e,0)
  }
  function reset(){
    for(const a of [...bullets,...strikes,...waves])release(a)
    bullets.length=strikes.length=waves.length=0
    fx.clear()
    Object.assign(state,{events:[],stage:1,time:0,worldTime:0,kills:0,combo:0,comboTime:0,score:0,
      breaks:0,shots:0,hits:0,flash:0,hurt:0,shake:0,notice:'',noticeTime:0,hit:0,crit:false,over:null,
      fade:0,elapsed:0,locked:0,winTime:0,intro:0})
    Object.assign(player,{hp:100,shield:50,inv:0,lastHurt:10,yaw:0,pitch:-.028,vy:0,grounded:true,
      jumps:0,slamming:false,slamTime:0,dash:0,energy:2,power:52,boost:0,ammo:MAG,reload:0,cool:0,recoil:0,aim:0,speed:0,tilt:0})
    p.set(0,0,16);player.v.set(0,0,0)
    for(const b of crates){b.hp=b.max;b.root.visible=b.light.visible=b.shadow.visible=true}
    guards.forEach(spawn);spawn(boss,0)
    for(const e of adds){e.hp=0;e.active=false;show(e,false)}
    boss.cd=2.6
    configure()
    posePlayer(0,0,0)
    follow(0)
    state.target=trace()
    city.update(0,0,p)
    sound.setMusic(true)
    draw()
  }
  function notice(text,t=2.1){
    state.notice=text;state.noticeTime=t
  }
  function shake(amount){state.shake=max(state.shake,amount)}
  function score(points,pos,txt,col){
    state.score+=points
    if(txt)state.events.push({pos:pos.clone(),t:.7,total:.7,txt,col})
  }
  function smash(b){
    if(!b.root.visible)return
    b.hp=0;b.root.visible=b.shadow.visible=b.light.visible=false
    const center=new V(b.x,b.h*.6,b.z)
    fx.burst(center,b.color||gold,1.08,b.sign?72:45,true);fx.flash(center,b.color||fire,32)
    if(b.sign){
      sound.fx('glass',pan(center))
      fx.burst(center,b.color,1.36,35)
    }
    sound.fx('smash',pan(center));state.breaks++;score(50,center,'+50','#ffbd63')
    if(flatDist(p,center)<4)shake(.1)
  }
  function slam(){
    player.slamming=false;player.slamTime=.46
    player.energy=min(2,player.energy+.65)
    const center=p.clone().addScaledVector(up,.32)
    for(const b of crates)if(b.hp&&flatDist(b,p)<6)smash(b)
    for(const e of enemies){
      if(!e.active||!e.hp||e.boss&&state.stage===1||flatDist(e.p,p)>(e.boss?9:6.5))continue
      damage(e,e.boss?145:85,false,e.eye,true)
    }
    sound.fx('boom');shake(.16)
    fx.burst(center,ice,1.7,65,true);fx.flash(center,ice,46)
    const root=acquire(markerPool,marker)
    root.position.copy(center);root.scale.setScalar(.1)
    for(const el of root.children){
      el.visible=true;el.material.color.set(ice)
    }
    waves.push({root,r:.1,hit:true,friendly:true})
  }
  function reload(){
    if(!player.reload&&player.ammo<MAG){player.reload=LOAD;sound.fx('reload')}
  }
  function jump(){
    if(player.jumps>=2){
      if(!player.slamming&&p.y>.5){
        player.slamming=true;player.vy=-30;player.dash=0;player.inv=.39
        sound.fx('dash')
      }
      return
    }
    player.jumps++
    player.vy=player.jumps===1?11:9.8
    player.grounded=false
    sound.fx('jump')
    fx.burst(p,ice,.68,18)
  }
  function dash(dir){
    if(player.slamming||player.energy<1||player.dash>0)return
    player.energy-=1;player.dash=.22;player.inv=.35
    player.dashDir.copy(dir).normalize()
    player.vy=max(0,player.vy*.42)
    sound.fx('dash');fx.burst(p,ice,.75,18)
  }
  function power(){
    if(player.boost>0)return
    if(player.power<100){
      if(state.noticeTime<=0)notice('超频充能中   '+Math.floor(player.power)+'%',1.15)
      return
    }
    player.boost=5;player.power=0;player.ammo=MAG;player.reload=0;player.shield=50
    sound.fx('power');notice('超频启动   //   时流减速',1.5)
    fx.burst(p,ice,1,56)
  }
  function hurt(amount,src){
    if(player.inv>0||state.over)return
    player.lastHurt=0
    const absorbed=min(player.shield,amount)
    player.shield-=absorbed
    player.hp=max(0,player.hp+absorbed-amount)
    player.inv=.22
    state.hurt=.43;state.hurtDir=atan2(src.x-p.x,p.z-src.z)
    sound.fx('hurt');shake(.113)
    if(player.hp===0){state.over='lost';sound.fx('lost');sound.setMusic(false)}
  }
  // Resolve horizontal body motion separately from floor and crate-top contacts.
  function collide(pos,b,r){
    if(!b.hp||pos.y>=b.h-.04)return
    const x=clamp(pos.x,b.box.min.x,b.box.max.x),z=clamp(pos.z,b.box.min.z,b.box.max.z)
    const d=hypot(pos.x-x,pos.z-z)
    if(d>=r)return
    if(pos===p && player.dash>0){smash(b);return}
    if(d>.0001){
      pos.x=x+(pos.x-x)*r/d;pos.z=z+(pos.z-z)*r/d
    }else{
      const dx=pos.x-b.x,dz=pos.z-b.z
      if(b.box.max.x-b.x-abs(dx)<b.box.max.z-b.z-abs(dz))pos.x=b.x+Math.sign(dx||1)*(b.box.max.x-b.x+r)
      else pos.z=b.z+Math.sign(dz||1)*(b.box.max.z-b.z+r)
    }
  }
  function separate(a,b,r){
    const d=flatDist(a,b)
    if(d>=r||d<.00001)return
    a.x=b.x+(a.x-b.x)*r/d;a.z=b.z+(a.z-b.z)*r/d
  }
  function move(dt){
    const a=player
    const side=clamp(input.axis.x+(input.down('KeyD')?1:0)-(input.down('KeyA')?1:0),-1,1)
    const forward=clamp(input.axis.y+(input.down('KeyW')?1:0)-(input.down('KeyS')?1:0),-1,1)
    const f=direction(a.yaw),r=new V(-f.z,0,f.x)
    const dir=f.clone().multiplyScalar(forward).addScaledVector(r,side).clampLength(0,1)
    a.energy=min(2,a.energy+dt/DASH)
    a.inv=max(0,a.inv-dt);a.lastHurt+=dt
    if(a.lastHurt>3.75)a.shield=min(50,a.shield+dt*13)
    a.aim=damp(a.aim,input.aim?1:0,16,dt)
    a.boost=max(0,a.boost-dt)
    if(!a.boost)a.power=min(100,a.power+dt*1.25)
    if(input.once('jump'))jump()
    if(input.once('dash'))dash(dir.lengthSq()>.05?dir:f)
    if(input.once('reload'))reload()
    if(input.once('power'))power()
    a.tilt=damp(a.tilt,side*.016,9,dt)
    const dashing=a.dash>0
    if(dashing){
      a.v.copy(a.dashDir).multiplyScalar(33)
      fx.trail(new V(p.x,p.y+.91,p.z))
    }else {
      const pace=(8.7-a.aim*4)*(a.boost?1.32:1)
      a.v.lerp(dir.multiplyScalar(pace),1-Math.exp(-dt*(a.grounded?18:10)))
    }
    // Small sweeps keep a high-speed dash from tunnelling through cover.
    const n=Math.ceil(dt*90)
    for(let i=0;i<n;i++){
      p.addScaledVector(a.v,dt/n)
      for(const e of enemies)if(e.active&&e.hp>0&&!e.flying&&p.y<(e.boss?8:2.25))separate(p,e.p,e.boss?4.9:1.08)
      for(const b of crates)collide(p,b,.36)
      p.x=clamp(p.x,-18,18);p.z=clamp(p.z,-48,26)
    }
    let floor=0
    for(const b of crates)if(b.hp&&p.y>b.h-.04&&abs(p.x-b.x)<b.box.max.x-b.x+.31&&abs(p.z-b.z)<b.box.max.z-b.z+.31)floor=max(floor,b.h)
    a.slamTime=max(0,a.slamTime-dt)
    if(a.slamming)fx.trail(p,ice)
    if(!dashing)a.vy-=26*dt
    p.y+=a.vy*dt
    if(p.y<=floor){
      if(a.slamming){
        p.y=floor;slam()
      }else if(!a.grounded&&a.vy<-5){fx.burst(p,ice,.42,10);sound.fx('land')}
      p.y=floor;a.vy=0;a.grounded=true;a.jumps=0
    }else{a.grounded=false;a.jumps=max(a.jumps,1)}
    a.dash=max(0,a.dash-dt)
    if(dashing&&!a.dash)a.v.multiplyScalar(.34)
    a.cool=max(-.01,a.cool-dt)
    a.recoil*=Math.exp(-dt*21)
    if(a.reload>0){
      a.reload=max(0,a.reload-dt)
      if(a.reload===0)a.ammo=MAG
    }
    posePlayer(dt,side,forward)
    follow(dt)
  }
  function posePlayer(dt,side,forward){
    const a=player
    a.speed=min(1,a.v.length()/8.7)
    hero.root.rotation.y=-a.yaw
    hero.update(dt,{time:state.time,strafe:side,forward,speed:a.speed,grounded:a.grounded,vy:a.vy,dash:a.dash/.22,aim:a.aim,recoil:a.recoil,pitch:a.pitch-(a.reload?.26*sin(Math.PI*a.reload/LOAD):0)})
    shadow.position.set(p.x,.038,p.z)
    dashLight.position.set(p.x,.049,p.z);dashLight.visible=!!(a.dash||a.boost)
  }
  function follow(dt){
    const a=player,sh=config.shake?state.shake:0,aspect=camera.aspect
    const dist=(aspect<1?3.55:2.54)-1.18*a.aim+.24*a.dash/.22
    const side=(.84-.34*a.aim)*min(1,aspect*1.24)
    const f=direction(a.yaw),r=new V(-f.z,0,f.x)
    const anchor=p.clone().addScaledVector(up,2.1-.22*a.aim)
    const pitch=a.pitch+.01*a.recoil
    camera.position.copy(anchor).addScaledVector(f,-dist*cos(pitch)).addScaledVector(r,side)
    camera.position.y=max(.34,camera.position.y+dist*sin(-pitch))
    camera.position.x=clamp(camera.position.x,-18.72,18.72)
    const boom=camera.position.clone().sub(anchor),len=boom.length()
    const ray=new T.Ray(anchor,boom.normalize()),tmp=new V()
    let distance=len
    for(const b of crates)if(b.hp)distance=min(distance,endOf(ray,b.box,tmp)-.19)
    distance=clamp(distance,.15,len)
    camera.position.copy(anchor).addScaledVector(boom,distance)
    hero.root.visible=distance>1.02
    camera.position.add(new V(range(-sh,sh),range(-sh,sh),0))
    camera.rotation.set(pitch,-a.yaw,-a.tilt,'YXZ')
    const goal=(aspect<1?71:59)-14*a.aim+(a.dash?14:0)+(a.boost?4:0)
    camera.fov=dt?damp(camera.fov,goal,13,dt):goal
    camera.updateProjectionMatrix();camera.updateMatrixWorld()
  }
  function pan(pos){
    const d=flatDist(pos,p)
    return ((pos.x-p.x)*cos(player.yaw)+(pos.z-p.z)*sin(player.yaw))/max(2,d)
  }
  function pose(e,dt){
    const angle=atan2(p.x-e.p.x,p.z-e.p.z)
    const diff=angle-e.m.root.rotation.y
    e.m.root.rotation.y+=atan2(sin(diff),cos(diff))*(dt?min(1,dt*(e.boss?2.35:7)):1)
    e.m.update(dt,{time:state.worldTime,speed:e.speed,charge:e.charge,hit:e.hit,phase:e.phase,dead:e.dead})
    e.m.eye.getWorldPosition(e.eye)
    e.shadow.position.set(e.p.x,.04,e.p.z)
    e.glow.position.set(e.eye.x,.041,e.eye.z)
    if(e.boss){
      chargeLight.position.copy(e.eye).addScaledVector(up,-.6)
      chargeLight.intensity=10+e.charge*34
    }
  }
  // Intersect cover and weak points in camera space. Line of fire from the
  // shoulder is checked again so the offset camera cannot fire through a box.
  function trace(){
    const ray=new T.Ray(camera.position,camera.getWorldDirection(new V())),tmp=new V()
    let distance=120,target=null,weak=false,cover=null
    for(const b of crates){
      if(!b.hp)continue
      const d=endOf(ray,b.box,tmp)
      if(d<distance){distance=d;cover=b}
    }
    let best=Infinity,impactDistance=0,centerHit=null
    function sample(e,center,radius,crit=false){
      const t=tmp.subVectors(center,camera.position).dot(ray.direction)
      if(t<.25||t-radius>distance)return
      const d=sqrt(max(0,tmp.lengthSq()-t*t))
      const margin=t*((input.touch?.107:.015)*(crit?.65:1))
      if(d>radius+margin)return
      const inside=d<=radius
      const edge=t-sqrt(max(0,radius*radius-d*d))
      if(edge>distance)return
      const weight=edge+(inside?0:(d-radius)/max(.01,margin)*8)
      if(e===target){
        if(weak&&!crit||weak===crit&&weight>=best)return
      }else if(weight>=best)return
      best=weight;target=e;weak=crit;impactDistance=edge;centerHit=center
    }
    for(const e of enemies){
      if(!e.active||!e.hp)continue
      sample(e,e.eye,e.boss?1.17:e.flying?.36:.38,true)
      if(e.boss){
        sample(e,e.p.clone().addScaledVector(up,5.9),4.2)
        for(const shin of legs){
          shin.updateWorldMatrix(true,false)
          for(const [x,r] of [[.35,1.31],[2.55,1.23],[4.84,1.06],[6.85,.97]]){
            sample(e,new V(x,0,0).applyMatrix4(shin.matrixWorld),r)
          }
        }
      }else if(e.flying)sample(e,e.p,.92)
      else{
        sample(e,e.p.clone().addScaledVector(up,1.66),.85)
        sample(e,e.p.clone().addScaledVector(up,.69),.62)
      }
    }
    let pos=ray.at(distance,new V())
    if(target){
      if(weak)pos.copy(target.eye)
      else{
        ray.at(impactDistance,pos)
        if(input.touch||!target.boss)pos.lerp(centerHit,.6)
      }
      cover=null
    }else if(ray.direction.y<0&&-ray.origin.y/ray.direction.y<distance){
      ray.at(-ray.origin.y/ray.direction.y,pos);cover=null
    }
    return {target,weak,cover,pos}
  }
  function damage(e,amount,weak,point,aoe=false){
    const a=player
    if(e.boss&&state.stage===1){
      if(!state.locked){notice('核心锁定   //   先清除守卫',1.5);state.locked=2.1}
      fx.burst(point,ice,.55,9);return
    }
    e.hit=e.boss?.27:.89;e.hp=max(0,e.hp-amount);if(!aoe)state.hits++
    if(!a.boost)a.power=min(100,a.power+(weak?2.8:1.7))
    state.hit=.145;state.crit=weak
    sound.fx(weak?'crit':'hit')
    fx.burst(point,weak?gold:fire,.58,9)
    state.score+=weak?20:10
    let tally=state.events.find(evt=>evt.enemy===e&&evt.t>.3)
    if(!tally){
      tally={enemy:e,pos:new V(),value:0,total:.72}
      state.events.push(tally)
    }
    tally.value+=amount;tally.txt=String(tally.value)
    tally.pos.copy(point).addScaledVector(up,.42)
    tally.t=tally.total;tally.col=weak?'#ffba43':'#e4faff'
    if(e.hp>0)return
    state.kills++;state.combo=state.comboTime?state.combo+1:1;state.comboTime=3
    score((e.boss?5000:350)*min(state.combo,4),e.eye)
    a.hp=min(100,a.hp+8)
    fx.burst(e.eye,fire,e.boss?2.6:1.25,e.boss?152:45,true)
    fx.flash(e.eye,fire,e.boss?120:36)
    sound.fx('boom',pan(e.p));shake(e.boss?.24:.075)
    if(e.boss){
      state.over='win';sound.setMusic(false);state.winTime=state.time
      for(const bot of adds)if(bot.hp){bot.hp=0;fx.burst(bot.eye,fire,1.3,42,true)}
    }else if(state.stage===1&&guards.every(g=>g.hp===0)){
      state.stage=2;state.intro=2.35;boss.cd=.62;player.shield=50
      player.hp=min(100,player.hp+30)
      sound.setMusic(true,1);sound.fx('warning')
      notice('警告   //   破城者已激活',2.4)
    }
  }
  function shoot(){
    const a=player
    if(a.cool>0||a.reload>0)return
    if(a.ammo===0){reload();return}
    if(!a.boost)a.ammo--
    a.cool+=a.boost?.068:.091;a.recoil=1;state.shots++
    const muzzle=hero.muzzle.getWorldPosition(new V())
    const {target,weak,cover,pos}=state.target
    let block=cover
    const base=p.clone().addScaledVector(up,1.55),delta=pos.clone().sub(base)
    let length=delta.length()
    const ray=new T.Ray(base,delta.normalize()),tmp=new V()
    for(const b of crates){
      if(!b.hp)continue
      const d=endOf(ray,b.box,tmp)
      if(d<length-.001){block=b;pos.copy(tmp);length=d}
    }
    if(block){
      block.hp-=18;fx.burst(pos,gold,.6,8)
      if(block.hp<=0)smash(block)
    }else if(target)damage(target,weak?28:15,weak,pos)
    else if(pos.y<.1)fx.burst(pos,ice,.35,6)
    sound.fx('gun')
    fx.beam(muzzle,pos,ice,a.boost?.063:.033);fx.flash(muzzle,ice,5)
    if(!a.ammo)reload()
  }
  function acquire(pool,factory){
    const root=pool.pop()||factory();scene.add(root);return root
  }
  function release(a){
    scene.remove(a.root)
    if(a.friendly){
      a.root.children.forEach((el,i)=>{el.material.color.set(i===2?gold:fire);el.material.opacity=[.15,.96,.89][i]})
    }
    if(a.type==='bolt')missilePool.push(a.root)
    else markerPool.push(a.root)
  }
  function launch(e,offset=0){
    const root=acquire(missilePool,bolt)
    const speed=e.boss?(e.phase===2?24:21):e.flying?15:17
    root.position.copy(e.m.muzzle.getWorldPosition(new V()))
    const dest=p.clone().addScaledVector(up,1.08)
    if(e.boss)dest.addScaledVector(player.v,.14)
    const v=dest.sub(root.position).normalize().applyAxisAngle(up,offset).multiplyScalar(speed)
    root.scale.setScalar(e.boss?.48:.32)
    bullets.push({root,v,type:'bolt',life:5,dmg:e.boss?14:9,r:e.boss?.72:.58})
    if(offset===0){sound.fx('enemy',pan(e.p));fx.flash(root.position,fire,16)}
  }
  function impact(x,z,r=4.4,delay=1.35){
    const root=acquire(markerPool,marker)
    root.position.set(x,.08,z);root.scale.setScalar(r)
    root.visible=true;root.children[0].visible=true;root.children[2].visible=true
    strikes.push({root,r,life:delay,total:delay})
  }
  function wave(){
    const root=acquire(markerPool,marker)
    root.position.copy(boss.p);root.position.y=.15
    root.children[0].visible=root.children[2].visible=false
    root.children[1].material.opacity=1
    waves.push({root,r:1,hit:false})
    sound.fx('boom');shake(.1)
  }
  function hazards(dt){
    const ray=new T.Ray(),point=new V()
    for(let i=bullets.length-1;i>=0;i--){
      const b=bullets[i],q=b.root.position
      b.life-=dt
      ray.origin.copy(q);ray.direction.copy(b.v).normalize()
      const distance=b.v.length()*dt
      for(const box of crates)if(box.hp&&endOf(ray,box.box,point)<distance){
        box.hp-=17;if(box.hp<=0)smash(box)
        b.life=0;break
      }
      if(b.life>0){
        const steps=max(1,Math.ceil(distance/.48))
        for(let step=0;step<steps;step++){
          q.addScaledVector(b.v,dt/steps)
          if(q.y<.05){b.life=0;break}
          if(flatDist(q,p)<b.r&&q.y>p.y-.15&&q.y<p.y+2.15){hurt(b.dmg,q);b.life=0;break}
        }
      }
      if(b.life<=0){
        fx.burst(q,fire,.66,11);release(b);bullets.splice(i,1)
      }else fx.trail(q,fire)
    }
    for(let i=strikes.length-1;i>=0;i--){
      const a=strikes[i],q=a.root.position;a.life-=dt
      a.root.children[2].scale.setScalar(max(.01,a.life/a.total))
      a.root.children[0].material.opacity=.19+.1*sin(a.life*16)
      if(a.life>0)continue
      fx.beam(q.clone().addScaledVector(up,46),q,fire,1.26)
      fx.burst(q,fire,2,68,true);fx.flash(q,fire,97);sound.fx('boom',pan(q))
      if(flatDist(q,p)<a.r&&p.y<3.25)hurt(24,q)
      for(const b of crates)if(b.hp&&flatDist(b,q)<a.r+1)smash(b)
      release(a);strikes.splice(i,1);shake(.12)
    }
    for(let i=waves.length-1;i>=0;i--){
      const a=waves[i]
      if(a.friendly){
        a.r+=dt*21
        a.root.scale.setScalar(a.r);a.root.children[2].scale.setScalar(.81)
        a.root.children.forEach((el,k)=>el.material.opacity=(1-a.r/8)*(k===0?.16:.95))
        if(a.r>=8){release(a);waves.splice(i,1)}
        continue
      }
      a.r+=dt*17
      a.root.scale.setScalar(a.r)
      if(!a.hit&&abs(flatDist(a.root.position,p)-a.r)<1&&p.y<.8){hurt(20,a.root.position);a.hit=true}
      if(a.r>64){release(a);waves.splice(i,1)}
    }
  }
  function patrol(e,dt){
    const d=flatDist(p,e.p),f=p.clone().sub(e.p).setY(0).normalize(),r=new V(-f.z,0,f.x)
    const ideal=e.flying?13:9.5
    const forward=clamp((d-ideal)*.35,-.85,1)
    const lateral=sin(state.worldTime*.9+e.offset)*e.strafe
    e.speed=min(1,abs(forward)+abs(lateral)*.6)
    if(e.flying){
      e.p.addScaledVector(f,forward*3.3*dt).addScaledVector(r,lateral*4.5*dt)
      e.p.y=damp(e.p.y,4.7+sin(e.offset+state.worldTime*1.6),3,dt)
    }else{
      e.p.addScaledVector(f,forward*2.35*dt).addScaledVector(r,lateral*1.55*dt)
      for(const b of crates)collide(e.p,b,.64)
    }
    for(const o of enemies)if(o!==e&&o.active&&o.hp&&(o.flying===e.flying||o.boss))separate(e.p,o.p,o.boss?6.5:2.1)
    e.p.x=clamp(e.p.x,-16.9,16.9);e.p.z=clamp(e.p.z,-46,24)
    e.cd-=dt
    e.charge=clamp(1-e.cd/.67,0,1)
    if(e.cd<=0){
      launch(e)
      e.cd=range(2.65,3.9)
    }
  }
  function titan(e,dt){
    if(state.stage===1){e.charge=.04;return}
    if(e.hp<=e.max*.5&&e.phase===1){
      e.phase=2;sound.fx('warning');notice('破城者暴走   //   无人机增援',2.1)
      adds.forEach((bot,i)=>{
        bot.spawn.set(clamp(e.p.x+(i?9:-9),-16,16),6,e.p.z-4)
        spawn(bot,i)
      })
    }
    const rage=e.phase===2,dir=p.clone().sub(e.p).setY(0),d=dir.length()
    dir.normalize()
    e.speed=clamp((d-15)*.17,-.48,1)
    if(e.windup>0)e.speed=0
    e.p.addScaledVector(dir,e.speed*dt*(rage?3.4:2.35))
    e.speed=abs(e.speed)
    e.p.x=clamp(e.p.x,-10,10);e.p.z=clamp(e.p.z,-39,17)
    for(const b of crates)if(b.hp&&flatDist(e.p,b)<5.4)smash(b)
    e.cd-=dt;e.charge=clamp(1-e.cd/1.2,0,1)
    if(e.windup>0){
      e.windup=max(0,e.windup-dt);e.charge=1
      if(!e.windup)wave()
    }
    if(e.volley>0){
      e.clock-=dt
      if(e.clock<=0){
        launch(e)
        if(rage||e.volley===1){launch(e,-.14);launch(e,.14)}
        e.clock=.26;e.volley--
      }
    }
    if(e.cd>0)return
    switch(e.pattern++%4){
      case 0:case 2:e.volley=rage?6:4;e.clock=0;break
      case 1:{
        const dx=clamp(player.v.x,-6,6),dz=clamp(player.v.z,-6,6)
        impact(p.x,p.z)
        impact(p.x+dx+4.3,p.z+dz+2,3.4,1.75)
        if(rage)impact(p.x+dx-4.3,p.z+dz-2,3.7,2.08)
        notice('轨道打击   //   离开红区',1.55);sound.fx('warning');break
      }
      case 3:e.windup=.88;notice('震荡波   //   跳跃躲避',1.9);sound.fx('warning');break
    }
    e.cd=rage?2.84:3.57
  }
  function step(dt){
    const a=player
    state.time+=dt;state.shake*=Math.exp(-dt*14)
    for(const k of ['hit','hurt','comboTime','noticeTime','locked','intro'])state[k]=max(0,state[k]-dt)
    for(const e of state.events)e.t-=dt
    state.events=state.events.filter(e=>e.t>0)
    if(!state.over){state.elapsed+=dt;move(dt)}
    const slow=state.over?.35:a.boost?.38:1
    const worldDt=dt*slow
    state.worldTime+=worldDt
    for(const e of enemies){
      if(!e.active)continue
      e.hit=max(0,e.hit-dt*(e.boss?4.6:12))
      if(!e.hp){
        e.dead=clamp(e.dead+dt*(e.boss?.48:1.55),0,1)
        if(e.boss&&e.dead<.91&&Math.random()<dt*14){
          const pos=e.p.clone().add(new V(range(-5,5),range(1,8),range(-3,3)))
          fx.burst(pos,fire,1.8,46,true);fx.flash(pos,fire,60)
        }
        if(e.dead>=1){show(e,false);e.active=false;continue}
      }else if(!state.over){
        if(e.boss)titan(e,worldDt)
        else patrol(e,worldDt)
      }
      pose(e,worldDt)
    }
    if(!state.over){
      state.target=trace()
      if(input.fire||input.tap)shoot()
      input.tap=false
      hazards(worldDt)
    }else{
      state.fade+=dt
      if(state.fade>=(state.over==='win'?2.35:.85)){
        if(state.over==='win')sound.fx('win')
        finish(state)
        return
      }
    }
    city.update(worldDt,state.worldTime,p)
    fx.update(worldDt,p,dt)
    draw()
  }
  function draw(){
    if(bloom.enabled)composer.render()
    else renderer.render(scene,camera)
    hud.draw(state)
  }
  function frame(delta){
    if(config.quality===1&&delta<.25){
      samples++;frameTime+=delta
      if(samples===55){
        if(frameTime/55>.029&&quality>.53){
          quality=max(.52,quality*.8);resize()
        }
        samples=frameTime=0
      }
    }
    step(min(delta,.067))
  }
  function look(x,y){
    const gain=.00235*config.sensitivity*.01*(1-player.aim*.41)
    player.yaw+=x*gain;player.pitch=clamp(player.pitch-y*gain,-.95,1.18)
  }
  return {reset,frame,look,resize,configure,draw,state}
}
