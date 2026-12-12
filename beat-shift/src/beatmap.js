// On-device analysis. The original bytes are only used for decoding and for a
// stable track ID, even on HTTP LAN pages without access to crypto.subtle.
export const MAX_TRACK_BYTES = 32 * 1024 * 1024
const RATE = 200 // onset grid in Hz
const clamp = (value, lo, hi) => Math.min(hi, Math.max(lo, value))
const quantile = (values, q) => {
  if (!values.length) return 0
  const sorted = Float32Array.from(values).sort()
  return sorted[Math.floor((sorted.length-1)*q)]
}

export function trackId(bytes) {
  // Two independent 32-bit hashes of the encoded data. This ID is for matching
  // identical song files across clients, not for authenticating a player.
  let a = 0x811c9dc5, b = 0x9e3779b1
  for (let i=0; i<bytes.length; i++) {
    a = Math.imul(a ^ bytes[i], 0x01000193)
    b = Math.imul(b + bytes[i], 0x5bd1e995)
    b ^= b >>> 15
  }
  return [a,b].map(x => (x>>>0).toString(16).padStart(8,'0')).join('')
}

// Two crossover filters split each 5 ms frame into bass, middle and high
// bands. The onset detector uses energy changes, not absolute loudness.
function features(buffer) {
  const {sampleRate:sr, length} = buffer
  const left = buffer.getChannelData(0)
  const right = buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : left
  const n = Math.ceil(length * RATE / sr)
  const wave = Array(160).fill(0), bands = [0,1,2].map(()=>new Float32Array(n))
  const lowAlpha = 1-Math.exp(-2*Math.PI*165/sr), midAlpha = 1-Math.exp(-2*Math.PI*1850/sr)
  let low=0, mid=0, peak=0, total=0, sample=0
  for(let frame=0;frame<n;frame++){
    const end = Math.min(length, Math.round((frame+1)*sr/RATE))
    let l=0,m=0,h=0,s=0
    const count=end-sample
    for(;sample<end;sample++){
      const a = left[sample], b = right[sample], x=.6*a+.4*b
      low += (x-low)*lowAlpha
      mid += (x-mid)*midAlpha
      l += low*low
      m += (mid-low)*(mid-low)
      h += (x-mid)*(x-mid)
      s += .5*(a*a+b*b)
    }
    bands[0][frame]=Math.sqrt(l/count)
    bands[1][frame]=Math.sqrt(m/count)
    bands[2][frame]=Math.sqrt(h/count)
    total+=s
    const bin=Math.floor(frame*wave.length/n)
    wave[bin]=Math.max(wave[bin],Math.sqrt(s/count))
    peak=Math.max(peak,wave[bin])
  }
  if (!(peak>.0001) || !Number.isFinite(peak)) throw new Error('没有检测到可播放的声音，请换一首歌')
  for(let i=0;i<wave.length;i++) wave[i]=Math.sqrt(wave[i]/peak)
  const flux = new Float32Array(n), family = new Uint8Array(n)
  const strongest = new Float32Array(n)
  bands.forEach((band,index)=>{
    const floor = Math.max(peak*.01,quantile(band,.93)*.24)
    let last=0
    for(let i=0;i<n;i++){
      const e=Math.log1p(band[i]/floor)
      // A fast attack and slow release reject secondary peaks of the same kick.
      const d=Math.max(0,e-last)*[1,.8,.55][index]
      last=Math.max(e,last*.86+e*.14)
      flux[i]+=d
      if(d>strongest[i]){strongest[i]=d;family[i]=index}
    }
  })
  // Pick local attacks, then give sustained sections and loud choruses
  // comparable influence over the result.
  const events=[]
  let moving=0
  for(let i=0;i<n;i++){
    moving+=.025*(flux[i]-moving)
    if(flux[i]<.07+1.45*moving || flux[i]<flux[i-1] || flux[i]<flux[i+1]) continue
    const w=flux[i]/(.15+moving), prior=events.at(-1)
    if(prior && i-prior.frame<12) {
      if(w<=prior.w) continue
      events.pop()
    }
    events.push({frame:i,w})
  }
  const norm=quantile(events.map(e=>e.w),.9)||1
  for(const e of events)e.w=Math.min(1.4,e.w/norm)
  const ref=quantile(events.map(e=>flux[e.frame]),.85)||1
  return {wave,events,flux,family,ref,gain:clamp(.19/Math.sqrt(total/length),.68,2.5)}
}

// Find tempo candidates from the distribution of intervals between attacks.
// Multiple lags make this robust to a missed drum or a syncopated subdivision.
function candidates(events) {
  const span=7*RATE
  const hist=new Float64Array(span+1)
  for(let i=1;i<events.length;i++){
    const p=events[i]
    for(let j=i-1;j>=0;j--){
      const q=events[j], d=p.frame-q.frame
      if(d>span)break
      hist[d]+=p.w*q.w
    }
  }
  const smoothed=hist.map((_,i)=>{
    let v=0
    for(let d=-9;d<=9;d++)v+=(hist[i+d]||0)*Math.exp(-d*d/32)
    return v
  })
  const options=[]
  for(let k=700;k<=1800;k++){
    const bpm=k/10, period=60*RATE/bpm
    let score=0
    for(let n=1;n<=8;n++){
      const t=period*n, i=Math.floor(t), frac=t-i
      score+=(smoothed[i]*(1-frac)+smoothed[i+1]*frac)/Math.sqrt(n)
    }
    options.push({bpm,score})
  }
  options.sort((a,b)=>b.score-a.score)
  const top=[]
  for(const option of options){
    if(!top.some(v=>Math.abs(v.bpm-option.bpm)<2)) top.push(option)
    if(top.length===6)break
  }
  return top
}

// Fold attack times onto a single beat. Measure both coverage and alignment:
// a tempo twice as fast leaves half the beats empty, while a tempo twice as
// slow misses half the attacks.
function pulseFit(events,bpm,bins) {
  const period=60*RATE/bpm
  bins.fill(0)
  for(const e of events)bins[Math.floor((e.frame%period)*bins.length/period)%bins.length]+=e.w
  let best=-1, center=0
  for(let i=0;i<bins.length;i++){
    let value=0
    for(let j=-6;j<=6;j++)value+=bins[(i+j+bins.length)%bins.length]*(7-Math.abs(j))
    if(value>best){best=value;center=(i+.5)*period/bins.length}
  }
  let sum=0, drift=0
  for(const event of events){
    const diff=event.frame-center-Math.round((event.frame-center)/period)*period
    const w=event.w*Math.max(0,1-diff*diff/36)
    sum+=w;drift+=diff*w
  }
  return {strength:sum/Math.sqrt(1+(events.at(-1).frame-events[0].frame)/period),phase:center+drift/(sum||1)}
}

function detect(events) {
  if(events.length<4) return {bpm:120,offset:(events[0]?.frame||0)/RATE,confidence:0}
  const start=events.find(e=>e.w>=.22)?.frame||0
  const sample=events.filter(e=>e.frame>=start && e.frame<start+RATE*120 && e.w>.12)
  if(sample.length<4)return {bpm:120,offset:start/RATE,confidence:0}
  const choices=candidates(sample), hist=new Float64Array(128)
  let best={score:-1}
  for(const choice of choices){
    const correlation=choice.score/(choices[0].score||1)
    for(let step=-30;step<=30;step++){
      const bpm=clamp(Math.round(choice.bpm*100)+step*2,7000,18000)/100
      const {strength,phase}=pulseFit(sample,bpm,hist)
      const score=strength*(.5+.5*correlation)
      if(score>best.score)best={score,bpm,phase,strength}
    }
  }
  // Refine the pulse spacing by fitting the actual onsets, down to 0.01 BPM.
  const spacing=RATE*60/best.bpm
  let wt=0,x=0,y=0,xx=0,xy=0
  for(const e of sample){
    const n=Math.round((e.frame-best.phase)/spacing)
    const residual=e.frame-best.phase-n*spacing
    const w=e.w*Math.max(0,1-(residual/9)**2)
    wt+=w;x+=w*n;y+=w*e.frame;xx+=w*n*n;xy+=w*n*e.frame
  }
  const fitted=(wt*xy-x*y)/(wt*xx-x*x)
  let bpm=best.bpm
  if(fitted>0 && Math.abs(fitted-spacing)<.5)bpm=clamp(Math.round(RATE*6000/fitted)/100,70,180)
  if(Math.abs(bpm-Math.round(bpm))<.035)bpm=Math.round(bpm)
  const {phase,strength}=pulseFit(sample,bpm,hist), period=RATE*60/bpm
  const first=sample.find(e=>e.w>.23 && Math.abs(e.frame-phase-Math.round((e.frame-phase)/period)*period)<11)
  const offset=phase+Math.round(((first?.frame??start)-phase)/period)*period
  const energy=sample.reduce((s,e)=>s+e.w*e.w,0)
  const confidence=clamp(strength/Math.sqrt(energy)*Math.min(1,sample.length/9),0,1)
  return {bpm,offset:Math.max(0,Math.round(offset/RATE*1000)/1000),confidence}
}

function accentGrid(song) {
  const {features:{flux,family,ref},loopBeats,bpm,offset}=song
  let grid=''
  for(let i=0;i<256;i++){
    const frame=Math.round((offset+(i%(loopBeats*2))*30/bpm)*RATE)
    let loudest=0, shape=3
    for(let j=Math.max(0,frame-6);j<=Math.min(frame+8,flux.length-1);j++){
      const score=flux[j]*(1-.04*Math.abs(j-frame))
      if(score>loudest){loudest=score;shape=family[j]}
    }
    const strength=clamp(Math.round(3*loudest/ref),0,3)
    grid+=(strength*4+(strength?shape:3)).toString(16)
  }
  return grid
}

export function tuneTrack(song,bpm=song.bpm,offset=song.offset) {
  bpm=clamp(Math.round((Number(bpm)||song.detectedBpm)*100)/100,70,180)
  const latest=Math.floor((song.duration-4*60/bpm)*1000)/1000
  offset=clamp(Math.round((Number(offset)||0)*1000)/1000,0,latest)
  const loopBeats=clamp(4*Math.floor((song.duration-offset)*bpm/240+1e-7),4,128)
  const tuned={...song,bpm,offset,loopBeats}
  tuned.grid=accentGrid(tuned)
  return tuned
}

export function analyzeTrack(buffer,title,id) {
  if(buffer.duration<4 || buffer.duration>600)throw new Error('请选择 4 秒至 10 分钟的音乐')
  if(buffer.numberOfChannels>2)throw new Error('请选择单声道或立体声音乐')
  const {events,wave,gain,...analysis}=features(buffer)
  const {bpm,offset,confidence}=detect(events)
  const song=tuneTrack({title,id,duration:buffer.duration,buffer,wave,gain,features:analysis,confidence},bpm,offset)
  return {...song,detectedBpm:song.bpm,detectedOffset:song.offset}
}

export async function decodeTrack(arrayBuffer,title='我的音乐') {
  if(!arrayBuffer?.byteLength)throw new Error('文件为空，请重新选择')
  if(arrayBuffer.byteLength>MAX_TRACK_BYTES)throw new Error('请选择不超过 32 MB 的音乐文件')
  const id=trackId(new Uint8Array(arrayBuffer))
  let buffer
  try {
    // A fixed rate bounds memory use on phones and yields consistent grids.
    const offline=new OfflineAudioContext(2,1,32000)
    buffer=await offline.decodeAudioData(arrayBuffer)
  }catch{
    throw new Error('无法解码这段音乐，请换用 MP3、WAV 或 M4A 文件')
  }
  return analyzeTrack(buffer,title,id)
}
