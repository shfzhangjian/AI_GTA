import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {mix,mod} from './tracks.js'
import {ribbon} from './render-resources.js'

const sides=[-1,1]
const {sin,cos,PI}=Math
const matte=(color,extra={})=>new T.MeshLambertMaterial({color,...extra})

function box(w,h,depth,x,y,z,yaw=0){
 return new T.BoxGeometry(w,h,depth).rotateY(-yaw).translate(x,y,z)
}

function mesh(group,geometry,material,{cast=false,receive=true}={}){
 const object=new T.Mesh(geometry,material)
 object.castShadow=cast;object.receiveShadow=receive;group.add(object)
 return object
}

function batch(group,parts,material,shadows){
 mesh(group,mergeGeometries(parts),material,shadows)
 for(const part of parts)part.dispose()
}

function ground(group,w,depth,x,y,z,material){
 return mesh(group,new T.PlaneGeometry(w,depth).rotateX(-PI/2).translate(x,y,z),material)
}

// The lower walls stay vertical and the crown curves away above both chase cameras.
function arch(j){
 if(j===0)return [-10,-.28]
 if(j===16)return [10,-.28]
 const angle=(j-1)*PI/14
 return [-10*cos(angle),4.48+4.16*sin(angle)]
}

export function tunnelRoadColor(track,s,d){
 const shelter=track.shelter(s)
 if(!shelter)return [1,1,1]
 const position=mod(s,track.L)
 const section=track.tunnels.find(({start,end})=>position>start&&position<end)
 const glow=(.5+.5*cos((position-section.start-6)*PI/9))**2
 const light=(.25+.32*glow)*(.86+.14*Math.abs(d)/6.4)
 return [1-shelter*(1-light*1.20),1-shelter*(1-light),1-shelter*(1-light*.82)]
}

function portalSign(label){
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=96
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#16272d';ctx.fillRect(0,0,512,96)
 ctx.strokeStyle='#ffbf64';ctx.lineWidth=4;ctx.strokeRect(3,3,506,90)
 ctx.textAlign='center';ctx.fillStyle='#fff2d5';ctx.font='bold 45px sans-serif'
 ctx.fillText(label,256,64)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 return new T.MeshBasicMaterial({map,side:T.DoubleSide})
}

export function buildTunnels(group,track){
 const {point,strip}=track
 const hill=matte(0xffffff,{side:T.DoubleSide,vertexColors:true,flatShading:true})
 const lining=matte(0xffffff,{side:T.DoubleSide,vertexColors:true})
 const frame=matte(0x929083,{side:T.DoubleSide})
 const curb=matte(0xa39b83,{side:T.DoubleSide})
 const trim=matte(0x3d4449)
 const lamp=new T.MeshBasicMaterial({color:0xffe1a2})
 const reflector=new T.MeshBasicMaterial({color:0x74ddd0})
 ground(group,2350,2300,-120,11.7,-20,matte(0x526448))
 for(const [index,{start,end}] of track.tunnels.entries()){
  const segment=new T.Group()
  segment.name='tunnel-'+(index+1)
  group.add(segment)
  const length=end-start
  const sections=Math.ceil(length/2)
  ribbon(segment,lining,sections,16,(i,j)=>{
   const s=start+i*length/sections
   const [d,y]=arch(j)
   const light=(.5+.5*cos((s-start-6)*PI/9))**3
   const entrance=1-track.shelter(s)
   const wall=.19+.19*light+.26*entrance+(j===0||j===16?.12:0)+(i%9===0?-.026:0)
   return [point(s,d,y),j/16,s/10,[wall*1.07,wall,wall*.88]]
  },true)

  // The surrounding ridge crosses above the bore and falls away on each side.
  const offsets=[-86,-64,-44,-29,-19,-13,-8,0,8,13,19,29,44,64,86]
  const shape=[0,.13,.42,.64,.74,.83,.93,1,.96,.82,.72,.61,.38,.14,0]
  const ridgeSteps=Math.ceil(length/6)
  function ridge(i,j){
   const t=i/ridgeSteps,s=start+t*length,d=offsets[j]
   const mound=13+33*sin(PI*t)**.7
   const noise=sin(i*2.37+j*3.71)*sin(i*.53+j*1.97)*3.2
   const base=shape[j]*(mound+noise)
   const y=Math.abs(d)<=13?Math.max(11.2,base):base+(12-strip(s).y)*(1-shape[j])
   const shade=.81+.23*sin(i*2.8+j*5.7)**2
   const stone=Math.abs(d)<=19&&(t<.16||t>.84)
   const color=stone?[.27,.24,.19]:[.13,.224,.114]
   return {s,d,y,color:color.map(c=>c*shade)}
  }
  function crest(row,d){
   const side=Math.sign(d),distance=Math.abs(d)
   const center=ridge(row,7).y,shoulder=ridge(row,7+side).y,edge=ridge(row,7+2*side).y
   return distance<8?mix(center,shoulder,distance/8):mix(shoulder,edge,(distance-8)/5)
  }
  ribbon(segment,hill,ridgeSteps,offsets.length-1,(i,j)=>{
   const {s,d,y,color}=ridge(i,j)
   return [point(s,d,y),j/3,s/12,color]
  })

  const fixtures=[],bulbs=[],markers=[]
  for(let s=start+6;s<end-2;s+=18){
   for(const side of sides){
    const p=point(s,side*4.2,8.05)
    fixtures.push(box(.78,.15,2.53,p.x,p.y,p.z,p.yaw))
    bulbs.push(box(.57,.09,2.22,p.x,p.y-.109,p.z,p.yaw))
   }
  }
  for(let s=start+8;s<end-4;s+=9)for(const side of sides){
   const p=point(s,side*9.93,1.21)
   markers.push(box(.17,.17,.53,p.x,p.y,p.z,p.yaw))
  }
  batch(segment,fixtures,trim)
  batch(segment,bulbs,lamp)
  batch(segment,markers,reflector)
  for(const [s,out,row] of [[start,-1,0],[end,1,ridgeSteps]]){
   for(const side of sides)ribbon(segment,hill,6,4,(i,j)=>{
    const edge=i===0?{d:side*10.8,y:crest(row,side*10.8)}:ridge(row,7+side*(i+1))
    const y=mix(11.4-strip(s).y,edge.y+.28,j/4)
    const cut=(.79+.16*sin(i*6.22+j*2.65)**2)*(j===4?.91:1)
    return [point(s+out*(j===4?0:.9*sin(j*.93)),edge.d,y),i/5,j/4,[.25*cut,.23*cut,.19*cut]]
   })
   ribbon(segment,hill,1,14,(i,j)=>{
    const [edge,y]=arch(j+1)
    const d=edge*1.09
    return [point(s,d,i?crest(row,d)+.28:y*1.10),j/14,i,[.22,.20,.16]]
   })
   ribbon(segment,frame,2,16,(i,j)=>{
    const [d,y]=arch(j)
    const face=i===1?1:0
    return [point(s+out*(i===2?-.25:.62),d*(1+.16*face),y+Math.max(0,y)*.19*face),j/16,i]
   },true)
   const sign=portalSign(index===0?'峡岭 1 号隧道':'峡岭 2 号隧道')
   for(const side of sides){
    const p=point(s+out*.66,side*10.7,2.65)
    mesh(segment,box(1.27,5.7,1.1,p.x,p.y,p.z,p.yaw),frame,{cast:true})
   }
   const p=point(s+out*.70,0,9.35)
   const signGeometry=new T.PlaneGeometry(6.0,1.06).rotateY(-p.yaw+(out===1?PI:0)).translate(p.x,p.y,p.z)
   mesh(segment,signGeometry,sign)
  }
  for(const side of sides){
   ribbon(segment,curb,sections,2,(i,j)=>
    [point(start+i*length/sections,side*[9.40,9.47,10.02][j],j?.21:-.06),j/2,i])
   ribbon(segment,lining,sections,1,(i,j)=>[
    point(start+i*length/sections,side*9.988,1.39+j*.22),i,j,[.10,.29,.25]
   ])
  }
 }
}

function cable(a,b){
 const from=new T.Vector3(a.x,a.y,a.z),to=new T.Vector3(b.x,b.y,b.z)
 const direction=to.clone().sub(from)
 const rotation=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),direction.clone().normalize())
 return new T.CylinderGeometry(.105,.105,direction.length(),6).applyQuaternion(rotation).translate(...from.lerp(to,.5))
}

function waterTexture(){
 const canvas=document.createElement('canvas')
 canvas.width=256;canvas.height=256
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#8eb6ac';ctx.fillRect(0,0,256,256)
 for(let i=0;i<900;i++){
  const x=(i*61.37)%256,y=(i*31.93)%256,w=3+(i*13)%32
  ctx.fillStyle=i%5===0?'#e1e8d02c':'#03545624'
  ctx.fillRect(x,y,w,.9+(i%3)*.38)
  if(x+w>256)ctx.fillRect(x-256,y,w,.9+(i%3)*.38)
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping
 map.repeat.set(50,12);map.anisotropy=8
 return map
}

export function buildBridges(group,track){
 const {point,strip}=track
 const water=waterTexture()
 ground(group,2650,446,-65,.05,0,new T.MeshPhongMaterial({color:0x609a9b,map:water,shininess:22}))
 const floodplain=matte(0x6b7751),bank=matte(0x928a73,{side:T.DoubleSide})
 const concrete=matte(0xc0c6c7,{side:T.DoubleSide}),deck=matte(0x788287,{side:T.DoubleSide})
 const cables=matte(0xe0ac69),pilot=new T.MeshBasicMaterial({color:0xff5252})
 const surf=new T.MeshBasicMaterial({color:0xb9ded6,transparent:true,opacity:.32})
 const quay=new T.Group();group.add(quay)
 for(const side of sides){
  ground(quay,2650,985,-65,3.0,side*714,floodplain)
  ribbon(quay,bank,1,1,(i,j)=>[{x:-1390+2650*i,y:j?3.0:.08,z:side*(j?222:207)},i,j])
  const buildings=[],roofs=[]
  for(let i=0;i<22;i++){
   const x=-640+i*38,z=side*(492+(i*57)%122),height=9+(i*13)%33,w=15+(i*19)%15,depth=14+(i*17)%15
   buildings.push(box(w,height,depth,x,3+height*.5,z))
   roofs.push(box(w+.8,.6,depth+.8,x,3.2+height,z))
  }
  batch(quay,buildings,matte(side>0?0x9aada8:0x8d9f9e))
  batch(quay,roofs,deck)
 }
 const ships=[]
 for(const [x,z,yaw] of [[-117,-73,.5],[254,91,PI-.44],[-445,128,-.35]]){
  const ship=new T.Group();group.add(ship);ships.push({ship,x,z,yaw})
  const hull=new T.Shape()
  hull.moveTo(-4,-11);hull.lineTo(-4,12);hull.lineTo(0,17);hull.lineTo(4,12);hull.lineTo(4,-11);hull.lineTo(2.9,-14);hull.lineTo(-2.9,-14);hull.closePath()
  mesh(ship,new T.ExtrudeGeometry(hull,{depth:1.8,bevelEnabled:false}).rotateX(-PI/2).translate(0,-.25,0),matte(0x37474b))
  mesh(ship,box(6.7,1.2,15,0,1.78,1.8),matte(0x835a48))
  mesh(ship,box(5.8,3.22,5.0,0,2.98,8),concrete)
  mesh(ship,box(5.95,.34,5.15,0,4.73,8),deck)
  mesh(ship,new T.PlaneGeometry(5,21).rotateX(-PI/2).translate(0,.10,22),surf,{receive:false})
 }
 for(const [index,{start,end,towers}] of track.bridges.entries()){
  const span=new T.Group();span.name='bridge-'+(index+1);group.add(span)
  const steps=Math.ceil((end-start)/3)
  const next=track.bridges[index+1]?.start??track.bridges[0].start+track.L
  for(const side of sides){
   const d=[6.38,10.08,10.08,9.4,0]
   const rise=[-.03,-.15,-.99,-2.35,-2.62]
   ribbon(span,deck,steps,d.length-1,(i,j)=>
    [point(start+i*(end-start)/steps,side*d[j],rise[j]),j/3,i],true)
   ribbon(span,concrete,steps,3,(i,j)=>
    [point(start+i*(end-start)/steps,side*[9.23,9.49,9.77,9.93][j],[.03,.94,.94,-.17][j]),j/3,i])
   const approachSteps=Math.ceil((next-end)/4)
   ribbon(span,bank,approachSteps,2,(i,j)=>{
    const s=end+i*(next-end)/approachSteps
    const grade=strip(s).y-2.93
    return [point(s,side*[10,12,15+grade*.60][j],[-.10,-grade*.38,-grade][j]),j,i/4]
   })
  }
  const piers=[],crossbeams=[],stays=[],beacons=[]
  for(let s=start+18;s<end-10;s+=46){
   const p=strip(s)
   const height=p.y-2.2
   piers.push(box(7.3,height,3.35,p.x,height*.5,p.z,p.yaw))
   piers.push(box(17.8,1.05,3.67,p.x,height-.24,p.z,p.yaw))
  }
  for(const s of towers){
   for(const side of sides){
    const foot=point(s,side*11.3)
    const x=foot.x,z=foot.z
    piers.push(box(3.88,foot.y+2.65,6.2,x,(foot.y+2.65)*.5,z,foot.yaw))
    const top=point(s,side*10.9,36.8)
    const bottom=point(s,side*11.3,0)
    const leg=new T.BoxGeometry(2.55,37.4,3.65).rotateZ(side*.0107).rotateY(-foot.yaw)
    piers.push(leg.translate((top.x+bottom.x)*.5,foot.y+18.4,(top.z+bottom.z)*.5))
    beacons.push(box(.33,.33,.33,top.x,top.y+.54,top.z,top.yaw))
    for(const direction of sides)for(let i=0;i<7;i++){
     const anchor=point(s+direction*(22+12*i),side*9.70,.80)
     const saddle=point(s,side*10.90,19.5+2.3*i)
     stays.push(cable(anchor,saddle))
    }
   }
   for(const [y,width,height] of [[10.2,22.2,2.02],[30,22.1,1.19]]){
    const p=point(s,0,y)
    crossbeams.push(box(width,height,2.76,p.x,p.y,p.z,p.yaw))
   }
  }
  batch(span,piers,concrete,{cast:true})
  batch(span,crossbeams,deck,{cast:true})
  batch(span,stays,index===0?cables:matte(0x9bc3c8))
  batch(span,beacons,pilot)
 }
 return time=>{
  water.offset.set(time*.010,time*-.007)
  for(const {ship,x,z,yaw} of ships){
   const distance=34*sin(time*.013)
   ship.position.set(x-sin(yaw)*distance,.07*sin(time*1.3+x),z+cos(yaw)*distance)
   ship.rotation.y=yaw
  }
 }
}
