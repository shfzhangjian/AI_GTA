import {kit,basin} from './port-kit.js'
import {smooth} from './flight.mjs'
const {sin,cos,PI,min,max,abs,hypot}=Math
const amber=0xff9f37,ivory=0xffebb4,red=0xef4526,blue=0x60cfff,teal=0x36ffdc,
 steel=0x627689,pale=0xd4dce1,dark=0x183342,pink=0xff398f,bronze=0x9f4630
const colours=[0x426c84,0x63758b,0x486881,0x326993,0x648c9b,0x8e9696]
const lamps=[blue,ivory,pink,teal,amber,0x6e70ff]
export const isBasin=place=>place==='chongqing'||place==='hongkong'
export const isNew=place=>isBasin(place)||place==='shenzhen'

// All components are 3D and local to this route. Bounds enter the same proximity
// and contact tests as the original high rises and traffic.
export function createPort(scene,place,weather){
 const cq=place==='chongqing',hk=place==='hongkong',sz=place==='shenzhen'
 const A=kit(scene,weather,cq?3176:hk?2801:7309)
 const {block:B,rod:R,face:F,ring,tower:T,loft,label,rng:r,night,gold}=A
 const hulls=[],spans=[],moving=[]
 const decks=[]
 const square=(x,y,s,w,h,d,tag='楼宇',bridge=false)=>{
   ;(bridge?spans:hulls).push([x,y,s,w/2,h/2,d/2,tag])
 }
 function floor(x,s,w,d,h,c=steel){
  B(x,h*.5,s,w,h,d,c)
  B(x,h,s,w+.45,.24,d+.45,pale)
  B(x,h-.46,s,w+.5,.09,d+.5,ivory,2)
 }
 function apartment(x,s,w,d,h,y=0,type=2){
  const col=colours[Math.floor(r()*colours.length)],light=lamps[Math.floor(r()*6)]
  T(x,y,s,w,h,d,col,type)
  const fine=w>18&&d>12
  const c=r()<.5?steel:dark
  for(let i=0;i<4;i++){
   const e=x+(i%2-.5)*w,z=s+(Math.floor(i*.5)-.5)*d
   B(e,y+h*.5,z,.75,h+.9,.75,c)
   if(fine&&r()>.44)B(e,y+h*.6,z-.38,.17,h*.793,.15,light,2)
  }
  B(x,y+h,s,w+.6,.83,d+.5,steel)
  B(x,y+h+1.7,s,w*.59,3,d*.78,dark)
  B(x,y+h-1.2,s,w+.82,.35,d+.8,light,2)
  for(let j=y+7;j<y+h-3;j+=type===2?6.1:15)B(x,j,s,w+.29,.22,d+.46,c)
  if(abs(x)<128)square(x,y+h*.5,s,w+.5,h+2,d+.5)
 }
 function road(x,z,y,w,d,tint=amber,thick=2.3){
  B(x,y+thick*.5,z,w,thick,d,0x778287)
  B(x,y+thick+.04,z,w,.1,d,0x374553)
  for(const u of [-1,1]){
   const s=z+u*d*.5
   B(x,y+.38,s,w,.6,.28,dark)
   B(x,y+.75,s,w,.1,.32,tint,1)
   B(x,y+thick-.07,s,w,.46,.47,steel)
   for(let j=0;j<3;j++)B(x,y+thick+.22+j*.32,s,w,.055,.11,pale)
   for(let j=x-w/2;j<x+w/2;j+=3.4)B(j,y+thick+.5,s,.076,1.08,.096,steel)
   for(let j=x-w/2;j<x+w/2;j+=22){
    B(j,y+thick+2.58,s,.092,5.26,.092,steel)
    B(j,y+thick+5.2,s-u*.89,.12,.17,1.88,steel)
    B(j,y+thick+5.1,s-u*1.48,.25,.1,.87,ivory,1)
   }
  }
  for(let j=-2;j<=2;j++)B(x,y-.07,z+d*j*.19,w,.36,.45,dark)
  for(let j=x-w/2;j<x+w/2;j+=4.2){
   B(j,y-.05,z,.37,.23,d-.2,steel)
   B(j,y-.18,z,.15,.068,d*.45,ivory,1)
   B(j,y+thick+.107,z,2.5,.04,.11,pale)
  }
  square(x,y+thick*.5,z,w,thick+.58,d+.33,'高架桥',true)
  decks.push([x,z,y+thick+.14,w,d])
 }
 function pier(x,s,y,d){
  B(x,y*.47,s,2.4,y*.96,d,steel)
  B(x,1.24,s,3.7,2.58,d+1.2,dark)
  for(const a of [-1,1]){
   R([x,y-6,s],[x+a*4.6,y,s],1.66,steel,0,d*.71)
   B(x+a*1.24,y*.49,s,.11,y*.86,.35,ivory,2)
  }
  square(x,y*.49,s,2.6,y,d,'桥墩',true)
 }
 function link(s,y,w,c,high=4.6){
  // Enclosed pedestrian skyways with glass, steel cross-bracing and strip lights.
  const x=s<5300?-68:s<5400?-38:0
  for(const q of [y,y+high]){
   B(x,q,s,w,.5,6.6,steel);B(x,q,s-3.38,w,.14,.14,c,1)
  }
  for(let j=-w*.5;j<w*.5-1;j+=4){
   const X=x+j
   B(X,y+.5*high,s-3,.23,high,.22,pale)
   R([X,y,s-3.12],[X+4,y+high,s-3.12],.21,pale)
   B(X+2,y+high-.36,s,3.54,.09,1.17,ivory,2)
   B(X+2,y+.68,s,4.1,1.26,6.06,dark)
   B(X+2,y+high*.6,s+3.1,4.01,high*.66,.11,0x27718b,2)
  }
  square(x,y+high*.5,s,w,high+.63,6.85,'空中连廊',true)
 }
 function lightRibbon(x,y,s,w,d,col,l=1){
  B(x,y,s,w,.23,d,col,l)
 }
 function portLine(){
  // Four layers of reclaimed waterfront. Leave the centre open for the sea exit.
  for(let side of [-1,1]){
   for(let i=0;i<3;i++){
    let x=side*(cq?94:146)
    for(let j=0;j<14;j++){
     const w=15+r()*15,d=10+r()*11,H=19+r()*42+i*(16+26*r())
     const s=5881+i*27+6*r()
     floor(x,s,w+4,d+3,4,0x555c64);apartment(x,s,w,d,H,4,j%3)
     x+=side*(w+5)
    }
   }
   // A breakwater gives scale at the edge of the water.
   floor(side*238,5889,476,14,2.23,0x596777)
   square(side*238,1.22,5889,476,2.46,14,'岸堤')
   for(let j=1;j<155;j++){
    const x=j*3*side
    B(x,1.53,5881.9,.37,1.69,.38,dark)
    if(j%3===1)B(x,2.28,5881.79,2.41,.15,.25,ivory,1)
   }
  }
 }
 // A composite cast-steel cable-stayed bridge, with its truss and parallel decks.
 function cable(s,y){
  const paint=0xbb3b21,lamp=0xff6025
  road(0,s,y,410,11,lamp,3.3)
  for(const z of [s-5.78,s+5.78]){
   for(let j=-35;j<35;j++){
    R([j*5,y+.29,z],[(j+1)*5,y+3.23,z],.34,paint)
    R([j*5,y+3.23,z],[(j+1)*5,y+.29,z],.25,paint)
   }
   for(const h of [y+.12,y+3.1]){
    B(0,h,z,405,.56,.51,paint);B(0,h,z-.31,405,.096,.12,lamp,1)
   }
   for(const px of [-64,93]){
    const H=px<0?104:77
    for(const a of [-1,1]){
     const b=[px+a*1.75,.25,z],k=[px+a*10,y+21,z],top=[px+a*1.37,H,z]
     R(b,k,3.95,paint,0,3.52);R(k,top,3.52,paint,0,3.52)
     for(const [p,q] of [[b,k],[k,top]])R([p[0],p[1],z-1.81],[q[0],q[1],z-1.81],.25,lamp,1)
     for(let j=0;j<14;j++){
      const end=[px+a*(14+j*4.75),y+3.5,z]
      const from=[px+a*(4.66-.24*j),H-1.7-(13-j)*1.7,z]
      R(from,end,.13,j%4?0xffb18a:ivory,2)
     }
    }
    B(px,H,z,6,3.1,3.9,paint);B(px,H+1.58,z,5,.35,3.8,red,1)
    B(px,2.72,z,14,5.46,9,0x3b3a36)
    square(px,H*.5,z,19,H,5,'索塔',true)
   }
  }
  for(const x of [-15.6,12.9]){
   pier(x,s,y,6.56)
   B(x,y-.67,s-5.77,2.5,1.85,.39,paint)
   for(const z of [s-4,s+4])R([x,.8,z],[x,y,z],.33,lamp,1)
  }
 }
 function chongqing(){
  // Real aperture through the station, with a cantilevered residential block above it.
  const s=5520,x=-33
  floor(0,5499,942,78,1.25)
  // Stacked slip roads climb away from the central double deck.
  for(const side of [-1,1]){
   const ramp=(i,lane)=>[side*(65+cos(i*.128)*(24+lane)),7+i*.614,5502+sin(i*.128)*(24+lane)]
   for(let i=0;i<42;i++){
     F(ramp(i,-4),ramp(i,4),ramp(i+1,4),ramp(i+1,-4),0x344657)
     for(let j of [-3.92,3.92]){
       const a=ramp(i,j),b=ramp(i+1,j)
       R(a,b,.59,steel);R([a[0],a[1]+.25,a[2]],[b[0],b[1]+.25,b[2]],.078,amber,1)
     }
     if(i%5===0){const [x,y,z]=ramp(i,0);pier(x,z,y,2.1)}
   }
  }
  road(0,5481,31.1,227,8.1,amber,2.19)
  road(0,5482,12.2,218,14,blue)
  for(const h of [12,31])for(const X of [-62,-14,25,68])pier(X,5482,h,5.5)
  for(const d of [-1,1]){
   const X=d<0?-52:53
   for(let j=0;j<6;j++){
    const z=5467+j*12.5
    B(X,20,z,11,1.46,12.6,0x94a0a6)
    B(X,20.49,z,10,.77,12.6,dark)
    for(const a of [-1,1])B(X+a*5.24,21,z,.22,.59,12.58,amber,2)
    if(j%2===0)pier(X,z,20,3.9)
   }
  }
  const level=39.6
  T(x,0,s,39,level-1,25,0x89817c,2)
  square(x,19,s,39,38,25,'轻轨站')
  for(const z of [s-10,s+10]){
   T(x,level,z,39,8,5,0x758797,1)
   square(x,level+4,z,39,8,5,'轻轨站')
  }
  T(x,level+8,s,39,71,25,0x978e79,2)
  square(x,level+45,s,39,76,25,'轻轨站')
  for(let i=0;i<20;i++){
   B(x,level+9+i*3.48,s,39.6,.36,25.6,0x938577)
   for(let j=0;j<4;j++)B(x+j*9-13,level+10+i*3.48,s-13.04,5.1,.44,1.36,steel)
  }
  for(let i=0;i<6;i++)B(x-18.86+i*7.55,80,s-12.7,.45,72,.54,0xc1ac81)
  B(x,level+7.66,s,40,.81,26.3,0xb5aca3)
  for(let j=-1;j<=1;j++)B(x,level+7.2,s+j*4,39,.14,.64,ivory,1)
  label(x,level+5.1,s-12.61,22,3.7,'李子坝   LIZIBA','#003f45','#fff4d0')
  label(x+19.67,level+10.25,s,14,2.38,'重庆轨道交通  2','#185851','#fff7da',PI*.5)
  for(const X of [-86,-9,23,61,104])pier(X,s,level,3.4)
  B(0,level+.05,s,352,1.29,1.13,pale)
  B(0,level-.64,s,352,.19,1.51,teal,1)
  B(0,level-.94,s,352,.41,4.9,steel)
  square(0,level+.64,s,352,3.8,4.9,'单轨梁',true)
  const train=kit(scene,weather,4)
  const C=train.block
  for(let j=0;j<6;j++){
   const X=11.45*j
   C(X,level+2.48,s,11.27,3.6,3.18,0xe2e3dc)
   C(X,level+4.34,s,10.35,.34,2.57,steel)
   C(X,level+2.91,s,11.31,1.48,3.26,0x112c3d)
   C(X,level+1.59,s,11.33,.88,3.29,0x16aa91)
   C(X,level+1.22,s,11.33,.14,3.31,teal,2)
   for(let i=-4;i<=4;i++){
    C(X+i*1.18,level+2.86,s-1.637,1.045,1.12,.026,0xa1caca,2)
    C(X+i*1.18,level+3.36,s-1.65,.95,.09,.026,ivory,1)
    if(i%3===0)C(X+i*1.18,level+2.23,s-1.67,.12,2.75,.081,dark)
   }
   for(let side of [-1,1]){
    C(X+side*3.46,level+.428,s,2.92,.67,2.38,dark)
    C(X+side*3.43,level+3.95,s-1.63,2.5,.09,.09,ivory,2)
    if(!j)C(X-5.69,level+1.66,s+side*.94,.22,.34,.48,ivory,1)
   }
  }
  const cars=train.finish();cars.name='Line 2 · monorail'
  // The cars travel from right to left into the hollow shell on each run.
  moving.push((s,t)=>{cars.position.x=36-17-.39*(s-5504)+.4*sin(t)})
  // Lit timber galleries on the stepped riverside.
  for(let side of [-1,1]){
   const n=side<0?13:8
   for(let j=0;j<n;j++){
    const z=5546+j*17,X=side*(39+j*1.14)
    const count=2+Math.floor(2*r())+(j>1&&j<7?2:0)
    floor(X+side*65,z,130,17.13,2.8,0x6e5942)
    for(let k=0;k<count;k++){
     const y=3.1+k*5.25,x=X+side*(6.1+k*2.36)
     T(x,y,z,12,4.96,16.3,0xbf7836,2)
     B(x-side*5,y+.3,z,4.9,.5,16.52,0x8d411c)
     for(let l=-3;l<=3;l++){
      B(x-side*6.15,y+2.32,z+l*2.21,.31,4.61,.25,bronze)
      B(x-side*6.19,y+2.65,z+l*2.21+.86,.17,1.86,1.3,l%3?amber:ivory,2)
      B(x-side*7.25,y+1,z+l*2.19,.15,1.73,.17,red)
     }
     B(x-side*7.23,y+1.77,z,.17,.12,16.91,amber,1)
     for(let l=0;l<4;l++){
      B(x,y+4.37+l*.25,z,16.98-l*1.48,.28,17.18-l*.37,0x513627)
      if(!l)B(x,y+4.19,z,17.11,.12,17.33,amber,1)
     }
     for(let a of [-1,1])R([x-side*8.5,y+4.32,z+a*6],[x-side*8.65,y+5.33,z+a*9],.186,amber,1)
    }
    apartment(X+side*39,z,21,14.1,39+68*r(),3)
   }
  }
  cable(5652,14.23)
  road(0,5831,16.85,248,9,amber)
  for(const x of [-12,11,65,-65])pier(x,5831,16.85,4.39)
  // Raffles-inspired sky conservatory, supported by narrow concrete fins.
  for(let j=0;j<4;j++){
   const X=25+j*25
   T(X,0,5858,17,116,19,0x627686,j%2)
   for(let a of [-1,1])B(X+a*8.37,61,5848,.63,122,.62,ivory,2)
   square(X,58,5858,17,116,19)
  }
  T(62,108,5858,118,9.4,24,0x538395)
  for(let j=0;j<22;j++)B(6+j*5.35,112.4,5858,.39,10,24.51,amber,2)
 }
 function hongkong(){
  // Framed view from the ferry pier, opening out beyond the last street.
  for(const a of [-1,1]){
   const x=a<0?-42:54
   floor(x,5499,59,78,3.6)
   for(let j=0;j<3;j++)apartment(x+a*(j%2)*6,5473+24*j,26,20,76-16*j+25*r(),3.6,j)
   for(let j=0;j<6;j++){
    B(x-a*28,4,5465+j*12,2.85,1.4,3.7,steel)
    B(x-a*29.48,4.1,5465+j*12,.12,.17,3.7,blue,1)
   }
  }
  link(5501,44.75,87,teal)
  // Bank of China-inspired prismatic setbacks with luminous diagonal braces.
  const x=-93,z=5851
  floor(x,z,58,57,5)
  for(const [a,b,H] of [[-1,-1,105],[1,-1,144],[-1,1,182],[1,1,214]]){
   const X=x+a*10,Z=z+b*10
   T(X,4,Z,20,H,20,0x243f76)
   for(let side of [-1,1]){
    B(X+side*10,H*.5+4,Z-10,.51,H,.51,0xceeeff,1)
    for(let j=4;j<H-10;j+=31){
     const y=min(H+4,j+31)
     R([X+side*10,j,Z-10.23],[X-side*10,y,Z-10.23],.43,0xbdddff,1)
     R([X+10.21,j,Z+side*10],[X+10.21,y,Z-side*10],.43,0xccecff,1)
    }
   }
  }
  for(const a of [0,1])B(x+3+a*10,226,z+7,.94,37-a*6,.94,ivory,2)
  // IFC, fluted edges and several successively recessed crowns.
  for(const [X,Z,scale] of [[87,5852,1],[157,5876,.56],[-205,5862,.66]]){
   floor(X,Z,50,46,4)
   const sections=[[4,39],[58,40],[143,33],[166,27],[174,23],[180,19]]
   const rings=sections.map(([y,w])=>ring(X,y*scale,Z,w*scale,w*scale,16,PI/16))
   loft(rings,0x346287)
   for(let j=0;j<16;j++){
    for(let k=1;k<rings.length;k++)R(rings[k-1][j],rings[k][j],j%2?.46:.26,j%2?blue:pale,j%2?2:0)
    const u=rings.at(-1)[j]
    R(u,[u[0],u[1]+(j%2?8:4),u[2]],.47,0xb3f6ff,1)
   }
  }
  // Victoria Harbour observation wheel and the neon promenade.
  const X=39,Z=5852
  floor(X,Z,39,24,2)
  const pt=(j,r=18.5,d=0)=>[X+r*cos(j*PI/24),23+r*sin(j*PI/24),Z+d]
  for(let j=0;j<48;j++){
   for(const a of [-1,1])R(pt(j,18.5,a*1.44),pt(j+1,18.5,a*1.44),.38,red,1)
   R(pt(j),pt(j,1.33),.084,j%4?red:ivory,2)
   if(!(j%2)){const [x,y,s]=pt(j);B(x,y-1,s,1.56,2,3.43,dark);B(x,y-.66,s,1.57,.67,3.5,pink,1)}
  }
  for(const a of [-1,1])R([X,23,Z],[X+a*7,1,Z-3.6],1.23,pale)
  for(const a of [-1,1]){
   floor(225*a,5669,135,410,3.65)
   for(let j=0;j<14;j++)apartment((190+52*r())*a,5473+30*j,28,21,34+r()*120,3.6,j%3)
  }
  // Twin piers and a slim approach over the inner basin.
  road(0,5627,18.54,329,6.42,blue,1.29)
  for(const X of [-14,16,-58,69,-102,112])pier(X,5627,18.54,4.74)
  for(const a of [-1,1])for(let j=0;j<6;j++)B(a*(23+j*4),20.31,5623.7,3.6,.19,.17,lamps[j],1)
  label(5,21.24,5623.17,18,3,'維多利亞港   VICTORIA HARBOUR','#07263e','#a8f3ff')
  // Star ferries and red-sailed junks in the channel.
  function vessel(X,Z,scale,junk=false){
   const boat=kit(scene,weather,762)
   const {block:H,rod:L,face:Q}=boat
   for(let k=0;k<4;k++)H(0,1.34+k*.51,0,20+k*2,.52,6.85+k*.48,k===3?ivory:0x174541)
   if(junk){
    for(let j=0;j<3;j++){
     const x=(j-1)*7,h=[13,21,16][j]
     H(x,h*.5+2.8,0,.21,h+.54,.22,0x5d3426)
     for(let i=0;i<8;i++){
      const p=(k,u)=>[x+u*(.67+.44*sin(k*.46))-.24*k,4.5+k*(h-2)/8,.68*sin(k*.32)]
      Q(p(i,-3.3),p(i,2.2),p(i+1,2.2),p(i+1,-3.3),0xff351c)
      L(p(i,-3.34),p(i,2.26),.085,amber,2)
     }
    }
   }else{
    for(let j=0;j<2;j++){
     H(0,3.08+j*2.23,0,24-j*2,.38,8.44,0xe1dcca)
     H(0,4.18+j*2.23,0,22-j*2,2.11,7.74,0x125647)
     for(const v of [-1,1])for(let k=-7;k<=7;k++){
      H(k*1.29,4.36+j*2.23,v*3.88,1.09,1.16,.12,k%4?0xffdc87:0xfaf4e1,2)
      H(k*1.29,4.89+j*2.23,v*3.95,1.11,.12,.1,ivory,1)
     }
    }
    H(0,7.64,0,21,.44,8.6,pale);H(0,8.76,0,3.5,2.52,2.52,dark);H(0,9.9,0,3.57,.27,2.54,red,1)
    H(-6,9.2,0,.116,4,.17,ivory)
   }
   const ship=boat.finish();ship.scale.setScalar(scale);ship.rotation.y=.6
   if(junk){
    const sail=ship.children.find(o=>o.isMesh&&!o.isInstancedMesh)
    if(sail)sail.material.uniforms.dark.value=.44
   }
   moving.push((s,t)=>{ship.position.set(X+36+2.77*sin(t*.32+Z),198+.31*sin(t*1.66+X),-Z+1.21*sin(t*.41+Z));ship.rotation.x=.038*sin(t*1.5+Z);ship.rotation.z=.032*cos(.83*t+X)})
   square(X,scale*5,Z,scale*26,scale*(junk?33:10),scale*19,'渡轮')
  }
  vessel(-23,5697,.91);vessel(30,5741,1.14,true);vessel(-73,5723,.94,true)
  vessel(91,5681,.95);vessel(-42,5797,.95);vessel(113,5576,.71,true)
  // Neon passenger gangway under the observation wheel.
  link(5814,16.98,66,blue,3.22)
  for(const X of [-29,29,-10,9.5])pier(X,5814,17,4.06)
 }
 function shenzhen(){
  // Ping An: eight fluted corner spines and a chamfered, faceted metal crown.
  const X=-70,Z=5617
  const rings=[[0,59],[124,53],[225,43],[252,33],[271,18],[292,4]].map(([h,w])=>ring(X,h,Z,w,w,8,PI/8))
  loft(rings,0x64869c)
  for(let j=0;j<8;j++)for(let k=1;k<rings.length;k++){
   const p=rings[k-1][j],q=rings[k][j]
   R(p,q,k<4?2:1.26,pale)
   R([p[0],p[1],p[2]-.99],[q[0],q[1],q[2]-.99],.36,ivory,1)
   if(k>=3)R(p,rings[k][(j+1)%8],.48,ivory,2)
  }
  square(X,128,Z,50,256,49)
  // Spring bamboo: round lower levels, a narrowing diagonal grid at the crown.
  const bamboo=[]
  for(let j=0;j<=20;j++){
   const w=51+8*sin(PI*j/20)-46*(j/20)**6
   bamboo.push(ring(88,10*j,5652,w,w,24))
  }
  loft(bamboo,0x488586);square(88,93,5652,50,187,50)
  for(let j=0;j<24;j++)for(let k=0;k<20;k++){
   const a=bamboo[k][j]
   R(a,bamboo[k+1][j],.43,pale)
   if(k>=15||k<=4)for(const side of [-1,1])R(a,bamboo[k+1][(j+side+24)%24],.22,teal,1)
  }
  for(const side of [-1,1]){
   for(let j=0;j<4;j++)apartment(side*(137+15*r()),5558+39*j,29,31,56+74*r(),.1,0)
   for(let j=0;j<6;j++){
    const z=5547+j*26
    T(side*32,0,z,20,28+j*2,21,0x467491,1)
    square(side*32,14+j,z,20,28+j*2,21)
    for(let i=0;i<5;i++){
     B(side*32,4+i*4.5,z,21.7,.61,21.87,pale)
     B(side*32,4.4+i*4.5,z,21.81,.19,21.91,teal,1)
     for(let k=0;k<6;k++)B(side*21.63,4.95+i*4.5,z-8.3+k*3.21,1.84,.77+r()*.59,2.9,0x4d7835)
    }
   }
  }
  link(5498,44.4,67,teal)
  link(5595,24.24,58,blue)
  link(5712,8.98,57,teal,3.3)
  for(let j=0;j<15;j++){
   const z=5810+j*4.24,amp=sin(j*PI/14),h=17-amp
   const c=j%3?teal:ivory
   for(let side of [-1,1]){
    const P=[side*(12.51-amp*4.1),0,z],Q=[side*6.2,h,z]
    R(P,Q,.86,pale,0,.57);R([P[0]-side*.55,0,z],[Q[0]-side*.55,h,z],.16,c,1)
    square(P[0]*.69,7.4,z,1.4,15,1,'湾区廊桥',true)
   }
   B(0,h,z,12.91,.78,1.1,steel);B(0,h-.51,z,12.76,.14,.17,c,1)
   square(0,h,z,13,1.27,1.12,'湾区廊桥',true)
  }
 }
 if(!sz)portLine()
 if(cq)chongqing()
 if(hk)hongkong()
 if(sz)shenzhen()
 link(5231,188.8,67,cq?amber:blue,4.05)
 link(5374,102.1,102,cq?ivory:teal,4.64)
 // Cars move in opposite directions across the deck. Each lane is a
 // repeating three-car section, wrapped beyond the visible crossing.
 for(const [x,z,y,w,d] of decks)for(const side of [-1,1]){
   const line=kit(scene,weather,127)
   const lane=z+side*d*.23
   const count=Math.floor((w*.5-27)/14)
   for(let j=-count;j<=count;j++){
    const xx=j*14+((j+30)%3)*1.9
    const colour=[0x487592,0xede9d7,0xad433b,0xcacbc6,0xf8bc32][(j+30)%3+(side+1)]
    line.block(xx,y+.62,lane,4.18,.77,1.83,colour)
    line.block(xx+.22*side,y+1.21,lane,2.61,.63,1.69,dark)
    line.block(xx+.22*side,y+1.57,lane,2.5,.11,1.72,colour)
    for(const a of [-1,1]){
     line.block(xx+side*2.11,y+.77,lane+.56*a,.09,.22,.55,ivory,1)
     line.block(xx-side*2.11,y+.77,lane+.56*a,.09,.15,.5,red,1)
     line.block(xx+1.37*a,y+.25,lane,.55,.54,1.9,0x192333)
    }
   }
   const laneCars=line.finish()
   moving.push((s,t)=>{laneCars.position.x=36+x+side*((t*12.1)%42-21)})
 }
 const bodies=[...spans,...hulls]
 const group=A.finish();group.name='District · '+place
 const reflect=sz?null:basin(scene,cq?5536:5460,5882,weather)
 function gap(list,x,y,s){
  if(s<5150||s>6000)return 1e3
  x-=36;y-=198
  let dist=50
  for(const [X,Y,Z,a,b,c] of list){
   const dz=abs(s-Z)-c
   if(dz>dist)continue
   const dx=abs(x-X)-a,dy=abs(y-Y)-b
   dist=min(dist,hypot(max(0,dx),max(0,dy),max(0,dz)))
  }
  return dist
 }
 function hit(x,y,s){
  if(s<5150||s>6000)return null
  if(!sz&&s>=(cq?5536:5460)&&s<5882&&y<199.28)return '水面'
  for(const [X,Y,Z,a,b,c,tag] of bodies){
   if(abs(s-Z)<c+.65&&abs(x-X-36)<a+.65&&abs(y-Y-198)<b+.65)return tag
  }
  return null
 }
 hit.gap=(x,y,s)=>gap(spans,x,y,s)
 hit.building=(x,y,s)=>gap(hulls,x,y,s)
 hit.reflect=reflect
 hit.update=(s,t)=>{group.visible=s>=4120;for(const f of moving)f(s,t)}
 return hit
}
