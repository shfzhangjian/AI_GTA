// Local-space choreography. The same poses drive the WebGL rig and Blender bake.
import {Vector3 as V, Quaternion as Q, Euler, MathUtils} from 'three'
const {sin,cos,PI} = Math, TAU = 2*PI
const down = new V(0,-1,0), up = new V(0,1,0)
const clamp = x=> Math.max(0, Math.min(x,1))
const ease = x=>{ x=clamp(x); return x*x*(3-2*x) }
const windowed = (t,attack,hold,end)=>ease(t/attack)*(1-ease((t-hold)/(end-hold)))
const rot = (x,y,z) => new Q().setFromEuler(new Euler(x,y,z,'YXZ'))
const mix = (a,b,w) => a+(b-a)*w
const vec = a=>new V(...a)
export const keys = ['Hips','Chest','Head', ...['L','R'].flatMap(s=>['Arm','Forearm','Hand','Thigh','Shin','Foot'].map(k=>k+s))]

export function rigFrom(model){
  const rig = {}
  for (const key of keys) {
    const obj = model.getObjectByName(key)
    if(!obj) throw Error('Missing dancer joint '+key)
    rig[key]=obj
  }
  return rig
}
export function dummyRig(){
  const rig = {}
  for (const key of keys) {
    const part=key.slice(0,-1),sign=key.endsWith('L')?1:-1
    const coords = ({Hips:[0,.96,0],Chest:[0,.14,0],Head:[0,.53,0]})[key] ||
      ({Arm:[sign*.278,.38,0],Forearm:[0,-.303,0],Hand:[0,-.281,0],Thigh:[sign*.124,0,0],Shin:[0,-.42,0],Foot:[0,-.405,0]})[part]
    rig[key]={position:vec(coords),quaternion:new Q()}
  }
  return rig
}

// Analytic two-bone IK keeps both shoes on the stage through the hip bounce.
function leg(rig,side,origin,hipQ,ankle,kneeOut,shoeQ){
  const thigh=rig['Thigh'+side], shin=rig['Shin'+side], foot=rig['Foot'+side]
  const joint=thigh.position.clone().applyQuaternion(hipQ).add(origin)
  const a=shin.position.length(), b=foot.position.length()
  const line=ankle.clone().sub(joint), d=MathUtils.clamp(line.length(),Math.abs(a-b)+.001,a+b-.0001)
  line.normalize()
  const m = (a*a-b*b+d*d)/(2*d)
  const pole = new V(kneeOut,0,1)
  pole.addScaledVector(line,-pole.dot(line)).normalize()
  const knee = line.clone().multiplyScalar(m).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-m*m)))
  const shinDir = line.multiplyScalar(d).sub(knee).normalize()
  const thighQ = new Q().setFromUnitVectors(down,knee.normalize())
  const shinQ = new Q().setFromUnitVectors(down,shinDir)
  thigh.quaternion.copy(hipQ).invert().multiply(thighQ)
  shin.quaternion.copy(thighQ).invert().multiply(shinQ)
  foot.quaternion.copy(shinQ).invert().multiply(shoeQ)
}

export function pose(rig,beat,action=null,secondsPerBeat=.5){
  const phase = beat*PI
  const step=sin(phase-.12), bounce = cos(phase*2-.85)
  const swing=sin(phase-1.5), lean=sin(phase*.5+.5)
  const lane=action?.lane ?? -1
  const u = action?clamp(action.age/(action.duration??MathUtils.clamp(secondsPerBeat*1.02,.41,.62))):1
  const slash=windowed(u,.22,.43,.96)
  const kick=lane===0?slash:0
  const pop=lane===1?windowed(u,.16,.39,.94):0
  const lift=lane===2?sin(PI*clamp((u-.05)/.8)):0
  const hop=lane===2?windowed(u,.31,.54,.91):0
  const land=lane===2?windowed(u-.68,.17,.19,.32):0
  const turn=lane===3?windowed(u,.19,.67,1):0
  const spin=lane===3?ease((u-.01)/.96)*TAU:0
  const w=1-Math.max(kick,pop,hop,turn)
  const pre=lane===0?windowed(u,.11,.17,.29):0
  const cross=lane===3?sin(u*TAU):0
  const hipQ=rot(0,-.12+.11*step*w+.2*pop+.23*kick,-.047*swing*w+.10*kick-.12*pop)
  const base= new V(.067*step*w-.155*kick+.144*pop-.255*turn, .876-.032*bounce*w-.042*pop-.034*kick-.093*land+.31*lift+.045*turn, -.052-.09*kick+.036*pop)
  const frontL = new V(.304-.06*pop-.025*hop-.12*turn,.135+.45*kick+.12*pre+.234*hop+.46*turn,.088+.387*kick-.18*pre-.346*hop-.39*turn)
  frontL.x+=.37*kick+.14*hop
  const frontR = new V(-.312+.128*hop+.045*turn,.135+.12*hop+.02*turn,-.067-.082*pop+.172*hop+.056*turn)
  leg(rig,'L',base,hipQ,frontL,.54+.22*kick+.65*hop,rot(-.55*kick+.81*hop+.9*turn,.33+.35*kick-.31*turn,-.23*kick))
  leg(rig,'R',base,hipQ,frontR,-.48-.29*pop,rot(-.18*hop,-.46-.16*pop,.12*hop))
  // Spin around the planted shoe, easing the axis back to center on landing.
  const anchor = new V(-.29*turn,0,-.045*turn)
  const spinQ=new Q().setFromAxisAngle(up,spin)
  rig.Hips.position.copy(base.sub(anchor).applyQuaternion(spinQ).add(anchor))
  rig.Hips.quaternion.copy(spinQ).multiply(hipQ)
  rig.Chest.quaternion.copy(rot(.13+.052*bounce*w-.28*kick+.16*pop-.08*hop+.20*turn, -.15-.21*step*w-.34*kick+.48*pop-.19*cross, .086*swing*w+.23*kick-.21*pop+.17*turn))
  rig.Head.quaternion.copy(rot(-.12+.091*cos(phase*2-1.43)*w+.12*kick-.19*pop-.18*hop,-.03+.195*step*w+.1*lean-.39*pop-.1*kick+.32*cross, -.08*lean*w-.135*kick+.14*pop-.11*turn))
  for (const s of [1,-1]) {
    const L=s===1, side=L?'L':'R'
    // Angles are shoulder pitch, yaw, spread and elbow flexion, yaw, spread.
    let a=L?[-.02-.24*swing,-.34,.34+.07*step,-.62-.29*swing,.05,-.22]
           :[.23+.17*swing,.37,-.43+.075*step,-.63+.24*swing,-.12,.145]
    const blend=(target,weight)=>{ if(weight>0)a=a.map((n,i)=>mix(n,target[i],weight)) }
    blend(L?[.6,.01,.63,-.64,.14,.07]:[-.5,1,-.45,-1.32,.27,.34],kick)
    blend(L?[-.35,.22,1.64,-.14,.1,-.02]:[-.52,1.05,-.35,-1.62,0,.16],pop)
    blend(L?[-.44,-.05,2.39,-.32,0,.23]:[-.81,.16,-1.92,-.84,0,-.28],hop)
    blend(L?[.11,.29,1.26,-.22,-.25,.16]:[-.28,.22,-1.18,-.36,-.08,-.22],turn)
    rig['Arm'+side].quaternion.copy(rot(a[0],a[1],a[2]))
    rig['Forearm'+side].quaternion.copy(rot(a[3],a[4],a[5]))
    rig['Hand'+side].quaternion.copy(rot(-.11+.088*sin(phase*2+s),0,s*(.04-.27*turn)))
  }
}
