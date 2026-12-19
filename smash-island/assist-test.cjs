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
 const success=rig.touches(b)
 if(!success&&p.player&&p.stroke.at===t&&Math.abs(b.x-p.x)<1.5&&process.env.SHOW_MISS){
   const v=rig.face.worldToLocal(new (require('three').Vector3)(b.x,b.y,b.z))
   console.log('Racket miss',JSON.stringify([v.toArray(),p.id,p.x,p.run,p.gait?.heading,p.stroke]))
 }
 return success
}
const fake={querySelector(){return {}}, addEventListener(){},querySelectorAll(){return []},style:{setProperty(){}},getElementById(){return {style:this.style,querySelectorAll:this.querySelectorAll}}}
vm.runInNewContext(fs.readFileSync(process.argv[2]||'app.js','utf8').split('\n').slice(1).join('\n')+`
let seed=731;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);world={contact,burst(){},render(){},setup(){}}
save.sound=false
const totals={}
function check(id,court,round,kind,x,play,from=0,rival=(id+1)%4){
 save.p=id;save.assist=play!=='manual';mode='go';setting={court,diff:court,goal:3,rival};sense=play==='motion'?{active:true}:null;begin()
 let m=match,b=m.ball,[p,c]=m.people
 m.state='play';m.rally=round-1
 p.waiting=false;p.x=from
 Object.assign(b,{x:-Math.sign(x)*1.55,y:.98,z:-6.61})
 c.stroke=setStroke(c,{...b,side:1,at:clock},kind,1)
 shoot(m,1,kind,false)
 b.tx=x
 let field=kind==='super'?'special'+rival:play==='hold'?kind+(round>8?'-late':''):play
 const stat=totals[field]??={total:0,returned:0,wide:0,miss:0,noSwing:0}
 stat.total++
 let gap=Infinity,did=false,trace
 for(let t=0;t<350&&m.state==='play'&&b.to===0;t++){
  const target=forecast(m,p,b)
  if(play==='motion'&&!did){gesture({kind:'flat',power:.5,dir:0});did=true}
  if(play==='tap'&&!did&&target.lead<.42){input('flat');held={};did=true}
  if(play==='hold'||play==='aim')held={flat:true,left:play==='aim'&&target.lead<.16&&x>0,right:play==='aim'&&target.lead<.16&&x<0}
  if(Math.abs(target.lead)<.011&&gap===Infinity){
   gap=Math.abs(target.x-p.x)
   trace=[id,court,round,kind,x,p.x,target.x,target.y,p.z,p.stroke?.side,p.v].map(t=>typeof t==='number'?+t.toFixed(2):t)
  }
  step(1/120)
 }
 if(play==='watch'||play==='manual'){
  if(b.to===1||m.state!=='point')throw Error('Hit without a swing')
  if(play==='manual'&&Math.abs(p.x-from)>.01)throw Error('Moved with assistance disabled')
  if(play==='watch'&&Math.abs(p.x-from)<1)throw Error('Failed to track incoming ball')
  delete totals[field];return
 }
 if(b.to===1&&play==='aim'&&x&&Math.sign(b.tx)===Math.sign(x))throw Error('Aim ignored')
 if(b.to===1)stat.returned++
 else if(!p.stroke?.attempted&&gap<2)stat.noSwing++
 else if(gap>profiles[id].reach+.18)stat.wide++
 else{if(stat.miss<2)console.log(field,trace?.join(' '));stat.miss++}
}
for(let id=0;id<4;id++)for(let court=0;court<3;court++){
 for(const x of [-4.32,-3.55,-1,0,1,3.55,4.32]){
  for(const round of [3,15])for(const kind of ['flat','heavy','lob','soft'])check(id,court,round,kind,x,'hold')
  for(const play of ['aim','motion','tap'])check(id,court,3,'flat',x,play)
 }
 for(const rival of [0,1,2,3])if(rival!==id)for(const x of [-4.24,4.24])check(id,court,5,'super',x,'hold',0,rival)
}
for(let id=0;id<4;id++){
 check(id,0,3,'flat',3.55,'manual')
 check(id,0,3,'flat',3.55,'watch')
}
for(const [key,record] of Object.entries(totals)){
 if(record.returned!==record.total)throw Error(key+' missed '+JSON.stringify(record))
}
console.log('Assisted returns:',Object.values(totals).reduce((sum,t)=>sum+t.returned,0),'manual and no-swing cases passed')
if(longRun)for(let diff=0;diff<3;diff++)for(const style of ['hold','motion','aim']){
 const rec=totals[style+diff]={total:0,returned:0,wide:0,miss:0,noSwing:0}
 for(let id=0;id<4;id++){
  save.p=id;sense=style==='motion'?{active:true}:null
  for(let k=0;k<2;k++){
   seed=12341+id*52+k;mode='go';setting={court:diff,diff,goal:3};begin()
   const m=match,p=m.people[0]
   let trace
   for(let n=0;n<120*180&&m.state!=='end';n++){
    const b=m.ball,isReturn=m.state==='play'&&b.to===0
    held={flat:true}
    if(isReturn){
      const pr=forecast(m,p,b)
      if(style==='motion'){held={};if(!m.gesture)gesture({power:.46,kind:'flat',dir:0})}
      if(style==='aim'&&pr.lead<.21)held[m.people[1].x>0?'left':'right']=true
      if(pr.lead>0)trace=[id,b.kind,m.rally,p.x,pr.x,pr.y,p.z,p.stroke?.side,p.v,p.dashAge].map(t=>typeof t==='number'?+t.toFixed(2):t)
    }
    step(1/120)
    if(isReturn&&(m.state==='point'||b.to===1)){
     rec.total++
     if(b.to===1)rec.returned++
     else{
      if(Math.abs(trace[3]-trace[4])>profiles[id].reach+.18)rec.wide++
      else if(p.stroke?.attempted)rec.miss++
      else rec.noSwing++
      if(debug&&rec.total-rec.returned<=3)console.log(style+diff,trace.join(' '))
     }
    }
   }
  }
 }
}
console.table(totals)
`,{tourKit,longRun:!!process.env.LONG_ASSIST,debug:!!process.env.SHOW_MISS,stadium,profiles,pathX,contact,footwork,setStroke,strikeProfile,window:{},console,matchMedia:()=>({}),document:fake,addEventListener(){},requestAnimationFrame(){}})
