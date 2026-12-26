/** Run node qa/sand.mjs to exercise contacts without a WebGL context.
 * Use --visual to capture actual Three.js rendering on the game beach. */
import {readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import * as T from 'three'
import {createSand} from '../src/sand.js'
import {createAthlete,pose} from '../src/athlete.js'
import {moves,sampleAction} from '../src/motions.js'

const glb=readFileSync('assets/athlete.glb')
const {scene:model}=await new GLTFLoader().parseAsync(new Uint8Array(glb).buffer,'')
const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1,.1,100)
const actor=createAthlete(model,0);scene.add(actor)
const sand=createSand(scene)
const ground=scene.getObjectByName('Sole impressions'),spray=scene.getObjectByName('Displaced sand')
const motion=ground.geometry.attributes.direction,placement=ground.geometry.attributes.centre
const amount=type=>Array.from({length:ground.geometry.instanceCount},(_,i)=>+(motion.getZ(i)===type&&motion.getW(i)>0)).reduce((a,b)=>a+b,0)
function at(action,frame){
 const p=sampleAction(action,frame/120)
 if(action==='run')p.z=frame*.026-2
 pose(actor,p);actor.position.set(p.x,p.y,p.z)
 sand.update(p.time,[actor],[p],camera)
}
// Compare visible sprites rather than the reusable slots, which include
// expired particles in forward playback.
function active(){
 const result=[]
 const t=spray.material.uniforms.clock.value
 const {source,speed,style}=spray.geometry.attributes
 for(let i=0;i<spray.geometry.instanceCount;i++){
  const age=t-source.getW(i)
  if(age>=0&&age<style.getY(i)){
   for(const attr of [source,speed,style])result.push(...attr.array.subarray(i*4,i*4+4))
  }
 }
 return result
}
function test(){
 sand.clear()
 at('ready',0)
 assert.equal(amount(0),2)
 assert.equal(spray.geometry.instanceCount,0)
 assert(placement.getX(32)<0&&placement.getX(33)>0)
 sand.clear();at('spike',0)
 const notes=[]
 for(let i=1;i<=120;i++){
  at('spike',i)
  if(i===66)assert.equal(amount(3),0,'no pressure shadows aloft')
  if([45,82,117].includes(i))notes.push(spray.geometry.instanceCount)
 }
 assert(notes[0]>0&&notes[2]>notes[1],'takeoff and landing both stir sand')
 assert(amount(0)>=4)
 const expected=active()
 const before=motion.version
 for(let i=0;i<100;i++)at('spike',120)
 assert.equal(motion.version,before)
 for(let i=119;i>=50;i--)at('spike',i)
 for(let i=51;i<=120;i++)at('spike',i)
 assert.deepEqual(active(),expected,'visible splash changed after rewind')
 assert.equal(ground.material.uniforms.clock.value,moves.spike.length)
 const particles=active()
 sand.clear();at('ready',0)
 assert.equal(amount(0),2)
 assert.equal(amount(2),0)
 assert.equal(spray.visible,false)
 return particles
}
assert.deepEqual(test(),test(),'identical samples produce identical particles')
sand.clear()
for(let i=0;i<=65;i++)at('pancake',i)
const diveSpray=active()
assert(diveSpray.length>0)
for(let i=66;i<=120;i++)at('pancake',i)
at('pancake',65)
assert.deepEqual(active(),diveSpray,'earlier dive should survive GPU recycling')
for(const action of ['dive','pancake','zephyr','run','block']){
 sand.clear()
 for(let i=0;i<=120;i++)at(action,i)
 console.log(action,'full prints',amount(0),'toe presses',amount(1),'skids',amount(2),'palms',amount(4),'spray',spray.geometry.instanceCount)
 if(action!=='run'&&action!=='block')assert(amount(2)>0&&amount(4)>0)
 else assert(amount(0)+amount(1)>3)
}
sand.clear()
const squad=[actor,...[1,2,3].map((hero,i)=>createAthlete(model,[2,1,3][i],hero))]
const entire=squad.map(()=>sampleAction('ready',0))
for(const [i,g] of squad.entries()){
 pose(g,entire[i])
 g.position.set((i%2?1:-1)*1.48,0,(i>1?-1:1)*3)
 g.rotation.y=i>1?0:Math.PI
}
sand.update(0,squad,entire,camera)
assert.equal(amount(0),8,'four athletes must leave eight prints')
for(let i=0;i<4;i++){
 const z=placement.getY(32+2*i)
 assert(i>1?z<-2:z>2,'rotated footprint must stay on the correct side of the net')
}
sand.clear()
for(let n=0;n<2400;n++){
 const frame=n%120
 const p=sampleAction('run',frame/120)
 p.step=n*.047
 pose(actor,p);actor.position.set(Math.sin(n*.026)*3,0,0)
 sand.update(n/60,[actor],[p],camera)
}
assert(ground.geometry.instanceCount<=248&&spray.geometry.instanceCount<=704)
for(const mesh of [ground,spray])for(const attr of Object.values(mesh.geometry.attributes))assert(attr.array.every(Number.isFinite))
sand.clear()
assert(!ground.visible&&!spray.visible)
console.log('Contact, recoil, pause, rewind, repeat and bounded storage passed.')

if(process.argv.includes('--visual')){
 const {build}=await import('esbuild')
 const {chromium}=await import('playwright')
 const options={headless:true,args:['--enable-unsafe-swiftshader','--no-sandbox']}
 if(!existsSync(chromium.executablePath()))options.channel='chrome'
 const bundle=await build({stdin:{contents:`
 import * as T from 'three'
 import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
 import {sampleAction} from './src/motions.js'
 import {createAthlete,pose} from './src/athlete.js'
 import {createIsland} from './src/island.js'
 import {createSand} from './src/sand.js'
 import {softShadow} from './src/court.js'
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 renderer.setSize(1100,630)
 document.body.style.margin=0;document.body.append(renderer.domElement)
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(46,1100/630,.05,200)
 const d=new T.DirectionalLight(0xfff4dd,2.0)
 d.position.set(-8,14,6)
 scene.add(new T.HemisphereLight(0xfff8ec,0xffdfc5,1.45),d)
 const i=createIsland(scene)
 const shadow=softShadow(scene,1.06)
 const sand=createSand(scene)
 new GLTFLoader().parse(Uint8Array.from(atob('${glb.toString('base64')}'),c=>c.charCodeAt(0)).buffer,'',data=>{
  const g=createAthlete(data.scene,0)
  scene.add(g)
  window.draw=(n,step,from,to,hide)=>{
   sand.clear();g.visible=true
   for(let frame=0;frame<=step;frame++){
    const p=sampleAction(n,frame/120)
    if(n==='run')p.z=frame*.026-2
    pose(g,p);g.position.set(p.x,p.y,p.z)
    shadow(p.x,p.y,p.z,!hide)
    sand.update(p.time,[g],[p],eye)
   }
   g.visible=!hide
   eye.position.set(...from);eye.lookAt(...to)
   renderer.render(scene,eye)
  }
 })
 `,resolveDir:process.cwd()},bundle:true,write:false})
 const browser=await chromium.launch(options)
 const p=await browser.newPage({viewport:{width:1100,height:630}})
 const errors=[]
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.on('pageerror',e=>errors.push(e.message))
 await p.setContent('<html><body></body></html>')
 await p.addScriptTag({content:bundle.outputFiles[0].text})
 await p.waitForFunction(()=>window.draw)
 for(const [name,...args] of [
  ['launch','spike',43,[.95,.8,1.52],[0,.25,-.13],false],
  ['land','spike',113,[.82,.59,1.22],[0,.14,.12],false],
  ['dive','dive',65,[1.93,.91,1.58],[0,.16,.44],false],
  ['run','run',116,[1,1.74,2.28],[0,0,-.07],false],
  ['track','run',120,[0,2.78,-.95],[0,0,-.39],true]
 ]){
  await p.evaluate(a=>window.draw(...a),args)
  await p.screenshot({path:'qa/sand-'+name+'.jpg',quality:91})
 }
 await browser.close()
 assert.deepEqual(errors,[])
}
