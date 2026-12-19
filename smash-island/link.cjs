// Serving the desktop is loopback-only. A request from that page starts a
// temporary LAN listener on the selected private interface for this game.
const http=require('node:http'),https=require('node:https'),os=require('node:os')
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {WebSocketServer}=require('ws'),forge=require('node-forge'),qr=require('qrcode')
const token=()=>crypto.randomBytes(24).toString('hex')
const assets={'/':'index.html','/ar-pack.js':'ar-pack.js','/pad':'phone.html'}
function serve(req,res){
 const file=Object.hasOwn(assets,req.url)&&assets[req.url]
 if(req.method!=='GET'||!file)return res.writeHead(404).end()
 res.writeHead(200,{'Content-Type':file.endsWith('.js')?'application/javascript':'text/html;charset=utf-8','X-Content-Type-Options':'nosniff','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'})
 fs.createReadStream(path.join(__dirname,file)).pipe(res)
}
function certificate(ip){
 if(process.env.SMASH_TLS_CERT&&process.env.SMASH_TLS_KEY)return {
  cert:fs.readFileSync(process.env.SMASH_TLS_CERT),key:fs.readFileSync(process.env.SMASH_TLS_KEY)
 }
 const pki=forge.pki,keys=pki.rsa.generateKeyPair(2048),cert=pki.createCertificate()
 cert.publicKey=keys.publicKey;cert.serialNumber='01'+token().slice(0,28)
 cert.validity.notBefore=new Date(Date.now()-300000)
 cert.validity.notAfter=new Date(Date.now()+86400000)
 cert.setSubject([{name:'commonName',value:'Smash Island'}]);cert.setIssuer(cert.subject.attributes)
 cert.setExtensions([{name:'basicConstraints',cA:false},{name:'subjectAltName',altNames:[{type:7,ip}]},{name:'extKeyUsage',serverAuth:true}])
 cert.sign(keys.privateKey,forge.md.sha256.create())
 return {cert:pki.certificateToPem(cert),key:pki.privateKeyToPem(keys.privateKey)}
}
function addresses(){
 if(process.argv.includes('--test'))return ['127.0.0.1']
 return Object.entries(os.networkInterfaces()).sort(([a],[b])=>Number(/wi-fi|wlan|无线/i.test(b))-Number(/wi-fi|wlan|无线/i.test(a)))
 .flatMap(([,list])=>list.filter(a=>!a.internal&&a.family==='IPv4'&&/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address)).map(a=>a.address))
}
let session,origin,lastUse=Date.now()
const desktop=http.createServer(async(req,res)=>{
 lastUse=Date.now()
 if(req.headers.host!==origin.slice(7))return res.writeHead(403).end()
 if(!req.url.startsWith('/pair/'))return serve(req,res)
 if(req.method!=='POST'||req.headers.origin!==origin)return res.writeHead(403).end()
 res.setHeader('Cache-Control','no-store')
 const ip=req.url.slice(6),ips=addresses()
 if(!ips.includes(ip))return res.writeHead(400).end()
 session?.close()
 const current=session={host:null,phone:null}
 const hub=new WebSocketServer({noServer:true,maxPayload:1024})
 let lan
 try{lan=https.createServer(certificate(ip),serve)}catch{
  hub.close();session=null;res.writeHead(500).end();return
 }
 const hostKey=token(),phoneKey=token()
 let alive=Date.now()
 const heartbeat=setInterval(()=>{
  if(Date.now()-alive>45000)return current.close()
  for(const ws of hub.clients){
   if(ws.waiting){ws.terminate();continue}
   ws.waiting=true;ws.ping()
  }
 },4500)
 current.close=()=>{
  if(current!==session)return
  session=null;lastUse=Date.now();clearInterval(heartbeat)
  for(const s of hub.clients)s.terminate()
  hub.close();lan.close();lan.closeAllConnections()
 }
 const emit=(ws,payload)=>{if(ws?.readyState===1)ws.send(JSON.stringify(payload))}
 function connect(role,request,socket,head){
  const isHost=role==='host',other=isHost?'phone':'host'
  if(request.headers.origin!==(isHost?origin:'https://'+ip+':'+lan.address().port)||request.url!=='/link/'+(isHost?hostKey:phoneKey)||current[role])return socket.destroy()
  hub.handleUpgrade(request,socket,head,ws=>{
   current[role]=ws
   emit(ws,{type:'link',online:!!current[other]})
   emit(current[other],{type:'link',online:true})
   ws.on('pong',()=>{ws.waiting=false;if(isHost)alive=Date.now()})
   ws.on('error',()=>ws.terminate())
   ws.on('close',()=>{
    current[role]=null;emit(current[other],{type:'link',online:false})
    if(isHost)current.close()
   })
   let last=0
   ws.on('message',buf=>{
    if(Date.now()-last<35)return
    let data
    try{data=JSON.parse(buf)}catch{return}
    if(isHost&&data?.type==='state'){
     last=Date.now();emit(current.phone,data)
    }else if(!isHost&&data?.type==='swing'&&['flat','heavy','soft','lob','super'].includes(data.kind)&&[-1,0,1].includes(data.dir)&&Number.isFinite(data.power)&&data.power>=0&&data.power<=1){
     last=Date.now();emit(current.host,{type:'swing',kind:data.kind,power:data.power,dir:data.dir})
    }
   })
  })
 }
 current.hostUpgrade=(...args)=>connect('host',...args)
 lan.on('upgrade',(...args)=>connect('phone',...args))
 lan.on('error',()=>{current.close();if(!res.headersSent)res.writeHead(500).end()})
 lan.listen(0,ip,async()=>{
  const link='https://'+ip+':'+lan.address().port+'/pad#'+phoneKey
  const image=await qr.toDataURL(link,{width:380,margin:3,errorCorrectionLevel:'M'})
  res.setHeader('Content-Type','application/json');res.end(JSON.stringify({hostKey,link,image,ips,ip}))
 })
})
desktop.on('upgrade',(req,socket,head)=>{
 if(!session)return socket.destroy()
 session.hostUpgrade(req,socket,head)
})
if(process.argv.includes('--no-open'))setInterval(()=>{
 if(!session&&Date.now()-lastUse>3600000)desktop.close()
},60000).unref()
desktop.listen(Number(process.env.SMASH_PORT||0),'127.0.0.1',()=>{
 origin='http://127.0.0.1:'+desktop.address().port
 const url=origin+'/#connect='+addresses().join(',')
 console.log('Smash Island  '+url)
 if(!process.argv.includes('--test')&&!process.argv.includes('--no-open')){
  const p=require('node:child_process').spawn('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true,stdio:'ignore'})
  p.on('error',()=>console.log('Open the link above in a browser.'))
 }
})
