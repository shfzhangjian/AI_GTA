import { spawn } from 'node:child_process'
import { networkInterfaces } from 'node:os'
import { once } from 'node:events'
import { createServer, VERSION } from './server.mjs'

function launch(url) {
  console.log('裂境行动　'+url)
  if(process.env.RIFT_NO_OPEN)return
  const child=spawn('open',[url],{detached:true,stdio:'ignore'})
  child.on('error',()=>console.log('请手动打开上方地址。'))
  child.unref()
}
async function run(){
  const base=Number(process.env.PORT||8790)
  for(let port=base;port<base+10;port++){
    const url='http://localhost:'+port+'/'
    try{
      const response=await fetch(url,{signal:AbortSignal.timeout(1100)})
      if(response.ok&&(await response.text()).includes('<title>裂境行动 · RIFTLINE</title>')){
        const info=await fetch(url+'api/lan',{signal:AbortSignal.timeout(1100)})
        if((await info.json()).version!==VERSION)continue
        console.log('游戏服务器已在运行。')
        launch(url)
        return
      }
      continue
    }catch{}
    const server=createServer()
    server.listen(port,'0.0.0.0')
    try{await once(server,'listening')}
    catch(e){server.close();if(e.code==='EADDRINUSE')continue;throw e}
    launch(url)
    for(const device of Object.values(networkInterfaces()).flat()){
      if(device?.family==='IPv4'&&!device.internal)console.log('局域网地址　http://'+device.address+':'+port+'/')
    }
    console.log('游玩期间请保持此窗口打开。按 Control+C 关闭服务器。')
    return
  }
  throw new Error('未找到空闲端口。请设置 PORT 后重试。')
}
await run()
