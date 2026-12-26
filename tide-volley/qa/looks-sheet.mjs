import {chromium} from 'playwright'
import {build} from 'esbuild'
import {readFileSync,existsSync} from 'node:fs'
import roster from '../art/roster.json' with {type:'json'}
const glb=readFileSync('assets/athlete.glb').toString('base64')
const code=await build({stdin:{contents:`
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {pose,createAthlete,dress} from './src/athlete.js'
import {moves,sampleAction} from './src/motions.js'
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
document.body.style.margin=0
document.body.append(r.domElement)
const scene=new T.Scene()
scene.background=new T.Color(0x89d8ee)
const sky=new T.HemisphereLight(0xfffafd,0xffe1bc,1.72)
scene.add(sky)
const d=new T.DirectionalLight(0xfffafa,1.74)
d.position.set(-4,8,5)
scene.add(d)
const rim=new T.DirectionalLight(0x9cdfff,1.6)
rim.position.set(1,3,-4)
scene.add(rim)
const eye=new T.OrthographicCamera(-1,1,1,-1,.01,40)
const ball=new T.Mesh(new T.SphereGeometry(.108,32,24),new T.MeshStandardMaterial({color:0xf1ffec}))
scene.add(ball)
new GLTFLoader().parse(Uint8Array.from(atob('${glb}'),c=>c.charCodeAt(0)).buffer,'',data=>{
 const kits=${JSON.stringify(roster.map(h=>h.default))}
 const teams=Array.from({length:kits.length*4},()=>createAthlete(data.scene,0))
 console.log(JSON.stringify(data.scene.getObjectByName('Body').children[0].morphTargetDictionary))
 r.autoClear=false
 window.draw=(actions,w,h,span,cy,cols)=>{
    const rows=actions.length/cols
    r.setSize(w*cols,h*rows)
    r.setScissorTest(true)
    for(let i=0;i<actions.length;i++){
      let [hero,dir,action='hold',style=kits[hero],phase=moves[action]?.contact??.5]=actions[i]
      const g=teams[i];scene.add(g)
      g.rotation.y=dir
      dress(g,style,hero)
      const m=moves[action]
      const sample=m?sampleAction(action,phase):{action,time:.5,look:0}
      pose(g,sample)
      const pos=m&&Math.abs(phase-m.contact)<.003?m.offset:null
      ball.visible=!!pos
      if(pos)ball.position.set(...pos).applyQuaternion(g.quaternion)
      const x=i%cols*w,y=(rows-1-Math.floor(i/cols))*h
      r.setViewport(x,y,w,h);r.setScissor(x,y,w,h)
      r.clear()
      eye.position.set(0,cy+.32,4)
      eye.lookAt(0,cy,0)
      eye.left=-span*w/h*.5;eye.right=-eye.left;eye.top=span*.5;eye.bottom=-eye.top
      eye.updateProjectionMatrix()
      r.render(scene,eye);scene.remove(g)
    }
 }
 window.go=true
})
`,resolveDir:process.cwd()},bundle:true,write:false})
const opts={headless:true,args:['--enable-unsafe-swiftshader','--no-sandbox']}
if(!existsSync(chromium.executablePath()))opts.channel='chrome'
const br=await chromium.launch(opts)
const p=await br.newPage()
p.on('console',m=>console.log(m.text().slice(0,400)))
p.on('pageerror',console.error)
await p.setContent('<html><body></body></html>')
await p.addScriptTag({content:code.outputFiles[0].text})
await p.waitForFunction(()=>window.go)
const list=process.argv.slice(2)
async function save(name,actions,w,h,span,cy,cols=4){
 if(list.length&&!list.includes(name))return
 await p.setViewportSize({width:w*cols,height:h*actions.length/cols})
 await p.evaluate(a=>window.draw(...a),[actions,w,h,span,cy,cols])
 await p.screenshot({path:'qa/looks-'+name+'.jpg',quality:94})
}
const heroes=roster.map((_,i)=>i)
const newer=heroes.slice(4)
await save('new',newer.map(i=>[i,.22]),420,665,1.032,1.576)
await save('locks',newer.flatMap(i=>[[i,0],[i,.88],[i,-.82],[i,2.68]]),370,350,.68,1.753)
await save('modes',newer.flatMap(i=>[0,1,2,3].map(j=>[i,.195,'hold',j])),328,320,.68,1.75)
await save('emblems',heroes.map(i=>[i,.11,'idle']),382,506,1.03,1.543)
await save('head',heroes.flatMap(i=>[[i,0],[i,.88],[i,-.82],[i,2.68]]),370,350,.68,1.753)
await save('roster',heroes.map(i=>[i,.33]),408,768,2.17,1.013)
await save('portrait',heroes.map(i=>[i,.22]),420,665,1.032,1.576)
await save('kits',heroes.flatMap(i=>[0,1,2,3].map(j=>[i,.26,'ready',j])),272,404,2.01,.938)
await save('back',heroes.map(i=>[i,3.47,'ready']),380,604,1.59,1.26)
await save('technique',heroes.flatMap(i=>['spike','block','dig','dive'].map(n=>[i,.91,n])),340,410,2.46,1.14)
await br.close()
