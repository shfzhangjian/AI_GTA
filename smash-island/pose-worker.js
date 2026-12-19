import {PoseLandmarker} from '@mediapipe/tasks-vision'
let pose
self.onmessage=async ({data})=>{
 const {frame,time}=data
 try{
  if(!frame){
   pose=await PoseLandmarker.createFromOptions(data.files,{
    baseOptions:{modelAssetBuffer:data.model,delegate:'CPU'},runningMode:'VIDEO',
    numPoses:1,minPoseDetectionConfidence:.53,minTrackingConfidence:.5
   })
   postMessage({ready:true})
  }else{
   const points=pose.detectForVideo(frame,time).landmarks[0]||[]
   postMessage({points,time})
  }
 }catch(e){postMessage({error:String(e)})}
 finally{frame?.close()}
}
