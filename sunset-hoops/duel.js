import {Dunk,inReach} from './dunk.js'
import {V} from './world.js'
import {launchBall,stepBall,valueAt} from './physics.js'
const clip=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const two=n=>String(n).padStart(2,'0')
const $=id=>document.getElementById(id)
const blue='#71e2ff',orange='#ff9b52'
function player(){
 return {pos:V(),vel:V(),hand:V(),burst:V(),points:0,steals:0,blocks:0,boards:0,
 phase:.35,shot:-1,block:-1,reach:-1,dash:0,cool:0,locked:false}
}
function bound(p){
 p.x=clip(p.x,-6.96,6.96);p.z=clip(p.z,.72,10.3)
 if(p.length()<1.48)p.setLength(1.48)
}
export function makeDuel({camera,poses,ball,keys,stick,tone,bounce,swish,message,over}){
 let slam=null
 let players,owner,state,clock,age,elapsed,hold,charge,sweet,band,attempt,timer,scored,bot,difficulty,net,round,aiShot,aiSide,aiSteal,aiBlock,points,ended
 const startPos=V(),flight=V(),focus=V()
 const label=i=>i?(bot?'电脑':'P2'):(bot?'你':'P1')
 const holder=()=>players[owner],guard=()=>players[1-owner]
 const difficultyName=()=>['新秀','职业','精英'][difficulty]
 function paint(){
 $('score').textContent=two(players[0].points);$('streak').textContent=two(players[1].points)
 $('time').textContent=two(Math.ceil(clock))
 $('time').classList.toggle('urgent',clock<4)
 const text=state==='pass'?'交换球权':state==='flight'?(scored?'得分':'争抢篮板'):label(owner)+'进攻'
 $('status').textContent=text+'   ·   抢 11 分'
 $('status').style.color=owner?blue:orange
 const defending=owner===1
 document.body.classList.toggle('readyDunk',state==='live'&&inReach(holder().pos)&&(!bot||!defending))
 $('dunk').hidden=defending
 $('shoot').textContent=defending?'盖帽':'长按投篮'
 $('skill').textContent=defending?'抢断':state==='hold'?'假投':'突破'
 $('actionText').textContent=defending?'盖帽':'蓄力投篮'
 $('skillText').textContent=defending?'抢断':state==='hold'?'假投突破':'突破'
 $('skill').classList.toggle('spent',players[0].cool>0)
 $('skillKey').style.opacity=players[0].cool>0?.4:1
 $('rivalTag').textContent=bot?difficultyName()+' AI':'P2'
 }
 function setup(who){
 slam=null;owner=who;clock=12;age=0;state='live';hold=charge=timer=0
 aiSide=round%2===0?1:-1
 aiShot=1.5+Math.random()*1.55
 aiSteal=.9+Math.random()*1.7;aiBlock=Math.random()<[.3,.6,.89][difficulty]?.66+Math.random()*.32-difficulty*.072:2
 for(let p of players){
 p.vel.set(0,0,0);p.block=p.shot=p.reach=-1
 p.cool=p.dash=0;p.locked=false
 }
 $('meter').hidden=true
 }
 function init(ai,level){
 bot=ai;difficulty=level;players=[player(),player()]
 elapsed=round=0;net=-1;ended=false
 setup(0)
 holder().pos.set(-.8,0,7.42);guard().pos.set(.38,0,5.46)
 $('leftName').textContent=label(0);$('rightName').textContent=label(1)
 paint()
 }
 function change(who,reason,resetCourt=false){
 startPos.copy(ball.position)
 round++;setup(who);state='pass'
 if(resetCourt){
 holder().pos.set(-aiSide*1.26,0,7.42);guard().pos.set(.22*aiSide,0,5.68)
 }
 if(reason)message(reason)
 tone(370,245,.15,.07)
 paint()
 }
 function dunk(i){
 if(ended||i!==owner||state!=='live')return
 let p=holder()
 if(!inReach(p.pos)){message('靠近篮筐至 3 米内');return}
 slam=new Dunk(p.pos,tone)
 p.dash=0;points=2;scored=false;state='dunk'
 slam.contest=bot&&owner===0&&Math.random()<[.18,.43,.75][difficulty]
 message(label(owner)+'冲击篮筐')
 }
 function beginShot(){
 if(state!=='live'||holder().dash>0)return
 state='hold';hold=charge=0
 sweet=.69+.088*Math.sin(round*1.78)
 band=clip(.155-(holder().pos.length()-2)*.013,.067,.156)
 if(!bot||owner===0){
 let zone=$('meter').children[1]
 zone.style.bottom=(sweet-band)*100+'%';zone.style.height=band*200+'%'
 $('meter').hidden=false
 }
 }
 function jump(i){
 let p=players[i]
 if(p.block>=0||p.reach>=0||p.shot>=0)return
 p.block=0;tone(190,370,.115,.04)
 }
 function shoot(i,down){
 if(ended||state==='pass'||state==='flight')return
 if(i!==owner){if(down)jump(i);return}
 if(down){beginShot();return}
 if(state!=='hold')return
 $('meter').hidden=true
 let gap=holder().pos.distanceTo(guard().pos)
 attempt=charge-sweet
 if(bot&&owner===1){
 let chance=[.44,.66,.86][difficulty]+(gap>2?.08:0)-(gap<1.3?.18:0)
 attempt=Math.random()<chance?0:(Math.random()<.5?-1:1)*(band+.095+Math.random()*.13)
 }
 state='jump';holder().shot=Math.min(0,hold-.23)
 points=valueAt(holder().pos)
 tone(430,730,.12,.04)
 }
 function direction(i){
 let controls=i?['ArrowRight','ArrowLeft','ArrowDown','ArrowUp']:['KeyD','KeyA','KeyS','KeyW']
 let v=V(+keys.has(controls[0])-keys.has(controls[1]),0,+keys.has(controls[2])-keys.has(controls[3]))
 if(i===0)v.add(stick)
 return v.clampLength(0,1)
 }
 function skill(i){
 let p=players[i]
 if(!ended&&state==='hold'&&owner===i&&p.cool<=0){
 state='live';hold=0;$('meter').hidden=true;message('假投突破')
 }
 if(ended||state!=='live'||p.cool>0||p.block>=0||p.reach>=0||p.shot>=0)return
 if(i===owner){
 let d=direction(i)
 if(!d.lengthSq())d.set(p.pos.x>0?-1:1,0,-.58)
 p.burst.copy(d.normalize());p.dash=.27;p.cool=1.68
 tone(236,80,.25,.07,'triangle')
 }else{
 p.reach=0;p.cool=1.25;p.locked=false
 tone(340,157,.12,.045)
 }
 }
 function aiDirection(){
 let ai=players[1],foe=players[0],p=ai.pos,d=p.distanceTo(foe.pos)
 if(state==='pass'||scored&&state==='flight')return V()
 if(state==='flight'){
 let target=ball.position.clone();target.y=0
 if(ball.position.y>2.6)target.set(0,0,1.9)
 bound(target);return target.sub(p).multiplyScalar(1.6).clampLength(0,1)
 }
 if(owner===1){
 if(state==='live'&&p.length()<2.55&&round%4!==3){
 dunk(1);return V()
 }
 if(state==='hold'&&hold>=.77-.055*difficulty)shoot(1,false)
 if(state!=='live')return V()
 if(age>aiShot||p.length()<2.38){beginShot();return V()}
 if(d<1.26&&age>.6&&difficulty>0&&ai.cool===0){
 ai.burst.set(aiSide,0,-.58).normalize();ai.dash=.235;ai.cool=2
 }
 if(round%4===3)return V(-aiSide*.76,0,clip((7.3-p.z)*2,-.65,.65))
 return V(aiSide*(age<.73?.95:-.47),0,-.89).normalize()
 }
 if(slam&&state==='dunk'){
 if(slam.contest&&slam.t>-.185&&d<1.9)jump(1)
 return foe.pos.clone().setLength(.74).sub(p).multiplyScalar(2).clampLength(0,1)
 }
 if(state==='hold'&&hold>aiBlock&&d<1.58&&!ai.locked&&ai.block<0){
 jump(1);ai.locked=true
 }
 if(state==='live'&&age>=aiSteal&&d<1.38){
 aiSteal=age+1.7+Math.random()
 if(Math.random()<.32+.27*difficulty)skill(1)
 }
 let dst=foe.pos.clone()
 dst.addScaledVector(dst.clone().normalize(),-(state==='hold'?1.03:1.34-.14*difficulty))
 if(state==='live')dst.x+=Math.sin(age*2)*.26
 return dst.sub(p).multiplyScalar(2.5).clampLength(0,1)
 }
 function runPlayers(dt){
 let ai=bot?aiDirection():null
 players.forEach((p,i)=>{
 if(slam&&i===owner){
 slam.advance(dt,p.pos)
 p.vel.multiplyScalar(Math.exp(-dt*14))
 return
 }
 let dir=i&&bot?ai:direction(i)
 let speed=i&&bot?2.75+difficulty*.56:4.25
 let stop=state==='pass'||(i===owner&&(state==='hold'||state==='jump'||p.shot>=0))||p.block>=0
 if(p.reach>=0)speed*=.38
 if(p.dash>0)dir=p.burst.clone().multiplyScalar(7.26)
 else dir.multiplyScalar(speed)
 if(stop)dir.set(0,0,0)
 p.vel.lerp(dir,1-Math.exp(-dt*(stop?25:14)))
 p.pos.addScaledVector(p.vel,dt)
 if(slam){
 p.pos.x=clip(p.pos.x,-6.96,6.96);p.pos.z=clip(p.pos.z,.2,10.3)
 if(p.pos.length()<.63)p.pos.setLength(.63)
 }else bound(p.pos)
 p.cool=Math.max(0,p.cool-dt);p.dash=Math.max(0,p.dash-dt)
 if(p.block>=0){p.block+=dt;if(p.block>.84)p.block=-1}
 if(p.reach>=0){p.reach+=dt;if(p.reach>.46)p.reach=-1}
 })
 let delta=guard().pos.clone().sub(holder().pos),gap=delta.length()
 if(slam){
 if(gap<.74){
 let side=V(Math.cos(slam.yaw),0,-Math.sin(slam.yaw))
 guard().pos.addScaledVector(side,(delta.dot(side)>0?1:-1)*Math.min(4.8*dt,.74-gap))
 }
 return
 }
 if(gap<.87){
 if(gap<.001)delta.set(1,0,0)
 delta.normalize()
 let weight=state==='hold'||state==='jump'?0:.53
 holder().pos.addScaledVector(delta,-(.87-gap)*weight)
 guard().pos.addScaledVector(delta,(.87-gap)*(1-weight))
 bound(holder().pos);bound(guard().pos)
 }
 }
 function animate(dt){
 const o=holder(),g=guard()
 if(state==='live'){
 o.phase+=dt*(1.36+o.vel.length()*.147)
 if(o.phase>=1){o.phase%=1;bounce()}
 }else o.phase+=dt*(.5-o.phase)*7
 if(state==='jump'||state==='flight'){
 if(o.shot!==-1){o.shot+=dt;if(o.shot>=1)o.shot=-1}
 }
 let yaw=slam?.yaw??Math.atan2(o.pos.x,o.pos.z)
 let a=poses[owner](dt,o.pos,yaw,o.vel,elapsed,o.phase,state==='hold'?hold:state==='jump'?.25:0,o.shot,0,state==='flight',null,slam)
 o.hand.copy(a)
 poses[1-owner](dt,g.pos,Math.atan2(g.pos.x-o.pos.x,g.pos.z-o.pos.z),g.vel,elapsed,.5,0,-1,0,true,g)
 if(state==='pass'){
 let t=clip(timer/.5)
 ball.position.copy(startPos).lerp(a,t);ball.position.y+=3.24*t*(1-t)
 if(t===1)state='live'
 }else if(state!=='flight')ball.position.copy(a)
 ball.rotation.x+=dt*(state==='flight'?8:-3)
 }
 function fire(){
 let p=holder(),g=guard()
 let lane=g.pos.clone().sub(p.pos),d=lane.length(),front=-lane.normalize().dot(p.pos.clone().normalize())
 let block=g.block>=.16&&g.block<=.584&&d<1.42&&front>.52
 let tight=d<1.24&&front>.34
 state='flight';timer=0;scored=false
 if(block){
 g.blocks++;flight.copy(lane).multiplyScalar(-3.65);flight.y=-1.4
 message(label(1-owner)+'盖帽！');tone(208,63,.23,.31)
 }else{
 let error=Math.sign(attempt)*Math.max(0,Math.abs(attempt)-band*(tight?.63:1))
 launchBall(flight,p.pos,ball.position,error)
 if(error===0)message(tight?'顶防出手':'完美出手')
 else if(tight)message('受到干扰')
 else if(!bot||owner===0)message(attempt<0?'出手偏早':'出手偏晚')
 }
 }
 function loose(dt){
 let n=Math.ceil(dt*220)
 for(let j=0;j<n;j++){
 if(stepBall(ball.position,flight,dt/n,scored,tone)){
 scored=true;holder().points+=points;net=0;swish();tone(753,938,.31,.12)
 message(label(owner)+(slam?'暴扣':'命中'),'+'+points);paint()
 }
 }
 if(ball.position.y>.122&&timer<3.8)return
 if(slam&&slam.t<1.18){ball.position.y=.122;flight.set(0,0,0);return}
 ball.position.y=.122;bounce()
 if(scored){
 if(holder().points>=11){
 ended=true;over(players,owner,bot);return
 }
 change(1-owner,'',true)
 }else{
 let who=players[0].pos.distanceTo(ball.position)<=players[1].pos.distanceTo(ball.position)?0:1
 players[who].boards++
 change(who,label(who)+'抢到篮板')
 }
 }
 function track(dt,preview){
 let p=players[0].pos,q=players[1].pos
 if(preview){
 camera.position.set(2.6,1.96,camera.aspect<1?12.5:11.8)
 camera.lookAt(camera.aspect<1?V(-.36,.53,5.85):V(-3.56,1.38,5.1))
 }else{
 const wide=camera.aspect>1.05
 let middle=p.clone().lerp(q,.5),far=Math.max(p.z,q.z)
 let distance=Math.abs(p.x-q.x)/2+Math.abs(middle.x)*.27
 let spread=distance/(camera.aspect*Math.tan(camera.fov*Math.PI/360))
 let eye=V(middle.x*.83+Math.min(2.55,camera.aspect*1.46),wide?3.65:4.22,far+Math.max(wide?5.55:6.25,spread+1.9))
 let target=V(middle.x*(wide?.62:.89),1.23+(state==='flight'?clip((ball.position.y-2.8)*.66):0),middle.z*.6)
 slam?.frame(eye,target,!wide)
 let k=dt===0?1:1-Math.exp(-dt*(slam?15:7))
 camera.position.lerp(eye,k);focus.lerp(target,k);camera.lookAt(focus)
 }
 camera.updateMatrixWorld()
 if(state==='hold'&&(!bot||!owner)){
 let p=holder().pos.clone().add(V(.96,1.34,0).applyQuaternion(camera.quaternion)).project(camera)
 $('meter').style.left=clip((1+p.x)*50,6,94)+'%';$('meter').style.top=clip((1-p.y)*50,26,73)+'%'
 }
 for(let i=0;i<2;i++){
 let tag=$(i?'rivalTag':'selfTag'),ath=players[i]
 tag.hidden=!!slam&&slam.focus>.42
 let rise=ath.block>=0?ath.block+.04:ath.shot
 let above=rise<0?0:Math.sin(Math.PI*clip((rise-.05)/.72))
 let p=ath.pos.clone().add(V(0,2.02+above*.98,0)).project(camera)
 if(i===1&&Math.abs((1+p.x)*50-parseFloat($('selfTag').style.left))*innerWidth<5250&&Math.abs((1-p.y)*50-parseFloat($('selfTag').style.top))*innerHeight<3100)p.y+=64/innerHeight
 tag.style.left=clip((1+p.x)*50,5,95)+'%';tag.style.top=clip((1-p.y)*50,13,86)+'%'
 tag.classList.toggle('active',owner===i)
 }
 }
 function tick(dt,preview=false){
 elapsed+=dt;timer+=dt;if(net>=0)net+=dt
 if(!preview){
 if(state==='live'||state==='hold'){
 age+=dt;clock=Math.max(0,clock-dt)
 if(!clock)change(1-owner,'进攻超时',true)
 }
 runPlayers(dt)
 if(state==='hold'){
 hold+=dt
 let ramp=hold%2;charge=ramp>1?2-ramp:ramp
 let m=$('meter')
 m.classList.toggle('ready',Math.abs(charge-sweet)<=band)
 m.children[0].style.height=m.children[2].style.bottom=charge*100+'%'
 }
 }
 animate(dt)
 if(!preview){
 let d=guard()
 if(state==='live'&&d.reach>.088&&d.reach<.31&&!d.locked){
 let off=ball.position.clone().sub(d.pos);off.y=0
 if(off.length()<1.04&&holder().dash<=0&&ball.position.y<.93){
 d.locked=true;d.steals++;change(1-owner,label(1-owner)+'抢断成功')
 }
 }
 if(state==='dunk'){
 // Measure the defender against the drive lane, even after the attacker
 // has passed the defender's feet on the way up.
 const lateral=d.pos.x*Math.cos(slam.yaw)-d.pos.z*Math.sin(slam.yaw)
 const depth=d.pos.x*Math.sin(slam.yaw)+d.pos.z*Math.cos(slam.yaw)
 const contested=d.block>=.145&&d.block<=.59&&Math.abs(lateral)<.94&&depth>.15&&depth<1.73
 const swat=slam.t>=.08&&slam.t<=.21&&contested
 if(swat||slam.ready){
 slam.release(flight,swat);state='flight';timer=0
 if(swat){d.blocks++;message(label(1-owner)+'封盖扣篮！')}
 }
 }
 else if(state==='jump'&&holder().shot>=.34)fire()
 else if(state==='flight')loose(dt)
 paint()
 }
 track(dt,preview)
 return net<0?0:Math.sin(net*20)*Math.exp(-net*4)
 }
 function cancel(){if(state==='hold'&&(!bot||owner===0)){state='live';hold=0;$('meter').hidden=true}}
 return {dunk,isDunk:()=>!!slam,init,tick,shoot,skill,cancel,info:()=>({players,owner,state,clock,hold,sweet,age,round,scored})}
}
