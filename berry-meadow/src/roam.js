import {pets,river,width,plots,bridge} from './layout.mjs'

// Homes are persistent. A stroll is transient and never changes a saved layout.
const size={bunny:.32,chick:.224,sheep:.43,duck:.296}
const speed={bunny:.81,chick:.79,sheep:.46,duck:.55}
const random=(a,b)=>a+(b-a)*Math.random()
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export function createRoam({animals,shadows}){
 const positions=pets.map(([,x,z])=>[x,z])
 let walk,states,wasEditing=false
 function reset(map){
  walk=map
  states=pets.map(([,x,z,a],i)=>{
   const p=positions[i];p[0]=x;p[1]=z
   animals[i].position.x=x;animals[i].position.z=z
   return {wait:random(.24,1.6)+i*.057,face:a,phase:0,speed:0,goal:null}
  })
 }
 function open(i,x,z,player){
  const k=pets[i][0],r=size[k],p=positions[i]
  if(Math.abs(x)>11.49||z< -9||z>9.48)return false
  const shore=Math.abs(river(z)-x)-width(z)
  if(k==='duck'){
   if(shore>-.395)return false
   if(bridge){
    const [u,v,a,s]=bridge
    if(Math.abs((x-u)*Math.cos(a)-(z-v)*Math.sin(a))<2.21*s&&Math.abs((x-u)*Math.sin(a)+(z-v)*Math.cos(a))<1.16*s)return false
   }
  }else{
   if(shore<r+.065||!walk.valid(x,z))return false
   for(const [u,v] of plots)if(Math.abs(u-x)<.88+r*.55&&Math.abs(v-z)<.88+r*.55)return false
  }
  function crowded([u,v],d){
   const next=(x-u)**2+(z-v)**2
   return next<d*d&&next<(p[0]-u)**2+(p[1]-v)**2
  }
  if(crowded(player,r+.33))return false
  return !positions.some((q,j)=>i!==j&&!pets[j][5]&&crowded(q,r+size[pets[j][0]]+.063))
 }
 function choose(i,player){
  const [k,hx,hz]=pets[i],[x,z]=positions[i]
  for(let attempt=0;attempt<32;attempt++){
   const a=random(0,Math.PI*2),d=random(.49,attempt>14?1.12:2.12)
   const dx=d*Math.cos(a),dz=d*Math.sin(a)
   if(Math.hypot(x+dx-hx,z+dz-hz)>(k==='duck'?2.84:2.41))continue
   let clear=true
   for(let n=1;n<=12;n++)if(!open(i,x+dx*n/12,z+dz*n/12,player)){clear=false;break}
   if(clear)return [x+dx,z+dz]
  }
  return null
 }
 function update(dt,t,ms,editing,player){
  if(editing!==wasEditing){reset(walk);wasEditing=editing}
  for(let i=0;i<pets.length;i++){
   const [k,hx,hz,a,s,hidden]=pets[i],m=animals[i],p=positions[i],b=states[i]
   if(hidden)continue
   const duck=k==='duck',bunny=k==='bunny',elapsed=(ms-(m.jump??-5000))*.001
   const jump=elapsed<.56?Math.sin(Math.PI*elapsed/.56)*.68:0
   if(editing){p[0]=hx;p[1]=hz;b.face=a;b.goal=null}
   else if(elapsed<1.7){b.goal=null;b.wait=.37}
   else if(!b.goal&&(b.wait-=dt)<=0){
    b.goal=choose(i,player);b.speed=speed[k]*random(.87,1.17)
    if(!b.goal)b.wait=random(.36,1.27)
   }
   let stride=0
   if(b.goal){
    const dx=b.goal[0]-p[0],dz=b.goal[1]-p[1],d=Math.hypot(dx,dz)
    const delta=Math.atan2(dx,dz)-b.face
    const turn=Math.atan2(Math.sin(delta),Math.cos(delta))
    b.face+=clamp(turn,-dt*5.4,dt*5.4)
    if(Math.abs(turn)<.66){
     b.phase+=dt*(bunny?7.6:duck?5.24:10.9)
     const step=Math.min(1,dt*b.speed*(bunny?.29+1.19*Math.abs(Math.sin(b.phase)):1)/Math.max(.0001,d))
     const nx=p[0]+dx*step,nz=p[1]+dz*step
     if(d<.032||!open(i,nx,nz,player)){b.goal=null;b.wait=random(.91,3.26)}
     else {p[0]=nx;p[1]=nz;stride=Math.sin(b.phase)}
    }
   }
   const pulse=Math.sin(3.24*t+i*3.3)
   const y=duck?-.297+pulse*.027:Math.abs(stride)*(bunny?.19:.043)
   m.position.set(p[0],y+jump,p[1]);m.rotation.order='YXZ'
   m.rotation.y=b.face
   m.rotation.z=stride*(duck?.067:.078)+pulse*.018
   m.rotation.x=b.goal?Math.abs(stride)*.039:Math.max(0,Math.sin(t*1.55+i*1.9))**12*(duck?.13:.15)
   const base=m.fedScale||s
   m.scale.set(base,base*(1+pulse*.018+jump*.06),base)
   if(shadows[i])shadows[i].position.set(p[0],.015,p[1])
  }
 }
 return {positions,reset,update}
}
