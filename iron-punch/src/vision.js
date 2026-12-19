import {PoseLandmarker} from '@mediapipe/tasks-vision'
let ready
function load(){
  const urls=[]
  function resource(name,mime){
    const tag=document.getElementById(name)
    if(!tag)return new URL('assets/'+name,location.href).href
    const data=atob(tag.textContent)
    const bytes=new Uint8Array(data.length)
    for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i)
    if(name==='pose.task')return bytes
    const url=URL.createObjectURL(new Blob([bytes],{type:mime}))
    urls.push(url)
    return url
  }
  const model=resource('pose.task')
  return PoseLandmarker.createFromOptions({
    wasmLoaderPath:resource('vision.js','text/javascript'),
    wasmBinaryPath:resource('vision.wasm','application/wasm')
  },{
    baseOptions:typeof model==='string'?{modelAssetPath:model}:{modelAssetBuffer:model},
    runningMode:'VIDEO',numPoses:1,minPoseDetectionConfidence:.48,minTrackingConfidence:.46
  }).finally(()=>urls.forEach(url=>URL.revokeObjectURL(url)))
}
export async function detector(){
  if(!ready)ready=load().catch(e=>{ready=null;throw e})
  return ready
}
export function skeleton(canvas,p,ratio,guard){
  const c=canvas.getContext('2d')
  canvas.width=Math.round(320*ratio);canvas.height=320
  if(!p)return
  const valid=i=>p[i]?.visibility>.48
  const pos=i=>[p[i].x*canvas.width,p[i].y*320]
  c.strokeStyle=guard?'#45ff96':'#5aeeff';c.lineWidth=4
  for(const [i,j] of [[11,12],[11,13],[13,15],[12,14],[14,16]]){
    if(!valid(i)||!valid(j))continue
    c.beginPath();c.moveTo(...pos(i));c.lineTo(...pos(j));c.stroke()
  }
  for(const i of [11,12,13,14,15,16]){
    if(!valid(i))continue
    c.beginPath();c.arc(...pos(i),i>14?10:6,0,7);c.fillStyle=i>14?'#ffdf30':'#fff';c.fill()
  }
}
