export class Room {
  constructor(onMessage) {this.onMessage=onMessage;this.socket=null;this.pending=null;}
  connect(message) {
    if(!['http:','https:'].includes(location.protocol)){
      this.onMessage({kind:'error',message:'请通过游戏服务器打开此页以使用多人对战。'});
      return;
    }
    if(this.socket?.readyState===WebSocket.OPEN){this.send(message);return;}
    this.pending=message;
    if(this.socket?.readyState===WebSocket.CONNECTING)return;
    const scheme=location.protocol==='https:'?'wss:':'ws:';
    const ws=new WebSocket(scheme+'//'+location.host+'/earth-room');
    this.socket=ws;
    ws.addEventListener('open',()=>{if(this.pending)this.send(this.pending);this.pending=null;});
    ws.addEventListener('message',e=>{try{this.onMessage(JSON.parse(e.data));}catch(error){console.error(error);}});
    ws.addEventListener('close',()=>{
      if(this.socket===ws){
        this.socket=null;
        this.onMessage({kind:'disconnected',message:'多人连接已断开。'});
      }
    });
  }
  send(message) {
    if(this.socket?.readyState===WebSocket.OPEN)this.socket.send(JSON.stringify(message));
  }
  leave(){this.pending=null;this.send({kind:'leave'});}
}
