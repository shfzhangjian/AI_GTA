import {listenMotion} from './gestures.js'
import {camera} from './camera.js'

const labels={camera:'AR 姿势',motion:'手机挥拍',pair:'扫码球拍'}
const names={soft:'轻挡',flat:'平击',heavy:'重击',lob:'高吊',super:'必杀'}
const $=id=>document.getElementById(id)
export function controls({panel,btn,game,onShot,lost,resume}){
 let mode='',dispose,seq=0,ready=false,sensitivity=100,playing=false,socket,prev='',last=0,feedback=0
 const params=location.hash.startsWith('#connect=')?location.hash.slice(9).split(',').filter(s=>/^\d{1,3}(\.\d{1,3}){3}$/.test(s)):[]
 const status=document.createElement('div')
 status.id='liveInput'
 status.innerHTML='<b></b><i><u></u></i><span></span>'
 const text=status.querySelector('span')
 const gauge=status.querySelector('u')
 const gain=()=>sensitivity/100
 const setReady=v=>{ready=v;if($('goInput'))$('goInput').disabled=!v}
 function stop(){
  ++seq;dispose?.();dispose=null
  if(socket){socket.onclose=null;socket.onmessage=null;socket.close();socket=null}
  mode='';playing=ready=false;status.remove();$('arView')?.remove()
  game.classList.remove('sensing');prev='';feedback=0
 }
 function failed(msg){
  setReady(false)
  text.textContent=msg
  if(playing){stop();lost(msg)}
 }
 function report(level,ok){
  gauge.style.width=100*level+'%'
  if(ok)setReady(true)
  if(mode==='camera'&&!ok)setReady(false)
  if(performance.now()>feedback)text.textContent=ok?'挥拍就绪':mode==='camera'?'请让双肩和手腕入镜':'请静止握稳手机'
 }
 function send(shot){
  feedback=performance.now()+830
  text.textContent=names[shot.kind]+' '+Math.round(shot.power*100)+'% '+(shot.dir>0?'↗':shot.dir<0?'↖':'↑')
  if(playing)onShot(shot)
 }
 function render(k){
  stop();mode=k
  const tips={
   camera:'面向镜头，让双肩和手腕入镜。横挥变线，向上挥打高吊。画面仅在本机处理。',
   motion:'握紧手机，先保持静止，再小幅挥腕。挥动速度决定击球力度，请留出活动空间。',
   pair:'手机和电脑连接同一局域网。扫码打开手柄，开启挥拍感应。默认使用本机临时证书，部分手机会拦截。'
  }
  const pair=k==='pair',ar=k==='camera'
  const choice=Object.keys(labels).map(id=>btn('use'+id,labels[id],id===mode?'selected':'')).join('')
  panel('controls','体感网球',`<div class="row tabs">${choice}</div><div class="inputBody"><div id="device"></div>
  <div class="inputInfo"><div class="instructions">${tips[k]}</div>
  <div id="reading"></div>
  ${pair?'':`<label class="sensitivity">灵敏度 <input id="senseGain" type="range" min="65" max="160" value="${sensitivity}"><output>${sensitivity}%</output></label>`}
  <small>自动追球 · 挥拍发球或回击<br>能量满时大力挥拍可释放必杀</small>
  <button class="yellow" id="goInput" disabled>${resume()?'继续比赛':'体感开赛'}</button></div></div>`)
  status.querySelector('b').textContent=labels[k]
  gauge.style.width='0';$('reading').appendChild(status)
  const id=seq,box=$('device')
  $('goInput').onclick=()=>{
   if(!ready)return
   playing=true
   game.classList.add('sensing');game.append(status)
   if(ar){
    game.append($('arView'))
    $('arView').querySelector('video').play().catch(()=>{})
   }
   resume(true)
  }
  if(pair){pairing(box,id);return}
  $('senseGain').oninput=e=>{
   sensitivity=Number(e.target.value)
   e.target.nextElementSibling.textContent=sensitivity+'%'
  }
  box.innerHTML=(ar?'<div id="arView"><video autoplay muted playsinline></video><canvas></canvas></div>':'<div class="phoneArt"><i>★</i></div>')+'<button id="permit">'+(ar?'打开摄像头':'开启运动感应')+'</button>'
  text.textContent=ar?'等待摄像头授权':'请在手机浏览器打开'
  const button=$('permit')
  button.onclick=async()=>{
   button.hidden=true;dispose?.();dispose=null
   text.textContent=ar?'启动本地姿势识别…':'等待传感器数据…'
   const fail=msg=>{if(id===seq){button.hidden=false;failed(msg)}}
   const guarded=fn=>(...args)=>{if(id===seq)fn(...args)}
   if(ar){dispose=camera($('arView'),guarded(send),gain,guarded(report),fail);return}
   try{
    const cleanup=await listenMotion(guarded(send),gain,guarded(report),fail)
    if(id!==seq)cleanup();else dispose=cleanup
   }catch(e){fail(e.message)}
  }
 }
 async function pairing(box,id,ip=params[0]){
  if(!params.length||location.hostname!=='127.0.0.1'){
   box.innerHTML='<div class="pairHelp">电脑端启动<br><strong>手机联机.cmd</strong></div>'
   text.textContent=location.hash.startsWith('#connect=')?'没有可用的局域网地址，请连接 Wi-Fi 后重启。':'在电脑游戏文件夹中双击启动器，联机页会自动打开。'
   return
  }
  text.textContent='生成本次配对码…'
  try{
   const info=await (await fetch('/pair/'+ip,{method:'POST'})).json()
   if(seq!==id)return
   box.innerHTML='<img alt="手机球拍配对码"><select aria-label="电脑局域网地址"></select><small>仅限本次连接 · 请勿分享</small>'
   box.querySelector('img').src=info.image
   const select=box.querySelector('select')
   for(const addr of info.ips)select.add(new Option(addr,addr,false,addr===ip))
   select.onchange=()=>{
    if(socket){socket.onclose=socket.onmessage=null;socket.close();socket=null}
    setReady(false);pairing(box,++seq,select.value)
   }
   text.textContent='等待扫码 · '+info.ip
   const ws=socket=new WebSocket('ws://'+location.host+'/link/'+info.hostKey)
   ws.onmessage=({data})=>{
    if(seq!==id)return
    const m=JSON.parse(data)
    if(m.type==='link'){
     setReady(m.online)
     text.textContent=m.online?'手机已连接，试挥一次':'等待手机扫码'
     prev=''
     if(!m.online&&playing)lost('手机断开，重新连接后可继续比赛。')
    }else if(m.type==='swing')send(m)
   }
   ws.onclose=()=>{if(seq===id)failed('联机服务已关闭，请重新启动手机联机。')}
  }catch{if(seq===id)failed('无法创建配对，请检查电脑网络后重试。')}
 }
 function update(m,paused,now){
  if(!playing||!socket||socket.readyState!==1||now-last<100)return
  last=now
  const [p,q]=m.people
  const hint=paused?'比赛暂停':m.state==='point'||m.state==='end'?'本分结束':m.state==='serve'&&!m.server?'请挥拍发球':m.state==='play'&&!m.ball.to?m.gesture?'已挥拍':'挥拍回击':'准备接球'
  const data=JSON.stringify({type:'state',hint,score:p.score+'  ∶  '+q.score,energy:p.energy})
  if(data!==prev){socket.send(data);prev=data}
 }
 window.addEventListener('pagehide',stop)
 return {render,stop,update,get active(){return playing},get mode(){return mode},initial:location.hash.startsWith('#connect=')?'pair':location.hash==='#mobile'?'motion':''}
}
