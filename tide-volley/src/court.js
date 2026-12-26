import * as T from 'three'
import {H,clamp} from './match.js'
const V=(...a)=>new T.Vector3(...a),pi=Math.PI
const basic=(color,opts)=>new T.MeshBasicMaterial({color,...opts})
function mesh(parent,geo,mat,x=0,y=0,z=0){
 const m=new T.Mesh(geo,mat)
 parent.add(m);m.position.set(x,y,z);return m
}
function canvasMap(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;return map
}
const lit=(color,opts)=>new T.MeshStandardMaterial({color,roughness:.68,...opts})
export function court(scene){
 const floor=(c,x,z,w,h)=>{
  const strip=mesh(scene,new T.PlaneGeometry(w,h),lit(c),x,.012,z);strip.rotation.x=-pi/2
  strip.receiveShadow=true
 }
 const rope=canvasMap(1024,128,(c,w,h)=>{
  c.strokeStyle='#153041';c.lineWidth=2
  for(let x=0;x<=80;x++){c.beginPath();c.moveTo(w*x/80,0);c.lineTo(w*x/80,h);c.stroke()}
  for(let y=0;y<=9;y++){c.beginPath();c.moveTo(0,h*y/9);c.lineTo(w,h*y/9);c.stroke()}
 })
 const brand=canvasMap(2048,32,(c,w,h)=>{
  c.fillStyle='#fffdf7';c.fillRect(0,0,w,h)
  for(let j=0;j<7;j++){
   c.save();c.translate((j+.5)*w/7,h*.5);c.fillStyle='#00679c'
   c.textBaseline='middle';c.font='italic 1000 21px Arial';c.textAlign='center';c.fillText('TIDE  VOLLEY',0,1)
   c.fillStyle='#ffc20a';c.fillRect(-104,-7,14,14);c.fillRect(88,-7,14,14)
   c.restore()
  }
 })
 const net=mesh(scene,new T.PlaneGeometry(8.5,.91,36,6),basic(0xffffff,{side:T.DoubleSide,transparent:true,opacity:.53,map:rope,depthWrite:false}),0,H-.5,0)
 const border=mesh(scene,new T.PlaneGeometry(8.54,.109),lit(0xffffff,{map:brand}),0,H-.046,0)
 border.castShadow=true
 const reverse=border.clone();reverse.rotation.y=pi;reverse.castShadow=false;scene.add(reverse)
 const box=(x,y,z,a,b,c,m)=>{
  const obj=mesh(scene,new T.BoxGeometry(a,b,c),lit(m),x,y,z);obj.castShadow=true;obj.receiveShadow=true;return obj
 }
 box(0,H-.975,0,8.51,.056,.022,0xf9fbfa)
 const pad=canvasMap(256,512,(c,w,h)=>{
  c.fillStyle='#0674b6';c.fillRect(0,0,w,h)
  for(let y of [25,466]){
   c.fillStyle='#ffdb26';c.fillRect(0,y,w,14)
   c.fillStyle='#fcf4e6';c.fillRect(0,y+14,w,6)
  }
  c.translate(189,256);c.rotate(-Math.PI*.5);c.fillStyle='#fff'
  c.font='italic 900 54px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('TIDE',0,0)
 })
 for(let s of [-1,1]){
  floor(0x107ec9,s*3.97,0,.06,16);floor(0x107ec9,0,s*7.97,8,.06)
  const x=s*4.68
  const m=mesh(scene,new T.CylinderGeometry(.157,.17,2.05,28),lit(0xffffff,{map:pad}),x,1.025,0)
  m.rotation.y=Math.PI;m.castShadow=true
  for(let h of [H-.962,H-.04])box(s*4.45,h,0,.45,.018,.018,0xfffbf1)
  box(s*4.23,H-.5,0,.053,.99,.029,0xfffbee)
  for(let j=0;j<10;j++)box(s*4,H+.082*j+.041,0,.026,.082,.026,j%2?0xff3d34:0xffffff)
  mesh(scene,new T.CylinderGeometry(.087,.087,.54,16),lit(0x00739c),x,2.32,0).castShadow=true
  mesh(scene,new T.CylinderGeometry(.092,.092,.068,16),lit(0xffcf16),x,2.6,0)
 }
 return net
}
// Seam channels and panel colours are defined on six rounded quads of a cube-sphere.
export function volleyball(scene){
 const ball=new T.Group();scene.add(ball)
 const pos=[],normal=[],colors=[],indices=[],M=30,N=11
 const map=(face,x,y)=>{
  const v=[V(1,y,-x),V(-1,y,x),V(x,1,-y),V(x,-1,y),V(x,y,1),V(-x,y,-1)][face].normalize()
  v.applyAxisAngle(V(.5,.8,.4).normalize(),.57*(v.x*v.x-v.z*v.z)+.48*v.y)
  return v
 }
 for(let face=0;face<6;face++)for(let k=0;k<3;k++){
  const col=new T.Color([[0x0660ca,0xffcc13,0xfffdf7],[0xfffdf7,0x0c65cb,0xffce08],[0xffcd09,0xfffdf7,0x0086d9]][face%3][k])
  const n=pos.length/3
  for(let i=0;i<=M;i++)for(let j=0;j<=N;j++){
   let x=2*i/M-1, y=(k+j/N)*2/3-1
   y+=.18*(1-x*x)*(1-y*y)
   const v=map(face,...(face<2?[y,-x]:[x,y]))
   const seam=j===0||j===N||i===0||i===M
   normal.push(...v.toArray());pos.push(...v.multiplyScalar(seam?.981:1).toArray())
   colors.push(...col.clone().multiplyScalar(seam?.47:1).toArray())
   if(i<M&&j<N){
    const a=n+i*(N+1)+j,b=a+N+1
    indices.push(a,b,a+1,b,b+1,a+1)
   }
  }
 }
 const geo=new T.BufferGeometry()
 for(const [key,array] of Object.entries({position:pos,normal,color:colors}))geo.setAttribute(key,new T.Float32BufferAttribute(array,3))
 geo.setIndex(indices)
 const sphere=mesh(ball,geo,lit(0xffffff,{vertexColors:true,roughness:.47,emissive:0x181208,side:T.DoubleSide}))
 sphere.castShadow=true;ball.scale.setScalar(.135)
 return ball
}
export function birds(scene){
 const flock=[]
 const white=lit(0xfffef4),grey=lit(0xe1e5e6,{side:T.DoubleSide}),black=lit(0x293c53,{side:T.DoubleSide})
 const egg=new T.SphereGeometry(1,10,8)
 const wing=(body,s)=>{
  const wing=new T.Group();body.add(wing)
  for(const tip of [false,true]){
   const vs=tip?[[.56,.107,.022],[.52,.098,-.095],[.665,.012,-.07],[.74,-.07,-.17]]:[[0,0,.103],[0,0,-.15],[.33,.19,.109],[.31,.17,-.099],[.56,.107,.022],[.52,.098,-.095]]
   const geo=new T.BufferGeometry().setFromPoints(vs.map(([x,y,z])=>V(s*x,y,z)))
   geo.setIndex(tip?[0,1,2,2,1,3]:[0,1,2,1,3,2,2,3,4,3,5,4])
   geo.computeVertexNormals()
   mesh(wing,geo,tip?black:grey)
  }
  return wing
 }
 for(let i=0;i<11;i++){
  const bird=new T.Group();scene.add(bird)
  mesh(bird,egg,white).scale.set(.073,.063,.227)
  mesh(bird,egg,white,0,.046,.186).scale.set(.054,.055,.075)
  mesh(bird,egg,lit(0xffa429),0,.035,.273).scale.set(.019,.016,.057)
  mesh(bird,egg,white,0,.02,-.195).scale.set(.106,.016,.13)
  flock.push({bird,wings:[wing(bird,1),wing(bird,-1)]})
 }
 return (t)=>{
  for(const [i,{bird,wings}] of flock.entries()){
   const a=(i<5?1:-1)*t*.154+i*.43+1.3
   const x=Math.cos(a)*(i<5?13:21)+i%2*2,y=4.45+(i*7%11)*.53+Math.sin(a*3+i)*.68,z=(i<5?-12:-22)+Math.sin(a)*(6+i%3)
   bird.position.set(x,y,z);bird.rotation.y=Math.atan2(-Math.sin(a)*2,Math.cos(a))+(i<5?0:Math.PI)
   bird.rotation.z=Math.sin(a)*.24
   wings.forEach((w,j)=>w.rotation.z=(j?-1:1)*(.06+Math.sin(6.6*t+i)*(.055+.37*Math.max(0,Math.sin(1.4*t+i)))))
  }
 }
}
export function softShadow(scene,r=.4){
 const map=canvasMap(64,64,(ctx)=>{
  let gradient=ctx.createRadialGradient(32,32,0,32,32,32)
  gradient.addColorStop(0,'rgba(49,22,9,.6)');gradient.addColorStop(.5,'rgba(57,29,18,.29)');gradient.addColorStop(1,'rgba(72,36,25,0)')
  ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64)
 })
 const s=mesh(scene,new T.PlaneGeometry(1,1),basic(0xffffff,{map,transparent:true,depthWrite:false}))
 s.rotation.x=-pi/2;s.renderOrder=1
 return (x,y,z,visible=true)=>{
  s.visible=visible;s.position.set(x,.021,z);s.scale.setScalar(r*(1+.28*y));s.material.opacity=.85/(.97+y*.3)
 }
}
export function effects(scene){
 const geom=new T.IcosahedronGeometry(1,0)
 const group=new T.Group();scene.add(group)
 const motes=[],pool=[]
 for(let j=0;j<110;j++)pool.push(mesh(group,geom,basic(0xffca6b,{transparent:true,depthWrite:false})))
 const add=(a,v,age,length,size,c,gravity,streak=false)=>{
  if(!pool.length)return
  const m=pool.pop();m.visible=true;m.material.color.set(c)
  motes.push({m,a,v,age,length,size,gravity,streak})
 }
 const length=15,track=new T.BufferGeometry()
 const coords=new T.BufferAttribute(new Float32Array((length+1)*6),3)
 const colors=new T.BufferAttribute(new Float32Array((length+1)*8),4)
 const indices=[]
 for(let j=0;j<length*2;j+=2)indices.push(j,j+1,j+2,j+2,j+1,j+3)
 track.setAttribute('position',coords);track.setAttribute('color',colors);track.setIndex(indices)
 const trail=mesh(group,track,basic(0xffffff,{vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false}))
 trail.frustumCulled=false
 const flareMap=canvasMap(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#fffdf2');g.addColorStop(.34,'#fff799aa');g.addColorStop(1,'#ff9d0300')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 const flare=new T.Sprite(new T.SpriteMaterial({map:flareMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 group.add(flare);flare.visible=false
 const pulse=mesh(group,new T.RingGeometry(.91,1,64),basic(0xffffff,{transparent:true,side:T.DoubleSide,depthWrite:false}));pulse.visible=false
 let pulseAt=-1
 function fire(e){
  const hit=e.kind==='hit',hard=hit&&['spike','line','cross','surge','serve','block','angleblock','jumpfloat'].includes(e.action),step=e.kind==='step'
  if(hit){
   pulseAt=e.t;pulse.position.copy(e.at);flare.position.copy(e.at);pulse.material.color.set(hard?0xffef6b:0xffffff)
  }
  for(let i=0;i<(step?6:hard?26:15);i++){
   const u=Math.random()*pi*2,r=hit?(hard?5.8:2.3)*(.4+Math.random()):Math.random()*1.5
   const v=hit?V(Math.sin(u)*r,Math.cos(u)*r,(Math.random()-.5)*r):V(Math.sin(u)*r,.6+Math.random()*1.32,Math.cos(u)*r)
   add(V().copy(e.at),v,0,.17+Math.random()*.21,hit?(hard?.023:.014):.012+Math.random()*.018,hit?(i%2?0xffef90:0xffffff):[0xeeb06e,0xffe89b,0xffefcc][i%3],hit?1:9.81,hit)
  }
 }
 function tick(t,dt,frames,camera){
  for(const m of pool)m.visible=false
  for(let i=motes.length-1;i>=0;i--){
   const p=motes[i],m=p.m,k=p.age+=dt
   m.position.copy(p.a).addScaledVector(p.v,k);m.position.y-=p.gravity*k*k*.5
   if(k>p.length||m.position.y<0){m.visible=false;pool.push(m);motes.splice(i,1);continue}
   m.material.opacity=1-k/p.length;m.scale.setScalar(p.size)
   if(p.streak){m.scale.z=p.size*(4+5*m.material.opacity);m.quaternion.setFromUnitVectors(V(0,0,1),p.v.clone().normalize())}
  }
  const d=t-pulseAt
  pulse.visible=d>=0&&d<.22
  if(pulse.visible){
   pulse.quaternion.copy(camera.quaternion);pulse.scale.setScalar(.16+d*2.18);pulse.material.opacity=.89-d*4
  }
  let j=frames.length-1
  while(j>0&&frames[j].t>t)j--
  flare.visible=d>=0&&d<.144
  if(flare.visible){flare.scale.setScalar(.59+2*d);flare.material.opacity=(1-d/.144)*.9}
  let count=0
  const axis=V(),eye=V(),q=V(),center=V()
  for(let i=0;i<=length&&j>i;i++){
   const current=frames[j-i],prior=frames[j-i-1]
   if(current.t<pulseAt-.01||current.ball.y<.14)break
   center.copy(current.ball)
   q.subVectors(current.ball,prior.ball)
   const speed=q.length()/Math.max(.001,current.t-prior.t)
   if(speed<2)break
   eye.subVectors(camera.position,center)
   axis.crossVectors(q,eye).normalize().multiplyScalar(.103*(1-i/length))
   const intensity=Math.min(.78,speed*.056)*(1-i/length)**1.42
   for(let k=0;k<2;k++){
    const l=k?1:-1
    coords.setXYZ(2*i+k,center.x+axis.x*l,center.y+axis.y*l,center.z+axis.z*l)
    colors.setXYZW(2*i+k,1,speed>9?.58:.96,speed>9?.09:.87,intensity*(k?1:.45))
   }
   count++
  }
  trail.visible=count>1
  track.setDrawRange(0,Math.max(0,count-1)*6);coords.needsUpdate=colors.needsUpdate=true
 }
 return {fire,tick,group,clear(){while(motes.length)pool.push(motes.pop().m);pulseAt=-1;pool.forEach(m=>m.visible=false)}}
}
export function groundMark(scene,color){
 const root=new T.Group();scene.add(root)
 for(let j=0;j<4;j++){
  const q=mesh(root,new T.RingGeometry(.41,.456,20,1,j*pi/2,1.32),basic(color,{transparent:true,opacity:.95,depthWrite:false,side:T.DoubleSide}))
  q.rotation.x=-pi/2
 }
 mesh(root,new T.RingGeometry(.48,.493,64),basic(0xffffff,{side:T.DoubleSide})).rotation.x=-pi/2
 root.position.y=.027
 return root
}
