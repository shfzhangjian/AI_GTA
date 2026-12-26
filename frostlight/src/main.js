import * as T from 'three'
import {V,pi,tau,cos,sin,hypot,clamp,min,max,abs,exp,lerp,colors,keys,games,makeShadow} from './shared.js'
import {park} from './park.js'
import {createVisitors} from './visitors.js'
import {quest,tips} from './stars.js'
import {traces} from './traces.js'
import {equipment} from './tracks.js'
import {createPerson} from './people.js'
import {sports} from './sports.js'
import {atmosphere} from './atmosphere.js'
import {ui,pane,toast,$} from './interface.js'
import {createLAN} from './lan.js'
import {lens,zoomLens,follow,clearSight} from './follow.js'
import {clearances} from './clearance.js'
import {prepareImpact,recover} from './impacts.js'
import {createContacts} from './contacts.js'
import {rideContest} from './rideContest.js'

async function boot(){
 const scene=new T.Scene(),canvas=$('world'), renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04
 renderer.autoClear=false
 const env=atmosphere(scene,renderer),land=await park(scene,env),rides=sports(scene,land)
 const contacts=createContacts(land),clearance=clearances(land)
 const visitors=createVisitors(scene,land),marks=traces(scene,land.shTex)
 const stars=quest(scene,env,chime,toast)
 const preview=new T.PerspectiveCamera(52,1,.09,1000)
 const players=[],hold=new Set(),pushed=new Set(),released=new Set()
 let focus=-1,t=0,last=performance.now(),drag=null,poseSession=0
 const audio={}
 for(const name of ['step','ice','park','win']){
   const snd=new Audio(window.PARK_DATA?.[name]||'./audio/'+name+'.mp3');snd.loop=name!=='win';snd.preload='auto';snd.volume=0;audio[name]=snd
 }
 const hits=Array.from({length:4},()=>{
   const clip=new Audio(window.PARK_DATA?.impact||'./audio/impact.mp3')
   clip.preload='auto';clip.preservesPitch=false
   return clip
 })
 let lastHit=-2
 function hitSound(p){
   const r=p.reaction
   if(!r||r.heard||app.mute)return
   r.heard=true
   if(t-lastHit<.155)return
   lastHit=t
   const a=hits[p.i]
   a.volume=clamp(.24+r.strength*.83)
   a.playbackRate=[1,1.09,.94,1.03][p.i]*(p.run?.g.id===3?1.11:1)*(r.fall?1:1.25)
   a.currentTime=.06;a.play().catch(()=>{})
 }
 const app={players,hq:true,paused:false,live:null,mute:false,play,home,clear,enter,warp,resize,sound,async pose(){
   if(this.live){this.live.stop();this.live=null;return}
   const session=++poseSession
   const {startPose}=await import(/* @vite-ignore */new URL(window.PARK_DATA?.pose || './pose/live.js',location.href).href)
   const live=await startPose()
   if(session!==poseSession||!players.length){live.stop();return}
   this.live=live
 }}
 const menus=ui(app)
 const lan=app.lan=createLAN(app,menus,scene,land)
 function sound(){
   for(let name of ['park','step','ice']){
     const a=audio[name]
     if(app.mute||!players.length)a.pause();else if(a.paused)a.play().catch(()=>{})
   }
   if(app.mute)audio.win.pause()
   if(app.mute||!players.length)for(const hit of hits)hit.pause()
 }
 function fx(){
   if(app.mute)return
   const pace=max(0,...players.map(p=>!p.run&&p.pos.y<.05?abs(p.groundSpeed):0))
   const top=max(0,...players.map(p=>p.run&&!p.done?p.state?.speed||0:0))
   audio.park.volume=app.paused?.2:.83
   audio.step.volume=app.paused?0:min(.58,.26*pace);audio.step.playbackRate=clamp(.74+.17*pace,.8,1.65)
   audio.ice.volume=app.paused?0:clamp(top*.041,0,.72);audio.ice.playbackRate=clamp(.78+top*.027,.7,1.53)
 }
 function chime(){
   if(!app.mute){audio.win.volume=.34;audio.win.currentTime=0;audio.win.play().catch(()=>{})}
 }
 function clear(){hold.clear();pushed.clear();released.clear();drag=null}
 const allKeys=keys.flat().concat(['ShiftLeft','Space','Numpad8','Numpad4','Numpad5','Numpad6','Numpad0','Numpad1','Numpad7'])
 window.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey)return
   if(e.code==='Escape'&&!e.repeat){menus.pause();return}
   if(e.code==='KeyL'&&lan.online&&!e.repeat){$('roomChip').click();return}
   if(e.code==='KeyM'&&!e.repeat&&players.length){menus.map();return}
   if(app.paused)return
   if(!players.length){if(e.code==='Enter'&&!e.repeat&&!e.target.closest('button'))$('go').click();return}
   if(/^Digit[0-4]$/.test(e.code)&&!e.repeat&&players.length>1){
     const slot=Number(e.code.at(-1))-1
     if(slot<players.length){focus=focus===slot?-1:slot;drag=null;resize()}
     return
   }
   if(e.code==='KeyZ'&&!e.repeat){
     for(const p of players)if(focus<0||p.i===focus)lens(p,p.lens===4?0:4)
     return
   }
   if(e.code==='KeyC'&&!e.repeat){
     for(const p of players)if(focus<0||p.i===focus)lens(p,((p.lens||0)+1)%4)
     return
   }
   if(!allKeys.includes(e.code))return
   e.preventDefault()
   if(!e.repeat&&!hold.has(e.code))pushed.add(e.code)
   if(!e.repeat||hold.has(e.code))hold.add(e.code)
 })
 window.addEventListener('keyup',e=>{hold.delete(e.code);released.add(e.code)})
 window.addEventListener('blur',()=>{clear();if(players.length&&!app.paused&&!lan.online)menus.pause()})
 function underCursor(e){
   return players.find(p=>{
     if(p.pane.el.hidden)return false
     const a=p.pane.el.getBoundingClientRect()
     return e.clientX>=a.left&&e.clientX<a.right&&e.clientY>=a.top&&e.clientY<a.bottom
   })
 }
 canvas.onwheel=e=>{
   if(app.paused||e.ctrlKey)return
   const p=underCursor(e)
   if(p){zoomLens(p,e.deltaY);e.preventDefault()}
 }
 canvas.onpointerdown=e=>{
   const p=underCursor(e)
   if(!p||p.run&&!p.lens||app.paused)return
   drag=p;canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointermove=e=>{
   if(!drag)return
   if(drag.lens){
     drag.orbit-=e.movementX*.006
     drag.elevation=clamp(drag.elevation+e.movementY*.004,-.23,.67)
   }else if(!drag.run){
     drag.pan=clamp(drag.pan-e.movementX*.005,-pi,pi)
     drag.pitch=clamp(drag.pitch+e.movementY*.004,-.36,.93)
   }
 }
 canvas.onpointerup=canvas.onpointercancel=()=>drag=null
 function input(p){
   const slot=p.net?0:p.i,pad=navigator.getGamepads?.()[slot],k=keys[slot],alt=['Numpad8','Numpad4','Numpad5','Numpad6','Numpad0','Numpad1','Numpad7']
   const key=(i,set=hold)=>set.has(k[i])||(slot===3&&set.has(alt[i]))
   const button=i=>!!pad?.buttons[i]?.pressed
   const axis=i=>{const q=pad?.axes[i]||0;return abs(q)>.18?q:0}
   p.pad=!!pad
   const data={slow:hold.has('ShiftLeft')||button(4),x:clamp(+key(3)-key(1)+axis(0),-1,1),y:clamp(+key(0)-key(2)-axis(1),-1,1),
     held:key(4)||button(0),press:key(4,pushed)||(button(0)&&!p.a),release:key(4,released)||(!button(0)&&p.a),
     quit:key(5,pushed)||(button(1)&&!p.b),view:key(6,pushed)||(button(3)&&!p.c),jump:(slot===0&&pushed.has('Space'))||(button(2)&&!p.d)}
   p.a=button(0);p.b=button(1);p.c=button(3);p.d=button(2)
   return data
 }
 function resize(){
   const W=innerWidth,H=innerHeight,n=focus<0?players.length:1
   document.body.classList.toggle('split',n>1)
   const ratio=min(devicePixelRatio,app.hq?1.55:1,Math.sqrt((app.hq?(n>1?1800000:2300000):930000)/(W*H)))
   renderer.setPixelRatio(ratio);renderer.setSize(W,H,false)
   preview.aspect=W/H;preview.updateProjectionMatrix()
   for(const p of players){
     p.pane.el.hidden=focus>=0&&p.i!==focus
     p.focus=focus===p.i
     const col=n===4||n===3&&p.i>0||n===2&&W/H>=1.65
     const row=n>2||n===2&&!col
     const x=col?(n===3?(p.i-1):p.i%2)*Math.floor(W/2):0, y=row&&(n===3?p.i>0:p.i>=n/2)?Math.floor(H/2):0
     const w=col?(x?W-x:Math.floor(W/2)):W,h=row?(y?H-y:Math.floor(H/2)):H
     p.rect={x,y:H-y-h,w,h};Object.assign(p.pane.el.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'})
     p.camera.aspect=w/h;p.camera.updateProjectionMatrix()
   }
 }
 window.addEventListener('resize',resize)
 const roster=[]
 function create(i){
   const color=colors[i],person=createPerson(i,color),camera=new T.PerspectiveCamera(61,1,.045,1000),shade=makeShadow(scene,land.shTex),gear=equipment(color)
   camera.layers.enable(i+1);scene.add(person.root,...gear);gear.forEach(o=>o.visible=false)
   let records={}
   try{records=JSON.parse(localStorage.getItem('aurora:player'+i))||{}}catch{}
   const p={i,color,person,camera,pos:V(),gear,shade,records,stamps:new Set(Object.keys(records).map(Number))}
   prepareImpact(p)
   return p
 }
 function play(n){
   focus=-1;clear();$('home').hidden=true;$('guide').hidden=false;$('pause').hidden=false;document.body.classList.toggle('split',n>1)
   if(lan.online)t=lan.now()
   for(let seat=0;seat<n;seat++){
     const i=lan.online?lan.id:seat
     const p=roster[i]??=create(i);players.push(p);p.net=lan.online;p.peers=lan.online?lan.peers:[]
     p.person.root.visible=true;p.first=false;p.lens=0;p.tracking=null;p.won=p.stamps.size===8;p.pane=pane(p,menus.map);warp(p)
   }
   players.forEach(p=>warp(p));resize();sound()
   if(n>1)toast('按 M 打开地图，选择「全员一起玩」')
 }
 function home(){
   focus=-1;lan.leave();poseSession++;app.live?.stop();app.live=null
   for(let p of players){exit(p);p.person.root.visible=false;p.shade.visible=false}
   players.length=0;$('panes').innerHTML='';$('home').hidden=false;$('guide').hidden=$('pause').hidden=true;document.body.classList.remove('split')
   clear();sound();resize()
 }
 function exit(p){
   if(p.run){if(p.run.key&&!p.done)lan.drop(p.run.key);p.run.contest?.destroy();p.run.sim.destroy?.()}
   p.reaction=null;p.safety=0
   p.gear.forEach(o=>o.visible=false);p.run=p.done=p.state=null;p.talk=0;p.dialogue='';p.friend=false;p.speed=0;p.person.root.rotation.set(0,0,0)
 }
 function warp(p,g){
   exit(p)
   p.pos.set(g?g.x:0,0,g?g.z:16.7)
   const offset=(p.i-(p.net?1.5:(players.length-1)*.5))*1.03
   if(g?.id===6){p.pos.x+=1.25;p.pos.z+=offset}else p.pos.x+=offset
   p.mode='idle';p.turn=0;p.spin=0;p.pan=0;p.tracking=null;p.acceleration=0;p.motion={};p.groundSpeed=0;p.soles=null;p.near=g||null;p.pitch=.016;p.jump=0;p.yaw=g?.id===7?pi:0
   land.collide(p.pos);p.person.root.position.copy(p.pos)
 }
 function idFirst(g,p){return g.id<=2&&p.first}
 function enter(p,g,race=null){
   warp(p,g)
   const isRide=g.id===4||g.id===5
   const start=race?lan.fromStamp(race.start):t+(isRide?0:2.7)
   const wait=max(0,start-t)
   p.run={g,wait,start,key:race?.key,advanced:0,pov:idFirst(g,p),sim:rides.start(g.id,p.i,start),
     contest:race&&isRide?rideContest(g.id,p.pane.el):null}
 }
 function finish(p,s){
   const id=p.run.g.id
   if(id===4||id===5){p.person.root.position.copy(p.pos);p.person.root.rotation.set(0,0,0);p.person.update('idle',t,0,0);p.camera.position.copy(p.pos).add(V(0,2.4,4));p.camera.lookAt(p.pos.clone().add(V(0,1,0)))}
   p.reaction=null
   p.done={score:s.score,time:t}
   if(p.run.key)lan.finish(p.run.key,s.score)
   if(p.records[id]==null||(id>5?s.score>p.records[id]:id<4?s.score<p.records[id]:p.run.contest&&s.score>p.records[id]))p.records[id]=s.score
   p.stamps.add(id)
   try{localStorage.setItem('aurora:player'+p.i,JSON.stringify(p.records))}catch{}
   chime()
   if(p.stamps.size===8&&!p.won)toast('P'+(p.i+1)+' 集齐了 8 枚印章，成为极光湾探险家！')
   p.won=p.stamps.size===8
 }
 function walk(p,k,dt){
   if(k.view){lens(p,0);p.first=!p.first}
   const old=p.speed,airborne=p.pos.y>.015
   const pan=clamp(p.pan*(1-exp(-dt*13)),-dt*4.3,dt*4.3)
   p.pan-=pan
   p.spin=lerp(p.spin,k.x,1-exp(-dt*(airborne?5:13)))
   const rate=old>2.8?2.01:2.39
   p.yaw+=pan-p.spin*dt*rate
   const spin=clamp(p.spin-pan/max(.001,dt*rate),-1,1)
   const desired=k.y*(k.y>0?(k.slow?1.52:5.3):(k.slow?1.18:2.4))
   const response=airborne?1.2:(old*desired<0?11:k.y?5.2:8.9)
   const change=(desired-old)*(1-exp(-dt*response))
   p.speed=old+clamp(change,-16*dt,13*dt)
   p.acceleration=lerp(p.acceleration,(p.speed-old)/max(.001,dt),1-exp(-dt*12))
   if(k.jump&&p.pos.y<.01)p.jump=4.6
   p.jump-=12*dt
   const dx=-sin(p.yaw),dz=-cos(p.yaw)
   const prevX=p.frameX=p.pos.x,prevZ=p.frameZ=p.pos.z
   p.pos.x+=dx*p.speed*dt;p.pos.z+=dz*p.speed*dt;p.pos.y=max(0,p.pos.y+p.jump*dt)
   if(p.pos.y===0)p.jump=0
   land.collide(p.pos,.565)
   const actual=hypot(p.pos.x-prevX,p.pos.z-prevZ)/max(dt,.0001)
   if(dt>0&&actual<.045)p.speed=0
   p.groundSpeed=Math.sign(p.speed)*min(actual,abs(p.speed))
   p.near=games.find(g=>hypot(g.x-p.pos.x,g.z-p.pos.z)<4.25)
   const friend=land.crowd.find(a=>a.npc.root.position.distanceTo(p.pos)<3.6)
   p.friend=!!friend
   if(k.press){
     if(p.near){enter(p,p.near);return running(p,{},0)}
     p.talk=t+(friend?3.5:1.2)
     p.dialogue=friend?tips[land.crowd.indexOf(friend)%tips.length]:''
   }
   p.person.root.position.copy(p.pos);p.person.root.rotation.set(0,p.yaw,0)
   p.turn=spin
   p.motion={activity:-1,air:p.pos.y,brake:max(0,-k.y),tuck:max(0,k.y),acceleration:p.acceleration}
   p.shade.rotation.set(-pi/2,0,0);p.shade.visible=true;p.shade.position.set(p.pos.x,.036,p.pos.z)
   p.shade.material.opacity=max(.18,.52-p.pos.y*.26)
   const eye=p.pos.clone().add(V(0,p.first?1.59:1.46,0))
   const distance=p.first?0:4.45
   const dir=V(dx*cos(p.pitch),-sin(p.pitch),dz*cos(p.pitch))
   const camera=eye.clone().addScaledVector(dir,-distance)
   camera.y=max(.65,camera.y+(p.first?0:.45))
   if(!p.first){
     const probe=V()
     for(let i=1;i<=18;i++){
       probe.lerpVectors(eye,camera,i/18)
       const x=probe.x,z=probe.z
       land.collide(probe,.17)
       if(abs(probe.x-x)+abs(probe.z-z)>.001){
         camera.lerpVectors(eye,camera,max(.049,(i-1.12)/18));break
       }
     }
   }
   p.camera.position.copy(camera)
   p.camera.lookAt(eye.clone().addScaledVector(dir,p.first?4:2.2))
   p.camera.fov=p.first?74:62;p.camera.updateProjectionMatrix()
 }
 // Sample the skeleton at the resolved ground position. A blocked runner
 // therefore settles onto both feet instead of cycling against a friend.
 function stride(p,dt){
   const distance=hypot(p.pos.x-p.frameX,p.pos.z-p.frameZ)
   p.groundSpeed=Math.sign(p.speed)*min(abs(p.groundSpeed),distance/max(.001,dt))
   if(!p.speed)p.motion.acceleration=p.acceleration=0
   const mode=p.mode=p.pos.y>.05?'jump':abs(p.groundSpeed)>2.7?'run':abs(p.groundSpeed)>.17?'walk':p.talk>t?'wave':'idle'
   if(app.live&&p.i===0&&mode==='idle'&&app.live.update(p.person)){
     p.person.root.rotation.y+=pi
     return
   }
   p.person.update(mode,t,p.groundSpeed,p.turn,p.motion)
 }
 function running(p,k,dt){
   const r=p.run,id=r.g.id
   if(k.quit){warp(p,r.g);return walk(p,{x:0,y:0},0)}
   if(p.done&&!r.key&&k.press&&t-p.done.time>.4){enter(p,r.g);return running(p,{},0)}
   if(p.done)return
   r.wait=max(0,r.start-t)
   const valid=r.wait<=0&&dt>0,input=valid?k:{x:0,y:0}
   const tickEvent=(delta,controls,clock)=>{
     recover(p,delta)
     const state=r.sim.update(delta,controls,clock,p.reaction)
     if(state.impact)p.impact(state.impact)
     return state
   }
   let s
   if(r.key&&valid&&(id<4||id>=6)){
     // Same wall-clock origin and 120 Hz integration on every computer, independent of rendering speed.
     const steps=Math.min(480,Math.floor((t-r.start)*120+.00001)-r.advanced)
     if(steps<=0&&p.state){
       if(k.press)r.pendingPress=true
       if(k.release)r.pendingRelease=true
       s=p.state
     }else{
       for(let i=0;i<steps;i++){
         const event={...input,press:i===0&&(input.press||r.pendingPress),release:i===0&&(input.release||r.pendingRelease)}
         r.advanced++
         s=tickEvent(1/120,event,r.start+r.advanced/120)
         if(s.done)break
       }
       if(steps>0)r.pendingPress=r.pendingRelease=false
     }
   }
   if(!s)s=tickEvent(r.key?0:valid?dt:0,input,t)
   if(r.contest)r.contest.update(t-r.start,input,s)
   p.state=s;p.mode=s.mode;p.turn=input.x||0
   p.person.root.position.copy(s.position);p.person.root.rotation.set(s.tilt||0,s.yaw,s.roll||0,'YXZ')
   p.motion={activity:id,air:s.air||0,brake:max(0,-input.y),tuck:max(0,input.y)}
   if((id!==2&&id!==3)||s.done)p.person.update(s.mode,t,s.speed||0,p.turn,p.motion)
   p.shade.visible=id<=3||id>=6
   p.shade.position.copy(s.ground||s.position);p.shade.position.y+=.035;p.shade.material.opacity=.54
   if(id<3){
     const o=p.gear[id];o.visible=true;o.position.copy(s.ground);o.position.y+=s.air
     o.rotation.copy(p.person.root.rotation)
     p.shade.rotation.set(-pi/2+(s.tilt||0),s.yaw,0,'YXZ')
   }else p.shade.rotation.set(-pi/2,0,0)
   if(k.view&&id<=2){lens(p,0);r.pov=!r.pov}
   if(r.pov){
     s.camera.copy(s.position).add(V(0,id===2?1.29:.765,.08))
     s.target.y+=id===2?.64:.16
   }
   p.camera.position.copy(s.camera);p.camera.lookAt(s.target);p.camera.fov=id<3?(r.pov?74:63)+s.speed*.56:58;p.camera.updateProjectionMatrix()
   if(s.done)finish(p,s)
 }
 function simulate(dt){
   t+=dt
   env.update(t);land.update(t,dt,players);rides.animate(t)
   for(const p of players){
     const k=app.paused?{x:0,y:0,held:false}:input(p)
     if(p.run)running(p,k,dt);else walk(p,k,dt)
   }
   lan.update(dt,t)
   contacts(dt,players)
   rides.contacts(players,lan.peers,dt)
   for(const p of players){
     if(!p.run)stride(p,dt)
     else if(!p.done&&[2,3].includes(p.run.g.id)){
       p.motion.impact=p.reaction
       p.person.update(p.state.mode,t,p.state.speed||0,p.turn,p.motion)
       if(p.reaction?.fall&&p.run.pov)lens(p,1)
     }
   }
   visitors(t,dt,players)
   clearance(players,lan.peers,dt)
   for(const p of players){follow(p,dt,land,players);hitSound(p)}
   lan.labels()
   marks(t,dt,players);stars(t,players,lan)
   pushed.clear();released.clear()
 }
 function render(){
   renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight)
   renderer.clear()
   if(!players.length){
     preview.position.set(-21+sin(t*.076)*2.5,8.8+sin(t*.106)*.65,32+cos(t*.076)*1.1)
     preview.lookAt(-5,10.6,-30);preview.fov=innerWidth<innerHeight?71:55;preview.updateProjectionMatrix()
     for(const s of land.signs)s.visible=false
     env.reflect(preview,app.hq);renderer.render(scene,preview)
   }else{
     for(const p of players){
       if(p.pane.el.hidden)continue
       const {x,y,w,h}=p.rect
       if(p.run?.pov||!p.run&&(p.first||!p.lens&&p.camera.position.distanceTo(p.pos.clone().add(V(0,1.5,0)))<.96))p.person.root.visible=false
       for(const s of land.signs)s.visible=!p.run&&s.position.distanceTo(p.camera.position)>5.45
       const hidden=clearSight(p,land)
       env.reflect(p.camera,(players.length===1||focus>=0)&&app.hq&&(!p.run||[3,4,5].includes(p.run.g.id)))
       renderer.setViewport(x,y,w,h);renderer.setScissor(x,y,w,h);renderer.setScissorTest(true)
       renderer.render(scene,p.camera);p.person.root.visible=true
       if(hidden)for(const o of hidden)o.visible=true
       p.pane.draw(t,players,app.live)
     }
     renderer.setScissorTest(false)
   }
 }
 function tick(now){
   let elapsed=clamp((now-last)/1000,.0001,.126);last=now
   if(!app.paused||lan.online){
     if(lan.online){
       const wall=lan.now()
       elapsed=clamp(wall-t,0,.15)
       if(wall>t+elapsed)t=wall-elapsed
     }
     if(app.live&&!app.live.active)app.live=null
     const steps=Math.max(1,Math.ceil(elapsed/.032))
     for(let j=0;j<steps;j++)simulate(elapsed/steps)
     lan.after();render()
   }
   fx();requestAnimationFrame(tick)
 }
 resize();simulate(0);render()
 $('loading').hidden=true
 if(location.search.includes('qa=1'))window.__park={app,land,scene,renderer,clearance,simulate,render,menus,step(seconds){for(let i=0;i<Math.round(seconds*60);i++)simulate(1/60);render()}}
 last=performance.now();requestAnimationFrame(tick)
}
boot().catch(e=>{console.error(e);$('loading').lastElementChild.textContent='无法载入乐园 · '+e.message})
