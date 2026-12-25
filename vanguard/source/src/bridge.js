import {sound,speech,audible} from './audio.js'
const lines={
 Ready:['指挥部已就绪',2.05],Stock:['物资已入库',2.04],Build:['开始建造',1.26],New:['新舰下水',2.03],Win:['我们赢了！',1.14],
 Port:['准备出港',1.16],Clear:['甲板清空，可以起飞',2.2],Flight:['已升空',.96],
 Ping:['发现水下信号',1.45],Dive:['下潜',1.03],Fish:['鱼雷入水',1.96],
 Beach:['打开舱门',1.21],Approach:['已进入降落航线',2.06],
 Landed:['着舰成功',1.96],Leak:['进水',.88]
}
export function bridge(a){
 const calls=new Map()
 let busy=0,last='',nextSonar=0,port=false,won=false,stock=-60,wall=0
 function call(key,priority=2){
   const time=a.state.time
   if(!audible()||key===last&&time<busy+3||calls.has(key))return
   calls.set(key,{time,priority})
 }
 function reset(){
   calls.clear();last='';busy=nextSonar=wall=0;stock=-60;won=false;port=true
   document.getElementById('comms').hidden=true
 }
 function events(s){
   const v=a.world.view
   for(const e of s.events){
     const own=e.team===a.team,local=v.fps===e.id
     const range=Math.hypot(e.x-v.x,e.z-v.z)
     const pan=v.fps?0:(e.x-v.x)/236
     if(e.type==='death'&&['carrier','destroyer','submarine','landing'].includes(e.kind)){
       sound('sinking',2.1/(1+range/460),pan)
       if(own&&(local||!v.fps&&range<420))call('Leak')
     }
     if(e.type==='missileBlast'&&e.torpedo)sound('splash',.77/(1+range/408),pan)
     if(!own)continue
     if(e.type==='delivery'){
       if(range<200)sound('tipper',1.6/(1+range/64),pan)
       if(s.time-stock>52&&!v.fps){call('Stock',1);stock=s.time}
     }
     if(e.type==='spawn'&&['boat','usv','carrier','landing','destroyer','submarine'].includes(e.kind)){
       call('New',3);sound('splash',.6/(1+range/490),pan)
     }
     if(e.type==='deck'){
       const cue={takeoff:'Clear',airborne:'Flight',landing:'Approach',parked:'Landed'}[e.phase]
       if(cue)call(cue,local?5:3)
     }
     if(e.type==='special'&&e.submerged)call('Dive',4)
     if(e.type==='special'&&e.troops)call('Beach',4)
     if(e.type==='missileLaunch'&&e.torpedo&&local)call('Fish',5)
   }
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
   if(now<busy||performance.now()<wall)return
   panel.hidden=true
   const best=[...calls].filter(([k,c])=>now-c.time<(c.priority>=3?2.7:1.6)).sort((a,b)=>b[1].priority-a[1].priority)[0]
   if(!best){calls.clear();return}
   const key=best[0]
   if(!audible()){calls.clear();return}
   if(!speech('v'+key))return
   calls.delete(key)
   last=key;wall=performance.now()+1000*lines[key][1];busy=now+lines[key][1]+.16
   panel.querySelector('span').textContent=lines[key][0];panel.hidden=false
 }
 return {reset,events,update,call}
}
