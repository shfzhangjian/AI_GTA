import * as T from 'three'
import {batch,V,pi,tau,sin,cos,rnd,abs,clamp,max,min,atan2,hypot,lerp} from './shared.js'

// Parametrize along arc length, with a steep launch and a long shallow run-out.
export function makeTrack(scene,id,pine){
 const ice=id===0,tube=id===1, ski=id===2
 const length=[521,300,372][id], x0=[-85,101,141][id], end=[29,13,48][id]
 const width=[38.4,13,24][id],half=width/2, height=[27,24,44][id]
 function elevation(u){
   const h=height*((1-u)**(ice?6:tube?2.8:1.55))+.16
   return h+(ice?0:(tube?.55:1)*sin(pi*u)*sin(10*pi*u))
 }
 const sides=u=>ice?3.7*sin(u*tau*2):tube?6*sin(tau*3*u):8*sin(tau*2*u)
 let z=end, path=Array(length+1)
 for(let i=length;i>=0;i--){
   const x=x0+sides(i/length),y=elevation(i/length)
   if(i<length)z-=Math.sqrt(1-(x-path[i+1].x)**2-(y-path[i+1].y)**2)
   path[i]=V(x,y,z)
 }
 const at=(s,l=0)=>{const i=clamp(Math.floor(s),0,length-1),p=path[i].clone().lerp(path[i+1],s-i);p.x+=l;return p}
 const grade=s=>at(s-.5).y-at(s+.5).y
 const heading=s=>{const d=at(s+1).sub(at(s-1));return atan2(d.x,d.z)}
 const b=batch(scene),{box,ball,cyl,beam}=b
 // Cross sections of the supporting snowbank, slab and light channels.
 const positions=[],colors=[],indices=[],tone=new T.Color()
 function strip(l1,h1,l2,h2,c1,c2=c1){
   let k=positions.length/3
   for(let i=0;i<=length;i+=1){
     const p=path[i]
     positions.push(p.x+l1,p.y+h1,p.z,p.x+l2,p.y+h2,p.z)
     for(let c of [c1,c2]){tone.set(c);colors.push(tone.r,tone.g,tone.b)}
     if(i>0){indices.push(k-2,k,k-1,k,k+1,k-1)}k+=2
   }
 }
 if(ice){
   strip(-half,0,half,0,0x94d7fa,0xb8f6ff)
   for(let i=0;i<=24;i++){
     const x=-half+1.6*i,r=(i===0||i===24)?.26:.099
     strip(x-r,0,x-r,.49,0x3181bd,0x78ecff)
     strip(x-r,.49,x+r,.49,i%4===0?0xffb976:0xc0ffff)
     strip(x+r,.49,x+r,0,0x78ecff,0x385ea7)
     if(i<24)for(const off of [.54,1.06])strip(x+off-.016,.008,x+off+.016,.008,0x55aed9)
   }
 }else{
   strip(-half,0,half,0,0xc3ddff,0xfffdff)
   for(let j=-4;j<=4;j++)strip(j*width/10-.032,.006,j*width/10+.032,.006,0xb4d7f1)
 }
 for(let sign of [-1,1]){
   const x=sign*half
   strip(x,0,x+sign*2.5,ice?-.3:.85,0xb7eaff,0xd3deff)
   strip(x+sign*2.5,ice?-.3:.85,x+sign*(ice?4:10),-height-2,0x7e9fc9,0x3c5776)
   if(ice){
     strip(x,-.9,x,.85,0x375ae7,0x4bdeff)
     strip(x,.85,x+sign*.45,.85,0xe3ffff)
   }
   for(let i=0;i<=length;i+=ice?9:7){
     const p=at(i,x),next=at(min(i+(ice?9:7),length),x)
     const col=ice?[0x55ffff,0xbb89ff,0x3ebaff][Math.floor(i/45)%3]:tube?0xff9b43:0xde3847
     if(i<length){
       beam(col,p.clone().add(V(0,.89,0)),next.clone().add(V(0,.89,0)),.058,1)
       beam(ice?0x8aeaff:0x713a69,p.clone().add(V(0,.48,0)),next.clone().add(V(0,.48,0)),.04)
     }
     cyl(0x4970ac,p.x,p.y+.7,p.z,.099,1.6)
     ball(0xffdea3,p.x,p.y+1.58,p.z,.18,.18,.18,1)
     if(!ice&&i%14===0)pine(p.x+sign*(2.08+rnd()*.39),p.z,4+rnd()*4,p.y+.42)
     if(ice&&i%18===0){
       box(0x629bd9,p.x,p.y+1.1,p.z,1.2,2.2,1.2)
       cyl(0x8dc3ff,p.x,p.y+3,p.z,.8,1.7,0,6)
       ball(0xffca60,p.x,p.y+3.85,p.z,.19,.19,.19,1)
     }
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals()
 scene.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:ice?.21:.84,metalness:ice?.14:0})))
 const gates=[]
 if(!ice){
   for(let i=0,s=25;s<length-13;s+=tube?29:24,i++){
     const mid=(tube?2.2:5.8)*sin(2.33*i+.4),rad=tube?2.5:3.1
     const p=at(s,mid),c=tube?0xffbd37:i%2?0x2688ff:0xff314b
     gates.push({s,mid,rad})
     for(let sign of [-1,1]){
       const x=p.x+sign*rad
       cyl(c,x,p.y+1.35,p.z,.067,2.7,.067,7,1)
       if(ski)box(c,x+sign*.48,p.y+2.05,p.z,.97,.84,.053,1)
       ball(0xffffff,x,p.y+2.72,p.z,.108,.108,.108,1)
     }
     if(tube){
       for(let j=0;j<12;j++){
         const a=t=>V(p.x+rad*cos(t),p.y+2.7+sin(t)*1.44,p.z)
         beam(c,a(j*pi/12),a((j+1)*pi/12),.072,1)
       }
     }
   }
 }
 // A roofed launch platform and a chequered finish gantry.
 const top=at(0)
 box(0x507ebe,top.x,height/2,top.z-4,width+1,height+.24,8)
 box(0xe2faff,top.x,height+.18,top.z-4,width+2,.13,8)
 for(let i=0;i<=6;i++){
   const x=top.x-half+i*width/6;if(Math.abs(x-top.x)<5)continue
   cyl(0x63b6d9,x,height+2.6,top.z-3,.28,5)
   cyl(0x75caff,x,height+6.5,top.z-3,1.42,3.2,0,6)
   ball(0xffba62,x,height+8.15,top.z-3,.22,.22,.22,1)
 }
 box(0x4c719e,top.x,height+5,top.z-3,width+3,.5,7)
 box(0xf9dd92,top.x,height+4.77,top.z+.5,width+3,.11,.12,1)
 for(const sign of [-1,1])cyl(0x4974a3,x0+half*sign,3,end,.25,6)
 for(let i=0;i<32;i++)for(let q=0;q<2;q++)box((i+q)%2?0x14254e:0xedfaff,x0-half+width*(i+.5)/32,5.35+.52*q,end,width/32,.52,.24,1)
 for(let i=0;i<5;i++)box(0xb0edff,x0,.12-i*.03,end+.32+i*.6,width,.16,.6)
 b.flush()
 return {length,at,grade,heading,gates,half,ice,tube,ski}
}

// Sidecut, tip rocker and tail rise are continuous across each ski.
const skiProfile=[
  [-1.01,.013,.148],[-.993,.044,.125],[-.948,.065,.079],[-.875,.069,.036],
  [-.77,.067,.011],[-.61,.061,.009],[-.29,.055,.012],[0,.052,.016],
  [.29,.055,.013],[.67,.063,.008],[.76,.062,.011],[.807,.054,.019],[.82,.039,.025]
]
function skiShape(base){
  const verts=[],tri=[]
  const bottom=base?0:.009,top=base?.009:.033
  for(let i=0;i<skiProfile.length;i++){
    const [z,w,y]=skiProfile[i],k=i*4
    verts.push(-w,y+bottom,z,-w,y+top,z,w,y+top,z,w,y+bottom,z)
    if(i>0)for(let j=0;j<4;j++){
      const a=k+j,b=k+(j+1)%4
      tri.push(a-4,a,b,b,b-4,a-4)
    }
  }
  const e=verts.length/3-4
  tri.push(0,1,2,0,2,3,e+2,e+1,e,e+3,e+2,e)
  const geo=new T.BufferGeometry()
  geo.setIndex(tri);geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geo.computeVertexNormals()
  return geo
}
const skiTop=skiShape(false),skiEdge=skiShape(true)
export function equipment(color){
 const sled=new T.Group(),ring=new T.Group(),skis=new T.Group()
 let a=batch(sled)
 for(const x of [-.26,.26]){
   a.box(0x344364,x,.05,0,.06,.08,1.48)
   a.beam(0x344364,V(x,.05,-.72),V(x,.25,-.96),.049)
   for(const z of [-.41,.27])a.box(0xd86837,x,.135,z,.075,.18,.08)
   a.beam(0xe7ecf6,V(x,.22,-.93),V(x,.43,-.27),.025)
 }
 for(let i=-3;i<=3;i++)a.box(i%2?0xffc071:color,i*.093,.24,-.16,.082,.08,1.23)
 a.box(color,0,.19,.43,.68,.14,.15);a.flush()
 a=batch(ring)
 const geo=new T.TorusGeometry(.6,.225,12,32)
 a.add(geo,color,0,.24,0,1,1,1,0,[pi/2,0,0])
 a.cyl(0x263263,0,.18,0,.53,.13,.53,28)
 for(let i=0;i<8;i++){
   const q=i*pi/4
   a.box(i%2?0x202b4f:0xffefb5,sin(q)*.62,.435,cos(q)*.62,.14,.058,.27,0,[0,q,0])
 }
 a.flush()
 a=batch(skis)
 for(let x of [-.15,.15]){
   a.add(skiTop,color,x,0,0,1,1,1);a.add(skiEdge,0x233549,x,0,0,1,1,1)
   a.box(0x182c47,x,.068,-.047,.125,.044,.419)
   for(const z of [-.248,.134]){
     a.box(0xc0d9e7,x,.087,z,.129,.046,.072)
     a.box(0x1c344f,x,.121,z,.102,.048,.064)
     a.box(color,x,.145,z,.063,.012,.045)
   }
   for(const z of [-.719,-.657,.615])a.box(0xfffcfa,x,.044,z,.114,.004,.023,0,[.012,.25,0])
   a.box(0x163457,x,.045,-.435,.031,.004,.2)
 }
 a.flush();return [sled,ring,skis]
}
