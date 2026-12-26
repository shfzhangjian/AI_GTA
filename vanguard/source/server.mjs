import {serveCinema} from './cinema-http.mjs'
import http from 'node:http'
import {Room} from './src/room.js'
import os from 'node:os'
import fs from 'node:fs'
import {join} from 'node:path'
import { randomBytes,randomInt } from 'node:crypto'
import { WebSocketServer, WebSocket } from 'ws'

const port=Number(process.env.PORT||8717)
const root=typeof __dirname==='string'?join(__dirname,'index.html'):'dist/index.html'
const idleMs=Number(process.env.IDLE_MINUTES || 0)*60000
let lastVisit=Date.now()
const addresses=()=>Object.values(os.networkInterfaces()).flat().filter(n=>n?.family==='IPv4'&&!n.internal&&/^(192\.168\.|10\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(n.address)).map(n=>'http://'+n.address+':'+server.address().port)
const server=http.createServer((req,res)=>{
  const path=req.url.split('?')[0]
  res.setHeader('Cache-Control','no-store')
  if(path==='/cinema'||path.startsWith('/cinema/')){
    lastVisit=Date.now()
    return serveCinema(req,res,path,root)
  }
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
const peers=new Map()
let clientId=0
function createRoom(msg){
  let code
  do{code=String(randomInt(100000,1000000))}while(rooms.has(code))
  const room=new Room(code,msg)
  // Older supported Node versions do not expose browser crypto globally.
  room.token=()=>randomBytes(20).toString('hex')
  let last,packet
  room.send=(id,m)=>{
    const ws=peers.get(id)
    if(!ws||ws.room!==room||ws.readyState!==WebSocket.OPEN)return
    if(m.type==='tick'&&m.state.winner==null&&ws.bufferedAmount>=256000)return
    // All clients see the same snapshot. Serialize it just once per tick.
    if(last!==m){last=m;packet=JSON.stringify(m)}
    ws.send(packet)
    if(m.type==='end'){ws.room=null;ws.close()}
  }
  return room
}
wsServer.on('connection',(ws,req)=>{
  ws.on('error',()=>ws.terminate())
  try{
    if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)return ws.close()
  }catch{return ws.close()}
  const id=String(++clientId)
  peers.set(id,ws)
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
      if(ws.room){
        const room=ws.room
        room.handle(id,msg)
        if(room.closed)rooms.delete(room.code)
        return
      }
      const creating=msg.type==='create'
      if(!creating&&msg.type!=='join'&&msg.type!=='resume')return error('请先加入房间')
      if(creating&&rooms.size>=32)return error('房间数量已达上限')
      const room=creating?createRoom(msg):rooms.get(msg.code)
      if(!room)return error('房间不存在或已结束')
      ws.room=room
      const problem=room.join(id,msg)
      if(problem){ws.room=null;return error(problem)}
      if(creating)rooms.set(room.code,room)
    }catch{error('指令格式错误')}
  })
  ws.on('close',()=>{
    peers.delete(id)
    ws.room?.drop(id)
    ws.room=null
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
    room.tick()
    if(room.closed)rooms.delete(room.code)
  }
},50)
server.listen(port,'0.0.0.0',()=>console.log('VANGUARD '+server.address().port,'http://localhost:'+server.address().port,...addresses()))
