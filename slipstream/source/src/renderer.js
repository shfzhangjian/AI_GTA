import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {loadDrone,makeDrone,paintDrone,spinDrone,disposeDrone} from './drone.js'
import {createWorld,loadTerrain} from './world.js'
import {clamp,course,wrap} from './flight.js'

const v=new T.Vector3()
export class Display {
  constructor(canvas,spec,settings){
    this.settings=settings
    const r=this.r=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
    r.setClearColor(0x000000,0)
    r.toneMapping=T.ACESFilmicToneMapping
    r.shadowMap.type=T.PCFSoftShadowMap
    this.camera=new T.PerspectiveCamera(40,1,.05,2300)
    this.show=new T.Scene()
    this.time=0;this.yaw=0;this.tilt=0
    this.show.add(new T.HemisphereLight(0xfff5df,0x6980ad,1.08))
    const key=new T.DirectionalLight(0xffe3bc,3.7)
    key.position.set(-2,3,2)
    const fill=new T.DirectionalLight(0xe3f5ff,1.6)
    fill.position.set(2,2,-4)
    const rim=new T.DirectionalLight(0xffc382,3.8)
    rim.position.set(-4,1,2.6)
    this.show.add(key,fill,rim)
    this.ready=loadDrone().then(model=>{
      this.source=model
      this.terrain=loadTerrain().catch(err=>{console.warn(err)})
      this.craft=makeDrone(model,spec)
      const pm=new T.PMREMGenerator(r),env=new RoomEnvironment()
      this.env=pm.fromScene(env,.016)
      env.dispose();pm.dispose()
      this.show.environment=this.env.texture
      this.show.environmentIntensity=.64
      this.show.add(this.craft)
    })
    this.remotes=new Map()
    this.resize()
    window.addEventListener('resize',()=>this.resize())
  }
  get low(){
    return this.settings.quality==='low'||this.settings.quality==='auto'&&(matchMedia('(pointer:coarse)').matches||innerWidth<750)
  }
  resize(){
    const w=this.w=innerWidth,h=this.h=innerHeight
    this.r.setPixelRatio(Math.min(devicePixelRatio,this.low?1.35:2,Math.sqrt((this.low?1200000:3600000)/w/h)))
    this.r.setSize(w,h,false)
    this.camera.aspect=w/h
    this.camera.updateProjectionMatrix()
  }
  paint(spec){if(this.craft)paintDrone(this.craft,spec)}
  hangar(dt,edit){
    const {w,h,camera:c,craft:m}=this
    if(!m)return
    const t=this.time+=dt
    const mobile=w/h<.95
    this.r.toneMappingExposure=.94
    this.r.shadowMap.enabled=false
    const width=mobile?Math.min(w*.84,h*(edit?.405:.42)):Math.min(w*(edit?(w<=1050?.43:.51):.535),h*(edit?1.13:.99))
    const center=mobile?[.5,edit?.255:.269]:[edit?(w<=1050?.724:.682):.674,edit?.514:.43]
    c.position.set(-1.53,1.18,-2.28)
    c.lookAt(0,0,0)
    c.fov=2*Math.atan(1.11*h/(width*c.position.length()))*180/Math.PI
    c.setViewOffset(w,h,(.5-center[0])*w,(.5-center[1])*h,w,h)
    c.updateProjectionMatrix()
    m.position.set(0,Math.sin(t*1.8)*.032,0)
    m.rotation.set((edit?this.tilt:Math.sin(t*.81)*.043)-.045,edit?this.yaw:Math.sin(t*.54)*.065,-.09+Math.cos(t*1.21)*.033,'YXZ')
    m.scale.setScalar(1)
    m.visible=true
    spinDrone(m,dt,edit?0:.23)
    this.r.render(this.show,c)
  }
  start(scene,mode){
    this.stop()
    this.r.shadowMap.enabled=!this.low
    this.r.toneMappingExposure=1
    this.camera.clearViewOffset()
    this.camera.fov=67
    this.camera.updateProjectionMatrix()
    const world=this.world=createWorld(scene,course(scene,mode),mode==='rescue',this.low)
    world.group.environment=this.env.texture;world.group.environmentIntensity=.3
    world.group.add(this.craft)
    this.craft.scale.setScalar(.56)
    return world
  }
  fly(f,dt,players,id){
    const {craft:m,camera:c,world,remotes}=this
    const t=this.time+=dt
    const fpv=this.settings.camera==='fpv'
    m.visible=!fpv
    const bob=Math.sin(4*t)*.024
    m.position.set(f.x,f.y+bob,f.z)
    m.rotation.set(f.pitch,-f.yaw,f.roll,'YXZ')
    spinDrone(m,dt,.48+.46*Math.min(f.speed/32,1))
    const k=Math.min(1,dt*11)
    const sep=fpv?0:Math.max(3.32,2.22/c.aspect)+f.speed*.014
    const shake=f.impact*.22
    c.position.set(f.x-Math.sin(f.yaw)*sep+shake*Math.cos(t*92),f.y+(fpv?.12:.99)+shake*Math.sin(t*77),f.z+Math.cos(f.yaw)*sep)
    c.position.y=Math.max(c.position.y,world.height(c.position.x,c.position.z)+.35)
    c.rotation.set((fpv?-.044:-.068)+f.vy*.007,-f.yaw,f.roll*(fpv?.66:.2),'YXZ')
    c.fov+=((fpv?80:66)+Math.min(f.speed/3,10)+(f.boost?8:0)-c.fov)*k
    c.updateProjectionMatrix()
    for(const player of players){
      if(player.id===id||!player.updatedAt)continue
      let o=remotes.get(player.id)
      if(!o){
        o=makeDrone(this.source,player.color,true)
        world.group.add(o);remotes.set(player.id,o)
        o.position.set(player.x,player.y,player.z)
        o.scale.setScalar(.59)
      }
      o.position.lerp(v.set(player.x,player.y,player.z),k)
      o.rotation.set(player.pitch,o.rotation.y+wrap(-player.yaw-o.rotation.y)*k,player.roll,'YXZ')
    }
    for(const [pid,o] of remotes) if(!players.some(p=>p.id===pid)){disposeDrone(o);remotes.delete(pid)}
    world.update(dt,t,c,f.index,f.hold)
    this.r.render(world.group,c)
  }
  project(pos,offset=0){
    const {camera:c,w,h}=this
    v.copy(pos).y+=offset
    v.project(c)
    return {x:(1+v.x)*.5*w,y:(1-v.y)*.5*h,behind:v.z>1||v.z< -1}
  }
  stop(){
    if(!this.world)return
    for(const o of this.remotes.values())disposeDrone(o)
    this.remotes.clear()
    this.show.add(this.craft);this.world.dispose();this.world=null
  }
}
