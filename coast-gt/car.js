import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {strip,ang,colors} from './physics.js'
import {fleet,normalizeBuild} from './garage.js'
import {buildElectricBody} from './electric-cars.js'
function tex(w,h,draw){
 const a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'),w,h)
 let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
const material=(color,metalness=.15,roughness=.44)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide})
const V=T.Vector3
export function makeCar(id,model=fleet[0],build=normalizeBuild(model)){
 const player=id===0,car=new T.Group(),body=new T.Group(),wheels=[]
 const apex=model.id==='apex',vortex=model.id==='vortex',retro=model.id==='slide'
 car.add(body)
 const paint=new T.MeshPhysicalMaterial({color:player?build.paint:colors[id],roughness:.225,metalness:.31,clearcoat:1,clearcoatRoughness:.115,side:T.DoubleSide,envMapIntensity:1.18})
 const glass=material(0x101922,.65,.13),black=material(0x0c0c0f,.38,.38),rubber=material(0x141417,.03,.82),silver=material(0xbac0c7,.91,.18),dark=material(0x252528,.58,.285),red=material(0x670508,.26,.21),brake=new T.MeshBasicMaterial({color:0xff3022,side:T.DoubleSide}),led=new T.MeshBasicMaterial({color:0xffd6a5,side:T.DoubleSide}),white=new T.MeshBasicMaterial({color:0xf0feff,side:T.DoubleSide})
 const parts=new Map()
 function add(m,g,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z)
  if(!parts.has(m))parts.set(m,[])
  if(g.index){const expanded=g.toNonIndexed();g.dispose();g=expanded}
  parts.get(m).push(g)
 }
 function block(m,w,h,l,x,y,z,r=0,rx=0,ry=0,rz=0){
  add(m,r&&player?new RoundedBoxGeometry(w,h,l,2,r):new T.BoxGeometry(w,h,l),x,y,z,rx,ry,rz)
 }
 function line(m,pts,r){
  add(m,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(x=>new V(...x))),player?24:10,r,player?8:5,false))
 }
 function surface(m,rows,segments,fn,reverse=false){
  const pos=[],indices=[],uv=[]
  for(let j=0;j<=rows;j++)for(let i=0;i<=segments;i++){
   pos.push(...fn(i/segments,j/rows,i,j));uv.push(i/segments,j/rows)
   if(i*j){let a=j*(segments+1)+i,b=a-1,c=a-segments-1,d=c-1
    indices.push(...(reverse?[a,c,b,b,c,d]:[a,b,c,b,d,c]))}
  }
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices);g.computeVertexNormals();add(m,g)
 }
 const plate=new T.MeshBasicMaterial({map:tex(384,104,(c,w,h)=>{c.fillStyle='#101217';c.fillRect(0,0,w,h);c.strokeStyle='#444';c.lineWidth=6;c.strokeRect(4,4,w-8,h-8);c.fillStyle='white';c.font='bold 58px sans-serif';c.textAlign='center';c.fillText(player?(model.plate??({coast:'COAST GT',apex:'APEX R',vortex:'VORTEX V8',slide:'NIGHT RS'}[model.id])):'GT   0'+id,192,74)})})
 if(model.electric){
  const addPlane=(material,w,h,x,y,z)=>add(material,new T.PlaneGeometry(w,h),x,y,z)
  buildElectricBody(model,build,{block,line,surface,addPlane},{paint,glass,black,dark,brake,led,white,plate,accent:material(0xe13a34,.48,.38)})
 }else{
  // 可变截面车身，轮拱及后翼子板
  const profiles=[[-2.25,.76,.47,.46],[-2.18,.875,.586,.585],[-1.98,.963,.65,.706],[-1.72,.994,.7,.805],[-1.36,1.005,.74,.863],[-1.03,.975,.762,.824],[-.73,.946,.77,.773],[-.35,.931,.78,.759],[.21,.932,.79,.768],[.65,.966,.797,.79],[.98,1.016,.8,.87],[1.34,1.054,.82,.92],[1.65,1.044,.865,.91],[1.87,1.017,.885,.88],[2.05,.979,.89,.84],[2.143,.914,.856,.791],[2.177,.85,.77,.74]]
  function profile(z){
   let i=1;while(i<profiles.length-1&&profiles[i][0]<z)i++
   let a=profiles[i-1],b=profiles[i]
   return a.map((v,j)=>v+(b[j]-v)*(z-a[0])/(b[0]-a[0]))
  }
  const N=player?142:60
  function outline(z){
   const [,w,h,f]=profile(z),q=Math.min(Math.abs(z-1.345),Math.abs(z+1.35)),ry=q<.39?.349+Math.sqrt(.39**2-q**2):.151,arch=Math.min(1,Math.max(0,(.55-q)*6))
   return [[0,h],[.46*w,h-.004],[.64*w,h+(f-h)*.4-.014],[.82*w,f-.021],[.90*w,f],[.94*w,f-.012],[.983*w,f-.06],[w,Math.max(ry+.023,f-.151)],[w-.016+arch*.019,ry+(f-.17-ry)*.41],[w-.047+arch*.041,ry+.017],[w-.064+arch*.045,ry],[w-.13,ry-.018]]
  }
  for(const sign of [-1,1]){
   surface(paint,11,N,(t,u,i,j)=>{let z=-2.25+t*4.425,a=outline(z)[j];return [a[0]*sign,a[1],z]},sign<0)
   block(black,.21,.103,1.91,sign*.91,.137,0,.028)
   block(paint,.085,.09,1.84,sign*.942,.226,0,.03)
   line(black,[[sign*.953,.52,.82],[sign*.963,.43,.641],[sign*.956,.285,.578]],.043)
   block(dark,.027,.026,.17,sign*.94,.692,.395,.009)
   line(dark,[[sign*.834,.81,-.57],[sign*.982,.882,-.6],[sign*1.042,.91,-.61]],.025)
   block(black,.23,.108,.163,sign*1.075,.925,-.61,.052,0,sign*-.32)
   block(silver,.171,.068,.014,sign*1.077,.925,-.526,.006,0,sign*-.32)
  }
  block(rubber,1.76,.38,4.27,0,.332,0,.11)
  // 玻璃座舱、车顶、前后风挡与窗框
  const roof=[[-1.064,.77,.743,.729],[-.9,.875,.752,.736],[-.66,1.043,.756,.719],[-.387,1.213,.738,.684],[-.256,1.258,.719,.672],[.02,1.304,.71,.649],[.35,1.31,.704,.644],[.62,1.291,.693,.646],[.843,1.24,.7,.652],[1.16,1.115,.707,.663],[1.483,.972,.716,.681],[1.78,.856,.726,.69]]
  for(const station of roof){
   station[0]+=model.roofShift??0
   station[1]=.76+(station[1]-.76)*(model.roof??1)
   if(retro&&station[1]>1.2){station[1]=Math.max(1.25,station[1]);station[2]+=.045}
  }
  const roofPt=(j,t)=>{let [z,h,w]=roof[j];return [(2*t-1)*w,h-.067*(2*t-1)**2,z]}
  for(let [from,to,m] of [[0,3,glass],[3,8,paint],[8,11,glass]]){
   surface(m,to-from,20,(t,u,i,j)=>roofPt(j+from,t),true)
  }
  for(let a of [-1,1]){
   const side=(j,u)=>{
    let [z,h,w]=roof[j];return [a*(w*u+(.839+.043*Math.cos(z*2))*(1-u)),(.755+.024*z)*(1-u)+(h-.067)*u,z]}
   surface(glass,5,8,(t,u,i)=>side(i,u),a>0)
   surface(paint,6,3,(t,u,i)=>side(i+8,u),a>0)
   line(paint,roof.map((p,j)=>side(j,1)),.031)
   line(paint,roof.map((p,j)=>side(j,.045)),.042)
   line(paint,[side(8,1),side(8,.6),side(8,0)],.032)
   line(black,[side(6,1),side(6,0)],.017)
   line(paint,[side(9,1),side(10,.83),side(11,.45)],.066)
  }
  // 前脸、进气格栅、灯带
  block(paint,1.85,.384,.28,0,.371,-2.116,.094)
  block(black,1.3,.203,.07,0,.31,-2.24,.034)
  block(black,1.87,.066,.35,0,.131,-2.137,.03)
  for(const a of [-1,1]){
   block(black,.29,.235,.14,a*.737,.341,-2.18,.057,0,-a*.21)
   block(glass,.353,.066,.287,a*.738,.655,-1.993,.031,-.34,-a*.21)
   block(white,.321,.032,.066,a*.748,.663,-2.075,.015,-.34,-a*.21)
  }
  if(player&&model.id!=='coast'){
   const trim=material(apex?0xa9f8ff:vortex?0x1a1e24:0xe2d4fc,.5,.27)
   for(const side of [-1,1]){
    block(trim,retro?.27:.45,.072,.039,side*.665,.59,-2.22,.02,0,-side*.14)
    if(retro)block(white,.235,.108,.033,side*.66,.623,-2.27,.027)
    if(apex)block(black,.126,.095,.51,side*.95,.2,-1.83,.018)
   }
   if(vortex){
    block(black,.67,.081,.68,0,.723,-1.32,.035)
    block(dark,1.97,.052,.37,0,.11,-2.15,.019)
   }
  }
  // 车尾采用双曲面灯带和下扩散器
  const tail=[[.151,.891,2.14],[.315,.972,2.195],[.402,.978,2.228],[.467,.983,2.247],[.552,.985,2.244],[.608,.976,2.223],[.65,.963,2.207],[.73,.959,2.208],[.794,.927,2.19],[.85,.882,2.154],[.89,.774,2.094]]
  function tailpt(t,j){
   let [y,w,z]=tail[j],x=t*w
   return [x,y-.034*t*t,z-.173*t**4]
  }
  surface(paint,tail.length-1,40,(t,v,i,j)=>tailpt(t*2-1,j))
  for(const a of [-1,1]){
   surface(paint,tail.length-1,3,(t,v,i,j)=>{let [x,y,z]=tailpt(a,j);return [x+a*t*(.986-Math.abs(x)),y,z-t*.23]},a>0)
  }
  block(black,1.89,.244,.49,0,.244,2.008,.094)
  block(dark,1.78,.051,.5,0,.118,1.998,.022)
  for(let i of [-.795,-.626,-.465,-.302,.302,.465,.626,.795]){
   block(black,.035,.165,.418,i,.152,2.091,.009,-.229)
  }
  for(const a of [-1,1]){
   block(black,.585,.132,.112,a*.611,.369,2.171,.057,0,a*.237)
   if(player)for(let i=0;i<13;i++)block(dark,.009,.09,.009,a*(.35+i*.04),.375,2.284-i*.0094)
   const tips=vortex?[.59,.79]:apex?[.51]:retro?[.73]:[.109]
   for(const offset of tips){
    const size=vortex?.075:retro?.105:.089
    add(silver,new T.CylinderGeometry(size,size,.164,24),a*offset,.241,2.23,Math.PI/2)
    add(black,new T.CylinderGeometry(size*.85,size*.85,.168,24),a*offset,.241,2.233,Math.PI/2)
   }
  }
  const lamps=[[-.988,.697,.002],[-.94,.711,.04],[-.86,.713,.055],[-.68,.72,.063],[-.561,.719,.059],[-.49,.743,.036],[-.365,.748,.033],[0,.75,.033],[.365,.748,.033],[.49,.743,.036],[.561,.719,.059],[.68,.72,.063],[.86,.713,.055],[.94,.711,.04],[.988,.697,.002]]
  if(retro){
   for(let side of [-1,1]){
    block(black,.67,.253,.083,side*.557,.663,2.21,.063,0,-side*.058)
    for(let x of [.43,.66]){
     add(red,new T.CylinderGeometry(.099,.099,.033,24),side*x,.668,2.26,Math.PI/2)
     add(brake,new T.CylinderGeometry(.071,.071,.035,24),side*x,.668,2.274,Math.PI/2)
     add(led,new T.CylinderGeometry(.038,.038,.038,18),side*x,.668,2.285,Math.PI/2)
    }
   }
  }else if(apex||vortex){
   for(let side of [-1,1]){
    const center=side*(apex?.59:.66),width=apex?.66:.52
    block(black,width,.169,.07,center,.705,2.212,.028,0,-side*.1,side*.13)
    block(red,width*.93,.096,.068,center,.706,2.241,.023,0,-side*.1,side*.13)
    block(brake,width*.87,.039,.039,center,.72,2.271,.013,0,-side*.1,side*.13)
    block(led,width*.71,.014,.018,center,.729,2.297,.005,0,-side*.1,side*.13)
    if(apex)block(brake,.026,.154,.04,side*.878,.67,2.208,.01,0,-side*.1,-side*.2)
   }
   if(vortex)block(dark,.55,.09,.09,0,.7,2.243,.02)
  }else for(let [m,d,w,offset] of [[black,.013,1.19,0],[red,.019,1,0],[brake,.022,.42,.009],[led,.024,.143,.012]]){
   surface(m,1,lamps.length-1,(t,u,i)=>{let [x,y,h]=lamps[i];return [x,y+h*(u*2-1)*w+offset,2.207+d-.102*x**4]})
  }

  block(black,.538,.161,.054,0,.5,2.244,.021)
  add(plate,new T.PlaneGeometry(.5,.132),0,.498,2.273)
  block(black,1.056,.024,.031,0,.896,1.794,.01)
  if(player)for(let i=0;i<6;i++)block(dark,.94-i*.032,.015,.039,0,.914+i*.022,1.701-i*.052,.006,.4)
  if(build.wing==='lip'){
   block(paint,1.85,.097,.235,0,.922,2.077,.04,-.19)
   block(black,1.83,.028,.09,0,.974,2.155,.013)
  }else{
   const high=build.wing==='gt',raise=high?.20:0
   for(let a of [-1,1]){
    block(black,.049,.37+raise,.121,a*.395,1.077+raise/2,1.914,.015,.38)
    block(dark,.094,.028,.232,a*.395,.892,1.864,.012)
    block(black,.032,high?.224:.162,high?.51:.398,a*1.016,1.236+raise,2.01,.015,-.11)
    if(player)for(let z of [1.912,2.111])block(silver,.036,.014,.013,a*1.016,1.244+raise,z)
   }
   block(black,2.04,.05,high?.43:.323,0,1.245+raise,2.007,.022,-.11)
   block(dark,2.031,.033,.03,0,1.276+raise,2.16,.012)
  }
 }
 const rimStyle=build.wheels==='bronze'?{color:0xb78953,spokes:6}:build.wheels==='black'?{color:0x30343a,spokes:5}:model.electric?{color:0x4c545d,spokes:model.id==='yu7-max'?5:10}:null
 const wheelRadius=model.wheelRadius??.357
 const rimPaint=rimStyle?material(rimStyle.color,build.wheels==='bronze'?.69:.3,.32):silver
 car.scale.set(model.width??1,1,model.length??1)
 for(let [m,gs] of parts){
  const o=new T.Mesh(mergeGeometries(gs),m);o.castShadow=true;o.receiveShadow=true;body.add(o);gs.forEach(g=>g.dispose())
 }
 for(let a of [-1,1])for(let b of [-1,1]){
  const axle=new T.Group(),wheel=new T.Group()
  axle.position.set(a*(b<0?.86:.909),wheelRadius-.002,b*1.347);axle.add(wheel);car.add(axle)
  wheel.scale.set(1,wheelRadius/.357,wheelRadius/.357)
  wheels.push({axle,wheel,steer:b<0})
  const ring=(m,r,l,d)=>{let w=new T.Mesh(new T.CylinderGeometry(r,r,l,player?36:20).rotateZ(Math.PI/2),m);w.position.x=d*a;wheel.add(w)}
  ring(rubber,.357,.29,0);ring(dark,.283,.3,0);ring(black,.25,.307,0)
  if(player){
   ring(silver,.205,.311,0)
   let spokes=[],count=rimStyle?.spokes??10
   for(let i=0;i<count;i++){
    spokes.push(new T.BoxGeometry(.036,rimStyle?.05:.034,.226).translate(a*.167,0,.142).rotateX(i*2*Math.PI/count))
   }
   wheel.add(new T.Mesh(mergeGeometries(spokes),rimStyle?rimPaint:dark));spokes.forEach(g=>g.dispose())
   ring(black,.067,.37,0);ring(rimPaint,.026,.372,0)
   let rim=new T.Mesh(new T.TorusGeometry(.278,.009,6,40).rotateY(Math.PI/2),rimPaint);rim.position.x=a*.157;wheel.add(rim)
  }
 }
 const contact=new T.Mesh(new T.PlaneGeometry(3.5,6.5),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:tex(128,256,(c,w,h)=>{
  c.filter='blur(9px)';c.fillStyle='rgba(7,3,7,.92)';c.fillRect(22,36,84,184)
 })}));contact.rotation.x=-Math.PI/2;contact.position.y=.057;car.add(contact)
 function pose(c){
  const a=(c.track?.strip??strip)(c.s),rel=ang(c.yaw-a.yaw),jitter=c.skid*.007*Math.sin(c.spin)
  car.position.set(c.x,c.y+.019+jitter,c.z)
  car.rotation.set(a.h*Math.cos(rel)+a.bank*Math.sin(rel),-c.yaw,a.bank*Math.cos(rel)-a.h*Math.sin(rel),'YXZ')
  body.rotation.set(c.pitch,0,c.roll)
  for(let w of wheels){w.wheel.rotation.x=-c.spin;if(w.steer)w.axle.rotation.y=-c.rack}
  brake.color.set(c.brake>.05?0xffb4a1:0xfe1912);led.color.set(c.brake>.05?0xffeee2:0xff6046)
  red.emissive.set(c.brake>.05?0xff0600:0x560000)
 }
 return {car,pose}
}
