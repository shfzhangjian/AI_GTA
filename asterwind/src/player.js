import {mix,dist,height,clamp,bells,gate,motes,springs,blocks,islandAt} from './land.js'
const {abs,hypot,min,max,sin,cos,atan2}=Math
export const initial=()=>({x:-2.12,s:0,y:.068,yaw:.22,vy:0,vx:0,vs:0,grounded:true,glide:false,speed:0,
  energy:1,hearts:3,won:false,exhausted:false,wind:false,unlock:0,time:0,step:0,jumpAge:0,hang:.12,
  bells:[false,false,false],motes:motes.map(()=>false),safe:[-2.12,0],bonus:0,home:0})
const pad=(p,x,s,r)=>dist(p.x,p.s,x,s)<r
export function target(p){
 const index=p.bells.findIndex((on,i)=>!on||guarded(p,i));return index<0?gate:bells[index]
}
export function guarded(p,i){
 return p.enemies?.some(e=>e.guard===i&&e.hp>0)??false
}
export function nearby(p){
 if(!p.grounded||p.home>0)return ''
 if(!p.won&&pad(p,gate.x,gate.s,2.38)&&p.s>95.5)return !p.bells.every(Boolean)?'还需点亮风铃':guarded(p,3)?'先击败风暴之主':'唤醒圣殿'
 for(let i=0;i<3;i++)if(pad(p,bells[i].x,bells[i].s,2.16))return guarded(p,i)?'先击败守卫':p.bells[i]?'乘风跃起':'敲响'+bells[i].name
 if(springs.some(([x,s])=>pad(p,x,s,1.94)))return '乘风跃起'
 return ''
}
export function checkpoint(p,emit,reset=false){
 if(reset){
  p.hearts=3
  p.safe=[-2.12,0]
 }
 const [x,s]=p.safe
 Object.assign(p,{x,s,y:height(x,s)+.048,vy:0,vs:0,vx:0,grounded:true,speed:0,energy:1,glide:false,
   exhausted:false,wind:false,hang:.12,unlock:0,jumpAge:0,yaw:0,home:0})
 emit('reset',reset?'返回风起原':'回到安全点')
}
export function interact(p,emit){
 if(!p.grounded)return false
 const key=nearby(p)
 if(key.startsWith('先击败')){emit('hint',key);return false}
 if(key==='乘风跃起')return true
 if(key==='还需点亮风铃'){emit('hint','还差 '+p.bells.filter(v=>!v).length+' 座风铃');return false}
 if(key==='唤醒圣殿'){
    p.won=true;p.safe=[24.53,97.07];p.hearts=3;emit('win','风栖之屿');return false
 }
 for(let i=0;i<bells.length;i++){
   let b=bells[i]
   if(p.bells[i]||guarded(p,i)||!pad(p,b.x,b.s,2.16))continue
   p.bells[i]=true;p.safe=[b.x,b.s];p.hearts=min(3,p.hearts+1);p.energy=1
   emit('bell',b.name+'已点亮');return false
 }
 return false
}
export function movePlayer(p,input,dt,emit){
 p.time+=dt
 if(p.home>0){
   p.home-=dt
   if(p.home<=0)checkpoint(p,emit,p.hearts<=0)
   return
 }
 const wind=nearby(p)==='乘风跃起'
 let jump=input.jump
 if(input.action)jump=interact(p,emit)||jump
 p.unlock=max(0,p.unlock-dt)
 p.hang=p.grounded?.118:max(0,p.hang-dt)
 if(jump){
   if(p.hang>0){
      p.vy=wind?15.9:8.15;p.hang=0;p.grounded=false;p.jumpAge=0;p.wind=wind
      p.glide=wind;p.energy=wind?1:p.energy
      emit(wind?'launch':'jump','')
   }else if(!p.grounded&&p.energy>.03){
      p.glide=!p.glide;p.wind=false;p.jumpAge=-1
      if(p.glide){p.vy=max(p.vy,-1.48);emit('glide','')}
   }
 }
 if(!p.grounded&&p.jumpAge>=0)p.jumpAge+=dt
 if(!p.glide&&!p.grounded&&input.hold&&p.jumpAge>.225&&p.energy>.035){
    p.glide=true;p.vy=max(-1.55,p.vy);emit('glide','')
 }
 if(p.grounded)p.jumpAge=0
 const mag=hypot(input.x,input.s)
 let dirX=input.x/max(1,mag),dirS=input.s/max(1,mag)
 let running=mag>.2&&input.fast&&p.grounded&&!p.exhausted
 let pace=p.glide?8.9:running?8.2:!p.grounded?max(5.45,min(p.speed,8.2)):4.95
 let decay=1-Math.exp(-dt*(p.grounded?15:p.glide?6:8.4))
 p.vx=mix(p.vx,dirX*pace,decay);p.vs=mix(p.vs,dirS*pace,decay)
 const f=p.fight
 // Ground actions use the same obstacle and slope handling as locomotion.
 let surge=0,angle=p.yaw
 if(f&&p.grounded){
    if(f.pose==='dodge'){surge=12.4-6.3*f.phase;angle=f.dodgeYaw}
    else if(f.pose==='hurt'){surge=4.3*f.knock/.18;angle=f.knockYaw}
    else if(f.pose==='combo'&&f.phase<.39){
       const enemy=p.enemies[f.target]
       if(!enemy||dist(p.x,p.s,enemy.x,enemy.s)>1.56)surge=3.8
    }
    if(surge){
       p.vx=0;p.vs=0
       let x=p.x+sin(angle)*surge*dt,s=p.s+cos(angle)*surge*dt
       if(height(x,s)<p.y-.62)surge=0
    }
 }
 p.speed=hypot(p.vx,p.vs)
 if(mag>.11){
   let a=atan2(dirX,dirS)-p.yaw
   p.yaw+=atan2(sin(a),cos(a))*(1-Math.exp(-14*dt))
 }
 if(p.glide||running){
   p.energy=max(0,p.energy-dt*(p.glide?.103:.142));p.unlock=.39
   if(p.energy<=0){p.exhausted=true;p.glide=false}
 }else if(p.grounded&&!p.unlock){
   p.energy=min(1,p.energy+.304*dt)
   if(p.energy>.27)p.exhausted=false
 }
 let nx=p.x+(p.vx+surge*sin(angle))*dt,ns=p.s+(p.vs+surge*cos(angle))*dt
 // The cliffs on the edge of the lake mark the outer wind current.
 const left=-24+12*clamp((ns-15)/17)-2*clamp((ns-46)/16)+17*clamp((ns-63)/32)
 const right=22.1-3.65*clamp((ns-24)/13)+7.24*clamp((ns-40)/14)+10.2*clamp((ns-65)/19)
 if(!p.grounded&&(nx<left||nx>right||ns< -26||ns>112)){
   nx=clamp(nx,left,right);ns=clamp(ns,-26,112)
   if(p.glide){p.glide=false;p.jumpAge=-1;emit('hint','风势太强，返回群岛')}
 }
 for(const [x,s,r,h] of blocks){
   let d=hypot(nx-x,ns-s)
   if(d>=r+.295||p.y>height(x,s)+h)continue
   let a=atan2(ns-s,nx-x)
   nx=x+(r+.297)*cos(a);ns=s+(r+.297)*sin(a)
 }
 if(f&&p.grounded&&f.pose!=='dodge'){
    for(const e of p.enemies){
      if(!e.hp||Math.abs(e.y-p.y)>1.48)continue
      let d=hypot(nx-e.x,ns-e.s)
      if(d>=e.radius+.34)continue
      const a=atan2(ns-e.s,nx-e.x)
      let x=e.x+(e.radius+.34)*cos(a),s=e.s+(e.radius+.34)*sin(a)
      if(height(x,s)>p.y-.59){nx=x;ns=s}
    }
 }
 const step=p.grounded?.54:.18
 let y0=height(nx,ns)
 if(y0>p.y+step){
    if(height(nx,p.s)<=p.y+step)ns=p.s
    else if(height(p.x,ns)<=p.y+step)nx=p.x
    else {nx=p.x;ns=p.s}
 }
 p.x=nx;p.s=ns
 const floor=height(nx,ns)+.048
 if(p.grounded&&floor<p.y-.57){p.grounded=false;p.jumpAge=.15}
 if(!p.grounded){
    p.vy=p.glide?max(-1.62,p.vy-dt*16.4):max(-24,p.vy-dt*21)
    p.y+=p.vy*dt
    if(p.y<=floor&&p.vy<=0){
       p.grounded=true;p.glide=false;p.wind=false;p.hang=.118;p.vy=0
       emit('land',islandAt(nx,ns))
    }
 }
 if(p.grounded){
    p.y=floor
    p.step+=p.speed*dt
    if(p.step>1.72){p.step=0;emit('step','')}
    if(springs.some(([x,s])=>pad(p,x,s,1.6))&&!p.fight?.engaged)p.safe=[p.x,p.s]
 }
 if(p.y<-9.14){
   p.hearts--;p.home=.58;emit('water',p.hearts>0?'落水了 · 正在返回安全点':'体力耗尽 · 返回起点')
 }
 for(let i=0;i<motes.length;i++){
   let [x,s]=motes[i]
   if(p.motes[i]||!pad(p,x,s,1.26)||abs(p.y-height(x,s))>2.11)continue
   p.motes[i]=true;p.energy=1;p.hearts=min(3,p.hearts+1)
   let n=p.motes.filter(Boolean).length
   emit('mote',n===8?'八枚风晶已集齐':'风晶  '+n+' / 8')
 }
}
