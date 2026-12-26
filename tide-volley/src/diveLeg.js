// Drive the recovery in Cartesian space. Blending Euler or quaternion leg
// poses here lets a bent knee and the swinging toe sweep below the sand.
import {Vector3} from 'three'
import {smooth} from './motions.js'
const v=(...a)=>new Vector3(...a)
const blend=(a,b,t)=>a+(b-a)*t
export function diveLeg({leg,knee,ankle,pelvis,hip,foot,toe,s,p,glide,push,soar=0,bloom=false,solve,rot}){
 const trail=smooth(s<0?.136:.186,s<0?.314:.346,p)*(1-smooth(s<0?.621:.592,s<0?.834:.795,p))
 if(!trail)return
 const kick=smooth(s<0?.382:.43,s<0?.517:.56,p)*(1-smooth(s<0?.517:.56,.683,p))
 // Point the trailing shins slightly out. Positive yaw on a rear-facing
 // vector would bring the two ankles through one another in full extension.
 const a=rot(1.52-.028*glide-.447*push,-s*.024,.04*s)
 const d=rot(1.755+1.02*kick-.139*push,-s*.048,.02*s)
 const k=knee.position.clone().applyQuaternion(a)
 const e=ankle.position.clone().applyQuaternion(d).add(k).add(hip)
 const pole=v(s*.24,0,1)
 const scissor=4*trail*(1-trail)
 const target=foot.clone().lerp(e,trail)
 target.x+=s*scissor*(s>0?.205:.104)
 if(soar){
  // A wide scissor kick counters the free arm. Ease back into the
  // regular slide before the knees begin to bear weight.
  const high=bloom?s<0:s>0
  target.x+=s*(high?.115:bloom?.305:.242)*soar*trail
  target.y+=(high?(bloom?.336:.269):.052)*soar*trail
  target.z+=(high?.236:.061)*soar*trail
 }
 // Keep the entire toe cap above ground even when pointing the foot.
 const angle=blend(toe,2.355+.50*kick,trail)
 target.y=Math.max(target.y,.086*Math.max(0,Math.cos(angle))+.205*Math.sin(angle))
 // A two-link knee lies on a circle perpendicular to the hip→ankle
 // vector. Clip the bend direction to the arc above the sand surface.
 const axis=target.clone().sub(hip)
 const n=axis.length()
 axis.normalize()
 const u=(knee.position.lengthSq()-ankle.position.lengthSq()+n*n)/(2*n)
 const r=Math.sqrt(Math.max(0,knee.position.lengthSq()-u*u))
 const dir=pole.lerp(axis.clone().cross(v(1,0,0)),Math.min(1,trail*1.4))
 dir.x+=s*(scissor*.17+.37*smooth(.505,.625,p)*(1-smooth(.69,.785,p)))
 dir.addScaledVector(axis,-axis.dot(dir)).normalize()
 const base=hip.y+axis.y*u
 const up=v(0,1,0).addScaledVector(axis,-axis.y)
 const floor=(.068-base)/(Math.max(.0001,r*up.length()))
 up.normalize()
 const vertical=dir.dot(up)
 const margin=.06
 if(floor+margin>vertical&&r>.001){
  const outside=axis.clone().cross(up).normalize()
  if(outside.x*s<0)outside.negate()
  const u=Math.max(0,vertical-floor+margin)
  const f=Math.min(.999,floor+u*u/(4*margin))
  dir.copy(up).multiplyScalar(f).addScaledVector(outside,Math.sqrt(1-f*f))
 }
 solve(pelvis,leg,knee,ankle,hip,target,dir,rot(angle,s*.13,0),1,.029-.027*trail)
}
