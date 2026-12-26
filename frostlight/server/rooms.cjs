'use strict'
const {randomInt,randomUUID}=require('node:crypto')
const {WebSocket}=require('ws')

const LIMIT=4
const slots=Array.from({length:LIMIT},(_,i)=>i)
const validId=(value,limit)=>Number.isInteger(value)&&value>=0&&value<limit
const person=({id,name})=>({id,name})

function send(peer,packet){
  const socket=peer.socket
  if(socket.readyState!==WebSocket.OPEN)return
  // Drop stale movement samples when a receiver is behind. Never grow an
  // unlimited queue for slow or disconnected peers.
  if(socket.bufferedAmount>524288){socket.terminate();return}
  if(packet.type==='state'&&socket.bufferedAmount>32768)return
  socket.send(JSON.stringify(packet))
}
const reject=(peer,message)=>send(peer,{type:'error',message})
function broadcast(room){
  const packet={
    type:'room',code:room.code,epoch:room.epoch,host:room.host,
    members:[...room.members.values()].map(person).sort((a,b)=>a.id-b.id),
    race:room.race,flakes:[...room.flakes],now:Date.now()
  }
  for(const peer of room.members.values())send(peer,packet)
}

function resetRace(room){
  room.race=null
  room.contestants.clear()
}

// A contestant belongs to a connection, not to a reusable slot. On a
// disconnect the room retains that player's original result and name.
function complete(room,peer,score){
  if(!room.contestants.delete(peer))return false
  room.race.results.push({...person(peer),score})
  if(!room.contestants.size)room.race.phase='done'
  return true
}
function withdraw(room,peer){
  const race=room.race
  if(!race||!room.contestants.has(peer))return false
  if(race.phase==='running')return complete(room,peer,null)
  room.contestants.delete(peer)
  race.ready=race.ready.filter(id=>id!==peer.id)
  if(!race.ready.length)resetRace(room)
  else if(peer.id===race.leader)race.leader=race.ready[0]
  return true
}

function contest(room,peer,msg){
  const race=room.race
  const id=peer.id
  if(msg.type==='invite'){
    if(race&&race.phase!=='done')return reject(peer,'房间已有活动，请先完成或取消。')
    if(!validId(msg.game,8))return reject(peer,'没有这个项目。')
    resetRace(room)
    room.race={key:randomUUID(),game:msg.game,leader:id,phase:'invite',ready:[id],start:0,results:[]}
    room.contestants.add(peer)
  }else{
    if(!race||race.key!==msg.key)return reject(peer,'活动已结束或已更换。')
    const leader=race.leader===id
    switch(msg.type){
      case 'cancel':
        if(!leader&&id!==room.host)return reject(peer,'只有发起人和房主能取消活动。')
        resetRace(room)
        break
      case 'ready':
        if(race.phase!=='invite')return reject(peer,'本轮报名已结束。')
        if(room.contestants.has(peer))return
        room.contestants.add(peer)
        race.ready.push(id)
        break
      case 'withdraw':
        if(!withdraw(room,peer))return
        break
      case 'start':
        if(!leader)return reject(peer,'请等待发起人开始。')
        if(race.phase!=='invite')return reject(peer,'本轮已开始。')
        if(room.contestants.size<2)return reject(peer,'至少需要两位玩家参加。')
        race.phase='running'
        race.start=Date.now()+4000
        break
      case 'finish':
        if(race.phase!=='running'||race.start>Date.now())return reject(peer,'当前无法结算。')
        if(!Number.isFinite(msg.score)||msg.score<0||msg.score>10000)return reject(peer,'成绩超出有效范围。')
        if(!complete(room,peer,msg.score))return reject(peer,'未参赛或已经结算。')
        break
      default:return reject(peer,'无法识别该指令。')
    }
  }
  broadcast(room)
}

function join(rooms,peer,msg){
  if(peer.room)return reject(peer,'你已经在房间中。')
  if(typeof msg.name!=='string')return reject(peer,'请输入玩家昵称。')
  const name=Array.from(msg.name.normalize('NFC').replace(/[\p{Cc}\p{Cf}<>"'&`]/gu,'').trim()).slice(0,12).join('')
  if(!name)return reject(peer,'请输入有效的昵称。')
  let room
  if(msg.type==='create'){
    if(rooms.size>=64)return reject(peer,'房间已达上限，请稍后再试。')
    let code
    do{code=String(randomInt(100000,1000000))}while(rooms.has(code))
    room={code,epoch:Date.now(),host:0,members:new Map(),race:null,contestants:new Set(),flakes:new Set()}
    rooms.set(code,room)
  }else{
    room=rooms.get(msg.code)
    if(!room)return reject(peer,'房间不存在，请检查房间号和服务器地址。')
    if(room.members.size>=LIMIT)return reject(peer,'房间已满，最多可加入 4 人。')
  }
  const id=slots.find(i=>!room.members.has(i))
  Object.assign(peer,{room,id,name,state:null})
  room.members.set(id,peer)
  send(peer,{type:'welcome',id,code:room.code,epoch:room.epoch,now:Date.now()})
  broadcast(room)
  for(const member of room.members.values()){
    if(member!==peer&&member.state)send(peer,{type:'state',id:member.id,state:member.state})
  }
}
function leave(rooms,peer){
  const room=peer.room
  if(!room)return
  peer.room=null
  room.members.delete(peer.id)
  if(room.members.size===0){
    rooms.delete(room.code)
    return
  }
  if(room.host===peer.id)room.host=room.members.keys().next().value
  withdraw(room,peer)
  // Transfer cancellation privileges if the leader disconnected mid-race.
  if(room.race?.leader===peer.id)room.race.leader=room.contestants.values().next().value?.id??room.host
  broadcast(room)
}

function execute(rooms,peer,msg){
  if(!msg||typeof msg.type!=='string')return reject(peer,'消息格式不正确。')
  if(msg.type==='ping'){
    if(Number.isFinite(msg.at))send(peer,{type:'pong',at:msg.at,now:Date.now()})
    return
  }
  if(msg.type==='create'||msg.type==='join')return join(rooms,peer,msg)
  if(msg.type==='leave')return leave(rooms,peer)
  const room=peer.room
  if(!room)return reject(peer,'请先创建或加入房间。')
  if(msg.type==='state'){
    const state=msg.state
    if(!Array.isArray(state)||!state.length||state.length>64||!state.every(Number.isFinite)){
      return reject(peer,'玩家位置数据无效。')
    }
    peer.state=state
    for(const other of room.members.values())if(peer!==other)send(other,{type:'state',id:peer.id,state})
    return
  }
  if(msg.type==='flake'){
    if(validId(msg.index,6)&&!room.flakes.has(msg.index)){
      room.flakes.add(msg.index)
      broadcast(room)
    }
    return
  }
  contest(room,peer,msg)
}

function installRooms(wss){
  const rooms=new Map()
  wss.on('connection',socket=>{
    const peer={socket,room:null}
    socket.alive=true
    socket.on('pong',()=>{socket.alive=true})
    socket.on('error',()=>socket.terminate())
    socket.on('close',()=>leave(rooms,peer))
    let last=performance.now(),tokens=180,commands=32
    socket.on('message',(data,binary)=>{
      if(binary)return socket.close(1003,'JSON text required')
      const now=performance.now(),seconds=(now-last)/1000
      last=now
      tokens=Math.min(180,tokens+120*seconds)-1
      commands=Math.min(32,commands+10*seconds)
      if(tokens<0)return socket.terminate()
      let msg
      try{msg=JSON.parse(data.toString())}catch{return reject(peer,'消息格式不正确。')}
      if(msg?.type!=='state'&&msg?.type!=='ping'&&--commands<0)return socket.terminate()
      execute(rooms,peer,msg)
    })
  })
  const heartbeat=setInterval(()=>{
    for(const client of wss.clients){
      if(!client.alive){client.terminate();continue}
      client.alive=false
      client.ping()
    }
  },8000)
  heartbeat.unref()
  wss.once('close',()=>clearInterval(heartbeat))
}

module.exports={installRooms}
