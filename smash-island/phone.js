import {listenMotion} from './gestures.js'
const $=id=>document.getElementById(id)
let ws,connected=false,retries=0,stop,wake,active=false,feedback=0
function signal(text){$('status').textContent=text}
function connect(){
 if(!location.hash.slice(1)){$('link').textContent='请重新扫码';return}
 ws=new WebSocket('wss://'+location.host+'/link/'+location.hash.slice(1))
 ws.onmessage=({data})=>{
  const m=JSON.parse(data)
  if(m.type==='link'){
   connected=m.online
   if(connected)retries=0
   $('link').textContent=connected?'已连接':'等待电脑'
  }else if(m.type==='state'){
   $('score').textContent=m.score
   $('hint').textContent=m.hint
   $('super').textContent=m.energy===100?'必杀就绪':('必杀 '+m.energy+'%')
  }
 }
 ws.onclose=()=>{
  connected=false;$('link').textContent='已断开'
  $('hint').textContent='请检查电脑配对页面'
  if(++retries<=6)setTimeout(connect,1900)
  else $('link').textContent='请重新扫码'
 }
}
connect()
function send(shot){
 if(!connected||ws.readyState!==1)return
 ws.send(JSON.stringify({...shot,type:'swing'}))
 navigator.vibrate?.(28)
 feedback=performance.now()+660
 signal(({soft:'轻挡',flat:'平击',heavy:'重击',lob:'高吊',super:'必杀'})[shot.kind]+'  ·  '+Math.round(100*shot.power)+'%')
}
function off(message){
 active=false;stop?.();stop=null;wake?.release().catch(()=>{})
 $('enable').textContent='开启挥拍感应';signal(message)
}
$('enable').onclick=async()=>{
 if(active){off('已关闭感应');return}
 $('enable').disabled=true
 try{
  stop=await listenMotion(send,()=>+$('gain').value/100,(v,ok)=>{
   $('power').firstElementChild.style.width=(100*v)+'%'
   if(ok&&performance.now()>feedback)signal('感应已开启 · 挥动手机击球')
  },off)
  active=true;signal('请握稳手机');$('enable').textContent='关闭挥拍感应'
  wake=await navigator.wakeLock?.request('screen').catch(()=>null)
 }catch(e){off(e.message)}
 finally{$('enable').disabled=false}
}
$('gain').oninput=()=>$('value').textContent=$('gain').value+'%'
for(const b of document.querySelectorAll('[data-shot]'))b.onclick=()=>send({kind:b.dataset.shot,power:b.dataset.shot==='soft'?.12:1,dir:0})
let down
$('swing').onpointerdown=e=>{down=e;$('swing').setPointerCapture(e.pointerId)}
$('swing').onpointerup=e=>{
 if(!down||down.pointerId!==e.pointerId)return
 const x=e.clientX-down.clientX,y=e.clientY-down.clientY
 send({kind:y<-43?'lob':'flat',power:.51,dir:Math.abs(x)>24?Math.sign(x):0});down=null
}
window.addEventListener('pagehide',()=>{off('已停止感应');retries=9;ws.close()})
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
