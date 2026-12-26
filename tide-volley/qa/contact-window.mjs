/** Signed distance from a studio ball to the actual animated hand, across
 * 120 ms around contact. Negative values mean the surfaces overlap.
 * node qa/contact-window.mjs spike tandem | node qa/contact-window.mjs
 * Optional HERO=0..7, STYLE=0..6 and EXIT_SPEED=6 (outgoing local Z speed in m/s)
 * for a controlled slower drive, keeping studio lateral/vertical motion.
 */
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Triangle,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {pose,createAthlete} from '../src/athlete.js'
import roster from '../art/roster.json' with {type:'json'}
import {moves,sampleAction,sampleBall,attacking,serving} from '../src/motions.js'
const file=new URL('../assets/athlete.glb',import.meta.url)
const {scene}=await new GLTFLoader().parseAsync(new Uint8Array(readFileSync(file)).buffer,'')
const hero=Number(process.env.HERO??0)
const speed=Number(process.env.EXIT_SPEED??0)
const actor=createAthlete(scene,roster[hero].default,hero)
const combo={style:Number(process.env.STYLE??0)}
const skin=actor.getObjectByName('Player'),{index,attributes:attrs}=skin.geometry
const {bones}=skin.skeleton
const vertices=new Map(),faces=[]
const face=new Triangle(),hit=new Vector3(),center=new Vector3()
function dominant(i){
 let c=0
 for(let k=1;k<4;k++)if(attrs.skinWeight.getComponent(i,k)>attrs.skinWeight.getComponent(i,c))c=k
 return bones[attrs.skinIndex.getComponent(i,c)].name
}
for(let i=0;i<index.count;i+=3){
 const ids=[index.getX(i),index.getX(i+1),index.getX(i+2)]
 const region=dominant(ids[0])
 if(!/Hand|Arm|Fore|Knuckle|Digits|Tips|Thumb/.test(region))continue
 for(const id of ids)if(!vertices.has(id))vertices.set(id,new Vector3())
 faces.push([region,...ids.map(id=>vertices.get(id))])
}
function measure(action,ms){
 const m=moves[action],phase=m.contact+ms/(1000*m.length)
 const player=sampleAction(action,phase,combo),ball=sampleBall(action,phase)
 if(speed>0&&ms>=0&&(attacking(action)||serving(action))){
  player.exitSpeed=speed
  ball.z=m.offset[2]+ms*speed/1000
 }
 pose(actor,player)
 actor.position.set(player.x,player.y,player.z)
 actor.updateMatrixWorld(true)
 skin.skeleton.update()
 center.copy(ball)
 for(const [i,p] of vertices)skin.getVertexPosition(i,p).applyMatrix4(skin.matrixWorld)
 let nearest=10,digit=10,palm=10,region
 for(const [name,a,b,c] of faces){
  face.set(a,b,c).closestPointToPoint(center,hit)
  const d=hit.distanceTo(center)-.108
  if(d<nearest){nearest=d;region=name}
  if(name==='HandR'&&d<palm)palm=d
  if(/Digits|Tips|Thumb/.test(name)&&d<digit)digit=d
 }
 return {ms,nearest,palm,digit,region}
}
const format=d=>Math.round(1000*d).toString().padStart(4)
const args=process.argv.slice(2)
const actions=args.length?args:Object.keys(moves).filter(k=>moves[k].offset)
console.log('                            contact mm        minimum mm       nearest surface at −40, −20, −10, 0, 10, 20, 40 ms')
console.log('action      region        any  palm finger   any time digits')
for(const name of actions){
 const samples=Array.from({length:49},(_,i)=>measure(name,2.5*(i-24)))
 const point=samples[24],worst=samples.reduce((a,b)=>a.nearest<b.nearest?a:b)
 const minDigit=Math.min(...samples.map(s=>s.digit))
 const phases=[-40,-20,-10,0,10,20,40].map(t=>format(samples[t/2.5+24].nearest))
 console.log(name.padEnd(11),point.region.padEnd(11),format(point.nearest),format(point.palm),format(point.digit),' ',format(worst.nearest),String(worst.ms).padStart(5),format(minDigit),'   ',phases.join(' '))
 assert.ok(samples.every(s=>Number.isFinite(s.nearest)))
 assert.ok(Math.abs(point.nearest)<.008,name+' at contact')
 assert.ok(worst.nearest>-.008,name+' excessive overlap at '+worst.ms+' ms')
 if((attacking(name)||serving(name))&&!['under','sky','pokey'].includes(name)){
  assert.equal(point.region,'HandR',name+' palm contact')
  assert.ok(Math.abs(point.palm)<.004&&point.digit>0,name+' palm depth')
  assert.ok(minDigit>=0,name+' fingers penetrated near contact')
 }
}
