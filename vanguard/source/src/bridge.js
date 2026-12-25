import {sound,speech,audible} from './audio.js'
const lines={
 Ready:["准备战斗！",1.01],
 Stock:["补给到位！",1.212],
 Build:["立即开工！",1.212],
 New:["新舰入列！",1.254],
 Port:["舰队，出击！",1.361],
 Clear:["甲板清空！起飞！",1.69],
 Flight:["战机升空！",1.35],
 Ping:["发现水下目标！",1.52],
 Dive:["下潜！快！",1.307],
 Fish:["鱼雷发射！",1.254],
 Beach:["放下跳板！冲！",1.647],
 Approach:["准备着舰！",1.097],
 Landed:["着舰完毕！",1.254],
 Leak:["进水了！快抢修！",1.764],
 Win:["任务完成！",1.35],
 Volley:["火箭队，齐射！",1.647],
 Incoming:["来弹！拦截！",1.403],
 Closed:["甲板中弹！",1.084],
 Attack:["攻击机群，出击！",1.732],
 Secure:["滩头拿下了！稳住！",1.902],
 Fire:["齐射！",0.702],
 Push:["装甲部队，推进！",1.754],
 Hold:["守住防线！",1.329],
 Reopen:["甲板修复！",1.074]
}
export function bridge(a){
 const calls=new Map(),next=new Map(),deckQuiet=[0,0]
 // Keep bursts, volleys and overlapping interception events to one order.
 const interval={Volley:26,Incoming:18,Attack:26,Fire:22,Push:24,Hold:21}
 let quietUntil=0
 let busy=0,last='',nextSonar=0,port=false,won=false,stock=-60,wall=0
 function call(key,priority=2,carrier){
   const time=a.state.time
   const team=a.team,queued=calls.get(key)
   if(!audible()||!lines[key]||key===last&&time<busy+3||queued?.team===team)return
   if(interval[key]){
     const tag=team+key
     if(time<(next.get(tag)||0))return
     next.set(tag,time+interval[key])
   }
   calls.set(key,{time,team,priority,carrier,at:performance.now()})
 }
 function reset(){
   calls.clear();next.clear();deckQuiet.fill(0);last='';busy=nextSonar=wall=quietUntil=0;stock=-60;won=false;port=true
   document.getElementById('comms').hidden=true
 }
 function events(s){
   const v=a.world.view
   for(const e of s.events){
     const own=e.team===a.team,local=v.fps===e.id
     const range=Math.hypot(e.x-v.x,e.z-v.z)
     const pan=v.fps?0:(e.x-v.x)/236
     if(e.type==='collapse'&&range<980){
       sound('blast',1.32/(1+range/175),pan,false,.68)
       sound('tipper',1.2/(1+range/88),pan,false,.74)
       if(range<68)a.world.shake=Math.max(a.world.shake||0,.23*(1-range/70))
     }
     if(e.type==='masonry'&&range<130)sound('frag',.39/(1+range/44),pan,false,.8)
     if(e.type==='breach'&&local)sound('foot',1,0,true,.9)
     if(e.type==='dispatch'&&e.call)call(own?e.call:e.answer,6)
     if(e.type==='death'&&['carrier','destroyer','submarine','landing'].includes(e.kind)){
       sound('sinking',2.1/(1+range/460),pan)
       if(own&&(local||!v.fps&&range<420))call('Leak')
     }
     if(e.type==='missileBlast'&&e.torpedo)sound('splash',.77/(1+range/408),pan)
     if(!own){
       // Only defenders on the coast where an enemy ramp just opened.
       if(e.type==='special'&&e.troops&&s.beachheads?.some(b=>b.coast===a.team&&!b.secured&&
           Math.hypot(e.tx-b.x,e.tz-b.z)<260))call('Hold',6)
       continue
     }
     if(e.type==='wave'&&s.defense)call('Hold',6)
     if(e.type==='beachhead')call('Secure',7)
     if(e.type==='deckDisabled'||e.type==='deckReady'){
       // A second carrier can launch while the damaged one is closed. Leave
       // a short gap between those reports unless the pilot is involved.
       const closed=e.type==='deckDisabled'
       if(closed)deckQuiet[a.team]=s.time+6
       for(const [key,c] of calls){
         if(c.carrier===e.id||closed&&c.carrier!=null&&c.priority<5)calls.delete(key)
       }
       call(closed?'Closed':'Reopen',closed?8:7,e.id)
     }
     if(e.type==='missileLaunch'&&!e.torpedo){
       if(e.kind==='missile'&&a.world.units.get(e.id)?.e.battery)call('Volley',6)
       if(['fighter','bomber'].includes(e.kind)&&s.time>=4)call('Attack',4)
     }
     if(e.type==='intercept'&&(local||e.target===e.id&&(e.kind==='carrier'||range<510)))
       call('Incoming',local?6:5)
     if(e.type==='shot'&&(local||!v.fps&&range<310)&&s.time>=4&&
         ['tank','beam','destroyer','carrier','boat'].includes(e.kind))call('Fire',local?5:2)
     if(e.type==='delivery'){
       if(range<200)sound('tipper',1.6/(1+range/64),pan)
       if(s.time-stock>52&&!v.fps){call('Stock',1);stock=s.time}
     }
     if(e.type==='spawn'&&['boat','usv','carrier','landing','destroyer','submarine'].includes(e.kind)){
       call('New',3);sound('splash',.6/(1+range/490),pan)
     }
     if(e.type==='deck'){
       const cue={takeoff:'Clear',airborne:'Flight',landing:'Approach',parked:'Landed'}[e.phase]
       const pilot=local||v.fps===e.carrier
       if(cue&&(pilot||s.time>=deckQuiet[a.team]))call(cue,pilot?5:3,e.carrier)
     }
     if(e.type==='special'&&e.submerged)call('Dive',4)
     if(e.type==='special'&&e.troops)call('Beach',4)
     if(e.type==='missileLaunch'&&e.torpedo&&local)call('Fish',5)
   }
   // Armoured vehicles are already present in the snapshot while still on
   // the ramp. Wait for the crew to take control on shore.
   if(s.time>=4&&s.entities.some(u=>u.team===a.team&&['tank','scout','beam'].includes(u.kind)&&
       !u.unloading&&!u.down&&(u.landingFrom&&s.time-u.landedAt<8.3||u.moving&&v.fps===u.id)))call('Push',4)
 }
 function update(){
   const now=a.state.time,fp=a.world.view.fps,u=a.world.units.get(fp)?.e
   if(!a.live||a.dialog.page||a.lost)return
   if(a.state.winner===a.team&&!won){calls.clear();call('Win',8);won=true;busy=0}
   else if(a.state.winner!=null&&!calls.size){if(performance.now()>wall)document.getElementById('comms').hidden=true;return}
   if(port&&now>.08){port=false;if(!fp&&calls.size===0)call(a.chosen.some(u=>u.naval)?'Port':'Ready',1)}
   if(u?.submerged&&now>=nextSonar){
     nextSonar=now+5.4
     sound('sonar',.68,0,false,1)
     if(a.state.entities.some(e=>e.team!==u.team&&e.naval&&Math.hypot(e.x-u.x,e.z-u.z)<2000))call('Ping',1)
   }
   const panel=document.getElementById('comms')
   const clock=performance.now()
   if(now<busy||clock<wall)return
   panel.hidden=true
   // The director may have switched sides since the simulation tick. A
   // queued clearance also expires if its own deck is now closed or sunk.
   for(const [key,c] of calls){
     const ship=c.carrier==null?null:a.world.units.get(c.carrier)?.e
     const stale=c.priority>=7?clock-c.at>4500:now-c.time>=(c.priority>=3?2.7:1.6)
     if(stale||c.team!==a.team||a.state.winner!=null&&key!=='Win'||
        c.carrier!=null&&(!ship||!!ship.deckDisabled!==(key==='Closed')))calls.delete(key)
   }
   const best=[...calls].filter(([key,c])=>c.priority>=6||!interval[key]||clock>=quietUntil)
     .sort((a,b)=>b[1].priority-a[1].priority)[0]
   if(!best)return
   const key=best[0]
   if(!audible()){calls.clear();return}
   if(!speech('v'+key))return
   calls.delete(key)
   last=key;wall=clock+1000*lines[key][1];busy=now+lines[key][1]+.16
   quietUntil=wall+1600
   panel.querySelector('span').textContent=lines[key][0];panel.hidden=false
 }
 return {reset,events,update,call}
}
