import * as T from 'three'
import {Match,TICK,EYE,WEAPONS,GRENADE,cleanMods} from './sim.js'
import {SLIDE_EYE,roleId} from './roles.js'
import {buildWorld} from './world.js'
import {Hands} from './armory.js'
import {Effects} from './effects.js'
import {Units} from './units.js'
import {HUD} from './hud.js'
import {audio} from './sound.js'
import {bindTouch} from './touch.js'
const canvas=document.getElementById('viewport')
const clamp=T.MathUtils.clamp
let renderer,hands
export class Battle{
  constructor(cfg,ui){
    this.cfg=cfg;this.ui=ui;this.weaponCount=WEAPONS.length
    this.life=new AbortController()
    if(!renderer){
      renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
      renderer.autoClear=false
      renderer.shadowMap.enabled=true
      renderer.shadowMap.type=T.PCFSoftShadowMap
      hands=new Hands(renderer)
    }
    this.camera=new T.PerspectiveCamera(cfg.fov,1,.055,310)
    this.camera.rotation.order='YXZ'
    this.code='';this.paused=true;this.started=false;this.finished=false
    this.events=[];this.lastSent=0;this.keys=new Set();this.edge={}
    this.touch=matchMedia('(pointer: coarse)').matches
    this.listen()
    this.applySettings()
  }
  applySettings(){
    const {clientWidth:width,clientHeight:height}=document.body
    if(!width||!height)return
    this.camera.aspect=width/height
    this.camera.updateProjectionMatrix()
    renderer.setPixelRatio([.75,Math.min(1.14,devicePixelRatio),Math.min(1.85,devicePixelRatio)][this.cfg.quality])
    renderer.setSize(width,height,false)
    renderer.shadowMap.enabled=this.cfg.quality!==0
  }
  start(multi,code){
    const {name,map,difficulty,weapon}=this.cfg
    const mods=cleanMods(this.cfg.mods),role=roleId(this.cfg.role)
    if(!multi){
      const solo=this.solo=new Match({map,difficulty})
      const id=solo.join(name,weapon,mods,role)
      this.welcome({id,map,code:''})
      this.receive(solo.snapshot(),solo.drainEvents())
      return
    }
    const socket=this.ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws')
    this.timeout=setTimeout(()=>this.ui.error('连接超时，请检查服务器地址'),9500)
    socket.onopen=()=>socket.send(JSON.stringify({type:code?'join':'create',code,name,map,difficulty,weapon,mods,role,wait:true}))
    socket.onmessage=e=>{
      try{
        const data=JSON.parse(e.data)
        // An already-running v1.0 room has three slots and used ID 3 for grenades.
        if(data.type==='waiting'||data.type==='welcome'){
          this.weaponCount=Math.min(data.weaponCount??3,WEAPONS.length)
          if(weapon>=this.weaponCount&&!this.code)this.ui.toast('当前服务器未支持所选武器，请连接最新版服务器')
        }
        if(data.type==='error')this.ui.error(data.message)
        else if(data.type==='waiting'){
          clearTimeout(this.timeout)
          this.code=data.code;this.waiting=data
          this.ui.waiting()
        }
        else if(data.type==='welcome')this.welcome(data)
        else if(data.type==='state')this.receive(data.state,data.events)
      }catch(err){console.error(err);this.ui.error('未能载入对局，请刷新重试')}
    }
    socket.onclose=()=>this.ui.error('与房间的连接已断开')
  }
  welcome({id,map,code}){
    clearTimeout(this.timeout)
    this.id=id;this.map=map;this.code=code
    this.started=false;this.finished=false
    this.events=[];this.state=null;this.lastSent=0
    if(!this.world){
      this.scene=new T.Scene()
      this.world=buildWorld(this.scene,map)
    }else{this.units.dispose();this.fx.dispose();cancelAnimationFrame(this.frame)}
    this.fx=new Effects(this.scene)
    this.units=new Units(this.scene)
    this.hud=new HUD(map,code)
    hands.reset(map)
    this.camera.position.set(0,0,0)
    this.stepTime=0;this.bob=0;this.lean=0;this.surge=0;this.elapsed=0;this.acc=0
  }
  receive(s,ev){
    if(this.finished)return
    const me=s.players.find(p=>p.id===this.id)
    if(!me)return
    if(!this.started||(!this.me?.hp&&me.hp)){
      this.yaw=me.yaw;this.pitch=me.pitch
      this.camera.position.set(me.x,me.y+EYE,me.z)
      this.edge={}
    }
    this.state=s;this.me=me
    if(this.weaponCount===3)for(const e of ev)if(e.type==='kill'&&e.weapon===3)e.weapon=GRENADE
    this.events.push(...ev)
    if(!this.started){
      this.started=true;this.ui.ready()
      this.prev=performance.now()
      this.loop(this.prev)
    }
    if(s.ended&&!this.finished){
      this.finished=true
      this.pause()
      this.ui.finish(s,this.id)
    }
  }
  deploy(){if(this.ws?.readyState===1)this.ws.send('{"type":"deploy"}')}
  replay(){if(this.ws?.readyState===1)this.ws.send('{"type":"replay"}')}
  get locked(){return document.pointerLockElement===canvas}
  lock(){
    if(this.touch||this.locked||this.paused)return
    try{canvas.requestPointerLock?.()?.catch(()=>{})}catch{}
  }
  pause(){
    this.paused=true;this.clearControls()
    if(this.locked)document.exitPointerLock()
    if(this.ws?.readyState===1)this.ws.send(JSON.stringify(this.input()))
  }
  resume(){
    this.paused=false;this.clearControls()
    this.prev=performance.now()
    this.lock()
  }
  clearControls(){
    this.keys.clear();this.edge={}
    this.mouseFire=this.mouseAim=false
    this.pad.reset()
  }
  input(){
    const down=k=>Number(this.keys.has(k))
    const {forward,right,fire,ads}=this.pad
    return {type:'input',yaw:this.yaw,pitch:this.pitch,forward:forward+down('KeyW')-down('KeyS'),
      right:right+down('KeyD')-down('KeyA'),sprint:!!(down('ShiftLeft')||down('ShiftRight')||forward>.9),
      ads:ads||this.mouseAim,fire:fire||this.mouseFire,...this.edge}
  }
  send(){
    const data=this.input()
    if(this.solo)this.solo.input(this.id,data)
    else if(this.ws.readyState===1)this.ws.send(JSON.stringify(data))
    this.edge={}
  }
  look(x,y){
    if(this.paused||!this.me?.hp)return
    const gain=.00215*this.cfg.sensitivity/100*(1-hands.zoom*(WEAPONS[this.me.weapon].scope ? .74 : .35))
    this.yaw-=x*gain;this.pitch=clamp(this.pitch-y*gain,-1.52,1.52)
  }
  listen(){
    const on=(elem,type,fn)=>elem.addEventListener(type,fn,{signal:this.life.signal})
    if(window.ResizeObserver){
      const observer=new ResizeObserver(()=>this.applySettings())
      observer.observe(document.body)
      this.life.signal.addEventListener('abort',()=>observer.disconnect(),{once:true})
    }else{
      on(window,'resize',()=>requestAnimationFrame(()=>{if(!this.life.signal.aborted)this.applySettings()}))
    }
    on(document,'pointerlockchange',()=>{
      if(!this.locked&&this.wasLocked&&!this.paused&&!this.finished)this.ui.pause()
      this.wasLocked=this.locked
    })
    on(window,'blur',()=>{this.clearControls();if(this.solo&&!this.paused)this.ui.pause()})
    on(window,'keydown',e=>{
      if(this.paused||e.repeat)return
      if(e.code==='Escape'||e.code==='KeyP'){this.ui.pause();return}
      if(e.code==='Tab'){e.preventDefault();this.ui.rank(true);return}
      if(e.code==='Space'){e.preventDefault();this.edge.jump=true}
      if(e.code==='KeyG')this.edge.grenade=true
      if(e.code==='KeyQ'&&!e.metaKey&&!e.ctrlKey)this.edge.skill=true
      if(e.code==='KeyC'&&!e.metaKey&&!e.ctrlKey)this.edge.slide=true
      if(e.code==='KeyR')this.edge.reload=true
      if(/^Digit[1-9]$/.test(e.code)&&+e.code[5]<=this.weaponCount)this.edge.weapon=Number(e.code[5])-1
      this.keys.add(e.code)
    })
    on(window,'keyup',e=>{
      if(e.code==='Tab'){e.preventDefault();this.ui.rank(false)}
      this.keys.delete(e.code)
    })
    on(canvas,'contextmenu',e=>e.preventDefault())
    on(canvas,'wheel',e=>{if(this.paused)return;e.preventDefault();this.cycle(Math.sign(e.deltaY))})
    this.pad=bindTouch(this,canvas)
    on(document,'visibilitychange',()=>{if(document.hidden)this.clearControls()})
    // Mouse chording needs mouse events. Pointer events only cover first down / last up.
    on(canvas,'mousedown',e=>{
      if(this.paused||e.sourceCapabilities?.firesTouchEvents)return
      if(!this.locked)this.lock()
      if(e.button===0){this.mouseFire=true;this.edge.fire=true}
      if(e.button===2)this.mouseAim=true
    })
    on(document,'mouseup',e=>{
      if(e.button===0)this.mouseFire=false
      if(e.button===2)this.mouseAim=false
    })
    on(document,'mousemove',e=>{
      if(this.locked||((e.buttons&3)&&e.target===canvas&&!this.touch))this.look(e.movementX,e.movementY)
    })
    const pause=document.getElementById('pauseBtn')
    on(pause,'pointerdown',e=>{e.preventDefault();this.ui.pause()})
    on(pause,'click',()=>this.ui.pause())
  }
  cycle(d){this.edge.weapon=((this.edge.weapon??this.me.weapon)+d+this.weaponCount)%this.weaponCount}
  loop(now){
    if(this.life.signal.aborted||this.finished)return
    this.frame=requestAnimationFrame(t=>this.loop(t))
    const dt=Math.min(.1,Math.max(0,(now-this.prev)*.001))
    this.prev=now
    if(this.paused&&this.solo)return
    this.elapsed+=dt
    if(!this.paused){
      const k=key=>+this.keys.has('Arrow'+key)
      this.look((k('Right')-k('Left'))*dt*840,(k('Down')-k('Up'))*dt*560)
      if(this.solo){
        this.acc+=dt
        while(this.acc>=TICK&&!this.finished){
          this.acc-=TICK
          this.send();this.solo.step(TICK);this.receive(this.solo.snapshot(),this.solo.drainEvents())
        }
      }else if(now-this.lastSent>=30||Object.keys(this.edge).length){
        this.send();this.lastSent=now
      }
    }
    const p=this.me,cam=this.camera,fx=this.fx
    for(const e of this.events){
      if(e.id===this.id){
        if(e.type==='shot')hands.fire(e.weapon)
        else if(e.type==='throw'){hands.toss=.45;audio.throw()}
        else if(e.type==='reload')audio.reload()
      }
      this.hud.event(e,p,this.state)
      fx.trigger(e,p,cam)
    }
    this.events.length=0
    const speed=Math.min(1,Math.hypot(p.vx,p.vz)/5.4)
    this.bob+=dt*speed*(p.sprint?15:10)
    if(p.hp&&!p.slide&&!p.dash&&p.y<.01&&speed>.5&&this.stepTime<this.elapsed){
      audio.step();this.stepTime=this.elapsed+(p.sprint?.3:.4)
    }
    this.lean=T.MathUtils.damp(this.lean,p.slide?1:0,p.slide?28:15,dt)
    this.surge=T.MathUtils.damp(this.surge,p.dash?1:0,p.dash?28:13,dt)
    hands.update(p,dt,this.elapsed,cam.aspect,this.lean,this.surge)
    const tremor=this.cfg.shake?fx.shake*.049:0, rot=(Math.random()-.5)*tremor
    const bounce=this.cfg.shake?.018*speed*Math.sin(this.bob)*(1-hands.zoom)*(1-this.lean):0
    const pos=new T.Vector3(p.x,p.y+(p.hp?(p.slide?SLIDE_EYE:EYE)+bounce:.55),p.z)
    cam.position.lerp(pos,1-Math.exp(-dt*(p.hp?37:5)))
    cam.rotation.set(this.pitch+rot+(this.cfg.shake?hands.kick*.007:0),this.yaw+rot,p.hp?rot*.33+(this.cfg.shake?.046*this.lean*(1-hands.zoom):0):-.13,'YXZ')
    cam.fov=T.MathUtils.lerp(this.cfg.fov+(p.sprint?5:0)+this.lean*5+this.surge*11,WEAPONS[p.weapon].fov,hands.zoom)
    cam.updateProjectionMatrix()
    this.units.update(this.state,p,dt,cam)
    fx.update(dt,this.state)
    this.world.update(dt,this.elapsed)
    this.hud.update(dt,this.state,p,this.yaw,hands,this.locked||this.touch)
    renderer.clear()
    renderer.render(this.scene,cam)
    if(p.hp)hands.render(renderer)
  }
  dispose(){
    this.life.abort()
    clearTimeout(this.timeout)
    cancelAnimationFrame(this.frame)
    if(this.locked)document.exitPointerLock()
    if(this.ws){this.ws.onmessage=this.ws.onclose=this.ws.onopen=null;this.ws.close()}
    this.fx?.dispose();this.units?.dispose();this.world?.dispose()
    renderer.renderLists.dispose()
  }
}
