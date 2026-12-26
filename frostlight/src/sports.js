import * as T from 'three'
import {batch,colors,disc,pi,tau,clamp,gap,exp,cos,sin,V,abs,min,max,atan2,hypot,lerp} from './shared.js'
import {createCurling} from './curling.js'
import {sportsContacts,impact} from './sportsContact.js'

// Body control returns as the skates / bindings are brought under the hips.
function balance(r){
  if(!r)return 1
  const u=clamp(r.age/r.duration)
  return r.fall?clamp((u-.72)/.28):1-(1-u)*.62*r.strength
}

function skating(scene){
 const {box,ball,cyl,beam,flush}=batch(scene)
 const rim=a=>V(43+23*cos(a),0,31+15*sin(a))
 const node=(i,r=0)=>V(43+(18+r)*cos(pi+i*pi/6),0,31+(10+r)*sin(pi+i*pi/6))
 for(let j=0;j<72;j++){
   const a=tau*j/72,b=tau*(j+1)/72,p=rim(a)
   if(j>33&&j<38)continue
   cyl(0x29436f,p.x,.5,p.z,.066,1.07)
   for(const h of [.18,.47,.91])beam(h===.91?0x95faff:0x40659a,p.clone().add(V(0,h,0)),rim(b).add(V(0,h,0)),h===.18?.139:.053,h===.91?1:0)
   if(j%3===0)ball(0xffd48b,p.x,1.1,p.z,.129,.129,.129,1)
 }
 for(let i=0;i<12;i++){
   const v=node(i),d=node(i+.03).sub(node(i-.03)).normalize()
   for(const side of [-1,1]){
     const p=node(i,side*3.2)
     cyl(0xf96d48,p.x,.23,p.z,.2,.46,.06)
     cyl(0xffffff,p.x,.25,p.z,.14,.078,.11)
     const a=v.clone().add(V(0,.045,0)),b=a.clone().addScaledVector(d,1.3)
     a.add(V(d.z*.64*side,0,-d.x*.64*side));beam(0xf2fbff,a,b,.049,1)
   }
 }
 flush()
 const geo=new T.TorusGeometry(2.62,.079,6,48)
 return index=>{
   let speed=0,heading=0,vx=0,vz=0,k=1,t=0,boost=0,slip=0
   const pos=node(0,(index-1.5)*1.22),marker=new T.Mesh(geo,new T.MeshBasicMaterial({color:0xffd144,toneMapped:false}))
   marker.layers.set(1+index);scene.add(marker)
   function contact(dx,dz,dt,hit){
     if(hit){
       // Share the normal impulse and keep the tangent glide. A stationary
       // skater hit from behind is carried forward by the same impulse.
       const push=hit.closing*.51
       vx+=push*hit.nx;vz+=push*hit.nz
       speed=min(speed,hypot(vx,vz))
     }
     const d=hypot(dx,dz)
     if(d<1e-5)return
     pos.x+=dx;pos.z+=dz
     const nx=dx/d,nz=dz/d,into=max(0,-vx*nx-vz*nz)
     const impulse=min(.72*into,.84*d/max(.001,dt))
     vx+=impulse*nx;vz+=impulse*nz
     speed*=exp(-dt*1.47*into/max(speed,.1))
   }
   return {destroy(){scene.remove(marker);marker.material.dispose()},contact,update(dt,input,worldTime,reaction){
     t+=dt;boost-=dt
     let hit
     const control=balance(reaction),down=reaction?.fall&&control<1
     if(input.press&&boost<=0&&!down){speed+=2.55;boost=.64}
     speed=clamp(speed+(input.y>0?4.1:input.y<0?-8:0)*control*dt-(.28+.11*speed)*dt,0,12.6)
     let goal=node(k)
     const ox=pos.x,oz=pos.z
     // A hard turn after missing a gate calls for a deeper edge and braking.
     // Leave manual steering in full control and carry speed through gentle bends.
     let edge=0
     if(!input.x&&input.y>0){
       const turn=gap(atan2(ox-goal.x,oz-goal.z),heading)
       edge=clamp((abs(turn)-.61)/.93)
       const arc=(1.45+2.1*edge)*dt*control
       heading+=clamp(turn,-arc,arc)
       speed-=max(0,speed-4.2)*(1-exp(-dt*3.8*edge))
     }
     heading-=input.x*dt*(speed<2?2.4:1.85)*control
     if(down){
       const drag=exp(-dt*3.1*(1-control))
       vx*=drag;vz*=drag;speed*=drag
       heading-=reaction.side*dt*(1-control)*reaction.strength*.58
       if(hypot(vx,vz)<.32)vx=vz=0
     }
     const friction=1-exp(-dt*(input.y<0?8:4.2+3.8*edge)*control)
     vx=lerp(vx,-sin(heading)*speed,friction);vz=lerp(vz,-cos(heading)*speed,friction)
     pos.x+=vx*dt;pos.z+=vz*dt
     const a=(pos.x-43)/22.1,b=(pos.z-31)/14,d=hypot(a,b)
     if(d>1){
       pos.x=43+22.1*a/d;pos.z=31+14*b/d
       // Scrub only velocity into the curved rail. Preserve travel along it.
       const nx=a/22.1,nz=b/14,f=max(0,(vx*nx+vz*nz)/(nx*nx+nz*nz))
       if(!reaction?.fall)hit=impact(heading,-nx,-nz,f*hypot(nx,nz),'rail')
       vx-=1.12*f*nx;vz-=1.12*f*nz
       speed=min(hypot(vx,vz)+.36,speed*exp(-dt*4))
     }
     // Sweep the actual blade path to catch grazing passes at high speed.
     const dx=pos.x-ox,dz=pos.z-oz
     const u=clamp(((goal.x-ox)*dx+(goal.z-oz)*dz)/max(1e-9,dx*dx+dz*dz))
     if(hypot(ox+u*dx-goal.x,oz+u*dz-goal.z)<3.65){k++;goal=node(k);slip=.4}
     slip-=dt;marker.position.copy(goal);marker.rotation.y=atan2(node(k+1).x-node(k-1).x,node(k+1).z-node(k-1).z);marker.material.color.set(slip>0?0x84ff90:0xffd144)
     const err=gap(atan2(pos.x-goal.x,pos.z-goal.z),heading)
     return {position:pos.clone(),yaw:heading,speed,vx,vz,impact:hit,mode:'skate',camera:pos.clone().add(V(5.4*sin(heading),3.26,5.4*cos(heading))),target:pos.clone().add(V(-3*sin(heading),.84,-3*cos(heading))),
       stat:'第 '+min(2,1+Math.floor((k-1)/12))+' 圈   ·   '+(k-1)+'/24   ·   '+t.toFixed(1)+' s',hint:abs(err)>1.1?(err>0?'向左转，寻找金环':'向右转，寻找金环'):'按住前进沿线滑行 · 左右转向 · 动作键蹬冰',progress:(k-1)/24,score:t,done:k>24}
   }}
 }
}

const galleryRows=new WeakMap()
export function replayTargetHits(scene,index,t,remaining){
 const row=galleryRows.get(scene)?.[index]
 if(row)for(let j=0;j<3;j++)row[j].userData.until=t+clamp(remaining[j],0,1.6)
}

function gallery(scene){
 const {box,ball,cyl,beam,flush}=batch(scene),targets=[]
 galleryRows.set(scene,targets)
 box(0x1d3864,5,2.15,104,28,4.3,.78)
 for(let j=0;j<28;j++)box(j%2?0xf8474c:0xfff5e2,j-8.5,4.24,104,1,.6,1.04)
 for(let i=0;i<4;i++){
   const x=5+(1.5-i)*6.5
   box(0x668ac4,x,.38,83.1,6.34,.74,.34)
   box(0xffdb96,x,.79,83.1,6.34,.12,.47,1)
   for(let s of [-1,1])beam(0x6cbaff,V(x+s*3.21,.059,83.3),V(x+s*3.21,.059,103.7),.047,1)
   const row=[]
   for(let j=0;j<3;j++){
     const g=new T.Group(),a=batch(g)
     a.cyl(0x29446e,0,-.8-j*.25,0,.089,1.42+j*.58)
     a.ball(0xe9f8ff,0,0,0,.75,.75,.63)
     a.ball(0xf4fdff,0,.82,0,.5)
     for(let side of [-1,1])a.ball(0x17223d,side*.16,.91,-.48,.055)
     a.cyl(0xff773b,0,.782,-.56,.082,.31,0,8,0,[-pi/2,0,0])
     a.cyl(0xfb3451,0,.49,0,.454,.16)
     a.cyl(0x1a2f54,0,1.22,0,.58,.1);a.cyl(0x1a2f54,0,1.45,0,.38,.4)
     for(let k=0;k<3;k++)a.cyl([0xe62647,0xffffff,0xe62647][k],0,0,-.61-.022*k,.46-.145*k,.05,.46-.145*k,28,1,[pi/2,0,0])
     a.flush();scene.add(g);row.push(g)
   }
   targets.push(row)
 }
 flush()
 function animate(t){
   targets.forEach((row,i)=>row.forEach((g,j)=>{
     g.position.set(5+(1.5-i)*6.5+sin(t*(.94+j*.25)+j*2.1+i*.46)*2.33,.9+j*.55,91+j*5.2)
     const hit=max(0,(g.userData.until||0)-t)
     g.rotation.x=hit>0?clamp(hit*4)*1.45:0;g.scale.y=1-.76*clamp(hit*4)
   }))
 }
 const ballGeo=new T.SphereGeometry(.149,9,7)
 function start(index,color){
   const pos=V(5+(1.5-index)*6.5,0,81.9),objects=new T.Group(),targetsHere=targets[index]
   const snow=new T.Mesh(ballGeo,new T.MeshBasicMaterial({color:0xf3ffff})),dots=[]
   scene.add(objects);objects.add(snow);snow.visible=false
   const guide=new T.MeshBasicMaterial({color:0xffd151,toneMapped:false})
   for(let j=0;j<36;j++){const m=new T.Mesh(ballGeo,guide);m.scale.setScalar(.44);m.layers.set(index+1);objects.add(m);dots.push(m)}
   let angle=0,t=0,charge=0,shot=null,score=0,just=0,lastHit=0,phase=0
   function point(time,a,p){
     const v=6.1+p*9.1, d=v*time*.861
     return V(pos.x-sin(a)*d,1.48+time*(v*.508-4.905*time),pos.z+cos(a)*d)
   }
   return {destroy(){scene.remove(objects);guide.dispose();snow.material.dispose()},update(dt,input,worldTime){
     angle=clamp(angle+input.x*dt*.97,-.36,.36)
     t+=dt;just-=dt;lastHit-=dt
     if(input.held&&!shot)phase+=dt
     charge=1-abs(1-(phase*1.06)%2)
     if(input.release&&!shot&&phase>0){
       shot={a:angle,p:charge,t:0};phase=0;just=.55
     }
     if(shot){
       shot.t+=dt;snow.position.copy(point(shot.t,shot.a,shot.p))
       for(let j=0;j<3;j++){
         const g=targetsHere[j]
         if((g.userData.until||0)>worldTime)continue
         const head=g.position.clone().add(V(0,.79,0))
         if(snow.position.distanceTo(g.position)<.92||snow.position.distanceTo(head)<.63){
           g.userData.until=worldTime+1.6;shot=null;score+=10+5*j;lastHit=.6;break
         }
       }
       if(snow.position.y<0||snow.position.z>104)shot=null
     }
     snow.visible=!!shot
     dots.forEach((m,k)=>{
       m.position.copy(point((k+1)*.057,angle,input.held?charge:.32))
       m.visible=!shot&&m.position.y>.1&&m.position.z<104
     })
     return {position:pos,yaw:pi-angle,mode:just>0?'throw':input.held?'aim':'idle',
       projectile:shot?snow.position:null,hitTimes:targetsHere.map(g=>max(0,(g.userData.until||0)-worldTime)),
       camera:pos.clone().add(V(-1.08,2.58,-3.1)),target:pos.clone().add(V(-.6,1.94,10)),
       power:input.held&&!shot?charge:null,progress:t/45,stat:score+' 分   ·   '+Math.ceil(max(0,45-t))+' s'+(lastHit>0?'   命中！':''),score,done:t>=45}
   }}
 }
 return {start,animate}
}

function downhill(track,index){
 const {length,at,heading,grade,ice,tube,ski,gates,half}=track
 let s=0,t=0,speed=ice?1.9:3,offset=ice?(index-1.5)*1.6:(index-1.5)*(tube?1.91:1.77),l=0,air=0,vy=0,gate=0,hit=0,feedback='',flash=0,spin=0
 const lane=offset
 let steering=0
 function contact(dx,dz,dt,collision){
   if(ice)return
   if(collision&&ski){
     l+=collision.nx*min(3.2,collision.closing*.47)
     speed=max(0,speed+collision.nz*min(4,collision.closing*.4))
   }
   if(abs(dx)<.00001)return
   offset+=dx
   // Project normal motion onto the snowbank / neighbouring rider. A small
   // rebound lets the controls settle instead of oscillating on a shared edge.
   const impact=max(0,-Math.sign(dx)*l)
   l+=Math.sign(dx)*min(1.12*impact,abs(dx)/max(dt,.001))
   l+=Math.sign(dx)*min(.32,abs(dx)*1.9)
 }
 return {contact,update(dt,input,worldTime,reaction){
   t+=dt;flash-=dt
   const slope=grade(s)
   let strike
   const control=ski?balance(reaction):1,down=ski&&reaction?.fall&&control<1
   let brake=max(0,-input.y),tuck=max(0,input.y)
   speed+=dt*control*(9.81*slope-.085-(.00121-.00062*tuck+(tube?.001:0))*speed*speed-brake*5)
   if(down&&!air)speed=speed*exp(-dt*2.8*(1-control))-dt*2.25*(1-control)
   speed=clamp(speed,3*control,ski?28:24)
   if(ice){
     offset=lerp(offset,lane-input.x*.23,1-exp(-dt*5.8))
     const curve=heading(s+2)-heading(s-2)
     speed*=exp(-dt*(max(0,abs(curve*15+input.x)-.6)*.09))
   }else{
     if(ski&&input.press&&air<=0&&!down)vy=4.5
     vy-=dt*9.81;air=max(0,air+vy*dt)
     if(air===0)vy=0
     const centrifugal=speed**2*(heading(s+1)-heading(s-1))*.5
     if(!air)l+=dt*(-input.x*(tube?10.5:26)*control-l*(tube?1.67:3.23)-centrifugal*(tube?.31:.05)*control)
     offset+=l*dt
     const limit=half-(tube?1.08:.975)
     if(abs(offset)>limit){
       const closing=abs(l)
       if(ski&&!reaction?.fall)strike=impact(pi+heading(s),-Math.sign(offset),0,closing,'rail')
       offset=Math.sign(offset)*limit
       l*=-.42
       speed*=1-min(ski?.24:.13,closing*.038)
     }
     if(tube)spin+=dt*l*.92
     if(gate<gates.length&&s>=gates[gate].s){
       const g=gates[gate++],yes=abs(offset-g.mid)<g.rad
       hit+=+yes;flash=.76;feedback=yes?'穿门成功':'漏门 +2 s'
     }
   }
   s=min(length,s+speed*dt)
   const ground=at(s,offset),position=ground.clone(),angle=heading(s)
   let yaw=pi+angle+(tube?spin:0),tilt=-Math.asin(slope),roll=0
   const flat=Math.sqrt(1-slope*slope)*speed
   const vx=sin(angle)*flat+l,vz=cos(angle)*flat
   if(ski){
     // The mesh is a sequence of cross-sections at constant Z. Align both
     // runners to its tangent plane even while carving or skidding sideways.
     const slide=down?clamp(reaction.age/.32)*(1-control):0
     const carve=clamp(gap(atan2(vx,max(3,vz)),angle),-.8,.8)
     const target=carve*(1-.76*slide)-(reaction?.side||0)*slide*.57
     steering+=clamp((target-steering)*(1-exp(-dt*15)),-dt*3.3,dt*3.3)
     yaw+=steering
     const front=at(s+.54),back=at(s-.54)
     const gradient=(front.y-back.y)/(front.z-back.z)
     tilt=Math.atan(-gradient*cos(yaw))
     roll=Math.atan(-gradient*sin(yaw)*cos(tilt))
   }
   const h=ice?.281:tube?.31:.096
   position.y+=h+air
   const eye=at(s-4.65,offset);eye.y+=(ice?1.94:tube?2.46:2.84)+air*.36
   const target=at(s+7.4,offset*.83);target.y+=.72+air*.21
   const score=t+2*(gate-hit)
   return {position,ground,mode:ski?'ski':'tube',speed,camera:eye,target,yaw,tilt,roll,air,vx,vz,impact:strike,
     stat:Math.round(speed*3.6)+' km/h  ·  '+Math.floor(s)+' / '+length+' m  ·  '+(ice?t.toFixed(1)+' s':hit+'/'+gates.length+' 门'),
     hint:flash>0?feedback:undefined,progress:s/length,done:s>=length,score}
 }}
}

export function sports(scene,park){
 const skate=skating(scene),curl=createCurling(scene),range=gallery(scene)
 function start(id,index,time){
   const color=colors[index]
   if(id<3)return downhill(park.tracks[id],index)
   if(id===3)return skate(index)
   if(id===6)return curl(index,color)
   if(id===7)return range.start(index,color)
   const machine=id===4?park.wheel:park.carousel,duration=id===4?50:30
   let offset=0
   return {update(dt,input,t){
     const elapsed=clamp(t-time,0,duration),s=machine.ride(index,Math.min(t-time,duration),time)
     for(let k of ['camera','target','position'])machine.root.localToWorld(s[k])
     offset=clamp(offset-input.x*dt*1.48,-1.18,1.18)
     const aim=s.target.clone().sub(s.camera).applyAxisAngle(V(0,1,0),offset)
     s.target.copy(s.camera).add(aim)
     return {...s,mode:id===4?'sit':input.held?'rideWave':'ride',yaw:s.yaw+machine.root.rotation.y,
     boardingTime:time,elapsed,
     stat:'离地 '+s.position.y.toFixed(1)+' m   ·   '+Math.ceil(duration-elapsed)+' s',progress:elapsed/duration,score:1,done:elapsed>=duration}
   }}
 }
 return {start,animate:range.animate,contacts:sportsContacts(park.tracks)}
}
