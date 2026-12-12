// Server clock, deck and hit testing are authoritative. Clients only point at a
// position or a card. All times on the wire are relative to the end of "3,2,1".
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const landingMin=.1,landingMax=.9,basketSpeed=.00108
function shuffle(a){
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
export function createMatch(kind,ids,now=Date.now()){
 if(!['fruit','pairs'].includes(kind))throw new RangeError('不支持的游戏')
 const fruit=kind==='fruit',start=now+3000,duration=fruit?32000:40000
 const people=Array.from(new Set(ids))
 const dict=fn=>Object.fromEntries(people.map(id=>[id,fn(id)]))
 const scores=dict(()=>0),players=dict(()=>({x:.5,target:.5,open:[],until:-1,next:0}))
 let time=-3000,done=false,round=1,deck,owners,nextRound=0,drops=[],cursor=0
 function deal(){
  deck=shuffle(Array.from({length:12},(_,i)=>i%6))
  owners=Array(12).fill(null)
  for(const p of Object.values(players)){p.open=[];p.until=-1;p.next=0}
 }
 if(fruit){
  let prev=.5
  for(let i=0,t=0;;i++){
   const speed=t/duration
   const arrive=Math.round(t+2200-870*speed)
   if(arrive>duration-130)break
   let x=Math.random()*.79+.105
   x=Math.round(1000*clamp(x,prev-.48,prev+.48))/1000
   if(Math.abs(prev-x)<.092)x+=x>.5?-.16:.16
   drops.push([i,x,t,arrive,i%7===5?5:Math.floor(Math.random()*5)])
   prev=x
   t+=Math.round(820-310*speed+Math.random()*100)
  }
 }else deal()

 function advanceBaskets(ms){
  for(const p of Object.values(players)){
   const max=Math.max(0,ms)*basketSpeed
   p.x+=clamp(p.target-p.x,-max,max)
  }
 }
 function tick(at=Date.now()){
  if(done||!Number.isFinite(at))return
  const t=Math.min(duration,at-start)
  if(t<=time)return
  if(fruit){
   let mark=Math.max(0,time)
   while(cursor<drops.length&&drops[cursor][3]<=t){
    const [,x,,hit,k]=drops[cursor++]
    advanceBaskets(hit-mark)
    for(const id of people)if(players[id].active&&Math.abs(players[id].x-x)<=.126)scores[id]+=k===5?3:1
    mark=hit
   }
   advanceBaskets(t-mark)
  }else{
   for(const p of Object.values(players))if(p.open.length&&t>=p.until)p.open=[]
   if(nextRound&&t>=nextRound){
    if(round>=2)done=true
    else{round++;deal();nextRound=0}
   }
  }
  time=t
  if(time>=duration)done=true
 }
 function input(id,data,at=Date.now()){
  if(done||!Object.hasOwn(players,id)||players[id].left||!data||typeof data!=='object'||!Number.isFinite(at))return
  tick(at)
  if(done||time<0||nextRound)return
  const p=players[id]
  if(fruit){
   if(Number.isFinite(data.x)){p.target=clamp(data.x,landingMin,landingMax);p.active=true}
   return
  }
  const i=data.card
  if(!Number.isInteger(i)||i<0||i>=deck.length||owners[i]!==null||p.next>time||p.open.includes(i))return
  if(!p.open.length){
   p.open=[i];p.until=time+8000;p.next=time+115
  }else{
   const first=p.open[0]
   if(deck[i]===deck[first]){
    owners[first]=owners[i]=id;scores[id]+=2
    // Everyone is on the same board. Cancel selections claimed by a quicker teammate.
    for(const other of Object.values(players))other.open=other.open.filter(k=>k!==first&&k!==i)
    p.open=[];p.next=time+245
    if(owners.every(owner=>owner!==null))nextRound=time+970
   }else{
    p.open.push(i);p.next=p.until=time+680
   }
  }
 }
 function snapshot(){
  const base={kind,time,duration,done,scores:{...scores},left:people.filter(id=>players[id].left)}
  if(fruit){
   return {...base,baskets:dict(id=>Math.round(players[id].x*1e4)/1e4),
    drops:drops.filter(([,x,spawn,hit])=>spawn<=time&&hit>time)}
  }
  const revealed=new Set(Object.values(players).flatMap(p=>p.open))
  return {...base,round,cleared:!!nextRound,owners:owners.slice(),open:dict(id=>players[id].open.slice()),
   cards:deck.map((v,i)=>owners[i]!==null||revealed.has(i)?v:-1)}
 }
 function remove(id){
  if(!Object.hasOwn(players,id))return
  const p=players[id]
  p.left=true;p.active=false;p.target=p.x;p.open=[]
 }
 return {input,tick,snapshot,remove,get done(){return done},scores}
}
