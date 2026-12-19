import {V} from './world.js'

const up=V(0,1,0)
const unit=x=>Math.min(1,Math.max(0,x))
const ramp=(v,a,b)=>{let u=unit((v-a)/(b-a));return u*u*(3-2*u)}
const mix=(a,b,k)=>a+(b-a)*k
export const inReach=p=>p.length()<=3.001

// Times below are seconds relative to the final plant. The right shoulder
// approaches the hoop on its centre line, with the body offset to the left.
export class Dunk {
 constructor(pos,tone){
  this.yaw=Math.atan2(pos.x,pos.z)
  this.start=pos.length()
  this.t=-.31-.14*(this.start-1.48)
  this.runTime=-this.t
  this.tone=tone
  this.blocked=false
  this.released=false
  this.focus=0
  this.tone(230,105,.14,.12,'triangle')
 }
 advance(dt,pos){
  let last=this.t
  this.t+=dt
  let t=this.t
  if(last<0&&t>=0)this.tone(123,52,.18,.22)
  if(last<.94&&t>=.94)this.tone(145,43,.19,.25)
  let approach=unit(1+t/this.runTime)
  let air=unit(t/.94)
  let landing=ramp(t,.93,1.13)
  // Decelerate in the last stride, then carry momentum into the jump.
  let z=t<0?mix(this.start,1.19,approach*(1.38-.38*approach)):
    1.19-1.35*air+.48*air*air
  let x=-.209*ramp(approach,0,.92)
  if(this.blocked)z=mix(z,1.36,ramp(t,.15,.9))
  z=mix(z,this.blocked?1.49:.44,landing)
  pos.set(x,0,z).applyAxisAngle(up,this.yaw)
  this.focus=ramp(approach,0,1)*(1-ramp(t,.65,1.24))
  this.gather=ramp(approach,0,.74)
  this.drive=ramp(t,-.08,.28)*(1-ramp(t,.67,.94))
  this.jump=4.905*.94*.94*air*(1-air)
  this.plant=ramp(t,-.25,-.12)*(1-ramp(t,-.12,0))
  this.bend=ramp(t,.88,1.03)*(1-ramp(t,1.03,1.24))
  this.extend=ramp(t,-.16,.04)*(1-ramp(t,.8,.96))
  this.finish=ramp(t,.3,.52)
  this.relax=ramp(t,.55,.94)
 }
 get ready(){return this.t>=.49&&!this.released}
 release(velocity,blocked=false){
  this.blocked=blocked
  this.released=true
  if(blocked){
   velocity.set(1.85,1.1,3.55).applyAxisAngle(up,this.yaw)
   this.tone(205,64,.19,.32)
  }else{
   // Drop through the cylinder. The normal rim crossing test awards points.
   velocity.set(0,-3.12,0)
   this.tone(145,50,.34,.35,'triangle')
   this.tone(715,280,.29,.09,'triangle',.025)
  }
 }
 // Move the camera towards the shooting arm, keeping the rim above the player.
 frame(eye,target,portrait){
  let angle=Math.min(.92,1.37-this.yaw)
  let v=V(0,0,portrait?5.72:5.12).applyAxisAngle(up,this.yaw+angle)
  v.y=2.15
  eye.lerp(v,this.focus)
  target.lerp(V(0,1.94,.32),this.focus)
 }
}
