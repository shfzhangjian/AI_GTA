export const tracks=[
  {title:'Overdrive',bpm:120},
  {title:'Afterglow',bpm:100},
  {title:'Redline',bpm:144}
]
export const levels=['简单','普通','困难']
export const durationBeats=128, maxScore=999999
const perfect=[.102,.080,.064], good=[.215,.165,.135]
// Each character is an eighth-note slot. Notes on the backbeat match the
// drum part, the two synth gestures answer the melodic hooks.
const phrases=[
  [
    ['D...F...','D...J...','D...F...','J...K...','D...D...','F...J...','D...K...','J...F...'],
    ['D...J...','F...J...','D...K...','D...F...','J...K...','J...F...','D...F...','K...J...'],
    ['D...F...','J...F...','D...K...','D...J...','F...K...','D...J...','D...F...','K...F...']
  ],
  [
    ['D.F.J...','D.F.K...','D.J.D.F.','J...K.F.','D.F.D.F.','J.F.K...','D.F.J.F.','K...J.F.'],
    ['D...J.F.','D.F.K...','D.F..J..','K...F.J.','D.F.J...','J.F.D.F.','D...K.J.','J.F.K...'],
    ['D.F.D...','D.F.J.K.','D...D.F.','J.K.F...','D.F.K.F.','D.J.D.F.','J.F..D..','K.F.J.F.']
  ],
  [
    ['D.FJD.F.','D.F.J.K.','DJF.D.FJ','K.F.D.J.','D.F.DK.F','JDF.J.K.','D.FKDJF.','K.J.FDJ.'],
    ['D.J.F.JK','D.F.DJ.K','D.FJ.K.F','K.J.D.FJ','D.F.J.K.','J.FJD.F.','D.K.F.JF','K.F.JDK.'],
    ['D.FJD.FD','J.F.DFK.','DJF.DJF.','K.FJD.FJ','D.FKJ.DF','JDF.D.FK','D.FJDJK.','K.FDJ.FJ']
  ]
]
// For an imported song every half-beat stores one hex digit. Its high bits
// encode onset strength, its low bits the dominant frequency band. Sharing this
// tiny grid keeps the chart identical across different MP3/AAC decoders.
function importedChart(song,level) {
  const grid=song.grid, notes=[]
  let previous=-1
  const period=60/song.bpm
  for(let bar=0;bar<32;bar++){
    const options=[]
    for(let step=0;step<8;step++){
      const i=bar*8+step
      const bits=parseInt(grid?.[i]||'3',16)
      const strength=bits>>2
      // Easy charts keep a full beat between notes. Strong off-beats can
      // replace the second and fourth beats on the other two difficulties.
      if(!level && step%2) continue
      const weight=strength+(step===0?4:step===4?1.6:step%2===0?.86:0)
      options.push({i,strength,band:bits&3,weight})
    }
    options.sort((a,b)=>b.weight-a.weight || a.i-b.i)
    const accents=options.filter(n=>n.strength>=2).length
    const limit=[2,3+(accents>=4?1:0),5+(accents>=6?1:0)][level]
    const chosen=options.slice(0,limit).sort((a,b)=>a.i-b.i)
    for(const {i,band} of chosen){
      const beat=i/2
      let lane=(band+((bar>>1)%4)+(i%8===4?2:0))%4
      if(lane===previous)lane=(lane+1+bar%3)%4
      notes.push({lane,beat,time:beat*period,judged:false})
      previous=lane
    }
  }
  return notes
}

export function makeChart(track,level){
  if(track===3)return importedChart(tracks[track],level)
  const beatTime=60/tracks[track].bpm
  const notes=[]
  for(let bar=0;bar<32;bar++){
    let index=bar%8, difficulty=level
    if(bar>=4&&bar<12) index=(bar-4+track)%8
    if(bar>=12&&bar<15) difficulty=Math.max(0,level-1)
    if(bar>=16&&bar<24) index=(bar+4)%8
    if(bar>=24) index=(bar+2+track)%8
    let pattern=phrases[difficulty][track][index]
    if(bar===31) pattern=['D...K...','D.F.K...','D.F.J.K.'][level]
    for(let i=0;i<8;i++){
      if(pattern[i]==='.')continue
      const beat=bar*4+i/2
      notes.push({lane:'DFJK'.indexOf(pattern[i]),beat,time:beat*beatTime,judged:false})
    }
  }
  return notes
}
export class Round {
  constructor(track,level){
    this.level=level;this.track=track
    this.notes=makeChart(track,level)
    this.limit=good[level]
    this.stats={perfect:0,good:0,miss:0}
    this.combo=this.best=this.n=this.cursor=0
  }
  get weight(){return this.stats.perfect+.65*this.stats.good}
  get score(){return Math.round(this.weight/this.notes.length*maxScore)}
  get accuracy(){return this.n?(this.weight*100/this.n).toFixed(1)+'%':'—'}
  grade(note,result){
    note.judged=true
    this.stats[result]++; this.n++
    this.combo=result==='miss'?0:this.combo+1
    this.best=Math.max(this.best,this.combo)
    while(this.notes[this.cursor]?.judged)this.cursor++
    return result
  }
  expire(t){
    let missed=false
    while(this.notes[this.cursor] && t-this.notes[this.cursor].time>this.limit){
      this.grade(this.notes[this.cursor],'miss')
      missed=true
    }
    return missed
  }
  tap(lane,t){
    this.expire(t)
    let near=null, delta=this.limit+1e-8
    for(let i=this.cursor;i<this.notes.length;i++){
      const note=this.notes[i]
      if(note.time-t>this.limit)break
      const distance=Math.abs(note.time-t)
      if(!note.judged&&distance<delta){near=note;delta=distance}
    }
    if(!near)return null
    return this.grade(near,near.lane!==lane?'miss':delta<perfect[this.level]?'perfect':'good')
  }
}
