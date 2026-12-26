import * as T from 'three/webgpu'
import {Kit,signs,node,ink,blue,steel,silver,white,orange,gold,cold,red} from './forge.js'
const brick=0xbc4e36,roof=0x4c7f91,cement=0xc5c4ac,light=0xf3dbac,glass=0x294961,coal=0x30313c,olive=0x718576
const mem=new Map()
function keep(key,fn){
 if(!mem.has(key))mem.set(key,fn())
 return mem.get(key).clone()
}
export function structure(b,index){
 const {kind,w,h:d,tint}=b
 return keep([kind,tint,index].join(),()=>{
 const k=new Kit(),g=new T.Group(),r=Raid.rand(tint+83),snow=index===2,desert=index===1
 const metal=snow?0xd9eaf1:desert?0xba8062:roof
 const box=k.box.bind(k),tube=k.tube.bind(k),bar=k.bar.bind(k)
 const slab=(col,y,w1=w,d1=d,h=1)=>box(col,0,y,0,w1,h,d1)
 const column=(x,z,h,col)=>box(col,x,h/2,z,2,h,2)
 const pane=(x,y,z)=>{box(glass,x,y,z,6,5,1);box(0x7ba7b0,x,y+1,z+.54,5,1.4,.6)}
 const vent=(x,y,z)=>{
  box(steel,x,y+2,z,11,4,9);box(silver,x,y+4,z,11.5,1,9.5)
  tube(ink,x,y+4.6,z,3.7,.55);tube(blue,x,y+5,z,2.42,.5)
  box(steel,x,y+5.31,z,7,.2,.5)
 }
 if(kind!=='tree')slab(blue,.6,w+2,d+2,1.4)
 switch(kind){
 case 'tree':{
  let H=16+tint*3
  tube(0x644439,0,H/2,0,2.6,H,'y',1,6)
  if(snow){
   for(let i=0;i<3;i++){
    tube(0x244960,0,H*.44+7*i,0,12-i*2.3,17,'y',.5,7)
    tube(0xe0eff5,0,H*.44+7*i+3,0,11-i*2.3,13,'y',.5,7)
   }
  }else if(desert){
   for(let j=0;j<4;j++){
    k.lump([0xa85335,0xcf7743,0xe7a45f,0xe59b52][j],0,4+j*5,0,14-j*2,8,11-j*1.7)
   }
  }else{
   for(let i=0;i<5;i++){
    let x=Math.cos(i*2.51)*6,z=Math.sin(i*2.51)*6
    k.lump(0x185044,x,H-6,z,9,9,8)
    k.lump([0x428d43,0x68ac45,0x329253][i%3],x-1,H-2,z,8,8,7.6)
   }
   k.lump(0x91bd4a,0,H+4,0,9,8,8)
  }
  break
 }
 case 'house':{
  const h=12+tint*3,col=snow?white:[brick,roof,0xe39145,0x4a9981][tint]
  slab(desert?0xeec190:light,h/2,w,d,h)
  for(let a of signs){
   box(col,0,h+4,a*d/4,w+4,2,d*.64,0,a*.49)
   for(let i=-2;i<=2;i++)box(snow?silver:0x70382c,i*8,h+4.68,a*d/4,1,.98,d*.63,0,a*.49)
   k.face(cement,[a*w/2,h,-d/2],[a*w/2,h,d/2],[a*w/2,h+9,0])
   for(let u of [8,16])pane(u*a,h-5,d/2)
  }
  box(col,0,h+8.8,0,w+5,2,2)
  box(blue,-9,h+9,-5,5,10,4);box(brick,-9,h+14,-5,6,2,5)
  box(blue,0,5,d/2,6,10,1)
  break
 }
 case 'block':{
  const h=25+10*tint
  slab(cement,h*.5,w,d,h)
  for(let y=8;y<h;y+=10){
   for(let a of signs){
    box(glass,0,y,a*d/2,w-5,5,1)
    box(glass,a*w/2,y,0,1,5,d-6)
    for(let j=-2;j<=2;j++){
     box(r()<.2?gold:0x62a2be,j*8,y+1,a*(d/2+.6),5,2,.4)
     box(silver,a*(w/2+.58),y,j*7,.5,5,1.2)
    }
   }
   slab(silver,y+3,w+2,d+2)
  }
  slab(steel,h,w+2,d+2,2);slab(snow?white:silver,h+1.2,w-4,d-4)
  for(let i of signs)vent(i*9,h+2,6)
  box(metal,-6,h+6,-10,24,9,11);column(12,-13,h+15,blue);box(red,12,h+16,-13,2.6,2.3,2.6)
  break
 }
 case 'hangar':{
  slab(steel,10,w,d,20)
  for(let s of signs){
   box(metal,0,24,d*s/4,w+3,3,d*.56,0,s*.31)
   for(let i=-3;i<=3;i++){
    box(blue,i*11,25.7,d*s/4,1.2,1,d*.57,0,s*.31)
    if(Math.abs(i)<3)box(glass,i*11+4,25.6,d*s/4,6,1,9,0,s*.31)
   }
   k.face(silver,[s*w/2,20,-d/2],[s*w/2,20,d/2],[s*w/2,28,0])
   column(s*35,26,20,cement)
  }
  box(ink,0,9,27,51,18,2)
  for(let j=0;j<5;j++)box(0x617281,0,17-2*j,28.2,49,1.6,.55)
  for(let s of signs)box(gold,28*s,11,27,3,15,2)
  slab(silver,28.42,w+4,3)
  break
 }
 case 'oil':
  tube(blue,0,3,0,15,5);tube(brick,0,15,0,14,22)
  for(let y of [10,19])tube(white,0,y,0,14.25,3)
  tube(silver,0,26,0,14.6,1.6);tube(orange,0,27,0,12,.85)
  tube(blue,5,28,-4,3,2)
  for(let i=0;i<=26;i+=3)box(ink,-6,i,12.85,4.2,.75,.75)
  for(let x of [-8,-4])box(steel,x,14,12.88,.8,28,1.2)
  break
 case 'wall':
  slab(0x9b9f98,7,w,d,14)
  for(let j=-2;j<=2;j++){
   box(blue,0,14,11*j,17,1,10);box(gold,0,14.75,11*j,16,1,4,0,0,.16)
  }break
 case 'crate':
  slab([0xd46632,0x397a85,0x43609c,0xdba830][tint],7,w,d,14)
  for(let i=-4;i<=4;i++){box(blue,i*3,7,7.6,.7,12,.6);box(cement,i*3,14,0,.45,.35,13)}
  break
 case 'tower':
  slab(blue,3,w,d,6)
  for(let j=0;j<6;j++){
   let a=8-j,b=a-1,y=6+j*9,col=j%2?white:red
   for(let s of signs){
    for(let u of signs)bar(col,[a*s,y,a*u],[b*s,y+9,b*u],1.62)
    bar(col,[-a,y,a*s],[b,y+9,b*s],1);bar(col,[a,y,a*s],[-b,y+9,b*s],1)
   }
   slab(col,y,b*2+2,b*2+2)
  }
  column(0,0,69,blue);box(orange,0,69,0,3,3,3);break
 case 'crane':
  for(let a of signs){
   for(let b of signs)column(a*17,b*11,36,gold)
   bar(orange,[a*17,3,-11],[a*17,24,11],2)
  }
  slab(blue,35,43,29,5);slab(gold,38,47,31,3)
  box(orange,-7,51,0,6,26,6);box(gold,5,43,0,77,5,7)
  for(let x of [-31,21,42])bar(ink,[-7,64,0],[x,44,0],.94)
  box(blue,-21,44,0,16,10,12);box(glass,3,38,7,10,8,7);box(white,3,42,7,10,1,8)
  for(let x of [34,38])box(ink,x,30,0,.94,26,.94)
  box(orange,36,17,0,9,4,5);break
 case 'refinery':
  slab(blue,6,w,d,12)
  for(let a of signs){
   for(let j=0;j<6;j++)tube(j%2?brick:cement,14*a,16+8*j,-5,10-j*.6,8)
   tube(ink,14*a,60.4,-5,5,.9);box(gold,14*a,17,13,7,12,7)
   bar(orange,[-13,21,13],[13,21,13],3)
   for(let y of [24,41])box(steel,0,y,-5,47,2,17)
  }break
 case 'relay':slab(metal,10,w,d,20);tube(blue,0,21,0,18,6);k.lump(white,0,28,0,18,18,18);slab(cold,15,w+1,d+1,2);break
 case 'radar':{
  slab(brick,9,w,d,18);slab(white,17.6,w+2,d+2,3)
  for(let x of [-20,-10,0,10,20])pane(x,9,d/2)
  tube(ink,0,22,0,17,6);tube(silver,0,28,0,8,9)
  const dish=new Kit()
  for(let i=0;i<12;i++){
   let f=j=>[16*Math.cos(j*Math.PI/6),16*Math.sin(j*Math.PI/6)+5,Math.sin(j*Math.PI/6)*-10+8]
   dish.tri(i%2?white:silver,[0,3,0],f(i),f(i+1))
   dish.bar(blue,f(i),f(i+1),1)
   if(i%3===0)dish.bar(steel,f(i),[0,14,19],1)
  }
  dish.box(red,0,14,19,4,4,4);node(g,dish.mesh(),0,39,0,'dish');break
 }
 }
 node(g,k.mesh())
 return g
 })
}
export function ruin(b){
 const tree=b.kind==='tree'
 return keep('ruin'+b.kind+b.tint,()=>{
  let k=new Kit(),r=Raid.rand(723+b.tint)
  const w=b.w,d=b.h
  k.box(0x403737,0,.61,0,w,1,d)
  if(!tree)for(let s of signs){
   k.box(0x66564b,s*w*.47,2,0,2.7,4,d)
   k.box(0x564842,0,2,s*d*.44,w,4,3)
  }
  for(let i=0;i<(tree?4:38);i++){
   let size=(tree?2:3)+r()*3
   k.box([coal,steel,0x73554b,0x393844,0x975a39][i%5],(r()-.5)*w,size*.53,(r()-.5)*d,size*1.4,size,size*.73,r(),r(),r()*3)
  }
  return k.mesh()
 })
}
export function vehicle(kind){
 return keep('v'+kind,()=>{
 const k=new Kit(),g=new T.Group(),box=k.box.bind(k),tube=k.tube.bind(k)
 if(kind==='truck'||kind==='truck2'){
  const green=0x16b8a5
  box(ink,0,4,0,36,5,17)
  box(green,11,10,0,12,10,17)
  box(glass,12,13,0,9,4,17.6);box(white,11,16,0,12,2,18)
  for(let s of signs){
   box(0xffeaa6,17.3,9,s*5,2,2,5)
   for(let x of [-13,-6,11]){tube(ink,x,4,s*9,4,3,'z');tube(steel,x,4,s*10.7,2,.52,'z')}
  }
  box(kind==='truck'?white:0x499fa1,-7,11,0,21,13,18)
  if(kind==='truck'){
   box(green,-7,18,0,5,1,15);box(green,-7,18,0,15,1,5)
   for(let s of signs){box(green,-7,11,9*s,14,3,1);box(green,-7,11,9*s,4,10,1)}
  }else for(let x=-15;x<4;x+=5)box(blue,x,17,0,1,2,19)
 }else if(kind==='drone'){
  k.lump(ink,0,1,0,9,6,7);box(red,1,4,0,9,3,10);box(gold,7,1,0,3,3,5)
  for(let a of signs)for(let b of signs){
   k.bar(ink,[0,1,0],[a*10,2,b*10],2)
   tube(red,a*10,3,b*10,4,3);tube(ink,a*10,5,b*10,3,1)
   const rot=new Kit();rot.box(blue,0,0,0,11,.7,1.5);node(g,rot.mesh(),a*10,5,b*10,'rotor')
  }
 }else{
  const boss=kind==='boss'
  if(kind==='boat'){
   k.hull([[26,0,0,2],[10,0,9,4,steel],[-23,0,9,4,blue]])
   box(silver,-8,8,0,12,10,13);box(glass,-8,12,0,13,3,14)
   box(ink,-10,17,0,1,13,1);box(cold,-10,22,0,7,1,1)
  }else{
   for(let s of signs){
    box(ink,0,4,s*9,30,8,6)
    for(let j=-3;j<=3;j++){tube(blue,j*4,4,s*12,2.34,1,'z');box(steel,j*4,8,s*9,1,1,6)}
   }
   box(0x973e38,0,8,0,26,7,16)
   box(orange,8,11,0,6,2,14)
  }
  const x=kind==='boat'?11:0
  tube(blue,x,11,0,8,5)
  box(red,x,15,0,13,6,14);box(orange,x,18,0,12,1.55,12)
  box(glass,x+6.8,16,0,1.5,3,10)
  if(kind==='sam'){
   for(let s of signs){box(blue,0,19,4*s,26,6,7,.21);tube(white,13,22,4*s,2.5,4,'x',.3)}
  }else for(let s of (kind==='flak'||boss?signs:[0])){
   k.bar(ink,[x,15,s*3.6],[x+22,20,s*3.6],3.2)
   box(steel,x+20,20,s*3.6,5,4,4,.21)
  }
  if(boss){
   for(let s of signs){box(blue,-7,14,s*11,10,9,5);for(let j=-1;j<=1;j++)tube(gold,-7+j*3,19,s*11,1.23,1)}
   g.scale.setScalar(2.28)
  }
 }
 node(g,k.mesh())
 return g
 })
}
