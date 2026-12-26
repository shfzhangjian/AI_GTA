// Optional local origin for camera input. Only the game and local pose runtime are exposed.
const http=require('node:http')
const fs=require('node:fs')
const path=require('node:path')
const {spawn}=require('node:child_process')
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.wasm':'application/wasm','.task':'application/octet-stream'}
const files=new Map([['/','冰雪大世界.html']])
for(const file of fs.readdirSync(path.join(__dirname,'pose')))if(types[path.extname(file)])files.set('/pose/'+file,'pose/'+file)
const port=Number(process.env.FROSTLIGHT_PORT||38726)
const server=http.createServer((req,res)=>{
 const key=req.url.split('?')[0]
 const file=files.get(key)
 if(!file||!['HEAD','GET'].includes(req.method)||req.headers.host!=='127.0.0.1:'+port){
   res.writeHead(404);res.end();return
 }
 const name=path.join(__dirname,file)
 res.writeHead(200,{'Content-Type':types[path.extname(name)],'Content-Length':fs.statSync(name).size,'X-Content-Type-Options':'nosniff','Cache-Control':'no-cache'})
 if(req.method==='HEAD'){res.end();return}
 fs.createReadStream(name).pipe(res)
})
server.on('error',e=>{console.error(e.message);process.exitCode=1})
server.listen(port,'127.0.0.1',()=>{
 const address='http://127.0.0.1:'+port+'/'
 console.log('Aurora Bay | '+address+' | Close this window to stop.')
 if(process.platform==='win32'&&!process.argv.includes('--test'))spawn('rundll32.exe',['url.dll,FileProtocolHandler',address],{stdio:'ignore',windowsHide:true}).unref()
})
