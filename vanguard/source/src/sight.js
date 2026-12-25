import {DEFS,bombImpact,GRENADE,grenadeLaunch,missileLock} from './sim.js'
import {metric,measure,major,METRES} from './scale.js'
import {sound} from './audio.js'

const TAU=2*Math.PI
function arc(g,x,y,r,a=0,b=TAU){g.beginPath();g.arc(x,y,r,a,b);g.stroke()}
function line(g,x,y,u,v){
 g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
}
function targetBox(g,x,y,r){
 const s=Math.max(9,r*.28)
 for(const dx of [-1,1])for(const dy of [-1,1]){
   g.beginPath();g.moveTo(x+dx*(r-s),y+dy*r);g.lineTo(x+dx*r,y+dy*r)
   g.lineTo(x+dx*r,y+dy*(r-s));g.stroke()
 }
}
function trajectory(g,w,e){
 const {x,y,z,vx,vy,vz}=grenadeLaunch(e,w.view.yaw,w.view.up)
 const ground=(vy+Math.sqrt(vy*vy+2*GRENADE.gravity*y))/GRENADE.gravity
 const t=Math.min(ground,GRENADE.fuse)
 g.save();g.fillStyle='#ffe495';g.strokeStyle='#fff4bf';g.shadowBlur=5;g.shadowColor='#211908'
 for(let i=1;i<=27;i++){
   const f=i/27*t
   const a=w.screen(x+vx*f,z+vz*f,y+vy*f-GRENADE.gravity*f*f*.5)
   if(a.hidden)continue
   if(i<27){g.beginPath();g.arc(a.x,a.y,3.7-i*.07,0,TAU);g.fill()}
   else{
     g.lineWidth=2;arc(g,a.x,a.y,12)
     g.font='600 13px system-ui';g.textAlign='center'
     g.fillText('手雷  ·  '+metric(Math.hypot(vx,vz)*t)+' m',a.x,a.y+33)
   }
 }
 g.restore()
}
function muzzleFlash(g,w,u){
 const beam=u.e.kind==='beam',rapid=['medic','infantry','engineer','scout'].includes(u.e.kind)
 if(u.recoil<.22)return
 const peak=Math.pow(u.recoil,2.4)
 for(const m of [w.muzzle,w.muzzle2]){
   if(!m||m.z>1)continue
   const x=(1+m.x)*w.w/2,y=(1-m.y)*w.h/2
   const radius=Math.max(28,w.h*(rapid?.16:.26))
   g.save();g.translate(x,y);g.globalCompositeOperation='lighter'
   const gradient=g.createRadialGradient(0,0,0,0,0,radius)
   gradient.addColorStop(0,'#fffbea')
   gradient.addColorStop(.17,beam?'#71ffffcc':'#ffb442cf')
   gradient.addColorStop(.42,beam?'#18bcfa68':'#ff690445')
   gradient.addColorStop(1,'#ff600000')
   g.globalAlpha=peak
   g.fillStyle=gradient;g.fillRect(-radius,-radius,2*radius,2*radius)
   g.scale(1.9,.052);g.fillRect(-radius,-radius,2*radius,2*radius)
   g.restore()
 }
}
export function drawSight(g,w){
 const {view:v,clock:t}=w,u=w.units.get(v.fps)
 if(!u)return
 if(w.chase){
   const c=w.chase
   g.save();g.strokeStyle='#f4fff995';g.lineWidth=1.5;g.shadowBlur=3;g.shadowColor='#000'
   targetBox(g,w.w/2,w.h/2,Math.min(w.h*.25,w.w*.27))
   g.font='600 12px system-ui';g.textAlign='center';g.fillStyle='#fff'
   g.fillText(c.finished!=null?(c.end?.intercepted?'已被拦截':'跟拍结束'):(c.torpedo?'鱼雷深度   /   ':'飞弹高度   /   ')+measure(Math.abs(c.at.y))+' m',w.w/2,w.h*.78)
   g.restore();return
 }
 const e=u.e,cx=w.w/2,cy=w.h/2,def=DEFS[e.kind]
 const ads=v.ads,inf=['infantry','medic','engineer'].includes(e.kind)
 const fish=def.torpedoRange?missileLock(w.state,e,v.yaw,v.up,true):null
 const rocket=major(e)||e.air&&!e.deck||v.aim&&e.kind==='missile'?missileLock(w.state,e,v.yaw,v.up):null
 const locked=rocket||fish
 if(locked&&locked.id!==w.lock&&t-(w.lockTime||-1)>.5){w.lockTime=t;sound('acquire',.28)}
 w.lock=locked?.id
 g.save()
 if(u.hit>.02){
   const grad=g.createRadialGradient(cx,cy,cy*.55,cx,cy,Math.hypot(cx,cy))
   grad.addColorStop(0,'transparent');grad.addColorStop(1,'rgba(228,46,10,'+u.hit*.76+')')
   g.fillStyle=grad;g.fillRect(0,0,w.w,w.h)
 }
 muzzleFlash(g,w,u)
 if(v.primed)trajectory(g,w,e)
 g.translate(cx,cy)
 const k=Math.max(.74,Math.min(w.h/810,w.w/880,1.65))
 g.scale(k,k);g.shadowColor='#001018';g.shadowBlur=3;g.lineWidth=1.5
 g.textAlign='center';g.font='bold 11px ui-monospace,monospace'
 if(e.slewing||e.needsAT||e.blocked||e.kit==='at'){
   g.save()
   g.fillStyle=e.blocked||e.needsAT||e.slewing?'#ffca7a':'#c1fce9'
   g.font='bold 13px system-ui'
   const gap=Math.atan2(Math.sin(v.yaw-e.aim),Math.cos(v.yaw-e.aim))
   const tip=e.slewing?'炮塔转向  '+(gap<0?'◀ ':'▶ ')+Math.ceil(Math.abs(gap)*180/Math.PI)+'°':
    e.blocked?'友军遮挡 · 停火':e.needsAT?(e.kit==='at'?'请瞄准装甲目标':'装甲目标 · 需反装甲筒'):
    '反装甲筒  /  '+(e.kitWait?'装填 '+e.kitWait+' s':'就绪')
   g.fillText(tip,0,Math.min(97,cy/k*.48))
   g.restore()
 }
 const r=8+u.recoil*16+(e.moving?3:0)
 if(major(e)){
   const lime='#aeffe4',gold='#ffd584',row=Math.min(132,cy/k*.44)
   g.save()
   g.lineWidth=1.7;g.fillStyle=g.strokeStyle=locked?gold:lime
   if(locked){
     const body=w.units.get(locked.id)?.root.position||locked
     const p=w.screen(body.x,body.z,body.y+DEFS[locked.kind].height*.45)
     const dx=(p.x-cx)/k,dy=(p.y-cy)/k
     const dist=Math.hypot(e.x-locked.x,e.z-locked.z,e.y-locked.y)
     const r=Math.min(76,Math.max(24,w.h/k*.54*DEFS[locked.kind].r/dist))
     if(!p.hidden){
       targetBox(g,dx,dy,r)
       g.fillText(DEFS[locked.kind].name+'   '+metric(dist)+' m',dx,Math.max(-row+22,Math.min(-38,dy-r-10)))
     }
   }
   const time=t=>t>0?t.toFixed(1)+'s':'就绪'
   const payload=[]
   if(def.launchRange&&!e.submerged)payload.push('E 反舰弹  '+(rocket&&e.launchCooldown<=0?'锁定':time(e.launchCooldown)))
   if(def.torpedoRange)payload.push('G 鱼雷  '+(fish&&e.torpedoCooldown<=0?'锁定':time(e.torpedoCooldown)))
   g.font='600 13px system-ui'
   if(ads<.4){
     const hdg=(540-e.yaw*180/Math.PI)%360
     g.fillText('航向 '+String(Math.round(hdg+360)%360).padStart(3,'0')+'°     '+(e.speed*METRES/.514444).toFixed(1)+' kn'+(e.submerged?'    深度  '+measure(-e.y)+' m':''),0,-row)
   }
   g.fillText(payload.join('    /    '),0,row)
   g.restore()
 }
 if(e.air)flight(g,w,u,locked,k)
 if(!e.air&&ads<.99){
   g.globalAlpha=1-ads;g.fillStyle='#f4fff8';g.fillRect(-1.5,-1.5,3,3)
   g.save()
   for(let j=0;j<4;j++){g.rotate(Math.PI/2);g.fillRect(-1,r,2,8)}
   g.restore()
 }
 if(!e.air&&ads>.01){
   g.globalAlpha=ads
   if(inf){
     g.fillStyle='#fff6a0';g.strokeStyle='#ff2c19'
     g.shadowBlur=6;g.shadowColor='#ff2113';g.lineWidth=1.6
     arc(g,0,0,2.6);g.fill()
     arc(g,0,0,16,.4,2.74);arc(g,0,0,16,3.54,5.88)
     line(g,0,16,0,25);line(g,-24,0,-13,0);line(g,24,0,13,0)
   }else{
     const hue=locked?'#ffba5b':'#c8ffeb'
     g.strokeStyle=g.fillStyle=hue;g.lineWidth=1.1
     for(const s of [-1,1]){
       line(g,s*18,0,s*122,0)
       for(let j=1;j<=10;j++)line(g,s*(20+j*10),-2,s*(20+j*10),j%5===0?9:3)
       line(g,s*9,8,0,0)
       line(g,163*s,-91,163*s,91)
       for(let j=-5;j<=5;j++)line(g,s*163,j*16,s*(j%2?158:151),j*16)
     }
     for(let j=1;j<5;j++){line(g,-(4+j*2),j*13,4+j*2,j*13)}
     g.fillRect(-1.3,-1.3,2.6,2.6)
     const dist=locked?Math.hypot(locked.x-e.x,locked.z-e.z):Math.min(def.range*1.32*1.15,def.eye/Math.max(.0001,-Math.tan(v.up)))
     const mag=Math.tan(Math.PI*35/180)/Math.tan(w.fpCam.fov*Math.PI/360)
     g.fillText('×'+mag.toFixed(1),-137,-78)
     g.fillText(metric(dist)+' M',133,-78)
     const heading=(((180-v.yaw*180/Math.PI)%360)+360)%360
     for(let i=-9;i<=9;i++)line(g,i*12,-143,i*12,i%3?-139:-134)
     g.fillText(String(Math.round(heading)%360).padStart(3,'0')+'°',0,-150)
     if(e.kind==='missile'){
       if(locked){
         const p=w.screen(locked.x,locked.z,locked.y+DEFS[locked.kind].height*.56)
         const radius=Math.min(81,Math.max(21,1120*DEFS[locked.kind].r/dist))
         g.lineWidth=2;targetBox(g,(p.x-cx)/k,(p.y-cy)/k,radius)
       }
       g.fillText(locked?'已锁定  /  '+DEFS[locked.kind].name:'搜索目标',0,-110)
     }
   }
 }
 g.globalAlpha=1
 if(e.cooldown>0&&!inf&&!e.air){
   g.lineWidth=2;g.strokeStyle='#c1f2ef'
   if(ads<.5)arc(g,0,0,27,-Math.PI/2,Math.PI*(1.5-2*e.cooldown/def.reload))
   else{g.fillStyle='#d2fff2';g.fillText('装填  '+e.cooldown.toFixed(1),0,88);line(g,-35,95,-35+70*(1-e.cooldown/def.reload),95)}
 }
 const age=t-w.hitAt
 if(age>=0&&age<.48){
   g.globalAlpha=Math.min(1,(.48-age)/.27)
   g.fillStyle=g.strokeStyle=w.confirmedKill?'#ff6942':'#fff5ce';g.lineWidth=2.5
   g.save();g.rotate(Math.PI/4)
   for(let j=0;j<4;j++){g.rotate(Math.PI/2);line(g,0,10+age*6,0,18+age*8)}
   g.restore();g.font='bold 13px system-ui'
   g.fillText((w.confirmedKill?'击毁  ':'')+Math.round(w.damage),0,-38-age*42)
 }
 g.restore()
}

// Flight instruments use simulation-space velocities, aim, bank and bomb fall time.
function flight(g,w,u,lock,k){
  const {view:v,clock:t}=w,e=u.e,d=DEFS[e.kind]
  const x=w.w/(2*k),y=w.h/(2*k)
  const incoming=w.state.missiles.filter(p=>p.target===e.id)
  const hue='#abffe3',amber='#ffcb67'
  const bearing=((180-v.yaw*180/Math.PI)%360+360)%360
  const ready=e.launchCooldown<=0
  g.save()
  g.font='bold 12px ui-monospace,monospace';g.fillStyle=g.strokeStyle=hue
  g.shadowBlur=4;g.shadowColor='#05201c';g.lineWidth=1.4
  // Wrap around north without jumping a degree at the 359/0 boundary.
  const top=-Math.min(218,y*.59)
  g.save();g.translate(0,top)
  for(let i=-5;i<=5;i++){
    const mark=Math.floor(bearing/5)*5+i*5,s=(mark-bearing)*6
    if(Math.abs(s)>x*.67)continue
    line(g,s,0,s,mark%10?4:8)
    if(mark%10===0)g.fillText(String((mark+360)%360).padStart(3,'0'),s,-5)
  }
  line(g,-5,16,0,10);line(g,5,16,0,10)
  g.restore()
  const margin=Math.min(268,x*(matchMedia('(pointer:coarse)').matches?.53:.67))
  for(const side of [-1,1]){
    const value=METRES*(side>0?e.y:e.speed)
    g.save();g.translate(side*margin,0)
    g.strokeRect(-31,-12,62,24)
    g.fillText(value.toFixed(1),0,4)
    g.fillText(side>0?'ALT M':'SPD M/S',0,-80)
    for(let i=-6;i<=6;i++){
      const b=(i+value%1)*10
      if(Math.abs(b)>14)line(g,side*20,b,side*(i%3?26:31),b)
    }
    g.restore()
  }
  g.save();g.globalAlpha=.76;g.rotate(w.cam.rotation.z)
  const degrees=v.up*180/Math.PI
  for(let i=-80;i<=60;i+=10){
    const h=(degrees-i)*5
    if(Math.abs(h)>82||Math.abs(h)<15)continue
    for(const j of [-1,1]){
      const end=Math.min(margin*.45,90)
      if(i<0)g.setLineDash([4,5])
      line(g,j*37,h,j*end,h);g.setLineDash([])
      line(g,j*end,h,j*end,h+(i<0?-5:5))
      if(margin>157)g.fillText(i,j*(end+16),h+3)
    }
  }
  g.restore()
  arc(g,0,0,14+u.recoil*5);g.fillRect(-1.6,-1.6,3.2,3.2)
  line(g,-31,0,-10,0);line(g,31,0,10,0);line(g,0,10,0,24)
  if(e.kind==='bomber'){
    const fall=bombImpact(e),p=w.screen(fall.x,fall.z,.05)
    if(!p.hidden){
      const px=(p.x-w.w/2)/k,py=(p.y-w.h/2)/k
      g.save();g.translate(px,py);g.strokeStyle=g.fillStyle='#fffabc'
      g.setLineDash([6,5]);arc(g,0,0,34);g.setLineDash([])
      line(g,-12,0,12,0);line(g,0,-12,0,12)
      g.fillText('落点  '+fall.time.toFixed(1)+'s',0,51)
      g.restore()
    }
  }
  if(lock){
    const distance=Math.hypot(e.x-lock.x,e.z-lock.z,e.y-lock.y)
    const body=w.units.get(lock.id)?.root.position||lock
    const p=w.screen(body.x,body.z,body.y+DEFS[lock.kind].height*.56)
    const px=(p.x-w.w/2)/k,py=(p.y-w.h/2)/k
    const r=Math.min(78,Math.max(23,w.h/k*.74*DEFS[lock.kind].r/distance))
    if(!p.hidden){
      g.lineWidth=2;g.fillStyle=g.strokeStyle=amber
      targetBox(g,px,py,r)
      if(Math.abs(px)<x*.64&&Math.abs(py-r-9)<y*.6)g.fillText(DEFS[lock.kind].name+'   '+metric(distance)+' M',px,py-r-9)
    }
  }
  const row=Math.min(124,y*.395)
  g.fillStyle=lock?amber:hue
  g.font='600 13px system-ui'
  if(e.deck){
    g.fillText(({parked:'甲板待命   /   L 弹射起飞',takeoff:'弹射中',landing:'自动进场'})[e.deck],0,row)
    if(e.deck!=='parked'){g.fillRect(-72,row+9,144*e.deckProgress,3);g.strokeRect(-72,row+9,144,3)}
  }else g.fillText((lock?'已锁定':'搜索  '+metric(d.launchRange)+' m')+'    /    '+(ready?'E  飞弹就绪':'装填  '+e.launchCooldown.toFixed(1)+' s'),0,row)
  if(e.cooldown>.32&&e.kind==='bomber')g.fillText('航弹装填  '+e.cooldown.toFixed(1)+' s',0,row+19)
  if(incoming.length||e.ecm>0){
    const safe=e.ecm>0
    if(!safe){
      // Relative missile bearing stays legible even with the threat behind the pilot.
      g.save();g.strokeStyle='#ff6543';g.lineWidth=3.3
      for(const missile of incoming){
        const a=v.yaw-Math.atan2(missile.x-e.x,missile.z-e.z)-Math.PI*.5
        arc(g,0,0,47+3*Math.sin(t*16),a-.32,a+.32)
      }
      g.restore()
    }
    const y=top+40
    g.fillStyle=safe?'#0a483bea':'#990e07e0'
    g.fillRect(-99,y-16,198,28)
    g.fillStyle='#fff';g.font='bold 14px system-ui'
    g.fillText(safe?'干扰生效   '+e.ecm.toFixed(1)+' s':'导弹来袭   × '+incoming.length+'    G   干扰弹',0,y+3)
  }
  g.restore()
}
