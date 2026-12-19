import {V} from './world.js'
export const valueAt=p=>p.length()>6.75||Math.abs(p.x)>6.6?3:2
export function launchBall(v,origin,p,error){
 let target=origin.clone().normalize().multiplyScalar(-error*5.12)
 target.x+=error*1.06;target.y=3.05
 let t=.805+origin.length()*.062
 v.copy(target).sub(p).multiplyScalar(1/t);v.y+=4.905*t
}
// Substep the shared court collisions so a fast shot cannot skip the rim.
export function stepBall(p,v,dt,made,tone){
 const y=p.y
 v.y-=9.81*dt;p.addScaledVector(v,dt)
 if(made)return false
 if(p.z<-.268&&p.z>-.46&&v.z<0&&p.y>2.81&&p.y<4.17&&Math.abs(p.x)<1.02){
 p.z=-.268;v.z*=-.7;tone(184,86,.19,.27)}
 let r=Math.hypot(p.x,p.z)
 let norm=V(p.x,0,p.z).normalize().multiplyScalar(r-.231);norm.y=p.y-3.05
 let d=norm.length()
 // At the exact centre the horizontal normal is zero, but the iron is .231 m away.
 if(r>.09&&d<.141){
 norm.normalize();p.addScaledVector(norm,.141-d)
 if(v.dot(norm)<0){
 v.addScaledVector(norm,-1.65*v.dot(norm)).multiplyScalar(.86)
 tone(565,349,.27,.106,'triangle');tone(1103,899,.22,.027)}}
 if(y>=3.05&&p.y<3.05&&r<.112){
 v.x*=.13;v.z*=.13;v.y*=.77
 return true
 }
 return false
}
