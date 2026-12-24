// Articulated Blender characters. All positions are in the character's local
// frame, in meters. Hand contact is evaluated after body motion at every step.
import {Vector3,MathUtils} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

let library, pending
export async function loadPeople(){
  pending ??= new GLTFLoader().loadAsync('/models/people.glb').then(gltf=>{
    library=gltf.scene
    library.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
  })
  return pending
}
const TAU = 2*Math.PI, {sin,cos,abs,min,max}=Math, {lerp,smoothstep}=MathUtils
const down=new Vector3(0,-1,0), axis=new Vector3(), pole=new Vector3(), elbow=new Vector3(), tmp=new Vector3()
// Solve a two-link chain in the plane picked by the pole vector. The hand
// or sole always reaches the contact point; at extreme strides spare length
// is shared evenly by the two bones.
function solve(top,bottom,end,l1,l2,x,y,z){
  axis.subVectors(end,top.position)
  const d=max(.001,axis.length())
  axis.multiplyScalar(1/d)
  pole.set(x,y,z)
  pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  const along=(l1*l1-l2*l2+d*d)/(2*d)
  elbow.copy(top.position).addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(max(0,l1*l1-along*along)))
  bottom.position.copy(elbow)
  orient(top,elbow,l1)
  orient(bottom,end,l2)
}
function orient(bone,end,rest){
  tmp.subVectors(end,bone.position)
  bone.scale.y=tmp.length()/rest
  bone.quaternion.setFromUnitVectors(down,tmp.normalize())
}
let serial=0
export function makePerson(id){
  const root=library.getObjectByName(id).clone(true)
  root.position.set(0,0,0)
  const get=key=>root.getObjectByName(id+'_'+key)
  const body=get('body'),head=get('head'),eyes=get('eyes'),tail=get('tail')
  const limbs=['L','R'].map((label,i)=>({
    s:i===0?1:-1, arm:get('arm'+label),fore:get('fore'+label),hand:get('hand'+label),
    thigh:get('thigh'+label),shin:get('shin'+label),foot:get('foot'+label)
  }))
  const gran=id==='gran'
  const height=gran?.90:id==='man'?1.12:id==='clerk'?.94:id==='student'?1.03:1
  const width=gran?1.05:id==='man'?1.105:id==='student'?.95:1
  body.scale.set(width,height,1)
  head.scale.set(1/width,1/height,1)
  const seed=(serial++*.678391)%1
  let time=.5+seed*3,phase=seed,pace=0,steer=0
  const wrist=new Vector3()
  function update(dt,speed=0,push=false,reach=0,turn=0,side=-1,pickGround=false){
    const t=min(.1,dt)
    time+=t
    pace=lerp(pace,min(5.5,abs(speed)),1-Math.exp(-18*t))
    steer=lerp(steer,MathUtils.clamp(turn,-1,1),1-Math.exp(-10*t))
    const jog=smoothstep(pace,1.4,3.55), moving=smoothstep(pace,0,.77)
    const frequency=(gran?1.07:.91)+.198*pace+.12*jog
    phase=(phase+t*frequency*smoothstep(pace,0,.45))%1
    const gait=TAU*phase, half=sin(gait),cross=cos(gait)
    const contact=lerp(.56,.246,jog), stride=min(.33,pace*contact/(2*frequency))
    // 0 -> shelf, .42 -> grasp, .82 -> basket, 1 -> handle
    const take=smoothstep(reach,0,.4)*(1-smoothstep(reach,.44,.81))
    const drop=smoothstep(reach,.43,.82)*(1-smoothstep(reach,.82,1))
    const crouch=pickGround?take:0
    const breath=sin(time*2.65)
    const pelvis=.735+.003*breath-moving*(.006+.032*jog+.053*cross*cross)
    body.position.set(.023*half*moving+.128*crouch*side,pelvis-.304*crouch,.046*drop+.018*take-.208*crouch)
    body.rotation.set((gran?.11:.023)+(push?.042:0)+.105*jog+.19*drop+.055*take+.56*crouch,
      -.116*cross*moving*(push?.42:1)+.28*take*side+.12*steer,
      -.107*steer-(.041*take+.09*crouch)*side-.014*half*moving,'YXZ')
    head.rotation.set(-body.rotation.x*.75+.023*breath+.17*drop+.42*crouch,(.44*take-.17*crouch)*side+.27*steer+.072*sin(time*1.23)+.065*cross*moving,
      .02*sin(time*1.47)+.04*steer,'YXZ')
    eyes.scale.y=1-.954*Math.exp(-Math.pow(((time+.18)%(3.92+seed)-.18)*20,2))
    if(tail)tail.rotation.set(.08*breath+.15*cos(2*gait)*moving+.079*drop,0,.2*half*moving+.14*steer)
    for(const {s,arm,fore,hand,thigh,shin,foot} of limbs){
      // A planted foot moves backwards at the exact travel speed, then
      // swings forward, rolling from the heel to the toe as it leaves.
      const step=(phase+(s<0?.5:0)+.75+contact/2)%1
      const u=step/contact
      const air=max(0,(step-contact)/(1-contact))
      const swing=sin(Math.PI*air)
      const forward=u<1 ? 1-2*u : -cos(Math.PI*air)
      const toe=moving*(u<1 ? .35*smoothstep(u,.67,1)-.17*(1-smoothstep(u,0,.22))
        : lerp(.35,-.17,smoothstep(air,.13,.89))+.63*jog*sin(TAU*air)*swing)
      const lift=(.056+.153*jog)*swing*moving
      foot.position.set(.097*s+body.position.x*.24,.084*cos(toe)+(toe>0?.167:.071)*abs(sin(toe))+lift,
        stride*forward+(1-moving)*.035*s)
      foot.rotation.set(toe,.077*s+.13*steer,0,'YXZ')
      thigh.position.copy(body.position)
      thigh.position.x+=.088*s
      thigh.position.z+=.027*s*cross*moving
      solve(thigh,shin,foot.position,.334,.328,(.13+.15*crouch)*s,0,1)
      const kneeLift=Math.atan2(shin.position.z-thigh.position.z,thigh.position.y-shin.position.y)+body.rotation.x
      if(body.morphTargetInfluences)body.morphTargetInfluences[body.morphTargetDictionary[s>0?"KneeL":"KneeR"]]=smoothstep(kneeLift,.32,1.28)
      arm.position.set(.2*s*width,.402*height,0).applyQuaternion(body.quaternion).add(body.position)
      const active=s===side, grip=push?1:0
      const a=active?take:0, b=active?drop:0
      const reachMix=min(1,a+b), liftArm=sin(Math.PI*reach)
      const swingAngle=.18-.47*moving*s*cross+.39*jog
      hand.position.set(arm.position.x+.066*s,arm.position.y-.565*cos(swingAngle)+.091*jog,arm.position.z+.53*sin(swingAngle))
      if(push)hand.position.set(.215*s,1.01,.48)
      if(active){
        hand.position.multiplyScalar(1-reachMix)
        hand.position.x+=s*((pickGround?.468:.697)*a+.14*b+(pickGround?.09*sin(Math.PI*a):0))
        hand.position.y+=(pickGround?.128:1.22)*a+1.15*b+.07*liftArm
        hand.position.z+=(pickGround?.212:.325)*a+.62*b
      }
      hand.rotation.set(-lerp(swingAngle+.26+.4*jog,1.47,grip)-a*(pickGround?-1.16:.16)+b*.49,
        s*a*1.05, (1-grip)*s*.12, 'YXZ')
      wrist.set(0,.06,.007).applyQuaternion(hand.quaternion).add(hand.position)
      if(active && a+b>0){
        // Limit reach to arm length. Keep the other palm on the handle.
        const excess=tmp.subVectors(wrist,arm.position).length()-.524
        if(excess>0){
          tmp.setLength(excess)
          hand.position.sub(tmp)
          wrist.sub(tmp)
        }
      }
      solve(arm,fore,wrist,.268,.26,.39*s,-.96,-.87+grip*.5)
    }
  }
  update(0)
  return {root,update}
}
