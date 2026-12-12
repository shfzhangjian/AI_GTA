import * as T from 'three'
import {model} from './armory.js'
import {applyMods,clearMods} from './modArt.js'
import {WEAPONS} from './sim.js'
import {dress} from './roleArt.js'
import {ROLES,roleId} from './roles.js'

const shadowMesh=new T.CircleGeometry(.56,24)
const shadowPaint=new T.MeshBasicMaterial({color:0x050a12,transparent:true,opacity:.38,depthWrite:false})
function marker(name,ally){
  const canvas=document.createElement('canvas')
  canvas.width=384;canvas.height=76
  const c=canvas.getContext('2d')
  c.shadowColor='#001020';c.shadowBlur=6
  c.fillStyle=ally?'#72e6ff':'#ff6049'
  c.beginPath();c.moveTo(179,54);c.lineTo(205,54);c.lineTo(192,69);c.fill()
  if(ally){
    c.textAlign='center';c.font='bold 31px Arial, sans-serif'
    c.fillText(name,192,41,340)
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  const tag=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false,transparent:true,fog:false}))
  return tag
}
// Two relative morph targets are the sine and cosine terms of knee flexion.
// Their linear combination is an exact local rotation, including the normals.
// The original source geometry stays rigid and reusable for lobby previews.
const knees=new WeakMap()
function articulate(leg,left){
  const source=leg.geometry
  if(!knees.has(source)){
    const g=new T.BufferGeometry()
    for(const key of Object.keys(source.attributes))g.setAttribute(key,source.attributes[key])
    g.setIndex(source.index)
    const pos=source.attributes.position, z=left?-.18:-.062
    for(const key of ['position','normal']){
      const a=source.attributes[key],sin=new Float32Array(a.count*3),cos=new Float32Array(a.count*3)
      for(let i=0;i<a.count;i++){
        const y=a.getY(i)+(a===pos ? .426 : 0),v=a.getZ(i)-(a===pos?z:0)
        const weight=1-T.MathUtils.smoothstep(pos.getY(i),-.49,-.36)
        sin[i*3+1]=-v*weight;sin[i*3+2]=y*weight
        cos[i*3+1]=-y*weight;cos[i*3+2]=-v*weight
      }
      g.morphAttributes[key]=[new T.BufferAttribute(sin,3),new T.BufferAttribute(cos,3)]
    }
    g.morphTargetsRelative=true
    knees.set(source,g)
  }
  leg.geometry=knees.get(source)
  leg.updateMorphTargets()
}
function poseLeg(leg,angle,side,bend){
  leg.rotation.x=angle
  leg.rotation.z=side
  leg.morphTargetInfluences[0]=Math.sin(bend)
  leg.morphTargetInfluences[1]=1-Math.cos(bend)
}

const shellGeo=new T.SphereGeometry(1,20,13)
const streakGeo=new T.BufferGeometry()
{
  const points=[],rgb=[]
  for(let j=0;j<10;j++){
    const x=(j%2?1:-1)*(.15+.044*(j%5)),y=.55+(j*7%11)*.084,z=1.13+.335*(j%4)
    points.push(x,y-.017,0,x,y+.017,0,x*1.2,y-.05,z)
    rgb.push(.38,.89,1,.15,.75,1,0,0,.04)
  }
  streakGeo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  streakGeo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
}
const streakPaint=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,
  blending:T.AdditiveBlending,opacity:.76,side:T.DoubleSide,forceSinglePass:true})
function shell(){
  const material=new T.ShaderMaterial({
    uniforms:{tint:{value:new T.Color()},strength:{value:0},clock:{value:0},hit:{value:0}},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec3 local;
      varying float rim;
      void main(){
        local=position;
        vec4 eye=modelViewMatrix*vec4(position,1.);
        rim=1.-clamp(dot(normalize(normalMatrix*normal),normalize(-eye.xyz)),0.,1.);
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      uniform float strength,clock,hit;
      uniform vec3 tint;
      varying vec3 local;
      varying float rim;
      void main(){
        float sweep=1.-smoothstep(.01,.075,abs(fract(local.y*1.4-clock*.9)-.5));
        float edge=rim*rim;
        float a=(.043+edge*.94+sweep*(.21+.42*edge)+hit*.24)*strength;
        gl_FragColor=vec4(mix(tint,vec3(1.),hit*.4),a);
        #include <colorspace_fragment>
      }`
  })
  return new T.Mesh(shellGeo,material)
}

class Unit{
  constructor(scene,p,ally){
    const root=this.root=new T.Group()
    this.role=roleId(p.role);this.ally=ally
    this.figure=dress(model('unit'),this.role,ally)
    scene.add(root);root.add(this.figure)
    this.limbs=['LegL','LegR','Head','ArmL','ArmR'].map(k=>this.figure.getObjectByName(k))
    this.figure.traverse(c=>{if(c.isMesh)c.receiveShadow=true})
    articulate(this.limbs[0],true)
    articulate(this.limbs[1],false)
    this.armor=p.armor||0;this.hit=0
    this.slide=p.slide>0?1:0;this.dash=0;this.clock=0;this.run=0
    this.veil=shell()
    this.trail=new T.Mesh(streakGeo,streakPaint)
    root.add(this.veil,this.trail)
    this.tag=marker(p.name,ally);root.add(this.tag)
    const shadow=this.shadow=new T.Mesh(shadowMesh,shadowPaint);shadow.rotation.x=-Math.PI/2;shadow.position.y=.034
    root.add(shadow)
    this.target=new T.Vector3()
    this.weapon=-1
    this.alive=true;this.fall=0
    this.phase=Math.random()*5
    this.root.position.set(p.x,p.y,p.z)
  }
  update(p,dt,cam){
    if(p.weapon!==this.weapon){
      if(this.gun){clearMods(this.gun);this.gun.removeFromParent()}
      this.weapon=p.weapon;this.gun=model(p.weapon)
      this.figure.add(this.gun)
      const key=WEAPONS[p.weapon].key
      // Clear the character's arm plates on the two wider silhouettes.
      const wide=key==='titan'||key==='nova'
      this.gun.position.set(wide ? .106 : .091,1.39,key==='nova' ? -.376 : -.385)
      this.gun.scale.setScalar(.9)
    }
    applyMods(this.gun,WEAPONS[p.weapon].key,p.mods)
    const {root,figure}=this
    if(!this.alive&&p.hp)root.position.set(p.x,p.y,p.z)
    this.alive=!!p.hp
    root.position.lerp(this.target.set(p.x,p.y,p.z),1-Math.exp(-dt*(p.dash?53:26)))
    root.rotation.y=p.yaw
    this.fall=this.alive?0:Math.min(1,this.fall+dt*2.9)
    root.visible=this.alive||p.respawn>1.72
    if(!root.visible)return
    this.clock+=dt
    const speed=Math.min(1,Math.hypot(p.vx,p.vz)/5.4)
    this.slide=T.MathUtils.damp(this.slide,p.slide&&this.alive?1:0,p.slide?34:21,dt)
    this.dash=T.MathUtils.damp(this.dash,p.dash&&this.alive?1:0,p.dash?45:15,dt)
    this.run=T.MathUtils.damp(this.run,p.sprint&&this.alive?1:0,13,dt)
    const slide=this.slide,dash=this.dash,run=this.run
    const fade=(1-slide)*(1-this.fall)
    const lean=.24*slide-(.11*run+.29*dash)*fade
    const size=T.MathUtils.clamp(root.position.distanceTo(cam.position)*Math.tan(cam.fov*Math.PI/360)*.185,.62,5.3)
    this.tag.position.y=2.03+size*.1-slide*.72;this.tag.scale.set(size,size*.198,1)
    this.tag.visible=this.alive
    this.shadow.position.y=.034-p.y
    this.shadow.scale.y=1+slide*.32
    this.shadow.position.z=-slide*.17
    this.phase+=dt*(10+5*run+3*dash)*speed
    const sway=Math.sin(this.phase),stride=sway*(.48+.18*run)*speed*fade
    const [l,r,head,armL,armR]=this.limbs
    const yaw=p.yaw, cs=Math.cos(yaw),sn=Math.sin(yaw)
    const denom=Math.max(1,Math.hypot(p.vx,p.vz))
    const forward=(-p.vx*sn-p.vz*cs)/denom,side=(p.vx*cs-p.vz*sn)/denom
    const flex=Math.sqrt(slide)
    const bend=speed*fade*(.38+.44*run)
    const jump=Math.min(1,Math.max(0,p.y)*2)*fade
    poseLeg(l,stride*forward+.2*jump+1.31*flex-lean,stride*side-.083*slide,
      -Math.max(0,Math.cos(this.phase))*bend+.17*flex-.56*jump)
    poseLeg(r,-stride*forward+.52*jump+2.145*flex-lean,-stride*side+.14*slide,
      -Math.max(0,-Math.cos(this.phase))*bend-2.36*flex-1.03*jump)
    const lift=Math.abs(stride)*.034
    figure.rotation.x=lean
    figure.rotation.z=this.fall*1.47+slide*.043-side*speed*fade*.032
    figure.position.y=this.fall*.22+.919*(1-Math.cos(lean))-.72*slide+lift
    figure.position.z=-.919*Math.sin(lean)
    head.rotation.x=p.pitch*.82-lean
    head.rotation.y=-side*.105*speed
    const aim=p.pitch-lean
    armL.rotation.x=aim*.6+(p.reload?-.6:0)-.15*run
    armR.rotation.x=aim*.6-.15*run
    this.gun.rotation.x=aim-(p.reload?.44:0)+.02*stride-.24*run
    this.gun.position.y=1.39+.33*Math.sin(aim)-.062*run
    this.gun.rotation.z=run*.23+slide*.19
    this.status(p,dt)
  }
  status(p,dt){
    // Flash only on an actual decrease, not on passive regeneration.
    this.hit=Math.max(0,this.hit-dt*4.8)
    if(this.armor>p.armor&&this.alive)this.hit=p.armor? .84:1
    this.armor=p.armor||0
    const role=ROLES[this.role]
    const cast=this.role>=2?Math.max(0,1-(role.cd-(p.skillCD||0))/.77):0
    const veil=this.veil,slide=this.slide
    veil.visible=!!(this.alive&&(p.guard||p.slow||this.hit||cast))
    if(veil.visible){
      const u=veil.material.uniforms
      u.tint.value.set(this.hit?0x6edcff:p.slow?ROLES[3].color:role.color)
      u.clock.value=this.clock
      u.hit.value=this.hit
      u.strength.value=this.hit?this.hit*1.7:p.guard ? .8+.14*Math.sin(this.clock*8):p.slow ? .74:cast*.76
      const r=1+this.hit*.13
      veil.position.set(0,.95-.37*slide,-.09-slide*.2)
      veil.scale.set(.67*r,(1.09-slide*.38)*r,(.64+.34*slide)*r)
    }
    this.trail.visible=this.alive&&this.dash>.05
    if(this.trail.visible){
      if(p.dash)this.trail.rotation.y=Math.atan2(-p.vx,-p.vz)-p.yaw
      this.trail.scale.set(1,1,this.dash)
    }
  }
  dispose(){this.veil.material.dispose();clearMods(this.gun);this.root.removeFromParent();this.tag.material.map.dispose();this.tag.material.dispose()}
}

export class Units{
  constructor(scene){this.scene=scene;this.roster=new Map()}
  update(state,me,dt,cam){
    for(const p of state.players)if(p.id!==me.id){
      let unit=this.roster.get(p.id)
      const ally=p.team===me.team
      if(!unit||unit.role!==roleId(p.role)||unit.ally!==ally){
        unit?.dispose()
        unit=new Unit(this.scene,p,ally)
        this.roster.set(p.id,unit)
      }
      unit.update(p,dt,cam)
    }
    for(const [id,unit] of this.roster)if(!state.players.some(p=>p.id===id)){
      unit.dispose();this.roster.delete(id)
    }
  }
  dispose(){for(const unit of this.roster.values())unit.dispose();this.roster.clear()}
}
