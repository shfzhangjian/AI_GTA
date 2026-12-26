import {Kit,ink,blue,steel,orange,cold,gold} from './forge.js'

// A separate turntable keeps the vehicle grounded while the turret scans.
export function platform(){
 const k=new Kit()
 k.tube(ink,0,-3,0,24,3.4,'y',25,32)
 k.tube(blue,0,-1.29,0,25.12,1.53,'y',24,32)
 k.tube(0x4a6074,0,-.53,0,24,.94,'y',23.44,32)
 k.tube(0x334057,0,-.1,0,20.5,.26,'y',20.5,32)
 k.tube(0x1e2d43,0,.044,0,17.2,.1,'y',17.2,32)
 for(let i=0;i<48;i++){
  const a=i*Math.PI/24,x=Math.cos(a),z=Math.sin(a)
  k.box(i%2?ink:gold,22*x,.04,22*z,2,.16,2.44,0,0,-a)
  if(i%3===0)k.box(i%6?cold:orange,24.8*x,-1.67,24.8*z,.48,.67,2.25,0,0,-a)
  if(i%6===3)k.box(steel,18.45*x,.11,18.45*z,1.18,.15,1.1,0,0,-a)
 }
 for(let i=-5;i<6;i++){
  k.box(0x26344a,i*2.9,.1,0,2.71,.1,2*Math.sqrt(17*17-(i*2.9)**2))
 }
 return k.mesh()
}
