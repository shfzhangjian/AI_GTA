import * as T from 'three'

const {PI,sin,cos}=Math
export const atmospheres={
 city:{sky:['#17213e','#344372','#7889aa','#5c6992','#353d54'],fog:0x586d92,density:.00178,
  hemi:0xc4d5ff,ground:0x595875,sun:0xffcb9c,hemiPower:1.48,sunPower:1.56,shoulder:0x838993},
 metro:{sky:['#456698','#a1b8d1','#e5c5b6','#b5a9b0','#6f778f'],fog:0xc1bdc3,density:.00165,
  hemi:0xd9e6fa,ground:0x9d9692,sun:0xffdcc9,hemiPower:1.52,sunPower:2.20,shoulder:0x85888f},
 maanshan:{sky:['#769bb0','#c4dadd','#ebebd6','#718e87','#55746e'],fog:0xb9d1cf,density:.00265,
  hemi:0xd6edf2,ground:0x8ea285,sun:0xffead1,hemiPower:1.67,sunPower:2.19,shoulder:0x8a9074},
 tunnel:{sky:['#607c97','#a9bbc3','#f1d7b5','#a0a78a','#5e735f'],fog:0xb7bfb1,density:.00182,
  hemi:0xdce6ed,ground:0xa4a18d,sun:0xffecd0,hemiPower:1.64,sunPower:2.35,shoulder:0x929076},
 bridge:{sky:['#5182a6','#9bbccf','#e3dec1','#84a5a9','#67848b'],fog:0xa6c4ce,density:.00145,
  hemi:0xd8eeff,ground:0x85998e,sun:0xffedc2,hemiPower:1.64,sunPower:2.41,shoulder:0xa0a7a3},
 canyon:{sky:['#47354b','#966271','#ffce9b','#b78269','#8b584c'],fog:0xe8a47f,density:.0023,
  hemi:0xffddca,ground:0xc96848,sun:0xffbb8a,hemiPower:1.47,sunPower:2.84,shoulder:0xba805a}
}

export function skyFor(theme){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512
 const ctx=canvas.getContext('2d'),gradient=ctx.createLinearGradient(0,0,0,512)
 theme.sky.forEach((color,i)=>gradient.addColorStop([0,.3,.49,.62,1][i],color))
 ctx.fillStyle=gradient;ctx.fillRect(0,0,1024,512)
 const light=ctx.createRadialGradient(742,215,0,742,215,132)
 light.addColorStop(0,'#fff1cbcc');light.addColorStop(.27,'#fff1cb69');light.addColorStop(1,'#fff1cb00')
 ctx.fillStyle=light;ctx.fillRect(610,83,264,264)
 const sky=new T.CanvasTexture(canvas)
 sky.mapping=T.EquirectangularReflectionMapping;sky.colorSpace=T.SRGBColorSpace
 return sky
}

const matte=color=>new T.MeshLambertMaterial({color})
function put(group,geometry,material,x,y,z){
 const mesh=new T.Mesh(geometry,material);mesh.position.set(x,y,z);group.add(mesh);return mesh
}
function box(group,material,w,h,d,x,y,z){
 return put(group,new T.BoxGeometry(w,h,d),material,x,y,z)
}
function seeded(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
}

function terrain(group,color){
 const g=new T.PlaneGeometry(2700,2520).rotateX(-PI/2)
 const ground=put(group,g,matte(color),-240,-.65,0)
 ground.receiveShadow=true
 return ground
}

function roofGeometry(w,d,h){
 const coords=[],indices=[]
 const segments=10,bands=6
 for(let side of [-1,1]){
  const start=coords.length/3
  for(let i=0;i<=segments;i++){
   const x=i/segments*2-1
   for(let j=0;j<=bands;j++){
    const t=j/bands
    coords.push(x*w*.5,h*(1-t)**1.48+.69*Math.abs(x)**6*t*t,side*t*d*.5)
    if(i&&j){
     const a=start+i*(bands+1)+j,b=a-1,c=b-bands-1,e=c+1
     indices.push(a,b,c,a,c,e)
    }
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(coords,3));g.setIndex(indices);g.computeVertexNormals()
 return g
}
function pavilion(){
 const g=new T.Group()
 const plaster=matte(0xe7d7b5),timber=matte(0x803328),stone=matte(0x777970),gold=matte(0xf2bc58),lattice=matte(0x351f20)
 const tile=new T.MeshLambertMaterial({color:0x35414a,side:T.DoubleSide})
 box(g,stone,16,.93,11,0,.14,0);box(g,stone,15,.53,10,0,.86,0)
 for(let level=0;level<2;level++){
  const y=1.05+level*3.75,scale=1-level*.22
  box(g,plaster,11*scale,3.25,6.9*scale,0,y+1.57,0)
  for(const side of [-1,1]){
   const z=side*3.61*scale
   box(g,timber,12.2*scale,.27,.31,0,y+.11,z)
   box(g,timber,12.2*scale,.32,.35,0,y+2.96,z)
   for(let i=-3;i<=3;i++){
    const x=i*1.93*scale
    box(g,timber,.34,3.18,.34,x,y+1.65,z)
    if(i<3){
     const center=x+.965*scale
     box(g,lattice,1.19*scale,1.60,.08,center,y+1.6,z)
     box(g,timber,.10,1.65,.15,center,y+1.6,z+side*.02)
     box(g,timber,1.21*scale,.095,.15,center,y+1.65,z+side*.02)
    }
   }
  }
  put(g,roofGeometry(14.5*scale,9.7*scale,1.8*scale),tile,0,y+3.15,0)
  box(g,tile,14.4*scale,.19,.25,0,y+3.19+1.8*scale,0)
 }
 const placard=new T.CanvasTexture((()=>{
  const c=document.createElement('canvas');c.width=256;c.height=96
  const ctx=c.getContext('2d');ctx.fillStyle='#502820';ctx.fillRect(0,0,256,96)
  ctx.strokeStyle='#debb78';ctx.lineWidth=5;ctx.strokeRect(5,5,246,86)
  ctx.fillStyle='#ffe0a1';ctx.font='bold 48px serif';ctx.textAlign='center';ctx.fillText('太白楼',128,64)
  return c
 })())
 placard.colorSpace=T.SRGBColorSpace
 const sign=new T.MeshBasicMaterial({map:placard,side:T.DoubleSide})
 for(const side of [-1,1]){
  put(g,new T.PlaneGeometry(2.5,.93),sign,0,7.32,side*3.05).rotation.y=side===1?0:PI
  for(const x of [-4.5,4.5])put(g,new T.SphereGeometry(.32,10,8),gold,x,3.57,side*4.1).scale.y=1.38
 }
 return g
}

function river(group,track){
 const random=seeded(95682),wave=document.createElement('canvas')
 wave.width=512;wave.height=256
 const ctx=wave.getContext('2d')
 ctx.fillStyle='#64827b';ctx.fillRect(0,0,512,256)
 for(let i=0;i<350;i++){
  ctx.fillStyle=i%3?'#c2d7c01a':'#374d492c'
  ctx.fillRect(random()*512,random()*256,4+random()*70,1+random()*2)
 }
 const map=new T.CanvasTexture(wave);map.colorSpace=T.SRGBColorSpace
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(17,24);map.anisotropy=8
 const water=terrain(group,0xa4c0bd)
 water.material.map=map;water.position.y=0
 const bank=[0x607e70,0x789280,0x4f6d62].map(matte)
 for(let i=0;i<24;i++){
  const width=54+random()*140,height=17+random()*54
  const hill=put(group,new T.IcosahedronGeometry(1,2),bank[i%3],390+random()*470,-8,-660+i*61)
  hill.scale.set(width,height,65+random()*72);hill.rotation.y=random()*2*PI
 }
 const hull=matte(0x4b4a3c),trim=matte(0x9d5c36),cabin=matte(0xe5e0cb),cargos=[0xb15e38,0x666d69,0x4f6860].map(matte)
 for(let i=0;i<6;i++){
  const boat=new T.Group()
  boat.position.set(72+random()*92,.1,-590+i*225);boat.rotation.y=.2+random()*.5
  box(boat,hull,5.4,1.8,26,0,.38,0);box(boat,trim,5.25,.24,25.9,0,1.39,0)
  box(boat,cabin,4.5,2.67,4.1,0,2.73,8)
  for(let j=0;j<5;j++)box(boat,cargos[(i+j)%3],4.2,1.12,2.64,0,1.99,-8+j*2.85)
  group.add(boat)
 }
 const pavilionSite=track.point(19,18,-3)
 const hall=pavilion();hall.position.set(pavilionSite.x,pavilionSite.y,pavilionSite.z);hall.rotation.y=-pavilionSite.yaw-PI/2
 group.add(hall)
}

function mesas(group,track){
 terrain(group,0xaf6a4c)
 const random=seeded(21825),color=[0x91523d,0xb76a4e,0xb87f61,0x874c3b,0xd18a61].map(matte)
 const {minX,maxX,minZ,maxZ}=track.bounds
 const radiusX=(maxX-minX)/2,radiusZ=(maxZ-minZ)/2
 for(let i=0;i<32;i++){
  const t=(i+random()*.6)*2*PI/32,offset=50+random()*105
  const x=(minX+maxX)/2+cos(t)*(radiusX*1.46+offset),z=(minZ+maxZ)/2+sin(t)*(radiusZ*1.44+offset)
  const radius=28+random()*64,height=36+random()*94
  const mesasides=7+Math.floor(random()*5),rot=random()*PI
  let y=-4,r=radius*1.5
  for(let j=0;j<5;j++){
   const h=height*[.36,.13,.20,.11,.20][j],next=radius*[.99,.92,.84,.80,.73][j]
   const layer=put(group,new T.CylinderGeometry(next,r,h,mesasides,1),color[(i+j)%color.length],x,y+h/2,z)
   layer.rotation.y=rot;layer.scale.z=.64+Math.sin(t)**2*.48
   y+=h;r=next
  }
 }
 // 近处的风化岩块提供视差，远处台地维持开阔的地平线。
 for(let s=3;s<track.L;s+=22+random()*22){
  const d=13.8+random()*17,p=track.point(s,d,-2-(d-13.8)*.52)
  const rock=put(group,new T.IcosahedronGeometry(1,1),color[Math.floor(random()*color.length)],p.x,p.y,p.z)
  const size=.72+random()**1.5*4.2
  rock.scale.set(size,size*(.43+random()*.65),size*(.7+random()*.85));rock.rotation.y=random()*PI
 }
}

export function addScenery(group,track){
 if(track.id==='maanshan')river(group,track)
 if(track.id==='canyon')mesas(group,track)
}
