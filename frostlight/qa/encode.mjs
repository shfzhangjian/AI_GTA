import fs from 'node:fs'
import path from 'node:path'
import {spawn,spawnSync} from 'node:child_process'
import {once} from 'node:events'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../',import.meta.url))
const folder=path.join(root,'qa',process.argv[2]||'realtime')
const {frames,first,audioStart,marks,errors,audioFile='audio.webm'}=JSON.parse(fs.readFileSync(path.join(folder,'session.json')))
const audio=path.join(folder,audioFile)
const fps=30
const length=(frames.at(-1).at+.01)*.001
const offsets=frames.slice(1).map((f,i)=>f.at-frames[i].at).sort((a,b)=>a-b)
const file=path.join(root,process.argv[3]||'极光湾-四人局域网实机.mp4')
console.log({frames:frames.length,sourceFPS:frames.length/length,length,delay:(audioStart-first)/1000,errors,marks,p50:offsets[Math.floor(offsets.length*.5)],p95:offsets[Math.floor(offsets.length*.95)],largest:offsets.at(-1)})
const params='I=-19:LRA=10:TP=-1.7'
const levels=spawnSync('ffmpeg',['-hide_banner','-i',audio,'-af','loudnorm='+params+':print_format=json','-f','null','-'],{encoding:'utf8',windowsHide:true}).stderr
const stats=JSON.parse(levels.slice(levels.lastIndexOf('{')))
console.log(stats)
const norm='loudnorm='+params+':measured_I='+stats.input_i+':measured_LRA='+stats.input_lra+':measured_TP='+stats.input_tp+':measured_thresh='+stats.input_thresh+':offset='+stats.target_offset+':linear=true'
const stream=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','-','-i',audio,'-map','0:v:0','-map','1:a:0','-vf','scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-c:v','libx264','-preset','fast','-crf','18','-af',norm+',aresample=48000,adelay='+Math.max(0,Math.round(audioStart-first))+':all=1,apad','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',file],{windowsHide:true,stdio:['pipe','ignore','inherit']})
let cursor=0
const exit=once(stream,'exit')
for(let frame=0;frame<Math.round(length*fps);frame++){
 const now=frame*1000/fps
 while(cursor+1<frames.length&&frames[cursor+1].at<=now)cursor++
 const data=fs.readFileSync(path.join(folder,frames[cursor].file))
 if(!stream.stdin.write(data))await once(stream.stdin,'drain')
}
stream.stdin.end()
const [code]=await exit
if(code!==0)throw new Error('ffmpeg exit '+code)
console.log(file,fs.statSync(file).size)
