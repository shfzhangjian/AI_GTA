(()=>{
class Formation {
 constructor(change,packet,error){
  this.change=change;this.packet=packet;this.error=error
  this.peers=new Map();this.room=null;this.ws=null
 }
 connect(){
  if(this.ws?.readyState===1){this.post({type:'list'});return}
  if(this.ws?.readyState===0)return
  const ws=this.ws=new WebSocket('ws://'+location.host+'/room')
  ws.onopen=()=>this.post({type:'list'})
  ws.onclose=()=>{
   if(this.ws!==ws)return
   this.disconnect();this.error('房间服务已断开，请检查主机连接')
  }
  ws.onmessage=({data})=>{
   const m=JSON.parse(data)
   if(m.type==='room'){
    const prev=this.room
    this.room=m
    for(let id of this.peers.keys())if(!m.people.some(p=>p.id===id))this.remove(id)
    if(m.me===m.owner)for(let p of m.people)if(p.id!==m.me&&!this.peers.has(p.id))this.open(p.id,true)
    this.change(m,prev)
   }else if(m.type==='list')this.change(m)
   else if(m.type==='error')this.error(m.msg,true)
   else if(m.type==='closed'){this.leave();this.error('房主已解散小队')}
   else if(m.type==='relay'&&this.room)this.packet(m.from,m.body)
   else if(m.type==='signal'&&this.room)this.signal(m.from,m.body)
  }
 }
 post(obj){if(this.ws?.readyState===1&&this.ws.bufferedAmount<400000)this.ws.send(JSON.stringify(obj))}
 remove(id){
  const p=this.peers.get(id);this.peers.delete(id)
  p?.pc.close()
 }
 leave(){
  for(const id of this.peers.keys())this.remove(id)
  if(this.room)this.post({type:'leave'})
  this.room=null
 }
 disconnect(){this.leave();this.ws?.close();this.ws=null}
 async open(id,offer){
  if(typeof RTCPeerConnection==='undefined')return
  try{
   const pc=new RTCPeerConnection({iceServers:[]})
   const peer={pc,queue:[]};this.peers.set(id,peer)
   const wire=dc=>{
    peer.dc=dc
    dc.onmessage=e=>{
     if(this.peers.get(id)!==peer)return
     try{this.packet(id,JSON.parse(e.data))}catch{}
    }
    dc.onerror=()=>dc.close()
   }
   pc.onicecandidate=e=>{if(e.candidate&&this.peers.has(id))this.post({type:'signal',to:id,body:{ice:e.candidate}})}
   pc.ondatachannel=e=>wire(e.channel)
   if(offer){
    wire(pc.createDataChannel('flight',{ordered:false,maxRetransmits:0}))
    await pc.setLocalDescription(await pc.createOffer())
    this.post({type:'signal',to:id,body:{desc:pc.localDescription}})
   }
  }catch{this.remove(id)}
 }
 async signal(id,body){
  if(!this.peers.has(id))await this.open(id,false)
  const peer=this.peers.get(id)
  if(!peer||!body)return
  const pc=peer.pc
  try{
   if(body.desc){
    await pc.setRemoteDescription(body.desc)
    if(body.desc.type==='offer'){
     await pc.setLocalDescription(await pc.createAnswer())
     this.post({type:'signal',to:id,body:{desc:pc.localDescription}})
    }
    for(const ice of peer.queue)await pc.addIceCandidate(ice)
    peer.queue=[]
   }else if(body.ice){
    if(pc.remoteDescription)await pc.addIceCandidate(body.ice)
    else peer.queue.push(body.ice)
   }
  }catch{this.remove(id)}
 }
 direct(id){
  const p=this.peers.get(id)
  return p?.dc?.readyState==='open'&&p.pc.connectionState==='connected'
 }
 send(id,data){
  if(this.direct(id)){
   const dc=this.peers.get(id).dc
   try{if(dc.bufferedAmount<150000){dc.send(JSON.stringify(data));return}}catch{}
  }
  this.post({type:'relay',to:id,body:data})
 }
}
Raid.Formation=Formation
})()
