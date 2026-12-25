import {command,snapshot,createGame} from './sim.js'
import {brief,plan,orders} from './ai-tactics.js'
import {endpoint,query} from './ai-model.js'

const info=({provider,url,model})=>({provider,url,model})
const clock=t=>[Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':')
export class Commander{
  constructor(game){
    this.game=game
    this.settings={provider:'openai',url:'http://127.0.0.1:8000/v1',model:'',interval:12,side:'advice'}
    this.connected=this.paused=this.busy=false
    this.entries=[]
    this.clients=[]
    this.status='未连接'
  }
  render(){this.game.aiUI?.render()}
  get canApply(){return this.connected&&!this.paused&&!this.busy&&!!this.suggestion}
  get duel(){return this.connected&&this.settings.side==='duel'}
  get redBotReplaced(){return this.connected&&!this.paused&&['opponent','duel'].includes(this.settings.side)}
  stopRequest(){
    this.request?.abort()
    this.request=null;this.busy=false
  }
  disconnect(){
    this.stopRequest()
    if(this.duel){
      this.game.audience.stopSharing()
      if(this.game.team===1)this.game.audience.focus(0)
      if(this.game.state.winner!=null)this.game.endAt=performance.now()+500
    }
    for(const c of this.clients)c.key=''
    this.clients=[];this.entries=[]
    this.pending=this.suggestion=null
    this.connected=this.paused=false;this.status='未连接'
    this.render()
    this.game.audience?.sync()
  }
  newMatch(){
    this.stopRequest()
    if(!this.connected)return
    if(this.duel||this.game.network||this.game.spectator||
        (this.settings.side==='opponent'&&this.game.state.defense))return this.disconnect()
    this.pending=this.suggestion=null;this.entries=[]
    this.teams=[this.settings.side==='opponent'?1-this.game.team:this.game.team]
    this.next=0
    this.render()
  }
  async run(clients,teams,state,duel){
    const token=this.request=new AbortController()
    this.busy=true
    const timer=setTimeout(()=>token.abort(),90000)
    const results=await Promise.all(clients.map(async(client,i)=>{
      try{
        const team=teams[i]
        const recent=this.entries.filter(e=>e.action&&(!duel||e.team===team)).slice(0,4).map(e=>e.action)
        const decision=await query(client,brief(state,team),token.signal,recent)
        return {...decision,team}
      }catch(e){
        const who=duel?(i?'红方 · ':'蓝方 · '):''
        return {error:who+(token.signal.aborted?'决策超时，请检查本机模型是否已就绪':e.message)}
      }
    }))
    clearTimeout(timer)
    if(this.request!==token)throw Error('已取消连接')
    this.request=null;this.busy=false
    const failure=results.find(r=>r.error)
    if(failure)throw Error(failure.error)
    return results
  }
  async connect(input){
    const a=this.game,side=input.side,duel=side==='duel'
    if(!['auto','advice','opponent','duel'].includes(side))throw Error('请选择指挥对象')
    if(a.spectator||((duel||side==='opponent')&&a.network))throw Error('请先退出当前联机对局')
    if(side==='opponent'&&a.state.defense)throw Error('守塔战的攻势由波次控制，不能接管敌方')
    const clients=[endpoint(input)]
    if(duel)clients.push(endpoint(input.red))
    const teams=duel?[0,1]:[side==='opponent'?1-a.team:a.team]
    const cfg={...a.dialog.config,playerTeam:0,defense:false,campaign:false,races:[a.dialog.config.race,a.dialog.config.computer]}
    const proposed=duel?createGame({...cfg,ai:true}):null
    const state=duel?snapshot(proposed):a.state
    if(state.winner!=null)throw Error('请先选择新的对局')
    this.disconnect()
    // Both commanders see the same pre-turn snapshot. Keep the old match
    // intact until both endpoints have produced an allowed action.
    const results=await this.run(clients,teams,state,duel)
    if(duel){
      a.disconnect();a.local=proposed;a.current=cfg;a.territory=null
      a.begin(proposed.map,0,state)
    }
    this.clients=clients
    this.settings={...info(clients[0]),side,interval:Math.max(5,Math.min(60,Math.round(input.interval)||12)),
      red:duel?info(clients[1]):undefined}
    this.teams=teams
    this.connected=true;this.paused=false;this.status='已接入'
    this.pending={results,time:state.time}
    a.live=true
    this.render();a.audience.sync()
  }
  toggle(){
    if(!this.connected)return
    this.stopRequest();this.pending=this.suggestion=null
    this.paused=!this.paused
    this.status=this.paused?'已暂停':'已恢复'
    this.next=0
    this.render()
  }
  record(e){this.entries.unshift(e);this.entries.length=Math.min(this.entries.length,16)}
  get blocked(){
    const a=this.game
    return a.lost||a.state.winner!=null||a.dialog.page||a.aiUI?.dialog.open||document.hidden
  }
  async decide(){
    if(!this.connected||this.busy||this.paused||this.blocked||this.pending)return
    this.status='决策中';this.suggestion=null
    const time=this.game.state.time
    const response=this.run(this.clients,this.teams,this.game.state,this.duel)
    this.render()
    try{
      this.pending={time,results:await response}
    }catch(e){
      if(!this.connected||e.message==='已取消连接')return
      this.record({time:clock(time),title:'本轮未执行',reason:e.message,result:'检查模型服务后点继续'})
      this.paused=true;this.status='连接暂停'
    }
    this.render()
  }
  execute({action,team}){
    const a=this.game
    const {cmd,detail}=plan(a.state,team,action,a.world.map)
    if(!cmd)return detail
    if(a.network){
      if(team!==a.team)return '阵营已更换，指令作废'
      return a.issue(cmd)?'已提交 · '+detail:'未提交'
    }
    const error=command(a.local,team,cmd)
    if(error)return '未执行 · '+error
    a.live=true;a.update(snapshot(a.local));a.syncAt=0
    return detail
  }
  apply(){
    if(!this.canApply||this.blocked)return
    const entry=this.suggestion;this.suggestion=null
    entry.result=this.execute(entry)
    this.status='建议已处理';this.render()
  }
  tick(){
    if(!this.connected||this.paused||this.busy)return
    if(this.game.state.winner!=null){
      this.paused=true;this.status='对战结束';this.pending=this.suggestion=null;this.render();return
    }
    if(this.blocked)return
    const now=performance.now(),time=this.game.state.time
    if(this.pending){
      const turn=this.pending;this.pending=null
      for(const decision of turn.results){
        const e={...decision,title:orders[decision.action],time:clock(time)}
        if(this.settings.side==='advice'){
          this.suggestion=e;e.result='等待确认'
        }else e.result=this.execute(e)
        this.record(e)
      }
      this.next=now+this.settings.interval*1000
      this.status=this.suggestion?'有新建议':'指挥中';this.render()
    }else if(now>=this.next)this.decide()
  }
}
