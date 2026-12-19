import {CatmullRomCurve3,Vector3} from 'three'
export const tracks=['赤岩峡谷','极光雪境','星环矿区']
export const kits=[
 ['Overdrive','矢量喷射','#ff7724','巡航速度提升，释放后超速推进 2 秒'],
 ['Aegis','偏转护盾','#24ddff','碰撞损失减半，释放后免疫撞击与脉冲 4 秒'],
 ['Volt','电磁脉冲','#da74ff','能量恢复加快，释放时干扰附近 85 米内的对手']
]
export const colors=['#ff6925','#00d3fa','#ff3372','#fccc17','#925aff','#53ed9c','#3e68ff','#e8eef5']
export const views=['3D 追尾','3D 座舱','3D 高位','2D 俯视']
export const clamp=(x,l,h)=>Math.max(l,Math.min(x,h))
export const wrap=(x,n)=>(x%n+n)%n
export const time=t=>{
 if(t==null)return '--:--.--'
 const cs=Math.round(t*100)
 return [Math.floor(cs/6000),Math.floor(cs/100)%60,cs%100].map(n=>String(n).padStart(2,'0')).join(':').replace(/:(\d\d)$/,'.$1')
}
const V=(...a)=>new Vector3(...a)
export function course(index){
 const points=[[0,0,0],[0,0,-160],[0,0,-300],[0,0,-360]]
 const radius=[74,82,93][index]
 for(let i=1;i<=48;i++){
  const a=i*Math.PI/24
  points.push([44*(a-Math.sin(a))/(2*Math.PI),radius*(1-Math.cos(a)),-360-radius*Math.sin(a)])
 }
 points.push([44,0,-440],[44,0,-545],...[
 [[117,19,-716],[313,29,-740],[496,6,-603],[456,-5,-380],[343,21,-200],[481,39,-26],[636,10,65],[615,0,285],[425,17,441],[241,6,377],[82,16,290],[0,0,126]],
 [[-81,18,-764],[65,48,-957],[348,12,-845],[565,14,-751],[650,24,-515],[513,1,-347],[712,51,-80],[557,3,143],[321,18,120],[219,40,336],[41,8,286],[0,0,126]],
 [[196,51,-722],[391,2,-597],[549,-15,-786],[809,27,-695],[775,50,-430],[592,0,-208],[341,25,-319],[232,4,-82],[478,55,41],[552,11,263],[389,4,385],[212,20,259],[0,0,126]]
 ][index])
 const path=new CatmullRomCurve3(points.map(p=>V(...p)),true)
 path.arcLengthDivisions=5000
 const L=Math.round(path.getLength()), ps=path.getSpacedPoints(L), frames=[]
 const up=V(0,1,0)
 for(let i=0;i<L;i++){
  const p=ps[i],f=ps[(i+1)%L].clone().sub(ps[wrap(i-1,L)]).normalize()
  let r=i>=310&&i<410+radius*Math.PI*2?V(1,0,0).addScaledVector(f,-f.x):f.clone().cross(up)
  r.normalize()
  frames.push({p,f,r})
 }
 const raw=frames.map(({r},i)=>frames[(i+12)%L].f.clone().sub(frames[wrap(i-12,L)].f).dot(r)/24)
 frames.forEach((frame,i)=>{
  let k=0
  for(let j=-18;j<=18;j++) k+=raw[wrap(i+j,L)]/37
  frame.k=k
  frame.r.applyAxisAngle(frame.f,clamp(k*44,-.52,.52))
  frame.u=frame.r.clone().cross(frame.f)
 })
 function at(s){
  const n=Math.floor(s),a=frames[wrap(n,L)],b=frames[wrap(n+1,L)],t=s-n
  return {p:a.p.clone().lerp(b.p,t),f:a.f.clone().lerp(b.f,t).normalize(),r:a.r.clone().lerp(b.r,t).normalize(),u:a.u.clone().lerp(b.u,t).normalize(),k:a.k}
 }
 const items=[]
 for(let i=0;i<16;i++){
  const boost=i%3!==2
  items.push({s:Math.round(95+i*(L-160)/16),x:[0,-6,3,6,0,-5,6,0,-6,6,-6,0,-6,6,4,0][(i+index*3)%16],boost})
 }
 // Each pilot can collect a module once per pass, independent of other pilots.
 const drops=[]
 for(let j=0;j<8;j++){
  const s=j===0?46:Math.round((items[j*2-1].s+items[j*2].s)/2)
  if(j===0)for(let x of [-7,0,7])drops.push({s,x,kit:x<0?0:x>0?1:2})
  else drops.push({s,x:[-5,4,0,6,-5,0,5][j-1],kit:(j+index)%3})
 }
 return {index,L,frames,at,items,drops}
}
export function grid(names,laps,choices=[]){
 const spare=colors.map((_,i)=>i).filter(i=>!choices.includes(i))
 const bots=['Vega','Echo','Nova','Blitz','Kite','Luna','Ion','Neo']
 return {elapsed:-3,laps,players:Array.from({length:Math.max(6,names.length)},(_,i)=>({
  id:i,model:choices[i]??spare.shift()??i,kit:-1,active:0,cool:0,stun:0,skillHeld:false,install:0,name:names[i]||bots[i],ai:!names[i],x:i%2?4:-4,s:-Math.floor(i/2)*10,v:0,vx:0,energy:75,jet:0,hit:0,finish:null,lapTime:0,best:null
 }))}
}
export const sorted=r=>r.players.slice().sort((a,b)=>(a.finish??Infinity)-(b.finish??Infinity)||b.s-a.s||a.id-b.id)
export function step(r,c,inputs,dt){
 r.elapsed+=dt
 if(r.elapsed<0)return
 for(const p of r.players){
  if(p.finish!=null)continue
  const before=p.s,n=wrap(Math.floor(p.s),c.L),k=c.frames[n].k
  let {turn=0,boost=false,brake=false,gas=false,skill=false}=inputs[p.id]||{}
  for(const key of ['active','cool','stun','install'])p[key]=Math.max(0,p[key]-dt)
  if(p.ai)skill=p.cool===0&&p.install===0&&Math.sin(r.elapsed*2+p.id)>.6
  if(skill&&!p.skillHeld&&p.kit>=0&&!p.cool&&!p.stun){
   p.active=[2,4,.68][p.kit];p.cool=7
   if(p.kit===2)for(const other of r.players){
    if(other===p||other.finish||(other.kit===1&&other.active))continue
    if(Math.abs(wrap(p.s-other.s+c.L/2,c.L)-c.L/2)<85){
     other.stun=1.35;other.v*=.67;other.jet=0
    }
   }
  }
  p.skillHeld=skill
  const protectedNow=p.kit===1&&p.active>0
  let cap=118
  if(p.ai){
   const item=c.items.find(b=>wrap(b.s-p.s,c.L)<105)
   let aim=Math.sin(p.s*.009+3.4*p.id)*6
   if(item)aim=item.boost?item.x:clamp(item.x+(item.x>0?-7:7),-7,7)
   turn=clamp((aim-p.x)*.29+k*55,-1,1)
   cap=85+((p.id*13)%19)+4*Math.sin(r.elapsed+p.id)
   boost=p.jet>0||p.energy>65&&Math.sin(p.id+2*r.elapsed)>.91
  }
  p.hit=Math.max(0,p.hit-dt)
  p.jet=Math.max(0,p.jet-dt)
  if(boost&&p.energy>1&&!brake){p.energy-=dt*29;p.jet=Math.max(p.jet,.09)}
  else if(!boost)p.energy=Math.min(100,p.energy+dt*(p.kit===2?10:4))
  if(p.kit===0&&p.active)p.jet=.18
  const goal=brake?41:p.stun?69:p.active&&p.kit===0?202:p.jet>0?164:cap+(gas?6:0)+(p.kit===0?10:0)
  p.v+=clamp(goal-p.v,-74*dt,(p.jet>0?78:30)*dt)
  const downhill=-c.frames[n].f.y
  p.v+=downhill*dt*7.2
  p.vx+=(turn*20-clamp(k*p.v*p.v*.089,-16,16)-p.vx)*Math.min(1,dt*7.8)
  p.x+=p.vx*dt
  if(Math.abs(p.x)>8.05){
   const side=Math.sign(p.x)
   p.x=8*side;p.vx=-side*8
   if(!p.hit&&!protectedNow){p.v*=p.kit===1?.86:.71;p.hit=.52;p.jet=0}
  }
  p.s+=p.v*dt
  const drop=c.drops.find(b=>wrap(b.s-before,c.L)<=p.s-before&&Math.abs(b.x-p.x)<=3.5)
  if(drop){p.kit=drop.kit;p.install=.46;p.cool=0;p.active=0;p.energy=Math.min(100,p.energy+15)}
  for(const item of c.items){
   if(wrap(item.s-before,c.L)>p.s-before||Math.abs(item.x-p.x)>(item.boost?3.45:3))continue
   if(item.boost){p.jet=1.18;p.energy=Math.min(100,p.energy+24)}
   else if(!protectedNow){p.jet=0;p.v*=p.kit===1?.73:.46;p.hit=.65}
  }
  if(p.s>=c.L&&Math.floor(before/c.L)<Math.floor(p.s/c.L)){
   const cross=r.elapsed-(p.s%c.L)/p.v
   p.best=Math.min(p.best??Infinity,cross-p.lapTime);p.lapTime=cross
   if(p.s>=c.L*r.laps){p.finish=cross;p.s=c.L*r.laps}
  }
 }
 for(const a of r.players)for(const b of r.players){
  if(a.id>=b.id||a.finish||b.finish)continue
  const gap=Math.abs(wrap(a.s-b.s+c.L/2,c.L)-c.L/2)
  const width=6.05-gap*.69
  if(gap>7.55||Math.abs(a.x-b.x)>=width)continue
  const right=a.x>b.x?a:b,left=right===a?b:a
  const split=clamp((left.x+right.x)*.5,-8+width*.5,8-width*.5)
  left.x=split-width*.5;right.x=split+width*.5
  const impulse=Math.max(0,(left.vx-right.vx)*.64)+dt*38
  left.vx-=impulse;right.vx+=impulse
 }
}
