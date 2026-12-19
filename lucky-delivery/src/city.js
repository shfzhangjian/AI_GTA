import * as T from 'three'
import {patrolModels} from './patrol'
import {kindness} from './kindness'
import {pedestrians,fixtures,obstacle,pedestrian,walk} from './contact'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import data from '../assets/Rider.glb'
export const places=[
 ['阿婆汤馆',0,0,-34,1],['快乐公寓',1,-46,60,-1],
 ['甜甜烘焙',1,0,34,1],['星光剧场',0,-46,-60,-1],
 ['乌龙茶社',0,-46,32,1],['摸鱼大厦',1,-92,14,1],
 ['好彩花店',1,46,60,1],['幸福里',0,-92,-14,1],
 ['快印小铺',0,46,-14,1],['追风球馆',1,92,-60,-1],
 ['巷口烧烤',1,-46,-32,1],['不夜书店',0,92,32,-1],
 ['老王水产',0,0,60,-1],['云朵酒店',1,0,-60,-1],
 ['熊猫饭庄',0,46,78,1],['向阳小区',1,-92,-60,1]
].map(([name,axis,s,l,side],i)=>({name,axis,s,l,side,x:axis?l:s+side*4.6,z:axis?s+side*4.6:l,i}))
export const grid=[-92,-46,0,46,92]
export const cars=Array.from({length:20},(_,i)=>({kind:'car',hx:i%2?1.84:.98,hz:i%2?.98:1.84,wait:0,bump:0,axis:i%2,s:grid[(i>>1)%5],dir:i<10?1:-1,l:((i*73+134)%208)-104,v:5+i%4,color:['#eb4d41','#33bcd4','#fff6dc','#ff9d14','#a18cf0'][i%5]}))
export function traffic(dt,rider){
 walk(dt,cars,rider)
 for(const c of cars){
   let d=Math.min(...grid.map(k=>(k-c.l)*c.dir).filter(d=>d>=0))
   const other=cars.some(o=>o.axis!==c.axis&&Math.abs(o.s-c.l)<11&&Math.abs(o.l-c.s)<8)
   c.wait=Math.max(0,c.wait-dt);c.bump=Math.max(0,c.bump-dt)
   function ahead(o,range,width){
    let along=((c.axis?o.x:o.z)-c.l)*c.dir
    return along>0&&along<range&&Math.abs(c.axis?o.z-c.z:o.x-c.x)<width
   }
   c.stopped=c.wait>0||(other&&d>6&&d<10&&c.axis)||
    pedestrians.some(a=>a.span>3&&ahead(a,4,1.58))||
    (rider&&ahead(rider,4.6,1.59)&&((rider.police?.writing)||c.braking> .19))
   c.braking=rider&&ahead(rider,4.6,1.59)?(c.braking||0)+dt:0
   c.velocity=c.stopped?0:c.v*c.dir
   if(!c.stopped)c.l+=c.dir*c.v*dt
   if(Math.abs(c.l)>105)c.l=-105*c.dir
   const lane=c.s+(c.axis?1:-1)*c.dir*2.75
   c.x=c.axis?c.l:lane;c.z=c.axis?lane:c.l
 }
}
traffic(0)
const V=T.Vector3,pi=Math.PI
export const clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const wall=(x,z,r=0)=>Math.abs(x)>99-r||Math.abs(z)>99-r||(Math.abs(x-Math.round(x/46)*46)>7.7-r&&Math.abs(z-Math.round(z/46)*46)>7.7-r)
export function route(p,q){
 // Project both ends onto the nearest street and compare the two possible bends.
 let snap=x=>clamp(Math.round(x/46)*46,-92,92),sx=snap(p.x),sz=snap(p.z)
 let axis=Math.abs(p.x-sx)>Math.abs(p.z-sz)?1:0
 let a=axis?{x:p.x,z:sz}:{x:sx,z:p.z},b=q.axis?{x:q.l,z:q.s}:{x:q.s,z:q.l}
 let list=[p,a]
 if(axis!==q.axis)list.push(axis?{x:b.x,z:a.z}:{x:a.x,z:b.z})
 else if((axis?sz:sx)!==q.s){
  let c=axis?p.x:p.z
  let k=grid.reduce((best,x)=>Math.abs(x-c)*1.05+Math.abs(x-q.l)<Math.abs(best-c)*1.05+Math.abs(best-q.l)?x:best)
  list.push(axis?{x:k,z:sz}:{x:sx,z:k},axis?{x:k,z:q.s}:{x:q.s,z:k})
 }
 list.push(b,q)
 return list
}
function texture(label,bg,fg='#fff8dc',w=512,h=144){
 let can=document.createElement('canvas');can.width=w;can.height=h
 const ctx=can.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h)
 ctx.lineWidth=5;ctx.strokeStyle=fg;ctx.strokeRect(8,8,w-16,h-16)
 ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.font='1000 '+Math.min(h*.69,w*.86/label.length)+'px Microsoft YaHei,sans-serif'
 ctx.lineWidth=2;ctx.strokeText(label,w/2,h*.54);ctx.fillText(label,w/2,h*.54)
 let t=new T.CanvasTexture(can);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
export async function makeCity(){
 pedestrians.length=fixtures.length=0
 const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
 document.querySelector('#street').append(renderer.domElement)
 const cam=new T.PerspectiveCamera(64,1,.04,275),ortho=new T.OrthographicCamera(-22,22,22,-22,.1,200)
 scene.add(cam,ortho);scene.background=new T.Color(0x74d9ff);scene.fog=new T.Fog(0xc0efff,40,134)
 scene.add(new T.HemisphereLight(0xfffaff,0xffdcdb,1.86))
 const sun=new T.DirectionalLight(0xfff2c5,2.04);sun.position.set(32,60,25);scene.add(sun)
 // Pool the static street geometry by shape, keeping the whole district under a few dozen draw calls.
 const box=new T.BoxGeometry(),round=new T.IcosahedronGeometry(.5,1),tube=new T.CylinderGeometry(.5,.5,1,10),flat=new T.PlaneGeometry()
 const pools=new Map(),dummy=new T.Object3D()
 function add(g,c,x,y,z,w,h,d,ry=0,rz=0){
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,ry,rz);dummy.updateMatrix()
  if(!pools.has(g))pools.set(g,[])
  pools.get(g).push([dummy.matrix.clone(),new T.Color(c)])
 }
 const block=(...a)=>add(box,...a),ball=(...a)=>add(round,...a),post=(...a)=>add(tube,...a)
 function plane(parent,map,x,y,z,w,h,ry=0){
  const obj=new T.Mesh(flat,new T.MeshBasicMaterial({map,transparent:true,side:T.FrontSide}))
  obj.position.set(x,y,z);obj.scale.set(w,h,1);obj.rotation.y=ry;parent.add(obj);return obj
 }
 const dark=0x303b54,ivory=0xfff3d3
 block(0x626981,0,0,0,250,.03,250)
 for(let axis=0;axis<2;axis++)for(let s of grid){
  let strip=(o,l,w,d,c,h)=>block(c,axis?l:s+o,h,axis?s+o:l,axis?d:w,.012,axis?w:d)
  for(let l=-92;l<92;l+=46){
   for(let k=0;k<7;k++)strip(0,l+11+k*4,.17,2.15,0xffdb70,.025)
   for(let side of [-1,1]){
    strip(side*5.93,l+23,.14,33,ivory,.026)
    for(let k=0;k<10;k++)strip(-4.96+k*1.1,l+(side>0?8:38),.57,2,0xe8ede9,.03)
   }
  }
 }
 let seed=8765
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const colors=[0xffcb8f,0xffe1ba,0xd9e3cf,0xffada3,0x95dadd,0xf8e5c6]
 const signs=['#c83d31','#157a85','#d6486a','#345481','#ba4827','#32866d']
 function tree(x,z){
  obstacle('tree',x,z,.39)
  post(0x9b5a41,x,1.6,z,.34,3.1,.34)
  ball(0x3ba173,x,3.4,z,3.4,3.6,3.5);ball(0x89cd50,x-.46,4.32,z,2.9,2.7,2.9)
  ball(0x9ddb55,x+.8,4,z+.62,2.05,2.25,2.2)
  post(0x55576b,x-.36,.056,z-.45,3.5,.019,3.3)
 }
 for(let x=-69;x<92;x+=46)for(let z=-69;z<92;z+=46){
  block(0xc9c5bf,x,.099,z,33.5,.16,33.5)
  for(let a of [-1,1])for(let b of [-1,1]){
   const h=7+Math.floor(rand()*4)*3,X=x+a*6.93,Z=z+b*6.93
   block(colors[Math.floor(rand()*6)],X,h/2,Z,13.82,h,13.82)
   block(ivory,X,h,Z,14.2,.46,14.2)
   block(dark,X,h+.23,Z,13.88,.15,13.88)
   block(0xafbcca,X,h+.85,Z,5,1.5,5)
   for(let axis=0;axis<2;axis++){
    const side=axis?b:a
    let put=(c,u,y,v,w,H,d)=>block(c,axis?X+u:X+v*side,y,axis?Z+v*side:Z+u,axis?w:d,H,axis?d:w)
    put(dark,0,1.7,6.93,13.6,3.45,.19)
    for(let k=-5;k<=5;k+=2.5){
     put(0x4b839b,k,1.77,7.06,2.21,2.9,.07)
     put(0x8dcdd2,k,2.53,7.11,2.2,.58,.05)
     put(0xffcf84,k,1.3,7.11,2.2,.11,.05)
    }
    let color=signs[Math.floor(rand()*6)]
    put(color,0,4.23,7.14,13.9,1.56,.54)
    for(let j=0;j<14;j++)put(j%2?ivory:color,j-6.5,3.26,7.55,.999,.46,1.37)
    for(let y=6.24;y<h;y+=3){
     for(let u of [-4.8,-1.6,1.6,4.8]){
      put(0x425778,u,y,6.96,2.36,1.89,.14)
      put(0x76bbd3,u,y+.1,7.05,2.12,1.45,.08)
      put(ivory,u,y,7.13,.1,1.72,.09)
      put(ivory,u,y-.92,7.15,2.6,.18,.47)
     }
    }
    for(let u of [-5.7,5.7]){
     const xx=axis?X+u:X+side*8,zz=axis?Z+side*8:Z+u
     ball(0xff3324,xx,2.71,zz,.78,.86,.78);post(0xffb30d,xx,2.68,zz,.19,1.24,.19)
    }
   }
   tree(x+a*15.24,z+b*15.24)
  }
  for(let k of [-1,1]){
   tree(x+k*15.05,z);tree(x,z+k*15.05)
   obstacle('lamp',x+15*k,z+4,.19)
   post(dark,x+15*k,2.8,z+4,.16,5.6,.16)
   block(dark,x+16.1*k,5.53,z+4,2.35,.19,.2)
   block(ivory,x+17*k,5.42,z+4,1.04,.19,.53)
  }
 }
 const labels=new T.Group();scene.add(labels)
 // One crossing per block and street, on the painted zebra stripes.
 for(let axis=0;axis<2;axis++)for(let s of grid)for(let l=-92;l<92;l+=46){
  const along=l+(((s+l)/46+axis)%2===0?8:38)
  const phase=(s===0&&l===0)?-4.8:((pedestrians.length*37)%115-57)*.1
  pedestrian(axis?along:s,axis?s:along,1-axis,6.22,phase)
 }
 // Sidewalk life, planters, bollards and street stalls.
 for(let axis=0;axis<2;axis++)for(let s of grid)for(let side of [-1,1])for(let l=-69;l<92;l+=46){
   if(Math.abs(s+side*10)>100)continue
   let place=(fn,c,u,y,v,w,h,d)=>fn(c,axis?l+u:s+v*side,y,axis?s+v*side:l+u,axis?w:d,h,axis?d:w)
   const propAt=(kind,u,v,w,d)=>obstacle(kind,axis?l+u:s+v*side,axis?s+v*side:l+u,axis?w:d,axis?d:w)
   for(let u of [-11,11]){
    propAt('flowers',u,7.81,2.22,.76)
    place(block,0x9f5e43,u,.47,7.81,2.22,.64,.76)
    for(let k=-1;k<=1;k++)place(ball,k===1?0x80ca36:0x54b658,u+k*.65,1,7.8,1.09,.87,.97)
   }
   for(let u of [-13,-9,9,13]){
    propAt('post',u,6.62,.21,.21)
    place(post,dark,u,.56,6.62,.18,.8,.18)
    place(post,0xffca31,u,.81,6.62,.2,.12,.2)
   }
   let u=3.4*(rand()<.5?-1:1)
   pedestrian(axis?l+u:s+7.03*side,axis?s+7.03*side:l+u,axis,1.4,rand()*2-1)
   if(rand()>.6){
    propAt('stall',-u,7.44,1.46,.91)
    place(block,0xcc3a24,-u,.78,7.44,1.46,1.22,.91)
    place(block,ivory,-u,1.38,7.44,1.59,.18,1.02)
    place(post,dark,-u,1.99,7.64,.069,1.46,.069)
    place(ball,0xf45122,-u,2.66,7.6,2.6,.65,2.27)
   }
 }
 const shops=['好吃面馆','天天便利','老街茶馆','福气饺子','一口香','开心药房','春风照相','鲜果铺']
 for(let s of grid)for(let axis=0;axis<2;axis++)for(let side of [-1,1])for(let l=-69;l<92;l+=46)for(let k of [-1,1]){
  if(Math.abs(s+side*10)>100)continue
  let a=l+k*7
  let q=places.find(e=>e.axis===axis&&e.s===s&&e.side===side&&Math.abs(e.l-a)<7)
  let name=q?q.name:shops[Math.floor(rand()*8)]
  let pos=s+side*8.59
  plane(labels,texture(name,q?'#e33b22':signs[Math.floor(rand()*6)]),axis?a:pos,4.23,axis?pos:a,5.8,1.47,axis?(side>0?pi:0):-side*pi/2)
 }
 for(let side of [-1,1])for(let a=-104;a<=104;a+=4){
  block(ivory,a,.65,side*99.7,3.98,1.3,.42)
  block(ivory,side*99.7,.65,a,.42,1.3,3.98)
  if(a%8===0){tree(a,side*102);tree(side*102,a)}
  if(a%12===0){
   let h=12+rand()*42
   block(0x82b4d5,a,h/2,side*119,11,h,13);block(0x98bcd8,side*119,h/2,a,13,h,11)
   for(let y=3;y<h;y+=3.6){
    block(0xc4ebfa,a,y,side*112.4,9.5,1.5,.27)
    block(0xbcefff,side*112.4,y,a,.27,1.5,9.5)
   }
  }
 }
 for(let j=0;j<26;j++){
  let a=j*2.4,x=Math.cos(a)*83,z=Math.sin(a)*83
  for(let k=0;k<4;k++)ball(0xffffff,x+k*4,22+6*Math.sin(j)+3*Math.sin(k),z,13,8,12)
 }
 for(let [g,list] of pools){
  let mesh=new T.InstancedMesh(g,new T.MeshLambertMaterial(),list.length)
  list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});scene.add(mesh)
 }
 function prop(parent,c,x,y,z,w,h,d,g=box){
  let mesh=new T.Mesh(g,new T.MeshLambertMaterial({color:c}));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);return mesh
 }
 for(const c of cars){
  let o=c.obj=new T.Group();scene.add(o)
  prop(o,c.color,0,.65,0,1.83,.76,3.64)
  prop(o,dark,0,1.24,-.24,1.61,.62,2.12)
  prop(o,c.color,0,1.58,-.24,1.66,.13,2.16)
  prop(o,c.color,0,1.28,-.51,1.64,.57,.115)
  for(let s of [-1,1]){
   prop(o,ivory,s*.59,.78,1.835,.44,.215,.04)
   ;(c.lights??=[]).push(prop(o,0xf42b31,s*.54,.77,-1.835,.5,.24,.04))
   for(let b of [-1,1])prop(o,0x242539,s*.87,.39,b*1.16,.73,.24,.73,tube).rotation.z=pi/2
  }
  prop(o,0x434862,0,.044,0,2.1,.02,4.1,tube)
 }
 // Batched articulated walkers. Synchronize the visible walk cycle and collision centres.
 const crowd=new T.InstancedMesh(round,new T.MeshLambertMaterial(),pedestrians.length*16)
 const shadowCrowd=new T.InstancedMesh(tube,new T.MeshBasicMaterial({color:0x444960}),pedestrians.length)
 for(const obj of [crowd,shadowCrowd]){obj.frustumCulled=false;obj.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(obj)}
 const shades=[0xfc5640,0x57c8ef,0xffbc1f,0x33b78a,0xa681fe,0xf078a1]
 const pivot=new T.Object3D(),mat=new T.Matrix4(),tint=new T.Color()
 function drawPeople(p,t){
  let n=0,m=0
  const part=(c,x,y,z,w,h,d,rx=0,rz=0)=>{
   dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,0,rz);dummy.updateMatrix()
   crowd.setMatrixAt(n,mat.multiplyMatrices(pivot.matrix,dummy.matrix))
   crowd.setColorAt(n++,tint.setHex(c))
  }
  for(const a of pedestrians){
   if(dist(p,a)>77||(!rider.visible&&dist(p,a)<.6))continue
   const alert=a.startle>0,hop=alert?Math.sin(Math.min(1,a.startle/.51)*pi)*.35:0
   const stride=a.moving?Math.sin(a.gait):0,skin=0xffbc88,shirt=shades[a.id%6]
   const y=a.span<3||Math.abs(a.u)>6.14?.18:.045
   shadowCrowd.setMatrixAt(m++,mat.makeScale(.88,.015,.7).setPosition(a.x,y+.01,a.z))
   pivot.position.set(a.x,y+hop,a.z)
   pivot.rotation.y=alert?Math.atan2(p.x-a.x,p.z-a.z):(a.axis?pi*.5:0)+(a.dir<0?pi:0)
   pivot.updateMatrix()
   const bob=.045*Math.abs(stride)
   part(shirt,0,.91+bob,0,.77,.89,.56)
   part(skin,0,1.51+bob,0,.705,.724,.665)
   part(a.id%5===0?0xb1adad:0x33253b,0,1.708+bob,-.04,.754,.49,.704)
   if(a.id%3===0)part(shirt,0,1.81+bob,.14,.81,.166,.84)
   for(const k of [-1,1]){
    part(dark,k*.126,1.51+bob,.304,.062,.105,.047)
    part(dark,k*.159,.362,k*.114*stride,.24,.674,.265,k*stride*-.48)
    part(0x261d31,k*.16,.114,.054+k*.23*stride,.261,.198,.39)
    part(shirt,k*.375,alert?1.24:.98+bob,-k*stride*.12,.207,.55,.218,k*stride*.6,alert?-k*.65:k*.24)
    part(skin,k*(alert?.56:.426),alert?1.5:.733+bob,-k*stride*.242,.208,.22,.22)
   }
  }
  crowd.count=n;shadowCrowd.count=m
  crowd.instanceMatrix.needsUpdate=shadowCrowd.instanceMatrix.needsUpdate=true
  if(crowd.instanceColor)crowd.instanceColor.needsUpdate=true
 }
 const rider=(await new GLTFLoader().parseAsync(await (await fetch(data)).arrayBuffer(),'' )).scene
 scene.add(rider)
 const head=rider.getObjectByName('Rider'),cat=rider.getObjectByName('Mao'),scarf=rider.getObjectByName('Scarf')
 const wheels=['WheelRear','WheelFront'].map(s=>rider.getObjectByName(s))
 plane(rider,texture('冲冲冲','#ffbb00','#312437'),0,1.124,1.17,.61,.204)
 plane(rider,texture('8888','#248dcc'),0,.406,1.048,.31,.133)
 const shade=prop(scene,0x33354b,0,.06,0,1.8,.02,2.95,tube)
 const dash=new T.Group();cam.add(dash)
 prop(dash,0xfbad12,0,-.362,-.54,.71,.32,.41,round)
 prop(dash,0x172339,0,-.304,-.55,1.04,.049,.06)
 prop(dash,0x282c42,0,-.25,-.52,.304,.145,.076,round)
 prop(dash,0x78ebf4,0,-.24,-.49,.232,.092,.058,round)
 for(let s of [-1,1]){
  prop(dash,0x2f3451,s*.386,-.211,-.56,.021,.226,.021).rotation.z=-s*.5
  prop(dash,0x1b2238,s*.452,-.11,-.56,.205,.121,.085,round)
  prop(dash,0x88cdea,s*.452,-.11,-.546,.179,.097,.084,round)
  prop(dash,0x202439,s*.378,-.309,-.524,.144,.149,.14,round)
  prop(dash,0xffba00,s*.368,-.39,-.44,.175,.195,.245,round)
 }
 // Customer and shopkeepers wait on the pavement.
 const npc=new T.Group();scene.add(npc)
 const jacket=prop(npc,0xf16b32,0,1.02,0,.85,.94,.58,round)
 prop(npc,0xffb583,0,1.74,0,.8,.79,.75,round)
 const hair=prop(npc,0x292233,0,1.96,-.023,.855,.49,.79,round)
 for(let s of [-1,1]){
  prop(npc,0x2c2631,.135*s,1.74,.348,.061,.093,.051,round)
  prop(npc,0x234068,.18*s,.45,0,.24,.54,.24)
  prop(npc,0x202439,.18*s,.244,.057,.26,.15,.38)
  prop(npc,0xffb583,.45*s,1.11,0,.18,.57,.17,tube).rotation.z=s*.55
 }
 prop(npc,0xaf3925,0,1.59,.335,.147,.037,.052,round)
 const live=new T.Group();head.add(live)
 prop(live,0x15203b,0,1.67,0,.295,.196,.15)
 prop(live,0xff2525,0,1.69,.08,.072,.07,.027,round)
 const holder=new T.Group();dash.add(holder)
 prop(holder,0x111b33,-.22,-.218,-.484,.106,.181,.03)
 plane(holder,texture('导航','#068681','#ffffff',128,214),-.22,-.218,-.466,.093,.163)
 const helmet=prop(head,0xfff8db,0,1.45,.499,.36,.068,.027)
 const dest=new T.Group();scene.add(dest)
 const ring=new T.Mesh(new T.RingGeometry(2.14,2.45,48),new T.MeshBasicMaterial({color:0xffd319,side:T.DoubleSide}))
 ring.rotation.x=-pi/2;ring.position.y=.21;dest.add(ring)
 const halo=new T.Mesh(new T.CylinderGeometry(2.3,2.3,1.2,40,1,true),new T.MeshBasicMaterial({color:0xffce17,transparent:true,opacity:.28,side:T.DoubleSide}))
 halo.position.y=.69;dest.add(halo)
 const pin=prop(dest,0xff5b16,0,3,0,.95,1.28,.95,new T.ConeGeometry(.5,1,6));pin.rotation.z=pi
 const targetSign=new T.Sprite(new T.SpriteMaterial({depthTest:false,depthWrite:false}));dest.add(targetSign);targetSign.renderOrder=30
 let last
 const dots=new T.InstancedMesh(new T.CylinderGeometry(.185,.185,.025,8),new T.MeshBasicMaterial({color:0x50ffed}),180)
 dots.frustumCulled=false;scene.add(dots)
 const player=new T.Group();scene.add(player)
 prop(player,0xff5e18,0,2,0,3.05,4.8,3.05,new T.ConeGeometry(.5,1,3)).rotation.x=-pi/2
 const patrolDraw=patrolModels(scene,prop,round,tube,texture,plane,wall)
 const mirror=new T.PerspectiveCamera(51,2.35,.08,125)
 const good=kindness(scene,rider,prop,round,tube,box)
 let w=0,h=0,boost=0,lastTime=0
 return function draw(p,q,path,view,t,cut){
  let ar=innerWidth/innerHeight
  boost+=(clamp((p.v-5)/15,0,1.2)-boost)*(1-Math.exp(-Math.max(0,t-lastTime)*5))
  lastTime=t
  if(view!==2){
   const fov=(ar<1?77:64)+boost*8
   if(Math.abs(cam.fov-fov)>.04){cam.fov=fov;cam.updateProjectionMatrix()}
  }
  if(w!==innerWidth||h!==innerHeight){
   w=innerWidth;h=innerHeight;renderer.setPixelRatio(Math.min(devicePixelRatio,1.45,Math.sqrt(2350000/(w*h))));renderer.setSize(w,h)
   cam.aspect=ar;cam.fov=ar<1?77:64;cam.updateProjectionMatrix()
   let hh=ar<1?21/ar:26
   Object.assign(ortho,{left:-hh*ar,right:hh*ar,top:hh,bottom:-hh});ortho.updateProjectionMatrix()
  }
  const doing=cut?.type==='good'
  const ticketCam=patrolDraw(p,t,ar,!cut)
  good.stage.visible=!!doing
  dots.visible=npc.visible=dest.visible=!cut
  crowd.visible=shadowCrowd.visible=!doing
  for(const c of cars)c.obj.visible=!doing&&(!cut||dist(p,c)>6)&&(!ticketCam||dist(p,c)>9)&&(!p.police||dist(p.police,c)>3.4)
  if(doing){
   player.visible=dash.visible=rider.visible=shade.visible=false
   labels.visible=true;scene.fog.near=19;scene.fog.far=78
   renderer.render(scene,good.draw(cut.id,cut.t,ar));return
  }
  drawPeople(p,t)
  for(let c of cars){
   c.obj.position.set(c.x,0,c.z)
   c.obj.rotation.y=(c.axis?pi/2:0)+(c.dir<0?pi:0)
   c.obj.rotation.z=Math.sin(c.bump*28)*c.bump*.19
   for(const lamp of c.lights)lamp.material.emissive.setHex(c.stopped?0xff1000:0)
  }
  let dx=Math.sin(p.a),dz=-Math.cos(p.a)
  rider.position.set(p.x,.037,p.z);rider.rotation.order='YXZ';rider.rotation.y=-p.a;rider.rotation.z=-p.turn*.165+Math.sin(p.bump*30)*p.bump*.48
  rider.rotation.x=Math.sin(p.bump*21)*p.bump*.16
  shade.position.set(p.x-.16,.062,p.z-.11);shade.rotation.y=-p.a
  live.visible=p.gear[4]>0;holder.visible=p.gear[3]>0;helmet.visible=p.gear[5]>0
  rider.visible=shade.visible=view!==1;dash.visible=view===1;player.visible=view===2
  head.rotation.x=-.045+.024*Math.sin(t*6);cat.rotation.z=.095*Math.sin(t*5)+p.bump*.8;scarf.rotation.x=.2*Math.sin(t*11)
  wheels.forEach(o=>o.rotation.x=-p.roll)
  player.position.set(p.x+dx*2.25,.1,p.z+dz*2.25);player.scale.set(.78,.52,.78);player.rotation.y=-p.a
  dest.position.set(q.x,0,q.z);pin.position.y=2.6+.27*Math.sin(5*t)
  if(last!==q){
   npc.position.set(q.axis?q.x:q.s+q.side*7.24,0,q.axis?q.s+q.side*7.24:q.z)
   npc.rotation.y=q.axis?(q.side>0?pi:0):-q.side*pi/2
   jacket.material.color.set(signs[q.i%6]);hair.material.color.set(q.i===1?0xaaa9b1:0x312034)
   last=q;targetSign.material.map?.dispose();targetSign.material.map=texture((q.i%2?'送达 · ':'取货 · ')+q.name,'#16243d','#ffea64',640,128);targetSign.material.needsUpdate=true
  }
  targetSign.visible=dist(p,q)<48&&dist(p,q)>5;targetSign.position.y=view===2?6:3.87;targetSign.position.z=view===2?-3:0
  let size=view===2?10:clamp(dist(p,q)*.245,2.3,7);targetSign.scale.set(size,size/5,1)
  let n=0
  for(let i=1;i<path.length;i++){
   let a=path[i-1],b=path[i],d=dist(a,b)
   for(let f=0;f<d&&n<180;f+=1.65)dots.setMatrixAt(n++,new T.Matrix4().makeTranslation(a.x+(b.x-a.x)*f/d,.092,a.z+(b.z-a.z)*f/d))
  }
  dots.count=n;dots.instanceMatrix.needsUpdate=true
  scene.fog.near=view===2?130:40;scene.fog.far=view===2?220:134;labels.visible=view!==2
  if(ticketCam){
   dots.visible=dest.visible=npc.visible=player.visible=dash.visible=crowd.visible=shadowCrowd.visible=false
   rider.visible=shade.visible=labels.visible=true
   renderer.render(scene,ticketCam);return
  }
  if(cut?.type==='idle'){
   let look=p.a+.84+.12*Math.sin(t*.46)
   if(wall(p.x+Math.sin(look)*5,p.z-Math.cos(look)*5,.5))look=p.a-.84
   cam.fov=ar<1?64:49;cam.updateProjectionMatrix()
   cam.position.set(p.x+Math.sin(look)*4.95,2.32,p.z-Math.cos(look)*4.95)
   cam.lookAt(p.x-(ar>1?1.05:0)*Math.cos(look),ar<1?.19:1.22,p.z-(ar>1?1.05:0)*Math.sin(look))
   renderer.render(scene,cam)
  }else if(view===2){
   ortho.position.set(p.x,90,p.z);ortho.up.set(0,0,-1);ortho.lookAt(p.x,0,p.z);renderer.render(scene,ortho)
  }else{
   let back=0
   if(!view)for(let i=.12;i<=5.8;i+=.12){if(wall(p.x-dx*i,p.z-dz*i,-.3))break;back=i}
   if(!view&&back<2.9){back=3.2;cam.position.y=5.5}
   cam.position.set(p.x-dx*back,back?2.45+back*.225:1.88,p.z-dz*back)
   if(!view&&wall(cam.position.x,cam.position.z,-.3)){rider.visible=false;dash.visible=true;cam.position.set(p.x,1.88,p.z);back=0}
   cam.lookAt(cam.position.x+dx,cam.position.y-(back?.23:.113),cam.position.z+dz)
   dash.rotation.z=-p.turn*.085+Math.sin(p.bump*36)*p.bump*.14
   cam.rotateZ(Math.sin(p.bump*41)*p.bump*.043)
   renderer.render(scene,cam)
   if(p.police?.chasing){
    const mw=Math.round(Math.min(w*.28,h*.34)),mh=Math.round(mw/2.35)
    const x=Math.round((w-mw)/2),y=h-mh-Math.round(ar<1?h*.205:h*.144)
    rider.visible=dash.visible=dots.visible=dest.visible=npc.visible=false
    mirror.position.set(p.x,1.9,p.z);mirror.lookAt(p.x-dx,1.81,p.z-dz)
    renderer.setScissorTest(true);renderer.setScissor(x,y,mw,mh);renderer.setViewport(x,y,mw,mh)
    renderer.render(scene,mirror)
    renderer.setScissorTest(false);renderer.setViewport(0,0,w,h)
   }
  }
 }
}
