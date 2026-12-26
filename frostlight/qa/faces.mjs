import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
const server=createServer(async(req,res)=>{
  if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end('<link rel="icon" href="data:,"><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js"}}</script>');return}
  if(!/^\/(src|node_modules\/three\/build)\/[\w.\-]+\.js$/.test(req.url))return res.writeHead(404).end()
  try{res.setHeader('Content-Type','text/javascript');res.end(await readFile('.'+req.url))}catch{res.writeHead(404).end()}
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try {
  const page=await browser.newPage({viewport:{width:1600,height:1440}})
  page.on('pageerror',error=>console.log(error))
  page.on('console',msg=>console.log(msg.text().slice(0,400)))
  await page.goto('http://127.0.0.1:'+server.address().port)
  await page.evaluate(async()=>{
    const T=await import('three')
    const {createPerson}=await import('/src/people.js')
    const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
    r.setSize(1600,1440)
    r.toneMapping=T.ACESFilmicToneMapping
    r.toneMappingExposure=1.04
    document.body.style.margin=0
    document.body.appendChild(r.domElement)
    const scene=new T.Scene()
    scene.background=new T.Color(0x233d5d)
    const camera=new T.OrthographicCamera(-.26,.26,.234,-.234,.1,10)
    scene.add(new T.HemisphereLight(0xc8e0ff,0x8992e9,1.68))
    const moon=new T.DirectionalLight(0xffefdb,2.05)
    moon.position.set(-50,85,36)
    const rim=new T.DirectionalLight(0x668eff,1.5)
    rim.position.set(30,23,-41)
    scene.add(moon,rim)
    const palette=[0xff521e,0x03def6,0xf94ba2,0x9ded38]
    r.setScissorTest(true)
    const actors=palette.map((c,i)=>createPerson(i,c))
    for(let row=0;row<4;row++)for(let i=0;i<4;i++){
      const p=actors[i]
      scene.add(p.root)
      const t=[.86,2.14,4.35,6.77][row]
      const motion=row===2?{impact:{duration:1.2,age:i%2===0?.055:.398,fall:true,strength:1,side:1}}:{}
      p.update(row===1?'wave':row===3?'ski':'idle',t,row===3?19:0,0,motion)
      p.root.rotation.y=Math.PI+[0,.36,-.07,-.77][row]
      p.root.updateMatrixWorld()
      const center=p.bones[1].getWorldPosition(new T.Vector3()).add(new T.Vector3(0,.015,0))
      camera.position.copy(center).add(new T.Vector3(0,.18,2))
      camera.lookAt(center)
      r.setViewport(i*400,(3-row)*360,400,360)
      r.setScissor(i*400,(3-row)*360,400,360)
      r.render(scene,camera)
      scene.remove(p.root)
    }
  })
  await page.screenshot({path:'qa/faces.png'})
}finally{await browser.close();server.close()}
