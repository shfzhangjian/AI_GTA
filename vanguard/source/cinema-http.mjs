import fs from 'node:fs'
import {join, dirname, extname} from 'node:path'

const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.webp':'image/webp','.vtt':'text/vtt; charset=utf-8','.m3u8':'application/vnd.apple.mpegurl','.m4s':'video/iso.segment','.mp4':'video/mp4'}
const allowed=/^(?:index\.html|screen\.css|(?:chapters|player|hls\.light\.min)\.js|(?:moon|dawn)\.webp|stills\/[1-6]\.webp|(?:feature|trailer)\.vtt|streams\/(?:feature|trailer)\/(?:master\.m3u8|(?:480|720)\/(?:index\.m3u8|init\.mp4|\d{4}\.m4s)))$/

// A locally installed copy of the media branch can also run entirely offline.
export function serveCinema(req,res,path,root){
 if(req.method!=='HEAD'&&req.method!=='GET'){res.writeHead(405);return res.end()}
 if(path==='/cinema'){res.writeHead(308,{Location:'/cinema/'+req.url.slice(path.length)});return res.end()}
 const name=path.slice(8)||'index.html'
 if(!allowed.test(name)){res.writeHead(404);return res.end()}
 const base=dirname(root)
 const offline=join(base,'../webmedia')
 const fromDisk=name.startsWith('streams/')&&fs.existsSync(join(offline,name.split('/')[1],'master.m3u8'))
 const file=fromDisk?join(offline,name.slice(8)):join(base,'cinema',name)
 fs.stat(file,(err,stat)=>{
   if(err||!stat.isFile()){res.writeHead(404);return res.end()}
   const ext=extname(name),size=stat.size
   res.setHeader('Content-Type',types[ext])
   res.setHeader('Cache-Control',/\.(m4s|webp|mp4)$/.test(name)?'public, max-age=86400':'no-cache')
   res.setHeader('Accept-Ranges','bytes')
   let start=0,end=size-1
   if(req.headers.range){
     const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range)
     if(m){
       if(!m[1])start=Math.max(0,size-Number(m[2]))
       else{start=Number(m[1]);if(m[2])end=Math.min(end,Number(m[2]))}
     }
     if(!m||start>end){res.writeHead(416,{'Content-Range':'bytes */'+size});return res.end()}
     res.statusCode=206;res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)
   }
   res.setHeader('Content-Length',end-start+1)
   if(req.method==='HEAD')return res.end()
   const body=fs.createReadStream(file,{start,end})
   body.on('error',()=>res.destroy())
   res.on('close',()=>body.destroy())
   body.pipe(res)
 })
}
