import {disposeGear} from './vehicle-motion.js'
import {sightHeight} from './squad.js'
import {addBunker} from './coast-render.js'
import {unloading,landUnit,loadDeck,onDeck,seat} from './boarding.js'
import {recordRounds,roundAt,followRound} from './chase.js'
import {recordFlight,sampleFlight,remoteTime} from './flight-track.js'
import {modelScale,pitch} from './command-view.js'
import {cityCamera} from './metropolis.js'
import * as T from 'three'
import {makeTerrain} from './terrain.js'
import {makeOptics} from './optic-render.js'
import {dockYaw} from './naval.js'
import {HALF_W,HALF_H,groundHeight} from './maps.js'
import {makeModel,animateModel,makeGun,animateGun} from './models.js'
import {DEFS} from './sim.js'
import {selectionRings} from './rings.js'
import {OceanFX} from './ocean-fx.js'
import {FieldService} from './field-service.js'
import {createEffects} from './effects.js'

export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const approach=(value,target,speed)=>value+Math.atan2(Math.sin(target-value),Math.cos(target-value))*speed
const v=new T.Vector3(),diff=new T.Vector3()
// Each capture zone is on the same level terrace as the city roads. Keep
// the ring in world space so tanks, buildings and infantry occlude it.
function captureRing(scene){
  const uniforms={radius:{value:1},band:{value:1},held:{value:0}}
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,uniforms,
    vertexShader:`uniform float radius, band;
      varying vec2 axis;
      varying float edge;
      void main(){
        axis=normalize(position.xy);
        edge=2.*length(position.xy)-1.;
        vec2 p=axis*(radius+(edge-.5)*band);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p.x,0.,p.y,1.);
      }`,
    fragmentShader:`uniform float held;
      varying vec2 axis;
      varying float edge;
      void main(){
        float arc=fract(.5-atan(axis.x,axis.y)/6.2831853);
        float captured=step(arc,held);
        float dash=1.-smoothstep(.68,.79,fract(arc*64.));
        float line=smoothstep(.03,.24,min(edge,1.-edge));
        vec3 color=mix(vec3(1.,.8,.37),vec3(.30,1.,.85),captured);
        gl_FragColor=vec4(mix(vec3(.06,.11,.15),color,line),(.48+.45*line)*max(dash,captured));
      }`
  })
  mat.forceSinglePass=true
  const ring=new T.Mesh(new T.RingGeometry(.5,1,192),mat)
  ring.frustumCulled=false
  ring.visible=false
  scene.add(ring)
  return (world,cinema)=>{
    const c=world.state.quartet?.inland
    ring.visible=!!c&&!cinema&&!world.view.fps&&!world.closeup
    if(!ring.visible)return
    const p=c.objectives[c.index]
    ring.position.set(p.x,groundHeight(world.map,p.x,p.z)+.31,p.z)
    uniforms.radius.value=p.r
    uniforms.band.value=Math.min(5/world.ppm,p.r*.08)
    uniforms.held.value=p.hold/p.need
  }
}
function skyDome(){
  return new T.Mesh(new T.SphereGeometry(20800,48,28),new T.ShaderMaterial({
    depthWrite:false,side:T.BackSide,
    uniforms:{solar:{value:new T.Vector3()},clock:{value:0},zenith:{value:new T.Color(0x3f89bd)},haze:{value:new T.Color(0xffeed7)}},
    vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 p;uniform vec3 zenith,haze,solar;uniform float clock;
    float hash(vec2 s){return fract(sin(dot(s,vec2(41.3,289.1)))*4993.17);}
    float noise(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
    void main(){
      vec3 d=normalize(p);float sun=max(0.,dot(d,solar));
      float elev=clamp(d.y,0.,1.);
      vec3 col=mix(haze,zenith,pow(elev,.49));
      vec2 uv=d.xz*2.27/(elev+.083)+vec2(.007,.002)*clock;
      mat2 rot=mat2(1.72,-1.27,1.27,1.72);
      float cover=0.,weight=.56;
      for(int i=0;i<6;i++){cover+=weight*noise(uv);weight*=.51;uv=rot*uv;}
      float density=smoothstep(.455,.70,cover)*smoothstep(.025,.19,elev);
      vec3 light=mix(haze*1.63,haze*.72,smoothstep(.46,.72,cover));
      col=mix(col,light,density);
      col+=mix(haze,vec3(1.,.86,.59),.54)*(.34*pow(sun,11.)+1.7*pow(sun,185.)+14.*smoothstep(.99978,.999945,sun))*(1.-density*.83);
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`
  }))
}

export class World {
  constructor(canvas){
    this.canvas=canvas
    const gl=this.gl=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
    gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap
    gl.autoClear=false
    gl.setClearColor(0x000000,0)
    this.scene=new T.Scene()
    this.sky=skyDome();this.scene.add(this.sky)
    this.scene.fog=new T.FogExp2(0xe6e6d7,.012)
    this.ortho=new T.OrthographicCamera(-25,25,15,-15,.1,48000)
    this.fpCam=new T.PerspectiveCamera(70,1,.16,26000)
    this.cam=this.ortho
    this.classic=true
    try{this.classic=localStorage.getItem('vanguard-view')!=='scale'}catch{}
    this.view={x:-95,z:28,zoom:1,fps:0,yaw:0,up:0,aim:false,ads:0}
    this.sun=new T.DirectionalLight(0xfff1d6,2.1)
    this.hemi=new T.HemisphereLight(0xd7e9ff,0xbaa589,1.8)
    this.scene.add(this.hemi,this.sun,this.sun.target)
    this.sun.castShadow=true
    const s=this.sun.shadow
    s.bias=-.00015;s.normalBias=.034
    s.camera.near=.1;s.camera.far=160
    this.ocean=new OceanFX(this.scene)
    this.service=new FieldService(this.scene)
    this.fx=createEffects(this.scene,(x,z)=>groundHeight(this.map,x,z))
    const selection=selectionRings(this.scene),capture=captureRing(this.scene)
    this.rings=(world,ids,hover,live,cinema)=>{
      selection(world,ids,hover,live,cinema)
      capture(world,cinema)
    }
    this.units=new Map();this.portraits=new Map()
    this.gunScene=new T.Scene()
    this.gunCam=new T.PerspectiveCamera(70,1,.01,6)
    this.gunScene.add(this.gunCam,new T.HemisphereLight(0xe5f3ff,0xa0a6cc,1.9))
    this.gunLight=new T.DirectionalLight(0xffedc6,2.3);this.gunLight.position.set(-2,4,1);this.gunScene.add(this.gunLight)
    this.shake=0;this.clock=0;this.blastHeat=0;this.throwAnim=0;this.kick=0
    this.gunScene.add(this.gunLight.target)
    const gs=this.gunLight.shadow
    Object.assign(gs.camera,{left:-1.5,right:1.5,bottom:-1.5,top:1.5,near:.1,far:12})
    gs.camera.updateProjectionMatrix()
    gs.mapSize.set(1024,1024);gs.bias=-.00007;gs.normalBias=.0012
    this.gunFlash=new T.PointLight(0xffb059,0,3.3,2)
    this.gunScene.add(this.gunFlash)
    this.optics=makeOptics(gl)
    this.high=localStorage.getItem('vanguard-detail')!=='low'
    this.quality(this.high)
  }
  quality(high){
    this.high=high
    this.gunLight.castShadow=high
    const s=this.sun.shadow
    const res=high?2048:1024
    s.mapSize.set(res,res)
    if(s.map){s.map.dispose();s.map=null}
    this.resize()
  }
  resize(){
    this.w=innerWidth;this.h=innerHeight
    const pr=clamp(Math.min(devicePixelRatio,Math.sqrt(4300000/(this.w*this.h))),1,2)
    this.pr=this.high?pr:Math.min(1,pr*.8)
    this.gl.setPixelRatio(this.pr);this.gl.setSize(this.w,this.h,false)
    this.fpCam.aspect=this.gunCam.aspect=this.w/this.h
    this.fpCam.updateProjectionMatrix();this.gunCam.updateProjectionMatrix()
    this.lens()
  }
  lens(){
    const {ortho:o,w,h,view}=this
    this.height=Math.max(31,Math.min(47,48*h/w))/view.zoom
    this.width=this.height*w/h
    this.depth=this.height/Math.sin(pitch)
    this.distance=Math.max(1150,this.depth*1.25);this.ppm=h/this.height
    o.top=this.height/2;o.bottom=-o.top;o.left=-this.width/2;o.right=-o.left
    o.updateProjectionMatrix()
    this.pan(0,0)
    this.camera()
  }
  pan(dx,dz){
    const v=this.view
    const xmax=Math.max(0,HALF_W-Math.min(this.width*.42,17)),zmax=Math.max(0,HALF_H-Math.min(this.depth*.4,16))
    v.x=clamp(v.x+dx,-xmax,xmax);v.z=clamp(v.z+dz,-zmax,zmax)
  }
  focus(x,z){
    this.view.x=x;this.view.z=z;this.pan(0,0)
  }
  zoom(amount,x=this.w/2,y=this.h/2){
    if(this.view.fps)return
    const a=this.ground(x,y)
    this.view.zoom=clamp(this.view.zoom*amount,.003,5.2)
    this.lens()
    const b=this.ground(x,y)
    this.pan(a.x-b.x,a.z-b.z)
  }
  ground(px,py){
    const x=this.view.x+(px-this.w*.5)/this.ppm
    const flat=this.view.z+(py-this.h*.5)/(this.ppm*Math.sin(pitch))
    let z=flat
    if(this.map?.geo)for(let i=0;i<6;i++)z=flat+groundHeight(this.map,x,z)/Math.tan(pitch)
    return {x,z}
  }
  screen(x,z,y=groundHeight(this.map,x,z)){
    if(!this.view.fps)return {x:(x-this.view.x)*this.ppm+this.w*.5,y:((z-this.view.z)*Math.sin(pitch)-y*Math.cos(pitch))*this.ppm+this.h*.5}
    v.set(x,y,z).project(this.fpCam)
    return {x:(v.x+1)*this.w*.5,y:(1-v.y)*this.h*.5,hidden:v.z>1||v.z<0}
  }
  unitPoint(e){
    const root=this.units.get(e.id).root,d=DEFS[e.kind],p=root.position
    return this.screen(p.x,p.z,p.y+d.height*root.scale.y*(d.naval?.2:d.building?.29:.41))
  }
  pick(x,y,extra=0){
    let best=null,score=1
    for(const {e,root} of this.units.values()){
      if(e.down||e.evac)continue
      const d=DEFS[e.kind],p=this.unitPoint(e),scale=root.scale.x
      if((d.naval||e.kind==='dock')&&e.kind!=='boat'){
        const a=e.kind==='dock'?root.rotation.y+Math.PI*.5:root.rotation.y,dx=(x-p.x)/this.ppm,dz=(y-p.y)/(this.ppm*Math.sin(pitch))
        const along=Math.abs(Math.sin(a)*dx+Math.cos(a)*dz),across=Math.abs(Math.cos(a)*dx-Math.sin(a)*dz)
        const pad=(extra+3)/this.ppm
        if(across<d.width*scale*.55+pad&&along<d.length*scale*.5+pad){
          const rank=.34+.3*along/(d.length*scale)+.52*across/(d.width*scale+pad*2)
          if(rank<score){score=rank;best=e}
        }
        continue
      }
      const r=Math.max(9,d.r*this.ppm*scale)+extra
      const s=((x-p.x)/r)**2+((y-p.y)/Math.max(r*.8,d.height*.54*this.ppm*scale+extra))**2
      const rank=e.deck&&s<1?s*.3:s
      if(rank<score){score=rank;best=e}
    }
    return best
  }
  reset(map,team,state){
    this.flightTime=null;this.rounds=new Map();this.renderState=null
    this.closeup=null
    this.ocean.reset(map);this.service.reset();this.fx.clear();this.front=null;this.shake=this.blastHeat=0
    for(const item of this.units.values()){disposeGear(item.root);this.scene.remove(item.root)}
    this.units.clear()
    this.ghost()
    this.leave()
    if(this.terrain){this.scene.remove(this.terrain.root);this.terrain.dispose()}
    this.terrain=makeTerrain(map)
    this.map=map
    this.roadHeight=(x,z)=>groundHeight(map,x,z)
    this.team=team
    this.scene.add(this.terrain.root)
    const dusk=map.id===3,desert=map.id===2||!!map.geo?.desert
    this.sun.color.set(dusk?0xffb38b:desert?0xffebca:0xfff1da)
    this.sun.intensity=dusk?1.89:2.54
    this.hemi.color.set(dusk?0x93a0f8:0xd7e9ff)
    this.hemi.groundColor.set(dusk?0x867599:0xbaa589)
    this.hemi.intensity=dusk?1.32:1.64
    this.sky.material.uniforms.zenith.value.set(dusk?0x292d65:0x3883c1)
    this.sky.material.uniforms.haze.value.set(dusk?0xf8a08a:desert?0xffe5bc:0xdbe7ec)
    this.gunLight.color.copy(this.sun.color)
    this.sky.material.uniforms.solar.value.set(-33,dusk?8:35,33).normalize()
    this.scene.fog.color.set(dusk?0x9a7893:desert?0xe9c490:0x96b4cf)
    this.dayColor=this.scene.fog.color.clone()
    this.sunLevel=this.sun.intensity;this.hemiLevel=this.hemi.intensity
    this.view.zoom=map.id>=7?.106:map.id===1?.11:.217
    const hq=state.entities.find(e=>e.team===team&&e.kind==='hq')
    this.focus(hq.x,hq.z-(team?1:1.4))
    this.lens()
    this.accept(state)
  }
  accept(state){
    this.state=state
    this.renderState=null
    recordRounds(this.rounds,state)
    const ids=new Set()
    for(const e of state.entities){
      ids.add(e.id)
      let item=this.units.get(e.id)
      // A captured command center keeps its ID but changes livery and race.
      if(!item||item.root.userData.team!==e.team){
        if(item){disposeGear(item.root);this.scene.remove(item.root)}
        const root=makeModel(e.kind,e.team,state.players[e.team].race)
        if(e.bunker)addBunker(root)
        root.rotation.order="YXZ";root.position.set(e.x,(e.y||0),e.z);root.rotation.y=e.yaw
        item={root,e,aim:e.aim,recoil:0,hit:0}
        this.units.set(e.id,item)
        this.scene.add(root)
      }
      if(e.hp<item.e.hp)item.hit=1
      if(e.garrison!==item.e.garrison){
        item.root.position.set(e.x,e.y,e.z)
        if(e.garrison&&this.view.fps===e.id){
          this.view.yaw=e.aim
          this.view.up=e.sweeping?-.035:-.105
        }
      }
      if(e.air)recordFlight(item,e,state.time)
      item.e=e
    }
    for(const e of state.events){
      const round=this.chase||this.closeup?.round
      if(round&&round.id===e.missile){
        if(e.type==='intercept')round.end={x:e.tx,y:e.ty,z:e.tz,intercepted:true}
        if(e.type==='missileBlast')round.end={x:e.x,y:e.y,z:e.z}
      }
      if(!this.ocean.event(e,this.view,state.players[e.team]?.race,this.units)){
        const persistent=e.type==='death'&&state.urban?.wrecks.some(p=>p.kind===e.kind&&
          Math.hypot(p.x-e.x,p.z-e.z)<.16)
        this.fx.event(e,this.view,state.players[e.team]?.race,this.units.get(e.id),persistent)
      }
      if(e.type==='deck'&&this.view.fps===e.id)this.shake=e.phase==='parked'?.14:.062
      const item=this.units.get(e.id)
      if(e.type==='grenadeThrow'&&!e.bomb&&e.id===this.view.fps)this.throwAnim=1
      if(!this.passenger&&this.view.fps===e.id&&e.damage>0){
        this.hitAt=this.clock;this.damage=e.damage
        this.confirmedKill=state.events.some(x=>x.type==='death'&&(x.id===e.target||e.hits?.some(a=>a.target===x.id)))
      }
      if(e.type==='grenadeBlast'||e.type==='missileBlast'||e.type==='death'){
        const d=Math.hypot(e.x-this.view.x,e.z-this.view.z)
        const weight=e.type==='death'?Math.min(1,DEFS[e.kind].r*.57):1.2
        const close=weight*Math.max(0,1-d/(e.type==='missileBlast'||e.bomb?92:33))
        if(weight>.75&&(!this.front||weight>=this.front.weight||this.clock-this.front.start>.17)){
          this.front={x:e.x,y:e.y+.48,z:e.z,start:this.clock,weight:e.bomb?1.48:weight}
        }
        this.blastHeat=Math.min(1,this.blastHeat+close)
        this.shake=Math.min(.19,this.shake+close*.15)
      }
      if((e.type==='shot'||e.type==='missileLaunch')&&item){
        item.recoil=1
        if(this.view.fps===e.id&&!this.passenger){
          const autoCannon=item.e.air&&e.type==='shot'
          this.shake=autoCannon?Math.max(this.shake,.016):['infantry','engineer','scout'].includes(e.kind)?.058:.125
          this.kick=autoCannon?.008:this.shake
        }
      }
      if(e.type==='death'){
        const d=Math.hypot(e.x-this.view.x,e.z-this.view.z)
        if(d<22&&DEFS[e.kind].r>.7)this.shake=Math.min(.09,this.shake+.063*(1-d/22))
      }
    }
    for(const [id,u] of this.units)if(!ids.has(id)){disposeGear(u.root);this.scene.remove(u.root);this.units.delete(id)}
  }
  sampleFlights(dt,remainder,interval){
    const time=this.state.time
    this.flightTime=interval?remoteTime(this.flightTime,time,dt,interval):time-.05+remainder
    for(const u of this.units.values())if(u.e.air)u.pose=sampleFlight(u,this.flightTime)
    this.renderState=this.state.missiles.length?{...this.state,sampled:true,
      missiles:this.state.missiles.map(p=>roundAt(this.rounds.get(p.id),this.flightTime))}:this.state
  }
  ghost(kind,x,z,valid){
    if(this.preview&&this.preview.name!==kind){
      this.scene.remove(this.preview);this.preview.material.dispose()
      this.preview=null
    }
    if(!kind)return
    if(!this.preview){
      const obj=this.preview=makeModel(kind,this.team,this.state.players[this.team].race)
      obj.name=kind
      obj.material=new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.37})
      obj.traverse(c=>{if(c.isMesh){c.material=obj.material;c.castShadow=false}})
      obj.rotation.y=kind==='dock'||kind==='mine'||kind==='jammer'?0:kind==='factory'?.58:kind==='turret'?1.7:-.45
      this.scene.add(obj)
    }
    if(kind==='dock')this.preview.rotation.y=dockYaw(this.map,x,z)
    this.preview.position.set(x,.09+groundHeight(this.map,x,z),z);this.preview.material.color.set(valid?0x49f7eb:0xff3b33)
  }
  // Read-only tracking shot. The controls restore the exact command view
  // before accepting another order, so the angled shot never affects picking.
  followShip(e){this.followUnit(e)}
  followUnit(e){
    this.closeup={id:e.id,kind:e.kind,altitude:e.y||0,angle:e.yaw+(e.team?.93:-1.12),time:this.clock,old:{...this.view}}
    this.sizeCloseup()
    this.focus(e.x,e.z)
  }
  tour(){
    this.closeup={city:true,old:{...this.view},time:this.clock,index:0}
    this.cam=this.fpCam
    this.sizeCloseup()
  }
  sizeCloseup(){
    if(this.closeup.city){
      this.view.zoom=this.height*this.view.zoom/780
      this.lens()
      return
    }
    const length=DEFS[this.closeup.kind].length
    const height=this.closeup.kind==='missile'?65:DEFS[this.closeup.kind].air?
      Math.max(44,length*3.6,Math.max(60,length*6)*this.h/this.w):
      Math.max(14,length*1.05,length*1.82*this.h/this.w)
    this.view.zoom=clamp(this.height*this.view.zoom/height,.003,5.2)
    this.lens()
  }
  endCloseup(){
    if(!this.closeup)return
    if(this.closeup.city)this.cam=this.ortho
    const {old}=this.closeup
    this.closeup=null
    this.view.zoom=old.zoom
    this.focus(old.x,old.z)
    this.lens()
  }
  enter(e,passenger=false){
    if(!this.view.fps)this.overview={...this.view}
    if(this.gun)this.gunCam.remove(this.gun)
    this.passenger=passenger?{id:e.id,yaw:e.yaw}:null
    this.onRamp=unloading(e,this.state.time)
    this.track=false;this.chase=null;this.hitAt=-40;this.kick=this.throwAnim=0
    this.lock=null;this.view.fps=e.id;this.view.yaw=e.air||e.naval?e.yaw:e.aim;this.view.up=e.deck?-.025:e.naval?(e.kind==='carrier'?-.18:-.09):e.air?(e.kind==='bomber'?-.56:-.19):-.035
    this.cam=this.fpCam
    if(e.garrison&&!e.sweeping)this.view.up=-.105
    if(passenger||this.onRamp){
      this.view.up=passenger?-.072:-.092
      this.view.yaw=e.yaw+(passenger?-.21:0)
    }
    this.gun=makeGun(passenger?'infantry':e.kind,e.team,this.state.players[e.team].race)
    this.gunCam.add(this.gun)
    this.camera()
  }
  leave(){
    const old=this.overview,unit=this.units.get(this.view.fps)?.e
    this.passenger=null;this.onRamp=false
    this.overview=null
    if(this.gun)this.gunCam.remove(this.gun)
    this.track=false;this.chase=null;this.gun=null;this.view.fps=0;this.view.ads=0;this.view.aim=false;this.cam=this.ortho
    if(old&&this.classic){
      this.view.zoom=old.zoom
      this.focus(old.x,old.z)
      this.lens()
      if(unit){
        const z=unit.z-(unit.y||0)/Math.tan(pitch)
        if(Math.abs(unit.x-old.x)>this.width*.43||Math.abs(z-old.z)>this.depth*.3)this.focus(unit.x,z)
      }
    }
    this.pan(0,0);this.camera()
  }
  camera(){
    const {view,cam}=this
    const controlled=this.units.get(view.fps)
    const shake=this.shake
    if(controlled){
      const {root,hit}=controlled
      const e=this.passenger?{...controlled.e,kind:'infantry',moving:false,naval:false}:controlled.e
      const recoil=this.passenger?0:controlled.recoil
      const running=unloading(e,this.state.time)&&this.state.time-e.landedAt>2.4
      view.x=root.position.x;view.z=root.position.z
      const foot=['infantry','engineer','medic'].includes(e.kind),ads=view.ads
      const bob=foot&&(running||e.moving)?Math.sin(this.clock*(e.sprinting?17:11))*(e.sprinting?.055:.022)*(1-.8*ads):0
      const kick=this.kick*(1-ads*.45)
      const shakeAngle=shake*.12
      cam.fov=70-ads*(foot?35:e.air?49:e.naval?60:56)+(e.sprinting?4:0)
      cam.updateProjectionMatrix()
      const eye=sightHeight(e,DEFS[e.kind])
      const elapsed=this.clock-(this.eyeTime??this.clock)
      if(this.eyeUnit!==controlled||!foot)this.eyeY=eye
      else this.eyeY+=(eye-this.eyeY)*(1-Math.exp(-elapsed*18))
      this.eyeTime=this.clock;this.eyeUnit=controlled
      cam.position.set(view.x+shake*(Math.random()-.5),root.position.y+this.eyeY+bob+shake*(Math.random()-.5),view.z)
      if(e.garrison&&!e.sweeping&&!e.roof&&!e.stairs&&e.floor===1){
        // A window post sits back from the sill. Turn freely once inside.
        const b=this.map.city.buildings[e.garrison-1]
        const yaw=(1-e.wall)*Math.PI/2,dx=Math.sin(yaw),dz=Math.cos(yaw)
        const edge=(e.wall%2?b.d:b.w)/2
        const depth=edge-dx*(view.x-b.x)-dz*(view.z-b.z)
        const back=Math.max(0,1.49-depth)*clamp(Math.cos(view.yaw-yaw)*1.4,0,1)
        cam.position.x-=dx*back
        cam.position.z-=dz*back
      }
      if(this.passenger){
        onDeck(root,seat,v)
        cam.position.copy(v)
        cam.position.y+=DEFS.infantry.eye
        view.x=v.x;view.z=v.z
      }else if(e.naval){
        v.set(e.kind==='carrier'?17.6:0,DEFS[e.kind].eye,e.kind==='carrier'?-11.2:0)
        v.applyQuaternion(root.quaternion).add(root.position)
        cam.position.lerp(v,.96)
      }
      const heave=e.naval?-.63*root.rotation.x*Math.cos(view.yaw-e.yaw):0
      const roll=this.passenger?root.rotation.z*.6:e.naval?root.rotation.z*Math.cos(view.yaw-e.yaw)*.72:
        root.userData.gear?(root.rotation.z*Math.cos(view.yaw-e.yaw)-root.rotation.x*Math.sin(view.yaw-e.yaw))*.33:0
      cam.rotation.set(view.up+heave+kick*.47+shakeAngle*Math.sin(this.clock*83),view.yaw+Math.PI+shakeAngle*Math.cos(this.clock*91),roll+hit*.016+shakeAngle*.6+(e.air?root.rotation.z*.55:0),'YXZ')
      this.gunCam.fov=70-14*ads;this.gunCam.updateProjectionMatrix()
      if(e.kind==='infantry'&&!this.passenger){
        const weapon=e.kit==='at'?'at':'infantry'
        if(this.gun.name!==weapon){
          this.gunCam.remove(this.gun)
          this.gun=makeGun(weapon,e.team,this.state.players[e.team].race)
          this.gunCam.add(this.gun)
        }
      }
      animateGun(this.gun,this.clock,running||e.moving,recoil,ads,this.gunCam.aspect,e,this.state)
      const throwing=Math.sin(Math.PI*this.throwAnim)
      if(this.passenger||running){
        this.gun.position.y-=(running?.026:.045)*(1-ads)
        this.gun.rotation.x-=(running?.11:.157)*(1-ads)
      }
      this.gun.position.y-=throwing*(foot?.36:.12)+(e.sprinting?.08:0)
      this.gun.rotation.x-=throwing*.31
      this.gunCam.updateMatrixWorld(true)
      const muzzle=this.gun.getObjectByName('muzzle')
      if(muzzle){
        muzzle.getWorldPosition(v)
        this.gunFlash.position.copy(v);this.gunFlash.position.y+=.06
        this.muzzle=v.project(this.gunCam).clone()
      }
      const dual=this.gun.getObjectByName('muzzle2')
      this.muzzle2=dual?dual.getWorldPosition(v).project(this.gunCam).clone():null
      this.gunFlash.color.set(e.kind==='beam'?0x49dfff:0xffad56)
      this.gunFlash.intensity=Math.pow(recoil,4)*3.1+this.blastHeat*.56
      if(this.chase){
        const c=this.chase
        cam.fov=61;cam.updateProjectionMatrix()
        const age=c.finished==null?0:Math.min(1,(this.clock-c.finished)/.92)
        const back=c.distance*(1+.67*age*age)
        const side=back*.53,rise=back*(c.torpedo?.045:.59)
        cam.position.set(c.at.x-back*c.dx+side*c.dz,c.at.y+rise,c.at.z-back*c.dz-side*c.dx)
        cam.lookAt(c.at.x+c.dx*back*.06,c.at.y,c.at.z+c.dz*back*.06)
        view.x=cam.position.x;view.z=cam.position.z
      }
      this.sky.position.copy(cam.position)
    }else if(this.closeup?.city){
      cityCamera(this,this.closeup)
    }else if(this.closeup){
      const {id,angle,time,kind}=this.closeup
      const {round}=this.closeup
      const target=round?.at||this.units.get(id)?.root.position
      const air=DEFS[kind].air||!!round
      if(target){
        if(air){
          // Do not clamp the camera at the command map's pan limits.
          view.x=target.x;view.z=target.z;this.closeup.altitude=target.y
        }else this.focus(target.x,target.z)
      }
      const azimuth=round?round.heading+2.32:angle+.23*Math.sin((this.clock-time)*.31)
      const tilt=air?.81:.59,arm=this.distance*Math.cos(tilt)
      const height=air?this.closeup.altitude:DEFS[kind].height*.28
      cam.position.set(view.x+arm*Math.sin(azimuth),this.distance*Math.sin(tilt)+height,view.z+arm*Math.cos(azimuth))
      cam.rotation.set(-tilt,azimuth,0,'YXZ')
    }else{
      cam.position.set(view.x+shake*(Math.random()-.5),this.distance*Math.sin(pitch),view.z+this.distance*Math.cos(pitch))
      cam.rotation.set(-pitch,0,0)
    }
    this.scene.fog.density=controlled?.e.air?(this.map.id===3?.00026:.00013):controlled?(this.map.id===3?.0006:controlled.e.naval?.00019:.00036):0
    const submerged=!!controlled&&this.ocean.underwater(cam)
    if(this.closeup?.city)this.scene.fog.density=.00031
    this.sky.visible=(!!controlled||!!this.closeup?.city)&&!submerged
    if(this.dayColor){
      if(submerged){this.scene.fog.color.set(0x126078);this.scene.fog.density=.008}
      else this.scene.fog.color.copy(this.dayColor)
      this.sun.intensity=submerged?1.6:this.sunLevel
      this.hemi.intensity=submerged?1.25:this.hemiLevel
    }
    cam.updateMatrixWorld()
    const d=this.map?.id===3
    const scope=this.passenger?78:controlled?(controlled.e.air?470:controlled.e.naval?260:74+view.ads*140):clamp(Math.max(this.width,this.depth)*.78,25,1400)
    const s=this.sun.shadow.camera
    if(s.top!==scope){
      s.far=scope*5+780;s.left=s.bottom=-scope;s.right=s.top=scope;s.updateProjectionMatrix()
    }
    // Quantize in the two axes of the light itself, keeping projected
    // corners stationary during perspective tracking and street pans.
    const cx=view.x+(controlled?Math.sin(view.yaw)*12:0)
    const cz=view.z+(controlled?Math.cos(view.yaw)*12:0)
    const step=2*scope/this.sun.shadow.mapSize.x
    const tilt=(d?22:52)/Math.hypot(33,33,d?22:52)
    const u=Math.round((cx+cz)*Math.SQRT1_2/step)*step
    const h=Math.round((cx-cz)*Math.SQRT1_2*tilt/step)*step/tilt
    const x=(u+h)*Math.SQRT1_2,z=(u-h)*Math.SQRT1_2
    this.sun.target.position.set(x,0,z)
    const arm=(scope*2+360)/65;this.sun.position.set(x-33*arm,(d?22:52)*arm,z+33*arm)
    if(controlled){
      this.gunLight.position.set(-33,d?22:52,33).normalize().multiplyScalar(4)
      this.gunLight.position.applyQuaternion(cam.quaternion.clone().invert())
    }
  }
  render(dt){
    this.clock+=dt
    const t=this.clock
    this.view.ads+=((this.view.aim?1:0)-this.view.ads)*(1-Math.exp(-dt*17))
    this.blastHeat*=Math.exp(-dt*9);this.kick*=Math.exp(-dt*12)
    this.throwAnim=Math.max(0,this.throwAnim-dt*2.15)
    this.sky.material.uniforms.clock.value=t
    this.gunLight.intensity=2.3+(this.units.get(this.view.fps)?.recoil||0)*4.5
    this.shake*=Math.exp(-dt*13)
    const smooth=1-Math.exp(-dt*21)
    for(const u of this.units.values()){
      const {root,e}=u
      u.recoil*=Math.exp(-dt*9);u.hit*=Math.exp(-dt*5)
      const visible=this.view.fps||this.closeup?.id===e.id||Math.abs(e.x-this.view.x)<this.width*.6+DEFS[e.kind].r+50&&Math.abs(e.z-this.view.z)<this.depth*.6+(e.y||0)*1.4+DEFS[e.kind].r+50
      root.visible=!!visible&&(e.id!==this.view.fps||['carrier','destroyer','landing','boat'].includes(e.kind))&&!this.service.replaces(e)
      if(e.air){
        const p=u.pose||e
        root.position.set(p.x,p.y,p.z)
        root.rotation.set(-p.pitch,p.yaw,p.roll,'YXZ')
      }else{
        root.position.lerp(v.set(e.x,(e.y||0),e.z),!visible||this.instant?1:smooth)
        if(e.naval)root.position.y=e.y||0
        root.rotation.y=approach(root.rotation.y,e.yaw,this.instant?1:root.userData.gear?smooth:smooth*.8)
      }
      const posed=u.pose||e
      if(e.naval||posed.deck)this.ocean.pose(root,posed,t,dt)
      else if(this.map.geo&&!e.air&&!root.userData.gear&&DEFS[e.kind].r>1&&!DEFS[e.kind].building){
        const {x,z}=root.position,a=root.rotation.y
        const rise=t=>groundHeight(this.map,x+Math.sin(t)*2,z+Math.cos(t)*2)
        const slope=t=>Math.atan((rise(t)-rise(t+Math.PI))*.25)
        root.rotation.x=-slope(a);root.rotation.z=slope(a+Math.PI/2)
      }
      const scale=e.garrison?1:modelScale(this,e)
      root.scale.set(scale,scale*(e.progress<1?.08+e.progress*.92:1),scale)
      u.aim=this.instant&&root.userData.gear?e.aim:approach(u.aim,e.aim,smooth)
      // Ramp animation supplies a different position later in the frame.
      // Its wheels must read that transform once, never the onshore destination.
      if(root.userData.gear&&unloading(e,this.state.time)&&(u.ramp||this.units.has(e.landingFrom)))continue
      if(root.visible||root.userData.gear&&e.id===this.view.fps){
        const detail=this.passenger?.id===e.id||this.closeup?.id===e.id||this.high&&(
          this.view.fps?(e.x-this.view.x)**2+(e.z-this.view.z)**2<529:
          e.naval&&DEFS[e.kind].length*this.ppm>165)
        animateModel(root,t+e.id*.31,e.moving,u.aim-root.rotation.y,u.recoil,detail,e,this.state,e.id===this.view.fps&&!this.passenger,this.roadHeight)
      }
    }
    // Interpolate the actual landing party before the eye camera is sampled.
    // A late client can reconstruct the crossing without the original event.
    for(const u of this.units.values()){
      if(u.e.kind==='landing')loadDeck(u,this.state,t,this.passenger?.id,this.high)
      if(unloading(u.e,this.state.time)){
        const ship=this.units.get(u.e.landingFrom)
        // Finish the crossing even if the transport has just been sunk.
        if(ship)u.ramp=ship
        if(u.ramp)landUnit(u,u.ramp,this)
      }else if(u.ramp){
        u.ramp=null
      }
    }
    const frame=this.renderState||this.state
    this.chase=this.track?followRound(this.chase,this.view.fps,frame.missiles,t,dt):null
    const shot=this.closeup
    if(shot?.kind==='missile'){
      const previous=shot.round
      shot.round=followRound(previous,shot.id,frame.missiles,t,dt)
      if(previous&&!shot.round)this.sizeCloseup()
      if(shot.round){
        const height=(shot.round.distance*1.96+20)*Math.max(1,this.h/this.w)
        this.view.zoom=clamp(this.height*this.view.zoom/height,.003,5.2)
        this.lens()
      }
    }
    this.instant=false;this.camera()
    this.terrain.update(t,this.cam,this)
    this.service.update(dt,t,this.units,this.cam,this.state,this.view.fps)
    this.ocean.update(dt,t,this.units,this.cam,frame,this.view.fps,this)
    this.fx.update(dt,t,this.units,this.cam,this.view.fps,frame)
    if(this.high){this.optics(this);return}
    this.gl.clear()
    this.gl.render(this.scene,this.cam)
    if(this.view.fps&&!this.chase){
      this.gl.clearDepth()
      this.gl.render(this.gunScene,this.gunCam)
    }
  }
  // The command palette uses live assets, including the player's race and team livery.
  portrait(kind,team=this.team,race=this.state.players[team].race){
    const key=kind+team+race
    if(this.portraits.has(key))return this.portraits.get(key)
    const obj=makeModel(kind,team,race)
    const s=new T.Scene(),lamp=new T.DirectionalLight(0xfff4dd,2.5),rim=new T.DirectionalLight(0xabcfff,2.1)
    lamp.position.set(-1,3,2);rim.position.set(2,2,-4)
    s.add(obj,lamp,rim,new T.HemisphereLight(0xe1efff,0xbbb6b0,1.98))
    obj.rotation.y=-.79
    obj.rotation.x=.37
    const bounds=new T.Box3().setFromObject(obj,true),size=bounds.getSize(diff)
    bounds.getCenter(v)
    const infantry=kind==='infantry'||kind==='engineer'||kind==='medic'
    const r=infantry?.505:Math.max(size.x/1.45,size.y)*.535
    if(infantry)v.y+=.25
    const cam=new T.OrthographicCamera(-r*1.45,r*1.45,r,-r,.01,1800)
    cam.position.set(v.x,v.y,600)
    const image=document.createElement('canvas');image.width=232;image.height=160
    const gl=this.gl
    const rt=this.portraitTarget??=new T.WebGLRenderTarget(232,160,{samples:4,colorSpace:T.SRGBColorSpace})
    const rgba=new Uint8Array(232*160*4)
    gl.setRenderTarget(rt)
    gl.clear();gl.render(s,cam)
    gl.readRenderTargetPixels(rt,0,0,232,160,rgba)
    gl.setRenderTarget(null)
    const ctx=image.getContext('2d'),pixels=ctx.createImageData(232,160)
    const stride=232*4
    for(let i=0;i<160;i++)pixels.data.set(rgba.subarray(i*stride,(i+1)*stride),(159-i)*stride)
    ctx.putImageData(pixels,0,0)
    disposeGear(obj)
    const url=image.toDataURL()
    this.portraits.set(key,url)
    return url
  }
}
