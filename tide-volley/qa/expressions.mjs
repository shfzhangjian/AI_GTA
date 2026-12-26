/** Deterministic face rig tests. Pass --visual to capture the close-ups. */
import {chromium} from 'playwright'
import {build} from 'esbuild'
import {readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {createAthlete,pose} from '../src/athlete.js'
import {Vector3} from 'three'
import roster from '../art/roster.json' with {type:'json'}
const source=readFileSync('assets/athlete.glb')
const {scene}=await new GLTFLoader().parseAsync(new Uint8Array(source).buffer,'')
const expressions=[
  {smile:.87,open:.49},
  {smile:.99,open:1,squint:.54},
  {smile:.94,open:.77,squint:.55,blink:1},
  {sad:1,smile:0,concern:.72,open:0},
  {smile:.51,concern:.43,open:.042,tilt:.1},
  {smile:.42,open:.31,blink:.54}
].map(x=>({blink:0,yaw:0,pitch:0,tilt:0,...x}))
const aim=[[0,0],[-.78,.07],[.81,-.08],[0,.66],[0,-.69],[.45,-.35]]
  .map(([yaw,pitch])=>({yaw,pitch,smile:.27,open:0,tilt:0,blink:0}))
const snapshots=[
 ...expressions,...aim,
 ...[0,.22,.42,.69,.87,1].map(blink=>({...expressions[0],blink,open:.57})),
 ...[0,.15,.36,.64,.83,1].map(blink=>({...expressions[3],blink})),
]
function inspect(g,f){
  pose(g,{action:'idle',time:.2,face:f})
  g.updateMatrixWorld(true)
  const s=g.getObjectByName('Player').skeleton
  s.update()
  return s.bones.flatMap(b=>b.matrixWorld.toArray())
}
for(const [id,item] of roster.entries()){
 const g=createAthlete(scene,item.default,id)
 const baseline=inspect(g,expressions[0])
 for(const f of snapshots)assert(inspect(g,f).every(Number.isFinite))
 assert.deepEqual(inspect(g,expressions[0]),baseline)
 const b=n=>g.getObjectByName(n)
 const happy=b('LipCorners').position.y
 const eyes=b('GazeL').position.x
 inspect(g,expressions[3])
 assert(b('LipCorners').position.y<happy-.01)
 assert(b('ArcR').rotation.z>0&&b('ArcL').rotation.z<0)
 inspect(g,expressions[2])
 assert(b('Eyes').scale.y<.03)
 inspect(g,aim[1])
 assert(b('GazeL').position.x<eyes-.003)
 inspect(g,aim[2])
 assert(b('GazeL').position.x>eyes+.003)
 inspect(g,aim[3])
 const up=b('Head').getWorldDirection(new Vector3())
 assert(up.y>.28)
 inspect(g,aim[4])
 assert(b('Head').getWorldDirection(new Vector3()).y<-.28)
}
console.log('Eight athletes passed face reset, pupil direction, lid, brow and corner checks.')
if(process.argv.includes('--visual')){
 const code=await build({stdin:{contents:`
 import * as T from 'three'
 import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
 import {pose,createAthlete} from './src/athlete.js'
 import {moves,sampleAction} from './src/motions.js'
 import roster from './art/roster.json'
 const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 document.body.style.margin=0
 document.body.append(r.domElement)
 const scene=new T.Scene()
 scene.background=new T.Color(0x71cddd)
 scene.add(new T.HemisphereLight(0xfffafd,0xffe1bc,1.72))
 const d=new T.DirectionalLight(0xfffafa,1.74)
 d.position.set(-4,8,5)
 scene.add(d)
 const rim=new T.DirectionalLight(0x9cdfff,1.6)
 rim.position.set(1,3,-4)
 scene.add(rim)
 const eye=new T.OrthographicCamera(-1,1,1,-1,.01,40)
 const {scene:model}=await new GLTFLoader().parseAsync(Uint8Array.from(atob('${source.toString('base64')}'),c=>c.charCodeAt(0)).buffer,'')
 const players=roster.map((h,i)=>Array.from({length:6},()=>createAthlete(model,h.default,i)))
 r.autoClear=false
 window.draw=(ids,frames,px,span,dir)=>{
    const h=px
    r.setSize(px*frames.length,h*ids.length)
    r.setScissorTest(true)
    for(const [row,id] of ids.entries()){
      for(const [i,face] of frames.entries()){
        const g=players[id][i]
        scene.add(g)
        const arg=typeof face==='string'?sampleAction(face,moves[face].contact):{action:'idle',face,time:.2}
        pose(g,arg)
        g.updateWorldMatrix(true,true)
        const head=g.getObjectByName('Head')
        const target=new T.Vector3(0,.112,.062).applyMatrix4(head.matrixWorld)
        const q=head.getWorldQuaternion(new T.Quaternion())
        const view=new T.Vector3(Math.sin(dir),.016,Math.cos(dir)).multiplyScalar(3)
        if(typeof face==='string')view.applyQuaternion(q)
        eye.position.copy(target).add(view)
        eye.lookAt(target)
        eye.left=-span*.5;eye.right=-eye.left;eye.top=span*.5;eye.bottom=-eye.top
        eye.updateProjectionMatrix()
        const x=i*px,y=(ids.length-row-1)*h
        r.setViewport(x,y,px,h);r.setScissor(x,y,px,h)
        r.clear()
        r.render(scene,eye)
        scene.remove(g)
      }
    }
 }
 `,resolveDir:process.cwd()},bundle:true,write:false,format:'esm'})
 const options={headless:true,args:['--enable-unsafe-swiftshader','--no-sandbox']}
 if(!existsSync(chromium.executablePath()))options.channel='chrome'
 const br=await chromium.launch(options)
 const page=await br.newPage()
 page.on('pageerror',e=>console.error(e.message))
 const errors=[]
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.setContent('<html><body></body></html>')
 await page.addScriptTag({type:'module',content:code.outputFiles[0].text})
 await page.waitForFunction(()=>window.draw)
 const only=process.argv.slice(3)
 for(const [name,ids,frames,px,span,dir] of [
   ['study',[0,1,3],expressions,278,.318,0],
   ['faces',[0,1,2,3,4,5,6,7],expressions.slice(0,5),261,.373,.09],
   ['gaze',[0,1,5],aim,252,.333,0],
   ['lids',[0,7],snapshots.slice(12,18),270,.304,0],
   ['angle',[0,2,7],expressions,260,.328,.59],
   ['match',[0,1,3],['hold','spike','block','dig','five'],281,.392,.19]
 ]){
   if(only.length&&!only.includes(name))continue
   await page.setViewportSize({width:frames.length*px,height:ids.length*px})
   await page.evaluate(a=>window.draw(...a),[ids,frames,px,span,dir])
   await page.screenshot({path:'qa/expression-'+name+'.jpg',quality:96})
 }
 await br.close()
 assert.deepEqual(errors,[])
}
