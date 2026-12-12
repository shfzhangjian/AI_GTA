// BeatShift relay v1. Only timing, room metadata and short numeric snapshots cross
// the socket. A player choosing their own music must have the same song locally.
const DEFAULT_PORT=5196
const clock=()=>performance.timeOrigin+performance.now()
const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x)
const integer=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b
const finite=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b
const codeRE=/^[1-9]\d{5}$/
const idRE=/^[\da-f]{12}$/
const labels=/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069<>]/g
function cleanText(s,n){
  if(typeof s!=='string')return ''
  return Array.from(s.replace(labels,'').trim()).slice(0,n).join('')
}
export function roomURL(raw=''){
  const location=globalThis.location
  const automatic=!String(raw??'').trim()
  let text=automatic?(/^https?:$/.test(location?.protocol)?location.origin:'127.0.0.1:5196'):String(raw).trim()
  const qualified=/^[a-z]+:\/\//i.test(text)
  if(!qualified)text=(location?.protocol==='https:'?'wss://':'ws://')+text
  let u
  try{u=new URL(text)}catch{throw new Error('请输入正确的联机地址')}
  if(!['http:','https:','ws:','wss:'].includes(u.protocol)||!u.hostname||u.username||u.password)
    throw new Error('联机地址只支持 HTTP、HTTPS、WS 或 WSS')
  u.protocol=['https:','wss:'].includes(u.protocol)?'wss:':'ws:'
  if(!qualified&&!u.port&&!/:\d+($|\/)/.test(text)&&u.protocol==='ws:')u.port=String(DEFAULT_PORT)
  const path=u.pathname.replace(/\/BeatShift\.html$/i,'').replace(/\/+$/,'')
  u.pathname=path.endsWith('/room')?path:path+'/room'
  u.hash='';u.search=''
  return u.href
}

// Also used by server/index.mjs to avoid trusting incoming objects.
export function roomConfig(raw){
  if(!object(raw)||!['classic','run','skate','street'].includes(raw.kind)||
    !integer(raw.track,0,3)||!integer(raw.level,0,2))return null
  const config={kind:raw.kind,track:raw.track,level:raw.level}
  if(raw.track===3){
    const c=raw.custom
    if(!object(c)||typeof c.id!=='string'||!/^[\da-f]{16}$/.test(c.id)||
       !finite(c.bpm,70,180)||!finite(c.offset,0,600)||typeof c.title!=='string'||
       c.title.length>36||typeof c.grid!=='string'||!/^[\da-f]{256}$/.test(c.grid))return null
    config.custom={id:c.id,bpm:c.bpm,offset:c.offset,title:cleanText(c.title,36)||'自选音乐',grid:c.grid}
  }
  return config
}
const stateFields=new Set('score combo best distance lean x jump duck boost hit speed t lane seq duration hue miss accuracy'.split(' '))
export function roomData(raw){
  if(!object(raw)||!finite(raw.score,0,9999999))return null
  const result={}
  for(const [key,v] of Object.entries(raw)){
    if(v===undefined)continue
    if(key==='seq'&&Number.isSafeInteger(v)&&v>=0){result[key]=v;continue}
    if(key==='done'&&typeof v==='boolean'){result.done=v;continue}
    if(!stateFields.has(key)||!finite(v,-1e9,1e9))return null
    if(key==='lane'&&!integer(v,-1,3))return null
    result[key]=v
  }
  return result
}
function validateRoom(r){
  if(!object(r)||!codeRE.test(r.code)||!['lobby','playing','results'].includes(r.phase)||
    !integer(r.round,0,1e9)||!Array.isArray(r.players)||!integer(r.players.length,1,4))return null
  const config=roomConfig(r.config)
  if(!config)return null
  const players=[]
  for(const p of r.players){
    if(!object(p)||!idRE.test(p.id)||players.some(other=>other.id===p.id))return null
    const result=p.done?roomData(p.result):null
    if(p.done&&!result)return null
    players.push({id:p.id,hero:integer(p.hero,0,3)?p.hero:0,name:cleanText(p.name,12)||'玩家',ready:!!p.ready,done:!!p.done,result})
  }
  if(!players.some(p=>p.id===r.host))return null
  return {code:r.code,host:r.host,config,phase:r.phase,round:r.round,players}
}

export class Rooms{
  constructor({onEvent=()=>{},WebSocket=globalThis.WebSocket,timeout=10000}={}){
    this.onEvent=onEvent
    this.Socket=WebSocket
    this.timeout=timeout
    this.id=null
    this.room=null
    this._socket=null
    this._offset=0
  }
  now(){return clock()+this._offset}
  async create(url,name,config,hero=0){
    const checked=roomConfig(config)
    if(!checked)throw new Error('歌曲或玩法设置不正确，请重新选择')
    return this._connect(url,{type:'create',hero,name:cleanText(name,12),config:checked})
  }
  async join(url,name,code,hero=0){
    code=String(code).trim()
    if(!codeRE.test(code))throw new Error('请输入六位房间号')
    return this._connect(url,{type:'join',hero,name:cleanText(name,12),code})
  }
  _connect(url,request){
    const endpoint=roomURL(url)
    this.leave()
    this._offset=0
    const failure='连接失败，请检查地址、局域网权限和联机服务'
    return new Promise((resolve,reject)=>{
      let ws
      try{ws=new this.Socket(endpoint)}catch{return reject(new Error(failure))}
      this._socket=ws
      const waiting=new Map(), samples=[]
      let pingId=0,lastPong=clock(),opened=false
      this._deadline=setTimeout(()=>this._disconnect('连接超时，请确认联机服务已启动'),this.timeout)
      this._reject=reject
      const active=()=>this._socket===ws
      const ping=()=>{
        if(!active())return
        if(clock()-lastPong>16500)return this._disconnect('联机超时，请重新加入房间')
        waiting.set(++pingId,clock())
        this._send({type:'ping',id:pingId})
      }
      ws.onopen=()=>{
        if(!active()||opened)return
        opened=true
        this._heartbeat=setInterval(ping,4000)
        ping()
        this._send({...request,v:1})
      }
      ws.onmessage=event=>{
        if(!active())return
        let m
        try{m=JSON.parse(event.data)}catch{return this._disconnect('联机服务响应无效')}
        if(!object(m))return
        if(m.type==='pong'){
          const sent=waiting.get(m.id)
          if(sent===undefined||!Number.isFinite(m.time))return
          waiting.delete(m.id)
          lastPong=clock()
          // Prefer the lowest RTT in a moving window to reduce queueing error.
          samples.push({rtt:lastPong-sent,offset:m.time-(sent+lastPong)/2})
          if(samples.length>8)samples.shift()
          this._offset=samples.reduce((a,b)=>a.rtt<b.rtt?a:b).offset
        }else if(m.type==='room'){
          const room=validateRoom(m.room)
          if(!room||!room.players.some(p=>p.id===(this.id||m.you)))
            return this._disconnect('房间信息错误，请更新游戏或服务')
          this.room=room
          if(!this.id){
            this.id=m.you
            clearTimeout(this._deadline)
            this._reject=null
            resolve(room)
          }
          if(room.phase==='lobby')this._finished=false
          this.onEvent({type:'room',room})
        }else if(m.type==='start'&&this.room?.phase==='playing'&&this.room.round===m.round&&Number.isFinite(m.at)){
          this.onEvent({type:'start',room:this.room,at:m.at})
        }else if((m.type==='state'||m.type==='finish')&&this.room&&m.round===this.room.round){
          const data=roomData(m.data)
          if(data&&this.room.players.some(p=>p.id===m.id))this.onEvent({type:m.type,id:m.id,data})
        }else if(m.type==='error'||m.type==='close'){
          const message=cleanText(m.message,100)||failure
          if(!this.id||m.type==='close')return this._disconnect(message)
          this.onEvent({type:'error',message})
        }
      }
      ws.onerror=()=>{if(active())this._disconnect(failure)}
      ws.onclose=()=>{if(active())this._disconnect(this.id?'与联机服务的连接已断开':failure)}
    })
  }
  _send(packet){
    const ws=this._socket
    if(ws?.readyState!==1)return false
    try{ws.send(JSON.stringify(packet));return true}
    catch{this._disconnect('联机发送失败，连接已断开');return false}
  }
  _disconnect(message,notify=true){
    const ws=this._socket
    if(!ws)return
    const reject=this._reject
    this._reject=null;this._socket=null;this.room=null;this.id=null
    clearInterval(this._heartbeat);clearTimeout(this._deadline)
    try{ws.close()}catch{}
    if(reject)reject(new Error(message))
    else if(notify)this.onEvent({type:'close',message})
  }
  leave(){this._disconnect('已取消联机',false)}
  ready(value=true){return this._send({type:'ready',value:!!value})}
  start(){return this._send({type:'start'})}
  rematch(){return this._send({type:'rematch'})}
  state(data){
    if(this._finished||this.room?.phase!=='playing'||this._socket?.bufferedAmount>8192)return false
    const clean=roomData(data)
    if(!clean)return false
    return this._send({type:'state',round:this.room.round,data:clean})
  }
  finish(data){
    if(this._finished||this.room?.phase!=='playing')return false
    const clean=roomData(data)
    if(!clean)return false
    this._finished=this._send({type:'finish',round:this.room.round,data:{...clean,done:true}})
    return this._finished
  }
}
