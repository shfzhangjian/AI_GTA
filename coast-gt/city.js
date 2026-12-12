import * as T from 'three'

const matte=color=>new T.MeshLambertMaterial({color})
const glow=color=>new T.MeshBasicMaterial({color})
const box=new T.BoxGeometry(1,1,1)
const {sin,cos,PI}=Math
const cityPalette=[0x9cabbc,0x758ba6,0xa9a2a5,0xb8b5a4,0x8794a1,0x6e8097]
const railNames=['湖北路·二中','湖南路·安工大','雨山东路']

function texture(w,h,draw){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 draw(canvas.getContext('2d'),w,h)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return map
}
function panel(group,material,w,h,d,x,y,z){
 const mesh=new T.Mesh(box,material);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.receiveShadow=true;group.add(mesh)
 return mesh
}
function sign(label,subtitle,color){
 return new T.MeshBasicMaterial({map:texture(768,192,(ctx,w,h)=>{
  ctx.fillStyle='#111b2a';ctx.fillRect(0,0,w,h)
  ctx.fillStyle=color;ctx.fillRect(0,0,21,h)
  ctx.fillStyle='#f6f7ed';ctx.textAlign='center';ctx.font='bold 72px sans-serif';ctx.fillText(label,w/2,88)
  ctx.fillStyle='#bdcde0';ctx.font='bold 30px sans-serif';ctx.fillText(subtitle,w/2,150)
 })})
}
function buildings(group,track,isMetro,random){
 const wall=matte(0xffffff),roof=matte(0x667185)
 wall.map=texture(256,384,(ctx,w,h)=>{
  ctx.fillStyle=isMetro?'#bfc8ce':'#707d97';ctx.fillRect(0,0,w,h)
  for(let y=8;y<h-6;y+=22){
   ctx.fillStyle=isMetro?'#9faebc':'#53647f';ctx.fillRect(0,y-4,w,3)
   for(let x=8;x<w-5;x+=27){
    ctx.fillStyle=random()<(isMetro?.12:.31)?'#ffdb9f':isMetro?'#718ca6':'#35455f'
    ctx.fillRect(x,y,16,13)
    ctx.fillStyle='#24334b55';ctx.fillRect(x+7,y,2,13)
   }
  }
 })
 wall.emissive=new T.Color(isMetro?0x1a1926:0x818499)
 wall.emissiveMap=wall.map;wall.emissiveIntensity=isMetro?.10:.44
 const materials=[wall,wall,roof,roof,wall,wall]
 const lots=[],crowns=[]
 const road=track.road.filter((_,i)=>i%7===0),bounds=track.bounds
 for(let x=bounds.minX-165;x<bounds.maxX+161;x+=46)for(let z=bounds.minZ-164;z<bounds.maxZ+171;z+=47){
  const a=x+(random()-.5)*11,b=z+(random()-.5)*11
  if(road.some(p=>Math.hypot(a-p.x,b-p.z)<34))continue
  if(!isMetro&&((a+23)/281)**2+((b+26)/179)**2<1.28)continue
  if(isMetro&&Math.abs(a-29)<35)continue
  if(random()<.18)continue
  const h=(isMetro?12:15)+random()**2*(isMetro?57:72)
  const w=16+random()*17,d=15+random()*20
  const color=cityPalette[Math.floor(random()*cityPalette.length)]
  lots.push([a,b,w,h,d,color]);if(h>37)crowns.push([a,b,w*.56,3.2,d*.59,color,h])
 }
 function batch(list,material){
  const mesh=new T.InstancedMesh(box,material,list.length),object=new T.Object3D()
  list.forEach(([x,z,w,h,d,color,y=0],i)=>{
   object.position.set(x,y+h/2,z);object.scale.set(w,h,d);object.updateMatrix()
   mesh.setMatrixAt(i,object.matrix);mesh.setColorAt(i,new T.Color(color))
  })
  mesh.receiveShadow=true;mesh.castShadow=true;group.add(mesh)
 }
 batch(lots,materials);batch(crowns,roof)
}
function lake(group){
 const shape=new T.Shape()
 shape.absellipse(-23,26,251,165,0,PI*2)
 const geo=new T.ShapeGeometry(shape,64).rotateX(-PI/2)
 const water=new T.MeshLambertMaterial({color:0x284f7f,emissive:0x132640,emissiveIntensity:.38})
 water.map=texture(512,256,(ctx,w,h)=>{
  ctx.fillStyle='#85a6bc';ctx.fillRect(0,0,w,h)
  for(let i=0;i<380;i++){
   ctx.fillStyle=i%4?'#c9e8e320':'#435b7640'
   ctx.fillRect(i*97%w,i*71%h,12+(i*41)%101,1+i%2)
  }
 })
 const uv=geo.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)+274)/502,(uv.getY(i)+139)/330)
 const surface=new T.Mesh(geo,water);surface.position.y=.055;group.add(surface)
 const shore=new T.Mesh(new T.RingGeometry(.985,1.037,112).rotateX(-PI/2),matte(0x8496a6))
 shore.position.set(-23,.067,-26);shore.scale.set(251,1,165);group.add(shore)
 const pavement=matte(0xababaf),posts=matte(0x5d493c),roof=matte(0x344f5c)
 for(const [x,z] of [[-42,144],[-266,14],[74,-184]]){
  panel(group,pavement,13,.3,13,x,.14,z)
  for(const dx of [-4,4])for(const dz of [-4,4])panel(group,posts,.35,4.8,.35,x+dx,2.6,z+dz)
  const top=new T.Mesh(new T.ConeGeometry(8,2.8,4).rotateY(PI/4),roof)
  top.position.set(x,6,z);group.add(top)
 }
 const promenade=new T.Mesh(new T.RingGeometry(1.037,1.087,112).rotateX(-PI/2),matte(0x6b747f))
 promenade.position.copy(shore.position);promenade.scale.copy(shore.scale);group.add(promenade)
 const rail=matte(0x44515b),lamp=glow(0xffdab2)
 for(let i=0;i<29;i++){
  const angle=2*PI*i/29,x=-23+cos(angle)*266,z=-26+sin(angle)*175
  panel(group,rail,.16,3.6,.16,x,1.81,z)
  panel(group,lamp,.28,.26,.28,x,3.65,z)
 }

}
function viaduct(group,track){
 const concrete=matte(0x9aa7b0),under=matte(0x627381),steel=matte(0x59636f),white=matte(0xd6e2e6)
 const glass=matte(0x476078),stripe=glow(0xb7315b),lamps=glow(0xffefd3),red=glow(0xe55179)
 panel(group,concrete,14,1.55,1040,29,13,-90)
 panel(group,under,9,.6,1040,29,11.97,-90)
 for(const x of [23,35])panel(group,concrete,.38,1.05,1040,x,14.2,-90)
 for(const x of [25.15,26.75,31.25,32.85])panel(group,steel,.12,.15,1040,x,13.94,-90)
 const clear=(x,z)=>!track.road.some((p,i)=>i%3===0&&Math.hypot(x-p.x,z-p.z)<13.2)
 for(let z=-570;z<420;z+=33){
  if(clear(29,z)){
   panel(group,concrete,2.9,11.8,2.4,29,5.8,z)
   panel(group,concrete,8,1.05,2.6,29,11.3,z)
  }else if(clear(12,z)&&clear(46,z)){
   panel(group,concrete,36,1.4,2.5,29,10.8,z)
   for(const x of [12,46])panel(group,concrete,2.6,11.8,2.4,x,5.8,z)
  }
 }
 for(const [i,z] of [-310,-72,180].entries()){
  panel(group,concrete,21,1.3,91,29,13.65,z)
  panel(group,glass,22.4,3.9,90,29,16.27,z)
  panel(group,white,25,1.5,96,29,18.83,z)
  for(const side of [-1,1]){
   const x=29+side*11.3
   panel(group,stripe,.16,.37,91,x,18.29,z)
   for(let n=-7;n<8;n++)panel(group,white,.25,3.9,.28,x,16.25,z+n*5.75)
   const label=new T.Mesh(new T.PlaneGeometry(25,2.8),sign(railNames[i],'S2   /   宁 马 线','#cc3f68'))
   label.position.set(x+side*.13,16.55,z);label.rotation.y=side*PI/2;group.add(label)
  }
 }
 const train=new T.Group()
 for(let i=0;i<4;i++){
  const z=i*18.4
  panel(train,white,3.05,2.95,17.8,0,1.63,z)
  panel(train,glass,3.11,.92,16.55,0,2.075,z)
  for(const side of [-1,1]){
   panel(train,stripe,.055,.43,17.75,side*1.55,1.16,z)
   for(let j=-2;j<=2;j++)panel(train,white,.07,1.34,.16,side*1.57,2,z+j*2.8)
  }
  panel(train,glass,2.8,1.64,.08,0,2.04,z-8.91)
  if(i===0||i===3){
   const nose=z+(i===0?-8.98:8.98)
   for(const side of [-1,1])panel(train,i===0?lamps:red,.45,.15,.08,side*.9,.95,nose)
  }
 }
 group.add(train)
 return t=>{train.position.set(26,14,332-(t*20+321)%960)}
}

export function buildCity(group,track){
 const isMetro=track.id==='metro'
 let seed=isMetro?35121:80215
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 const ground=new T.Mesh(new T.PlaneGeometry(2100,1800).rotateX(-PI/2),matte(isMetro?0x7b8b89:0x4e645b))
 ground.receiveShadow=true;group.add(ground)
 buildings(group,track,isMetro,random)
 if(!isMetro){
  lake(group)
  const p=track.point(17,19),facade=matte(0x82797c),gate=new T.Group()
  gate.position.set(p.x,p.y,p.z);gate.rotation.y=-p.yaw
  for(const x of [-5.6,5.6])panel(gate,facade,.75,4.7,.65,x,2,0)
  panel(gate,facade,13.2,.4,2.1,0,4.9,0)
  const placard=new T.Mesh(new T.PlaneGeometry(10.4,2.6),sign('雨山湖公园','Y U S H A N   L A K E','#819fda'))
  placard.position.set(0,3.39,.47);gate.add(placard);group.add(gate)
 }
 const banners=isMetro?['湖北路·二中','湖南路·安工大','雨山东路']:['湖南路','湖西路','湖北路','雨山湖']
 const positions=isMetro?[120,610,track.L*.77]:[24,421,893,track.L*.84]
 for(const [i,s] of positions.entries()){
  const p=track.point(s,-10.5,4.1)
  const face=new T.Mesh(new T.PlaneGeometry(9,2.25),sign(banners[i],isMetro?'宁马线沿线 · MA’ANSHAN':'雨山湖街道赛 · MA’ANSHAN',isMetro?'#ce5376':'#6495ed'))
  face.position.set(p.x,p.y,p.z);face.rotation.y=-p.yaw;group.add(face)
  panel(group,matte(0x596472),.21,4.1,.21,p.x,p.y-2.6,p.z)
 }
 return isMetro?viaduct(group,track):null
}
