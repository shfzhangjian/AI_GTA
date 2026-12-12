import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {randomInt} from 'node:crypto';
import {networkInterfaces} from 'node:os';
import {WebSocketServer,WebSocket} from 'ws';
import {STEP,newMatch,normalizeSite,command,tick,snapshot} from './simulation.js';

const filename=new URL('./dist/index.html',import.meta.url);
let page;
try{page=await readFile(filename);}catch{console.error('请先运行 npm run build');process.exit(1);}
const server=createServer((req,res)=>{
  if(!['GET','HEAD'].includes(req.method)||!['/','/index.html'].includes(req.url?.split('?')[0])){
    res.writeHead(404);res.end();return;
  }
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':page.length,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});
  res.end(req.method==='HEAD'?undefined:page);
});
const websocket=new WebSocketServer({noServer:true,maxPayload:15360,perMessageDeflate:false});
const rooms=new Map();
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const send=(socket,data)=>{if(socket.readyState===WebSocket.OPEN&&socket.bufferedAmount<500000)socket.send(JSON.stringify(data));};
function invitationHost(request){
  if(!['0.0.0.0','::'].includes(host)||!['127.0.0.1','::1','::ffff:127.0.0.1'].includes(request.socket.remoteAddress))return;
  const requested=String(request.headers.host||'');
  if(!/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(requested))return;
  const address=Object.values(networkInterfaces()).flat().find(info=>info.family==='IPv4'&&!info.internal&&!info.address.startsWith('169.254.'));
  return address&&address.address+':'+server.address().port;
}
server.on('upgrade',(req,socket,head)=>{
  if(req.url!=='/earth-room'||websocket.clients.size>=80){
    socket.destroy();return;
  }
  const origin=req.headers.origin;
  if(origin){
    try{if(new URL(origin).host!==req.headers.host){socket.destroy();return;}}
    catch{socket.destroy();return;}
  }
  websocket.handleUpgrade(req,socket,head,client=>websocket.emit('connection',client,req));
});
function notifyWaiting(room){
  for(const socket of room.sockets)send(socket,{kind:'waiting',code:room.code,site:room.site,count:room.sockets.length,lanHost:socket.lanHost});
}
function detach(socket){
  const room=socket.room;
  if(!room)return;
  socket.room=null;
  room.sockets=room.sockets.filter(member=>member!==socket);
  if(room.match||room.sockets.length===0){
    rooms.delete(room.code);
    for(const other of room.sockets){other.room=null;send(other,{kind:'closed'});}
  }else notifyWaiting(room);
}
function codeForRoom(){
  let code;
  do {code=Array.from({length:5},()=>alphabet[randomInt(alphabet.length)]).join('');} while(rooms.has(code));
  return code;
}
websocket.on('connection',(socket,request)=>{
  socket.lanHost=invitationHost(request);
  socket.alive=true;socket.on('pong',()=>{socket.alive=true;});
  socket.on('error',()=>detach(socket));
  socket.on('close',()=>detach(socket));
  let allowance=35,last=Date.now();
  socket.on('message',raw=>{
    const now=Date.now();
    allowance=Math.min(35,allowance+(now-last)*.035);last=now;
    if(allowance<1)return;
    allowance--;
    let data;
    try{data=JSON.parse(raw);}catch{return;}
    if(!data||typeof data!=='object')return;
    if(data.kind==='create'){
      if(socket.room||rooms.size>=32){send(socket,{kind:'error',message:'当前无法再创建房间'});return;}
      const code=codeForRoom(),site=normalizeSite(data.site);
      const room={code,site,sockets:[socket],created:Date.now(),match:null};
      rooms.set(code,room);socket.room=room;notifyWaiting(room);
    }else if(data.kind==='join'){
      if(socket.room)return;
      const room=rooms.get(String(data.code||'').toUpperCase().trim());
      if(!room||room.sockets.length!==1||room.match){send(socket,{kind:'error',message:'房间不存在、已满或正在对战'});return;}
      socket.room=room;room.sockets.push(socket);
      room.match=newMatch(room.site,true);
      for(const [team,member] of room.sockets.entries())send(member,{
        kind:'start',code:room.code,site:room.site,team,state:snapshot(room.match,team)
      });
    }else if(data.kind==='leave')detach(socket);
    else if(data.kind==='command'&&socket.room?.match){
      const room=socket.room,team=room.sockets.indexOf(socket);
      if(!command(room.match,team,data.command)&&data.command?.kind!=='pilot')send(socket,{kind:'rejected'});
    }
  });
});
setInterval(()=>{
  for(const room of rooms.values()){
    if(room.match){
      tick(room.match,STEP);
      for(const [team,member] of room.sockets.entries())send(member,{kind:'state',state:snapshot(room.match,team)});
    }else if(Date.now()-room.created>25*60_000){
      for(const member of [...room.sockets]){send(member,{kind:'error',message:'等待时间过长，房间已关闭'});detach(member);}
    }
  }
},STEP*1000).unref();
setInterval(()=>{
  for(const socket of websocket.clients){if(!socket.alive)socket.terminate();else{socket.alive=false;socket.ping();}}
},30_000).unref();
const port=Number(process.env.PORT||4177),host=process.env.HOST||'127.0.0.1';
server.listen(port,host,()=>console.log(`Earth Online http://${host}:${server.address().port}`));
