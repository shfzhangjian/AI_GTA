import {spawn} from 'node:child_process'
import {join} from 'node:path'
import {existsSync,mkdirSync,readFileSync,writeFileSync,rmSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {setTimeout as delay} from 'node:timers/promises'

const root=fileURLToPath(new URL('../',import.meta.url))
const internet=process.argv.includes('--internet')
const local='http://127.0.0.1:'+(process.env.PORT||8787)
const dir=process.env.ISLAND_DATA||join(root,'.island-data')
const marker=join(dir,'invite.json')
let child,tunnel,pulse,shutting=false
async function ready(){
 try{
  const res=await fetch(local+'/ready',{signal:AbortSignal.timeout(1100)})
  if((await res.text())==='berry-islands-v1')return true
  throw new Error('该端口正在运行其他应用。请先关闭占用 8787 端口的应用。')
 }catch(err){if(err.message.includes('8787'))throw err;return false}
}
function stop(status=0){
 if(shutting)return
 shutting=true;clearInterval(pulse)
 if(tunnel){
  try{if(JSON.parse(readFileSync(marker,'utf8')).pid===process.pid)rmSync(marker)}catch{}
  tunnel.kill()
 }
 child?.kill()
 process.exitCode=status
}
process.on('SIGINT',()=>stop());process.on('SIGTERM',()=>stop())
function play(){
 if(process.platform==='darwin'&&!process.argv.includes('--no-open'))spawn('open',[join(root,'release','莓莓小农场.html')],{stdio:'ignore'})
 console.log('打开游戏，点右侧「联机」→「创建房间」→「邀请好友」。')
 if(child||tunnel)console.log('游玩时请保持窗口开启。结束后按 Control + C 关闭本窗口启动的服务。')
}
try{
 if(!await ready()){
  child=spawn(process.execPath,['--no-warnings',join(root,'net','run.cjs')],{stdio:'inherit'})
  child.on('exit',code=>{if(!shutting)stop(code||0)})
  for(let n=0;n<40&&!(await ready());n++)await delay(180)
  if(!await ready())throw new Error('本地联机服务暂时无法启动。')
 }
 if(!internet)play()
 else{
  console.log('正在请求临时外网地址。只将房间邀请发给认识的朋友。')
  mkdirSync(dir,{recursive:true,mode:0o700})
  if(existsSync(marker)){
   let recent=false
   try{recent=Date.now()-JSON.parse(readFileSync(marker,'utf8')).at<15000}catch{}
   if(recent)throw new Error('已有外网联机窗口正在运行。')
  }
  tunnel=spawn('cloudflared',['tunnel','--no-autoupdate','--url',local],{stdio:['ignore','pipe','pipe']})
  let found=false,printed=''
  function listen(chunk){
   printed=(printed+chunk.toString()).slice(-4000)
   const url=printed.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/)?.[0]
   if(!url||found)return
   found=true
   function refresh(){
    writeFileSync(marker,JSON.stringify({pid:process.pid,url,at:Date.now()}),{mode:0o600})
    ready().then(ok=>{if(!ok)stop()}).catch(()=>stop())
   }
   refresh();pulse=setInterval(refresh,4000)
   console.log('临时入口',url)
   setTimeout(()=>{if(!shutting)play()},3000).unref()
  }
  tunnel.stdout.on('data',listen);tunnel.stderr.on('data',listen)
  tunnel.on('error',()=>{console.error('未找到 cloudflared。请先安装该工具，或使用同一 Wi-Fi 联机。');stop(1)})
  tunnel.on('exit',()=>{if(!shutting){console.log('外网通道已关闭。');stop(1)}})
  setTimeout(()=>{if(!found&&!shutting){console.error('未能获取外网地址，请检查网络后重试。');stop(1)}},48000).unref()
 }
}catch(err){console.error(err.message);stop(1)}
