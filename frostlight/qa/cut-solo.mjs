// Select contiguous spans of our real-time capture. No game state changes,
// time remapping, generated frames or added sound. Audio overlaps by 60 ms.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
const base='qa/solo-take', dest='qa/solo-cut'
const take=JSON.parse(readFileSync(base+'/session.json','utf8'))
assert.deepEqual(take.errors,[])
assert(take.solo)
const point=Object.fromEntries(take.marks.map(m=>[m.label,m.sec]))
const cuts=JSON.parse(readFileSync('qa/solo-shots.json','utf8'))
const fps=30, audioFile='highlights.wav'
const marks=[],frames=[]
const overlap=.060
let total=0
for(const [i,[label,marker,inpoint,count]] of cuts.entries()){
  const length=count/fps, start=point[marker]+inpoint
  assert(Number.isInteger(count)&&count>0)
  assert(start>=0&&start+length<take.frames.at(-1).at/1000,label)
  marks.push({label,sec:total/fps,start,duration:length})
  let j=0
  for(let k=0;k<count;k++){
    const at=(start+k/fps)*1000
    while(j+1<take.frames.length&&take.frames[j+1].at<=at)j++
    if(j+1<take.frames.length&&take.frames[j+1].at-at<at-take.frames[j].at)j++
    const frame=take.frames[j]
    frames.push({file:'../solo-take/'+frame.file,at:Math.floor((total+k)*1000000/fps)/1000})
  }
  total+=count
}
console.log('Total frames',total)
assert.equal(total,fps*35)
frames.push({file:frames.at(-1).file,at:35000})
mkdirSync(dest,{recursive:true})
// Decode the browser track once. Trim by sample positions to avoid gaps
// from timestamp discontinuities between MediaRecorder packets.
const rate=48000, cross=Math.round(rate*overlap/2)
const read=spawnSync('ffmpeg',['-v','error','-i',base+'/audio.webm','-vn','-ar',String(rate),'-ac','2','-f','f32le','-'],{maxBuffer:128*1024*1024,windowsHide:true})
assert.equal(read.status,0)
const source=new Float32Array(read.stdout.buffer,read.stdout.byteOffset,read.stdout.length/4)
const mix=new Float32Array(35*rate*2)
for(const [i,m] of marks.entries()){
 const a=Math.round(rate*(m.start-(take.audioStart-take.first)/1000)), n=Math.round(rate*m.duration)
 const b=Math.round(m.sec*rate), pre=i?cross:0,post=i+1<marks.length?cross:0
 assert(a>=pre&&(a+n+post)*2<=source.length)
 for(let k=-pre;k<n+post;k++){
   const fadeIn=pre?(k+pre)/(2*pre):k/(.032*rate)
   const fadeOut=post?(n+post-k)/(2*post):(n-k)/(.44*rate)
   const scale=Math.min(1,fadeIn,fadeOut)
   for(let ch=0;ch<2;ch++)mix[2*(b+k)+ch]+=source[2*(a+k)+ch]*scale
 }
}
const r=spawnSync('ffmpeg',['-v','error','-y','-f','f32le','-ar',String(rate),'-ac','2','-i','-','-c:a','pcm_s24le',dest+'/'+audioFile],{input:Buffer.from(mix.buffer),windowsHide:true})
assert.equal(r.status,0)
writeFileSync(dest+'/session.json',JSON.stringify({first:0,audioStart:0,audioFile,frames,marks,errors:[]}))
if(process.argv.includes('--sound-only'))process.exit(0)
process.argv[2]='solo-cut'
process.argv[3]='极光湾-单人精彩35秒.mp4'
await import('./encode.mjs')
