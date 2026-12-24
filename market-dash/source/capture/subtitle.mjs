import {writeFileSync,renameSync,mkdirSync,existsSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
const stamp=t=>new Date(t).toISOString().slice(11,23).replace('.',',')
for(const len of [45,35]){
 const head=len===45?5267:0,tail=len===45?10000:0
 const rows=[[130,1440,'欢迎光临！'],[2180+head,5430+head,'限时特卖开始啦，欢迎选购！'],[5780+head,6950+head,'慢点儿啊！'],[32730+tail,33970+tail,'谢谢光临！']]
 const name='超市大作战-'+(len===45?'45秒宣传介绍':'35秒实机集锦')
 const captions='capture/'+len+'.srt'
 writeFileSync(captions,rows.map(([a,b,t],i)=>(i+1)+'\n'+stamp(a)+' --> '+stamp(b)+'\n'+t+'\n').join('\n'))
 const src='capture/final-'+len+'.mp4',dst='dist/'+name+'.mp4'
 if(!existsSync(src))renameSync(dst,src)
 const result=spawnSync('ffmpeg',['-y','-hide_banner','-loglevel','error','-i',src,'-i',captions,'-map','0:v:0','-map','0:a:0','-map','1:s:0','-c:v','copy','-c:a','copy','-c:s','mov_text','-disposition:s:0','0','-metadata:s:s:0','language=zho','-metadata:s:s:0','handler_name=中文广播','-metadata','title='+name,'-movflags','+faststart',dst],{stdio:'inherit'})
 if(result.status)throw Error('mux failed')
}
