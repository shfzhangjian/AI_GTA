// Record two independent Qwen sessions on the local machine. The wall clock
// waits for both commanders between turns, the game clock uses 50 ms ticks.
import {writeFileSync as write} from 'node:fs'
import {createGame,command,snapshot,step} from '../src/sim.js'
import {brief,plan} from '../src/ai-tactics.js'
import {endpoint,query} from '../src/ai-model.js'
const out=process.argv[2]||'duel.json'
const sessions=[0,1].map(team=>endpoint({provider:'openai',
  url:process.env[team?'RED_URL':'BLUE_URL']||'http://127.0.0.1:8000/v1',
  model:process.env[team?'RED_MODEL':'BLUE_MODEL']||''}))
if(sessions.some(s=>!['localhost','127.0.0.1','[::1]'].includes(new URL(s.chat).hostname)))throw Error('仅允许本机模型')
const cfg={mapId:7,seed:42,races:[0,1],edits:[],ai:true,defense:false,difficulty:1}
const game=createGame(cfg)
game.modelOpponent=true
const styles=['蓝方，偏好机动和空中支援，主动争取速胜。','红方，偏好科技、联合兵种和反击，主动争取速胜。']
const turns=[],history=[[],[]]
const interval=20
const record={cfg,interval,styles,turns}
async function decide(state,team){
  const mission='这是游戏对战。摧毁对方指挥中心才能赢，不能只在本部防守或一直生产。每轮间隔 '+interval+' 秒。'
  const observation={...brief(state,team),mission,style:styles[team]}
  for(let retry=0;;retry++)try{
    return await query(sessions[team],observation,AbortSignal.timeout(100000),history[team])
  }catch(err){console.error('第 '+(retry+1)+' 次请求失败',err.message);if(retry>=3)throw err}
}
while(game.winner==null){
  const state=snapshot(game)
  const orders=await Promise.all([0,1].map(team=>decide(state,team)))
  for(const [team,result] of orders.entries()){
    const {action}=result
    const {cmd,detail}=plan(snapshot(game),team,action,game.map)
    history[team]=[action,...history[team]].slice(0,4)
    const error=cmd&&command(game,team,cmd)
    Object.assign(result,{cmd,detail,...(error&&{error})})
  }
  turns.push({tick:game.tick,orders})
  console.log(state.time,orders.map(r=>r.action+' '+r.reason+(r.error||'')),state.entities.filter(e=>e.kind==='hq').map(e=>e.hp),game.players.map(p=>p.kills))
  write(out+'.partial',JSON.stringify(record,null,2))
  for(let i=0;i<interval*20&&game.winner==null;i++){
    step(game,.05)
    game.events.length=0
  }
  if(game.time>2400&&game.winner==null)throw Error('尚未分出胜负，保留中间记录')
}
const {time,winner,players}=snapshot(game)
record.result={tick:game.tick,time,winner,kills:players.map(p=>p.kills)}
write(out,JSON.stringify(record,null,2)+'\n',{flag:'wx'})
console.log(record.result)
