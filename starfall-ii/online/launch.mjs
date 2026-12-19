import {listen,lanAddress} from './server.mjs'
import {spawn} from 'node:child_process'
import {readFileSync,writeFileSync,unlinkSync,existsSync} from 'node:fs'
import path from 'node:path'
const folder=path.dirname(process.argv[1])
const file=path.join(folder,'index.html')
const host=lanAddress(),port=48773
const serverUrl='http://'+host+':'+port+'/'
function show(){
 console.log('\n星阙战纪 Ⅱ  ·  LAN 联机大厅\n')
 console.log('同一局域网的朋友可打开  '+serverUrl)
 if(host==='127.0.0.1')console.log('未找到局域网 IPv4 地址。连上 Wi-Fi 或有线网络后重新启动。')
 if(process.argv.includes('--open')&&process.platform==='darwin'){
   const args=existsSync('/Applications/Google Chrome.app')?['-a','Google Chrome',serverUrl]:[serverUrl]
   spawn('/usr/bin/open',args,{stdio:'ignore',detached:true}).unref()
 }
}
async function run(){
 let handle
 try{handle=await listen({host,port,file})}catch(e){
  if(e.code==='EADDRINUSE'){
   let identity=await fetch(serverUrl+'health',{signal:AbortSignal.timeout(2200)}).then(r=>r.text()).catch(()=>'')
   if(identity==='Starfall LAN 2'){show();console.log('已有联机服务正在运行。');return}
  }
  throw e
 }
 show();console.log('不要关闭此窗口。按 Control + C 或双击「关闭局域网.command」停止服务。')
 const pid=path.join(folder,'.starfall-server.pid')
 try{writeFileSync(pid,String(process.pid))}catch{}
 let stopping=false
 const stop=()=>{
  if(stopping)return;stopping=true
  handle.stop()
  try{if(readFileSync(pid,'utf8').trim()===String(process.pid))unlinkSync(pid)}catch{}
  console.log('局域网服务已关闭')
 }
 for(const s of ['SIGINT','SIGTERM','SIGHUP'])process.on(s,stop)
}
run().catch(e=>{console.error('启动失败，请检查文件和端口 48773。',e.message);process.exitCode=1})
