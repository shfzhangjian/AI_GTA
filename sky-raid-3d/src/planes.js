import * as T from 'three/webgpu'
import {Kit,signs,node,ink,blue,steel,white,silver,orange,gold,cold,red,enamel} from './forge.js'

const pearl=0xe4ece8, alloy=0x93acbf
function glass(k,x,y,l,w,h){
 const paint=[0xffb536,0xcb5115,0x613046,ink]
 k.hull([[x+l*.52,y,.09,.16],[x+l*.25,y+.2,w*.84,h*.87,paint],
  [x,y+.27,w,h,paint],[x-l*.26,y+.17,w*.96,h*.91,paint],[x-l*.51,y,w*.61,.35,paint]])
 for(let s of signs){
  k.bar(ink,[x+l*.5,y,0],[x+l*.23,y,w*.93*s],.33)
  k.bar(ink,[x+l*.23,y,w*.93*s],[x-l*.31,y,w*1.02*s],.34)
  k.bar(ink,[x-l*.31,y,w*1.02*s],[x-l*.54,y,w*.46*s],.34)
  for(let a of [-.24,.19]){
   let u=x+l*a
   k.bar(blue,[u+.35,y-.1,w*s],[u,y+h*.95+.14,w*.54*s],.24)
   k.bar(ink,[u,y+h*.95+.14,w*.54*s],[u,y+h+.23,0],.23)
  }
  k.bar(0xffffb1,[x+l*.28,y+h*.88,w*.45*s],[x-.1,y+h+.31,w*.46*s],.19)
 }
 k.box(0xffed91,x+.35,y+h+.295,0,l*.22,.08,w*.45)
}
function fin(k,s,x,y,z,h,co){
 const p=(u,f,d=0)=>[x+u,y+h*f,(z+f*h*.36+d)*s]
 const a=[p(4,0),p(-1.2,1),p(-4.3,1),p(-4,0)]
 const b=a.map(([x,y,z])=>[x,y,z-.35*s])
 k.face(pearl,...a);k.face(silver,...b)
 for(let i=0;i<4;i++)k.face(steel,a[i],b[i],b[(i+1)%4],a[(i+1)%4])
 for(let d of [.055,-.41]){
  k.face(co,p(.64,.65,d),p(-1.2,1,d),p(-4.3,1,d),p(-4.19,.65,d))
  k.face(ink,p(.51,.69,d*1.1),p(.36,.72,d*1.1),p(-4.21,.72,d*1.1),p(-4.2,.69,d*1.1))
  k.bar(blue,p(-3.5,.08,d),p(-3.6,.94,d),.11)
  for(let i=0;i<3;i++)k.bar(ink,p(-2.5+i*.62,.32,d),p(-2+i*.62,.5,d),.27)
 }
}
// Wing panels and markings follow the sweep and dihedral of the leading edge.
function wing(k,s,x,z,y,span,root,tip,sweep,co,tail=false){
 const p=(u,t,d=0)=>[x-t*sweep-u*(root+(tip-root)*t),y+t*.8+d,s*(z+t*span)]
 const stripe=(n,u,v,a,b,h=.03)=>k.face(n,p(u,a,h),p(v,a,h),p(v,b,h),p(u,b,h))
 stripe(pearl,0,1,0,1,0);stripe(steel,0,1,0,1,-.44)
 for(let u of [0,1])k.face(u?blue:white,p(u,0),p(u,1),p(u,1,-.44),p(u,0,-.44))
 k.face(ink,p(0,1),p(1,1),p(1,1,-.44),p(0,1,-.44))
 stripe(alloy,.78,1,0,1);stripe(co,0,1,.69,.91,.07)
 stripe(ink,0,1,.62,.65,.08);stripe(steel,.11,.128,0,1,.1)
 stripe(blue,.77,.79,0,1,.12)
 if(tail)return
 for(let a of [.23,.52,.97])stripe(steel,.13,.78,a,a+.009,.08)
 stripe(silver,.15,.73,.255,.5,.05)
 for(let a of [.34,.54,.92])stripe(blue,.79,1,a,a+.017,.11)
 stripe(co,.28,.62,.31,.44,.08);stripe(white,.39,.47,.31,.44,.11)
 k.box(s>0?cold:red,...p(.58,1),1,.42,.27)
}
function rack(g,x,y,z,l,r,co){
 const m=new Kit()
 missile(m,0,0,0,l,r,co)
 const obj=node(g,m.mesh(),x,y,z,'store')
 obj.userData.mount=y
}
function missile(k,x,y,z,l=9,r=.52,co=orange){
 k.box(steel,x,y+.84,z,l*.46,1.22,.56)
 k.tube(pearl,x,y,z,r,l,'x',r,8);k.tube(ink,x+l*.5+r,y,z,r,2*r,'x',.1)
 for(let u of [-.32,.26,.35])k.tube(u<0?co:gold,x+l*u,y,z,r+.04,.42,'x')
 for(let a of [-.41,.12])for(let i of signs){
  const u=x+l*a
  k.face(blue,[u+1.1,y,z],[u-.4,y,z+i*r*2.6],[u-1,y,z+i*r*2.6],[u-.9,y,z])
  k.face(steel,[u+1.1,y,z],[u-.6,y+i*r*2,z],[u-1,y+i*r*2,z],[u-1,y,z])
 }
}
function jet(k,g,enemy){
 let co=enemy?red:orange,body=enemy?[0x53567b,0x34354e,ink,ink]:[pearl,silver,steel,blue]
 k.hull([[27,-.53,.07,.07],[24,0,1,1,ink],[18,.43,2.38,2,enemy?ink:alloy],
 [17.7,.44,2.43,2.03,blue],[11,.78,3,2.52,body],[4,.84,4.35,2.89,body],
 [-4,.6,5.5,3.1,body],[-14,.26,5.3,2.52,body],[-20,0,4.6,1.98,steel]])
 glass(k,11.6,2.99,11.8,2.31,2.19)
 for(let s of signs){
  let z=s*3.65
  k.hull([[9,-.38,.21,.36],[6,-.15,2.25,1.98,blue],[5.7,-.17,2.35,2.02,ink],
    [-4,.19,3.58,2.55,body],[-14,.26,3.16,2.38,body],[-18,0,2.43,2.2,steel]],z)
  k.face(ink,[6.2,-1.65,z+s*1.5],[6.27,1.53,z+s*1.8],[8.7,1.21,z-s*.38],[8.4,-1.32,z-s*.46])
  k.bar(silver,[6.1,1.64,z+s*1.95],[9.2,1.28,z-s*.71],.27)
  k.tube(ink,-19.8,0,z,2.4,5,'x',2.53,14)
  k.tube(steel,-19.4,0,z,2.55,3.35,'x',2.41,14)
  for(let j=0;j<14;j++){
   let a=j*Math.PI/7;k.box(blue,-21,2.37*Math.sin(a),z+2.37*Math.cos(a),2.4,.29,.33,0,-a)
  }
  k.tube(orange,-22.43,0,z,2.05,.34,'x')
  const exhaust=new Kit()
  exhaust.tube(orange,-2.85,0,0,.08,5.7,'x',1.96)
  exhaust.tube(0xffef8c,-1.46,0,0,.12,3.21,'x',2)
  node(g,exhaust.mesh(),-22.6,0,z,'burn')
  wing(k,s,7,3.9,1,17.6,20,5.2,16.4,co)
  wing(k,s,-11,4,.47,8.5,10.8,4,8.6,co,true)
  fin(k,s,-14.8,1.2,4.55,9.55,co)
  k.face(co,[14,1.55,2.28*s],[5,1.76,5.52*s],[-9,1.21,7.29*s],[-6,1.21,6*s],[6,2.48,4.6*s])
  for(let i=0;i<7;i++)k.bar(ink,[-i*.61+1,3.23,1.12*s],[-i*.61+.7,3.08,2.7*s],.22)
  for(let i=0;i<4;i++)k.bar(blue,[-i*3-3,3.45-i*.18,2.32*s],[-i*3-2.3,2.8-i*.12,5.1*s],.12)
  k.bar(blue,[4,3.67,s*1.64],[-13,2.94,s*1.64],.14)
  for(let x of [1,-1,-3]){
   k.bar(silver,[x,3.54,s*.95],[x-.85,3.41,s*2.5],.14)
  }
  k.bar(steel,[17.56,2.51,1.22*s],[13,2.96,1.47*s],.12)
  k.bar(ink,[14,1.34,2.84*s],[10.3,1.41,3.16*s],.26)
  k.box(co,12.42,1.47,2.97*s,1.69,.33,.16)
  k.bar(blue,[6,-.46,s*5.82],[-3,-.67,s*7.1],.32)
  k.bar(silver,[5.33,-.44,s*5.88],[1,-.49,s*6.56],.19)
  k.box(steel,-2,.73,s*10.4,6,.7,.7)
  k.box(steel,-5,.79,s*15,4,.78,.61)
  rack(g,-2,-.8,s*10.4,12,.83,co);rack(g,-5,-.43,s*15,10,.59,co)
  missile(k,-9,.96,s*21.49,7,.37,co)
 }
 k.box(blue,-1,3.8,0,6,.14,1.23)
 k.box(co,2,3.82,0,1.85,.18,1.3)
}
function prop(k,g){
 const stripe=0xff5620
 k.hull([[18,-.6,.28,.4],[16,-.2,2.1,2.22,blue],[13,0,3.15,3.2,stripe],
 [8,0,3.46,3.73,pearl],[0,0,3.72,4.12,pearl],[-11,.56,2.29,2.9,silver],[-21,1,1,1.2,silver]])
 glass(k,7,3.09,12.1,2.96,2.68)
 for(let s of signs){
  wing(k,s,7,2,.65,23.5,12.5,5.7,5.4,stripe)
  wing(k,s,-14,1,1.5,10,8.1,4,4,stripe,true)
  let z=s*10
  k.hull([[11,0,2.32,2.26],[9,0,2.61,2.7,stripe],[5,0,2.65,2.66,alloy],[-3,.12,2.22,2.32,silver],[-9,.1,.38,.36,blue]],z)
  k.tube(ink,11,0,z,2.45,1.3,'x');k.tube(silver,12.3,0,z,1.35,2,'x',.37)
  let a=new Kit()
  for(let j=0;j<4;j++){const u=j*Math.PI/2
   for(let [r,l,col] of [[4.3,6.71,ink],[7.7,1,gold]])a.box(col,0,Math.cos(u)*r,Math.sin(u)*r,.32,l,.99,0,u)
  }
  node(g,a.mesh(),12,0,z,'prop')
  for(let j=0;j<3;j++)rack(g,.5-j*.65,-.7,(15+j*2.6)*s,6.8,.76,stripe)
  for(let j=0;j<5;j++)k.box(ink,6-j*.7,1.18,s*12.2,.37,.92,.51)
  k.bar(blue,[-5,3.42,s*.95],[-16,2.84,s*.66],.15)
  k.bar(blue,[-5,2.15,s*2.68],[-17,1.95,s*1.38],.21)
  k.bar(white,[8,-.71,2.9*s],[13,-.22,2.85*s],.46)
  for(let j=0;j<3;j++)k.tube(ink,6-j,2.5,z,.27,1.35,'z')
  k.bar(stripe,[-7,1.6,s*2.77],[-9,-1.2,s*2.59],1.23)
 }
 fin(k,0,-17,1.45,0,8.4,stripe)
}
function heli(k,g){
 const pine=0x427d73,light=0xaed0ab,coral=0xff8828
 k.hull([[15,-2.1,1.1,1.4],[12,-1.4,2.65,2.46,pine],[8,-1,3.71,3.58,light],
 [3,0,4.23,4.62,pine],[-4,.46,4,4.3,pine],[-9,1,2.67,2.6,light],[-23,2,1,1.07,pine],[-28,2,.66,.73,light]])
 glass(k,8.1,1.63,11,3.24,3.32);glass(k,3.9,3.37,7,3.39,2.61)
 k.tube(blue,-1,6,0,.82,6);k.tube(steel,-1,7.7,0,1.91,.76)
 k.tube(ink,-1,9,0,1.21,.7)
 k.tube(ink,13,-4.6,0,1.6,2.51);k.tube(blue,16,-5,0,.47,7,'x')
 fin(k,0,-25,2,0,6.2,coral)
 for(let s of signs){
  k.box(pine,-3,3.26,4*s,9,3.6,3.8)
  k.tube(ink,-7.9,3.59,4*s,1.61,1.76,'x')
  k.tube(steel,1.87,3.37,4*s,1.6,1.5,'x');k.tube(ink,2.68,3.37,4*s,1.19,.2,'x')
  wing(k,s,3,3,.1,10,7,4,3,coral)
  k.tube(blue,0,-1.51,8*s,2.2,8,'x')
  k.tube(silver,4,-1.51,8*s,2.12,.5,'x')
  for(let j=0;j<7;j++)k.tube(ink,4.33,-1.51+1.28*Math.sin(j*1.047),8*s+(j===6?0:1.28*Math.cos(j*1.047)),.46,.25,'x')
  rack(g,-1,-1,12*s,8,.76,coral)
  k.bar(silver,[-1,7.6,1.45*s],[1.44,4.7,s*2.8],.21)
  k.bar(ink,[12,-1,3*s],[3,-1,4.32*s],.16)
  k.bar(ink,[1.4,-1,4*s],[-1.4,-3.8,s*3.81],.16)
  k.bar(ink,[-12,3.49,1.24*s],[-21,3.14,.83*s],.18)
  k.box(coral,-4.7,4.15,5.91*s,2.41,.53,.18)
  wing(k,s,-20,.8,2,6,4,2,2,coral,true)
  k.bar(ink,[6,-2,s*2],[6,-6,s*5],.6)
  k.tube(ink,6,-6,5*s,1.51,1.05,'z');k.tube(steel,6,-6,5.6*s,.61,.29,'z')
  for(let j=0;j<4;j++)k.box(ink,-j-2,5.11,4*s,.56,.15,2.48)
 }
 for(let j=0;j<2;j++)k.tube(coral,-17-j*2,1.6,0,1.83-j*.13,.91,'x')
 const blades=new Kit(),tail=new Kit()
 for(let j=0;j<4;j++){
  let a=j*Math.PI/2
  for(let [r,l,col] of [[12.3,21,blue],[23,1.3,gold],[2,4,steel]])blades.box(col,r*Math.cos(a),0,-r*Math.sin(a),l,.29,1.22,0,0,a)
  tail.box(j%2?coral:ink,2.7*Math.cos(a),2.7*Math.sin(a),0,5,.67,.24,a)
 }
 node(g,blades.mesh(),-1,8.52,0,'rotor')
 node(g,tail.mesh(),-26,4,-1.26,'tail')
}
const models=[]
export function aircraft(type){
 if(!models[type]){
  const k=new Kit(),g=new T.Group()
  ;[prop,heli,jet,jet][type](k,g,type===3)
  node(g,k.mesh(enamel),0,0,0,'frame')
  models[type]=g
 }
 return models[type].clone()
}
export function spin(g,t,high=false,reload=0){
 for(let a of g.children){
  if(a.name==='store'){
   const u=Raid.clamp(1-reload/.52,0,1)
   const gap=u>.74?.07*(1-((u-.74)/.26)**2.2):.07+.93*((.74-u)/.74)**2
   a.visible=u>0
   a.position.y=a.userData.mount-gap*3.5
   a.scale.setScalar(Math.min(1,2.5*u))
  }
  if(a.name==='prop')a.rotation.x=t*29
  if(a.name==='rotor')a.rotation.y=t*16
  if(a.name==='tail')a.rotation.z=t*26
  if(a.name==='burn')a.scale.x=(high?3:1)+Math.sin(t*35)*.24
 }
}
