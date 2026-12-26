import * as T from 'three/webgpu'
import {Kit,node,ink,blue,steel,silver,white,orange,gold,cold,red,enamel,signs} from './forge.js'
const models=new Map()
export function armor(type,enemy=false){
 const key=type+4*enemy
 if(models.has(key))return models.get(key).clone()
 const [paint,shade,trim]=enemy?
 [[0xd04d38,0xa32629,0xffcb65],[0xb83732,0x742538,0xffefab],[0x8a313b,0x492948,0xff5c37],[0x583553,0x28263d,0xff4233]][type]:
 [[0x29bdb2,0x167792,white],[0x9db94e,0x557735,0xffdb62],[0xee992c,0xad4e24,0xffebac]][type]
 const root=new T.Group(),body=new Kit(),cap=new Kit(),gun=new Kit()
 const light=!type,heavy=type>=2,L=light?12:heavy?16:14,D=heavy?10:light?7:8.5
 body.box(ink,0,4,0,L*2,6,2*D)
 body.box(shade,-1,7,0,2*L-1,5,2*D-1)
 body.box(paint,L-1,7.5,0,5,4,2*D,-.39)
 body.box(shade,-L,6,0,2,3,D*1.6)
 for(let z of signs){
  // Exposed drive wheels, track shoes, armoured skirts and a two-tone recognition stripe.
  body.box(ink,0,3.45,z*D,L*2,6.9,5)
  for(let x=-L+2;x<L;x+=4){
   body.tube(blue,x,3.35,z*(D+2.4),2.4,1.1,'z')
   body.tube(steel,x,3.35,z*(D+3.02),1.24,.45,'z')
  }
  for(let x=-L+1;x<L;x+=2){
   body.box(blue,x,.42,z*D,1.48,.84,5.8)
   body.box(blue,x,6.6,z*D,1.48,.84,5.8)
  }
  for(let side of signs)for(let j=0;j<4;j++)body.box(blue,L*side,1.38+j*1.57,z*D,1.1,1.1,5.6)
  body.box(shade,0,8,z*D,L*2+1,2.1,5.8)
  for(let j=0;j<5;j++){
   const x=(j-2)*L*.38
   body.box(j===3?trim:paint,x,9.26,z*D,L*.36,1.1,5.6)
   body.box(j===3?trim:paint,x,7.2,z*(D+3),L*.36,heavy?5:2.5,.86)
   body.box(steel,x,7,z*(D+3.5),.78,.78,.17)
  }
  body.box(ink,L+.6,8.3,z*D,1.2,2.1,3.9)
  body.box(white,L+1.3,8.3,z*D,.5,1.13,2.7)
  body.box(red,-L-.8,7.8,z*D,.85,1.24,3.3)
  body.tube(blue,-L+.45,9.4,z*4,1.2,3,'x')
  body.box(trim,L-.6,9.67,z*4.7,5,.38,1.88,-.39)
 }
 for(let j=0;j<4;j++)body.box(blue,-L+1+j*1.3,9.58,0,.74,.4,10)
 body.tube(ink,0,10,0,D,1.5)
 node(root,body.mesh(enamel))
 cap.box(shade,-1,2,0,16,4,1.61*D)
 cap.box(paint,0,4,0,13,4,1.54*D)
 cap.box(paint,-7,3.5,0,4,4.1,1.28*D,.38)
 cap.box(paint,6,3.5,0,4,4.1,1.41*D,-.33)
 for(let z of signs){
  cap.box(shade,-2,3,z*D*.8,11,4.3,1.4,0,-z*.22)
  cap.box(trim,1,3,z*(D*.8+.78),2.25,4.1,.25,0,-z*.22)
  if(heavy){
   cap.box(blue,-3,4.6,z*9.7,10,4.7,3.5)
   for(let j of [3.6,5.6])cap.tube(orange,2.2,j,z*9.7,.85,.8,'x')
   cap.box(shade,-3,7,z*9.7,9.7,.5,3.6)
  }
 }
 cap.tube(shade,-2,6.31,1,3.95,.74)
 cap.tube(paint,-2,7,1,3,.72)
 cap.box(trim,-2,7.43,1,4,.25,.84);cap.box(trim,-2,7.45,1,.84,.25,4)
 cap.box(ink,3.5,6.63,-1,2,1.47,5);cap.box(enemy?orange:cold,4.54,6.67,-1,.3,1,4)
 cap.box(blue,-6,8.7,-4,.38,8,.38)
 cap.box(trim,-6,12.9,-4,.8,.84,.8)
 for(let z of (heavy?[-3.2,3.2]:[0])){
  const l=light?16:heavy?22:24
  gun.box(shade,8,3,z,5,4.75,5)
  gun.tube(blue,(l+9)*.5,3,z,1.5,l-9,'x',1.25,8)
  gun.tube(paint,11,3,z,1.9,4,'x')
  gun.tube(trim,l-3,3,z,1.54,1.3,'x')
  gun.box(ink,l,3,z,4.1,3.9,3.5)
  gun.box(steel,l+2.1,3,z,.3,3.4,3.2)
  gun.box(ink,l+2.34,3,z,.3,2,2)
  gun.box(trim,l-1,5,z,1,.17,3.5)
 }
 const top=node(root,cap.mesh(enamel),0,10,0,'turret')
 node(top,gun.mesh(enamel),0,0,0,'barrel')
 models.set(key,root);return root.clone()
}
