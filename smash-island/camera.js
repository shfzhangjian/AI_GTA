import {poseReader} from './gestures.js'
let loader
function load(){
 return loader??=new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.onload=()=>resolve(window.tennisPose)
  script.onerror=()=>{loader=null;reject(Error('找不到 ar-pack.js，请保留游戏目录中的 AR 文件。'))}
  script.src='./ar-pack.js';document.head.append(script)
 })
}
function overlay(canvas,points,active){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height
 c.clearRect(0,0,w,h)
 const point=i=>[(1-points[i].x)*w,points[i].y*h]
 const visible=i=>points[i]?.visibility>.5
 function line(a,b,color,width){
  c.beginPath();c.strokeStyle=color;c.lineWidth=width;c.lineCap='round'
  c.moveTo(...a);c.lineTo(...b);c.stroke()
 }
 for(const [a,b] of [[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24]]){
  if(visible(a)&&visible(b))line(point(a),point(b),'#25ffee',5)
 }
 for(let i=11;i<=16;i++)if(visible(i)){
  c.beginPath();c.arc(...point(i),6,0,2*Math.PI);c.fillStyle='#fff';c.fill()
 }
 if(active){
  const [x,y]=point(active),[u,v]=point(active-2),angle=Math.atan2(y-v,x-u)
  c.save();c.translate(x,y);c.rotate(angle)
  line([0,0],[43,0],'#fff',8)
  c.beginPath();c.ellipse(70,0,33,24,0,0,Math.PI*2)
  c.fillStyle='#06c6ff66';c.fill();c.strokeStyle='#ffda36';c.lineWidth=6;c.stroke()
  for(let d=-12;d<=12;d+=8)line([47,d],[94,d],'#fff9',2)
  c.restore()
 }
}
export function camera(box,send,gain,report,failed){
 const video=box.querySelector('video'),canvas=box.querySelector('canvas')
 const urls=[],read=poseReader(send,gain)
 let worker,stream,ended=false,raf,timer,last=-1,active=16
 const stop=()=>{
  ended=true;clearTimeout(timer);cancelAnimationFrame(raf);worker?.terminate()
  stream?.getTracks().forEach(t=>t.stop())
  if(video.srcObject===stream)video.srcObject=null
  urls.forEach(url=>URL.revokeObjectURL(url))
 }
 const fail=msg=>{if(!ended){stop();failed(msg)}}
 function create(data,type='application/javascript'){
  const u=URL.createObjectURL(new Blob([data],{type}));urls.push(u);return u
 }
 async function frame(){
  if(ended)return
  if(video.readyState<2||video.currentTime===last){raf=requestAnimationFrame(frame);return}
  last=video.currentTime
  try{
   const time=performance.now()
   const img=await createImageBitmap(video)
   if(ended){img.close();return}
   worker.postMessage({frame:img,time},[img])
  }catch{fail('摄像头画面无法读取，请换用新版浏览器。')}
 }
 async function start(){
  if(!navigator.mediaDevices?.getUserMedia||!window.Worker||!window.createImageBitmap)return fail('浏览器未开放摄像头或不支持姿势识别，请改用本机 Chrome 或 Edge。')
  try{
   stream=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480},facingMode:'user'},audio:false})
   if(ended)return stop()
   stream.getVideoTracks()[0].onended=()=>fail('摄像头已断开，请重新启用。')
   video.srcObject=stream;await video.play()
   if(ended)return
   const pack=await load()
   if(ended)return
   canvas.width=video.videoWidth;canvas.height=video.videoHeight
   box.style.aspectRatio=canvas.width+'/'+canvas.height
   const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
   const files={wasmLoaderPath:'data:text/javascript;charset=utf-8,'+encodeURIComponent(pack.loader),wasmBinaryPath:'data:application/wasm;base64,'+pack.wasm}
   worker=new Worker(create(pack.worker))
   const model=bytes(pack.model)
   timer=setTimeout(()=>fail('姿势模型启动超时，请重试。'),25000)
   worker.onerror=e=>{console.error(e.message);fail('识别模块启动失败，请换用新版浏览器。')}
   worker.onmessage=({data})=>{
    if(ended)return
    if(data.error){console.error(data.error);return fail('姿势识别失败，请检查 AR 文件或浏览器支持。')}
    if(data.ready){clearTimeout(timer);report(0,false)}
    else{
     const state=read(data.points,data.time,canvas.width/canvas.height)
     if(state&&(state.level>.15||!data.points[active]||data.points[active].visibility<.5))active=state.wrist
     overlay(canvas,data.points,state?active:0)
     report(state?.level||0,!!state)
    }
    timer=setTimeout(()=>{raf=requestAnimationFrame(frame)},data.ready?0:16)
   }
   worker.postMessage({files,model},[model.buffer])
  }catch(e){
   if(!ended)fail(e.name==='NotAllowedError'?'摄像头权限未开启，请允许访问后重试。':e.name==='NotFoundError'?'没有找到摄像头。':e.message||'无法打开摄像头，请检查是否被占用。')
  }
 }
 start()
 return stop
}
