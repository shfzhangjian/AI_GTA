import * as T from 'three'
import {dress} from './crew.js'
import {pose,rigFrom} from './dance.js'
import {streetPose,groundStreetPose} from './breaking.js'
import {clamp} from './course.js'

export const playerColors=[0xff7d32,0x10d9db,0xfa3c92,0x88f456]

const footPoint=new T.Vector3()
const haloPoint=new T.Vector4()
class Performer{
  constructor(scene,stage,index){
    this.index=index
    const tint=playerColors[index],root=this.root=new T.Group()
    scene.add(root)
    this.cssColor='#'+tint.toString(16).padStart(6,'0')
    const model=this.model=stage.model.clone()
    model.visible=true

    this.rig=rigFrom(model)
    root.add(model)
    // Keep the spectrum centred on each disc in its own local coordinates.
    const deck=this.deck=stage.deck.clone()
    deck.scale.set(.74,1,.74)
    const surface=deck.children[0]
    const material=surface.material=surface.material.clone()
    material.vertexShader='varying vec3 wp; void main(){wp=vec3(position.x,0.,-position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
    this.uniforms=material.uniforms
    this.uniforms.tint.value.setHex(tint).convertLinearToSRGB()
    this.uniforms.accent.value.copy(this.uniforms.tint.value)
    for(const i of [2,3]){
      const rim=deck.children[i]
      rim.material=rim.material.clone()
      rim.material.color.setHex(tint).multiplyScalar(i===2?1.5:1)
    }
    root.add(deck)
    this.shadows=stage.shadows.map(orig=>{
      const s=orig.clone();s.material=orig.material.clone();root.add(s)
      return s
    })
    this.joints=Object.values(this.rig).map(j=>({j,p:new T.Vector3(),q:new T.Quaternion()}))
    this.lastLane=-1
    this.lastAge=0
    this.impact=0
  }
  move(street,beat,cue,period){
    const {rig,joints}=this
    const lane=cue?.lane??-1,age=cue?.age??0
    if(lane!==this.lastLane||age<this.lastAge-.095){
      for(const {j,p,q} of joints){p.copy(j.position);q.copy(j.quaternion)}
    }
    this.lastLane=lane;this.lastAge=age
    const phase=cue?beat:beat+this.index*.052
    if(street)streetPose(rig,phase,cue,period)
    else pose(rig,phase,cue,period)
    if(cue&&age<.078){
      const blend=clamp(1-age/.078)**2
      for(const {j,p,q} of joints){
        j.position.lerp(p,blend)
        j.quaternion.slerp(q,blend)
      }
      if(street)groundStreetPose(rig)
    }
    this.impact=cue?clamp(1-age*2.65):0
    this.uniforms.beat.value=beat
    this.uniforms.surge.value=this.impact
    this.root.updateMatrixWorld()
    this.shadows.forEach((s,i)=>{
      const bone=i===2?rig.Hips:i===1?rig.FootR:rig.FootL
      const p=bone.getWorldPosition(footPoint).sub(this.root.position)
      s.position.x=p.x;s.position.z=p.z+(i===2?-.05:.054)
      s.material.opacity=(i===2?.68:1)*Math.max(.15,1-Math.max(0,p.y-(i===2?.93:.135))*2.2)
    })
  }
}

// The solo model stays in its export pose and is never rescaled or reparented.
// Use a separate, lazy stage so swaps between 1–4 players don't leak transforms.
export class Ensemble{
  constructor(stage){
    this.stage=stage
    const scene=this.scene=new T.Scene()
    scene.environment=stage.scene.environment
    scene.environmentIntensity=stage.scene.environmentIntensity
    for(const obj of stage.scene.children)if(obj.isLight)scene.add(obj.clone())
    this.camera=new T.PerspectiveCamera(48,1,.1,80)
    this.floor=stage.rooftop.clone()
    this.floor.scale.y=3.5
    scene.add(this.floor)
    this.dancers=[]
  }
  reset(){
    this.size=0
    for(const d of this.dancers){
      d.lastLane=-1
      d.lastAge=0
      pose(d.rig,0)
    }
  }
  place(size){
    const {stage,scene,dancers,camera}=this
    const w=this.w=stage.w,h=this.h=stage.h
    this.size=size
    const aspect=w/h,tiers=size>2&&aspect<.86
    const columns=tiers?2:size
    const span=2.41
    const height=Math.max(tiers?9.8:5.99,(columns*span+.45)/aspect)
    const distance=height/(2*Math.tan(camera.fov*Math.PI/360))
    const pitch=tiers?.235:.186
    camera.position.set(0,1.06+distance*Math.sin(pitch),distance*Math.cos(pitch))
    camera.lookAt(0,1.06,0)
    camera.setViewOffset(w,h,0,h*(tiers?-.019:.085),w,h)
    camera.updateMatrixWorld()
    // Tablets can keep everyone in a row. On narrow phones two rear decks
    // rise above the front pair so a sweep is never hidden by the next dancer.
    while(dancers.length<size)dancers.push(new Performer(scene,stage,dancers.length))
    dancers.forEach(({root,model},i)=>{
      root.visible=i<size
      if(root.visible)dress(model,stage.heroes[i])
      const rear=tiers&&i>1
      const x=rear?(i-2-(size-3)/2)*span*1.14:(i-(columns-1)/2)*span
      root.position.set(x,rear?1.91:0,rear?-2.3:0)
      model.rotation.y=-Math.atan2(x,camera.position.z-root.position.z)*.65
    })
    this.floor.position.z=tiers?11.6:15.54
  }
  render(t,beat,action,period,extras){
    const {stage,scene,camera,dancers}=this
    const size=Math.min(4,1+extras.length)
    if(size!==this.size||stage.w!==this.w||stage.h!==this.h)this.place(size)
    stage.uniforms.beat.value=beat
    stage.uniforms.surge.value=0
    stage.pen.clearRect(0,0,stage.w,stage.h)
    for(let i=0;i<size;i++){
      const d=dancers[i]
      d.move(stage.kind==='street',beat,i?extras[i-1]:action,period)
      const p=haloPoint.copy(d.root.position)
      p.y+=1.18
      p.applyMatrix4(camera.matrixWorldInverse).applyMatrix4(camera.projectionMatrix)
      const x=(p.x/p.w+1)*stage.w/2,y=(1-p.y/p.w)*stage.h/2
      const r=stage.h*.54*camera.projectionMatrix.elements[5]/p.w
      stage.paintHalo(t,beat,d.impact,{x,y,r,color:d.cssColor,index:i})
    }
    stage.renderer.render(scene,camera)
  }
}
