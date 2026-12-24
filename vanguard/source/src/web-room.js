// A star of reliable, ordered WebRTC data channels. PeerJS Cloud brokers
// connections only. The host steps the same Room as the standalone LAN server.
import {Peer} from 'peerjs'
import {deflateSync,inflateSync,strToU8,strFromU8} from 'fflate'
import {Room} from './room.js'

const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const randomCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>alphabet[n%32]).join('')
const owner='local'
const failure='未能建立直连，请检查房间码和网络，或让双方接入同一 Wi-Fi 后重试'
const unavailable='联机服务暂时无法连接，请检查网络后重试'
const pack=m=>deflateSync(strToU8(JSON.stringify(m)),{level:1}).buffer
const unpack=(data,buffer)=>{
  if(!(data instanceof ArrayBuffer)||data.byteLength>524288)throw Error('数据包无效')
  const raw=inflateSync(new Uint8Array(data),{out:buffer})
  return JSON.parse(strFromU8(raw))
}
// Publish a rendezvous ID rather than the invitation itself. Only a peer
// presenting the original code over the data channel can take a seat.
async function rendezvous(code){
  const hash=await crypto.subtle.digest('SHA-256',strToU8('VANGUARD/6/'+code))
  return 'vanguard6-'+Array.from(new Uint8Array(hash,0,16),b=>b.toString(16).padStart(2,'0')).join('')
}

export class BrowserRoom{
  constructor(receive){
    this.receive=receive
    this.channels=new Map()
    this.serial=0
  }
  status(reason){this.receive({type:'notice',reason})}
  fail(reason){if(!this.closed)this.receive({type:this.token?'end':'error',reason})}
  async connect(message){
    if(!window.RTCPeerConnection||!window.crypto?.subtle)return this.fail('当前浏览器不支持网页联机，请在系统浏览器中打开')
    this.message=message
    this.host=message.type==='create'
    this.code=this.host?randomCode():message.code
    this.status(this.host?'正在创建网页房间…':'正在寻找房主…')
    this.timeout=setTimeout(()=>this.fail(this.host?unavailable:failure),26000)
    try{
      this.roomId=await rendezvous(this.code)
      if(this.closed)return
      const peer=this.peer=new Peer(this.host?this.roomId:'vg-guest-'+randomCode(),{secure:true,debug:0})
      peer.on('open',()=>{
        if(this.closed)return
        if(this.host){
          if(!this.room)this.create()
          else this.status('联机服务已恢复')
        }else if(!this.conn)this.dial()
      })
      peer.on('connection',c=>{
        if(!this.host||!this.room||this.closed||this.channels.size>=10)return c.close()
        this.admit(c)
      })
      peer.on('call',call=>call.close())
      peer.on('disconnected',()=>this.reconnect())
      peer.on('error',e=>{
        if(this.closed)return
        if(!this.host&&e.type==='peer-unavailable'){
          if(!this.token)return this.fail('未找到房主，请确认房间码正确且房主仍在线')
          this.redial()
        }else if(e.type==='unavailable-id')this.fail('房间标识被占用，请重新创建房间')
        else if(!this.peer.open&&!this.token)this.fail(unavailable)
        else if(!this.peer.open)this.reconnect()
      })
      this.watch=setInterval(()=>this.health(),3000)
    }catch{this.fail(unavailable)}
  }
  reconnect(){
    if(this.closed||this.signalTimer)return
    if(this.host)this.status('联机服务重连中，已建立的连接仍可继续')
    this.signalTimer=setTimeout(()=>{
      this.signalTimer=null
      if(this.closed||this.peer.open)return
      try{this.peer.reconnect()}catch{this.reconnect()}
    },2500)
  }
  health(){
    const now=Date.now()
    if(!this.peer.open&&this.peer.disconnected)this.reconnect()
    if(this.host){
      for(const [id,c] of this.channels){
        if(now-c.last>18000)this.drop(id)
        else if(c.open)c.send('ping')
      }
    }else if(this.lost&&now-this.lost>45000)this.fail('连接已超时，请重新加入房间')
    else if(this.conn?.open&&now-this.conn.last>18000)this.redial()
  }
  create(){
    const room=this.room=new Room(this.code,this.message)
    room.send=(id,m)=>{
      if(id===owner){
        if(m.type==='seat'){this.token=m.token;clearTimeout(this.timeout)}
        // Avoid input handlers being re-entered while processing a command.
        queueMicrotask(()=>{if(!this.closed)this.receive(m)})
        return
      }
      const c=this.channels.get(id)
      if(!c?.open)return
      if(m.type==='tick'&&m.state.winner==null&&c.dataChannel?.bufferedAmount>96000)return
      // Encode a broadcast once even when three devices are following.
      if(m!==this.prev){this.prev=m;this.encoded=pack(m)}
      c.send(this.encoded)
    }
    const error=room.join(owner,this.message)
    if(error)return this.fail(error)
    this.clock=setInterval(()=>{if(!room.closed)room.tick()},50)
  }
  drop(id){
    const c=this.channels.get(id)
    if(!c)return
    this.channels.delete(id)
    this.room.drop(id)
    c.close()
  }
  admit(c){
    const id='client-'+(++this.serial)
    this.channels.set(id,c)
    let seated=false,credit=75
    c.last=Date.now()
    c.on('error',()=>this.drop(id))
    c.on('close',()=>this.drop(id))
    c.on('data',raw=>{
      if(this.closed||!this.channels.has(id))return
      const now=Date.now()
      credit=Math.min(75,credit+(now-c.last)*.045)
      c.last=now
      if(typeof raw!=='string'||raw.length>16384||--credit<0)return this.drop(id)
      if(raw==='pong')return
      try{
        const m=JSON.parse(raw)
        if(!seated){
          if(!['join','resume'].includes(m?.type)||m.code!==this.code)return this.drop(id)
          const reason=this.room.join(id,m)
          if(reason){
            c.send(pack({type:'error',reason}))
            setTimeout(()=>this.drop(id),500)
          }else seated=true
        }else if(['switch','swap','launch','command','leave'].includes(m?.type)){
          this.room.handle(id,m)
          if(m.type==='leave')this.drop(id)
        }
      }catch{this.drop(id)}
    })
  }
  dial(){
    if(this.closed||this.conn||!this.peer.open)return
    this.status(this.token?'正在恢复战局…':'正在连接房主…')
    const c=this.conn=this.peer.connect(this.roomId,{reliable:true})
    if(!c)return this.redial()
    c.last=Date.now()
    c.on('open',()=>{
      if(this.closed||this.conn!==c)return c.close()
      c.last=Date.now()
      c.send(JSON.stringify(this.token?{type:'resume',code:this.code,token:this.token}:this.message))
    })
    c.on('data',raw=>{
      if(this.closed||this.conn!==c)return
      c.last=Date.now()
      if(raw==='ping'){c.send('pong');return}
      let m
      try{m=unpack(raw,this.raw??=new Uint8Array(1048576))}catch{return this.fail('战局数据异常，请刷新后重试')}
      if(m.type==='error'&&this.lost){
        if(m.reason==='无法恢复连接')return this.redial()
        return this.fail(m.reason)
      }
      if(m.type==='seat'){
        this.token=m.token;this.lost=0
        clearTimeout(this.timeout)
      }
      this.receive(m)
    })
    for(const event of ['error','close'])c.on(event,()=>{
      if(!this.closed&&this.conn===c)this.redial()
    })
  }
  redial(){
    if(this.closed||this.retry)return
    const c=this.conn;this.conn=null;c?.close()
    if(this.token&&!this.lost){
      this.lost=Date.now()
      this.receive({type:'retry'})
    }
    this.retry=setTimeout(()=>{
      this.retry=null
      if(this.peer.open)this.dial()
      else this.reconnect()
    },1400)
  }
  send(msg){
    if(this.closed)return
    if(this.room)this.room.handle(owner,msg)
    else if(this.conn?.open&&!this.lost)this.conn.send(JSON.stringify(msg))
  }
  close(){
    this.closed=true
    clearInterval(this.clock);clearInterval(this.watch)
    for(const timer of [this.timeout,this.retry,this.signalTimer])clearTimeout(timer)
    // Give an ordered leave/end notification time to drain before closing.
    setTimeout(()=>{this.peer?.destroy();this.channels.clear()},250)
  }
}
