// Node relay. No database, audio transfers or external services.
import http from 'node:http'
import {createReadStream} from 'node:fs'
import {networkInterfaces} from 'node:os'
import {randomBytes,randomInt} from 'node:crypto'
import {spawn} from 'node:child_process'
import {pathToFileURL} from 'node:url'
import WebSocketServer from './vendor/ws.cjs'
import {roomConfig,roomData} from '../src/rooms.js'

const page=new URL('../BeatShift.html',import.meta.url)
const time=()=>Math.floor(performance.timeOrigin+performance.now())
const maxRooms=128
const cleanName=value=>typeof value==='string'?Array.from(value.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069<>]/g,'').trim()).slice(0,12).join(''):''
function serve(req,res){
  if(!['HEAD','GET'].includes(req.method)||!['/','/BeatShift.html'].includes(req.url.split('?')[0])){
    res.writeHead(404).end();return
  }
  res.setHeader('Content-Type','text/html; charset=utf-8')
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('X-Frame-Options','DENY')
  if(req.method==='HEAD')return res.end()
  const file=createReadStream(page)
  res.on('close',()=>file.destroy())
  file.on('error',()=>{if(!res.headersSent)res.writeHead(503);res.end('请先生成 BeatShift.html')})
  file.pipe(res)
}

export function createRelay({origins=[]}={}){
  const rooms=new Map(),traffic=new Map()
  const server=http.createServer(serve)
  server.headersTimeout=10000
  server.requestTimeout=15000
  server.maxConnections=640
  const wss=new WebSocketServer({noServer:true,perMessageDeflate:false,maxPayload:8192})
  server.on('upgrade',(req,socket,head)=>{
    const origin=req.headers.origin
    const sameOrigin=['http://'+req.headers.host,'https://'+req.headers.host]
    // file:// and native clients have no HTTP origin. Browser clients use the
    // same host unless the operator explicitly authorizes another game page.
    if(req.url!=='/room'||(origin&&origin!=='null'&&!sameOrigin.includes(origin)&&!origins.includes(origin))){
      socket.destroy();return
    }
    const ip=req.socket.remoteAddress
    let bucket=traffic.get(ip)
    if(!bucket||time()-bucket.since>60000){
      bucket={since:time(),opens:0,guesses:0}
      traffic.set(ip,bucket)
    }
    if(++bucket.opens>180||wss.clients.size>=512){socket.destroy();return}
    wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws,req,bucket))
  })
  function send(p,packet){
    if(p.ws.readyState!==1)return
    if(p.ws.bufferedAmount>262144)return p.ws.terminate()
    if(packet.type==='state'&&p.ws.bufferedAmount>16384)return
    p.ws.send(JSON.stringify(packet))
  }
  const error=(p,message)=>send(p,{type:'error',message})
  function broadcast(room,msg,except){
    for(const p of room.members)if(p!==except)send(p,msg)
  }
  function snapshot(room){
    const {code,host,config,phase,round,members}=room
    const players=members.map(({id,name,hero,ready,result})=>({id,name,hero,ready,result,done:!!result}))
    const view={code,host,config,phase,round,players}
    for(const p of members)send(p,{type:'room',room:view,you:p.id})
  }
  function removeRoom(room,message){
    rooms.delete(room.code)
    for(const p of room.members){
      p.room=null
      send(p,{type:'close',message})
      p.ws.close(1000)
    }
    room.members=[]
  }
  function updatePhase(room){
    if(room.phase==='playing'&&room.members.every(p=>p.result)){
      room.phase='results'
      room.changed=time()
    }
    snapshot(room)
  }
  function leave(p){
    const room=p.room
    if(!room)return
    p.room=null
    room.members=room.members.filter(m=>m!==p)
    if(!room.members.length||room.host===p.id)return removeRoom(room,'房主已离开，房间已关闭')
    if(room.phase==='playing'&&room.members.length<2)return removeRoom(room,'对手已离开，比赛已结束')
    updatePhase(room)
  }
  function enter(p,m){
    if(m.v!==1)return error(p,'版本不匹配，请更新游戏和联机服务')
    let room
    if(m.type==='create'){
      const config=roomConfig(m.config)
      if(!config||Buffer.byteLength(JSON.stringify(m.config))>4096)return error(p,'歌曲或玩法设置不正确')
      if(rooms.size>=maxRooms)return error(p,'房间已满，请稍后再试')
      let code
      do{code=String(randomInt(100000,1000000))}while(rooms.has(code))
      room={code,host:p.id,config,phase:'lobby',round:0,members:[],changed:time()}
      rooms.set(code,room)
    }else if(m.type==='join'){
      if(++p.bucket.guesses>60)return error(p,'加入次数过多，请稍后再试')
      room=rooms.get(m.code)
      if(!room)return error(p,'找不到此房间，请检查房间号')
      if(room.phase!=='lobby')return error(p,'比赛已经开始，请等待下一局')
      if(room.members.length>=4)return error(p,'房间已满，最多可加入 4 人')
    }else return error(p,'请先创建或加入房间')
    p.room=room
    p.hero=Number.isInteger(m.hero)&&m.hero>=0&&m.hero<=3?m.hero:0
    p.name=cleanName(m.name)||'玩家 '+(room.members.length+1)
    room.members.push(p)
    snapshot(room)
  }
  function handle(p,m){
    if(!m||typeof m!=='object'||Array.isArray(m))return error(p,'无效的消息')
    if(m.type==='ping'&&Number.isSafeInteger(m.id))return send(p,{type:'pong',id:m.id,time:time()})
    const room=p.room
    if(!room)return enter(p,m)
    switch(m.type){
      case 'ready':
        if(room.phase!=='lobby'||typeof m.value!=='boolean')return error(p,'当前无法更改准备状态')
        if(p.ready!==m.value){p.ready=m.value;snapshot(room)}
        return
      case 'start':
        if(room.host!==p.id)return error(p,'请等房主开始比赛')
        if(room.phase!=='lobby')return error(p,'比赛已经开始')
        if(room.members.length<2)return error(p,'至少需要两名玩家')
        if(room.members.some(other=>!other.ready))return error(p,'请等待所有玩家准备')
        room.phase='playing'
        room.changed=time()
        room.round++
        snapshot(room)
        broadcast(room,{type:'start',round:room.round,at:room.changed+2100})
        return
      case 'rematch':
        if(room.host!==p.id||room.phase!=='results')return error(p,'比赛结束后由房主发起重赛')
        room.changed=time()
        room.phase='lobby'
        for(const player of room.members){
          player.result=null
          player.ready=false
        }
        snapshot(room)
        return
      case 'state':
      case 'finish':{
        if(room.phase!=='playing'||m.round!==room.round||p.result)return
        const data=roomData(m.data)
        if(!data||Buffer.byteLength(JSON.stringify(m.data))>1024)return error(p,'无效的游戏数据')
        if(m.type==='state'){
          if(time()-p.lastState<32)return
          p.lastState=time()
          data.done=false
          broadcast(room,{type:'state',round:room.round,id:p.id,data},p)
        }else{
          data.done=true
          p.result=data
          updatePhase(room)
          broadcast(room,{type:'finish',round:room.round,id:p.id,data})
        }
        return
      }
      default: error(p,'无法识别的房间请求')
    }
  }
  wss.on('connection',(ws,req,bucket)=>{
    const now=time()
    const p={id:randomBytes(6).toString('hex'),room:null,ws,bucket,ready:false,result:null,lastState:0}
    let tokens=64,stamp=now
    ws.player=p;ws.alive=now;ws.created=now
    ws.on('message',(bytes,binary)=>{
      if(ws.readyState!==1)return
      const tick=time()
      tokens=Math.min(64,tokens+(tick-stamp)*.035)
      stamp=tick
      if(binary||--tokens<0){ws.close(1008);return}
      let msg
      try{msg=JSON.parse(bytes.toString('utf8'))}catch{return error(p,'消息格式错误')}
      ws.alive=tick
      handle(p,msg)
    })
    ws.on('close',()=>leave(p))
    ws.on('error',()=>ws.terminate())
  })
  const timer=setInterval(()=>{
    const now=time()
    for(const ws of wss.clients){
      // Clients send a timing ping every four seconds. A sleeping device will
      // therefore vacate its slot even if the OS retains the TCP connection.
      if(now-ws.alive>22000||(!ws.player.room&&now-ws.created>12000))ws.terminate()
    }
    for(const room of rooms.values()){
      if(now-room.changed>(room.phase==='playing'?5:30)*60000)
        removeRoom(room,'房间长时间没有进展，已自动关闭')
    }
    for(const [ip,b] of traffic)if(now-b.since>60000)traffic.delete(ip)
  },3000)
  timer.unref()
  function close(){
    clearInterval(timer)
    for(const ws of wss.clients)ws.terminate()
    wss.close()
    server.closeAllConnections()
    return new Promise(resolve=>server.close(resolve))
  }
  return {server,close}
}

function run(){
  const host=process.env.HOST||'0.0.0.0',port=Number(process.env.PORT||5196)
  if(!Number.isInteger(port)||port<1||port>65535)throw new Error('端口号无效')
  const origins=(process.env.ROOM_ORIGINS||'').split(',').map(s=>s.trim()).filter(Boolean)
  const relay=createRelay({origins})
  let bonjour
  const announce=!['localhost','127.0.0.1','::1'].includes(host)
  relay.server.once('error',e=>{
    console.error(e.code==='EADDRINUSE'?'联机端口已占用，请检查已有服务或更改 PORT。':'启动联机服务失败，错误码 '+e.code)
    process.exitCode=1
  })
  relay.server.listen(port,host,()=>{
    const addresses=host==='0.0.0.0'||host==='::'
      ? Object.values(networkInterfaces()).flat().filter(a=>!a.internal&&a.family==='IPv4').map(a=>a.address)
      : [host]
    console.log('BEATSHIFT · 2–4 人联机\n同一网络的设备可用以下地址打开游戏')
    for(const address of new Set(addresses)){
      const label=address.includes(':')?'['+address+']':address
      console.log('  http://'+label+':'+port+'/')
    }
    console.log('请保持此窗口开启，按 Control + C 停止服务。')
    if(announce&&process.platform==='darwin'&&process.env.BONJOUR!=='0'){
      bonjour=spawn('/usr/bin/dns-sd',['-R','BeatShift','_beatshift._tcp','local',String(port)],{stdio:'ignore'})
      bonjour.on('error',()=>console.warn('自动发现不可用，请手动填写联机地址。'))
    }
    if(process.env.BEATSHIFT_OPEN==='1'&&process.platform==='darwin'){
      const open=spawn('/usr/bin/open',['http://127.0.0.1:'+port+'/'],{stdio:'ignore'})
      open.on('error',()=>console.warn('请在浏览器输入联机地址。'))
    }
  })
  async function shut(){
    bonjour?.kill()
    await relay.close()
  }
  for(const signal of ['SIGINT','SIGTERM','SIGHUP'])process.once(signal,shut)
  process.once('exit',()=>{if(bonjour?.exitCode===null)bonjour.kill()})
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)run()
