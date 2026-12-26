// Retain the original playback timing and sound. Omit map selection and the countdown.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
const base='qa/collision-final', dest='qa/collision-cut'
const take=JSON.parse(readFileSync(base+'/session.json','utf8'))
assert.deepEqual(take.errors,[])
assert.equal(take.marks.length,7)
const cuts=[['start',0,Math.min(2.8,take.marks[0].sec-.09)]]
const lengths={pile:6.84,ski:6.13,rail:7.53,ice:7.01,pass:6.61,four:7.11}
for(const m of take.marks.slice(1)){
  assert(m.hits.some(v=>v&&v[1]),'No fall in '+m.label)
  cuts.push([m.label,m.sec+.075,m.sec+lengths[m.label]])
}
const audioFile='cut.wav',fps=30,marks=[],frames=[],chains=[]
let elapsed=0
for(const [i,[label,start,end]] of cuts.entries()){
  const count=Math.floor((end-start)*fps),length=count/fps
  marks.push({label,sec:elapsed})
  let j=0
  for(let k=0;k<count;k++){
    const at=(start+k/fps)*1000
    while(take.frames[j+1]?.at<=at)j++
    const frame=take.frames[j]
    frames.push({file:'../collision-final/'+frame.file,at:Math.floor((elapsed+k/fps)*1000000)/1000})
  }
  const offset=start+Math.max(0,take.first-take.audioStart)/1000
  chains.push('[a'+i+']atrim=start='+offset+':duration='+length+',asetpts=PTS-STARTPTS,afade=t=in:d=0.026,afade=t=out:st='+(length-.045)+':d=0.043[c'+i+']')
  elapsed+=length
}
frames.push({file:frames.at(-1).file,at:elapsed*1000})
mkdirSync(dest,{recursive:true})
const pad=key=>cuts.map((_,i)=>'['+key+i+']').join('')
const graph=['[0:a]adelay='+Math.max(0,Math.round(take.audioStart-take.first))+':all=1,asplit='+cuts.length+pad('a'),...chains,pad('c')+'concat=n='+cuts.length+':v=0:a=1[out]'].join(';')
const r=spawnSync('ffmpeg',['-v','error','-y','-i',base+'/audio.webm','-filter_complex',graph,'-map','[out]','-c:a','pcm_s16le',dest+'/'+audioFile],{windowsHide:true,stdio:'inherit'})
assert.equal(r.status,0)
writeFileSync(dest+'/session.json',JSON.stringify({first:0,audioStart:0,audioFile,frames,marks,errors:[]}))
process.argv[2]='collision-cut'
process.argv[3]='极光湾-碰撞与表情实机.mp4'
await import('./encode.mjs')
