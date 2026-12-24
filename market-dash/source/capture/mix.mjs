import {spawnSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
// All tracks are local Sound recordings used by the game. Recut to the
// edited picture using the game event log; no synthesized sound sources.
for(const long of [false,true]){
 const seconds=long?45:35,delta=long?158/30:0,late=long?10:0
 const cues=[]
 const add=(name,start,duration,gain,fadeIn=.009,fadeOut=.025,seek=0)=>cues.push({name,start,duration,gain,fadeIn,fadeOut,seek})
 add('christmas',0,18.35+late,.64,.06,.53)
 add('spring',17.88+late,11.94,.56,.43,.37)
 add('christmas',29.36+late,5.64,.68,.36,.67,24.19)
 add('market',0,seconds,.222,.38,1.63)
 add('welcome',.13,1.33,.91)
 add('sale',2.18+delta,3.26,.90)
 add('careful',5.78+delta,1.16,1.03)
 add('thanks',32.73+late,1.25,1.04)
 if(long){
   add('scan',2.19,.39,.21)
   add('pick',3.53,.99,.24)
   add('scan',5.52,.39,.23)
   add('roll',24.45,3.5,.251,.31,.23)
   add('pick',25.49,1.2,.392)
   add('pick',27.01,1.2,.34)
 }
 for(const [from,to] of [[3.06,4.02],[4.44,5.86],[7.38,8.78],[9.72,11.6],[12.53,14.65],[15.66,18.05]])add('roll',from+delta,to-from,.165,.126,.126)
 for(const t of [112,193,255,289,434])add('pick',t/30+delta,1.18,.348)
 add('fall',6.09+delta,1.1,.51)
 add('ding',12.29+delta,1.73,.43)
 add('roll',19.38+late,2.85,.21,.2,.2)
 add('pick',21.38+late,1.12,.3)
 add('pick',23.05+late,1.17,.43)
 add('roll',24.39+late,2.35,.185,.25,.22)
 for(const t of [25.02,27.08,27.38,31.72,32.23])add('scan',t+late,.447,.32)
 const args=['-v','error','-y'],parts=[]
 cues.forEach(({name,start,duration,gain,fadeIn,fadeOut,seek},i)=>{
  if(duration>30)args.push('-stream_loop','1')
  args.push('-ss',String(seek),'-t',String(duration),'-i','../public/audio/'+name+'.mp3')
  parts.push(`[${i}:a]aformat=sample_rates=48000:sample_fmts=fltp:channel_layouts=stereo,asetpts=PTS-STARTPTS,afade=t=in:d=${fadeIn},afade=t=out:st=${duration-fadeOut}:d=${fadeOut},volume=${gain},adelay=${Math.round(start*1000)}:all=1[t${i}]`)
 })
 parts.push(cues.map((v,i)=>'[t'+i+']').join('')+`amix=inputs=${cues.length}:normalize=0,alimiter=limit=0.93:attack=3:release=70:latency=1,atrim=duration=${seconds}[a]`)
 const name=long?'promo-mix':'mix'
 writeFileSync(name+'.json',JSON.stringify(cues,null,2))
 const r=spawnSync('ffmpeg',[...args,'-filter_complex',parts.join(';'),'-map','[a]','-ar','48000','-c:a','pcm_s24le',name+'.wav'],{stdio:'inherit'})
 if(r.status)process.exit(1)
}
