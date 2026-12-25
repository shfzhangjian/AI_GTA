// One authoritative match, independent of its transport. Only private seat
// messages carry a resume credential. Public rosters never include peer IDs.
import {HALF_W,HALF_H,MAX_MAP} from './maps.js'
import {createGame,command,releasePilot,step,snapshot} from './sim.js'

const number=(v,max,def=0)=>Number.isInteger(v)&&v>=0&&v<=max?v:def
const connected=p=>p.peer!=null
const record=o=>o!=null&&typeof o==='object'&&!Array.isArray(o)
const grace=45000
function settings(msg){
  const config={mapId:number(msg.mapId,MAX_MAP),seed:number(msg.seed,999999,1),edits:[]}
  if(msg.mode==='coop'||msg.mode==null&&msg.defense===true){
    config.defense=true
    config.difficulty=number(msg.difficulty,2,1)
  }
  if(config.mapId===22&&!config.defense)config.mapId=9
  if(config.mapId===5&&Array.isArray(msg.edits)){
    for(const e of msg.edits.slice(0,140)){
      if(e?.kind==='clear')config.edits.push({kind:'clear'})
      else if(['tree','rock','erase'].includes(e?.kind)&&Number.isInteger(e.x)&&Math.abs(e.x)<=HALF_W&&Number.isInteger(e.z)&&Math.abs(e.z)<=HALF_H)
        config.edits.push({kind:e.kind,x:e.x,z:e.z})
    }
  }
  return config
}

export class Room{
  constructor(code,msg={}){
    this.code=code
    this.legacy=msg.mode==null
    this.mode=this.legacy?'duel':msg.mode
    this.config=settings(msg)
    this.hostRace=number(msg.race,2)
    this.computer=number(msg.computer,2,1)
    this.members=[]
    this.created=Date.now()
    this.closed=false
    this.live=false
    this.game=null
  }
  send(peerId,msg){}
  token(){
    const bytes=globalThis.crypto.getRandomValues(new Uint8Array(20))
    return Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')
  }
  get players(){
    return this.members.map(p=>({id:p.id,team:p.team,race:p.race,connected:connected(p)}))
  }
  get canStart(){
    return !this.closed&&!this.game&&this.members.length>=2&&this.members.every(connected)&&
      (this.mode==='coop'||this.members.some(p=>p.team!==this.members[0].team))
  }
  broadcast(msg){
    for(const p of this.members)if(connected(p))this.send(p.peer,msg)
  }
  seat(p){
    this.send(p.peer,{type:'seat',id:p.id,code:this.code,token:p.token,team:p.team,mode:this.mode,config:this.config})
  }
  lobby(){
    if(this.legacy){
      if(this.canStart)this.start()
      else this.broadcast({type:'waiting'})
    }else this.broadcast({type:'lobby',players:this.players,mode:this.mode,config:this.config,canStart:this.canStart})
  }
  start(){
    if(!this.game){
      const races=[0,1].map(team=>this.members.find(p=>p.team===team)?.race??this.computer)
      this.game=createGame({...this.config,races,ai:this.mode==='coop'})
      this.startedWith=this.members.length
    }
    this.live=true
    this.broadcast({type:'start',mode:this.mode,players:this.players,config:this.config,state:snapshot(this.game)})
  }
  join(peerId,msg={}){
    if(this.closed)return '房间不存在或已结束'
    if(typeof peerId!=='string'||!peerId||!record(msg))return '连接信息无效'
    if(!this.legacy&&this.mode!=='versus'&&this.mode!=='coop')return '未知对战模式'
    if(this.members.some(p=>p.peer===peerId))return '已在房间中'
    let p
    if(msg.type==='resume'){
      p=this.members.find(p=>p.token===msg.token)
      if(!p||connected(p)||Date.now()-p.lostAt>=grace)return '无法恢复连接'
      p.peer=peerId
      p.lostAt=null
    }else{
      const host=!this.members.length
      if(!host&&msg.type!=='join'||host&&msg.type!=null&&msg.type!=='create')return '加入方式无效'
      if(this.game)return '对局已开始'
      if(this.members.length>=(this.legacy?2:4))return '房间已满'
      if(!host&&!connected(this.members[0]))return '房主正在重连'
      const id=[0,1,2,3].find(n=>!this.members.some(m=>m.id===n))
      const blue=this.members.filter(m=>m.team===0).length
      const team=this.mode==='coop'||blue*2<=this.members.length?0:1
      const race=host?this.hostRace:number(msg.race,2)
      p={id,team,race,peer:peerId,token:this.token(),lostAt:null,budget:80}
      this.members.push(p)
    }
    this.seat(p)
    if(!this.game)this.lobby()
    else if(this.members.every(connected))this.start()
    else this.broadcast({type:'disconnected',players:this.players})
    return ''
  }
  handle(peerId,msg){
    if(this.closed||typeof peerId!=='string')return
    const p=this.members.find(m=>m.peer===peerId)
    if(!p)return
    const fail=reason=>this.send(peerId,{type:'error',reason})
    if(!record(msg))return fail('指令格式错误')
    if(msg.type==='leave')return this.leave(p,'玩家离开了战局')
    if(p.budget<1)return
    p.budget--
    if(msg.type==='switch'||msg.type==='swap'){
      if(this.mode!=='versus'||this.game)return fail('此时不能切换阵营')
      if(msg.type==='swap'){
        if(p.id!==0)return fail('仅房主可交换阵营')
        const other=this.members.find(m=>m.id===msg.id)
        if(!other)return fail('请选择要交换的玩家')
        if(!connected(other))return fail('该玩家正在重连')
        if(other.team===p.team)return fail('只能和对方玩家交换阵营')
        // Exchange both seats before notifying anyone. Capacity never
        // changes, even when both sides are full.
        other.team=p.team
        p.team=1-p.team
      }else{
        if(msg.team!==0&&msg.team!==1)return fail('阵营无效')
        if(msg.team===p.team)return
        if(this.members.filter(m=>m.team===msg.team).length>=2)return fail('该阵营已满')
        p.team=msg.team
      }
      for(const m of this.members)if(connected(m))this.seat(m)
      return this.lobby()
    }
    if(msg.type==='launch'){
      if(p.id!==0)return fail('仅房主可开始对局')
      if(this.game)return fail('对局已开始')
      if(!this.canStart)return fail(this.mode==='coop'?'请等待至少两位玩家就绪':'双方均需有玩家且所有人在线')
      return this.start()
    }
    if(msg.type==='command'){
      if(!this.live||!this.game||this.finished)return
      const problem=command(this.game,p.team,msg.cmd,p.id)
      if(problem)return fail(problem)
      return
    }
    fail('未知指令')
  }
  drop(peerId){
    if(this.closed||typeof peerId!=='string')return
    const p=this.members.find(m=>m.peer===peerId)
    if(!p)return
    p.peer=null
    p.lostAt=Date.now()
    this.live=false
    if(this.game){
      releasePilot(this.game,p.id)
      this.broadcast({type:'disconnected',players:this.players})
    }else this.lobby()
  }
  leave(p,reason){
    if(p.id===0||this.startedWith===2)return this.close(reason)
    this.members=this.members.filter(m=>m!==p)
    if(connected(p))this.send(p.peer,{type:'end',reason})
    if(!this.game)return this.lobby()
    releasePilot(this.game,p.id)
    this.broadcast({type:'roster',players:this.players,mode:this.mode})
    if(this.mode==='versus'&&!this.members.some(m=>m.team===p.team)&&this.game.winner==null){
      this.game.winner=1-p.team
      this.finished=Date.now()
      this.broadcast({type:'tick',state:snapshot(this.game)})
    }
    if(!this.live&&this.members.every(connected))this.start()
  }
  close(reason){
    if(this.closed)return
    this.closed=true
    this.live=false
    this.broadcast({type:'end',reason})
  }
  tick(){
    if(this.closed)return
    const now=Date.now()
    if(!this.game&&now-this.created>=1800000)return this.close('等待超时，请重新建房')
    if(this.finished&&now-this.finished>=300000)return this.close('本局已结束')
    for(const p of this.members){
      p.budget=Math.min(80,p.budget+2.25)
      if(!connected(p)&&now-p.lostAt>=grace)this.leave(p,'玩家断开连接超时')
      if(this.closed)return
    }
    if(!this.live||this.finished)return
    step(this.game,.05)
    const state=snapshot(this.game)
    if(state.winner!=null)this.finished=now
    this.broadcast({type:'tick',state})
  }
}
