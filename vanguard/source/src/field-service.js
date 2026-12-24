import * as T from 'three'
import {DEFS} from './sim.js'
import {Rig,crossBadge,litter,supplyPack,torch,serviceDrone} from './rescue-rig.js'

const V=T.Vector3,PI=Math.PI, up=new V(0,1,0)
const clamp=n=>Math.min(1,Math.max(0,n))
const smooth=(n,a=0,b=1)=>{const t=clamp((n-a)/(b-a));return t*t*(3-2*t)}
const pulse=t=>.5+.5*Math.sin(t)
const foot=e=>e.kind==='infantry'||e.kind==='engineer'||e.kind==='medic'
const green=new T.Color(0x37ff9e),cyan=new T.Color(0x39e2ff),hot=new T.Color(0xff9c34)
const start=new V(),end=new V(),point=new V(),dir=new V(),axis=new V(),tint=new T.Color()

// Two dynamic batches hold every arc, incandescent particle and soft light.
// They never allocate per spark or change the number of lights in the scene.
class Flashes{
  constructor(scene){
    const blend={transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}
    const data=new Uint8Array(64*64*4)
    for(let z=0;z<64;z++)for(let x=0;x<64;x++){
      const d2=((x-31.5)**2+(z-31.5)**2)/1024
      data.set([255,255,255,Math.round(255*clamp(Math.exp(-d2*5.6)-.006))],(x+z*64)*4)
    }
    const tex=new T.DataTexture(data,64,64)
    tex.magFilter=T.LinearFilter
    tex.needsUpdate=true
    this.lines=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,5),new T.MeshBasicMaterial(blend),620)
    this.lights=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({...blend,map:tex}),184)
    this.dummy=new T.Object3D()
    for(const m of [this.lines,this.lights]){
      m.count=0
      m.frustumCulled=false
      m.instanceMatrix.setUsage(T.DynamicDrawUsage)
      m.setColorAt(0,cyan)
      m.instanceColor.setUsage(T.DynamicDrawUsage)
      m.name='Field service sparks'
      scene.add(m)
    }
  }
  add(m,col,power){
    if(m.count>=m.instanceMatrix.count)return
    this.dummy.updateMatrix()
    m.setMatrixAt(m.count,this.dummy.matrix)
    m.setColorAt(m.count++,tint.copy(col).multiplyScalar(power))
  }
  line(a,b,r,c,power=1){
    const d=this.dummy
    axis.subVectors(b,a)
    d.position.addVectors(a,b).multiplyScalar(.5)
    d.scale.set(r,axis.length(),r)
    d.quaternion.setFromUnitVectors(up,axis.normalize())
    this.add(this.lines,c,power)
  }
  glow(pos,size,c,power=1){
    const d=this.dummy
    d.position.copy(pos)
    d.scale.setScalar(size)
    d.quaternion.copy(this.cam.quaternion)
    this.add(this.lights,c,power)
  }
  arc(from,to,t){
    const power=.42+.58*pulse(t*157)*pulse(t*92)
    this.line(from,to,.018,cyan,power*3)
    let last=from
    for(let i=1;i<=4;i++){
      const pt=i===4?to:i%2?start:end
      if(i!==4)pt.lerpVectors(from,to,i*.25).addScaledVector(dir.set(Math.sin(i*13+t*96),Math.cos(i*26+t*83),.1),.044)
      this.line(last,pt,.011,cyan,power*2)
      last=pt
    }
    this.glow(to,.86,cyan,1.9*power)
    this.glow(to,.32,hot,2.4)
    this.glow(from,.23,cyan)
    for(let j=0;j<17;j++){
      const age=((t*1.75+j*.618)%1)*.54
      const a=15.846*j,vy=1.1+2.08*pulse(j*4.223)
      dir.set(Math.sin(a)*1.31,vy,Math.cos(a)*1.31)
      start.copy(to).addScaledVector(dir,age)
      start.y-=age*age*6.74
      if(start.y<.045)continue
      dir.y-=age*13.48
      end.copy(start).addScaledVector(dir,.052)
      this.line(start,end,.011,hot,(1-age*1.8)*3.78)
    }
  }
  finish(){
    for(const m of [this.lines,this.lights]){
      m.instanceMatrix.needsUpdate=true
      m.instanceColor.needsUpdate=true
      m.visible=!!m.count
    }
  }
}

function casualty(e,team,race){
  const root=new T.Group(),actor=new Rig(e.kind,team,race)
  const badge=crossBadge(),kit=supplyPack(),cot=litter(false),trolley=litter(true)
  root.name='Casualty '+e.id
  root.add(actor.root,badge,kit,cot,trolley)
  return {root,actor,badge,kit,cot,trolley}
}

const ray=new T.Raycaster()
const spot=new V(),socket=new V(),nozzle=new V(),head=new V()
function contact(target,worker,data,time){
  const model=target.root,spec=DEFS[target.e.kind]
  const radius=spec.r
  if(!data.local||time>data.probe){
    // Work on the actual first surface of the vehicle or building, including
    // moving turrets. Cast intermittently and retain the weld in chassis space.
    data.probe=time+.31
    const pos=model.position
    if(worker)dir.subVectors(worker.root.position,pos)
    else dir.set(.57*Math.sin(target.e.id),0,1)
    dir.y=0
    dir.normalize()
    point.copy(pos).addScaledVector(dir,radius*1.8+1)
    point.y+=Math.min(1.62,spec.height*.37)
    const savedY=point.y
    model.updateWorldMatrix(true,true)
    ray.set(point,axis.copy(dir).multiplyScalar(-1))
    const hit=ray.intersectObject(model,true)[0]
    if(hit)point.copy(hit.point).addScaledVector(dir,.035)
    else {
      point.copy(pos).addScaledVector(dir,radius*.78)
      point.y=savedY
    }
    data.local=model.worldToLocal(point.clone())
  }
  spot.copy(data.local).applyQuaternion(model.quaternion).add(model.position)
  spot.y+=.058*Math.sin(7*time)
  return spot
}

export class FieldService{
  constructor(scene){
    this.root=new T.Group()
    this.root.name='Rescue and field service'
    scene.add(this.root)
    this.flashes=new Flashes(this.root)
    this.active=new Map()
  }
  reset(){
    for(const item of this.active.values())item.root.removeFromParent()
    this.active.clear()
    this.flashes.lines.count=this.flashes.lights.count=0
    this.flashes.finish()
  }
  replaces(e){
    return !!(e.down||e.attending||(e.kind==='engineer'&&e.repairTarget&&!e.moving&&e.order!=='control'&&!e.evac))
  }
  use(key,create){
    let item=this.active.get(key)
    if(!item){
      item=create()
      this.root.add(item.root)
      this.active.set(key,item)
    }
    item.used=true
    return item
  }
  patient(item,dt,t,camera,state,units){
    const {e}=item,race=state.players[e.team].race
    const job=this.use('patient'+e.id,()=>casualty(e,e.team,race))
    const {actor,root,trolley,cot,badge,kit}=job
    root.position.copy(item.root.position)
    root.rotation.y=item.root.rotation.y
    const solo=!e.helper
    const aid=e.aid||0,revive=e.revive||0
    const pickup=smooth(aid,.59,.97),lower=smooth(revive,.015,.28)
    const stage=pickup*(1-lower)
    const moving=e.carry>0&&e.carry<1&&!revive
    const stride=moving?t:0
    const walk=moving?Math.abs(Math.sin(t*9.6)):0
    const height=.095+stage*(.491-walk*.024)
    const ready=smooth(aid,.15,.55)*(1-smooth(revive,.27,.52))
    const suspended=solo&&!revive&&stage>0
    const bed=solo?trolley:cot
    trolley.visible=cot.visible=false
    bed.visible=ready>.01
    bed.scale.set(ready,ready,ready)
    bed.position.y=height
    bed.rotation.x=suspended?-.28*stage:0
    const fall=smooth(e.fall??1)*(1-smooth(revive,.4,.94))
    const sit=Math.sin(PI*fall)
    actor.patient(fall,sit,t,(height+.061)*ready)
    actor.root.rotation.x+=bed.rotation.x
    const med=units.get(e.med),helper=units.get(e.helper)
    for(const person of [med,helper]){
      if(!person?.e.attending)continue
      const sign=person===med&&!solo?-1:1
      const carrier=this.use('lifter'+person.e.id,()=>new Rig(person.e.kind,e.team,race))
      const turn=1-smooth(aid,.52,.96)+lower
      const bend=smooth(aid,0,.19)*(1-pickup+lower)*(1-smooth(revive,.25,.44))
      const handY=.541+(height-.541)*smooth(aid,.35,.61)+.055*Math.sin(t*8)*bend
      carrier.root.position.set(0,0,sign*1.09).applyQuaternion(root.quaternion).add(root.position)
      carrier.root.rotation.y=root.rotation.y+(sign===1?PI*turn:0)
      carrier.porter(t,sign,bend,stride,handY+(suspended?.206*stage:0),moving?1:0)
    }
    kit.visible=!!med&&aid>.09&&aid<.91
    kit.position.set(.54,.015,solo?.67:-.72)
    badge.position.set(0,.873+.62*stage+.077*Math.sin(t*4),-.12)
    badge.quaternion.copy(root.quaternion).invert().multiply(camera.quaternion)
    badge.visible=e.fall>.8&&revive<.8
    badge.scale.setScalar((camera.isOrthographic?1.42:.58)*(1+.064*Math.sin(t*6)))
    if((aid>.2&&aid<.56)||revive>.3){
      point.copy(root.position);point.y+=.52
      this.flashes.glow(point,1.68,green,.44+.27*pulse(t*12))
    }
  }
  repair(target,worker,t,state,fps,camera){
    const {e}=target
    const job=this.use('fix'+e.id,()=>{
      const root=serviceDrone(e.team)
      return {root,port:root.getObjectByName('port'),starboard:root.getObjectByName('starboard')}
    })
    contact(target,worker,job,t)
    const drone=job.root
    const phase=t*3.41+e.id*2.4
    dir.subVectors(spot,target.root.position)
    dir.y=0
    dir.normalize()
    let remote=false
    if(worker){
      const who=worker.e
      if(who.id===fps){
        socket.set(.16,-.188,-.93).applyQuaternion(camera.quaternion).add(camera.position)
      }else{
        const operator=this.use('operator'+who.id,()=>{
          const rig=new Rig('engineer',who.team,state.players[who.team].race)
          rig.tool=torch()
          rig.root.add(rig.tool)
          return rig
        })
        operator.root.position.copy(worker.root.position)
        operator.root.rotation.y=Math.atan2(spot.x-worker.root.position.x,spot.z-worker.root.position.z)
        operator.weld(t)
        operator.tool.position.set(.088,.669,.402)
        operator.tool.rotation.x=.046*Math.sin(phase*2)
        socket.set(.089,.701,.782).applyQuaternion(operator.root.quaternion).add(operator.root.position)
      }
      remote=socket.distanceTo(spot)>1.67
      if(!remote){
        drone.visible=false
        this.flashes.arc(socket,spot,t)
        return
      }
    }
    drone.visible=true
    drone.position.copy(spot).addScaledVector(dir,.647+.071*Math.sin(phase))
    drone.position.y+=.638+.065*Math.cos(phase)
    drone.rotation.set(.08,Math.atan2(-dir.x,-dir.z),.092*Math.sin(phase*.64),'YXZ')
    job.port.rotation.y=107*t
    job.starboard.rotation.y=-107*t
    nozzle.set(0,-.389,.397).applyQuaternion(drone.quaternion).add(drone.position)
    if(remote){
      this.flashes.line(socket,drone.position,.009,green,.32)
      this.flashes.glow(head.lerpVectors(socket,drone.position,(t*1.84)%1),.23,green,.75)
      this.flashes.glow(socket,.23,green)
    }
    this.flashes.arc(nozzle,spot,t)
  }
  update(dt,t,units,camera,state,fps){
    if(!state)return
    for(const job of this.active.values())job.used=false
    const lights=this.flashes
    lights.lines.count=lights.lights.count=0
    lights.cam=camera
    const service=new Map()
    for(const item of units.values()){
      const {e,root}=item
      if(foot(e)){
        const shock=item.hit||0
        root.rotation.x=-shock*.29
        root.rotation.z=.115*shock*(e.id%2?1:-1)
      }
      if(e.down){this.patient(item,dt,t,camera,state,units);continue}
      if(e.evac)continue
      if(e.healTarget){
        const patient=units.get(e.healTarget)
        if(patient&&!patient.e.down){
          start.copy(root.position);start.y+=.92
          end.copy(patient.root.position);end.y+=.791
          lights.line(start,end,.015,green,.48)
          lights.glow(point.lerpVectors(start,end,t*1.84%1),.33,green,.62)
          lights.glow(end,.89,green,.29)
        }
      }
      if(e.repairing&&e.hp<e.maxHp&&state.players[e.team].credits>0&&!foot(e)&&!service.has(e.id))service.set(e.id,null)
      if(e.repairTarget&&(this.replaces(e)||e.id===fps)){
        if(!units.has(e.repairTarget)||service.get(e.repairTarget))root.visible=e.id!==fps
        else service.set(e.repairTarget,item)
      }
    }
    for(const [id,worker] of service){
      const target=units.get(id)
      if(!target||id===fps){
        if(worker)worker.root.visible=true
        continue
      }
      this.repair(target,worker,t,state,fps,camera)
    }
    for(const [key,job] of this.active){
      if(job.used)continue
      job.root.removeFromParent()
      this.active.delete(key)
    }
    lights.finish()
  }
}
