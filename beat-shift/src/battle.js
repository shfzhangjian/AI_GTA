import {Round,tracks} from './rhythm.js'
import {Chase,Cypher,isRoad,raceTime,clamp} from './course.js'
import {controls} from './controls.js'
import {padMarkup} from './pads.js'

const $=s=>document.querySelector(s)
const hues=['#ff963f','#3ceded','#ff66ac','#95f660']
const arrows=['←','↑','↓','→']
const set=(el,str)=>{if(el.textContent!==String(str))el.textContent=str}
const fmt=(n,race)=>race?raceTime(n):String(n).padStart(6,'0')
const words={perfect:'PERFECT',good:'GOOD',miss:'MISS',crash:'碰撞',pad:'BOOST',clear:'NICE',pump:'踩拍',gem:'音晶 +1',offbeat:'跟着鼓点'}
const empty=()=>({score:0,combo:0,best:0,accuracy:0,seq:0,lane:-1,t:0})
export class Battle{
  constructor({kind,level,track,rooms,hit,tap}){
    Object.assign(this,{kind,level,track,rooms,hit})
    this.period=60/tracks[track].bpm;this.road=isRoad(kind);this.race=kind==='skate'
    this.lastSend=-1;this.split=!rooms
    this.locals=Array.from({length:rooms?1:2},()=>this.road?new Chase(kind,track,level):kind==='street'?new Cypher(track,level):new Round(track,level))
    this.names=rooms?[{id:rooms.id,name:'我'},...rooms.room.players.filter(x=>x.id!==rooms.id)]:[{name:'左侧玩家'},{name:'右侧玩家'}]
    this.states=this.names.map(()=>empty());this.moves=this.names.map(()=>null)
    this.pads=[[...document.querySelectorAll('#pads .pad')]]
    if(this.split){
      const deck=$('#pads2')
      deck.innerHTML=controls[kind].map((l,i)=>padMarkup({...l,key:arrows[i]})).join('')
      this.pads[1]=Array.from(deck.children)
      this.pads[1].forEach((b,i)=>{
        b.onpointerdown=e=>{if(e.button===0){e.preventDefault();tap(i,1)}}
        b.onclick=e=>{if(!e.detail)tap(i,1)}
        b.oncontextmenu=e=>e.preventDefault()
      })
    }
    this.board=$('#partyScores')
    this.board.style.setProperty('--total',this.names.length)
    this.board.replaceChildren()
    this.labels=this.names.map((player,i)=>{
      const el=document.createElement('section')
      el.style.setProperty('--who',hues[i])
      el.innerHTML='<div><em></em><b></b></div><strong></strong><small></small><span></span><i></i>'
      el.querySelector('em').textContent=this.split?(i+1)+'P':i===0?'ME':i+1+'P'
      el.querySelector('b').textContent=player.name
      this.board.append(el)
      return {el,score:el.querySelector('strong'),meta:el.querySelector('small'),tip:el.querySelector('span'),grade:el.querySelector('i')}
    })
    document.body.dataset.party=this.split?'split':'net'
    document.body.classList.toggle('squad',this.names.length>2)
  }
  dispose(){
    delete document.body.dataset.party
    document.body.classList.remove('squad')
    this.board.replaceChildren();$('#pads2').replaceChildren()
    this.pads.flat().forEach(p=>p.classList.remove('suggest','active'))
  }
  grade(i,grade){
    const el=this.labels[i].grade
    set(el,words[grade]||grade)
    el.style.color=['miss','crash','offbeat'].includes(grade)?'#ff7b91':'#fff4b6'
    el.getAnimations().forEach(a=>a.cancel())
    el.animate([{opacity:1,transform:'translateY(0)'},{opacity:1,offset:.66},{opacity:0,transform:'translateY(-.65em)'}],{duration:525})
  }
  strike(i,lane,t,duration,send){
    this.moves[i]={lane,at:t,duration}
    if(send)Object.assign(this.states[i],{lane,duration,seq:this.states[i].seq+1})
    const el=this.pads[i]?.[lane]
    if(el){
      clearTimeout(el.endGlow);el.classList.add('active')
      el.endGlow=setTimeout(()=>el.classList.remove('active'),135)
    }
  }
  demo(lane,t){
    for(let i=0;i<this.names.length;i++)this.strike(i,lane,t,this.period*(lane>=2?1.85:1),false)
  }
  tap(lane,i,t){
    const engine=this.locals[i]
    if(!engine||engine.finished)return
    if(this.road){
      if(t<0)return
      engine.advance(t)
      if(engine.input(lane))this.hit(lane,.56)
      this.strike(i,lane,t,.2,false)
      return
    }
    if(this.kind==='street'&&(t<0||t/this.period%8<4-engine.limit/this.period))return
    const grade=engine.tap(lane,t)
    if(this.kind==='street'&&!grade)return
    if(grade)this.grade(i,grade)
    const span=this.kind==='street'?this.period*(lane>=2?1.85:1):Math.min(.68,Math.max(.24,(engine.notes[engine.cursor]?.time??(t+1))-t+.03))
    this.strike(i,lane,t,span,true)
    this.hit(lane,grade==='perfect'?.86:grade==='good'?.7:.32)
  }
  receive(id,s){
    const i=this.names.findIndex(p=>p.id===id)
    if(i<=0)return
    if(!this.road&&s.seq>this.states[i].seq&&s.lane>=0)this.strike(i,s.lane,this.time||0,clamp(s.duration||.4,.1,2),false)
    this.states[i]={...this.states[i],...s}
    this.states[i].arrival=this.time||0
  }
  raceHint(i,c,t){
    const hint=c.hint,close=hint&&(hint.seconds<.62||hint.object.type==='wall')
    const beat=t/this.period
    const pump=this.race&&Math.abs(beat-Math.round(beat))<[.32,.26,.215][this.level]
    let tip=''
    if(c.finished)tip='已冲线'
    else if(hint&&hint.seconds<1.38&&t>=0){
      const l=controls[this.kind][hint.lane]
      tip=(i?arrows[hint.lane]:l.key)+' '+l.name+(hint.object.type==='gap'?' · 缺口':'')
    }else if(this.race)tip=(i?'↓':'J')+' 踩拍加速'
    else if(t<0)tip='收集音晶'
    set(this.labels[i].tip,tip)
    this.labels[i].tip.classList.toggle('hot',!!(close||pump)&&t>=0&&!c.finished)
    this.pads[i].forEach((p,k)=>p.classList.toggle('suggest',!c.finished&&t>=0&&!!(close?hint.lane===k:k===2&&pump)))
  }
  update(t){
    this.time=t
    for(const [i,engine] of this.locals.entries()){
      const s=this.states[i]
      if(this.road){
        engine.advance(t)
        for(const event of engine.events){
          this.grade(i,event.type)
          if(event.type!=='pump'&&event.type!=='offbeat')this.hit(event.type==='crash'?0:event.type==='gem'?2:3,.53)
        }
        engine.events.length=0
        this.raceHint(i,engine,t)
        const {distance,x,jump,duck,lean,speed,hit,boost,combo,best,finished}=engine
        Object.assign(s,{distance,x,jump,duck,lean,speed,hit,boost,combo,best,done:finished,score:engine.result,t:engine.t})
      }else{
        if(engine.expire(t))this.grade(i,'miss')
        Object.assign(s,{score:engine.score,combo:engine.combo,best:engine.best,accuracy:engine.n?engine.weight/engine.n:0,miss:engine.stats.miss,t,done:t>=128*this.period})
      }
    }
    this.labels.forEach(({score,meta,el},i)=>{
      const s=this.states[i]
      const gone=i&&this.rooms&&!this.rooms.room?.players.some(p=>p.id===this.names[i].id)
      el.classList.toggle('gone',!!gone)
      const m=Math.floor(s.distance||0)
      set(score,gone?'已离开':this.race&&!s.done?m+' M':fmt(s.score,this.race))
      set(meta,gone?'':s.done?'已完成':this.race?Math.round((s.speed||0)*3.6)+' km/h':this.road?m+' m · '+s.combo+' 连击':s.combo+' 连击 · '+Math.round(s.accuracy*100)+'%')
    })
    if(this.road){
      const c=this.locals[0]
      $('#progress b').style.transform='scaleX('+c.progress+')'
      set($('#timeLeft'),this.race?raceTime(Math.max(0,t)*1000):Math.floor(c.distance)+' / '+c.length+' M')
    }
    const done=this.locals.every((_,i)=>this.states[i].done)
    if(this.rooms){
      if(done)this.rooms.finish(this.states[0])
      else if(t-this.lastSend>=.075){this.lastSend=t;this.rooms.state(this.states[0])}
    }
    return done
  }
  draw(stage,now,beat,t){
    if(this.road){
      const party=this.split?{second:this.locals[1]}:{peers:this.states.slice(1).map((s,i)=>{
        if(s.arrival==null||!this.rooms.room?.players.some(p=>p.id===this.names[i+1].id))return null
        return {...s,distance:clamp(s.distance+clamp(t-s.arrival,0,.16)*s.speed,0,this.locals[0].length),x:clamp(s.x,-1,1)}
      })}
      stage.roadScene.render(t,beat,party)
    }else{
      const actions=this.moves.map(m=>m&&t-m.at<=m.duration?{lane:m.lane,age:Math.max(0,t-m.at),duration:m.duration}:null)
      stage.draw(now,beat,actions[0],this.period,actions.slice(1))
    }
  }
  get results(){
    const scores=this.states.map(s=>s.score)
    const delta=(scores[0]-scores[1])*(this.race?-1:1)
    return '<h3 id="modalTitle">'+(!delta?'平局':(delta>0?'1P':'2P')+' 获胜')+'</h3>'+this.states.map((s,i)=>
      '<div class="stat"><strong>'+(i+1)+'P</strong><span>最高连击 '+s.best+'</span><b>'+fmt(s.score,this.race)+'</b></div>').join('')
  }
}
