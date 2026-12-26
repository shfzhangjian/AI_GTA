// Side and three-quarter views for take-off and recovery inspection.
import {readFileSync,existsSync} from 'node:fs'
import {chromium} from 'playwright'
import {build} from 'esbuild'
const source=readFileSync('assets/athlete.glb').toString('base64')
const js=await build({stdin:{resolveDir:process.cwd(),contents:`
 import * as T from 'three'
 import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
 import {pose,createAthlete} from './src/athlete.js'
 import {sampleAction,moves} from './src/motions.js'
 const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 r.setSize(1440,810);r.autoClear=false;r.setScissorTest(true)
 document.body.style.margin=0;document.body.append(r.domElement)
 const scene=new T.Scene();scene.background=new T.Color(0xd3f6ff)
 scene.add(new T.HemisphereLight(0xfffcf2,0xffddbc,1.82))
 const light=new T.DirectionalLight(0xfff6eb,2.04);light.position.set(-1,4,4);scene.add(light)
 const camera=new T.OrthographicCamera(-1.55,1.55,1.16,-1.16,.01,25)
 const sand=new T.Mesh(new T.BoxGeometry(4,.18,2),new T.MeshBasicMaterial({color:0xeecc90}))
 sand.position.y=-.09;scene.add(sand)
 const ball=new T.Mesh(new T.SphereGeometry(.108,24,18),new T.MeshStandardMaterial({color:0xffffeb}))
 scene.add(ball)
 new GLTFLoader().parse(Uint8Array.from(atob('${source}'),c=>c.charCodeAt(0)).buffer,'',data=>{
  const g=createAthlete(data.scene,0);scene.add(g)
  window.render=(action,angle)=>{
   const phases=[.1,.165,.23,.28,.36,.47,.545,.628,.677,.715,.75,.827]
   for(let j=0;j<phases.length;j++){
    const t=phases[j],a=sampleAction(action,t)
    g.rotation.y=angle;pose(g,a)
    ball.visible=t===moves[action].contact
    if(ball.visible)ball.position.set(...moves[action].offset).applyQuaternion(g.quaternion)
    camera.position.set(0,1.23,5);camera.lookAt(0,.95,0)
    const x=(j%4)*360,y=540-Math.floor(j/4)*270
    r.setViewport(x,y,360,270);r.setScissor(x,y,360,270)
    r.clear();r.render(scene,camera)
   }
  }
 })
`},write:false,bundle:true})
const opts={headless:true,args:['--enable-unsafe-swiftshader']}
if(!existsSync(chromium.executablePath()))opts.channel='chrome'
const browser=await chromium.launch(opts)
try{
 const page=await browser.newPage({viewport:{width:1440,height:810}})
 await page.setContent('<body></body>')
 await page.addScriptTag({content:js.outputFiles[0].text})
 await page.waitForFunction(()=>window.render)
 for(const [name,angle] of [['dive',1.57],['pancake',1.04]]){
  await page.evaluate(([name,angle])=>window.render(name,angle),[name,angle])
  await page.screenshot({path:'qa/bake-'+name+'.png'})
 }
}finally{await browser.close()}
