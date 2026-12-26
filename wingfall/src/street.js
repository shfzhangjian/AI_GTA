import {boulevard} from './rain.js'
import * as T from 'three'
import {random} from './flight.mjs'

// A leaf cluster has three interlocking curved layers. Normals are
// bent away from its centre to keep the canopy soft under grazing light.
function foliage(){
 const rng=random(592)
 const tex=document.createElement('canvas')
 tex.width=tex.height=256
 const t=tex.getContext('2d')
 const circle=(x,y,w,h,a,v)=>{
   t.fillStyle='rgb('+v+','+v+','+v+')'
   t.beginPath();t.ellipse(x,y,w,h,a,0,6.284);t.fill()
 }
 for(let j=0;j<180;j++){
   const a=rng()*6.28,r=99*Math.sqrt(rng()),x=128+r*Math.sin(a),y=128+r*Math.cos(a)
   const v=(.64+.31*rng())*233
   for(let i=0;i<58;i++){
     const b=6.28*rng(),u=22*Math.sqrt(rng())
     circle(x+Math.sin(b)*u,y+Math.cos(b)*u,1.3+2*rng(),2.9+2*rng(),a+b,(.64+.47*rng())*v)
   }
 }
 const map=new T.CanvasTexture(tex);map.anisotropy=2
 const g=new T.BufferGeometry(),P=[],N=[],UV=[],idx=[]
 for(let j=0;j<4;j++){
   const rot=new T.Euler(j===3?1.571:0,1.047*j,0,'YXZ')
   for(let y=0;y<=3;y++)for(let x=0;x<=3;x++){
    const a=(x/3-.5)*2.79,b=(y/3-.5)*2.79,c=.31-.16*(a*a+b*b)
    const p=new T.Vector3(a,b,c).applyEuler(rot),n=new T.Vector3(a,b,.56).applyEuler(rot).normalize()
    const k=P.length/3
    P.push(...p.toArray());N.push(...n.toArray());UV.push(x/3,y/3)
    if(y*x)idx.push(k-5,k-4,k,k-5,k,k-1)
   }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));g.setIndex(idx)
 return [g,new T.MeshLambertMaterial({map,alphaTest:.43,side:T.DoubleSide})]
}

// Paving and tree shadows share an atlas, derived from the road coordinates.
// Distances are measured from the centre of the ceremonial avenue.
export function createStreet(scene,place='paris',weather='day'){
 const china=place!=='paris'
 const r=random(80672),root=new T.Group(),canopies=[]
 root.name='Jardins et avenue'
 scene.add(root)
 const cn=document.createElement('canvas')
 cn.width=1620;cn.height=3870
 const ctx=cn.getContext('2d',{willReadFrequently:true})
 ctx.scale(9,9);ctx.translate(90,-5460)
 const rect=(x,s,w,d,c)=>{ctx.fillStyle=c;ctx.fillRect(x,s,w,d)}
 const disc=(x,s,a,b,c,angle=0)=>{
   ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,s,a,b,angle,0,Math.PI*2);ctx.fill()
 }
 const path=(p,c)=>{
   ctx.beginPath();ctx.moveTo(p[0],p[1])
   for(let j=2;j<p.length;j+=2)ctx.lineTo(p[j],p[j+1])
   ctx.fillStyle=c;ctx.fill()
 }
 rect(-90,5460,180,430,'#bfb7a8')
 for(let i=-90;i<90;i+=1.6)rect(i,5460,.058,430,'#726d64')
 for(let i=5460;i<5890;i+=1.3)rect(-90,i,180,.057,'#756c5a')
 const road='#525860',ivory='#e8e0c8',cross=[5498,5579,5620,5665,5734,5771,5809]
 for(const dir of [-1,1]){
   for(const x of [20,39,60,83])rect(x*dir,5540,.52,160,'#80745e')
   for(const [a,b] of [[5544,5570],[5588,5611],[5630,5656],[5674,5697]]){
     for(const [u,v] of [[23,37],[61,81]]){
       rect(dir*u,a,(v-u)*dir,b-a,'#cfc6ab')
       rect(dir*(u+.5),a+.5,(v-u-1)*dir,b-a-1,'#536943')
       rect(dir*(u+1),a+1,(v-u-2)*dir,b-a-2,'#789454')
       for(let d=1;d<b-a-2;d+=4)rect(dir*(u+1),a+d,(v-u-2)*dir,2,'#708c50')
     }
   }
 }
 // The Arc stands on a radial stone plaza.
 disc(0,5840,37,37,road)
 for(const a of [35,31,27]){
   ctx.strokeStyle=ivory;ctx.lineWidth=.15;ctx.setLineDash([3,3])
   ctx.beginPath();ctx.arc(0,5840,a,0,Math.PI*2);ctx.stroke()
 }
 disc(0,5840,25.5,25.5,ivory);disc(0,5840,25,25,'#bcafa2')
 for(let i=0;i<72;i++){
   ctx.save();ctx.translate(0,5840);ctx.rotate(i*Math.PI/36)
   rect(0,0,i%6===0?.83:.12,25,'#8f887d');ctx.restore()
 }
 rect(-24,5827,48,26,'#c2b9a9')
 for(let s=5827;s<5854;s++)rect(-24,s,48,.095,'#908477')
 for(let x=-24;x<25;x+=2)rect(x,5827,.095,26,'#8a8176')
 rect(-11,5460,22,354,'#444949')
 rect(-10.65,5460,21.3,354,road)
 rect(-10.45,5460,20.9,354,'#565b60')
 for(const dir of [-1,1]){
  rect(dir*.12,5460,.15,347,ivory)
  rect(dir*10.45,5460,.14,347,ivory)
  rect(dir*10.81,5460,.18,346,'#dbc8ab')
  for(let j=0;j<3;j++){
   for(let v of [-.81,.81]){
     rect((1.79+3.52*j+v)*dir,5460,.59*dir,350,'#4148504a')
     rect((1.94+3.52*j+v)*dir,5460,.23*dir,350,'#24293629')
   }
   if(j<2)for(let m=5462;m<5803;m+=6)rect(dir*(3.5+3.52*j),m,.175,2.82,ivory)
  }
 }
 for(const s of cross){
   const d=s===5809?8:5
   rect(-90,s-d,180,2*d,road)
   for(let u=-90;u<90;u+=7)if(Math.abs(u)>16)rect(u,s,3,.18,ivory)
   for(let v of [-1,1]){
    if(s!==5809||v<0){
     for(let x=-10.23;x<10.5;x+=.945)rect(x,s+(d+.48)*v,.47,3.52*v,ivory)
     rect(v<0?.3:-10.47,s+(d+5)*v,10.14,.36,ivory)
     for(let j=0;j<3;j++){
      ctx.save();ctx.translate(-v*(1.775+3.52*j),s+(d+9)*v)
      if(v>0)ctx.rotate(Math.PI)
      path([-.16,-2,.16,-2,.16,.6,.71,.6,0,2.28,-.71,.6,-.16,.6],ivory)
      ctx.restore()
     }
    }
    for(let a=-4.6;a<4.65;a+=.95)rect(11*v,s+a,v*3.16,.49,ivory)
   }
 }
 rect(-9,5869,18,16,road)
 rect(-90,5876,180,9,road)
 for(let x=-48;x<49;x+=6.4)if(Math.abs(x)>11)rect(x,5880.35,3,.19,ivory)
 for(const side of [-1,1]){
   for(let x=11;x<42;x++)rect(side*x,5883.9,side*.59,.98,'#c7d2c5')
   for(let s of [5870,5874])rect(side*14,s,.18,2.4,ivory)
 }
 for(let j=5872;j<5888;j+=6)rect(0,j,.19,2.2,ivory)
 for(let x=-8.25;x<8.2;x+=.95)rect(x,5882,.45,3.4,ivory)
 for(const [a,b,w] of [[5460,5493,33],[5504,5540,22],[5700,5729,27],[5739,5766,22],[5776,5803,25]]){
   path([-22,a,w-22,a-w*.49,w-22,b-w*.49,-22,b],'#0f254260')
   for(const dir of [-1,1])rect(17*dir,a,5*dir,b-a,'#172a3833')
 }
 // Plane trees. The dark centres, sunlit edges, branching trunks and
 // overlapping small crowns read independently on the way down.
 const parts=[[],[],[],[]]
 const add=(k,x,y,s,w,h,d,c,rz=0,ry=0)=>parts[k].push([x,y,s,w,h,d,c,rz,ry])
 function tree(x,s,size){
   let h=size*(.91+.14*r()),rad=h*(.256+.07*r())
   canopies.push([x+36,s,h,rad])
   rect(x-1.08,s-1.08,2.16,2.16,'#5a574e')
   disc(x,s,1.6,1.3,'#15232761')
   for(let i=0;i<10;i++)disc(x+h*(.64+.3*r()),s-.35*h+(r()-.5)*rad,rad*(.86+r()*.45),rad*.81,'#081f3215',-.45)
   path([x-.3,s-.2,x+.23,s+.33,x+h*.9,s-h*.4,x+h*.9,s-h*.4-.38],'#1a232463')
   add(0,x,h*.27,s,.24,h*.54,.24,0x685648)
   const tint=[0x6c8341,0x506a36,0x75873d,0x677638,0x8b8f38][Math.floor(r()*5)]
   add(1,x,h*.61,s,rad*.96,h*.32,rad*.96,0x334f2c)
   for(let i=0;i<24;i++){
     const u=i/24,a=i*2.4,d=rad*Math.sin(Math.PI*u)*(.63+.33*r())
     const X=Math.cos(a),Z=Math.sin(a),w=(.34+r()*.31)*rad
     if(i<5)add(0,x+X*rad*.29,h*.448,s+Z*rad*.29,.121,h*.33,.121,0x594339,-.56,a)
     const c=new T.Color(tint).multiplyScalar((.68+u*.98)*(.71+.43*r())*(1-.32*X))
     add(1,x+X*d,h*(.415+u*.50),s+Z*d,w,w*1.29,w*.92,c,a,u)
   }
 }
 for(const dir of [-1,1]){
   for(let s=5466;s<5801;s+=14)if(!cross.some(v=>Math.abs(s-v)<8.4)&&(!china||Math.min(Math.abs(s-5650),Math.abs(s-5760))>8))tree(15.65*dir,s,china?6.8+3*r():10.4+4*r())
   if(!china)for(let x of [25,35,64,79])for(let s of [5548,5566,5591,5608,5634,5651,5678,5693])tree(x*dir,s,8.1+r()*4)
   for(let s=5819;s<=5875;s+=10)tree(dir*42,s,11+r()*3)
   if(!china)for(let s of [5598,5643]){
    const x=dir*49
    add(2,x,.28,s,7,.41,7,0xaca99c)
    add(2,x,.533,s,6.44,.1,6.44,0x459597)
    add(2,x,1.18,s,.46,1.5,.46,0x9b8261)
    add(2,x,2.02,s,1.73,.26,1.73,0xefdebb)
    for(let j=0;j<14;j++){
     let a=j*2.4
     for(let u=0;u<1;u+=.08)add(3,x+Math.sin(a)*(1.58+2.99*u),2.04+u*2.44-u*u*3.9,s+Math.cos(a)*(1.58+2.99*u),.096,.16,.096,0xb5dcde)
    }
   }
 }
 // A seaward overlook and balustrade beyond the triumphal arch.
 add(2,0,.15,5885,2.1,.24,1.05,0xd7cbbb)
 for(let x=-48;x<=48;x+=2.4){
   add(0,x,.79,5889.5,.13,1.46,.13,0x29303b)
   for(let h of [.42,.84,1.38])add(0,x+1.2,h,5889.5,.069,2.41,.067,0x515f62,1.571)
   if(Math.abs(x)>7&&Math.round(x/2.4)%4===0){
    add(0,x,2.6,5888.7,.11,5.0,.11,0x394354)
    add(2,x,5.08,5888.7,.29,.63,.29,0xffedc1)
    add(2,x,5.48,5888.7,.39,.19,.39,0x192126)
    add(2,x,5.61,5888.7,.11,.15,.11,0x937652)
    add(2,x,.41,5888.7,.26,.79,.26,0x171d27)
   }
 }
 for(const dir of [-1,1])for(const x of [13,27,37])tree(x*dir,5870,8.1+r()*2.1)
 if(place==='shanghai'||place==='shenzhen'){
  rect(-10.78,5817,21.56,60,road)
  for(let x=-10.4;x<=10.5;x+=3.47)for(let s=5818;s<5875;s+=6)rect(x,s,.12,3.1,ivory)
 }
 // Film grain in the paving, before mipmap generation.
 const data=ctx.getImageData(0,0,cn.width,cn.height),v=data.data
 for(let i=0;i<v.length;i+=4){
   const n=(r()+r()-1)*26
   v[i]+=n;v[i+1]+=n;v[i+2]+=n
 }
 ctx.putImageData(data,0,0)
 const atlas=new T.CanvasTexture(cn)
 atlas.anisotropy=8;atlas.colorSpace=T.SRGBColorSpace
 const g=new T.BufferGeometry(),pos=[],tex=[],tri=[]
 for(const [a,b,w] of [[5460,5540,17],[5540,5700,89],[5700,5803,17],[5803,5877,49],[5877,5890,49]]){
   const n=pos.length/3
   for(const [dx,s] of [[-w,a],[w,a],[w,b],[-w,b]]){
     pos.push(36+dx,198.08,-s);tex.push(.5+dx/180,(5890-s)/430)
   }
   tri.push(n,n+1,n+2,n,n+2,n+3)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
 g.setIndex(tri)
 const reflect=boulevard(g,atlas,root,weather,place)
 if(china){
  for(const side of [-1,1]){
    const slab=new T.Mesh(new T.BoxGeometry(116,.15,160),new T.MeshStandardMaterial({color:0x807e7b,roughness:weather==='rain'?.26:.83}))
    slab.position.set(36+147*side,197.998,-5620);root.add(slab)
  }
 }
 const mat=new T.MeshLambertMaterial(),tmp=new T.Object3D(),color=new T.Color()
 const [leaves,leafMat]=foliage()
 const geo=[new T.CylinderGeometry(.7,1,1,6),leaves,new T.CylinderGeometry(1,1,1,32),new T.IcosahedronGeometry(1,0)]
 parts.forEach((instances,k)=>{
   if(!instances.length)return
   const mesh=new T.InstancedMesh(geo[k],k===1?leafMat:mat,instances.length)
   instances.forEach(([x,y,s,w,h,d,c,rz,ry],i)=>{
     tmp.position.set(x+36,198+y,-s);tmp.rotation.set(0,ry,rz,'YXZ');tmp.scale.set(w,h,d)
     tmp.updateMatrix();mesh.setMatrixAt(i,tmp.matrix);mesh.setColorAt(i,color.set(c))
   })
   root.add(mesh)
 })
 function hit(x,y,s){
  if(Math.abs(x-36)<49&&Math.abs(s-5889.5)<.64&&y<200.06)return '栏杆'
  if(y>215||s<5450||s>5884||Math.abs(x-36)<9)return null
  for(const [X,S,h,r] of canopies){
    if(Math.abs(s-S)>r*1.46)continue
    if(y<198+h*1.085&&Math.hypot(x-X,s-S)<(y<198+h*.36?.58:r*1.24))return '行道树'
  }
  return null
 }
 hit.reflect=reflect
 hit.update=s=>root.visible=s>3840
 hit.update(0)
 return hit
}
