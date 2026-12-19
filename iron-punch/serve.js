import http from 'node:http'
import https from 'node:https'
import {randomBytes} from 'node:crypto'
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {networkInterfaces,tmpdir} from 'node:os'
import {execFileSync,spawn} from 'node:child_process'
import QRCode from 'qrcode'
const files=new Map(Object.entries({'index.html':'text/html; charset=utf-8','assets/vision.js':'text/javascript','assets/vision.wasm':'application/wasm','assets/pose.task':'application/octet-stream'}))
const active=Object.entries(networkInterfaces()).filter(([name])=>/^en\d+$/.test(name)).flatMap(([,ips])=>ips)
const ip=active.find(a=>a.family==='IPv4'&&!a.internal&&/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address))?.address
const token=randomBytes(15).toString('hex')
const handle=prefix=>(req,res)=>{
  const name=req.url.slice(prefix.length)||'index.html'
  if(!req.url.startsWith(prefix)||!files.has(name)||!['GET','HEAD'].includes(req.method)){
    res.writeHead(404);res.end();return
  }
  const data=readFileSync(name)
  res.writeHead(200,{'Content-Type':files.get(name),'Content-Length':data.length,'Permissions-Policy':'camera=(self), microphone=()','Referrer-Policy':'no-referrer'})
  res.end(req.method==='HEAD'?undefined:data)
}
function listen(server,ip){
  return new Promise((resolve,reject)=>{
    server.once('error',reject)
    server.listen(0,ip,()=>resolve(server.address().port))
  })
}
let link='',qr=''
if(ip&&process.argv.includes('--phone')){
  const dir=mkdtempSync(tmpdir()+'/iron-punch-')
  try{
    writeFileSync(dir+'/config','[req]\nprompt=no\ndistinguished_name=dn\nx509_extensions=ext\n[dn]\nCN='+ip+'\n[ext]\nsubjectAltName=IP:'+ip+'\nbasicConstraints=CA:FALSE\nextendedKeyUsage=serverAuth\n')
    execFileSync('openssl',['req','-newkey','rsa:2048','-nodes','-x509','-sha256','-days','2','-config','config','-keyout','key','-out','cert'],{cwd:dir,stdio:'pipe'})
    const server=https.createServer({key:readFileSync(dir+'/key'),cert:readFileSync(dir+'/cert')},handle('/'+token+'/'))
    const port=await listen(server,ip)
    link='https://'+ip+':'+port+'/'+token+'/'
    qr=await QRCode.toString(link,{type:'svg',margin:3})
    console.log('手机端 '+link)
  }catch(e){console.error('局域网启动失败',e.message)}
  finally{rmSync(dir,{recursive:true,force:true})}
}
const server=http.createServer((req,res)=>{
  if(req.url!=='/phone')return handle('/')(req,res)
  res.setHeader('Content-Type','text/html; charset=utf-8')
  res.end(`<!doctype html><html lang="zh"><meta charset="utf-8"><title>决战拳台 · 手机试玩</title>
  <style>body{margin:8vh auto;font:17px/1.7 system-ui;text-align:center;background:#071225;color:white;max-width:530px}svg{width:min(340px,85vw);border-radius:12px}a,h1{color:#ffcf28}small{display:block;color:#aec3dd}a{overflow-wrap:anywhere}</style>
  <h1>决战拳台</h1>${link?'<p>手机和 Mac 接入同一 Wi-Fi，用系统相机扫码。</p>'+qr+'<small>'+link+'</small><p>此局域网地址使用临时自签名证书，浏览器可能提示证书不受信任或限制摄像头。可改用电脑本机试玩。</p>':'<p>未启动手机服务。请连接 Wi-Fi 后重新打开手机试玩脚本。</p>'}
  <a href="/">在这台 Mac 上开战 →</a><p><small>关闭终端进程后，本地服务停止。</small></p></html>`)
})
const port=await listen(server,'127.0.0.1')
const local='http://127.0.0.1:'+port+'/'
console.log('本机 '+local+'\n按 Control+C 结束')
if(process.argv.includes('--open'))spawn('open',[local+(link?'phone':'')])
