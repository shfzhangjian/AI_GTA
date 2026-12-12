import {streetPose} from './breaking.js'
import {AnimationClip,QuaternionKeyframeTrack,VectorKeyframeTrack} from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {zipSync,strToU8} from 'fflate'
import {SoundEngine} from './audio.js'
import {pose,keys,rigFrom} from './dance.js'
import {tracks} from './rhythm.js'

function stereoWave([left,right]){
  const bytes=new Uint8Array(44+4*left.length),v=new DataView(bytes.buffer)
  const u16=(o,n)=>v.setUint16(o,n,true),u32=(o,n)=>v.setUint32(o,n,true)
  bytes.set(strToU8('RIFF'),0);u32(4,bytes.length-8)
  bytes.set(strToU8('WAVEfmt '),8)
  u32(16,16);u16(20,1);u16(22,2);u32(24,48000);u32(28,192000);u16(32,4);u16(34,16)
  bytes.set(strToU8('data'),36);u32(40,bytes.length-44)
  for(let i=0;i<left.length;i++){
    v.setInt16(44+i*4,Math.round(left[i]*32767),true)
    v.setInt16(46+i*4,Math.round(right[i]*32767),true)
  }
  return bytes
}

function cycle(model,lanes,song,kind){
  const street=kind==='street'
  const poseAt=street?streetPose:pose
  const names=street?['Popping','Wave','Sweep','Headspin']:['Kick','Pop','Jump','Spin']
  const rig=rigFrom(model),fps=60,period=60/song.bpm,interval=Math.round(fps*period)
  const times=[],frames=[],markers=[]
  let action=street&&lanes[7]>=2&&lanes[0]<0?{lane:lanes[7],beat:-1}:null
  for(let f=0;f<interval*8;f++){
    const beat=f/interval,lane=lanes[beat]
    if(lane>=0){
      action={lane,beat,duration:street&&lanes[(beat+1)%8]>=0?period:undefined}
      markers.push({frame:f+1,lane,name:names[lane]})
    }
    poseAt(rig,beat,action?{lane:action.lane,duration:action.duration,age:(beat-action.beat)*period}:null,period)
    times.push(f/fps)
    frames.push(Object.fromEntries(keys.map(k=>[k,[...rig[k].position.toArray(),...rig[k].quaternion.toArray()].map(n=>+n.toFixed(7))])))
  }
  // Key the wrap point for glTF. Blender's inclusive timeline uses N frames.
  const samples=frames.concat([frames[0]])
  times.push(period*8)
  const curves=[new VectorKeyframeTrack('Hips.position',times,samples.flatMap(f=>f.Hips.slice(0,3)))]
  for(const key of keys){
    const values=[]
    for(const frame of samples){
      const q=frame[key].slice(3)
      const flip=values.length&&q.reduce((sum,n,i)=>sum+n*values[values.length-4+i],0)<0
      values.push(...(flip?q.map(n=>-n):q))
    }
    curves.push(new QuaternionKeyframeTrack(key+'.quaternion',times,values))
  }
  poseAt(rig,0)
  return {
    clip:new AnimationClip('BeatShift '+song.title,period*8,curves),
    motion:{title:song.title,kind,fps,bpm:song.bpm,frames,markers,lanes}
  }
}

export async function exportJam(avatar,index,lanes,kind='classic',hero=0){
  const model=avatar.clone(true),song=tracks[index]
  const {clip,motion}=cycle(model,lanes,song,kind)
  motion.hero=hero
  const [glb,audio]=await Promise.all([
    new GLTFExporter().parseAsync(model,{binary:true,animations:[clip],trs:true}),
    SoundEngine.renderJam(index,lanes)
  ])
  const zip=zipSync({
    'Dancer.glb':new Uint8Array(glb),
    'loop.wav':stereoWave(audio),
    'motion.json':strToU8(JSON.stringify(motion)),
    'README.txt':strToU8(`BeatShift · ${song.title} · ${song.bpm} BPM
八拍循环   ${lanes.map(n=>'DFJK'[n]||'–').join('  ')}
时长   ${motion.frames.length} 帧，60 fps

先解压文件。打开 Blender，在输出属性中设置 60 fps，选择「文件 → 导入 → glTF 2.0」，导入 Dancer.glb。
将起始帧设置为角色动画的第一帧，结束帧设为起始帧加 ${motion.frames.length-1}。在视频序列编辑器中从起始帧添加声音 loop.wav。
GLB 内含角色和动画，WAV 是同一段动作对应的立体声配乐，motion.json 保留原始动作采样。
如需加入配套舞台，可在游戏源码的 blender 文件夹副本中，用本包的 motion.json 和 loop.wav 替换示例，再运行 bake_show.py。
`)
  },{level:2})
  const name='BeatShift-'+(kind==='street'?'Street-':'')+song.title+'.zip'
  const file=new Blob([zip],{type:'application/zip'})
  const native=window.webkit?.messageHandlers?.beatShift
  if(native){
    const content=await new Promise((resolve,reject)=>{
      const reader=new FileReader()
      reader.onload=()=>resolve(reader.result.split(',')[1])
      reader.onerror=()=>reject(reader.error)
      reader.readAsDataURL(file)
    })
    return native.postMessage({action:'share',name,content})
  }
  const url=URL.createObjectURL(file)
  const link=document.createElement('a')
  link.href=url;link.download=name
  document.body.appendChild(link);link.click();link.remove()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
}
