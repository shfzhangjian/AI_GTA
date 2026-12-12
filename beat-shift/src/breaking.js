// Street vocabulary for the same 15-pivot rig as the original four gestures.
// A positive screen X is the performer's left side. All lengths are metres.
import {Quaternion,Vector3,Euler,Matrix4} from 'three'
import {pose,keys} from './dance.js'

const {sin,cos,PI}=Math
const turn=2*PI
const clamp=t=>Math.max(0,Math.min(1,t))
function smooth(t){t=clamp(t); return t*t*(3-2*t)}
const gate=(u,inEnd,outStart)=>smooth(u/inEnd)*smooth((1-u)/(1-outStart))
const pulse=(u,mid,spread)=>Math.exp(-(((u-mid)/spread)**2))
const q=(x=0,y=0,z=0,order='YXZ')=>new Quaternion().setFromEuler(new Euler(x,y,z,order))
const vec=(x,y,z)=>new Vector3(x,y,z)
const down=vec(0,-1,0)
const aim=v=>new Quaternion().setFromUnitVectors(down,v.normalize())
const local=(parent,global)=>parent.clone().invert().multiply(global)
const sides=['L','R'],unit=vec(1,1,1)

// Arms move in the frontal plane with slightly staggered depth. Solve the
// elbow from two independent segment angles rather than rotating a rigid arm.
function arm(rig,side,upper,lower,hand,weight){
  const a=rig['Arm'+side].quaternion
  const b=rig['Forearm'+side].quaternion
  const h=rig['Hand'+side].quaternion
  a.slerp(upper,weight)
  // Bend through a relaxed elbow. A direct shortest-arc interpolation
  // reverses direction as a turning wrist crosses 180 degrees.
  const mid=q(-.68),target=local(upper,lower)
  b.slerp(mid,weight).slerp(mid.slerp(target,weight),weight)
  h.slerp(hand,weight)
}
const angle=(z,x=0)=>q(x,0,z,'ZXY')

function groove(rig,beat){
  pose(rig,beat)
  const rock=sin(PI*beat),sway=cos(PI*beat-.42),bounce=cos(turn*beat-.16)
  rig.Chest.quaternion.copy(q(.14+.082*bounce,.23*sway,.135*rock))
  rig.Head.quaternion.copy(q(-.14+.098*sin(turn*beat+.61),-.18*sway,-.12*rock+.052*sway))
  for(const s of [1,-1]){
    const side=s>0?'L':'R', drive=.5-.5*s*sway
    rig['Arm'+side].quaternion.copy(q(.25-.36*drive,-s*.36,s*(.4+.27*drive+.064*bounce)))
    rig['Forearm'+side].quaternion.copy(q(-.53-1.03*drive,s*.15,-s*(.14+.49*drive)))
    rig['Hand'+side].quaternion.copy(q(-.08+.18*s*rock,0,-s*.21))
    const cross=aim(vec(-s*.24,.088+.066*bounce,.07))
    arm(rig,side,angle(s*(.53+.18*bounce),-.74),cross,q(-.13,.02,s*.085),drive*drive)
  }
}

function popping(rig,u){
  const w=gate(u,.145,.71)
  const jab=pulse(u,.18,.062)+.73*pulse(u,.535,.067)
  const shift=smooth((u-.34)/.16),sway=1-2*shift
  rig.Chest.quaternion.slerp(q(.055-.28*jab,.32*sway,.19*sway),w)
  rig.Head.quaternion.slerp(q(-.08+.18*jab,-.38*sway,-.29*sway),w)
  for(const s of [1,-1]){
    const a=(s*sway+1)/2
    const elbow=1.40+.27*a+.2*jab
    const fore=.15+2.78*a
    arm(rig,s===1?'L':'R',angle(s*elbow,-.18),angle(s*fore,-.24),q(-.17,0,s*(.53+(.04-.91*a)-jab*.44)),w)
  }
}

function waving(rig,u){
  const w=gate(u,.18,.79)
  // A single crest travels from wrist to elbow, across the clavicles, and
  // exits through the opposite wrist. Each joint settles after the crest.
  const wave=mid=>pulse(u,mid,.112)-.44*pulse(u,mid+.167,.129)
  rig.Chest.quaternion.slerp(q(.06-.115*wave(.5),-.09,.24*(wave(.57)-wave(.42))),w)
  rig.Head.quaternion.slerp(q(-.09+.11*wave(.48),-.54*cos(PI*u),.13*cos(PI*u)),w)
  for(const s of [1,-1]){
    const near=wave(.5+s*.161),far=wave(.5+s*.268),tip=wave(.5+s*.343)
    const shoulder=wave(.5+s*.072)
    const a=PI/2+.86*(near-shoulder)-.105,b=PI/2+.98*(far-near)+.12
    arm(rig,s===1?'L':'R',angle(s*a,-.13),angle(s*b,-.22),q(-.18,0,s*(tip-far)*1.21),w)
  }
}

// Two-segment reach in world space. Project the preferred bend onto the
// perpendicular plane to maintain the natural knee and elbow orientations.
function reach(base,target,pole,a,b){
  const dir=target.clone().sub(base)
  const d=Math.min(a+b-.0001,Math.max(Math.abs(a-b)+.0001,dir.length()))
  dir.normalize()
  const axis=(a*a-b*b+d*d)/(2*d)
  const joint=pole.addScaledVector(dir,-pole.dot(dir)).normalize()
    .multiplyScalar(Math.sqrt(Math.max(0,a*a-axis*axis))).addScaledVector(dir,axis)
  return [aim(joint.clone()),aim(dir.multiplyScalar(d).sub(joint))]
}

function sweep(rig,u){
  const w=gate(u,.21,.765)
  const phase=smooth((u-.166)/.544)
  const center=vec(-.016,.373+.034*sin(phase*PI),-.08)
  const pelvis=q(.02,-.09,.11),chest=q(.07,.16,.725)
  const torso=pelvis.clone().multiply(chest)
  const shoulder=rig.ArmR.position.clone().applyQuaternion(torso)
    .add(rig.Chest.position.clone().applyQuaternion(pelvis)).add(center)
  const [upper,lower]=reach(shoulder,vec(-.825,.147,.032),vec(-1,.1,-.8),.303,.281)
  arm(rig,'R',local(torso,upper),local(torso,lower),lower.clone().invert(),w)
  arm(rig,'L',angle(1.82,-.095),angle(1.19+.37*sin(phase*PI),-.19),q(-.12,.11,-.06),w)
  for(const side of sides){
    const sweeping=side==='L'
    const thigh=rig['Thigh'+side],shin=rig['Shin'+side],shoe=rig['Foot'+side]
    const start=thigh.position.clone().applyQuaternion(pelvis).add(center)
    const ankle=sweeping?vec(.827,.211+.114*sin(phase*PI),.146):vec(-.235,.135,.026)
    const bend=sweeping?vec(.12,.96,.44):vec(-.45,.64,1)
    const [a,b]=reach(start,ankle,bend,.42,.405)
    const foot=sweeping?q(-.45,.98,.61):q(0,-.36,0)
    thigh.quaternion.slerp(local(pelvis,a),w)
    shin.quaternion.slerp(local(a,b),w)
    shoe.quaternion.slerp(local(b,foot),w)
  }
  rig.Hips.position.lerp(center,w)
  rig.Hips.quaternion.slerp(pelvis,w).premultiply(q(0,-turn*phase))
  rig.Chest.quaternion.slerp(chest,w)
  rig.Head.quaternion.slerp(q(-.21,-.14,-.54),w)
}

function invert(rig,u){
  const w=gate(u,.165,.84)
  const roll=PI*(smooth((u-.018)/.297)+smooth((u-.698)/.302))
  const spin=smooth((u-.264)/.381)
  const inverted=smooth((-cos(roll)-.16)/.84)
  const scissor=cos(turn*spin+.46)
  rig.Hips.position.lerp(vec(.35*sin(roll),.86,0),w)
  rig.Hips.quaternion.slerp(q(.02,.11*scissor,.035),w)
    .premultiply(q(0,-turn*spin,roll))
  rig.Chest.quaternion.slerp(q(.08,-.13*scissor,-.071),w)
  rig.Head.quaternion.slerp(q(-.17,.052,.091),w)
  for(const s of [1,-1]){
    const side=s===1?'L':'R'
    const tuck=.55+(.5*scissor*s-.05)*inverted
    const a=1.32+(.835+.063*s)*inverted,b=1.43+1.69*inverted
    arm(rig,side,angle(s*a,-.164),angle(s*b,-.115),q(.20,0,.064*s),w)
    rig['Thigh'+side].quaternion.slerp(q(-.2-.8*tuck,s*.23,s*(.43+.64*tuck)),w)
    rig['Shin'+side].quaternion.slerp(q(.28+1.25*tuck,0,-s*.16*tuck),w)
    rig['Foot'+side].quaternion.slerp(q(-.12-.24*tuck,s*.17,-.1*s),w)
  }
}

// During a power move the supporting surface passes between shoes, gloves
// and the hood. Compute the lowest point of each rigid section in rig space.
// Material slots share vertices, so inspect one position buffer per joint.
const groundData=new WeakMap()
const parents={Chest:'Hips',Head:'Chest'}
for(const s of sides){
  parents['Arm'+s]='Chest'
  parents['Forearm'+s]='Arm'+s
  parents['Hand'+s]='Forearm'+s
  parents['Thigh'+s]='Hips'
  parents['Shin'+s]='Thigh'+s
  parents['Foot'+s]='Shin'+s
}
// Offline skeletal samples can be generated before loading the model.
// Use contact landmarks in that case, in the same local units as the mesh.
const landmarks={
  Head:[0,.47,-.043,-.32,.2,0,.32,.2,0,0,.2,.27,0,.22,-.27],
  Foot:[0,-.135,.245,0,-.135,-.11,-.11,-.12,.06,.11,-.12,.06,0,.07,.06],
  Hand:[0,-.145,0,-.069,-.076,0,.069,-.076,0,0,-.08,-.065,0,-.08,.09]
}
function contactNodes(rig){
  const nodes={}
  for(const key of keys){
    const joint=rig[key]
    const part=joint.children?.find(n=>n.isGroup)
    const mesh=part?.children?.[0]?.geometry?.attributes.position
    const points=mesh?.array??landmarks[key.replace(/[LR]$/,'')]
    nodes[key]={joint,points,parent:nodes[parents[key]],world:new Matrix4()}
  }
  return Object.values(nodes)
}

export function groundStreetPose(rig){
  let nodes=groundData.get(rig)
  if(!nodes){
    nodes=contactNodes(rig)
    groundData.set(rig,nodes)
  }
  let min=Infinity
  for(const {world,parent,joint,points:p} of nodes){
    world.compose(joint.position,joint.quaternion,unit)
    if(parent)world.premultiply(parent.world)
    if(!p)continue
    const e=world.elements
    const x=e[1],y=e[5],z=e[9],h=e[13]
    let low=Infinity
    for(let i=0;i<p.length;i+=3){
      const v=x*p[i]+y*p[i+1]+z*p[i+2]
      if(v<low)low=v
    }
    min=Math.min(min,h+low)
  }
  rig.Hips.position.y+=.001-min
}

export function streetPose(rig,beat,action=null,secondsPerBeat=.5){
  groove(rig,beat)
  if(!action)return
  const duration=action.duration??secondsPerBeat*(action.lane<2?1:1.85)
  const u=clamp(action.age/Math.max(.01,duration))
  if(u<=0||u>=1)return
  switch(action.lane){
    case 0:popping(rig,u);break
    case 1:waving(rig,u);break
    case 2:sweep(rig,u);groundStreetPose(rig);break
    case 3:invert(rig,u);groundStreetPose(rig);break
  }
}
