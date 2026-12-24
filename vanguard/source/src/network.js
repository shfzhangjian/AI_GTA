import {BrowserRoom} from './web-room.js'

// Private HTTP servers use /battle. A public HTTPS host can serve the same
// HTML without installing a signalling or simulation service of its own.
export const pages=location.protocol==='https:'
export const hosted=location.protocol==='http:'
export const validCode=code=>(pages?/^[A-Z0-9]{16}$/:/^\d{6}$/).test(code)

export class Session {
  constructor(receive){this.receive=receive;this.intentional=false}
  connect(message){
    this.message=message
    this.mode=message.mode
    if(pages){
      this.web=new BrowserRoom(m=>this.accept(m))
      this.web.connect(message)
    }else this.dial(message)
  }
  accept(m){
    if(this.intentional)return
    if(m.type==='seat'){
      this.code=m.code;this.token=m.token;this.team=m.team;this.id=m.id??m.team
      this.lost=0
    }
    if(m.players)this.players=m.players
    if(m.mode)this.mode=m.mode
    if(m.type==='end'||(m.type==='error'&&!this.token))this.close(false)
    this.receive(m)
  }
  dial(message){
    const s=this.ws=new WebSocket('ws://'+location.host+'/battle')
    s.onopen=()=>s.send(JSON.stringify(message))
    s.onmessage=ev=>{
      if(this.ws!==s||this.intentional)return
      const m=JSON.parse(ev.data)
      if(m.type==='error'&&message.type==='resume'){
        if(m.reason==='房间不存在或已结束')this.accept({type:'end',reason:m.reason})
        else s.close()
        return
      }
      this.accept(m)
    }
    s.onclose=()=>{
      if(this.ws!==s||this.intentional)return
      if(!this.token)return this.accept({type:'error',reason:'无法连接房主，请检查联机服务是否已开启'})
      if(!this.lost)this.lost=Date.now()
      if(Date.now()-this.lost>45000)return this.accept({type:'end',reason:'连接已超时'})
      this.receive({type:'retry'})
      this.retry=setTimeout(()=>this.dial({type:'resume',code:this.code,token:this.token}),1100)
    }
  }
  send(cmd){this.action({type:'command',cmd})}
  action(msg){
    if(this.intentional)return
    if(this.web)this.web.send(msg)
    else if(this.ws?.readyState===WebSocket.OPEN)this.ws.send(JSON.stringify(msg))
  }
  close(notify=true){
    if(this.intentional)return
    if(notify)this.action({type:'leave'})
    this.intentional=true;clearTimeout(this.retry)
    this.web?.close()
    this.ws?.close()
  }
}
