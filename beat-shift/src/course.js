import {tracks,Round} from './rhythm.js'
export const disciplines={classic:'节奏挑战',run:'天台跑酷',skate:'滑板竞速',street:'街舞接力'}
export const isRoad=k=>k==='run'||k==='skate'
export const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n))
export const laneWidth=2.3
const row=[-1,0,1]
const lanesAll=9

// Eight-beat phrases alternate a four-beat demonstration and a four-beat reply.
// Longer power moves always have two beats of floor time.
const phrases=[
 ['D.F.','F.D.','D.J.','K...','J.D.','F.K.','J.F.','K.D.'],
 ['DFJ.','FDK.','J.DF','K.FD','DFF.','J.K.','FDD.','K.J.'],
 ['DFDF','FFK.','J.FD','K.DF','FDDF','DFJ.','K.J.','DDFD']
]
export class Cypher extends Round{
  constructor(track,level){
    super(track,level)
    this.notes=[];this.demos=[];this.phrases=[];this.demoCursor=0
    const period=60/tracks[track].bpm
    for(let p=0;p<16;p++){
      const chart=phrases[level][(p+(p>=8?3:0)+track*3)%8]
      const phrase=[]
      for(let slot=0;slot<4;slot++){
        const lane='DFJK'.indexOf(chart[slot]),beat=p*8+slot
        if(lane<0){phrase.push(null);continue}
        const reply={beat:beat+4,time:(beat+4)*period,lane,judged:false}
        this.notes.push(reply);phrase.push(reply)
        this.demos.push({beat,lane})
      }
      this.phrases.push(phrase)
    }
  }
  grade(note,result){note.grade=result;return super.grade(note,result)}
  demoAt(beat){
    let cue=null
    while(this.demoCursor<this.demos.length&&this.demos[this.demoCursor].beat<=beat){
      cue=this.demos[this.demoCursor++]
    }
    return cue
  }
}

// A race is distance-based. A parkour course is authored in beats so its
// musical pickups always arrive on the original grid, even after a collision.
export function route(kind,track,level){
  const objects=[]
  function add(d,lane,type){objects.push({d,lane,type,done:false})}
  const choices=[-1,1,0,1,-1,0,1,0,-1,1,0,-1,0,1,-1,0]
  if(kind==='run'){
    let last=0
    for(let i=0;i<16;i++){
      const at=i*8
      const target=i===0?0:choices[(i-1+track*4)%16]
      const turn=(i%3===1)||(level>0&&i%4===3)
      if(i===0)add(4*4,lanesAll,'jump')
      else if(turn){
        for(const lane of row)if(lane!==target&&(level>0||lane===(last===target?0:last)))add((at+2)*4,lane,'wall')
      }else if(level===2) add((at+1.5)*4,-target,'wall')
      for(const b of [1,2,3,7]){
        if(i===0&&b===7)continue
        if(i>0&&level===2&&!turn&&target===0&&b===2)continue
        add((at+b)*4,target,'gem')
      }
      if(i>0){
        const type=['jump','slide','jump','gap','slide','gap','jump','slide'][i%8]
        if(i!==15||level>0)add((at+5)*4,lanesAll,type)
        if(level===2&&i%2===0&&!turn&&tracks[track].bpm<=148)add((at+3)*4,lanesAll,type==='slide'?'jump':'slide')
        if(!turn&&level>0)add((at+.5)*4,target===1?-1:1,'wall')
      }
      last=target
    }
  }else{
    for(let i=0;i<15;i++){
      const at=i*31
      const target=i===0?0:choices[(i-1+track*2)%16]
      add(at+11,target,'pad')
      if(i%3===0||i%4===2)add(at+23,lanesAll,'jump')
      else{
        const blocked=row.filter(l=>l!==target)
        const walls=level===0?1:level===2||i%2?2:1
        for(const lane of (i%2?blocked.reverse():blocked).slice(0,walls))add(at+21,lane,'wall')
      }
    }
  }
  return objects.sort((a,b)=>a.d-b.d)
}

export class Chase{
  constructor(kind,track,level){
    this.kind=kind;this.track=track;this.level=level
    this.period=60/tracks[track].bpm
    this.race=kind==='skate'
    this.length=this.race?480:512
    this.objects=route(kind,track,level)
    this.lane=this.x=this.lean=this.distance=this.t=this.index=0
    this.combo=this.best=this.crashes=this.collected=this.clears=this.points=this.pumps=0
    this.finished=false;this.events=[]
    this.jumpStart=this.duckStart=this.hitAt=this.boostAt=this.bumpAt=-10
    this.power=0;this.pumpBeat=-2
    this.velocity=this.race?4.5:4
    this.opponents=[0,1].map(i=>({lane:i===0?-1:1,x:i===0?-1:1,lean:0,distance:0,step:[4.85,5.66,6.19][level]-(i===0?0:.38),jumpAt:-10,idx:0}))
  }
  get progress(){return this.distance/this.length}
  get speed(){return this.velocity/this.period}
  get place(){return 1+this.opponents.filter(o=>o.distance>this.distance+.002).length}
  get result(){return this.race?Math.round(this.t*1000):this.points}
  get jump(){return this.t-this.jumpStart>=this.flight?0:clamp((this.t-this.jumpStart)/this.flight)}
  get flight(){return this.race?.77:Math.min(.87,this.period*1.92)}
  get duck(){
    const t=this.t-this.duckStart
    return clamp(Math.min(t/.112,(.83-t)/.163))
  }
  get boost(){return this.race?clamp(this.power+.38*clamp(1-(this.t-this.boostAt)/.58)):0}
  get hit(){return clamp(1-(this.t-this.hitAt)/.52)}
  get beat(){return this.t/this.period}
  get pose(){return {time:this.t,beat:this.beat,speed:this.speed,lean:this.lean,jump:this.jump,duck:this.duck,boost:this.boost,hit:this.hit}}
  get hint(){
    for(let i=this.index;i<this.objects.length;i++){
      const o=this.objects[i],seconds=(o.d-this.distance)/this.speed
      if(seconds>1.63)return null
      if(o.type==='gem'||o.type==='pad'||(o.type==='wall'&&this.lane!==o.lane))continue
      let lane=o.type==='slide'?2:1
      if(o.type==='wall'){
        const others=this.objects.filter(n=>n.type==='wall'&&n.d===o.d)
        const open=row.filter(l=>others.every(n=>n.lane!==l)).sort((a,b)=>Math.abs(a-this.lane)-Math.abs(b-this.lane))[0]
        lane=open<this.lane?0:3
      }
      return {lane,seconds,object:o}
    }
    return null
  }
  input(lane){
    if(this.finished)return false
    if(lane===0||lane===3){
      const target=clamp(this.lane+(lane===0?-1:1),-1,1)
      if(target===this.lane)return false
      this.lane=target
    }else if(lane===1){
      if(this.t-this.jumpStart<this.flight*.92||this.duck>.25)return false
      this.jumpStart=this.t
    }else if(!this.race){
      const landing=this.jumpStart+this.flight
      if(this.t-this.duckStart<.73||landing-this.t>.14)return false
      // Queue the slide just before landing, without cutting off the jump.
      this.duckStart=Math.max(this.t,landing)
    }else{
      const beat=Math.round(this.beat)
      if(beat===this.pumpBeat)return false
      this.pumpBeat=beat
      if(Math.abs(this.beat-beat)<[.32,.26,.215][this.level]){
        this.power=clamp(this.power+.37);this.boostAt=this.t;this.pumps++
        this.events.push({type:'pump'})
      }else{
        this.power=clamp(this.power-.12);this.events.push({type:'offbeat'})
        return false
      }
    }
    return true
  }
  resolve(o){
    o.done=true
    const here=o.lane===lanesAll||Math.abs(this.x-o.lane)<.5
    if(!here)return
    if(o.type==='gem'||o.type==='pad'){
      this.collected++;this.combo++
      this.points+=100+Math.min(this.combo,30)*5
      if(o.type==='pad'){this.power=1;this.boostAt=this.t}
      this.events.push({type:o.type})
    }else{
      const success=o.type==='slide'?this.duck>.55:o.type!=='wall'&&this.jump>.126&&this.jump<.866
      if(success){
        this.clears++;this.combo++;this.points+=480+Math.min(this.combo,30)*10
        this.events.push({type:'clear',move:o.type})
        if(this.race){this.power=clamp(this.power+.27);this.boostAt=this.t}
      }else{
        this.combo=0;this.crashes++
        this.hitAt=this.t;this.power=0;this.velocity=this.race?3.85:4
        this.events.push({type:'crash'})
      }
    }
    this.best=Math.max(this.best,this.combo)
  }
  advance(seconds){
    if(seconds<=this.t||this.finished)return
    // Substeps prevent fast riders tunneling through barriers on slow frames.
    while(this.t<seconds&&!this.finished){
      let dt=Math.min(1/120,seconds-this.t)
      if(this.race){
        this.power=clamp(this.power-dt*.37)
        const target=this.hitAt>this.t-.85?3.85:4.5+this.power*2.45
        this.velocity+=(target-this.velocity)*(1-Math.exp(-dt*5.2))
      }
      dt=Math.min(dt,(this.length-this.distance)/this.speed)
      this.t+=dt
      const diff=this.lane-this.x
      const move=clamp(diff,-5.8*dt,5.8*dt)
      this.x+=move
      this.lean+=(clamp(move/(dt||1)*.186,-1,1)-this.lean)*(1-Math.exp(-dt*14))
      this.distance+=dt*this.speed
      if(this.race)this.opponents.forEach((r,i)=>{
        r.distance+=dt/this.period*(r.step+.28*Math.sin(this.beat*.32+i*4)+.18*Math.cos(this.beat*.62+i))
        while(r.idx<this.objects.length&&this.objects[r.idx].d-r.distance<=.39*r.step/this.period){
          const o=this.objects[r.idx++]
          if(o.type==='jump')r.jumpAt=this.t
          if(o.type==='wall'&&o.lane===r.lane){
            const open=row.filter(l=>!this.objects.some(n=>n.type==='wall'&&n.d===o.d&&n.lane===l))
            r.lane=open[i%open.length]
          }
        }
        const change=clamp(r.lane-r.x,-dt*6,dt*6)
        r.x+=change
        r.lean+=(clamp(change/(dt||1)*.16,-1,1)-r.lean)*dt*12
        if(Math.abs(r.x-r.lane)<.01&&this.objects.every(o=>o.type!=='wall'||Math.abs(o.d-r.distance)>6))r.lane=i===0?-1:1
      })
      while(this.index<this.objects.length&&this.objects[this.index].d<=this.distance+.00001)this.resolve(this.objects[this.index++])
      if(this.distance>=this.length-.00001){this.distance=this.length;this.finished=true}
    }
  }
}

export const raceTime=ms=>{
  const t=Math.round(ms/10)
  return String(Math.floor(t/6000)).padStart(2,'0')+':'+String(Math.floor(t/100)%60).padStart(2,'0')+'.'+String(t%100).padStart(2,'0')
}
