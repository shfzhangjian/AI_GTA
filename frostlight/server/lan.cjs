'use strict'
const os=require('node:os')
const fs=require('node:fs')
const path=require('node:path')
const http=require('node:http')
const {spawn}=require('node:child_process')
const {WebSocketServer}=require('ws')
const {installRooms}=require('./rooms.cjs')

const port=Number(process.env.FROSTLIGHT_PORT||38727)
if(!Number.isInteger(port)||port<1024||port>65535)throw Error('FROSTLIGHT_PORT 需要是 1024 至 65535 之间的整数。')
const local='127.0.0.1'
const privateIPv4=ip=>/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip)
const addresses=new Set()
for(const [name,entries] of Object.entries(os.networkInterfaces())){
  if(/vEthernet|virtualbox|VMware|Hyper-V|tailscale|zerotier|docker|WSL/i.test(name))continue
  for(const {address,family,internal} of entries){
    if(family==='IPv4'&&!internal&&privateIPv4(address))addresses.add(address)
  }
}
const urls=[]
const wss=new WebSocketServer({noServer:true,maxPayload:4096,perMessageDeflate:false})
installRooms(wss)
const game=path.join(__dirname,'冰雪大世界.html')
const addressURL=ip=>'http://'+ip+':'+port+'/'
function permitted(req){
  const {remoteAddress,localAddress}=req.socket
  const host=req.headers.host
  return (remoteAddress===local||privateIPv4(remoteAddress))&&
    (host===localAddress+':'+port||(localAddress===local&&host==='localhost:'+port))
}
function httpRequest(req,res){
  const pathname=req.url.split('?')[0]
  if(!permitted(req)||!['HEAD','GET'].includes(req.method)||!['/','/lan-info'].includes(pathname)){
    res.writeHead(404).end();return
  }
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Cross-Origin-Resource-Policy','same-origin')
  res.setHeader('X-Frame-Options','DENY')
  if(pathname==='/lan-info'){
    res.setHeader('Content-Type','application/json; charset=utf-8')
    res.end(JSON.stringify({urls,now:Date.now()}))
    return
  }
  // The HTML already contains its models and audio. Only this specific file is
  // served, with no directory listing, camera resources or write endpoints.
  const contents=fs.createReadStream(game)
  contents.on('error',()=>{
    if(!res.headersSent)res.writeHead(503)
    res.end()
  })
  contents.on('open',()=>{
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'})
    if(req.method==='HEAD'){contents.destroy();res.end()}
    else contents.pipe(res)
  })
  res.on('close',()=>contents.destroy())
}
function upgrade(req,socket,head){
  if(!permitted(req)||req.url!=='/socket'||req.headers.origin!=='http://'+req.headers.host||wss.clients.size>=128){
    socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n')
    return
  }
  socket.setNoDelay(true)
  wss.handleUpgrade(req,socket,head,peer=>wss.emit('connection',peer,req))
}
async function listen(ip){
  const server=http.createServer({headersTimeout:10000,requestTimeout:15000},httpRequest)
  server.maxConnections=150
  server.on('upgrade',upgrade)
  return new Promise((resolve,reject)=>{
    server.on('error',reject)
    server.listen({host:ip,port,exclusive:true},()=>resolve())
  })
}
async function launch(){
  if(!fs.existsSync(game))throw Error('请将局域网启动文件与冰雪大世界.html 放在同一文件夹。')
  await listen(local)
  for(const ip of addresses){
    try{
      await listen(ip)
      urls.push(addressURL(ip))
    }catch(error){
      console.warn('无法在 '+ip+' 上接收连接，'+error.message)
    }
  }
  const address=addressURL(local)+'?lan=1'
  console.log('极光湾  |  局域网联机\n本机进入  '+address)
  for(const url of urls)console.log('其他电脑  '+url)
  if(!urls.length)console.log('未检测到可用的局域网 IPv4 地址。请先连接家庭 Wi-Fi 或有线网络，然后重启。')
  console.log('请在游戏中创建房间，共享局域网地址和六位房间号。\n游玩期间请保留本窗口。关闭窗口将结束所有房间。')
  if(process.platform==='win32'&&!process.argv.includes('--test')){
    const browser=spawn('rundll32.exe',['url.dll,FileProtocolHandler',address],{stdio:'ignore',windowsHide:true})
    browser.on('error',()=>console.warn('请手动打开 '+address))
    browser.unref()
  }
}
launch().catch(e=>{
  console.error(e.code==='EADDRINUSE'?'端口 '+port+' 已在使用。若已启动，请打开 '+addressURL(local):e.message)
  process.exitCode=1
})
