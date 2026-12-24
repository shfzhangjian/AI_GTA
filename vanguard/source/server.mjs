import http from 'node:http'
import {HALF_W,HALF_H} from './src/maps.js'
import os from 'node:os'
import fs from 'node:fs'
import {join} from 'node:path'
import { randomBytes,randomInt } from 'node:crypto'
import { WebSocketServer, WebSocket } from 'ws'
import {createGame,command,step,snapshot} from './src/sim.js'

const port=Number(process.env.PORT||8717)
const root=typeof __dirname==='string'?join(__dirname,'index.html'):'dist/index.html'
const idleMs=Number(process.env.IDLE_MINUTES || 0)*60000
let lastVisit=Date.now()
const addresses=()=>Object.values(os.networkInterfaces()).flat().filter(n=>n?.family==='IPv4'&&!n.internal&&/^(192\.168\.|10\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(n.address)).map(n=>'http://'+n.address+':'+server.address().port)
const server=http.createServer((req,res)=>{
  const path=req.url.split('?')[0]
  res.setHeader('Cache-Control','no-store')
  if(path==='/api/lan'){
    lastVisit=Date.now()
    res.setHeader('Content-Type','application/json')
    res.end(JSON.stringify({addresses:addresses()}))
  } else if(path==='/'||path==='/index.html'){
    lastVisit=Date.now()
    res.setHeader('Content-Type','text/html; charset=utf-8')
    const stream=fs.createReadStream(root)
    stream.on('error',()=>{res.writeHead(500);res.end('Run npm run build first.')})
    stream.pipe(res)
  }else{res.writeHead(404);res.end()}
})
const rooms=new Map()
const wsServer=new WebSocketServer({server,path:'/battle',maxPayload:16384,perMessageDeflate:false})
function send(ws,message){
  if(ws?.readyState===WebSocket.OPEN)ws.send(JSON.stringify(message))
}
function broadcast(room,msg){for(const p of room.players)send(p.ws,msg)}
function closeRoom(room,reason){
  if(!rooms.delete(room.code))return
  for(const p of room.players){
    if(!p.ws)continue
    p.ws.room=null
    send(p.ws,{type:'end',reason})
    p.ws.close()
  }
}
function seat(ws,room,index){
  const p=room.players[index]
  p.ws=ws
  p.lostAt=0
  ws.room=room
  ws.team=index
  send(ws,{type:'seat',code:room.code,token:p.token,team:index,config:room.config})
}
const player=race=>({race,token:randomBytes(20).toString('hex'),ws:null,lostAt:0})
function ready(room){
  room.live=room.players.length===2&&room.players.every(p=>p.ws)
  if(room.live){
    if(!room.game)room.game=createGame({...room.config,races:room.players.map(p=>p.race),ai:false})
    broadcast(room,{type:'start',state:snapshot(room.game),config:room.config})
  }else broadcast(room,{type:'waiting'})
}
function number(v,max,def=0){return Number.isInteger(v)&&v>=0&&v<=max?v:def}
wsServer.on('connection',(ws,req)=>{
  ws.on('error',()=>ws.terminate())
  try{
    if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)return ws.close()
  }catch{return ws.close()}
  let budget=80,last=Date.now()
  const error=reason=>send(ws,{type:'error',reason})
  ws.alive=true
  ws.on('pong',()=>ws.alive=true)
  ws.on('message',data=>{
    const now=Date.now()
    budget=Math.min(80,budget+(now-last)*.045);last=now
    if(--budget<0)return
    try{
      const msg=JSON.parse(data)
      if(!msg||typeof msg!=='object')return
      const current=ws.room
      if(current){
        if(msg.type==='leave')return closeRoom(current,'玩家离开了战局')
        if(msg.type==='command'&&current.live&&current.game&&current.game.winner==null&&msg.cmd){
          const problem=command(current.game,ws.team,msg.cmd)
          if(problem)error(problem)
        }
        return
      }
      if(msg.type==='create'){
        if(rooms.size>=32)return error('房间数量已达上限')
        let code
        do{code=String(randomInt(100000,1000000))}while(rooms.has(code))
        const config={mapId:number(msg.mapId,8),seed:number(msg.seed,999999,1)}
        if(msg.defense===true){
          config.defense=true
          config.difficulty=number(msg.difficulty,2,1)
        }
        config.edits=[]
        if(config.mapId===5&&Array.isArray(msg.edits)){
          for(const e of msg.edits.slice(0,140)){
            if(e?.kind==='clear')config.edits.push({kind:'clear'})
            else if(['tree','rock','erase'].includes(e?.kind)&&Number.isInteger(e.x)&&Math.abs(e.x)<=HALF_W&&Number.isInteger(e.z)&&Math.abs(e.z)<=HALF_H)config.edits.push({x:e.x,z:e.z,kind:e.kind})
          }
        }
        const room={code,config,players:[player(number(msg.race,2))],created:now}
        rooms.set(code,room);seat(ws,room,0);ready(room)
      }else if(msg.type==='join'||msg.type==='resume'){
        const room=rooms.get(msg.code)
        if(!room)return error('房间不存在或已结束')
        if(msg.type==='resume'){
          const i=room.players.findIndex(p=>p.token===msg.token)
          if(i<0||room.players[i].ws)return error('无法恢复连接')
          seat(ws,room,i)
        }else{
          if(room.players.length>=2)return error('房间已满')
          if(!room.players[0].ws)return error('房主正在重连')
          room.players.push(player(number(msg.race,2)))
          seat(ws,room,1)
        }
        ready(room)
      }
    }catch{error('指令格式错误')}
  })
  ws.on('close',()=>{
    const room=ws.room
    if(!room||!rooms.has(room.code))return
    const p=room.players[ws.team]
    if(p.ws!==ws)return
    p.ws=null;p.lostAt=Date.now()
    room.live=false
    if(room.game)broadcast(room,{type:'disconnected'})
  })
})
let ticks=0
setInterval(()=>{
  ticks++
  const now=Date.now()
  if(idleMs>0&&ticks%200===0){
    if(rooms.size||wsServer.clients.size)lastVisit=now
    if(now-lastVisit>=idleMs)process.exit(0)
  }
  if(ticks%200===0)for(const ws of wsServer.clients){
    if(!ws.alive)ws.terminate()
    else{ws.alive=false;ws.ping()}
  }
  for(const room of rooms.values()){
    if(room.players.some(p=>p.lostAt&&now-p.lostAt>45000)){closeRoom(room,'对手断开连接超时');continue}
    if(!room.game&&now-room.created>1800000){closeRoom(room,'等待超时，请重新建房');continue}
    if(room.finished&&now-room.finished>300000){closeRoom(room,'本局已结束');continue}
    if(!room.live||room.finished)continue
    step(room.game,0.05)
    const state=snapshot(room.game)
    const packet=JSON.stringify({type:'tick',state})
    for(const p of room.players)if(p.ws?.readyState===WebSocket.OPEN&&(state.winner!=null||p.ws.bufferedAmount<256000))p.ws.send(packet)
    if(state.winner!=null)room.finished=now
  }
},50)
server.listen(port,'0.0.0.0',()=>console.log('VANGUARD '+server.address().port,'http://localhost:'+server.address().port,...addresses()))
