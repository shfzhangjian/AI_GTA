const tourKit=require('./tour.js')
const {stadium}=require('./stadium.js')
const {profiles,pathX}=require('./profiles.js')
const {setStroke,strikeProfile}=require('./stroke.js')
const {footwork}=require('./steps.js')
const fs=require('fs'),vm=require('vm')
const {createRig}=require('./rig.js')
const cache=new Map()
function contact(p,b,t){
 const key=p.id+'-'+p.player
 if(!cache.has(key))cache.set(key,createRig(p.id,p.player?0:1))
 const rig=cache.get(key);rig.pose(p,b,t)
 return rig.touches(b)
}
const fake={querySelector(){return {}}, addEventListener(){},querySelectorAll(){return []},style:{setProperty(){}},getElementById(){return {style:this.style,querySelectorAll:this.querySelectorAll}}}
vm.runInNewContext(fs.readFileSync('app.js','utf8').split('\n').slice(1).join('\n')+`
let seed=731;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);world={contact,burst(){},render(){},setup(){}}
save.sound=false
// Exercise every special as both a serve and a queued return in all arenas.
for(let id=0;id<profiles.length;id++){
 save.p=id;mode='go'
 for(let court=0;court<3;court++){
  setting={court,diff:1,goal:3,rival:(id+2)%profiles.length}
  for(let returning of [false,true]){
   begin()
   const m=match,p=m.people[0],q=m.people[1]
   if(q.id!==setting.rival)throw Error('rival not selected')
   if(returning){
    m.server=1;serve(m)
    for(let t=0;t<220&&m.state!=='play';t++)step(1/120)
    if(m.rally!==1)throw Error('CPU serve')
   }
   input('super')
   if(p.armed||m.state==='toss')throw Error('unearned ability')
   p.energy=100;input('super');held={}
   for(let t=0;t<220&&m.rally<=+returning;t++)step(1/120)
   const b=m.ball,skill=profiles[id].shot
   if(b.skillId!==id||p.armed||p.energy||b.to!==1||b.tz!==-skill.depth)throw Error('ability '+JSON.stringify({id,court,returning,b}))
   const bounce=bounceVelocity(m,b)
   if(bounce.vy!==skill.up||Math.abs(Math.abs(pathX(b,.5)-(b.sx+b.tx)/2)-skill.spin)>1e-5)throw Error('wrong flight')
   const u=b.sz/(b.sz-b.tz)
   if(b.sy*(1-u)+.185*u+4*b.apex*u*(1-u)<1.379)throw Error('net collision')
   for(let t=0;t<240&&m.state==='play'&&b.to===1;t++)step(1/120)
   if(m.state==='play'&&b.to===1)throw Error('unfinished shot')
  }
 }
 console.log(profiles[id].skill,'serve and queued returns passed on all courts')
}
// Motion commands survive the approach, but never carry over to a second hit.
sense={active:true}
for(let id=0;id<profiles.length;id++){
 save.p=id;setting={court:0,diff:0,goal:3};begin()
 const m=match,p=m.people[0]
 gesture({kind:'heavy',power:.96,dir:1})
 for(let k=0;k<90&&m.state!=='play';k++)step(1/120)
 if(m.rally!==1||m.ball.tx<=0||m.ball.effort<.9||m.gesture)throw Error('motion serve')
 m.server=1;serve(m)
 for(let k=0;k<220&&m.state!=='play';k++)step(1/120)
 p.energy=100
 gesture({kind:'heavy',power:.96,dir:-1})
 gesture({kind:'soft',power:.09,dir:1})
 for(let k=0;k<210&&m.rally===1;k++)step(1/120)
 if(m.rally!==2||m.ball.tx>=0||m.ball.skillId!==id||m.gesture||p.energy!==0)throw Error('motion return '+id)
}
sense=null
console.log('All athletes passed hands-free serving and returns')
save.p=0;seed=731
for(let diff=0;diff<3;diff++)for(let strategy of ['hold','aim','perfect']){
 let wins=0,rallies=0,long=0,fail=0
 for(let i=0;i<12;i++){
 save.p=i%profiles.length;mode='go';setting={court:diff,diff,goal:3};begin()
 let m=match,count=0
 while(m.state!=='end'&&count++<120*180){
  const b=m.ball
  held={flat:true}
  if(strategy!=='hold'){
    if(m.state==='serve'&&!m.server||m.state==='play'&&b.to===0&&b.z>5.5){
     held[m.people[1].x>0?'left':'right']=true
     if(m.people[0].energy>=100)held.super=true
     if(strategy==='perfect')m.pressed=clock
    }
  }
  step(1/120)
 }
 if(m.state!=='end')fail++
 if(m.people[0].score===3)wins++
 long=Math.max(long,m.best);rallies+=m.best
 }
 if(fail)throw Error('Unfinished games')
 console.log(diff,strategy,{wins,long,best:Math.round(rallies/12),fail})
}
save.p=0;action('tourStart')
for(let i=0;i<3;i++){
 if(match.diff!==i||match.court!==i||perks.length!==i)throw Error('Tour setup')
 for(let num=0;num<10;num++){
   if(num>0)action('again')
   let count=0
   while(match.state!=='end'&&count++<120*240){
     let m=match,b=m.ball
     held={flat:true}
     if((m.state==='serve'&&!m.server)||(m.state==='play'&&b.to===0&&b.z>5.7)){
       held[m.people[1].x>0?'left':'right']=true
       if(m.people[0].energy>=100)held.super=true
       m.pressed=clock
     }
     step(1/120)
   }
   if(match.people[0].score===5)break
 }
 console.log('Stage',stage+1,match.people.map(p=>p.score))
 if(view!=='result'||match.people[0].score!==5)throw Error('Tour result')
 if(i!==2){
  action('next')
  if(view!=='reward')throw Error('Missing reward')
  action(i===0?'boost0':'boost2')
 }
}
if(save.cups!==1)throw Error('Cup')
console.log('Cup won',save.cups)
`,{tourKit,stadium,profiles,pathX,contact,footwork,setStroke,strikeProfile,window:{},console,matchMedia:()=>({}),document:fake,addEventListener(){},requestAnimationFrame(){}})
