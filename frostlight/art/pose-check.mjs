import { build } from 'esbuild'
import { chromium } from 'playwright'
const src = `
import * as T from 'three'
import { createPerson } from './src/people.js'
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
r.setSize(1800,1200)
r.toneMapping=T.ACESFilmicToneMapping
r.toneMappingExposure=1.12
document.body.style.margin=0
document.body.appendChild(r.domElement)
const scene=new T.Scene()
scene.background=new T.Color(0x213857)
const camera=new T.OrthographicCamera(-4.5,4.5,3,-3,.1,40)
camera.position.set(0,3.42,14)
camera.lookAt(0,3,0)
const hemi=new T.HemisphereLight(0xc6ecff,0x7b7bb3,1.85)
const sun=new T.DirectionalLight(0xffecd7,2.25)
sun.position.set(5,7,4)
const rim=new T.DirectionalLight(0x3ad6ff,2.5)
rim.position.set(-5,4,-3)
scene.add(hemi,sun,rim)
const palette=[0xff521e,0x03def6,0xf94ba2,0x9ded38,0xad6aff,0xff9933]
const poses=['idle','idle','idle','idle','idle','idle','walk','run','jump','skate','ski','push','sit','tube','curl','throw','wave','rideWave']
poses.forEach((mode,i)=>{
  const p=createPerson(i,palette[i%6])
  p.root.rotation.y=i<6 ? [0,Math.PI,Math.PI+.6,-.36,2.66,.43][i] : (i===16 ? 3.6 : i===17 ? 2.42 : 2.09)
  p.root.position.set((i%6-2.5)*1.49,4.07-2*Math.floor(i/6)+(i===12||i===13||i===17?.54:0),0)
  p.update(mode,2.5,3.45,.36)
  scene.add(p.root)
})
r.render(scene,camera)
console.log(r.info.render)
`
const bundle=await build({stdin:{contents:src,resolveDir:process.cwd()},bundle:true,write:false})
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
  const p=await b.newPage({viewport:{width:1800,height:1200}})
  p.on('console',msg=>console.log(msg.text()))
  p.on('pageerror',error=>console.error(error))
  await p.addScriptTag({content:bundle.outputFiles[0].text})
  await p.screenshot({path:'art/pose-preview.png'})
}finally{await b.close()}
