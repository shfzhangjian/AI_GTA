import {createServer} from 'vite'
import {chromium} from 'playwright-core'
import fs from 'node:fs'
const app=await createServer({server:{host:'127.0.0.1',port:5224}})
await app.listen()
const browser=await chromium.launch({channel:'chrome',args:['--enable-webgl','--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:1344,height:756}})
page.on('console',m=>console.log(m.text()))
page.on('pageerror',console.error)
await page.goto(app.resolvedUrls.local[0]+'qa/maps.html')
await page.evaluate(async()=>{
 const {makeWorld}=await import('/src/world.js')
 const {loadArt}=await import('/src/art.js')
 const T=await import('/node_modules/three/build/three.module.js')
 const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 r.setSize(1344,756);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.ACESFilmicToneMapping
 document.body.style.margin='0';document.body.append(r.domElement)
 const gl=r.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 console.log(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
 await loadArt()
 window.go=(id,thumb)=>{
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(thumb?49:65,16/9,.05,400)
  const world=makeWorld(scene,id);cam.position.set(...(thumb?[[7,12,36],[-10,7,26],[10,9,34]][id]:[1.7,1.65,35]))
  cam.lookAt(...(thumb?[0,4,-15]:[1.7,2.1,-8]));world.update(0,0,cam.position,0)
  r.render(scene,cam);console.log(id,r.info.render.calls,r.info.render.triangles)
  const c=document.createElement('canvas');c.width=480;c.height=270;c.getContext('2d').drawImage(r.domElement,0,0,480,270)
  return c.toDataURL('image/jpeg',.92).split(',')[1]
 }
})
for(const i of [0,1,2]){
 await page.evaluate(id=>go(id,false),i);await page.screenshot({path:'qa/map'+i+'.jpg',quality:90})
 const data=await page.evaluate(id=>go(id,true),i);fs.writeFileSync('public/map'+i+'.jpg',Buffer.from(data,'base64'))
}
}finally{await browser.close();await app.close()}
