import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
const port=Number(process.env.PORT||5134)
createServer((req,res)=>{
  if(req.url.startsWith('/favicon')) return res.writeHead(204).end()
  try {
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
    res.end(readFileSync(new URL('./index.html',import.meta.url)))
  } catch {res.end('Run npm run build')}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
