// Run after producing webmedia/{feature,trailer} with cinema_hls.py.
// Publish the playlists on the same origin as the player for native iOS HLS.
// Keep the first eight seconds on the site too. No film is inside the game bundle.
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const {readFileSync:read,writeFileSync:write,copyFileSync:copy,mkdirSync:make}=fs
const url='https://raw.githubusercontent.com/shfzhangjian/AI_GTA/vanguard-cinema-v1'
for(const film of ['feature','trailer']){
 const src='webmedia/'+film,dest='cinema/streams/'+film
 make(dest,{recursive:true})
 copy(src+'/master.m3u8',dest+'/master.m3u8')
 for(const q of ['480','720']){
  const a=src+'/'+q,b=dest+'/'+q
  make(b,{recursive:true})
  copy(a+'/init.mp4',b+'/init.mp4')
  const playlist=read(a+'/index.m3u8','utf8')
  if(!playlist.includes('#EXT-X-ENDLIST'))throw Error('Incomplete playlist')
  const online=playlist.replace(/^(\d{4})\.m4s$/gm,(file,id)=>{
    if(!fs.statSync(a+'/'+file).size)throw Error('Empty segment')
    if(Number(id)<2){copy(a+'/'+file,b+'/'+file);return file}
    return url+'/'+film+'/'+q+'/'+file
  })
  write(b+'/index.m3u8',online)
 }
 const cues=read('feature/work/'+film+'.fx.srt','utf8').replace(/^\uFEFF/,'').replace(/(\d\d:\d\d:\d\d),(\d{3})/g,'$1.$2')
 write('cinema/'+film+'.vtt','WEBVTT\n\n'+cues.trimEnd()+'\n')
}
const {chapters}=JSON.parse(read('feature/project.json','utf8'))
write('cinema/chapters.js','const sceneList = '+JSON.stringify(chapters,null,1)+'\n')
