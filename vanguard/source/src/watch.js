// A one-way WebRTC stream. It has no reference to a game, player session,
// command handler or model client. The only accepted upstream data is the
// original invite, once, after the dedicated data channel has opened.
import {Peer} from 'peerjs'
import {deflateSync,inflateSync,strToU8,strFromU8} from 'fflate'
import {HALF_W,HALF_H,MAX_MAP} from './maps.js'

const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const randomCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>alphabet[n%32]).join('')
const supported=()=>globalThis.RTCPeerConnection&&globalThis.crypto?.subtle
const unsupported='当前浏览器不支持网页观战，请使用支持 WebRTC 的浏览器打开安全链接'
const unavailable='无法连接观战服务，请检查网络后重试'
const lost='与房主的观战连接已断开，请重新加入'
const reasons={closed:'房主已结束观战',full:'观战席位已满，最多可同时容纳 6 人',invalid:'观战码无效，请核对后重试',readonly:'观战连接仅供接收战况'}
const pack=m=>deflateSync(strToU8(JSON.stringify(m)),{level:1}).buffer
async function address(code){
  const hash=await crypto.subtle.digest('SHA-256',strToU8('VANGUARD/6/WATCH/'+code))
  return 'vanguard6-watch-'+Array.from(new Uint8Array(hash,0,16),n=>n.toString(16).padStart(2,'0')).join('')
}

function mapConfig(config){
  const edits=[]
  if(config.mapId===5&&Array.isArray(config.edits)){
    for(const e of config.edits.slice(0,140)){
      if(e?.kind==='clear')edits.push({kind:'clear'})
      else if(['tree','rock','erase'].includes(e?.kind)&&Number.isInteger(e.x)&&Number.isInteger(e.z)&&
        Math.abs(e.x)<=HALF_W&&Math.abs(e.z)<=HALF_H)edits.push({kind:e.kind,x:e.x,z:e.z})
    }
  }
  return {
    mapId:Number.isInteger(config.mapId)&&config.mapId>=0&&config.mapId<=MAX_MAP?config.mapId:0,
    seed:Number.isInteger(config.seed)?config.seed:1,edits
  }
}
function labels(orders){
  const text=s=>typeof s==='string'?s.slice(0,256):''
  return {blue:text(orders?.blue),red:text(orders?.red)}
}
function scene(state){
  // A snapshot, never the live game object or application configuration.
  const {time,winner,players,entities,events,grenades,missiles,defense,quartet,urban}=state
  if(!Number.isFinite(time)||!Array.isArray(players)||!Array.isArray(entities)||entities.length>1024)throw Error('无效观战帧')
  const sides=players.map(({race,credits,income,pop,cap,kills,tech,delivered,trips,lastDelivery})=>({
    race,credits,income,pop,cap,kills,delivered,trips,lastDelivery,
    tech:tech&&{weapons:tech.weapons,armor:tech.armor,drive:tech.drive,economy:tech.economy}
  }))
  return {time,winner,players:sides,entities,events,grenades,missiles,defense,quartet,urban}
}
function finish(channel,reason){
  if(channel.open){
    try{channel.send(pack({type:'end',reason}))}catch{}
    setTimeout(()=>channel.close(),220)
  }else channel.close()
}

export class WatchHost {
  constructor(){
    this.viewers=new Map()
    this.pending=new Map()
    this.seq=0
    this.next=0
    this.closed=false
  }
  get count(){return this.viewers.size}
  async open(){
    if(!supported())throw Error(unsupported)
    if(this.opening||this.closed)throw Error('请新建观战房间')
    this.opening=true
    const code=randomCode()
    const id=await address(code)
    if(this.closed)throw Error(reasons.closed)
    return new Promise((resolve,reject)=>{
      this.reject=reject
      this.timeout=setTimeout(()=>this.close(unavailable),24000)
      try{
        const peer=this.peer=new Peer(id,{secure:true,debug:0})
        peer.on('open',()=>{
          if(this.closed)return
          clearTimeout(this.timeout)
          this.reject=null
          this.code=code
          resolve(code)
        })
        peer.on('connection',c=>this.admit(c))
        peer.on('call',call=>call.close())
        peer.on('error',e=>{
          if(this.reject)this.close(e.type==='unavailable-id'?'观战码冲突，请重试':unavailable)
        })
        peer.on('disconnected',()=>{
          if(this.closed)return
          clearTimeout(this.retry)
          this.retry=setTimeout(()=>{
            if(!this.closed&&peer.disconnected&&!peer.destroyed)try{peer.reconnect()}catch{}
          },1400)
        })
        peer.on('close',()=>this.close(unavailable))
      }catch{this.close(unavailable)}
    })
  }
  admit(c){
    if(this.closed||!this.code||this.pending.size>=12)return c.close()
    const remove=()=>{
      clearTimeout(this.pending.get(c))
      this.pending.delete(c)
      this.viewers.delete(c)
    }
    this.pending.set(c,setTimeout(()=>{remove();c.close()},9000))
    c.on('close',remove)
    c.on('error',()=>{remove();c.close()})
    c.on('data',raw=>{
      if(this.closed)return
      if(this.viewers.has(c)){
        remove()
        return finish(c,'readonly')
      }
      if(!this.pending.has(c))return
      remove()
      if(typeof raw!=='string'||raw!==this.code)return finish(c,'invalid')
      if(this.count>=6)return finish(c,'full')
      this.viewers.set(c,0)
      if(this.frame)this.sendFrame(c)
    })
  }
  sendFrame(c){
    const frame=this.frame,previous=this.viewers.get(c)
    if(previous===frame.seq)return
    if(!c.open){this.viewers.delete(c);return}
    const type=previous?'tick':'start'
    try{
      frame[type]??=pack({type,...(previous?{}:{config:frame.config}),state:frame.state,orders:frame.orders})
      c.send(frame[type])
      this.viewers.set(c,frame.seq)
    }catch{this.viewers.delete(c);c.close()}
  }
  publish(config,state,orders){
    if(this.closed)return
    const safe=mapConfig(config),key=JSON.stringify(safe),actions=labels(orders)
    // The UI also refreshes when paused. Do not re-play its last event list.
    if(this.frame?.key===key&&state===this.source&&state.time===this.frame.state.time&&state.winner===this.frame.state.winner&&
      this.frame.orders.blue===actions.blue&&this.frame.orders.red===actions.red)return
    this.source=state
    if(this.frame&&(this.frame.key!==key||state.time<this.frame.state.time)){
      for(const c of this.viewers.keys())this.viewers.set(c,0)
    }
    this.frame={seq:++this.seq,key,config:safe,state:scene(state),orders:actions}
    if(!this.count||this.timer)return
    const ms=this.next-performance.now()
    if(ms<=0)this.flush()
    else this.timer=setTimeout(()=>this.flush(),Math.ceil(ms))
  }
  flush(){
    this.timer=null
    if(this.closed||!this.frame)return
    this.next=performance.now()+100
    let retry=false
    for(const c of this.viewers.keys()){
      // No per-viewer backlog. A lagging spectator catches up from the latest frame.
      if(c.dataChannel?.bufferedAmount>128000&&this.frame.state.winner==null){retry=true;continue}
      this.sendFrame(c)
    }
    if(retry)this.timer=setTimeout(()=>this.flush(),100)
  }
  close(message=reasons.closed){
    if(this.closed)return
    clearTimeout(this.timeout);clearTimeout(this.retry);clearTimeout(this.timer)
    this.closed=true
    this.reject?.(Error(message))
    this.reject=null
    for(const [c,timer] of this.pending){clearTimeout(timer);c.close()}
    this.pending.clear()
    for(const c of this.viewers.keys()){
      if(this.frame?.state.winner!=null)this.sendFrame(c)
      finish(c,'closed')
    }
    this.viewers.clear()
    this.frame=this.source=this.code=null
    setTimeout(()=>this.peer?.destroy(),280)
  }
}

export class WatchGuest {
  constructor(receive){this.receive=receive;this.closed=false}
  connect(code){
    if(this.closed||this.started)return
    this.started=true
    this.dial(code).catch(()=>this.end(unavailable))
  }
  async dial(code){
    if(!supported())return this.end(unsupported)
    if(typeof code!=='string'||!/^[A-Z2-9]{16}$/.test(code))return this.end(reasons.invalid)
    const id=await address(code)
    if(this.closed)return
    this.timeout=setTimeout(()=>this.end('等待战况超时，请确认房主仍在线'),26000)
    const peer=this.peer=new Peer('vg-watch-'+randomCode(),{secure:true,debug:0})
    peer.on('connection',c=>c.close())
    peer.on('call',call=>call.close())
    peer.on('error',e=>{
      if(!this.conn?.open)this.end(e.type==='peer-unavailable'?'未找到观战房间，请核对观战码':unavailable)
    })
    peer.on('close',()=>this.end(lost))
    peer.on('open',()=>{
      if(this.closed||this.conn)return
      try{
        const c=this.conn=peer.connect(id,{reliable:true})
        c.on('open',()=>{if(!this.closed)c.send(code)})
        c.on('data',data=>this.read(data))
        c.on('error',()=>this.end(lost))
        c.on('close',()=>this.end(lost))
      }catch{this.end(unavailable)}
    })
  }
  read(data){
    if(this.closed)return
    let msg
    try{
      if(!(data instanceof ArrayBuffer)||data.byteLength>524288)throw Error()
      const bytes=inflateSync(new Uint8Array(data),{out:this.buffer??=new Uint8Array(1048576)})
      const m=JSON.parse(strFromU8(bytes))
      if(m.type==='end')return this.end(Object.hasOwn(reasons,m.reason)?reasons[m.reason]:lost)
      if(m.type!=='start'&&!(m.type==='tick'&&this.live))throw Error()
      msg={type:m.type,state:scene(m.state),orders:labels(m.orders)}
      if(m.type==='start')msg.config=mapConfig(m.config)
    }catch{return this.end('收到无效战况，请退出后重新加入')}
    clearTimeout(this.timeout)
    this.live=true
    this.receive(msg)
  }
  end(reason){
    if(this.closed)return
    this.close()
    this.receive({type:'end',reason})
  }
  close(){
    if(this.closed)return
    this.closed=true
    clearTimeout(this.timeout)
    this.conn?.close()
    this.peer?.destroy()
    this.buffer=null
  }
}
