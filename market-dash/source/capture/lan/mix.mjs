// Recut only the MP3s bundled with this game. No synthesized tones or speech.
// Each offset is in the 30fps trailer timeline, not in the unedited match.
import {chromium} from 'playwright'
import {fileURLToPath} from 'node:url'
import {writeFileSync as write,readFileSync as read} from 'node:fs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const tracks=[]
const cue=(id,start,gain,length=0,fadeIn=.005,fadeOut=.02,offset=0,pan=0)=>tracks.push({id,start,gain,length,fadeIn,fadeOut,offset,pan})
const lines=[
 ['welcome',3.02,1.332,'欢迎光临！'],
 ['sale',12.79,3.257,'限时特卖开始啦，欢迎选购！'],
 ['careful',29.94,1.156,'慢点儿啊！'],
 ['thanks',40.82,1.246,'谢谢光临！']
]
// Spring Festival music. Reuse eight beats at the queue cut for the ending.
cue('spring',1.875,.77,30.06,.08,.12)
cue('spring',31.815,.77,13.185,.12,.68,26.19)
cue('market',0,.31,24.6,.05,.72,1)
cue('market',23.88,.31,21.12,.72,.97,2)
for(const [id,t,d] of lines)cue(id,t,id==='careful'?1.03:1,d)
cue('pick',0,.52)
cue('scan',.87,.33)
cue('scan',1.19,.38)
cue('ding',2.65,.32)
cue('scan',4.1,.27)
cue('pick',5.91,.24)
for(const frame of [220,238,258,278,301,311])cue('scan',frame/30,.112,.2,.005,.045)
cue('ding',10.9,.32)
cue('scan',12.96,.25)
for(const [t,len] of [[13.27,2.24],[16.29,.62],[17.88,.97],[23.39,1.44],[29.1,2.35],[31.85,1.09]]){
 cue('roll',t,.227,len,.09,.15,.34)
}
cue('pick',15.41,.43)
cue('pick',16.7,.42)
cue('scan',18.99,.15)
cue('scan',19.81,.24)
cue('scan',20.38,.25)
cue('pick',21.02,.36)
cue('pick',24.48,.52)
cue('scan',26.33,.195)
cue('scan',27.57,.365)
cue('scan',27.89,.35)
cue('scan',33.61,.27)
cue('scan',33.87,.34)
cue('ding',37.4,.37)
cue('scan',38.9,.32)
cue('scan',39.32,.28)
cue('scan',39.75,.29)
cue('pick',40.1,.27)
cue('ding',42.24,.38)
const names=[...new Set(tracks.map(t=>t.id))]
const inputs=Object.fromEntries(names.map(n=>[n,read('../../public/audio/'+n+'.mp3','base64')]))
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const page=await browser.newPage()
 const {bytes,peak,rms}=await page.evaluate(async ({inputs,tracks,lines})=>{
  const hz=48000,len=45*hz,c=new OfflineAudioContext(2,len,hz)
  const sources={},rms={}
  for(const [n,b] of Object.entries(inputs)){
    let s=sources[n]=await c.decodeAudioData(Uint8Array.from(atob(b),x=>x.charCodeAt(0)).buffer)
    const v=s.getChannelData(0)
    rms[n]=Math.sqrt(v.reduce((a,x)=>a+x*x,0)/v.length).toFixed(3)
  }
  const bed=c.createGain()
  bed.connect(c.destination)
  for(const [_,start,d] of lines){
   bed.gain.setValueAtTime(1,start-.16)
   bed.gain.linearRampToValueAtTime(.47,start+.015)
   bed.gain.setValueAtTime(.47,start+d-.06)
   bed.gain.linearRampToValueAtTime(1,start+d+.24)
  }
  for(const {id,start,gain,length,offset,fadeIn,fadeOut} of tracks){
    const s=c.createBufferSource(),v=c.createGain()
    s.buffer=sources[id]
    let d=Math.min(s.buffer.duration-offset,length||s.buffer.duration,45-start)
    v.gain.setValueAtTime(0,start)
    v.gain.linearRampToValueAtTime(gain,start+fadeIn)
    v.gain.setValueAtTime(gain,start+d-fadeOut)
    v.gain.linearRampToValueAtTime(0,start+d)
    s.connect(v);v.connect(id==='spring'?bed:c.destination)
    s.start(start,offset,d)
  }
  const out=await c.startRendering(),l=out.getChannelData(0),r=out.getChannelData(1)
  let peak=0
  for(let i=0;i<l.length;i++)peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]))
  const bytes=new Uint8Array(len*2*3+44),header=new DataView(bytes.buffer)
  function str(i,s){for(const ch of s)bytes[i++]=ch.charCodeAt(0)}
  const int=(i,n)=>header.setUint32(i,n,true),short=(i,n)=>header.setUint16(i,n,true)
  str(0,'RIFF');int(4,bytes.length-8);str(8,'WAVEfmt ');int(16,16)
  short(20,1);short(22,2);int(24,hz);int(28,hz*6);short(32,6);short(34,24)
  str(36,'data');int(40,bytes.length-44)
  let j=44
  for(let i=0;i<l.length;i++)for(const channel of [l,r]){
   let v=Math.round(channel[i]*.95*8388607/peak)
   bytes[j++]=v;bytes[j++]=v>>8;bytes[j++]=v>>16
  }
  let s=''
  for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384))
  return {bytes:btoa(s),peak,rms}
 },{inputs,tracks,lines})
 write('work/mix.wav',Buffer.from(bytes,'base64'))
 write('work/cues.json',JSON.stringify(tracks,null,2))
 console.log({peak,rms})
 const stamp=t=>new Date(Math.round(1000*t)).toISOString().slice(11,23).replace('.',',')
 write('broadcast.srt',lines.map(([id,t,d,caption],i)=>(i+1)+'\n'+stamp(t)+' --> '+stamp(t+d)+'\n'+caption+'\n').join('\n'))
}finally{await browser.close()}
