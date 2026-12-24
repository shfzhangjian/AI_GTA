// GitHub Pages serves the game but has no room service or WebSocket endpoint.
export const pages=/(^|\.)github\.io$/i.test(location.hostname)
export const hosted=/^https?:$/.test(location.protocol)&&!pages
export class Session {
  constructor(receive){this.receive=receive;this.intentional=false}
  connect(message){
    this.message=message
    const s=this.ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/battle')
    s.onopen=()=>s.send(JSON.stringify(message))
    s.onmessage=ev=>{
      if(this.ws!==s||this.intentional)return
      const m=JSON.parse(ev.data)
      if(m.type==='seat'){
        this.code=m.code;this.token=m.token;this.team=m.team
        this.lost=0
      }
      if(m.type==='end'||(m.type==='error'&&message.type==='resume'&&m.reason==='房间不存在或已结束')){
        this.intentional=true;s.close()
        this.receive({type:'end',reason:m.reason})
        return
      }
      if(m.type==='error'&&message.type==='resume'){s.close();return}
      if(m.type==='error'&&!this.token){this.close()}
      this.receive(m)
    }
    s.onclose=()=>{
      if(this.ws!==s||this.intentional)return
      if(!this.token){this.receive({type:'error',reason:'无法连接房主，请检查联机服务是否已开启'});return}
      if(!this.lost)this.lost=Date.now()
      if(Date.now()-this.lost>45000){this.receive({type:'end',reason:'连接已超时'});return}
      this.receive({type:'retry'})
      this.retry=setTimeout(()=>this.connect({type:'resume',code:this.code,token:this.token}),1100)
    }
  }
  send(cmd){
    if(this.ws?.readyState===WebSocket.OPEN)this.ws.send(JSON.stringify({type:'command',cmd}))
  }
  close(){
    this.intentional=true;clearTimeout(this.retry)
    if(this.ws?.readyState===WebSocket.OPEN)this.ws.send(JSON.stringify({type:'leave'}))
    this.ws?.close()
  }
}
