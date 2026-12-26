import * as T from 'three'
import {cityMaterial} from './facades.js'
import {random,spawn,step,clamp} from './flight.mjs'
const {abs,min,max,floor,round,hypot}=Math
const ground=198

// Model in street coordinates (east, height above avenue, distance along course).
// Batches share a single atlas and can be clipped independently by city block.
function batch(){
 const pos=[],tint=[],normal=[],uv=[],kind=[],idx=[]
 const colour=new T.Color()
 function quad(a,b,c,d,n,col,id=15,u=1,v=1,du=0,dv=0){
   const k=kind.length
   colour.setHex(col)
   for(const p of [a,b,c,d]){
     pos.push(p[0],ground+p[1],-p[2]);normal.push(...n);kind.push(id)
     tint.push(colour.r,colour.g,colour.b)
   }
   uv.push(du,v+dv,u+du,v+dv,u+du,dv,du,dv)
   idx.push(k,k+1,k+2,k,k+2,k+3)
 }
 function slab(x0,x1,s0,s1,h,c,id=15){
   quad([x0,h,s0],[x1,h,s0],[x1,h,s1],[x0,h,s1],[0,1,0],c,id,(x1-x0)/14,(s1-s0)/14)
 }
 function box(x,y,s,w,h,d,c,id=15,bay=4,storey=3.4,lid=c){
   const A=x-w/2,B=x+w/2,C=s-d/2,D=s+d/2,H=y+h
   const nx=id<12?round(w/bay)*.25:w/14,nz=id<12?round(d/bay)*.25:d/14
   const v=id<12?round(h/storey)*.25:h/14
   quad([A,y,C],[B,y,C],[B,H,C],[A,H,C],[0,0,1],c,id,nx,v)
   quad([B,y,D],[A,y,D],[A,H,D],[B,H,D],[0,0,-1],c,id,nx,v)
   quad([B,y,C],[B,y,D],[B,H,D],[B,H,C],[1,0,0],c,id,nz,v)
   quad([A,y,D],[A,y,C],[A,H,C],[A,H,D],[-1,0,0],c,id,nz,v)
   slab(A,B,C,D,H,lid)
 }
 function panel(dir,x,s,w,y,h,c,id=15,dy=0){
   const r=dir*w/2
   quad([x,y,s-r],[x,y,s+r],[x,y+h,s+r],[x,y+h,s-r],[dir,0,0],c,id,1,id<12?.5:1,0,dy)
 }
 function mesh(){
   const g=new T.BufferGeometry()
   for(const [name,data,size] of [['position',pos,3],['normal',normal,3],['tint',tint,3],['uv',uv,2],['kind',kind,1]])g.setAttribute(name,new T.Float32BufferAttribute(data,size))
   g.setIndex(idx);g.computeBoundingSphere()
   return g
 }
 return {quad,slab,box,panel,mesh}
}

// Keep a margin on both sides of the actual three assisted glide paths.
// Tight clearances are deliberate on the flight-facing corners of towers.
function glide(){
 const left=[],right=[]
 for(let i=0;i<3;i++){
   let p=spawn(i)
   while(p.s<5500&&p.time<170){
     step(p,{assist:true})
     if(p.s<5130)continue
     const k=round(p.s)
     left[k]=min(left[k]??1e4,p.x);right[k]=max(right[k]??-1e4,p.x)
   }
 }
 return (a,b)=>{
   let l=1e4,r=-1e4
   for(let k=a-2;k<=b+2;k++){l=min(l,left[k]);r=max(r,right[k])}
   return [l,r]
 }
}
const stone=[0xffecd2,0xe3ddce,0xf8eadc,0xf6dbba,0xdbcdbb,0xf5e8cd,0xe2c4a7]
const glass=[0x9cc6d8,0xc9dce2,0x79a8c2,0xa1bdc6,0xd2d8dd,0xabbdcc,0x8eafc4]
const metal=[0xdedbd4,0x7295a7,0xb1c3ca,0x445464,0xccad80,0x56757d]
const cars=[0xc8c9bf,0x353b42,0xc34731,0xfefefe,0x385478,0xffca47,0x638690,0x242d39]
const slate=[0x687785,0x7c8391,0x485460,0x586b74,0x8b969e]

export function createCity(scene,place='paris',weather='day'){
 const china=place!=='paris'
 const basin=place==='hongkong'||place==='chongqing'
 const root=new T.Group(),r=random(({beijing:5780,shanghai:4411,chongqing:1567,hongkong:6113,shenzhen:5224})[place]||7197),pick=a=>a[floor(a.length*r())],plots=[],batches=[]
 root.name='Rive des sommets';scene.add(root)
 const clearance=glide(),detail=random(419)
 let build
 const address=(x,s,w,d,h)=>plots.push({x0:x-w/2,x1:x+w/2,s0:s-d/2,s1:s+d/2,h})
 function tower(x,s,w,d,h,close=false){
   const {box,slab}=build,c=pick(glass),clad=pick(metal),type=floor(r()*4)
   address(x,s,w,d,h+1)
   const spec=1.22+r()*.81
   const base=7.5
   box(x,.1,s,w+.4,base,d+.4,0x74818a,1)
   box(x,base,s,w,h-base,d,c,type,spec,1.94,0x8b9195)
   // Projecting slab edges or elliptical metal mullions.
   const horizontal=r()<.49
   const step=horizontal?4.1:22
   for(let y=base+1;y<h;y+=step)
     if(close||y<base+2||!horizontal)box(x,y,s,w+.54,horizontal?.25:1.17,d+.54,clad)
   for(const a of [-1,1])for(const b of [-1,1]){
     box(x+a*(w/2-.3),0,s+b*(d/2-.3),1.06,h+.62,1.06,clad)
   }
   if(close&&!horizontal){
     for(const a of [-1,1]){
       const n=round(d/4)
       for(let i=1;i<n;i++)box(x+a*w/2,base,s+d*(i/n-.5),.7,h-base,.26,clad)
       const m=round(w/4)
       for(let i=1;i<m;i++)box(x+w*(i/m-.5),base,s+a*d/2,.25,h-base,.62,clad)
     }
   }
   // Building crowns: inset parapets, service cores and roof cooling plant.
   const crown=close?4+7*r():1.5+3*r()
   box(x,h,s,w+.59,.84,d+.6,clad)
   slab(x-w/2+1,x+w/2-1,s-d/2+1,s+d/2-1,h+.87,0x6b747b,13)
   box(x,h,s,w*.52,crown,d*.54,clad,1,2,1.7,0xb6b8b7)
   for(let i=0;i<(close?6:2);i++){
     const X=x-.34*w,Z=s+d*(.68*(i/6)-.28)
     box(X,h+.84,Z,w*.11,2,d*.1,0xd2cfc3)
     slab(X-w*.04,X+w*.04,Z-d*.041,Z+d*.041,h+2.86,0x263d48)
   }
   if(r()>.5){
     box(x,h+crown,s,.42,h*.12,.42,0xa3acbc)
     box(x,h+crown+h*.12,s,.7,.8,.7,0xff3824)
   }
 }
 function paris(x,s,w,d,h,dir,near=false){
   const {box,quad,panel}=build,c=pick(stone),roof=pick(slate),b=floor(4+r()*4),trim=0xf9eed7
   const left=x-w/2,right=x+w/2,front=s-d/2,back=s+d/2
   address(x,s,w,d,h+4.3)
   box(x,.1,s,w,4.22,d,0xb6b0a4,4,2.13,2.12)
   box(x,4.17,s,w,h-4.17,d,c,b,2.89,3.29)
   for(const z of [4.2,h-.25])box(x,z,s,w+.71,.35,d+.68,trim)
   // Steep zinc mansard, dormers, brick stacks and shared party walls.
   const ridge=h+3.95
   const a=[left,h,front],e=[right,h,front],f=[right,h,back],g=[left,h,back]
   const A=[left+2,ridge,front+2],E=[right-2,ridge,front+2],F=[right-2,ridge,back-2],G=[left+2,ridge,back-2]
   quad(a,e,E,A,[0,.5,1],roof,12,w/9,.55)
   quad(e,f,F,E,[1,.5,0],roof,12,d/9,.55)
   quad(f,g,G,F,[0,.5,-1],roof,12,w/9,.55)
   quad(g,a,A,G,[-1,.5,0],roof,12,d/9,.55)
   quad(A,E,F,G,[0,1,0],roof,12,w/10,d/10)
   for(let n=0;n<(near?4:2);n++){
     let x0=x+w*(r()-.5)*.72,z=s+d*(r()-.5)*.7
     box(x0,ridge-.28,z,2.4,1.52,.93,0xbc8b6a)
     if(near)box(x0,ridge+1.18,z,2.62,.39,1.14,0xd8d2b7)
   }
   if(!near)return
   const edge=x+dir*w/2
   for(let z=front+1.96;z<back-1.1;z+=3.88){
     box(edge-dir*.60,h,z,1.1,2.31,1.52,trim)
     panel(dir,edge-dir*.04,z,1.17,h+.16,1.86,0x263846)
     box(edge-dir*.55,h+2.29,z,1.51,.24,1.89,roof)
   }
   const doors=round(d/8.2),width=d/doors
   for(let j=0;j<doors;j++){
     const z=front+(j+.5)*width,brand=floor(r()*4)
     panel(dir,edge+dir*.09,z,width-.12,.2,4.08,0xffffff,brand+8,r()<.5?0:.5)
     const color=[0xce3733,0x22635b,0x283957,0xc58f59][brand]
     if(r()<.83){
       box(edge+dir*.77,3.01,z,1.57,.17,width-.26,color,14)
       box(edge+dir*1.54,2.74,z,.11,.35,width-.23,color)
       for(let k=0;k<12;k++)box(edge+dir*.78,3.18,z+(k-5.5)*width/12,1.56,.014,width/27,0xfff5db)
     }
   }
   for(const y of [7.66,h-3.02]){
     box(edge+dir*.53,y,s,1.14,.31,d,trim)
     for(let k=0;k<3;k++)box(edge+dir*1.03,y+.35+k*.31,s,.098,.07,d,0x272d34)
     for(let k=front;k<back;k+=.93)box(edge+dir*1.03,y+.12,k,.054,.89,.076,0x252d31)
     // Boxes on the outer balustrade, with hanging flowers.
     for(let k=front+2;k<back-1;k+=3.85){
       if(detail()<.42)continue
       box(edge+dir*1.05,y+.76,k,.28,.34,1.17,0x875539)
       box(edge+dir*1.07,y+1.02,k,.38,.28,1.34,0x34482f)
       for(let f=0;f<3;f++)box(edge+dir*1.19,y+1.06+detail()*.13,k+(f-1)*.44,.24,.22,.35,detail()<.48?0xdc3b33:0x71763e)
     }
   }
   if(detail()>.28){
     // Vertical pennants projecting out from the cornices.
     const z=front+1.55
     box(edge+dir*1.55,h-2,z,3.22,.112,.12,0xceaa63)
     const tones=[0x244c84,0xfffaf0,0xd94331]
     for(let k=0;k<3;k++){
       const a=edge+dir*(.49+k*.81),b=a+dir*.81
       const c=z+.11*Math.sin(a*2.6),d=z+.11*Math.sin(b*2.6)
       quad([a,h-8.2,c],[b,h-8.3,d],[b,h-2,z],[a,h-2,z],[0,.13,1],tones[k])
     }
   }
   for(let z=front+1.6;z<back-1.4;z+=5.45){
     const x=edge+dir*2.53
     box(x,.22,z,.91,.63,1.68,0x736858)
     box(x,.79,z,.91,.66,1.73,0x61713b)
     if(detail()<.43){
       box(x,.23,z+1.54,.51,1.44,.62,0x565451)
       panel(dir,x+dir*.27,z+1.54,.53,.38,1.16,0x32525a)
     }
   }
   for(const a of [-1,1])box(edge,4,s+a*(d/2-.29),.57,h-4,.58,trim)
 }
 function avenue(x0,x1,a,b,zebra=false){
   const {box,slab}=build
   slab(x0,x1,a,b,.029,0x586069)
   for(let k=x0+1;k<x1-4;k+=7)slab(k,k+3,(a+b)*.5,(a+b)*.5+.23,.049,0xe8e3cf)
   const n=floor((x1-x0)/11)
   for(let j=0;j<n;j++){
     const x=x0+6+j*11,z=(a+b)/2+(r()<.5?-2:2)
     if(r()<.36)continue
     const c=pick(cars)
     box(x,.27,z,4.13,.69,1.88,c)
     box(x,1,z,2.44,.49,1.71,0x1a282c,15,1,1,c)
     for(const end of [-1,1])box(x+end*1.31,.05,z,.53,.58,1.94,0x1d2128)
   }
   if(zebra)for(let i=0;i<7;i++)slab(x0+2,x0+5,a+1.03*i,a+1.03*i+.52,.05,0xe7e4df)
 }
 // Glass towers framing a staggered dive. The flight path is set back from
 // the parapets as well as the facade, so a bank cannot clip a roof fin.
 for(const [row,a,b] of [[0,5142,5186],[1,5198,5235],[2,5248,5290],[3,5302,5337],[4,5348,5379],[5,5390,5422],[6,5433,5459]]){
   build=batch()
   const {box,slab}=build
   slab(-479,479,a,b,.07,0xbcb5a9,13)
   if(row===6)slab(-479,479,b,5460,.052,0x565a60)
   else avenue(-479,479,b,[5198,5248,5302,5348,5390,5433][row])
   const [l,h]=clearance(a,b)
   const xEdge=l-(row===0?10:4.4),yEdge=h+(row===0?15:4.35)
   const road=(xEdge+yEdge)/2,half=min(8,(yEdge-xEdge)*.4)
   slab(road-half,road+half,a,b,.135,0x444955)
   for(let k=a+1;k<b-3;k+=6)slab(road-.12,road+.12,k,k+3,.151,0xf9eac2)
   for(const dir of [-1,1]){
     const u=road+dir*(half-.23)
     slab(u-.09,u+.09,a,b,.156,0xd7d5d0)
     for(let k=a+4;k<b-3;k+=9){
       const pos=road+dir*(half-.4)*.57
       if(detail()>.35){
         box(pos,.26,k,1.97,.85,4.18,cars[floor(detail()*cars.length)])
         box(pos,1.1,k,1.71,.47,2.94,0x344352,15,1,1,0xb1bec5)
       }
       if(half>6){
         const X=road+dir*(half+2)
         box(X,.13,k,1.75,.53,6,0x968f81)
         box(X,.61,k,1.76,.73,5.9,0x496340)
       }
     }
   }
   for(const side of [-1,1]){
     let x=side<0?xEdge:yEdge
     for(let k=0;k<9;k++){
       const width=29+21*r()
       if(abs(x)+width>477)break
       const X=x+side*width/2,D=b-a-4.12
       let height
       if(k===0)height=[213,247,216,190,164,106,88][row]*(side<0?.95:1)*(place==='shenzhen'?1.28:place==='hongkong'?.89:1)
       else height=23+r()**1.6*(148+34*(1-row/7))
       box(X,.07,(a+b)/2,width+2,.19,D+3,0xbcbfc0,13)
       if(k===0||r()<.82)tower(X,(a+b)/2,width,D,height,k<2)
       else paris(X,(a+b)/2,width,D,24+10*r(),-side)
       if(k<8)slab(min(x+side*(width+2),x+side*(width+10.4)),max(x+side*(width+2),x+side*(width+10.4)),a,b,.09,0x4c5257)
       x+=side*(width+12)
     }
   }
   batches.push([build.mesh(),a,b])
 }
 // Boulevards bordering the two major plazas.
 const blocks=[[5460,5493,17],[5504,5540,17],[5540,5573,89],[5584,5615,89],[5626,5659,89],[5670,5700,89],[5700,5729,17],[5739,5766,17],[5776,5803,17],[5803,5833,49],[5845,5877,49]]
 for(const [i,[a,b,space]] of blocks.entries()){
   if(basin)continue
   build=batch()
   const {box,slab}=build
   for(const side of [-1,1]){
     const c=36+side*(china&&space===89?204:space)
     const e=side*478
     slab(min(c,e),max(c,e),a,b,.054,0xabaaaa,13)
     if(blocks[i+1]?.[0]>b)avenue(min(c,e),max(c,e),b,blocks[i+1][0],true)
     let offset=4
     for(let k=0;k<12;k++){
       const width=k===0?21:23+15*r()
       if(offset+width>abs(e-c)-2)break
       const x=c+side*(offset+width/2),s=(a+b)*.5
       const depth=b-a-(k===0?1:3)
       box(x,.04,s,width+(k===0?7.9:4),.19,b-a,0xcec5b8,13)
       let h=4.2+(4+floor(r()*4))*3.29
       if(k===0&&i===0)h+=13
       if(china&&k===0&&space!==89){
         const z=(a+b)/2,front=x-side*width*.5
         h=(space>17?28:22)+Math.floor(r()*6)*4.2
         if(place==='shanghai'&&i>5)h+=14
         address(x,z,width,depth,h)
         box(x,.1,z,width,h,depth,pick(glass),floor(r()*4),3.6,3.4,0x718590)
         box(x,.19,z,width+.5,6.3,depth+.55,0xc8ceb9,8+floor(r()*4),3.15,3.1)
         for(let k=0;k<4;k++)box(x,h+k*.35,z,width+.6,.2,depth+.6,0x7b878e)
         box(x,h,z,width*.54,3.39,depth*.59,0x52616b,13)
         for(let hz=6.5;hz<h-.4;hz+=4)box(x,hz,z,width+.57,.29,depth+.63,place==='beijing'?0xa6927a:0x73838d)
         for(let L=a+1.42;L<b-1;L+=3.2)box(front-.29*side,.13,L,.49,h,.31,0x666569)
       }else if(k>3&&r()<.175)tower(x,s,width,depth,32+63*r())
       else paris(x,s,width,depth,h,-side,k===0)
       if(k%2===1){
         const X=c+side*(offset+width+6.3)
         slab(X-4,X+4,a,b,.11,0x525b63)
         for(let z=a+1;z<b-3;z+=6)slab(X,X+.18,z,z+2.7,.12,0xd1ccc4)
       }
       offset+=width+(k%2===1?13:3)
     }
   }
   batches.push([build.mesh(),a,b])
 }
 if(china){
   // The next district continues along both sides of the inlet, clear of the
   // island and the lighthouse. Narrow podiums hide the waterline at each pier.
   const blocks=batch(),rng=random(place==='shanghai'?135:315)
   for(const side of [-1,1]){
    for(let j=0;j<4;j++){
     const ox=side*(403+j*123)
     for(let i=0;i<16;i++){
      const S=5932+i*64,dx=ox+side*(i*7+26*rng())
      const h=79+119*rng()+138*rng()**2
      blocks.box(dx,-218,S,121,226,67,0x3d4853,13)
      for(const a of [-1,1]){
       const w=32+rng()*20,d=36+15*rng(),rise=h*(a<0?.68:1)
       const x=dx+27*a
       blocks.box(x,-190,S,w,rise,d,pick(glass),floor(4*rng()),3.38,3.7,0x63707b)
       blocks.box(x,-190+rise,S,w*.72,10,d*.74,0x727e86)
       if(i<5)address(x,S,w,d,rise-180)
      }
     }
    }
   }
   batches.push([blocks.mesh(),5830,7200])
 }
 const mat=cityMaterial(scene,plots,place,weather)
 for(const row of batches){
   const obj=new T.Mesh(row[0],mat)
   obj.name='Boulevard '+row[1]
   root.add(obj);row[0]=obj
 }
 const bins=new Map()
 for(const a of plots)for(let k=floor((a.s0-24)/20);k<=floor((a.s1+24)/20);k++){
   if(!bins.has(k))bins.set(k,[])
   bins.get(k).push(a)
 }
 function gap(x,y,s){
   const cells=bins.get(floor(s/20))
   if(!cells)return 1e3
   let d=24
   for(const a of cells){
     const ax=max(0,a.x0-x,x-a.x1)
     if(ax>d)continue
     const dy=max(0,y-ground-a.h),ds=max(0,a.s0-s,s-a.s1)
     d=min(d,Math.sqrt(ax*ax+dy*dy+ds*ds))
   }
   return d
 }
 const hit=(x,y,s)=>gap(x,y,s)<.77?'楼宇':null
 hit.gap=gap
 hit.update=(s,t)=>{
   root.visible=s>3640&&s<7290
   if(root.visible)for(const [m,a,b] of batches)m.visible=s>a-1600&&s<b+1120
 }
 hit.update(0)
 return hit
}
