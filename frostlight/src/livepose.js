// Optional local-only motion capture. This ES module also boots as its own
// module worker so synchronous MediaPipe inference never stalls the game loop.
import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision'

const here=new URL('.',import.meta.url)
async function detect() {
  try {
    const files=await FilesetResolver.forVisionTasks(here.href.slice(0,-1),true)
    const detector=await PoseLandmarker.createFromOptions(files,{
      baseOptions:{modelAssetPath:new URL('pose_landmarker_lite.task',here).href,delegate:'CPU'},
      runningMode:'VIDEO',numPoses:1,minPoseDetectionConfidence:.5,
      minPosePresenceConfidence:.5,minTrackingConfidence:.52,outputSegmentationMasks:false,
    })
    self.onmessage=({data:{frame,t}})=>{
      try{
        const result=detector.detectForVideo(frame,t)
        self.postMessage({points:result.worldLandmarks[0]||null})
        result.close?.()
      }catch(error){ self.postMessage({error:error.message}) }
      finally { frame.close() }
    }
    self.postMessage({ready:true})
  }catch(error){self.postMessage({error:error.message||'姿势识别模型加载失败'})}
}
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope) detect()

// Unseen limbs are not reliable enough to retarget. Restore neutral legs for
// a seated player whose laptop camera only sees their head, shoulders and arms.
function filterPose(points,previous){
  if(!points || points.length!==33 || [11,12].some(i=>points[i].visibility<.38)) return null
  const [left,right]=[points[23],points[24]]
  const x=(left.x+right.x)*.5, y=(left.y+right.y)*.5, z=(left.z+right.z)*.5
  const noLegs=[23,24,25,26,27,28].some(i=>points[i].visibility<.47)
  for(let j=0;j<2;j++){
    const s=j?1:-1
    if(noLegs){
      points[23+j]={x:x+s*.105,y,z}
      points[25+j]={x:x+s*.124,y:y+.394,z:z-.057}
      points[27+j]={x:x+s*.134,y:y+.78,z}
      points[29+j]={x:x+s*.131,y:y+.85,z:z+.083}
      points[31+j]={x:x+s*.145,y:y+.85,z:z-.194}
    }
    const arm=points[11+j]
    if(points[13+j].visibility<.34) {
      points[13+j]={x:arm.x+s*.063,y:arm.y+.27,z:arm.z+.02}
    }
    if(points[15+j].visibility<.34){
      const e=points[13+j]
      points[15+j]={x:e.x+s*.022,y:e.y+.246,z:e.z-.06}
      for(const i of [17,19,21]) points[i+j]={x:e.x,y:e.y+.367,z:e.z-.093}
    }
  }
  if(previous) for(let i=0;i<33;i++){
    const p=points[i], old=previous[i]
    const w=.48+Math.min(.44,Math.hypot(p.x-old.x,p.y-old.y,p.z-old.z)*2.1)
    for(const k of ['x','y','z']) p[k]=old[k]+(p[k]-old[k])*w
  }
  return points
}

/** Call only in response to a user gesture. No audio, recording, or uploads. */
export async function startPose(){
  if(!globalThis.isSecureContext || !navigator.mediaDevices?.getUserMedia)
    throw new Error('请在本机 localhost 或 HTTPS 下开启摄像头')
  const video=document.createElement('video')
  video.muted=true
  video.playsInline=true
  const stream=await navigator.mediaDevices.getUserMedia({
    video:{width:{ideal:640},height:{ideal:480},frameRate:{ideal:24},facingMode:'user'},audio:false
  })
  let worker, stopped=false, busy=false, last=-1, fresh=-Infinity, pose=null, frameTime=-Infinity
  function stop(){
    if(stopped) return
    stopped=true
    removeEventListener('pagehide',stop)
    for(const track of stream.getTracks()) track.stop()
    video.pause()
    video.srcObject=null
    worker?.terminate()
    pose=null
  }
  stream.getVideoTracks()[0].addEventListener('ended',stop,{once:true})
  addEventListener('pagehide',stop,{once:true})
  try {
    video.srcObject=stream
    await video.play()
    if(stopped) throw new Error('摄像头已关闭')
    worker=new Worker(import.meta.url,{type:'module',name:'Frostlight Pose'})
    await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(new Error('姿势模型加载超时')),25000)
      function fail(message) {
        clearTimeout(timer)
        stop()
        reject(new Error(message||'姿势识别已停止'))
      }
      worker.onerror=event=>fail(event.message)
      worker.onmessage=({data})=>{
        if(data.error){ fail(data.error); return }
        if(data.ready){ clearTimeout(timer); resolve(); return }
        busy=false
        const next=filterPose(data.points,pose)
        if(next){ pose=next; fresh=performance.now() }
      }
    })
  } catch(error){
    stop()
    throw error
  }
  function update(person){
    if(stopped) return false
    const t=performance.now()
    if(!busy && video.readyState>=2 && video.currentTime!==last && t-frameTime>=52) {
      last=video.currentTime
      frameTime=t
      busy=true
      createImageBitmap(video).then(frame=>{
        if(stopped){ frame.close(); return }
        worker.postMessage({frame,t},[frame])
      }).catch(()=>{busy=false})
    }
    if(t-fresh>420) pose=null
    return !!pose && person.applyWorldPose(pose)
  }
  return {update,stop,get active(){return !stopped}}
}
