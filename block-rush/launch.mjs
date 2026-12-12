import {spawn} from 'node:child_process'
import {createGameServer} from './server.js'

const port=Number(process.env.PORT||8796)
const base='http://localhost:'+port
const server=createGameServer()
function openLobby(){
  const [bin,...args]=process.platform==='win32'?['explorer.exe',base]:process.platform==='darwin'?['open',base]:['xdg-open',base]
  const child=spawn(bin,args,{stdio:'ignore',detached:true})
  child.on('error',()=>console.log('请在浏览器打开 '+base))
  child.unref()
}
async function running(existing=false){
  console.log('方块狂飙  '+base)
  const response=await fetch(base+'/lan.json',{signal:AbortSignal.timeout(2000)}).catch(()=>null)
  const info=await response?.json().catch(()=>null)
  if(existing&&!Array.isArray(info?.urls)){
    console.error('端口 '+port+' 已被其他程序占用。可设置 PORT 环境变量后重试。')
    process.exitCode=1
    return
  }
  for(const url of info?.urls||[])console.log('同一局域网  '+url)
  if(!existing)console.log('保持此窗口开启，按 Ctrl+C 关闭服务。')
  openLobby()
}
server.on('error',error=>{
  if(error.code==='EADDRINUSE')running(true)
  else{console.error(error);process.exitCode=1}
})
server.listen(port,'0.0.0.0',()=>running())
