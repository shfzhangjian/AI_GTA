// Landmark geometry is local to each site, with one instanced draw per
// material. The rail service uses the replicated simulation clock.
import * as T from 'three'
import {groundHeight} from './maps.js'
const red=0xf3431d,white=0xece9df,steel=0xb3bfc9,glass=0x25465d,dark=0x364352
const axis=new T.Vector3(0,1,0)
function batch(root,x,y,z){
  const group=new T.Group()
  group.position.set(x,y,z)
  root.add(group)
  const dummy=new T.Object3D(),rows=[],lit=[]
  function box(x,y,z,w,h,d,color,yaw=0,light=false){
    dummy.position.set(x,y,z)
    dummy.rotation.set(0,yaw,0)
    dummy.scale.set(w,h,d)
    dummy.updateMatrix()
    ;(light?lit:rows).push([dummy.matrix.clone(),color])
  }
  function beam(a,b,r,color){
    const u=new T.Vector3(...a),v=new T.Vector3(...b)
    dummy.position.copy(u).lerp(v,.5)
    dummy.scale.set(r,u.distanceTo(v)+r*.14,r)
    dummy.quaternion.setFromUnitVectors(axis,v.sub(u).normalize())
    dummy.updateMatrix()
    rows.push([dummy.matrix.clone(),color])
  }
  function close(){
    for(const list of [rows,lit]){
      if(!list.length)continue
      const m=new T.InstancedMesh(new T.BoxGeometry(),list===lit?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:.62,metalness:.14}),list.length)
      const tint=new T.Color()
      list.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,tint.setHex(color))})
      m.castShadow=m.receiveShadow=list===rows
      m.computeBoundingSphere()
      group.add(m)
    }
    return group
  }
  return {box,beam,close}
}
function broadcast(root,y,t){
  const {box,beam,close}=batch(root,t.x,y,t.z)
  // Four curved, splayed legs carry two glass observation galleries.
  const rings=[[0,24],[14,19],[25,15.2],[37,12.6],[48,10.7],[58,9.5],[68,8.6],[78,8],[87,7.5],[98,7],[110,6.1],[121,5.4],[133,4.5],[144,3.9],[155,3.4],[166,2.8],[177,2.4],[188,2.1],[201,1.82],[212,1.38]]
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]]
  const at=(i,[h,r])=>[corners[i][0]*r,h,corners[i][1]*r]
  box(0,4,0,34,8,34,white)
  box(0,7,0,34.2,1.8,34.2,glass)
  box(0,46,0,4.3,92,4.3,steel)
  for(const [i,current] of rings.entries()){
    if(!i)continue
    const h=current[0],last=rings[i-1],color=h<=78||h>107&&h<=144||h>166&&h<=188||h>201?red:white
    for(let j=0;j<4;j++){
      const a=at(j,last),b=at((j+1)%4,last),c=at(j,current),d=at((j+1)%4,current)
      const mid=[(a[0]+b[0])*.5,a[1],(a[2]+b[2])*.5]
      beam(a,c,h<70?1.44:h<140?1.02:.69,color)
      beam(c,d,.66,color)
      if(h>25){beam(a,d,.41,color);beam(b,c,.41,color)}
      else {beam(mid,c,.62,color);beam(mid,d,.62,color)}
      if(h<87&&h>25)beam(mid,[(c[0]+d[0])/2,h,(c[2]+d[2])/2],.34,red)
    }
  }
  for(const [h,w] of [[94,27],[176,11]]){
    box(0,h-3.65,0,w-3,2.7,w-3,red)
    box(0,h,0,w,5.5,w,glass)
    for(let i=-1;i<=1;i++){
      box(0,h+i*2.82,0,w+.55,.52,w+.55,white)
      box(0,h+i*2.82+.37,0,w+.62,.16,w+.62,0xffb961,0,true)
    }
    for(let i=-w*.5;i<=w*.5;i+=1.8)for(const s of [-1,1]){
      box(i,h,s*w*.5,.15,5.7,.12,steel)
      box(s*w*.5,h,i,.12,5.7,.15,steel)
    }
  }
  for(let i=0;i<7;i++)box(0,214+4*i,0,1.6-.14*i,4,1.6-.14*i,i%2?white:red)
  box(0,242,0,1.55,1.8,1.55,0xff3928,0,true)
  return close()
}
function spire(root,y,t){
  const {box,beam,close}=batch(root,t.x,y,t.z)
  const point=(i,h)=>{
    const a=i*Math.PI/8,r=5.4+16.8*(1-h/329)**2
    return [Math.cos(a)*r,h,Math.sin(a)*r]
  }
  for(let i=0;i<16;i++){
    for(let k=0;k<21;k++){
      const h=k*15.5
      beam(point(i,h),point(i,h+15.5),1.15,white)
      beam(point(i,h),point(i+(k%2?1:-1),h+15.5),.66,steel)
      beam(point(i,h),point(i+1,h),.45,white)
    }
  }
  box(0,162,0,6.2,325,6.2,steel)
  for(const [h,r] of [[238,19],[306,13]]){
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16
      for(const [level,tint] of [[-9,steel],[-6,white],[-3,glass],[0,glass],[3,white],[5,glass],[7,white]]){
        const d=r+level*.44
        box(Math.sin(a)*d,h+level,Math.cos(a)*d,d*.205,3,1.7,tint,a)
      }
      box(Math.sin(a)*(r+4),h+7,Math.cos(a)*(r+4),5,.88,1.9,0x7edcff,a,true)
    }
  }
  for(let k=0;k<15;k++){
    const d=7.6-k*.45
    box(0,330+k*8,0,d,8,d,white)
    box(0,327+k*8,0,d+.35,.9,d+.35,k%2?steel:glass)
  }
  box(0,447,0,1.4,1.8,1.4,0xff3b31,0,true)
  return close()
}
function commuter(root){
  const {box,close}=batch(root,0,0,0)
  for(let i=0;i<7;i++){
    const x=(i-3)*16.1
    box(x,.54,0,15.7,.63,2.3,dark)
    box(x,1.89,0,15.7,2.33,2.6,0xd8deda)
    box(x,2.87,0,15.6,.41,2.47,steel)
    box(x,3.18,0,7.3,.39,1.73,0x778186)
    for(const s of [-1,1]){
      box(x,1.25,s*1.31,15.69,.36,.04,0x74b337)
      box(x,1.04,s*1.31,15.69,.1,.04,0xff9138)
      for(let k=-3;k<=3;k++){
        box(x+k*2.12,2.1,s*1.32,1.84,.92,.05,k%3?glass:0x557286)
        if(k%3===0)box(x+k*2.12,1.72,s*1.36,.048,2,.04,steel)
      }
      box(x+s*5,.24,0,2.24,.49,2.35,dark)
      box(x+s*7.885,2.05,0,.12,1.4,2.39,glass)
      box(x+s*7.836,1.26,0,.15,.25,2.59,0x74b337)
      for(const j of [-1,1])box(x+s*7.9,1.14,j*.84,.13,.19,.39,0xfff8d3,0,true)
    }
  }
  return close()
}
function rail(root,y){
  const {box,beam,close}=batch(root,2350,y,-1492)
  const length=1320
  box(0,8,0,length,1.5,8.3,0x8d9092)
  box(0,8.8,0,length,.15,7.9,0x5b5c64)
  for(let j=-1;j<=1;j+=2){
    box(0,9.3,4.1*j,length,1.35,.21,white)
    for(const s of [-.69,.69])box(0,8.96,j*1.93+s,length,.25,.16,steel)
    box(0,13.53,1.93*j,length,.047,.046,dark)
    for(let k=-26;k<=26;k++){
      const x=k*24+10
      box(x,3.4,j*2,1.53,8,1.66,0x999794)
      box(x,7,0,3.2,1,8,0x929694)
      box(x,11.83,j*3.76,.17,6,.17,dark)
      beam([x,14.6,j*3.76],[x,14.6,0],.18,dark)
      beam([x,13.53,j*1.93],[x,14.6,j*1.93],.085,dark)
    }
    box(j*596,7,0,127,17,18,0x7b8184)
    box(j*531,11.3,0,4,7,10,0x1e2630)
  }
  close()
  const cars=commuter(root)
  return time=>{
    const f=time%112
    cars.position.set(2350+(f<56?f-28:84-f)*21,y+9.08,-1492+(f<56?1:-1)*1.93)
  }
}
export function addMetropolis(root,map){
  const [a,b]=map.city.landmarks
  const elevation=groundHeight(map,2136,-1300)
  broadcast(root,elevation,a)
  spire(root,elevation,b)
  const drive=rail(root,elevation)
  const {box,close}=batch(root,0,elevation,0)
  for(const x of [1944,2136,2328,2424,2616]){
    const z=-1300
    for(const s of [-1,1]){
      for(let i=-10;i<=10;i++){
        box(x+i*.98,.098,z+s*13,.53,.035,5.45,white)
        box(x+s*13,.098,z+i*.98,5.45,.035,.53,white)
      }
      for(let i=-17;i<=17;i++){
        if(s<0&&Math.abs(i)<4)continue
        box(x+i*.57,.1,z+i*.57*s,.42,.026,4.1,white,-s*Math.PI/4)
      }
    }
    for(let i=0;i<9;i++)for(const side of [-1,1]){
      box(x+side*(18+3.5*i),.088,z+.17,2.5,.03,.13,0xecaf49)
    }
  }
  close()
  return (t,cam,state)=>drive(state?.time??t)
}

// A read-only tour of the live map. The camera uses its own clock so the
// opening scene can be viewed without advancing the battle or issuing orders.
const sights=[
  ['双塔天际线',2196,150,-932,2328,98,-1380,65,68],
  ['电车高架',2248,22,-1524,2051,40,-1450,-76,52],
  ['中央商店街',2081,3.82,-1297.5,2266,26,-1302,63,64],
  ['十字路口',2126,44,-1261,2136,1.8,-1300,19,53],
  ['指挥中心',2516,64,-1188,2602,10,-1300,44,55]
]
export function cityCamera(world,shot){
  const cam=world.cam,dt=Math.max(0,world.clock-shot.time)
  const [title,x,y,z,tx,ty,tz,dx,fov]=sights[(shot.index+Math.floor(dt/8))%sights.length]
  const portrait=world.h>world.w
  const label=document.getElementById('city-place')
  if(label.textContent!==title)label.textContent=title
  cam.position.set(x+dx*(dt%8)/8,y,z)
  if(title==='双塔天际线'&&portrait){
    cam.position.x-=194
    cam.lookAt(1992,103,-1444)
  }else cam.lookAt(tx,ty,tz)
  cam.fov=portrait?Math.min(85,fov+16):fov
  cam.updateProjectionMatrix()
  world.sky.position.copy(cam.position)
  world.view.x=tx;world.view.z=tz
  // Keep the commuter visible during a pre-match railway preview.
  shot.rail=title===sights[1][0]?15+dt%8:null
}
