import http from 'node:http';
import { realpath, stat } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { pipeline } from 'node:stream';
import { join, extname, sep, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomInt } from 'node:crypto';
import { networkInterfaces } from 'node:os';
import { WebSocket, WebSocketServer } from 'ws';
import { Match, TICK, WEAPONS } from './src/sim.js';

export const VERSION='1.5';
const ROOT=fileURLToPath(new URL('./',import.meta.url));
const MIME={
  '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8',
  '.json':'application/json','.glb':'model/gltf-binary','.gltf':'model/gltf+json',
  '.bin':'application/octet-stream','.svg':'image/svg+xml','.png':'image/png',
  '.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.avif':'image/avif',
  '.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf','.otf':'font/otf',
  '.wav':'audio/wav','.mp3':'audio/mpeg','.ogg':'audio/ogg','.hdr':'application/octet-stream',
  '.ktx2':'image/ktx2','.wasm':'application/wasm'
};

function lanUrls(port) {
  return Object.values(networkInterfaces()).flat().filter(a=>a && !a.internal && a.family==='IPv4')
    .map(a=>'http://'+a.address+':'+port+'/');
}

async function serve(req,res) {
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Cross-Origin-Resource-Policy','same-origin');
  if (req.method!=='GET' && req.method!=='HEAD') return res.writeHead(405).end();
  let path;
  try { path=decodeURIComponent(new URL(req.url,'http://localhost').pathname); }
  catch {return res.writeHead(400).end();}
  if (path==='/api/lan') {
    return res.writeHead(200,{'Content-Type':MIME['.json'],'Cache-Control':'no-store'})
      .end(JSON.stringify({version:VERSION,urls:lanUrls(req.socket.localPort)}));
  }
  if (path==='/favicon.ico') return res.writeHead(204).end();
  if (path==='/') path='/index.html';
  const top=/^\/(?:index\.html|[\w-]+\.(?:js|css|svg))$/.test(path);
  const folder=path.split('/')[1];
  if (!top && !['src','vendor','assets'].includes(folder)) return res.writeHead(404).end();
  if (path.includes('..') || path.includes('\\') || path.includes('\0') || path.includes('/.')) return res.writeHead(404).end();
  const type=MIME[extname(path).toLowerCase()];
  if (!type) return res.writeHead(404).end();
  try {
    const file=await realpath(join(ROOT,path));
    if (top ? file!==join(ROOT,path) : !file.startsWith(join(ROOT,folder)+sep)) return res.writeHead(404).end();
    const info=await stat(file);
    if (!info.isFile()) return res.writeHead(404).end();
    const etag='"'+info.size+'-'+info.mtimeMs+'"';
    res.setHeader('ETag',etag);
    res.setHeader('Cache-Control','no-cache');
    if (req.headers['if-none-match']===etag) return res.writeHead(304).end();
    res.writeHead(200,{'Content-Type':type,'Content-Length':info.size});
    if (req.method==='HEAD') return res.end();
    pipeline(createReadStream(file),res,()=>{});
  } catch {res.writeHead(404).end();}
}

const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function createCode(rooms) {
  let code;
  do {code=Array.from({length:5},()=>alphabet[randomInt(alphabet.length)]).join('');}
  while (rooms.has(code));
  return code;
}

function send(socket,message) {
  if (socket.readyState===WebSocket.OPEN) socket.send(JSON.stringify(message));
}
function welcome(socket,room) {
  const match=room.match, id=room.clients.get(socket);
  const {yaw,pitch}=match.players.find(p=>p.id===id);
  send(socket,{type:'welcome',id,weaponCount:WEAPONS.length,code:room.code,map:match.map,difficulty:match.difficulty,yaw,pitch});
}
function waitingRoom(room) {
  const leader=room.clients.values().next().value;
  const players=room.match.players.filter(p=>!p.bot).map(({id,name,team,weapon,mods,role})=>({id,name,team,weapon,mods,role}));
  for(const [client,id] of room.clients) send(client,{type:'waiting',weaponCount:WEAPONS.length,code:room.code,leader,id,
    players,map:room.match.map,difficulty:room.match.difficulty});
}
function broadcast(room) {
  const data=JSON.stringify({type:'state',state:room.match.snapshot(),events:room.match.drainEvents()});
  for (const socket of room.clients.keys()) {
    if (socket.readyState!==WebSocket.OPEN) continue;
    if (socket.bufferedAmount>2_000_000) {socket.terminate();continue;}
    socket.send(data);
  }
}

export function createServer(makeMatch = options=>new Match(options), reserved=null) {
  const rooms=new Map();
  // Optional LAN invitation stays valid even if all phones go to sleep.
  if (reserved) {
    const code=reserved.code.toUpperCase();
    if (!/^[A-Z0-9]{5}$/.test(code)) throw new Error('固定房间码须为 5 位字母或数字');
    rooms.set(code,{match:makeMatch(reserved),code,waiting:true,clients:new Map(),reserved:true});
  }
  const server=http.createServer(serve);
  const wss=new WebSocketServer({server,path:'/ws',maxPayload:4096,perMessageDeflate:false,
    verifyClient:({origin,req})=>{
      if (!origin) return true;
      try {return new URL(origin).host===req.headers.host;} catch {return false;}
    }
  });
  const loop=setInterval(()=>{
    for (const room of rooms.values()) {
      if (room.waiting || room.match.ended) continue;
      room.match.step(TICK);
      broadcast(room);
    }
  },1000*TICK);
  const ping=setInterval(()=>{
    for (const socket of wss.clients) {
      if (!socket.alive) socket.terminate();
      else if (socket.readyState===WebSocket.OPEN) {socket.alive=false;socket.ping();}
    }
  },15000);
  server.on('close',()=>{clearInterval(loop);clearInterval(ping);wss.close();});
  wss.on('connection',socket=>{
    let room=null, id=null;
    socket.alive=true;
    socket.on('pong',()=>{socket.alive=true;});
    socket.on('error',()=>socket.terminate());
    function leave() {
      if (!room) return;
      room.clients.delete(socket);
      room.match.leave(id);
      if (room.clients.size===0) {
        if (room.reserved) {room.waiting=true;room.match.reset();}
        else rooms.delete(room.code);
      }
      else if (room.waiting) waitingRoom(room);
      else if (room.match.ended) broadcast(room);
      room=null;id=null;
    }
    socket.on('close',leave);
    const error=message=>send(socket,{type:'error',message});
    socket.on('message',raw=>{
      let data;
      try {data=JSON.parse(raw.toString());} catch {return error('无法读取请求');}
      if (!data || typeof data!=='object') return error('无法读取请求');
      if (data.type==='leave') return leave();
      if (data.type==='deploy') {
        if (!room?.waiting || id!==room.clients.values().next().value) return;
        room.waiting=false;
        room.match.reset();
        for (const client of room.clients.keys()) welcome(client,room);
        return broadcast(room);
      }
      if (room?.waiting) return;
      if (data.type==='input') return room?.match.input(id,data);
      if (data.type==='replay') {
        if (!room?.match.ended) return;
        room.match.reset();
        for (const client of room.clients.keys()) welcome(client,room);
        return broadcast(room);
      }
      if (room) return error('已经加入房间');
      if (data.type==='create') {
        if (rooms.size>=64) return error('房间数量已达上限');
        const code=createCode(rooms);
        room={match:makeMatch({map:data.map,difficulty:data.difficulty}),code,waiting:data.wait===true,clients:new Map()};
        rooms.set(code,room);
      } else if (data.type==='join') {
        const code=typeof data.code==='string'?data.code.trim().toUpperCase():'';
        room=rooms.get(code);
        if (!room) return error('找不到房间，请核对房间码和服务器地址');
        if (room.clients.size>=8) {room=null;return error('房间已满，最多容纳 8 人');}
      } else return error('未知请求');
      id=room.match.join(data.name,data.weapon,data.mods,data.role);
      room.clients.set(socket,id);
      if (room.waiting) return waitingRoom(room);
      welcome(socket,room);
      broadcast(room);
    });
  });
  return server;
}

if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const reserved=process.env.RIFT_ROOM?{code:process.env.RIFT_ROOM,map:Number(process.env.RIFT_MAP||0)}:null;
  const server=createServer(undefined,reserved);
  const port=Number(process.env.PORT||8790);
  server.on('error',e=>{console.error(e.message);process.exitCode=1;server.close();});
  server.listen(port,process.env.HOST||'0.0.0.0',()=>{
    const port=server.address().port;
    console.log('RIFTLINE  http://localhost:'+port+'/');
    for (const url of lanUrls(port)) console.log('LAN       '+url+(reserved?'?room='+reserved.code.toUpperCase():''));
  });
}
