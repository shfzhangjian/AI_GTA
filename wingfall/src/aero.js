import * as T from 'three'
import {smooth,clamp,center,suits} from './flight.mjs'
import {exitMotion} from './exit.mjs'
const {sin,cos,PI,exp,max,min}=Math
const X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1)
const q=new T.Quaternion()
const spin=(node,axis,angle)=>node.quaternion.multiply(q.setFromAxisAngle(axis,angle))
const pulse=(age,a,b,c,d)=>smooth(a,b,age)*(1-smooth(c,d,age))
// Integrate the release impulse against relative moment of inertia. Pulling
// the shins in accelerates pitch. Moving the elbows out brakes twist before
// the last few degrees of pitch. Tabulating it keeps replay seek-independent.
function angularPath(velocity){
 const a=new Float64Array(481)
 for(let j=1;j<a.length;j++)a[j]=a[j-1]+velocity((j-.5)/240)
 return age=>{
   const sample=clamp(age*240,0,480),index=Math.min(479,Math.floor(sample))
   return (a[index]+(a[index+1]-a[index])*(sample-index))/a[480]
 }
}
const pitchPath=angularPath(t=>{
 const knees=pulse(t,.17,.68,.72,1.27)
 const spread=smooth(.87,1.53,t)
 return (.63+.37*smooth(.075,.28,t))*(1-smooth(1.12,1.78,t))/(1-.35*knees+.48*spread)
})
const twistPath=angularPath(t=>{
 const elbows=pulse(t,.21,.53,.79,1.24)
 return pulse(t,.04,.56,.89,1.62)/(1-.38*elbows+.6*smooth(.91,1.49,t))
})
// The low frequency component follows the same air mass as the flight solver.
// Shorter eddies affect the wing pressure and head without kicking the centre of mass.
export function air(p){
 const {x,s,time:t,y,v,heading,gamma,chute}=p
 const crosswind=1.9*sin(s*.006)+1.1*sin(.027*s+t*.25)
 const draft=.52*cos(s*.015)+.24*sin(s*.1)
 const surface=Math.min(p.agl??550,p.wall??500,p.tree??500,p.building??500,p.roof??500,p.bridge??500)
 const wake=(1-smooth(2,12,surface))*(1-chute)
 const lift=smooth(.85,2.09,t)*(1-chute)
 const qAir=1.225*exp(-max(0,y)/9200)*v*v*.5
 const pressure=clamp(qAir/1660,.18,1.55)*lift
 const drift=s*.094+t*.56+x*.17
 const ripple=sin(drift*2.43+sin(drift*.4))*.58+.28*cos(.39*s+x*.2)+.14*sin(49.5*t)
 const lateral=clamp(crosswind*.22+.21*sin(.175*s+.5*x)+(.16+.37*wake)*ripple,-1,1)*lift
 const vertical=clamp(draft*.72+(.21+.33*wake)*sin(drift*1.53+.5*sin(drift))+.19*ripple,-1,1)*lift
 return {pressure,lateral,vertical,load:clamp(p.load,0,3),wake,ripple}
}
export function animatePilot(pilot,p,t,first=false){
 const {x,y,s,roll,heading,gamma,chute}=p,age=p.time
 const fly=smooth(.30,1.85,age),turn=1-smooth(.18,1.81,age)
 const {plank,rise,sway,beat,swing}=exitMotion(age)
 const w=.012*sin(t*.72)*(1-smooth(-1.77,.08,age))
 const surge=max(0,age),leap=1.19*surge*exp(-surge*1.43)
 const lean=sin(PI*turn)
 const wind=air(p)
 const near=max(1-smooth(4,33,p.agl??530),.92*wind.wake)*fly*(1-chute)
 const load=clamp((p.load-.65)*.81,0,1)
 const shake=(.0014+.0032*near)*fly*(1-chute)
 const bob=(sin(t*12.8)*.49+sin(t*22.92)*.47+wind.ripple*.58)*shake
 // Read the time-filtered roll controls from the solver. Unlike integrating
 // them here, this also works when the editor jumps backwards between shots.
 const airborne=fly*(1-chute)
 const lag=(p.rollLag??roll)*airborne
 const hips=(p.pelvis??lag)*airborne,shift=Math.tanh((lag-hips)*1.7)
 const heave=Math.tanh(((p.ribLoad??p.load)-(p.legLoad??p.load))*.94)*airborne
 const inlet=clamp((p.armFill??wind.pressure)-(p.tailFill??wind.pressure),-.55,.75)
 const steer=(p.turnLead??roll)*airborne
 // Two cascaded low-pass filters have an analytic solution using the
 // solver's parallel roll channels. It removes the discontinuous shoulder
 // velocity on a full keyboard reversal without storing per-render state.
 const speed=suits[p.gear??0].roll
 const mid=(11*roll*airborne-speed*steer)/(11-speed)
 const early=roll*airborne-mid,late=mid-lag
 const rate=Math.tanh(.113*(p.rollRate??0)+2.56*late)*airborne
 const impulse=Math.tanh(.23*early+2.44*late)
 // The high-frequency steering input travels down the spine like a short
 // wave. Setting the bank is followed by a small reversal as roll slows.
 const catchWing=Math.tanh(1.16*early+.59*late+.15*rate)
 const tilt=clamp(.33*roll+.55*mid+.12*lag+.29*catchWing,-1,1)
 const aim=Math.tanh((Math.atan((center(s+80)-x)/80)-heading)*1.85+.51*roll+.18*steer+.29*mid+.28*rate)
 const recover=pulse(age,1.19,1.64,1.65,2.04)-.49*pulse(age,1.67,2.06,2.08,2.6)+.14*pulse(age,2.1,2.48,2.49,2.92)
 const spinPhase=clamp((age-(p.rollStart??-5))/1.42)
 const barrel=(p.rollSign??0)*pulse(spinPhase,0,.20,.49,.91)
 wind.motion={rate,lag,steer,impulse,tilt,recover,barrel,spinPhase,catchWing,shift,heave,hips,inlet}
 const base=pilot.root
 base.position.set(x+sway+.097*lean+.023*wind.lateral+.027*lag-.035*impulse-.056*shift,y+rise+leap+.017*wind.vertical-.061*recover+.038*heave-.044*lean,-s-plank+.035*lean)
 const bodyAngle=-(gamma-.063+p.dive*.091)*fly*(1-chute)+.015*wind.vertical+.073*recover-.038*impulse*tilt-.076*heave+.024*inlet
 base.rotation.set(bodyAngle,-heading+.034*impulse+.043*shift,-roll*(1-.65*chute)+.78*early-p.spin+.036*wind.lateral+.007*sin(t*4.02)*fly+.11*impulse,'YXZ')
 if(age<2.82){
   // Canted forward somersault with a half-twist across the longitudinal axis.
   // Cancel the local upright-to-prone rotation during the acrobatic transition.
   const pitch=pitchPath(age),twist=twistPath(age)
   const corkscrew=pulse(age,.018,.62,.69,1.61)
   const recoil=pulse(age,1.12,1.56,1.57,2.04)-.44*pulse(age,1.71,2.06,2.09,2.63)
   spin(base,Y,PI)
   spin(base,Z,w-.32*corkscrew+.097*recoil-.094*pulse(age,.24,.45,.47,.96))
   spin(base,X,-1.5*PI*pitch-.062*recoil)
   spin(base,Y,PI*twist+.082*recoil+.109*pulse(age,.69,1.08,1.15,1.57))
   spin(base,X,PI*.5*fly)
 }
 pilot.update({age,fly,look:aim,bank:clamp(roll+.37*barrel+.075*wind.lateral,-1,1),dive:p.dive+(.92-p.dive)*Math.abs(barrel),chute,time:t,first,wind})
 return {fly,turn,lean,load,near,bob,aim,w,beat,swing,wind}
}
